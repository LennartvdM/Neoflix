/**
 * site.nav.js — the site's navigation: the bar on laptops and tablets
 * (NAV, after the logo, which goes home) and the dock on phones (DOCK).
 *
 * The order is also the direction pages slide in (lib/hooks/useNavIndex.js).
 * Plain data, no imports.
 *
 *   to      the entry's address
 *   strong  drawn as the dark button
 *   icon    in the dock: book, calendar, home, image, mail, news, page,
 *           people or video (shared/MobileDock.jsx)
 *   covers  other addresses that belong to it ('/x/*' is everything under /x)
 *   near    addresses without an entry, which slide as if they were here
 */
export const NAV = [{ label: 'Toolbox', to: '/toolbox', covers: ['/toolbox/*'], strong: true }];

export const DOCK = [
  { label: 'Open Home', to: '/', icon: 'home' },
  { label: 'Open Toolbox', to: '/toolbox', icon: 'book', covers: ['/toolbox/*'] },
];
