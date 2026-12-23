import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Printer } from 'lucide-react';
import { getPage, loadPages, pageMeta, pagesReady, resolveSlug, topology, toolboxVersion, watchToolbox } from './docsIndex';
import { slugAt } from './address.js';
import { citeToolbox, paperAst, partsOf } from './paperAst';
import { checkedOn, inWords } from './checked';
import DocsNode from './DocsNode';
import { ChecklistProvider } from './blocks/Checklist';
import { PARENT_ORGANIZATION, SITE_HOST, SITE_URL, TOOLBOX_NAME } from '../../site.config.js';
import { say, LOCALE } from '../../shared/say.js';
import './docs.css';
import './whole-toolbox.css';

/**
 * The whole toolbox as one document (/toolbox/print), to print, to save as a
 * PDF or to refer to: a cover, the contents, and every page in order. A
 * reader can leave levels out.
 *
 * It is drawn from the same compiled pages as the toolbox, so nobody keeps it
 * up to date. The browser makes the PDF: nothing to build, nothing to store.
 * Loaded only when someone opens it (ToolboxPage.jsx).
 */
const anchor = (slug) => `page-${slug.replace(/[^a-z0-9]+/gi, '-') || 'welcome'}`;

export default function WholeToolbox() {
  const version = useSyncExternalStore(watchToolbox, toolboxVersion, toolboxVersion);
  const [ready, setReady] = useState(pagesReady);
  useEffect(() => {
    let live = true;
    loadPages().then(() => live && setReady(true), () => {});
    return () => { live = false; };
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps -- the toolbox changes only in the editor's preview
  const parts = useMemo(() => partsOf(topology), [version]);
  const [left, setLeft] = useState(() => new Set()); // parts left out
  const shown = parts.filter((p) => !left.has(p.key));
  const flip = (key) =>
    setLeft((was) => {
      const next = new Set(was);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  const paper = useRef(null);
  // A link to a page that is in the document goes there, in the PDF as well;
  // any other link keeps its address on the site.
  useEffect(() => {
    const here = new Set(shown.flatMap((p) => p.pages.map((x) => x.slug)));
    for (const a of paper.current?.querySelectorAll('.docs-body a[href]') || []) {
      const to = (a.dataset.to ??= a.getAttribute('href'));
      const slug = to.startsWith('/toolbox') ? resolveSlug(slugAt(to)) : null;
      a.setAttribute('href', slug != null && here.has(slug) ? `#${anchor(slug)}` : to);
    }
  });
  const follow = (e) => {
    const href = e.target.closest('a')?.getAttribute('href');
    if (!href?.startsWith('#')) return;
    e.preventDefault();
    e.stopPropagation(); // the link's own handler would leave the document
    document.getElementById(href.slice(1))?.scrollIntoView();
  };

  const [waiting, setWaiting] = useState(false);
  const print = async () => {
    setWaiting(true);
    const pictures = [...paper.current.querySelectorAll('img')];
    for (const img of pictures) img.loading = 'eager';
    await Promise.race([Promise.all(pictures.map((img) => img.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 20000))]);
    setWaiting(false);
    window.print();
  };

  const now = new Date();
  const day = now.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <div className="docs-scroll whole">
      <div className="whole__bar">
        <fieldset>
          <legend>{say('Print the toolbox, or save it as a PDF')}</legend>
          {parts.length > 1 && parts.map((p) => (
            <label key={p.key}>
              <input type="checkbox" checked={!left.has(p.key)} onChange={() => flip(p.key)} />
              {p.name}
            </label>
          ))}
        </fieldset>
        <button type="button" onClick={print} disabled={!ready || waiting || !shown.length}>
          <Printer size={16} aria-hidden="true" />
          {say(waiting ? 'Getting the pictures…' : 'Print or save')}
        </button>
      </div>

      <div className="whole__paper" ref={paper} onClickCapture={follow} aria-busy={!ready}>
        <header className="whole__cover">
          <h1>{TOOLBOX_NAME}</h1>
          {PARENT_ORGANIZATION && <p>{PARENT_ORGANIZATION}</p>}
          <p>
            {say('As it was on {site} on {day}. The toolbox changes; the newest version is always there.', { site: SITE_HOST, day })}
          </p>
          <p className="whole__cite">
            <b>{say('To refer to it')}</b>
            {citeToolbox({ name: TOOLBOX_NAME, by: PARENT_ORGANIZATION, url: `${SITE_URL}/toolbox`, now })}
          </p>
        </header>

        <nav className="whole__contents" aria-label={say('Contents')}>
          <h2>{say('Contents')}</h2>
          <ol>
            {shown.flatMap((p) =>
              p.pages.map((x) => (
                <li key={x.slug} data-depth={x.depth}>
                  <a href={`#${anchor(x.slug)}`}>
                    {x.number && <span>{x.number}</span>}
                    {x.title}
                  </a>
                </li>
              )),
            )}
          </ol>
        </nav>

        {ready && shown.flatMap((p) => p.pages.map((x) => <Page key={x.slug} {...x} version={version} />))}
      </div>
    </div>
  );
}

const Page = React.memo(function Page({ slug, number, title, depth, version }) {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- as above
  const page = useMemo(() => getPage(slug), [slug, version]);
  const ast = useMemo(() => paperAst(page?.ast), [page]);
  const description = page?.frontmatter?.description ?? pageMeta[slug]?.description;
  const checked = checkedOn(page?.frontmatter);
  return (
    <article className="docs-article whole__page" id={anchor(slug)} data-depth={depth}>
      <h2 className="docs-title">
        {number && <span className="docs-title-num">{number}</span>}
        {title}
      </h2>
      {description && <p className="docs-description">{description}</p>}
      <ChecklistProvider pageKey={`paper:${slug}`} ast={ast} persist={false}>
        <div className="docs-body">{ast ? <DocsNode node={ast} /> : null}</div>
      </ChecklistProvider>
      {checked && <p className="docs-checked">{say('Last checked on {day}', { day: inWords(checked, LOCALE) })}</p>}
    </article>
  );
});

