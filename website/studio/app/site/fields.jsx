/**
 * fields.jsx — form fields and live previews for the site-copy editors.
 *
 * Every field reads and writes one value in a JS content module through
 * useJsFile (see useJsFile.js); none of them knows which file it is in.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bold, Italic, Link2, BookOpen, Heading3, List, Eye, PenLine, Columns2, AlertTriangle, Check, Smartphone, Tablet, Laptop, Plus, X } from 'lucide-react';
import { pathOf } from '../../../pages/toolbox/address.js';
import { renderMarkdown } from '../../../lib/utils/renderMarkdown.js';
import { AutoTextarea, Badge, IconButton, Segmented, useAsk } from '../components/ui.jsx';
import { pickPage } from '../components/pickers.jsx';
import { assetUrl, useWs } from '../state/workspace.js';
import { addressFault, forMarkdown, webAddress } from '../../core/webAddress.js';
import { usePagesIndex } from '../state/pages.js';
import { STUDIO, docAbs } from '../config.js';
import { lineToMarkup } from './homeModel.js';

const count = (v) => String(v ?? '').length;

// --- plain text ----------------------------------------------------------------

/**
 * One string value. `display`/`store` translate between what is stored and
 * what the editor sees (e.g. `${SITE_NAME}` ⟷ "{site name}").
 */
export function TextField({ file, path, label, hint, max, multiline, placeholder, display = (v) => v, store = (v) => v, mono, readOnly }) {
  const raw = file.get(path);
  const value = typeof raw === 'string' ? display(raw) : raw == null ? '' : String(raw);
  const id = `f-${file.path}-${path}`.replace(/[^a-z0-9-]/gi, '-');
  const onChange = (v) => file.set(path, store(v));
  return (
    <div className="st-field st-site-field">
      {label && (
        <label htmlFor={id}>
          {label}
          {max && (
            <span className="st-counter" data-over={count(value) > max || undefined}>
              {count(value)}/{max}
            </span>
          )}
        </label>
      )}
      {multiline ? (
        <AutoTextarea id={id} className={`st-input st-textarea${mono ? ' st-mono' : ''}`} value={value} onChange={onChange} placeholder={placeholder} readOnly={readOnly} />
      ) : (
        <input id={id} className={`st-input${mono ? ' st-mono' : ''}`} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly} spellCheck />
      )}
      {hint && <div className="st-hint-text">{hint}</div>}
    </div>
  );
}

/**
 * A text the site can't do without, or an address: what is typed goes into
 * the file only while it is right, so a name being retyped never leaves
 * the site without one. `tidy` makes what goes into the file of it.
 */
export function CheckedField({ file, path, label, hint, max, type, fault, tidy = (v) => v.trim(), mono, placeholder }) {
  const kept = String(file.get(path) ?? '');
  const branch = useWs((s) => s.branch);
  const [typed, setTyped] = useState(null); // what stands in the box while it isn't what the file has
  useEffect(() => setTyped(null), [kept, branch]); // it changed elsewhere, or she is in another version
  const value = typed ?? kept;
  const wrong = typed == null ? null : fault(typed);
  const id = `f-${file.path}-${path}`.replace(/[^a-z0-9-]/gi, '-');
  const onChange = (v) => {
    if (fault(v)) return setTyped(v);
    const good = tidy(v);
    setTyped(v === (good ?? '') ? null : v); // a space at the end may be on its way to a next word
    return file.set(path, good);
  };
  return (
    <div className="st-field st-site-field">
      <label htmlFor={id}>
        {label}
        {max && (
          <span className="st-counter" data-over={count(value) > max || undefined}>
            {count(value)}/{max}
          </span>
        )}
      </label>
      <input
        id={id}
        className={`st-input${mono ? ' st-mono' : ''}`}
        inputMode={type === 'email' ? 'email' : undefined}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => !wrong && setTyped(null)}
        aria-invalid={!!wrong}
        aria-describedby={`${id}-hint`}
        spellCheck={type !== 'email' && !mono}
      />
      <div id={`${id}-hint`} className="st-hint-text" data-wrong={!!wrong || undefined} aria-live="polite">
        {wrong ? `${wrong} ${kept ? `Until it is right, the site keeps “${kept.replace(/\.$/, '')}”.` : ''}` : hint}
      </div>
    </div>
  );
}

