/* Ventus One Plus (V1+): the shapes only this bike has. Families are "ventus-one-plus:<name>".
   Chain and chain fin on the RIGHT (+z); discs, belt pulley and stand on the LEFT (-z). Outlines come from geometry.json, read on three photos
   solved together. What no photo shows is marked "guess". Millimetres, bike axes. */
(function () {
"use strict";
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, SIDES = [1, -1], ID = "ventus-one-plus:";
function lite(c) { return !!(c.light || c.lite || c.quality === "light" || window.BIKE_LIGHT); }
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
/* table [[x, y]...] rising in x -> y at x */
function tab(L, x) { if (x <= L[0][0]) return L[0][1]; for (var i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; }
/* the same table with its corners eased, for body panels */
function ease(L, x) { var s = 0; for (var i = -3; i <= 3; i++) s += tab(L, x + i * 12); return s / 7; }
function panelPts(c, name) { var p = (c.geo.bodyPanels || []).filter(function (q) { return q.name === name; })[0]; return p.sidePts.map(function (q) { return q.slice(); }); }
function add(slot, name, build) { BP.add(slot, ID + name, function (ctx, params) { var g = new T.Group(); build(ctx, function () { for (var i = 0; i < arguments.length; i++) if (arguments[i]) g.add(arguments[i]); }, params || {}, g); return g; }); }

/* rounded bends; every point is [x, y, z, a, b...] and all numbers are carried along */
function bend(P, r, n) {
  var out = [P[0]], i, j;
  function mix(a, b, t) { return a.map(function (v, k) { return lerp(v, b[k], t); }); }
  function len(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  for (i = 1; i < P.length - 1; i++) {
    var a = P[i - 1], b = P[i], c = P[i + 1], la = len(a, b), lc = len(b, c), d = Math.min(r, la * 0.46, lc * 0.46), A = mix(b, a, d / la), C = mix(b, c, d / lc);
    for (j = 0; j <= n; j++) { var t = j / n; out.push(mix(mix(A, b, t), mix(b, C, t), t)); }
  }
  out.push(P[P.length - 1]); return out;
}
/* flat-sided beam: points [x, y, z, height in the side view, width across the bike]; side mirrors it */
function beam(ctx, P, side, o) {
  o = o || {}; var L = lite(ctx), Q = bend(P, o.bend || 26, L ? 3 : 6), r = o.r || 5, k = L ? 1 : 3, rings = Q.map(function (p, i) {
    var a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l, h = p[3] / 2, w = p[4] / 2, R = [], rr = Math.min(r, h - 1, w - 1);
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (c, q) { for (var j = 0; j <= k; j++) { var t = (q + j / k) * PI / 2, u = c[0] * (h - rr) + Math.cos(t) * rr, v = c[1] * (w - rr) + Math.sin(t) * rr; R.push([p[0] + nx * u, p[1] + ny * u, side * (p[2] + v)]); } });
    return R;
  });
  return ctx.loft(rings, Object.assign({ steps: 1, crease: 40 }, o));
}
function mz(P, s) { return P.map(function (p) { return [p[0], p[1], p[2] * s]; }); }
/* plate in the side view between two z values on one side of the bike */
function flat(ctx, pts, z0, z1, side, o) { return ctx.plate(pts, z1 - z0, Object.assign({ z: side * (z0 + z1) / 2, bevel: 0.8 }, o || {})); }
function rod(ctx, x, y, z0, z1, d, o) { return ctx.cyl([x, y, z0], [x, y, z1], d, o); }
/* tube ring along z */
function ring(ctx, x, y, z0, z1, ri, ro, o) { return ctx.lathe([[ri, 0], [ro - 0.8, 0], [ro, 0.8], [ro, z1 - z0 - 0.8], [ro - 0.8, z1 - z0], [ri, z1 - z0]], Object.assign({ axis: "z", at: [x, y, z0], closed: true }, o || {})); }
function circle(x, y, r, n, a0) { var o = []; for (var i = 0; i < n; i++) { var a = (a0 || 0) + i / n * 2 * PI; o.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return o; }
/* corners of an outline rounded off */
function soft(P, r, n) { var o = [], N = P.length; n = n || 4; P.forEach(function (b, i) { var a = P[(i + N - 1) % N], c = P[(i + 1) % N], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), d = Math.min(r, la * 0.45, lc * 0.45); for (var j = 0; j <= n; j++) { var t = j / n, u = 1 - t, A = [lerp(b[0], a[0], d / la), lerp(b[1], a[1], d / la)], C = [lerp(b[0], c[0], d / lc), lerp(b[1], c[1], d / lc)]; o.push([u * u * A[0] + 2 * u * t * b[0] + t * t * C[0], u * u * A[1] + 2 * u * t * b[1] + t * t * C[1]]); } }); return o; }
function hull(P) {
  P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  function half(Q) { var o = []; Q.forEach(function (p) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 1e-9) o.pop(); o.push(p); }); o.pop(); return o; }
  return half(P).concat(half(P.reverse()));
}
/* outline hugging round eyes [[x, y, r]...] */
function link(E, n) { var c = []; E.forEach(function (e) { c = c.concat(circle(e[0], e[1], e[2], n || 20)); }); return hull(c); }
function distPoly(P, x, y) { var m = 1e9; for (var i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); m = Math.min(m, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)); } return m; }
function skin(ctx, o, s, f, opt) {
  var roll = opt.roll == null ? 5 : opt.roll, W = opt.rollW || 13;
  return ctx.panel(o, Object.assign({ side: s, thickness: 3, edge: lite(ctx) ? 30 : 10, zAt: function (x, y, d) { var k = 1 - clamp(d / W, 0, 1); return s * (f(x, y) - roll * k * k); }, kind: "plastic" }, opt));
}
function circ(p, r, n) { return circle(p[0], p[1], r, n || 20); }
/* ---- crisp forgings and mouldings: a side outline with true corner radii, flat faces and machined bevels.
   P [[x, y, corner radius]...], counter-clockwise for solids, clockwise for holes; zf(x, y) outer face; o.bev rows [inset, drop] from the edge inwards; o.holes the same kind of outline; o.thick depth */
