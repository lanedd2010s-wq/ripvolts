/* Heybike V1 (sold as the Villain before): the shapes that make this bike recognisable. Everything else comes from the shared families.
   Millimetres in bike coordinates (CONTRACT.md). No names, logos or factory graphics. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["heybike-v1"] = window.BIKE_DATA["heybike-v1"] || {};
(function () {
'use strict';
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, ID = 'heybike-v1:';
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
/* piecewise linear table [[x, y]...] with rising x */
function tab(t, x) { if (x <= t[0][0]) return t[0][1]; for (var i = 1; i < t.length; i++) if (x <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t[t.length - 1][1]; }
function cr(a, b, c, d, t) { return b.map(function (_, i) { return 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t); }); }
/* smooth curve through points, n steps per span */
function curve(p, n, closed) {
  var o = [], L = p.length, m = closed ? L : L - 1, i, j, g = function (k) { return closed ? p[(k + L) % L] : p[clamp(k, 0, L - 1)]; };
  for (i = 0; i < m; i++) for (j = 0; j < n; j++) o.push(cr(g(i - 1), g(i), g(i + 1), g(i + 2), j / n));
  if (!closed) o.push(p[L - 1]); return o;
}
function line(p, n) { var o = [p[0]]; for (var i = 1; i < p.length; i++) for (var k = 1; k <= n; k++) o.push(p[i].map(function (v, c) { return lerp(p[i - 1][c], v, k / n); })); return o; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
/* grid normals, turned to face out(p) */
function normals(R, out) {
  var n = R.length, m = R[0].length, v = 0, N = R.map(function (r, i) { return r.map(function (p, j) {
    var c = unit(cross(sub(r[Math.min(m - 1, j + 1)], r[Math.max(0, j - 1)]), sub(R[Math.min(n - 1, i + 1)][j], R[Math.max(0, i - 1)][j]))); v += dot(c, out(p)); return c; }); });
  if (v < 0) N.forEach(function (r) { r.forEach(function (c) { c[0] = -c[0]; c[1] = -c[1]; c[2] = -c[2]; }); });
  return { N: N, sg: v < 0 ? -1 : 1 };
}
/* moulded sheet from a grid of points: outer face, inner face th behind it, softened rim.
   pick(i, j) sorts cells into several geometries (marbling, weave). Returns one geometry or a list. */
function sheet(ctx, R, o) {
  var q = normals(R, o.out), N = q.N, th = o.th || 3, n = R.length, m = R[0].length, S = [], k = o.pick ? o.kinds : 1, i, j; for (i = 0; i < k; i++) S.push([]);
  var B = R.map(function (r, a) { return r.map(function (p, b) { var c = N[a][b]; return [p[0] - c[0] * th, p[1] - c[1] * th, p[2] - c[2] * th]; }); });
  function put(L, a, b, c, d, f) { if (f) { var t = b; b = d; d = t; } L.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]); }
  if (o.split) smoothFace();
  function smoothFace() { /* normals averaged by area, kept apart only at the crease columns */
    var pos = [], nor = [], idx = [], cut = [0].concat(o.split, [m - 1]);
    for (var c = 0; c < cut.length - 1; c++) {
      var a0 = cut[c], w = cut[c + 1] - a0 + 1, base = pos.length / 3, A = [], x, y;
      for (x = 0; x < n * w; x++) A.push([0, 0, 0]);
      for (x = 0; x < n - 1; x++) for (y = 0; y < w - 1; y++) { var p = R[x][a0 + y], e = cross(sub(R[x + 1][a0 + y + 1], p), sub(R[x + 1][a0 + y], R[x][a0 + y + 1])); [[x, y], [x, y + 1], [x + 1, y], [x + 1, y + 1]].forEach(function (v) { var t = A[v[0] * w + v[1]]; t[0] -= e[0]; t[1] -= e[1]; t[2] -= e[2]; }); }
      for (x = 0; x < n; x++) for (y = 0; y < w; y++) { var u = unit(A[x * w + y]), v = R[x][a0 + y]; pos.push(v[0], v[1], v[2]); nor.push(u[0], u[1], u[2]); }
      var flip = 0; for (x = 0; x < n * w; x++) flip += dot([nor[(base + x) * 3], nor[(base + x) * 3 + 1], nor[(base + x) * 3 + 2]], N[Math.floor(x / w)][a0 + x % w]);
      if (flip < 0) for (x = base * 3; x < nor.length; x++) nor[x] = -nor[x];
      for (x = 0; x < n - 1; x++) for (y = 0; y < w - 1; y++) { var q0 = base + x * w + y, q1 = q0 + 1, q2 = q0 + w + 1, q3 = q0 + w; if (q.sg < 0) idx.push(q0, q2, q1, q0, q3, q2); else idx.push(q0, q1, q2, q0, q2, q3); }
    }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); o.face = g;
  }
  for (i = 0; i < n - 1; i++) for (j = 0; j < m - 1; j++) {
    var L = S[o.pick ? o.pick(i, j) : 0]; if (!o.split) put(L, R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j], q.sg < 0);
    if (!o.noBack) put(S[0], B[i][j], B[i][j + 1], B[i + 1][j + 1], B[i + 1][j], q.sg > 0);
  }
  function rim(a, b, a2, b2, na, nb, away) { /* two facets so the edge catches light */
    var f = function (p, c, w) { return [p[0] - c[0] * th * 0.45 + w[0] * th * 0.3, p[1] - c[1] * th * 0.45 + w[1] * th * 0.3, p[2] - c[2] * th * 0.45 + w[2] * th * 0.3]; }, ma = f(a, na, away), mb = f(b, nb, away);
    [[a, b, mb, ma], [ma, mb, b2, a2]].forEach(function (z) { var c = cross(sub(z[1], z[0]), sub(z[3], z[0])); put(S[0], z[0], z[1], z[2], z[3], dot(c, away) < 0); });
  }
  if (!o.noRim) {
    for (j = 0; j < m - 1; j++) [[0, 1], [n - 1, n - 2]].forEach(function (e) { rim(R[e[0]][j], R[e[0]][j + 1], B[e[0]][j], B[e[0]][j + 1], N[e[0]][j], N[e[0]][j + 1], unit(sub(R[e[0]][j], R[e[1]][j]))); });
    for (i = 0; i < n - 1; i++) [[0, 1], [m - 1, m - 2]].forEach(function (e) { rim(R[i][e[0]], R[i + 1][e[0]], B[i][e[0]], B[i + 1][e[0]], N[i][e[0]], N[i + 1][e[0]], unit(sub(R[i][e[0]], R[i][e[1]]))); });
  }
  var g = S.map(function (s) { return s.length ? ctx.geoOf.soup(s, o.crease || 30) : null; }); return o.pick ? g : g[0];
}
/* a grid from stations of control points: smooth along, and across either smooth or straight spans with a bulge */
function grid(st, along, spans, straight) {
  var cols = st[0].map(function (_, j) { var c = st.map(function (s) { return s[j]; }); return straight === j ? line(c, along) : curve(c, along); });
  return cols[0].map(function (_, i) {
    var r = [];
    for (var j = 0; j < cols.length - 1; j++) { var a = cols[j][i], b = cols[j + 1][i], n = spans[j][0], w = spans[j][1] || [0, 0, 0]; for (var k = 0; k < n; k++) { var t = k / n, h = 4 * t * (1 - t); r.push([lerp(a[0], b[0], t) + w[0] * h, lerp(a[1], b[1], t) + w[1] * h, lerp(a[2], b[2], t) + w[2] * h]); } }
    r.push(cols[cols.length - 1][i]); return r;
  });
}
function mirror(g) {
  var h = g.clone(), p = h.attributes.position.array, q = h.attributes.normal.array, i; for (i = 2; i < p.length; i += 3) { p[i] = -p[i]; q[i] = -q[i]; }
  if (h.index) { var x = h.index.array; for (i = 0; i < x.length; i += 3) { var t = x[i + 1]; x[i + 1] = x[i + 2]; x[i + 2] = t; } } return h;
}
/* builder: G.add shortcuts */
function Kit(ctx) {
  var G = new T.Group(), K = {
    G: G, ctx: ctx, lite: !!ctx.light, n: function (full, lite) { return ctx.light ? lite : full; },
    add: function (g, zone, kind) { if (g) G.add(g.isObject3D ? g : ctx.mesh(g, zone, kind)); return K; },
    both: function (g, zone, kind) { K.add(g, zone, kind); return K.add(mirror(g), zone, kind); },
    tube: function (p, d, zone, kind, o) { o = Object.assign({ zone: zone, kind: kind || 'powder' }, o || {}); G.add(ctx.tube(p, d, o)); return K; },
    tubes: function (p, d, zone, kind, o) { K.tube(p, d, zone, kind, o); return K.tube(p.map(function (q) { return [q[0], q[1], -q[2]]; }), d, zone, kind, o); },
    /* plate between two z values */
    plate: function (pts, z0, z1, zone, kind, o) { o = Object.assign({ zone: zone, kind: kind || 'alloy' }, o || {}); o.z = (z0 + z1) / 2; G.add(ctx.plate(pts, Math.abs(z1 - z0), o)); return K; },
    plates: function (pts, z0, z1, zone, kind, o) { K.plate(pts, z0, z1, zone, kind, o); return K.plate(pts, -z0, -z1, zone, kind, o); },
    box: function (s, at, rot, zone, kind, r) { G.add(ctx.box(s, { at: at, rot: rot || [0, 0, 0], r: r == null ? 2 : r, zone: zone, kind: kind || 'plastic' })); return K; },
    lathe: function (pr, axis, at, zone, kind, o) { G.add(ctx.lathe(pr, Object.assign({ axis: axis, at: at, zone: zone, kind: kind || 'alloy' }, o || {}))); return K; },
    bolt: function (p, d, s, o) { G.add(ctx.bolt(p, d, s, o || {})); return K; },
    bolts: function (p, d, s, o) { K.bolt(p, d, s, o); return K.bolt([p[0], p[1], -p[2]], [d[0], d[1], -d[2]], s, o); }
  };
  return K;
}
function add(slot, name, fn) { BP.add(slot, ID + name, function (ctx, p) { var K = Kit(ctx); fn(K, ctx, p || {}); return K.G; }); }
function area(p) { var a = 0; for (var i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; }
/* move an outline inwards by d (outwards when d is negative) */
function inset(p, d) {
  var s = area(p) > 0 ? 1 : -1, n = p.length; return p.map(function (q, i) {
    var a = p[(i - 1 + n) % n], b = p[(i + 1) % n], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(u[0], u[1]) || 1, lv = Math.hypot(v[0], v[1]) || 1;
    var m = [-(u[1] / lu + v[1] / lv), u[0] / lu + v[0] / lv], l = Math.hypot(m[0], m[1]) || 1; return [q[0] + m[0] / l * d * s, q[1] + m[1] / l * d * s]; });
}
var RIGHT = function () { return [0, 0, 1]; }, UPW = function () { return [0, 1, 0]; };

function tubeOf(ctx, list, n) { return ctx.geo[list].filter(function (t) { return t.name === n; })[0]; }
function outline(ctx, n) { return ctx.geo.bodyPanels.filter(function (t) { return t.name === n; })[0].sidePts.map(function (p) { return [p[0], p[1]]; }); }
/* depth of the main tubes: straight, then drawn together at the head */
var ZT = [[380, 72], [600, 72], [700, 61], [760, 47], [815, 27], [840, 24]];
function rounded(p, r, n) { /* corner arcs of radius r */
  var o = [], N = p.length, i, k; for (i = 0; i < N; i++) { var a = p[(i + N - 1) % N], b = p[i], c = p[(i + 1) % N], u = unit([a[0] - b[0], a[1] - b[1], 0]), v = unit([c[0] - b[0], c[1] - b[1], 0]), la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), d = Math.min(r, la * 0.45, lc * 0.45), s = [b[0] + u[0] * d, b[1] + u[1] * d], e = [b[0] + v[0] * d, b[1] + v[1] * d];
    if (dot(u, v) < -0.985) { o.push(b); continue; } for (k = 0; k <= n; k++) { var t = k / n, q = 1 - t; o.push([q * q * s[0] + 2 * q * t * b[0] + t * t * e[0], q * q * s[1] + 2 * q * t * b[1] + t * t * e[1]]); } } return o;
}

