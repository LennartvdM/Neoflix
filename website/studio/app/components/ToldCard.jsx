/**
 * Writing back to someone who asked to hear about what they sent
 * (views/SentIn.jsx): what is new, and the message ready in their own mail
 * program. Nothing is mailed from here, so an editor says that it went.
 */
import React from 'react';
import { Check, Mail, UserX } from 'lucide-react';
import { answersTo, kindById } from '../../../shared/contributions.js';
import { letter, nameOf } from '../../core/writeBack.js';
import { STUDIO } from '../config.js';
import { Button } from './ui.jsx';

export function ToldCard({ news, from, onTold, onForget }) {
  const { item, email, onSite, answers } = news;
  const kind = kindById(news.kind);
  const more = answersTo(news.kind);
  const { subject, body } = letter(news, { from, siteName: STUDIO.siteName, siteUrl: STUDIO.siteUrl });
  const name = nameOf(kind, item);
  const [busy, setBusy] = React.useState(false);
  return (
    <article className="st-card-panel st-sent-card">
      <header>
        <h2>
          {name[0].toUpperCase() + name.slice(1)} {onSite ? 'is on the site' : 'was answered'}
        </h2>
        <p>
          {answers.length > 0 && `Answered by ${answers.map((a) => a[more.title]).join(', ')}. `}
          Whoever sent it asked to hear about it.
        </p>
      </header>
      <footer>
        <a className="st-btn" data-variant="primary" href={`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`} title={email}>
          <Mail size={14} /> Write to them
        </a>
        <Button
          icon={Check}
          disabled={busy}
          onClick={() => {
            setBusy(true);
            Promise.resolve(onTold()).finally(() => setBusy(false));
          }}
        >
          I’ve written
        </Button>
        <Button variant="ghost" icon={UserX} onClick={onForget}>
          Forget their address
        </Button>
      </footer>
    </article>
  );
}

/** Everyone whose address is kept for this, so that one can go when they ask. */
export function WhoAsked({ asked, onForget }) {
  return (
    <details className="st-sent-who">
      <summary>
        {asked.length} {asked.length === 1 ? 'person hears' : 'people hear'} from you about what they sent
      </summary>
      <p>They asked for it when they sent it in. Their address goes a year after theirs went on the site, or now, when they ask you to stop.</p>
      <ul>
        {asked.map((a) => {
          const name = nameOf(kindById(a.kind), a.item);
          return (
            <li key={a.id}>
              <span>
                {name[0].toUpperCase() + name.slice(1)}
                <span>{a.email}</span>
              </span>
              <Button variant="ghost" size="sm" icon={UserX} aria-label={`Forget ${a.email}`} onClick={() => onForget(a)}>
                Forget
              </Button>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
