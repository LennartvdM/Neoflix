/**
 * site.config.js — whose site this is, written down once.
 *
 * Read by the site, the Studio, the build scripts and the Netlify
 * Functions, so it must stay plain data that Node can load: no
 * import.meta.env and no imports. All of it is public.
 *
 * The name, contact, organisation and ABOUT are edited in the Studio, under
 * Site details, by the site's admins.
 */

/** The site's name, as it stands in titles and on shared links. */
export const SITE_NAME = 'New site';

/**
 * The address that serves the site, not one that redirects to it. No slash at
 * the end. As long as this says example.org, and REPO your-account/your-site,
 * the build takes both from Netlify (scripts/fill-in.mjs): leave them, or
 * write down your own.
 */
export const SITE_URL = 'https://example.org';

/**
 * The language the site is in, as browsers and search engines are told, and
 * of the sentences it brings itself (shared/say.js): 'en' or 'nl'.
 */
export const SITE_LANG = 'en';

/** Where visitors write to. */
export const CONTACT_EMAIL = 'hello@example.org';

/** The GitHub repository the site is built from and the Studio edits. */
export const REPO = { owner: 'your-account', name: 'your-site' };

/** The organisation it belongs to, or ''. */
export const PARENT_ORGANIZATION = '';

/** The world map block of the toolbox needs a map of the site's own (shared/worldmap). */
export const WORLD_MAP = false;

/** What the site is, for llms.txt: one short paragraph of facts. */
export const ABOUT = `${SITE_NAME} is a website with a toolbox.`;

/** Where to start reading, for llms.txt: [name, address, what it is]. */
export const GUIDES = [['Toolbox', '/toolbox', 'practical guidance, page by page.']];

// Worked out from the above.
/** The address as people say it, and the domain for mail. */
export const SITE_HOST = SITE_URL.replace(/^https?:\/\/(www\.)?/, '');
export const TOOLBOX_NAME = `${SITE_NAME} Toolbox`;
export const STUDIO_NAME = `${SITE_NAME} Studio`;
