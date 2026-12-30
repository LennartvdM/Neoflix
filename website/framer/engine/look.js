/**
 * The look as Framer hands it over: { name: value }, a colour often as `var(--token-…)`, one of Framer's own colour styles. What comes out the same as it is on the site is left out: then nothing has to be
 * set, and the film can begin with its opening video, that has our own colours in it (travelling/look.js, Travelling.jsx).
 */
import { useMemo } from 'react';
import { LOOK, lookOf } from '../../travelling/look.js';

const rgb = (value) => {
  const probe = document.createElement('i');
  probe.style.color = value;
  document.body.append(probe);
  const is = getComputedStyle(probe).color;
  probe.remove();
  return is;
};
export function settled(values) {
  const out = {};
  for (const { name, type, value } of LOOK) {
    const now = values?.[name];
    if (now == null || now === '' || now === value) continue;
    if (type === 'color' && rgb(now) === rgb(value)) continue;
    out[name] = now;
  }
  return out;
}
/** [{ name: value }, the style for a root], or [undefined, undefined] where nothing differs. */
export function useLook(values) {
  return useMemo(() => {
    const look = settled(values);
    return Object.keys(look).length ? [look, lookOf(look)] : [undefined, undefined];
  }, [JSON.stringify(values ?? null)]);
}