/* ===================== FRAME: two tubes a side round a flat panel, and a loop that carries the battery ===================== */
add('frame', 'loop', function (K, ctx) {
  var P = ctx.P, Z = 'frame', u = unit(sub(P.headTop, P.headBottom)), hb = P.headBottom, L = Math.hypot(P.headTop[0] - hb[0], P.headTop[1] - hb[1]);
  function on(s) { return [hb[0] + u[0] * s, hb[1] + u[1] * s, 0]; }
  K.tube([on(3), on(L - 3)], 50, Z);
  K.lathe([[20, 0], [28, 0], [28.5, 1.5], [28.5, 9], [26, 12], [20, 12]], u, on(-4), 'bare').lathe([[20, 0], [26, 0], [28.5, 3], [28.5, 10.5], [28, 12], [20, 12]], u, on(L - 8), 'bare');
  ['mainTube', 'diagTube', 'downTube'].forEach(function (n) { var t = tubeOf(ctx, 'frameTubes', n); K.tubes(t.pts, t.dia, Z, 'powder', { spline: true, step: 12, segs: K.n(18, 10) }); });
  ['crossPivot', 'crossLow', 'crossFront', 'crossShock', 'crossSeat'].forEach(function (n) { var t = tubeOf(ctx, 'frameTubes', n); K.tube(t.pts, t.dia, Z, 'powder', { segs: 14 }); });
  /* welds at the head and where the lower loop meets the bar above it */
  [[[796, 769], [55, 21]], [[822, 690], [65, 36]]].forEach(function (w) { var z = tab(ZT, w[0][0]), d = unit([w[1][0], w[1][1], -20]); [1, -1].forEach(function (s) { K.add(ctx.weld([w[0][0] + 6, w[0][1] + 3, s * (z - 1)], [d[0], d[1], d[2] * s], 29, { normal: [0.75, 0.1, s * 0.66], zone: Z })); }); });
  [1, -1].forEach(function (s) { K.add(ctx.weld([727, 617, s * 57], [0.35, 0.93, -0.15 * s], 28, { normal: [0.45, 0.89, 0], zone: Z })); });
  /* gusset behind the head */
  K.plate([[838, 712], [800, 690], [752, 700], [742, 740], [790, 764], [812, 764]], -3.5, 3.5, Z, 'powder', { bevel: 1, holes: [{ at: [786, 726], r: 13 }] });
  /* pivot plates with the round caps outside, joining both tubes to the loop */
  K.plates(rounded([[352, 372], [398, 380], [402, 344], [392, 312], [376, 284], [352, 296], [346, 330]], 12, 4), 77, 85, Z, 'powder', { bevel: 2, holes: [{ at: [P.swingPivot[0], P.swingPivot[1]], r: 9 }] });
  [1, -1].forEach(function (s) { K.lathe([[8, 0], [20, 0], [21, 1.5], [21, 6], [18.5, 8.5], [8, 8.5]], [0, 0, s], [P.swingPivot[0], P.swingPivot[1], s * 84.5], Z, 'powder'); });
  /* peg plates under the loop */
  K.plates(rounded([[508, 268], [566, 268], [560, 248], [544, 242], [522, 244], [512, 252]], 6, 3), 78, 94, Z, 'powder', { bevel: 1.6 });
  /* kickstand ear, left */
  K.plate(rounded([[362, 292], [394, 284], [400, 262], [388, 244], [366, 250], [360, 270]], 8, 3), -78, -88, Z, 'powder', { bevel: 1.4 });
  /* top mount of the shock, off its cross tube */
  var st = P.shockTop; K.plates(rounded([[st[0] - 14, st[1] - 10], [st[0] - 13, st[1] + 12], [st[0] + 6, st[1] + 17], [430, 606], [440, 590], [430, 574], [st[0] + 8, st[1] - 14]], 6, 3), 17, 23, Z, 'powder', { bevel: 1, holes: [{ at: [st[0], st[1]], r: 6 }] });
  /* tabs the panels screw to */
  [[494, 623], [578, 657], [692, 638], [456, 500], [806, 722]].forEach(function (q) { var z = tab(ZT, q[0]); K.box([20, 16, 4], [q[0], q[1], z - 7], null, Z, 'powder', 1.5).box([20, 16, 4], [q[0], q[1], -z + 7], null, Z, 'powder', 1.5); });
});
add('subframe', 'rails', function (K, ctx) {
  var Z = 'subframe'; ['seatRail', 'strut'].forEach(function (n) { var t = tubeOf(ctx, 'subframeTubes', n); K.tubes(t.pts, t.dia, Z, 'powder', { bend: 80, segs: K.n(14, 9) }); });
  ['crossRear', 'crossMid'].forEach(function (n) { var t = tubeOf(ctx, 'subframeTubes', n); K.tube(t.pts, t.dia, Z, 'powder', { segs: 12 }); });
  [1, -1].forEach(function (s) { K.add(ctx.weld([446, 656, s * 69], [-0.85, 0.42, -0.1 * s], 24, { normal: [0.95, 0.3, 0], zone: Z })).add(ctx.weld([414, 594, s * 59.7], [-0.72, 0.69, 0], 18, { normal: [0.95, 0.3, 0], zone: Z })); });
  K.plates([[250, 718], [270, 713], [272, 726], [252, 731]], 40, 44, Z, 'powder').plates([[420, 680], [440, 672], [444, 684], [424, 692]], 44, 48, Z, 'powder');
});

