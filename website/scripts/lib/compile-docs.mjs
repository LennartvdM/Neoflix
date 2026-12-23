/**
 * compile-docs.mjs — GitBook markdown → the toolbox's compiled AST.
 *
 * The pure half of build-docs.mjs: no filesystem, no Node built-ins, so
 * the same code runs in two places and can never disagree:
 *   - scripts/build-docs.mjs, at build time, for the public site
 *   - the Studio (website/studio/), in the browser, for its live preview
 *
 * Keep it that way: anything that touches disk belongs in build-docs.mjs.
 */
import { pathOf, slugAt } from "../../pages/toolbox/address.js";
import { cleanPage } from "../../shared/cleanHtml.js";
import { CARD_COLORS, CARD_MARKS } from "../../shared/cardTones.js";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import { toString as mdastToString } from "mdast-util-to-string";
import { splitFrontmatter, parseFrontmatter } from "../../studio/core/gitbook/frontmatter.js";

export const ASSET_URL_PREFIX = "/docs-assets";

// Just enough of node:path's posix flavour for relative doc paths.
// Matches Node's behaviour for the inputs this file feeds it.
export const posix = {
  extname(p) {
    const base = posix.basename(p);
    const i = base.lastIndexOf(".");
    return i <= 0 ? "" : base.slice(i);
  },
  basename(p) {
    const s = String(p).replace(/\/+$/, "");
    return s.slice(s.lastIndexOf("/") + 1);
  },
  dirname(p) {
    const s = String(p);
    if (!s) return ".";
    const trimmed = s.length > 1 ? s.replace(/\/+$/, "") : s;
    const i = trimmed.lastIndexOf("/");
    if (i === -1) return ".";
    if (i === 0) return "/";
    return trimmed.slice(0, i);
  },
  join(...parts) {
    const joined = parts.filter((x) => x !== "").join("/");
    return joined ? posix.normalize(joined) : ".";
  },
  normalize(p) {
    if (p === "") return ".";
    const abs = p.startsWith("/");
    const trailing = p.endsWith("/");
    const out = [];
    for (const seg of p.split("/")) {
      if (seg === "" || seg === ".") continue;
      if (seg === "..") {
        if (out.length && out[out.length - 1] !== "..") out.pop();
        else if (!abs) out.push("..");
      } else out.push(seg);
    }
    let res = out.join("/");
    if (!res && !abs) res = ".";
    if (res && trailing && res !== ".") res += "/";
    else if (trailing && res === "." ) res = "./";
    return (abs ? "/" : "") + res;
  },
};

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

