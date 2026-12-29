/* Yozma IN11: shapes only this bike uses. Outlines come from its own geometry (measured on the maker's square side render).
   Same kit as parts/body.js (window.BikeKitPB). Millimetres, bike coordinates. Families are named "yozma-in11:<name>". */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["yozma-in11"] = window.BIKE_DATA["yozma-in11"] || {};
(function () {
"use strict";
const K = window.BikeKitPB, { Builder, T, RZ, RX, RY, mul, along, rbox, ext, poly, lathe, cyl, ring, cable, bolt, near, tab, span } = K, PI = Math.PI;
const add = (slot, name, f) => window.BikeParts.add(slot, "yozma-in11:" + name, f), base = (slot, fam) => window.BikeParts.get(slot, fam);
const lerp = (a, b, t) => a + (b - a) * t, out = (geo, n) => (geo.bodyPanels.find(b => b.name === n) || {}).sidePts;

/* ---------- folded panels: flat faces that meet at crisp folds, chamfered edge all round ----------
   z(x,y) = z0 + sum of k * (distance left of the line a>b), so every fold is a straight line and the mesh is cut along it. */
const side = (f, x, y) => { const dx = f[2] - f[0], dy = f[3] - f[1], l = Math.hypot(dx, dy); return (dx * (y - f[1]) - dy * (x - f[0])) / l; };
const zOf = o => (x, y) => { let z = o.z0 + (o.lift || 0); (o.folds || []).forEach(f => { const d = side(f, x, y); if (d > 0) z += f[4] * d; }); return z; };
function inset(p, d) { // mitred, same number of corners
  const N = p.length; if (!d) return p.map(q => q.slice(0, 2));
  return p.map((b, i) => { const a = p[(i + N - 1) % N], c = p[(i + 1) % N], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const n1 = [-(b[1] - a[1]) / l1, (b[0] - a[0]) / l1], n2 = [-(c[1] - b[1]) / l2, (c[0] - b[0]) / l2], m = [n1[0] + n2[0], n1[1] + n2[1]], k = Math.max(.5, (m[0] * m[0] + m[1] * m[1]) / 2);
    return [b[0] + m[0] / k * d, b[1] + m[1] / k * d]; }); }
function round(p, r, n) { const N = p.length, O = []; for (let i = 0; i < N; i++) { const a = p[(i + N - 1) % N], b = p[i], c = p[(i + 1) % N], la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, d = Math.min(r, la * .45, lc * .45), A = [b[0] + (a[0] - b[0]) / la * d, b[1] + (a[1] - b[1]) / la * d], C = [b[0] + (c[0] - b[0]) / lc * d, b[1] + (c[1] - b[1]) / lc * d];
    for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; O.push([u * u * A[0] + 2 * u * t * b[0] + t * t * C[0], u * u * A[1] + 2 * u * t * b[1] + t * t * C[1]]); } } return O; }
function simplify(p, tol) { // closed Douglas-Peucker
  const rec = L => { const a = L[0], b = L[L.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6; let m = 0, k = 0; for (let i = 1; i < L.length - 1; i++) { const d = Math.abs((b[0] - a[0]) * (L[i][1] - a[1]) - (b[1] - a[1]) * (L[i][0] - a[0])) / l; if (d > m) { m = d; k = i; } } return m > tol ? rec(L.slice(0, k + 1)).slice(0, -1).concat(rec(L.slice(k))) : [a, b]; };
  let far = 0, fd = 0; p.forEach((q, i) => { const d = Math.hypot(q[0] - p[0][0], q[1] - p[0][1]); if (d > fd) { fd = d; far = i; } }); return rec(p.slice(0, far + 1)).slice(0, -1).concat(rec(p.slice(far).concat([p[0]])).slice(0, -1)); }
const clear = (geo, p, names, gap) => simplify(K.avoid(K.ccw(p), names.map(n => { const t = K.tubeOf(geo, n); return { pts: t.pts, r: K.tubeHalf(t)[0] }; }), gap), .5);
const ROLL = [[0, 4], [1.2, 1.3], [4, 0]];
function fold(B, pts, o) {
  const z = zOf(o), lo = K.detail < 1, raw = K.ccw(pts), n = o.r === 0 ? 1 : lo ? 1 : 3, prof = o.prof || ROLL, P = [], Q = [];
  let R = prof.map(q => round(inset(raw, q[0]), o.r == null ? 6 : o.r, n));
  const top = () => R[R.length - 1], folds = o.folds || [];
  folds.forEach(f => { const N = top().length, t0 = top(), cut = []; for (let i = 0; i < N; i++) { const a = side(f, ...t0[i]), b = side(f, ...t0[(i + 1) % N]); cut.push(a * b < 0 && Math.abs(a) > .02 && Math.abs(b) > .02 ? a / (a - b) : null); }
    R = R.map(r => { const O = []; r.forEach((q, i) => { O.push(q); if (cut[i] != null) { const c = r[(i + 1) % N]; O.push([lerp(q[0], c[0], cut[i]), lerp(q[1], c[1], cut[i])]); } }); return O; }); });
  const tp = top(), N = tp.length, nn = tp.map((q, i) => { const a = tp[(i + N - 1) % N], b = tp[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  const tri = (a, b, c, na, nb, nc) => { P.push(...a, ...b, ...c); Q.push(...na, ...(nb || na), ...(nc || na)); };
  const strip = (A, C, nf) => { for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = nf(i), b = nf(j); tri(A[i], A[j], C[j], a, b, b); tri(A[i], C[j], C[i], a, b, a); } };
  const zt = tp.map(q => z(q[0], q[1])), L = R.map((r, k) => r.map((q, i) => [q[0], q[1], zt[i] - prof[k][1]])), ret = o.ret == null ? 12 : o.ret;
  const floor = R[0].map((q, i) => [q[0], q[1], Math.min(L[0][i][2] - .3, o.retZ ? o.retZ(q[0], q[1], zt[i]) : zt[i] - ret)]);
  strip(floor, L[0], i => [nn[i][0], nn[i][1], 0]);
  for (let k = 0; k < L.length - 1; k++) { const di = prof[k + 1][0] - prof[k][0], dd = prof[k][1] - prof[k + 1][1], l = Math.hypot(di, dd) || 1; strip(L[k], L[k + 1], i => [nn[i][0] * dd / l, nn[i][1] * dd / l, di / l]); }
  // face, cut along every fold
  const holes = (o.holes || []).map(h => { const q = round(K.ccw(h), o.hr == null ? 4 : o.hr, n).reverse(); let H = q; folds.forEach(f => { const O = []; H.forEach((a, i) => { const b = H[(i + 1) % H.length], da = side(f, ...a), db = side(f, ...b); O.push(a); if (da * db < 0 && Math.abs(da) > .02 && Math.abs(db) > .02) { const t = da / (da - db); O.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } }); H = O; }); return H; });
  const v2 = q => new THREE.Vector2(q[0], q[1]), all = tp.concat(...holes); let tr = THREE.ShapeUtils.triangulateShape(tp.map(v2), holes.map(h => h.map(v2))).map(t => t.map(i => all[i]));
  folds.forEach(f => { const O = []; tr.forEach(t => { const d = t.map(q => { const s = side(f, ...q); return Math.abs(s) < .03 ? 0 : s; }); if (d.every(s => s >= 0) || d.every(s => s <= 0)) return O.push(t); const up = [], dn = []; for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3], da = d[i], db = d[(i + 1) % 3]; if (da >= 0) up.push(a); if (da <= 0) dn.push(a); if (da * db < 0) { const k = da / (da - db), m = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; up.push(m); dn.push(m); } } [up, dn].forEach(g => { for (let i = 1; i < g.length - 1; i++) O.push([g[0], g[i], g[i + 1]]); }); }); tr = O; });
  tr.forEach(t => { let a = K.area(t); if (Math.abs(a) < 1e-4) return; const u = a < 0 ? [t[0], t[2], t[1]] : t, w = u.map(q => [q[0], q[1], z(q[0], q[1])]), c = [(u[0][0] + u[1][0] + u[2][0]) / 3, (u[0][1] + u[1][1] + u[2][1]) / 3]; let gx = 0, gy = 0; folds.forEach(f => { if (side(f, ...c) > 0) { const dx = f[2] - f[0], dy = f[3] - f[1], l = Math.hypot(dx, dy); gx += f[4] * -dy / l; gy += f[4] * dx / l; } }); const l = Math.hypot(gx, gy, 1), nv = [-gx / l, -gy / l, 1 / l]; tri(...w, nv);
    if (o.inner) tri([w[0][0], w[0][1], w[0][2] - o.inner], [w[2][0], w[2][1], w[2][2] - o.inner], [w[1][0], w[1][1], w[1][2] - o.inner], nv.map(q => -q)); });
  holes.forEach(H => { const d = o.hd || 8; H.forEach((a, i) => { const b = H[(i + 1) % H.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nv = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0], za = z(...a), zb = z(...b); tri([...a, za], [...a, za - d], [...b, zb - d], nv); tri([...a, za], [...b, zb - d], [...b, zb], nv); }); });
  K.put(B, K.raw(P, Q), { side: o.side, zone: o.zone, kind: o.kind }); return z; }
const both = f => { f(1); f(-1); };
// screw in a round plastic cup
const screw = (B, x, y, z, d, only) => both(s => { if (only && only !== s) return; B.add(cyl(d * 1.55, 1.5, .4, 14), "trim", "plastic", mul(T(x, y, s * (z + .4)), RX(PI / 2))); bolt(B, [x, y, s * (z + 1.1)], [0, 0, s], d, "bolts", false); });
// skin through rows of points; flat faces unless smooth. rows run nose to tail, points run across. inner wall t
function skin(B, rows, o) { const P = [], quad = (a, b, c, d) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; if (Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) < 1e-4 && Math.hypot(...c.map((q, i) => q - a[i])) < 1e-3) return; P.push(...a, ...b, ...c, ...a, ...c, ...d); };
  const m = rows[0].length, lim = o.closed ? m : m - 1; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < lim; j++) { const k = (j + 1) % m; quad(rows[i][j], rows[i][k], rows[i + 1][k], rows[i + 1][j]); }
  if (o.caps) [[rows[0], 1], [rows[rows.length - 1], -1]].forEach(([r, s]) => { for (let j = 1; j < m - 1; j++) s > 0 ? P.push(...r[0], ...r[j + 1], ...r[j]) : P.push(...r[0], ...r[j], ...r[j + 1]); });
  if (o.flip) for (let i = 0; i < P.length; i += 9) for (let k = 0; k < 3; k++) { const t = P[i + 3 + k]; P[i + 3 + k] = P[i + 6 + k]; P[i + 6 + k] = t; }
  const g = o.smooth ? crease(P, o.smooth) : K.raw(P); B.add(g, o.zone, o.kind || "plastic"); }
