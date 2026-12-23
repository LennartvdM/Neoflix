/**
 * Maps the current route to its position in the active navigation surface
 * (site.nav.js), so page transitions can pick a horizontal slide direction
 * from the user's visible mental model. On laptops Home, the logo, comes
 * before the bar's entries; the phone's dock has it as one of its own. An
 * address no entry covers counts as Home.
 */
import { useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { DOCK, NAV } from '../../site.nav.js';
import { menuPages, toolboxVersion, watchToolbox } from '../../pages/toolbox/docsIndex';
import { pathOf } from '../../pages/toolbox/address.js';
import { say } from '../../shared/say.js';

const matches = (pathname, list = []) => list.some((p) => (p.endsWith('/*') ? pathname.startsWith(p.slice(0, -1)) : p === pathname));

/** Is this address the entry's own, or one it covers? */
export const isCovered = (item, pathname) => item.to === pathname || matches(pathname, item.covers);

/** The pages an editor made and put in the bar (pages/toolbox/address.js), as entries of it. */
const madeHere = () => menuPages().map(({ slug, title }) => ({ label: title, to: pathOf(slug), covers: [`${pathOf(slug)}/*`], made: true }));

/** The bar: site.nav.js's entries, and the editor's pages before the dark button, or at the end. */
function bar() {
  const strong = NAV.findIndex((item) => item.strong);
  const at = strong < 0 ? NAV.length : strong;
  return [...NAV.slice(0, at), ...madeHere(), ...NAV.slice(at)];
}

/** What the bar and the dock show; `more` is what goes under one button (shared/MorePages.jsx). Only the editor's preview ever sees it change. */
export function useMenu() {
  useSyncExternalStore(watchToolbox, toolboxVersion, toolboxVersion);
  const own = new Set(madeHere().map((p) => p.to)); // an owner's own page is called what the owner calls it
  const named = (items) => items.map((x) => (own.has(x.to) ? x : { ...x, label: say(x.label) }));
  return { bar: named(bar()), dock: named(DOCK), more: madeHere() };
}

export function getNavIndexForPath(pathname, surface = 'desktop') {
  const items = surface === 'mobile' ? [...DOCK, ...madeHere()] : [{ to: '/' }, ...bar()];
  const at = items.findIndex((item) => isCovered(item, pathname) || matches(pathname, item.near));
  return at >= 0 ? at : Math.max(0, items.findIndex((item) => item.to === '/'));
}

export default function useNavIndex(surface = 'desktop') {
  const location = useLocation();
  return getNavIndexForPath(location.pathname, surface);
}
