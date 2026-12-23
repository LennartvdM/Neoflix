/**
 * SitePage.jsx — the site's own pages (#/site/<which>): the words that
 * live in the site's code rather than in the toolbox.
 *
 * Which pages there are: website/site.pages.js. The editor each one opens:
 * site/editors.js.
 *
 * Beside the editor (unless she closes it): the real page, in a frame,
 * with her working words in it as she types (components/SiteFrame.jsx).
 * Laptop, tablet or phone; videos show as still frames.
 */
import React, { Suspense, useEffect } from 'react';
import { lazyView } from '../lib/staleChunk.js';
import PreviewDock from '../components/PreviewDock.jsx';
import { ExternalLink, AppWindow, QrCode } from 'lucide-react';
import TopBar, { ChangeRequestStrip } from '../components/TopBar.jsx';
import { ensurePagesIndex } from '../state/pages.js';
import { STUDIO } from '../config.js';
import { useSettings, setSetting } from '../state/settings.js';
import { openPathInTab } from '../lib/tabPreview.js';
import { IconButton } from '../components/ui.jsx';
import { SITE_PAGES } from '../../../site.pages.js';
import { mayEdit } from '../../core/sitePages.js';
import { ui, useUi } from '../state/ui.js';
import { useWs } from '../state/workspace.js';
import { editorFor } from '../site/editors.js';
import { pageIcon } from '../site/pageIcons.js';
import { OffNote } from '../site/offPage.jsx';
import '../styles/site.css';

const SiteFrame = lazyView(() => import('../components/SiteFrame.jsx'));

export default function SitePage({ which }) {
  const page = SITE_PAGES.find((p) => p.id === which) || SITE_PAGES[0];
  const role = useWs((s) => s.user?.role);
  const allowed = mayEdit(page, role);
  const Editor = editorFor(page);
  const Icon = pageIcon(page);
  const preview = useSettings((s) => s.sitePreview);
  const device = useSettings((s) => s.frameSite);
  const spot = useUi((s) => (s.spot?.page === page.id ? s.spot.at : null));
  const framed = preview === 'split' && page.live;
  const docked = page.live && (preview === 'split' || preview === 'min') ? preview : undefined;
  useEffect(() => {
    ensurePagesIndex().catch(() => {});
  }, []);
  return (
    <>
      <TopBar title={page.name} crumbs={[{ label: 'Site pages' }]} sitePath={page.live} />
      <ChangeRequestStrip />
      <div className="st-panes" data-preview={docked}>
        <div className="st-pane">
          <div className="st-scroll">
            <div className="st-site-page" data-which={page.id} data-beside={framed || undefined}>
              <div className="st-site-hero">
                <span className="st-site-hero-icon">
                  <Icon size={22} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h1>{page.name}</h1>
                  <p>{page.sub}</p>
                </div>
                {page.live && !page.off && <IconButton icon={QrCode} label="QR code" onClick={() => ui.set({ qr: { title: page.live === '/' ? STUDIO.siteName : page.nav, path: page.live } })} />}
                {page.live && (
                  <a className="st-btn" href={`${STUDIO.siteUrl}${page.live}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                    <ExternalLink size={14} /> <span className="st-hide-narrow">View live</span>
                  </a>
                )}
              </div>
              {page.off && <OffNote page={page} allowed={(p) => mayEdit(p, role)} />}
              {allowed ? (
                <Editor key={page.id} page={page} />
              ) : (
                <div className="st-site-intro">
                  <p>Only the site’s admins can change this. Ask one of them if something here is wrong.</p>
                </div>
              )}
            </div>
          </div>
        </div>
        {page.live && (
          <PreviewDock setting="sitePreview">
            {(controls) => (
              <Suspense fallback={<div className="st-preview" />}>
                <SiteFrame
                  key={which}
                  path={page.live}
                  spot={spot}
                  title={`Preview — ${page.name.toLowerCase()}, with your words`}
                  device={device}
                  devices={['laptop', 'tablet', 'phone']}
                  onDevice={(v) => setSetting('frameSite', v)}
                  actions={
                    <>
                      <IconButton icon={AppWindow} size="sm" label="See it on the site itself, in a browser tab" onClick={() => openPathInTab(page.live)} />
                      {controls}
                    </>
                  }
                />
              </Suspense>
            )}
          </PreviewDock>
        )}
      </div>
    </>
  );
}
