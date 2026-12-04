/**
 * jsfields.js — read and edit single values inside the site's JavaScript
 * data modules, leaving every other byte of the file exactly as it was.
 *
 * The site's words live in JS modules (story.data.js, content.js,
 * records.js, routeMeta.js, …) as object literals, template literals and
 * '+' concatenations. The Studio edits them as fields. A field edit must
 * look, in `git diff`, like a person changed that one value by hand: no
 * reformatting, no moved comments, no re-quoted neighbours. This module is
 * pure (no DOM, no Node APIs) so the same code runs in the browser and in
 * Node; it parses with @babel/parser and edits the original text by
 * source ranges — it never regenerates a file from an AST.
 *
 * ─── PATHS ──────────────────────────────────────────────────────────────
 *
 * A path starts with the NAME of a top-level `const`/`let`/`var`
 * (exported or not) and walks into its value:
 *
 *   TAGLINE                                   the declaration itself
 *   STORIES.pressure.headlines[0].firstLine   .key   identifier key
 *                                             [0]    array index
 *   ROUTE_META['/neoflix'].title              ['…'] / ["…"]  quoted key,
 *                                             any characters (\ escapes)
 *   MOBILE_PANELS[id=urgency].lines[1][0]     [key=value]  the array
 *                                             element that is an object
 *                                             whose `key` property equals
 *                                             value (compared as a string,
 *                                             so [id=2] also finds id: 2;
 *                                             quote the value if it holds
 *                                             a ']')
 *
 * parsePath() turns a path into segments, formatPath() turns segments back
 * into a path, joinPath(path, keyOrIndex) appends one step (quoting keys
 * such as '/neoflix' when needed).
 *
 * ─── VALUES (what getField returns) ────────────────────────────────────
 *
 *   'x' / "x"                 the string
 *   `x`                       the cooked string
 *   `a ${SITE_NAME} b`        'a ${SITE_NAME} b' — each expression as
 *                             ${<its source text>}
 *   'a ' + 'b'                'a b' (only when every piece is a string)
 *   1, -1, true, null         the number / boolean / null
 *   [ … ], { … }              arrays and plain objects, recursively
 *   assetUrl('/v.mp4')        { $call: 'assetUrl', args: ['/v.mp4'] }
 *   SOME_NAME                 { $ref: 'SOME_NAME' }
 *   anything else             { $source: '<raw source text>' }
 *
 * The same shapes are accepted by the writers; { $source } is written
 * verbatim (it must parse as an expression), so an unknown node can be
 * moved or round-tripped.
 *
 * ─── FORMATTING GUARANTEES ──────────────────────────────────────────────
 *
 * 1. Only the edited value's own source range is replaced. Removing an
 *    entry removes its own lines (including the blank and comment lines
 *    directly above it, and its comma); inserting adds lines in the style
 *    of the siblings. The only byte touched outside that is the comma of
 *    the neighbouring entry when a container without a trailing comma
 *    gains or loses its last entry.
 * 2. Writing the value that is already there returns the input string
 *    unchanged. Edit-then-edit-back restores the original bytes: strings
 *    keep their quote character and every escape outside the edited span;
 *    '+' concatenations keep every untouched piece and its line break;
 *    insert/remove, move/move-back, add-key/remove-key and remove-key/
 *    restore-whole-object are exact inverses. (A whole-object write puts
 *    a key the object lacks after the key that precedes it in the value.)
 * 3. Strings keep their kind:
 *      'string'   keeps its quote char; escapes \ , the quote, \n \r \t,
 *                 and writes invisible or look-alike characters as \uXXXX
 *                 so they stay visible in review (U+00A0, U+00AD,
 *                 U+2000–U+200F incl. U+200B–U+200D, U+2011, U+2028,
 *                 U+2029, U+202F, U+2060, U+FEFF, control characters).
 *      `template` stays a template: real newlines stay real, ` and \ are
 *                 escaped, and a ${…} in the new text stays a live
 *                 expression only if that expression was already in the
 *                 template, or is a plain identifier bound at module
 *                 scope before this point (an import, function, or a
 *                 const declared above). Any other ${ is written \${ so
 *                 it renders literally instead of throwing a
 *                 ReferenceError when the module loads.
 *      'a ' + 'b' stays a concatenation: pieces broken after spaces (and
 *                 after \n), never inside a word; same quote char, same
 *                 separator and continuation indent; lines filled
 *                 greedily to the widest line among the file's chains
 *                 with that separator (83 in records.js; one-word lines
 *                 don't count). Greedy filling reproduces the existing
 *                 abstracts exactly, which is what makes edit-and-undo
 *                 byte-exact. Pieces before the edit are kept; from the
 *                 edited piece on the text is re-wrapped until a line
 *                 break lands exactly on an old piece boundary, after
 *                 which the old pieces are reused verbatim. Whether that
 *                 happens soon depends on the text: when no break lines
 *                 up, the rest of the value is re-wrapped (like a
 *                 paragraph reflow; still nothing outside the value).
 *                 A value that fits on one line becomes a single string
 *                 literal, and stays one.
 * 4. Arrays and objects keep their layout: one-entry-per-line containers
 *    stay that way (indentation, trailing-comma convention, blank lines,
 *    comments), single-line ones stay single-line. Assigning a whole
 *    array/object is applied as the minimal set of entry edits (an LCS
 *    diff for arrays), so unchanged entries are not rewritten.
 * 5. New values (inserted items, new keys, a value whose type changes)
 *    are printed like their nearest siblings, or like the same key in
 *    sibling objects (a new record gets its `authors` laid out like the
 *    other records' authors, a new `abstract` wrapped like theirs).
 *    Keys are bare identifiers when valid, quoted otherwise.
 * 6. Every result is re-parsed and the written path is read back; an
 *    edit that would produce invalid JavaScript, or that does not read
 *    back as the value asked for, throws instead of returning.
 *
 * Errors carry `err.code`: 'bad-path', 'parse', 'not-found', 'not-array',
 * 'not-object', 'not-editable', 'conflict', 'unprintable', 'internal'.
 *
 * Known limits:
 *  - A template's literal text that happens to read ${NAME} (written
 *    \${NAME} in source) becomes a live expression after an edit to that
 *    template when NAME is a module-scope binding.
 *  - A concatenation shrunk to one line becomes a string literal; writing
 *    the long text back then gives one long literal, not the old pieces.
 *  - Computed keys, spreads and array holes can be read (as { $source })
 *    but not addressed by a path; arrays with holes can't be edited.
 *  - Removing an entry removes the blank and comment lines directly above
 *    it. Re-inserting it doesn't bring them back.
 *  - setFields resolves every path against the original source, so it can
 *    append one element (index === length) per array, not two.
 *
 * Cost: one parse per edit plus one to verify (~3 ms for records.js);
 * parses are cached per source string, so reads after a write are free.
 */
import { parse, parseExpression } from '@babel/parser';

const PARSE_OPTIONS = { sourceType: 'module', plugins: ['jsx'] };
const WIDTH = 80; // line width used when deciding how to lay out new values
const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const CACHE_SIZE = 16;

// ─── errors ──────────────────────────────────────────────────────────────

function fail(code, message) {
  const err = new Error(`jsfields: ${message}`);
  err.code = code;
  throw err;
}

// ─── documents (parsed source + cached conventions) ──────────────────────

class Doc {
  constructor(source, ast) {
    this.source = source;
    this.ast = ast;
    this.eol = source.includes('\r\n') ? '\r\n' : '\n';
    this._conv = null;
  }

  text(node) {
    return this.source.slice(node.start, node.end);
  }

  lineStart(pos) {
    return pos <= 0 ? 0 : this.source.lastIndexOf('\n', pos - 1) + 1;
  }

  col(pos) {
    return pos - this.lineStart(pos);
  }

  /** Leading whitespace of the line that contains `pos`. */
  lineIndent(pos) {
    const ls = this.lineStart(pos);
    return /^[ \t]*/.exec(this.source.slice(ls, Math.max(ls, pos)))[0];
  }

  get conv() {
    if (!this._conv) this._conv = conventions(this);
    return this._conv;
  }

  /** Is `name` initialised at module scope before `pos`? */
  isBoundBefore(name, pos) {
    const at = this.conv.bindings.get(name);
    return at !== undefined && at <= pos;
  }
}

const cache = new Map();

function load(source) {
  if (typeof source !== 'string') throw new TypeError('jsfields: source must be a string');
  let doc = cache.get(source);
  if (doc) {
    cache.delete(source);
    cache.set(source, doc);
    return doc;
  }
  let ast;
  try {
    ast = parse(source, PARSE_OPTIONS);
  } catch (err) {
    const e = new Error(`jsfields: source does not parse: ${err.message}`);
    e.code = 'parse';
    e.cause = err;
    throw e;
  }
  doc = new Doc(source, ast);
  cache.set(source, doc);
  if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value);
  return doc;
}

function walk(node, fn, parent = null, key = null) {
  if (!node || typeof node.type !== 'string') return;
  fn(node, parent, key);
  for (const k of Object.keys(node)) {
    if (k === 'loc' || k === 'extra' || k === 'range' || k.endsWith('Comments')) continue;
    const v = node[k];
    if (Array.isArray(v)) {
      for (const c of v) if (c && typeof c.type === 'string') walk(c, fn, node, k);
    } else if (v && typeof v.type === 'string') walk(v, fn, node, k);
  }
}

