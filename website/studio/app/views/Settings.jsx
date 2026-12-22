/**
 * Settings.jsx — per-browser preferences (#/settings).
 *
 * Everything here is stored by state/settings.js in localStorage and
 * applies the moment it changes; none of it touches the website or the
 * repository. Also shows who is signed in and how, lets the admins say
 * who else may (PeoplePanel), and explains the GitBook mirror (CLAUDE.md
 * rule 1) in plain words.
 */
import React, { useId } from 'react';
import {
  Palette, UploadCloud, PenLine, UserRound, RefreshCw, Sun, Moon, Monitor, Laptop, Github, LogOut, AlertTriangle, CheckCircle2,
  ExternalLink, Keyboard, RotateCcw, GitPullRequest, Zap, Mail, PackageOpen,
} from 'lucide-react';
import TopBar from '../components/TopBar.jsx';
import { FIRST_STEPS } from '../../../site.start.js';
import { useSettings, setSetting, settings, applyTheme, DEFAULT_SETTINGS } from '../state/settings.js';
import { mayPublish, useWs } from '../state/workspace.js';
import { useSignOut, useSessionFacts } from '../components/account.jsx';
import { ui } from '../state/ui.js';
import { STUDIO } from '../config.js';
import { Segmented, Toggle, Avatar, Button, Badge, Kbd, modKey, isMac, useAsk, toast } from '../components/ui.jsx';
import PeoplePanel, { RoleLine } from '../components/PeoplePanel.jsx';
import { NewsPanel } from '../components/News.jsx';
import CopyPanel from '../components/CopyPanel.jsx';
import { useGranted } from '../state/mine.js';
import '../styles/commands.css';

const SHIFT = isMac ? '⇧' : 'Shift';

