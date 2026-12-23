/**
 * wordFile.js — a Word file as pages of the toolbox.
 *
 * mammoth reads the file: paragraphs, headings, lists, tables, links, notes and
 * pictures. What it does without a word, and what matters in a protocol, is
 * settled before and after it:
 *   - text hidden in Word would be published: it stays out;
 *   - a formula or chart would vanish from the middle of a sentence: its place is marked;
 *   - steps 1–3, a remark, steps 4–6 would become 1–3 twice: the numbers go on;
 *   - 10⁶ would become 106, as a page has no raised text: such figures get
 *     the characters that are raised by themselves.
 * Comments and deleted text stay out as well. `told` says what an editor has to
 * look at; nothing is left out silently.
 *
 * No DOM, so it runs in the tests. Loaded when someone picks a file, not before.
 */
import { hastText, hastToInline, mergeText, parseFragment } from './gitbook/html.js';
import { serializePage } from './gitbook/serialize.js';

// Private characters that travel through mammoth as ordinary text.
const NO_PICTURE = '\uE001'; // a chart or diagram stood here
export const [STEP, STEP_END] = ['\uE002', '\uE003']; // around the number Word gives a step, and around a note's name
const [SIGN, SIGN_END] = ['\uE004', '\uE005']; // around a sign, to see whether mammoth knew it

const SITE_SHOWS = /^image\/(png|jpeg|gif|webp)$/;
const DEEPEST = 4;

// ---------------------------------------------------------------------------
// Before mammoth: the file's own XML
// ---------------------------------------------------------------------------

const attrOf = (xml, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(xml)?.[1] ?? null;
const isOn = (xml, name) => {
  const m = new RegExp(`<w:${name}(\\s[^>]*)?/?>`).exec(xml);
  return !!m && !/w:val="(0|false|off)"/.test(m[1] || '');
};

/** Which number Word gives a step: (style and numbering of a paragraph) → number, or null. */
function stepCounter(numbering, styles) {
  const levelOne = (xml) => /<w:lvl [^>]*w:ilvl="0"[\s\S]*?<\/w:lvl>/.exec(xml)?.[0] || '';
  const startOf = (xml) => Number(/<w:start w:val="(\d+)"/.exec(xml)?.[1] ?? 1);
  const abstract = new Map([...numbering.matchAll(/<w:abstractNum [\s\S]*?<\/w:abstractNum>/g)].map(([x]) => [attrOf(x, 'w:abstractNumId'), x]));
  const nums = new Map(
    [...numbering.matchAll(/<w:num [\s\S]*?<\/w:num>/g)].map(([x]) => [
      attrOf(x, 'w:numId'),
      { list: /<w:abstractNumId w:val="([^"]*)"/.exec(x)?.[1], again: /<w:lvlOverride [^>]*w:ilvl="0"[\s\S]*?<w:startOverride w:val="(\d+)"/.exec(x)?.[1] ?? null },
    ]),
  );
  const ofStyle = new Map([...styles.matchAll(/<w:style [\s\S]*?<\/w:style>/g)].map(([x]) => [attrOf(x, 'w:styleId'), /<w:numId w:val="([^"]*)"/.exec(x)?.[1]]));
  const at = new Map();
  const seen = new Set();
  return (pPr) => {
    const id = /<w:numId w:val="([^"]*)"/.exec(pPr)?.[1] ?? ofStyle.get(/<w:pStyle w:val="([^"]*)"/.exec(pPr)?.[1]);
    const num = nums.get(id);
    if (!num || Number(/<w:ilvl w:val="(\d+)"/.exec(pPr)?.[1] ?? 0) !== 0) return null;
    const level = levelOne(abstract.get(num.list) || '');
    if (num.again != null && !seen.has(id)) at.set(num.list, Number(num.again));
    else at.set(num.list, at.has(num.list) ? at.get(num.list) + 1 : startOf(level));
    seen.add(id);
    return { n: at.get(num.list), letters: !/<w:numFmt w:val="(decimal|decimalZero|bullet|none)"/.test(level) && /<w:numFmt/.test(level) };
  };
}

