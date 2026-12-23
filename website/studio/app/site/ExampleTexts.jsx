/**
 * ExampleTexts.jsx — under the choice of the site's language: the texts the
 * site started with that nobody has changed yet, and a button that puts them
 * in that language. Nothing left to put: nothing to see.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Languages, Undo2 } from 'lucide-react';
import { Button, toast } from '../components/ui.jsx';
import { useWs } from '../state/workspace.js';
import { undoAll } from '../lib/replaceWords.js';
import { examplesLeft, translateExamples } from '../lib/exampleTexts.js';

const NAMES = { en: 'English', nl: 'Dutch' };
const texts = (n) => (n === 1 ? '1 example text' : `${n} example texts`);

export default function ExampleTexts({ lang }) {
  const rev = useWs((s) => s.rev);
  const branch = useWs((s) => s.branch);
  const drafts = useWs((s) => s.drafts);
  const [left, setLeft] = useState(0);
  const [done, setDone] = useState(null); // { lang, files, count }
  const [busy, setBusy] = useState(false);
  const row = useRef(null);
  const name = NAMES[lang] || lang;

  useEffect(() => {
    if (busy) return;
    let here = true;
    examplesLeft(lang).then(
      ({ count }) => here && setLeft(count),
      () => here && setLeft(0),
    );
    return () => {
      here = false;
    };
  }, [lang, rev, branch, drafts, busy]);
  useEffect(() => setDone(null), [branch]);

  const run = async (work) => {
    setBusy(true);
    try {
      await work();
      setTimeout(() => row.current?.focus());
    } catch (e) {
      toast(`That didn’t work: ${e?.message || e}`, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  const change = () =>
    run(async () => {
      const files = await translateExamples(lang);
      setDone({ lang, files, count: left });
    });
  const undo = () =>
    run(async () => {
      const kept = await undoAll(done.files);
      if (kept.length) toast('Put back, except where you changed something since.');
      setDone(null);
    });

  const isDone = done && done.lang === lang && !left;
  if (!left && !isDone) return null;
  return (
    <div className="st-example-texts" role="status" tabIndex={-1} ref={row}>
      <Languages size={16} aria-hidden="true" />
      <p>
        {isDone
          ? `${texts(done.count)} ${done.count === 1 ? 'is' : 'are'} in ${name} now. They go live with your other changes.`
          : `${texts(left)} the site started with ${left === 1 ? 'isn’t' : 'aren’t'} in ${name} yet. What you wrote yourself stays as it is.`}
      </p>
      <Button size="sm" icon={isDone ? Undo2 : undefined} onClick={isDone ? undo : change} loading={busy}>
        {isDone ? 'Undo' : `Put ${left === 1 ? 'it' : 'them'} in ${name}`}
      </Button>
    </div>
  );
}
