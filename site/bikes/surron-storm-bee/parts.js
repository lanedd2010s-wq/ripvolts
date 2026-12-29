/* Sur-Ron Storm Bee, off-road version: the shapes that make this bike recognisable. Everything else comes from the shared families.
   Millimetres in bike coordinates (CONTRACT.md). Chain on the LEFT, rear disc on the RIGHT. No names, logos or maker's artwork. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["surron-storm-bee"] = window.BIKE_DATA["surron-storm-bee"] || {};
(function () {
'use strict';
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, ID = 'surron-storm-bee:';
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
  var own = !o.split && !o.pick; if (own) o = Object.assign({}, o, { split: folds() });
  if (o.split) smoothFace();
  function folds() { /* columns where the surface turns by more than the crease angle */
    var C = [], cos = Math.cos((o.crease || 30) * PI / 180), a, b; function face(x, y) { return unit(cross(sub(R[x + 1][y + 1], R[x][y]), sub(R[x + 1][y], R[x][y + 1]))); }
    for (b = 1; b < m - 1; b++) { var t = 0; for (a = 0; a < n - 1; a++) t += dot(face(a, b - 1), face(a, b)); if (t / (n - 1) < cos) C.push(b); } return C;
  }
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
  var g = S.map(function (s) { return s.length ? ctx.geoOf.soup(s, o.crease || 30) : null; }); if (own) return join(o.face, g[0]); return o.pick ? g : g[0];
}
function join(a, b) {
  if (!b) return a; var P = [], N = []; [a, b].forEach(function (g) { var p = g.attributes.position, q = g.attributes.normal, x = g.index, c = x ? x.count : p.count, i, k; for (i = 0; i < c; i++) { k = x ? x.getX(i) : i; P.push(p.getX(k), p.getY(k), p.getZ(k)); N.push(q.getX(k), q.getY(k), q.getZ(k)); } });
  var X = []; for (var t = 0; t < P.length / 3; t++) X.push(t);
  var r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); r.setIndex(X); return r;   /* indexed, because mirror() turns the corners through the index */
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


/* rounded box section swept along stations [x, y, z, height, width]; height lies in the side view, across the path */
function beam(K, st, r, steps) {
  var ctx = K.ctx, rows = st.map(function (s, i) {
    var a = st[Math.max(0, i - 1)], b = st[Math.min(st.length - 1, i + 1)], d = unit([b[0] - a[0], b[1] - a[1], 0]), n = [-d[1], d[0]], h = s[3] / 2, w = s[4] / 2, k = K.n(3, 2), o = [], c, j;
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(function (q) { for (j = 0; j <= k; j++) { var t = (q[2] + j / k) * PI / 2, u = q[0] * (h - r) + r * Math.cos(t), v = q[1] * (w - r) + r * Math.sin(t); o.push([s[0] + n[0] * u, s[1] + n[1] * u, s[2] + v]); } });
    return o;
  });
  return ctx.geoOf.loft(rows, { steps: K.n(steps || 3, 2), crease: 32 });
}
/* side view band from [top, bottom, zIn, zOut] stations, edges rolled */
function band(K, st, r, steps) {
  return K.ctx.geoOf.loft(st.map(function (s) {
    var x = s[0], t = s[1], b = s[2], a = s[3], z = s[4], q = Math.min(r, (z - a) * 0.45, (t - b) * 0.45), e = q * 0.3;
    return [[t, a + q], [t, z - q], [t - e, z - e], [t - q, z], [(t + b) / 2, z + 0.6], [b + q, z], [b + e, z - e], [b, z - q], [b, a + q], [b + e, a + e], [b + q, a], [(t + b) / 2, a], [t - q, a], [t - e, a + e]].map(function (c) { return [x, c[0], c[1]]; });
  }), { steps: K.n(steps || 4, 2), crease: 30 });
}
/* height z of a panel grid at side view point x, y (null outside it) */
function hit(R, x, y) {
  for (var i = 0; i < R.length - 1; i++) for (var j = 0; j < R[0].length - 1; j++) {
    var q = [R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j]];
    for (var k = 0; k < 2; k++) {
      var a = q[0], b = q[k + 1], c = q[k + 2], D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(D) < 1e-6) continue;
      var u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / D, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / D, w = 1 - u - v;
      if (u > -1e-4 && v > -1e-4 && w > -1e-4) return u * a[2] + v * b[2] + w * c[2];
    }
  }
  return null;
}
function skin(R) { return { th: 0.8, out: RIGHT, noBack: true, noRim: true, crease: 60 }; }
function lathe2(K, pr, at, zone, kind, o) { K.lathe(pr, 'z', at, zone, kind, o); return K.lathe(pr, [0, 0, -1], [at[0], at[1], -at[2]], zone, kind, o); }
function mir(p) { return p.map(function (q) { return [q[0], q[1], -q[2]]; }); }
var UP3 = function () { return [0, 1, 0]; };

