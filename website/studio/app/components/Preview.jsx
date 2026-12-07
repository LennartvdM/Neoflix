/**
 * Preview.jsx — the page beside the editor, on the toolbox itself.
 *
 * The real site in a frame (SiteFrame.jsx): the same code a reader's
 * browser runs, handed her working version of the toolbox over the
 * preview channel, so headings, cards, hints, previous/next and the page's
 * width are exactly a reader's. The toolbox's own navigation is left out —
 * the page tree on the left of the Studio is that navigation.
 *
 * Clicking a link to another toolbox page opens that page in the Studio.
 */
import React from 'react';
import { AppWindow, X } from 'lucide-react';
import { pageSlugFromRelPath } from '../../../scripts/lib/compile-docs.mjs';
import { setSetting, useSettings } from '../state/settings.js';
import { IconButton } from './ui.jsx';
import { openTabPreview } from '../lib/tabPreview.js';
import SiteFrame from './SiteFrame.jsx';

export default function Preview({ rel }) {
  const device = useSettings((s) => s.frameDocs);
  const slug = pageSlugFromRelPath(rel);
  return (
    <SiteFrame
      path={slug ? `/toolbox/${slug}` : '/toolbox'}
      title="Preview — as a reader sees it"
      device={device}
      devices={['fill', 'laptop', 'tablet', 'phone']}
      onDevice={(v) => setSetting('frameDocs', v)}
      actions={
        <>
          <IconButton icon={AppWindow} size="sm" label="See it on the site itself, in a browser tab" onClick={() => openTabPreview(rel)} />
          <IconButton icon={X} size="sm" label="Close preview" onClick={() => setSetting('preview', 'off')} />
        </>
      }
    />
  );
}
