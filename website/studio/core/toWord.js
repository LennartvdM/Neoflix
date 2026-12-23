/**
 * toWord.js — a page of the toolbox as a Word file, for whoever reads and
 * corrects in Word: a supervisor, a committee, a hospital's own protocol
 * system. The file has "track changes" on, so what somebody changes shows.
 *
 * Word's own styles and lists, so it works like a file someone made there.
 * What only a website can show (a map, a film, a file to download) becomes a
 * line that says so. The words such a file needs of its own are in the site's
 * language: the reader isn't in the Studio. wordFile.js reads a Word file.
 *
 * No DOM. The caller hands over the pictures, as Word knows no WebP.
 */
import { hastText, parseFragment } from './gitbook/html.js';
import { say } from '../../shared/say.js';

const WIDE = 600; // pixels between the margins of an A4 sheet
const GREY = '666666';
const HINTS = { info: 'EAF2FB', success: 'E9F6EC', warning: 'FFF6E6', danger: 'FDEEEE' };

const wordsIn = (html) => parseFragment(html).map(hastText).join('').replace(/\s+/g, ' ').trim();
const fileOf = (src) => {
  const name = String(src || '').replace(/^<|>$/g, '').split('/').pop();
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
};

/**
 * page:       { title, description, blocks } — blocks as parsePage() reads them
 * linkTo(to): the whole web address of a link on this page, or null
 * pictureOf(src): Promise of { data, type: 'png'|'jpg', width, height }, or null
 * marks:      [{ name, value }] kept in the file's properties (corrections.js)
 * → Uint8Array, a .docx
 */
