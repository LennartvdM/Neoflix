/**
 * WordDialog.jsx — a Word file someone has already, as a page or as a page for
 * each chapter. Opened with ui.set({ word: { where } }). It says what it found
 * and what couldn't come along before anything is made; core/wordFile.js
 * does the reading, here in the browser: the file itself goes nowhere.
 */
import React, { useRef, useState } from 'react';
import { FileUp } from 'lucide-react';
import { ui, useUi } from '../state/ui.js';
import { addPages } from '../state/tree.js';
import { listFiles, writeBinary } from '../state/workspace.js';
import { STUDIO } from '../config.js';
import { assetPath, assetRef, uniqueAssetName } from '../lib/assets.js';
import { bytesToBase64 } from '../lib/gitsha.js';
import { go } from '../lib/router.js';
import { slugify } from '../../core/summary.js';
import { NotAWordFile, pagesFrom, pageText, readWord, toldAs, wordCount } from '../../core/wordFile.js';
import { makeReady } from '../site/PictureField.jsx';
import { Button, Dialog, Field, Segmented, Spinner, toast } from './ui.jsx';
import '../styles/word.css';

export const LARGEST = 60 * 1024 * 1024;
const LONG = 1500; // words; more than this reads better as a page for each chapter

/** Why this file can't be read, with the way out. */
export function whyNot(file, e) {
  if (/\.(doc|odt|rtf|pages)$/i.test(file.name)) return 'This is another kind of file. Open it, choose Save as or Export, and pick “Word document (.docx)”.';
  if (/\.pdf$/i.test(file.name)) return 'A PDF only holds how the sheets look, not the text in its order. Use the Word file it was made from.';
  if (e instanceof NotAWordFile) return 'This isn’t a Word document, or it is locked with a password. Save it again as “Word document (.docx)”, without a password.';
  return 'This file couldn’t be read. Open it in Word, save it again as “Word document (.docx)” and try that one.';
}

/** A file from her computer, chosen or dropped. */
export function WordDrop({ busy, onFile, children }) {
  const [over, setOver] = useState(false);
  const input = useRef(null);
  const take = (file) => {
    if (file && !busy) onFile(file);
    if (input.current) input.current.value = '';
  };
  return (
    <>
      <button
        type="button"
        className="st-word-drop"
        data-over={over || undefined}
        disabled={!!busy}
        onClick={() => input.current.click()}
        onDragOver={(e) => (e.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => (e.preventDefault(), setOver(false), take(e.dataTransfer.files[0]))}
      >
        {busy ? <Spinner /> : <FileUp size={22} aria-hidden="true" />}
        <strong>{busy ? 'Reading…' : 'Choose a Word file, or drop it here'}</strong>
        <span>{children || 'From Google Docs: File → Download → Microsoft Word (.docx)'}</span>
      </button>
      <input ref={input} type="file" hidden accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => take(e.target.files[0])} />
    </>
  );
}

export const TOO_LARGE = 'This file is larger than 60 MB. Take the largest pictures out and add those on the page.';

/** Put its pictures among the toolbox's files. → for each its name, or '' when the browser couldn't read it */
async function addPictures(word, title) {
  const folder = assetPath('');
  const taken = new Set(listFiles().filter((f) => f.path.startsWith(folder)).map((f) => f.path.slice(folder.length)));
  const names = [];
  for (const [i, p] of word.pictures.entries()) {
    try {
      const file = new File([Uint8Array.from(atob(p.base64), (c) => c.charCodeAt(0))], `picture ${i + 1}`, { type: p.type });
      const { blob, ext } = await makeReady(file);
      const name = uniqueAssetName(`${slugify(title).slice(0, 40)}-${i + 1}.${ext}`, taken);
      await writeBinary(assetPath(name), bytesToBase64(new Uint8Array(await blob.arrayBuffer())));
      taken.add(name);
      names.push(name);
    } catch {
      names.push('');
    }
  }
  return names;
}

