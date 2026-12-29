/* Yozma IN10 Pro: shapes only this bike uses. Outlines come from its own geometry (measured on the maker's side picture).
   Same kit as parts/body.js (window.BikeKitPB). Millimetres, bike coordinates. Families are named "yozma-in10-pro:<name>". */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["yozma-in10-pro"] = window.BIKE_DATA["yozma-in10-pro"] || {};
(function () {
"use strict";
const K = window.BikeKitPB, { Builder, T, RZ, RX, RY, mul, along, rbox, ext, poly, lathe, cyl, ring, cable, bolt, near, tab, span } = K, PI = Math.PI;
const add = (slot, name, f) => window.BikeParts.add(slot, "yozma-in10-pro:" + name, f), base = (slot, fam) => window.BikeParts.get(slot, fam);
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

/* ================= swingarm and fork: shared shapes with this bike's plain red stripes ================= */
add("swingarm", "striped", function (ctx, p) { // one solid block, then five slashes that get thinner towards the axle
  const g = base("swingarm", "armBox")(ctx, p), B = new Builder(ctx, "swingarm"), at = (x, d) => { const n = [[262, 349], [181, 316], [111, 288.5]]; const q = x > 181 ? [n[1], n[0]] : [n[2], n[1]], k = (x - q[0][0]) / (q[1][0] - q[0][0]); return [x, lerp(q[0][1], q[1][1], k) + d]; }, bar = (x, w, h) => [at(x, -h), at(x + w, -h), at(x + w + h * .75, h), at(x + h * .75, h)];
  both(s => { stick(g, B, bar(212, 32, 10), "decal", s); for (let i = 0; i < 5; i++) stick(g, B, bar(198 - i * 13.5, 9 - i * 1.4, 10), "decal", s); }); return onto(g, B);
});
add("fork", "dart", function (ctx, p) { const g = base("fork", "usd")(ctx, p), B = new Builder(ctx, "fork"), v = new THREE.Vector3(), I = new THREE.Matrix4(), dz = ctx.geo.sizes.discFrontZ - 6; g.updateMatrixWorld(true);
  // the left guard is flattened on the inside so the bigger front disc turns clear of it
  g.traverse(m => { if (!m.isMesh || m.isInstancedMesh || m.userData.zone !== "guard") return; const a = m.geometry.attributes.position; I.copy(m.matrixWorld).invert(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); if (v.z < 0 && v.z > dz) { v.z = dz; v.applyMatrix4(I); a.setXYZ(i, v.x, v.y, v.z); } } a.needsUpdate = true; });
  if (p.guards !== "none") both(s => stick(g, B, [[1044, 486], [1050, 488], [1092, 394], [1083, 388], [1067, 416]], "decal", s, 3.5, 1.2)); return onto(g, B); });
// the rear hose runs through the two clips on top of the right arm
add("brakeHoses", "clipped", function (ctx, p) {
  const g = base("brakeHoses", "hoses")(ctx, p), B = new Builder(ctx, "brakeHoses"), c = new THREE.Vector3(), v = new THREE.Vector3(); g.updateMatrixWorld(true);
  g.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !/rear|fittings/.test(m.userData.zone)) return; const G = m.geometry, a = G.attributes.position, ix = G.index, n = ix ? ix.count : a.count, keep = []; for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map(k => ix ? ix.getX(i + k) : i + k); c.set(0, 0, 0); t.forEach(k => c.add(v.fromBufferAttribute(a, k).applyMatrix4(m.matrixWorld))); c.divideScalar(3); if (c.x > 66 && c.x < 336 && c.z > 0 && c.y < 430) continue; keep.push(...t); } G.setIndex(keep); });
  B.add(cable([[352, 413, 72], [338, 410, 72.5], [318, 398, 75], [296, 386, 80], [274, 379, 82], [222, 364, 87], [176, 353, 91], [158, 347, 92], [138, 344, 92], [104, 358, 90.5], [76, 373, 89], [62, 374.5, 88]], 5.6, 46, 7), "rear", "rubber");
  B.add(cable([[322, 401, 74.4], [336, 409, 72.8], [350, 412, 72], [364, 413.5, 71.5], [376, 417.5, 71.8]], 8.4, 10, 8), "rear", "rubber"); return onto(g, B);
});

