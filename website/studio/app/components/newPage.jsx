/**
 * newPage.jsx — making a page of the toolbox or of the site's own, asking what it is called first, and
 * giving one another address.
 *
 * A page's file is named after it, and the file is its web address. That
 * address stays when the page gets another name, so the name has to be
 * there before the page is: pages made as "Untitled" were all filed as
 * /toolbox/untitled. Changing the address is a step of its own, because
 * other people have it.
 */
import { addPage, addLevel, changeAddress, duplicatePage, newPagePath, planAddress } from '../state/tree.js';
import { liveUrlFor } from '../state/pages.js';
import { STUDIO } from '../config.js';
import { go } from '../lib/router.js';
import { toast, useAsk } from './ui.jsx';

const shown = (rel) => liveUrlFor(rel).replace(/^https?:\/\/(www\.)?/, '');

/** Asks for the last part of a page's address, and moves the page there. `current` is the page that is open, which may be one that moves. */
export function useChangeAddress() {
  const ask = useAsk();
  return async (node, current) => {
    const plan = await planAddress(node.id);
    const subs = [...plan('').files.keys()].filter((f) => f.endsWith('.md') && f !== node.path).length;
    const word = await ask.prompt({
      title: `The address of “${node.title}”`,
      message: `Links and printed codes with the old address keep working: they lead to the new one.${subs ? ` Its ${subs === 1 ? 'sub-page moves' : `${subs} sub-pages move`} along.` : ''}`,
      defaultValue: node.title,
      confirmLabel: 'Change address',
      hint: (w) => {
        const { files } = plan(w.trim() || node.title);
        return files.size ? `From ${shown(node.path)} to ${shown(files.get(node.path))}` : `This is its address already: ${shown(node.path)}`;
      },
    });
    if (!word?.trim()) return null;
    try {
      const moved = await changeAddress(node.id, word.trim());
      const rel = moved.get(node.path);
      if (!rel) return null;
      if (moved.has(current)) go('docs', moved.get(current));
      toast(`“${node.title}” is at ${shown(rel).replace(STUDIO.siteHost, '')} once this is live`, { tone: 'success' });
      return rel;
    } catch (e) {
      toast(e.message, { tone: 'error' });
      return null;
    }
  };
}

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
      hint: (title) => (title.trim() ? `Its address: ${shown(pathFor(title.trim()))}` : 'Its address follows from its name.'),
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
    own: () =>
      make({
        where: { own: true },
        title: 'New page of the site',
        message: 'A page outside the toolbox, with an address of its own. What is it called?',
        placeholder: 'e.g. About us',
        create: (title) => addPage({ where: { own: true }, title }),
      }),
    page: (where) => make({ where, title: 'New page', message: 'What is it called? You can change the name later; the address stays, unless you change it too.', create: (title) => addPage({ where, title }) }),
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

/** A page as a Word file, for someone who reads and corrects there. Loaded when asked for. */
export async function giveWord(rel) {
  try {
    const { saveAsWord } = await import('../lib/asWord.js');
    const missing = await saveAsWord(rel);
    toast(`Saved as a Word file. Changes someone makes in it show as tracked changes.${missing ? ` ${missing === 1 ? 'One picture is' : `${missing} pictures are`} missing.` : ''}`, { tone: 'success', timeout: 7000 });
  } catch (e) {
    toast(e.message, { tone: 'error' });
  }
}