/** The address of another website; `empty` is what the file has when there is none. */
export const AddressField = ({ empty = '', ...props }) => <CheckedField {...props} mono fault={addressFault} tidy={(v) => webAddress(v) || empty} />;

export function NumberField({ file, path, label, hint, min, max }) {
  const v = file.get(path);
  return (
    <div className="st-field st-site-field">
      <label>{label}</label>
      <input
        className="st-input"
        type="number"
        min={min}
        max={max}
        value={v ?? ''}
        onChange={(e) => {
          const n = e.target.value === '' ? null : Number(e.target.value);
          if (n == null || Number.isFinite(n)) file.set(path, n);
        }}
        style={{ maxWidth: 140 }}
      />
      {hint && <div className="st-hint-text">{hint}</div>}
    </div>
  );
}

/** An array of strings, one per row (authors). */
export function StringListField({ file, path, label, hint, addLabel = 'Add' }) {
  const items = file.items(path);
  return (
    <div className="st-field st-site-field">
      <label>{label}</label>
      <ol className="st-string-list">
        {items.map((v, i) => (
          <li key={i}>
            <span className="st-string-list-n">{i + 1}</span>
            <input className="st-input" value={v ?? ''} onChange={(e) => file.set(`${path}[${i}]`, e.target.value)} aria-label={`${label} ${i + 1}`} />
            <IconButton icon={X} size="sm" label="Remove" onClick={() => file.remove(path, i)} />
          </li>
        ))}
      </ol>
      <button type="button" className="st-btn" data-variant="ghost" data-size="sm" onClick={() => file.set(`${path}[${items.length}]`, '')}>
        <Plus size={13} /> {addLabel}
      </button>
      {hint && <div className="st-hint-text">{hint}</div>}
    </div>
  );
}

// --- markdown ------------------------------------------------------------------