function area2(p) { var a = 0; for (var i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; }
function lane(P, d, r0, n, ed) {
  var N = P.length, A = 1, C = [], i, j, o = [];
  P.forEach(function (p, i) {
    var a = P[(i + N - 1) % N], b = P[(i + 1) % N], la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, ux = (p[0] - a[0]) / la, uy = (p[1] - a[1]) / la, vx = (b[0] - p[0]) / lb, vy = (b[1] - p[1]) / lb;
    var mx = -(uy + vy), my = ux + vx, ml = Math.hypot(mx, my) || 1, k = Math.min(2.4, 1 / Math.max(0.2, ml / 2)), cr = (ux * vy - uy * vx) * A, r = p[2] === undefined ? r0 : p[2];
    C.push([p[0] + mx / ml * k * d * A, p[1] + my / ml * k * d * A, Math.max(0.6, cr > 0 ? r - d * 0.8 : r + d * 0.8), la, lb]);
  });
  function cut(i) { var p = C[i], a = C[(i + N - 1) % N], b = C[(i + 1) % N]; return Math.min(p[2], Math.hypot(p[0] - a[0], p[1] - a[1]) * 0.44, Math.hypot(p[0] - b[0], p[1] - b[1]) * 0.44); }
  for (i = 0; i < N; i++) {
    var p = C[i], a = C[(i + N - 1) % N], b = C[(i + 1) % N], c = cut(i), c2 = cut((i + 1) % N), L = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, l0 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, S = [p[0] + (a[0] - p[0]) / l0 * c, p[1] + (a[1] - p[1]) / l0 * c], E = [p[0] + (b[0] - p[0]) / L * c, p[1] + (b[1] - p[1]) / L * c], F = [b[0] + (p[0] - b[0]) / L * c2, b[1] + (p[1] - b[1]) / L * c2];
    for (j = 0; j <= n; j++) { var t = j / n, w = 1 - t; o.push([w * w * S[0] + 2 * w * t * p[0] + t * t * E[0], w * w * S[1] + 2 * w * t * p[1] + t * t * E[1]]); }
    var m = Math.max(1, Math.ceil(P[i] && C[i][4] / ed)); for (j = 1; j < m; j++) { t = j / m; var h = 0.1 * t * (1 - t) * 4; o.push([lerp(E[0], F[0], t) + (F[1] - E[1]) / L * h, lerp(E[1], F[1], t) - (F[0] - E[0]) / L * h]); }
  }
  return o;
}
function fillFace(P, H, m) {
  function v2(l) { return l.map(function (p) { return new T.Vector2(p[0], p[1]); }); }
  var pts = P.slice(), F = T.ShapeUtils.triangulateShape(v2(P), H.map(v2)); H.forEach(function (h) { pts = pts.concat(h); });
  function ds(a, b) { return Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]); }
  for (var pass = 0; pass < 8; pass++) {
    var mids = {}, out = [], any = false, mid = function (a, b) { if (ds(a, b) < m) return -1; var k = Math.min(a, b) + "_" + Math.max(a, b); if (mids[k] === undefined) { mids[k] = pts.length; pts.push([(pts[a][0] + pts[b][0]) / 2, (pts[a][1] + pts[b][1]) / 2]); any = true; } return mids[k]; };
    F.forEach(function (f) {
      var a = f[0], b = f[1], c = f[2], x = mid(a, b), y = mid(b, c), z = mid(c, a), n = (x >= 0) + (y >= 0) + (z >= 0), t;
      if (!n) { out.push(f); return; } if (n === 3) { out.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); return; }
      while (!(n === 1 ? x >= 0 : z < 0)) { t = a; a = b; b = c; c = t; t = x; x = y; y = z; z = t; }
      if (n === 1) out.push([a, x, c], [x, b, c]); else out.push([a, x, y], [x, b, y], [a, y, c]);
    }); F = out; if (!any) break;
  }
  if (window.BikeKitPB && window.BikeKitPB.relax) window.BikeKitPB.relax(pts, F, 0);
  return F.map(function (f) { var q = f.map(function (i) { return pts[i]; }); return (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0 ? [q[0], q[2], q[1]] : q; });
}
function crisp(ctx, P, s, zf, o) {
  o = o || {}; var L = lite(ctx), ed = (o.edge || 24) * (L ? 1.8 : 1), n = o.n || (L ? 2 : 4), z = typeof zf === "function" ? zf : function () { return zf; }, B = o.bev || [[0, 2], [2, 0]], S = [], th = Math.max(o.thick || 4, B[0][1] + 1.5);
  if (L && B.length > 2) B = [B[0], B[B.length - 1]];
  P = area2(P) < 0 ? P.slice().reverse() : P; var H = (o.holes || []).map(function (h) { return area2(h) < 0 ? h : h.slice().reverse(); });
  var R = B.map(function (b) { return lane(P, b[0], o.r === undefined ? 5 : o.r, n, ed); }), Q = H.map(function (h) { return B.map(function (b) { return lane(h, b[0] * (o.hk || 1), o.hr === undefined ? 4 : o.hr, n, ed); }); });   // a hole runs the other way round, so moving left widens it
  function tri(a, b, c) { if (s > 0) S.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); else S.push(a[0], a[1], -a[2], c[0], c[1], -c[2], b[0], b[1], -b[2]); }
  function rows(K) {
    var W = [K[0].map(function (q) { return [q[0], q[1], z(q[0], q[1]) - th]; })].concat(K.map(function (r, i) { return r.map(function (q) { return [q[0], q[1], z(q[0], q[1]) - B[i][1]]; }); }));
    for (var i = 0; i < W.length - 1; i++) for (var j = 0, N = W[i].length; j < N; j++) { var k = (j + 1) % N; tri(W[i][j], W[i][k], W[i + 1][k]); tri(W[i][j], W[i + 1][k], W[i + 1][j]); }
  }
  rows(R); Q.forEach(rows); var last = B.length - 1;
  fillFace(R[last], Q.map(function (q) { return q[last]; }), ed * 1.7).forEach(function (f) { var a = f.map(function (q) { return [q[0], q[1], z(q[0], q[1]) - B[last][1]]; }); tri(a[0], a[1], a[2]); });
  if (o.back !== false) fillFace(R[0], Q.map(function (q) { return q[0]; }), L ? 1e9 : ed * 3).forEach(function (f) { var a = f.map(function (q) { return [q[0], q[1], z(q[0], q[1]) - th]; }); tri(a[0], a[2], a[1]); });
  return ctx.mesh(ctx.geoOf.soup(S, o.crease || 26), o.zone, o.kind || "powder");
}

/* outlines read on the photos, drawn with straight edges and true radii as the forgings have */
var FRAME = [[904, 858, 8], [866, 874, 10], [767, 817, 60], [596, 700, 16], [446, 403, 22], [446, 368, 16], [510, 281, 8], [531, 281, 6], [543, 302, 8], [505, 377, 16], [550, 414, 14], [734, 496, 26], [806, 660, 60], [838, 754, 16], [870, 781, 12], [916, 806, 6]];
var WTOP = [[838, 789, 3], [798, 764, 12], [745, 648, 14], [598, 588, 4], [668, 692, 14]], WLOW = [[730, 596, 3], [707, 524, 14], [686, 505, 12], [529, 447, 4], [574, 533, 12]];
var ARMO = [[452, 436, 6], [322, 501, 14], [296, 497, 10], [-7, 312, 4], [-7, 277, 4], [41, 297, 20], [207, 389, 14], [266, 378, 20], [376, 412, 30], [452, 402, 6]], ARMW = [[238, 430, 4], [292, 460, 9], [347, 437, 4], [273, 411, 10]];
var LEG = [[378, 730, 3], [424, 697, 24], [501, 568, 6], [523, 563, 7], [551, 612, 5], [433, 734, 5]], YARM = [[432, 725, 3], [486, 751, 5], [598, 704, 6], [579, 666, 7], [452, 715, 4]], LUG = [[507, 740, 5], [527, 762, 9], [556, 764, 12], [641, 750, 6], [639, 731, 6], [602, 710, 9]];
var BELLY = [[510, 279, 4], [646, 275, 10], [737, 391, 40], [767, 487, 5], [733, 492, 5], [656, 459, 8], [655, 424, 20], [636, 340, 24], [609, 306, 16], [580, 291, 12], [547, 293, 8], [527, 280, 5]];
var EDGE = [[0, 7], [3.5, 3], [11, 0]];

