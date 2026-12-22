/**
 * Prefix a public asset path with the Vite base URL.
 * In dev mode (base = "/"), this is a no-op.
 * Vite's base is "/" in production; this stays correct if that ever changes.
 * An address that is whole already stays as it is: the Studio's preview
 * hands pages a picture that isn't on the site yet as one (data:, https:).
 */
export function assetUrl(path) {
  if (/^(data|https?):/.test(path)) return path;
  const base = import.meta.env.BASE_URL || '/';
  // Avoid double slashes
  if (path.startsWith('/')) {
    return base.endsWith('/') ? base + path.slice(1) : base + path;
  }
  return base.endsWith('/') ? base + path : base + '/' + path;
}
