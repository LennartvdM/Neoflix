/**
 * One place of the film, by itself, as large as the box it stands in: over a page made in Framer. The site's own Film.jsx, with nothing round it.
 * `place`: a scene's name (SCENES in travelling/world.js). `unit`: 0 to 3, for the eight questions.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '../../travelling/travelling.css';
import Film from '../../travelling/film/Film.jsx';
import { SCENES } from '../../travelling/world.js';
import { useLook } from './look.js';
import { prefersReducedMedia } from '../../lib/utils/reducedMedia';

const ALL = [...SCENES.story, ...SCENES.questions];
export default function Scene({ place, unit = 0, still = false, zoom = 1, look }) {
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
  const frame = size && { x: size.w / 2, y: size.h / 2, tall: Math.min(size.h, size.w / 1.5) * zoom };
  return (
    <div ref={box} className="trv nfx-scene" style={style}>
      {size && !none ? (
        <Film key={lost} scene={scene} unit={unit} begins={false} back flightRef={flight} next={null} shown still={still || prefersReducedMedia()} w={size.w} h={size.h} scale={1} frame={frame} onNone={() => setNone(true)} onLost={() => setLost((n) => (n < 3 ? n + 1 : n))} />
      ) : null}
    </div>
  );
}