function crease(P, deg) { const n = P.length / 9, F = [], M = new Map(), key = i => Math.round(P[i] * 20) + "," + Math.round(P[i + 1] * 20) + "," + Math.round(P[i + 2] * 20), c = Math.cos(deg * PI / 180), N = []; for (let t = 0; t < n; t++) { const o = t * 9, a = [P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]], b = [P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]], v = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...v) || 1; F.push([v[0] / l, v[1] / l, v[2] / l, l]); for (let k = 0; k < 3; k++) { const q = key(o + k * 3); (M.get(q) || M.set(q, []).get(q)).push(t); } }
  for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) { const f = F[t]; let s = [0, 0, 0]; M.get(key(t * 9 + k * 3)).forEach(u => { const g = F[u]; if (f[0] * g[0] + f[1] * g[1] + f[2] * g[2] >= c) for (let i = 0; i < 3; i++) s[i] += g[i] * g[3]; }); const l = Math.hypot(...s) || 1; N.push(s[0] / l, s[1] / l, s[2] / l); } return K.raw(P, N); }

/* flat sticker laid on whatever surface of group g faces sideways at that spot. s = 1 right, -1 left */
function stick(g, B, pts, zone, s, res, up) { const F = []; g.updateMatrixWorld(true); const v = new THREE.Vector3(), xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), bx = [Math.min(...xs) - 3, Math.max(...xs) + 3, Math.min(...ys) - 3, Math.max(...ys) + 3];
  g.traverse(m => { if (!m.isMesh || m.isInstancedMesh) return; const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count; for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map(k => { v.fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m.matrixWorld); return [v.x, v.y, v.z * s]; }); if (Math.max(t[0][0], t[1][0], t[2][0]) < bx[0] || Math.min(t[0][0], t[1][0], t[2][0]) > bx[1] || Math.max(t[0][1], t[1][1], t[2][1]) < bx[2] || Math.min(t[0][1], t[1][1], t[2][1]) > bx[3]) continue; F.push(t); } });
  const zAt = (x, y) => { let z = null; for (const [a, b, c] of F) { const A = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(A) < 1e-6) continue; const u = ((b[0] - x) * (c[1] - y) - (c[0] - x) * (b[1] - y)) / A, w = ((c[0] - x) * (a[1] - y) - (a[0] - x) * (c[1] - y)) / A; if (u < -1e-3 || w < -1e-3 || u + w > 1.001) continue; const h = u * a[2] + w * b[2] + (1 - u - w) * c[2]; if (z == null || h > z) z = h; } return z; };
  const m = K.meshPoly(K.ccw(pts), res || 7), z = m.v.map(q => zAt(q[0], q[1])), P = []; m.t.forEach(f => { if (f.some(i => z[i] == null)) return; (s > 0 ? f : [f[0], f[2], f[1]]).forEach(i => P.push(m.v[i][0], m.v[i][1], s * (z[i] + (up || .7)))); }); if (P.length) B.add(crease(P, 60), zone, "vinyl"); }
