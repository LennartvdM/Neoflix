/**
 * App.jsx — boot, sign-in, and the frame every view sits in.
 */
import React, { lazy, Suspense, useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { boot, useWs, refresh } from './state/workspace.js';
import { useUi, toggleSidebar, openPalette, ui } from './state/ui.js';
import { useSettings, setSetting } from './state/settings.js';
import { useRoute } from './lib/router.js';
import { DialogProvider, Toasts, Spinner, Button, useHotkey, OverlayRoot, Presence } from './components/ui.jsx';
import { PickerHost } from './components/pickers.jsx';
import Sidebar from './components/Sidebar.jsx';
import SignIn from './components/SignIn.jsx';
import DocPage from './views/DocPage.jsx';
import Overview from './views/Overview.jsx';

const ChangeRequests = lazy(() => import('./views/ChangeRequests.jsx'));
const Media = lazy(() => import('./views/Media.jsx'));
const Health = lazy(() => import('./views/Health.jsx'));
const Settings = lazy(() => import('./views/Settings.jsx'));
const SitePage = lazy(() => import('./views/SitePage.jsx'));
const HistoryView = lazy(() => import('./views/HistoryView.jsx'));
const CommandPalette = lazy(() => import('./components/CommandPalette.jsx'));
const Shortcuts = lazy(() => import('./components/Shortcuts.jsx'));

export default function App() {
  const phase = useWs((s) => s.phase);
  useEffect(() => {
    boot();
  }, []);
  return (
    <DialogProvider>
      {phase === 'boot' && <Booting />}
      {phase === 'signin' && <SignIn />}
      {phase === 'fatal' && <Fatal />}
      {phase === 'ready' && <Frame />}
      <PickerHost />
      <Toasts />
      <OverlayRoot />
    </DialogProvider>
  );
}

function Booting() {
  return (
    <div className="st-center">
      <div className="st-row st-muted">
        <Spinner /> Opening the Studio…
      </div>
    </div>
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

function Frame() {
  const route = useRoute();
  const sidebar = useUi((s) => s.sidebar);
  const palette = useUi((s) => s.palette);
  const shortcuts = useUi((s) => s.shortcuts);
  const preview = useSettings((s) => s.preview);

  useHotkey('mod+k', () => openPalette('search'));
  useHotkey('mod+p', () => openPalette('search'));
  useHotkey('mod+shift+p', () => setSetting('preview', preview === 'split' ? 'off' : 'split'));
  useHotkey('mod+\\', toggleSidebar);
  useHotkey('mod+/', () => ui.set({ shortcuts: true }));

  // Pick up other people's saves when the tab comes back into view.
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
  switch (route.view) {
    case 'docs':
      view = route.rest ? <DocPage rel={route.rest} /> : <Overview />;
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
      view = <Overview />;
  }

  return (
    <div className="st-app" data-sidebar={sidebar} onClick={(e) => sidebar === 'open' && window.innerWidth <= 860 && e.target === e.currentTarget && toggleSidebar()}>
      <Sidebar />
      <main className="st-main">
        <Suspense
          fallback={
            <div className="st-center" style={{ minHeight: 200 }}>
              <Spinner />
            </div>
          }
        >
          {view}
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Presence when={palette} ms={180}>
          <CommandPalette />
        </Presence>
        <Presence when={shortcuts} ms={200}>
          <Shortcuts />
        </Presence>
      </Suspense>
    </div>
  );
}