// the harness to the bars is eased back so the fork clamps swing clear of it
add("wiring", "eased", function (ctx, p) { const g = base("wiring", "auto")(ctx, p), v = new THREE.Vector3(), I = new THREE.Matrix4(); g.updateMatrixWorld(true);
  g.traverse(m => { if (!m.isMesh || m.isInstancedMesh) return; const a = m.geometry.attributes.position, inv = I.copy(m.matrixWorld).invert(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); if (v.x < 730 || v.x > 790 || v.y < 815 || Math.abs(v.z) > 45) continue; const k = Math.min(1, (v.y - 815) / 45); v.x -= 22 * k * k * (3 - 2 * k); v.applyMatrix4(inv); a.setXYZ(i, v.x, v.y, v.z); } a.needsUpdate = true; }); return g; });

/* ================= red wedge, faceted seat cover, angular front covers ================= */
add("sideShrouds", "wedge", function (ctx) {
  const B = new Builder(ctx, "sideShrouds"), geo = ctx.geo, down = K.tubeOf(geo, "downTube");
  // wedge: main face, upper bevel beside the spar, lower lip, scooped front edge
  const sh = { z0: 106, folds: [[725, 624, 515, 667, -.42], [534, 638, 702, 740, -.22], [688, 770, 674, 600, -.17]], zone: "panel", r: 7, ret: 13, prof: [[0, 5], [1.4, 1.5], [4.6, 0]] };
  const zs = fold(B, clear(geo, out(geo, "shroud"), ["mainSpar"], 1.6), sh); screw(B, 681, 729, zs(681, 729), 5); screw(B, 716, 659, zs(716, 659), 5); screw(B, 566, 661, zs(566, 661), 5);
  // front cover: one long crease, leaning in towards the head
  const dc = { z0: 118, folds: [[0, 615, 1, 615, -.39], [0, 666, 1, 666, -.08], [1, 500, 0, 500, -.09], [686, 466, 786, 690, -.12], [786, 690, 686, 466, -.30]], zone: "downtube", r: 5, prof: [[0, 5], [1.4, 1.6], [5, 0]], retZ: (x, y, z) => near(down.pts, x, y).d < 22 ? Math.max(z - 14, near(down.pts, x, y).z + 13) : z - 18 };
  const zc = fold(B, out(geo, "downtubeCover"), dc); screw(B, 741, 604, zc(741, 604), 5); screw(B, 697, 500, zc(697, 500), 5);
  // seat cover: flanks with a raised step, joined ahead of the seat
  const tk = { z0: 78, folds: [[660, 900, 660, 700, -.16], [474, 742, 640, 812, -.18]], zone: "tank", r: 5, prof: [[0, 4], [1.2, 1.3], [4, 0]] }, tp = clear(geo, out(geo, "tankCover"), ["mainSpar"], 1.6), zt = fold(B, tp, tk);
  fold(B, [[538, 748], [580, 776], [650, 783], [590, 749]], Object.assign({}, tk, { lift: 3, prof: [[0, 2.6], [3, 0]], ret: 3.2, r: 2, zone: "tank" }));
  const top = [[624, 803], [640, 812], [657, 820], [680, 824], [704, 823], [716, 813]], rows = top.map(([x, y], i) => { const w = zt(x, y) - 1.5, h = [[y - 9, w], [y - 2, w - .6], [y + 2.6, w - 13], [y + 5.4, 24], [y + 6, 0]]; return h.map(q => [x, q[0] - (i === 5 ? 1.5 : 0), q[1]]).concat(h.slice(0, -1).reverse().map(q => [x, q[0] - (i === 5 ? 1.5 : 0), -q[1]])); });
  rows.push(rows[5].map(q => [q[0] + .5, q[1] - 9, q[2]])); skin(B, rows, { zone: "tank" });
  fold(B, [[643, 797], [690, 818], [690, 822], [643, 801]], Object.assign({}, tk, { lift: 1, prof: [[0, .8], [.8, 0]], ret: 1.5, r: 0, zone: "trim" }));
  both(s => { B.add(ring(9, 5.4, 2.4, .8, 20), "ring", "steel", mul(T(697, 811, s * (zt(697, 811) + 1)), RX(PI / 2))); bolt(B, [697, 811, s * (zt(697, 811) + .6)], [0, 0, s], 6, "bolts", false); });
  return B.group();
});