const onto = (g, B) => { B.group().children.slice().forEach(m => g.add(m)); return g; };


/* ================= frame: welded tubes, shock ears, slotted side braces ================= */
add("frame", "post", function (ctx, p) {
  const g = base("frame", "tubes")(ctx, Object.assign({ gusset: 54 }, p)), B = new Builder(ctx, "frame"), geo = ctx.geo, q = out(geo, "gridPlate");
  const slot = (x, y, l, h, a) => { const c = Math.cos(a), s = Math.sin(a), r = h / 2, k = K.detail < 1 ? 3 : 6, O = []; for (let e = 0; e < 2; e++) for (let i = 0; i <= k; i++) { const t = -PI / 2 + PI * i / k + e * PI, X = (e ? -1 : 1) * (l / 2 - r) + r * Math.cos(t), Y = r * Math.sin(t); O.push([x + X * c - Y * s, y + X * s + Y * c]); } return O; };
  const holes = [[713, 506], [701, 482.5], [690, 459.5], [678, 436]].map(([x, y]) => slot(x, y, 23, 6, .32)).concat([[[629, 392], [650, 402], [656, 402], [655, 372], [651, 365]], slot(630, 366, 62, 6.5, -.88)]);
  fold(B, q, { z0: 109, zone: "frame", kind: "powder", r: 5, prof: [[0, 3], [1, .9], [2.6, 0]], ret: 6, holes, hd: 5, hr: 1.5, inner: 5 });
  both(s => [[722, 523], [641, 364], [626, 335]].forEach(([x, y]) => bolt(B, [x, y, s * 109], [0, 0, s], 7, "bare", false)));
  // legs that carry the brace to the hidden rails
  both(s => { [[716, 520, 74], [655, 410, 78]].forEach(([x, y, z]) => B.add(rbox(22, 14, 108 - z, 3, 1, 1), "frame", "powder", mul(T(x, y, s * (z + 104) / 2), RZ(1.1)))); });
  // ears for the upper shock bolt, and the bolt
  both(s => { B.add(ext(poly(round([[404, 566], [410, 583], [424, 589], [450, 588], [441, 550], [428, 556]], 7, 3)), 7, 1, 1), "frame", "powder", T(0, 0, s * 97)); bolt(B, [422, 573, s * 101], [0, 0, s], 11, "bare", false); });
  B.add(cyl(6, 196, .5, 14), "bare", "steel", mul(T(422, 573, 0), RX(PI / 2)));
  // foot of the rear leg, where the pegs bolt on
  both(s => B.add(ext(poly(round([[388, 304], [424, 302], [430, 284], [424, 268], [398, 268], [391, 284]], 4, 2)), 24, 1.5, 1), "frame", "powder", T(0, 0, s * 98)));
  return onto(g, B);
});

/* ================= swingarm with a plain block and five slashes ================= */
add("swingarm", "striped", function (ctx, p) {
  const g = base("swingarm", "armBox")(ctx, p), B = new Builder(ctx, "swingarm"), at = (x, d) => [x, 262 + (x - 50) * .26 + d], bar = (x, w, h) => [at(x, -h), at(x + w, -h), at(x + w + h * .62, h), at(x + h * .62, h)];
  both(s => { stick(g, B, bar(129, 22, 11.5), "decal", s); [[114, 10], [101, 9], [89, 7.5], [78, 6], [68, 4]].forEach(([x, w]) => stick(g, B, bar(x, w, 11.5), "decal", s)); }); return onto(g, B);
});

/* ================= box light with one wide oval window ================= */
add("headlight", "oval", function (ctx, p) {
  const g = base("headlight", "box")(ctx, p), B = new Builder(ctx, "headlight"), c = ctx.geo.points.headlightCentre, S = ctx.geo.sizes.headlightBox, W = S[2], H = S[1], R = 20, L = W / 2 - 15, k = K.detail < 1 ? 6 : 12, hole = [];
  for (let e = 0; e < 2; e++) for (let i = 0; i <= k; i++) { const t = -PI / 2 + PI * i / k + e * PI; hole.push([(e ? -1 : 1) * (L - R) + R * Math.cos(t), R * Math.sin(t)]); }
  const w = W / 2 - 4, h = H / 2 - 4, q = 10, M = mul(T(c[0] + S[0] / 2, c[1], 0), RZ(-.052), RY(PI / 2));
  B.add(ext(poly([[-w + q, -h], [w - q, -h], [w, -h + q], [w, h - q], [w - q, h], [-w + q, h], [-w, h - q], [-w, -h + q]], [hole.slice().reverse()]), 4, 1, 1), "housing", "alloy", mul(M, T(0, 0, 1)));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bolt(B, [c[0] + S[0] / 2 + 3, c[1] + b * (h - 7), a * (w - 7)], [1, 0, 0], 4, "hardware", false)); return onto(g, B);
});