const RUN = /<w:r(?: [^>]*)?>(?:(?!<w:r[ >])[\s\S])*?<\/w:r>/g;

const said = (xml) => (xml.match(/<w:(?:t(?: [^>]*)?>[^<]*(?=<\/w:t>)|tab\/>|br\/>)|<\/w:p>/g) || []).map((t) => (t.startsWith('<w:t>') || t.startsWith('<w:t ') ? t.slice(t.indexOf('>') + 1) : ' ')).join('').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

/** What was written in the margin: [{ by, text, about }], `about` being the passage it stands beside. */
function marginNotes(xml, notes) {
  const about = new Map();
  for (const [p] of xml.matchAll(/<w:p[ >](?:(?!<w:p[ >])[\s\S])*?<\/w:p>/g)) for (const [, id] of p.matchAll(/<w:commentReference [^>]*w:id="([^"]*)"/g)) about.set(id, said(p));
  return [...notes.matchAll(/<w:comment [\s\S]*?<\/w:comment>/g)].map(([c]) => ({ by: said(`<w:t>${attrOf(c, 'w:author') || ''}</w:t>`), text: said(c), about: about.get(attrOf(c, 'w:id')) || '' })).filter((c) => c.text);
}

/** What the Studio wrote in a file it made (corrections.js): { page, passages: Set }, or null. */
function madeHere(xml) {
  const props = Object.fromEntries([...xml.matchAll(/<property [^>]*name="(studio-[^"]*)"[^>]*>\s*<vt:lpwstr>([^<]*)</g)].map(([, k, v]) => [k, said(`<w:t>${v}</w:t>`)]));
  if (!props['studio-page']) return null;
  const parts = Object.keys(props).filter((k) => k.startsWith('studio-passages-')).sort((a, b) => a.slice(16) - b.slice(16));
  return { page: props['studio-page'], passages: new Set(parts.flatMap((k) => props[k].split('.')).filter(Boolean)) };
}

/** One part of the file (the text, or its notes), ready for mammoth. `told` collects what was met. */
function prepare(xml, step, told) {
  // How it looked before a change says nothing about now; and mammoth skips what stands in a field or a writing direction.
  let out = xml.replace(/<w:([pr])PrChange [\s\S]*?<\/w:\1PrChange>/g, '').replace(/<\/?w:(?:fldSimple|bdo|dir)(?:\s[^>]*)?>/g, '');
  if (/<w:(ins|del|moveFrom|moveTo) /.test(out)) told.tracked = true;
  out = out.replace(/<m:oMathPara[ >][\s\S]*?<\/m:oMathPara>|<m:oMath[ >][\s\S]*?<\/m:oMath>/g, () => {
    told.formulas += 1;
    return '<w:r><w:t>[formula]</w:t></w:r>';
  });
  out = out.replace(/<w:drawing>(?:(?!<w:drawing>)[\s\S])*?<\/w:drawing>/g, (d) => {
    if (/<a:blip [^>]*r:link=/.test(d) && !/<a:blip [^>]*r:embed=/.test(d)) told.linked += 1;
    else if (!/<a:graphicData [^>]*uri="[^"]*\/(chart|diagram|chartex)"/.test(d)) return d;
    else told.charts += 1;
    return `<w:t>${NO_PICTURE}</w:t>`;
  });
  out = out.replace(RUN, (run) => {
    const rPr = /<w:rPr>[\s\S]*?<\/w:rPr>/.exec(run)?.[0] || '';
    if (isOn(rPr, 'vanish')) {
      if (/<w:(t|sym|drawing|pict|object)[ >]/.test(run)) told.hidden = true;
      return '';
    }
    // Text set in a font of signs: "³" there is "≥". mammoth knows those as w:sym.
    const font = /<w:rFonts [^>]*w:ascii="(Symbol|Wingdings(?: [23])?|Webdings)"/.exec(rPr)?.[1];
    if (!font) return run;
    return run.replace(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g, (all, text) =>
      [...text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')]
        .map((c) => (c === ' ' ? '<w:t xml:space="preserve"> </w:t>' : `<w:sym w:font="${font}" w:char="F0${(c.codePointAt(0) & 0xff).toString(16).toUpperCase().padStart(2, '0')}"/>`))
        .join(''),
    );
  });
  out = out.replace(/<w:sym ([^>]*?)w:char="([0-9A-Fa-f]+)"([^>]*?)\/>/g, (_, a, char, b) => `<w:t>${SIGN}</w:t><w:sym ${a}w:char="${char.toUpperCase()}"${b}/><w:t>${SIGN_END}</w:t>`);
  return out.replace(/<w:pPr>[\s\S]*?<\/w:pPr>/g, (pPr) => {
    const at = step(pPr);
    if (at?.letters) told.letters = true;
    return at ? `${pPr}<w:r><w:t>${STEP}${at.n}${STEP_END}</w:t></w:r>` : pPr;
  });
}

// ---------------------------------------------------------------------------
// After it: HTML → the editor's blocks
// ---------------------------------------------------------------------------

const RAISED = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '−': '⁻', '–': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ' };
const LOWERED = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '+': '₊', '-': '₋', '−': '₋', '–': '₋', '=': '₌', '(': '₍', ')': '₎' };

const el = (node, ...tags) => node.type === 'element' && tags.includes(node.tagName);
const words = (node) => hastText(node).replace(/\s+/g, ' ').trim();
const firstLink = (node) => (el(node, 'a') && node.properties.href ? node : (node.children || []).map(firstLink).find(Boolean));
const text = (value) => ({ type: 'text', value });

const TYPED = /^\s*([1-9]\d?(?:\.\d{1,2})*)([.)])?\s+(?=\S)/;
const A_MEASURE = /^(?:[%‰°/×x*<>=±–-]|(?:[kcmµμnd]?(?:g|l|m|mol|Hz|Pa|bar|cal|J|W|V|A|Bq|Sv)|IU|IE|U|E|mEq|mmHg|cmH|Fr|Ch|ppm|bpm|min|sec|s|h|hrs?|hours?|uur|u|days?|dag(?:en)?|weeks?|weken|months?|maand(?:en)?|years?|jaar|times|keer|ml|cc)(?![\p{L}]))/iu;