/* ===================== SWINGARM: flat yellow arms, open slot at the axle ===================== */
add('swingarm', 'flat', function (K, ctx) {
  var Z = 'arm', p = outline(ctx, 'swingarmSide'), a = ctx.P.rearAxle, d = unit([1, 0.262, 0]), n = [-d[1], d[0]];
  function at(s, u) { return [a[0] + d[0] * s + n[0] * u, a[1] + d[1] * s + n[1] * u]; }
  var slot = [at(30, 9), at(-34, 9), at(-42, 6), at(-45, 0), at(-42, -6), at(-34, -9), at(30, -9)];
  K.plates(rounded(p, 14, 3), 51, 73, Z, 'powder', { bevel: 3.4, holes: [slot] });
  /* pressed face line, round the slot and along the arm */
  K.plates(rounded(inset(p.filter(function (q) { return q[0] > 30 && q[0] < 350; }), 9), 10, 3), 72, 74.4, Z, 'powder', { bevel: 1.4 });
  /* neck and pivot sleeve between the frame plates */
  K.tube([[ctx.P.swingPivot[0], 337, -66], [ctx.P.swingPivot[0], 337, 66]], 34, Z).box([34, 44, 13], [350, 336, 62], [0, 0, 0.1], Z, 'powder', 3).box([34, 44, 13], [350, 336, -62], [0, 0, 0.1], Z, 'powder', 3);
  /* bridge and the shock ears that stand on it */
  K.tube(tubeOf(ctx, 'swingarmTubes', 'bridge').pts, 34, Z); var sb = ctx.P.shockBottom;
  K.plates(rounded([[sb[0] - 14, sb[1] + 6], [sb[0] - 2, sb[1] + 14], [sb[0] + 14, sb[1] + 6], [312, 344], [300, 330], [240, 326], [246, 344]], 7, 3), 17, 24, Z, 'powder', { bevel: 1.2, holes: [{ at: [sb[0], sb[1]], r: 5.6 }] });
  K.plate(rounded([[236, 330], [330, 352], [330, 340], [236, 318]], 3, 2), -51, 51, Z, 'powder', { bevel: 1.5 });
  /* chain strip on top of the left arm */
  K.plate([[216, 326], [262, 343], [352, 358], [352, 351], [262, 336], [216, 319]], -56, -72, 'slider', 'plastic', { bevel: 2 });
});
add('axleBlocks', 'plates', function (K, ctx) {
  var a = ctx.P.rearAxle, ang = Math.atan(0.262), d = [Math.cos(ang), Math.sin(ang), 0];
  [1, -1].forEach(function (s) { K.box([46, 30, 5], [a[0], a[1], s * 76.6], [0, 0, ang], 'block', 'alloy', 2).box([26, 17, 20], [a[0], a[1], s * 63], [0, 0, ang], 'block', 'alloy', 2);
    K.tube([[a[0] - d[0] * 14, a[1] - d[1] * 14, s * 62], [a[0] - d[0] * 66, a[1] - d[1] * 66, s * 62]], 7, 'bare', 'steel', { segs: 10 }).bolt([a[0] - d[0] * 47, a[1] - d[1] * 47, s * 62], [-d[0], -d[1], 0], 8, { nut: true, zone: 'bare' }); });
});
add('fasteners', 'set', function (K, ctx) {
  var P = ctx.P, pv = P.swingPivot, z = function (q, d) { return tab(ZT, q[0]) + d; };
  K.tube([[pv[0], pv[1], -92], [pv[0], pv[1], 92]], 15, 'bolts', 'steel').bolts([pv[0], pv[1], 92.6], [0, 0, 1], 12, { head: 'button' });
  ['shockTop', 'shockBottom'].forEach(function (n) { K.tube([[P[n][0], P[n][1], -24], [P[n][0], P[n][1], 24]], 10, 'bolts', 'steel').bolts([P[n][0], P[n][1], 23.6], [0, 0, 1], 10, { head: 'flange' }); });
  K.bolts([522, 258, 94], [0, 0, 1], 8, { head: 'flange' }).bolts([552, 258, 94], [0, 0, 1], 8, { head: 'flange' }).bolts([600, 262, 86], [0, 0, 1], 6, { head: 'button' });
});