/* ================= magnetic stop switch with its red wrist cord, beside the twist grip ================= */
add("throttle", "cord", function (ctx, p) {
  const g = base("throttle", "twist")(ctx, p), B = new Builder(ctx, "throttle"), P = ctx.geo.points, I = P.gripInnerR, G = P.gripTipR, u = 1.62, c = [I[0] + (I[0] - G[0]) / (I[2] - G[2]) * (170 - I[2]) * .55, I[1] + 8, 170];
  B.add(cyl(13, 14, 1.5, 20), "stopBase", "plastic", mul(T(c[0], c[1] + 10, c[2]), RZ(.3))); B.add(cyl(14, 9, 2.2, 24), "stop", "plastic", mul(T(c[0] - 3.4, c[1] + 21, c[2]), RZ(.3)));
  const L = [[c[0] - 8, c[1] + 22, c[2] + 2], [c[0] - 26, c[1] + 14, c[2] + 3], [c[0] - 40, c[1] - 24, c[2] + 14], [c[0] - 46, c[1] - 72, c[2] + 18], [c[0] - 42, c[1] - 96, c[2] + 6], [c[0] - 38, c[1] - 74, c[2] - 8], [c[0] - 34, c[1] - 26, c[2] - 4], [c[0] - 24, c[1] + 12, c[2] + 1], [c[0] - 9, c[1] + 21, c[2] + 1]];
  B.add(cable(L, 3.6, K.detail < 1 ? 22 : 44, 6), "cord", "rubber"); return onto(g, B);
});

/* ================= the wide wedge, louvred vent, seat side, centre cover, black front housing ================= */
const SH = { z0: 113, folds: [[400, 1, 400, 0, .0733], [430, 585, 560, 690, -.33], [645, 547, 440, 602, -.75], [908, 685, 645, 547, -.6]], zone: "panel", r: 6, ret: 20, prof: [[0, 3.6], [1.1, 1.1], [3.6, 0]] };
add("sideShrouds", "wedge", function (ctx) {
  const B = new Builder(ctx, "sideShrouds"), geo = ctx.geo, vent = out(geo, "shroudVent"), zf = zOf(SH);
  fold(B, out(geo, "shroud"), Object.assign({}, SH, { holes: [vent], hd: 9, hr: 2, inner: 3 }));
  // vent: dark floor, then four louvre blades that each step out a little towards the front edge
  fold(B, inset(K.ccw(vent), -1.5), Object.assign({}, SH, { lift: -9, zone: "vent", prof: [[0, .3], [.3, 0]], ret: 1, r: 1 }));
  const a = [516, 628], b = [611, 680.5], c = [671, 663.5], d = [578, 610], L = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  for (let i = 0; i < 4; i++) { const t0 = i / 4 + .004, t1 = (i + 1) / 4 - .004, A = L(a, b, t0), A1 = L(a, b, t1), D = L(d, c, t0), D1 = L(d, c, t1), m = L(A, A1, .5);
    fold(B, [A, D, D1, A1], Object.assign({}, SH, { lift: -4.5, folds: SH.folds.concat([[...D1, ...D, 0], [A[0], A[1], D[0], D[1], .16]]), zone: "louvre", prof: [[0, 1.2], [1.2, 0]], ret: 3.4, r: .6 })); }
  // seat side: the panel between seat and wedge
  const up = { z0: 113, folds: [[400, 1, 400, 0, .0733], [398, 661, 520, 632.6, -.5]], zone: "panel", r: 5, ret: 14, prof: [[0, 2.6], [.8, .8], [2.6, 0]] }; const zu = fold(B, out(geo, "shroudUpper"), up);
  // centre cover from the seat to the steering head
  const xs = [[559, 728, 735, 62], [606, 720, 743, 70], [662, 713, 752.5, 71], [703, 731, 758, 66], [722, 741, 768, 58], [746, 756, 777.5, 45], [768, 768, 783, 34], [782, 776, 784, 27]];
  const rows = xs.map(([x, lo, hi, w]) => { const h = [[lo, w], [lerp(lo, hi, .62), w - 3.5], [hi - 2.2, w * .62], [hi - .6, w * .5], [hi, w * .34], [hi, 0]]; return h.map(q => [x, q[0], q[1]]).concat(h.slice(0, -1).reverse().map(q => [x, q[0], -q[1]])); });
  rows.push(rows[rows.length - 1].map(q => [q[0] + 1, q[1] - 7, q[2] * .98])); skin(B, rows, { zone: "tank" });
  const top = x => { for (let i = 1; i < xs.length; i++) if (x <= xs[i][0]) return lerp(xs[i - 1][2], xs[i][2], (x - xs[i - 1][0]) / (xs[i][0] - xs[i - 1][0])); return 784; }, onTop = (x, h, tilt) => mul(T(x, top(x) + h, 0), RZ(tilt));
  B.add(rbox(58, 3.6, 38, 5, 1.2, 2), "trim", "plastic", onTop(612, .8, .17)); [-9, 0, 9].forEach(z => B.add(rbox(46, 3, 4.4, 1.6, 1, 1), "tank", "plastic", mul(T(0, 0, z), onTop(613, 3, .17))));
  B.add(rbox(20, 1.4, 44, 3, .5, 1), "label", "vinyl", onTop(667, .7, .15));
  both(s => { B.add(cyl(12, 26, 2, 24), "tank", "plastic", mul(T(703, 746, s * 57), RX(PI / 2))); B.add(ring(10.5, 7, 2.6, .8, 24), "trim", "black", mul(T(703, 746, s * 70), RX(PI / 2))); bolt(B, [703, 746, s * 69.6], [0, 0, s], 9, "bolts", false); });
  // front housing: bezel round the finned controller, side walls, one shallow recess below the window
  const p0 = [690, 408], p1 = [792, 618], l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), u = [(p1[0] - p0[0]) / l, (p1[1] - p0[1]) / l], m = [u[1], -u[0]], F = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(u[0], u[1], 0), new THREE.Vector3(m[0], m[1], 0)).setPosition(p0[0], p0[1], 0);
  const win = [[-56, 48], [56, 48], [56, 222], [-56, 222]], box = round([[-72, -2], [72, -2], [80, 10], [80, 226], [70, l], [-70, l], [-80, 226], [-80, 10]], 5, 2);
  B.add(ext(poly(box, [round(win, 7, 3).reverse()]), 9, 1.6, 1), "downtube", "plastic", mul(F, T(0, 0, -8)));
  const rec = [[-52, 14], [52, 14], [56, 36], [-56, 36]]; B.add(ext(poly(round(inset(rec, -4), 4, 2), [round(rec, 3, 2).reverse()]), 3, .8, 1), "downtube", "plastic", mul(F, T(0, 0, -2.4)));
  both(s => B.add(ext(poly([[74, 0], [80, 12], [80, 224], [74, l - 2], [70, l - 2], [70, 0]].map(q => [s * q[0], q[1]])), 58, .8, 1), "downtube", "plastic", mul(F, T(0, 0, -38))));
  both(s => [[66, 64], [66, 206], [66, 132]].forEach(([x, y]) => B.add(cyl(4.4, 2, .5, 12), "trim", "black", mul(F, T(s * 68, y, -3), RX(PI / 2)))));
  stick(B.group(), B, [[402.5, 654], [470, 634], [619, 592.8], [612, 588], [407, 645]], "decal", 1, 9); stick(B.group(), B, [[402.5, 654], [470, 634], [619, 592.8], [612, 588], [407, 645]], "decal", -1, 9);
  return B.group();
});

