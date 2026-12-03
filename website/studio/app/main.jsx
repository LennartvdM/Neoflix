import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/fonts.css';
import './studio.css';
import './styles/overlays.css';
import './styles/feel.css';
import { applyTheme } from './state/settings.js';
import { ws, takeSignInReturn } from './state/workspace.js';
import App from './App.jsx';
import { trackRecent } from './lib/recent.js';

takeSignInReturn(); // first: the Google sign-in return lives in the URL fragment
applyTheme();
trackRecent();
// Dev only: lets end-to-end checks read the workspace state.
if (import.meta.env.DEV) window.__studio = { ws };
createRoot(document.getElementById('studio-root')).render(<App />);
