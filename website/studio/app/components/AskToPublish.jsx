/**
 * AskToPublish.jsx — what "Merge" is for someone whose work an admin puts
 * live (server/accounts.js): the change request is already where the
 * admins see it, so this gives her a message to send them, with the link.
 * The Studio sends no mail itself.
 */
import React, { useState } from 'react';
import { AlertTriangle, Copy, Save, Send } from 'lucide-react';
import { useWs, save } from '../state/workspace.js';
import { STUDIO } from '../config.js';
import { Button, Dialog, toast } from './ui.jsx';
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
          ) : (
            <Button variant="primary" icon={Copy} onClick={copy}>
              Copy the message
            </Button>
          )}
        </>
      }
    >
      <p style={{ marginTop: 0, color: 'var(--st-text-2)' }}>
        On this site an admin puts your work live. They can already see this change request in their Studio, but nobody is told about it, so let them know when it’s ready. You can keep changing it until then.
      </p>
      {unsaved > 0 ? (
        <div className="st-banner" style={{ borderRadius: 8, border: 0 }}>
          <AlertTriangle size={15} />
          <div className="st-banner-body">
            {unsaved} change{unsaved > 1 ? 's aren’t' : ' isn’t'} saved yet, so an admin can’t see {unsaved > 1 ? 'them' : 'it'}.
          </div>
        </div>
      ) : link ? (
        <blockquote className="st-ask-message">{message}</blockquote>
      ) : (
        <p className="st-muted">Change something first; there is nothing to publish yet.</p>
      )}
    </Dialog>
  );
}
