/**
 * One place of the film, by itself, as large as the box it stands in: over a page made in Framer. The site's own Film.jsx, with nothing round it.
 * `place`: a scene's name (SCENES in travelling/world.js). `unit`: 0 to 3, for the eight questions.
 *
 * And as a whole slide, for native/code/LivingScene.tsx: `story` gives it the site's own framing, with the place for the words left free, and lets it play from its beginning; `points`: who is in it notices the pointer;
 * `calls`: somebody points at "not affiliated"; `plays`: false stops the time; `tells(t)`: at every picture, how many seconds the lawyer is into what he reads (null: he isn't reading; undefined: there is no film to go by).
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '../../travelling/travelling.css';
import Film from '../../travelling/film/Film.jsx';
import { SCENES, STAGE, shapeStage } from '../../travelling/world.js';
import { arrange } from '../../travelling/captions.js';
import { useLook } from './look.js';
import { prefersReducedMedia } from '../../lib/utils/reducedMedia';

const ALL = [...SCENES.story, ...SCENES.questions];
export default function Scene({ place, unit = 0, still = false, zoom = 1, look, story = false, points = false, calls = false, plays = true, tells = null }) {
  const [another, style] = useLook(look);
  const box = useRef(null);
  const flight = useRef({ lasts: () => 0, pace: 1, hurry: null });
  const [size, setSize] = useState(null);
  const [none, setNone] = useState(false);
  const [lost, setLost] = useState(0);
  useLayoutEffect(() => {
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = box.current;
      if (w && h) setSize((was) => (was && was.w === w && was.h === h ? was : { w, h }));
    };
    fit();
    const looks = new ResizeObserver(fit);
    looks.observe(box.current);
    return () => looks.disconnect();
  }, []);
  useEffect(() => { if (another && size) flight.current.looks?.(box.current); }, [another, !!size]);
  const scene = ALL.includes(place) ? place : ALL[0];
  const rests = still || prefersReducedMedia();
  // As on the site: the stage takes the shape of its box, and is made as large as that in one go.
  let [w, h, scale] = [size?.w, size?.h, 1];
  if (story && size) {
    STAGE.phone = size.w < 600;
    // (Only a phone has the words under it. In any other box that is higher than it is wide they stay beside it, and the floor goes on.)
    scale = shapeStage(size.w, STAGE.phone ? size.h : Math.min(size.h, size.w / 0.96));
    [w, h] = [STAGE.w, Math.max(STAGE.h, Math.round(size.h / scale))];
  }
  const frame = size && (story ? arrange(scene, unit).film : { x: w / 2, y: h / 2, tall: Math.min(h, w / 1.5) * zoom });

  useEffect(() => {
    if (!points || rests) return undefined;
    const onPoint = ({ clientX, clientY, pointerType }) => {
      const canvas = box.current?.querySelector('.trv-film');
      if (pointerType === 'touch' || !canvas) return;
      const at = canvas.getBoundingClientRect();
      flight.current.point = [((clientX - at.left) * canvas.clientWidth) / at.width, ((clientY - at.top) * canvas.clientHeight) / at.height];
    };
    const onAway = () => { flight.current.point = null; };
    window.addEventListener('pointermove', onPoint);
    document.documentElement.addEventListener('pointerleave', onAway);
    return () => { window.removeEventListener('pointermove', onPoint); document.documentElement.removeEventListener('pointerleave', onAway); onAway(); };
  }, [points, rests]);
  useEffect(() => { flight.current.pace = plays ? 1 : 0; }, [plays]);
  // (Asked again at every picture: whoever points at it before there is a film is heard as soon as there is one.)
  const callsRef = useRef(calls);
  callsRef.current = calls;
  useEffect(() => {
    if (!story && !tells) return undefined;
    let [raf, called] = [0, false];
    const goes = () => {
      raf = requestAnimationFrame(goes);
      const { open, picks, prints } = flight.current;
      if (open && callsRef.current !== called) picks?.(scene, (called = callsRef.current) ? 0 : -1);
      if (!open) called = false;
      tells?.(open && !rests ? prints?.(scene) ?? null : undefined);
    };
    goes();
    return () => { cancelAnimationFrame(raf); tells?.(undefined); };
  }, [scene, story, rests, tells]);

  const film = size && !none ? (
    <Film key={lost} scene={scene} unit={unit} begins={false} back={!story} flightRef={flight} next={null} shown still={rests} w={w} h={h} scale={scale} frame={frame} onNone={() => setNone(true)} onLost={() => setLost((n) => (n < 3 ? n + 1 : n))} />
  ) : null;
  return (
    <div ref={box} className="trv nfx-scene" style={style}>
      {story && film ? <div style={{ position: 'absolute', left: '50%', top: 0, width: w, height: h, transformOrigin: '50% 0', transform: `translateX(-50%) scale(${scale})` }}>{film}</div> : film}
    </div>
  );
}
