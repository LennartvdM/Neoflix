/**
 * ours.js — what is particular to this site on its privacy page. The page
 * itself (PrivacyPage.jsx) says what the shared code does, and changes
 * with it. Change something here a reader would care about, and set
 * UPDATED in the same commit.
 */
export const UPDATED = '2026-12-23';

/** Who is behind the site, in a sentence. */
export const WHO = 'Neoflix is a toolbox for video recording and review in neonatal care, made at the Department of Neonatology of Leiden University Medical Center in the Netherlands.';

/** What the site's own pages keep until the tab is closed, or ''. (Navbar and ScrollSnap; useDownloadGuard.) */
export const UNTIL_TAB_CLOSES = 'where you were on the homepage and how often you just clicked the same download';

/** Does the homepage show a film in Vimeo's player? (pages/home/VimeoSection.jsx) */
export const VIMEO_FILM = true;

/** Can papers be downloaded from the site? */
export const PAPERS = true;

/** Is the site's repository public? Then so are the editors' names in it. */
export const PUBLIC_SOURCE = true;

/** Where someone can complain, and the page to get in touch on (or ''). */
export const AUTHORITY = { who: 'the Dutch data protection authority, the', name: 'Autoriteit Persoonsgegevens', url: 'https://autoriteitpersoonsgegevens.nl/en' };
export const CONTACT_PAGE = '/contact';
