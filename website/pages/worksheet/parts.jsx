/** What a worksheet is made of: a question, a tick, a choice, a text to take along. */
import React, { useContext, useEffect, useId, useRef, useState } from 'react';
import { worries } from '../../shared/contributions.js';
import { LINE, LONG } from './file.js';
import { Lang, SHEET_WORDS } from './words.js';

const FREE = { fields: [{ at: 'text' }] }; // worries() reads fields

/** One question: its label, what it needs, and (`watch`) what might point to a patient. */
export function Field({ label, hint, value, onChange, long, type = 'text', max = LINE, watch, ...box }) {
  const id = useId();
  const t = SHEET_WORDS[useContext(Lang)];
  const doubt = watch ? worries(FREE, { text: value }) : [];
  const said = [hint && `${id}-h`, doubt.length && `${id}-d`].filter(Boolean).join(' ') || undefined;
  const Box = long ? 'textarea' : 'input';
  return (
    <div className="worksheet__field">
      <label htmlFor={id}>{label}</label>
      {hint && <p id={`${id}-h`}>{hint}</p>}
      <Box id={id} {...(long ? { rows: 2 } : { type })} value={value} maxLength={type === 'text' ? (long ? LONG : max) : undefined} autoComplete="off" aria-describedby={said} onChange={(e) => onChange(e.target.value)} {...box} />
      {doubt.length > 0 && <p id={`${id}-d`} className="worksheet__doubt">{t.doubt(doubt)}</p>}
    </div>
  );
}

export function Tick({ checked, onChange, children }) {
  return (
    <label className="worksheet__tick">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  );
}

/** One of a few whole sentences. `options`: [[value, text], …]. The chosen one can be taken back. */
export function OneOf({ label, value, options, onChange }) {
  const id = useId();
  return (
    <fieldset className="worksheet__one">
      <legend>{label}</legend>
      {options.map(([v, text]) => (
        <label key={v} className="worksheet__tick">
          <input type="radio" name={id} checked={value === v} onChange={() => onChange(v)} onClick={() => value === v && onChange('')} />
          <span>{text}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Choice({ label, value, onChange, children }) {
  const id = useId();
  return (
    <div className="worksheet__field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </div>
  );
}

/** A text to take along: it can be changed after it is pasted, not here. */
export function ToCopy({ label, text }) {
  const [said, setSaid] = useState('');
  const box = useRef(null);
  const t = SHEET_WORDS[useContext(Lang)];
  useEffect(() => setSaid(''), [text]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setSaid(t.copied);
    } catch {
      box.current?.select();
      setSaid(t.selected);
    }
  };
  return (
    <div className="worksheet__copy">
      <textarea ref={box} readOnly value={text} aria-label={label} rows={text.split('\n').length + 2} />
      <p>
        <button type="button" className="worksheet__button worksheet__button--quiet" onClick={copy}>
          {t.copy}
        </button>
        <span role="status">{said}</span>
      </p>
    </div>
  );
}

/** A card of the form. `step`: { id, title, text } from the sheet's words. */
export function Step({ step, children }) {
  return (
    <section className="worksheet__step" aria-labelledby={`step-${step?.id}`}>
      <h2 id={`step-${step?.id}`}>{step?.title}</h2>
      {step?.text && <p className="worksheet__lede">{step.text}</p>}
      {children}
    </section>
  );
}