/* ================= rear side panels with raised triangle, dark slot and key lock (right) ================= */
add("sidePanels", "triangle", function (ctx) {
  const B = new Builder(ctx, "sidePanels"), geo = ctx.geo, P = geo.points, sd = { z0: 98, folds: [[216, 0, 216, 1, -.24], [385, 530, 225, 660, -.25]], zone: "side", r: 8, ret: 12, prof: [[0, 5], [1.4, 1.5], [5, 0]] };
  const z = fold(B, clear(geo, out(geo, "sidePanel"), ["mainSpar"], 1.6), sd);
  const tri = clear(geo, [[238, 675], [282, 690], [312, 688], [432, 664], [437, 641], [405, 545], [388, 555], [250, 664]], ["mainSpar"], 9);
  fold(B, tri, Object.assign({}, sd, { lift: 3.4, zone: "inset", prof: [[0, 3.4], [1, 2], [8, 0]], ret: 4, r: 10 }));
  fold(B, inset(K.ccw(out(geo, "sidePanelSlot")), 2.5), Object.assign({}, sd, { lift: .7, zone: "trim", kind: "black", prof: [[0, .6], [.6, 0]], ret: 1, r: 3 }));
  screw(B, 152, 737, z(152, 737), 4.5); screw(B, 452, 672, z(452, 672), 4.5); screw(B, 262, 652, z(262, 652), 4.5);
  const L = P.seatLock, zl = z(L[0], L[1]) + 3.4, at = q => mul(T(L[0], L[1], zl + q), RX(PI / 2));
  B.add(lathe([[0, -1], [15, -1], [15, 1.6], [13.4, 3], [10.6, 3], [10.2, 1.8], [0, 1.8]], 30), "lock", "steel", at(0)); B.add(cyl(8.6, 3.2, .7, 24), "lock", "steel", at(2.2)); B.add(rbox(2.2, 9.5, .8, .5, .2, 1), "trim", "black", mul(T(L[0], L[1], zl + 4), RZ(-.5)));
  return B.group();
});

/* ================= blade tail ================= */
add("tail", "blade", function (ctx) {
  const B = new Builder(ctx, "tail"), geo = ctx.geo, tl = out(geo, "tail"), W = [[-167, 30], [-160, 42], [-150, 47], [-90, 54], [0, 64], [30, 67], [126, 68.5]], hw = x => tab(W, x);
  const xs = [-163.6, -158, -150, -120, -80, -40, -5, 7, 18, 40, 70, 88, 107, 124], rows = xs.map(x => { const [lo, hi] = span(tl, x), w = hw(x), h = hi - lo, g = x > 10 ? 0 : Math.min(2.2, h * .25), c = x > 10 ? 0 : Math.min(1.6, h * .2), k = Math.min(1, w / 60), e = Math.min(5, h * .4);
    // half section from the bottom centre round the side to the raised centre strip
    const q = [[lo + 1, 0], [lo, w * .8], [lo + e * .3, w - 2], [lo + h * .5, w], [hi - e * .6, w - .6], [hi, w - e], [hi, 31 * k], [hi - g, 28.5 * k], [hi - g, 24.5 * k], [hi + c, 22 * k], [hi + c, 0]]; return q.map(v => [x, v[0], v[1]]).concat(q.slice(1, -1).reverse().map(v => [x, v[0], -v[1]])); });
  skin(B, rows, { zone: "panel", closed: true, caps: true, smooth: 24, flip: true });
  // red dart let into each side, with five slanted slashes in front of it
  const d = { z0: 0, zone: "dart", prof: [[0, .8], [.8, 0]], ret: 2.2, r: 1.2, folds: [[0, 0, 0, 1, -.112], [0, 1, 0, 0, .1], [30, 1, 30, 0, -.084]] }; d.z0 = 64.8; const mid = x => { const [a, b] = span(out(geo, "tailInsert"), x); return [a + 1.2, b - .6]; };
  const p = [[-94, 1], [-60, 1], [-20, 1], [40, 1]].map(([x]) => [x, mid(x)[0]]).concat([[52, mid(46)[1] + 1], [10, mid(10)[1]], [-52, mid(-52)[1]], [-94, mid(-94)[1]]]); fold(B, p, d);
  for (let i = 0; i < 5; i++) { const w = 7.5 - i * 1.1, x = 53 + i * 12.5, y0 = mid(x)[0] + .5, y1 = Math.max(y0 + 4, mid(Math.min(118, x + 10))[1]); fold(B, [[x, y0], [x + w, y0], [x + w + 9, y1], [x + 9, y1]], Object.assign({}, d, { r: .3 })); }
  both(s => [[70, 744.5], [-24, 772]].forEach(([x, y]) => { const lo = span(tl, x)[0]; bolt(B, [x, lo + .6, s * 34], [0, -1, 0], 5, "bolts", false); }));
  return B.group();
});