/* ===================================================================== FRAME: two forged sides, each a long Z with two windows */
var FZ = [[440, 104], [470, 104], [545, 97], [650, 95], [765, 88], [807, 79], [850, 56], [890, 36], [915, 30]];
function frameZ(x) { return ease(FZ, x); }
add("frame", "forged", function (ctx, add) {
  var Z = { zone: "frame" }, L = lite(ctx), hb = ctx.P.headBottom, ht = ctx.P.headTop, len = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]), lf = ctx.P.linkFront, st = ctx.P.shockTop;
  add(ctx.lathe([[21, 0], [27, 0], [28.5, 1.5], [28.5, 14], [26, 19], [26, len - 19], [28.5, len - 14], [28.5, len - 1.5], [27, len], [21, len]], { axis: ctx.head.dir, at: hb, closed: true, zone: "frame" }));
  [[-1, 8], [len - 7, 8]].forEach(function (q) { var p = ctx.head.origin.clone().addScaledVector(ctx.head.dir, q[0]); add(ctx.lathe([[14, 0], [22, 0], [22, q[1]], [14, q[1]]], { axis: ctx.head.dir, at: p, closed: true, zone: "bare", kind: "steel" })); });
  /* solid neck between the sides */
  add(ctx.plate([[886, 846], [866, 866], [836, 850], [822, 812], [846, 775], [872, 784], [902, 806]], 62, { bevel: 5, zone: "frame" }));
  SIDES.forEach(function (s) {
    add(crisp(ctx, FRAME, s, frameZ, { holes: [WTOP, WLOW], bev: EDGE, thick: 21, zone: "frame" }));
    /* lug for the shock links, clevis for the shock */
    add(flat(ctx, link([[lf[0], lf[1], 13], [524, 505, 14]]), 50, 58, s, { zone: "frame", holes: [{ at: lf, r: 5.5 }] }));
    add(flat(ctx, link([[565, 652, 15], [st[0], st[1], 13]]), 21, 28, s, { zone: "frame", holes: [{ at: st, r: 5.5 }] }));
    add(ring(ctx, ctx.P.swingPivot[0], ctx.P.swingPivot[1], s > 0 ? 99 : -108, s > 0 ? 108 : -99, 8.5, 17, Z));
  });
  [[565, 652, 20, 84], [524, 505, 20, 84], [800, 742, 20, 66], [532, 296, 18, 82], [640, 440, 18, 80]].forEach(function (c) { add(rod(ctx, c[0], c[1], -c[3], c[3], c[2], Z)); });
});

/* ===================================================================== SEAT SUPPORT: a forged Y each side, a lug with one big bolt, and rails under the seat (guess) */
function legZ(x) { return tab([[380, 60], [440, 72], [520, 91]], x); }
function armZ(x) { return tab([[440, 68], [540, 82], [596, 88]], x); }
add("subframe", "wye", function (ctx, add) {
  SIDES.forEach(function (s) {
    add(crisp(ctx, LEG, s, legZ, { thick: 15, bev: [[0, 5], [3, 2], [9, 0]], zone: "subframe" }), crisp(ctx, YARM, s, armZ, { thick: 15, bev: [[0, 5], [3, 2], [8, 0]], zone: "subframe" }));
    add(crisp(ctx, LUG, s, 87, { thick: 12, bev: [[0, 3], [2.4, 0]], zone: "lug" }));
    add(rod(ctx, 568, 743, s > 0 ? 30 : -92, s > 0 ? 92 : -30, 21, { zone: "bolts", kind: "steel" }), rod(ctx, 568, 743, s > 0 ? 86 : -89, s > 0 ? 89 : -86, 30, { zone: "lug" }));
    add(beam(ctx, [[470, 745, 60, 22, 14], [404, 726, 60, 24, 14], [345, 743, 54, 22, 13], [275, 768, 46, 18, 12], [205, 796, 40, 14, 11], [150, 818, 34, 10, 10]], s, { zone: "subframe", r: 3, bend: 60 }));
  });
  [[404, 726, 58], [275, 768, 44], [160, 814, 34], [560, 712, 80]].forEach(function (c) { add(rod(ctx, c[0], c[1], -c[2], c[2], 13, { zone: "subframe" })); });
});

/* ===================================================================== SWINGARM: forged Y with a window */
function saZ(x) { return ease([[0, 92], [120, 98], [220, 104], [300, 106], [380, 101], [454, 97]], x); }
add("swingarm", "forgedY", function (ctx, add) {
  var Z = { zone: "arm" }, pv = ctx.P.swingPivot, sb = ctx.P.shockBottom, ll = ctx.P.linkLow;
  SIDES.forEach(function (s) {
    add(crisp(ctx, ARMO, s, saZ, { holes: [ARMW], thick: 21, bev: [[0, 6], [3, 2.4], [9, 0]], zone: "arm" }));
    add(ring(ctx, pv[0], pv[1], s > 0 ? 74 : -98, s > 0 ? 98 : -74, 8.5, 19, Z));
    add(flat(ctx, link([[336, 446, 18], [sb[0], sb[1], 13]]), 19, 26, s, { zone: "arm", holes: [{ at: sb, r: 5.5 }] }));
    add(flat(ctx, link([[336, 446, 18], [ll[0], ll[1], 11]]), 29, 36, s, { zone: "arm", holes: [{ at: ll, r: 5 }] }));
  });
  add(rod(ctx, 334, 440, -86, 86, 40, Z));
  /* slider over the right arm where the chain runs through the window: guess */
  add(ctx.box([60, 4, 15], { at: [292, 390, 62], r: 1.4, rot: [0, 0, 0.12], zone: "slider", kind: "plastic" }), rod(ctx, 292, 388, 60, 88, 10, { zone: "slider", kind: "plastic" }));
});
add("axleBlocks", "cubes", function (ctx, add) {
  var y = ctx.P.rearAxle[1];
  SIDES.forEach(function (s) {
    add(flat(ctx, [[-21, y - 17], [21, y - 17], [21, y + 17], [-21, y + 17]], 74, 99, s, { zone: "block", kind: "alloy", bevel: 1.6, holes: [{ at: [0, y], r: 7.7 }] }));
    add(ctx.cyl([20, y + 2, s * 93], [62, y + 14, s * 93], 8, { zone: "bare", kind: "steel" }), ctx.bolt([26, y + 4, s * 93], [1, 0.28, 0], 7, { nut: true, zone: "bare" }));
  });
});

