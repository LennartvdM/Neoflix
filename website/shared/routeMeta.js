/**
 * routeMeta.js — the title and description of every page the app defines
 * itself, and the words for the share image.
 *
 * The site's own words, edited in the Studio (Search & sharing). How a
 * page's meta is worked out from them is in pageMeta.js. The build reads
 * both in plain Node: no import.meta.env, no JSON, no Vite glob.
 */
import { SITE_NAME } from '../site.config.js';

export const OG_IMAGE_ALT = 'Neoflix documentation: Elevate your medical practice';

/**
 * The routes the app defines itself. Toolbox pages aren't here — they
 * come from the docs manifest, which already carries a title and often
 * a description per page.
 */
export const ROUTE_META = {
  '/': {
    title: 'Neoflix: Hospital Video Recording and Medical Training',
    description:
      'Video Recording in Healthcare: Improve Training, Reduce Errors, Enhance Patient Safety.',
  },
  '/neoflix': {
    title: `How video review works | ${SITE_NAME}`,
    description:
      'Acute care moves too fast to recall accurately. See how recording and reviewing real procedures sharpens skills and reveals what debriefing misses.',
  },
  '/publications': {
    title: `Publications | ${SITE_NAME}`,
    description:
      'Six peer-reviewed studies on video recording and review in neonatal intensive care, from narrative review to international multicentre collaboration.',
  },
  '/contact': {
    title: `Contact | ${SITE_NAME}`,
    description:
      'Questions about starting video review in your department? Reach the Neoflix team at the Department of Neonatology, Leiden University Medical Center.',
    // /contact renders the same page as /neoflix (scrolled to its last
    // section). Two URLs with identical content each claiming to be
    // canonical read as duplicate content, so this one points at the
    // page that owns the content — and the sitemap skips it.
    canonicalPath: '/neoflix',
  },
  // Only a page once it is switched on (site.contributions.js).
  '/lessons': {
    title: `Lessons from other units | ${SITE_NAME}`,
    description:
      'What hospital teams learned when they started recording and reviewing their own care, in their own words. Share a lesson from your unit.',
  },
  // Only a page once PARTS.openSessions is on.
  '/watch-together': {
    title: `Watch together with other hospitals | ${SITE_NAME}`,
    description:
      'Video review sessions that a hospital has opened to colleagues from elsewhere. See what they will look at and ask to join, or open a session of your own.',
  },
  // Only a page once PARTS.session is on (site.parts.js).
  '/session': {
    title: `Prepare a video review session | ${SITE_NAME}`,
    description:
      'A worksheet for the chair of a video review session: consent, which pieces to show, a programme by the clock, a feedback form to print, and what comes next.',
  },
  // Only a page once PARTS.proposal is on.
  '/proposal': {
    title: `Ask for permission to start video review | ${SITE_NAME}`,
    description:
      'What a hospital asks before a unit may record and review its own care: consent, storage and deletion, next to what four hospitals arranged. Fill it in and print the proposal.',
  },
  // Only a page once PARTS.parents is on.
  '/parents': {
    title: `Make a leaflet for parents about video review | ${SITE_NAME}`,
    description:
      'Tell parents what a neonatal unit records, who watches it and when it is deleted. Choose the sentences that are true in your hospital and print the leaflet, in English and Dutch.',
  },
  '/privacy': {
    title: `Privacy | ${SITE_NAME}`,
    description:
      'Neoflix sets no cookies and shows no ads. What the site counts, what stays in your browser, and how editors who sign in with Google are handled.',
  },
  '/travelling': {
    title: `Four units, the same questions | ${SITE_NAME}`,
    description:
      'A design study: how four neonatal units answer the same questions about recording and reviewing care, as places you travel between.',
    // A design study: reachable by link, but it points at the homepage and
    // stays out of the sitemap.
    canonicalPath: '/',
  },
  '/toolbox': {
    title: `Toolbox | ${SITE_NAME}`,
    description:
      'A practical guide to setting up video review in your unit: consent and privacy, equipment, running sessions, and turning what you see into better care.',
  },
};