/* ===================== MOTOR: ribbed case low at the back of the loop, drives the left chain ===================== */
add('motor', 'mid', function (K, ctx) {
  var c = ctx.P.motorCentre, R = 80, w = 44, i, n = K.n(40, 24), o = [];
  for (i = 0; i < n; i++) [[-0.5, R - 6], [-0.25, R - 6], [-0.18, R], [0.18, R], [0.25, R - 6]].forEach(function (q) { var a = (i + q[0]) / n * 2 * PI; o.push([c[0] + Math.cos(a) * q[1], c[1] + Math.sin(a) * q[1]]); });
  K.plate(o, -w + 6, w - 6, 'case', 'alloy', { bevel: 1 });
  [1, -1].forEach(function (s) { K.lathe([[0, 0], [R - 2, 0], [R - 2, 5], [R - 7, 8], [36, 8], [32, 5], [0, 5]], [0, 0, s], [c[0], c[1], s * (w - 7)], 'caps', 'alloy'); for (i = 0; i < 6; i++) { var a = (i + 0.5) / 6 * 2 * PI; K.bolt([c[0] + (R - 12) * Math.cos(a), c[1] + (R - 12) * Math.sin(a), s * (w + 1)], [0, 0, s], 5, { head: 'button' }); } });
  K.tube([[c[0], c[1], -w], [c[0], c[1], -62]], 14, 'shaft', 'steel');
  /* ribbed cover each side, under the lower panel */
  var p = outline(ctx, 'ribbedCase'), P1 = rounded(p, 10, 3); K.plates(P1, 57, 66, 'cover', 'plastic', { bevel: 2 }).plate(rounded(inset(p, 5), 8, 3), -57, 57, 'cover', 'plastic', { bevel: 1 });
  function cut(x0) { /* a slanted rib clipped to the cover */ var a = [x0, 330], b = [x0 - 62, 236], L = [], k; for (k = 0; k <= 30; k++) { var q = [lerp(a[0], b[0], k / 30), lerp(a[1], b[1], k / 30)], inP = false, e, f; for (e = 0, f = p.length - 1; e < p.length; f = e++) if ((p[e][1] > q[1]) !== (p[f][1] > q[1]) && q[0] < (p[f][0] - p[e][0]) * (q[1] - p[e][1]) / (p[f][1] - p[e][1]) + p[e][0]) inP = !inP; if (inP) L.push(q); } return L; }
  for (i = 0; i < 10; i++) { var L = cut(420 + i * 13.5); if (L.length < 4) continue; var a1 = L[1], b1 = L[L.length - 2]; K.tubes([[a1[0], a1[1], 66], [b1[0], b1[1], 66]], 6, 'cover', 'plastic', { rect: [6, 5, 1.6], segs: 6 }); }
});

