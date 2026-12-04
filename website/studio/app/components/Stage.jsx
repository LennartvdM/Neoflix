/**
 * Stage.jsx — what stands behind the Studio's front door: one of the
 * site's own blurred backdrop loops, the wordmark, and the site's tagline.
 * The sign-in card and the "welcome back" card (Arrival) both sit on it,
 * so leaving for Google and coming back look like one place.
 *
 * The backdrop is a still first (4 KB, already on the site), and the loop
 * fades in over it once it can play — never for visitors who asked for
 * less motion or less data, and not in Calm. Which loop is picked once
 * per tab, so the door looks the same before and after the trip to Google.
 */
import React, { useEffect, useRef, useState } from 'react';
import { TAGLINE } from '../../../pages/home/content.js';
import { STUDIO } from '../config.js';
import { calm } from './overlay.jsx';

// The site's backdrop loops (public/videos; CLAUDE.md rule 7 — never re-encoded here).
const LOOPS = ['blurteam', 'blurskills', 'blurperspectives', 'blurcoordination', 'blurfocus', 'blururgency'];
const LOOP_KEY = 'neoflix-studio-stage';

function pickLoop() {
  try {
    const kept = sessionStorage.getItem(LOOP_KEY);
    if (LOOPS.includes(kept)) return kept;
    const pick = LOOPS[Math.floor(Math.random() * LOOPS.length)];
    sessionStorage.setItem(LOOP_KEY, pick);
    return pick;
  } catch {
    return LOOPS[0];
  }
}

const wantsLess = () =>
  calm() ||
  (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) ||
  (typeof navigator !== 'undefined' && navigator.connection?.saveData === true);

function Backdrop() {
  const [loop] = useState(pickLoop);
  const [still] = useState(wantsLess);
  const [playing, setPlaying] = useState(false);
  const video = useRef(null);
  useEffect(() => {
    // Autoplay can be refused (battery saver): the still simply stays.
    video.current?.play?.().catch(() => {});
  }, []);
  return (
    <div className="st-stage-backdrop" aria-hidden="true">
      <img className="st-stage-still" src={`/videos/stills/${loop}.webp`} alt="" decoding="async" />
      {!still && (
        <video
          ref={video}
          className="st-stage-loop"
          data-playing={playing || undefined}
          src={`/videos/${loop}.mp4`}
          poster={`/videos/stills/${loop}.webp`}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          disablePictureInPicture
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
        />
      )}
      <div className="st-stage-veil" />
    </div>
  );
}

/**
 * `state`: 'open' | 'closed' (leaving: it dissolves while the Studio comes
 * up underneath; App.jsx keeps it mounted for that long).
 */
export default function Stage({ state = 'open', children }) {
  const site = STUDIO.siteUrl.replace(/^https?:\/\/(www\.)?/, '');
  return (
    <div className="st-stage" data-state={state}>
      <Backdrop />
      <div className="st-stage-inner">
        <div className="st-stage-brand">
          <span className="st-space-logo" aria-hidden="true">
            N
          </span>
          <span>{STUDIO.name}</span>
        </div>
        <div className="st-stage-claim">
          <p className="st-stage-tagline">{TAGLINE}</p>
          <a className="st-stage-site" href={STUDIO.siteUrl} target="_blank" rel="noopener noreferrer">
            The editor for {site}
          </a>
        </div>
        <div className="st-stage-slot">{children}</div>
      </div>
    </div>
  );
}

/** The Studio's frame, drawn in grey: what an ordinary start (already signed in) shows while it loads. */
export function ShellSkeleton() {
  const rows = [62, 48, 70, 54, 66, 44, 58, 72, 50, 64, 46, 60];
  return (
    <div className="st-app st-shell-skeleton" data-sidebar="open" aria-busy="true" aria-label="Opening the Studio">
      <aside className="st-sidebar">
        <div className="st-space">
          <div className="st-space-logo" aria-hidden="true">
            N
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="st-space-name">{STUDIO.name}</div>
            <div className="st-space-sub">Opening…</div>
          </div>
        </div>
        <div className="st-skeleton" style={{ height: 34, margin: '4px 10px 14px', borderRadius: 8 }} />
        <div style={{ padding: '6px 14px', display: 'grid', gap: 14 }}>
          {rows.map((w, i) => (
            <div key={i} className="st-skeleton" style={{ height: 12, width: `${w}%`, marginLeft: i % 4 ? 18 : 0 }} />
          ))}
        </div>
      </aside>
      <main className="st-main">
        <header className="st-topbar">
          <div className="st-skeleton" style={{ height: 14, width: 120 }} />
          <span className="st-spacer" />
          <div className="st-skeleton" style={{ height: 26, width: 74, borderRadius: 999 }} />
        </header>
        <div className="st-scroll">
          <div className="st-panel-page">
            <div className="st-skeleton" style={{ height: 30, width: 'min(340px, 70%)', marginBottom: 12 }} />
            <div className="st-skeleton" style={{ height: 14, width: 'min(420px, 90%)', marginBottom: 28 }} />
            <div className="st-grid-3" style={{ marginBottom: 20 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} className="st-skeleton" style={{ height: 118, borderRadius: 12 }} />
              ))}
            </div>
            <div className="st-grid-2">
              {[0, 1].map((i) => (
                <div key={i} className="st-skeleton" style={{ height: 112, borderRadius: 12 }} />
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