/**
 * The numbers typed before headings, which go: the site counts chapters and pages by itself.
 * `lines`: the text of every heading, in order → how many letters to take from each.
 * "2.5 mg/kg" and "0.9 % NaCl" begin with a number too. So "2.5" is only a chapter's
 * number when a heading has the one before it, 2.4 (and "2.1" beside a 2 or a 2.2).
 */
export function typedNumbers(lines) {
  const met = lines.map((s) => TYPED.exec(s)).map((m, i) => (m && (m[2] || !A_MEASURE.test(lines[i].slice(m[0].length))) ? m : null));
  const has = new Set(met.filter(Boolean).map((m) => m[1]));
  return met.map((m) => {
    if (!m) return 0;
    const steps = m[1].split('.');
    const n = Number(steps.pop());
    const beside = (k) => has.has([...steps, k].join('.'));
    const fits = m[2] || (steps.length > 0 && (n === 1 ? has.has(steps.join('.')) || beside(2) : beside(n - 1)));
    return fits ? m[0].length : 0;
  });
}
const MARKED = new RegExp(`${STEP}[^${STEP_END}]*${STEP_END}`, 'g');
const unmarked = (inline) => (inline || []).map((n) => (n.text || '').replace(MARKED, '')).join('');
const tidyTitle = (inline) => plain([{ text: plain(inline).replace(MARKED, '') }]);
/** Inline text without its first `n` letters (marks of notes and steps aren't letters). */
const cutFrom = (inline, n) =>
  inline.flatMap((x) => {
    if (n <= 0 || x.type !== 'text') return [x];
    const text = x.text.replace(new RegExp(`${STEP}[^${STEP_END}]*${STEP_END}|[^]`, 'g'), (c) => (c[0] === STEP || n-- <= 0 ? c : ''));
    return text ? [{ ...x, text }] : [];
  });

