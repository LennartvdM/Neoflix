/**
 * site.nav.js — the site's navigation: the bar on laptops and tablets
 * (NAV, after the logo, which goes home) and the dock on phones (DOCK).
 *
 * The order is also the direction pages slide in (lib/hooks/useNavIndex.js):
 * a page comes in from the side its entry is on. Plain data, no imports.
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
export const NAV = [
  { label: 'Neoflix', to: '/neoflix', covers: ['/neoflix/*'] },
  { label: 'Publications', to: '/publications' },
  // Privacy has no tab of its own; it sits with Contact, which links to it.
  { label: 'Contact', to: '/contact', near: ['/privacy'] },
  { label: 'Toolbox', to: '/toolbox', covers: ['/toolbox/*'], strong: true },
];

export const DOCK = [
  { label: 'Open Neoflix', to: '/neoflix', icon: 'video', covers: ['/neoflix/*', '/contact'], near: ['/privacy'] },
  { label: 'Open Articles', to: '/publications', icon: 'news' },
  { label: 'Open Home', to: '/', icon: 'home' },
  { label: 'Open Toolbox', to: '/toolbox', icon: 'book', covers: ['/toolbox/*'] },
];