/* ================= small bar light hung under the tail ================= */
add("taillight", "hung", function (ctx) {
  const B = new Builder(ctx, "taillight"), geo = ctx.geo, [x, y] = geo.points.taillight, tl = out(geo, "tail"), up = span(tl, x + 8)[0], H = 34, D = 40, M = 100;
  B.add(ext(poly([[-D / 2, -H / 2 + 3], [-D / 2 + 4, -H / 2], [D / 2 - 12, -H / 2], [D / 2, -H / 2 + 9], [D / 2, H / 2 - 5], [D / 2 - 5, H / 2], [-D / 2 + 3, H / 2], [-D / 2, H / 2 - 3]]), M, 2, 2), "housing", "plastic", T(x, y, 0));
  // red lens facing back, clear edge strip and a row of lamps behind it
  B.add(rbox(M - 12, H - 9, 5, 4, 1.6, 2), "lens", "glass", mul(T(x - D / 2 - 1.2, y, 0), RY(-PI / 2))); for (let i = 0; i < 9; i++) B.add(cyl(2.6, 1.4, .3, 10), "leds", "lamp", mul(T(x - D / 2 - 3.6, y + 1, (i - 4) * 9.4), RZ(PI / 2)));
  B.add(rbox(M - 26, 4, 2, 1, .4, 1), "reflector", "glass", mul(T(x - D / 2 - 3.4, y - 9.4, 0), RY(-PI / 2)));
  for (let i = 0; i < 4; i++) B.add(rbox(3, H - 8, M - 14, 1, .5, 1), "housing", "plastic", T(x + D / 2 - 14 + i * 5, y + 1, 0));
  // folded bracket up to the tail
  B.add(rbox(34, 3, 56, 3, .6, 1), "bracket", "steel", mul(T(x + 6, up - 1.4, 0), RZ(-.23))); both(s => { B.add(ext(poly([[-9, 0], [9, 0], [13, up - y - 1], [-3, up - y - 1]]), 3, .5, 1), "bracket", "steel", T(x, y, s * 26)); bolt(B, [x + 1, y + H / 2 + 3.4, s * 27.6], [0, 0, s], 4, "bolts", false); });
  B.add(cable([[x + D / 2 - 2, y - 2, 14], [x + 34, y - 9, 15], [x + 50, y + 2, 13], [x + 58, y + 14, 12], [x + 64, span(tl, x + 64)[0] + 2, 11]], 5.5, 16, 7), "lead", "rubber");
  return B.group();
});

