/**
 * App.jsx — boot, sign-in, and the frame every view sits in.
 */
import React, { Suspense, useEffect, useRef, useState } from 'react';
import { lazyView } from './lib/staleChunk.js';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { boot, useWs, refresh } from './state/workspace.js';
import { useUi, toggleSidebar, openPalette, ui } from './state/ui.js';
import { useSettings, setSetting } from './state/settings.js';
import { useRoute } from './lib/router.js';
import { startTabPreview } from './lib/tabPreview.js';
import { DialogProvider, Toasts, Spinner, Button, useHotkey, OverlayRoot, Presence } from './components/ui.jsx';
import { usePresence } from './components/overlay.jsx';
import Stage, { ShellSkeleton } from './components/Stage.jsx';
import Reauth, { SignedOutBanner } from './components/Reauth.jsx';
import Welcome from './components/Welcome.jsx';
import { PickerHost } from './components/pickers.jsx';
import Sidebar from './components/Sidebar.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import SignIn, { Arrival } from './components/SignIn.jsx';
import DocPage from './views/DocPage.jsx';
import Overview from './views/Overview.jsx';
import { MyOverview, NotYours } from './components/KeepsPages.jsx';
import { useGranted } from './state/mine.js';
import { covers } from '../core/grants.js';
import { docAbs } from './config.js';

const ChangeRequests = lazyView(() => import('./views/ChangeRequests.jsx'));
const Media = lazyView(() => import('./views/Media.jsx'));
const Health = lazyView(() => import('./views/Health.jsx'));
const Replace = lazyView(() => import('./views/Replace.jsx'));
const Visitors = lazyView(() => import('./views/Visitors.jsx'));
const SentIn = lazyView(() => import('./views/SentIn.jsx'));
const Holders = lazyView(() => import('./views/Holders.jsx'));
const Settings = lazyView(() => import('./views/Settings.jsx'));
const SitePage = lazyView(() => import('./views/SitePage.jsx'));
const HistoryView = lazyView(() => import('./views/HistoryView.jsx'));
const CommandPalette = lazyView(() => import('./components/CommandPalette.jsx'));
const Shortcuts = lazyView(() => import('./components/Shortcuts.jsx'));
const WordDialog = lazyView(() => import('./components/WordDialog.jsx'));
const InsideDialog = lazyView(() => import('./components/InsideDialog.jsx'));
const CorrectionsDialog = lazyView(() => import('./components/CorrectionsDialog.jsx'));
const QrDialog = lazyView(() => import('./components/QrDialog.jsx'));

// How long the stage takes to dissolve into the Studio (door.css: st-stage-out).
const STAGE_OUT_MS = 620;

export default function App() {
  const phase = useWs((s) => s.phase);
  const arriving = useWs((s) => !!s.arrival);
  // The stage holds the front door, and the welcome for someone coming back
  // from Google. It stays mounted while it dissolves, with the Studio
  // already coming up underneath. (boot() is called from main.jsx.)
  const onStage = phase === 'signin' || (phase === 'boot' && arriving);
  const { mounted: stage, state } = usePresence(onStage, STAGE_OUT_MS);
  const card = useRef('door');
  if (onStage) card.current = phase === 'signin' ? 'door' : 'arrival';
  return (
    <DialogProvider>
      {phase === 'boot' && !arriving && <ShellSkeleton />}
      {phase === 'fatal' && <Fatal />}
      {phase === 'ready' && <Frame viaStage={stage} />}
      {stage && <Stage state={state}>{card.current === 'door' ? <SignIn /> : <Arrival />}</Stage>}
      <PickerHost />
      <Toasts />
      <OverlayRoot />
    </DialogProvider>
  );
}

function Fatal() {
  const error = useWs((s) => s.error);
  return (
    <div className="st-center">
      <div className="st-signin">
        <AlertTriangle size={28} color="var(--st-danger)" />
        <h1>The Studio couldn’t start</h1>
        <p className="st-muted">{error}</p>
        <Button icon={RefreshCw} variant="primary" onClick={boot}>
          Try again
        </Button>
      </div>
    </div>
  );
}