/* ===================== FRAME: bare alloy ===================== */
var CAST = [[700, 800], [672, 793], [640, 780], [621, 768], [601, 764], [567, 763], [528, 768], [509, 773], [485, 773], [468, 767], [463, 749], [469, 713], [478, 654], [487, 605], [485, 563], [500, 554], [535, 551], [551, 556], [559, 576], [585, 624], [615, 683], [644, 717], [674, 736], [700, 748]];
var WIN = [[508, 730], [516, 741], [557, 736], [568, 728], [538, 677], [527, 673]];
add('frame', 'frame', function (K, ctx) {
  var P = ctx.P, ht = P.headTop, hb = P.headBottom, u = unit(sub(ht, hb)), pv = P.swingPivot, Z = 'frame';
  function on(s) { return [hb[0] + u[0] * s, hb[1] + u[1] * s, 0]; }
  var L = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]);
  K.lathe([[24, 0], [33, 0], [34.5, 2], [34.5, 13], [31, 17], [30, L / 2], [31, L - 17], [34.5, L - 13], [34.5, L - 2], [33, L], [24, L]], u, hb, Z, 'alloy');
  /* cast neck behind the head tube */
  K.plate([[985, 1046], [1012, 1040], [1056, 942], [1058, 922], [1030, 922], [975, 936], [955, 962], [958, 996], [968, 1026]], -34, 34, Z, 'alloy', { bevel: 6, smooth: 2 });
  K.plates([[990, 1026], [1006, 1022], [1036, 955], [1028, 944], [985, 954], [972, 972], [976, 1004]], 33, 37, Z, 'alloy', { bevel: 1.8, smooth: 2 });
  /* straight side beams */
  K.both(beam(K, [[1030, 962, 26, 62, 24], [990, 943, 40, 62, 32], [935, 914, 66, 60, 38], [860, 873, 91, 58, 38], [785, 826, 99, 58, 38], [690, 770, 99, 58, 38], [660, 753, 99, 57, 38]], 8), Z, 'alloy');
  /* rear casting with the triangular window, raised rim, weld seam */
  K.plates(CAST, 79, 118, Z, 'alloy', { bevel: 5, smooth: 1, holes: [WIN] });
  K.plates(inset(WIN, -7), 117, 120, Z, 'alloy', { bevel: 1.7, smooth: 1, holes: [inset(WIN, -1.5)] });
  K.plates([[482, 566], [496, 560], [540, 557], [552, 578], [534, 600], [500, 604]], 116, 121, Z, 'alloy', { bevel: 1.8, smooth: 1 });
  /* lower legs, set outside the swingarm */
  K.plates([[485, 566], [554, 566], [549, 526], [546, 500], [578, 484], [589, 460], [582, 436], [560, 424], [566, 396], [552, 384], [530, 398], [516, 420], [506, 457], [494, 516]], 89, 111, Z, 'alloy', { bevel: 3, smooth: 1 });
  /* feet */
  K.plates([[548, 412], [578, 410], [594, 366], [610, 345], [657, 340], [670, 326], [657, 309], [598, 306], [574, 314], [534, 340], [540, 362], [530, 396]], 76, 104, Z, 'alloy', { bevel: 6, smooth: 2 });
  /* cradle */
  var C = [[1052, 934, 22], [996, 801, 48], [967, 720, 58], [950, 676, 62], [941, 598, 64], [929, 515, 66], [913, 441, 66], [881, 370, 66], [836, 330, 66], [787, 319, 66], [664, 319, 70], [612, 323, 82]];
  K.tubes(C, 34, Z, 'alloy', { spline: true, segs: K.n(14, 9) });
  K.add(ctx.weld([1048, 926, 23], [0.38, 0.9, -0.2], 34, { zone: Z })).add(ctx.weld([1048, 926, -23], [0.38, 0.9, 0.2], 34, { zone: Z }));
  K.add(ctx.weld([655, 319.5, 71], [1, 0, 0], 34, { zone: Z })).add(ctx.weld([655, 319.5, -71], [1, 0, 0], 34, { zone: Z }));
  /* cross pieces: shock mount, front of cradle, under the motor, feet */
  K.tube([[492, 755, -82], [492, 755, 82]], 28, Z, 'alloy').tube([[948, 672, -60], [948, 672, 60]], 24, Z, 'alloy').tube([[836, 330, -60], [836, 330, 60]], 22, Z, 'alloy').tube([[560, 327, -80], [560, 327, 80]], 28, Z, 'alloy').tube([[690, 319, -60], [690, 319, 60]], 22, Z, 'alloy');
  K.plates([[498, 740], [506, 758], [498, 774], [430, 798], [414, 792], [413, 776], [424, 770], [478, 748]], 19, 27, Z, 'alloy', { bevel: 1.8, smooth: 1, holes: [{ at: [P.shockTop[0], P.shockTop[1]], r: 6 }] });
  K.tubes([[930, 640, 66], [912, 640, 78]], 14, Z, 'alloy');
  /* black rubber guard with raised scales over the legs, round pivot cap */
  K.plates([[488, 556], [551, 556], [547, 526], [544, 500], [573, 484], [584, 460], [577, 438], [556, 427], [556, 404], [546, 396], [531, 401], [518, 421], [508, 457], [496, 516]], 110, 113.4, 'guard', 'rubber', { bevel: 1.5, smooth: 1 });
  var G = ctx.geoOf.plate([[-5.4, 0], [0, 4.2], [5.4, 0], [0, -4.2]], 1.5, { bevel: 0.6 }), M = [], T4 = T.Matrix4;
  for (var y = 408; y < 544; y += K.n(9, 13)) for (var c = 0; c < 4; c++) { var xl = tab([[404, 536], [420, 524], [457, 514], [516, 501], [548, 493]], y) + 8, xr = tab([[404, 541], [432, 527], [470, 525], [492, 533], [516, 537], [548, 542]], y) - 6, x = xl + c * 13 + (Math.round(y / 9) % 2) * 6; if (x < xr) [1, -1].forEach(function (s) { M.push(new T4().makeTranslation(x, y, s * 113.6)); }); }
  if (M.length) K.G.add(ctx.instances(G, M, { zone: 'guard', kind: 'rubber' }));
  lathe2(K, [[0, 0], [25, 0], [25, 6], [22.5, 9], [16, 9], [15, 7], [0, 7]], [pv[0], pv[1], 110.5], 'cap', 'plastic');
});
add('fasteners', 'bolts', function (K, ctx) {
  var P = ctx.P, pv = P.swingPivot;
  K.tube([[pv[0], pv[1], -111], [pv[0], pv[1], 111]], 16, 'pivot', 'steel');
  K.bolts([P.shockTop[0], P.shockTop[1], 27], [0, 0, 1], 10, { head: 'flange' }).bolts([492, 584, 121], [0, 0, 1], 8, { head: 'button' });
  K.bolts([528, 562, 118], [0, 0, 1], 8, { head: 'button' }).bolts([648, 325, 104], [0, 0, 1], 8, { head: 'flange' }).bolts([558, 390, 104], [0, 0, 1], 8, { head: 'flange' });
  K.bolts([1008, 1002, 37], [0, 0, 1], 8, { head: 'flange' }).bolts([1022, 964, 37], [0, 0, 1], 8, { head: 'flange' });
  K.bolts([484, 752, 118], [0, 0, 1], 8, { head: 'button' });
});

/* ===================== WHITE REAR ARM: cover and seat carrier in one ===================== */
var SUB = [ /* top [x,y,z], bottom [x,y,z] */
  [[489, 619, 129], [476, 596, 129]], [[472, 645, 130], [452, 593, 130]], [[430, 676, 130], [420, 624, 130]], [[384, 710, 127], [372, 660, 129]], [[352, 750, 123], [326, 700, 127]], [[334, 792, 118], [284, 735, 125]],
  [[322, 826, 112], [240, 771, 124]], [[300, 852, 110], [200, 804, 123]], [[230, 874, 114], [164, 836, 123]], [[150, 892, 118], [130, 872, 123]], [[92, 918, 120], [92, 902, 122]], [[58, 938, 121], [50, 932, 121]]];
add('subframe', 'arm', function (K, ctx) {
  var R = grid(SUB, K.n(4, 2), [[K.n(8, 5), [0, 0, 5]]]);
  K.both(sheet(ctx, R, { th: 7, out: RIGHT, crease: 40 }), 'arm', 'plastic');
  /* raised line down the strut */
  K.both(sheet(ctx, grid([[[474, 621, 132.6], [472, 616, 132.6]], [[425, 656, 136.4], [421, 644, 136.4]], [[376, 694, 134.8], [370, 680, 135.2]], [[338, 742, 130.8], [326, 724, 131.8]], [[294, 794, 125], [282, 778, 126.8]], [[232, 842, 120.6], [228, 838, 121]], [[196, 856, 119.6], [195, 855, 119.7]]], K.n(4, 2), [[3]]), { th: 4, out: RIGHT, crease: 40 }), 'arm', 'plastic');
  K.tube([[236, 842, -114], [236, 842, 114]], 22, 'cross', 'alloy').tube([[120, 899, -116], [120, 899, 116]], 18, 'cross', 'alloy').tube([[418, 650, -126], [418, 650, -100]], 14, 'cross', 'alloy').tube([[418, 650, 100], [418, 650, 126]], 14, 'cross', 'alloy');
  /* seat rails joining the arm to the frame, hidden under the seat */
  K.tubes([[118, 902, 46], [236, 853, 50], [330, 805, 60], [470, 762, 88]], 20, 'cross', 'alloy', { bend: 90 });
  lathe2(K, [[9, -14], [14, -14], [14, 3], [9, 3]], [468, 611, 131], 'cross', 'alloy');
  K.bolts([468, 611, 135], [0, 0, 1], 10, { head: 'flange', washer: true }).bolts([300, 820, 118], [0, 0.1, 1], 6, { head: 'button' });
});