/* ================= flat sheet between shock and tyre; longer and kit versions add an under-tail tongue ================= */
add("rearFender", "sheet", function (ctx, p) {
  const B = new Builder(ctx, "rearFender"), geo = ctx.geo, L = [[287, 566], [284, 546], [268, 498], [252, 452], [243, 412], [240, 391]], n = L.length, hw = [50, 55, 55, 55, 54, 50];
  const norm = i => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  const rows = L.map((q, i) => { const m = norm(i), w = hw[i], s = [[0, w], [0, w * .52], [1.6, w * .44], [1.6, -w * .44], [0, -w * .52], [0, -w], [-3, -w], [-3, w]]; return s.map(v => [q[0] + m[0] * v[0], q[1] + m[1] * v[0], v[1]]); });
  skin(B, rows, { zone: "flap", kind: "rubber", closed: true, caps: true, smooth: 40 });
  // clamp strip and screws where it hangs from the lower rails
  B.add(rbox(4, 16, 104, 1, .6, 1), "fender", "plastic", mul(T(282.5, 556, 0), RZ(-.12))); both(s => bolt(B, [279.6, 556, s * 34], [-1, .1, 0], 5, "bolts")); both(s => B.add(ext(poly([[0, 0], [16, 0], [34, 66], [20, 70]]), 3, .5, 1), "fender", "plastic", T(281, 560, s * 48)));
  if (p.ext) { // long tongue bolted under the tail; it passes below the tail light and over the wheel
    const x0 = 70, x1 = -118 - p.ext, S = [], m = 14, d = (p.drop || 40) / 40; for (let i = 0; i <= m; i++) { const t = i / m, x = lerp(x0, x1, t), y = 712 - (712 - tab([[-230, 668], [-150, 698], [-75, 712], [-20, 716], [30, 725], [70, 737]], x)) * (x < -75 ? d : 1), w = lerp(54, p.wide || 46, t) * (i === m ? .74 : 1), c = [[y - 13, w], [y - 3, w - 1], [y + 1, w - 9], [y + 4, w * .5], [y + 5, 0]]; const u = c.map(v => [x, v[0], v[1]]).concat(c.slice(0, -1).reverse().map(v => [x, v[0], -v[1]])); S.push(u.concat(u.slice().reverse().map(v => [v[0], v[1] - 3, v[2] * .96]))); }
    skin(B, S, { zone: "fender", closed: true, caps: true, smooth: 40, flip: true }); const tl = out(geo, "tail"); both(s => [62, 18].forEach(x => { const y = tab([[-20, 716], [30, 725], [70, 737]], x), h = span(tl, x)[0] + 1.5 - y; B.add(cyl(7, h, .6, 14), "fender", "plastic", T(x, y + h / 2, s * 28)); bolt(B, [x, y - .5, s * 28], [0, -1, 0], 6, "bolts"); }));
  }
  return B.group();
});

/* ================= six-sided motor cover with the forward arrow window ================= */
add("motorCover", "arrow", function (ctx, p) {
  const B = new Builder(ctx, "motorCover"), geo = ctx.geo, kind = p.kind || "plastic", hex = clear(geo, [[434, 484], [535, 487], [602, 444], [647, 438], [622, 345], [592, 313], [540, 302], [440, 299], [427, 318], [435, 358], [425, 400], [425, 455]], ["mainSpar", "motorTopRail"], 1.6), arrow = out(geo, "motorCoverRaised"), win = out(geo, "motorCoverWindow");
  const z = fold(B, hex, { z0: 116, zone: "cover", kind, r: 6, prof: [[0, 15], [1.4, 13.4], [12, 1.2], [14, 0]], ret: 24, holes: [inset(K.ccw(arrow), 5)], hd: 15, hr: 3 });
  // raised arrow with the open window in it
  fold(B, arrow, { z0: 121, zone: "arrow", kind, r: 5, prof: [[0, 4], [2.6, .8], [4, 0]], ret: 6, holes: [win], hd: 12, hr: 5 });
  B.both(ext(poly(inset(K.ccw(arrow), 3)), 2, 0, 1), "vent", "black", T(0, 0, 101));
  const W = K.ccw(win); [[375, 5], [402, 5], [430, 5]].forEach(([y, h]) => { const q = K.clip(W, [[480, y - h], [600, y - h], [600, y + h], [480, y + h]]); if (q.length > 2) B.both(ext(poly(q), 9, 1, 1), "arrow", kind, T(0, 0, 113.5)); });
  B.both(ext(poly([[430, 500], [541, 500], [668, 453], [652, 432], [603, 438], [535, 483], [430, 482]]), 3, .5, 1), "vent", "black", T(0, 0, 90.5)); // closes the gap under the cover rail
  // the notched vane against the spar
  fold(B, clear(geo, out(geo, "motorCoverRearVane"), ["mainSpar"], 1.2), { z0: 119, zone: "trim", r: 2, prof: [[0, 2], [2, 0]], ret: 18 });
  screw(B, 452, 470, z(452, 470), 5); screw(B, 626, 425, z(626, 425), 5); screw(B, 582, 324, z(582, 324), 5); screw(B, 455, 316, z(455, 316), 5);
  return B.group();
});

