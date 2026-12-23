/**
 * ours.js — what is particular to this site on its privacy page. The page
 * itself (PrivacyPage.jsx) says what the shared code does, and changes
 * with it. Read the whole page before the site goes live: it has to be
 * true. Change something here a reader would care about, and set UPDATED
 * in the same commit.
 */
import { PARENT_ORGANIZATION, SITE_NAME } from '../../site.config.js';
import { say } from '../../shared/say.js';

export const UPDATED = '2026-12-23';

/** Who is behind the site, in a sentence. */
export const WHO = PARENT_ORGANIZATION ? say('{site} is made by {who}.', { site: SITE_NAME, who: PARENT_ORGANIZATION }) : say('This page is about {site}.', { site: SITE_NAME });

/** What the site's own pages keep until the tab is closed, or ''. */
export const UNTIL_TAB_CLOSES = '';

/** Does the homepage show a film in Vimeo's player? */
export const VIMEO_FILM = false;

/** Can papers be downloaded from the site? */
export const PAPERS = false;

/** Is the site's repository public? Then so are the editors' names in it. */
export const PUBLIC_SOURCE = false;

/** Where someone can complain, and the page to get in touch on (or ''). */
export const AUTHORITY = { who: 'your national data protection authority, listed by the', name: 'European Data Protection Board', url: 'https://www.edpb.europa.eu/about-edpb/our-members_en' };
export const CONTACT_PAGE = '';
