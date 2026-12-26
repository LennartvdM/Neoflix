import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { assetUrl } from '../../lib/utils/assetUrl';
import { AREA, LASTS } from './opening.js';

/**
 * Opening.jsx: the first seconds of the film, before there is a film.
 *
 * The owner, 2026-12-26: "What if appearance animation was a baked transparent video, while the real thing loads under it".
 * So it is: they come into the ring on the floor while the film is still being fetched and built, and that takes over at the
 * second the video is at. (The film knows no chance: at the same second it looks the same.) What it is baked with, and
 * when that has to be done again: scripts/travelling-opening.mjs.
 *
 * `api`: `on()`: is there anything of it to be seen; `comes()`: not yet, but it may be any moment, or it is only just coming up; `time()`: the second it is at; `gives()`: the film is there, it goes.
 * Not every browser can see through a video (Safari paints it a ground): it looks at a corner first, and there it stays away, and the
 * page opens as it did.
 */
const SHOWS = 250; // ms: and this long it takes until it is really to be seen
const AFTER = 1000; // ms: the ring on the floor has been drawn for the most part

export default function Opening({ frame, w, h, light, api, onPlays }) {
  const ref = useRef(null);
  const [is, setIs] = useState('waits'); // 'waits', 'plays', 'gone'
  const isRef = useRef(is);
  const beganRef = useRef(0);
  const turns = (to) => {
    isRef.current = to;
    setIs(to);
  };
  useImperativeHandle(api, () => ({
    on: () => isRef.current === 'plays',
    comes: () => isRef.current === 'waits' || (isRef.current === 'plays' && performance.now() - beganRef.current < SHOWS),
    time: () => Math.min(ref.current?.currentTime ?? 0, LASTS - 1 / 30),
    gives() {
      if (isRef.current === 'gone') return;
      const video = ref.current;
      video?.pause();
      // In the same breath as the film draws them: React would be a moment later, and they would be there twice.
      if (video) video.style.opacity = 0;
      turns('gone');
    },
  }), []);

  useEffect(() => {
    const video = ref.current;
    const from = performance.now();
    let [timer, live] = [0, true];
    const off = () => live && isRef.current === 'waits' && turns('gone');
    const begins = async () => {
      try {
        const corner = Object.assign(document.createElement('canvas'), { width: 2, height: 2 }).getContext('2d', { willReadFrequently: true });
        corner.drawImage(video, 0, 0, 8, 8, 0, 0, 2, 2);
        if (corner.getImageData(0, 0, 1, 1).data[3] > 40) return off();
        await video.play();
        if (!live || isRef.current !== 'waits') return video.pause();
        video.classList.replace('waits', 'plays'); // (at once: React may be a good while later, when there is much to do)
        beganRef.current = performance.now();
        turns('plays');
        onPlays?.();
      } catch {
        off();
      }
    };
    const can = () => { timer ||= setTimeout(begins, Math.max(0, AFTER - (performance.now() - from))); };
    video.addEventListener('canplay', can);
    video.addEventListener('error', off);
    video.muted = true; // (React leaves this one out, and without it it may not begin by itself)
    video.src = assetUrl(`videos/opening/${light ? 'phone' : 'wide'}.webm`);
    return () => {
      live = false;
      clearTimeout(timer);
      video.removeEventListener('canplay', can);
      video.removeEventListener('error', off);
      video.pause();
      video.removeAttribute('src');
      video.load(); // (gives back what it had decoded)
    };
  }, []);

  if (is === 'gone') return null;
  const part = (v, of) => `${(v / of) * 100}%`;
  return (
    <video
      ref={ref}
      className={`trv-opening ${is}`}
      playsInline
      muted
      preload="auto"
      disablePictureInPicture
      tabIndex={-1}
      aria-hidden="true"
      style={{ left: part(frame.x + AREA.left * frame.tall, w), top: part(frame.y + AREA.top * frame.tall, h), width: part((AREA.right - AREA.left) * frame.tall, w), height: part((AREA.foot - AREA.top) * frame.tall, h) }}
    />
  );
}
