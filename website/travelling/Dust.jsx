import React, { useEffect, useRef } from 'react';

/**
 * Dust: the dashes before they are a track.
 *
 * On the call (the page before you set off) the stage is strewn with
 * short dashes lying every which way, drifting a little: loose. When you
 * set off they fall into line and become the tracks you travel along:
 * what was loose becomes a plan, which is what this material is about
 * (coordination, protocol, everyone on one line). Going back to the call
 * breaks the line up again. (The owner's look at Google's Antigravity
 * sign-in, 2026-12, started this; its pointer effect was only there to
 * explain the idea and is not wanted, so nothing here follows the mouse.)
 *
 * `gathered`  false: loose. true: in line.
 * `targetsFor()`  where the track's dashes are, in stage coordinates:
 *                 [{ x, y, a, len, w, delay }]. Asked at the moment the
 *                 dashes start to gather, and again when they break up,
 *                 so it always matches the tracks on screen.
 * `onDone(gathered)`  called when the dashes are in line, or loose again.
 *
 * It draws on a canvas over the whole stage (1440×900 design units),
 * under the map and the console. Cold colours only.
 */

const W = 1440;
const H = 900;
const MOVE_MS = 760; // one dash, from loose to in line
const SPREAD_MS = 460; // the last dash starts this much after the first

// Accent blue, teal, mint, indigo, periwinkle.
const PALETTE = [
  [59, 91, 219],
  [20, 134, 140],
  [93, 186, 196],
  [28, 28, 110],
  [104, 118, 232],
];
const LINE = [255, 255, 255];

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);

function strew() {
  // A jittered grid: even, without looking ruled.
  const out = [];
  const cols = 38;
  const rows = 24;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      out.push({
        hx: ((c + 0.15 + Math.random() * 0.7) / cols) * W,
        hy: ((r + 0.15 + Math.random() * 0.7) / rows) * H,
        ph: Math.random() * Math.PI * 2,
        sp: 0.0003 + Math.random() * 0.0005,
        a: Math.random() * Math.PI,
        len: 5 + Math.random() * 7,
        al: 0.22 + Math.random() * 0.3,
        rgb: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        t: null, // its place on the track, when it has one
        f: null, // its loose state this frame
      });
    }
  }
  return out;
}

export default function Dust({ gathered, targetsFor, onDone, scale, reduced, className }) {
  const canvasRef = useRef(null);
  const sim = useRef(null);
  const props = useRef({});
  props.current = { targetsFor, onDone, scale, reduced };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const s = {
      dust: strew(),
      mode: gathered ? 'gathered' : 'loose', // loose | gather | gathered | scatter
      t0: 0,
      raf: 0,
      size: 0,
    };
    sim.current = s;

    const loose = (p, now) => {
      const drift = props.current.reduced ? 0 : 1;
      p.f = {
        x: p.hx + Math.sin(now * p.sp + p.ph) * 3 * drift,
        y: p.hy + Math.cos(now * p.sp * 1.3 + p.ph) * 3 * drift,
        a: p.a + Math.sin(now * p.sp * 0.7 + p.ph) * 0.25 * drift,
        len: p.len,
        w: 1.8,
        al: p.al,
        rgb: p.rgb,
      };
      return p.f;
    };

    const fit = () => {
      const dpr = window.devicePixelRatio || 1;
      const k = (props.current.scale || 1) * dpr;
      const size = Math.round(W * k);
      if (size !== s.size) {
        s.size = size;
        canvas.width = Math.round(W * k);
        canvas.height = Math.round(H * k);
      }
      ctx.setTransform(k, 0, 0, k, 0, 0);
    };

    const frame = (now) => {
      s.raf = 0;
      fit();
      ctx.clearRect(0, 0, W, H);
      const el = now - s.t0;
      const all = clamp01(el / (MOVE_MS + SPREAD_MS));
      const settling = s.mode === 'gather' || s.mode === 'scatter';
      ctx.lineCap = 'round';
      for (const p of s.dust) {
        const f = loose(p, now);
        let k = 0;
        if (p.t) {
          if (s.mode === 'gathered') k = 1;
          else if (s.mode === 'gather') k = ease(clamp01((el - p.t.delay) / MOVE_MS));
          else if (s.mode === 'scatter') k = 1 - ease(clamp01((el - (SPREAD_MS - p.t.delay) * 0.6) / MOVE_MS));
        }
        let { x, y, a, len, w, al, rgb } = f;
        if (k > 0) {
          const t = p.t;
          // A dash looks the same either way round: turn the short way.
          const turn = ((((t.a - a) % Math.PI) + Math.PI * 1.5) % Math.PI) - Math.PI / 2;
          x += (t.x - x) * k;
          y += (t.y - y) * k;
          a += turn * k;
          len += (t.len - len) * k;
          w += (t.w - w) * k;
          al += (0.8 - al) * k;
          rgb = mix(rgb, LINE, k);
        } else if (settling && !p.t) {
          // The dashes the track has no place for fade out (and back in).
          al *= s.mode === 'gather' ? 1 - ease(all) : ease(all);
        } else if (s.mode === 'gathered') continue;
        if (al < 0.01) continue;
        const hx = (Math.cos(a) * len) / 2;
        const hy = (Math.sin(a) * len) / 2;
        ctx.strokeStyle = `rgba(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0},${al.toFixed(3)})`;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x - hx, y - hy);
        ctx.lineTo(x + hx, y + hy);
        ctx.stroke();
      }

      if (settling && el >= MOVE_MS + SPREAD_MS) {
        const inLine = s.mode === 'gather';
        s.mode = inLine ? 'gathered' : 'loose';
        if (!inLine) s.dust.forEach((p) => (p.t = null));
        props.current.onDone?.(inLine);
      }
      // In line, the canvas only stands in for the tracks a moment longer.
      if (s.mode === 'gathered' && el > MOVE_MS + SPREAD_MS + 800) return;
      if (props.current.reduced && !settling) return;
      s.raf = requestAnimationFrame(frame);
    };
    s.kick = () => {
      if (!s.raf) s.raf = requestAnimationFrame(frame);
    };

    if (s.mode === 'loose') s.kick();
    return () => {
      cancelAnimationFrame(s.raf);
    };
  }, []);

  useEffect(() => {
    const s = sim.current;
    if (!s) return;
    const want = gathered ? 'gather' : 'scatter';
    if (gathered && (s.mode === 'gather' || s.mode === 'gathered')) return;
    if (!gathered && (s.mode === 'scatter' || s.mode === 'loose')) return;

    const targets = props.current.targetsFor() || [];
    const now = performance.now();
    // Each place on the track takes the nearest loose dash.
    s.dust.forEach((p) => {
      p.t = null;
      if (!p.f) {
        p.f = { x: p.hx, y: p.hy };
      }
    });
    const free = s.dust.slice();
    for (const t of targets) {
      let best = -1;
      let bestD = Infinity;
      for (let i = 0; i < free.length; i += 1) {
        const p = free[i];
        const d = (p.f.x - t.x) ** 2 + (p.f.y - t.y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      if (best < 0) break;
      free[best].t = t;
      free.splice(best, 1);
    }
    s.mode = want;
    s.t0 = now;
    if (props.current.reduced) {
      // No travel: straight to the end state.
      s.t0 = now - MOVE_MS - SPREAD_MS;
    }
    s.kick();
  }, [gathered]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
