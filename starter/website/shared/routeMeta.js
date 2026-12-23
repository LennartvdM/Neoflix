/**
 * routeMeta.js — the title and description of every page the app defines
 * itself, and the words for the share image.
 *
 * The site's own words, edited in the Studio (Search & sharing). How a
 * page's meta is worked out from them is in pageMeta.js. The build reads
 * both in plain Node: no import.meta.env, no JSON, no Vite glob.
 */
import { SITE_NAME } from '../site.config.js';

export const OG_IMAGE_ALT = 'A plain teal field';

/** Toolbox pages aren't here: they come with their own titles and descriptions. */
export const ROUTE_META = {
  '/': {
    title: `${SITE_NAME}`,
    description: 'One or two sentences about this site, as they appear under its name in Google.',
  },
  '/privacy': {
    title: `Privacy | ${SITE_NAME}`,
    description: 'What this site counts, what stays in your browser, and how editors who sign in with Google are handled. It sets no cookies and shows no ads.',
  },
  '/publications': {
    title: `Publications | ${SITE_NAME}`,
    description: 'The papers behind this site: what each is about, its abstract, and how to cite it.',
  },
  '/stories': {
    title: `Stories | ${SITE_NAME}`,
    description: 'Stories sent in by people who visit this site. You can share your own.',
  },
  '/toolbox': {
    title: `Toolbox | ${SITE_NAME}`,
    description: 'Practical guidance, page by page.',
  },
};