/* ===================================================================== SHOCK LINKS: long bar and short bar each side */
add("linkage", "bars", function (ctx, add) {
  var b = ctx.P.linkRear, f = ctx.P.linkFront, l = ctx.P.linkLow, G = { zone: "link", kind: "alloy", bevel: 1.8 };
  SIDES.forEach(function (s) {
    add(flat(ctx, link([[b[0], b[1], 13], [f[0], f[1], 13]], lite(ctx) ? 12 : 24), 40, 48, s, Object.assign({}, G, { holes: [{ at: b, r: 5.5 }, { at: f, r: 5.5 }] })));
    var dx = f[0] - b[0], dy = f[1] - b[1]; add(flat(ctx, link([[b[0] + dx * 0.24, b[1] + dy * 0.24, 4], [b[0] + dx * 0.72, b[1] + dy * 0.72, 4]], 12), 47.8, 48.7, s, { zone: "groove", kind: "alloy", bevel: 0 }));
    add(flat(ctx, link([[b[0], b[1], 13], [l[0], l[1], 12]], lite(ctx) ? 12 : 24), 49, 56, s, Object.assign({}, G, { holes: [{ at: b, r: 5.5 }, { at: l, r: 5 }] })));
    add(ctx.bolt([b[0], b[1], s * 56], [0, 0, s], 9, { head: "flange", zone: "bolts" }), ctx.bolt([l[0], l[1], s * 56], [0, 0, s], 8, { head: "flange", zone: "bolts" }), ctx.bolt([f[0], f[1], s * 58], [0, 0, s], 11, { head: "flange", zone: "bolts" }));
    add(rod(ctx, l[0], l[1], s > 0 ? 30 : -56, s > 0 ? 56 : -30, 9, { zone: "bolts", kind: "steel" }));
  });
  add(rod(ctx, b[0], b[1], -40, 40, 20, G), rod(ctx, b[0], b[1], -56, 56, 10, { zone: "bolts", kind: "steel" }), rod(ctx, f[0], f[1], -58, 58, 10, { zone: "bolts", kind: "steel" }));
});

/* ===================================================================== SHOCK. Lower end is hidden: guess */
add("shock", "bottle", function (ctx, add) {
  var a = new T.Vector3().fromArray(ctx.P.shockBottom), b = new T.Vector3().fromArray(ctx.P.shockTop), D = b.clone().sub(a).normalize(), Len = a.distanceTo(b), L = lite(ctx);
  function at(t, off) { var q = a.clone().addScaledVector(D, t); if (off) q.add(new T.Vector3(-D.y, D.x, 0).multiplyScalar(off)); return q; }
  function rev(pr, t, zone, kind, off) { return ctx.lathe(pr, { axis: D, at: at(t, off), zone: zone, kind: kind || "alloy" }); }
  [0, Len].forEach(function (e) { var c = at(e); add(ring(ctx, c.x, c.y, -15, 15, 8, 13, { zone: "body", kind: "alloy" }), ring(ctx, c.x, c.y, -18.5, 18.5, 5.2, 8, { zone: "bare", kind: "steel" })); });
  add(rev([[0, 10], [15, 12], [16, 20], [12, 28], [0, 28]], 0, "body"), rev([[0, 0], [7, 0], [7, 80], [0, 80]], 24, "shaft", "steel"), rev([[7, 0], [15, 0], [17, 6], [12, 24], [7, 26]], 40, "bump", "rubber"));
  var od = ctx.S.shockCoilOD || 52, w = 8, s0 = 40, s1 = Len - 66, n = 7, R = od / 2 - w / 2;
  add(rev([[8, -8], [od / 2 - 7, -8], [od / 2 + 1.5, -5], [od / 2 + 1.5, -1], [od / 2 - w, 0], [od / 2 - w, 6], [8, 6]], s0, "collar"), rev([[0, 0], [17, 0], [17.5, 1], [17.5, Len - 142], [0, Len - 142]], 110, "body"));
  add(rev([[17, -6], [od / 2 - w, -6], [od / 2 - w, 0], [od / 2 + 1.5, 1], [od / 2 + 1.5, 7], [od / 2 - 4, 9], [17, 9]], s1, "collar"), rev([[17, 0], [od / 2 - 1, 0], [od / 2 - 1, 7], [17, 8]], s1 + 11, "collar"));
  add(rev([[0, 0], [17, 0], [19, 4], [19, 22], [14, 30], [10, 34], [0, 34]], Len - 42, "body"));
  var P = [], m = n * (L ? 12 : 20), U = new T.Vector3(-D.y, D.x, 0), Zz = new T.Vector3(0, 0, 1);
  for (var i = 0; i <= m; i++) { var t = i / m, an = t * n * 2 * PI; P.push(at(lerp(s0 + w / 2, s1 - w / 2, t)).addScaledVector(U, Math.cos(an) * R).addScaledVector(Zz, Math.sin(an) * R)); }
  add(ctx.tube(P, w, { bend: 0, segs: L ? 6 : 10, zone: "spring", kind: "powder" }));
  /* short gas bottle behind the top */
  add(rev([[0, 0], [15, 0], [17, 2], [17, 60], [15, 63], [0, 63]], 130, "reservoir", "alloy", 48), rev([[17, 0], [17.7, 0.6], [17.7, 5], [17, 5.6]], 138, "body", "alloy", 48), rev([[0, 0], [9, 0], [9, 5], [7, 7], [0, 7]], 193, "adjuster", "alloy", 48));
  add(ctx.tube([at(Len - 32, 6), at(Len - 48, 40)], 16, { zone: "body", kind: "alloy", bend: 0 }), rev([[0, 0], [11, 0], [11, 12], [0, 12]], Len - 60, "body", "alloy", 44));
});

/* ===================================================================== PEGS, STAND */
add("pegs", "claw", function (ctx, add) {
  var c = ctx.P.pegPivotR, x = c[0], y = c[1] + 2, L = lite(ctx), wide = 20;
  SIDES.forEach(function (s) {
    var M = { zone: "mount" }, eyes = [[438, 386, 11], [466, 339, 12]];
    add(flat(ctx, [[428, 392], [438, 398], [449, 389], [456, 352], [478, 344], [478, 332], [466, 326], [468, 300], [400, 300], [390, 320], [404, 336]], 108.5, 117, s, { zone: "mount", bevel: 1.6, holes: eyes.map(function (e) { return { at: [e[0], e[1]], r: 5 }; }) }));
    SIDES.forEach(function (q) { add(flat(ctx, [[x - 11, y + q * 10], [x + 11, y + q * 10], [x + 11, y + q * 15], [x - 11, y + q * 15]], 117, 139, s, M)); });
    add(ctx.cyl([x, y - 18, s * 130], [x, y + 18, s * 130], 8, { zone: "bare", kind: "steel" }), ctx.box([20, 18.6, 18], { at: [x, y, s * 131], r: 4, zone: "body" }));
    var top = y + 9, tip = 215;
    SIDES.forEach(function (q) {
      var t = [[135, top - 14], [tip - 12, top - 14], [tip - 5, top - 6]], n = L ? 3 : 8, i; for (i = n; i > 0; i--) { var a = 138 + (tip - 7 - 138) * i / n, b = 138 + (tip - 7 - 138) * (i - 0.5) / n; t.push([a, top - 1], [b, top + 6]); } t.push([138, top - 1], [135, top - 4]);
      add(ctx.plate(t.map(function (p) { return [p[0] * s, p[1]]; }), 5, { bevel: 0.6, zone: "body", at: [x + q * wide, 0, 0], rot: [0, -PI / 2, 0] }));
    });
    add(ctx.tube([[x - wide, top - 8, s * (tip - 12)], [x - 12, top - 8, s * tip], [x + 12, top - 8, s * tip], [x + wide, top - 8, s * (tip - 12)]], 9, { bend: 10, rect: [13, 5, 1.5], zone: "body" }));
    (L ? [170] : [146, 170, 194]).forEach(function (z) { add(ctx.box([40, 11, 5], { at: [x, top - 9, s * z], r: 1.2, zone: "body" })); });
    eyes.forEach(function (e) { add(ctx.bolt([e[0], e[1], s * 117], [0, 0, s], 9, { head: "flange", zone: "bare" })); });
  });
});
add("kickstand", "folded", function (ctx, add) {
  var k = ctx.P.kickstandPivot, f = ctx.P.kickstandFoot, x = k[0], y = k[1];
  add(flat(ctx, link([[x, y, 14], [410, 322, 14]]), 117, 123, -1, { zone: "stand", holes: [{ at: [x, y], r: 5 }] }));
  add(ctx.tube([[x, y, -129], [x - 50, y + 12, -132], [250, 366, -136], [170, 388, -138], [f[0], f[1], f[2]]], function (t) { return lerp(20, 13, t); }, { bend: 120, zone: "stand" }));
  add(ctx.lathe([[0, 0], [15, 0], [15, 12], [0, 12]], { axis: [0, 0, -1], at: [x, y, -123], zone: "stand" }), ctx.bolt([x, y, -135], [0, 0, -1], 11, { head: "flange", zone: "bare" }));
  add(ctx.box([26, 10, 24], { at: [f[0] - 4, f[1] + 1, f[2]], r: 3.5, rot: [0, 0, -0.25], zone: "stand" }));
  add(ctx.cyl([404, 333, -120], [322, 338, -133], 7, { zone: "bare", kind: "steel" }));
});