function Frame({ viaStage }) {
  const route = useRoute();
  const granted = useGranted();
  const [entering] = useState(!!viaStage); // came in through the door: rise into place as the stage clears
  const sidebar = useUi((s) => s.sidebar);
  const palette = useUi((s) => s.palette);
  const shortcuts = useUi((s) => s.shortcuts);
  const qr = useUi((s) => s.qr);
  const word = useUi((s) => s.word);
  const inside = useUi((s) => s.inside);
  const corrections = useUi((s) => s.corrections);
  const preview = useSettings((s) => s.preview);
  const sitePreview = useSettings((s) => s.sitePreview);
  // One key for the preview beside the editor, whichever editor is open.
  const previewKey = route.view === 'site' ? 'sitePreview' : 'preview';
  const previewOn = (route.view === 'site' ? sitePreview : preview) === 'split';

  useHotkey('mod+k', () => openPalette('search'));
  useHotkey('mod+p', () => openPalette('search'));
  useHotkey('mod+shift+p', () => setSetting(previewKey, previewOn ? 'off' : 'split'));
  useHotkey('mod+\\', toggleSidebar);
  useHotkey('mod+/', () => ui.set({ shortcuts: true }));

  // A preview tab left open from an earlier visit picks up where it was.
  useEffect(() => startTabPreview(), []);

  // Pick up other people's saves when the tab comes back into view.
  // (refresh() does nothing while she is signed out.)
  useEffect(() => {
    const on = () => document.visibilityState === 'visible' && refresh().catch(() => {});
    document.addEventListener('visibilitychange', on);
    const id = setInterval(on, 120000);
    return () => {
      document.removeEventListener('visibilitychange', on);
      clearInterval(id);
    };
  }, []);

  let view;
  const home = granted ? <MyOverview /> : <Overview />;
  const theirs = !granted || ['home', 'changes', 'settings'].includes(route.view);
  const kept = granted && ['docs', 'history'].includes(route.view) && route.rest;
  if (!theirs && !(kept && covers(granted, docAbs(route.rest)))) view = kept ? <NotYours rel={route.rest} /> : <NotYours />;
  else switch (route.view) {
    case 'docs':
      view = route.rest ? <DocPage rel={route.rest} /> : home;
      break;
    case 'changes':
      view = <ChangeRequests id={route.rest || null} />;
      break;
    case 'media':
      view = <Media />;
      break;
    case 'health':
      view = <Health />;
      break;
    case 'words':
      view = <Replace />;
      break;
    case 'visitors':
      view = <Visitors />;
      break;
    case 'sent-in':
      view = <SentIn />;
      break;
    case 'holders':
      view = <Holders />;
      break;
    case 'settings':
      view = <Settings />;
      break;
    case 'site':
      view = <SitePage which={route.rest || 'home'} />;
      break;
    case 'history':
      view = <HistoryView path={route.rest} />;
      break;
    default:
      view = home;
  }

  return (
    <div className="st-app" data-sidebar={sidebar} data-entering={entering || undefined} onClick={(e) => sidebar === 'open' && window.innerWidth <= 860 && e.target === e.currentTarget && toggleSidebar()}>
      <Sidebar />
      <main className="st-main">
        <SignedOutBanner />
        <ErrorBoundary resetKey={`${route.view}:${route.rest || ''}`}>
          <Suspense
            fallback={
              <div className="st-center" style={{ minHeight: 200 }}>
                <Spinner />
              </div>
            }
          >
            {view}
          </Suspense>
        </ErrorBoundary>
      </main>
      <Suspense fallback={null}>
        <Presence when={palette} ms={180}>
          <CommandPalette />
        </Presence>
        <Presence when={shortcuts} ms={200}>
          <Shortcuts />
        </Presence>
        <Presence when={!!word} ms={200}>
          <WordDialog />
        </Presence>
        <Presence when={!!corrections} ms={200}>
          <CorrectionsDialog />
        </Presence>
        <Presence when={!!inside} ms={200}>
          <InsideDialog />
        </Presence>
        <Presence when={!!qr} ms={200}>
          <QrDialog />
        </Presence>
      </Suspense>
      <Reauth />
      <Welcome />
    </div>
  );
}
