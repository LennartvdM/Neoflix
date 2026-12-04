/**
 * config.js — what the Studio needs to know about this site.
 *
 * Everything here is public (the repository is public and this file ships
 * to the browser). Nothing secret belongs in it: GitHub sign-in uses the
 * device flow precisely so there is no client secret to hide.
 */
export const STUDIO = {
  name: 'Neoflix Studio',
  spaceName: 'Neoflix Toolbox',
  siteUrl: 'https://www.neoflix.care',

  repo: { owner: 'LennartvdM', name: 'Neoflix' },

  // The toolbox: GitBook-flavoured markdown.
  docsRoot: 'docs-content',
  summaryPath: 'docs-content/SUMMARY.md',
  assetsDir: 'docs-content/.gitbook/assets',

  // Hosted Studio sign-in. Create an OAuth App on GitHub (Settings →
  // Developer settings → OAuth Apps), tick "Enable Device Flow", and put
  // its Client ID here or in VITE_STUDIO_GITHUB_CLIENT_ID at build time.
  // A client ID is public by design; there is no secret.
  github: {
    // A GitHub OAuth App with "device flow" enabled (STUDIO.md, "Setting up
    // sign-in"). Set as a Netlify environment variable; without it the
    // sign-in screen offers a personal access token instead.
    clientId: import.meta.env.VITE_STUDIO_GITHUB_CLIENT_ID || '',
    // The repository is public, so the narrow scope is enough. If it ever
    // goes private this must become 'repo'.
    scope: 'public_repo',
  },

  // docs-content/ is overwritten from GitBook by a GitHub Action in another
  // repository (CLAUDE.md rule 1). While that chain is live, Studio edits
  // to the toolbox can be undone by the next sync. Flip this to false the
  // day the Action is retired (see STUDIO.md, "Retiring the GitBook mirror").
  mirror: {
    active: true,
    source: 'LennartvdM/NFLX-nieuwe-structuur',
  },
};

/** Is this repo path part of the toolbox? */
export const isDocPath = (p) => p.startsWith(`${STUDIO.docsRoot}/`) && p.endsWith('.md');

/** 'docs-content/welcome/faqs.md' → 'welcome/faqs.md' (SUMMARY-relative). */
export const docRel = (p) => p.slice(STUDIO.docsRoot.length + 1);
export const docAbs = (rel) => `${STUDIO.docsRoot}/${rel}`;