/* ===================================================================== CHAIN FIN on the right */
add("chainGuard", "fin", function (ctx, add) {
  add(ctx.plate(panelPts(ctx, "chainFin"), 4, { z: 84, bevel: 1.2, zone: "guard", kind: "plastic", holes: ["finSlot1", "finSlot2", "finSlot3"].map(function (n) { return panelPts(ctx, n); }) }));
  add(ctx.tube([[-82, 417, 77], [55, 432, 77], [150, 441, 77]], 4, { rect: [3, 14, 1], bend: 200, zone: "guard", kind: "plastic" }));
  [[178, 432], [118, 398], [36, 340]].forEach(function (q) { add(rod(ctx, q[0], q[1], 74, 83, 12, { zone: "guard", kind: "plastic" }), flat(ctx, link([[q[0], q[1], 8], [q[0] + 10, q[1] - 24, 8]], 12), 76, 82, 1, { zone: "guard", kind: "plastic" }), ctx.bolt([q[0], q[1], 86], [0, 0, 1], 6, { head: "button", zone: "bolts" })); });
});

/* ===================================================================== BELLY GUARD with triangle cut-outs */
add("skidPlate", "triangles", function (ctx, add, p) {
  var o = panelPts(ctx, "belly"), H = ["bellyHole1", "bellyHole2", "bellyHole3"], path = [o[8], o[7], o[6], o[5], o[4], o[3], o[2], o[1], o[0]];
  SIDES.forEach(function (s) { add(crisp(ctx, BELLY, s, 88, { bev: [[0, 5], [4, 1.2], [9, 0]], hk: 0.3, thick: 6.5, hr: 3, zone: "plate", kind: "plastic", holes: H.map(function (n) { return panelPts(ctx, n); }) })); });
  /* pan that ties the two sides, narrower at the bottom front */
  add(ctx.loft(path.map(function (q, i) { var w = [80, 82, 83, 83, 83, 83, 83, 83, 83][i]; return [[q[0], q[1], -w], [q[0], q[1] - 0.5, -w * 0.6], [q[0], q[1] - 1, 0], [q[0], q[1] - 0.5, w * 0.6], [q[0], q[1], w]]; }).slice(1), { open: true, thickness: 4, steps: lite(ctx) ? 1 : 2, crease: 30, zone: "pan", kind: "plastic" }));
  /* rows of slots in the front face */
  var a = path[2], b = path[1], u = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(u[0], u[1]); u = [u[0] / l, u[1] / l];
  [-54, -36, -18, 0, 18, 36, 54].forEach(function (z) { [10, 24].forEach(function (t) { add(ctx.box([3, 9, 11], { at: [a[0] + u[0] * t + 1, a[1] + u[1] * t - 0.5, z], r: 1, rot: [0, 0, Math.atan2(u[1], u[0]) - PI / 2], zone: "vents", kind: "black" })); }); });
});

