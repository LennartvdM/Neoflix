import React, { useEffect, useRef, useState } from 'react';

/**
 * The film: one canvas over the whole stage, behind the caption and the
 * glass. It plays the scene it is told to (`scene`, `unit`); `back` says
 * it has been told already: it is there at once.
 * `begins`: this is where the film itself begins.
 *
 * `flightRef` is the clock it shares with the camera (Travelling.jsx,
 * useCamera): `lasts` tells the camera how long the flight is, `pace` how
 * much faster time goes for who is in a hurry.
 *
 * It is loaded when the map is there, not with it. Without WebGL there is
 * no film and `onNone` says so. `still`: one picture per scene, no motion.
 */
const MOST = 2; // device pixels per pixel, at most
export default function Film({ scene, unit, begins, back, next, shown, still, w, h, scale, frame, flightRef, onNone }) {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const [ready, setReady] = useState(false);
  const timeRef = useRef(0);
  const openRef = useRef(true);
  const noneRef = useRef(onNone);
  noneRef.current = onNone;

  useEffect(() => {
    let live = true;
    Promise.all([import('./stage.js'), import('./scenes/index.js')])
      .then(([{ makeStage }, { FILM }]) => {
        if (!live) return;
        stageRef.current = makeStage(canvasRef.current, FILM);
        setReady(true);
      })
      .catch(() => live && noneRef.current());
    return () => {
      live = false;
      stageRef.current?.dispose();
      stageRef.current = null;
    };
  }, []);

  // Asked when a flight begins, before the scene is told to play.
  const lastedRef = useRef(0);
  flightRef.current.lasts = () => {
    const s = ready && shown && !still && stageRef.current;
    lastedRef.current = s ? s.lasts(scene, timeRef.current, back ? 'end' : 'start') : 0;
    return lastedRef.current;
  };

  const { x, y, tall } = frame;
  const ratioRef = useRef(1);
  const fit = () => stageRef.current.size(w, h, Math.min(MOST, scale * (window.devicePixelRatio || 1)) * ratioRef.current, { x, y, tall });
  const fitRef = useRef(fit);
  fitRef.current = fit;

  // Told in the same breath as the camera: the journey begins with the hop.
  useEffect(() => {
    if (!ready) return;
    fit();
    if (still) stageRef.current.still(scene, unit);
    else {
      // A link to an answer: the card gives it at once, so the film is there too.
      const opens = openRef.current && !begins;
      openRef.current = false;
      stageRef.current.go(scene, unit, timeRef.current, back ? 'end' : opens ? 'here' : 'start');
      stageRef.current.draw(timeRef.current);
    }
  }, [ready, scene, unit, still, w, h, scale, x, y, tall]);

  // The scene that is likely next is built while nothing moves.
  useEffect(() => {
    if (!ready || !next) return undefined;
    const timer = setTimeout(() => stageRef.current?.prepare(next), 2600 + lastedRef.current * 1000);
    return () => clearTimeout(timer);
  }, [ready, next]);

  useEffect(() => {
    if (!ready || !shown || still) return undefined;
    let raf = 0;
    let last = 0;
    let slow = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      // Time runs on by what was really there to see: not while the tab was away.
      const step = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      timeRef.current += step * flightRef.current.pace;
      stageRef.current.draw(timeRef.current);
      // A machine that cannot keep up gets fewer pixels, then no shadows.
      slow = Math.max(0, slow + (step > 0.03 ? 1 : -1));
      if (slow > 50) {
        slow = 0;
        if (ratioRef.current > 0.6) {
          ratioRef.current *= 0.75;
          fitRef.current();
        } else stageRef.current.shadows(false);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, shown, still]);

  return <canvas ref={canvasRef} className={`trv-film${ready && shown ? ' shown' : ''}`} aria-hidden="true" />;
}