/* ================= belly guard: one skin wrapped under and up the front ================= */
add("skidPlate", "belly", function (ctx) {
  const B = new Builder(ctx, "skidPlate"), lo = K.detail < 1, k = lo ? 2 : 4, C = [[420, 303, 6], [438, 275, 14], [456, 261, 14], [552, 263, 30], [612, 285, 34], [640, 318, 30], [684, 412, 40], [690, 433, 8]], pts = [];
  C.forEach((b, i) => { if (!i || i === C.length - 1) return pts.push([b[0], b[1]]); const a = C[i - 1], c = C[i + 1], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), d = Math.min(b[2], la * .45, lc * .45); for (let j = 0; j <= k; j++) { const t = j / k, u = 1 - t, A = [b[0] + (a[0] - b[0]) / la * d, b[1] + (a[1] - b[1]) / la * d], D = [b[0] + (c[0] - b[0]) / lc * d, b[1] + (c[1] - b[1]) / lc * d]; pts.push([u * u * A[0] + 2 * u * t * b[0] + t * t * D[0], u * u * A[1] + 2 * u * t * b[1] + t * t * D[1]]); } });
  const n = pts.length, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const nr = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, Zw = 114;
  const rows = pts.map((q, i) => { const m = nr(i), h = tab([[0, 8], [30, 20], [70, 33], [170, 36], [235, 34], [330, 28], [len[n - 1], 10]], len[i]); const f = [[-h, Zw], [-9, Zw], [-2.6, Zw - 2.6], [0, Zw - 9]], g = f.slice().reverse().map(v => [v[0] - (v[0] > -h ? 3 : 0), v[1] - 3]); const o = f.concat(f.slice().reverse().map(v => [v[0], -v[1]])), inn = f.map(v => [Math.min(v[0], -3) === v[0] ? v[0] : -3, -(v[1] - 3)]).concat(g.map(v => [Math.min(v[0], -3), v[1]])); return o.concat(inn).map(v => [q[0] + m[0] * v[0], q[1] + m[1] * v[0], v[1]]); });
  skin(B, rows, { zone: "guard", closed: true, caps: true, smooth: 42 });
  // front face: sunken trapezoid framed by a lip, rows of X holes below it
  const a = [646, 330], b = [681, 405.6], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], m = [u[1], -u[0]], F = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(u[0], u[1], 0), new THREE.Vector3(m[0], m[1], 0)).setPosition(a[0], a[1], 0);
  const tz = [[-88, 52], [88, 52], [98, 84], [-98, 84]]; B.add(ext(poly(round(tz, 6, 3), [round(inset(tz, 4), 5, 3).reverse()]), 3.4, 1, 1), "guard", "plastic", mul(F, T(0, 0, 1.4))); B.add(ext(poly(round(inset(tz, 4), 5, 3)), .8, 0, 1), "trim", "black", mul(F, T(0, 0, .3)));
  const X = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 9 - r % 2; c++) X.push([(c - (8 - r % 2) / 2) * 20, 40 - r * 14]); X.forEach(([x, y]) => [PI / 4, -PI / 4].forEach(t => B.add(rbox(12, 2.6, .8, 1.2, .1, 1), "holes", "black", mul(F, T(x, y, .3), RZ(t)))));
  both(s => [[452, 283], [518, 286], [600, 300], [650, 383]].forEach(([x, y]) => bolt(B, [x, y, s * Zw], [0, 0, s], 6, "bolts")));
  return B.group();
});

