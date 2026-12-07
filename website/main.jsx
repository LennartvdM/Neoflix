import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { PREVIEW_WINDOW, isSideWindow } from "./pages/toolbox/previewChannel";
import "./shared/fonts.css";
import "./index.css";

const start = () => createRoot(document.getElementById("root")).render(<App />);

// The one tab the Studio opened as its preview (previewChannel.js), and
// the frame it draws beside its editor, first
// fetches the editor's working version of the toolbox, so the site opens
// on that and not on a flash of the published one. Every other tab — every
// visitor — starts at once and never loads that code.
// The Studio's frame beside its editor is the same, drawn without the
// toolbox's navigation and with still frames for videos (previewChannel.js).
const side = isSideWindow(window.name);
if (side) document.documentElement.setAttribute("data-studio-side", "");
if (window.name === PREVIEW_WINDOW || side) {
  import("./pages/toolbox/draftPreview")
    .then((m) => m.startDraftPreview({ side }))
    .catch(() => {})
    .then(start);
} else {
  start();
}
