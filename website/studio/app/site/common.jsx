/** common.jsx — layout pieces shared by the site-copy editors. */
import React, { useState } from 'react';
import { ChevronRight, FileWarning } from 'lucide-react';
import { Empty } from '../components/ui.jsx';

export function SiteSection({ icon: Icon, title, sub, children, collapsible = false, defaultOpen = !collapsible, id }) {
  const [open, setOpen] = useState(defaultOpen);
  const head = (
    <>
      {Icon && (
        <span className="st-site-section-icon">
          <Icon size={16} />
        </span>
      )}
      <span className="st-site-section-title">
        <strong>{title}</strong>
        {sub && <span>{sub}</span>}
      </span>
      {collapsible && <ChevronRight size={16} className="st-site-chevron" data-open={open || undefined} />}
    </>
  );
  return (
    <section className="st-site-section" id={id}>
      {collapsible ? (
        <button type="button" className="st-site-section-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {head}
        </button>
      ) : (
        <div className="st-site-section-head">{head}</div>
      )}
      {open && <div className="st-site-section-body">{children}</div>}
    </section>
  );
}

export function SiteLoading() {
  return (
    <div className="st-site-loading" aria-busy="true" aria-label="Loading">
      {[0, 1, 2].map((i) => (
        <div key={i} className="st-skeleton" style={{ height: i ? 220 : 64, borderRadius: 14, marginBottom: 16 }} />
      ))}
    </div>
  );
}

export function FileProblem({ file }) {
  return (
    <Empty icon={FileWarning} title={file.status === 'missing' ? 'This file isn’t in this version' : 'This file couldn’t be read'}>
      <code>{file.path}</code>
      {file.error && <div style={{ marginTop: 6 }}>{file.error}</div>}
    </Empty>
  );
}