/* ================= battery behind one flat textured panel ================= */
add("battery", "pack", function (ctx) {
  const B = new Builder(ctx, "battery"), geo = ctx.geo, p = clear(geo, out(geo, "batteryBox"), ["mainSpar"], 3), q = K.ccw(p);
  B.add(ext(poly(round(inset(q, -1.5), 8, 3)), 160, 3, 1), "case", "plastic"); // the pack, and the dark filler that closes the gap to the front covers
  B.add(ext(poly([[640, 616], [712, 603], [702, 552], [681, 498], [673, 478], [640, 491]]), 146, 1.5, 1), "case", "plastic");
  fold(B, inset(q, 1), { z0: 85, zone: "panel", r: 8, prof: [[0, 3], [1, 1], [3.4, 0]], ret: 9 });
  both(s => [[534, 626], [676, 600], [650, 520], [486, 590]].forEach(([x, y]) => bolt(B, [x, y, s * 85], [0, 0, s], 5, "bolts", false)));
  // lid with carry handle and power plug, under the red wedge
  const at = (x, y) => mul(T(x, y, 0), RZ(-.21)); B.add(rbox(118, 6, 120, 3, 1.5, 1), "ends", "plastic", at(604, 628)); B.add(cable([[566, 640, 0], [570, 659, 0], [582, 667, 0], [622, 659, 0], [632, 650, 0], [632, 627, 0]], 13, 20, 8), "handle", "rubber"); [[566, 640], [632, 626]].forEach(([x, y]) => B.add(rbox(22, 9, 26, 3, 1, 1), "handle", "plastic", at(x, y))); B.add(rbox(20, 15, 34, 3, 1, 1), "plug", "plastic", at(655, 626)); B.add(rbox(26, 7, 42, 2, 1, 1), "ends", "plastic", at(655, 621)); B.add(rbox(18, 10, 24, 2, 1, 1), "latch", "steel", at(545, 640));
  return B.group();
});
add("batteryTray", "pocket", function (ctx) { // long triangular cover with a raised edge and a sunk pocket, plus the floor the pack sits on
  const B = new Builder(ctx, "batteryTray"), geo = ctx.geo, q = clear(geo, out(geo, "batteryLowerCover"), ["mainSpar", "motorTopRail"], 1.4), o = { z0: 97, zone: "cover", r: 5, prof: [[0, 4], [1.4, 1.2], [4, 0]], ret: 13 };
  const hole = [[466, 549], [474, 559], [560, 523], [622, 497], [614, 494], [556, 519], [466, 525]]; fold(B, q, Object.assign({}, o, { holes: [hole], hd: 9, hr: 3 })); fold(B, inset(K.ccw(hole), -3.5), { z0: 99, zone: "cover", r: 4, prof: [[0, 1.8], [1.6, 0]], ret: 2.2, holes: [hole], hd: 4, hr: 3 }); B.both(ext(poly(inset(K.ccw(hole), -2)), 2, 0, 1), "pocket", "plastic", T(0, 0, 89));
  screw(B, 646, 493, 97, 4.5);
  B.both(ext(poly([[552, 526], [600, 507], [668, 480], [671, 466], [640, 462], [602, 484], [552, 503]]), 3, .5, 1), "tray", "steel", T(0, 0, 80));
  B.add(ext(poly([[482, 569], [560, 536], [640, 500], [640, 495], [558, 531], [480, 564]]), 168, 1, 1), "tray", "steel"); both(s => [[494, 552, 517], [594, 517, 496]].forEach(([x, y, y1]) => { B.add(ext(poly([[x - 11, y1 - 8], [x + 11, y1 - 13], [x + 11, y - 1], [x - 11, y + 7]]), 4, .8, 1), "tray", "steel", T(0, 0, s * 82)); }));
  return B.group();
});

/* ================= seat: the flat V-shaped cushion with six sewn cross ribs ================= */
add("seat", "ribbed", function (ctx, p) {
  const g = base("seat", "outline")(ctx, Object.assign({ style: "flat", ribType: "strip", ribShape: "straight" }, p)), B = new Builder(ctx, "seat"), F = [];
  g.updateMatrixWorld(true); g.traverse(m => { if (!m.isMesh || m.userData.zone !== "top") return; const a = m.geometry.attributes.position.array, ix = m.geometry.index, n = ix ? ix.count : a.length / 3, v = i => { const j = (ix ? ix.getX(i) : i) * 3; return [a[j], a[j + 1], a[j + 2]]; }; for (let i = 0; i < n; i += 3) F.push([v(i), v(i + 1), v(i + 2)]); });
  const yAt = (x, z) => { let y = null; for (const [a, b, c] of F) { const A = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(A) < 1e-6) continue; const u = ((b[0] - x) * (c[2] - z) - (c[0] - x) * (b[2] - z)) / A, v = ((c[0] - x) * (a[2] - z) - (a[0] - x) * (c[2] - z)) / A, w = 1 - u - v; if (u < -1e-3 || v < -1e-3 || w < -1e-3) continue; const h = u * a[1] + v * b[1] + w * c[1]; if (y == null || h > y) y = h; } return y; };
  const nose = Math.max(...ctx.geo.bodyPanels.find(b => b.name === "seat").sidePts.map(q => q[0])) - .4, w = (p.ribWidth || 15) / 2 + 2.6, step = K.detail < 1 ? 11 : 5.6, P = [];
  if (p.ribType !== "none") for (let i = 0; i < (p.ribCount || 0); i++) both(s => { const x = nose - p.ribStart - i * p.ribSpacing + s * w; for (let z = -66; z < 66; z += step) { const a = yAt(x, z), b = yAt(x, z + step * .72); if (a == null || b == null || Math.abs(a - b) > 3) continue; const q = [[x - .75, a + .3, z], [x + .75, a + .3, z], [x + .75, b + .3, z + step * .72], [x - .75, b + .3, z + step * .72]], m = [x, (a + b) / 2 + 1.1, z + step * .36]; for (let k = 0; k < 4; k++) P.push(...q[(k + 1) % 4], ...q[k], ...m); } });
  if (P.length) B.add(K.raw(P), "thread", "vinyl"); B.group().children.slice().forEach(m => g.add(m)); return g;
});