const TOOLBOX_LINK = /\]\((\/toolbox\/?[^)\s#]*)(#[^)]*)?\)/g;

/** Toolbox links in markdown whose page doesn't exist. */
export function brokenToolboxLinks(md, slugs) {
  const out = [];
  for (const m of String(md || '').matchAll(TOOLBOX_LINK)) {
    const slug = decodeURIComponent(m[1].replace(/^\/toolbox\/?/, '').replace(/\/$/, ''));
    if (slug && !slugs.has(slug)) out.push(m[1]);
  }
  return out;
}

/**
 * Markdown prose (the /neoflix and /publications sections), with a
 * toolbar, a "link to a toolbox page" picker, link checking, and a
 * preview drawn by the site's own renderMarkdown.
 */
export function MarkdownField({ file, path, label, minRows = 8 }) {
  const md = file.get(path) ?? '';
  const [mode, setMode] = useState('split');
  const ref = useRef(null);
  const ask = useAsk();
  const pages = usePagesIndex((s) => s.pages);
  const slugs = useMemo(() => new Set(Object.values(pages).map((p) => p.slug)), [pages]);
  const broken = useMemo(() => (slugs.size ? brokenToolboxLinks(md, slugs) : []), [md, slugs]);
  const html = useMemo(() => {
    try {
      return renderMarkdown(md);
    } catch {
      return '';
    }
  }, [md]);

  const set = (v) => file.set(path, v);
  const edit = (fn) => {
    const ta = ref.current;
    if (!ta) return;
    const { selectionStart: a, selectionEnd: b } = ta;
    const [next, selA, selB] = fn(md, a, b);
    set(next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(selA, selB);
    });
  };
  const wrap = (mark) =>
    edit((t, a, b) => {
      const sel = t.slice(a, b) || 'text';
      return [t.slice(0, a) + mark + sel + mark + t.slice(b), a + mark.length, a + mark.length + sel.length];
    });
  const linePrefix = (prefix) =>
    edit((t, a) => {
      const start = t.lastIndexOf('\n', a - 1) + 1;
      return [t.slice(0, start) + prefix + t.slice(start), a + prefix.length, a + prefix.length];
    });
  const insertLink = async (toolbox) => {
    const ta = ref.current;
    const a = ta?.selectionStart ?? md.length;
    const b = ta?.selectionEnd ?? md.length;
    let url;
    if (toolbox) {
      const rel = await pickPage({ title: 'Link to a toolbox page' });
      if (!rel) return;
      const slug = pages[docAbs(rel)]?.slug;
      if (slug == null) return;
      url = pathOf(slug);
    } else {
      url = await ask.prompt({ title: 'Add a link', message: 'Web address', placeholder: 'https://…', confirmLabel: 'Add link' });
      if (!url?.trim()) return;
      url = forMarkdown(webAddress(url));
    }
    edit((t) => {
      const sel = t.slice(a, b) || (toolbox ? 'this page' : 'link');
      const text = toolbox && !/^\*\*.*\*\*$/.test(sel) ? `**${sel}**` : sel;
      const out = `[${text}](${url})`;
      return [t.slice(0, a) + out + t.slice(b), a + 1, a + 1 + text.length];
    });
  };

  return (
    <div className="st-field st-site-field st-md-field">
      <div className="st-md-head">
        {label && <label>{label}</label>}
        <span className="st-spacer" />
        <Segmented
          label="Editor layout"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'write', label: 'Write', icon: PenLine },
            { value: 'split', label: 'Both', icon: Columns2 },
            { value: 'preview', label: 'Preview', icon: Eye },
          ]}
        />
      </div>
      <div className="st-md-box" data-mode={mode}>
        {mode !== 'preview' && (
          <div className="st-md-write">
            <div className="st-md-toolbar" role="toolbar" aria-label="Formatting">
              <IconButton icon={Bold} size="sm" label="Bold" onClick={() => wrap('**')} />
              <IconButton icon={Italic} size="sm" label="Italic" onClick={() => wrap('*')} />
              <IconButton icon={Heading3} size="sm" label="Heading" onClick={() => linePrefix('### ')} />
              <IconButton icon={List} size="sm" label="Bulleted list" onClick={() => linePrefix('- ')} />
              <span className="st-bubble-sep" />
              <IconButton icon={BookOpen} size="sm" label="Link to a toolbox page" onClick={() => insertLink(true)} />
              <IconButton icon={Link2} size="sm" label="Link to a website" onClick={() => insertLink(false)} />
            </div>
            <AutoTextarea ref={ref} className="st-input st-textarea st-md-input" value={md} onChange={set} rows={minRows} spellCheck aria-label={label || 'Text'} />
          </div>
        )}
        {mode !== 'write' && <div className="st-md-preview site-prose" dangerouslySetInnerHTML={{ __html: html }} onClick={(e) => e.target.closest('a') && e.preventDefault()} />}
      </div>
      {broken.length > 0 && (
        <div className="st-site-warning">
          <AlertTriangle size={14} />
          <span>
            {broken.length === 1 ? 'A link points' : `${broken.length} links point`} to a toolbox page that doesn’t exist: <code>{broken.join(', ')}</code>
          </span>
        </div>
      )}
    </div>
  );
}

// --- previews --------------------------------------------------------------------

export function SyncBadge({ ok, label }) {
  return ok ? (
    <Badge tone="success">
      <Check size={11} /> {label || 'Same on laptop and phone'}
    </Badge>
  ) : (
    <Badge tone="warning">
      <AlertTriangle size={11} /> {label || 'Laptop and phone differ'}
    </Badge>
  );
}

/** The laptop homepage's headline over its video still — or, `pale`, on the page's own ground. */
export function LaptopPreview({ still, children, label = 'Laptop', pale }) {
  const url = still ? assetUrl(still) : null;
  return (
    <figure className="st-laptop-preview" aria-label={`${label} preview`}>
      <div className="st-laptop-screen" data-pale={pale || undefined} style={url ? { backgroundImage: `url("${url}")` } : undefined}>
        {pale ? children : (
          <>
            <div className="st-laptop-shade" />
            <div className="st-laptop-text">{children}</div>
          </>
        )}
      </div>
      <figcaption>
        <Laptop size={12} /> {label}
      </figcaption>
    </figure>
  );
}

