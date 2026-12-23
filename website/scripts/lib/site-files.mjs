/**
 * site-files.mjs — which files belong to a site, and which are the same on
 * every site.
 *
 * Everything in the repository is shared, except what is listed here. A
 * site's own files are its words, pages, pictures and settings: nothing
 * from outside ever writes over them. The rest (the Studio, the toolbox,
 * the build) comes from Neoflix's repository, where it is developed
 * (PLATFORM.md).
 *
 * A path ending in '/' is a whole folder. New files are shared unless they
 * are added here; the starter site's build fails when shared code needs a
 * file that only this site has.
 */

/** A site has its own version of these; starter/ holds the first one. */
export const OWN = [
  '.github/workflows/update.yml',
  'CLAUDE.md',
  'README.md',
  'docs-content/',
  'website/App.jsx',
  'website/holders.config.js',
  'website/site.contributions.js',
  'website/site.config.js',
  'website/site.nav.js',
  'website/shared-code.json',
  'website/site.pages.js',
  'website/site.parts.js',
  'website/site.start.js',
  'website/pages/home/',
  'website/pages/draftWords.js',
  'website/pages/privacy/ours.js',
  'website/pages/publications/content.js',
  'website/pages/publications/records.js',
  'website/pages/stories/',
  'website/pages/toolbox/legacyGitbookUrls.js',
  'website/pages/toolbox/legacySlugMap.js',
  'website/pages/toolbox/movedPages.js',
  'website/public/',
  'website/shared/backdrop/decks.js',
  'website/shared/routeMeta.js',
  'website/shared/worldmap/',
];

/** Only Neoflix has these: its pages, its motion, its map, its notes. */
export const NEOFLIX = [
  'starter/',
  '.github/workflows/starter.yml',
  'AUDIT.md',
  'CONTENT.md',
  'PLATFORM.md',
  'website/README.md',
  'website/framer-map/',
  'website/pages/README.md',
  'website/pages/lessons/',
  'website/pages/neoflix/',
  'website/pages/publications/README.md',
  'website/pages/publications/PaperCover.jsx',
  'website/pages/publications/PaperPage.jsx',
  'website/pages/publications/PublicationBundle.jsx',
  'website/pages/publications/PublicationsIndex.jsx',
  'website/pages/publications/PublicationsPage.jsx',
  'website/pages/publications/PublisherGround.jsx',
  'website/pages/publications/paper-cover.css',
  'website/pages/publications/paper-page.css',
  'website/pages/publications/publication-bundle.css',
  'website/pages/publications/publications-index.css',
  'website/pages/publications/publisher-ground.css',
  'website/pages/parents/',
  'website/pages/proposal/',
  'website/pages/session/',
  'website/pages/watch-together/',
  'website/pages/worksheet/',
  'website/scripts/new-site.mjs',
  'website/scripts/film-strip.mjs',
  'website/scripts/hands-bench.mjs',
  'website/scripts/travelling-check.mjs',
  'website/scripts/travelling-clips.mjs',
  'website/scripts/travelling-corridors.mjs',
  'website/scripts/travelling-gestures.mjs',
  'website/scripts/travelling-hop.mjs',
  'website/scripts/travelling-motion.mjs',
  'website/scripts/travelling-sweep.mjs',
  'website/scripts/wheel-recordings.json',
  'website/shared/BlogPage.jsx',
  'website/shared/Footer.jsx',
  'website/shared/IllustrationClip.jsx',
  'website/shared/README.md',
  'website/shared/backdrop/BackdropCell.jsx',
  'website/shared/backdrop/BackdropProvider.jsx',
  'website/shared/motion/HeroScrollCue.jsx',
  'website/shared/motion/ScrollSection.jsx',
  'website/shared/motion/ScrollSnap.jsx',
  'website/shared/motion/SectionManager.jsx',
  'website/studio/app/assets/site-peeks/',
  'website/travelling/',
];

/** Tests that read Neoflix's own pages, papers or toolbox. They guard the shared code, here. */
NEOFLIX.push(
  ...['accounts', 'change-summary', 'diary', 'draft-content', 'gate', 'gitbook-fuzz', 'gitbook-roundtrip', 'home-model', 'jsfields', 'new-paper', 'new-site', 'overlay-geometry', 'parents', 'proposal', 'publications', 'session', 'sort-tabs', 'summary', 'toolbox-addresses', 'toolbox-cards', 'toolbox-peek', 'toolbox-search', 'toolbox-topology', 'travelling', 'visits', 'workspace-safety'].map(
    (name) => `website/studio/test/${name}.test.mjs`,
  ),
  'website/studio/test/workspace/',
);

/** In a folder that is a site's own, these are shared after all. */
const SHARED = ['website/public/fonts/'];

const within = (list, path) => list.some((p) => (p.endsWith('/') ? path.startsWith(p) : p === path));

/** Is this file a site's own? */
export const isOwn = (path) => !within(SHARED, path) && within(OWN, path);

/** Is this file the same on every site? */
export const isShared = (path) => within(SHARED, path) || !(within(OWN, path) || within(NEOFLIX, path));