/* ===================================================================== MOTOR, BELT DRIVE */
add("motor", "disc", function (ctx, add) {
  var c = ctx.P.motorCentre, L = lite(ctx), i;
  function rev(pr, z, zone, s, kind) { return ctx.lathe(pr, { axis: [0, 0, s || 1], at: [c[0], c[1], z], zone: zone || "case", kind: kind || "alloy", segs: L ? 36 : 64, closed: false }); }
  add(rev([[0, 0], [74, 0], [77, 2], [77, 98], [72, 102], [56, 104], [0, 104]], -30));
  if (!L) for (i = 0; i < 8; i++) add(rev([[76, 0], [79.5, 0.8], [79.5, 3.6], [76, 4.4]], -22 + i * 11));
  /* left: deep ring, finned face, bright windows round a dark hub */
  add(ctx.lathe([[40, 0], [74, 0], [77, 2], [77, 18], [73, 22], [44, 16], [40, 14]], { axis: [0, 0, -1], at: [c[0], c[1], -60], closed: true, zone: "case", kind: "alloy", segs: L ? 36 : 64 }));
  add(rev([[0, 0], [38, 0], [40, 2], [40, 10], [37, 13], [22, 14], [0, 14]], -62, "hub", -1), rev([[0, 0], [20, 0], [20, 2], [18, 4], [0, 4]], -76, "hub", -1));
  for (i = 0; i < 8; i++) { var q = (i + 0.5) / 8 * 2 * PI, w = 0.24, r0 = 25, r1 = 34; add(ctx.plate([[r0, -w], [r1, -w], [r1, 0], [r1, w], [r0, w], [r0, 0]].map(function (e) { return [c[0] + e[0] * Math.cos(q + e[1]), c[1] + e[0] * Math.sin(q + e[1])]; }), 1.6, { z: -76, bevel: 0.2, zone: "windows", kind: "alloy" })); }
  if (!L) for (i = 0; i < 26; i++) { var t = i / 26 * 2 * PI; if (Math.cos(t) < -0.75) continue; add(ctx.box([22, 2.4, 6], { at: [c[0] + 59 * Math.cos(t), c[1] + 59 * Math.sin(t), -79.6], r: 0.8, rot: [0, 0, t], zone: "case", kind: "alloy" })); }
  add(rod(ctx, c[0], c[1], -62, -30, 26, { zone: "shaft", kind: "steel" }));
  /* ears up to the two frame bolts, three lead stubs */
  SIDES.forEach(function (s) { add(flat(ctx, hull(circle(623, 432, 12, 16).concat(circle(653, 445, 11, 16), [[c[0] + 26, c[1] + 60], [c[0] + 62, c[1] + 26]])), 66, s > 0 ? 74 : 78, s, { zone: "case", kind: "alloy" }), flat(ctx, hull(circle(623, 432, 12, 16).concat(circle(653, 445, 11, 16), [[620, 462], [662, 476]])), 72, 94, s, { zone: "case", kind: "alloy", bevel: 1.4 })); });
  [-16, 0, 16].forEach(function (z) { add(ctx.lathe([[5.5, 0], [8, 0], [8, 8], [5.5, 10]], { axis: [0.2, 0.98, 0], at: [c[0] + 15, c[1] + 74, z], zone: "seals", kind: "rubber", closed: true })); });
});
add("motorCover", "lens", function (ctx, add) {
  var c = ctx.P.motorCentre, L = lite(ctx), n = L ? 36 : 64, i;
  function rev(pr, z, zone, kind, cl) { return ctx.lathe(pr, { axis: "z", at: [c[0], c[1], z], zone: zone, kind: kind || "alloy", segs: n, closed: !!cl }); }
  add(rev([[50, 0], [72, 0], [72, 5], [67, 9], [56, 10], [50, 9]], 73, "ring", "alloy", true));
  add(rev([[0, 0], [50, 0], [50, 13], [48, 15.5], [0, 16]], 74, "cover"));
  /* two plain raised lines each side, as on the real cover, lettering left off */
  [[-29, 12], [-21, 5], [29, 12], [21, 5]].forEach(function (q) { add(ctx.box([2, 30, 1.4], { at: [c[0] + q[0], c[1] + q[1], 90], r: 0.5, zone: "cover", kind: "alloy" })); });
  for (i = 0; i < 7; i++) { var a = (i / 7) * 2 * PI + 0.35; add(ctx.bolt([c[0] + 43 * Math.cos(a), c[1] + 43 * Math.sin(a), 89.6], [0, 0, 1], 4, { head: "button", zone: "bolts" })); }
});
/* carbon belt on the left: small pulley on the motor, big one round the swingarm pivot */
add("primaryDrive", "belt", function (ctx, add, p) {
  var c = ctx.P.motorCentre, d = ctx.P.driveSprocket, L = lite(ctx), R = 73, r = 20, z = -47, i, H = [];
  for (i = 0; i < 6; i++) H.push(circle(d[0] + 45 * Math.cos(i / 6 * 2 * PI), d[1] + 45 * Math.sin(i / 6 * 2 * PI), i % 2 ? 13 : 16, L ? 14 : 24));
  H.push(circle(d[0], d[1], 10, 20));
  if (!p.only || p.only === "shaft") {
    add(ctx.plate(circle(d[0], d[1], R, L ? 48 : 90), 13, { z: z, bevel: 1.2, holes: H, zone: "pulley", kind: "alloy" }));
    add(rod(ctx, d[0], d[1], -72, 66, 20, { zone: "shaft", kind: "steel" }), ring(ctx, d[0], d[1], 40, 51, 10, 20, { zone: "seal", kind: "rubber" }), ring(ctx, d[0], d[1], -68, -55, 10, 22, { zone: "pulley", kind: "alloy" }));
  }
  add(ctx.lathe([[0, 0], [r, 0], [r, 15], [0, 15]], { axis: "z", at: [c[0], c[1], z - 7.5], zone: "pulley", kind: "steel", segs: 32 }));
  add(ctx.plate(link([[d[0], d[1], R + 4], [c[0], c[1], r + 4]], L ? 36 : 64), 12, { z: z, bevel: 0.6, holes: [link([[d[0], d[1], R + 0.4], [c[0], c[1], r + 0.4]], L ? 36 : 64)], zone: "belt", kind: "rubber" }));
});
BP.deps.primaryDrive = (BP.deps.primaryDrive || []);

/* ===================================================================== BATTERY behind the windows, red plug on top */
add("battery", "slab", function (ctx, add) {
  var W = 62, o = panelPts(ctx, "batteryBox"), L = lite(ctx);
  add(ctx.plate(soft(o, 10), W * 2, { bevel: 4, zone: "case", kind: "plastic" }));
  SIDES.forEach(function (s) {
    /* two flat fields with a slanted step, seen through the windows */
    add(flat(ctx, soft([[640, 640], [668, 690], [735, 722], [725, 650], [700, 632]], 6), W - 1, W + 3, s, { zone: "field", kind: "plastic" }), flat(ctx, soft([[572, 482], [600, 545], [700, 566], [686, 512], [640, 497]], 6), W - 1, W + 3, s, { zone: "field", kind: "plastic" }));
    add(flat(ctx, [[666, 650], [712, 630], [720, 646]], W + 2, W + 5, s, { zone: "field", kind: "plastic" }));
  });
  add(ctx.box([92, 5, 60], { at: [662, 808, 0], r: 2, rot: [0, 0, -0.15], zone: "handle", kind: "plastic" }));
  add(ctx.tube([[632, 814, 0], [644, 828, 0], [690, 822, 0], [704, 802, 0]], 7, { bend: 9, rect: [6, 26, 2], zone: "handle", kind: "rubber" }));
  /* big plug and its red lead, up under the cover */
  add(ctx.box([34, 24, 40], { at: [722, 806, 20], r: 4, rot: [0, 0, -0.2], zone: "handle", kind: "plastic" }), ctx.box([14, 20, 34], { at: [742, 812, 20], r: 3, rot: [0, 0, -0.2], zone: "plug", kind: "plastic" }));
  add(ctx.tube([[746, 815, 28], [762, 820, 30], [776, 800, 28], [778, 770, 20], [770, 742, 10]], 9, { spline: true, zone: "plug", kind: "rubber" }), ctx.tube([[746, 813, 12], [764, 814, 10], [782, 796, 6], [784, 766, 0], [776, 740, -4]], 9, { spline: true, zone: "lead", kind: "rubber" }));
});