export async function toWord({ title, description, blocks }, { linkTo, pictureOf, from = '', language = 'en-GB', marks = [] }) {
  const d = await import('docx');
  const pictures = new Map();
  const gather = async (nodes) => {
    for (const n of nodes || []) {
      if ((n.type === 'figure' || n.type === 'image') && n.attrs?.src && !pictures.has(n.attrs.src)) pictures.set(n.attrs.src, await pictureOf(n.attrs.src));
      await gather(n.content);
    }
  };
  await gather(blocks);

  const picture = ({ src, alt }) => {
    const p = pictures.get(src);
    if (!p) return note(alt ? `${say('Picture')}: ${alt}` : say('Picture'));
    const k = Math.min(1, WIDE / p.width);
    const words = { title: alt || '', description: alt || '', name: fileOf(src) };
    return new d.ImageRun({ type: p.type, data: p.data, transformation: { width: Math.round(p.width * k), height: Math.round(p.height * k) }, altText: words });
  };
  const note = (text) => new d.TextRun({ text: `[${text}]`, color: GREY });

  // --- words -----------------------------------------------------------------
  const run = (n, extra = {}) => {
    const has = (type) => !!n.marks?.some((m) => m.type === type);
    return new d.TextRun({ text: n.text, bold: has('bold') || undefined, italics: has('italic') || undefined, strike: has('strike') || undefined, ...(has('code') && { font: 'Consolas' }), ...extra });
  };
  const inline = (nodes, extra) => {
    const out = [];
    let raised = null; // between <sup> and </sup>, which a page keeps as two loose tags
    for (const n of nodes || []) {
      if (n.type === 'hardBreak') out.push(new d.TextRun({ break: 1 }));
      else if (n.type === 'image') out.push(picture(n.attrs));
      else if (n.type === 'htmlInline' || n.type === 'liquidInline') {
        const html = n.attrs?.html || '';
        const tag = /^<(\/?)(sup|sub)>$/i.exec(html.trim());
        if (tag) raised = tag[1] ? null : tag[2].toLowerCase();
        else if (wordsIn(html)) out.push(new d.TextRun({ text: wordsIn(html), ...extra }));
      } else if (n.type === 'text' && n.text) {
        const style = { ...extra, ...(raised === 'sup' && { superScript: true }), ...(raised === 'sub' && { subScript: true }) };
        const href = n.marks?.find((m) => m.type === 'link')?.attrs?.href;
        const link = href && linkTo(href);
        out.push(link ? new d.ExternalHyperlink({ link, children: [run(n, { ...style, style: 'Hyperlink' })] }) : run(n, style));
      }
    }
    return out;
  };
  const link = (text, to) => new d.ExternalHyperlink({ link: to, children: [new d.TextRun({ text, style: 'Hyperlink' })] });
  const line = (children, options) => new d.Paragraph({ children, ...options });
  const bold = (text) => line([new d.TextRun({ text, bold: true })], { keepNext: true });

  // --- lists: every numbered list counts for itself -----------------------------
  const numbered = [];
  const numbering = (start) => {
    const reference = `steps-${numbered.length}`;
    numbered.push({
      reference,
      levels: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((level) => ({ level, format: d.LevelFormat.DECIMAL, text: `%${level + 1}.`, alignment: d.AlignmentType.START, start: level ? 1 : start, style: { paragraph: { indent: { left: 720 * (level + 1), hanging: 360 } } } })),
    });
    return reference;
  };
  const list = (node, depth) => {
    const level = Math.min(depth, 8);
    const how = node.type === 'orderedList' ? { numbering: { reference: numbering(depth ? 1 : node.attrs?.start || 1), level } } : { bullet: { level } };
    return (node.content || []).flatMap((item, i, all) => {
      const last = !depth && i === all.length - 1 && item.content?.length === 1 && { spacing: { after: 160 } }; // room before what follows
      const [first, ...rest] = item.content || [];
      const box = node.type === 'taskList' ? [new d.TextRun(item.attrs?.checked ? '☒ ' : '☐ ')] : [];
      const own = first?.type === 'paragraph' ? [line([...box, ...inline(first.content)], { ...how, ...last })] : [line(box, how), ...(first ? blocksOf([first], depth + 1) : [])];
      return [...own, ...blocksOf(rest, depth + 1)];
    });
  };

  // --- boxes and tables ---------------------------------------------------------
  const EDGE = { style: d.BorderStyle.SINGLE, size: 4, color: 'BFC5CC' };
  const table = (rows, { fill, head } = {}) => {
    const wide = Math.max(1, ...rows.map((r) => r.length));
    return new d.Table({
      width: { size: 100, type: d.WidthType.PERCENTAGE },
      columnWidths: Array.from({ length: wide }, () => Math.floor(9026 / wide)),
      borders: { top: EDGE, bottom: EDGE, left: EDGE, right: EDGE, insideHorizontal: EDGE, insideVertical: EDGE },
      rows: rows.map(
        (cells, r) =>
          new d.TableRow({
            tableHeader: head && !r ? true : undefined,
            children: Array.from({ length: wide }, (_, i) => {
              const inside = cells[i]?.length ? cells[i] : [line([])];
              if (!(inside.at(-1) instanceof d.Paragraph)) inside.push(line([])); // Word wants a cell to end in one
              return new d.TableCell({ children: inside, margins: { top: 80, bottom: 80, left: 120, right: 120 }, ...((fill || (head && !r)) && { shading: { type: d.ShadingType.CLEAR, color: 'auto', fill: fill || 'EEF1F4' } }) });
            }),
          }),
      ),
    });
  };
  const gap = () => line([], { spacing: { after: 0 } }); // two tables in a row would become one

  function blockOf(b, depth) {
    const a = b.attrs || {};
    switch (b.type) {
      case 'paragraph':
        return b.content?.length ? [line(inline(b.content), depth ? { indent: { left: 720 * depth } } : {})] : [];
      case 'heading':
        return [line(inline(b.content), { heading: d.HeadingLevel[`HEADING_${Math.min(6, Math.max(1, (a.level || 2) - 1))}`] })];
      case 'bulletList':
      case 'orderedList':
      case 'taskList':
        return list(b, depth);
      case 'blockquote':
        return (b.content || []).flatMap((x) => (x.type === 'paragraph' ? [line(inline(x.content), { style: 'Quote' })] : blockOf(x, depth)));
      case 'hint':
        return [table([[blocksOf(b.content, 0)]], { fill: HINTS[a.style] || HINTS.info }), gap()];
      case 'table':
        return [table((b.content || []).map((row) => (row.content || []).map((c) => blocksOf(c.content, 0))), { head: true }), gap()];
      case 'cards':
        return [
          table((b.content || []).map((card) => [[...(card.content || []).flatMap((c) => blocksOf(c.content, 0)), ...(card.attrs?.target && linkTo(card.attrs.target) ? [line([link(linkTo(card.attrs.target), linkTo(card.attrs.target))])] : [])]])),
          gap(),
        ];
      case 'tabs':
      case 'stepper':
      case 'columns':
        return (b.content || []).flatMap((x) => [...(x.attrs?.title ? [bold(x.attrs.title)] : []), ...blocksOf(x.content, depth)]);
      case 'details':
        return (b.content || []).flatMap((x) => (x.type === 'detailsSummary' ? [line(inline(x.content), { heading: d.HeadingLevel.HEADING_2 })] : blocksOf(x.content, depth)));
      case 'figure':
        return [line([picture(a)], { keepNext: !!a.caption || undefined, spacing: { line: 240, lineRule: d.LineRuleType.AUTO, after: 100 } }), ...(a.caption ? [line([new d.TextRun(wordsIn(a.caption))], { style: 'Caption' })] : [])];
      case 'codeBlock':
        return (b.content || []).map((t) => t.text || '').join('').split('\n').map((text) => line([new d.TextRun({ text, font: 'Consolas' })], { spacing: { after: 0 } }));
      case 'embed':
        return [line([link(wordsIn(a.caption || '') || a.url, a.url)])];
      case 'contentRef':
        return linkTo(a.url) ? [line([link(a.label && !/\.md$/.test(a.label) ? a.label : linkTo(a.url), linkTo(a.url))])] : [];
      case 'button':
        return linkTo(a.href || a.url || '') ? [line([link(a.label || linkTo(a.href || a.url), linkTo(a.href || a.url))])] : [];
      case 'fileBlock':
        return [line([note(`${say('A file on the page')}: ${wordsIn(a.caption || '') || fileOf(a.src)}`)])];
      case 'worldmap':
        return [line([note(say('A map of the world'))])];
      case 'pageList':
        return [line([note(say('A list of the pages under this one'))])];
      case 'horizontalRule':
        return [line([], { thematicBreak: true })];
      case 'htmlBlock':
        return wordsIn(a.html || '') ? [line([new d.TextRun(wordsIn(a.html))])] : [];
      default:
        return b.content ? blocksOf(b.content, depth) : [];
    }
  }
  const blocksOf = (nodes, depth = 0) => (nodes || []).flatMap((b) => blockOf(b, depth));

  const children = [line([new d.TextRun(title)], { heading: d.HeadingLevel.TITLE }), ...(description ? [line([new d.TextRun(description)], { style: 'Subtitle' })] : []), ...blocksOf(blocks)];
  const heading = (size, before) => ({ run: { size, bold: true, color: '1C3664' }, paragraph: { spacing: { before, after: 100 }, keepNext: true } });
  const small = { size: 17, color: GREY };
  const doc = new d.Document({
    title,
    creator: from,
    lastModifiedBy: from,
    features: { trackRevisions: true },
    customProperties: marks,
    numbering: { config: numbered },
    styles: {
      default: {
        document: { run: { font: 'Calibri', size: 22, language: { value: language } }, paragraph: { spacing: { after: 140, line: 276 } } },
        title: { run: { size: 44, bold: true, color: '1C3664' }, paragraph: { spacing: { after: 120 } } },
        heading1: heading(32, 320),
        heading2: heading(27, 260),
        heading3: heading(24, 220),
        listParagraph: { paragraph: { spacing: { after: 60 }, contextualSpacing: false } },
      },
      paragraphStyles: [
        { id: 'Subtitle', name: 'Subtitle', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 25, color: GREY }, paragraph: { spacing: { after: 240 } } },
        { id: 'Quote', name: 'Quote', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { italics: true }, paragraph: { indent: { left: 500, right: 500 } } },
        { id: 'Caption', name: 'caption', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { ...small, size: 19 } },
      ],
    },
    sections: [
      {
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1300, left: 1440 } } },
        headers: { default: new d.Header({ children: [line([new d.TextRun({ text: from, ...small })])] }) },
        footers: { default: new d.Footer({ children: [line([new d.TextRun({ children: [d.PageNumber.CURRENT], ...small })], { alignment: d.AlignmentType.END })] }) },
        children,
      },
    ],
  });
  return new Uint8Array(await d.Packer.toArrayBuffer(doc));
}
