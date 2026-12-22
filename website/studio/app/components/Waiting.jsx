/**
 * Waiting.jsx — what waits for whom: the change requests an admin was
 * asked to publish, and an admin's "not yet" (core/asking.js). On the
 * overview, and on the change request itself.
 */
import React, { useState } from 'react';
import { ArrowRight, MessageSquare, Send } from 'lucide-react';
import { mayPublish, updateChangeRequest, useWs } from '../state/workspace.js';
import { NOTE_MAX } from '../../core/asking.js';
import { go } from '../lib/router.js';
import { Button, timeAgo, toast, useAsk } from './ui.jsx';
import '../styles/people.css';

/** Open change requests waiting for this admin; none for someone who asks. */
export const waitingForMe = (s) => (mayPublish(s) ? s.crs.filter((c) => c.status === 'open' && c.asked) : []);
/** Her own, which an admin isn't ready to publish. */
const sentBackToMe = (s) => (mayPublish(s) ? [] : s.crs.filter((c) => c.status === 'open' && c.back && c.back.to === s.user?.name));

/** On the overview; nothing when nothing waits. */
export function WaitingCard() {
  const crs = useWs((s) => s.crs);
  const user = useWs((s) => s.user);
  const waiting = waitingForMe({ crs, user });
  const back = sentBackToMe({ crs, user });
  const list = waiting.length ? waiting : back;
  if (!list.length) return null;
  return (
    <section className="st-card-panel st-waiting" aria-label={waiting.length ? 'Waiting for you to publish' : 'Not published yet'}>
      <div className="st-card-panel-head">
        {waiting.length ? <Send size={15} /> : <MessageSquare size={15} />}
        <h2>{waiting.length ? 'Waiting for you to publish' : 'Not published yet'}</h2>
      </div>
      <ul className="st-list">
        {list.map((c) => (
          <li key={c.id}>
            <div className="st-waiting-what">
              <strong>{c.title}</strong>
              {c.asked ? (
                <span>
                  {c.asked.by} asked {timeAgo(c.asked.at)}
                </span>
              ) : (
                <span>
                  {c.back.by}, {timeAgo(c.back.at)}: {c.back.note || 'not yet'}
                </span>
              )}
            </div>
            <Button variant={c.asked ? 'primary' : undefined} icon={ArrowRight} onClick={() => go('changes', c.id)}>
              {c.asked ? 'Look it over' : 'Open it'}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** On the change request: who asked, or why not yet. */
export function AskCallout({ cr }) {
  const may = useWs(mayPublish);
  const ask = useAsk();
  const [busy, setBusy] = useState(false);
  if (cr.status !== 'open' || !(cr.asked || cr.back)) return null;
  const change = async (what, done) => {
    setBusy(true);
    try {
      await updateChangeRequest(cr.id, { ask: what });
      toast(done);
    } catch (e) {
      toast(e.message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  const notYet = async () => {
    const note = await ask.prompt({
      title: 'What still has to change?',
      message: `${cr.asked.by} sees this in the Studio. The site’s repository is where it is kept, so write nothing private.`,
      placeholder: 'e.g. The second paragraph repeats the first',
      confirmLabel: 'Send it back',
    });
    if (note?.trim()) await change({ back: { note: note.trim().slice(0, NOTE_MAX) } }, `${cr.asked.by} sees your answer in the Studio`);
  };
  return (
    <div className="st-cr-callout" data-tone={cr.asked ? 'purple' : undefined}>
      {cr.asked ? <Send size={16} color="var(--st-purple)" /> : <MessageSquare size={16} color="var(--st-warning)" />}
      <div>
        {cr.asked ? (
          may ? (
            <>
              <strong>{cr.asked.by} asks you to publish this</strong>, {timeAgo(cr.asked.at)}. Merge it when it’s good.
            </>
          ) : (
            <>
              <strong>Waiting for an admin</strong>; {cr.asked.by} asked {timeAgo(cr.asked.at)}. You can keep changing it; they see the newest version.
            </>
          )
        ) : (
          <>
            <strong>{cr.back.by} isn’t ready to publish this yet</strong>, {timeAgo(cr.back.at)}. {cr.back.note}
          </>
        )}
      </div>
      {cr.asked && (
        <Button size="sm" onClick={may ? notYet : () => change({}, 'Taken back. No admin is asked now')} loading={busy}>
          {may ? 'Not yet…' : 'Take it back'}
        </Button>
      )}
    </div>
  );
}
