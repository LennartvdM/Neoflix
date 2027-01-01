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
 * The video itself is not transparent: above are the colours, below how much of it is there, and `lays` puts the two together on a canvas. (It was,
 * and then the browser does that, and one of them laid what is there a pixel beside its colours: black grains along the one side of everybody and
 * white along the other. The owner, 2026-12-27: "intro slide still has grainy outlines … it's a jarring first impression".)
 *
 * It goes first: public/travelling-start.js asks for it before the page has any code, and the film, which keeps the machine busy for
 * seconds, waits until they have all come in (`begun`: it plays; `calm`: they are there, or it is not going to play).
 *
 * `api`: `on()`: is there anything of it to be seen; `lies(frame)`: where it is now, on its way to another `frame`; `time()`: the second it is at; `gives()`: the film is there, it goes.
 * Where that can't be drawn it stays away, and the page opens as it did.
 */
const AFTER = 400; // ms: the ring on the floor has begun to draw itself
const DEAR = 8; // ms: longer than this a picture ought not to take
const MOST = 4000; // ms: the film waits no longer for it to begin
const VERTEX = 'attribute vec2 p; varying vec2 v; void main() { v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }';
// (`half`: half a point of the video. Neither half looks over the edge into the other. `step`: a quarter of a point of the canvas: there are more in the video, and each has its say. What is nearly nothing is nothing: a video is never quite black.)
const FRAGMENT = `precision mediump float; uniform sampler2D film; uniform vec2 point, step; varying vec2 v;
vec4 at(vec2 o) {
  float y = clamp(v.y + o.y * step.y, point.y, 1.0 - point.y) * 0.5, x = v.x + o.x * step.x;
  float a = clamp((texture2D(film, vec2(x, y)).g - 0.03) / 0.94, 0.0, 1.0);
  return vec4(texture2D(film, vec2(x, 0.5 + y)).rgb * a, a);
}
void main() { gl_FragColor = (at(vec2(1.0, 1.0)) + at(vec2(1.0, -1.0)) + at(vec2(-1.0, 1.0)) + at(vec2(-1.0, -1.0))) / 4.0; }`;
/** Draws what `video` is at on `canvas`, seen through; null if that can't be. */
function lays(canvas, video) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const one = gl.createShader(kind);
    gl.shaderSource(one, text);
    gl.compileShader(one);
    gl.attachShader(program, one);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.uniform2f(gl.getUniformLocation(program, 'point'), 1 / video.videoWidth, 1 / video.videoHeight);
  const step = gl.getUniformLocation(program, 'step');
  return {
    draw() {
      const k = Math.min(window.devicePixelRatio || 1, 2);
      const box = canvas.getBoundingClientRect(); // (as it is seen: the stage is scaled)
      const [w, h] = [Math.min(Math.round(box.width * k), video.videoWidth * 1.5), Math.min(Math.round(box.height * k), video.videoHeight * 0.75)].map(Math.floor);
      if (w && h && (canvas.width !== w || canvas.height !== h)) Object.assign(canvas, { width: w, height: h });
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(step, 0.25 / canvas.width, 0.25 / canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    ends: () => gl.getExtension('WEBGL_lose_context')?.loseContext(), // (gives back what it had)
  };
}

const ENOUGH = 1500; // ms: it has begun to come in, and waits no longer until it can play to its end

/** Where in the stage it lies, as the film has its `frame`. */
const place = (frame, w, h) => {
  const part = (v, of) => `${(v / of) * 100}%`;
  return { left: part(frame.x + AREA.left * frame.tall, w), top: part(frame.y + AREA.top * frame.tall, h), width: part((AREA.right - AREA.left) * frame.tall, w), height: part((AREA.foot - AREA.top) * frame.tall, h) };
};

export default function Opening({ frame, w, h, light, api, begun, calm }) {
  const ref = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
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
    lies(at) { if (ref.current) Object.assign(ref.current.style, place(at, w, h)); },
    gives() {
      if (isRef.current === 'gone') return;
      videoRef.current?.pause();
      // In the same breath as the film draws them: React would be a moment later, and they would be there twice.
      if (ref.current) ref.current.style.opacity = 0;
      turns('gone');
    },
  }), [w, h]);

  useEffect(() => {
    const video = window.__OPENING || document.createElement('video');
    window.__OPENING = null; // (once: whoever comes back to the page gets a new one)
    videoRef.current = video;
    const from = performance.now();
    let [timer, live] = [0, true];
    let [sheet, drawn] = [null, 0];
    // Every picture of it once, and the last one stays.
    const next = () => { drawn = video.requestVideoFrameCallback ? video.requestVideoFrameCallback(draws) : requestAnimationFrame(draws); };
    let [took, turn] = [0, 0];
    const draws = () => {
      if (!live || isRef.current === 'gone') return;
      next();
      // (Where the page itself has to take the pictures out of the video, that stands in the way of the film: once they have all come in, every other one will do.)
      if (took > DEAR && video.currentTime >= IN && (turn += 1) % 2) return;
      const from_ = performance.now();
      sheet.draw();
      took += (performance.now() - from_ - took) * 0.2;
    };
    const off = () => live && isRef.current === 'waits' && turns('gone');
    const begins = async () => {
      try {
        sheet = lays(canvasRef.current, video);
        if (!sheet) return off();
        sheet.draw();
        next();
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
      // (`crossOrigin`: in Framer the files come from another address, and then a picture out of it may only be drawn if it was asked for like this. Without it the opening stayed away there, and everybody waited for the film: framer/live.mjs.)
      Object.assign(video, { crossOrigin: 'anonymous', muted: true, playsInline: true, preload: 'auto' });
      video.src = assetUrl(`videos/opening/${light ? 'phone' : 'wide'}.webm`);
    }
    Object.assign(video, { tabIndex: -1, disablePictureInPicture: true });
    ref.current.prepend(video);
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
      if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(drawn);
      else cancelAnimationFrame(drawn);
      sheet?.ends();
      video.pause();
      video.removeAttribute('src');
      video.load(); // (gives back what it had decoded)
    };
  }, []);

  if (is === 'gone') return null;
  return (
    <div
      ref={ref}
      className={`trv-opening ${is}`}
      aria-hidden="true"
      style={place(frame, w, h)}
    >
      <canvas ref={canvasRef} />
    </div>
  );
}
