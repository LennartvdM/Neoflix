/**
 * site.config.js — whose site this is, written down once.
 *
 * Everything that would be different on another site with the same Studio
 * and that isn't a page's own words: its name, address, contact, the
 * organisation behind it, and the GitHub repository it is kept in. A site
 * that moves to its owner's accounts changes this file and nothing else in
 * the code (PLATFORM.md; test/site-identity.test.mjs fails on a name or
 * address typed anywhere else).
 *
 * Read by the site, the Studio, the build scripts and the Netlify
 * Functions, so it must stay plain data that Node can load: no
 * import.meta.env and no imports. All of it is public.
 *
 * The name, contact, organisation and ABOUT are edited in the Studio, under
 * Site details, by the site's admins. The rest is the developer's: the
 * gate lets nobody change it from there.
 */

/** The site's name, as it stands in titles and on shared links. */
export const SITE_NAME = 'Neoflix';

/**
 * Canonical origin, no trailing slash. It should be the host that serves
 * the site, not one that redirects to it.
 */
export const SITE_URL = 'https://www.neoflix.care';

/**
 * The language the site is in, as browsers and search engines are told, and
 * of the sentences it brings itself (shared/say.js): 'en' or 'nl'.
 */
export const SITE_LANG = 'en';

/** Where visitors write to. */
export const CONTACT_EMAIL = 'info@neoflix.care';

/** The repository the site is built from and the Studio edits. */
export const REPO = { owner: 'LennartvdM', name: 'Neoflix' };

/** The organisation it belongs to (homepage JSON-LD). */
export const PARENT_ORGANIZATION = 'Department of Neonatology, Leiden University Medical Center';

/** The world map block of the toolbox: this site's own map (shared/worldmap). */
export const WORLD_MAP = true;

/** What the site is, for llms.txt: one short paragraph of facts. */
export const ABOUT = `Neoflix is interprofessional video review of real neonatal procedures:
recording care as it happens, then reviewing it together to find what
routine hides. Developed at the Department of Neonatology, Leiden
University Medical Center.`;

/** Where to start reading, for llms.txt: [name, address, what it is]. */
export const GUIDES = [
  ['Toolbox', '/toolbox', 'practical guidance for running video review in a unit — consent and privacy, equipment, running sessions, acting on what you find.'],
  ['How video review works', '/neoflix', 'why acute care is hard to see clearly, and what review changes.'],
];

// Worked out from the above.
/** 'neoflix.care': the address as people say it, and the domain for mail. */
export const SITE_HOST = SITE_URL.replace(/^https?:\/\/(www\.)?/, '');
export const TOOLBOX_NAME = `${SITE_NAME} Toolbox`;
export const STUDIO_NAME = `${SITE_NAME} Studio`;
