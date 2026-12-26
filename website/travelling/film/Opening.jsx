import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { assetUrl } from '../../lib/utils/assetUrl';
import { AREA, IN, LASTS } from './opening.js';

/**
 * Opening.jsx: the first seconds of the film, before there is a film.
 *
 * The owner, 2026-12-26: "What if appearance animation was a baked transparent video, while the real thing loads under it".
 * So it is: they come into the ring on the floor while the film is still being fetched and built, and that takes over at the
 * second the video is at. (The film knows no chance: at the same second it looks the same.) What it is baked with, and
 * when that has to be done again: scripts/travelling-opening.mjs.
 *
 * It goes first: public/travelling-start.js asks for it before the page has any code, and the film, which keeps the machine busy for
 * seconds, waits until they have all come in (`begun`: it plays; `calm`: they are there, or it is not going to play).
 *
 * `api`: `on()`: is there anything of it to be seen; `time()`: the second it is at; `gives()`: the film is there, it goes.
 * Not every browser can see through a video (Safari paints it a ground): it looks at a corner first, and there it stays away, and the
 * page opens as it did.
 */
const AFTER = 400; // ms: the ring on the floor has begun to draw itself
const MOST = 4000; // ms: the film waits no longer for it to begin
const ENOUGH = 1500; // ms: it has begun to come in, and waits no longer until it can play to its end

export default function Opening({ frame, w, h, light, api, begun, calm }) {
  const ref = useRef(null);
  const videoRef = useRef(null);
  const [is, setIs] = useState('waits'); // 'waits', 'plays', 'gone'
  const isRef = useRef(is);
  const turns = (to) => {
    isRef.current = to;
    setIs(to);
    if (to === 'plays') begun();
    else calm();
  };
  useImperativeHandle(api, () => ({
    on: () => isRef.current === 'plays',
    time: () => Math.min(videoRef.current?.currentTime ?? 0, LASTS - 1 / 30),
    gives() {
      if (isRef.current === 'gone') return;
      videoRef.current?.pause();
      // In the same breath as the film draws them: React would be a moment later, and they would be there twice.
      if (ref.current) ref.current.style.opacity = 0;
      turns('gone');
    },
  }), []);

  useEffect(() => {
    const video = window.__OPENING || document.createElement('video');
    window.__OPENING = null; // (once: whoever comes back to the page gets a new one)
    videoRef.current = video;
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
        ref.current?.classList.replace('waits', 'plays'); // (at once: React may be a good while later, when there is much to do)
        turns('plays');
        clearTimeout(late);
        const looks = () => {
          if (!live || isRef.current === 'gone') return;
          if (video.currentTime >= IN) calm();
          else timer = setTimeout(looks, 60);
        };
        looks();
      } catch {
        off();
      }
    };
    const can = () => { timer ||= setTimeout(begins, Math.max(0, AFTER - (performance.now() - from))); };
    const late = setTimeout(calm, MOST);
    let some = 0;
    const comes = () => { some ||= setTimeout(can, ENOUGH); };
    video.addEventListener('canplay', comes);
    video.addEventListener('canplaythrough', can);
    video.addEventListener('error', off);
    if (!video.src) {
      Object.assign(video, { muted: true, playsInline: true, preload: 'auto' });
      video.src = assetUrl(`videos/opening/${light ? 'phone' : 'wide'}.webm`);
    }
    Object.assign(video, { tabIndex: -1, disablePictureInPicture: true });
    ref.current.append(video);
    if (video.error) off();
    else if (video.readyState >= 4) can();
    else if (video.readyState === 3) comes();
    return () => {
      live = false;
      clearTimeout(timer);
      clearTimeout(late);
      clearTimeout(some);
      video.removeEventListener('canplay', comes);
      video.removeEventListener('canplaythrough', can);
      video.removeEventListener('error', off);
      video.pause();
      video.removeAttribute('src');
      video.load(); // (gives back what it had decoded)
    };
  }, []);

  if (is === 'gone') return null;
  const part = (v, of) => `${(v / of) * 100}%`;
  return (
    <div
      ref={ref}
      className={`trv-opening ${is}`}
      aria-hidden="true"
      style={{ left: part(frame.x + AREA.left * frame.tall, w), top: part(frame.y + AREA.top * frame.tall, h), width: part((AREA.right - AREA.left) * frame.tall, w), height: part((AREA.foot - AREA.top) * frame.tall, h) }}
    />
  );
}