/* ===================== SWINGARM ===================== */
add('swingarm', 'arm', function (K, ctx) {
  var pv = ctx.P.swingPivot, Z = 'arm';
  K.both(band(K, [[570, 474, 438, 71, 85], [545, 482, 428, 71, 85], [512, 476, 418, 71, 86], [492, 471, 412, 72, 88], [468, 468, 405, 73, 104], [444, 465, 400, 73, 111], [404, 456, 387, 73, 112], [356, 443, 367, 73, 112], [246, 412, 347, 73, 112], [126, 368, 322, 74, 112], [66, 351, 310, 74, 112], [44, 346, 305, 74, 112]], 9), Z, 'alloy');
  /* open box end */
  K.plates([[48, 346], [10, 341], [-34, 337], [-40, 330], [-40, 306], [-32, 295], [-22, 291], [48, 305]], 76, 110, Z, 'alloy', { bevel: 2.4, holes: [[[30, 333], [30, 306], [-30, 303], [-30, 331]]] });
  /* pivot tube (kept clear of the chain on the left) and bosses */
  K.tube([[pv[0], pv[1], -46], [pv[0], pv[1], 84]], 48, Z, 'alloy').tube([[pv[0], pv[1], -72], [pv[0], pv[1], -44]], 30, Z, 'alloy');
  lathe2(K, [[8, 0], [27, 0], [27, 14], [25, 16.5], [8, 16.5]], [pv[0], pv[1], 70], Z);
  /* bridge ahead of the tire, with lugs for the linkage */
  K.add(ctx.geoOf.loft([-78, -60, -30, 0, 30, 60, 78].map(function (z) { var h = 24 + 5 * Math.pow(Math.abs(z) / 78, 2); return curve([[372, 404 + h], [380, 404], [372, 404 - h], [340, 404 - h], [334, 404], [338, 404 + h]].map(function (p) { return [p[0], p[1], z]; }), 3, true); }), { steps: K.n(3, 2), crease: 50 }), Z, 'alloy');
  K.plates([[350, 386], [378, 392], [400, 362], [418, 340], [412, 322], [396, 320], [380, 334]], 32, 40, Z, 'alloy', { bevel: 2, smooth: 1 });
  /* chain slider on the left arm */
  K.plate([[556, 484], [500, 478], [440, 470], [372, 456], [366, 448], [440, 460], [500, 468], [556, 474]], -52, -84, 'slider', 'plastic', { bevel: 2, smooth: 1 });
  K.bolt([505, 474, -84], [0, 0.1, -1], 5, { head: 'button' });
});
add('linkage', 'link', function (K, ctx) {
  var sb = ctx.P.shockBottom, B = 'bare';
  K.plates([[436, 398], [450, 407], [464, 398], [470, 372], [452, 356], [420, 324], [402, 318], [390, 328], [396, 346]], 19, 28, 'rocker', 'alloy', { bevel: 2, smooth: 2, holes: [[[446, 376], [452, 368], [424, 342], [416, 346]]] });
  K.tube([[405, 334, -44], [405, 334, 44]], 12, B, 'steel').tube([[463, 374, -44], [463, 374, 44]], 12, B, 'steel').tube([[sb[0], sb[1], -30], [sb[0], sb[1], 30]], 11, B, 'steel');
  K.plates([[455, 384], [470, 386], [530, 352], [566, 340], [572, 326], [560, 314], [544, 320], [456, 364], [450, 374]], 30, 38, 'rod', 'alloy', { bevel: 2, smooth: 1 });
  [[405, 334, 44], [463, 374, 42], [sb[0], sb[1], 28]].forEach(function (p) { K.bolts(p, [0, 0, 1], 10, { head: 'flange' }); });
});
add('shock', 'shock', function (K, ctx) {
  var A = ctx.P.shockBottom, B = ctx.P.shockTop, L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L, 0], q = [-d[1], d[0], 0], ry = [0, 0, Math.atan2(d[1], d[0]) - PI / 2];
  function at(s, o) { return [A[0] + d[0] * s + q[0] * (o || 0), A[1] + d[1] * s + q[1] * (o || 0), 0]; }
  function rev(pr, z, k) { K.lathe(pr, d, at(0), z, k); }
  K.box([26, 32, 28], at(14), ry, 'body', 'alloy', 5); K.lathe([[6, -15], [14, -15], [14, 15], [6, 15]], 'z', at(0), 'body');
  rev([[0, 26], [34, 26], [40, 30], [40, 35], [28, 40], [0, 40]], 'collar', 'alloy'); rev([[8, 34], [8, 200]], 'shaft', 'steel'); rev([[8, 42], [17, 42], [19, 50], [17, 84], [8, 92]], 'bumper', 'rubber');
  rev([[8, 190], [25, 190], [27, 194], [27, 352], [28, 356], [28, 374], [22, 378], [0, 378]], 'body', 'alloy'); rev([[27, 326], [40, 326], [40, 332], [36, 336], [36, 346], [27, 346]], 'collar', 'alloy');
  K.box([26, 26, 30], at(L - 12), ry, 'body', 'alloy', 5); K.lathe([[6, -17], [15, -17], [15, 17], [6, 17]], 'z', at(L), 'body');
  /* spring: nine coils, the end ones closed */
  var p = [], N = 9.2, W0 = 11.4, m = Math.round(N * K.n(16, 11)), R = 33, e = 0.8; for (var i = 0; i <= m; i++) { var t = i / m * N, a = t * 2 * PI, f = t < e ? 0.03 * t / e : t > N - e ? 1 - 0.03 * (N - t) / e : lerp(0.03, 0.97, (t - e) / (N - 2 * e)), s = lerp(41, 320, f); p.push([at(s)[0] + q[0] * Math.cos(a) * R, at(s)[1] + q[1] * Math.cos(a) * R, Math.sin(a) * R]); }
  K.tube(p, W0, 'spring', 'steel', { spline: true, step: K.n(12, 18), segs: K.n(8, 6) });
  /* bottle beside the top, on the right */
  K.lathe([[0, 676], [17, 676], [20, 679], [20, 748], [17, 751], [0, 751]], 'y', [419, 0, 63], 'reservoir', 'alloy').lathe([[0, 751], [9, 751], [9, 757], [0, 757]], 'y', [419, 0, 63], 'collar', 'alloy');
  K.tube([[424, 758, 12], [421, 762, 44], [419, 746, 62]], 14, 'body', 'alloy', { bend: 16 });
});

