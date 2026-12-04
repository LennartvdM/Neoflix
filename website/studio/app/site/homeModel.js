/**
 * homeModel.js — how the homepage's words map onto its two surfaces.
 *
 * The laptop homepage (HomeDesktop) and the phone homepage (HomePhone) are
 * separate trees that say the same sentences in different shapes
 * (CLAUDE.md, hard rule 3). The Studio shows each sentence once, with
 * both shapes side by side, and pairs them by what they ARE rather than
 * by position:
 *
 *   laptop  STORIES.<story>.headlines[i]   ⟷  phone  MOBILE_PANELS[target=<sectionTarget>]
 *   laptop  STORIES.<story>.header          ⟷  phone  MOBILE_PANELS[id=<chapter>].chapterHeader
 *
 * The phone's chapter headings are drawn from `chapterHeader`; that
 * panel's `lines` and `label` only feed screen readers, so they are
 * derived from the header here instead of being typed a second time.
 */

export const HOME_FILES = {
  story: 'website/pages/home/story/story.data.js',
  phone: 'website/pages/home/HomePhone.jsx',
  content: 'website/pages/home/content.js',
  hero: 'website/pages/home/intro/RecordReflectRefine.jsx',
};

export const HOME_STORIES = [
  { key: 'pressure', name: 'The problem', blurb: 'Why acute care is hard to learn from', chapter: 'moment' },
  { key: 'reflection', name: 'The answer', blurb: 'What reviewing it together gives back', chapter: 'next' },
];

/** The site's `assetUrl('/x')` → the file in the repository. */
export function publicFile(value) {
  const arg = value && typeof value === 'object' && value.$call === 'assetUrl' ? value.args?.[0] : typeof value === 'string' ? value : null;
  return typeof arg === 'string' && arg.startsWith('/') ? `website/public${arg}` : null;
}

/** The reduced-media still for a clip, as reducedMedia.js derives it. */
export function stillFor(value) {
  const file = publicFile(value);
  const m = file && file.match(/\/videos\/(?:mobile\/)?([^/]+)\.mp4$/);
  return m ? `website/public/videos/stills/${m[1]}.webp` : null;
}

// --- comparing ---------------------------------------------------------------

/** Ignore what can't be seen: non-breaking hyphens/spaces, spacing, final stop. */
export function normalize(text) {
  return String(text ?? '')
    .replace(/[‐‑]/g, '-')
    .replace(/[  ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?…]+$/, '')
    .toLowerCase();
}

/** What a screen reader hears for a phone panel (HomePhone's headlineLabel). */
export function linesText(lines) {
  return (lines || []).map((line) => (line || []).map((s) => s?.text ?? '').join('')).join(' ');
}

export const sentenceOf = (h) => `${h?.firstLine ?? ''} ${h?.secondLine ?? ''}`;

export function headerText(h) {
  if (!h) return '';
  const second = `${h.line2prefix ?? ''}${h.line2highlight ?? ''}${h.line2suffix ?? ''}`;
  return [h.line1suffix != null ? `${h.line1}${h.line1suffix}${second}` : `${h.line1} ${second}`, h.line3, h.line4].filter(Boolean).join(' ');
}

export const sameWords = (a, b) => normalize(a) === normalize(b);

// --- the phone's accent markup -------------------------------------------------
//
// One phone line is shown to the editor as plain text with the teal words
// wrapped in *asterisks*: [{text:'Which makes '}, {text:'coordination', accent:true}]
// ⟷ "Which makes *coordination*".

export function lineToMarkup(line) {
  return (line || []).map((s) => (s.accent ? `*${s.text}*` : s.text)).join('');
}

export function markupToSpans(markup) {
  const spans = [];
  const re = /\*([^*]+)\*/g;
  let last = 0;
  let m;
  while ((m = re.exec(markup))) {
    if (m.index > last) spans.push({ text: markup.slice(last, m.index) });
    spans.push({ text: m[1], accent: true });
    last = m.index + m[0].length;
  }
  if (last < markup.length) spans.push({ text: markup.slice(last) });
  return spans.map((s) => ({ ...s, text: s.text.replace(/\*/g, '') })).filter((s) => s.text);
}

/**
 * New phone lines from markup, keeping the old spans wherever the words
 * still match: the site staggers words with per-span `delay` ms, and a
 * run like "Task-driven focus" + " can lead to" (0 ms, 180 ms) must come
 * back as the same two spans, not one.
 */
export function linesFromMarkup(markups, oldLines) {
  const hadDelays = (oldLines || []).some((l) => (l || []).some((s) => s && s.delay != null));
  return markups.map((markup, li) => {
    const old = oldLines?.[li] || [];
    const out = [];
    let at = 0; // next unused old span
    const lastDelay = () => out[out.length - 1]?.delay ?? old[at]?.delay ?? old[old.length - 1]?.delay ?? li * 360;
    for (const seg of markupToSpans(markup)) {
      // A run of old spans with the same colour whose words join to this segment?
      let run = null;
      for (let end = at; end < old.length && !!old[end].accent === !!seg.accent; end++) {
        const joined = old.slice(at, end + 1).map((s) => s.text).join('');
        if (joined === seg.text) {
          run = old.slice(at, end + 1);
          break;
        }
        if (!seg.text.startsWith(joined)) break;
      }
      if (run) {
        out.push(...run.map((s) => ({ ...s })));
        at += run.length;
        continue;
      }
      const span = { text: seg.text };
      if (seg.accent) span.accent = true;
      if (hadDelays) span.delay = old[at]?.delay ?? lastDelay();
      out.push(span);
      at = Math.min(at + 1, old.length);
    }
    return out;
  });
}

/**
 * The laptop's two lines rewritten as phone lines: same line breaks as
 * the laptop, and the words that were teal on the phone stay teal where
 * they still occur.
 */
export function phoneLinesFromSentence(first, second, oldLines) {
  const accents = (oldLines || []).flat().filter((s) => s?.accent).map((s) => s.text.trim()).filter(Boolean);
  const mark = (text) => {
    for (const a of accents) {
      const i = text.toLowerCase().indexOf(a.toLowerCase());
      if (i >= 0) return `${text.slice(0, i)}*${text.slice(i, i + a.length)}*${text.slice(i + a.length)}`;
    }
    return text;
  };
  return linesFromMarkup([mark(first), mark(second)], oldLines);
}

/** Phone `lines` for a chapter heading, laid out the way MobileChapterHeader draws it. */
export function linesFromHeader(h) {
  const span = (text, accent) => (accent ? { text, accent: true } : { text });
  const lines = [];
  if (h.line1suffix != null) {
    lines.push([span(`${h.line1}${h.line1suffix}`), ...(h.line2prefix ? [span(h.line2prefix)] : []), span(h.line2highlight, true), ...(h.line2suffix ? [span(h.line2suffix)] : [])]);
  } else {
    lines.push([span(h.line1)]);
    lines.push([...(h.line2prefix ? [span(h.line2prefix)] : []), span(h.line2highlight, true), ...(h.line2suffix ? [span(h.line2suffix)] : [])]);
  }
  if (h.line3) lines.push([span(h.line3)]);
  if (h.line4) lines.push([span(h.line4)]);
  return lines.filter((l) => l.length && l.some((s) => s.text));
}

/** The panel's spoken label: the visible words, ending the way it used to. */
export function labelFor(text, oldLabel) {
  const t = String(text).replace(/\s+/g, ' ').trim();
  if (!t) return t;
  const endsWithStop = /[.!?…]$/.test(t);
  return !endsWithStop && /[.!?…]$/.test(String(oldLabel || '').trim()) ? `${t}.` : t;
}
