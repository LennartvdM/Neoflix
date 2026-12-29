#!/usr/bin/env python3
"""Every cut of real people, out of the films as they were filmed (docs-content/.gitbook/assets; read only).
The rules they are made by: travelling/film/REAL-FOOTAGE.md.

    python3 scripts/broll-cut.py [name …]     (from website/)

A cut is a list of stretches of the film, in seconds, one straight after the other, at their own speed. Nothing is done
to the picture but cropping, scaling and (where a room was dark) opening it up. Always from the original, never from an
earlier cut, and without its sound: people talk in some of them.
"""
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
FROM = SITE.parent / 'docs-content/.gitbook/assets'
RUBEN, GOPRO, TOBII = 'Ruben zet bril op.mp4', 'GoPro aangezet op opvangkamer geknipt.mp4', 'opzetten tobii bril.mp4'
DARK = 'eq=gamma=1.65:contrast=1.1:saturation=1.2'  # what the glasses filmed, in a dim room

CUTS = {
    # In the film (travelling/film/broll.js). `crop`: w:h:x:y of the original.
    'broll/glasses': {  # takes them up and puts them on; and the eyes come up. The cut lies where both hands are behind the head, in both.
        'film': RUBEN, 'parts': [(5.75, 8.6), (9.95, 11.6)], 'crop': '720:1080:0:130', 'size': '480:720', 'fps': 30},
    'broll/shows': {  # through the glasses: a colleague comes over and shows the wearer, on a phone, the clip that was just made of it
        'film': TOBII, 'parts': [(45.65, 49.0)], 'crop': '1120:840:300:200', 'size': '720:540', 'fps': 25, 'look': DARK},
    'broll/setup': {  # lets go of the camera, steps back, looks whether it sees him, and goes to the others
        'film': GOPRO, 'parts': [(5.3, 9.9)], 'crop': '1040:546:200:70', 'size': '640:336', 'fps': 30, 'look': 'eq=gamma=1.25:saturation=1.1'},
    # On the page "What do you record?", to be started by hand (travelling/Page.jsx, Clip).
    'clips/gopro': {'film': GOPRO, 'parts': [(0, 12.4)], 'size': '960:540', 'fps': 30, 'crf': 23, 'still': 0.8},
    'clips/glasses-on': {'film': RUBEN, 'parts': [(0, 12.0)], 'size': '540:960', 'fps': 30, 'crf': 23, 'still': 10.6},
    'clips/through-the-glasses': {'film': TOBII, 'parts': [(33.4, 56.0)], 'size': '960:540', 'fps': 25, 'crf': 23, 'look': DARK, 'still': 14.2},
}
OUT = 'format=yuv420p'


def make(name):
    c = CUTS[name]
    steps = ','.join(filter(None, [f"crop={c['crop']}" if 'crop' in c else None, f"scale={c['size']}:flags=lanczos,setsar=1", c.get('look')]))
    graph = ';'.join(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,fps={c['fps']},{steps}[p{i}]" for i, (a, b) in enumerate(c['parts']))
    graph += ';' + ''.join(f'[p{i}]' for i in range(len(c['parts']))) + f"concat=n={len(c['parts'])}:v=1:a=0,{OUT}[v]"
    to = SITE / ('public/travelling' if name.startswith('clips/') else 'public/videos') / name
    to.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', FROM / c['film'], '-filter_complex', graph, '-map', '[v]', '-an', '-map_metadata', '-1',
                    '-c:v', 'libx264', '-preset', 'veryslow', '-crf', str(c.get('crf', 21)), '-g', '30', '-movflags', '+faststart', f'{to}.mp4'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(c.get('still', 1.4)), '-i', f'{to}.mp4', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '84', f'{to}.webp'], check=True)
    return f"{name}: {to.with_suffix('.mp4').stat().st_size // 1024} KB"


with ThreadPoolExecutor(2) as pool:
    print('\n'.join(pool.map(make, sys.argv[1:] or CUTS)))