/* ===================== MOTOR, GEARBOX, CONTROLLER, BATTERY ===================== */
var MC = [762, 418];
add('motor', 'motor', function (K, ctx) {
  var at = [MC[0], MC[1], 0], n = K.n(56, 30), M = [], i;
  K.lathe([[0, -48], [88, -48], [90, -46], [90, 43], [88, 45], [0, 45]], 'z', at, 'case', 'alloy').lathe([[0, -89], [76, -89], [78, -87], [78, -46], [0, -46]], 'z', at, 'case', 'alloy');
  K.lathe([[0, -111], [80, -111], [84, -109], [84, -88], [0, -88]], 'z', at, 'case', 'alloy').lathe([[60, -114], [86, -114], [91, -110], [91, -100], [60, -100]], 'z', at, 'case', 'alloy', { segs: K.n(64, 32) });
  /* ring of thin gold fins */
  var g = ctx.geoOf.box([12, 21, 2.6], { r: 0 }); for (i = 0; i < n; i++) { var a = i / n * 2 * PI; if (Math.abs(a - 1.2) > 0.62) continue; var m = new T.Matrix4().makeRotationZ(a); m.setPosition(MC[0] + Math.cos(a) * 87.5, MC[1] + Math.sin(a) * 87.5, -99); M.push(m.multiply(new T.Matrix4().makeRotationX(PI / 2))); }
  K.G.add(ctx.instances(g, M, { zone: 'fins', kind: 'alloy' }));
  /* cooling ribs round the body, cable outlet */
  for (i = 0; i < 6; i++) K.lathe([[89, -40 + i * 14], [92.5, -39 + i * 14], [92.5, -36 + i * 14], [89, -35 + i * 14]], 'z', at, 'case', 'alloy');
  K.box([62, 26, 34], [800, 494, -90], [0, 0, -0.42], 'case', 'plastic', 5);
  K.plates([[850, 372], [888, 380], [896, 396], [884, 408], [850, 412]], 26, 36, 'case', 'alloy', { bevel: 2 });
  K.bolts([882, 394, 36], [0, 0, 1], 10, { head: 'flange' });
  K.lathe([[74, -114.4], [76, -114.4], [76, -112], [74, -112]], 'z', at, 'case', 'alloy');
});
var GB = [[591, 484], [602, 501], [631, 513], [660, 511], [738, 514], [777, 513], [798, 501], [815, 457], [821, 417], [810, 383], [785, 368], [717, 363], [678, 363], [658, 378], [620, 403], [605, 437], [593, 467]];
add('motorCover', 'covers', function (K, ctx) {
  /* RIGHT: bronze side case */
  K.plate(GB, 72, 98, 'cover', 'alloy', { bevel: 6, smooth: 2 });
  K.plate(inset(GB, 12), 96, 106, 'cover', 'alloy', { bevel: 5, smooth: 2 });
  /* cast ribs fanning out from the big boss */
  [[634, 470], [650, 488], [676, 497], [706, 500]].forEach(function (p, i) { var c = [752, 407], d = [p[0] - c[0], p[1] - c[1]], l = Math.hypot(d[0], d[1]), n = [-d[1] / l, d[0] / l], a = [c[0] + d[0] / l * 30, c[1] + d[1] / l * 30]; K.plate([[a[0] + n[0] * 5, a[1] + n[1] * 5], [p[0] + n[0] * 2.4, p[1] + n[1] * 2.4], [p[0] - n[0] * 2.4, p[1] - n[1] * 2.4], [a[0] - n[0] * 5, a[1] - n[1] * 5]], 103, 109.5, 'ridge', 'alloy', { bevel: 2, smooth: 1 }); });
  K.lathe([[0, 0], [31, 0], [31, 5], [28, 7], [0, 7]], 'z', [752, 407, 105], 'ridge', 'alloy').lathe([[0, 0], [24, 0], [24, 6], [21.5, 8], [14, 8], [13, 6.5], [0, 6.5]], 'z', [752, 407, 109], 'cap', 'plastic');
  K.lathe([[0, 0], [13, 0], [13, 7], [11, 8.5], [0, 8.5]], 'z', [772, 478, 103], 'cap', 'plastic').box([17, 3.4, 3], [772, 478, 112], [0, 0, 0.5], 'cap', 'plastic', 1);
  K.lathe([[7, 0], [11, 0], [11, 4], [9.5, 5], [7, 5]], 'z', [630, 398 + 18, 100], 'cap', 'plastic').lathe([[0, 0], [7.4, 0], [7.4, 3], [0, 3.6]], 'z', [630, 416, 100], 'window', 'glass');
  var E = inset(GB, 6), l = 0, i, seg = E.map(function (p, k) { var b = E[(k + 1) % E.length]; return Math.hypot(b[0] - p[0], b[1] - p[1]); }), tot = seg.reduce(function (a, b) { return a + b; }, 0);
  for (i = 0; i < 14; i++) { var s = (i + 0.4) * tot / 14, k = 0; while (s > seg[k]) s -= seg[k++]; var a = E[k], b = E[(k + 1) % E.length], t = s / seg[k]; K.lathe([[0, 0], [8.6, 0], [7.2, 5.4], [6.4, 6], [0, 6]], 'z', [lerp(a[0], b[0], t), lerp(a[1], b[1], t), 93], 'cover', 'alloy').bolt([lerp(a[0], b[0], t), lerp(a[1], b[1], t), 99], [0, 0, 1], 5, { head: 'socket' }); }
  /* LEFT: bronze disc on the motor with a sunken open ring */
  var c = [MC[0], MC[1], 0], ax = [0, 0, -1];
  K.lathe([[0, 111], [61, 111], [61, 116.6], [58.5, 119], [50, 119], [48.6, 116.8], [0, 116.8]], ax, c, 'cover', 'alloy', { segs: K.n(60, 30) });
  for (i = 0; i < 6; i++) { var h = (i + 0.5) * PI / 3; K.bolt([MC[0] + Math.cos(h) * 54.5, MC[1] + Math.sin(h) * 54.5, -119], ax, 5, { head: 'button' }); }
});
add('primaryDrive', 'gearbox', function (K, ctx) {
  var D = ctx.P.driveSprocket;
  K.plate(inset(GB, 2), 44, 73, 'case', 'alloy', { bevel: 3, smooth: 2 });
  K.plate([[592, 482], [604, 499], [631, 509], [668, 505], [676, 470], [672, 410], [656, 384], [622, 406], [606, 437], [594, 465]], -40, 46, 'case', 'alloy', { bevel: 5, smooth: 2 });
  K.lathe([[0, -44], [24, -44], [26, -41], [26, -36], [0, -36]], 'z', [D[0], D[1], 0], 'seal', 'rubber'); K.tube([[D[0], D[1], -68], [D[0], D[1], -38]], 20, 'shaft', 'steel');
  K.lathe([[0, 0], [15, 0], [15, 5], [0, 5]], [0, 0, -1], [D[0], D[1], -64], 'shaft', 'steel');
  K.bolt([648, 506, -30], [0, 1, 0], 8, { head: 'flange' }).plates([[640, 498], [636, 526], [652, 526], [662, 498]], 30, 40, 'case', 'alloy', { bevel: 2 });
});
var BB = [[602, 569], [645, 594], [690, 622], [744, 682], [768, 738]], BF = [[602, 916], [699, 916], [723, 895], [745, 838], [768, 778]];
add('battery', 'pack', function (K, ctx) {
  var rows = [], k = K.n(4, 2);
  function ring(y, w, d) {
    var xb = tab(BB, y) + d, xf = tab(BF, y) - d, r = Math.min(16, (xf - xb) / 2 - 2), o = [];
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (c, i) { for (var j = 0; j <= k; j++) { var a = (i + j / k) * PI / 2; o.push([(c[0] > 0 ? xf - r : xb + r) + r * Math.cos(a), y, c[1] * (w - r) + r * Math.sin(a)]); } }); return o;
  }
  /* four long steps, each a little narrower than the one below */
  [[603, 640, 95], [646, 680, 91], [686, 718, 86], [724, 764, 74]].forEach(function (s) { rows.push(ring(s[0], s[2] - 3, 2), ring(s[0] + 4, s[2], 0), ring(s[1] - 5, s[2], 0), ring(s[1], s[2] - 5, 2), ring(s[1] + 0.6, s[2] - 9, 6), ring(s[1] + 5.4, s[2] - 9, 6)); });
  rows.pop(); K.add(ctx.geoOf.loft(rows, { steps: 1, crease: 30 }), 'case', 'powder');
  [625, 663, 702].forEach(function (y, i) { K.box([190 - i * 12, 3, 3], [770 + i * 4, y, [95, 91, 86][i]], null, 'case', 'powder', 1).box([190 - i * 12, 3, 3], [770 + i * 4, y, -[95, 91, 86][i]], null, 'case', 'powder', 1); });
  /* clips at the bottom, handle, plug */
  [660, 850].forEach(function (x) { K.box([12, 12, 3], [x, 612, 95.4], null, 'clip', 'steel', 1.4).box([12, 12, 3], [x, 612, -95.4], null, 'clip', 'steel', 1.4); K.bolts([x, 612, 96.9], [0, 0, 1], 5, { head: 'button' }); });
  K.tube([[790, 752, -30], [790, 782, -26], [790, 782, 26], [790, 752, 30]], 10, 'handle', 'rubber', { bend: 10 }).box([44, 26, 40], [866, 738, 22], [0, 0, -0.35], 'plug', 'plastic', 4);
});
add('batteryTray', 'support', function (K) {
  K.box([344, 6, 150], [742, 596.5, 0], null, 'tray', 'alloy', 2);
  [1, -1].forEach(function (s) { K.box([344, 16, 5], [742, 597, s * 77], null, 'tray', 'alloy', 1.5); });
  K.tube([[912, 594, -72], [912, 594, 72]], 14, 'tray', 'alloy');
  K.tubes([[912, 594, 70], [936, 590, 66]], 12, 'tray', 'alloy').box([20, 6, 210], [580, 594, 0], null, 'tray', 'alloy', 2);
  K.bolts([590, 594, 79.5], [0, 0, 1], 6, { head: 'button' }).bolts([890, 597, 79.5], [0, 0, 1], 6, { head: 'button' });
});
add('controller', 'slab', function (K, ctx) {
  K.plate([[572, 580], [570, 534], [620, 516], [790, 530], [798, 558], [720, 580]], -72, 72, 'case', 'alloy', { bevel: 4 });
  for (var i = 0; i < 7; i++) { var y = 523 + i * 8.6, a = y < 533 ? lerp(604, 568, (y - 523) / 10) : 568, b = y > 560 ? lerp(792, 728, (y - 560) / 18) : (y < 529 ? 745 : 796); K.box([b - a, 4, 176], [(a + b) / 2, y, 0], null, 'case', 'alloy', 1.2); }
  K.box([26, 30, 90], [808, 545, 0], null, 'plug', 'plastic', 4);
  /* black ribbed box on the right of the neck */
  K.box([54, 58, 22], [985, 985, 49], [0, 0, -0.42], 'case', 'alloy', 4); for (i = 0; i < 6; i++) { var t = -20 + i * 8; K.box([46, 3, 10], [985 + t * 0.41, 985 + t * 0.91, 63], [0, 0, -0.42], 'case', 'alloy', 1); }
});
add('coolingSystem', 'radiators', function (K, ctx) {
  var st = [[712, 950, 976, 84, 134], [760, 952, 986, 82, 144], [810, 955, 998, 80, 150], [860, 965, 1010, 80, 156], [893, 976, 1014, 82, 156]];
  K.both(ctx.geoOf.loft(st.map(function (s) { return [[s[1], s[0], s[3]], [s[1], s[0], s[4]], [s[2] - 6, s[0], s[4]], [s[2] - 6, s[0], s[3]]]; }), { steps: 1, crease: 20 }), 'core', 'alloy');
  /* front frame and slats facing the wind */
  var n = K.n(13, 8), X = st.map(function (s) { return [s[0], s[2]]; }), W = st.map(function (s) { return [s[0], s[4]]; }), I = st.map(function (s) { return [s[0], s[3]]; });
  for (var i = 0; i < n; i++) { var y = 720 + i * (166 / (n - 1)), z0 = tab(I, y), z1 = tab(W, y); [1, -1].forEach(function (s) { K.box([14, 3, z1 - z0], [tab(X, y) - 4, y, s * (z0 + z1) / 2], [0, 0, -0.5], 'slats', 'plastic', 0.8); }); }
  K.tubes(st.map(function (s) { return [s[2] - 2, s[0], s[4]]; }), 9, 'slats', 'plastic').tubes(st.map(function (s) { return [s[2] - 2, s[0], s[3]]; }), 9, 'slats', 'plastic');
  [1, -1].forEach(function (s) { K.box([34, 12, 54], [962, 709, s * 109], [0, 0, 0], 'core', 'alloy', 4).box([42, 12, 76], [993, 895, s * 119], [0, 0, 0], 'core', 'alloy', 4); });
  K.tubes([[962, 708, 104], [958, 655, 96], [957, 575, 94], [938, 480, 94], [908, 425, 100], [864, 428, 72], [842, 430, 34]], 17, 'hose', 'rubber', { spline: true, segs: K.n(12, 8) });
  K.tube([[986, 890, -84], [975, 862, -40], [975, 862, 40], [986, 890, 84]], 17, 'hose', 'rubber', { bend: 24, segs: K.n(12, 8) });
  K.tubes([[962, 704, 104], [961, 694, 103]], 21, 'clip', 'steel');
  K.tubes([[965, 740, 90], [968, 735, 62]], 10, 'clip', 'steel').tubes([[978, 850, 84], [1016, 852, 42]], 10, 'clip', 'steel');
});
add('wiring', 'loom', function (K, ctx) {
  /* three thick orange cables looping from the motor up and forward to the controller */
  for (var i = 0; i < 3; i++) K.tube([[786 + i * 15, 500 - i * 6, -96], [800 + i * 17, 528 - i * 2, -110], [806 + i * 17, 556 + i * 4, -115], [788 + i * 13, 572 + i * 6, -114], [766 + i * 11, 566 + i, -106], [754 + i * 14, 550, -84]], 13, 'power', 'rubber', { spline: true, segs: K.n(12, 8) });
  /* electronics box and loom under the seat */
  K.box([230, 60, 92], [668, 818, 0], [0, 0, 0.5], 'box', 'plastic', 8).box([60, 34, 60], [806, 902, 0], [0, 0, 0.5], 'box', 'plastic', 6);
  K.tube([[866, 738, 40], [872, 790, 30], [840, 880, 14], [800, 896, 10]], 14, 'loom', 'rubber', { spline: true }).tube([[812, 912, -16], [880, 942, -26], [950, 968, -44], [990, 1030, -46], [1010, 1080, -24], [1030, 1120, -14], [1044, 1140, -10]], 11, 'loom', 'rubber', { spline: true });
  K.tube([[850, 930, -20], [935, 900, -36], [968, 800, -40], [966, 700, -38], [972, 660, -14]], 9, 'loom', 'rubber', { spline: true });
  /* round horn above the front guard */
  K.lathe([[0, -12], [22, -12], [24, -9], [36, -4], [38, 0], [38, 6], [35, 8], [31, 5], [12, 4], [9, 7], [0, 7]], [1, 0.06, 0], [988, 668, 0], 'horn', 'plastic').box([26, 30, 5], [962, 670, 0], [0, 0, 0], 'horn', 'plastic', 1);
});
add('chargePort', 'cap', function (K) {
  K.lathe([[0, 0], [23, 0], [23, 5], [20, 7], [0, 7]], [-0.15, 1, 0], [905, 997, 0], 'housing', 'plastic').lathe([[0, 6], [16, 6], [17, 8], [17, 13], [15, 15], [0, 15]], [-0.15, 1, 0], [905, 997, 0], 'cap', 'rubber');
  for (var i = 0; i < 12; i++) { var a = i * PI / 6; K.box([3, 6, 3], [905 + Math.cos(a) * 17 - 1.6, 1007.5 + Math.cos(a) * 2.5, Math.sin(a) * 17], null, 'cap', 'rubber', 1); }
});

