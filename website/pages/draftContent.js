/**
 * draftContent.js — the editor's working words, put in place of the
 * published ones. Only ever loaded inside the Studio's preview
 * (toolbox/draftPreview.js imports it when the Studio sends words); no
 * visitor's page loads it.
 *
 * The Studio sends, for each file in website/site.pages.js,
 * the values it edits as studio/core/jsfields.js reads them: plain data,
 * with markers where the source is code rather than data —
 * { $call: 'assetUrl', args: ['/v.mp4'] }, { $ref: 'NAME' },
 * { $source: '…' }. An assetUrl call is resolved here, as the site would;
 * any other marker keeps the value the page already has. So does a
 * template string with ${…} in it: the site's code fills those in.
 *
 * Where each value goes is in draftWords.js, how it is merged in
 * lib/draftMerge.js. Then bumpContent() tells the pages to draw again
 * (lib/contentVersion.js).
 */
import { bumpContent } from '../lib/contentVersion';
import { PUT } from './draftWords';

export { assignInto, merged } from '../lib/draftMerge';

/** files: { 'website/…/file.js': { NAME: value } } → the words on the pages, then a redraw. */
export function showDraftContent(files) {
  if (!files || typeof files !== 'object') return;
  for (const file of Object.keys(PUT)) {
    if (!files[file]) continue;
    try {
      PUT[file](files[file]);
    } catch {
      /* a value mid-edit that doesn't fit: the page keeps what it had */
    }
  }
  bumpContent();
}