function reader(notes) {
  /** The words of a paragraph, tidied; its pictures are handed to `pictures`. */
  const tidy = (nodes, pictures) =>
    nodes.flatMap((n) => {
      if (n.type === 'text') {
        const parts = n.value.split(NO_PICTURE);
        for (let i = 1; i < parts.length; i++) pictures.push({ type: 'figure', attrs: { src: '', alt: '' } });
        return [text(parts.join(''))];
      }
      if (n.type !== 'element') return [];
      if (n.tagName === 'img') {
        pictures.push({ type: 'figure', attrs: { src: n.properties.src || '', alt: n.properties.alt || '' } });
        return [];
      }
      if (n.tagName === 'sup' || n.tagName === 'sub') {
        const note = /^#((?:foot|end)note-.+)$/.exec(firstLink(n)?.properties.href || '')?.[1];
        if (note) return [text(`${STEP}${note}${STEP_END}`)];
        const signs = n.tagName === 'sup' ? RAISED : LOWERED;
        return [text([...hastText(n)].map((c) => signs[c] || c).join(''))];
      }
      const inside = tidy(n.children || [], pictures);
      // Only links that lead somewhere from a website; the words of the others stay.
      // (Written as a field, its heading comes along as `" \l "heading`.)
      const href = (n.properties.href || '').replace(/" \\l "/, '#');
      if (n.tagName === 'a') return /^(https?:|mailto:|tel:)/i.test(href) ? [{ ...n, properties: { href }, children: inside }] : inside;
      return [{ ...n, children: inside }];
    });

  const paragraph = (nodes) => {
    const pictures = [];
    const content = trimmed(hastToInline(tidy(nodes, pictures)));
    return [...(content.length ? [{ type: 'paragraph', content }] : []), ...pictures];
  };

  /** What is in a cell of a table: paragraphs only, that is all a cell can hold. */
  const cell = (nodes, pictures) => {
    const out = [];
    const add = (b, before = '') => {
      if (b.type === 'figure') pictures.push(b);
      else if (b.type === 'paragraph') out.push(before ? { ...b, content: mergeText([{ type: 'text', text: before }, ...b.content]) } : b);
      else if (b.type === 'heading') out.push({ type: 'paragraph', content: b.content });
      else if (/List$/.test(b.type)) b.content.forEach((li, i) => li.content.forEach((x, k) => add(x, k ? '' : b.type === 'orderedList' ? `${(b.attrs?.start || 1) + i}. ` : '• ')));
      else (b.content || []).forEach((x) => add(x));
    };
    blocks(nodes).forEach((b) => add(b));
    return out.length ? out : [{ type: 'paragraph' }];
  };

  const table = (node) => {
    const rows = [];
    const collect = (n) => (n.children || []).forEach((c) => (el(c, 'tr') ? rows.push(c) : collect(c)));
    collect(node);
    const cells = (tr) => tr.children.filter((c) => el(c, 'td', 'th'));
    // One cell is a box around a text.
    if (rows.length === 1 && cells(rows[0]).length === 1) {
      const content = blocks(cells(rows[0])[0].children);
      return content.length ? [{ type: 'hint', attrs: { style: 'info' }, content }] : [];
    }
    const pictures = [];
    const spanning = []; // per column: { left, content } of a cell that reaches into the rows below
    const lines = rows.map((tr) => {
      const line = [];
      const fromAbove = () => {
        while (spanning[line.length]?.left > 0) {
          const s = spanning[line.length];
          s.left -= 1;
          line.push(s.content);
        }
      };
      for (const td of cells(tr)) {
        fromAbove();
        const { colSpan = 1, rowSpan = 1 } = td.properties;
        if (colSpan > 1 || rowSpan > 1) notes.told.merged = true;
        const content = cell(td.children, pictures);
        for (let i = 0; i < colSpan; i++) {
          const here = i ? [{ type: 'paragraph' }] : content;
          if (rowSpan > 1) spanning[line.length] = { left: rowSpan - 1, content: here };
          line.push(here);
        }
      }
      fromAbove();
      return line;
    });
    const wide = Math.max(0, ...lines.map((l) => l.length));
    if (!wide || lines.every((l) => l.every((c) => !c[0].content))) return pictures;
    const content = lines.map((l, r) => ({
      type: 'tableRow',
      content: Array.from({ length: wide }, (_, i) => ({ type: r ? 'tableCell' : 'tableHeader', content: l[i] || [{ type: 'paragraph' }] })),
    }));
    return [{ type: 'table', attrs: { align: null }, content }, ...pictures];
  };

  const list = (node) => {
    const items = node.children.filter((c) => el(c, 'li'));
    let start = 1;
    const content = items.map((li, i) => {
      const inner = blocks(li.children);
      const first = inner[0]?.type === 'paragraph' ? inner[0].content?.[0] : null;
      const at = new RegExp(`^${STEP}(\\d+)${STEP_END}`).exec(first?.text || '');
      if (at) {
        first.text = first.text.slice(at[0].length);
        if (!i) start = Number(at[1]);
        inner[0].content = trimmed(inner[0].content);
      }
      if (inner[0]?.type !== 'paragraph') inner.unshift({ type: 'paragraph' });
      return { type: 'listItem', content: inner };
    });
    return node.tagName === 'ol' ? { type: 'orderedList', attrs: { start, tight: true }, content } : { type: 'bulletList', attrs: { tight: true }, content };
  };

  /** Block-level HTML → the editor's blocks. */
  function blocks(nodes) {
    const out = [];
    let loose = [];
    const flush = () => {
      out.push(...paragraph(loose));
      loose = [];
    };
    for (const n of nodes) {
      if (!el(n, 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'table', 'blockquote')) {
        loose.push(n);
        continue;
      }
      flush();
      if (/^h\d$/.test(n.tagName)) {
        const [first, ...rest] = paragraph(n.children);
        if (first?.type === 'paragraph') out.push({ type: 'heading', attrs: { level: Number(n.tagName[1]) }, content: unbold(first.content), main: [].concat(n.properties.className || []).includes('word-title') }, ...rest);
        else if (first) out.push(first, ...rest);
      } else if (n.tagName === 'p') {
        const now = paragraph(n.children);
        const above = out.at(-1);
        if ([].concat(n.properties.className || []).includes('word-caption') && above?.type === 'figure' && !above.attrs.caption && now.length === 1 && now[0].type === 'paragraph') above.attrs.caption = plain(now[0].content);
        else out.push(...now);
      } else if (n.tagName === 'table') out.push(...table(n));
      else if (n.tagName === 'blockquote') {
        const content = blocks(n.children);
        if (content.length) out.push({ type: 'blockquote', content });
      } else if (n.children.some((c) => el(c, 'li'))) out.push(list(n));
    }
    flush();
    return out;
  }
  return blocks;
}