/* ================= front hub with the big silver ring on the right ================= */
add("frontHub", "ring", function (ctx, p) {
  const g = base("frontHub", "hub")(ctx, p), B = new Builder(ctx, "frontHub"), c = ctx.geo.points.frontAxle, M = z => mul(T(c[0], c[1], z), RX(PI / 2));
  B.add(lathe([[37, -3], [51, -3], [52.5, -1], [52.5, 2], [50, 4], [40, 4], [37, 2], [37, -3]], 48), "ring", "alloy", M(52)); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; bolt(B, [c[0] + 45 * Math.cos(a), c[1] + 45 * Math.sin(a), 55.6], [0, 0, 1], 4, "ring", false); }
  B.group().children.slice().forEach(m => g.add(m)); return g;
});
})();

/* ================= a rider's own supermoto wheels, and wider stripes on the ribbed seat cover =================
   Added here and not in catalog.js, which is made by a tool that keeps only stock and shop parts. "own" parts are nothing we found for sale:
   fit "look", own:true, no price and no shop. They show the rider's bike as it is and are never called a fit. */
(function () {
"use strict";
const C = (window.BIKE_DATA["yozma-in10-pro"].catalog || {}).slots; if (!C || C.frontRim.variants.some(v => v.own)) return;
const NOTE = "Your own part, not checked for fit.", own = (id, name, family, params, note) => ({ id, name, brand: null, family, params, fit: "look", own: true, price: null, priceFrom: false, stock: null, url: null, note: NOTE + (note ? " " + note : ""), kitId: null, source: null });
const chrome = { hex: "#d9dbde", finish: "chrome" }, sizes = [["own-sumo", "Your own supermoto wheels, 17 front and 14 rear", 17, 14, "Drawn in the stock wheel sizes."], ["own-sumo-17", "Your own supermoto wheels, 17 front and rear", 17, 17, "Drawn as the common 17 inch supermoto size. The rear is bigger than stock, so measure the swingarm and chain room."]];
sizes.forEach(([id, name, f, r, note]) => {
  [["front", f], ["rear", r]].forEach(([e, inch]) => {
    const tire = { pattern: "street", rimIn: inch }; if (id === "own-sumo-17") Object.assign(tire, e === "front" ? { width: 100, odNominal: 584 } : { width: 120, odNominal: 600 });
    C[e + "Tire"].variants.push(own(id, name.replace("wheels", "tires"), "street", tire, note)); C[e + "Rim"].variants.push(own(id, name, "dropCentre", { rimIn: inch, colors: { rim: chrome } }, note)); });
});
const guts = C.seat.variants.find(v => v.id === "guts-ribbed-seat-cover"); if (guts && guts.params.seatCfg) Object.assign(guts.params.seatCfg, { ribWidth: 14, ribSpacing: 56, ribStart: 112 });   // width and spacing by eye, not from the maker
const P = window.BIKE_DATA["yozma-in10-pro"].catalog.pairs; if (P) [["rearRim", "rearTire"], ["rearTire", "rearRim"], ["frontRim", "frontTire"]].forEach(([a, b]) => P.push({ if: { [a]: "own-sumo-17" }, needs: { [b]: ["own-sumo-17"].concat(a === "frontRim" ? ["own-sumo", "yozma-pro-street", "stock"] : []) }, why: "The tire and the rim must be the same size." }));
})();
