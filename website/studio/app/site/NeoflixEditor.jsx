/**
 * NeoflixEditor.jsx — the /neoflix page (and /contact, its last section).
 *
 * Laptop and phone read the SAME `sections` array here, so one edit
 * reaches both. Section ids are what the homepage's sentences link to,
 * so they are shown but not editable.
 */
import React, { useMemo } from 'react';
import { Film, Link as LinkIcon, Mail, GripVertical } from 'lucide-react';
import { useJsFile } from './useJsFile.js';
import { TextField, MarkdownField, LaptopPreview } from './fields.jsx';
import { stillFor } from './homeModel.js';
import { SiteLoading, FileProblem } from './common.jsx';
import { Badge } from '../components/ui.jsx';
import { placeDrop } from './sortTabs.js';
import { useSortable } from '../lib/useSortable.js';

export const NEOFLIX_FILE = 'website/pages/neoflix/content.js';
const HOME_STORY = 'website/pages/home/story/story.data.js';

const paragraphs = (md) => String(md || '').split(/\n\s*\n/).filter((p) => p.trim()).length;

export default function NeoflixEditor() {
  const file = useJsFile(NEOFLIX_FILE);
  const story = useJsFile(HOME_STORY);
  const homeLinks = useMemo(() => {
    const map = {};
    for (const key of ['pressure', 'reflection'])
      for (const h of story.items(`STORIES.${key}.headlines`)) if (h?.sectionTarget) map[h.sectionTarget] = `${h.firstLine} ${h.secondLine}`.replace(/‑/g, '-');
    return map;
  }, [story]);

  if (file.status === 'error' || file.status === 'missing') return <FileProblem file={file} />;
  if (file.status !== 'ready') return <SiteLoading />;
  const sections = file.items('sections');

  return (
    <div className="st-site-split">
      <SectionList file={file} sections={sections} />
      <div className="st-site-main">
        <div className="st-site-intro">
          <p>
            The Neoflix page tells the story behind the homepage, one section per sentence. Laptops and phones show the same text, so each change here appears on both. Links in bold usually lead into the toolbox.
          </p>
        </div>
        {sections.map((s, i) => {
          const base = `sections[id=${s?.id}]`;
          const video = s?.video;
          const n = paragraphs(s?.content);
          return (
            <article key={s?.id || i} className="st-pair st-site-article" id={`sec-${s?.id}`}>
              <header className="st-pair-head">
                <span className="st-pair-n">{i + 1}</span>
                <h3>{s?.title}</h3>
                {s?.id === 'contact' ? (
                  <Badge tone="info">
                    <Mail size={11} /> also at /contact
                  </Badge>
                ) : (
                  <Badge>#{s?.id}</Badge>
                )}
              </header>
              <div className="st-site-article-body">
                <TextField file={file} path={`${base}.title`} label="Section title" />
                {video && (
                  <div className="st-site-video-row">
                    <LaptopPreview still={stillFor(video)} label="Section video" />
                    <div className="st-field st-site-field" style={{ flex: 1 }}>
                      <label style={{ justifyContent: 'flex-start', gap: 6 }}>
                        <Film size={13} /> Video position
                      </label>
                      <select className="st-input" value={s.videoAfterParagraph ?? ''} onChange={(e) => file.set(`${base}.videoAfterParagraph`, Number(e.target.value))}>
                        {Array.from({ length: Math.max(n, 1) }, (_, k) => (
                          <option key={k + 1} value={k + 1}>
                            After paragraph {k + 1}
                          </option>
                        ))}
                      </select>
                      <div className="st-hint-text">Where the video sits in the text on laptops.</div>
                    </div>
                  </div>
                )}
                <MarkdownField file={file} path={`${base}.content`} label="Text" />
                {homeLinks[s?.id] && (
                  <footer className="st-pair-foot">
                    <LinkIcon size={13} /> The homepage sentence “{homeLinks[s.id]}” opens this section.
                  </footer>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/**
 * The sections, in page order: drag one (or Alt + an arrow key) to move it
 * on the page, and the numbers follow. Contact stays last — /contact
 * scrolls to the end of the page, and the page draws a line above it.
 */
function SectionList({ file, sections }) {
  const pinned = (i) => sections[i]?.id === 'contact';
  const sort = useSortable({
    count: sections.length,
    place: (from, to) => placeDrop({ count: sections.length, from, to, pinned }),
    onMove: (from, to) => file.move('sections', from, to),
    describe: (i) => String(sections[i]?.title || ''),
  });
  return (
    <nav className="st-site-toc" aria-label="Sections" data-sortable={sort.dragging || undefined}>
      <div className="st-rail-title">Sections</div>
      {sections.map((s, i) => (
        <a
          key={s?.id || i}
          href={`#sec-${s?.id}`}
          {...sort.rowProps(i)}
          aria-keyshortcuts={pinned(i) ? undefined : 'Alt+ArrowUp Alt+ArrowDown'}
          title={pinned(i) ? 'Contact stays at the end of the page' : 'Drag to change the order on the page'}
          onClick={(e) => {
            e.preventDefault();
            document.getElementById(`sec-${s?.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        >
          <span className="st-pair-n">{i + 1}</span>
          <span className="st-truncate">{s?.title}</span>
          {!pinned(i) && <GripVertical className="st-sort-grip" size={13} aria-hidden="true" />}
        </a>
      ))}
      <span className="st-sr" aria-live="polite">
        {sort.announce}
      </span>
    </nav>
  );
}