/* ===================== BATTERY inside the loop, and the clipped plate across its front ===================== */
add('battery', 'pack', function (K, ctx) {
  var p = [[694, 594], [622, 400], [588, 312], [556, 308], [566, 352], [560, 400], [520, 424], [440, 432], [470, 456], [560, 508], [640, 556]];
  K.plate(rounded(p, 12, 3), -58, 58, 'case', 'plastic', { bevel: 3 });
  for (var i = 0; i < 3; i++) K.plate(rounded(inset(p, 7 + i * 9), 10, 2), 57.5 + i, 59 + i, 'case', 'plastic', { bevel: 0.4 }).plate(rounded(inset(p, 7 + i * 9), 10, 2), -57.5 - i, -59 - i, 'case', 'plastic', { bevel: 0.4 });
  K.tube([[660, 572, -26], [652, 588, -20], [652, 588, 20], [660, 572, 26]], 9, 'handle', 'rubber', { bend: 10 }).box([22, 14, 34], [600, 536, 18], [0, 0, 0.52], 'plug', 'plastic', 3);
});
add('batteryTray', 'plate', function (K, ctx) {
  /* the plate lies along the loop: s runs up it, z across */
  var a = [607, 304], b = [727, 628], d = unit([b[0] - a[0], b[1] - a[1], 0]), n = [d[1], -d[0], 0], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  function mat(s, h, z) { return new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(d[0], d[1], 0), new T.Vector3(-n[0], -n[1], 0)).setPosition(a[0] + d[0] * s + n[0] * h, a[1] + d[1] * s + n[1] * h, z || 0); }
  function lay(pts, depth, s, h, z, zone, kind, o) { var g = ctx.geoOf.plate(pts, depth, o || {}); g.applyMatrix4(mat(s, h, z)); K.add(g, zone, kind); }
  function rr(w, h, r) { return rounded([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r, 3); }
  lay(rr(112, L, 8), 5, L / 2, 6, 0, 'cover', 'plastic', { bevel: 1.8 });
  /* pressed pattern: bars that turn a corner, in two columns */
  [[0.2, 1], [0.42, -1], [0.55, 1], [0.76, -1]].forEach(function (q) { [-1, 1].forEach(function (s) { var z = s * 23, y = L * q[0], t = q[1];
    lay([[-15, 26 * t], [-9, 26 * t], [-9, -20 * t], [15, -20 * t], [15, -26 * t], [-15, -26 * t]].map(function (c) { return [c[0] * s, c[1]]; }), 4, y, 9.6, z, 'cover', 'plastic', { bevel: 1.6 }); }); });
  /* four spring clips, two at each end */
  [0.1, 0.9].forEach(function (q) { [-1, 1].forEach(function (s) { lay(rr(30, 19, 4), 4, L * q, 9.4, s * 27, 'clips', 'steel', { bevel: 1 }); lay(rr(13, 14, 3), 6, L * q + 1, 12.6, s * 27, 'clips', 'steel', { bevel: 1.2 }); var g = new T.Vector3(0, 0, 0).applyMatrix4(mat(L * q, 11.4, s * 39)); K.bolt([g.x, g.y, g.z], n, 4, { head: 'button' }); }); });
  /* returned edges to the tubes, floor under the pack */
  [1, -1].forEach(function (s) { K.box([10, L - 20, 4], [a[0] + d[0] * L / 2 + n[0] * 1, a[1] + d[1] * L / 2 + n[1] * 1, s * 55], [0, 0, Math.atan2(d[1], d[0]) - PI / 2], 'cover', 'plastic', 1.5); });
  K.box([88, 5, 116], [560, 279, 0], [0, 0, 0.02], 'cover', 'plastic', 2);
});