/** File-wide style: dominant quote, indent unit, trailing commas, bindings. */
function conventions(doc) {
  const quotes = { "'": 0, '"': 0 };
  const trailing = { array: [0, 0], object: [0, 0] }; // [with, without]
  const units = new Map();
  const concatWidths = new Map(); // separator → widest wrapped line
  walk(doc.ast.program, (node, parent) => {
    if (node.type === 'StringLiteral' && parent?.type !== 'JSXAttribute') {
      const q = doc.source[node.start];
      if (q in quotes) quotes[q]++;
    }
    if (isConcat(node) && !(parent?.type === 'BinaryExpression' && parent.operator === '+')) {
      const st = measureConcat(doc, node);
      if (st.multiline && st.measured >= 2) concatWidths.set(st.sep, Math.max(concatWidths.get(st.sep) || 0, st.width));
    }
    if (node.type === 'ArrayExpression' || node.type === 'ObjectExpression') {
      let c;
      try {
        c = analyzeContainer(doc, node);
      } catch {
        return;
      }
      if (c.layout !== 'block') return;
      trailing[c.isArray ? 'array' : 'object'][c.trailingComma ? 0 : 1]++;
      const outer = doc.lineIndent(node.start);
      const inner = c.entries[0].indent;
      if (inner.length > outer.length && inner.startsWith(outer)) {
        const unit = inner.slice(outer.length);
        units.set(unit, (units.get(unit) || 0) + 1);
      }
    }
  });
  let unit = '  ';
  let best = 0;
  for (const [u, n] of units) if (n > best) [unit, best] = [u, n];
  const pick = ([w, wo], fallback) => (w || wo ? w >= wo : fallback);
  const anyTrailing = pick([trailing.array[0] + trailing.object[0], trailing.array[1] + trailing.object[1]], true);
  return {
    quote: quotes['"'] > quotes["'"] ? '"' : "'",
    unit,
    trailingArray: pick(trailing.array, anyTrailing),
    trailingObject: pick(trailing.object, anyTrailing),
    concatWidths,
    bindings: moduleBindings(doc),
  };
}

function moduleBindings(doc) {
  const map = new Map(); // name → offset from which it is initialised
  const names = (p, out = []) => {
    if (!p) return out;
    if (p.type === 'Identifier') out.push(p.name);
    else if (p.type === 'ObjectPattern') p.properties.forEach((q) => names(q.type === 'RestElement' ? q.argument : q.value, out));
    else if (p.type === 'ArrayPattern') p.elements.forEach((q) => names(q, out));
    else if (p.type === 'AssignmentPattern') names(p.left, out);
    else if (p.type === 'RestElement') names(p.argument, out);
    return out;
  };
  for (const stmt of doc.ast.program.body) {
    if (stmt.type === 'ImportDeclaration') {
      for (const s of stmt.specifiers) map.set(s.local.name, 0);
      continue;
    }
    const decl =
      stmt.type === 'ExportNamedDeclaration' || stmt.type === 'ExportDefaultDeclaration' ? stmt.declaration : stmt;
    if (!decl) continue;
    if (decl.type === 'FunctionDeclaration' && decl.id) map.set(decl.id.name, 0);
    else if (decl.type === 'ClassDeclaration' && decl.id) map.set(decl.id.name, decl.end);
    else if (decl.type === 'VariableDeclaration') {
      for (const d of decl.declarations) for (const n of names(d.id)) map.set(n, d.end);
    }
  }
  return map;
}

// ─── paths ───────────────────────────────────────────────────────────────

/**
 * 'ROUTE_META["/x"].items[2][id=a]' →
 *   [{ type: 'key', key: 'ROUTE_META' }, { type: 'key', key: '/x' },
 *    { type: 'key', key: 'items' }, { type: 'index', index: 2 },
 *    { type: 'match', key: 'id', value: 'a' }]
 * The first segment is always the declaration name.
 */
export function parsePath(path) {
  if (typeof path !== 'string') throw new TypeError('jsfields: path must be a string');
  const bad = (msg) => fail('bad-path', `${msg} in path ${JSON.stringify(path)}`);
  const head = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(path);
  if (!head) bad('expected a declaration name');
  const segs = [{ type: 'key', key: head[0] }];
  let i = head[0].length;
  const n = path.length;
  const spaces = () => {
    while (i < n && (path[i] === ' ' || path[i] === '\t')) i++;
  };
  const quoted = () => {
    const q = path[i++];
    let value = '';
    while (i < n && path[i] !== q) {
      if (path[i] === '\\' && i + 1 < n) i++;
      value += path[i++];
    }
    if (i >= n) bad('unterminated quoted key');
    i++;
    return value;
  };
  const close = () => {
    spaces();
    if (path[i] !== ']') bad(`expected "]" at ${i}`);
    i++;
  };
  while (i < n) {
    const c = path[i];
    if (c === '.') {
      const m = /^[A-Za-z0-9_$]+/.exec(path.slice(i + 1));
      if (!m) bad(`expected a key after "." at ${i}`);
      segs.push({ type: 'key', key: m[0] });
      i += 1 + m[0].length;
    } else if (c === '[') {
      i++;
      spaces();
      if (path[i] === '"' || path[i] === "'") {
        segs.push({ type: 'key', key: quoted() });
        close();
      } else if (/[0-9]/.test(path[i] || '')) {
        const m = /^[0-9]+/.exec(path.slice(i));
        segs.push({ type: 'index', index: Number(m[0]) });
        i += m[0].length;
        close();
      } else {
        const m = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(path.slice(i));
        if (!m) bad(`expected an index, a quoted key or key=value at ${i}`);
        i += m[0].length;
        spaces();
        if (path[i] !== '=') bad(`expected "=" at ${i}`);
        i++;
        spaces();
        let value;
        if (path[i] === '"' || path[i] === "'") value = quoted();
        else {
          const end = path.indexOf(']', i);
          if (end < 0) bad('unterminated [key=value]');
          value = path.slice(i, end).trim();
          i = end;
        }
        segs.push({ type: 'match', key: m[0], value });
        close();
      }
    } else bad(`unexpected "${c}" at ${i}`);
  }
  return segs;
}

function quotePathKey(key) {
  return `'${key.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

/** Inverse of parsePath. */
export function formatPath(segments) {
  return segments
    .map((s, i) => {
      if (i === 0) {
        if (s.type !== 'key' || !IDENT.test(s.key)) fail('bad-path', 'a path must start with a declaration name');
        return s.key;
      }
      if (s.type === 'index') return `[${s.index}]`;
      if (s.type === 'match') return `[${s.key}=${/^[^\]'"\s][^\]]*$/.test(s.value) && s.value.trim() === s.value ? s.value : quotePathKey(s.value)}]`;
      if (s.type === 'key') return IDENT.test(s.key) ? `.${s.key}` : `[${quotePathKey(s.key)}]`;
      return fail('bad-path', `unknown segment type ${s.type}`);
    })
    .join('');
}

/** joinPath('ROUTE_META', '/x') → "ROUTE_META['/x']"; joinPath('a', 2) → 'a[2]'. */
export function joinPath(path, step) {
  const seg = typeof step === 'number' ? { type: 'index', index: step } : { type: 'key', key: String(step) };
  return formatPath([...parsePath(path), seg]);
}

// ─── resolution ──────────────────────────────────────────────────────────

function findDeclarator(ast, name) {
  let found = null;
  for (const stmt of ast.program.body) {
    const decl = stmt.type === 'ExportNamedDeclaration' ? stmt.declaration : stmt;
    if (decl && decl.type === 'VariableDeclaration') {
      for (const d of decl.declarations) if (d.id.type === 'Identifier' && d.id.name === name) found = d;
    }
  }
  return found;
}

function propKey(prop) {
  if (prop.type !== 'ObjectProperty' && prop.type !== 'ObjectMethod') return null;
  const k = prop.key;
  if (!prop.computed && k.type === 'Identifier') return k.name;
  if (k.type === 'StringLiteral') return k.value;
  if (k.type === 'NumericLiteral') return String(k.value);
  return null;
}

function findProp(obj, key) {
  let found = null;
  for (const p of obj.properties) if (propKey(p) === key) found = p;
  return found;
}

function isPlainObjectNode(node) {
  return node.type === 'ObjectExpression' && node.properties.every((p) => propKey(p) !== null);
}

/**
 * Walk `segs` from a declaration. Returns
 *   { chain, node, holder }                  the value was found
 *   { chain, node: null, holder, missing }   only the last step is missing
 *                                            (a new key, or index === length)
 *   null                                     the path does not resolve
 * holder says how the value hangs off its parent:
 *   { kind: 'root', declarator } | { kind: 'prop', object, prop, key }
 *   { kind: 'element', array, index } | { kind: 'arg', call, index }
 */