/* ================= rear side panels: leaning flank, lower wing with key lock (right) ================= */
add("sidePanels", "wing", function (ctx) {
  const B = new Builder(ctx, "sidePanels"), geo = ctx.geo, P = geo.points, sd = { z0: 81.8, folds: [[0, 1, 0, 0, .078], [262, 632, 440, 592, -.37], [440, 590, 262, 618, -.12]], zone: "side", r: 5, ret: 14, prof: [[0, 3.2], [1, 1], [3.2, 0]] };
  fold(B, out(geo, "sidePanel"), Object.assign({ inner: 3 }, sd));
  const wing = [[264, 615.5], [321, 625], [343, 622], [434, 591.5], [423, 591], [406, 585], [388, 575], [385.5, 566], [424, 520], [418, 505], [408, 480], [395, 493], [319, 562]], wz = Object.assign({}, sd, { folds: sd.folds.concat([[322, 1, 322, 0, .05], [322, 0, 322, 1, -.12]]), lift: 2.6, zone: "inset", prof: [[0, 2.4], [.8, .8], [2.6, 0]], ret: 3, r: 5 }); const z = fold(B, wing, wz);
  const L = P.seatLock, zl = z(L[0], L[1]), at = q => mul(T(L[0], L[1], zl + q), RX(PI / 2));
  B.add(lathe([[0, -1], [13, -1], [13, 1.8], [11.4, 3.2], [9, 3.2], [8.6, 1.8], [0, 1.8]], 30), "lock", "steel", at(0)); B.add(cyl(7.6, 3, .7, 24), "lock", "steel", at(2)); B.add(rbox(2, 9, .8, .5, .2, 1), "trim", "black", mul(T(L[0], L[1], zl + 3.7), RZ(-.8)));
  const g = B.group(), S = [[158, 707], [180, 717.6], [398, 656.5], [402.5, 646], [333, 664], [288, 660]]; [1, -1].forEach(s => stick(g, B, S, "decal", s, 9)); return B.group();
});

/* ================= sharp tail: narrow on top, flanks spread towards the bottom ================= */
add("tail", "spike", function (ctx) {
  const B = new Builder(ctx, "tail"), geo = ctx.geo, tl = out(geo, "tail"), WT = [[-129, 7], [-122, 24], [-108, 38], [-60, 48], [0, 52], [60, 56], [180, 72]], WB = [[-129, 9], [-122, 28], [-108, 44], [-60, 58], [0, 73], [60, 84], [117, 91], [180, 80]];
  const xs = [-128.6, -122, -108, -85, -60, -30, 0, 30, 57, 62, 90, 117, 140, 160, 179], rows = xs.map(x => { const [lo, hi] = span(tl, x), t = tab(WT, x), b = tab(WB, x), h = Math.max(1.2, hi - lo), c = x < 57 ? Math.min(3, h * .2) : 0, e = Math.min(3, h * .25);
    const q = [[lo + 1.5, 0], [lo + .4, b - 3], [lo + e * .5, b], [lo + h * .5, lerp(b, t, .47) + 1], [hi - e * .5, t + 1.2], [hi, t - 2], [hi - c * .7, t * .55], [hi - c, t * .3], [hi - c, 0]]; return q.map(v => [x, v[0], v[1]]).concat(q.slice(1, -1).reverse().map(v => [x, v[0], -v[1]])); });
  skin(B, rows, { zone: "panel", closed: true, caps: true, smooth: 26, flip: true });
  both(s => [[92, 60], [-20, 40]].forEach(([x, z]) => bolt(B, [x, span(tl, x)[0] + 1, s * z], [0, -1, 0], 5, "bolts", false)));
  const g = B.group(), S = [[-2, 764.4], [12, 763.8], [176, 718.4], [155, 707.6]]; [1, -1].forEach(s => stick(g, B, S, "decal", s, 8)); return B.group();
});

