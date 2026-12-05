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
 * They talk over a BroadcastChannel, which only pages of this origin in
 * this browser can join:
 *
 *   tab → Studio    { type: 'hello' }            I'm here: send me everything
 *                   { type: 'bye' }              this tab is closing
 *   Studio → tab    { type: 'studio' }           the Studio just opened: say hello
 *                   { type: 'draft', full, label, manifest, pages, removed }
 *                                                the toolbox as she has it now.
 *                                                `manifest` and `pages` are shaped
 *                                                exactly as the build writes them
 *                                                (scripts/lib/assemble-toolbox.mjs);
 *                                                when `full` is false, `pages` holds
 *                                                only what changed.
 *                   { type: 'show', path }       go to this page
 *                   { type: 'closed' }           the Studio is closing
 *
 * Plain constants: main.jsx reads this for every visitor.
 */
export const PREVIEW_WINDOW = 'neoflix-studio-preview';
export const PREVIEW_CHANNEL = 'neoflix-studio-preview';