/* ===================== GUARDS ===================== */
add('skidPlate', 'guards', function (K, ctx) {
  var path = [[968, 640], [966, 600], [956, 545], [945, 479], [933, 421], [908, 370], [872, 328], [838, 306], [790, 296], [713, 295.5]], wd = [80, 70, 66, 74, 86, 88, 88, 87, 86, 84], c = curve(path.map(function (p, i) { return [p[0], p[1], wd[i]]; }), K.n(4, 2));
  function along(f) { f = clamp(f, 0, c.length - 1); var i = Math.min(c.length - 2, Math.floor(f)), k = f - i; return c[i].map(function (v, j) { return lerp(v, c[i + 1][j], k); }); }
  var R = c.map(function (p0, i) { var o = [];
    [[-1, -22], [-1, -10], [-0.94, -2], [-0.8, 0], [-0.4, 2.5], [0, 3], [0.4, 2.5], [0.8, 0], [0.94, -2], [1, -10], [1, -22]].forEach(function (q) { var f = i + (1 - Math.pow(Math.abs(q[0]), 1.6)) * c.length * 0.1 * (1 - i / (c.length - 1)), p = along(f), a = along(f - 1), b = along(f + 1), d = unit([b[0] - a[0], b[1] - a[1], 0]), n = [-d[1], d[0]], w = c[i][2]; o.push([p[0] + n[0] * q[1], p[1] + n[1] * q[1], q[0] * w]); }); return o; });
  K.add(sheet(ctx, R, { th: 4, out: function (q) { return [q[0] - 760, q[1] - 520, q[2] * 1.2]; }, crease: 40 }), 'plate', 'plastic');
  /* rows of slots on the front */
  for (var r = 0; r < 4; r++) { var i = Math.round((0.36 + r * 0.075) * (c.length - 1)), p = c[i], q2 = c[i + 1], an = Math.atan2(q2[1] - p[1], q2[0] - p[0]); [-40, 0, 40].forEach(function (z) { K.box([8, 3, 26 - r * 3], [p[0] + 2.2 - Math.abs(z) * 0.03, p[1], z], [0, 0, an], 'vents', 'black', 1); }); }
  /* white three-cornered side plate */
  K.plates([[731, 591], [762, 601], [893, 601], [918, 595], [934, 580], [928, 541], [918, 482], [907, 453], [892, 453], [881, 482], [854, 512], [815, 551], [776, 571]], 97, 101, 'side', 'plastic', { bevel: 1.6, smooth: 1, holes: [[[868, 560], [908, 574], [899, 502], [890, 500]], [[792, 582], [800, 588], [812, 572], [804, 567]], [[814, 584], [822, 590], [836, 570], [828, 564]], [[837, 586], [845, 592], [860, 568], [852, 562]]] });
  K.tubes([[918, 583, 78], [918, 583, 98]], 11, 'mount', 'alloy').tubes([[900, 466, 78], [900, 466, 98]], 11, 'mount', 'alloy').tubes([[752, 590, 86], [752, 590, 98]], 11, 'mount', 'alloy');
  K.bolts([918, 583, 101], [0, 0, 1], 6, { head: 'button' }).bolts([900, 466, 101], [0, 0, 1], 6, { head: 'button' }).bolts([752, 591, 101], [0, 0, 1], 6, { head: 'button' });
  K.bolts([728, 304, 85.5], [0, 0, 1], 6, { head: 'button' }).bolts([948, 590, 84], [0, 0, 1], 6, { head: 'button' });
});
add('chainGuard', 'cover', function (K) {
  K.plate([[567, 532], [588, 532], [647, 510], [668, 502], [662, 453], [651, 413], [631, 423], [613, 440], [604, 474], [583, 512]], -78, -87, 'guard', 'plastic', { bevel: 2.4, smooth: 1, holes: [[[624, 500], [654, 490], [653, 482], [622, 492]], [[620, 480], [652, 470], [651, 462], [619, 472]], [[622, 458], [649, 449], [647, 441], [625, 449]]] });
  [[655, 497], [645, 425]].forEach(function (p) { K.tube([[p[0], p[1], -36], [p[0], p[1], -80]], 12, 'guard', 'plastic').bolt([p[0], p[1], -87], [0, 0, -1], 6, { head: 'button' }); });
});
add('chainGuide', 'guide', function (K) {
  var o = [[134, 280], [160, 284], [206, 299], [212, 266], [198, 232], [182, 216], [150, 210], [136, 216], [130, 246]];
  K.plate([[134, 280], [160, 284], [190, 292], [193, 262], [184, 232], [176, 216], [150, 210], [136, 216], [130, 246]], -43, -47, 'guide', 'plastic', { bevel: 1.2, smooth: 1 }).plate(o, -72, -76, 'guide', 'plastic', { bevel: 1.6, smooth: 1, holes: [[[150, 268], [190, 278], [194, 264], [152, 256]]] });
  K.box([64, 16, 23], [168, 224, -59], [0, 0, 0.37], 'block', 'plastic', 3).box([50, 8, 23], [174, 279, -59], [0, 0, 0.3], 'block', 'plastic', 2);
  K.plate([[164, 278], [196, 288], [202, 332], [172, 324]], -75, -80, 'guide', 'plastic', { bevel: 1.4 });
  [[150, 217], [188, 231], [174, 281]].forEach(function (p) { K.bolt([p[0], p[1], -75], [0, 0, -1], 5, { head: 'button' }); });
});
add('rearDiscGuard', 'fin', function (K) {
  K.plate([[47, 306], [82, 314], [147, 324], [136, 268], [120, 231], [89, 206], [70, 216], [49, 196], [62, 246], [51, 276]], 84, 89, 'guard', 'plastic', { bevel: 1.8, smooth: 1, holes: [[[84, 296], [92, 298], [84, 238], [76, 234]], [[104, 290], [112, 292], [104, 246], [96, 242]]] });
  K.bolt([70, 303, 89], [0, 0, 1], 5, { head: 'button' }).bolt([130, 313, 89], [0, 0, 1], 5, { head: 'button' });
});
add('forkGuards', 'wrap', function (K, ctx) {
  var a = ctx.P.forkLowerClamp, tn = Math.tan((ctx.S.rakeDeg || 25.7) * PI / 180), z = (ctx.S.forkSpacing || 212) / 2, dir = unit([tn, -1, 0]), fw = [-dir[1], dir[0], 0];
  function ring(y, r, span, lift) { var c = [a[0] + (a[1] - y) * tn, y], o = [], n = K.n(14, 8); for (var i = 0; i <= n; i++) { var t = lerp(-span, span, i / n) * PI / 180, f = Math.cos(t) * (r + (lift || 0)), s = Math.sin(t) * (r + (lift || 0)); o.push([c[0] + fw[0] * f, c[1] + fw[1] * f, z + s]); } return o; }
  function wrap(rows, th, zone) { K.both(sheet(ctx, rows, { th: th, noBack: th < 2, out: function (q) { return [q[0] - (a[0] + (a[1] - q[1]) * tn), 0, q[2] - z]; }, crease: 40 }), zone, 'plastic'); }
  wrap([ring(652, 33, 50), ring(640, 35, 78), ring(600, 36, 105), ring(530, 36, 112), ring(470, 37, 112), ring(415, 38, 104), ring(388, 38, 80)], 3.4, 'guard');
  wrap([ring(622, 37.6, 62), ring(585, 38, 74), ring(560, 38, 40)], 1, 'accent'); wrap([ring(520, 38, 70), ring(480, 38.8, 86), ring(452, 39.4, 50)], 1, 'dark'); wrap([ring(440, 39.6, 78), ring(420, 40, 90), ring(408, 40.2, 84)], 1, 'accent');
  [600, 440].forEach(function (y) { var c = a[0] + (a[1] - y) * tn; K.bolts([c - 4, y, z + 36], [0, 0, 1], 5, { head: 'button' }); });
  K.G.children.forEach(function (c) { c.userData.steer = true; });
});

