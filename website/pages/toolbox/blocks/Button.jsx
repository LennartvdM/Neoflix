import React from 'react';
import DocsLink from '../DocsLink';

// GitBook's inline button: <a href="…" class="button primary">Label</a>.
export default function Button({ href, internal, kind, label }) {
  return (
    <p className={`docs-button-row`}>
      <span className={`docs-button docs-button-${kind === 'secondary' ? 'secondary' : 'primary'}`}>
        <DocsLink href={href} internal={internal}>{label}</DocsLink>
      </span>
    </p>
  );
}
