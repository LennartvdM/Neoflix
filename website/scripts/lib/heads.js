/**
 * heads.js — what is in whose head, in a scene as it stands. See travelling-heads.mjs, which runs it in a browser.
 *
 *   const { look } = heads({ THREE, HEAD });
 *   look(scene, camera, w, h, { full }) → [{ id, deep, px, shows, at }]     deep: 0 at the skin, 1 at its middle; px: how large the seam that shows is;
 *                                          `clip`: the part of the picture that is shown (-1 to 1: left, foot, right, top)
 *                                          shows: how much of it (null: not asked, `full` false); at: where
 */
const BLOCK = 24; // triangles at a time
const SKIN = 1.07; // a cap lies this far round a head: there the seam is
const LEAST = 0.07; // less deep than that is touching

export function heads({ THREE, HEAD }) {
  const shapes = new WeakMap();
  const infos = new WeakMap();
  /** The triangles of a shape, in blocks with a box round each. */
  const shapeOf = (g) => {
    const { position, string } = g.attributes; const morph = g.morphAttributes.position?.[0];
    let s = shapes.get(g);
    if (s && s.version === position.version && s.of === position) return s;
    const count = g.index ? g.index.count : position.count;
    const [idx, boxes] = [[], []];
    for (let i = 0; i + 2 < count; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => (g.index ? g.index.getX(i + k) : i + k));
      if (string && string.getZ(a) >= 1.9) continue; // (drawn by the shader: ties.js)
      idx.push(a, b, c);
    }
    const p = new Float32Array(position.count * 3); for (let i = 0; i < position.count; i += 1) { p[i * 3] = position.getX(i); p[i * 3 + 1] = position.getY(i); p[i * 3 + 2] = position.getZ(i); }
    const q = morph ? Float32Array.from(morph.array) : null;
    for (let i = 0; i < idx.length; i += BLOCK * 3) {
      const b = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9];
      for (let j = i; j < Math.min(i + BLOCK * 3, idx.length); j += 1) for (const from of q ? [p, q] : [p]) for (let d = 0; d < 3; d += 1) { const v = from[idx[j] * 3 + d]; if (v < b[d]) b[d] = v; if (v > b[d + 3]) b[d + 3] = v; }
      boxes.push(...b);
    }
    s = { version: position.version, of: position, p, q, now: p, idx: Uint32Array.from(idx), boxes: Float32Array.from(boxes) };
    shapes.set(g, s);
    return s;
  };
  /** The same as it is now: some are between two shapes (`open` in changed-bits.js). */
  const shaped = (o) => {
    if (o.s) return o.s;
    const s = shapeOf(o.m.geometry);
    if (s.q) { const k = o.m.morphTargetInfluences?.[0] ?? 0; if (s.k !== k) { s.k = k; s.now = s.p.map((a, j) => a + (s.q[j] - a) * k); } }
    return (o.s = s);
  };
  const holdsHead = new WeakMap();
  const isHead = (m) => m.name === 'head' || m.userData.head || (m.geometry.type === 'SphereGeometry' && Math.abs(m.geometry.parameters.radius - HEAD.r) < 1e-4);
  /** A group with people in it is a place, not a thing. */
  const place = (g) => { if (!g || g.isScene || g.userData.scene) return true; if (!holdsHead.has(g)) { let any = false; g.traverse((x) => (any ||= x !== g && x.isMesh && isHead(x))); holdsHead.set(g, any); } return holdsHead.get(g); };
  const title = (o) => { const path = []; for (let x = o; x && !x.isScene; x = x.parent) { if (x.userData.scene) { path.unshift(x.userData.scene); break; } path.unshift(`${x.name && !/^hand|^head$|^body$/.test(x.name) ? `${x.name} ` : ''}#${x.parent ? x.parent.children.indexOf(x) : 0}`); } return path.join(' '); };
  /** What does not change of a mesh: whose it is, what it is called. */
  const infoOf = (m) => {
    let i = infos.get(m);
    if (i && i.parent === m.parent) return i;
    const head = isHead(m); let on = null; // the head it hangs from
    if (!head) for (let x = m.parent; x; x = x.parent) if (x.isMesh && isHead(x)) { on = x; break; }
    // Whose: the nearest group that has a head of its own.
    let who = null; for (let x = m; x && !x.userData?.scene; x = x.parent) if (x.name === 'person' || x.userData.figure) { who = x; break; }
    let root = m; while (!place(root.parent)) root = root.parent;
    const part = head ? 'head' : m.name || '';
    i = { parent: m.parent, head, on, who, root, name: head ? `${title(m.parent.name === '' && m.parent.parent?.name === 'person' ? m.parent.parent : who ?? m)} head` : on ? null : who && (part.startsWith('hand') || part === 'body') ? `${title(who)} ${part}` : title(root) };
    infos.set(m, i);
    return i;
  };
  const solid = (m) => { const a = m.material; if (Array.isArray(a)) return true; if (a.uniforms?.melt) return a.uniforms.melt.value < 0.5 && !!m.geometry.parameters?.width; /* a recording (`pane`) */ return a.visible !== false && !a.isShadowMaterial && a.colorWrite !== false && !(a.transparent && (a.opacity < 0.5 || a.isShaderMaterial || a.depthWrite === false)); };

  /** The picture of a recording: a sheet that dissolves, and of which only so much is there as its screen is large (headcam.js). It hides, and is in nobody. */
  const pane = (m) => m.material.uniforms?.melt;
  const cutOff = (m, x, y) => { const { halfOf: h, mid, all } = m.material.uniforms; const { width: w, height: t } = m.geometry.parameters; return !!h && !!mid && !(all?.value > 0.5) && (Math.abs(x / w + 0.5 - mid.value.x) > h.value.x || Math.abs(y / t + 0.5 - mid.value.y) > h.value.y); };

  const [inv, M, N, W] = Array.from({ length: 4 }, () => new THREE.Matrix4());
  const [eye, v, ray] = Array.from({ length: 3 }, () => new THREE.Vector3());
  const size = (m) => m.getMaxScaleOnAxis();
  /** The point of triangle a b c nearest to 0, 0, 0 (Ericson). */
  const near = [0, 0, 0];
  const t = new Float64Array(9);
  const nearest = (ax, ay, az, bx, by, bz, cx, cy, cz) => {
    const ux = bx - ax, uy = by - ay, uz = bz - az, wx = cx - ax, wy = cy - ay, wz = cz - az;
    const d1 = -(ux * ax + uy * ay + uz * az), d2 = -(wx * ax + wy * ay + wz * az);
    const set = (x, y, z) => { near[0] = x; near[1] = y; near[2] = z; return x * x + y * y + z * z; };
    if (d1 <= 0 && d2 <= 0) return set(ax, ay, az);
    const d3 = -(ux * bx + uy * by + uz * bz), d4 = -(wx * bx + wy * by + wz * bz);
    if (d3 >= 0 && d4 <= d3) return set(bx, by, bz);
    const vc = d1 * d4 - d3 * d2;
    if (vc <= 0 && d1 >= 0 && d3 <= 0) { const k = d1 / (d1 - d3); return set(ax + ux * k, ay + uy * k, az + uz * k); }
    const d5 = -(ux * cx + uy * cy + uz * cz), d6 = -(wx * cx + wy * cy + wz * cz);
    if (d6 >= 0 && d5 <= d6) return set(cx, cy, cz);
    const vb = d5 * d2 - d1 * d6;
    if (vb <= 0 && d2 >= 0 && d6 <= 0) { const k = d2 / (d2 - d6); return set(ax + wx * k, ay + wy * k, az + wz * k); }
    const va = d3 * d6 - d5 * d4;
    if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const k = (d4 - d3) / (d4 - d3 + (d5 - d6)); return set(bx + (cx - bx) * k, by + (cy - by) * k, bz + (cz - bz) * k); }
    const n = va + vb + vc; if (Math.abs(n) < 1e-20) return set(ax, ay, az);
    const [k, l] = [vb / n, vc / n]; return set(ax + ux * k + wx * l, ay + uy * k + wy * l, az + uz * k + wz * l);
  };
  const cut = (m, x, y, z) => m.material.clippingPlanes?.some((p) => p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < 0);
  const clippedBy = (o, x, y, z) => cut(o.m, x, y, z);

  /** Round the very same point as that head, itself or what it is part of (hair): then it belongs to it. */
  const same = (e, b) => Math.hypot(e[12] - b.ox, e[13] - b.oy, e[14] - b.oz) < 0.02 * b.r;
  const worn = (o, b) => !o.i.head && (same(o.world.elements, b) || (o.n < 0 && !!o.m.parent && same(o.m.parent.matrixWorld.elements, b)));

  function look(scene, camera, w, h, { full = true, count = null, clip = [-1, -1, 1, 1] } = {}) {
    const [balls, things] = [[], []];
    eye.setFromMatrixPosition(camera.matrixWorld);
    const high = (h / 2) * camera.projectionMatrix.elements[5]; // px of 1, at 1 away
    const each = (m, world, n) => {
      const i = infoOf(m); const big = size(world); if (big < 0.02) return;
      const g = m.geometry; if (!g.boundingSphere || g.userData.roundOf !== g.attributes.position.version) { g.computeBoundingSphere(); g.userData.roundOf = g.attributes.position.version; } const round = g.boundingSphere; if (!(round.radius > 0)) return;
      const e = world.elements; v.copy(round.center).applyMatrix4(world);
      const o = { m, i, world, n, x: v.x, y: v.y, z: v.z, r: round.radius * big, ox: e[12], oy: e[13], oz: e[14] };
      things.push(o);
      if (!i.head) return;
      const r = HEAD.r * big; v.set(e[12], e[13], e[14]); const far = v.distanceTo(eye); v.project(camera);
      const px = (high * r) / far;
      if (v.z > 1 || px < 5 || v.x < clip[0] - (px * 2) / w || v.x > clip[2] + (px * 2) / w || v.y < clip[1] - (px * 2) / h || v.y > clip[3] + (px * 2) / h || clippedBy(o, e[12], e[13], e[14])) return;
      balls.push({ ...o, r, px });
    };
    const walk = (o) => {
      if (!o.visible) return;
      if (o.isMesh && !o.isSkinnedMesh && o.layers.mask && o.geometry.attributes.position && solid(o)) {
        if (o.isInstancedMesh) for (let n = 0; n < o.count; n += 1) { const world = new THREE.Matrix4(); o.getMatrixAt(n, world); each(o, world.premultiply(o.matrixWorld), n); }
        else each(o, o.matrixWorld, -1);
      }
      for (const x of o.children) walk(x);
    };
    walk(scene);
    count?.(balls.length);
    const out = new Map(); let between = [];
    const nameOf = (o) => `${o.i.name ?? infoOf(o.i.on).name}${o.n >= 0 ? `/${o.n}` : ''}`;
    for (const b of balls) {
      inv.copy(b.world).invert(); const bs = b.r * SKIN;
      for (const o of things) {
        if (o.m === b.m && o.n === b.n) continue;
        const gx = o.x - b.ox, gy = o.y - b.oy, gz = o.z - b.oz, gr = o.r + bs; if (gx * gx + gy * gy + gz * gz > gr * gr) continue;
        if (o.i.on === b.m || pane(o.m)) continue; // it hangs from it
        if (worn(o, b)) continue; // round the very same point: worn
        const mine = o.i.who && o.i.who === b.i.who;
        if (mine && (o.m.name === 'body' || o.m.userData.trunk)) continue;
        if (o.i.head && o.m.id * 1e4 + o.n < b.m.id * 1e4 + b.n && balls.some((x) => x.m === o.m && x.n === o.n)) continue; // the two of them once
        // From its own measure into the head's.
        M.multiplyMatrices(inv, o.world); N.copy(M).invert(); const e = M.elements; const f = N.elements; const R = HEAD.r;
        const [lx, ly, lz] = [f[12], f[13], f[14]]; const reach = SKIN * R; const [rx, ry, rz] = [reach * Math.hypot(f[0], f[4], f[8]), reach * Math.hypot(f[1], f[5], f[9]), reach * Math.hypot(f[2], f[6], f[10])];
        const { boxes, idx, now } = shaped(o); let best = R * R; let where = null; const seam = []; let inside = 0; let outside = 0;
        for (let k = 0; k * 6 < boxes.length; k += 1) {
          const j = k * 6; if (boxes[j] > lx + rx || boxes[j + 3] < lx - rx || boxes[j + 1] > ly + ry || boxes[j + 4] < ly - ry || boxes[j + 2] > lz + rz || boxes[j + 5] < lz - rz) { outside += 1; continue; }
          for (let i = k * BLOCK * 3; i < Math.min((k + 1) * BLOCK * 3, idx.length); i += 3) {
            for (let d = 0; d < 3; d += 1) { const q = idx[i + d] * 3; const x = now[q], y = now[q + 1], z = now[q + 2]; t[d * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; t[d * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; t[d * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
            if ((t[0] > reach && t[3] > reach && t[6] > reach) || (t[0] < -reach && t[3] < -reach && t[6] < -reach) || (t[1] > reach && t[4] > reach && t[7] > reach) || (t[1] < -reach && t[4] < -reach && t[7] < -reach) || (t[2] > reach && t[5] > reach && t[8] > reach) || (t[2] < -reach && t[5] < -reach && t[8] < -reach)) { outside += 1; continue; }
            const d2 = nearest(t[0], t[1], t[2], t[3], t[4], t[5], t[6], t[7], t[8]); if (d2 >= reach * reach) { outside += 1; continue; }
            // (Its own body, where it is one with what they hold: from below is the neck. The same in a crowd.)
            const neck = near[1] < -0.5 * Math.sqrt(d2) && (mine || o.m.geometry.type === 'LatheGeometry' && Math.hypot(o.ox - b.ox, o.oz - b.oz) < 0.35 * b.r / HEAD.r);
            if (neck) continue;
            const [nx, ny, nz] = near;
            if (o.m.material.clippingPlanes?.length) { v.set(nx, ny, nz).applyMatrix4(b.world); if (clippedBy(o, v.x, v.y, v.z)) continue; }
            if (d2 < best) { best = d2; where = [nx, ny, nz]; }
            inside += 1;
            if (!full || seam.length > 400) continue;
            for (let a = 0; a < 3; a += 1) { // where its edges come through the skin
              const [p, q] = [a * 3, ((a + 1) % 3) * 3]; const [dx, dy, dz] = [t[q] - t[p], t[q + 1] - t[p + 1], t[q + 2] - t[p + 2]];
              const A = dx * dx + dy * dy + dz * dz, B = t[p] * dx + t[p + 1] * dy + t[p + 2] * dz, C = t[p] ** 2 + t[p + 1] ** 2 + t[p + 2] ** 2 - reach * reach; const D = B * B - A * C; if (D <= 0 || A < 1e-12) continue;
              for (const s of [-1, 1]) { const u = (-B + s * Math.sqrt(D)) / A; if (u >= 0 && u <= 1) seam.push([t[p] + dx * u, t[p + 1] + dy * u, t[p + 2] + dz * u]); }
            }
            // And of a large flat side the round it leaves in the skin.
            const [ux, uy, uz, wx, wy, wz] = [t[3] - t[0], t[4] - t[1], t[5] - t[2], t[6] - t[0], t[7] - t[1], t[8] - t[2]]; let [mx, my, mz] = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]; const l = Math.hypot(mx, my, mz); if (l < 0.02 * R * R) continue; mx /= l; my /= l; mz /= l;
            const off = mx * t[0] + my * t[1] + mz * t[2]; const rr = Math.sqrt(Math.max(reach * reach - off * off, 0)); const s1 = Math.abs(my) < 0.9 ? [mz, 0, -mx] : [0, -mz, my]; const l1 = Math.hypot(...s1); s1.forEach((_, d) => (s1[d] /= l1)); const s2 = [my * s1[2] - mz * s1[1], mz * s1[0] - mx * s1[2], mx * s1[1] - my * s1[0]];
            for (let a = 0; a < 24; a += 1) { const [co, si] = [Math.cos(a * 0.2618) * rr, Math.sin(a * 0.2618) * rr]; const P = [0, 1, 2].map((d) => [mx, my, mz][d] * off + s1[d] * co + s2[d] * si); const r = [P[0] - t[0], P[1] - t[1], P[2] - t[2]]; const uu = ux * ux + uy * uy + uz * uz, uw = ux * wx + uy * wy + uz * wz, ww = wx * wx + wy * wy + wz * wz, ru = r[0] * ux + r[1] * uy + r[2] * uz, rw = r[0] * wx + r[1] * wy + r[2] * wz, den = uu * ww - uw * uw; const [g1, g2] = [(ww * ru - uw * rw) / den, (uu * rw - uw * ru) / den]; if (g1 >= 0 && g2 >= 0 && g1 + g2 <= 1) seam.push(P); }
          }
        }
        const deep = 1 - Math.sqrt(best) / R; if (!where || deep < LEAST) continue;
        let id = nameOf(b); const other = nameOf(o); id = o.i.head || o.i.on ? [id, other].sort().join(' × ') : `${id} × ${other}`;
        if (mine && !/hand/.test(o.m.name)) id += ' (own)';
        let [shows, px] = [null, 0]; let world = null;
        if (full) ({ shows, px } = seen(seam, b, o, inside && !outside ? b.px * Math.min(1, o.r / b.r) * 2 : 0));
        v.set(...where).applyMatrix4(b.world); world = [v.x, v.y, v.z].map((x) => Math.round(x * 100) / 100);
        const had = out.get(id); if (had) { had.deep = Math.max(had.deep, deep); if (full && px * shows > had.px * had.shows) Object.assign(had, { px, shows, at: world }); } else out.set(id, { id, deep, px, shows, at: world });
      }
    }
    /** Of the seam: how much of it the eye sees, and how large that is. `whole`: the thing is all inside (then there is none, and it is just gone). */
    function seen(seam, b, o, whole) {
      // Who can be in between at all.
      const [tx, ty, tz] = [eye.x - b.ox, eye.y - b.oy, eye.z - b.oz]; const away = Math.sqrt(tx * tx + ty * ty + tz * tz);
      between = b.between ??= things.filter((q) => {
        if ((q.m === b.m && q.n === b.n) || q.i.on === b.m || (worn(q, b))) return false;
        const [mx, my, mz] = [q.x - b.ox, q.y - b.oy, q.z - b.oz]; const along = (mx * tx + my * ty + mz * tz) / away; const wide = q.r + b.r * 1.2;
        return along > -wide && along < away + wide && mx * mx + my * my + mz * mz - along * along < wide * wide;
      });
      if (!seam.length) {
        if (!whole) return { shows: 0, px: 0 };
        v.set(eye.x - b.ox, eye.y - b.oy, eye.z - b.oz).setLength(b.r * SKIN);
        return hidden(b.ox + v.x, b.oy + v.y, b.oz + v.z, b) ? { shows: 0, px: 0 } : { shows: 1, px: whole };
      }
      const some = seam.length > 40 ? Array.from({ length: 40 }, (_, i) => seam[Math.floor((i * seam.length) / 40)]) : seam;
      let n = 0; const box = [9e9, 9e9, -9e9, -9e9];
      for (const p of some) {
        v.set(...p).applyMatrix4(b.world); const [x, y, z] = [v.x, v.y, v.z];
        const [ex, ey, ez] = [eye.x - x, eye.y - y, eye.z - z];
        if ((x - b.ox) * ex + (y - b.oy) * ey + (z - b.oz) * ez < 0) continue; // on the far side of the head itself
        if (hidden(x, y, z, b)) continue;
        v.project(camera); if (v.x < clip[0] || v.x > clip[2] || v.y < clip[1] || v.y > clip[3]) continue;
        n += 1; const [sx, sy] = [(v.x * w) / 2, (v.y * h) / 2]; box[0] = Math.min(box[0], sx); box[1] = Math.min(box[1], sy); box[2] = Math.max(box[2], sx); box[3] = Math.max(box[3], sy);
      }
      return n ? { shows: n / some.length, px: Math.max(Math.hypot(box[2] - box[0], box[3] - box[1]), 3) } : { shows: 0, px: 0 };
    }
    function hidden(x, y, z, b) {
      ray.set(eye.x - x, eye.y - y, eye.z - z); const far = ray.length(); ray.divideScalar(far); const [dx, dy, dz] = [ray.x, ray.y, ray.z];
      for (const q of between) {
        const mx = q.x - x, my = q.y - y, mz = q.z - z; const along = mx * dx + my * dy + mz * dz; if (along < -q.r || along > far + q.r) continue;
        if (mx * mx + my * my + mz * mz - along * along > q.r * q.r) continue;
        const f = (q.back ??= W.copy(q.world).invert().elements.slice()); const a = [x + dx * 0.02, y + dy * 0.02, z + dz * 0.02];
        const O = [0, 1, 2].map((d) => f[d] * a[0] + f[d + 4] * a[1] + f[d + 8] * a[2] + f[d + 12]); const D = [0, 1, 2].map((d) => f[d] * dx + f[d + 4] * dy + f[d + 8] * dz);
        const { boxes, idx, now } = shaped(q); const end = far - 0.3;
        for (let k = 0; k * 6 < boxes.length; k += 1) {
          let lo = 0, hi = end; for (let d = 0; d < 3 && lo <= hi; d += 1) { const l1 = (boxes[k * 6 + d] - O[d]) / (D[d] || 1e-12), l2 = (boxes[k * 6 + d + 3] - O[d]) / (D[d] || 1e-12); lo = Math.max(lo, Math.min(l1, l2)); hi = Math.min(hi, Math.max(l1, l2)); } if (lo > hi) continue;
          for (let i = k * BLOCK * 3; i < Math.min((k + 1) * BLOCK * 3, idx.length); i += 3) {
            const A = idx[i] * 3, B = idx[i + 1] * 3, C = idx[i + 2] * 3;
            const e1x = now[B] - now[A], e1y = now[B + 1] - now[A + 1], e1z = now[B + 2] - now[A + 2], e2x = now[C] - now[A], e2y = now[C + 1] - now[A + 1], e2z = now[C + 2] - now[A + 2];
            const px = D[1] * e2z - D[2] * e2y, py = D[2] * e2x - D[0] * e2z, pz = D[0] * e2y - D[1] * e2x; const det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-14) continue;
            const tx = O[0] - now[A], ty = O[1] - now[A + 1], tz = O[2] - now[A + 2]; const u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
            const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x; const r = (D[0] * qx + D[1] * qy + D[2] * qz) / det; if (r < 0 || u + r > 1) continue;
            const T = (e2x * qx + e2y * qy + e2z * qz) / det; if (T <= 0 || T >= end) continue;
            if (q.m.material.clippingPlanes?.length && clippedBy(q, x + dx * T, y + dy * T, z + dz * T)) continue;
            if (pane(q.m) && cutOff(q.m, O[0] + D[0] * T, O[1] + D[1] * T)) continue;
            return true;
          }
        }
      }
      return false;
    }
    return [...out.values()];
  }
  /**
   * Two without a face who stand close and are turned to each other look as if they are kissing (the owner; DIRECTION.md). As the picture shows it: heads of about one size and height, next to
   * each other, each looking the other's way. Who lies down, or looks well down (at a table), is not meant. `deep`: 0 at 0.6 head of air between them, 1 where they touch.
   */
  const pairs = (scene, camera, w, h, { clip = [-1, -1, 1, 1] } = {}) => {
    const all = [];
    const walk = (o) => {
      if (!o.visible) return;
      if (o.isMesh && isHead(o) && solid(o)) {
        const e = o.matrixWorld.elements; const [ys, zs] = [Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])];
        if (ys > 1e-3 && e[5] / ys > 0.6) {
          const c = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); const f = new THREE.Vector3(e[8], e[9], e[10]).divideScalar(zs).transformDirection(camera.matrixWorldInverse);
          const d = c.clone().applyMatrix4(camera.matrixWorldInverse); const r = (o.geometry.parameters?.radius ?? HEAD.r) * ys; const q = c.clone().project(camera);
          if (d.z < -1 && q.x > clip[0] && q.x < clip[2] && q.y > clip[1] && q.y < clip[3]) all.push({ o, c, f, x: (q.x * w) / 2, y: (q.y * h) / 2, r: (r * camera.projectionMatrix.elements[5] * h) / 2 / -d.z });
        }
      }
      o.children.forEach(walk);
    };
    walk(scene);
    const out = [];
    for (const a of all) for (const b of all) {
      if (b.x <= a.x || a.r < 12 || b.r < 12 || Math.max(a.r, b.r) / Math.min(a.r, b.r) > 1.4 || Math.abs(a.y - b.y) > (a.r + b.r) * 0.45) continue;
      const room = (b.x - a.x - a.r - b.r) / ((a.r + b.r) / 2);
      if (room < -1.2 || room > 0.6 || a.f.x < 0.6 || b.f.x > -0.6 || a.f.y < -0.5 || b.f.y < -0.5) continue;
      out.push({ id: `${infoOf(a.o).name} > < ${infoOf(b.o).name}`, deep: Math.min(1, (0.6 - room) / 0.6), px: a.r + b.r, shows: 1, at: a.c.clone().lerp(b.c, 0.5) });
    }
    return out;
  };
  return { pairs, look };
}
