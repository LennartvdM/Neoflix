/**
 * cleanHtml.js — what an editor wrote, as HTML that can only be text.
 *
 * Words from the Studio become HTML on the site (compile-docs.mjs,
 * renderMarkdown.js), and in the Studio's previews, beside the work of
 * whoever is signed in there. So only the tags below get through, each
 * written anew with the attributes below; everything else is shown as the
 * characters it is, and what a browser would run is left out whole. Runs in
 * the build and the browser: no DOM, no Node built-ins.
 */
const TAGS = new Set('a abbr b blockquote br cite code dd del details div dl dt em figcaption figure h1 h2 h3 h4 h5 h6 hr i img ins kbd li mark ol p pre q s small span strong sub summary sup table tbody td tfoot th thead tr u ul'.split(' '));
const ATTRS = new Set('alt aria-hidden aria-label class colspan data-internal datetime height href id lang open rel rowspan src start style target title width'.split(' '));
const GONE = /<(script|style|iframe|object|embed|template|svg|math|noscript|textarea|title|xmp)\b[\s\S]*?<\/\1\s*>|<!--[\s\S]*?-->/gi;
const TAG = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+|\/)(?:"[^"]*"|'[^']*'|[^"'<>])*)?>|[<>]/g;
const ATTR = /([a-zA-Z][\w-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
const STYLE = /^(?:color|background-color|text-align|width)$/i;
const VALUE = /^[\w\s#%.,-]*(?:(?:rgba?|hsla?|var)\([\w\s%.,-]*\))?$/;

/** The address, or '' when following it would do something other than go somewhere. */
export function safeUrl(url) {
  const text = String(url ?? '');
  // eslint-disable-next-line no-control-regex
  const head = text.replace(/[\u0000-\u0020\u007f-\u00a0\u200b-\u200f\u2028-\u202f\ufeff]/g, '').replace(/&amp;/gi, '').split(/[/?#]/)[0];
  if (head.includes('&')) return ''; // a letter in disguise (&#58; is a colon)
  return !head.includes(':') || /^(?:https?|mailto|tel):/i.test(head) ? text : '';
}

function safeStyle(css) {
  return css
    .split(';')
    .map((d) => d.split(':'))
    .filter(([name, value, more]) => more === undefined && value !== undefined && STYLE.test(name.trim()) && VALUE.test(value.trim()))
    .map(([name, value]) => `${name.trim()}:${value.trim()};`)
    .join('');
}

function attributes(name, text = '') {
  let out = '';
  for (const [, given, a, b, c] of text.matchAll(ATTR)) {
    const at = given.toLowerCase();
    if (!ATTRS.has(at) || (at === 'src' && name !== 'img')) continue;
    let value = a ?? b ?? c ?? '';
    if (at === 'href' || (at === 'src' && !/^data:image\//.test(value))) value = safeUrl(value);
    if (at === 'style') value = safeStyle(value);
    if (!value && (at === 'href' || at === 'src' || at === 'style')) continue;
    out += ` ${at}="${value.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}"`;
  }
  return out;
}

export function cleanHtml(html) {
  const text = String(html ?? '');
  if (!text.includes('<') && !text.includes('>')) return text;
  return text.replace(GONE, '').replace(TAG, (all, end, tag, rest) => {
    if (!tag) return all === '<' ? '&lt;' : '&gt;';
    const name = tag.toLowerCase();
    if (!TAGS.has(name)) return '';
    return end ? `</${name}>` : `<${name}${attributes(name, rest)}>`;
  });
}

/** The same for a compiled toolbox page (compile-docs.mjs), in place: its HTML (a file's caption
    is plain text), and the address of every link. A picture's (`src`) can't run; the Studio hands
    over one that isn't on the site yet as data:. */
export function cleanPage(node) {
  if (Array.isArray(node)) node.forEach(cleanPage);
  else if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      if (typeof value !== 'string') cleanPage(value);
      else if (key === 'href' || key === 'url') node[key] = safeUrl(value);
      else if ((key === 'caption' && node.type === 'figure') || key === 'summary' || key === 'body' || (key === 'value' && node.type === 'html')) node[key] = cleanHtml(value);
    }
  }
  return node;
}
