/**
 * ReadFirst.jsx — letting someone without the Studio read a change request
 * before it is on the site: a message with a link to each page in the
 * preview (core/readFirst.js), to copy or to open in her own mail program.
 * The host builds that preview after each save; until it stands the dialog
 * looks again by itself.
 */
import React, { useEffect, useState } from 'react';
import { Copy, Mail, MailQuestion, Save } from 'lucide-react';
import { useWs, getBackend, save } from '../state/workspace.js';
import { STUDIO } from '../config.js';
import { MAIL_TAKES, isReadable, pagesToRead, readFirst } from '../../core/readFirst.js';
import { mailto } from '../../core/writeBack.js';
import { Button, Dialog, Spinner, toast } from './ui.jsx';
import '../styles/people.css';

const LOOK_AGAIN = 10000;
const LATE = 6 * 60000;

export default function ReadFirst({ open, onClose, cr, files, sha, base }) {
  const unsaved = useWs((s) => (s.branch === cr.branch ? Object.keys(s.drafts).length : 0));
  const live = useWs((s) => s.live);
  const me = useWs((s) => s.user?.name || '');
  const [preview, setPreview] = useState(null);
  const [pages, setPages] = useState(null);
  const [late, setLate] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  // The preview of what was saved last, once it stands.
  useEffect(() => {
    if (!open || unsaved) return undefined;
    let timer;
    let alive = true;
    const since = Date.now();
    setPreview(null);
    setLate(false);
    const look = async () => {
      const url = await getBackend().previewUrl({ ...cr, headSha: sha || cr.headSha }).catch(() => null);
      if (!alive) return;
      if (url) return setPreview(url);
      setLate(Date.now() - since > LATE);
      timer = setTimeout(look, LOOK_AGAIN);
    };
    look();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [open, unsaved, cr.id, cr.headSha, sha]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open || unsaved) return undefined;
    let alive = true;
    const b = getBackend();
    setError(null);
    Promise.all(
      files.filter(isReadable).map(async (f) => {
        // What it was when this change began: what others put on the site since isn't part of it.
        const [before, after] = await Promise.all([f.status === 'added' ? null : b.readFile(base || live, f.previousPath || f.path), b.readFile(cr.branch, f.path)]);
        return { ...f, before: before?.content ?? null, after: after?.content ?? null };
      }),
    )
      .then((read) => alive && setPages(pagesToRead(read)))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [open, unsaved, files, live, base, cr.branch]);

  const ready = !unsaved && preview && pages;
  const mail = ready ? readFirst(pages, { preview, site: STUDIO.siteName, from: me }) : null;
  const fits = !!mail && mailto('', mail).length <= MAIL_TAKES;
  const copy = () => navigator.clipboard?.writeText(mail.body).then(() => toast('Copied. Send it to whoever should read it'), () => toast('Your browser didn’t allow copying; select the text instead', { tone: 'error' }));
  const saveFirst = async () => {
    setBusy(true);
    try {
      await save();
    } catch {
      /* the top bar shows the error */
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Let someone read it first"
      icon={MailQuestion}
      footer={
        <>
          <span className="st-spacer" />
          {unsaved > 0 ? (
            <Button variant="primary" icon={Save} onClick={saveFirst} loading={busy}>
              Save first
            </Button>
          ) : (
            <>
              <Button icon={Copy} variant={ready && !fits ? 'primary' : undefined} onClick={copy} disabled={!ready}>
                Copy the message
              </Button>
              {fits && (
                <a className="st-btn" data-variant="primary" href={mailto('', mail)}>
                  <Mail size={16} /> Open in your mail
                </a>
              )}
            </>
          )}
        </>
      }
    >
      <p style={{ marginTop: 0, color: 'var(--st-text-2)' }}>
        For someone who has to agree to the words, or knows more about it. They need no account: the link opens a copy of the site with this change in it.
      </p>
      {unsaved > 0 ? (
        <p>
          {unsaved === 1 ? 'One change isn’t' : `${unsaved} changes aren’t`} saved yet, so they wouldn’t see {unsaved === 1 ? 'it' : 'them'}.
        </p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : !ready ? (
        <p className="st-row" role="status" style={{ alignItems: 'flex-start' }}>
          <Spinner size={16} />
          <span>
            {late
              ? 'That copy still isn’t there. If it doesn’t come, something went wrong while it was made: ask whoever looks after the site.'
              : 'That copy is being made. It takes a minute or two after each save, and the message appears here by itself.'}
          </span>
        </p>
      ) : (
        <>
          <blockquote className="st-ask-message st-ask-lines">{mail.body}</blockquote>
          {!fits && <p>This message is too long for a button to open it in your mail. Copy it, and paste it into a new mail.</p>}
          <p className="st-muted">
            Whoever has the link can open it, and search engines don’t list it. What you save later shows there too. Keep their answer as a comment on the page, so it stays with this change.
          </p>
        </>
      )}
    </Dialog>
  );
}