function resolveSegments(doc, segs) {
  const decl = findDeclarator(doc.ast, segs[0].key);
  if (!decl || !decl.init) return null;
  let node = decl.init;
  const chain = [{ node, holder: { kind: 'root', declarator: decl } }];
  for (let i = 1; i < segs.length; i++) {
    const step = stepInto(doc, node, segs[i]);
    if (!step) return null;
    if (step.missing) {
      if (i !== segs.length - 1) return null;
      return { chain, node: null, holder: step.holder, missing: true };
    }
    node = step.node;
    chain.push({ node, holder: step.holder });
  }
  return { chain, node, holder: chain[chain.length - 1].holder, missing: false };
}

function stepInto(doc, node, seg) {
  if (node.type === 'ObjectExpression') {
    if (seg.type === 'match') return null;
    const key = seg.type === 'index' ? String(seg.index) : seg.key;
    const prop = findProp(node, key);
    const holder = { kind: 'prop', object: node, prop, key };
    if (!prop) return { missing: true, holder };
    return { node: prop.type === 'ObjectMethod' ? prop : prop.value, holder };
  }
  if (node.type === 'ArrayExpression') {
    const els = node.elements;
    let index = seg.type === 'index' ? seg.index : seg.type === 'key' && /^[0-9]+$/.test(seg.key) ? Number(seg.key) : -1;
    if (seg.type === 'match') {
      index = els.findIndex((el) => {
        if (!el || el.type !== 'ObjectExpression') return false;
        const p = findProp(el, seg.key);
        if (!p || p.type !== 'ObjectProperty') return false;
        const v = readNode(doc, p.value);
        return (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') && String(v) === seg.value;
      });
    }
    if (index < 0) return null;
    const holder = { kind: 'element', array: node, index };
    if (index === els.length && seg.type !== 'match') return { missing: true, holder };
    if (index > els.length || !els[index]) return null;
    return { node: els[index], holder };
  }
  if (node.type === 'CallExpression' && seg.type === 'arg') {
    const arg = node.arguments[seg.index];
    return arg ? { node: arg, holder: { kind: 'arg', call: node, index: seg.index } } : null;
  }
  return null;
}

/** The resolution as plain key/index segments (stable while edits run back to front). */
function concreteSegments(segs, r) {
  const out = [segs[0]];
  const holders = r.chain.slice(1).map((e) => e.holder);
  if (r.missing) holders.push(r.holder);
  for (const h of holders) {
    if (h.kind === 'prop') out.push({ type: 'key', key: h.key });
    else if (h.kind === 'element') out.push({ type: 'index', index: h.index });
    else if (h.kind === 'arg') out.push({ type: 'arg', index: h.index });
  }
  return out;
}

// ─── reading ─────────────────────────────────────────────────────────────

/** The '+' chain's string pieces in order, or null if it isn't all strings. */
function concatPieces(node) {
  if (node.type === 'BinaryExpression' && node.operator === '+') {
    const l = concatPieces(node.left);
    const r = l && concatPieces(node.right);
    return r ? l.concat(r) : null;
  }
  if (node.type === 'StringLiteral') return [node];
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0) return [node];
  return null;
}

function pieceValue(p) {
  return p.type === 'StringLiteral' ? p.value : p.quasis[0].value.cooked;
}

function isConcat(node) {
  return node.type === 'BinaryExpression' && concatPieces(node) !== null;
}

function isStringish(node) {
  return node.type === 'StringLiteral' || node.type === 'TemplateLiteral' || isConcat(node);
}

function calleeName(node) {
  if (node.type === 'Identifier') return node.name;
  if (node.type === 'MemberExpression' && !node.computed && node.property.type === 'Identifier') {
    const obj = calleeName(node.object);
    return obj && `${obj}.${node.property.name}`;
  }
  return null;
}

function hasSource(v) {
  if (!v || typeof v !== 'object') return false;
  if (Array.isArray(v)) return v.some(hasSource);
  return '$source' in v || Object.values(v).some(hasSource);
}

function assignKey(obj, key, value) {
  if (key === '__proto__') Object.defineProperty(obj, key, { value, enumerable: true, writable: true, configurable: true });
  else obj[key] = value;
}

function readTemplate(doc, node) {
  let out = '';
  node.quasis.forEach((q, i) => {
    out += q.value.cooked;
    if (i < node.expressions.length) out += '${' + doc.text(node.expressions[i]) + '}';
  });
  return out;
}

function readNode(doc, node) {
  switch (node.type) {
    case 'StringLiteral':
    case 'NumericLiteral':
    case 'BooleanLiteral':
      return node.value;
    case 'NullLiteral':
      return null;
    case 'TemplateLiteral':
      return readTemplate(doc, node);
    case 'Identifier':
      return { $ref: node.name };
    case 'UnaryExpression':
      if (node.operator === '-' && node.argument.type === 'NumericLiteral' && !node.argument.extra?.parenthesized) {
        return -node.argument.value;
      }
      break;
    case 'BinaryExpression': {
      const pieces = concatPieces(node);
      if (pieces) return pieces.map(pieceValue).join('');
      break;
    }
    case 'ArrayExpression':
      if (node.elements.every(Boolean)) {
        return node.elements.map((el) => (el.type === 'SpreadElement' ? { $source: doc.text(el) } : readNode(doc, el)));
      }
      break;
    case 'ObjectExpression':
      if (isPlainObjectNode(node)) {
        const out = {};
        for (const p of node.properties) {
          assignKey(out, propKey(p), p.type === 'ObjectMethod' ? { $source: doc.text(p) } : readNode(doc, p.value));
        }
        return out;
      }
      break;
    case 'CallExpression': {
      const callee = calleeName(node.callee);
      if (callee && node.arguments.every((a) => a.type !== 'SpreadElement')) {
        const args = node.arguments.map((a) => readNode(doc, a));
        if (!args.some(hasSource)) return { $call: callee, args };
      }
      break;
    }
    default:
      break;
  }
  return { $source: doc.text(node) };
}

function kindOf(doc, node) {
  switch (node.type) {
    case 'StringLiteral':
      return 'string';
    case 'TemplateLiteral':
      return 'template';
    case 'NumericLiteral':
      return 'number';
    case 'BooleanLiteral':
      return 'boolean';
    case 'NullLiteral':
      return 'null';
    case 'Identifier':
      return 'ref';
    case 'UnaryExpression':
      return typeof readNode(doc, node) === 'number' ? 'number' : 'other';
    case 'BinaryExpression':
      return isConcat(node) ? 'concat' : 'other';
    case 'ArrayExpression':
      return node.elements.every(Boolean) ? 'array' : 'other';
    case 'ObjectExpression':
      return isPlainObjectNode(node) ? 'object' : 'other';
    case 'CallExpression':
      return readNode(doc, node).$call !== undefined ? 'call' : 'other';
    default:
      return 'other';
  }
}

// ─── value comparison ────────────────────────────────────────────────────

function isPlainValue(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
}

function specialKind(v) {
  if (!isPlainValue(v)) return null;
  const keys = Object.keys(v).filter((k) => v[k] !== undefined).sort().join(',');
  if (keys === '$ref' && typeof v.$ref === 'string') return 'ref';
  if (keys === '$source' && typeof v.$source === 'string') return 'source';
  if (keys === '$call,args' && typeof v.$call === 'string' && Array.isArray(v.args)) return 'call';
  return null;
}

const normTemplate = (s) => s.replace(/\$\{\s*([^{}]*?)\s*\}/g, '${$1}');

/** Structural equality; keys whose value is undefined count as absent. */
function deepEqual(a, b, loose = false) {
  if (a === b) return true;
  if (typeof a === 'number' && typeof b === 'number') return Number.isNaN(a) && Number.isNaN(b);
  if (loose && typeof a === 'string' && typeof b === 'string') return normTemplate(a) === normTemplate(b);
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => deepEqual(x, b[i], loose));
  if (loose && specialKind(a) === 'source' && specialKind(b) === 'source') {
    return a.$source.replace(/\s+/g, '') === b.$source.replace(/\s+/g, '');
  }
  const ka = Object.keys(a).filter((k) => a[k] !== undefined);
  const kb = Object.keys(b).filter((k) => b[k] !== undefined);
  return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k], loose));
}

// ─── source scanning ─────────────────────────────────────────────────────

/** Only whitespace and comments? */
function isTrivia(text) {
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (/\s/.test(c)) i++;
    else if (text.startsWith('//', i)) {
      const e = text.indexOf('\n', i);
      i = e < 0 ? text.length : e;
    } else if (text.startsWith('/*', i)) {
      const e = text.indexOf('*/', i + 2);
      if (e < 0) return false;
      i = e + 2;
    } else return false;
  }
  return true;
}

function skipTrivia(src, i) {
  for (;;) {
    while (i < src.length && /\s/.test(src[i])) i++;
    if (src.startsWith('//', i)) {
      const e = src.indexOf('\n', i);
      i = e < 0 ? src.length : e;
    } else if (src.startsWith('/*', i)) {
      const e = src.indexOf('*/', i + 2);
      i = e < 0 ? src.length : e + 2;
    } else return i;
  }
}

