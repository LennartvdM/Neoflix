import React, { useState } from 'react';
import { assetUrl } from '../../lib/utils/assetUrl';
import './publisher-ground.css';

/**
 * The publisher's page as a background graphic: a screenshot of where
 * the paper stands as the version of record (the record's `preview`, a
 * file in public/previews/), laid into the card or masthead it belongs
 * to and faded into it — the old publications page did the same.
 *
 * It says what a list of titles can't: these papers stand in journals
 * of Frontiers, BMJ, Springer Nature, Elsevier and MDPI, not only on
 * this site. Decoration, so it is hidden from assistive technology; the
 * journal is named in words beside it.
 *
 *   paper  under the cream of a card on /publications, washed out
 *          towards the text
 *   navy   under a paper page's navy masthead, behind a navy veil
 *
 * The screenshots are taken by hand (a browser window about 1100px
 * wide, cookie banner dismissed, saved as WebP) and baked;
 * nothing is fetched from the publisher when the page is read.
 */
export default function PublisherGround({ record, tone = 'paper', className = '' }) {
  const [failed, setFailed] = useState(false);
  if (!record?.preview || failed) return null;
  return (
    <div className={`publisher-ground publisher-ground--${tone} ${className}`.trim()} aria-hidden="true">
      {/* Not loading="lazy": inside the page's own scroller Chromium
          sometimes never fetched a lazy image scrolled past quickly. The
          six WebPs come to ~350 KB and ask for low priority instead. */}
      <img src={assetUrl(record.preview)} alt="" fetchpriority="low" decoding="async" draggable="false" onError={() => setFailed(true)} />
    </div>
  );
}
