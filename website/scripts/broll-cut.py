#!/usr/bin/env python3
"""The cuts of the clips with real people (public/videos/broll/*.mp4), out of the
toolbox's own (docs-content/.gitbook/assets). `setup` is not made here.

As filmed they are long, and most of it is fumbling. What is clean stays sharp
and at its own speed; what lies between goes by in half a second, its pictures
run into each other and out of focus: "the awkward fumbling is also excellent
bleed material for blurs and fades" (the owner).

    python3 scripts/broll-cut.py [name]     (from website/)
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent.parent
FROM = HERE.parent / 'docs-content/.gitbook/assets'
FPS = 30
CUTS = {
    # They take them; and on they are, and the eyes come up. Between those: a strap.
    # In and out it goes in and out of focus as well (KEYS in travelling/film/broll.js, 0.6 s): the cut lies in the
    # middle of what is left, with a good second sharp on either side of it.
    'glasses': {
        'film': 'Ruben zet bril op.mp4', 'size': (360, 640),
        # second of the cut -> second of what was filmed; at every one of these it runs at `speed`
        'cut': [(0, 5.55), (1.6, 7.25), (2.1, 10.3), (4.2, 12.4)], 'speed': 1.0,
        'soft': (1.55, 2.15, 10),  # out of focus from, to; and how far at its worst, in pixels
    },
}


def filmed(t, cut, speed):
    for (a, x), (b, y) in zip(cut, cut[1:]):
        if t <= b:
            break
    d = b - a
    k = min(max((t - a) / d, 0), 1)
    return (2 * k**3 - 3 * k**2 + 1) * x + (k**3 - 2 * k**2 + k) * d * speed + (3 * k**2 - 2 * k**3) * y + (k**3 - k**2) * d * speed


def make(name, film, size, cut, speed, soft, crop=None, grade=None):
    w, h = size
    start, end = cut[0][1] - 0.2, cut[-1][1] + 0.5
    steps = ','.join(filter(None, [f'fps={FPS}', crop, f'scale={w}:{h}:flags=lanczos', grade]))
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(start), '-i', FROM / film, '-t', str(end - start), '-vf', steps, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    seen = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.float32)
    last = len(seen) - 1
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-', '-an', '-vf', 'scale=out_color_matrix=bt709', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '18', '-g', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', HERE / f'public/videos/broll/{name}.mp4'], stdin=subprocess.PIPE)
    for n in range(round(cut[-1][0] * FPS)):
        a, b = ((filmed(k / FPS, cut, speed) - start) * FPS for k in (n, n + 1))
        one = min(round(a), last)
        many = range(one, min(max(round(b), one + 1), last + 1))  # all that goes by while this one is seen
        k = min(max((n / FPS - soft[0]) / (soft[1] - soft[0]), 0), 1)
        blur = float(soft[2] * np.sin(np.pi * k) ** 2)
        image = Image.fromarray(np.clip(seen[list(many)].mean(axis=0) + 0.5, 0, 255).astype(np.uint8))
        enc.stdin.write((image.filter(ImageFilter.GaussianBlur(blur)) if blur > 0.2 else image).tobytes())
    enc.stdin.close()
    assert enc.wait() == 0


for name in sys.argv[1:] or CUTS:
    make(name, **CUTS[name])
