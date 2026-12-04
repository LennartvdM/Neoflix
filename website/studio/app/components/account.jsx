/**
 * account.jsx — the person at the foot of the sidebar: who is signed in,
 * and everything that is about them rather than about the site (theme,
 * shortcuts, the tour, signing out).
 */
import React from 'react';
import { ChevronsUpDown, Settings as SettingsIcon, Keyboard, Compass, LogOut, Sun, Moon, Monitor, Laptop } from 'lucide-react';
import { useWs, ws, signOut } from '../state/workspace.js';
import { useSettings, setSetting } from '../state/settings.js';
import { ui } from '../state/ui.js';
import { go } from '../lib/router.js';
import { loadToken } from '../../core/backends/githubAuth.js';
import { sessionInfo } from '../lib/googleSignIn.js';
import { startTour } from './Welcome.jsx';
import { Avatar, Menu, modKey, useAsk } from './ui.jsx';

const day = (secs) => new Date(secs * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });

/**
 * How this sign-in is doing, for showing: { since, cap } as dates (or
 * null). `cap` is when Google is asked again no matter what.
 */
export function useSessionFacts() {
  const user = useWs((s) => s.user);
  if (user?.via !== 'google') return null;
  const info = sessionInfo(loadToken());
  if (!info?.since) return null;
  return { since: day(info.since), cap: info.cap ? day(info.cap) : null };
}

/** Sign out — asking first only when there is unsaved work to explain. */
export function useSignOut() {
  const ask = useAsk();
  return async () => {
    const n = Object.keys(ws.get().drafts).length;
    if (n) {
      const ok = await ask.confirm({
        title: `Sign out with ${n === 1 ? 'an unsaved edit' : `${n} unsaved edits`}?`,
        message: `${n === 1 ? 'It stays' : 'They stay'} on this device and ${n === 1 ? 'comes' : 'come'} back when you sign in again. Nothing is published by signing out.`,
        confirmLabel: 'Sign out',
      });
      if (!ok) return;
    }
    await signOut();
  };
}

export function AccountChip() {
  const user = useWs((s) => s.user);
  const kind = useWs((s) => s.kind);
  const theme = useSettings((s) => s.theme);
  const out = useSignOut();
  const hosted = kind === 'github';
  const google = user?.via === 'google';
  const how = !hosted ? 'Editing on this computer' : google ? 'Signed in with Google' : 'Signed in with GitHub';
  const themes = [
    ['system', 'Match this device', Monitor],
    ['light', 'Light', Sun],
    ['dark', 'Dark', Moon],
  ];
  return (
    <Menu
      placement="top-start"
      label="Your account"
      trigger={(p) => (
        <button {...p} type="button" className="st-account-chip" data-tour="account" title="Your account, theme and shortcuts">
          <Avatar user={user} size={28} />
          <span className="st-account-who">
            <span className="st-truncate">{user?.name || user?.login}</span>
            <span className="st-small st-muted st-truncate">{how}</span>
          </span>
          <ChevronsUpDown size={14} className="st-account-caret" />
        </button>
      )}
      items={() => [
        {
          render: () => (
            <div className="st-account-card">
              <Avatar user={user} size={40} />
              <div style={{ minWidth: 0 }}>
                <div className="st-account-name st-truncate">{user?.name || user?.login}</div>
                <div className="st-small st-muted st-truncate">
                  {!hosted ? (
                    <>
                      <Laptop size={11} style={{ verticalAlign: -1 }} /> This computer
                    </>
                  ) : google ? (
                    user?.email || how
                  ) : (
                    `@${user?.login}`
                  )}
                </div>
              </div>
            </div>
          ),
        },
        'sep',
        { label: 'Settings', icon: SettingsIcon, onSelect: () => go('settings') },
        { label: 'Keyboard shortcuts', icon: Keyboard, shortcut: `${modKey} /`, onSelect: () => ui.set({ shortcuts: true }) },
        hosted && { label: 'Show me around', icon: Compass, desc: 'A one-minute tour', onSelect: startTour },
        'sep',
        { heading: 'Appearance' },
        ...themes.map(([value, label, icon]) => ({ label, icon, checked: theme === value, onSelect: () => setSetting('theme', value) })),
        hosted && 'sep',
        hosted && { label: 'Sign out', icon: LogOut, onSelect: out },
      ]}
    />
  );
}
