/**
 * config.js — what the Studio needs to know about this site. Its name,
 * address and repository come from website/site.config.js.
 *
 * Everything here is public (the repository is public and this file ships
 * to the browser). Nothing secret belongs in it: GitHub sign-in uses the
 * device flow precisely so there is no client secret to hide.
 */
import { REPO, SITE_HOST, SITE_NAME, SITE_URL, STUDIO_NAME, TOOLBOX_NAME } from '../../site.config.js';

export const STUDIO = {
  name: STUDIO_NAME,
  siteName: SITE_NAME,
  initial: SITE_NAME.slice(0, 1).toUpperCase(), // on its badge
  spaceName: TOOLBOX_NAME,
  siteUrl: SITE_URL,
  siteHost: SITE_HOST, // the address as people say it, without www

  repo: REPO,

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

  // docs-content/ used to be overwritten from GitBook by a GitHub Action
  // in another repository. That Action was switched off on 2026-12-05
  // (CLAUDE.md rule 1; STUDIO.md, "GitBook is retired"), so this is false
  // and the Studio shows no warning. It goes back to true only if the
  // Action is ever switched on again — which would also undo the
  // toolbox's structure and addresses, so don't.
  mirror: {
    active: false,
    source: 'LennartvdM/NFLX-nieuwe-structuur',
  },
};

/** Is this repo path part of the toolbox? */
export const isDocPath = (p) => p.startsWith(`${STUDIO.docsRoot}/`) && p.endsWith('.md');

/** 'docs-content/welcome/faqs.md' → 'welcome/faqs.md' (SUMMARY-relative). */
export const docRel = (p) => p.slice(STUDIO.docsRoot.length + 1);
export const docAbs = (rel) => `${STUDIO.docsRoot}/${rel}`;
