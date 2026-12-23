/**
 * site.nav.js — the site's navigation: the bar on laptops and tablets
 * (NAV, after the logo, which goes home) and the dock on phones (DOCK).
 *
 * The order is also the direction pages slide in (lib/hooks/useNavIndex.js).
 * Plain data; an entry of a page that can be switched off (site.parts.js)
 * is only there when it is on.
 *
 *   to      the entry's address
 *   strong  drawn as the dark button
 *   icon    in the dock: book, calendar, home, image, mail, news, page,
 *           people or video (shared/MobileDock.jsx)
 *   covers  other addresses that belong to it ('/x/*' is everything under /x)
 *   near    addresses without an entry, which slide as if they were here
 */
import { takes } from './shared/contributions.js';
import { PARTS } from './site.parts.js';

export const NAV = [
  ...(takes('stories') ? [{ label: 'Stories', to: '/stories' }] : []),
  ...(PARTS.publications.on ? [{ label: 'Publications', to: '/publications', covers: ['/publications/*'] }] : []),
  { label: 'Toolbox', to: '/toolbox', covers: ['/toolbox/*'], strong: true },
];

export const DOCK = [
  { label: 'Open Home', to: '/', icon: 'home' },
  ...(takes('stories') ? [{ label: 'Open Stories', to: '/stories', icon: 'people' }] : []),
  ...(PARTS.publications.on ? [{ label: 'Open Publications', to: '/publications', icon: 'news', covers: ['/publications/*'] }] : []),
  { label: 'Open Toolbox', to: '/toolbox', icon: 'book', covers: ['/toolbox/*'] },
];