/* ===================================================================== CONTROLLER with a bright cooling plate facing the front wheel */
add("controller", "slab", function (ctx, add) {
  var a = [786, 451], b = [830, 684], H = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / H, (b[1] - a[1]) / H], n = [u[1], -u[0]], W = 54, L = lite(ctx), rnd = ctx.rng, i;
  function at(f, h, z) { return [a[0] + n[0] * f + u[0] * h, a[1] + n[1] * f + u[1] * h, z || 0]; }
  function sl(f0, f1, h0, h1) { return [at(f0, h0), at(f1, h0), at(f1, h1), at(f0, h1)]; }
  add(ctx.plate(sl(-6, 2, 0, H), W * 2 + 6, { bevel: 1.5, zone: "plate", kind: "alloy" }), ctx.plate(sl(-34, -5, 4, H - 4), W * 2, { bevel: 3, zone: "case", kind: "plastic" }));
  /* raised maze of straight lines, a plain band left at each end */
  var N = L ? 3 : 9; for (i = 0; i < N; i++) {
    var z = lerp(-W + 8, W - 8, i / (N - 1)), st = 11 * (i % 2 ? 1 : -1) * (Math.abs(z) > W - 12 ? 0 : 1), h0 = 26 + (i * 37) % 22, h1 = H - 26 - (i * 29) % 26, k1 = lerp(h0, h1, 0.3 + 0.05 * (i % 3)), k2 = lerp(h0, h1, 0.66 - 0.06 * (i % 3));
    add(ctx.tube([at(2.6, h0, z), at(2.6, k1, z), at(2.6, k1 + 11, z + st), at(2.6, k2, z + st), at(2.6, k2 + 11, z), at(2.6, h1, z)], 3, { rect: [2.4, 4.5, 0.6], up: [n[0], n[1], 0], bend: 2, zone: "lines", kind: "alloy" }));
  }
  SIDES.forEach(function (s) {
    /* clips on the black side, stay back to the frame, bracket on top */
    [0.28, 0.72].forEach(function (t) { add(ctx.box([13, 11, 4], { at: at(-19, H * t, s * (W + 1)), r: 1.4, rot: [0, 0, 1.36], zone: "case", kind: "plastic" })); });
    var p = at(-22, H * 0.2), q = at(-20, H - 8);
    add(ctx.cyl([p[0], p[1], s * 48], [735, 514, s * 78], 11, { zone: "bracket" }), ctx.cyl([q[0], q[1], s * 46], [806, 716, s * 64], 11, { zone: "bracket" }), ctx.bolt([p[0], p[1], s * (W + 0.5)], [0, 0, s], 6, { zone: "bolts" }));
  });
  add(ctx.box([40, 6, 84], { at: at(-22, H + 4), r: 2, rot: [0, 0, 0.2], zone: "bracket" }), ctx.cyl(at(-18, H, 0), [802, 738, 0], 16, { zone: "bracket" }));
  [-26, 0, 26].forEach(function (z) { add(ctx.lathe([[0, 0], [8, 0], [8, 9], [6, 14], [0, 14]], { axis: [-n[0], -n[1], 0], at: at(-33, H - 50, z), zone: "plugs", kind: "rubber", segs: 16 })); });
});
/* horn under the neck, tilted disc */
add("horn", "disc", function (ctx, add) {
  var c = ctx.P.horn;
  add(ctx.lathe([[0, 0], [22, 0], [31, 5], [33, 10], [33, 14], [29, 17], [0, 17]], { axis: [0.32, -0.95, 0], at: [c[0] - 2, c[1] + 6, 0], zone: "horn", kind: "plastic" }), ctx.lathe([[0, 0], [25, 0], [25, 1.4], [0, 2]], { axis: [0.32, -0.95, 0], at: [c[0] + 3.4, c[1] - 10, 0], zone: "face", kind: "alloy" }));
  add(ctx.tube([[c[0] - 4, c[1] + 6, 0], [c[0] - 10, c[1] + 24, 0], [c[0] - 14, c[1] + 48, 0]], 4, { rect: [3, 18, 1], bend: 10, zone: "horn", kind: "alloy" }), ctx.bolt([c[0] - 3, c[1] + 8, 0], [-0.32, 0.95, 0], 6, { zone: "bolts" }));
});

/* ===================================================================== CARBON-LOOK COVER between the seat and the neck */
var TOP = [[523, 805], [557, 832], [612, 852], [677, 864], [720, 869], [764, 867], [798, 858], [814, 851]], HW = [[523, 47], [612, 45], [720, 42], [814, 34]];
function coverZ(x, y) { var t = tab(TOP, x), w = tab(HW, x), k = clamp((t - y) / 62, 0, 1); return w + (tab([[523, 72], [600, 74], [700, 74], [814, 60]], x) - w) * Math.pow(k, 0.62); }
add("sideShrouds", "carbon", function (ctx, add) {
  var L = lite(ctx), LOW = [[523, 797], [527, 783], [545, 775], [570, 770], [582, 774], [592, 790], [603, 806], [618, 826], [635, 833], [707, 843], [727, 836], [745, 825], [763, 815], [778, 820], [800, 830], [810, 836], [814, 848]], X = [], x, k, C = L ? [0, 0.3, 0.62, 1] : [0, 0.12, 0.26, 0.42, 0.6, 0.8, 1];
  for (x = 523; x < 814; x += L ? 18 : x > 575 && x < 640 ? 5 : 9) X.push(x); X[X.length - 1] = 811;
  function ty(x) { return (ease(TOP, x) * 2 + tab(TOP, x)) / 3; }
  /* one skin from edge to edge: flat crown, rolled shoulder, flank */
  add(ctx.loft(X.map(function (x) {
    var t = ty(x), b = Math.min(t - 2, tab(LOW, x)), w = tab(HW, x), R = [[x, t + 8, 0], [x, t + 6.8, w * 0.45], [x, t + 3.6, w * 0.8]]; if (L) R.splice(1, 1);
    C.forEach(function (c) { var y = lerp(t, b, c), k = clamp((t - y) / 62, 0, 1), zz = tab([[523, 72], [600, 74], [700, 74], [814, 60]], x); R.push([x, y, w + (zz - w) * Math.sin(Math.pow(k, 0.72) * PI / 2)]); });
    return R.slice(1).reverse().map(function (q) { return [q[0], q[1], -q[2]]; }).concat(R);
  }), { open: true, thickness: 3, steps: 1, crease: 60, zone: "panel", kind: "plastic" }));
  SIDES.forEach(function (s) {
    /* dark inner lip round the opening */
    var lip = [[578, 772], [596, 803], [612, 823], [635, 829], [707, 838], [727, 831], [745, 820], [764, 811]].map(function (q) { return [q[0], q[1], s * (coverZ(q[0], q[1]) - 5)]; });
    add(ctx.tube(lip, 8, { bend: 12, zone: "trim", kind: "plastic" }), ctx.bolt([536, 790, s * (coverZ(536, 790) + 0.2)], [0, 0, s], 5, { head: "button", zone: "bolts" }));
  });
  [[548, 778], [622, 800]].forEach(function (q) { add(rod(ctx, q[0], q[1], -68, 68, 9, { zone: "trim", kind: "plastic" })); });
  add(ctx.tube([[548, 778, 0], [548, 748, 0]], 14, { zone: "trim", kind: "plastic", bend: 0 }));
});

