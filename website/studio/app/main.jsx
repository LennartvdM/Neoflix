import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/fonts.css';
import './studio.css';
import './styles/overlays.css';
import './styles/feel.css';
import './styles/door.css';
import { applyTheme } from './state/settings.js';
import { ws, boot, takeSignInReturn } from './state/workspace.js';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { trackRecent } from './lib/recent.js';

takeSignInReturn(); // first: the Google sign-in return lives in the URL fragment
applyTheme();
trackRecent();
// Dev only: lets end-to-end checks read the workspace state.
if (import.meta.env.DEV) window.__studio = { ws };
// Started before the first render, so the first frame is already the right
// one: the front door, the welcome back, or the Studio's frame in grey —
// never one flashing by on the way to another.
boot();
createRoot(document.getElementById('studio-root')).render(
  <ErrorBoundary whole>
    <App />
  </ErrorBoundary>
);
