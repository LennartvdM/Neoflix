/**
 * paperAst — a compiled page as it goes into the whole toolbox on paper
 * (WholeToolbox.jsx), where nothing can be clicked open:
 *   - every tab of a set of tabs, one under the other, under its own name;
 *   - expandables open;
 *   - no world map, and no list of the pages under this one: they follow;
 *   - no heading ids: seventy pages in one document would share them.
 *
 * The page's own tree is never changed: a node that differs is a copy.
 * Plain JS (no JSX), so the tests can read it.
 */
import { say } from '../../shared/say.js';

export function paperAst(node) {
  if (!node || typeof node !== 'object') return node;
  if (node.type === 'worldmap' || node.type === 'pageList') return null;
  const kids = Array.isArray(node.children) ? node.children.map(paperAst).filter(Boolean) : undefined;
  if (node.type === 'tabs') {
    return {
      type: 'root',
      children: kids.flatMap((tab) => [...(tab.title ? [{ type: 'heading', depth: 5, children: [{ type: 'text', value: tab.title }] }] : []), ...(tab.children || [])]),
    };
  }
  const out = kids ? { ...node, children: kids } : node;
  if (node.type === 'heading') return { ...out, id: undefined };
  if (node.type === 'details') return { ...out, open: true };
  return out;
}

/** The toolbox as chapters of one document: a list per level (or other block) of { slug, number, title, depth }. */
export function partsOf(topology) {
  return topology.map((block) => {
    const pages = [];
    if (block.slug != null) pages.push({ slug: block.slug, number: block.number ? say('Level {n}', { n: block.number }) : '', title: block.title, depth: 0 });
    const add = (page, depth) => {
      pages.push({ slug: page.slug, number: page.num, title: page.title, depth });
      page.children.forEach((p) => add(p, depth + 1));
    };
    for (const group of block.groups) {
      if (group.slug != null) pages.push({ slug: group.slug, number: '', title: group.title, depth: 1 });
      group.pages.forEach((p) => add(p, 1));
    }
    return { key: block.key, name: block.number ? `${say('Level {n}', { n: block.number })}: ${block.title}` : block.title, pages };
  });
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** How to refer to it, as medical journals want a website: Vancouver, with the day it was read. */
export function citeToolbox({ name, by, url, now }) {
  const day = `${now.getFullYear()} ${MONTHS[now.getMonth()]} ${now.getDate()}`;
  return `${name} [Internet]. ${by ? `${by}; ` : ''}[cited ${day}]. Available from: ${url}`;
}
