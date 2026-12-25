/**
 * A drawing on a page: first a picture of its beginning, and then it plays (director.js). For whoever wants no motion, and
 * without WebGL, it is the picture of the moment that tells it best. The pictures are made by scripts/wider-stills.mjs
 * into public/wider/<page>/: <act>.webp and <act>-start.webp.
 */
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { assetUrl } from '../lib/utils/assetUrl';
import { prefersReducedMedia } from '../lib/utils/reducedMedia';
import { direct } from './director';

const Stage = createContext(null);
const has3D = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
};

/** Around a page: `from` is where its pictures are, `load` brings { small, acts }. */
export function Acts({ from, load, children }) {
  const plays = useMemo(() => !prefersReducedMedia() && has3D(), []);
  const [director, setDirector] = useState(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!plays) return undefined;
    const it = direct(load);
    setDirector(it);
    return () => it.ends();
  }, [plays, load]);
  useEffect(() => director?.pause(paused), [director, paused]);
  return <Stage.Provider value={{ from, plays, director, paused, setPaused }}>{children}</Stage.Provider>;
}

export function Pause() {
  const { plays, paused, setPaused } = useContext(Stage);
  if (!plays) return null;
  return (
    <button type="button" className="wd-pause" aria-pressed={paused} onClick={() => setPaused(!paused)}>
      {paused ? 'Let them move' : 'Stand still'}
    </button>
  );
}

export default function Act({ name, alt, children }) {
  const { from, plays, director } = useContext(Stage);
  const ref = useRef(null);
  const it = useRef(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    if (!director) return undefined;
    it.current = director.add(name, ref.current, () => setDrawn(true));
    return () => it.current.leaves();
  }, [director, name]);
  return (
    <div className="wd-act" onPointerEnter={() => it.current?.points(true)} onPointerLeave={() => it.current?.points(false)}>
      <img src={assetUrl(`/wider/${from}/${name}${plays ? '-start' : ''}.webp`)} alt={alt} width="1100" height="700" style={drawn ? { opacity: 0 } : undefined} />
      {plays ? <canvas ref={ref} aria-hidden="true" /> : null}
      {children}
      {plays ? <button type="button" className="wd-again" aria-label="Play this drawing again" onClick={() => it.current?.again()}>Again</button> : null}
    </div>
  );
}
