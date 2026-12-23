/**
 * CombineDialog.jsx — a change request and the live site changed the same
 * words: both versions side by side, and she chooses. Everything else is
 * put together without asking (core/combining.js).
 */
import React, { useMemo, useState } from 'react';
import { diffWordsWithSpace } from 'diff';
import { GitMerge } from 'lucide-react';
import { finishCombining, useWs, ws } from '../state/workspace.js';
import { usePagesIndex } from '../state/pages.js';
import { clashesIn, finish } from '../../core/combine.js';
import { valueChanges } from '../../core/changeSummary.js';
import { SITE_FILES } from '../../core/sitePages.js';
import { describePath } from '../lib/describePath.js';
import { Button, Dialog, timeAgo, toast } from './ui.jsx';
import '../styles/combine.css';

const LONG = 600;

/** Text as it reads on the page: a link as its words, unless the links are what differs. */
function asRead(q) {
  const read = (t) => t?.replace(/(?<!!)\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/^#{1,6} /gm, '').replace(/\*\*(\S(?:[^*]*\S)?)\*\*/g, '$1');
  return read(q.mine) === read(q.live) ? q : { ...q, mine: read(q.mine), live: read(q.live), both: read(q.both) };
}

/** The questions a file asks: [{ at, label, mine, live, both }], texts as she knows them. */
export function questions(file) {
  if (file.whole) {
    const { mine, live } = file.whole;
    const say = (v, other) => (v == null ? (other == null ? '' : 'Without this file') : file.binary ? 'This version of the file' : v.length > LONG ? `${v.slice(0, LONG).trimEnd()}…` : v);
    return [{ at: 0, label: mine == null ? 'You removed it, and it was changed on the site' : live == null ? 'It was removed from the site, and you changed it' : file.binary ? 'Both replaced this file' : 'Both changed much of this file', mine: say(mine, live), live: say(live, mine) }];
  }
  const all = clashesIn(file.pieces);
  const everyLive = all.map(() => 'live');
  const text = (k, pick) => finish(file.pieces, everyLive.with(k, pick));
  return all.map((c, k) => {
    const q = { at: k, mine: c.mine.trim(), live: c.live.trim(), both: c.both?.trim() };
    if (!SITE_FILES[file.path]) return file.path.endsWith('SUMMARY.md') ? q : asRead(q);
    // In a content module: the value itself, by its name.
    const [change, more] = valueChanges(file.path, text(k, 'live'), text(k, 'mine'));
    if (!change || more) return { ...q, label: change?.label };
    if (typeof change.a !== 'string' || typeof change.b !== 'string' || change.a.length > LONG) return { ...q, label: change.label };
    const both = c.both && valueChanges(file.path, text(k, 'live'), text(k, 'both'))[0]?.b;
    return { at: k, label: change.label, live: change.a, mine: change.b, both: typeof both === 'string' ? both : undefined };
  });
}

/** `text` with the words the other version doesn't have marked. */
function Marked({ text, other }) {
  if (!text) return <em className="st-muted">Nothing: these words are taken out</em>;
  return diffWordsWithSpace(other || '', text)
    .filter((p) => !p.removed)
    .map((p, i) => (p.added && p.value.trim() ? <mark key={i}>{p.value}</mark> : <React.Fragment key={i}>{p.value}</React.Fragment>));
}

function Option({ name, value, picked, onPick, title, note, children }) {
  return (
    <label className="st-combine-option" data-picked={picked === value || undefined}>
      <input type="radio" name={name} value={value} checked={picked === value} onChange={() => onPick(value)} />
      <span>
        <strong>{title}</strong>
        {note && <span className="st-combine-note">{note}</span>}
        <span className="st-combine-text">{children}</span>
      </span>
    </label>
  );
}

/** One thing both changed: the two versions, and both together where they can stand together. */
export function Question({ q, by, option, live, mine }) {
  return (
    <fieldset className="st-combine-ask">
      <legend className={q.label ? undefined : 'st-sr'}>{q.label || 'Which should stay?'}</legend>
      <Option {...option} value="live" title={live} note={by && `${by.author?.name || 'Someone'}, ${timeAgo(by.date)}`}>
        <Marked text={q.live} other={q.mine} />
      </Option>
      <Option {...option} value="mine" title={mine}>
        <Marked text={q.mine} other={q.live} />
      </Option>
      {q.both && q.both !== q.mine && q.both !== q.live && (
        <Option {...option} value="both" title="Both changes">
          {q.both}
        </Option>
      )}
    </fieldset>
  );
}

export default function CombineDialog() {
  const combine = useWs((s) => s.combine);
  return combine ? <Choose key={`${combine.mineSha}${combine.liveSha}`} combine={combine} /> : null;
}

function Choose({ combine }) {
  const pages = usePagesIndex((s) => s.pages);
  const files = useMemo(() => combine.files.filter((f) => f.text === undefined).map((f) => ({ ...f, ask: questions(f) })), [combine]);
  const [picked, setPicked] = useState({});
  const [busy, setBusy] = useState(false);
  const total = files.reduce((n, f) => n + f.ask.length, 0);
  const done = Object.keys(picked).length;
  const cancel = () => !busy && ws.set({ combine: null });
  const go = async () => {
    setBusy(true);
    try {
      await finishCombining(Object.fromEntries(files.map((f) => [f.path, f.ask.map((q) => picked[`${f.path}#${q.at}`])])));
    } catch (e) {
      if (e.code === 'conflict') ws.set({ combine: null });
      toast(e.code === 'conflict' ? 'Someone saved to this change request meanwhile, so nothing was changed. Bring in live changes once more.' : e.message, { tone: 'error', timeout: 8000 });
      setBusy(false);
    }
  };
  return (
    <Dialog
      open
      onClose={cancel}
      title="The same words were changed twice"
      icon={GitMerge}
      size="lg"
      footer={
        <>
          <span className="st-muted st-small">{done < total ? (total === 1 ? 'Choose one to go on' : `${done} of ${total} chosen`) : 'Nothing is live until you merge'}</span>
          <span className="st-spacer" />
          <Button variant="ghost" onClick={cancel} disabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" onClick={go} disabled={done < total} loading={busy}>
            {total === 1 ? 'Use this one' : 'Use these'}
          </Button>
        </>
      }
    >
      <p className="st-combine-intro">
        Since this change request began, someone published a change to {total === 1 ? 'something' : `${total} things`} you changed too. Which should stay? You can still edit the words afterwards. Everything else is put together for you.
      </p>
      {files.map((f) => {
        const d = describePath(f.path, pages);
        return (
          <section key={f.path} className="st-combine-file">
            <h3>{d.kind === 'site' ? d.label : f.path.endsWith('SUMMARY.md') ? 'The order of the toolbox' : d.label}</h3>
            {f.ask.map((q) => {
              const key = `${f.path}#${q.at}`;
              const option = { name: key, picked: picked[key], onPick: (v) => setPicked((p) => ({ ...p, [key]: v })) };
              return <Question key={key} q={q} by={f.by} option={option} live="On the site now" mine="In this change request" />;
            })}
          </section>
        );
      })}
    </Dialog>
  );
}
