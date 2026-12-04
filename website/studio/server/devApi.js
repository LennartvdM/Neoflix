/**
 * devApi.js — Vite plugin that serves the Studio's local backend.
 *
 *   POST /__studio/api        { method, args }  → { ok, result } | { ok:false, error }
 *   GET  /__studio/raw?ref&path                 → the file's bytes (images, video, PDFs)
 *
 * Only `vite serve` calls configureServer, so none of this exists in a
 * production build. Vite binds to localhost unless told otherwise; this
 * API writes to your repository, so don't run `npm run studio -- --host`
 * on a network you don't trust.
 */
import path from 'node:path';
import { createLocalApi, RPC_METHODS } from './localApi.js';

const TYPES = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime',
  '.pdf': 'application/pdf', '.md': 'text/markdown; charset=utf-8', '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8', '.zip': 'application/zip',
};

function readBody(req, limit = 60 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(Object.assign(new Error('Request too large'), { code: 'invalid' }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export function studioDevApi({ repoRoot } = {}) {
  let api;
  return {
    name: 'neoflix-studio-dev-api',
    apply: 'serve',
    configureServer(server) {
      // STUDIO_REPO_ROOT points the Studio at another checkout (handy for
      // trying it out on a scratch clone without touching this one).
      const root = repoRoot || process.env.STUDIO_REPO_ROOT || path.resolve(server.config.root, '..');
      api = createLocalApi({ repoRoot: root });

      server.middlewares.use('/__studio/api', async (req, res) => {
        if (req.method !== 'POST') return send(res, 405, { ok: false, error: { code: 'invalid', message: 'POST only' } });
        // Same-origin only: a page on another site must not drive git here.
        const origin = req.headers.origin;
        if (origin && new URL(origin).host !== req.headers.host) {
          return send(res, 403, { ok: false, error: { code: 'auth', message: 'Cross-origin request refused' } });
        }
        try {
          const { method, args = [] } = JSON.parse(await readBody(req));
          if (!RPC_METHODS.has(method)) return send(res, 400, { ok: false, error: { code: 'invalid', message: `Unknown method ${method}` } });
          const result = await api[method](...args);
          send(res, 200, { ok: true, result: result ?? null });
        } catch (e) {
          const code = e.name === 'StudioError' ? e.code : 'unknown';
          if (code === 'unknown') server.config.logger.error(`[studio] ${e.stack || e.message}`);
          send(res, 200, { ok: false, error: { code, message: e.message, detail: e.detail ?? null } });
        }
      });

      server.middlewares.use('/__studio/raw', async (req, res) => {
        try {
          const u = new URL(req.url, 'http://x');
          const r = await api.readRaw(u.searchParams.get('ref'), u.searchParams.get('path'));
          if (!r) {
            res.statusCode = 404;
            return res.end('Not found');
          }
          const ext = path.extname(u.searchParams.get('path') || '').toLowerCase();
          res.setHeader('Content-Type', TYPES[ext] || 'application/octet-stream');
          res.setHeader('Cache-Control', 'no-cache');
          res.setHeader('ETag', `"${r.sha}"`);
          if (req.headers['if-none-match'] === `"${r.sha}"`) {
            res.statusCode = 304;
            return res.end();
          }
          // SVG is a document: never let one run script in the Studio's origin.
          if (ext === '.svg') res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
          // Byte ranges, so a <video> preview can seek without the whole file.
          res.setHeader('Accept-Ranges', 'bytes');
          const size = r.buf.length;
          const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
          if (m && (m[1] || m[2])) {
            const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
            const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
            if (start >= size || start > end) {
              res.statusCode = 416;
              res.setHeader('Content-Range', `bytes */${size}`);
              return res.end();
            }
            res.statusCode = 206;
            res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
            res.setHeader('Content-Length', String(end - start + 1));
            return res.end(r.buf.subarray(start, end + 1));
          }
          res.setHeader('Content-Length', String(size));
          res.end(r.buf);
        } catch (e) {
          res.statusCode = e.code === 'invalid' ? 400 : 404;
          res.end(String(e.message));
        }
      });
    },
  };
}
