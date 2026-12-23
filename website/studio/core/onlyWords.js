/**
 * onlyWords.js — is this edit to a content module only words?
 *
 * The site's words live in JavaScript files, and the build runs some of
 * them. An editor changes values in those files, never what they do. The
 * gate asks this before a branch moves (server/gate.js), so that what
 * reaches the build from the Studio is words, whoever is signed in.
 *
 * The rule: outside the values the Studio edits, the file is the same to
 * the letter. Inside them stands plain data: text, numbers, lists, objects.
 * Anything else a value holds (a call like assetUrl('/x.mp4'), a name from
 * the top of the file, a piece of markup) has to be something the file
 * already did there. Pure: parses, never runs anything.
 */
import { parse } from '@babel/parser';
import { SITE_FILES } from './sitePages.js';
import { LEGACY, MOVED } from './addresses.js';

const MAX = 1024 * 1024; // characters; the largest such file is a fiftieth of this
const NAMES = { [MOVED]: ['MOVED_PAGES'], [LEGACY]: ['legacySlugMap'] };

/** The values the Studio edits in a file, or null when it isn't one of its content modules. */
export const namesIn = (path) => (Object.hasOwn(SITE_FILES, path) ? SITE_FILES[path].names : Object.hasOwn(NAMES, path) ? NAMES[path] : null);

/** → { outside: the file without those values, values: [{ name, node, start, end }], top: names declared at the top }. Throws when it doesn't parse. */
function take(text, names) {
  const { program } = parse(text, { sourceType: 'module', plugins: ['jsx'] });
  const values = [];
  const top = new Set();
  for (const s of program.body) {
    if (s.type === 'ImportDeclaration') for (const x of s.specifiers) top.add(x.local.name);
    const d = s.type === 'ExportNamedDeclaration' ? s.declaration : s;
    if (d?.type === 'FunctionDeclaration') top.add(d.id.name);
    if (d?.type !== 'VariableDeclaration') continue;
    for (const v of d.declarations) {
      if (v.id.type !== 'Identifier') continue;
      top.add(v.id.name);
      if (names.includes(v.id.name) && v.init) values.push({ name: v.id.name, node: v.init, start: v.init.start, end: v.init.end });
    }
  }
  let outside = '';
  let at = 0;
  for (const v of values) {
    outside += `${text.slice(at, v.start)}\0`;
    at = v.end;
  }
  return { outside: outside + text.slice(at), values, top };
}

/** Walks a value; `other(kind, name or source)` hears of everything in it that isn't plain data. */
function walk(node, text, other) {
  const go = (n) => walk(n, text, other);
  const rest = () => other('code', text.slice(node.start, node.end));
  switch (node?.type) {
    case 'StringLiteral':
    case 'NumericLiteral':
    case 'BooleanLiteral':
    case 'NullLiteral':
      return undefined;
    case 'TemplateLiteral':
      return node.expressions.forEach(go);
    case 'UnaryExpression':
      return node.operator === '-' && node.argument.type === 'NumericLiteral' ? undefined : rest();
    case 'BinaryExpression':
      if (node.operator !== '+') return rest();
      go(node.left);
      return go(node.right);
    case 'ArrayExpression':
      return node.elements.every((e) => e && e.type !== 'SpreadElement') ? node.elements.forEach(go) : rest();
    case 'ObjectExpression':
      if (!node.properties.every((p) => p.type === 'ObjectProperty' && !p.computed && (p.key.name ?? p.key.value) !== '__proto__')) return rest();
      return node.properties.forEach((p) => go(p.value));
    case 'Identifier':
      return other('name', node.name);
    case 'CallExpression':
      if (node.callee.type !== 'Identifier' || node.arguments.some((a) => a.type === 'SpreadElement')) return rest();
      other('call', node.callee.name);
      return node.arguments.forEach(go);
    default:
      return rest();
  }
}

/** Did only words change in the content module at `path`? Text before and after; null for a file that isn't there. */
export function onlyWords(path, before, after) {
  const names = namesIn(path);
  if (!names || typeof before !== 'string' || typeof after !== 'string' || after.length > MAX) return false;
  if (before === after) return true;
  let a;
  let b;
  try {
    a = take(before, names);
    b = take(after, names);
  } catch {
    return false;
  }
  if (a.outside !== b.outside || a.values.length !== b.values.length) return false;
  const known = new Set();
  for (const v of a.values) walk(v.node, before, (kind, what) => known.add(`${kind} ${what}`));
  let ok = true;
  for (const v of b.values) walk(v.node, after, (kind, what) => (ok &&= known.has(`${kind} ${what}`) || (kind === 'name' && b.top.has(what))));
  return ok;
}

/**
 * The file as it is now, with the words of an earlier version: what
 * restoring that version means for a content module, whose code may have
 * moved on. What the earlier version doesn't have yet (words that became
 * editable since) stays as it is now. null when the old words no longer fit.
 */
export function withWordsOf(path, now, then) {
  const names = namesIn(path);
  if (!names) return null;
  try {
    const old = take(then, names).values;
    if (!old.length) return null;
    let out = now;
    for (const v of take(now, names).values.reverse()) {
      const was = old.find((o) => o.name === v.name);
      if (!was) continue;
      out = out.slice(0, v.start) + then.slice(was.start, was.end) + out.slice(v.end);
    }
    return onlyWords(path, now, out) ? out : null;
  } catch {
    return null;
  }
}
