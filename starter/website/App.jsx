import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './shared/Navbar';
import MobileDock from './shared/MobileDock';
import RouteSlider from './shared/motion/RouteSlider';
import { TransitionProvider } from './shared/motion/TransitionContext';
import ErrorBoundary from './shared/ErrorBoundary';
import { countView } from './lib/visits';
import useTabletLayout from './lib/hooks/useTabletLayout';
import useDocumentMeta from './lib/hooks/useDocumentMeta';
import { takes } from './shared/contributions.js';
import { PARTS } from './site.parts.js';
import { say } from './shared/say.js';

// Every page is its own chunk. A new page: a line here and in the routes
// below, its title in shared/routeMeta.js, its fields in site.pages.js, their
// place in pages/draftWords.js, and its entry in site.nav.js (website/RULES.md).
const Home = lazy(() => import('./pages/home/Home'));
const ToolboxPage = lazy(() => import('./pages/toolbox/ToolboxPage'));
const PrivacyPage = lazy(() => import('./pages/privacy/PrivacyPage'));
const StoriesPage = lazy(() => import('./pages/stories/StoriesPage'));
const PapersPage = lazy(() => import('./pages/papers/PapersPage'));
const PaperPage = lazy(() => import('./pages/papers/PaperPage'));
// Pages made in the Studio, each at its own address, and “Page not found” for the rest.
const OwnPage = lazy(() => import('./pages/own/OwnPage'));

function AppShell() {
  const { pathname } = useLocation();
  const { width } = useTabletLayout();
  useDocumentMeta();
  // The cookieless visitor count (lib/visits.js; read in the Studio).
  React.useEffect(() => {
    countView(pathname);
  }, [pathname]);
  // Another page: move focus into it, so a screen reader says so.
  const main = React.useRef(null);
  const first = React.useRef(true);
  React.useEffect(() => {
    if (!first.current) main.current?.focus({ preventScroll: true });
    first.current = false;
  }, [pathname]);

  return (
    <div className="min-h-screen">
      <a className="skip-link" href="#main-content">
        {say('Skip to content')}
      </a>
      <div aria-hidden="true" style={{ position: 'fixed', inset: 0, background: '#2f5d62' }} />
      <Navbar />
      <main id="main-content" ref={main} tabIndex={-1} style={{ outline: 'none' }}>
        <ErrorBoundary>
          <RouteSlider>
            {(location) => (
              <Suspense fallback={null}>
                <Routes location={location}>
                  <Route path="/" element={<Home />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  {takes('stories') && <Route path="/stories" element={<StoriesPage />} />}
                  {PARTS.publications.on && <Route path="/publications" element={<PapersPage />} />}
                  {PARTS.publications.on && <Route path="/publications/:slug" element={<PaperPage />} />}
                  <Route path="/toolbox/*" element={<ToolboxPage />} />
                  <Route path="*" element={<OwnPage />} />
                </Routes>
              </Suspense>
            )}
          </RouteSlider>
        </ErrorBoundary>
      </main>
      {width > 0 && width < 600 ? <MobileDock /> : null}
    </div>
  );
}

export default function App() {
  return (
    <Router basename={import.meta.env.BASE_URL?.replace(/\/$/, '') || ''}>
      <TransitionProvider>
        <AppShell />
      </TransitionProvider>
    </Router>
  );
}