const plain = (inline) => (inline || []).map((n) => n.text || (n.type === 'hardBreak' ? ' ' : '')).join('').replace(/\s+/g, ' ').trim();
const unbold = (inline) => mergeText(inline.map((n) => ({ ...n, marks: (n.marks || []).filter((m) => m.type !== 'bold') }))).map(({ marks, ...n }) => (marks.length ? { ...n, marks } : n));
function trimmed(inline) {
  const out = inline.map((n) => (n.type === 'text' ? { ...n, text: n.text.replace(/[\t\u00a0 ]+/g, (s) => (s.includes('\u00a0') ? '\u00a0' : ' ')) } : n));
  if (out[0]?.text) out[0].text = out[0].text.trimStart();
  if (out.at(-1)?.text) out.at(-1).text = out.at(-1).text.trimEnd();
  const kept = out.filter((n) => n.type !== 'text' || n.text);
  while (kept.at(-1)?.type === 'hardBreak') kept.pop();
  return kept;
}

// ---------------------------------------------------------------------------
// The file, and the pages made of it
// ---------------------------------------------------------------------------

export class NotAWordFile extends Error {}

/**
 * Read a .docx: `data` an ArrayBuffer, `name` the file's name →
 *   { title, blocks, notes, chapters: [title], pictures: [{ type, base64 }], told }
 * A figure's src is 'word:3' for pictures[3], or '' for a place to fill.
 * With `asIs` no headings are guessed; corrections.js compares two files.
 * Also `comments` (marginNotes) and `made` (madeHere).
 */
