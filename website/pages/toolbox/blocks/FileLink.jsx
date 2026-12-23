import React from 'react';
import { Download } from 'lucide-react';
import { assetUrl } from '../../../lib/utils/assetUrl';
import { say } from '../../../shared/say.js';

// GitBook {% file src="..." %} — downloadable attachment. src is already
// rewritten to /docs-assets/... by the transformer.
export default function FileLink({ src, name, caption }) {
  const displayName = name || (src ? src.split('/').pop() : say('Download'));
  const ext = extOf(displayName);
  return (
    <a href={assetUrl(src)} download className="docs-link-card docs-file">
      <span className="docs-file-ext" aria-hidden="true">{ext.toUpperCase()}</span>
      <span className="docs-link-card-text">
        <span className="docs-link-card-title">{displayName}</span>
        <span className="docs-link-card-meta">{caption || say('Download')}</span>
      </span>
      <Download size={18} aria-hidden="true" className="docs-link-card-go" />
    </a>
  );
}

function extOf(name) {
  const m = /\.([a-z0-9]+)$/i.exec(name || '');
  return m ? m[1] : 'file';
}