export function slugifyAssetName(name) {
  // URL-safe: keep the extension, replace everything else with -
  const ext = posix.extname(name);
  const base = name.slice(0, -ext.length || undefined);
  const safe = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${safe || "asset"}${ext.toLowerCase()}`;
}

/** name → its name on the site, for all of them: of two that come out the same ("ward.jpg", "Ward.JPG"), the second gets a number. */
export function publishedNames(names) {
  const out = new Map();
  const taken = new Set();
  // What is right as it stands keeps its name; the others go around it.
  const own = (n) => slugifyAssetName(n) === n;
  for (const name of [...names].sort((a, b) => own(b) - own(a) || (a < b ? -1 : 1))) {
    const safe = slugifyAssetName(name);
    const dot = safe.length - posix.extname(safe).length;
    let to = safe;
    for (let n = 2; taken.has(to); n++) to = `${safe.slice(0, dot)}-${n}${safe.slice(dot)}`;
    taken.add(to);
    out.set(name, to);
  }
  return out;
}

export function pageSlugFromRelPath(relPath) {
  // relPath: "welcome/neoflix/how-it-works.md" → "welcome/neoflix/how-it-works"
  // "welcome/neoflix/README.md"                → "welcome/neoflix"
  const noExt = relPath.replace(/\.md$/i, "");
  if (noExt.endsWith("/README")) return noExt.slice(0, -"/README".length);
  if (noExt === "README") return "";
  return noExt;
}

export function stripFrontmatter(src) {
  // Shared with the Studio: handles quoted values, folded `>-` scalars
  // and GitBook's nested `layout:` map, not just `key: value` lines.
  const { fm, body } = splitFrontmatter(src);
  if (fm == null) return { body: src, frontmatter: {} };
  return { body: body.replace(/^\n/, ""), frontmatter: parseFrontmatter(fm) };
}

// ---------------------------------------------------------------------------
// GitBook liquid pre-processing
// ---------------------------------------------------------------------------
//
// We convert the liquid syntax into HTML sentinel tags so the markdown parser
// treats them as opaque blocks. A post-pass then turns those sentinels back
// into typed AST nodes.
//
//   {% hint style="info" %}X{% endhint %}
//     → <div data-gb="hint" data-style="info">X</div>
//   {% tabs %}{% tab title="T" %}X{% endtab %}{% endtabs %}
//     → <div data-gb="tabs"><div data-gb="tab" data-title="T">X</div></div>
//   {% embed url="U" %}optional caption{% endembed %}
//     → <div data-gb="embed" data-url="U">caption</div>
//   {% file src="S" %}  (self-closing)
//     → <div data-gb="file" data-src="S"></div>

/** A value of a sentinel's attribute, quotes included; parseAttrs reads it back as it was. */
const attr = (v) =>
  `"${String(v ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "&#10;")}"`;

export function preprocessLiquid(src) {
  let out = src;
  out = out.replace(
    /\{%\s*hint\s+style="([^"]+)"\s*%\}([\s\S]*?)\{%\s*endhint\s*%\}/g,
    (_, style, inner) => `\n<div data-gb="hint" data-style="${style}">\n\n${inner.trim()}\n\n</div>\n`,
  );
  // Containers of named children: tabs/tab, stepper/step, columns/column.
  for (const [outer, inner, withTitle] of [["tabs", "tab", true], ["stepper", "step", false], ["columns", "column", false]]) {
    out = out.replace(
      new RegExp(`\\{%\\s*${outer}\\s*%\\}([\\s\\S]*?)\\{%\\s*end${outer}\\s*%\\}`, "g"),
      (_, body) => {
        const kids = [];
        body.replace(
          new RegExp(`\\{%\\s*${inner}((?:\\s+[\\w-]+="[^"]*")*)\\s*%\\}([\\s\\S]*?)\\{%\\s*end${inner}\\s*%\\}`, "g"),
          (__, attrs, inside) => {
            const title = withTitle ? ` data-title=${attr((liquidAttrsOf(attrs).title || "").trim())}` : "";
            kids.push(`<div data-gb="${inner}"${title}>\n\n${inside.trim()}\n\n</div>`);
            return "";
          },
        );
        return `\n<div data-gb="${outer}">\n\n${kids.join("\n\n")}\n\n</div>\n`;
      },
    );
  }
  // {% embed %} / {% file %} carry a caption only when the very next
  // liquid tag is their own end tag. A lazy regex across the page used to
  // pair a caption-less embed with a LATER embed's end tag, swallowing
  // everything between them (on 1.4 that was the whole next tab).
  out = withOptionalEnd(out, "embed", (attrs, caption) =>
    caption
      ? `\n<div data-gb="embed" data-url=${attr(attrs.url)}>\n\n${caption}\n\n</div>\n`
      : `\n<div data-gb="embed" data-url=${attr(attrs.url)}></div>\n`,
  );
  out = withOptionalEnd(out, "file", (attrs, caption) =>
    `\n<div data-gb="file" data-src=${attr(attrs.src)}${caption ? ` data-caption=${attr(caption)}` : ""}></div>\n`,
  );
  // {% content-ref url="x.md" %}[x.md](x.md){% endcontent-ref %} — a link card to another page
  out = out.replace(
    /\{%\s*content-ref\s+url="([^"]+)"\s*%\}[\s\S]*?\{%\s*endcontent-ref\s*%\}/g,
    (_, url) => `\n<div data-gb="contentref" data-url=${attr(decodeEntities(url))}></div>\n`,
  );
  // {% code title="x" %}```…```{% endcode %} — a code block with a title bar
  out = out.replace(
    /\{%\s*code((?:\s+[\w-]+="[^"]*")*)\s*%\}([\s\S]*?)\{%\s*endcode\s*%\}/g,
    (_, attrs, inner) => {
      const a = liquidAttrsOf(attrs);
      return `\n<div data-gb="code" data-title=${attr(a.title)}>\n\n${inner.trim()}\n\n</div>\n`;
    },
  );
  // <details><summary>S</summary>…</details> — GitBook's expandable block.
  // Passed through as raw HTML, the browser closed <details> straight
  // away and the "hidden" content was always visible under an empty box.
  out = out.replace(
    /<details(\s+open)?\s*>\s*(?:<summary>([\s\S]*?)<\/summary>)?/g,
    (_, open, summary) =>
      `\n<div data-gb="details"${open ? ' data-open="true"' : ""} data-summary=${attr((summary || "").trim())}>\n\n`,
  );
  out = out.replace(/<\/details>/g, "\n\n</div>\n");

  // {% worldmap %} — renders the interactive Framer worldmap inline.
  // {% worldmap city="vienna" %} — same, paused on the named city until
  // the reader clicks anywhere inside the embed. Local extension (not
  // GitBook native): the docs source lives in this repo and is rendered
  // exclusively by this app, so we own the dialect. See
  // components/docs/blocks/WorldMapEmbed.jsx.
  out = out.replace(
    /\{%\s*worldmap(?:\s+city="([^"]+)")?\s*%\}/g,
    (_, city) => {
      return `\n<div data-gb="worldmap"${city ? ` data-city=${attr(city)}` : ""}></div>\n`;
    },
  );

  // {% pages %} — a card for every page under this one (blocks/PageList.jsx).
  // Ours too, not GitBook's.
  out = out.replace(/\{%\s*pages\s*%\}/g, '\n<div data-gb="pages"></div>\n');

  // <figure><img src="X" alt="A"><figcaption>C</figcaption></figure>
  //   → sentinel div that survives markdown parsing and gets lifted back
  //     into a `figure` AST node in the collapse pass.
  out = out.replace(
    /<figure>\s*<img\s+((?:[^>"]|"[^"]*")*?)\/?>(?:\s*<figcaption>([\s\S]*?)<\/figcaption>)?\s*<\/figure>/g,
    (_, imgAttrs, caption) => {
      const attrs = parseAttrs(imgAttrs);
      const capAttr = caption ? ` data-caption=${attr(caption.trim())}` : "";
      return `\n<div data-gb="figure" data-src=${attr(attrs.src)} data-alt=${attr(attrs.alt)}${capAttr}></div>\n`;
    },
  );

  // <table data-view="cards">... — GitBook cards, one row per card. The
  // header says which column is which: GitBook marks the link column
  // (data-card-target) and the cover column (data-card-cover); the rest is
  // what the card shows. A row may carry a colour and a mark
  // (<tr data-color="green" data-mark="check">) — the Studio's own addition,
  // see shared/cardTones.js.
  //
  // Match on the attribute wherever it stands: GitBook writes large cards
  // as <table data-card-size="large" data-view="cards">, and a pattern that
  // wanted data-view first let 13 of the toolbox's 23 card blocks through
  // as raw HTML tables (an empty header band, empty columns, the text
  // squeezed into a strip).
  out = out.replace(
    /<table\b([^>]*\bdata-view="cards"[^>]*)>([\s\S]*?)<\/table>/g,
    (_, tableAttrs, body) => {
      const large = /data-card-size="large"/.test(tableAttrs);
      const kinds = [];
      const head = body.match(/<thead>([\s\S]*?)<\/thead>/);
      if (head) {
        const thRe = /<th([^>]*)>/g;
        let th;
        while ((th = thRe.exec(head[1]))) {
          kinds.push(/data-card-target/.test(th[1]) ? "target" : /data-card-cover/.test(th[1]) ? "cover" : /data-hidden/.test(th[1]) ? "hidden" : "text");
        }
      }
      const marked = kinds.includes("target") || kinds.includes("cover");
      const hrefIn = (cell) => decodeEntities((cell.match(/<a[^>]*href="([^"]+)"/) || [])[1] || "");
      const cards = [];
      const rowRe = /<tr([^>]*)>([\s\S]*?)<\/tr>/g;
      let rowMatch;
      while ((rowMatch = rowRe.exec(body))) {
        const row = rowMatch[2];
        if (/<th/.test(row)) continue; // skip header row
        const rowAttrs = parseAttrs(rowMatch[1]);
        const cells = [];
        const cellRe = /<td[^>]*>([\s\S]*?)<\/td>/g;
        let cellMatch;
        while ((cellMatch = cellRe.exec(row))) cells.push(cellMatch[1]);
        let href = "";
        let cover = "";
        let shown = [];
        if (marked) {
          cells.forEach((cell, i) => {
            const kind = kinds[i] || "text";
            if (kind === "target") href = hrefIn(cell);
            else if (kind === "cover") cover = hrefIn(cell);
            else if (kind === "text") shown.push(cell);
          });
        } else {
          // An unmarked table (older exports): a last cell that is nothing
          // but a link is the card's target; otherwise every cell is shown.
          const last = cells[cells.length - 1] || "";
          const lone = /^\s*<a\b[^>]*>[^<]*<\/a>\s*$/.test(last);
          if (lone) href = hrefIn(last);
          shown = lone || !last.trim() ? cells.slice(0, -1) : cells;
        }
        // An optional leading image + the text blocks
        const bodyHtml = shown.filter((c) => c.trim()).join("\n");
        const imgMatch = bodyHtml.match(/<img\s+((?:[^>"]|"[^"]*")*?)\/?>/);
        const imgAttrs = imgMatch ? parseAttrs(imgMatch[1]) : {};
        const card = {
          href,
          src: cover || imgAttrs.src || null,
          alt: imgAttrs.alt || "",
          body: bodyHtml.replace(/<img\s+(?:[^>"]|"[^"]*")*>/, "").trim(),
        };
        if (CARD_COLORS.includes(rowAttrs.color)) card.color = rowAttrs.color;
        if (CARD_MARKS.includes(rowAttrs.mark)) card.mark = rowAttrs.mark;
        // A card written before cards could be coloured: every word of it
        // set in one text colour ("By doing this…" all green, "Without
        // doing this…" all red). That is a coloured card in all but
        // syntax, so show it as one. Green and red get their mark too —
        // the meaning must not rest on the colour alone.
        if (!card.color) {
          const tone = wholeCardColor(card.body);
          if (tone) {
            card.color = tone;
            if (!card.mark && tone === "green") card.mark = "check";
            if (!card.mark && tone === "red") card.mark = "cross";
          }
        }
        cards.push(card);
      }
      return `\n<div data-gb="cards"${large ? ' data-size="large"' : ""} data-cards=${attr(JSON.stringify(cards))}></div>\n`;
    },
  );

  return out;
}

/**
 * The one palette colour ALL of a card's text is set in, or null. Text
 * outside a <mark style="color:…"> (other than whitespace) means the
 * colour is an accent on part of the card, not the card's colour.
 */
export function wholeCardColor(html) {
  const colors = new Set();
  const rest = String(html || "").replace(/<mark\b[^>]*style="[^"]*color:\s*([a-z]+)[^"]*"[^>]*>([\s\S]*?)<\/mark>/gi, (_, c) => {
    colors.add(c.toLowerCase());
    return "";
  });
  if (colors.size !== 1) return null;
  if (rest.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim()) return null;
  const [c] = colors;
  return CARD_COLORS.includes(c) ? c : null;
}

function liquidAttrsOf(str) {
  const out = {};
  const re = /([\w-]+)="([^"]*)"/g;
  let m;
  while ((m = re.exec(str || ""))) out[m[1]] = decodeEntities(m[2]);
  return out;
}

export function decodeEntities(s) {
  return String(s)
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#10;/g, "\n")
    .replace(/&amp;/g, "&");
}

/** Rewrite every {% name … %}, pairing it with {% endname %} only when that is the next tag. */
function withOptionalEnd(src, name, make) {
  // Quoted values may contain `%` (percent-encoded URLs).
  const tag = /\{%\s*(end)?([a-zA-Z][\w-]*)((?:\s+[\w-]+\s*=\s*(?:"[^"]*"|'[^']*')|\s+[^\s%"']+)*)\s*%\}/g;
  let out = "";
  let last = 0;
  let m;
  while ((m = tag.exec(src))) {
    if (m[1] || m[2] !== name) continue;
    const attrs = liquidAttrsOf(m[3]);
    const openEnd = m.index + m[0].length;
    tag.lastIndex = openEnd;
    const next = tag.exec(src);
    let end = openEnd;
    let caption = "";
    if (next && next[1] && next[2] === name) {
      caption = src.slice(openEnd, next.index).trim();
      end = next.index + next[0].length;
    }
    out += src.slice(last, m.index) + make(attrs, caption);
    last = end;
    tag.lastIndex = end;
  }
  return out + src.slice(last);
}

// ---------------------------------------------------------------------------
// Link & asset rewriting
// ---------------------------------------------------------------------------

// Names of .gitbook/assets files actually referenced by some page are
// recorded in ctx.usedAssets. Only those are copied into
// public/docs-assets — the GitBook space carries many uploads (old decks,
// duplicate exports, raw footage) that no page links to, and none of that
// belongs on the public site.
export function normalizeAssetUrl(rawUrl, assetMap, ctx) {
  // Strip angle-bracket wrapping used by GitBook for paths with spaces/parens
  let url = rawUrl.trim();
  if (url.startsWith("<") && url.endsWith(">")) url = url.slice(1, -1);

  try {
    url = decodeURI(url);
  } catch {
    /* leave as-is */
  }

  const match = url.match(/\.gitbook\/assets\/(.+)$/);
  if (!match) return null;
  const name = match[1];
  const safe = assetMap.get(name);
  if (!safe) return null;
  if (ctx && ctx.usedAssets) ctx.usedAssets.add(name);
  if (ctx && ctx.assetUrl) return ctx.assetUrl(name, safe);
  return `${ASSET_URL_PREFIX}/${safe}`;
}

export function resolveInternalLink(rawHref, fromRelPath, pageSlugs) {
  // Ignore external / anchors
  if (!rawHref) return null;
  if (/^(https?:|mailto:|tel:)/i.test(rawHref)) return null;
  if (rawHref.startsWith("#")) return null;
  if (rawHref.startsWith("broken-reference")) return null;

  let url = rawHref.trim();
  if (url.startsWith("<") && url.endsWith(">")) url = url.slice(1, -1);

  // Split off anchor
  const hashIdx = url.indexOf("#");
  const anchor = hashIdx >= 0 ? url.slice(hashIdx) : "";
  let filePart = hashIdx >= 0 ? url.slice(0, hashIdx) : url;

  if (!filePart) {
    return { href: anchor || "#", internal: false };
  }

  // Resolve relative to the source file's directory
  const fromDir = posix.dirname(fromRelPath);
  let joined = posix.normalize(posix.join(fromDir, filePart));
  if (joined.startsWith("./")) joined = joined.slice(2);

  // If the path ends with `.md` or points at a directory, map to a slug
  if (joined.endsWith(".md")) {
    // Also when there is no such page: Site health finds it by its address.
    const slug = pageSlugFromRelPath(joined);
    return { href: `${slug ? pathOf(slug) : "/toolbox/"}${anchor}`, internal: true };
  }
  // Directory-like (README implied)
  const cleaned = joined.replace(/\/$/, "");
  if (pageSlugs.has(cleaned)) {
    return { href: `${pathOf(cleaned)}${anchor}`, internal: true };
  }
  // Last resort: pass through as-is (will likely 404 in renderer, which is fine
  // — matches the old iframe failure mode for broken GitBook refs).
  return null;
}

// ---------------------------------------------------------------------------
// mdast → simplified AST
// ---------------------------------------------------------------------------
//
// Our AST is just {type, ...props, children?}. The renderer maps each type to
// a React component. We keep the shape close to mdast to minimize translation
// cost but flatten text/inline details that React handles natively.

export function astNodeText(node) {
  if (!node) return "";
  if (typeof node.value === "string") return node.value;
  if (Array.isArray(node.children)) return node.children.map(astNodeText).join("");
  return "";
}

export function normalizeHeadingText(text) {
  return (text || "").replace(/\s+/g, " ").trim().toLowerCase();
}

export function stripGitBookHeadingAnchor(text) {
  // "Heading <a href="#slug" id="slug"></a>" → "Heading"
  // Note: no .trim() — text nodes carry meaningful whitespace between inline
  // siblings (e.g. " " between a text and a following link). Heading text
  // consumers that need trimming (id generation) should trim themselves.
  return text.replace(/\s*<a\s+[^>]*id="[^"]*"[^>]*>\s*<\/a>\s*/g, "");
}

export function mdastToAst(tree, ctx) {
  const convert = (node) => {
    switch (node.type) {
      case "root":
        return { type: "root", children: node.children.map(convert).filter(Boolean) };

      case "paragraph": {
        const button = buttonFromParagraph(node, ctx);
        if (button) return button;
        return { type: "paragraph", children: node.children.map(convert).filter(Boolean) };
      }

      case "heading": {
        const plain = stripGitBookHeadingAnchor(mdastToString(node));
        const id = slugifyHeading(plain);
        return {
          type: "heading",
          depth: node.depth,
          id,
          children: node.children
            .map(convert)
            .filter(Boolean)
            // Drop the trailing anchor element GitBook inserts. Remark
            // splits `<a ...></a>` into TWO separate html nodes — an
            // opening `<a ... id="x">` and a closing `</a>` — so match
            // either form, not just the self-closed single-node case.
            .filter((c) => {
              if (!c || c.type !== "html") return true;
              const v = (c.value || "").trim();
              if (/^<a\s+[^>]*id="[^"]*"[^>]*>\s*(?:<\/a>)?$/.test(v)) return false;
              if (v === "</a>") return false;
              return true;
            }),
        };
      }

      case "text":
        return { type: "text", value: stripGitBookHeadingAnchor(node.value) };

      case "strong":
        return { type: "strong", children: node.children.map(convert).filter(Boolean) };
      case "emphasis":
        return { type: "emphasis", children: node.children.map(convert).filter(Boolean) };
      case "delete":
        return { type: "delete", children: node.children.map(convert).filter(Boolean) };
      case "inlineCode":
        return { type: "inlineCode", value: node.value };
      case "break":
        return { type: "break" };
      case "thematicBreak":
        return { type: "thematicBreak" };

      case "link": {
        const asset = normalizeAssetUrl(node.url, ctx.assetMap, ctx);
        if (asset) {
          return {
            type: "link",
            href: asset,
            internal: false,
            children: node.children.map(convert).filter(Boolean),
          };
        }
        const resolved = resolveInternalLink(node.url, ctx.relPath, ctx.pageSlugs);
        if (resolved) {
          return {
            type: "link",
            href: resolved.href,
            internal: resolved.internal,
            children: node.children.map(convert).filter(Boolean),
          };
        }
        return {
          type: "link",
          href: node.url,
          internal: false,
          external: /^https?:/i.test(node.url),
          children: node.children.map(convert).filter(Boolean),
        };
      }

      case "image": {
        const asset = normalizeAssetUrl(node.url, ctx.assetMap, ctx);
        return {
          type: "image",
          src: asset || node.url,
          alt: node.alt || "",
          title: node.title || null,
        };
      }

      case "list":
        return {
          type: "list",
          ordered: !!node.ordered,
          start: node.start || null,
          children: node.children.map(convert).filter(Boolean),
        };
      case "listItem":
        return {
          type: "listItem",
          checked: node.checked ?? null,
          children: node.children.map(convert).filter(Boolean),
        };

      case "blockquote":
        return { type: "blockquote", children: node.children.map(convert).filter(Boolean) };

      case "code":
        return { type: "code", lang: node.lang || null, value: node.value };

      case "table":
        return {
          type: "table",
          align: node.align || [],
          children: node.children.map(convert).filter(Boolean),
        };
      case "tableRow":
        return { type: "tableRow", children: node.children.map(convert).filter(Boolean) };
      case "tableCell":
        return { type: "tableCell", children: node.children.map(convert).filter(Boolean) };

      case "html":
        return convertHtml(node, ctx);

      default:
        return null;
    }
  };
  return convert(tree);
}

// GitBook's button: a paragraph that is only <a href="…" class="button primary">Label</a>
function buttonFromParagraph(node, ctx) {
  const kids = node.children.filter((c) => !(c.type === "text" && !c.value.trim()));
  if (kids.length < 2 || kids[0].type !== "html" || kids[kids.length - 1].type !== "html") return null;
  const m = kids[0].value.match(/^<a\s+href="([^"]*)"\s+class="button\s+(primary|secondary)"\s*>$/);
  if (!m || kids[kids.length - 1].value !== "</a>") return null;
  const label = kids.slice(1, -1).map((k) => k.value || mdastToString(k)).join("");
  const url = decodeEntities(m[1]);
  const resolved = resolveInternalLink(url, ctx.relPath, ctx.pageSlugs);
  return {
    type: "button",
    href: resolved ? resolved.href : url,
    internal: !!(resolved && resolved.internal),
    kind: m[2],
    label,
  };
}

export function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

// ---------------------------------------------------------------------------
// HTML block handling (GitBook sentinels + passthrough)
// ---------------------------------------------------------------------------

export function convertHtml(node, ctx) {
  const raw = node.value || "";
  // Sentinel blocks from preprocessLiquid
  // Quote-aware: the data-cards value can contain `>` characters (from embedded
  // HTML like <p>), so the attrs region has to be a sequence of well-formed
  // `key="value"` pairs rather than "anything up to >".
  const gbMatch = raw.match(/^<div\s+data-gb="([^"]+)"((?:\s+[a-zA-Z0-9_-]+="[^"]*")*)\s*>/);
  if (gbMatch) {
    const kind = gbMatch[1];
    const attrs = parseAttrs(gbMatch[2]);
    if (kind === "file") {
      const asset = normalizeAssetUrl(attrs.src || "", ctx.assetMap, ctx);
      const node = { type: "file", src: asset || attrs.src, name: posix.basename(attrs.src || "") };
      if (attrs.caption) node.caption = decodeEntities(attrs.caption);
      return node;
    }
    if (kind === "worldmap") {
      return { type: "worldmap", city: attrs.city || null };
    }
    if (kind === "pages") return { type: "pageList", of: pageSlugFromRelPath(ctx.relPath) };
    if (kind === "contentref") {
      const resolved = resolveInternalLink(attrs.url || "", ctx.relPath, ctx.pageSlugs);
      const slug = resolved && resolved.internal ? slugAt(resolved.href) : null;
      return { type: "contentRef", href: resolved ? resolved.href : attrs.url || "", slug, url: attrs.url || "" };
    }
    if (kind === "figure") {
      const raw = attrs.src || "";
      const resolved = normalizeAssetUrl(raw, ctx.assetMap, ctx);
      return {
        type: "figure",
        src: resolved || raw,
        alt: attrs.alt || "",
        caption: attrs.caption || "",
      };
    }
    if (kind === "cards") {
      let cards = [];
      try { cards = JSON.parse(attrs.cards || "[]"); } catch { cards = []; }
      const rewritten = cards.map((c) => ({
        href: resolveCardHref(c.href || "", ctx),
        src: c.src ? (normalizeAssetUrl(c.src, ctx.assetMap, ctx) || c.src) : null,
        alt: c.alt || "",
        // Links inside a card are written like any other link in the page
        // (relative, to a .md file): point them at the page they mean.
        body: (c.body || "").replace(/(<a\b[^>]*\bhref=")([^"]+)(")/g, (m, pre, href, post) => `${pre}${resolveCardHref(href, ctx)}${post}`),
        ...(c.color ? { color: c.color } : {}),
        ...(c.mark ? { mark: c.mark } : {}),
      }));
      return { type: "cards", cards: rewritten, ...(attrs.size === "large" ? { size: "large" } : {}) };
    }
    // A sentinel closed on its own line (`<div data-gb="embed" …></div>`)
    // is complete: it has no children. Treating it as an opener made a
    // caption-less embed swallow the rest of the page into its link card.
    if (/<\/div>\s*$/.test(raw.trim())) return finalizeGbFrame({ kind, attrs, children: [] });
    // hint / tab / tabs / embed opening: children will follow as separate mdast
    // nodes (the parser splits blocks on blank lines). We record an opener
    // placeholder and reassemble them in a post-pass.
    return { type: "gbOpen", kind, attrs };
  }
  if (/^<\/div>\s*$/.test(raw.trim())) {
    return { type: "gbClose" };
  }
  // Inline HTML (e.g. <mark style="...">) — passthrough.
  return { type: "html", value: raw };
}

export function resolveCardHref(rawHref, ctx) {
  if (!rawHref) return "";
  const resolved = resolveInternalLink(rawHref, ctx.relPath, ctx.pageSlugs);
  if (resolved && resolved.internal) return resolved.href;
  if (/^https?:/i.test(rawHref)) return rawHref;
  return rawHref;
}

export function parseAttrs(str) {
  const out = {};
  const re = /([a-zA-Z0-9_-]+)="([^"]*)"/g;
  let m;
  while ((m = re.exec(str))) {
    const key = m[1].replace(/^data-/, "");
    out[key] = decodeEntities(m[2]);
  }
  return out;
}

// Reassemble gbOpen/gbClose pairs into nested nodes.
export function collapseGitBookBlocks(root) {
  const walk = (children) => {
    const stack = [{ children: [], kind: null, attrs: null }];
    for (const child of children) {
      if (!child) continue;
      if (child.type === "gbOpen") {
        stack.push({ children: [], kind: child.kind, attrs: child.attrs });
        continue;
      }
      if (child.type === "gbClose") {
        const frame = stack.pop();
        if (frame.kind === null) {
          stack.push(frame); // a close with nothing open: the page itself stays open
          // Unbalanced; append as comment and continue
          stack[stack.length - 1].children.push({
            type: "html",
            value: "<!-- unbalanced gb close -->",
          });
          continue;
        }
        const collapsed = finalizeGbFrame(frame);
        stack[stack.length - 1].children.push(collapsed);
        continue;
      }
      // Recurse into container children
      if (child.children) child.children = walk(child.children);
      stack[stack.length - 1].children.push(child);
    }
    // Unclosed frames → flatten as-is (rare in practice)
    while (stack.length > 1) {
      const frame = stack.pop();
      stack[stack.length - 1].children.push(finalizeGbFrame(frame));
    }
    return stack[0].children;
  };
  root.children = walk(root.children);
  return root;
}

export function finalizeGbFrame(frame) {
  const { kind, attrs, children } = frame;
  if (kind === "hint") return { type: "hint", style: attrs.style || "info", children };
  if (kind === "tabs") return { type: "tabs", children };
  if (kind === "tab") return { type: "tab", title: attrs.title || "", children };
  if (kind === "embed") return { type: "embed", url: attrs.url || "", children };
  if (kind === "stepper") return { type: "stepper", children };
  if (kind === "step") return { type: "step", children };
  if (kind === "columns") return { type: "columns", children };
  if (kind === "column") return { type: "column", children };
  if (kind === "details") {
    return { type: "details", open: attrs.open === "true", summary: attrs.summary || "", children };
  }
  if (kind === "code") {
    const code = children.find((c) => c.type === "code");
    if (code) return { ...code, title: attrs.title || null };
    return { type: "root", children };
  }
  return { type: "html", value: `<!-- unknown gb:${kind} -->` };
}

// ---------------------------------------------------------------------------
// SUMMARY.md → nav tree
// ---------------------------------------------------------------------------

/**
 * docs-content/SUMMARY.md → the table of contents the site draws.
 *
 * The file is one nested list of pages; nesting is containment. Two words
 * in front of a link say what a list can't: `Level:` (a numbered level of
 * the course) and `Phase:` (a stretch of a level, such as Record). See
 * pages/toolbox/topology.js, which turns this into levels, phases and
 * numbered chapters.
 *
 * Returns sections: [{ title, items: [{ title, slug, kind?, children }] }].
 * The list itself is one section with `title: null`. A `## Heading` — how
 * GitBook grouped pages — still opens a titled section, shown as a plain
 * group of pages.
 */
export function parseSummary(src, pageSlugs) {
  const lines = src.split(/\r?\n/);
  const sections = [];
  let currentSection = null;
  // Stack holds nodes at each indent depth
  let itemStack = [];
  const open = (title) => {
    currentSection = { title, items: [] };
    sections.push(currentSection);
    itemStack = [{ depth: -1, items: currentSection.items }];
  };

  for (const line of lines) {
    if (/^#\s+/.test(line)) continue; // "Table of contents"
    const h2 = line.match(/^##\s+(.*)$/);
    if (h2) {
      open(h2[1].trim());
      continue;
    }
    const item = line.match(/^(\s*)[*-]\s+(?:(Level|Phase):\s+)?\[([^\]]+)\]\(([^)]+)\)/);
    if (!item) continue;
    if (!currentSection) open(null);
    const depth = Math.floor(item[1].length / 2);
    const href = item[4].trim().replace(/^<(.*)>$/, "$1");
    const node = { title: item[3].trim(), slug: pageSlugFromRelPath(href), children: [] };
    if (item[2]) node.kind = item[2].toLowerCase();
    // Pop until we find a parent one level up
    while (itemStack.length > 1 && itemStack[itemStack.length - 1].depth >= depth) {
      itemStack.pop();
    }
    itemStack[itemStack.length - 1].items.push(node);
    itemStack.push({ depth, items: node.children });
  }
  return sections;
}

// ---------------------------------------------------------------------------
// One page
// ---------------------------------------------------------------------------

/**
 * Compile one markdown page.
 *
 *   raw       the file's text, front matter included
 *   relPath   its path under docs-content/, e.g. "welcome/faqs.md"
 *   ctx       { assetMap: Map<name, safeName>, pageSlugs: Set<slug>,
 *               usedAssets?: Set<name>, assetUrl?: (name, safe) => url }
 *
 * Returns { slug, title, frontmatter, ast, tree } — `tree` is the raw
 * mdast, for callers that need more than the compiled AST.
 */
export function compilePage(raw, relPath, ctx) {
  const { body, frontmatter } = stripFrontmatter(raw);
  const pre = preprocessLiquid(body);
  const tree = unified().use(remarkParse).use(remarkGfm).parse(pre);
  const fullCtx = { ...ctx, relPath };
  let ast = mdastToAst(tree, fullCtx);
  ast = collapseGitBookBlocks(ast);

  // Title: frontmatter title if present, else first H1, else filename
  let title = frontmatter.title || null;
  if (!title) {
    visit(tree, "heading", (n) => {
      if (!title && n.depth === 1) title = stripGitBookHeadingAnchor(mdastToString(n)).trim();
    });
  }
  if (!title) title = posix.basename(relPath).replace(/\.md$/, "");

  // GitBook pages conventionally start with an H1 matching the page title.
  // We render the title separately, so drop that leading H1 to avoid showing
  // it twice. Only strip when the text actually matches — a custom frontmatter
  // title against a different body H1 should still render the body heading.
  if (ast.children?.length) {
    const first = ast.children[0];
    if (first && first.type === "heading" && first.depth === 1) {
      const firstText = astNodeText(first);
      if (normalizeHeadingText(firstText) === normalizeHeadingText(title)) {
        ast = { ...ast, children: ast.children.slice(1) };
      }
    }
  }

  const slug = pageSlugFromRelPath(relPath);
  return { slug, title, frontmatter, ast: cleanPage(ast), tree };
}

/** The bundle key a page is stored under ("a/b" → "a__b.json"). */
export function pageFileName(slug) {
  return slug === "" ? "_root.json" : `${slug.replace(/\//g, "__")}.json`;
}
