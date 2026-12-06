import React, { useState } from 'react';
import { assetUrl } from '../../lib/utils/assetUrl';
import './publisher-ground.css';

/**
 * The publisher's page as a background graphic: a screenshot of where
 * the paper stands as the version of record (the record's `preview`, a
 * file in public/previews/), as a band across the top of the card or
 * masthead it belongs to, printed in the site's navy, with the paper's cover
 * straddling its lower edge — the old publications page did the same.
 *
 * It says what a list of titles can't: these papers stand in journals
 * of Frontiers, BMJ, Springer Nature, Elsevier and MDPI, not only on
 * this site. Decoration, so it is hidden from assistive technology; the
 * journal is named in words beside it.
 *
 *   paper  on a card on /publications: the page runs out into the card
 *   navy   above a paper page's navy masthead: a clean edge
 *
 * The screenshots are taken by hand (a browser window about 1100px
 * wide, cookie banner dismissed, saved as WebP) and baked; nothing is
 * fetched from the publisher when the page is read.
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