/* ===================== PLASTICS ===================== */
var SH = [ /* shroud: top edge, middle, bottom edge */
  [[752, 794, 119.5], [753, 789, 120], [755, 783, 119.5]], [[790, 828, 121], [795, 803, 124], [800, 778, 121]], [[828, 840, 124], [838, 806, 131], [850, 773, 126]], [[870, 874, 126], [885, 816, 141], [900, 760, 133]],
  [[899, 928, 128], [918, 832, 150], [930, 722, 141]], [[940, 948, 134], [952, 850, 163], [946, 706, 146]], [[978, 944, 146], [990, 862, 172], [964, 716, 151]], [[1004, 930, 156], [1014, 866, 178], [976, 728, 158]]];
function shroudGrid(K) { return grid(SH, K.n(4, 3), [[K.n(7, 5), [0, 0, 4]], [K.n(7, 5), [0, 0, 5]]]); }
/* strip lying on the shroud between two side view lines */
function onShroud(R, A, B, n, m, lift) { var o = []; for (var i = 0; i <= n; i++) { var r = [], t = i / n; for (var j = 0; j <= m; j++) { var u = j / m, a = tabP(A, t), b = tabP(B, t), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), z = hit(R, x, y); if (z === null) z = r.length ? r[r.length - 1][2] : (o.length ? o[o.length - 1][j][2] : 120); else z += lift; r.push([x, y, z]); } o.push(r); } return o; }
function tabP(L, t) { var f = clamp(t, 0, 1) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(f)), k = f - i; return [lerp(L[i][0], L[i + 1][0], k), lerp(L[i][1], L[i + 1][1], k)]; }
add('sideShrouds', 'shroud', function (K, ctx) {
  var R = shroudGrid(K); K.both(sheet(ctx, R, { th: 4, out: RIGHT, crease: 40 }), 'panel', 'plastic');
  /* black angular brace pointing at the fork */
  K.both(sheet(ctx, onShroud(R, [[896, 911], [926, 916], [966, 915], [1003, 910]], [[892, 899], [926, 902], [966, 900], [1006, 896]], K.n(16, 10), 3, 5), { th: 6, out: RIGHT, crease: 40 }), 'brace', 'plastic');
  var edge = R[R.length - 1]; K.tubes(edge.filter(function (q, i) { return i % 2 === 0; }).map(function (q) { return [q[0] + 1, q[1], q[2] - 3]; }), 9, 'brace', 'plastic', { spline: true, segs: 8 });
  K.tubes([[1000, 893, 176], [1034, 906, 150], [1046, 914, 96]], 11, 'brace', 'plastic', { bend: 30 });
  /* inner edge of the duct */
  K.both(sheet(ctx, grid([[[944, 948, 134], [946, 946, 110]], [[980, 943, 145], [980, 934, 116]], [[1004, 930, 155], [1000, 918, 128]]], K.n(3, 2), [[3]]), { th: 3, out: UP3, crease: 40 }), 'brace', 'plastic');
  /* black cover between seat and neck */
  K.add(sheet(ctx, grid([[[838, 970, -50], [838, 984, -34], [838, 986, 0], [838, 984, 34], [838, 970, 50]], [[880, 972, -54], [878, 992, -40], [878, 995, 0], [878, 992, 40], [880, 972, 54]], [[925, 972, -50], [920, 1000, -36], [920, 1003, 0], [920, 1000, 36], [925, 972, 50]], [[958, 985, -46], [952, 1022, -32], [952, 1025, 0], [952, 1022, 32], [958, 985, 46]]], K.n(4, 2), [[4], [3], [3], [4]]), { th: 3, out: UP3, crease: 40 }), 'nose', 'plastic');
  K.bolts([785, 794, 124], [0, 0, 1], 6, { head: 'button', washer: true }).bolts([938, 938, 141], [0, 0.2, 1], 6, { head: 'button' }).bolts([954, 728, 152], [0, 0, 1], 6, { head: 'button' });
  K.tubes([[785, 794, 116], [785, 794, 123]], 12, 'brace', 'plastic').tubes([[938, 938, 98], [938, 938, 138]], 10, 'brace', 'plastic').tubes([[958, 728, 130], [955, 728, 149]], 10, 'brace', 'plastic');
});
/* the bike's colour blocking, no names or artwork: an open yellow sweep round a pale disc, cut off by the panel edge, a wedge under the brace and a stepped stripe */
add('graphics', 'rings', function (K, ctx) {
  var R = shroudGrid(K), c = [868, 842], n = K.n(144, 72), far = [], i, j, CUT = 3.38; /* the sticker stops on a straight edge where the frame spar covers it */
  for (i = 0; i <= n; i++) { var a = i / n * 2 * PI, r = 0, ca = Math.cos(a), sa = Math.sin(a); while (r < 90 && hit(R, c[0] + ca * (r + 3.2), c[1] + sa * (r + 3.2)) !== null) r += 0.5; var q = ca * Math.cos(CUT) + sa * Math.sin(CUT); far.push(q > 0 ? Math.min(r, 9 / q) : r); }
  function off(a, d, ang) { return d * Math.cos(a - ang); }
  function r0(a) { return 24 + off(a, 2, 5.2); }
  function r2(a) { return 76 + off(a, 5, 5.6); }
  function r1(a) { var t = clamp((Math.atan2(Math.sin(a), Math.cos(a)) + 1.9) / 3.6, 0, 1); return r2(a) - lerp(28, 10, smooth(t)); }
  function r3(a) { return r2(a) + 6; }
  function area2(G, zone) { /* one flat sticker, normals follow the panel */
    var s = [], p, q, u, v, a, b; for (a = 0; a < G.length - 1; a++) for (b = 0; b < G[a].length - 1; b++) { p = G[a][b]; q = G[a][b + 1]; u = G[a + 1][b + 1]; v = G[a + 1][b]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.15 && Math.hypot(u[0] - v[0], u[1] - v[1]) < 0.15) continue; s.push.apply(s, p.concat(q, u, p, u, v)); }
    if (s.length) K.both(ctx.geoOf.soup(s, 60), zone, 'vinyl'); }
  [[function (a) { return r0(a) - 11; }, r0, 'grey', 2], [r0, r1, 'dark', 4], [r1, r2, 'yellow', 4], [r2, r3, 'dark', 1]].forEach(function (b) { var m = b[3], G = [];
    for (i = 0; i <= n; i++) { var a = i / n * 2 * PI, L = []; for (j = 0; j <= m; j++) { var r = Math.min(lerp(b[0](a), b[1](a), j / m), far[i]), x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r, z = hit(R, x, y); L.push([x, y, (z === null ? 140 : z) + 1]); } G.push(L); }
    area2(G, b[2]); });
  function strip(A, B, zone, k) { area2(onShroud(R, A, B, K.n(k, Math.ceil(k / 2)), 3, 1.1).map(function (r) { return r.reverse(); }), zone); }
  strip([[963, 892], [969, 866], [968, 826]], [[1001, 890], [1004, 866], [974, 808]], 'yellow', 12);
  strip([[798, 790], [810, 799], [848, 794], [860, 781], [884, 772], [914, 750], [940, 722]], [[798, 785], [810, 785], [848, 780], [860, 774], [884, 767], [910, 746], [933, 727]], 'flash', 24);
});
var SP = [[[521, 808, 80], [525, 804, 84]], [[560, 834, 78], [568, 797, 94]], [[624, 866, 76], [634, 788, 106]], [[722, 914, 70], [719, 842, 106]], [[820, 970, 60], [809, 895, 100]], [[866, 994, 54], [866, 922, 86]], [[915, 996, 51], [905, 951, 71]], [[966, 984, 46], [962, 974, 52]]];
add('sidePanels', 'side', function (K, ctx) {
  var R = grid(SP, K.n(5, 3), [[K.n(8, 5), [0, 0, 6]]]), a = Math.round(R[0].length * 0.6);
  K.both(sheet(ctx, R, { th: 3.5, out: RIGHT, crease: 40 }), 'panel', 'plastic');
  K.both(sheet(ctx, R.slice(2, Math.round(R.length * 0.8)).map(function (r) { return r.slice(a).map(function (p) { return [p[0], p[1], p[2] + 1]; }); }), skin()), 'accent', 'plastic');
  K.bolts([600, 826, 97], [0, 0.2, 1], 6, { head: 'button' }).bolts([884, 958, 74], [0, 0.4, 1], 6, { head: 'button' });
  K.tubes([[645, 800, 101], [648, 792, 92]], 12, 'latch', 'plastic').tubes([[862, 925, 82], [856, 905, 84]], 12, 'latch', 'plastic');
});
add('tail', 'tail', function (K, ctx) {
  /* from above: wide beside the seat, two steps in, rounded tip */
  var S = [[104, 943, 936, 124], [70, 953, 934, 116], [30, 966, 930, 105], [-10, 978, 934, 95], [-60, 992, 950, 85], [-110, 1003, 967, 79], [-160, 1012, 985, 73], [-195, 1017, 995, 65], [-218, 1019, 1001, 46], [-235, 1018, 1008, 20]];
  var st = S.map(function (s) { var x = s[0], t = s[1], b = s[2], w = s[3], dp = clamp((w - 24) / 6, 0, 6); return [[x + 4, b, -w], [x, (t * 0.7 + b * 0.3), -w + 1], [x, t, -w + Math.min(12, w * 0.3)], [x, t + 1, -w * 0.55], [x, t - dp, -w * 0.48], [x, t - dp * 1.15, 0], [x, t - dp, w * 0.48], [x, t + 1, w * 0.55], [x, t, w - Math.min(12, w * 0.3)], [x, (t * 0.7 + b * 0.3), w - 1], [x + 4, b, w]]; });
  K.add(sheet(ctx, grid(st, K.n(4, 2), [[2], [2], [2], [1], [2], [2], [1], [2], [2], [2]], 0), { th: 3.5, out: UP3, crease: 26 }), 'tail', 'plastic');
  var c = S.slice(1, 6).map(function (s, i) { var h = s[3] * [0.4, 0.42, 0.42, 0.3, 0.04][i]; return [[s[0], s[1] - 4, -h], [s[0], s[1] - 4.5, 0], [s[0], s[1] - 4, h]]; });
  K.add(sheet(ctx, grid(c, K.n(4, 2), [[2], [2]]), { th: 2, out: UP3, crease: 40 }), 'insert', 'plastic');
  /* coloured corner on each side with a round silver button */
  K.both(sheet(ctx, grid([[[58, 939, 122], [70, 929, 124]], [[124, 948, 116], [100, 908, 126]], [[150, 938, 114], [130, 896, 126]], [[218, 899, 116], [212, 880, 123]], [[272, 868, 114], [270, 865, 116]]], K.n(4, 2), [[4, [0, 0, 2]]]), { th: 4, out: RIGHT, crease: 40 }), 'tail', 'plastic');
  lathe2(K, [[0, 0], [10, 0], [10, 3], [8.5, 4.5], [0, 4.5]], [112, 921, 124], 'button', 'alloy');
  K.tube([[30, 944, -108], [30, 944, 108]], 12, 'mount', 'alloy').tubes([[60, 934, 90], [100, 915, 100], [128, 899, 104]], 12, 'mount', 'alloy');
  K.bolts([-30, 984, 78], [0, 1, 0.1], 5, { head: 'button' });
});
add('rearFender', 'flap', function (K, ctx) {
  var st = [[300, 826, 48], [309, 806, 54], [328, 762, 56], [360, 702, 54], [374, 622, 52], [367, 542, 48], [354, 486, 43], [345, 440, 40]].map(function (s) { return [[s[0] - 10, s[1], -s[2]], [s[0] - 1, s[1], -s[2] + 5], [s[0], s[1], 0], [s[0] - 1, s[1], s[2] - 5], [s[0] - 10, s[1], s[2]]]; });
  K.add(sheet(ctx, grid(st, K.n(4, 2), [[1], [3], [3], [1]]), { th: 3, out: function () { return [1, 0, 0]; }, crease: 34 }), 'flap', 'plastic');
  K.box([4, 44, 60], [355, 452, 0], [0, 0, -0.2], 'flap', 'plastic', 1.5);
  [-0.86, -0.3, 0.3, 0.86].forEach(function (k) { var e = Math.abs(k) > 0.5; K.tube(st.slice(1, 7).map(function (r) { return [r[2][0] - (e ? 2.6 : 1), r[2][1], r[4][2] * k]; }), e ? 7 : 5, 'flap', 'plastic', { spline: true, segs: 6, step: 24 }); });
  /* liner under the seat, over the tire */
  K.add(sheet(ctx, grid([[[306, 818, -52], [306, 824, 0], [306, 818, 52]], [[236, 862, -58], [236, 870, 0], [236, 862, 58]], [[130, 906, -62], [130, 918, 0], [130, 906, 62]], [[30, 926, -62], [30, 938, 0], [30, 926, 62]], [[-60, 952, -56], [-60, 963, 0], [-60, 952, 56]]], K.n(3, 2), [[3], [3]]), { th: 2.5, out: function () { return [0, -1, 0]; }, crease: 34 }), 'flap', 'plastic');
  K.bolts([340, 742, 40], [1, 0.3, 0], 5, { head: 'button' });
});
add('frontFender', 'mx', function (K, ctx) {
  var S = [[1150, 936, 900, 46], [1187, 951, 884, 60], [1245, 957, 893, 70], [1300, 958, 897, 74], [1354, 952, 893, 76], [1422, 933, 878, 79], [1480, 903, 855, 85], [1530, 867, 824, 91], [1570, 832, 800, 86], [1600, 803, 784, 68], [1616, 789, 779, 42]];
  var m = K.n(12, 7), st = S.map(function (s) { var o = [], j; for (j = -m; j <= m; j++) { var a = j / m * PI / 2, q = Math.abs(j / m), sg = j < 0 ? -1 : 1; o.push([s[0] - 6 * q * q, s[1] - 4 + 4.4 * clamp((s[3] - 44) / 26, 0, 1) * Math.exp(-Math.pow((q - 0.42) / 0.14, 2)) - (s[1] - 4 - s[2]) * (1 - Math.pow(Math.max(0, Math.cos(a)), 0.62)), sg * s[3] * Math.pow(Math.abs(Math.sin(a)), 0.86)]); } return o; });
  K.add(sheet(ctx, grid(st, K.n(5, 2), st[0].slice(1).map(function () { return [1]; })), { th: 3.2, out: UP3, crease: 75 }), 'fender', 'plastic');
  /* separate flap behind the fork */
  var f = [[1112, 868, 50], [1092, 852, 54], [1066, 816, 52], [1040, 776, 46], [1014, 738, 40], [1004, 722, 30]].map(function (s) { return [[s[0] + 14, s[1] - 10, -s[2]], [s[0] + 2, s[1] - 1, -s[2] * 0.8], [s[0], s[1], 0], [s[0] + 2, s[1] - 1, s[2] * 0.8], [s[0] + 14, s[1] - 10, s[2]]]; });
  K.add(sheet(ctx, grid(f, K.n(4, 2), [[2], [3], [3], [2]]), { th: 3, out: function () { return [-1, 0.6, 0]; }, crease: 34 }), 'flap', 'plastic');
  /* mount under the lower clamp */
  K.box([100, 6, 74], [1138, 875, 0], [0, 0, 0.18], 'mount', 'plastic', 2); [[1112, 24], [1154, 26]].forEach(function (p) { K.bolts([p[0], 868 + (p[0] - 1112) * 0.18, p[1]], [0, -1, 0], 6, { head: 'flange' }); });
  K.tubes([[1150, 876, 22], [1180, 938, 24]], 12, 'mount', 'plastic');
});
add('numberPlate', 'plate', function (K, ctx) {
  function row(y, w, r) { var x = 1070 + (1184 - y) * 0.482, o = []; [-1, -0.92, -0.6, -0.25, 0, 0.25, 0.6, 0.92, 1].forEach(function (k) { var a = Math.abs(k); o.push([x - 26 * a * a * (w / 122) - (a === 1 ? 9 : 0), y - (r || 0) * a * a * a, k * w]); }); return o; }
  var R = curveRows([row(1184, 104, 4), row(1178, 116, 2), row(1130, 123), row(1080, 123), row(1040, 116), row(1005, 100), row(975, 82), row(956, 70), row(948, 58)], K.n(4, 2));
  K.add(sheet(ctx, R, { th: 3, out: function () { return [1, 0.4, 0]; }, crease: 34 }), 'plate', 'plastic');
  /* moulded border */
  K.add(sheet(ctx, curveRows([row(1172, 100), row(1130, 106), row(1080, 106), row(1040, 99), row(1005, 84), row(980, 70)], K.n(4, 2)).map(function (r) { return r.slice(1, -1).map(function (p) { return [p[0] + 1.6, p[1] + 0.6, p[2]]; }); }), { th: 2, noBack: true, out: function () { return [1, 0.4, 0]; }, crease: 40 }), 'field', 'plastic');
  K.bolt([1127, 1072, 0], [0.9, 0.43, 0], 6, { head: 'button', washer: true }).bolts([1076.5, 1160, 62], [0.9, 0.43, 0.2], 6, { head: 'button' });
  K.tubes([[1080, 1158, 62], [1052, 1118, 62], [1032, 1112, 58]], 11, 'mount', 'plastic', { bend: 14 }).box([54, 26, 26], [1100, 1052, 0], [0, 0, -0.45], 'mount', 'plastic', 4).tube([[1080, 1040, 0], [1130, 925, 0], [1128, 905, 0]], 14, 'mount', 'plastic', { bend: 12 });
});
function curveRows(rows, n) { var m = rows[0].length, cols = [], j; for (j = 0; j < m; j++) cols.push(curve(rows.map(function (r) { return r[j]; }), n)); return cols[0].map(function (_, i) { return cols.map(function (c) { return c[i]; }); }); }

