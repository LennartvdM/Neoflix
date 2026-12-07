/**
 * previewChannel.js — how the Studio and its preview tab find each other.
 *
 * The editor can open the real site in a browser tab and read her working
 * version there, before any of it is published. Two tabs of one browser,
 * same origin, nothing on a server:
 *
 *   the Studio (studio/app/lib/tabPreview.js) opens the tab with
 *   window.open(…, PREVIEW_WINDOW). A tab's name survives reloads and
 *   every navigation inside it, so that one tab stays "the preview"
 *   and its address bar shows the page's real address.
 *
 *   the site (main.jsx) starts pages/toolbox/draftPreview.js in a tab
 *   with that name, and only there: no visitor's tab has it.
 *
 * The Studio also draws the site inside itself, beside the editor: an
 * iframe named SIDE_WINDOW (studio/app/components/SiteFrame.jsx). It
 * runs the same code on the same channel, with three differences: the
 * toolbox's navigation is hidden (the Studio has its own), videos are
 * still frames (lib/utils/reducedMedia.js), and there is no label in the
 * corner (the Studio frames it).
 *
 * They talk over a BroadcastChannel, which only pages of this origin in
 * this browser can join:
 *
 *   tab → Studio    { type: 'hello', id }        I'm here: send me everything
 *                   { type: 'bye', id }          this tab is closing
 *                   { type: 'open', id, path }   (the Studio's frame) a link to this
 *                                                page was clicked: open it in the Studio
 *   Studio → tab    { type: 'studio' }           the Studio just opened: say hello
 *                   { type: 'draft', full, label, manifest, pages, removed }
 *                                                the toolbox as she has it now.
 *                                                `manifest` and `pages` are shaped
 *                                                exactly as the build writes them
 *                                                (scripts/lib/assemble-toolbox.mjs);
 *                                                when `full` is false, `pages` holds
 *                                                only what changed.
 *                   { type: 'content', files }   the site's own words as she has
 *                                                them: for each file in
 *                                                PREVIEW_CONTENT, its named values
 *                                                as studio/core/jsfields.js reads
 *                                                them (pages/draftContent.js puts
 *                                                them in place)
 *                   { type: 'show', path }       go to this page
 *                   { type: 'closed' }           the Studio is closing
 *
 * Plain constants: main.jsx reads this for every visitor.
 */
export const PREVIEW_WINDOW = 'neoflix-studio-preview';
export const PREVIEW_CHANNEL = 'neoflix-studio-preview';
// The frame inside the Studio. A prefix, so the Studio can number its frames.
export const SIDE_WINDOW = 'neoflix-studio-side';
export const isSideWindow = (name) => typeof name === 'string' && name.startsWith(SIDE_WINDOW);
// A frame standing in for a phone or a tablet says so in its name: the site
// picks its tablet layout by touch (lib/hooks/useTabletLayout.js), and a
// frame on her laptop has none.
export const SIDE_TOUCH = '-touch';
export const isTouchSideWindow = (name) => isSideWindow(name) && name.includes(SIDE_TOUCH);

// The files whose words the Studio edits, and the names it edits in each
// (CLAUDE.md rule 13). The Studio reads these values from her working
// copy and the preview puts them in place of the published ones.
export const PREVIEW_CONTENT = {
  'website/pages/home/content.js': ['TAGLINE'],
  'website/pages/home/intro/RecordReflectRefine.jsx': ['WORDS'],
  'website/pages/home/story/story.data.js': ['STORIES'],
  'website/pages/home/HomePhone.jsx': ['MOBILE_PANELS'],
  'website/pages/neoflix/content.js': ['sections'],
  'website/pages/publications/content.js': ['PUBLICATIONS_INTRO', 'PUBLICATIONS_PAPERS', 'PUBLICATIONS_PARTS', 'baseSections'],
  'website/pages/publications/records.js': ['publicationRecords', 'publicationOrder'],
};
