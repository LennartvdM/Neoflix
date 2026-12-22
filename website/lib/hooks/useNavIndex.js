/**
 * Maps the current route to its position in the active navigation surface
 * (site.nav.js), so page transitions can pick a horizontal slide direction
 * from the user's visible mental model. On laptops Home, the logo, comes
 * before the bar's entries; the phone's dock has it as one of its own. An
 * address no entry covers counts as Home.
 */
import { useLocation } from 'react-router-dom';
import { DOCK, NAV } from '../../site.nav.js';

const matches = (pathname, list = []) => list.some((p) => (p.endsWith('/*') ? pathname.startsWith(p.slice(0, -1)) : p === pathname));

/** Is this address the entry's own, or one it covers? */
export const isCovered = (item, pathname) => item.to === pathname || matches(pathname, item.covers);

export function getNavIndexForPath(pathname, surface = 'desktop') {
  const items = surface === 'mobile' ? DOCK : [{ to: '/' }, ...NAV];
  const at = items.findIndex((item) => isCovered(item, pathname) || matches(pathname, item.near));
  return at >= 0 ? at : Math.max(0, items.findIndex((item) => item.to === '/'));
}

export default function useNavIndex(surface = 'desktop') {
  const location = useLocation();
  return getNavIndexForPath(location.pathname, surface);
}