/** Skip spaces, tabs and one-line block comments, never a line break. */
function skipInlineTrivia(src, i) {
  for (;;) {
    while (src[i] === ' ' || src[i] === '\t') i++;
    if (src.startsWith('/*', i)) {
      const e = src.indexOf('*/', i + 2);
      if (e < 0 || src.slice(i, e).includes('\n')) return i;
      i = e + 2;
    } else return i;
  }
}

function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

function splice(src, start, end, text) {
  return src.slice(0, start) + text + src.slice(end);
}

// ─── containers: the entries model ───────────────────────────────────────
//
// An array's elements / an object's properties are "entries". For a
// container laid out one entry per line ("block"), the inside of the
// brackets is cut losslessly into
//     head  (rest of the opening line, including its newline)
//     span* (per entry: comment/blank lines above it, its indentation, the
//            entry, its comma, and the rest of its line incl. newline)
//     tail  (whatever precedes the closing bracket)
// so insert/remove/move are list operations on spans, and every span that
// is not touched is emitted byte-for-byte. Everything else is "inline"
// (head, entries, the exact separators between them, tail).

function bodyRange(doc, node) {
  let start = node.start;
  let end = node.end;
  if (node.extra?.parenthesized && typeof node.extra.parenStart === 'number') {
    start = node.extra.parenStart;
    let depth = 0;
    for (let i = start; i < node.start; i++) if (doc.source[i] === '(') depth++;
    let i = end;
    while (depth > 0) {
      i = skipTrivia(doc.source, i);
      if (doc.source[i] !== ')') break;
      depth--;
      i++;
      end = i;
    }
  }
  return { start, end };
}

function analyzeContainer(doc, node) {
  const isArray = node.type === 'ArrayExpression';
  const items = isArray ? node.elements : node.properties;
  const base = { node, isArray, innerStart: node.start + 1, innerEnd: node.end - 1 };
  if (items.length === 0) return { ...base, layout: 'empty', entries: [] };
  if (items.some((x) => !x)) fail('not-editable', 'arrays with holes cannot be edited');
  const bodies = items.map((it) => bodyRange(doc, it));
  return blockLayout(doc, base, bodies) || inlineLayout(doc, base, bodies);
}

function blockLayout(doc, base, bodies) {
  const src = doc.source;
  const nl = src.indexOf('\n', base.innerStart);
  if (nl < 0 || nl >= bodies[0].start || !isTrivia(src.slice(base.innerStart, nl))) return null;
  const entries = [];
  let cursor = nl + 1;
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    const last = i === bodies.length - 1;
    const ls = doc.lineStart(b.start);
    if (ls < cursor) return null; // shares a line with the previous entry
    const q = skipInlineTrivia(src, b.end);
    const hasComma = src[q] === ',';
    if (!hasComma && !last) return null; // comma-first or other unusual layout
    const after = hasComma ? q + 1 : b.end;
    let e = src.indexOf('\n', after);
    if (e < 0) e = src.length;
    let spanEnd;
    if (e < base.innerEnd && isTrivia(src.slice(after, e))) spanEnd = e + 1;
    else if (last && isTrivia(src.slice(after, base.innerEnd))) spanEnd = base.innerEnd;
    else return null;
    entries.push({
      index: i,
      pre: src.slice(cursor, b.start),
      body: src.slice(b.start, b.end),
      between: hasComma ? src.slice(b.end, q) : '',
      hasComma,
      post: src.slice(after, spanEnd),
      indent: /^[ \t]*/.exec(src.slice(ls, b.start))[0],
      bodyStart: b.start,
    });
    cursor = spanEnd;
  }
  const last = entries[entries.length - 1];
  return {
    ...base,
    layout: 'block',
    head: src.slice(base.innerStart, nl + 1),
    tail: src.slice(cursor, base.innerEnd),
    entries,
    trailingComma: last.hasComma,
    hug: !last.post.endsWith('\n'), // closing bracket on the last entry's line
  };
}

function inlineLayout(doc, base, bodies) {
  const src = doc.source;
  const entries = bodies.map((b, i) => ({
    index: i,
    body: src.slice(b.start, b.end),
    sepAfter: i < bodies.length - 1 ? src.slice(b.end, bodies[i + 1].start) : null,
    indent: doc.lineIndent(b.start),
    bodyStart: b.start,
  }));
  const first = entries[0].sepAfter;
  return {
    ...base,
    layout: 'inline',
    head: src.slice(base.innerStart, bodies[0].start),
    tail: src.slice(bodies[bodies.length - 1].end, base.innerEnd),
    entries,
    sep: first !== null && /^[ \t]*,[ \t]*$/.test(first) ? first : ', ',
  };
}

function renderEntries(doc, c, list) {
  if (list.length === 0) return '';
  if (c.layout === 'inline') {
    let out = c.head;
    list.forEach((e, k) => {
      out += e.body;
      if (k < list.length - 1) {
        const next = list[k + 1];
        out += !e.isNew && !next.isNew && next.index === e.index + 1 ? e.sepAfter : c.sep;
      }
    });
    return out + c.tail;
  }
  let out = c.head;
  list.forEach((e, k) => {
    const isLast = k === list.length - 1;
    const comma = !isLast || c.trailingComma;
    let post;
    if (e.isNew) {
      out += e.indent + e.body + (comma ? ',' : '');
      post = doc.eol;
    } else {
      out += e.pre + e.body + (comma ? `${e.hasComma ? e.between : ''},` : '');
      post = e.post;
    }
    if (!isLast && !post.endsWith('\n')) post = post.replace(/[ \t]+$/, '') + doc.eol;
    if (isLast && c.hug && post.endsWith('\n')) post = post.slice(0, post.endsWith('\r\n') ? -2 : -1);
    out += post;
  });
  return out + c.tail;
}

/** Rewrite a container's entry list with `fn(entries) → entries`. */
function editEntries(doc, node, fn) {
  const c = analyzeContainer(doc, node);
  const list = fn(c.entries.slice());
  return splice(doc.source, c.innerStart, c.innerEnd, renderEntries(doc, c, list));
}

/** Insert a new entry; `makeBody({ indent, col })` prints it for its spot. */
function insertEntry(doc, node, index, makeBody) {
  const c = analyzeContainer(doc, node);
  const src = doc.source;
  if (c.layout === 'empty') {
    const outer = doc.lineIndent(node.start);
    if (!src.slice(c.innerStart, c.innerEnd).includes('\n')) {
      // [] → ['x'] and {} → { k: 'x' } when it fits on the line.
      const pad = c.isArray ? '' : ' ';
      const body = makeBody({ indent: outer, col: doc.col(node.start) + 1 + pad.length });
      if (!body.includes('\n') && doc.col(node.start) + body.length + 2 + 2 * pad.length <= WIDTH) {
        return splice(src, c.innerStart, c.innerEnd, pad + body + pad);
      }
    }
    const indent = outer + doc.conv.unit;
    const body = makeBody({ indent, col: indent.length });
    const comma = (c.isArray ? doc.conv.trailingArray : doc.conv.trailingObject) ? ',' : '';
    return splice(src, c.innerStart, c.innerEnd, doc.eol + indent + body + comma + doc.eol + outer);
  }
  const n = c.entries.length;
  const neighbour = c.entries[index - 1] || c.entries[Math.min(index, n - 1)];
  const indent = c.layout === 'block' ? neighbour.indent : doc.lineIndent(node.start);
  const col = c.layout === 'block' ? indent.length : doc.col(neighbour.bodyStart);
  const list = c.entries.slice();
  list.splice(index, 0, { isNew: true, body: makeBody({ indent, col }), indent });
  return splice(src, c.innerStart, c.innerEnd, renderEntries(doc, c, list));
}

// ─── string literals ─────────────────────────────────────────────────────

/** Characters written as \uXXXX so they stay visible in review. */
function mustEscape(cp) {
  return (
    cp < 0x20 ||
    (cp >= 0x7f && cp <= 0x9f) ||
    cp === 0xa0 ||
    cp === 0xad ||
    (cp >= 0x2000 && cp <= 0x200f) ||
    cp === 0x2011 ||
    cp === 0x2028 ||
    cp === 0x2029 ||
    cp === 0x202f ||
    cp === 0x2060 ||
    cp === 0xfeff ||
    (cp >= 0xd800 && cp <= 0xdfff) // lone surrogate
  );
}

const uEscape = (cp) => `\\u${cp.toString(16).toUpperCase().padStart(4, '0')}`;

function escapeString(str, q) {
  let out = '';
  for (const ch of str) {
    if (ch === '\\') out += '\\\\';
    else if (ch === q) out += `\\${q}`;
    else if (ch === '\n') out += '\\n';
    else if (ch === '\r') out += '\\r';
    else if (ch === '\t') out += '\\t';
    else {
      const cp = ch.codePointAt(0);
      out += mustEscape(cp) ? uEscape(cp) : ch;
    }
  }
  return out;
}

function escapeTemplate(str) {
  let out = '';
  for (let i = 0; i < str.length; ) {
    const cp = str.codePointAt(i);
    const ch = String.fromCodePoint(cp);
    if (ch === '\\') out += '\\\\';
    else if (ch === '`') out += '\\`';
    else if (ch === '$' && str[i + 1] === '{') out += '\\$';
    else if (ch === '\n' || ch === '\t') out += ch;
    else if (ch === '\r') out += '\\r';
    else out += mustEscape(cp) ? uEscape(cp) : ch;
    i += ch.length;
  }
  return out;
}