export async function readWord(data, name = '', { asIs = false } = {}) {
  const [{ default: JSZip }, { default: mammoth }] = await Promise.all([import('jszip'), import('mammoth')]);
  let zip;
  try {
    zip = await JSZip.loadAsync(data);
  } catch {
    throw new NotAWordFile('not a zip');
  }
  if (!zip.file('word/document.xml')) throw new NotAWordFile('no document');
  const part = async (path) => (await zip.file(path)?.async('string')) || '';

  const told = { hidden: false, tracked: false, comments: 0, formulas: 0, charts: 0, pictures: 0, linked: 0, signs: 0, merged: false, letters: false, margins: false, numbers: [] };
  const xmlAsWritten = await part('word/document.xml');
  const step = stepCounter(await part('word/numbering.xml'), await part('word/styles.xml'));
  for (const path of ['word/document.xml', 'word/footnotes.xml', 'word/endnotes.xml']) {
    if (zip.file(path)) zip.file(path, prepare(await part(path), path === 'word/document.xml' ? step : () => null, told));
  }
  const margin = await part('word/comments.xml');
  told.comments = (margin.match(/<w:comment /g) || []).length;
  const comments = marginNotes(xmlAsWritten, margin);
  for (const f of zip.file(/^word\/(header|footer)\d*\.xml$/)) if (/<w:t(?: [^>]*)?>[^<]*[\p{L}]/u.test(await f.async('string'))) told.margins = true;

  const ready = await zip.generateAsync({ type: 'uint8array' });
  const pictures = [];
  const { value: html } = await mammoth.convertToHtml(
    globalThis.Buffer?.from ? { buffer: globalThis.Buffer.from(ready), arrayBuffer: ready.buffer } : { arrayBuffer: ready.buffer },
    {
      styleMap: [
        "p[style-name='Title'] => h1.word-title:fresh",
        "p[style-name='caption'] => p.word-caption:fresh",
        "p[style-name='Quote'] => blockquote > p:fresh",
        "p[style-name='Intense Quote'] => blockquote > p:fresh",
        "p[style-name='TOC Heading'] => !",
        ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `p[style-name='toc ${n}'] => !`),
      ],
      convertImage: mammoth.images.imgElement(async (image) => {
        const alt = { alt: (image.altText || '').replace(/\s*(Description automatically generated|Automatisch gegenereerde beschrijving).*$/is, '').trim() };
        if (!SITE_SHOWS.test(image.contentType)) {
          told.pictures += 1;
          return { src: '', ...alt };
        }
        pictures.push({ type: image.contentType, base64: await image.read('base64') });
        return { src: `word:${pictures.length - 1}`, ...alt };
      }),
    },
  );
  const value = html
    .replaceAll(SIGN + SIGN_END, () => {
      told.signs += 1;
      return '[sign]';
    })
    .replace(new RegExp(`[${SIGN}${SIGN_END}]`, 'g'), '');

  // The notes are the last list of all.
  const tree = parseFragment(value).filter((n) => n.type === 'element' || n.value.trim());
  const isNote = (n) => /^(foot|end)note-/.test(n?.properties?.id || '');
  const last = tree.at(-1);
  const noteItems = last && el(last, 'ol') && isNote(last.children[0]) ? tree.pop().children : [];
  const read = reader({ told });
  const back = (nodes) => nodes.map((n) => (n.children ? { ...n, children: back(n.children.filter((c) => !/^#(foot|end)note-ref/.test(c.properties?.href || ''))) } : n));
  const notes = Object.fromEntries(noteItems.map((li) => [li.properties.id, read(back(li.children))]));

  let blocks = read(tree);
  if (!asIs && !blocks.some((b) => b.type === 'heading' && !b.main)) blocks = blocks.map(asHeading);
  const headings = blocks.filter((b) => b.type === 'heading');
  const tops = headings.filter((b) => !b.main && b.attrs.level === 1);
  const main = headings.find((b) => b.main) || (tops.length === 1 && blocks.find((b) => b.type !== 'figure') === tops[0] && headings.length > 1 ? tops[0] : null);
  if (!asIs) {
    const lines = headings.map((b) => unmarked(b.content));
    typedNumbers(lines).forEach((n, i) => {
      if (!n) return;
      told.numbers.push(lines[i].slice(0, n).trim());
      headings[i].content = cutFrom(headings[i].content, n);
    });
  }
  const title = main ? tidyTitle(main.content) : name.replace(/\.[^.]*$/, '').replace(/[_\s]+/g, ' ').trim();
  blocks = blocks.filter((b) => b !== main && !(b.type === 'heading' && b.main && !plain(b.content)));
  const word = { title, blocks, notes, pictures, told, comments, made: madeHere(await part('docProps/custom.xml')) };
  return { ...word, chapters: chaptersOf(word).chapters.map((c) => c.title) };
}

/** In a file without headings, a short line that is all bold was meant as one. */
function asHeading(b) {
  if (b.type !== 'paragraph' || !b.content.every((n) => n.marks?.some((m) => m.type === 'bold') || (n.type === 'text' && !n.text.trim()))) return b;
  const said = plain(b.content);
  if (said.length > 80 || /[.,;!]$/.test(said)) return b;
  const content = unbold(b.content);
  const end = content.at(-1);
  if (end.text) end.text = end.text.replace(/\s*:$/, '');
  return { type: 'heading', attrs: { level: 1 }, content };
}

const highest = (blocks) => Math.min(9, ...blocks.filter((b) => b.type === 'heading').map((b) => b.attrs.level));

/** The text cut at its highest headings: what comes before the first, and a chapter for each. */
function chaptersOf({ blocks }) {
  const top = highest(blocks);
  const intro = [];
  const chapters = [];
  for (const b of blocks) {
    if (b.type === 'heading' && b.attrs.level === top) chapters.push({ title: tidyTitle(b.content), blocks: [] });
    else (chapters.at(-1)?.blocks || intro).push(b);
  }
  return { intro, chapters };
}

/** A page's own blocks: headings from the second level down, and the notes it refers to, counted from 1. */
function finish(blocks, notes) {
  const top = highest(blocks);
  const used = [];
  const mark = new RegExp(`${STEP}([^${STEP_END}]*)${STEP_END}`, 'g');
  const visit = (node) => {
    if (node.type === 'text') {
      return {
        ...node,
        text: node.text.replace(mark, (_, id) => {
          if (!notes[id]) return ''; // a step's number on something that isn't in a list
          if (!used.includes(id)) used.push(id);
          return ` [${used.indexOf(id) + 1}]`;
        }),
      };
    }
    return node.content ? { ...node, content: node.content.map(visit).filter((n) => n.type !== 'text' || n.text) } : node;
  };
  const out = blocks.map((b) => {
    const { main, ...node } = visit(b);
    if (b.type !== 'heading') return node;
    return { ...node, attrs: { level: Math.min(DEEPEST, b.attrs.level - top + 2) } };
  });
  if (used.length) {
    out.push({ type: 'horizontalRule' }, { type: 'orderedList', attrs: { start: 1, tight: true }, content: used.map((id) => ({ type: 'listItem', content: notes[id].length ? notes[id] : [{ type: 'paragraph' }] })) });
  }
  return out;
}

/** The pages to make: one, or (`split`) a first one that lists the rest, a page for each chapter, under it. → [{ title, blocks }] */
export function pagesFrom(word, { title = word.title, split = false } = {}) {
  if (!split) return [{ title, blocks: finish(word.blocks, word.notes) }];
  const { intro, chapters } = chaptersOf(word);
  return [{ title, blocks: [...finish(intro, word.notes), { type: 'pageList', attrs: { of: '' } }] }, ...chapters.map((c) => ({ title: c.title || title, blocks: finish(c.blocks, word.notes) }))];
}

/** A page as the file it is saved in. `refTo(i)`: how this page refers to picture i ('' when it couldn't be added). */
export function pageText(page, refTo) {
  const place = (b) => (b.type === 'figure' && b.attrs.src ? { ...b, attrs: { ...b.attrs, src: refTo(Number(b.attrs.src.slice(5))) } } : b.content ? { ...b, content: b.content.map(place) } : b);
  return serializePage(null, { title: page.title, frontmatter: {}, doc: { type: 'doc', content: page.blocks.map(place) } });
}

const count = (n, one, many) => (n === 1 ? one : `${n} ${many}`);

/** What an editor has to know or check, in plain words. */
export function toldAs(told) {
  return [
    told.formulas > 0 && `${count(told.formulas, 'A formula', 'formulas')} couldn’t come along. The page says “[formula]” there: type it, or add a picture of it.`,
    told.charts > 0 && `${count(told.charts, 'A chart or diagram', 'charts or diagrams')} couldn’t come along. Its place is marked: copy it as a picture from Word.`,
    told.pictures > 0 && `${count(told.pictures, 'A picture', 'pictures')} of a kind that websites can’t show. The place is marked.`,
    told.linked > 0 && `${count(told.linked, 'A picture', 'pictures')} that the file only points at, without holding it. The place is marked.`,
    told.signs > 0 && `${count(told.signs, 'One special sign', 'special signs')} couldn’t be read. The page says “[sign]” there: type it.`,
    told.hidden && 'Text that is hidden in Word was left out.',
    told.comments > 0 && `${count(told.comments, 'The comment', 'comments')} in the margin ${told.comments === 1 ? 'was' : 'were'} left out.`,
    told.tracked && 'The file has changes that nobody accepted or refused yet. They are taken as accepted.',
    told.merged && 'A table had merged cells. The site’s tables can’t, so look at that one.',
    told.numbers?.length > 0 && `The site counts chapters and pages by itself, so the numbers typed before headings are left out: ${told.numbers.slice(0, 6).join(', ')}${told.numbers.length > 6 ? ' …' : ''}`,
    told.letters && 'A list counted with letters or Roman numerals. It has ordinary numbers now.',
    told.margins && 'What is at the top and bottom of every sheet, such as a version or a date, isn’t in it.',
  ].filter(Boolean);
}

/** How many words there are in it. */
export function wordCount({ blocks }) {
  const all = (b) => b.text || (b.content || []).map(all).join(b.type === 'paragraph' || b.type === 'heading' ? '' : ' ');
  return blocks.map(all).join(' ').split(/\s+/).filter(Boolean).length;
}
