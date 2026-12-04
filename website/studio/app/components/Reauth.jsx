/**
 * Reauth.jsx — her sign-in stopped working while she was at work (it ran
 * out after a month away from this device, the 90-day check with Google
 * came due, or the developer changed who can edit).
 *
 * Nothing is thrown away and nothing reloads under her: the Studio stays
 * as it is, saving pauses, and this asks her to sign in again. Drafts are
 * on this device; the trip to Google and back lands on the same page
 * (workspace.js signInAgain). "Not now" leaves the page as it is under a
 * strip that says where things stand.
 */
import React, { useId, useState } from 'react';
import { LockKeyhole, LogIn, HardDriveDownload } from 'lucide-react';
import { useWs, signInAgain, snoozeReauth, showReauth } from '../state/workspace.js';
import { callName } from '../lib/profile.js';
import { Avatar, Button, Dialog } from './ui.jsx';

function useSignedOut() {
  const reauth = useWs((s) => s.reauth);
  const user = useWs((s) => s.user);
  const drafts = useWs((s) => Object.keys(s.drafts).length);
  return { reauth, user, drafts, google: user?.via === 'google' };
}

const kept = (n) => (n ? `Your ${n === 1 ? 'unsaved edit is' : `${n} unsaved edits are`} safe on this device.` : 'Nothing was lost.');

export default function Reauth() {
  const { reauth, user, drafts, google } = useSignedOut();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const id = useId();
  const first = callName(user?.name);
  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      await signInAgain(); // Google: leaves the page. GitHub: back to the front door.
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };
  // "…is no longer on the list of editors": the server's own words matter then.
  const withdrawn = /no longer/i.test(reauth?.message || '');
  return (
    <Dialog open={!!reauth && !reauth.snoozed} onClose={snoozeReauth} labelledBy={id}>
      <div className="st-reauth">
        <span className="st-reauth-face">
          <Avatar user={user} size={60} />
          <span className="st-reauth-lock" aria-hidden="true">
            <LockKeyhole size={13} />
          </span>
        </span>
        <h2 id={id}>{withdrawn ? 'Your access has changed' : `Sign in again to keep going${first ? `, ${first}` : ''}`}</h2>
        <p>
          {withdrawn
            ? reauth.message
            : google
              ? 'The Studio checks in with Google every so often, and it’s that time.'
              : 'GitHub no longer accepts this sign-in — it may have expired or been withdrawn.'}
        </p>
        <p className="st-reauth-kept">
          <HardDriveDownload size={15} />
          <span>
            {kept(drafts)} {google && !withdrawn ? 'You’ll come straight back to this page.' : ''}
          </span>
        </p>
        {error && (
          <p className="st-reauth-kept" data-tone="danger">
            {error}
          </p>
        )}
        <div className="st-reauth-actions">
          <Button variant="primary" size="lg" icon={LogIn} onClick={go} loading={busy} data-autofocus>
            {google ? (first ? `Continue as ${first}` : 'Continue with Google') : 'Sign in again'}
          </Button>
          <Button variant="ghost" size="lg" onClick={snoozeReauth} disabled={busy}>
            Not now
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

/** After "Not now": a strip over the page, so being signed out is never a surprise at the next save. */
export function SignedOutBanner() {
  const { reauth, drafts } = useSignedOut();
  if (!reauth?.snoozed) return null;
  return (
    <div className="st-banner st-signedout" data-tone="info" role="status">
      <LockKeyhole size={15} color="var(--st-info)" />
      <div className="st-banner-body">
        <strong>You’re signed out.</strong> Saving waits until you sign in again. {kept(drafts)}
      </div>
      <Button size="sm" variant="primary" icon={LogIn} onClick={showReauth}>
        Sign in again
      </Button>
    </div>
  );
}
