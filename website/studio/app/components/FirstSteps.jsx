/**
 * FirstSteps.jsx — on the overview of a new site: what to do first, with
 * help at the step she is at. The steps are the site's own
 * (website/site.start.js) and tick themselves off (core/firstSteps.js).
 * She can put the list away; Settings brings it back.
 */
import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Flag } from 'lucide-react';
import { FIRST_STEPS } from '../../../site.start.js';
import { filesOf, progress } from '../../core/firstSteps.js';
import { getBackend, readMany, useWs } from '../state/workspace.js';
import { setSetting, useSettings } from '../state/settings.js';
import { go } from '../lib/router.js';
import { Button } from './ui.jsx';
import '../styles/start.css';

const FILES = filesOf(FIRST_STEPS);

function useSteps(wanted) {
  const drafts = useWs((s) => s.drafts);
  const branch = useWs((s) => s.branch);
  const live = useWs((s) => s.live);
  const head = useWs((s) => s.head);
  const crs = useWs((s) => s.crs);
  const [steps, setSteps] = useState(null);
  useEffect(() => {
    if (!wanted || !live) return undefined;
    let here = true;
    const onSite = Promise.all(FILES.map(async (f) => [f, (await getBackend().readFile(live, f))?.content ?? null]));
    Promise.all([readMany(FILES), onSite])
      .then(([mine, site]) => here && setSteps(progress(FIRST_STEPS, mine, Object.fromEntries(site))))
      .catch(() => {}); // offline: the overview does without
    return () => {
      here = false;
    };
  }, [wanted, drafts, branch, live, head, crs]);
  return steps;
}

export default function FirstSteps() {
  // true: show them; 'started': shown before, so say when they are done; false: put away
  const setting = useSettings((s) => s.firstSteps);
  const steps = useSteps(FIRST_STEPS.length > 0 && setting !== false);
  const done = steps?.every((s) => s.done);
  useEffect(() => {
    if (steps && !done && setting === true) setSetting('firstSteps', 'started');
  }, [steps, done, setting]);

  if (!steps || setting === false || (done && setting === true)) return null;
  const away = () => setSetting('firstSteps', false);
  if (done) {
    return (
      <div className="st-card-panel st-start" role="status">
        <div className="st-start-done">
          <Check size={18} aria-hidden="true" />
          <p>
            <strong>Your site is up.</strong> From here on you add to it whenever you like.
          </p>
          <Button size="sm" onClick={away}>
            Close
          </Button>
        </div>
      </div>
    );
  }
  return (
    <section className="st-card-panel st-start" aria-labelledby="st-start-title">
      <div className="st-card-panel-head">
        <Flag size={15} />
        <h2 id="st-start-title">First steps</h2>
        <Button size="sm" variant="ghost" onClick={away}>
          Hide
        </Button>
      </div>
      <ol className="st-start-list">
        {steps.map((s, i) => (
          <li key={s.title} data-done={s.done || undefined} aria-current={s.now ? 'step' : undefined}>
            <span className="st-start-mark" aria-hidden="true">
              {s.done ? <Check size={14} /> : i + 1}
            </span>
            <div>
              {s.now ? (
                <strong>{s.title}</strong>
              ) : (
                <a href={`#${s.to}`}>
                  {s.title}
                  {s.done && <span className="st-sr"> (done)</span>}
                </a>
              )}
              {s.now && (
                <>
                  <p>{s.hint}</p>
                  <Button variant="primary" onClick={() => go(...split(s.to))}>
                    {s.button} <ArrowRight size={15} />
                  </Button>
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** '/site/home' → ['site', 'home'] */
const split = (to) => {
  const [view, ...rest] = to.replace(/^\//, '').split('/');
  return [view, rest.join('/')];
};
