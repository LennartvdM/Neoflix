/**
 * Replace.jsx — "Change a word": a word or phrase that has to become another
 * one on every page. It lists every place with the words around it, each
 * with a tick, and writes only when asked (lib/replaceWords.js).
 */
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Replace as ReplaceIcon, Undo2 } from 'lucide-react';
import TopBar, { MirrorBanner, ChangeRequestStrip } from '../components/TopBar.jsx';
import { Button, Badge, Empty, Field, Spinner, toast } from '../components/ui.jsx';
import { useWs } from '../state/workspace.js';
import { usePagesIndex, ensurePagesIndex } from '../state/pages.js';
import { useSummary, flatten } from '../state/tree.js';
import { HAS_PAPERS, changeAll, look, readAll, undoAll } from '../lib/replaceWords.js';
import { wrongIn } from '../../core/replace.js';
import { SITE_FILES, areaOf } from '../../core/sitePages.js';
import { href, useRoute } from '../lib/router.js';
import { docRel } from '../config.js';
import '../styles/library.css';
import '../styles/replace.css';

const WHERE = {
  title: ['Title', 'The menu follows. The address of the page stays the same.'],
  heading: ['Heading', 'Links to it follow.'],
  description: ['Description', 'The line under the title, which search engines show too.'],
};
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const sum = (list, f) => list.reduce((n, x) => n + f(x), 0);

