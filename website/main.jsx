import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { PREVIEW_WINDOW } from "./pages/toolbox/previewChannel";
import "./shared/fonts.css";
import "./index.css";

// Every route is a folder with an index.html (scripts/build-route-html.mjs),
// so Netlify answers /neoflix with a 301 to /neoflix/. The app's addresses
// have no trailing slash — the backdrop, the route order, the navbar and
// the visit counter all compare paths — so drop it before anything reads
// the address. Without this, arriving straight at /neoflix or
// /publications left the page with no video behind it.
if (window.location.pathname.length > 1 && window.location.pathname.endsWith("/")) {
  const { pathname, search, hash } = window.location;
  window.history.replaceState(window.history.state, "", pathname.replace(/\/+$/, "") + search + hash);
}

const start = () => createRoot(document.getElementById("root")).render(<App />);

// The one tab the Studio opened as its preview (previewChannel.js) first
// fetches the editor's working version of the toolbox, so the site opens
// on that and not on a flash of the published one. Every other tab — every
// visitor — starts at once and never loads that code.
if (window.name === PREVIEW_WINDOW) {
  import("./pages/toolbox/draftPreview")
    .then((m) => m.startDraftPreview())
    .catch(() => {})
    .then(start);
} else {
  start();
}