export default function WordDialog() {
  const asked = useUi((s) => s.word);
  const last = useRef(asked); // stays while the dialog fades out
  if (asked) last.current = asked;
  const [word, setWord] = useState(null);
  const [title, setTitle] = useState('');
  const [split, setSplit] = useState(false);
  const [busy, setBusy] = useState(null); // 'reading' | 'making'
  const [error, setError] = useState('');
  const [copyOf, setCopyOf] = useState(null); // the page it is a copy of, and the file

  const read = async (file) => {
    if (!file || busy) return;
    setError('');
    if (file.size > LARGEST) return setError(TOO_LARGE);
    setBusy('reading');
    try {
      const found = await readWord(await file.arrayBuffer(), file.name);
      if (!found.blocks.length) return setError('There is no text in this file.');
      const rel = found.made && (await (await import('../lib/asWord.js')).pageOfCopy(found));
      setCopyOf(rel ? { rel, file } : null);
      setWord(found);
      setTitle(found.title);
      setSplit(found.chapters.length > 1 && wordCount(found) > LONG);
    } catch (e) {
      setError(whyNot(file, e));
    } finally {
      setBusy(null);
    }
  };

  const make = async () => {
    if (!title.trim() || busy) return;
    setBusy('making');
    try {
      const pages = pagesFrom(word, { title: title.trim(), split });
      const names = await addPictures(word, title.trim());
      const [first] = await addPages({
        where: last.current.where,
        titles: pages.map((p) => p.title),
        textOf: (i, rel) => pageText(pages[i], (n) => (names[n] ? assetRef(rel, names[n]) : '')),
      });
      ui.set({ word: null });
      go('docs', first);
      const missed = names.filter((n) => !n).length;
      toast(`${pages.length === 1 ? `“${pages[0].title}” is here` : `${pages.length} pages are here`}. Visitors see ${pages.length === 1 ? 'it' : 'them'} once you publish.${missed ? ` ${missed === 1 ? 'One picture' : `${missed} pictures`} couldn’t be read; the place is marked.` : ''}`, { tone: 'success', timeout: 8000 });
    } catch (e) {
      setError(e.message);
      setBusy(null);
    }
  };

  const told = word ? toldAs(word.told) : [];
  const many = word?.chapters.length > 1;
  return (
    <Dialog
      open={!!asked}
      onClose={() => busy !== 'making' && ui.set({ word: null })}
      title="From a Word file"
      icon={FileUp}
      footer={
        <>
          {word && (
            <Button variant="ghost" onClick={() => setWord(null)} disabled={!!busy}>
              Another file
            </Button>
          )}
          <span className="st-spacer" />
          <Button variant="ghost" onClick={() => ui.set({ word: null })} disabled={busy === 'making'}>
            Cancel
          </Button>
          {word && (
            <Button variant="primary" onClick={make} loading={busy === 'making'} disabled={!title.trim()}>
              {split ? `Make ${word.chapters.length + 1} pages` : 'Make the page'}
            </Button>
          )}
        </>
      }
    >
      {!word ? (
        <WordDrop busy={busy} onFile={read} />
      ) : (
        <div className="st-word">
          {copyOf && (
            <div className="st-word-told">
              <strong>This is a copy of a page you have already</strong>
              <p>If someone corrected it, their changes can go onto that page.</p>
              <Button size="sm" onClick={() => ui.set({ word: null, corrections: copyOf })}>
                See what they changed
              </Button>
            </div>
          )}
          <Field label="Name of the page" htmlFor="st-word-title">
            <input id="st-word-title" className="st-input" value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && make()} />
          </Field>
          <p className="st-muted">
            {wordCount(word).toLocaleString('en')} words{word.pictures.length ? ` and ${word.pictures.length === 1 ? 'one picture' : `${word.pictures.length} pictures`}` : ''}.
          </p>
          {many && (
            <>
              <Segmented
                label="How many pages"
                value={split ? 'many' : 'one'}
                onChange={(v) => setSplit(v === 'many')}
                options={[
                  { value: 'one', label: 'One page' },
                  { value: 'many', label: 'A page for each chapter' },
                ]}
              />
              <ul className="st-word-chapters" aria-label={split ? 'Pages under it' : 'Its chapters'}>
                {word.chapters.map((c, i) => (
                  <li key={i}>{c || 'A heading without words'}</li>
                ))}
              </ul>
            </>
          )}
          {told.length > 0 && (
            <div className="st-word-told">
              <strong>Look at this afterwards</strong>
              <ul>
                {told.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="st-muted">What you save can be found at GitHub by anyone, even before it is on the site. Are there names or details of patients or colleagues in it? Take them out of the file first.</p>
        </div>
      )}
      {error && (
        <p role="alert" className="st-word-error">
          {error}
        </p>
      )}
    </Dialog>
  );
}