/* ===================== CONTROLLER behind the upper panel; its finned back shows above the shock ===================== */
add('controller', 'box', function (K, ctx) {
  var p = [[462, 604], [494, 626], [600, 668], [690, 702], [676, 640], [600, 592], [500, 534], [440, 500], [446, 546]];
  K.plate(rounded(p, 12, 3), -50, 50, 'case', 'plastic', { bevel: 3 });
  var i, m = K.n(9, 6); for (i = 0; i < m; i++) K.plate([[466, 608], [446, 548], [438, 500], [431, 502], [438, 552], [456, 610]], lerp(-46, 42, i / (m - 1)), lerp(-46, 42, i / (m - 1)) + 4, 'fins', 'alloy', { bevel: 0.6 });
  [-24, 0, 24].forEach(function (z) { K.box([12, 16, 12], [470, 510, z], [0, 0, 0.52], 'plugs', 'plastic', 2); });
});
add('wiring', 'loom', function (K, ctx) {
  function c(p, d, z, o) { K.tube(p, d, z, 'rubber', Object.assign({ spline: true, segs: K.n(10, 6), step: 14 }, o || {})); }
  /* fat ribbed sleeve between the frame and the fork */
  var S = [[742, 664, 0], [776, 660, -6], [812, 656, -20], [846, 654, -34], [866, 664, -40]], pth = curve(S, 8), i;
  c(S, 17, 'sleeve'); for (i = 1; i < pth.length - 1; i += K.lite ? 2 : 1) { var a = pth[i - 1], b = pth[i + 1]; K.lathe([[7.6, -1.5], [11.6, -1.5], [11.6, 1.5], [7.6, 1.5]], unit(sub(b, a)), pth[i], 'sleeve', 'rubber', { segs: K.n(14, 9), closed: true }); }
  c([[866, 664, -40], [872, 700, -36], [858, 760, -34], [846, 810, -33], [838, 850, -32], [822, 884, -30]], 8, 'loom');
  [[-8, 'phaseU'], [4, 'phaseV'], [16, 'phaseW']].forEach(function (q) { c([[474, 414, q[0]], [456, 436, q[0]], [440, 468, q[0]], [452, 498, q[0]], [470, 512, q[0]]], 7, q[1]); });
  c([[604, 540, 18], [620, 566, 16], [632, 596, 8], [628, 612, 4]], 8, 'power'); c([[690, 690, 6], [716, 680, 4], [742, 664, 0]], 12, 'loom');
  c([[474, 640, 40], [420, 668, 44], [300, 690, 44], [190, 716, 40], [160, 716, 18]], 4.5, 'loom');
});

/* ===================== PANELS ===================== */
function upperZ(x, y) { return tab(ZT, x) + 6; }
function skin(ctx, pts, s, zf, o) { return ctx.panel(pts, Object.assign({ side: s, thickness: 2.6, edge: 10, kind: 'plastic', zAt: function (x, y, d) { var r = 5, k = clamp(d / r, 0, 1); return s * (zf(x, y) - 3.2 * (1 - Math.sqrt(Math.max(0, 1 - (1 - k) * (1 - k))))); } }, o || {})); }
add('sideShrouds', 'upper', function (K, ctx) {
  var p = rounded(outline(ctx, 'upperPanel'), 9, 3);
  /* long pressed field low at the back, and a crease that rises to the head */
  var f = [[476, 540], [500, 596], [520, 604], [640, 650], [664, 643], [662, 634], [560, 576], [490, 536]];
  function zf(x, y) { var c = tab([[600, 700], [660, 688], [720, 690], [812, 728]], x), k = smooth((c + 9 - y) / 26) * smooth((x - 540) / 150); return upperZ(x, y) - 4 * k; }
  [1, -1].forEach(function (s) {
    K.add(skin(ctx, p, s, zf, { zone: 'panel' }));
    K.add(ctx.panel(rounded(f, 9, 3), { side: s, thickness: 0.8, edge: 12, zone: 'field', kind: 'plastic', zAt: function (x, y, d) { return s * (zf(x, y) + 0.7 + 1.6 * smooth(d / 7)); } }));
    [[494, 623], [578, 657], [692, 638], [456, 500], [806, 722]].forEach(function (q) { K.bolt([q[0], q[1], s * (zf(q[0], q[1]) + 0.2)], [0, 0, s], 5, { head: 'button', washer: true }); });
  });
});
add('sidePanels', 'lower', function (K, ctx) {
  var p = rounded(outline(ctx, 'lowerPanel'), 10, 3), z = function () { return 75; };
  /* colour above a slanted line, black below */
  var f = [[688, 588], [657, 488], [620, 466], [540, 420], [450, 368], [424, 354], [420, 372], [426, 420], [438, 440], [462, 454], [512, 484], [602, 535], [676, 579]];
  [1, -1].forEach(function (s) {
    K.add(skin(ctx, p, s, z, { zone: 'panel' })).add(ctx.panel(rounded(f, 6, 3), { side: s, thickness: 0.7, edge: 14, zone: 'flash', kind: 'plastic', zAt: function () { return s * 75.9; } }));
    [[468, 452], [684, 578], [622, 412], [534, 300], [402, 360]].forEach(function (q) { K.bolt([q[0], q[1], s * 75.8], [0, 0, s], 5, { head: 'button' }); });
  });
});
/* black filler between seat and head */
add('tankCover', 'nose', function (K, ctx) {
  var st = [[694, 742, 36], [716, 767, 34], [740, 774, 31], [770, 780, 27], [800, 784, 22], [826, 787, 17]].map(function (s) { var b = tab([[694, 738], [820, 786]], s[0]) - 6, w = s[2]; return [[s[0], b, -w - 9], [s[0], s[1] - 3, -w], [s[0], s[1], -w * 0.6], [s[0], s[1] + 0.6, 0], [s[0], s[1], w * 0.6], [s[0], s[1] - 3, w], [s[0], b, w + 9]]; });
  K.add(sheet(ctx, grid(st, K.n(4, 2), [[2], [2], [3], [3], [2], [2]]), { th: 3, out: UPW, crease: 40 }), 'cover', 'plastic').bolts([780, 780, 20], [0, 1, 0.3], 5, { head: 'button' });
});

