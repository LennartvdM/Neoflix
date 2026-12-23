/**
 * CorrectionsDialog.jsx — a page's Word file that came back corrected: each
 * change beside its tick, what was written in the margin, and what the editor
 * has to do herself. Opened with ui.set({ corrections: { rel, file? } }).
 * core/corrections.js does the comparing, in the browser.
 */
import React, { useEffect, useRef, useState } from 'react';
import { FilePen } from 'lucide-react';
import { ui, useUi } from '../state/ui.js';
import { correctionsFor, pageOfCopy, putCorrections } from '../lib/asWord.js';
import { go } from '../lib/router.js';
import { readBack } from '../../core/corrections.js';
import { toldAs } from '../../core/wordFile.js';
import { LARGEST, TOO_LARGE, WordDrop, whyNot } from './WordDialog.jsx';
import { Button, Dialog, toast } from './ui.jsx';
import '../styles/word.css';

const KIND = { edit: 'Changed', add: 'New', remove: 'Taken out' };
const WHAT = { title: 'the title', heading: 'a heading', item: 'an item in a list', caption: 'a caption', picture: 'a picture' };
const WHY = {
  'only-word': 'This line is only in the Word file: the page shows a card, a map or a file there.',
  needed: 'The page needs a text here. Change it on the page.',
  picture: 'Add the picture on the page yourself.',
  admin: 'An admin of the site names the pages: pass it on.',
  columns: 'The table has other columns in the file. Change it on the page.',
  tick: 'Only the tick or the number before it changed. Change it on the page.',
  table: 'Add the row or line to the table on the page.',
};
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function Words({ c }) {
  if (c.kind === 'edit') return c.parts.map((p, i) => (p.kind === 'ins' ? <ins key={i}>{p.value}</ins> : p.kind === 'del' ? <del key={i}>{p.value}</del> : <React.Fragment key={i}>{p.value}</React.Fragment>));
  const text = c.now || c.was || (c.what === 'picture' ? 'A picture' : '');
  return c.kind === 'add' ? <ins>{text}</ins> : <del>{text}</del>;
}

function Row({ c, on, onTick }) {
  const label = `${KIND[c.kind]}${WHAT[c.what] ? `: ${WHAT[c.what]}` : ''}`;
  const inside = (
    <span>
      <small>
        {label}
        {c.under && c.what !== 'heading' && ` · under “${c.under}”`}
        {c.both && <em>{c.both === 'perhaps' ? 'Perhaps you changed this one yourself since you sent it' : 'You changed this one too since you sent it'}</em>}
      </small>
      <span className="st-corr-words">
        <Words c={c} />
      </span>
      {c.byHand && <small>{WHY[c.byHand]}</small>}
    </span>
  );
  return (
    <li>
      {c.byHand ? (
        <div>{inside}</div>
      ) : (
        <label data-off={!on || undefined}>
          <input type="checkbox" checked={on} onChange={() => onTick(c.id)} />
          {inside}
        </label>
      )}
    </li>
  );
}