export default function Settings() {
  const s = useSettings((st) => st);
  const kind = useWs((st) => st.kind);
  const granted = useGranted();
  const ask = useAsk();
  const changed = Object.keys(DEFAULT_SETTINGS).some((k) => s[k] !== DEFAULT_SETTINGS[k]);

  return (
    <>
      <TopBar title="Settings" />
      <div className="st-scroll">
        <div className="st-panel-page st-set">
          <div className="st-panel-head">
            <div style={{ flex: 1 }}>
              <h1>Settings</h1>
              <p>Your preferences for the Studio in this browser. Changes apply straight away and never change the website.</p>
            </div>
          </div>

          <Appearance s={s} />
          <Saving s={s} kind={kind} />
          <EditorPrefs s={s} />
          <Account />
          {!granted && (
            <Panel icon={PackageOpen} title="A copy of the site">
              <CopyPanel />
            </Panel>
          )}
          <PeoplePanel />
          <NewsPanel />
          <MirrorInfo />

          <div className="st-set-foot">
            <Button size="sm" variant="ghost" icon={Keyboard} onClick={() => ui.set({ shortcuts: true })}>
              Keyboard shortcuts
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon={RotateCcw}
              disabled={!changed}
              onClick={async () => {
                const ok = await ask.confirm({ title: 'Reset all settings?', message: 'Every preference on this page goes back to how the Studio started out. Your pages are not affected.', confirmLabel: 'Reset' });
                if (!ok) return;
                settings.set({ ...DEFAULT_SETTINGS });
                applyTheme();
                toast('Settings reset');
              }}
            >
              Reset to defaults
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------

function Panel({ icon: Icon, title, children }) {
  const id = useId();
  return (
    <section className="st-card-panel" aria-labelledby={id}>
      <div className="st-card-panel-head">
        <Icon size={15} aria-hidden="true" />
        <h2 id={id}>{title}</h2>
      </div>
      {children}
    </section>
  );
}

/** A setting: what it is and what it does on the left, the control on the right. */
function Row({ label, desc, children, stack, sub, render, inline }) {
  const id = useId();
  const labelId = `${id}-label`;
  const descId = desc ? `${id}-desc` : undefined;
  const control = render ? render({ 'aria-labelledby': labelId, 'aria-describedby': descId }) : children;
  return (
    <div className={`st-set-row${sub ? ' st-set-sub' : ''}`} data-stack={stack || undefined} data-inline={inline || undefined}>
      <div className="st-set-text">
        <div className="st-set-label" id={labelId}>
          {label}
        </div>
        {desc && (
          <div className="st-set-desc" id={descId}>
            {desc}
          </div>
        )}
      </div>
      {control && <div className="st-set-control">{control}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------

function Appearance({ s }) {
  return (
    <Panel icon={Palette} title="Appearance">
      <Row
        label="Theme"
        desc="“System” follows your computer’s light or dark setting."
        render={() => (
          <Segmented
            label="Theme"
            value={s.theme}
            onChange={(v) => {
              setSetting('theme', v);
              applyTheme();
            }}
            options={[
              { value: 'light', label: 'Light', icon: Sun },
              { value: 'dark', label: 'Dark', icon: Moon },
              { value: 'system', label: 'System', icon: Monitor, title: 'Follow your computer’s setting' },
            ]}
          />
        )}
      />
      <Row
        label="Effects"
        desc="“Full” blurs the page behind dialogs and explanations and lets menus and tips glide. “Calm” keeps plain fades — easier on slower computers and on the eyes. Your computer’s “reduce motion” setting always wins."
        render={() => (
          <Segmented
            label="Effects"
            value={s.effects}
            onChange={(v) => {
              setSetting('effects', v);
              applyTheme();
            }}
            options={[
              { value: 'full', label: 'Full' },
              { value: 'calm', label: 'Calm' },
            ]}
          />
        )}
      />
      <Row
        label="Page width"
        desc="How wide the writing area is while you edit. Readers of the website are not affected."
        render={() => (
          <Segmented
            label="Page width"
            value={s.width}
            onChange={(v) => setSetting('width', v)}
            options={[
              { value: 'normal', label: 'Normal' },
              { value: 'wide', label: 'Wide' },
            ]}
          />
        )}
      />
      <Row inline label="Check spelling" desc="Underline misspelled words as you type, using your browser’s dictionary." render={(a) => <Toggle checked={s.spellcheck} onChange={(v) => setSetting('spellcheck', v)} {...a} />} />
      <Row inline label="Page outline" desc="Show “On this page” — the list of a page’s headings — beside the text." render={(a) => <Toggle checked={s.outline} onChange={(v) => setSetting('outline', v)} {...a} />} />
      <Row inline label="Page thumbnails" desc="Rest the mouse on a page in the sidebar to see it, small, as the toolbox shows it. Click the thumbnail to open the page." render={(a) => <Toggle checked={s.peeks} onChange={(v) => setSetting('peeks', v)} {...a} />} />
      {FIRST_STEPS.length > 0 && (
        <Row inline label="First steps" desc="On the overview, until the last one is done." render={(a) => <Toggle checked={s.firstSteps !== false} onChange={(v) => setSetting('firstSteps', v ? 'started' : false)} {...a} />} />
      )}
    </Panel>
  );
}

const INTERVALS = [5, 10, 30, 60, 120, 300];
const secondsLabel = (n) => (n < 60 ? `${n} seconds` : n === 60 ? '1 minute' : `${n / 60} minutes`);

function Saving({ s, kind }) {
  const may = useWs(mayPublish);
  const viaRequests = !may || s.publishMode === 'change-requests';
  const name = useId();
  const fallback = kind === 'local' ? 4 : 30;
  const choices = [
    {
      value: 'change-requests',
      icon: GitPullRequest,
      title: 'Change requests',
      badge: <Badge tone="accent">Recommended</Badge>,
      desc: 'Saving collects your edits in a change request: a draft version of the site. Visitors see nothing new until someone reviews it and presses Merge.',
    },
    {
      value: 'direct',
      icon: Zap,
      title: 'Publish directly',
      desc: `Saving puts your edits straight on the live site${kind === 'github' ? ', which updates a minute or two later' : ''}. Quicker, but there is no review and no preview first.`,
    },
  ];
  return (
    <Panel icon={UploadCloud} title="Saving & publishing">
      {!may && <Row label="An admin puts your work live" desc="What you save waits in a change request, where you can see it, share it and keep changing it. Visitors see it once an admin of this site merges it." />}
      {may && <Row stack label="When you save on the live version" desc="Inside a change request, saving always stays in that change request — this choice is about edits made to the live version.">
        <div className="st-choice-group" role="radiogroup" aria-label="When you save on the live version">
          {choices.map((c) => {
            const Icon = c.icon;
            return (
              <label key={c.value} className="st-choice">
                <input type="radio" name={name} value={c.value} checked={s.publishMode === c.value} onChange={() => setSetting('publishMode', c.value)} />
                <span className="st-choice-dot" aria-hidden="true" />
                <span className="st-choice-body">
                  <span className="st-choice-title">
                    <Icon size={15} aria-hidden="true" /> {c.title} {c.badge}
                  </span>
                  <span className="st-choice-desc">{c.desc}</span>
                </span>
              </label>
            );
          })}
        </div>
      </Row>}
      <Row
        inline
        label="Save automatically"
        desc={
          <>
            <p>
              Saves a little while after you stop typing
              {viaRequests ? '; on the live version, the first automatic save starts a change request for you' : ''}.
            </p>
            <p>Even with this off nothing is lost: unsaved edits are kept in this browser until you save or discard them.</p>
          </>
        }
        render={(a) => <Toggle checked={s.autosave} onChange={(v) => setSetting('autosave', v)} {...a} />}
      />
      {s.autosave && (
        <Row
          sub
          label="Wait before saving"
          desc="How long after your last keystroke."
          render={(a) => (
            <select className="st-select" value={s.autosaveSeconds ?? ''} onChange={(e) => setSetting('autosaveSeconds', e.target.value === '' ? null : Number(e.target.value))} {...a}>
              <option value="">{secondsLabel(fallback)} (default)</option>
              {INTERVALS.filter((n) => n !== fallback).map((n) => (
                <option key={n} value={n}>
                  {secondsLabel(n)}
                </option>
              ))}
            </select>
          )}
        />
      )}
    </Panel>
  );
}

function EditorPrefs({ s }) {
  return (
    <Panel icon={PenLine} title="Editor">
      <Row
        label={
          <>
            Preview beside the editor
            <span className="st-keys-combo" aria-hidden="true">
              <Kbd>{modKey}</Kbd>
              <Kbd>{SHIFT}</Kbd>
              <Kbd>P</Kbd>
            </span>
          </>
        }
        inline
        desc="See the page as visitors will, next to what you are writing."
        render={(a) => <Toggle checked={s.preview === 'split'} onChange={(v) => setSetting('preview', v ? 'split' : 'off')} {...a} />}
      />
    </Panel>
  );
}

function Account() {
  const user = useWs((st) => st.user);
  const kind = useWs((st) => st.kind);
  const repo = useWs((st) => st.repo);
  const live = useWs((st) => st.live);
  const out = useSignOut();
  const facts = useSessionFacts();
  const github = kind === 'github';
  const viaGoogle = github && user?.via === 'google';
  const repoName = repo ? (repo.owner && repo.owner !== 'local' ? `${repo.owner}/${repo.name}` : repo.name) : '—';
  return (
    <Panel icon={UserRound} title="Account">
      <div className="st-set-row">
        <div className="st-set-account st-set-text">
          <Avatar user={user} size={44} />
          <div style={{ minWidth: 0 }}>
            <div className="st-set-account-name st-truncate">{user?.name || user?.login || 'Unknown'}</div>
            <div className="st-small st-muted st-truncate">{!github ? 'Editing on this computer' : viaGoogle ? user?.email : `@${user?.login}`}</div>
          </div>
        </div>
        {github && (
          <div className="st-set-control">
            <Button icon={LogOut} onClick={out}>
              Sign out
            </Button>
          </div>
        )}
      </div>
      <div className="st-set-row">
        <dl className="st-set-facts">
          <dt>Connected</dt>
          <dd>
            {viaGoogle ? (
              <>
                <Mail size={14} aria-hidden="true" /> Google as <strong>{user?.email}</strong>{' '}
                <span className="st-muted">— the site’s server does the GitHub work for you</span>
              </>
            ) : github ? (
              <>
                <Github size={14} aria-hidden="true" /> GitHub as <strong>@{user?.login}</strong>
              </>
            ) : (
              <>
                <Laptop size={14} aria-hidden="true" /> This computer <span className="st-muted">— no sign-in needed</span>
              </>
            )}
          </dd>
          {facts && (
            <>
              <dt>Signed in</dt>
              <dd>
                Since {facts.since}. <span className="st-muted">You stay signed in on this device while you keep coming back{facts.cap ? `; on ${facts.cap} Google is asked once more that it’s you` : ''}.</span>
              </dd>
            </>
          )}
          <RoleLine />
          <dt>Repository</dt>
          <dd>
            {repo?.htmlUrl ? (
              <a href={repo.htmlUrl} target="_blank" rel="noopener noreferrer">
                {repoName} <ExternalLink size={12} style={{ verticalAlign: -1 }} aria-hidden="true" />
              </a>
            ) : (
              repoName
            )}
          </dd>
          <dt>Live version</dt>
          <dd>
            <span className="st-mono">{live || '—'}</span>
            <span className="st-muted">— what {github ? 'visitors to the website see' : 'the website is built from'}</span>
          </dd>
        </dl>
      </div>
    </Panel>
  );
}

function MirrorInfo() {
  const { active, source } = STUDIO.mirror;
  return (
    <Panel icon={RefreshCw} title="About the toolbox sync">
      {active ? (
        <div className="st-set-mirror">
          <span className="st-set-mirror-icon" aria-hidden="true">
            <AlertTriangle size={18} />
          </span>
          <div>
            <p>
              <strong>The toolbox is still copied over from GitBook.</strong> An automatic task in <span className="st-mono">{source}</span> brings GitBook’s version of the toolbox
              into this website. Each time it runs it can replace toolbox pages — so <strong>toolbox edits made here can be overwritten</strong> until it is switched off.
            </p>
            <ul>
              <li>Until then, edit each toolbox page in one place only: here or in GitBook, not both.</li>
              <li>The Home, Neoflix and Publications pages, and search &amp; sharing, are not affected — they only live here.</li>
              <li>
                How to switch it off is described under “GitBook is retired” in <span className="st-mono">STUDIO.md</span>. Once it is retired, the warnings in the Studio go
                away.
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="st-set-mirror" data-off>
          <span className="st-set-mirror-icon" aria-hidden="true">
            <CheckCircle2 size={18} />
          </span>
          <div>
            <p>
              <strong>The GitBook sync is switched off.</strong> The toolbox pages here are the only copy: edits made in the Studio stay, and GitBook is no longer where the
              toolbox comes from.
            </p>
          </div>
        </div>
      )}
    </Panel>
  );
}
