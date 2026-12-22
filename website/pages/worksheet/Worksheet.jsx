/**
 * Worksheet — a page to fill in, print and take along (/session, /proposal).
 * `useSheet` holds what is filled in; `Worksheet` draws the head with its
 * buttons, the form, and the printed sheets, which are always in the page so
 * that the browser's own Print gives the same.
 *
 * What is filled in stays in the tab: no server, no browser storage (hospital
 * computers are shared). `kept` only lets it survive a look at another page
 * of the site. Someone who wants to keep it saves a file.
 */
import React, { useEffect, useRef, useState } from 'react';
import './worksheet.css';

const kept = {}; // a sheet's id → { plan, saved }, while the tab is open

/**
 * @param sheet  { id, blank(), read(text), write(plan), fileName(plan) }
 * @param start  a plan to open with, and `canKeep: false`: for a page that
 *               shows how it works where nothing can be printed or saved
 */
export function useSheet(sheet, { start, canKeep = true } = {}) {
  const [plan, setPlan] = useState(() => start || kept[sheet.id]?.plan || sheet.blank());
  const [saved, setSaved] = useState(() => (start ? plan : kept[sheet.id]?.saved || plan)); // as it is in a file, or as it began
  const [said, setSaid] = useState('');
  const page = useRef(null);
  const fresh = useRef(null); // the list that just got a row: its first field gets the cursor
  const changed = plan !== saved;

  useEffect(() => {
    if (!start) kept[sheet.id] = { plan, saved };
  }, [plan, saved, start, sheet]);

  useEffect(() => {
    if (!changed || !canKeep) return undefined;
    const ask = (e) => e.preventDefault();
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [changed, canKeep]);

  useEffect(() => {
    if (!fresh.current) return;
    page.current?.querySelector(`[data-rows="${fresh.current}"] > li:last-child :is(input, textarea)`)?.focus();
    fresh.current = null;
  }, [plan]);

  const top = () => requestAnimationFrame(() => page.current?.scrollTo({ top: 0 }));
  const sure = () => !canKeep || !changed || window.confirm('What you filled in isn’t saved to a file. Replace it?');
  /** Another plan in its place, once they agree. */
  const replace = (made, words) => {
    if (!sure()) return;
    setPlan(made);
    setSaved(made);
    setSaid(words);
    top();
  };

  return {
    plan, page, canKeep, said, replace, top,
    set: (at) => (value) => setPlan((p) => ({ ...p, [at]: value })),
    setIn: (at, key) => (value) => setPlan((p) => ({ ...p, [at]: { ...p[at], [key]: value } })),
    setRow: (at, id, key) => (value) => setPlan((p) => ({ ...p, [at]: p[at].map((r) => (r.id === id ? { ...r, [key]: value } : r)) })),
    add: (at, make) => () => {
      fresh.current = at;
      setPlan(make);
    },
    remove: (at, id) => () => {
      setPlan((p) => ({ ...p, [at]: p[at].filter((r) => r.id !== id) }));
      page.current?.querySelector(`[data-add="${at}"]`)?.focus();
    },
    save: () => {
      const url = URL.createObjectURL(new Blob([sheet.write(plan)], { type: 'application/json' }));
      Object.assign(document.createElement('a'), { href: url, download: sheet.fileName(plan) }).click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setSaved(plan);
      setSaid(`Saved as ${sheet.fileName(plan)}, where your browser puts downloads.`);
    },
    open: async (file) => {
      const read = file.size < 500_000 ? sheet.read(await file.text()) : null;
      if (read) replace(read, `Opened ${file.name}.`);
      else setSaid('That isn’t a file that was saved here.');
    },
  };
}

/** @param words  { heading, lede, private }: private says what happens with what they fill in */
export default function Worksheet({ sheet, words, paper: Paper, children }) {
  const { plan, page, canKeep, said, top, save, open } = sheet;
  const [paper, setPaper] = useState(false);
  const picker = useRef(null);
  const see = (on) => {
    setPaper(on);
    top();
  };
  const quiet = 'worksheet__button worksheet__button--quiet';

  return (
    <div className="worksheet" ref={page} data-paper={paper || undefined}>
      <div className="worksheet__inner">
        <header className="worksheet__head">
          <h1>{words.heading}</h1>
          {!paper && <p>{words.lede}</p>}
          {!paper && <p className="worksheet__private">{words.private}</p>}
          <div className="worksheet__buttons">
            <button type="button" className="worksheet__button" onClick={() => see(!paper)}>
              {paper ? 'Back to filling in' : 'See it on paper'}
            </button>
            {canKeep && (
              <>
                <button type="button" className={quiet} onClick={() => window.print()}>
                  Print
                </button>
                <button type="button" className={quiet} onClick={save}>
                  Save to a file
                </button>
                {!paper && (
                  <button type="button" className={quiet} onClick={() => picker.current?.click()}>
                    Open a file
                  </button>
                )}
              </>
            )}
          </div>
          <p className="worksheet__said" role="status">
            {said}
          </p>
          <input
            ref={picker}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) open(file);
              e.target.value = '';
            }}
          />
        </header>
        {!paper && <div className="worksheet__form">{children}</div>}
        <div className="worksheet-paper">
          <Paper plan={plan} />
        </div>
      </div>
    </div>
  );
}
