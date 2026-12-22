/**
 * AddPaper.jsx — a new paper on /publications, from its DOI.
 *
 * The DOI's registry (crossref.js) fills in what the publisher registered;
 * the editor reads it over and gives the paper the short name it goes by
 * here. A paper the registry doesn't have yet is typed in instead. What
 * makes a paper complete, and what is written where, is core/newPaper.js.
 */
import React, { useId, useState } from 'react';
import { ExternalLink, Library, Plus, Search } from 'lucide-react';
import { AutoTextarea, Button } from '../components/ui.jsx';
import { toast } from '../components/toast.js';
import { lookupDoi } from './crossref.js';
import { doiIn, idFor, missingFor, newRecord, paperWithDoi, putRecord, putSection, slugFor } from '../../core/newPaper.js';
import { STUDIO } from '../config.js';

const andList = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);

export default function AddPaper({ pubs, records, onAdded, onOpen }) {
  const all = records.get('publicationRecords') || {};
  const slugs = records.get('publicationSlugs') || {};
  const [typed, setTyped] = useState('');
  const [look, setLook] = useState({ status: 'idle' });
  const [form, setForm] = useState(null); // { doi, facts, title, authors (one a line), journal, published, name }
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const start = (doi, facts) =>
    setForm({ doi, facts, title: facts.title || '', authors: (facts.authors || []).join('\n'), journal: facts.journal || '', published: facts.published || '', name: '' });

  const find = async (e) => {
    e.preventDefault();
    setForm(null);
    const doi = doiIn(typed);
    if (!doi) return setLook({ status: 'error', error: 'There’s no DOI in that. It starts with “10.” and is on the paper’s first page and on its page at the publisher.' });
    const here = paperWithDoi(all, doi);
    if (here) return setLook({ status: 'here', id: here });
    setLook({ status: 'loading' });
    try {
      const facts = await lookupDoi(doi);
      setLook({ status: 'found' });
      start(doi, facts);
    } catch (err) {
      setLook({ status: 'error', error: err.message, doi });
    }
  };

  const wanted = form && { ...form, authors: form.authors.split('\n').map((a) => a.trim()).filter(Boolean) };
  const missing = wanted ? missingFor(wanted, Object.values(slugs)) : [];
  const slug = form ? slugFor(form.name) : '';

  const add = (e) => {
    e.preventDefault();
    if (missing.length) return;
    const id = idFor(slug, [...Object.keys(all), ...pubs.items('baseSections').map((s) => s?.id)]);
    const record = newRecord(form.doi, { ...form.facts, title: wanted.title, authors: wanted.authors, journal: wanted.journal, published: wanted.published }, all);
    if (!records.update((src) => putRecord(src, id, slug, record))) return;
    if (!pubs.update((src) => putSection(src, id, form.name))) return;
    toast(`“${form.name.trim()}” is added. It goes live when you publish this change.`);
    onAdded(id);
  };

  return (
    <article className="st-pair st-site-article">
      <header className="st-pair-head">
        <h3>Add a paper</h3>
      </header>
      <div className="st-site-article-body">
        <form className="st-add-doi" onSubmit={find}>
          <Field label="DOI of the paper" hint="Or the address of the paper at its publisher. The publisher’s registered details are filled in for you.">
            {(p) => <input {...p} className="st-input st-mono" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="10.3389/fped.2022.931055" autoFocus spellCheck={false} autoComplete="off" />}
          </Field>
          <Button type="submit" icon={Search} loading={look.status === 'loading'} disabled={!typed.trim()}>
            Look it up
          </Button>
        </form>

        <div role="status">
          {look.status === 'here' && (
            <div className="st-pub-crossref-note st-add-note">
              <Library size={14} /> This paper is on the site already.
              <Button size="sm" onClick={() => onOpen(look.id)}>
                Open it
              </Button>
            </div>
          )}
          {look.status === 'error' && !form && (
            <div className="st-pub-crossref-note st-add-note" data-tone="error">
              {look.error}
              {look.doi && (
                <Button size="sm" onClick={() => start(look.doi, {})}>
                  Fill it in yourself
                </Button>
              )}
            </div>
          )}
        </div>

        {form && (
          <form onSubmit={add}>
            <p className="st-hint-text st-add-check">
              {look.status === 'found' ? 'Read it over: publishers make mistakes too.' : 'Copy these from the paper’s first page.'}{' '}
              <a href={`https://doi.org/${form.doi}`} target="_blank" rel="noopener noreferrer">
                See the paper <ExternalLink size={11} />
              </a>
            </p>
            <Field label="Full title">{(p) => <AutoTextarea {...p} className="st-input st-textarea" value={form.title} onChange={(title) => set({ title })} />}</Field>
            <Field label="Authors" hint="Every name on the byline, in order, one on each line.">
              {(p) => <AutoTextarea {...p} className="st-input st-textarea" value={form.authors} onChange={(authors) => set({ authors })} />}
            </Field>
            <Field label="Journal">{(p) => <input {...p} className="st-input" value={form.journal} onChange={(e) => set({ journal: e.target.value })} />}</Field>
            <Field label="Published" hint="Year-month-day, such as 2026-02-07. A year and month will do.">
              {(p) => <input {...p} className="st-input st-mono" value={form.published} onChange={(e) => set({ published: e.target.value.trim() })} placeholder="YYYY-MM-DD" />}
            </Field>
            <Field
              label="Short name"
              hint={slug ? `Its page will be ${STUDIO.siteUrl.replace(/^https?:\/\//, '')}/publications/${slug}. The name can change later, the address stays.` : 'What this site calls the paper, in two or three words. Its address follows from it.'}
            >
              {(p) => <input {...p} className="st-input" maxLength={60} value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="Practical Guidance" />}
            </Field>
            <div className="st-add-go">
              <Button type="submit" variant="primary" icon={Plus} disabled={missing.length > 0}>
                Add this paper
              </Button>
              <span className="st-hint-text">{missing.length ? `Still needed: ${andList(missing)}.` : 'The summary, the PDF and the other details come next.'}</span>
            </div>
          </form>
        )}
      </div>
    </article>
  );
}

function Field({ label, hint, children }) {
  const id = useId();
  return (
    <div className="st-field st-site-field">
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-describedby': hint ? `${id}-hint` : undefined })}
      {hint && (
        <div id={`${id}-hint`} className="st-hint-text">
          {hint}
        </div>
      )}
    </div>
  );
}
