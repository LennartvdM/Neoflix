/**
 * site.nav.js — the site's navigation: the bar on laptops and tablets
 * (NAV, after the logo, which goes home) and the dock on phones (DOCK).
 *
 * The order is also the direction pages slide in (lib/hooks/useNavIndex.js):
 * a page comes in from the side its entry is on. Plain data; an entry of a
 * page that can be switched off (site.contributions.js) is only there when it is on.
 *
 *   to      the entry's address
 *   strong  drawn as the dark button
 *   icon    in the dock: book, calendar, home, image, mail, news, page,
 *           people or video (shared/MobileDock.jsx)
 *   covers  other addresses that belong to it ('/x/*' is everything under
 *           /x); in the dock they light it up too
 *   near    addresses without an entry of their own, which only slide as
 *           if they were here
 */
import { takes } from './shared/contributions.js';

export const NAV = [
  { label: 'Neoflix', to: '/neoflix', covers: ['/neoflix/*'] },
  { label: 'Publications', to: '/publications' },
  ...(takes('lessons') ? [{ label: 'Lessons', to: '/lessons' }] : []),
  // Privacy has no tab of its own; it sits with Contact, which links to it.
  { label: 'Contact', to: '/contact', near: ['/privacy'] },
  { label: 'Toolbox', to: '/toolbox', covers: ['/toolbox/*', '/session', '/watch-together', '/proposal', '/parents'], strong: true },
];

export const DOCK = [
  { label: 'Open Neoflix', to: '/neoflix', icon: 'video', covers: ['/neoflix/*', '/contact'], near: ['/privacy'] },
  { label: 'Open Articles', to: '/publications', icon: 'news' },
  { label: 'Open Home', to: '/', icon: 'home' },
  ...(takes('lessons') ? [{ label: 'Open Lessons', to: '/lessons', icon: 'people' }] : []),
  { label: 'Open Toolbox', to: '/toolbox', icon: 'book', covers: ['/toolbox/*', '/session', '/watch-together', '/proposal', '/parents'] },
];
