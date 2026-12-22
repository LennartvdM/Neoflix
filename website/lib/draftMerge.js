/**
 * draftMerge.js — an editor's working values put into the site's own
 * exported ones, for the Studio's preview (pages/draftContent.js).
 *
 * The exported objects keep their identity (other modules hold them), but
 * whatever changed inside them is replaced by a new object, never edited
 * in place, so a memoised component handed the old one sees the change.
 */
import { assetUrl } from './utils/assetUrl';

const KEEP = Symbol('keep');
const isObject = (v) => v != null && typeof v === 'object' && !Array.isArray(v);
const isMarker = (v) => isObject(v) && ('$call' in v || '$ref' in v || '$source' in v);

/** A value as the site would have it, or KEEP when only the site's code knows. */
function resolve(v) {
  if (!isMarker(v)) return v;
  if (v.$call === 'assetUrl' && typeof v.args?.[0] === 'string') return assetUrl(v.args[0]);
  return KEEP;
}

/** `next` in the shape of `live`: unchanged parts keep their identity, changed ones are new. */
export function merged(live, nextRaw) {
  const next = resolve(nextRaw);
  if (next === KEEP) return live;
  if (Array.isArray(next)) {
    const base = Array.isArray(live) ? live : [];
    const out = next.map((v, i) => merged(base[i], v));
    return Array.isArray(live) && out.length === base.length && out.every((v, i) => v === base[i]) ? live : out;
  }
  if (isObject(next)) {
    const base = isObject(live) ? live : {};
    const out = {};
    let same = isObject(live) && Object.keys(base).length === Object.keys(next).length;
    for (const [k, v] of Object.entries(next)) {
      out[k] = merged(base[k], v);
      if (out[k] !== base[k]) same = false;
    }
    return same ? live : out;
  }
  if (typeof next === 'string' && next.includes('${') && typeof live === 'string') return live;
  return next;
}

/** Put `next` into the exported container `target`, keeping the container itself. */
export function assignInto(target, next) {
  const value = merged(target, next);
  if (value === target) return false;
  if (Array.isArray(target)) {
    target.length = 0;
    target.push(...value);
  } else {
    for (const k of Object.keys(target)) if (!(k in value)) delete target[k];
    Object.assign(target, value);
  }
  return true;
}