/** Split a literal's raw text into units (a character or an escape) with their cooked value. */
function rawUnits(raw, template) {
  const units = [];
  let i = 0;
  while (i < raw.length) {
    const c = raw[i];
    let len = 1;
    let cooked;
    if (c === '\\') {
      const d = raw[i + 1];
      len = 2;
      if (d === 'n') cooked = '\n';
      else if (d === 't') cooked = '\t';
      else if (d === 'r') cooked = '\r';
      else if (d === 'b') cooked = '\b';
      else if (d === 'f') cooked = '\f';
      else if (d === 'v') cooked = '\v';
      else if (d === 'x') {
        cooked = String.fromCharCode(parseInt(raw.slice(i + 2, i + 4), 16));
        len = 4;
      } else if (d === 'u' && raw[i + 2] === '{') {
        const close = raw.indexOf('}', i + 3);
        cooked = String.fromCodePoint(parseInt(raw.slice(i + 3, close), 16));
        len = close + 1 - i;
      } else if (d === 'u') {
        cooked = String.fromCharCode(parseInt(raw.slice(i + 2, i + 6), 16));
        len = 6;
      } else if (d === '\r') {
        cooked = '';
        len = raw[i + 2] === '\n' ? 3 : 2;
      } else if (d === '\n' || d === ' ' || d === ' ') cooked = '';
      else if (d >= '0' && d <= '7') {
        const m = /^[0-7]{1,3}/.exec(raw.slice(i + 1))[0];
        const digits = d >= '4' ? m.slice(0, 2) : m;
        cooked = String.fromCharCode(parseInt(digits, 8));
        len = 1 + digits.length;
      } else {
        const cp = raw.codePointAt(i + 1);
        cooked = String.fromCodePoint(cp);
        len = 1 + cooked.length;
      }
    } else if (template && c === '\r') {
      cooked = '\n';
      len = raw[i + 1] === '\n' ? 2 : 1;
    } else {
      cooked = String.fromCodePoint(raw.codePointAt(i));
      len = cooked.length;
    }
    units.push({ raw: raw.slice(i, i + len), cooked });
    i += len;
  }
  return units;
}

/**
 * New raw text for `value`, keeping the raw form (escapes included) of
 * the longest unchanged prefix and suffix; only the middle is re-escaped.
 */
function preserveRaw(raw, value, template, escape) {
  const units = rawUnits(raw, template);
  let i = 0;
  let off = 0;
  while (i < units.length && value.startsWith(units[i].cooked, off)) off += units[i++].cooked.length;
  let j = units.length;
  let end = value.length;
  while (j > i && end - units[j - 1].cooked.length >= off && value.endsWith(units[j - 1].cooked, end)) {
    end -= units[--j].cooked.length;
  }
  const join = (us) => us.map((u) => u.raw).join('');
  return join(units.slice(0, i)) + escape(value.slice(off, end)) + join(units.slice(j));
}

function parsesAs(text, check) {
  try {
    return check(parseExpression(text, { plugins: ['jsx'] }));
  } catch {
    return false;
  }
}

function quoteString(value, q) {
  return q + escapeString(value, q) + q;
}

function rewriteString(doc, node, value) {
  const raw = doc.text(node);
  const q = raw[0];
  const ok = (text) => parsesAs(text, (e) => e.type === 'StringLiteral' && e.value === value && e.end === text.length);
  let out = q + preserveRaw(raw.slice(1, -1), value, false, (s) => escapeString(s, q)) + q;
  if (!ok(out)) out = quoteString(value, q);
  if (!ok(out)) fail('internal', `could not write ${JSON.stringify(value)} as a string literal`);
  return out;
}

// ─── template literals ───────────────────────────────────────────────────

/**
 * Cut a new template value into text and live expressions. `known` are
 * expressions this template (or a sibling template) already has; any
 * other ${…} is live only if it is a single identifier for which
 * isBound(name) holds. Everything else stays literal text.
 */
function splitTemplate(value, known, isBound) {
  const texts = [];
  const exprs = [];
  const sorted = [...known].sort((a, b) => b.src.length - a.src.length);
  let cur = '';
  let i = 0;
  while (i < value.length) {
    if (value.startsWith('${', i)) {
      let hit = null;
      let p = i + 2;
      while (p < value.length && /\s/.test(value[p])) p++;
      for (const k of sorted) {
        if (!value.startsWith(k.src, p)) continue;
        let q = p + k.src.length;
        while (q < value.length && /\s/.test(value[q])) q++;
        if (value[q] === '}') {
          hit = { src: k.src, raw: k.raw, end: q + 1 };
          break;
        }
      }
      if (!hit) {
        const m = /^\$\{\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*\}/.exec(value.slice(i));
        if (m && isBound(m[1])) hit = { src: m[1], raw: '${' + m[1] + '}', end: i + m[0].length };
      }
      if (hit) {
        texts.push(cur);
        exprs.push({ src: hit.src, raw: hit.raw });
        cur = '';
        i = hit.end;
        continue;
      }
    }
    cur += value[i++];
  }
  texts.push(cur);
  return { texts, exprs };
}

function joinSplit({ texts, exprs }) {
  return texts.map((t, i) => t + (i < exprs.length ? '${' + exprs[i].src + '}' : '')).join('');
}

function printSplit({ texts, exprs }) {
  return '`' + texts.map((t, i) => escapeTemplate(t) + (i < exprs.length ? exprs[i].raw : '')).join('') + '`';
}

function templateExprs(doc, node) {
  return node.expressions.map((e, i) => ({
    src: doc.text(e),
    raw: doc.source.slice(node.quasis[i].end, node.quasis[i + 1].start),
  }));
}

function templateReads(text, want) {
  return parsesAs(text, (e) => {
    if (e.type !== 'TemplateLiteral' || e.end !== text.length) return false;
    let got = '';
    e.quasis.forEach((q, i) => {
      got += q.value.cooked;
      if (i < e.expressions.length) got += '${' + text.slice(e.expressions[i].start, e.expressions[i].end) + '}';
    });
    return got === want;
  });
}

function splitFor(doc, node, value) {
  return splitTemplate(value, templateExprs(doc, node), (name) => doc.isBoundBefore(name, node.start));
}

function rewriteTemplate(doc, node, value) {
  const exprs = templateExprs(doc, node);
  const split = splitFor(doc, node, value);
  const want = joinSplit(split);
  if (split.exprs.length === exprs.length && split.exprs.every((e, k) => e.src === exprs[k].src)) {
    const out =
      '`' +
      node.quasis
        .map((q, k) => preserveRaw(doc.source.slice(q.start, q.end), split.texts[k], true, escapeTemplate) + (k < exprs.length ? exprs[k].raw : ''))
        .join('') +
      '`';
    if (templateReads(out, want)) return out;
  }
  const out = printSplit(split);
  if (!templateReads(out, want)) fail('internal', `could not write ${JSON.stringify(value)} as a template literal`);
  return out;
}

// ─── '+' concatenations ──────────────────────────────────────────────────
//
// Style of an existing chain: its quote, the separator between pieces
// (' +\n      ' in records.js), and the width it was wrapped to (the widest
// line among the non-final pieces, counted with the ' +'). Text is broken
// after spaces (and after a \n), never inside a word, filling each line
// greedily — which reproduces the existing abstracts exactly, so an
// unchanged run of text always wraps back to the same pieces.

function isPlusSep(s) {
  return /^\s*\+\s*$/.test(stripComments(s));
}

/**
 * Style of the chain at `node`. Its width is the widest of its own lines
 * and of every other chain in the file that uses the same separator — so
 * a chain whose text was replaced wholesale still wraps like its siblings.
 */
function concatStyle(doc, node) {
  const st = measureConcat(doc, node);
  if (!st.quote) st.quote = doc.conv.quote;
  const house = doc.conv.concatWidths.get(st.sep);
  if (st.multiline && house) st.width = Math.max(st.width, house);
  return st;
}