/* ===================================================================== TAIL BLADE under the seat */
add("tail", "blade", function (ctx, add) {
  var S = [[332, 740, 733, 52], [273, 769, 758, 52], [205, 794, 781, 51], [150, 816, 796, 50], [118, 829, 810, 47], [95, 835, 823, 40], [50, 838.5, 831, 26], [12, 840.5, 837, 12], [-8, 842, 841, 3]];
  add(ctx.loft(S.map(function (q) { var x = q[0], t = q[1], l = q[2], w = q[3]; return [[x, l + 1, -w], [x, lerp(l, t, 0.6), -w * 0.96], [x, t, -w * 0.7], [x, t + 1, 0], [x, t, w * 0.7], [x, lerp(l, t, 0.6), w * 0.96], [x, l + 1, w], [x, l, w * 0.6], [x, l - 0.5, 0], [x, l, -w * 0.6]]; }), { steps: lite(ctx) ? 2 : 4, crease: 30, zone: "tail", kind: "plastic" }));
  SIDES.forEach(function (s) { add(ctx.bolt([205, 779.5, s * 30], [0, -1, 0], 5, { head: "button", zone: "bolts" })); });
});
/* tall flap between the shock and the tire */
add("rearFender", "flap", function (ctx, add) {
  var S = [[165, 610, 163, 600, 12], [178, 604, 166, 584, 32], [203, 585, 177, 560, 44], [238, 554, 198, 531, 50], [270, 525, 220, 503, 53], [292, 503, 238, 478, 55], [306, 484, 256, 466, 55], [318, 462, 274, 450, 52]];
  add(ctx.loft(S.map(function (q) { var w = q[4]; return [[q[2], q[3], -w], [lerp(q[2], q[0], 0.55), lerp(q[3], q[1], 0.55), -w * 0.92], [lerp(q[2], q[0], 0.92), lerp(q[3], q[1], 0.92), -w * 0.6], [q[0], q[1], -w * 0.28], [q[0], q[1], w * 0.28], [lerp(q[2], q[0], 0.92), lerp(q[3], q[1], 0.92), w * 0.6], [lerp(q[2], q[0], 0.55), lerp(q[3], q[1], 0.55), w * 0.92], [q[2], q[3], w]]; }), { open: true, thickness: 3, steps: lite(ctx) ? 2 : 4, crease: 34, zone: "fender", kind: "plastic" }));
  SIDES.forEach(function (s) { add(ctx.bolt([312, 474, s * 14], [0.85, 0.5, 0], 6, { head: "button", zone: "bolts" })); });
});
/* red strip, dark bracket and clear plate hanging under the back of the seat */
add("taillight", "strip", function (ctx, add) {
  var p = ctx.P.taillight, x = p[0], y = p[1];
  add(ctx.box([16, 26, 60], { at: [x + 16, y + 10, 0], r: 2, zone: "housing", kind: "plastic" }), ctx.box([30, 8, 74], { at: [x + 18, y - 14, 0], r: 2, zone: "bracket", kind: "plastic" }), ctx.box([5, 13, 66], { at: [x + 6, y + 2, 0], r: 1.6, rot: [0, 0, -0.1], zone: "lens", kind: "glass" }));
  add(ctx.box([3, 70, 92], { at: [x + 14, y - 50, 0], r: 1, rot: [0, 0, -0.1], zone: "plate", kind: "glass" }));
  SIDES.forEach(function (s) { add(ctx.bolt([x + 1.8, y - 14, s * 22], [-1, 0, 0], 5, { zone: "bolts" })); });
});

/* ===================================================================== POWER BUTTON AND SOCKET on a small bracket behind the stem */
function dashUp() { return new T.Vector3(-0.42, 0.908, 0).normalize(); }
add("keySwitch", "button", function (ctx, add) {
  var p = ctx.P.keySwitch, U = dashUp(), L = lite(ctx);
  function rev(pr, h, zone, kind, cl) { return ctx.lathe(pr, { axis: U, at: [p[0] + U.x * h, p[1] + U.y * h, 0], zone: zone, kind: kind || "alloy", segs: L ? 30 : 56, closed: !!cl }); }
  add(ctx.box([58, 7, 58], { at: [p[0] - 8, p[1] - 11, 0], r: 2.5, rot: [0, 0, Math.atan2(U.y, U.x) - PI / 2], zone: "bracket", kind: "alloy" }));
  add(rev([[0, -8], [26, -8], [27, -6], [27, 9], [25, 11], [21, 11], [15, 4], [0, 4]], 0, "bezel"), rev([[0, 0], [12, 0], [12, 3], [10.5, 4.5], [0, 4.5]], 3.5, "button", "steel"), rev([[12.4, 0], [14.6, 0], [14.6, 2], [12.4, 2]], 3.5, "button", "steel", true));
  SIDES.forEach(function (s) { add(ctx.bolt([p[0] - 26 + U.x * -7.4, p[1] - 12 - 4 + U.y * 4, s * 23], [U.x, U.y, 0], 5, { head: "socket", zone: "hardware" })); });
});
add("chargePort", "socket", function (ctx, add) {
  var p = ctx.P.chargePort, U = dashUp();
  add(ctx.lathe([[0, -16], [15, -16], [15, 0], [19, 0], [20, 1.5], [20, 4], [0, 4]], { axis: U, at: p, zone: "port", kind: "plastic", segs: 36 }), ctx.lathe([[0, 0], [17.5, 0], [17.5, 2.4], [16, 4], [0, 4]], { axis: U, at: [p[0] + U.x * 4, p[1] + U.y * 4, 0], zone: "cap", kind: "rubber", segs: 36 }), ctx.box([9, 5, 11], { at: [p[0] + 17, p[1] + 13, 0], r: 1.5, rot: [0, 0, 0.43], zone: "cap", kind: "rubber" }));
});

/* ===================================================================== FASTENERS */
add("fasteners", "set", function (ctx, add) {
  var z = "bolts", P = ctx.P;
  function has(s) { return !ctx.partParams(s).none; }
  function b(x, y, zz, s, d, o) { add(ctx.bolt([x, y, s * zz], [0, 0, s], d, Object.assign({ head: "button", zone: z }, o || {}))); }
  SIDES.forEach(function (s) {
    if (has("swingarm")) add(ctx.lathe([[0, 0], [14, 0], [15, 1], [15, 4], [12, 7], [0, 7]], { axis: [0, 0, s], at: [P.swingPivot[0], P.swingPivot[1], s * 107.6], zone: z, kind: "steel", segs: 28 }));
    if (has("motor")) { b(623, 432, 94, s, 8); b(653, 445, 94, s, 7); b(544, 289, 87.4, s, 7); add(rod(ctx, 623, 432, s > 0 ? 74 : -96, s > 0 ? 96 : -74, 10, { zone: z, kind: "steel" }), rod(ctx, 653, 445, s > 0 ? 74 : -96, s > 0 ? 96 : -74, 8, { zone: z, kind: "steel" })); }
    if (has("shock")) { b(P.shockTop[0], P.shockTop[1], 28, s, 10); b(P.shockBottom[0], P.shockBottom[1], 26, s, 10); }
    if (has("subframe")) { b(577, 701, armZ(577), s, 8); b(517, 587, legZ(517), s, 8); b(629, 741, 87, s, 6); }
  });
  if (has("swingarm")) add(rod(ctx, P.swingPivot[0], P.swingPivot[1], -108, -72, 16, { zone: z, kind: "steel" }), rod(ctx, P.swingPivot[0], P.swingPivot[1], 66, 108, 16, { zone: z, kind: "steel" }));
  if (has("shock")) add(rod(ctx, P.shockTop[0], P.shockTop[1], -29, 29, 10, { zone: z, kind: "steel" }), rod(ctx, P.shockBottom[0], P.shockBottom[1], -27, 27, 10, { zone: z, kind: "steel" }));
});
BP.deps.fasteners = (BP.deps.fasteners || []).concat(["swingarm", "shock", "motor", "subframe"].filter(function (s) { return (BP.deps.fasteners || []).indexOf(s) < 0; }));
})();
