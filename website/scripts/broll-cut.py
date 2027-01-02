#!/usr/bin/env python3
"""Every cut of real people, out of the films as they were filmed (docs-content/.gitbook/assets; read only), and out of the
owner's own shots from the session film, "Neoflix web clips" (2026-12-29; 170 MB, not in here: say where they are with
NEOFLIX_CLIPS=<the folder clips/>). Their colour is final and stays as it is, and nothing comes out of `patient-check-first/`.
The rules they are made by: travelling/film/REAL-FOOTAGE.md.

    python3 scripts/broll-cut.py [name …]     (from website/)

A cut is a list of stretches of the film, in seconds, one straight after the other, at their own speed. Nothing is done
to the picture but cropping, scaling and (where a room was dark) opening it up. Always from the original, never from an
earlier cut, and without its sound: people talk in some of them.
"""
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
FROM = SITE.parent / 'docs-content/.gitbook/assets'
OWNER = Path(os.environ.get('NEOFLIX_CLIPS', 'neoflix-web-clips'))
SESSION = Path(os.environ.get('NEOFLIX_SESSION', 'session.mp4'))  # the whole session film, as it is at SESSION_FILE (system/content/films.js)
RUBEN, GOPRO, TOBII = 'Ruben zet bril op.mp4', 'GoPro aangezet op opvangkamer geknipt.mp4', 'opzetten tobii bril.mp4'
DARK = 'eq=gamma=1.65:contrast=1.1:saturation=1.2'  # what the glasses filmed, in a dim room

CUTS = {
    # In the film (travelling/film/broll.js). `crop`: w:h:x:y of the original.
    'broll/glasses': {  # takes them up and puts them on; and the eyes come up. The cut lies where both hands are behind the head, in both.
        'film': RUBEN, 'parts': [(5.75, 8.6), (9.95, 11.6)], 'size': '480:854', 'fps': 30},
    'broll/notes': {  # a hand that writes, beside the screen with the clips. (Cropped so that nobody's badge can be read.)
        'film': OWNER / '13-desk-reflecting-notes.mp4', 'parts': [(8.7, 12.6)], 'crop': '960:600:480:480', 'size': '800:500', 'fps': 25},
    'broll/points': {  # at the same desk: points at one of them, and the colleague beside him writes it down
        'film': OWNER / '11-desk-pointing-at-clips.mp4', 'parts': [(0, 3.04)], 'size': '896:504', 'fps': 25},
    'broll/plans': {  # writes the next session on the board
        'film': OWNER / '05-whiteboard-sessie-20.mp4', 'parts': [(0.2, 4.2)], 'crop': '1200:860:380:20', 'size': '720:516', 'fps': 25},
    'broll/agreed': {  # at the same board: turns round, smiles, and a thumb up. Out of the session film itself, which dissolves half a second after the thumb: so the last picture stays (`holds`) while it goes
        'film': SESSION, 'parts': [(106.6, 109.4)], 'holds': 1.16, 'crop': '800:573:268:0', 'size': '720:516', 'fps': 25, 'still': 2.7},
    'broll/watch': {  # in a row at the table, and all of them look at the same screen
        'film': OWNER / '16-debrief-opening.mp4', 'parts': [(11.4, 15.6)], 'size': '896:504', 'fps': 25},
    'broll/setup': {  # lets go of the camera, steps back, looks whether it sees him, and goes to the others
        'film': GOPRO, 'parts': [(5.3, 9.9)], 'crop': '1040:546:200:70', 'size': '640:336', 'fps': 30, 'look': 'eq=gamma=1.25:saturation=1.1'},
    # On the page "What do you record?", to be started by hand (travelling/Page.jsx, Clip).
    'clips/gopro': {'film': GOPRO, 'parts': [(0, 12.4)], 'size': '960:540', 'fps': 30, 'crf': 23, 'still': 0.8},
    'clips/glasses-on': {'film': RUBEN, 'parts': [(0, 12.0)], 'size': '540:960', 'fps': 30, 'crf': 23, 'still': 10.6},
    'clips/through-the-glasses': {'film': TOBII, 'parts': [(33.4, 56.0)], 'size': '960:540', 'fps': 25, 'crf': 23, 'look': DARK, 'still': 14.2},
}
# Photographs: the clip, and the second of it. Five on "What does a session look like?"; and `first`, `rules`, `bend` and the last two
# beside what somebody says there, in the film (`film` in travelling/places.js): always the one who says it, while they do.
STILLS = {
    'session/first': ('08-office-colleague-listens', 0.6), 'session/rules': ('16-debrief-opening', 1.6), 'session/asks': ('21-debrief-interruption', 3.2),
    'session/bend': ('23-debrief-catheter-question', 17.6), 'session/form': ('29-debrief-feedback-form', 10.6),  # (here the code on the wall can't be scanned)
    'session/working': ('02-nicu-overhead-selfie', 1.2), 'session/takeaway': ('27-debrief-takeaway', 7.0),
}
OUT = 'format=yuv420p'


def make(name):
    if name in STILLS:
        clip, at = STILLS[name]
        to = SITE / 'public/videos' / f'{name}.webp'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(at), '-i', OWNER / f'{clip}.mp4', '-frames:v', '1', '-vf', 'scale=1200:-2:flags=lanczos', '-c:v', 'libwebp', '-quality', '82', to], check=True)
        return f'{name}: {to.stat().st_size // 1024} KB'
    c = CUTS[name]
    steps = ','.join(filter(None, [f"crop={c['crop']}" if 'crop' in c else None, f"scale={c['size']}:flags=lanczos,setsar=1", c.get('look')]))
    graph = ';'.join(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,fps={c['fps']},{steps}[p{i}]" for i, (a, b) in enumerate(c['parts']))
    graph += ';' + ''.join(f'[p{i}]' for i in range(len(c['parts']))) + f"concat=n={len(c['parts'])}:v=1:a=0,{OUT}" + (f",tpad=stop_mode=clone:stop_duration={c['holds']}" if 'holds' in c else '') + '[v]'
    to = SITE / ('public/travelling' if name.startswith('clips/') else 'public/videos') / name
    to.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', FROM / c['film'], '-filter_complex', graph, '-map', '[v]', '-an', '-map_metadata', '-1',
                    '-c:v', 'libx264', '-preset', 'veryslow', '-crf', str(c.get('crf', 21)), '-g', '30', '-movflags', '+faststart', f'{to}.mp4'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(c.get('still', 1.4)), '-i', f'{to}.mp4', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '84', f'{to}.webp'], check=True)
    return f"{name}: {to.with_suffix('.mp4').stat().st_size // 1024} KB"


with ThreadPoolExecutor(2) as pool:
    print('\n'.join(pool.map(make, sys.argv[1:] or [*CUTS, *STILLS])))
