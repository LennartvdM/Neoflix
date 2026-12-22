/**
 * newPage.jsx — making a toolbox page, asking what it is called first.
 *
 * A page's file is named after it, and the file is its web address. That
 * address stays when the page gets another name, so the name has to be
 * there before the page is: pages made as "Untitled" were all filed as
 * /toolbox/untitled, for good.
 */
import { addPage, addLevel, duplicatePage, newPagePath } from '../state/tree.js';
import { liveUrlFor } from '../state/pages.js';
import { go } from '../lib/router.js';
import { toast, useAsk } from './ui.jsx';

/** Open a page that was just made, ready for its first sentence. */
function openNew(rel, title) {
  go('docs', rel);
  const deadline = Date.now() + 4000;
  const tick = () => {
    const body = document.querySelector('.st-prose');
    if (body && document.querySelector('.st-title-input')?.value === title) body.focus();
    else if (Date.now() < deadline) setTimeout(tick, 60);
  };
  setTimeout(tick, 60);
}

/** Each asks for a name, makes the page, opens it, and answers its path (null: she changed her mind). */
export function useNewPage() {
  const ask = useAsk();
  const make = async ({ where, create, ...question }) => {
    const pathFor = await newPagePath(where);
    const name = await ask.prompt({
      placeholder: 'e.g. Getting started',
      confirmLabel: 'Create',
      ...question,
      hint: (title) => (title.trim() ? `Its address: ${liveUrlFor(pathFor(title.trim())).replace(/^https?:\/\/(www\.)?/, '')}` : 'Its address follows from its name.'),
    });
    const title = name?.trim();
    if (!title) return null;
    try {
      const rel = await create(title);
      if (rel) openNew(rel, title);
      return rel;
    } catch (e) {
      toast(e.message, { tone: 'error' });
      return null;
    }
  };
  return {
    page: (where) => make({ where, title: 'New page', message: 'What is it called? You can change the name later; the address stays.', create: (title) => addPage({ where, title }) }),
    copy: (node) => make({ where: { after: node.id }, title: `Copy “${node.title}”`, message: 'What is the copy called?', defaultValue: `${node.title} (copy)`, create: (title) => duplicatePage(node.id, title) }),
    level: (where) =>
      make({
        where,
        title: 'New level',
        message: 'Only its name: the level’s number, and its chapters’ numbers, are counted for you.',
        placeholder: 'e.g. Mastery',
        create: addLevel,
      }),
  };
}
