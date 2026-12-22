/**
 * AskToPublish.jsx — what "Merge" is for someone whose work an admin puts
 * live (server/accounts.js). Asking puts it at the top of the admins'
 * overview (Waiting.jsx, core/asking.js). The Studio sends no mail, so for
 * when it is urgent there is a message with the link to send them.
 */
import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Copy, Save, Send } from 'lucide-react';
import { useWs, save, updateChangeRequest } from '../state/workspace.js';
import { STUDIO } from '../config.js';
import { Button, Dialog, timeAgo, toast } from './ui.jsx';
import '../styles/people.css';

export default function AskToPublish({ open, onClose, cr }) {
  const unsaved = useWs((s) => (cr && s.branch === cr.branch ? Object.keys(s.drafts).length : 0));
  const [busy, setBusy] = useState(false);
  if (!cr) return null;
  const link = cr.id != null ? `${STUDIO.siteUrl}/studio/#/changes/${cr.id}` : null;
  const message = `“${cr.title}” is ready to go live on the ${STUDIO.siteName} website. Could you look it over and merge it? ${link}`;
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
  const askThem = async () => {
    setBusy(true);
    try {
      await updateChangeRequest(cr.id, { ask: { asked: true } });
    } catch (e) {
      toast(e.message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  const copy = () => navigator.clipboard?.writeText(message).then(() => toast('Copied. Send it to an admin'), () => toast('Your browser didn’t allow copying; select the text instead', { tone: 'error' }));
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Ask an admin to publish"
      icon={Send}
      footer={
        <>
          <span className="st-spacer" />
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          {unsaved > 0 || !link ? (
            <Button variant="primary" icon={Save} onClick={saveFirst} loading={busy} disabled={!unsaved}>
              Save first
            </Button>
          ) : cr.asked ? (
            <Button icon={Copy} onClick={copy}>
              Copy the message
            </Button>
          ) : (
            <Button variant="primary" icon={Send} onClick={askThem} loading={busy}>
              Ask to publish
            </Button>
          )}
        </>
      }
    >
      <p style={{ marginTop: 0, color: 'var(--st-text-2)' }}>
        On this site an admin puts your work live. {cr.asked ? 'This one is at the top of their Studio now' : 'Ask when it’s ready, and it goes to the top of their Studio'}. You can keep changing it until they publish it.
      </p>
      {unsaved > 0 ? (
        <div className="st-banner" style={{ borderRadius: 8, border: 0 }}>
          <AlertTriangle size={15} />
          <div className="st-banner-body">
            {unsaved} change{unsaved > 1 ? 's aren’t' : ' isn’t'} saved yet, so an admin can’t see {unsaved > 1 ? 'them' : 'it'}.
          </div>
        </div>
      ) : cr.asked ? (
        <>
          <p className="st-ask-done">
            <CheckCircle2 size={16} /> Asked {timeAgo(cr.asked.at)}
          </p>
          <p className="st-muted">The Studio sends no mail, so they see it when they next open it. Is there a hurry? Then send them this:</p>
          <blockquote className="st-ask-message">{message}</blockquote>
        </>
      ) : link ? null : (
        <p className="st-muted">Change something first; there is nothing to publish yet.</p>
      )}
    </Dialog>
  );
}
