/**
 * offPage.jsx — a page of the site that is switched off (site.parts.js): it
 * isn't on the site, but its words can be ready before it is.
 */
import React from 'react';
import { useJsFile } from './useJsFile.js';
import { switchOf } from '../../core/sitePages.js';
import { href } from '../lib/router.js';
import { useWs } from '../state/workspace.js';

/** Is a page that is off on the live site switched on in the version she is in? */
export function useSwitchedOn(page) {
  const s = switchOf(page);
  const file = useJsFile(s?.file || Object.keys(page.files)[0]);
  return !!s && file.get(s.at) === true;
}

/** Above its editor: why there is nothing to see of it yet. */
export function OffNote({ page, allowed }) {
  const on = useSwitchedOn(page);
  const s = switchOf(page);
  // Published already: the site is being built, and this Studio is from before.
  const published = useWs((st) => st.branch === st.live && !st.drafts[s?.file]) && on;
  return (
    <div className="st-site-intro" role="note">
      <p>
        {published ? (
          <>This page is on its way to the site. That takes a few minutes; reload the Studio after that, and you see it beside its words.</>
        ) : on ? (
          <>This page goes live together with this change. Until then you can see it in the change request’s own preview.</>
        ) : (
          <>
            This page isn’t on the site. You can get its words ready here, and nobody sees them until it is switched on
            {s ? <> under {allowed(s.page) ? <a href={href('site', s.page.id)}>{s.page.name}</a> : `${s.page.name}, by an admin`}</> : null}.
          </>
        )}
      </p>
    </div>
  );
}
