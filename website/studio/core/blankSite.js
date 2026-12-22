/**
 * blankSite.js — what starter/'s site.config.js says before anybody has
 * filled it in. Whoever reads the config can tell by it that a value isn't
 * the site's yet. A test keeps the two the same.
 */
export const BLANK = {
  name: 'New site',
  url: 'https://example.org',
  email: 'hello@example.org',
  repo: { owner: 'your-account', name: 'your-site' },
};

/**
 * What to call the Studio at Google and GitHub, who ask before the site has
 * been named: at GitHub no two Apps have the same name, so "New site Studio"
 * works for one site only.
 */
export const studioName = ({ name, siteName, repo }) => (siteName === BLANK.name ? `${repo.name} Studio` : name);
