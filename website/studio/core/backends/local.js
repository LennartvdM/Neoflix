/**
 * local.js — the browser half of the local backend.
 *
 * Every contract method is a POST to the dev server's /__studio/api
 * (studio/server/devApi.js), which runs it with git against this checkout.
 * See contract.js for what each method promises.
 */
import { StudioError } from './contract.js';

const METHODS = [
  'init', 'listTree', 'readFile', 'readBinary', 'commit', 'head',
  'listBranches', 'createBranch', 'deleteBranch', 'compare', 'mergeInto', 'updateFromBase',
  'history', 'readFileAt',
  'listChangeRequests', 'createChangeRequest', 'updateChangeRequest', 'mergeChangeRequest', 'previewUrl',
  'listThreads', 'createThread', 'reply', 'setResolved',
];

export class LocalBackend {
  constructor({ endpoint = '/__studio/api', rawEndpoint = '/__studio/raw', fetchImpl } = {}) {
    this.kind = 'local';
    this.endpoint = endpoint;
    this.rawEndpoint = rawEndpoint;
    this.fetch = fetchImpl || ((...a) => fetch(...a));
    for (const m of METHODS) this[m] = (...args) => this.call(m, args);
  }

  async call(method, args) {
    let res;
    try {
      res = await this.fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method, args }),
      });
    } catch (e) {
      throw new StudioError('network', 'The Studio server isn’t answering. Is `npm run studio` still running?', e);
    }
    let body;
    try {
      body = await res.json();
    } catch {
      throw new StudioError('network', `The Studio server answered ${res.status} without data. Is this the dev server?`);
    }
    if (!body.ok) throw new StudioError(body.error?.code || 'unknown', body.error?.message || 'Unknown error', body.error?.detail);
    return body.result;
  }

  rawUrl(ref, path) {
    return `${this.rawEndpoint}?ref=${encodeURIComponent(ref)}&path=${encodeURIComponent(path)}`;
  }

  /** Is a local Studio server reachable from this page? */
  static async available(endpoint = '/__studio/api') {
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method: 'head', args: ['\0'] }) });
      const body = await res.json();
      return body && typeof body.ok === 'boolean';
    } catch {
      return false;
    }
  }
}