/* ===================== TAIL: two black layers, pointed ===================== */
add('rearFender', 'blade', function (K, ctx) {
  var st = [[162, 748, 734, 52], [130, 762, 731, 56], [108, 769, 731, 59], [60, 775, 735, 60], [0, 781, 751, 53], [-40, 783.5, 763, 43], [-72, 784.5, 774, 26], [-88, 783, 779, 11], [-94, 781.5, 780, 3]].map(function (s) { var t = s[1], b = s[2], w = s[3]; return [[s[0], b, -w], [s[0], lerp(b, t, 0.62), -w * 1.02], [s[0], t - (t - b) * 0.06, -w * 0.74], [s[0], t - 1, -w * 0.4], [s[0], t + 1, 0], [s[0], t - 1, w * 0.4], [s[0], t - (t - b) * 0.06, w * 0.74], [s[0], lerp(b, t, 0.62), w * 1.02], [s[0], b, w]]; });
  K.add(sheet(ctx, grid(st, K.n(4, 2), [[3], [2], [2], [2], [2], [2], [2], [3]]), { th: 3, out: UPW, crease: 22 }), 'fender', 'plastic');
  /* raised strakes laid on each side */
  var k = [[112, 757, 746, 60.5], [70, 762, 747, 61.8], [10, 768, 758, 56], [-34, 773, 768, 46.5], [-62, 777, 775.4, 33]].map(function (s) { return [[s[0], s[1], s[3] - 2.4], [s[0], lerp(s[1], s[2], 0.45), s[3] + 2.2], [s[0], s[2], s[3] + 0.6]]; });
  K.both(sheet(ctx, grid(k, K.n(4, 2), [[2], [2]]), { th: 2.2, out: RIGHT, crease: 26 }), 'strake', 'plastic');
  K.bolts([134, 741, 57], [0, 0, 1], 5, { head: 'button' });
});