function measureConcat(doc, node) {
  const pieces = concatPieces(node);
  const src = doc.source;
  const seps = [];
  for (let i = 0; i < pieces.length - 1; i++) seps.push(src.slice(pieces[i].end, pieces[i + 1].start));
  const regular = node.start === pieces[0].start && node.end === pieces[pieces.length - 1].end && seps.every(isPlusSep);
  const counts = new Map();
  for (const s of seps) counts.set(s, (counts.get(s) || 0) + 1);
  let sep = seps[0];
  for (const [s, n] of counts) {
    const m = counts.get(sep);
    if (n > m || (n === m && s.includes('\n') && !sep.includes('\n'))) sep = s;
  }
  if (!isPlusSep(sep) || /\/[/*]/.test(sep)) sep = sep.includes('\n') ? ` +${doc.eol}${doc.lineIndent(pieces[1].start)}` : ' + ';
  const multiline = sep.includes('\n');
  const head = multiline ? sep.slice(0, sep.indexOf('\n')).replace(/\s+$/, '') : '';
  const tail = multiline ? sep.slice(sep.lastIndexOf('\n') + 1) : '';
  let width = Infinity;
  let lines = 0;
  if (multiline) {
    width = 0;
    for (let i = 0; i < pieces.length - 1; i++) {
      // A piece that is one unbreakable word had no choice about its
      // length, so it says nothing about the width the text was wrapped to.
      if (!seps[i].includes('\n') || !/[ \n][^ \n]/.test(pieceValue(pieces[i]).trimStart())) continue;
      const after = stripComments(seps[i].slice(0, seps[i].indexOf('\n'))).replace(/\s+$/, '');
      width = Math.max(width, doc.col(pieces[i].start) + (pieces[i].end - pieces[i].start) + after.length);
      lines++;
    }
    if (lines < 2) width = Math.max(width, WIDTH);
  }
  const firstString = pieces.find((p) => p.type === 'StringLiteral');
  const tailWs = /^[ \t]*/.exec(tail)[0];
  return {
    pieces,
    seps,
    regular,
    sep,
    multiline,
    head,
    tail,
    op: tail.slice(tailWs.length),
    indentDelta: tailWs.length - doc.lineIndent(pieces[0].start).length,
    width,
    measured: lines,
    quote: firstString ? src[firstString.start] : null, // null: use the file's quote
  };
}

/** End offset of the piece that starts at `pos`, wrapped greedily. */
function wrapLine(text, pos, col, st) {
  const budget = st.width - col - st.head.length - 2;
  const unit = /[^ \n]* *\n?/y;
  let end = pos;
  let used = 0;
  while (end < text.length) {
    unit.lastIndex = end;
    const m = unit.exec(text)[0];
    const len = escapeString(m, st.quote).length;
    if (end > pos && used + len > budget) break;
    used += len;
    end += m.length;
    if (m.endsWith('\n')) break;
  }
  return end;
}

function commonPrefix(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

function commonSuffix(a, b, floor) {
  let i = 0;
  while (i < a.length - floor && i < b.length - floor && a[a.length - 1 - i] === b[b.length - 1 - i]) i++;
  return i;
}

function rewriteConcat(doc, node, value) {
  const st = concatStyle(doc, node);
  const { pieces } = st;
  const n = pieces.length;
  const q = st.quote;
  const old = pieces.map(pieceValue);
  const T = old.join('');
  const bounds = [0];
  for (const s of old) bounds.push(bounds[bounds.length - 1] + s.length);
  const col0 = doc.col(pieces[0].start);
  const contCol = st.tail.length;
  const colOf = (k) => (k === 0 ? col0 : contCol);

  // Keep the leading pieces that lie wholly in the unchanged prefix — as
  // long as the last kept one is still the line the wrap would produce
  // (otherwise a word that now fits/no longer fits must move up/down).
  let keep = 0;
  const sync = new Map();
  if (st.regular) {
    const L = commonPrefix(T, value);
    while (keep < n && bounds[keep + 1] <= L) keep++;
    for (let guard = 0; st.multiline && keep > 0 && guard < 4; guard++) {
      if (wrapLine(value, bounds[keep - 1], colOf(keep - 1), st) === bounds[keep]) break;
      keep--;
    }
    // Old piece starts inside the unchanged suffix: when a re-wrapped line
    // ends exactly on one, the rest of the old pieces are reused verbatim.
    const U = commonSuffix(T, value, L);
    const delta = value.length - T.length;
    for (let i = keep + 1; i < n; i++) if (bounds[i] >= T.length - U) sync.set(bounds[i] + delta, i);
  }
  const items = [];
  for (let i = 0; i < keep; i++) items.push({ raw: doc.text(pieces[i]), old: i });
  let pos = bounds[keep];
  while (pos < value.length) {
    if (sync.has(pos)) {
      for (let i = sync.get(pos); i < n; i++) items.push({ raw: doc.text(pieces[i]), old: i });
      break;
    }
    const end = wrapLine(value, pos, colOf(items.length), st);
    items.push({ raw: quoteString(value.slice(pos, end), q), old: -1 });
    pos = end;
  }
  if (items.length === 0) items.push({ raw: q + q, old: -1 });
  let out = '';
  items.forEach((it, k) => {
    if (k > 0) {
      const prev = items[k - 1];
      out += prev.old >= 0 && it.old === prev.old + 1 ? st.seps[prev.old] : st.sep;
    }
    out += it.raw;
  });
  return out;
}

/** A brand-new value printed as a concatenation in the style of template `st`. */
function printConcat(doc, value, st, o) {
  const indent = st.indentDelta >= 0 ? o.indent + ' '.repeat(st.indentDelta) : o.indent.slice(0, st.indentDelta);
  const tail = indent + st.op;
  const style = { ...st, tail };
  const sep = st.head + doc.eol + tail;
  const parts = [];
  let pos = 0;
  while (pos < value.length || parts.length === 0) {
    const end = wrapLine(value, pos, parts.length === 0 ? o.col : tail.length, style);
    parts.push(quoteString(value.slice(pos, end), st.quote));
    if (end === pos) break;
    pos = end;
  }
  return parts.join(sep);
}

// ─── printing new values ─────────────────────────────────────────────────
//
// o = { indent, col, templates, pos }
//   indent     leading whitespace of the line the value starts on
//   col        column the value starts at
//   templates  existing nodes to imitate, best first (siblings, or the
//              same key in sibling objects)
//   pos        source offset the value will live at (for ${} binding checks)

function brokeAfterColon(doc, valueNode) {
  const before = doc.source.slice(Math.max(0, valueNode.start - 400), valueNode.start);
  const colon = before.lastIndexOf(':');
  return colon >= 0 && before.slice(colon).includes('\n');
}

function majority(items, keyFn) {
  const counts = new Map();
  for (const it of items) counts.set(keyFn(it), (counts.get(keyFn(it)) || 0) + 1);
  let best = null;
  for (const [k, n] of counts) if (best === null || n > counts.get(best)) best = k;
  return best;
}

function printValue(doc, value, o) {
  if (value === null) return 'null';
  switch (typeof value) {
    case 'boolean':
      return String(value);
    case 'number':
      if (!Number.isFinite(value)) fail('unprintable', `cannot write the number ${value}`);
      return Object.is(value, -0) ? '-0' : String(value);
    case 'string':
      return printString(doc, value, o);
    case 'object':
      break;
    default:
      return fail('unprintable', `cannot write a value of type ${typeof value}`);
  }
  if (Array.isArray(value)) return printArray(doc, value, o);
  const special = specialKind(value);
  if (special === 'ref') {
    if (!IDENT.test(value.$ref)) fail('unprintable', `$ref must be an identifier, got ${JSON.stringify(value.$ref)}`);
    return value.$ref;
  }
  if (special === 'source') {
    if (!parsesAs(value.$source, () => true)) fail('unprintable', `$source does not parse: ${value.$source}`);
    return value.$source;
  }
  if (special === 'call') {
    if (!/^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)*$/.test(value.$call)) fail('unprintable', `bad $call ${value.$call}`);
    const calls = o.templates.filter((t) => t.type === 'CallExpression' && calleeName(t.callee) === value.$call);
    const args = value.args.map((a, i) =>
      printValue(doc, a, { ...o, templates: calls.map((t) => t.arguments[i]).filter(Boolean) })
    );
    return `${value.$call}(${args.join(', ')})`;
  }
  if (isPlainValue(value)) return printObject(doc, value, o);
  return fail('unprintable', 'only plain objects, arrays and primitives can be written');
}

function printString(doc, value, o) {
  const tpls = o.templates.filter(isStringish);
  const templateLits = tpls.filter((t) => t.type === 'TemplateLiteral');
  const concats = tpls.filter((t) => t.type === 'BinaryExpression');
  const strings = tpls.filter((t) => t.type === 'StringLiteral');
  const known = templateLits.flatMap((t) => templateExprs(doc, t).filter((e) => IDENT.test(e.src)));
  const isBound = (name) => doc.isBoundBefore(name, o.pos);
  const asTemplate = () => printSplit(splitTemplate(value, known, isBound));
  if (templateLits.length) {
    const live = splitTemplate(value, known, isBound).exprs.length > 0;
    if (live || value.includes('\n')) return asTemplate();
  }
  if (concats.length) {
    const st = concatStyle(doc, concats[0]);
    if (st.multiline && o.col + quoteString(value, st.quote).length > st.width) return printConcat(doc, value, st, o);
  }
  if (templateLits.length > strings.length + concats.length) return asTemplate();
  const q = strings.length
    ? majority(strings, (t) => doc.source[t.start])
    : concats.length
      ? concatStyle(doc, concats[0]).quote
      : doc.conv.quote;
  return quoteString(value, q);
}

function firstLineLength(text) {
  const nl = text.indexOf('\n');
  return nl < 0 ? text.length : nl;
}

function printArray(doc, arr, o) {
  if (arr.length === 0) return '[]';
  const tpls = o.templates.filter((t) => t.type === 'ArrayExpression' && t.elements.length && t.elements.every(Boolean));
  const elemTemplates = tpls.flatMap((t) => t.elements).slice(0, 32);
  const eo = { ...o, templates: elemTemplates };
  let layout = null;
  let trailing = doc.conv.trailingArray;
  let head = '';
  let tail = '';
  let sep = ', ';
  if (tpls.length) {
    const c = analyzeContainer(doc, tpls[0]);
    if (c.layout === 'block') {
      layout = 'block';
      trailing = c.trailingComma;
    } else {
      layout = 'inline';
      if (/^[ \t]*$/.test(c.head)) head = c.head;
      if (/^[ \t]*$/.test(c.tail)) tail = c.tail;
      sep = c.sep;
    }
  }
  if (layout !== 'block') {
    const text = '[' + head + arr.map((v) => printValue(doc, v, eo)).join(sep) + tail + ']';
    if (layout === 'inline' || (!text.includes('\n') && o.col + text.length <= WIDTH)) return text;
  }
  const inner = o.indent + doc.conv.unit;
  const lines = arr.map(
    (v, i) =>
      inner + printValue(doc, v, { ...eo, indent: inner, col: inner.length }) + (i < arr.length - 1 || trailing ? ',' : '')
  );
  return '[' + doc.eol + lines.join(doc.eol) + doc.eol + o.indent + ']';
}

function printKey(key, q) {
  return IDENT.test(key) ? key : quoteString(key, q);
}

function printProperty(doc, key, value, o) {
  const keyText = printKey(key, o.keyQuote || doc.conv.quote);
  const prefix = `${keyText}: `;
  const inline = printValue(doc, value, { ...o, col: o.col + prefix.length });
  if (o.allowBreak && typeof value === 'string' && o.templates.some((t) => brokeAfterColon(doc, t))) {
    if (o.col + prefix.length + firstLineLength(inline) > WIDTH || inline.includes('\n')) {
      const indent = o.indent + doc.conv.unit;
      return `${keyText}:${doc.eol}${indent}${printValue(doc, value, { ...o, indent, col: indent.length })}`;
    }
  }
  return prefix + inline;
}

function keyQuoteOf(doc, obj) {
  const quoted = obj.properties.find((p) => p.key && p.key.type === 'StringLiteral');
  return quoted ? doc.source[quoted.key.start] : null;
}

function printObject(doc, obj, o) {
  const keys = Object.keys(obj).filter((k) => obj[k] !== undefined);
  if (keys.length === 0) return '{}';
  const tpls = o.templates.filter((t) => t.type === 'ObjectExpression' && t.properties.length);
  const shared = (t) => keys.filter((k) => findProp(t, k)).length;
  const ordered = tpls.map((t, i) => ({ t, i, s: shared(t) })).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.t);
  const best = ordered[0];
  let layout = 'block';
  let trailing = doc.conv.trailingObject;
  let head = ' ';
  let tail = ' ';
  let sep = ', ';
  if (best) {
    const c = analyzeContainer(doc, best);
    if (c.layout === 'inline') {
      layout = 'inline';
      if (/^[ \t]*$/.test(c.head)) head = c.head;
      if (/^[ \t]*$/.test(c.tail)) tail = c.tail;
      sep = c.sep;
    } else trailing = c.trailingComma;
  }
  const keyQuote = (best && keyQuoteOf(doc, best)) || null;
  const valueTemplates = (k) =>
    ordered.map((t) => findProp(t, k)).filter((p) => p && p.type === 'ObjectProperty').map((p) => p.value);
  const prop = (k, indent, col) =>
    printProperty(doc, k, obj[k], { ...o, indent, col, templates: valueTemplates(k), keyQuote, allowBreak: layout === 'block' });
  if (layout === 'inline') {
    let col = o.col + 1 + head.length;
    const parts = keys.map((k) => {
      const text = prop(k, o.indent, col);
      col += text.length + sep.length;
      return text;
    });
    return '{' + head + parts.join(sep) + tail + '}';
  }
  const inner = o.indent + doc.conv.unit;
  const lines = keys.map((k, i) => inner + prop(k, inner, inner.length) + (i < keys.length - 1 || trailing ? ',' : ''));
  return '{' + doc.eol + lines.join(doc.eol) + doc.eol + o.indent + '}';
}

/** Existing nodes a new value at `r` should imitate, best first. */
function templatesFor(r) {
  const h = r.holder;
  const out = [];
  if (h.kind === 'prop') {
    const obj = h.object;
    const at = r.chain.findIndex((e) => e.node === obj);
    const parent = at > 0 ? r.chain[at - 1].node : null;
    const siblings =
      parent?.type === 'ArrayExpression'
        ? parent.elements
        : parent?.type === 'ObjectExpression'
          ? parent.properties.map((p) => (p.type === 'ObjectProperty' ? p.value : null))
          : [];
    for (const s of siblings) {
      if (!s || s === obj || s.type !== 'ObjectExpression') continue;
      const p = findProp(s, h.key);
      if (p && p.type === 'ObjectProperty') out.push(p.value);
    }
    for (const p of obj.properties) if (p.type === 'ObjectProperty' && p !== h.prop) out.push(p.value);
  } else if (h.kind === 'element') {
    const els = h.array.elements;
    const near = [];
    els.forEach((el, i) => {
      if (!el || (!r.missing && i === h.index)) return;
      const dist = i < h.index ? h.index - i - (r.missing ? 1 : 0) : i - h.index;
      near.push({ el, dist, after: i >= h.index ? 1 : 0 });
    });
    near.sort((a, b) => a.dist - b.dist || a.after - b.after);
    out.push(...near.map((x) => x.el));
  }
  return out;
}

// ─── writing ─────────────────────────────────────────────────────────────

/** Indices from a minimal LCS alignment: gaps of { oldStart, oldCount, newStart, newCount }. */
function alignmentGaps(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = deepEqual(a[i], b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const gaps = [];
  let i = 0;
  let j = 0;
  let gap = null;
  const flush = () => {
    if (gap && (gap.oldCount || gap.newCount)) gaps.push(gap);
    gap = null;
  };
  while (i < m || j < n) {
    if (i < m && j < n && deepEqual(a[i], b[j]) && dp[i][j] === dp[i + 1][j + 1] + 1) {
      flush();
      i++;
      j++;
      continue;
    }
    if (!gap) gap = { oldStart: i, oldCount: 0, newStart: j, newCount: 0 };
    if (j < n && (i >= m || dp[i][j + 1] >= dp[i + 1][j])) {
      gap.newCount++;
      j++;
    } else {
      gap.oldCount++;
      i++;
    }
  }
  flush();
  return gaps;
}

function removeAt(source, segs, r) {
  const doc = load(source);
  const h = r.holder;
  if (h.kind === 'prop') {
    const index = h.object.properties.indexOf(h.prop);
    return editEntries(doc, h.object, (list) => (list.splice(index, 1), list));
  }
  if (h.kind === 'element') return editEntries(doc, h.array, (list) => (list.splice(h.index, 1), list));
  return fail('not-editable', `${formatPath(segs.filter((s) => s.type !== 'arg'))} cannot be removed`);
}

function setAt(source, segs, value) {
  const doc = load(source);
  const r = resolveSegments(doc, segs);
  if (!r) fail('not-found', `${formatPathSafe(segs)} does not resolve`);

  if (r.missing) {
    if (value === undefined) return source;
    if (r.holder.kind === 'prop') return insertProperty(doc, r, r.holder.object.properties.length, value);
    return insertValue(doc, r, value);
  }

  if (value === undefined) return removeAt(source, segs, r);
  const node = r.node;
  if (node.type === 'ObjectMethod') fail('not-editable', `${formatPathSafe(segs)} is a method`);

  let current = readNode(doc, node);
  if (node.type === 'TemplateLiteral' && typeof value === 'string') value = joinSplit(splitFor(doc, node, value));
  if (deepEqual(current, value)) return source;

  // Containers: apply the difference entry by entry so untouched entries
  // (and their comments) stay as they are. A key the object lacks goes in
  // after the key that precedes it in `value` (so restoring a removed key
  // puts it back where it was); existing keys keep their order.
  if (isPlainObjectNode(node) && isPlainValue(value) && !specialKind(value)) {
    let out = source;
    const existing = node.properties.map(propKey);
    for (const k of [...new Set(existing)].reverse()) {
      if (value[k] === undefined) out = setAt(out, [...segs, { type: 'key', key: k }], undefined);
    }
    let previous = null;
    for (const [k, v] of Object.entries(value)) {
      if (v === undefined) continue;
      const d = load(out);
      const rr = resolveSegments(d, segs);
      const obj = rr.node;
      if (findProp(obj, k)) out = setAt(out, [...segs, { type: 'key', key: k }], v);
      else {
        const at = previous === null ? 0 : obj.properties.findIndex((p) => propKey(p) === previous) + 1;
        out = insertProperty(d, { chain: rr.chain, holder: { kind: 'prop', object: obj, prop: null, key: k }, missing: true }, at, v);
      }
      previous = k;
    }
    return out;
  }
  if (node.type === 'ArrayExpression' && node.elements.every(Boolean) && Array.isArray(value)) {
    let out = source;
    for (const g of alignmentGaps(current, value).reverse()) {
      const pairs = Math.min(g.oldCount, g.newCount);
      for (let k = 0; k < pairs; k++) out = setAt(out, [...segs, { type: 'index', index: g.oldStart + k }], value[g.newStart + k]);
      for (let k = g.oldCount - 1; k >= pairs; k--) out = setAt(out, [...segs, { type: 'index', index: g.oldStart + k }], undefined);
      for (let k = pairs; k < g.newCount; k++) {
        const d = load(out);
        const rr = resolveSegments(d, segs);
        out = insertValue(d, { ...rr, holder: { kind: 'element', array: rr.node, index: g.oldStart + k }, missing: true }, value[g.newStart + k]);
      }
    }
    return out;
  }
  if (
    node.type === 'CallExpression' &&
    specialKind(value) === 'call' &&
    current.$call === value.$call &&
    current.args.length === value.args.length
  ) {
    let out = source;
    value.args.forEach((a, i) => {
      out = setAt(out, [...segs, { type: 'arg', index: i }], a);
    });
    return out;
  }

  // Leaves.
  let text;
  if (typeof value === 'string' && node.type === 'StringLiteral') text = rewriteString(doc, node, value);
  else if (typeof value === 'string' && node.type === 'TemplateLiteral') text = rewriteTemplate(doc, node, value);
  else if (typeof value === 'string' && isConcat(node)) text = rewriteConcat(doc, node, value);
  else {
    text = printValue(doc, value, {
      indent: doc.lineIndent(node.start),
      col: doc.col(node.start),
      templates: [node, ...templatesFor(r)],
      pos: node.start,
    });
  }
  const h = r.holder;
  if (h.kind === 'prop' && h.prop.shorthand) {
    return splice(source, h.prop.start, h.prop.end, `${printKey(h.key, doc.conv.quote)}: ${text}`);
  }
  return splice(source, node.start, node.end, text); // parentheses around it, if any, stay
}

/** Insert property r.holder.key = value as entry number `index` of r.holder.object. */
function insertProperty(doc, r, index, value) {
  const obj = r.holder.object;
  const c = analyzeContainer(doc, obj);
  const templates = templatesFor(r);
  const keyQuote = keyQuoteOf(doc, obj);
  return insertEntry(doc, obj, index, ({ indent, col }) =>
    printProperty(doc, r.holder.key, value, { indent, col, templates, keyQuote, pos: obj.start, allowBreak: c.layout !== 'inline' })
  );
}

/** Insert `value` as a new array element at r.holder.index. */
function insertValue(doc, r, value) {
  const { array, index } = r.holder;
  const templates = templatesFor(r);
  return insertEntry(doc, array, index, ({ indent, col }) => printValue(doc, value, { indent, col, templates, pos: array.start }));
}

function formatPathSafe(segs) {
  try {
    return formatPath(segs.filter((s) => s.type !== 'arg'));
  } catch {
    return JSON.stringify(segs);
  }
}

/** Throw unless `out` parses and `segs` reads back as `value`. */
function verify(out, segs, value) {
  let doc;
  try {
    doc = load(out);
  } catch (err) {
    fail('internal', `edit of ${formatPathSafe(segs)} produced invalid JavaScript (${err.message})`);
  }
  if (value === undefined) return;
  const r = resolveSegments(doc, segs);
  const got = r && !r.missing ? readNode(doc, r.node) : undefined;
  if (!deepEqual(got, value, true)) {
    fail('internal', `edit of ${formatPathSafe(segs)} does not read back as the value written`);
  }
}

// ─── public API ──────────────────────────────────────────────────────────

/** The value at `path`, or undefined when the path doesn't resolve. */
export function getField(source, path) {
  const doc = load(source);
  const r = resolveSegments(doc, parsePath(path));
  return r && !r.missing ? readNode(doc, r.node) : undefined;
}

/** { kind, value, start, end, line, endLine } for `path`, or null. */
export function getFieldInfo(source, path) {
  const doc = load(source);
  const r = resolveSegments(doc, parsePath(path));
  if (!r || r.missing) return null;
  const n = r.node;
  return {
    kind: kindOf(doc, n),
    value: readNode(doc, n),
    start: n.start,
    end: n.end,
    line: n.loc.start.line,
    endLine: n.loc.end.line,
  };
}

/**
 * Write `value` at `path`. undefined removes the property (or array
 * element); a missing key on an existing object is appended; index ===
 * length on an array appends.
 */
export function setField(source, path, value) {
  const segs = parsePath(path);
  const r = resolveSegments(load(source), segs);
  if (!r) fail('not-found', `${path} does not resolve`);
  // Concrete keys/indices, so a write that changes the very `id` a
  // [id=…] step matched on still reads back.
  const concrete = concreteSegments(segs, r);
  const out = setAt(source, concrete, value);
  if (out !== source) verify(out, concrete, value);
  return out;
}

/**
 * Several writes at once. Every path is resolved against the ORIGINAL
 * source, so the result does not depend on the order of the keys (two new
 * keys for the same object are appended in the order given). Paths that
 * overlap (one inside another) are refused with code 'conflict'.
 */
export function setFields(source, edits) {
  const doc = load(source);
  const ops = Object.entries(edits).map(([path, value], order) => {
    const segs = parsePath(path);
    const r = resolveSegments(doc, segs);
    if (!r) fail('not-found', `${path} does not resolve`);
    const container = r.missing ? (r.holder.kind === 'prop' ? r.holder.object : r.holder.array) : null;
    return {
      path,
      value,
      order,
      segs: concreteSegments(segs, r),
      node: r.node,
      container,
      anchor: r.missing ? container.end - 1 : bodyRange(doc, r.node).start,
    };
  });
  // A write that replaces node A conflicts with any other write inside A
  // (including a new key appended to A itself).
  for (const a of ops) {
    if (!a.node) continue;
    for (const b of ops) {
      const t = b.node || b.container;
      if (a !== b && t.start >= a.node.start && t.end <= a.node.end) fail('conflict', `${a.path} and ${b.path} overlap`);
    }
  }
  ops.sort((a, b) => b.anchor - a.anchor || a.order - b.order);
  let out = source;
  for (const op of ops) {
    const next = setAt(out, op.segs, op.value);
    if (next !== out) verify(next, op.segs, op.value);
    out = next;
  }
  return out;
}

function requireNode(source, path, type, code) {
  const doc = load(source);
  const segs = parsePath(path);
  const r = resolveSegments(doc, segs);
  if (!r || r.missing) fail('not-found', `${path} does not resolve`);
  if (r.node.type !== type) fail(code, `${path} is not an ${type === 'ArrayExpression' ? 'array' : 'object'}`);
  return { doc, segs: concreteSegments(segs, r), r, node: r.node };
}

/** The array's elements as values, or undefined when the path doesn't resolve. */
export function getItems(source, arrayPath) {
  const doc = load(source);
  const r = resolveSegments(doc, parsePath(arrayPath));
  if (!r || r.missing) return undefined;
  if (r.node.type !== 'ArrayExpression') fail('not-array', `${arrayPath} is not an array`);
  return r.node.elements.map((el) => (el ? readNode(doc, el) : undefined));
}

/** Own property keys of the object at `objectPath`, in source order. */
export function listKeys(source, objectPath) {
  const doc = load(source);
  const r = resolveSegments(doc, parsePath(objectPath));
  if (!r || r.missing) return undefined;
  if (r.node.type !== 'ObjectExpression') fail('not-object', `${objectPath} is not an object`);
  return r.node.properties.map(propKey).filter((k) => k !== null);
}

function checkIndex(i, max, what) {
  if (!Number.isInteger(i) || i < 0 || i > max) throw new RangeError(`jsfields: ${what} ${i} is out of range 0..${max}`);
}

/** Insert `value` so that it ends up at `index` (0..length). */
export function insertItem(source, arrayPath, index, value) {
  const { doc, segs, r, node } = requireNode(source, arrayPath, 'ArrayExpression', 'not-array');
  checkIndex(index, node.elements.length, 'index');
  if (value === undefined) throw new TypeError('jsfields: cannot insert undefined');
  const out = insertValue(doc, { ...r, holder: { kind: 'element', array: node, index }, missing: true }, value);
  verify(out, [...segs, { type: 'index', index }], value);
  return out;
}

/** Remove the element at `index`, with its own line(s) and comma. */
export function removeItem(source, arrayPath, index) {
  const { doc, segs, node } = requireNode(source, arrayPath, 'ArrayExpression', 'not-array');
  checkIndex(index, node.elements.length - 1, 'index');
  const out = editEntries(doc, node, (list) => (list.splice(index, 1), list));
  verify(out, segs, undefined);
  return out;
}

/** Move the element at `from` so that it ends up at `to`, carrying its comments. */
export function moveItem(source, arrayPath, from, to) {
  const { doc, segs, node } = requireNode(source, arrayPath, 'ArrayExpression', 'not-array');
  const max = node.elements.length - 1;
  checkIndex(from, max, 'from');
  checkIndex(to, max, 'to');
  if (from === to) return source;
  const moved = readNode(doc, node.elements[from]);
  const out = editEntries(doc, node, (list) => {
    const [e] = list.splice(from, 1);
    list.splice(to, 0, e);
    return list;
  });
  verify(out, [...segs, { type: 'index', index: to }], moved);
  return out;
}