export default function Replace() {
  const route = useRoute();
  const role = useWs((s) => s.user?.role);
  const branch = useWs((s) => s.branch);
  const rev = useWs((s) => s.rev);
  const drafts = useWs((s) => s.drafts);
  const pages = usePagesIndex((s) => s.pages);
  const tree = useSummary();
  const asked = route.query.get('find') || '';
  const [find, setFind] = useState(asked);
  const [to, setTo] = useState('');
  const [inside, setInside] = useState(false);
  const [found, setFound] = useState(null); // { query, files, more }
  const [error, setError] = useState(null);
  const [off, setOff] = useState(() => new Set()); // places without their tick: 'path key'
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // { done, skipped, find, to }
  const outcome = useRef(null);
  const ids = useId();

  useEffect(() => void ensurePagesIndex().catch(() => {}), []);
  useEffect(() => {
    if (!asked) return;
    setFind(asked);
    setTo('');
    setResult(null);
  }, [asked]);
  useEffect(() => setOff(new Set()), [find, inside, branch]);

  const word = find.trim();
  const query = useMemo(() => ({ find: word, to: to.trim(), inside }), [word, to, inside]);
  const wrong = to.trim() ? wrongIn(to.trim()) : null;

  useEffect(() => {
    if (word.length < 2 || busy) return setFound(null);
    let live = true;
    const timer = setTimeout(async () => {
      try {
        const { texts, lost } = await readAll(role);
        if (!live) return;
        const files = look(texts, query);
        const all = inside ? 0 : sum(look(texts, { ...query, inside: true }), (f) => f.places.length);
        setFound({ query, files, more: Math.max(0, all - sum(files, (f) => f.places.length)) });
        setError(lost ? `${count(lost, 'page')} couldn’t be read and ${lost === 1 ? 'isn’t' : 'aren’t'} in this list.` : null);
      } catch (e) {
        if (live) setError(e?.message || String(e));
      }
    }, 200);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [query, word, inside, role, branch, rev, drafts, busy]);

  const order = useMemo(() => new Map(tree ? flatten(tree).map((e, i) => [e.node.path, i]) : []), [tree]);
  const nameOf = (path) => {
    const site = SITE_FILES[path];
    if (site) return { name: areaOf(site.page), sub: site.label, to: href('site', site.page.id), at: -1 };
    const rel = docRel(path);
    return { name: pages[path]?.title || rel, to: href('docs', rel), at: order.get(rel) ?? 1e6 };
  };
  const files = useMemo(() => (found ? found.files.map((f) => ({ ...f, ...nameOf(f.path) })).sort((a, b) => a.at - b.at) : []), [found, order, pages]); // eslint-disable-line react-hooks/exhaustive-deps

  const id = (path, p) => `${path} ${p.key}`;
  const chosen = (f) => f.places.filter((p) => !off.has(id(f.path, p)));
  const total = sum(files, (f) => f.places.length);
  const picked = sum(files, (f) => chosen(f).length);
  // The homepage's words are in three files, and are one page.
  const onPages = (list) => new Set(list.map((f) => f.to)).size;
  const pickedPages = onPages(files.filter((f) => chosen(f).length));
  const tick = (list, on) =>
    setOff((s) => {
      const next = new Set(s);
      for (const k of list) (on ? next.delete(k) : next.add(k));
      return next;
    });
  const fresh = found?.query === query;
  const ready = fresh && query.to && query.to !== query.find && !wrong && picked > 0;

  const change = async (e) => {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    try {
      const { done, skipped } = await changeAll(files, query, (path) => new Set(chosen(files.find((f) => f.path === path)).map((p) => p.key)));
      const places = sum(files.filter((f) => done.some((d) => d.path === f.path)), (f) => chosen(f).length);
      setResult({ done, places, onPages: onPages(files.filter((f) => done.some((d) => d.path === f.path))), skipped: skipped.map((p) => nameOf(p).name), find: query.find, to: query.to });
      setFind('');
      setTo('');
      setTimeout(() => outcome.current?.focus());
    } finally {
      setBusy(false);
    }
  };

  const undo = async () => {
    setBusy(true);
    try {
      const kept = await undoAll(result.done);
      toast(kept.length ? `Put back, except ${kept.map((p) => nameOf(p).name).join(', ')}: changed again since.` : 'Everything is as it was.', { tone: kept.length ? undefined : 'success' });
      setFind(result.find);
      setTo(result.to);
      setResult(null);
    } catch (e) {
      toast(`Couldn’t put everything back: ${e?.message || e}`, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <TopBar title="Change a word" />
      <MirrorBanner />
      <ChangeRequestStrip />
      <div className="st-scroll">
        <div className="st-panel-page">
          <div className="st-panel-head">
            <div>
              <h1>Change a word</h1>
              <p>On every page at once: a name, a role or a term that is called something else now. You see each place first.</p>
            </div>
          </div>

          {result && (
            <div className="st-card-panel st-replace-done" role="status" tabIndex={-1} ref={outcome}>
              <CheckCircle2 size={18} color="var(--st-success)" aria-hidden="true" />
              <div>
                <strong>
                  “{result.find}” is “{result.to}” now, in {count(result.places, 'place')} on {count(result.onPages, 'page')}.
                </strong>
                <div className="st-small st-muted">
                  These are changes like any other: nothing is on the site until they are published.
                  {result.skipped.length > 0 && ` Left alone, because something changed there in the meantime: ${result.skipped.join(', ')}.`}
                </div>
              </div>
              <Button size="sm" icon={Undo2} onClick={undo} loading={busy}>
                Undo
              </Button>
            </div>
          )}

          <form className="st-card-panel st-replace-form" onSubmit={change}>
            <Field label="Change" htmlFor={`${ids}-find`}>
              <input id={`${ids}-find`} className="st-input" value={find} onChange={(e) => (setFind(e.target.value), setResult(null))} autoComplete="off" autoFocus={!result} />
            </Field>
            <ArrowRight size={16} className="st-replace-arrow" aria-hidden="true" />
            <Field label="Into" htmlFor={`${ids}-to`}>
              <input id={`${ids}-to`} className="st-input" value={to} onChange={(e) => setTo(e.target.value)} autoComplete="off" aria-invalid={!!wrong || undefined} aria-describedby={wrong ? `${ids}-wrong` : undefined} />
            </Field>
            <Button type="submit" variant="primary" disabled={!ready} loading={busy}>
              {picked && ready ? `Change ${count(picked, 'place')}` : 'Change'}
            </Button>
            {wrong && (
              <p id={`${ids}-wrong`} className="st-replace-note" data-tone="danger">
                {wrong}
              </p>
            )}
            {word.length > 1 && (inside || found?.more > 0) && (
              <label className="st-replace-note">
                <input type="checkbox" checked={inside} onChange={(e) => setInside(e.target.checked)} />
                <span>Also inside longer words{!inside && ` (${found.more} more)`}</span>
              </label>
            )}
          </form>

          {error && (
            <p className="st-replace-note" data-tone="danger" role="alert">
              {error}
            </p>
          )}

          {word.length > 1 && !found && !error && !busy && (
            <p className="st-row st-muted">
              <Spinner /> Reading the pages…
            </p>
          )}

          {found && (
            <p className="st-replace-sum" role="status">
              {total ? (
                <>
                  {count(total, 'place')} on {count(onPages(files), 'page')}
                  {picked < total && `, ${picked} of them ticked on ${pickedPages}`}. {HAS_PAPERS && <span className="st-muted">Papers are left as they were published.</span>}
                </>
              ) : null}
            </p>
          )}

          {found && !total && !busy && (
            <Empty icon={ReplaceIcon} title={`“${word}” isn’t on any page`}>
              {found.more > 0 ? 'Only inside longer words.' : word !== word.toLowerCase() ? 'With a capital in it, only words with that same capital are found.' : 'Check how it is written on the site.'}
            </Empty>
          )}

          {files.map((f) => (
            <PageOfPlaces key={f.path} file={f} replaced={!!query.to && !wrong} isOn={(p) => !off.has(id(f.path, p))} onTick={(ps, on) => tick(ps.map((p) => id(f.path, p)), on)} />
          ))}
        </div>
      </div>
    </>
  );
}

function PageOfPlaces({ file, replaced, isOn, onTick }) {
  const on = file.places.filter(isOn).length;
  const box = useRef(null);
  useEffect(() => {
    if (box.current) box.current.indeterminate = on > 0 && on < file.places.length;
  }, [on, file.places.length]);
  return (
    <section className="st-card-panel st-replace-page" aria-label={file.name}>
      <h2>
        <label>
          <input ref={box} type="checkbox" checked={on > 0} onChange={() => onTick(file.places, on < file.places.length)} aria-label={`All of ${file.name}`} />
        </label>
        <a href={file.to}>{file.name}</a>
        {file.sub && <span className="st-muted st-small">{file.sub}</span>}
        <Badge>{file.places.length}</Badge>
      </h2>
      <ul>
        {file.places.map((p) => (
          <li key={p.key}>
            <label data-off={!isOn(p) || undefined}>
              <input type="checkbox" checked={isOn(p)} onChange={(e) => onTick([p], e.target.checked)} />
              <span>
                {p.before}
                {replaced ? (
                  <>
                    <del>{p.was}</del>
                    <span className="st-sr"> becomes </span>
                    <ins>{p.now}</ins>
                  </>
                ) : (
                  <mark>{p.was}</mark>
                )}
                {p.after}
                {WHERE[p.where] && <em title={WHERE[p.where][1]}>{WHERE[p.where][0]}</em>}
                {p.times > 1 && <em>{p.times}×</em>}
                {replaced && p.article && <em data-tone="warning">“{p.article}” before it</em>}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