/* ===================== FRONT PLATE: black shield with two thin yellow lines ===================== */
var FACE = [[682, 957], [700, 949], [760, 929], [800, 912], [826, 899]];
function faceAt(y, z, out) { var a = tab(FACE, y - 12), b = tab(FACE, y + 12), l = Math.hypot(24, b - a), n = [24 / l, (a - b) / l], k = Math.abs(z) / 60; return [tab(FACE, y) - 15 * k * k * k + n[0] * (out || 0), y + n[1] * (out || 0), z]; }
add('numberPlate', 'shield', function (K, ctx) {
  var W = [[682, 20], [690, 30], [704, 40], [760, 54], [806, 60], [820, 56], [826, 44]], R = [];
  [826, 824, 820, 813, 806, 794, 780, 766, 750, 734, 718, 704, 696, 690, 685, 682].forEach(function (y) { var w = tab(W, y); R.push(curve([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map(function (u) { return faceAt(y, u * w); }), K.n(3, 2))); });
  K.add(sheet(ctx, R, { th: 3, out: function () { return [1, 0.4, 0]; }, crease: 32 }), 'plate', 'plastic');
  /* line down each side, hooked in at the foot */
  [1, -1].forEach(function (s) { var a = [[808, 50], [770, 45], [730, 37], [702, 30]].map(function (q, i) { return [faceAt(q[0], s * (q[1] - 0.8 - i * 0.7), 0.9), faceAt(q[0], s * (q[1] + 0.8 + i * 0.5), 0.9)]; }); K.add(sheet(ctx, a, { th: 0.7, out: function () { return [1, 0.4, 0]; }, crease: 60 }), 'line', 'vinyl');
    var h = [[702, 30], [716, 26], [733, 21]].map(function (q, i) { return [faceAt(q[0], s * (q[1] - 2.6 + i * 1.1), 0.9), faceAt(q[0], s * (q[1] + 1.4 - i * 0.6), 0.9)]; }); K.add(sheet(ctx, h, { th: 0.7, out: function () { return [1, 0.4, 0]; }, crease: 60 }), 'line', 'vinyl'); });
  K.tubes([[892, 800, 40], [904, 806, 40]], 9, 'mount', 'plastic').tubes([[926, 700, 22], [942, 702, 22]], 9, 'mount', 'plastic');
  K.bolts(faceAt(806, 40, 0.4), [0.92, 0.38, 0], 5, { head: 'button' }).bolts(faceAt(700, 14, 0.4), [0.92, 0.38, 0], 5, { head: 'button' });
});

/* ===================== TAIL LIGHT on a wire loop under the tail; the turn-signal one is wider ===================== */
add('taillight', 'pod', function (K, ctx, p) {
  var c = ctx.P.taillight, w = p.w || 84, h = p.h || 15, a = -0.32;
  K.box([20, h + 4, w], [c[0] + 4, c[1], 0], [0, 0, a], 'housing', 'plastic', 4).box([12, h, w - 6], [c[0] - 6, c[1] - 0.6, 0], [0, 0, a], 'lens', 'lamp', 3.4);
  var n = 6, i; for (i = 0; i < n; i++) K.box([1.4, h * 0.5, 7], [c[0] - 12.4, c[1] + 1.4, (i - (n - 1) / 2) * (w - 22) / (n - 1)], [0, 0, a], 'leds', 'lamp', 0.6);
  if (p.signals) [1, -1].forEach(function (s) { K.box([12.4, h * 0.9, 20], [c[0] - 6.4, c[1] - 0.6, s * (w / 2 - 12)], [0, 0, a], 'signal', 'lamp', 3); });
  K.tubes([[c[0] + 12, c[1] + 3, w * 0.3], [c[0] + 28, c[1] - 2, w * 0.32], [c[0] + 44, c[1] + 8, w * 0.36], [c[0] + 46, c[1] + 24, w * 0.38]], 4, 'bracket', 'steel', { spline: true, segs: 7 });
  K.tube([[c[0] + 10, c[1] + 6, 8], [c[0] + 22, c[1] + 14, 8], [c[0] + 30, c[1] + 26, 6]], 3.6, 'bracket', 'rubber', { spline: true, segs: 6 });
});
/* plain shapes where the printed kit goes: roof line on the upper panel, stripes on arm and lower panel */
add('graphics', 'marks', function (K, ctx) {
  function strip(p, s, z) { K.add(ctx.panel(p, { side: s, thickness: 0.5, edge: 14, zone: 'mark', kind: 'vinyl', zAt: function (x) { return s * (typeof z === 'function' ? z(x) : z); } })); }
  [1, -1].forEach(function (s) {
    strip([[496, 566], [510, 606], [612, 643], [616, 638], [518, 598], [502, 566]], s, function (x) { return tab(ZT, x) + 9.2; });
    [[0, 0], [16, -5]].forEach(function (q) { strip([[96 + q[0], 262 + q[1]], [104 + q[0], 262 + q[1]], [150 + q[0], 285 + q[1]], [142 + q[0], 285 + q[1]]], s, 75.2); });
    strip([[470, 366], [560, 418], [572, 418], [482, 366]], s, 76.6);
  });
});

/* key lock: a round barrel in the right upper panel */
add('keySwitch', 'lock', function (K, ctx) {
  var c = ctx.P.keySwitch, z = tab(ZT, c[0]) + 1.5; K.lathe([[0, 0], [12, 0], [13, 1], [13, 5.6], [11.4, 7], [8.6, 7], [8, 5.8], [0, 5.8]], 'z', [c[0], c[1], z], 'pod', 'plastic').lathe([[0, 0], [7.8, 0], [7.8, 1], [7, 1.6], [0, 1.6]], 'z', [c[0], c[1], z + 5.4], 'barrel', 'steel').box([1.6, 8, 0.8], [c[0], c[1], z + 7], [0, 0, 0.4], 'pod', 'plastic', 0.2);
});
/* ===================== SHOCK: close black spring, red collar, and a fat bottle on an arm behind it ===================== */
add('shock', 'bottle', function (K, ctx) {
  var A = ctx.P.shockBottom, B = ctx.P.shockTop, L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L, 0], q = [-d[1], d[0], 0], tilt = Math.atan2(d[1], d[0]) - PI / 2;
  function at(s, o, z) { return [A[0] + d[0] * s + q[0] * (o || 0), A[1] + d[1] * s + q[1] * (o || 0), z || 0]; }
  function rev(pr, s, o, z, k) { K.lathe(pr, d, at(s, o), z, k); }
  K.box([26, 30, 30], at(13), [0, 0, tilt], 'body', 'alloy', 5); K.lathe([[5.5, -15], [13, -15], [13, 15], [5.5, 15]], 'z', at(0), 'bare');
  rev([[0, 26], [31, 26], [33, 29], [33, 35], [24, 41], [0, 41]], 0, 0, 'body', 'alloy'); rev([[0, 36], [7, 36], [7, 130], [0, 130]], 0, 0, 'shaft', 'steel'); rev([[7, 40], [15, 40], [17, 46], [16, 70], [11, 78], [7, 78]], 0, 0, 'bump', 'rubber');
  rev([[0, 118], [21, 118], [23, 122], [23, L - 40], [27, L - 36], [27, L - 14], [23, L - 10], [0, L - 10]], 0, 0, 'body', 'alloy'); rev([[23, L - 62], [33, L - 62], [33, L - 55], [29, L - 51], [23, L - 51]], 0, 0, 'body', 'alloy');
  K.box([26, 30, 30], at(L - 8), [0, 0, tilt], 'body', 'alloy', 5); K.lathe([[5.5, -15], [13, -15], [13, 15], [5.5, 15]], 'z', at(L), 'bare');
  /* spring with a red ring where the two rates meet */
  function coil(s0, s1, N) { var p = [], m = Math.round(N * K.n(16, 11)), i; for (i = 0; i <= m; i++) { var t = i / m, a = t * N * 2 * PI, s = lerp(s0, s1, t), c = at(s); p.push([c[0] + q[0] * Math.cos(a) * 27, c[1] + q[1] * Math.cos(a) * 27, Math.sin(a) * 27]); } K.tube(p, 9.4, 'spring', 'steel', { spline: true, step: K.n(12, 18), segs: K.n(8, 6) }); }
  coil(39, 84, 2.6); coil(98, L - 66, 5.2); rev([[23, 86], [33.5, 86], [33.5, 95], [23, 95]], 0, 0, 'collar', 'alloy');
  /* bottle: silver ends, black sleeve; arm across the top */
  var o = 74, b0 = 118, b1 = 214; rev([[0, b0], [21, b0], [24, b0 + 3], [24, b0 + 17], [23, b0 + 18], [23, b1 - 24], [24, b1 - 23], [24, b1 - 4], [21, b1], [0, b1]], 0, o, 'reservoir', 'alloy'); rev([[23.1, b0 + 19], [24.4, b0 + 19], [24.4, b1 - 25], [23.1, b1 - 25]], 0, o, 'sleeve', 'plastic');
  [b0 + 22, b1 - 28].forEach(function (s) { rev([[24.3, s], [24.9, s], [24.9, s + 2.2], [24.3, s + 2.2]], 0, o, 'stripe', 'vinyl'); });
  var a0 = at(L - 20, 14), a1 = at(b1 - 6, o); K.plate(rounded([[a0[0] + 8, a0[1] + 14], [a1[0] - 6, a1[1] + 12], [a1[0] - 12, a1[1] + 2], [a1[0] + 6, a1[1] - 4], [a0[0] + 2, a0[1] - 8]], 4, 2), -11, 11, 'body', 'alloy', { bevel: 2 });
});
})();
