/**
 * The form of a contributions page: the kind's questions
 * (site.contributions.js), an address to answer to, what someone confirms.
 * It checks with the same function as the server (shared/contributions.js).
 *
 * Nothing is kept in the browser: a half-written answer survives leaving
 * the page and coming back, but not closing the tab, which asks first.
 */
import React, { useEffect, useRef, useState } from 'react';
import { CONTACT_EMAIL } from '../../site.config.js';
import { answersTo, checkSent, inWords, today, tooLong, worries } from '../../shared/contributions.js';
import { say } from '../../shared/say.js';
import Say from '../../shared/Say.jsx';
import { PREVIEW_WINDOW, isSideWindow } from '../toolbox/previewChannel.js';

const written = new Map(); // form → what is filled in, while the site stays open
const blank = { item: {}, email: '', tell: false, agreed: [], website: '' };

async function post(body) {
  // The Studio's preview shows the page to an editor; nothing leaves it.
  if (window.name === PREVIEW_WINDOW || isSideWindow(window.name)) return { message: say('This is a preview: nothing was sent.') };
  try {
    const res = await fetch('/api/contribute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const said = await res.json().catch(() => null);
    if (res.ok && said?.ok) return { ok: true };
    if (res.status === 429) return { message: say('That was a bit quick. Wait a minute and send it again.') };
    return { message: say(said?.message || 'It couldn’t be sent.'), faults: said?.faults };
  } catch {
    return { message: say('It couldn’t be sent. Are you online?') };
  }
}

/** `to`: the id of what is answered, for a kind that answers another. `page`: the slug a remark is about. `subjects`: what it can be about, with `ask`, the question; `about`: the one she is reading. */
export default function ContributionForm({ kind, to, page, subjects = [], ask, about, thanks, send = post, onPrivacy }) {
  const key = to ? `answer-${to}` : `send-${kind.id}${page ?? ''}`; // there can be more than one form on the page
  const [form, setForm] = useState(() => written.get(key) || blank);
  const [faults, setFaults] = useState({});
  const [state, setState] = useState('writing'); // writing | sending | sent
  const [failed, setFailed] = useState(null);
  const [doubt, setDoubt] = useState(null); // what could point to a person, once shown
  const root = useRef(null);
  const busy = kind.fields.some((f) => form.item[f.at]);
  const chosen = form.item.about ?? about ?? ''; // the subject she is reading, until she chooses

  useEffect(() => {
    written.set(key, form);
  }, [key, form]);
  useEffect(() => {
    if (!busy) return undefined;
    const ask = (e) => e.preventDefault();
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [busy]);

  // What is said above the button comes with the button, clear of the phone's dock.
  useEffect(() => {
    if (doubt || failed) root.current?.querySelector('.contributions__send')?.scrollIntoView({ block: 'nearest' });
  }, [doubt, failed]);

  const change = (patch, at) => {
    setForm((f) => ({ ...f, ...patch, item: { ...f.item, ...patch.item } }));
    setFailed(null);
    setDoubt(null);
    if (faults[at]) setFaults(({ [at]: _, ...rest }) => rest);
  };
  const show = (wrong) => {
    setFaults(wrong);
    const first = [...kind.fields.map((f) => f.at), 'email', 'agree'].find((at) => wrong[at]);
    requestAnimationFrame(() => root.current?.querySelector(`[name="${first}"]:not(:checked)`)?.focus());
  };

  const submit = async (e) => {
    e.preventDefault();
    if (state === 'sending') return;
    const checked = checkSent(kind, { ...form, item: { ...form.item, about: chosen }, to, page, agreed: kind.agree.every((_, i) => form.agreed[i]) });
    if (Object.keys(checked.faults).length) return show(checked.faults);
    const found = worries(kind, checked.item);
    if (found.length && !doubt) return setDoubt(found);
    setState('sending');
    const said = await send({ kind: kind.id, ...(to && { to }), ...(kind.onPages && { page }), item: checked.item, email: checked.email, tell: checked.tell, agreed: true, website: form.website });
    if (said.ok) {
      setForm(blank);
      setDoubt(null);
      setState('sent');
      requestAnimationFrame(() => root.current?.focus());
      return undefined;
    }
    setState('writing');
    setFailed(said.message);
    if (said.faults) show(said.faults);
    return undefined;
  };

  if (state === 'sent')
    return (
      <div className="contributions__thanks" ref={root} tabIndex={-1} role="status">
        <p>{thanks}</p>
        {!to && !kind.onPages && (
          <button type="button" className="contributions__button contributions__button--quiet" onClick={() => setState('writing')}>
            {say('Write another')}
          </button>
        )}
      </div>
    );

  const field = (f, value, onValue, extra) => {
    const Tag = f.type === 'long' ? 'textarea' : 'input';
    const id = `${key}-${f.at}`;
    const fault = faults[f.at];
    const left = f.max - value.length;
    return (
      <div className="contributions__field" key={f.at}>
        <label htmlFor={id}>
          {say(f.ask)} {!f.needed && <span>{say('(optional)')}</span>}
        </label>
        {f.hint && <p id={`${id}-hint`}>{say(f.hint)}</p>}
        <Tag
          id={id}
          name={f.at}
          value={value}
          rows={f.type === 'long' ? 5 : undefined}
          {...(f.type === 'day' && { type: 'date', min: today() })}
          onChange={(e) => onValue(e.target.value)}
          required={f.needed}
          aria-invalid={fault ? true : undefined}
          aria-describedby={[f.hint && `${id}-hint`, fault && `${id}-fault`].filter(Boolean).join(' ') || undefined}
          {...extra}
        />
        {fault ? (
          <p className="contributions__fault" id={`${id}-fault`}>
            {fault}
          </p>
        ) : (
          left < f.max * 0.15 && <p className={left < 0 ? 'contributions__fault' : undefined}>{left < 0 ? tooLong(-left) : say('{n} characters left', { n: left })}</p>
        )}
      </div>
    );
  };

  return (
    <form ref={root} onSubmit={submit} noValidate>
      {subjects.length > 0 && (
        <div className="contributions__field">
          <label htmlFor={`${key}-about`}>
            {ask} <span>{say('(optional)')}</span>
          </label>
          <select id={`${key}-about`} name="about" value={chosen} onChange={(e) => change({ item: { about: e.target.value } }, 'about')}>
            <option value="">{say('Something else')}</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      )}
      {kind.fields.map((f) => field(f, form.item[f.at] || '', (v) => change({ item: { [f.at]: v } }, f.at)))}
      {field({ at: 'email', type: 'text', max: 200, ask: 'Your e-mail address', hint: kind.reach || 'Only so we can write back to you. It never appears on the site.', needed: !!kind.reach }, form.email, (v) => change({ email: v }, 'email'), { type: 'email', autoComplete: 'email' })}
      {!kind.reach && !kind.onPages && (
        <label className="contributions__tell">
          <input type="checkbox" name="tell" checked={form.tell} onChange={(e) => change({ tell: e.target.checked }, 'email')} />
          <span>{say(answersTo(kind.id) ? 'Write to me when it is on the site, and when someone answers it.' : 'Write to me when it is on the site.')}</span>
        </label>
      )}
      <div className="contributions__trap" aria-hidden="true">
        <label htmlFor={`${key}-website`}>{say('Leave this empty')}</label>
        <input id={`${key}-website`} name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => change({ website: e.target.value })} />
      </div>
      {kind.agree.length > 0 && <fieldset className="contributions__agree">
        <legend>{say('Before you send it')}</legend>
        {kind.agree.map((line, i) => (
          <label key={line}>
            <input
              type="checkbox"
              name="agree"
              checked={!!form.agreed[i]}
              onChange={(e) => change({ agreed: kind.agree.map((_, k) => (k === i ? e.target.checked : !!form.agreed[k])) }, 'agree')}
              aria-invalid={(faults.agree && !form.agreed[i]) || undefined}
              aria-describedby={faults.agree ? `${key}-agree-fault` : undefined}
            />
            <span>{say(line)}</span>
          </label>
        ))}
        {faults.agree && (
          <p className="contributions__fault" id={`${key}-agree-fault`}>
            {faults.agree}
          </p>
        )}
      </fieldset>}
      {doubt && (
        <p className="contributions__doubt" role="alert">
          {say('There is {what} in your text. Could that point to a patient or a colleague? Change it, or send it as it is.', { what: inWords(doubt.map((w) => say(w)), say('and')) })}
        </p>
      )}
      {failed && (
        <p className="contributions__doubt" role="alert">
          {failed} <Say text="What you wrote is still here. You can also mail it to {mail}." mail={<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>} />
        </p>
      )}
      <div className="contributions__send">
        <button type="submit" className="contributions__button" disabled={state === 'sending'}>
          {state === 'sending' ? say('Sending…') : doubt ? say('Send it as it is') : say('Send')}
        </button>
        <a
          href="/privacy#privacy-sending"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            onPrivacy();
          }}
        >
          {say('What happens to it')}
        </a>
      </div>
    </form>
  );
}