/** The phone homepage panel: poster, shade, staggered lines with teal accents. */
export function PhonePreview({ poster, lines, header, label = 'Phone' }) {
  const url = poster ? assetUrl(poster) : null;
  return (
    <figure className="st-phone-preview" aria-label={`${label} preview`}>
      <div className="st-phone-screen" style={url ? { backgroundImage: `url("${url}")` } : undefined}>
        <div className="st-phone-shade" />
        <div className="st-phone-text" data-chapter={header ? '' : undefined}>
          {header ? (
            <>
              <span>
                {header.line1}
                {header.line1suffix != null && (
                  <>
                    {header.line1suffix}
                    <em>{header.line2highlight}</em>
                    {header.line2suffix}
                  </>
                )}
              </span>
              {header.line1suffix == null && (
                <span>
                  {header.line2prefix}
                  <em>{header.line2highlight}</em>
                  {header.line2suffix}
                </span>
              )}
              {header.line3 && <span>{header.line3}</span>}
              {header.line4 && <span>{header.line4}</span>}
            </>
          ) : (
            (lines || []).map((line, i) => (
              <span key={i}>
                {(line || []).map((s, j) => (s.accent ? <em key={j}>{s.text}</em> : <React.Fragment key={j}>{s.text}</React.Fragment>))}
              </span>
            ))
          )}
        </div>
      </div>
      <figcaption>
        <Smartphone size={12} /> {label}
      </figcaption>
    </figure>
  );
}

/** Edit phone lines as text, teal words in *asterisks*. */
export function PhoneLinesField({ lines, onChange, label = 'Phone lines' }) {
  const markups = (lines || []).map(lineToMarkup);
  const setLine = (i, v) => onChange(markups.map((m, j) => (j === i ? v : m)));
  return (
    <div className="st-field st-site-field">
      <label>{label}</label>
      <div className="st-phone-lines">
        {markups.map((m, i) => (
          <div key={i} className="st-row">
            <span className="st-string-list-n">{i + 1}</span>
            <input className="st-input" value={m} onChange={(e) => setLine(i, e.target.value)} aria-label={`Phone line ${i + 1}`} />
            {markups.length > 1 && <IconButton icon={X} size="sm" label={`Remove line ${i + 1}`} onClick={() => onChange(markups.filter((_, j) => j !== i))} />}
          </div>
        ))}
      </div>
      <div className="st-row" style={{ justifyContent: 'space-between' }}>
        <span className="st-hint-text">
          Put <code>*asterisks*</code> around words to colour them teal. Each row is one line on the phone.
        </span>
        <button type="button" className="st-btn" data-variant="ghost" data-size="sm" onClick={() => onChange([...markups, ''])}>
          <Plus size={13} /> Line
        </button>
      </div>
    </div>
  );
}

/**
 * A chapter heading's lines as the laptop sets them (StoryDesktopLayout):
 * line1, then — joined to it by line1suffix, or on its own line — the
 * highlight and what follows; then line3 and line4.
 */
const laptopHeading = (h = {}) =>
  [
    h.line1suffix ? (
      <>
        {h.line1}
        {h.line1suffix}
        <em>{h.line2highlight}</em>
        {h.line2suffix}
      </>
    ) : (
      h.line1
    ),
    !h.line1suffix && (
      <>
        <em>{h.line2highlight}</em>
        {h.line2suffix}
      </>
    ),
    h.line3,
    h.line4,
  ].filter(Boolean);

/**
 * A story section on a laptop, as one screen (StoryDesktopLayout): the
 * blurred video behind it all, the chapter heading, and a band holding
 * the video beside the section's sentences — the current one on a pale
 * bar with its progress line, a rule running from it to the screen's
 * edge. Placed by the site's own proportions at 1440×900. The two
 * sections mirror each other; the data's `orientation` names the side
 * the layout measures the video from, which is the opposite of the side
 * it appears on, so this takes the side it is seen on.
 */
