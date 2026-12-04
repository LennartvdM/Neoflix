/**
 * CommentsPanel.jsx — GitBook-style comment threads for the open page.
 * Select text → "Comment" in the toolbar starts a thread quoting it;
 * the quote is highlighted in the page until the thread is resolved.
 */
import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Check, RotateCcw, X, Send, Quote } from 'lucide-react';
import { useWs, createThread, replyThread, resolveThread, currentCR } from '../state/workspace.js';
import { useUi, ui } from '../state/ui.js';
import { Avatar, Button, IconButton, Segmented, timeAgo, useTick, toast } from './ui.jsx';

export default function CommentsPanel({ path, editor }) {
  useTick(30000);
  const threads = useWs((s) => s.threads.filter((t) => t.path === path));
  const newQuote = useUi((s) => s.newThreadQuote);
  const focus = useUi((s) => s.focusThread);
  const [show, setShow] = useState('open');
  const list = threads.filter((t) => (show === 'open' ? !t.resolved : t.resolved)).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  useEffect(() => {
    if (!focus) return;
    document.getElementById(`thread-${focus}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [focus]);

  return (
    <aside className="st-rail" style={{ width: 'auto', paddingRight: 16 }} aria-label="Comments">
      <div className="st-row" style={{ marginBottom: 12 }}>
        <div className="st-rail-title" style={{ margin: 0, flex: 1 }}>
          <MessageSquare size={12} /> Comments
        </div>
        <IconButton icon={X} size="sm" label="Close comments" onClick={() => ui.set({ rightPanel: null, newThreadQuote: null })} />
      </div>
      <Segmented
        value={show}
        onChange={setShow}
        label="Show"
        options={[
          { value: 'open', label: `Open (${threads.filter((t) => !t.resolved).length})` },
          { value: 'resolved', label: `Resolved (${threads.filter((t) => t.resolved).length})` },
        ]}
      />
      <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
        {newQuote != null && <Composer path={path} quote={newQuote} onDone={() => ui.set({ newThreadQuote: null })} />}
        {newQuote == null && show === 'open' && (
          <button type="button" className="st-btn" data-variant="ghost" onClick={() => ui.set({ newThreadQuote: '' })} style={{ justifyContent: 'flex-start' }}>
            <MessageSquare size={14} /> Comment on this page
          </button>
        )}
        {list.map((t) => (
          <Thread key={t.id} thread={t} active={focus === t.id} editor={editor} />
        ))}
        {!list.length && newQuote == null && <p className="st-small st-muted">{show === 'open' ? 'No open comments. Select text and choose “Comment” to start one.' : 'Nothing resolved yet.'}</p>}
      </div>
    </aside>
  );
}

function Composer({ path, quote, onDone }) {
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const kind = useWs((s) => s.kind);
  const cr = useWs(currentCR);
  const send = async () => {
    if (!body.trim()) return;
    setBusy(true);
    try {
      const t = await createThread({ path, quote, body: body.trim(), cr: cr?.id ?? null });
      ui.set({ focusThread: t.id });
      onDone();
    } catch (e) {
      toast(e.message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="st-card-panel" style={{ padding: 10 }}>
      {quote && (
        <div className="st-small st-muted" style={{ borderLeft: '3px solid var(--st-warning)', paddingLeft: 8, marginBottom: 8 }}>
          <Quote size={11} /> {quote}
        </div>
      )}
      <textarea
        className="st-textarea"
        autoFocus
        value={body}
        placeholder="Write a comment…"
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send();
          if (e.key === 'Escape') onDone();
        }}
      />
      <div className="st-row" style={{ marginTop: 8 }}>
        <span className="st-small st-muted st-spacer">{kind === 'github' ? 'Posted as a GitHub issue' : 'Stored on this computer'}</span>
        <Button size="sm" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button size="sm" variant="primary" icon={Send} onClick={send} loading={busy} disabled={!body.trim()}>
          Comment
        </Button>
      </div>
    </div>
  );
}

function Thread({ thread, active, editor }) {
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  const send = async () => {
    if (!reply.trim()) return;
    setBusy(true);
    try {
      await replyThread(thread.id, reply.trim());
      setReply('');
    } catch (e) {
      toast(e.message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  const jump = () => {
    ui.set({ focusThread: thread.id });
    const el = editor?.view.dom.querySelector(`[data-thread="${thread.id}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  return (
    <div
      ref={ref}
      id={`thread-${thread.id}`}
      className="st-card-panel"
      style={{ padding: 10, borderColor: active ? 'var(--st-warning)' : undefined, boxShadow: active ? '0 0 0 3px var(--st-warning-soft)' : undefined, opacity: thread.resolved ? 0.75 : 1 }}
      onClick={jump}
    >
      {thread.quote && (
        <div className="st-small st-muted" style={{ borderLeft: '3px solid var(--st-warning)', paddingLeft: 8, marginBottom: 8, cursor: 'pointer' }}>
          {thread.quote}
        </div>
      )}
      {thread.comments.map((c) => (
        <div key={c.id} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <Avatar user={c.author} size={22} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="st-small">
              <strong>{c.author?.name || c.author?.login}</strong> <span className="st-muted">{timeAgo(c.createdAt)}</span>
            </div>
            <div style={{ whiteSpace: 'pre-wrap', fontSize: 13 }}>{c.body}</div>
          </div>
        </div>
      ))}
      <div className="st-row" onClick={(e) => e.stopPropagation()}>
        {!thread.resolved && (
          <input
            className="st-input"
            value={reply}
            placeholder="Reply…"
            onChange={(e) => setReply(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            style={{ padding: '5px 8px', fontSize: 13 }}
            disabled={busy}
          />
        )}
        <IconButton
          icon={thread.resolved ? RotateCcw : Check}
          label={thread.resolved ? 'Reopen' : 'Resolve'}
          onClick={() => resolveThread(thread.id, !thread.resolved).catch((e) => toast(e.message, { tone: 'error' }))}
        />
      </div>
    </div>
  );
}