/* ================= small brake light on a stalk under the tail ================= */
add("taillight", "stalk", function (ctx) {
  const B = new Builder(ctx, "taillight"), geo = ctx.geo, [x, y] = geo.points.taillight, up = span(out(geo, "tail"), x + 12)[0], M = 58;
  B.add(ext(poly([[-3, -10.5], [8, -11], [12, -5], [12, 7], [8, 10.5], [-3, 9.5]]), M, 1.6, 2), "housing", "plastic", T(x, y, 0));
  B.add(ext(poly([[-12, -6], [-9, -9.6], [-2.4, -9.6], [-2.4, 8.8], [-7, 8.8], [-12, 2]]), M - 4, 1.6, 2), "lens", "glass", T(x, y, 0)); for (let i = 0; i < 6; i++) B.add(cyl(2, 1.4, .3, 8), "leds", "lamp", mul(T(x - 12.2, y - 2, (i - 2.5) * 8.4), RZ(PI / 2)));
  B.add(rbox(10, up - y - 7, 20, 2, 1, 1), "bracket", "steel", T(x + 9, (up + y + 9) / 2, 0)); B.add(rbox(30, 3, 34, 3, .6, 1), "bracket", "steel", mul(T(x + 12, up - .6, 0), RZ(-.42)));
  bolt(B, [x + 14.5, y + 10, 0], [1, 0, 0], 5, "bolts", false);
  B.add(cable([[x + 12, y - 2, 8], [x + 22, y - 3, 9], [x + 28, y + 5, 9], [x + 24, y + 14, 8], [x + 20, up + 1, 6]], 4.6, 14, 7), "lead", "rubber"); return B.group();
});

/* ================= flat sheet between shock and tyre ================= */
add("rearFender", "sheet", function (ctx) {
  const B = new Builder(ctx, "rearFender"), L = [[325, 566], [310, 530], [290, 484], [271, 440], [262, 408], [258, 378]], n = L.length, hw = [50, 56, 56, 56, 54, 48];
  const norm = i => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  const rows = L.map((q, i) => { const m = norm(i), w = hw[i]; return [[0, w], [0, w * .52], [1.6, w * .44], [1.6, -w * .44], [0, -w * .52], [0, -w], [-3, -w], [-3, w]].map(v => [q[0] + m[0] * v[0], q[1] + m[1] * v[0], v[1]]); });
  skin(B, rows, { zone: "flap", kind: "rubber", closed: true, caps: true, smooth: 40 });
  B.add(rbox(4, 16, 104, 1, .6, 1), "fender", "plastic", mul(T(318, 558, 0), RZ(-.4))); both(s => bolt(B, [315, 559, s * 34], [-1, .4, 0], 5, "bolts")); both(s => B.add(ext(poly([[0, 0], [16, 0], [26, 40], [8, 44]]), 3, .5, 1), "fender", "plastic", T(318, 556, s * 48)));
  return B.group();
});

/* ================= motor cover: a hook open to the front, with a sloping scoop and one slanted vent ================= */
add("motorCover", "hook", function (ctx, p) {
  const B = new Builder(ctx, "motorCover"), kind = p.kind || "plastic", vent = [[440, 360], [431, 342], [462, 305], [483, 304.5], [484, 310]];
  const hook = [[453, 454], [535, 454], [549, 449], [627, 414.5], [575, 405], [526, 387], [490, 378], [545, 313], [603, 315.5], [590, 295], [572, 285], [545, 280.5], [438, 280.5], [431, 291], [420, 350], [424, 382], [439, 425]];
  const z = fold(B, hook, { z0: 119, folds: [[446, 434, 541, 434, -.62], [541, 434, 577, 414.5, -.42], [527, 296, 446, 396, -.42], [446, 396, 447, 434, -.45], [600, 298, 520, 298, -.5]], zone: "cover", kind, r: 5, prof: [[0, 4], [1.3, 1.2], [4, 0]], ret: 26, holes: [vent], hd: 12, hr: 3, inner: 3 });
  fold(B, [[491.5, 377.5], [526, 385], [528, 375], [572, 327], [604, 322.5], [603, 316.5], [546, 314.5]], { z0: 118, folds: [[491, 378, 546, 313.5, -.42], [546, 313.5, 604, 316, -.4]], zone: "scoop", kind, r: 1.5, prof: [[0, 2], [2, 0]], ret: 16, inner: 3 });
  B.both(ext(poly(inset(K.ccw(vent), -4)), 2, 0, 1), "vent", "black", T(0, 0, 96));
  [0, 1, 2].forEach(i => both(s => B.add(rbox(3.4, 46, 8, 1, .6, 1), "vent", "plastic", mul(T(445 + i * 12, 340 - i * 9, s * 103), RZ(.72)))));
  screw(B, 462, 446, z(462, 446), 5); screw(B, 440, 290, z(440, 290), 5); screw(B, 560, 288, z(560, 288), 5); return B.group();
});

/* ================= belly guard: curved side plates, floor, sloping nose with five slots, black box above it ================= */
add("skidPlate", "belly", function (ctx) {
  const B = new Builder(ctx, "skidPlate"), geo = ctx.geo, Zw = 106;
  fold(B, out(geo, "motorGuard"), { z0: Zw, zone: "guard", r: 5, prof: [[0, 3], [1, 1], [3, 0]], ret: 7, inner: 4 });
  const pts = [[442, 262], [451, 256.5], [462, 255], [562, 255], [572, 257], [586, 263.5], [655, 306], [665, 313], [669, 324]], n = pts.length, nr = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  const rows = pts.map((q, i) => { const m = nr(i), w = Zw - 1; return [[-5, w], [-1.4, w - .8], [.2, w - 4], [.2, -(w - 4)], [-1.4, -(w - .8)], [-5, -w], [-6, -(w - 4)], [-6, w - 4]].map(v => [q[0] + m[0] * v[0], q[1] + m[1] * v[0], v[1]]); }); skin(B, rows, { zone: "guard", closed: true, caps: true, smooth: 34 });
  const a = [586, 263.5], b = [655, 306], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], m = [u[1], -u[0]], F = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(u[0], u[1], 0), new THREE.Vector3(m[0], m[1], 0)).setPosition(a[0], a[1], 0);
  [[-30, 24], [0, 24], [30, 24], [-15, 38], [15, 38]].forEach(([x, y]) => B.add(ext(poly([[-12, -4], [8, -4], [12, 4], [-8, 4]]), 1, 0, 1), "holes", "black", mul(F, T(x, y, .3))));
  B.add(ext(poly(round([[604, 326], [650, 322], [667, 325], [676, 392], [692, 411], [640, 412]], 5, 2)), 164, 3, 2), "nose", "plastic"); both(s => B.add(ext(poly([[668, 334], [670.5, 334], [678, 384], [675, 384]]), 6, .6, 1), "nose", "plastic", T(0, 0, s * 66)));
  both(s => bolt(B, [519, 267, s * Zw], [0, 0, s], 8, "bolts", false)); return B.group();
});

