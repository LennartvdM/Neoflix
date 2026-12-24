#!/usr/bin/env python3
"""The cut of the glasses (public/videos/broll/glasses.mp4), out of the toolbox's
own clip of it (docs-content/.gitbook/assets/Ruben zet bril op.mp4).

As filmed it takes twelve seconds, and most of that is fumbling with a strap.
Two moments of it are clean: up they go; and on they are, and the eyes come up.
Those are sharp and at their own speed. All that lies between goes by in half a
second, the pictures of it run into each other and out of focus: "the awkward
fumbling is also excellent bleed material for blurs and fades" (the owner).

    python3 scripts/broll-glasses.py     (from website/; then broll-soft.sh)
"""
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent.parent
FROM = HERE.parent / 'docs-content/.gitbook/assets/Ruben zet bril op.mp4'
TO = HERE / 'public/videos/broll/glasses.mp4'
W, H, IN, OUT = 360, 640, 30, 30
# second of the cut -> second of what was filmed; at every one of these it runs at SPEED.
CUT = [(0, 6.0), (0.8, 7.2), (1.3, 10.2), (2.7, 11.6)]
SPEED = 1.1
SOFT = (0.6, 1.5, 10)  # out of focus from, to; and how far at its worst, in pixels


def filmed(t):
    for (a, x), (b, y) in zip(CUT, CUT[1:]):
        if t <= b:
            break
    d = b - a
    k = min(max((t - a) / d, 0), 1)
    return (2 * k**3 - 3 * k**2 + 1) * x + (k**3 - 2 * k**2 + k) * d * SPEED + (3 * k**2 - 2 * k**3) * y + (k**3 - k**2) * d * SPEED


raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', FROM, '-vf', f'fps={IN},scale={W}:{H}:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
film = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)
last = len(film) - 1
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(OUT), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '18', '-g', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', TO], stdin=subprocess.PIPE)
for n in range(round(CUT[-1][0] * OUT)):
    a, b = filmed(n / OUT) * IN, filmed((n + 1) / OUT) * IN
    one = min(round(a), last)
    many = range(one, min(max(round(b), one + 1), last + 1))  # all that goes by while this one is seen
    picture = film[list(many)].mean(axis=0) if len(many) else film[last]
    k = min(max((n / OUT - SOFT[0]) / (SOFT[1] - SOFT[0]), 0), 1)
    blur = float(SOFT[2] * np.sin(np.pi * k) ** 2)
    image = Image.fromarray(np.clip(picture + 0.5, 0, 255).astype(np.uint8))
    enc.stdin.write((image.filter(ImageFilter.GaussianBlur(blur)) if blur > 0.2 else image).tobytes())
enc.stdin.close()
raise SystemExit(enc.wait())
