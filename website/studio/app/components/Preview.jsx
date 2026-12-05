/**
 * Preview.jsx — the page exactly as the toolbox renders it.
 *
 * Not an approximation: the markdown the editor just produced goes
 * through the SAME compiler the build uses (scripts/lib/compile-docs.mjs)
 * and is drawn by the SAME components the live site uses
 * (pages/toolbox/DocsNode.jsx + docs.css). Only asset URLs differ — they
 * point at this version's files instead of the built /docs-assets/.
 *
 * Clicking a link to another toolbox page opens that page in the Studio.
 */
import React, { useMemo } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { Eye, X } from 'lucide-react';
import { compilePage } from '../../../scripts/lib/compile-docs.mjs';
import DocsNode from '../../../pages/toolbox/DocsNode.jsx';
import { ChecklistProvider, ChecklistBar } from '../../../pages/toolbox/blocks/Checklist.jsx';
import { TransitionProvider } from '../../../shared/motion/TransitionContext.jsx';
import '../../../pages/toolbox/docs.css';
import { useFiles, assetUrl } from '../state/workspace.js';
import { usePagesIndex } from '../state/pages.js';
import { setSetting } from '../state/settings.js';
import { go } from '../lib/router.js';
import { STUDIO } from '../config.js';
import { IconButton } from './ui.jsx';

export default function Preview({ rel, text }) {
  const files = useFiles();
  const pages = usePagesIndex((s) => s.pages);
  const ctx = useMemo(() => {
    const prefix = `${STUDIO.assetsDir}/`;
    const assetMap = new Map(files.filter((f) => f.path.startsWith(prefix)).map((f) => [f.path.slice(prefix.length), f.path.slice(prefix.length)]));
    const pageSlugs = new Set(Object.values(pages).map((p) => p.slug));
    return { assetMap, pageSlugs, assetUrl: (name) => assetUrl(prefix + name) };
  }, [files, pages]);

  const compiled = useMemo(() => {
    try {
      return { ok: true, ...compilePage(text, rel, ctx) };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }, [text, rel, ctx]);

  const bySlug = useMemo(() => Object.fromEntries(Object.values(pages).map((p) => [p.slug, p.rel])), [pages]);

  const onClickCapture = (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('/toolbox')) {
      e.preventDefault();
      e.stopPropagation();
      const slug = decodeURIComponent(href.replace(/^\/toolbox\/?/, '').split('#')[0]);
      if (bySlug[slug] != null) go('docs', bySlug[slug]);
    } else if (!/^https?:/i.test(href)) {
      e.preventDefault();
    }
  };

  return (
    <section className="st-preview" aria-label="Preview">
      <div className="st-preview-bar">
        <Eye size={13} /> Preview — rendered by the live toolbox’s own components
        <span className="st-spacer" />
        <IconButton icon={X} size="sm" label="Close preview" onClick={() => setSetting('preview', 'off')} />
      </div>
      <div className="st-preview-frame st-preview-site" onClickCapture={onClickCapture}>
        <MemoryRouter initialEntries={[`/toolbox/${compiled.slug || ''}`]}>
          <TransitionProvider>
            {/* The site's paper, at the site's reading width: what she sees here is what a reader gets. */}
            <article className="docs-article" style={{ maxWidth: 760, margin: '0 auto', background: 'var(--cream)', borderRadius: 22, padding: '36px 40px 40px', boxShadow: 'var(--st-shadow-sm)' }}>
              {compiled.ok ? (
                <>
                  <h1 className="docs-title">{compiled.title}</h1>
                  {compiled.frontmatter?.description && <p className="docs-description">{compiled.frontmatter.description}</p>}
                  {/* The reader's checklists work here too, but nothing is remembered: this isn't her copy of the page. */}
                  <ChecklistProvider pageKey="studio-preview" ast={compiled.ast} persist={false}>
                    <div className="docs-body">
                      <DocsNode node={compiled.ast} />
                    </div>
                    <ChecklistBar print={false} />
                  </ChecklistProvider>
                </>
              ) : (
                <p style={{ color: '#cf3f3f' }}>This page doesn’t compile: {compiled.error}</p>
              )}
            </article>
          </TransitionProvider>
        </MemoryRouter>
      </div>
    </section>
  );
}
