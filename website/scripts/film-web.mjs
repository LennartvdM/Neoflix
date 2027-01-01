#!/usr/bin/env node
/**
 * film-web.mjs — the session film, made ready for the site, from the finished film as it comes out of the edit.
 *
 *   node scripts/film-web.mjs <the film> <folder> [--crf 21] [--ready]
 *
 * Gives three files in the folder:
 *   session.mp4        for the site (goes to the film's own address, SESSION_FILE in system/content/films.js): 1280 wide at most, and a whole picture at the start
 *                      of every chapter and every line that is said, so a press on a quote has it there at once; what it needs to begin stands at the front
 *   session-small.mp4  for the preview, which takes no files over 32 MB
 *   sheet.webp         a small picture for every four seconds, in one file: for the line under the film and the list of chapters (goes to public/videos/session/)
 * --ready: the film was made for the web already (as the one of 2027-01-01): only the other two.
 * It measures how far the film for the site is from what went in (CLAUDE.md, rule 7), and says what to put in films.js.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { LINES } from '../system/content/session-film.js';
import { LENGTH, STRETCHES } from '../travelling/reel/moments.js';

const [from, to] = process.argv.slice(2).filter((x, n, all) => !x.startsWith('--') && !all[n - 1]?.startsWith('--'));
if (!from || !to) { console.error('node scripts/film-web.mjs <the film> <folder> [--crf 21]'); process.exit(2); }
const crf = process.argv.includes('--crf') ? process.argv[process.argv.indexOf('--crf') + 1] : '21';
mkdirSync(to, { recursive: true });
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'pipe', 'inherit'] });
const facts = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration', '-of', 'json', from]));
const [long, picture, sound] = [Number(facts.format.duration), ...['video', 'audio'].map((type) => facts.streams.find((s) => s.codec_type === type))];
console.log(`In: ${picture.width} × ${picture.height}, ${long.toFixed(1)} s, ${sound ? 'with' : 'WITHOUT'} sound`);
if (Math.abs(long - LENGTH) > 1.5) console.log(`! The site counts on ${LENGTH} s. Is this another cut? Then the seconds in session-film.js and moments.js have to be looked at again.`);

// A quote begins .35 s before its line (Reel.jsx).
const whole = [...new Set([...STRETCHES.map((x) => x.at), ...LINES.map((x) => Math.max(0, x.t - 0.35))])].sort((a, b) => a - b).map((t) => t.toFixed(2)).join(',');
const plays = ['-pix_fmt', 'yuv420p', '-force_key_frames', whole, '-movflags', '+faststart', '-c:a', 'aac'];
const [web, small, sheet] = ['session.mp4', 'session-small.mp4', 'sheet.webp'].map((name) => join(to, name));
const size = "scale='min(1280,iw)':-2:flags=lanczos";
const ready = process.argv.includes('--ready');
if (!ready) ffmpeg('-i', from, '-vf', size, '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-maxrate', '4M', '-bufsize', '8M', ...plays, '-b:a', '128k', web);
ffmpeg('-i', from, '-vf', 'scale=640:-2:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-maxrate', '420k', '-bufsize', '1200k', ...plays, '-b:a', '64k', small);
const [every, across] = [4, 10];
const down = Math.ceil(long / every / across);
ffmpeg('-i', from, '-vf', `select='isnan(prev_selected_t)+gte(t-prev_selected_t,${every - 0.001})',scale=192:108:force_original_aspect_ratio=increase,crop=192:108,tile=${across}x${down}`, '-frames:v', '1', '-vsync', '0', '-c:v', 'libwebp', '-quality', '74', sheet);

const mb = (file) => `${(statSync(file).size / 1e6).toFixed(1)} MB`;
if (!ready) {
  const alike = execFileSync('sh', ['-c', 'ffmpeg -hide_banner -i "$1" -i "$2" -lavfi "[1:v]$3[b];[0:v][b]ssim" -t 60 -f null - 2>&1 | grep -o "All:[0-9.]*"', 'sh', web, from, size]).toString().trim();
  console.log(`${web}: ${mb(web)} (${((statSync(web).size * 8) / long / 1e6).toFixed(2)} Mbit/s; the first minute against what went in: SSIM ${alike})`);
}
console.log(`${small}: ${mb(small)}${statSync(small).size > 32e6 ? '  ! too large for the preview' : ''}`);
console.log(`${sheet}: ${mb(sheet)}`);
console.log(`\nIn system/content/films.js:\n  SESSION_SHEET = { file: 'videos/session/sheet.webp', every: ${every}, across: ${across}, down: ${down} }`);