/* ===================== COCKPIT ===================== */
add('risers', 'pad', function (K, ctx, p) {
  var f = BP.get('risers', 'block'); if (f) K.G.add(f(ctx, p));
  if (p.pad === false) return;
  var c = ctx.P.barClamp, y = c[1] + 34;
  K.box([52, 26, 74], [c[0] + 2, y, 0], [0, 0, -0.35], 'pad', 'vinyl', 8); [1, -1].forEach(function (s) { K.box([52, 26, 36], [c[0] + 2, y, s * 55], [0, 0, -0.35], 'padEnd', 'vinyl', 8); });
});
add('display', 'dash', function (K, ctx) {
  var c = ctx.P.displayCentre, r = [0, 0, 0.62]; function at(u, v, z) { return [c[0] - 11 + Math.cos(0.62) * u - Math.sin(0.62) * v, c[1] + 8 + Math.sin(0.62) * u + Math.cos(0.62) * v, z]; }
  K.box([54, 22, 115], at(0, 0, 0), r, 'case', 'plastic', 6).box([42, 3, 98], at(-1, 11, 0), r, 'bezel', 'plastic', 1.4).box([32, 2, 76], at(0, 12.6, -6), r, 'screen', 'screen', 0.8);
  [[8, 10, 16, 4], [-6, -14, 24, 4], [-6, 16, 14, 4], [8, -24, 14, 3]].forEach(function (q) { K.box([q[3], 0.8, q[2]], at(q[0], 13.8, q[1] - 6), r, 'readout', 'lamp', 0.2); });
  [-8, 8].forEach(function (u) { K.lathe([[0, 0], [4.5, 0], [4.5, 2], [0, 2.6]], [-Math.sin(0.62), Math.cos(0.62), 0], at(u, 12.4, 42), 'buttons', 'rubber'); });
  K.tubes([at(-10, -8, 34), [c[0] - 26, c[1] - 34, 34]], 10, 'mount', 'alloy');
});
})();
