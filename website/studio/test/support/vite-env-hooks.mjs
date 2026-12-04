// Studio app modules read Vite's import.meta.env; under Node it doesn't
// exist, so point it at a plain object the test controls.
const STUDIO = new URL('../../', import.meta.url).href;

export async function load(url, context, nextLoad) {
  const r = await nextLoad(url, context);
  if (url.startsWith(STUDIO) && r.source) {
    const src = String(r.source);
    if (src.includes('import.meta.env')) return { ...r, source: src.replaceAll('import.meta.env', '(globalThis.__ENV ?? {})') };
  }
  return r;
}
