/**
 * SitePage.jsx — the site's own pages (#/site/<which>): the words that
 * live in the site's code rather than in the toolbox.
 *
 *   home          homepage, laptop/tablet/phone     site/HomeEditor.jsx
 *   neoflix       /neoflix and /contact             site/NeoflixEditor.jsx
 *   publications  /publications + paper pages       site/PublicationsEditor.jsx
 *   seo           titles, descriptions, sharing     site/SeoEditor.jsx
 *
 * Beside the editor (unless she closes it): the real page, in a frame,
 * with her working words in it as she types (components/SiteFrame.jsx).
 * Laptop, tablet or phone; videos show as still frames.
 *
 * These files are not part of the GitBook sync, so the mirror warning
 * doesn't apply here.
 */
import React, { Suspense, useEffect } from 'react';
import { lazyView } from '../lib/staleChunk.js';
import PreviewDock from '../components/PreviewDock.jsx';
import { Home, Clapperboard, BookOpen, Share2, ExternalLink, AppWindow } from 'lucide-react';
import TopBar, { ChangeRequestStrip } from '../components/TopBar.jsx';
import { ensurePagesIndex } from '../state/pages.js';
import { STUDIO } from '../config.js';
import { useSettings, setSetting } from '../state/settings.js';
import { openPathInTab } from '../lib/tabPreview.js';
import { IconButton } from '../components/ui.jsx';
import HomeEditor from '../site/HomeEditor.jsx';
import NeoflixEditor from '../site/NeoflixEditor.jsx';
import PublicationsEditor from '../site/PublicationsEditor.jsx';
import SeoEditor from '../site/SeoEditor.jsx';
import '../styles/site.css';

const SiteFrame = lazyView(() => import('../components/SiteFrame.jsx'));

const PAGES = {
  home: { title: 'Homepage', icon: Home, live: '/', sub: 'Headlines for laptop, tablet and phone', Editor: HomeEditor },
  neoflix: { title: 'Neoflix page', icon: Clapperboard, live: '/neoflix', sub: 'The story behind each homepage sentence', Editor: NeoflixEditor },
  publications: { title: 'Publications', icon: BookOpen, live: '/publications', sub: 'The papers, their text and their citations', Editor: PublicationsEditor },
  seo: { title: 'Search & sharing', icon: Share2, live: null, sub: 'How pages look in Google and when shared', Editor: SeoEditor },
};

export default function SitePage({ which = 'home' }) {
  const page = PAGES[which] || PAGES.home;
  const { Editor, icon: Icon } = page;
  const preview = useSettings((s) => s.sitePreview);
  const device = useSettings((s) => s.frameSite);
  const framed = preview === 'split' && page.live;
  const docked = page.live && (preview === 'split' || preview === 'min') ? preview : undefined;
  useEffect(() => {
    ensurePagesIndex().catch(() => {});
  }, []);
  return (
    <>
      <TopBar title={page.title} crumbs={[{ label: 'Site pages' }]} sitePath={page.live} />
      <ChangeRequestStrip />
      <div className="st-panes" data-preview={docked}>
        <div className="st-pane">
          <div className="st-scroll">
            <div className="st-site-page" data-which={which} data-beside={framed || undefined}>
              <div className="st-site-hero">
                <span className="st-site-hero-icon">
                  <Icon size={22} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h1>{page.title}</h1>
                  <p>{page.sub}</p>
                </div>
                {page.live && (
                  <a className="st-btn" href={`${STUDIO.siteUrl}${page.live}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                    <ExternalLink size={14} /> <span className="st-hide-narrow">View live</span>
                  </a>
                )}
              </div>
              <Editor key={which} />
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
                  title={`Preview — ${page.title.toLowerCase()}, with your words`}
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
