/**
 * Remarks.jsx — what readers said about a page of the toolbox (the kind with
 * `onPages` in site.contributions.js): a card each under *Sent in*, and the
 * same words above the page they are about, where they can be acted on. It
 * never goes on the site. Dealt with, it is deleted with the address.
 */
import React from 'react';
import { Check, Mail, MessageCircleQuestion, PenLine } from 'lucide-react';
import { dayInWords, kindById } from '../../../shared/contributions.js';
import { mailto } from '../../core/writeBack.js';
import { MOVED, slugOf } from '../../core/addresses.js';
import { STUDIO } from '../config.js';
import { href } from '../lib/router.js';
import { useJsFile } from '../site/useJsFile.js';
import { letGo, useSentIn } from '../state/sentIn.js';
import { Button, toast, useAsk } from './ui.jsx';

/** → the slug of the page a remark is about, under the address it has now. */
function usePageOf() {
  const moved = useJsFile(MOVED).get('MOVED_PAGES') || {};
  return (x) => moved[x.page] ?? x.page;
}

function useDone() {
  const ask = useAsk();
  return async (x) => {
    const ok = await ask.confirm({
      title: 'Done with this remark?',
      message: `It is deleted for good${x.email ? ', with the address it came from. Write to them first if you want to' : ''}.`,
      confirmLabel: 'Done, delete it',
    });
    if (ok) await letGo(x.id).catch((e) => toast(e.message, { tone: 'error' }));
  };
}

const Buttons = ({ x, title, onDone }) => (
  <>
    {x.email && (
      <a className="st-btn" href={mailto(x.email, { subject: `Your remark about ${title ? `“${title}”` : STUDIO.siteName}`, body: `\n\n> ${x.item.text.replace(/\n/g, '\n> ')}\n` })} title={x.email}>
        <Mail size={14} /> Write to them
      </a>
    )}
    <Button icon={Check} onClick={() => onDone(x)}>
      Done
    </Button>
  </>
);

/** Under *Sent in*. `pages`: [{ rel, title }], the toolbox as she has it. */
export function RemarkCards({ waiting, pages }) {
  const done = useDone();
  const pageOf = usePageOf();
  return waiting.map((x) => {
    const page = pages.find((p) => slugOf(p.rel) === pageOf(x));
    return (
      <article className="st-card-panel st-sent-card" key={x.id}>
        <header>
          <h2>{page ? `About “${page.title}”` : 'About a page that is no longer there'}</h2>
          <p>{[!page && x.page, `sent on ${dayInWords(x.on)}`].filter(Boolean).join(' · ')}</p>
        </header>
        <section>
          <p>{x.item.text}</p>
        </section>
        <footer>
          {page && (
            <a className="st-btn" data-variant="primary" href={href('docs', page.rel)}>
              <PenLine size={14} /> Open the page
            </a>
          )}
          <Buttons x={x} title={page?.title} onDone={done} />
        </footer>
      </article>
    );
  });
}

/** Above the page itself, in the editor. */
export function ReadersSay(props) {
  const all = useSentIn((s) => s.waiting).filter((x) => kindById(x.kind)?.onPages);
  return all.length > 0 && <Here {...props} all={all} />;
}

function Here({ rel, title, all }) {
  const done = useDone();
  const pageOf = usePageOf();
  const here = all.filter((x) => pageOf(x) === slugOf(rel));
  if (!here.length) return null;
  return (
    <section className="st-readers" aria-label="What readers say about this page">
      {here.map((x) => (
        <div key={x.id}>
          <MessageCircleQuestion size={16} aria-hidden="true" />
          <div>
            <b>A reader wrote on {dayInWords(x.on)}:</b>
            <p>{x.item.text}</p>
            <div className="st-readers-do">
              <Buttons x={x} title={title} onDone={done} />
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