export function LaptopStoryPreview({ header, headlines, active, still, backdrop, videoSide = 'left' }) {
  const ground = backdrop ? assetUrl(backdrop) : null;
  const video = still ? assetUrl(still) : null;
  return (
    <figure className="st-laptop-preview" aria-label="Laptop preview">
      <div className="st-laptop-screen st-laptop-story" data-video={videoSide} style={ground ? { backgroundImage: `url("${ground}")` } : undefined}>
        <div className="st-laptop-heading">
          {laptopHeading(header).map((line, i) => (
            <span key={i}>{line}</span>
          ))}
        </div>
        <div className="st-laptop-band" />
        <div className="st-laptop-video" style={video ? { backgroundImage: `url("${video}")` } : undefined} />
        <div className="st-laptop-captions">
          {(headlines || []).map((h, i) => (
            <p key={i} data-active={i === active || undefined}>
              {h?.firstLine}
              <br />
              {h?.secondLine}
            </p>
          ))}
        </div>
      </div>
      <figcaption>
        <Laptop size={12} /> Laptop
      </figcaption>
    </figure>
  );
}

/**
 * The opening screen as laptops and tablets draw it (IntroSlide): the
 * logo, then the three words and the tagline, on the page's pale ground.
 * Sized in container units, so one drawing serves both screens.
 */
export function IntroScreen({ words, tagline, device = 'laptop' }) {
  return (
    <div className="st-intro-screen" data-device={device}>
      <div className="st-intro-logo">
        <img src={assetUrl('website/public/favicon.svg')} alt="" draggable="false" />
        <span>{STUDIO.siteName}</span>
      </div>
      <div className="st-intro-words">
        <span className="st-intro-headline">
          {(words || []).map((w, i) => (
            <span key={i} data-accent={i === 1 || undefined}>
              {w?.text}
            </span>
          ))}
        </span>
        <span className="st-intro-tagline">{tagline}</span>
      </div>
    </div>
  );
}

/** An upright tablet. Tablets are given the laptop's words, in their own arrangement. */
export function TabletPreview({ children, label = 'Tablet' }) {
  return (
    <figure className="st-tablet-preview" aria-label={`${label} preview`}>
      <div className="st-tablet-screen">{children}</div>
      <figcaption>
        <Tablet size={12} /> {label}
      </figcaption>
    </figure>
  );
}

/**
 * A chapter heading's lines as the upright tablet sets them
 * (StoryTabletLayout) — which joins and drops lines differently from the
 * laptop, so it is copied here rather than shared.
 */
const tabletHeading = (h = {}) =>
  [
    h.line1suffix ? (
      <>
        {h.line1}
        {h.line1suffix}
        <em>{h.line2highlight}</em>
        {h.line2suffix}
      </>
    ) : (
      h.line1
    ),
    h.line1suffix ? (
      h.line3
    ) : (
      <>
        {h.line2prefix}
        <em>{h.line2highlight}</em>
        {h.line2suffix}
      </>
    ),
    h.line1suffix ? h.line4 : h.line3,
  ].filter(Boolean);

/**
 * A story section on an upright tablet: one screen holding the chapter
 * heading, the video, and the section's sentences beneath it — the current
 * one on a pale bar with its progress line (StoryTabletLayout + TravellingBar).
 */
export function TabletStoryPreview({ header, headlines, active, still, backdrop }) {
  const ground = backdrop ? assetUrl(backdrop) : null;
  const video = still ? assetUrl(still) : null;
  return (
    <TabletPreview>
      <div className="st-tablet-story" style={ground ? { backgroundImage: `url("${ground}")` } : undefined}>
        <div className="st-tablet-heading">
          {tabletHeading(header).map((line, i) => (
            <span key={i}>{line}</span>
          ))}
        </div>
        <div className="st-tablet-video" style={video ? { backgroundImage: `url("${video}")` } : undefined} />
        <div className="st-tablet-captions">
          {(headlines || []).map((h, i) => (
            <p key={i} data-active={i === active || undefined}>
              {h?.firstLine}
              <br />
              {h?.secondLine}
            </p>
          ))}
        </div>
      </div>
    </TabletPreview>
  );
}