export default function CorrectionsDialog() {
  const asked = useUi((s) => s.corrections);
  const last = useRef(asked); // stays while the dialog fades out
  if (asked) last.current = asked;
  const [found, setFound] = useState(null); // correctionsFor(), with the file's comments and `elsewhere`
  const [off, setOff] = useState(() => new Set());
  const [busy, setBusy] = useState(null); // 'reading' | 'putting'
  const [error, setError] = useState('');

  const compare = async (word, rel, elsewhere) => {
    const got = await correctionsFor(rel, word);
    const { formulas, charts, signs, hidden } = word.told;
    setFound({ ...got, word, elsewhere, comments: word.comments, notes: Object.keys(word.notes).length, told: toldAs({ formulas, charts, signs, hidden }) });
    setOff(new Set(got.changes.filter((c) => c.both).map((c) => c.id)));
  };

  const read = async (file) => {
    setError('');
    if (file.size > LARGEST) return setError(TOO_LARGE);
    setBusy('reading');
    let word;
    try {
      word = await readBack(await file.arrayBuffer());
    } catch (e) {
      setBusy(null);
      return setError(whyNot(file, e));
    }
    try {
      const own = await pageOfCopy(word);
      await compare(word, own || last.current.rel, !!own && own !== last.current.rel);
    } catch (e) {
      console.warn('[studio] corrections', e);
      setError(e.message);
    } finally {
      setBusy(null);
    }
  };
  // Handed over by "From a Word file", which had it already.
  useEffect(() => {
    if (asked?.file) read(asked.file);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const can = found?.changes.filter((c) => !c.byHand) || [];
  const byHand = found?.changes.filter((c) => c.byHand) || [];
  const chosen = can.filter((c) => !off.has(c.id));
  const tick = (id) =>
    setOff((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const place = async () => {
    setBusy('putting');
    setError('');
    try {
      const undo = await putCorrections(found, new Set(chosen.map((c) => c.id)));
      if (!undo) {
        await compare(found.word, found.rel, found.elsewhere);
        setError('The page changed a moment ago. This is the list as it is now.');
        return;
      }
      ui.set({ corrections: null });
      go('docs', found.rel);
      toast(`${count(chosen.length, 'correction is', 'corrections are')} on the page. Visitors see ${chosen.length === 1 ? 'it' : 'them'} once you publish.`, {
        tone: 'success',
        timeout: 12000,
        action: {
          label: 'Undo',
          onClick: () =>
            undo().then(
              (ok) => toast(ok ? 'The page is as it was.' : 'The page was changed again since, so it stays as it is. Page history has the older version.'),
              (e) => toast(e.message, { tone: 'error' }),
            ),
        },
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  };

  const also = found && [
    found.moved > 0 && `${count(found.moved, 'passage stands', 'passages stand')} in another place in the file. The order on the page stays as it is.`,
    found.looks > 0 && `In ${count(found.looks, 'passage', 'passages')} only the bold, the italics or a link is different. The page keeps its own.`,
    found.notes > 0 && 'The file has footnotes. Put what they say in the text yourself.',
    ...found.told,
  ].filter(Boolean);

  return (
    <Dialog
      open={!!asked}
      onClose={() => busy !== 'putting' && ui.set({ corrections: null })}
      title="Corrections from Word"
      icon={FilePen}
      size={found && !found.strange ? 'lg' : undefined}
      footer={
        <>
          {found && (
            <Button variant="ghost" onClick={() => (setFound(null), setError(''))} disabled={!!busy}>
              Another file
            </Button>
          )}
          <span className="st-spacer" />
          <Button variant="ghost" onClick={() => ui.set({ corrections: null })} disabled={busy === 'putting'}>
            {found && !can.length ? 'Close' : 'Cancel'}
          </Button>
          {can.length > 0 && (
            <Button variant="primary" onClick={place} loading={busy === 'putting'} disabled={!chosen.length}>
              {chosen.length ? `Put ${chosen.length} on the page` : 'Nothing ticked'}
            </Button>
          )}
        </>
      }
    >
      {!found ? (
        <WordDrop busy={busy} onFile={read}>
          The file you made with “Save as a Word file”, as it came back
        </WordDrop>
      ) : found.strange ? (
        <p>
          This doesn’t look like a copy of “{found.title}”: hardly a passage is the same. To make a page of it, choose <strong>From a Word file</strong> in the menu of the toolbox.
        </p>
      ) : (
        <div className="st-word">
          {found.elsewhere && <p className="st-word-told">This file is a copy of another page, “{found.title}”. The corrections go there.</p>}
          {!found.changes.length && !found.comments.length && <p>The words in the file are the same as on “{found.title}”.</p>}
          {!found.word.made && found.changes.length > 0 && (
            <p className="st-word-told">The Studio didn’t make this file, or the program it came from took its mark out. What you changed on the page yourself since then is in this list as well, turned around.</p>
          )}
          {found.comments.length > 0 && (
            <section className="st-corr">
              <h3>{found.comments.length === 1 ? 'A comment in the margin' : 'Comments in the margin'}</h3>
              <ul className="st-corr-said">
                {found.comments.map((c, i) => (
                  <li key={i}>
                    <strong>{c.text}</strong>
                    <small>
                      {c.by}
                      {c.about && `${c.by ? ' · ' : ''}at “${c.about.length > 90 ? `${c.about.slice(0, 90).trimEnd()}…` : c.about}”`}
                    </small>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {can.length > 0 && (
            <section className="st-corr">
              <h3>On “{found.title}”</h3>
              <ul>
                {can.map((c) => (
                  <Row key={c.id} c={c} on={!off.has(c.id)} onTick={tick} />
                ))}
              </ul>
            </section>
          )}
          {byHand.length > 0 && (
            <section className="st-corr">
              <h3>For you to do</h3>
              <ul>
                {byHand.map((c) => (
                  <Row key={c.id} c={c} />
                ))}
              </ul>
            </section>
          )}
          {also.length > 0 && (
            <div className="st-word-told">
              <ul>
                {also.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="st-word-error">
          {error}
        </p>
      )}
    </Dialog>
  );
}
