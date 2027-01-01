#!/usr/bin/env python3
"""film-signs.py — where each of the small buttons in the film goes (travelling/reel/signs.js), because the camera is in somebody's hand.

  python3 scripts/film-signs.py <the film> [<folder for a look at it>]      (pip install opencv-python-headless)

Of a thing that was pointed at in one picture it finds, five times a second, where that is in the others: by what is round it, compared with that one picture every time, so nothing adds up. Writes travelling/reel/signs-go.js, and says
for how much of the time it was really seen; in between it goes in a straight line.
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np

site = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
film, look = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else None)
source = open(f'{site}/travelling/reel/signs.js', encoding='utf8').read()
rows = [tuple(float(x) for x in m) for m in re.findall(r"^  \[([\d.]+), ([\d.]+), \[([\d.]+), ([\d.]+), ([\d.]+)\]", source, re.M)]
W, H, STEP, NEAR = 960, 540, 0.2, 0.34  # NEAR: of the width, how far round it things count

def shots(a, b):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', film, '-vf', f'fps={1 / STEP},scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)

def follow(row):
    a, b, at, x, y = row
    sift, match = cv2.SIFT_create(2500, contrastThreshold=0.02), cv2.BFMatcher()
    pick = shots(at, at + STEP * 1.5)[0]
    me = np.float32([[x * W / 100, y * H / 100]])
    k0, d0 = sift.detectAndCompute(cv2.cvtColor(pick, cv2.COLOR_BGR2GRAY), None)
    keep = [n for n, k in enumerate(k0) if np.hypot(k.pt[0] - me[0][0], k.pt[1] - me[0][1]) < NEAR * W]
    k0, d0 = [k0[n] for n in keep], d0[keep]
    frames, seen = shots(a, b + STEP), []
    for n, frame in enumerate(frames):
        k1, d1 = sift.detectAndCompute(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY), None)
        if d1 is None: continue
        good = [p for p, q in (m for m in match.knnMatch(d0, d1, k=2) if len(m) == 2) if p.distance < 0.74 * q.distance]
        if len(good) < 8: continue
        M, inside = cv2.estimateAffinePartial2D(np.float32([k0[m.queryIdx].pt for m in good]), np.float32([k1[m.trainIdx].pt for m in good]), ransacReprojThreshold=7)
        if M is None or inside.sum() < 8 or not 0.6 < np.hypot(M[0][0], M[0][1]) < 1.7: continue
        px, py = (M @ np.array([me[0][0], me[0][1], 1.0]))
        seen.append((n, px / W * 100, py / H * 100))
    if len(seen) < 2: return a, None, frames, 0
    s = np.array(seen)
    whole = np.arange(len(frames))
    way = []
    for c in (1, 2):  # (a wrong one among its neighbours goes; then smoothed)
        v = np.interp(whole, s[:, 0], s[:, c])
        v = np.array([np.median(v[max(0, i - 2):i + 3]) for i in range(len(v))])
        w = np.exp(-0.5 * (np.arange(-4, 5) / 1.5) ** 2)
        v = np.convolve(np.pad(v, 4, mode='edge'), w / w.sum(), mode='valid')
        way.append(np.clip(v, *((5, 95) if c == 1 else (9, 80))))  # (where its thing goes out of the picture it waits at the edge)
    points = [[round(a + i * STEP, 1), round(float(way[0][i]), 1), round(float(way[1][i]), 1)] for i in range(0, len(frames), 2)]
    return a, points, frames, len(seen) / len(frames)

go = {}
with ThreadPoolExecutor(3) as pool:
    for (a, points, frames, share), row in zip(pool.map(follow, rows), rows):
        print(f"{a:6.1f}  seen {share * 100:3.0f} %  " + ('lost' if not points else f"x {min(p[1] for p in points):.0f} to {max(p[1] for p in points):.0f}, y {min(p[2] for p in points):.0f} to {max(p[2] for p in points):.0f}"))
        if not points: continue
        go[f'{a:g}'] = points
        if look:
            strip = []
            for i in np.linspace(0, len(points) - 1, 6).astype(int):
                f = cv2.resize(frames[min(len(frames) - 1, i * 2)], (480, 270)).copy()
                cv2.circle(f, (int(points[i][1] * 4.8), int(points[i][2] * 2.7)), 9, (255, 0, 255), 3)
                cv2.putText(f, f'{points[i][0]}', (4, 20), 0, 0.6, (0, 255, 255), 2); strip.append(f)
            os.makedirs(look, exist_ok=True); cv2.imwrite(f'{look}/{a:06.1f}.png', np.hstack(strip))
with open(f'{site}/travelling/reel/signs-go.js', 'w') as f:
    f.write('/** Made by scripts/film-signs.py, from signs.js and the film: where the thing is that a sign is on. { the second it comes: [[second, x, y]…] } */\nexport default {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, separators=(",", ":"))}' for k, v in go.items()) + ',\n};\n')
