/**
 * Worksheet — a page to fill in, print and take along (/session, /proposal).
 * `useSheet` holds what is filled in; `Worksheet` draws the head with its
 * buttons, the form, and the printed sheets, which are always in the page so
 * that the browser's own Print gives the same.
 *
 * A plan with a `lang` can be filled in in two languages (words.js); a page
 * that has the words for both passes `langs`.
 *
 * What is filled in stays in the tab: no server, no browser storage (hospital
 * computers are shared). `kept` only lets it survive a look at another page
 * of the site. Someone who wants to keep it saves a file.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Lang, SHEET_WORDS } from './words.js';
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
  const t = SHEET_WORDS[plan.lang || 'en'];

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
  const sure = () => !canKeep || !changed || window.confirm(t.replace);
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
    /** The other language. Not a change to what they filled in, so there is nothing new to save. */
    speak: (lang) => {
      const made = { ...plan, lang };
      setPlan(made);
      if (!changed) setSaved(made);
      setSaid('');
    },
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
      setSaid(t.saved(sheet.fileName(plan)));
    },
    open: async (file) => {
      const read = file.size < 500_000 ? sheet.read(await file.text()) : null;
      if (read) replace(read, SHEET_WORDS[read.lang || 'en'].opened(file.name));
      else setSaid(t.notOurs);
    },
  };
}

/**
 * @param words  { heading, lede, private }: private says what happens with what they fill in
 * @param langs  { en: 'English', nl: 'Nederlands' } when it can be filled in in each
 */
export default function Worksheet({ sheet, words, langs, paper: Paper, children }) {
  const { plan, page, canKeep, said, top, save, open, speak } = sheet;
  const lang = plan.lang || 'en';
  const t = SHEET_WORDS[lang];
  const [paper, setPaper] = useState(false);
  const picker = useRef(null);
  const see = (on) => {
    setPaper(on);
    top();
  };
  const quiet = 'worksheet__button worksheet__button--quiet';

  return (
    <Lang.Provider value={lang}>
    <div className="worksheet" ref={page} data-paper={paper || undefined} lang={lang}>
      <div className="worksheet__inner">
        <header className="worksheet__head">
          {langs && (
            <p className="worksheet__langs">
              {Object.entries(langs).map(([id, name]) => (
                <button key={id} type="button" lang={id} aria-pressed={id === lang} onClick={() => speak(id)}>
                  {name}
                </button>
              ))}
            </p>
          )}
          <h1>{words.heading}</h1>
          {!paper && <p>{words.lede}</p>}
          {!paper && <p className="worksheet__private">{words.private}</p>}
          <div className="worksheet__buttons">
            <button type="button" className="worksheet__button" onClick={() => see(!paper)}>
              {paper ? t.back : t.paper}
            </button>
            {canKeep && (
              <>
                <button type="button" className={quiet} onClick={() => window.print()}>
                  {t.print}
                </button>
                <button type="button" className={quiet} onClick={save}>
                  {t.save}
                </button>
                {!paper && (
                  <button type="button" className={quiet} onClick={() => picker.current?.click()}>
                    {t.open}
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
    </Lang.Provider>
  );
}
