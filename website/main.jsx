import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { PREVIEW_WINDOW } from "./pages/toolbox/previewChannel";
import "./shared/fonts.css";
import "./index.css";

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