/* ================= controller: silver fins sunk in a black surround between the down tubes ================= */
add("controller", "framed", function (ctx, p) {
  const g = base("controller", "finned")(ctx, p), B = new Builder(ctx, "controllerFrame"), c = ctx.P ? ctx.P.controllerCentre : ctx.geo.points.controllerCentre, a = Math.atan2(180, 76), M = mul(T(c[0], c[1], 0), RZ(a)); // local x up the tubes, -y forward
  const lo = -124, hi = 94, y = -12, W = 87, rr = (u0, u1, w, r) => round([[u0, -w], [u1, -w], [u1, w], [u0, w]], r, 3), slot = (u0, u1, w, r) => new THREE.Path(rr(u0, u1, w, r).reverse().map(q => new THREE.Vector2(q[0], q[1])));
  const O = new THREE.Shape(round([[lo, -W + 12], [lo + 16, -W], [hi, -W], [hi, W], [lo + 16, W], [lo, W - 12]], 5, 3).map(q => new THREE.Vector2(q[0], q[1]))); O.holes.push(slot(-88, 88, 55, 3), slot(-113, -99, 38, 3));
  B.add(ext(O, 3, .9, 1), "housing", "plastic", mul(M, T(0, y, 0), RX(PI / 2)));
  // lip round the opening, floor of the lower slot, and cheeks back past the tubes
  both(s => { B.add(rbox(182, 9, 3, 1.2, .8, 1), "housing", "plastic", mul(M, T(0, y - 3.5, s * 57))); B.add(rbox(hi - lo - 18, 34, 3, 2, .9, 1), "housing", "plastic", mul(M, T((lo + hi) / 2 + 9, y + 16, s * (W - 1.5)))); });
  [-90, 90].forEach(u => B.add(rbox(3, 9, 114, 1, .8, 1), "housing", "plastic", mul(M, T(u, y - 3.5, 0)))); B.add(rbox(20, 2, 82, 1, .5, 1), "housing", "black", mul(M, T(-106, y + 5, 0)));
  return onto(g, B);
});

/* ================= battery behind a dark textured panel, and the pocketed cover below it ================= */
add("battery", "pack", function (ctx) {
  const B = new Builder(ctx, "battery"), q = K.ccw([[482, 541], [647, 461], [712, 592], [690, 640], [520, 640], [494, 574]]);
  B.add(ext(poly(round(inset(q, 1), 8, 3)), 150, 3, 1), "case", "plastic"); fold(B, inset(q, 2), { z0: 84, zone: "panel", r: 6, prof: [[0, 3], [1, 1], [3.4, 0]], ret: 10 });
  both(s => B.add(ext(poly([[646, 465], [650, 463], [708, 578], [703, 580]]), 3, .8, 1), "edge", "alloy", T(0, 0, s * 85)));
  B.add(cable([[590, 638, 0], [594, 656, 0], [606, 664, 0], [636, 664, 0], [648, 656, 0], [652, 638, 0]], 12, 20, 8), "handle", "rubber"); B.add(rbox(24, 16, 36, 3, 1, 1), "plug", "plastic", T(552, 645, 0)); return B.group();
});
add("batteryTray", "pocket", function (ctx) {
  const B = new Builder(ctx, "batteryTray"), geo = ctx.geo, q = K.ccw(out(geo, "batteryLowerCover")), hole = out(geo, "batteryLowerPocket");
  const o = { z0: 100, folds: [[486, 531, 657, 445, -.55]], zone: "cover", r: 3, prof: [[0, 3], [1, 1], [3, 0]], ret: 16 }; fold(B, q, Object.assign({}, o, { holes: [hole], hd: 6, hr: 4, inner: 3 }));
  fold(B, inset(K.ccw(hole), -1), { z0: 95, zone: "pocket", r: 3, prof: [[0, .5], [.5, 0]], ret: 2 });
  B.add(ext(poly([[482, 536], [650, 455], [648, 446], [480, 527]]), 172, 1, 1), "tray", "steel"); return B.group();
});

/* ================= plain tall front plate with swept side wings ================= */
add("numberPlate", "visor", function (ctx) {
  const B = new Builder(ctx, "numberPlate"), F = [[890, 852], [857, 870], [722, 935], [690, 936]], xf = y => { for (let i = 1; i < F.length; i++) if (y >= F[i][0]) return lerp(F[i - 1][1], F[i][1], (F[i - 1][0] - y) / (F[i - 1][0] - F[i][0])); return 936; };
  // centre height, wing height, inner half width, outer half width, x of the wing edge
  const R = [[892, 887, 54, 60, 846], [874, 868, 57, 70, 843], [858, 848, 59, 77, 842], [836, 829, 62, 80, 852], [796, 790, 66, 83, 871], [762, 752, 70, 89, 890], [742, 724, 73, 96, 896], [728, 704, 75, 98, 905], [723, 689, 74, 92, 929]];
  const S = R.map(([yc, yw, wi, wo, xw]) => { const x0 = xf(yc), ym = lerp(yc, yw, .55), xm = xf(ym) - 2.5, h = [[x0 + 2, yc, 0], [x0 + 1.4, yc - .5, wi * .5], [xm, ym, wi], [lerp(xm, xw, .45) + 2, lerp(ym, yw, .7), lerp(wi, wo, .62)], [xw, yw, wo]], q = h.slice().reverse().map(v => [v[0], v[1], -v[2]]).concat(h.slice(1)); return q.concat(q.slice().reverse().map(v => [v[0] - 3.4, v[1] - 1, v[2] * .985])); });
  skin(B, S, { zone: "plate", closed: true, caps: true, smooth: 17 });
  both(s => B.add(rbox(26, 7, 20, 2, 1, 1), "hardware", "plastic", mul(T(853, 838, s * 46), RZ(-1.1)))); B.add(rbox(24, 8, 60, 2, 1, 1), "hardware", "plastic", mul(T(894, 742, 0), RZ(-.45))); return B.group();
});

/* ================= front fender: long folded beak with a waist, and a channel behind the fork ================= */
add("frontFender", "beak", function (ctx) {
  const B = new Builder(ctx, "frontFender"), X = [[930, 707, 647, 60], [947, 711, 648, 60], [968, 703.5, 651, 59], [1040, 699, 661, 55], [1110, 695, 671.5, 51], [1135, 693.5, 673, 54], [1150, 692.5, 668, 62], [1165, 692, 662.5, 68], [1190, 689.5, 660.5, 67], [1212, 683, 659, 63], [1240, 671.5, 657, 57], [1258, 664, 655.5, 50], [1267, 658.5, 654.3, 30], [1273, 655, 653, 8]];
  const S = X.map(([x, t, b, w]) => { const d = t - b, k = Math.min(1, w / 50), h = [[t, 0], [t, 21 * k], [t - 3 * k, 27 * k], [t - 3.5 * k - d * .1, w * .72], [b + d * .42, w * .93], [b + 1.5, w], [b, w - .8]], q = h.slice().reverse().map(v => [x, v[0], -v[1]]).concat(h.slice(1).map(v => [x, v[0], v[1]])); return q.concat(q.slice().reverse().map(v => [v[0], v[1] - Math.min(3.2, d * .5 + .4), v[2] * .95])); });
  skin(B, S, { zone: "fender", closed: true, caps: true, smooth: 9, flip: true });
  // channel behind the fork: back edge on the centre line, side skirts reaching forward
  const C = [[[905, 700], [925, 668], 48], [[872, 684], [905, 652], 50], [[846, 656], [884, 618], 50], [[822, 622], [858, 590], 49], [[801, 587], [834, 567], 48], [[790, 566], [818, 559], 45], [[783, 552], [792, 550], 38]];
  const Q = C.map(([a, b, w]) => { const h = [[a, 0], [[lerp(a[0], b[0], .05), lerp(a[1], b[1], .05)], w * .6], [[lerp(a[0], b[0], .22), lerp(a[1], b[1], .22)], w * .92], [b, w]], q = h.slice().reverse().map(v => [v[0][0], v[0][1], -v[1]]).concat(h.slice(1).map(v => [v[0][0], v[0][1], v[1]])); return q.concat(q.slice().reverse().map(v => [v[0] + 2.4, v[1] - 1.6, v[2] * .95])); });
  skin(B, Q, { zone: "rear", closed: true, caps: true, smooth: 34 });
  both(s => [[905, 24], [872, 24]].forEach(([x, z]) => B.add(cyl(6, 14, .8, 12), "hardware", "steel", T(x, 703, s * z)))); return B.group();
});

/* ================= seat: the flat V-shaped cushion with four sewn cross ribs ================= */
add("seat", "ribbed", function (ctx, p) {
  const g = base("seat", "outline")(ctx, Object.assign({ style: "flat", ribType: "strip", ribShape: "straight" }, p)), B = new Builder(ctx, "seat"), F = [];
  g.updateMatrixWorld(true); g.traverse(m => { if (!m.isMesh || m.userData.zone !== "top") return; const a = m.geometry.attributes.position.array, ix = m.geometry.index, n = ix ? ix.count : a.length / 3, v = i => { const j = (ix ? ix.getX(i) : i) * 3; return [a[j], a[j + 1], a[j + 2]]; }; for (let i = 0; i < n; i += 3) F.push([v(i), v(i + 1), v(i + 2)]); });
  const yAt = (x, z) => { let y = null; for (const [a, b, c] of F) { const A = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(A) < 1e-6) continue; const u = ((b[0] - x) * (c[2] - z) - (c[0] - x) * (b[2] - z)) / A, v = ((c[0] - x) * (a[2] - z) - (a[0] - x) * (c[2] - z)) / A, w = 1 - u - v; if (u < -1e-3 || v < -1e-3 || w < -1e-3) continue; const h = u * a[1] + v * b[1] + w * c[1]; if (y == null || h > y) y = h; } return y; };
  const nose = Math.max(...ctx.geo.bodyPanels.find(b => b.name === "seat").sidePts.map(q => q[0])) - .4, w = (p.ribWidth || 15) / 2 + 2.6, step = K.detail < 1 ? 11 : 5.6, P = [];
  if (p.ribType !== "none") for (let i = 0; i < (p.ribCount || 0); i++) both(s => { const x = nose - p.ribStart - i * p.ribSpacing + s * w; for (let z = -66; z < 66; z += step) { const a = yAt(x, z), b = yAt(x, z + step * .72); if (a == null || b == null || Math.abs(a - b) > 3) continue; const q = [[x - .75, a + .3, z], [x + .75, a + .3, z], [x + .75, b + .3, z + step * .72], [x - .75, b + .3, z + step * .72]], m = [x, (a + b) / 2 + 1.1, z + step * .36]; for (let k = 0; k < 4; k++) P.push(...q[(k + 1) % 4], ...q[k], ...m); } });
  if (P.length) B.add(K.raw(P), "thread", "vinyl"); B.group().children.slice().forEach(m => g.add(m)); return g;
});

})();
