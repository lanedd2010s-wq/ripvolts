/* Rawrr Mantis X: the shapes only this bike has. Families are "rawrr-mantis:<name>".
   Chain, sprocket, round motor cover, chain cover and stand on the LEFT (-z); rear disc RIGHT, front disc LEFT.
   Side outlines were read on the maker's flat side drawing; widths across the bike are judged by eye. No words or logos. Millimetres, bike axes. */
(function () {
"use strict";
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, SIDES = [1, -1], ID = "rawrr-mantis:";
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

var K = 1265 / 544.5;
/* a point or a list read on the maker's side drawing (picture pixels) -> bike millimetres */
function q(x, y) { return [(973 - x) * K, (675 - y) * K]; }
function px(s) { return s.split(" ").map(function (t) { var a = t.split(","); return q(+a[0], +a[1]); }); }
function own(ctx, slot) { var p = ctx.partParams(slot); return !p.none && String(p.family).indexOf(ID) === 0; }
var PIV = [433, 474], MOT = [546, 497], LINK = q(750, 404), MTOP = q(758.5, 427), EYE = [479, 723], FOOT = [302, 479];

/* ===================================================================== FRAME: one ribbon each side, neck, knee, front corner, bottom rail, pivot */
/* upper/outer edge x,y; lower/inner edge x,y (picture pixels); outer face z; inner face z */
var RIB = [
  [577, 291, 571, 325, 38, 14], [592, 292, 590, 326, 48, 22], [607, 295, 608, 327, 58, 32], [622, 302, 620, 332, 66, 40], [640, 311, 634, 340, 74, 48], [680, 331, 672, 360, 82, 56], [722, 352, 700, 374, 87, 60],
  [738, 361, 706, 377, 90, 62], [748, 366, 708.5, 380, 91, 63], [752.5, 374, 709, 384, 92, 63], [751, 386, 708, 389, 92, 64], [746, 399, 704.5, 400, 92, 64], [740, 411, 701, 408, 92, 64], [731, 422, 697, 412, 92, 64], [718, 431, 688, 416, 92, 64],
  [690, 447.5, 660, 431, 93, 65], [662, 464, 632, 446, 94, 66], [651, 470.5, 614, 458, 94, 66], [646, 474.5, 605, 463, 94, 66], [645, 478, 602.5, 470, 94, 66], [646.5, 481, 604, 478, 94, 66], [651, 485, 610, 487, 94, 66],
  [664, 495, 638, 508, 94, 66], [677, 504.5, 662, 523, 94, 66], [684, 506, 676, 529, 94, 66], [694, 505, 691, 528.5, 94, 67], [718, 501, 719, 525, 94, 68], [742, 498.5, 748, 519, 95, 72], [757, 496, 767, 513, 98, 82], [766, 487, 780, 503, 101, 87], [774, 474, 795, 482, 102, 88], [778, 465, 797, 466, 102, 88]];
add("frame", "arrow", function (ctx, add) {
  var Z = { zone: "frame" }, L = lite(ctx), hb = ctx.P.headBottom, ht = ctx.P.headTop, len = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]);
  SIDES.forEach(function (s) {
    add(ctx.loft(RIB.map(function (r) {
      var a = q(r[0], r[1]), b = q(r[2], r[3]), o = r[4], i = r[5];
      function p(t, z) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), s * z]; }
      /* bright upper facet, darker lower facet, turned-in edges */
      return [p(0, i + 3), p(0, o - 15), p(0.13, o - 3), p(0.42, o), p(0.5, o - 0.6), p(0.92, o - 9), p(1, o - 15), p(1, i + 3), p(0.95, i), p(0.05, i)];
    }), { steps: 1, crease: 22, zone: "frame" }));
    /* pivot boss, and the plate that carries the motor bolt and the subframe bolt */
    add(ring(ctx, PIV[0], PIV[1], s > 0 ? 87 : -105, s > 0 ? 105 : -87, 9, 25, Z));
    add(flat(ctx, link([[LINK[0], LINK[1], 17], [MTOP[0], MTOP[1], 11.5]]), 60, 68, s, Object.assign({ holes: [{ at: LINK, r: 5.5 }, { at: MTOP, r: 5 }] }, Z)));
    /* ears for the upper seat rail and the shock */
    add(flat(ctx, px("738,358 752,344 766,338 772,341 770,350 757,366 750,380 742,378"), 52, 60, s, { zone: "cast" }));
    add(flat(ctx, link([[EYE[0] + 32, EYE[1] + 12, 14], [EYE[0], EYE[1], 13]]), 19, 26, s, { zone: "cast", holes: [{ at: EYE, r: 5.5 }] }));
    /* peg plates under the bottom rail */
    add(flat(ctx, [[600, 366], [530, 380], [526, 358], [545, 336], [585, 336], [604, 350]], 95, 101, s, { zone: "cast" }));
  });
  /* neck casting between the ribbons, head tube through it */
  add(ctx.plate(soft(px("566,303 577,292 600,292 612,297 612,325 600,328 571,326 565,318"), 8), 62, { bevel: 9, zone: "cast" }));
  add(ctx.lathe([[20, 0], [27, 0], [28.5, 1.5], [28.5, 20], [26, 26], [26, len - 26], [28.5, len - 20], [28.5, len - 1.5], [27, len], [20, len]], { axis: ctx.head.dir, at: hb, closed: true, zone: "cast" }));
  [[-1, 8], [len - 7, 8]].forEach(function (k) { var p = ctx.head.origin.clone().addScaledVector(ctx.head.dir, k[0]); add(ctx.lathe([[14, 0], [22, 0], [22, k[1]], [14, k[1]]], { axis: ctx.head.dir, at: p, closed: true, zone: "bare", kind: "steel" })); });
  /* cross tubes: shock, knee, belly */
  add(rod(ctx, EYE[0] + 32, EYE[1] + 12, -54, 54, 24, { zone: "cast" }), rod(ctx, q(741, 384)[0], q(741, 384)[1], -66, 66, 26, { zone: "cast" }), rod(ctx, q(712, 515)[0], q(712, 515)[1], -70, 70, 26, { zone: "cast" }));
  /* kickstand lug, left only */
  add(flat(ctx, px("745,499 764,494 780,500 788,509 784,517 766,518 746,518"), 96, 104, -1, { zone: "cast", holes: [{ at: [455, 388], r: 5 }] }));
  add(rod(ctx, 455, 396, -104, -88, 16, { zone: "cast" }));
});

/* ===================================================================== SUBFRAME */
var LOW = [[752, 403, 56], [765, 396, 56], [810, 374, 54], [850, 354, 51], [880, 339, 48], [906, 327, 45], [945, 318, 40]].map(function (p) { return q(p[0], p[1]).concat(p[2]); });
var UP = [[745, 359, 50], [756, 346, 50], [772, 341, 50], [820, 335, 49], [868, 329, 47], [894, 326, 45]].map(function (p) { return q(p[0], p[1]).concat(p[2]); });
add("subframe", "vee", function (ctx, add) {
  var Z = { zone: "subframe" };
  SIDES.forEach(function (s) {
    add(ctx.tube(mz(LOW.slice(1), s), 24, { bend: 70, zone: "subframe" }), ctx.tube(mz(UP.slice(2), s), [18, 18], { bend: 60, zone: "subframe" }));
    /* clevis and collar at the front bolt */
    add(flat(ctx, link([[LINK[0], LINK[1], 14], [LOW[1][0] + 6, LOW[1][1] - 4, 11]]), 51, 59, s, Object.assign({ holes: [{ at: LINK, r: 5.5 }] }, Z)));
    var a = LOW[1], b = LOW[2], d = [b[0] - a[0], b[1] - a[1], s * (b[2] - a[2])]; add(ctx.lathe([[0, 0], [14, 0], [15, 1.5], [15, 7], [14, 9], [0, 9]], { axis: d, at: [a[0], a[1], s * a[2]], zone: "subframe" }));
    /* three-cornered seat bracket with its big bolt */
    add(flat(ctx, px("797,338 846,332 838,357 822,366 812,363"), 50, 54, s, { zone: "subframe" }));
    var c = q(823, 348); add(ctx.bolt([c[0], c[1], s * 54], [0, 0, s], 8, { head: "button", washer: true, zone: "bolts" }));
    [[790, 339], [868, 329]].forEach(function (p) { var m = q(p[0], p[1]); add(ctx.box([24, 8, 16], { at: [m[0], m[1] + 11, s * 47], r: 2, rot: [0, 0, -0.13], zone: "plugs", kind: "rubber" })); });
  });
  [[805, 337, 48], [890, 327, 44]].forEach(function (p) { var m = q(p[0], p[1]); add(rod(ctx, m[0], m[1], -p[2], p[2], 14, Z)); });
});

/* ===================================================================== SWINGARM: straight, flat-sided */
var ARM = [[433, 474, 76, 54, 22], [392, 457, 77, 58, 22], [330, 432, 80, 62, 22], [270, 408, 83, 62, 22], [170, 368, 88, 58, 22], [70, 328, 92, 54, 22], [28, 311, 93, 50, 22]];
function armAt(x) { var A = ARM.slice().reverse(); function c(k) { return tab(A.map(function (p) { return [p[0], p[k]]; }), x); } return { y: c(1), z: c(2), h: c(3) * 1.077 }; }
add("swingarm", "straight", function (ctx, add) {
  var Z = { zone: "arm" };
  SIDES.forEach(function (s) {
    add(beam(ctx, ARM, s, { bend: 30, r: 5, zone: "arm" }));
    /* raised rib along the upper edge */
    add(beam(ctx, [395, 330, 270, 170, 80].map(function (x) { var a = armAt(x); return [x, a.y + a.h * 0.24, a.z + 10.8, 13, 3]; }), s, { bend: 20, r: 1, zone: "arm" }));
    add(flat(ctx, soft([[62, 352], [66, 300], [40, 282], [-26, 273], [-42, 284], [-44, 310], [-30, 322], [6, 326], [40, 344]], 8), 82, 104, s, { zone: "arm", bevel: 2, holes: [[[-22, 292.5], [24, 292.5], [27, 300], [24, 307.5], [-22, 307.5], [-26, 300]]] }));
    add(ring(ctx, PIV[0], PIV[1], s > 0 ? 62 : -86, s > 0 ? 86 : -62, 9, 27, Z));
    /* shock foot on the bridge */
    add(flat(ctx, link([[FOOT[0], FOOT[1], 13], [322, 432, 20]]), 19, 26, s, { zone: "arm", holes: [{ at: FOOT, r: 5.5 }] }));
  });
  add(rod(ctx, PIV[0], PIV[1], -63, 63, 40, Z));
  add(ctx.box([66, 40, 140], { at: [330, 430, 0], r: 8, rot: [0, 0, 0.39], zone: "arm" }));
  /* rubbing pad under the chain, on the left arm */
  add(ctx.box([90, 4, 18], { at: [388, 489.5, -66], r: 1.5, rot: [0, 0, 0.36], zone: "slider", kind: "plastic" }));
});
add("axleBlocks", "square", function (ctx, add) {
  SIDES.forEach(function (s) {
    add(flat(ctx, [[-21, 283], [22, 283], [22, 318], [-21, 318]], 104.3, 109, s, { zone: "block", kind: "alloy", bevel: 1.4, holes: [{ at: [0, 300], r: 6.4 }] }), flat(ctx, [[-13, 293.5], [13, 293.5], [13, 306.5], [-13, 306.5]], 84, 104.4, s, { zone: "block", kind: "alloy", holes: [{ at: [0, 300], r: 6.4 }] }));
    add(ctx.cyl([-14, 300, s * 93], [-58, 300, s * 93], 7, { zone: "bare", kind: "steel" }), ctx.bolt([-58, 300, s * 93], [-1, 0, 0], 7, { zone: "bare" }), ctx.bolt([-43, 300, s * 93], [-1, 0, 0], 7, { nut: true, zone: "bare" }));
  });
});

/* ===================================================================== SHOCK: straight on to the swingarm, no linkage seen */
add("shock", "reservoir", function (ctx, add, p) {
  var a = new T.Vector3(FOOT[0], FOOT[1], 0), b = new T.Vector3(EYE[0], EYE[1], 0), D = b.clone().sub(a).normalize(), Len = a.distanceTo(b), L = lite(ctx);
  function at(t, off) { var q = a.clone().addScaledVector(D, t); if (off) q.add(new T.Vector3(-D.y, D.x, 0).multiplyScalar(off)); return q; }
  function rev(pr, t, zone, kind) { return ctx.lathe(pr, { axis: D, at: at(t), zone: zone, kind: kind || "alloy" }); }
  [[0], [Len]].forEach(function (e) { var c = at(e[0]); add(ring(ctx, c.x, c.y, -17, 17, 8, 14, { zone: "body", kind: "alloy" }), ring(ctx, c.x, c.y, -20, 20, 5.2, 8, { zone: "bare", kind: "steel" })); });
  add(rev([[0, 10], [15, 12], [16, 20], [12, 30], [8, 34], [0, 34]], 0, "body"), rev([[0, 0], [7, 0], [7, 92], [0, 92]], 30, "shaft", "steel"), rev([[7, 0], [15, 0], [17, 6], [12, 26], [7, 28]], 46, "bump", "rubber"));
  var od = (ctx.S.shockCoilOD || 52), w = 8.6, s0 = 42, s1 = Len - 74, n = ctx.S.shockCoils || 8;
  add(rev([[8, -9], [od / 2 - 7, -9], [od / 2 + 1.5, -6], [od / 2 + 1.5, -1], [od / 2 - w - 0.4, 0], [od / 2 - w - 0.4, 6], [8, 6]], s0, "collar"));
  add(rev([[0, 0], [17, 0], [17.5, 1], [17.5, Len - 150], [0, Len - 150]], 126, "body"));
  add(rev([[17, -6], [od / 2 - w - 0.4, -6], [od / 2 - w - 0.4, 0], [od / 2 + 1.5, 1], [od / 2 + 1.5, 7], [od / 2 - 4, 9], [17, 9]], s1, "collar"), rev([[17, 0], [od / 2 - 3, 0], [od / 2 - 2, 1], [od / 2 - 2, 7], [17, 8]], s1 + 11, "collar"));
  if (!L) for (var k = 0; k < 7; k++) add(rev([[17.3, 0], [18.6, 1], [17.3, 2]], s1 + 22 + k * 3.2, "body"));
  add(rev([[0, 0], [17, 0], [20, 4], [20, 24], [15, 34], [10, 40], [0, 40]], Len - 48, "body"));
  /* spring: 8 turns, flat-seated ends */
  var P = [], m = n * (L ? 12 : 20), U = new T.Vector3(-D.y, D.x, 0), Zz = new T.Vector3(0, 0, 1), R = od / 2 - w / 2;
  for (var i = 0; i <= m; i++) { var t = i / m, e = t * n, h = (e < 0.8 ? e * 0.55 : e > n - 0.8 ? (n - 1.6) + 0.44 + 0.0 + 0.44 - (n - e) * 0.55 : e - 0.8 + 0.44) / (n - 1.6 + 0.88), an = t * n * 2 * PI; P.push(at(lerp(s0 + w / 2, s1 - w / 2, h)).addScaledVector(U, Math.cos(an) * R).addScaledVector(Zz, Math.sin(an) * R)); }
  add(ctx.tube(P, w, { bend: 0, segs: L ? 6 : 10, zone: "spring", kind: "powder" }));
  /* short reservoir behind the top of the body, yellow band round its foot */
  function res(pr, t, zone, kind) { return ctx.lathe(pr, { axis: D, at: at(t, 52), zone: zone, kind: kind || "alloy" }); }
  var r0 = Len - 98;
  add(res([[0, 0], [15, 0], [17, 2], [17, 74], [15, 77], [0, 77]], r0, "reservoir"), res([[17, 0], [18.2, 0.8], [18.2, 9], [17, 10]], r0 + 2, "ringMark"), res([[17, 0], [17.7, 0.6], [17.7, 5.4], [17, 6]], r0 + 60, "body"));
  add(ctx.tube([at(Len - 30, 6), at(Len - 30, 52)], 19, { zone: "body", kind: "alloy", bend: 0 }));
  add(res([[0, 0], [10, 0], [10, 9], [8, 11], [0, 11]], r0 + 77, "adjuster"), ctx.lathe([[0, 0], [8, 0], [8, 5], [0, 6]], { axis: [0, 0, 1], at: at(22).add(new T.Vector3(0, 0, 14)), zone: "rebound", kind: "alloy", segs: 20 }));
});



/* ===================================================================== PEGS AND STAND */
add("pegs", "drop", function (ctx, add, p) {
  var x = 562, y = 338, L = lite(ctx), wide = p.wide || 52, tip = 216;
  SIDES.forEach(function (s) {
    var M = { zone: "mount" };
    /* bracket bolted to the plate under the frame, ears hanging out and down */
    add(flat(ctx, [[592, 372], [566, 380], [534, 366], [540, 326], [584, 326], [598, 344]], 101.5, 108, s, M));
    SIDES.forEach(function (k) { add(flat(ctx, [[x - 11, y + k * 10], [x + 11, y + k * 10], [x + 11, y + k * 15], [x - 11, y + k * 15]], 107, 130, s, M)); });
    [[572, 366], [586, 350]].forEach(function (b) { add(ctx.bolt([b[0], b[1], s * 108], [0, 0, s], 7, { head: "button", zone: "bare" })); });
    add(ctx.cyl([x, y - 18, s * 121], [x, y + 18, s * 121], 8, { zone: "bare", kind: "steel" }), ctx.box([20, 18.6, 18], { at: [x, y, s * 122], r: 4, zone: "body" }));
    var top = y + 9, w = wide / 2 - 4;
    SIDES.forEach(function (k) {
      var t = [[126, top - 15], [tip - 12, top - 15], [tip - 6, top - 6]], n = L ? 6 : 10, i; for (i = n; i > 0; i--) { var a = 130 + (tip - 138) * i / n, b = 130 + (tip - 138) * (i - 0.5) / n; t.push([a, top - 1], [b, top + 5]); } t.push([130, top - 1], [126, top - 4]);
      add(ctx.plate(t.map(function (e) { return [e[0] * s, e[1]]; }), 4.5, { bevel: 0.6, zone: "body", at: [x + k * w, 0, 0], rot: [0, -PI / 2, 0] }));
    });
    add(ctx.tube([[x - w, top - 8, s * (tip - 14)], [x - w + 6, top - 8, s * tip], [x + w - 6, top - 8, s * tip], [x + w, top - 8, s * (tip - 14)]], 9, { bend: 10, rect: [13, 5, 1.5], zone: "body" }));
    [134, 160, 186].forEach(function (z) { add(ctx.box([w * 2, 11, 5], { at: [x, top - 9, s * z], r: 1.2, zone: "body" })); });
    add(ctx.box([7, 9, 78], { at: [x, top - 11, s * 172], r: 1.5, zone: "body" }));
  });
});
add("kickstand", "long", function (ctx, add) {
  var x = 455, y = 388, f = ctx.P.kickstandFoot;
  add(flat(ctx, link([[x, y, 13], [x - 44, y + 10, 11]]), 105, 118, -1, { zone: "stand", bevel: 1.5 }));
  add(ctx.tube([[x - 26, y + 7, -112], [x - 80, y + 27, -116], [f[0] + 40, f[1] - 14, -126], [f[0] + 4, f[1] - 1, -128]], 19, { bend: 120, zone: "stand" }));
  add(ctx.loft([[f[0] + 10, 0.4], [f[0] + 2, 0.95], [f[0] - 4, 1], [f[0] - 9, 0.9]].map(function (e) { return circle(0, 0, 1, 16).map(function (c) { return [e[0] + c[0] * 7 * e[1], f[1] + c[0] * 24 * e[1], -128 + c[1] * 15 * e[1]]; }); }), { zone: "stand", steps: 2 }));
  add(ctx.bolt([x, y, -118], [0, 0, -1], 10, { len: 30, head: "button", washer: true, zone: "bare" }));
});

/* ===================================================================== CHAIN COVER (left, over the sprocket) AND SHOE (under the arm) */
add("chainGuard", "twoSlot", function (ctx, add) {
  var Z = { zone: "guard", kind: "plastic" }, H = [px("905,477 930,480 936,487 932,493 903,489"), px("940,484 968,490 966,493 936,494")];
  add(ctx.plate(panelPts(ctx, "chainCover"), 4, Object.assign({ z: -84, bevel: 1, holes: H }, Z)));
  add(ctx.tube([[172, 475, -76], [60, 459, -76], [-14, 446, -76], [-52, 414, -76]], 4, Object.assign({ rect: [3.4, 18, 1], bend: 20 }, Z)));
  [[150, 412], [96, 392]].forEach(function (b) { var a = armAt(b[0]), t = a.y + a.h / 2; add(ctx.box([18, b[1] - t + 6, 5], { at: [b[0], (b[1] + t) / 2 - 2, -88], r: 1, zone: "guard", kind: "plastic" }), ctx.bolt([b[0], b[1], -90.5], [0, 0, -1], 6, { head: "button", zone: "bolts" })); });
});
add("chainGuard", "alloySlots", function (ctx, add) { /* flat machined blade in place of the stock cover */
  var Z = { zone: "guard", kind: "alloy" };
  add(ctx.plate(soft(px("893,478 975,484 996,498 950,501 937,519 905,506 889,497"), 6), 5, Object.assign({ z: -84.5, bevel: 1.2, holes: [px("904,482 922,484 920,493 902,491"), px("928,485 946,487 944,495 926,494"), px("952,488 972,490 978,495 950,496")] }, Z)));
  [[150, 412], [96, 392]].forEach(function (b) { var a = armAt(b[0]), t = a.y + a.h / 2; add(ctx.box([18, b[1] - t + 6, 5], { at: [b[0], (b[1] + t) / 2 - 2, -89], r: 1, zone: "guard", kind: "alloy" }), ctx.bolt([b[0], b[1], -91.5], [0, 0, -1], 6, { head: "button", zone: "bolts" })); });
});
add("chainGuide", "shoe", function (ctx, add) {
  var o = px("880,531 906,533 906,547 921,573 915,577 882,561"), Z = { zone: "guide", kind: "plastic" }, h = [px("890,547 893,546 898,559 895,560"), px("898,549 901,548 906,561 903,562")];
  [-77, -51].forEach(function (z) { add(ctx.plate(o, 4, Object.assign({ z: z, bevel: 0.8, holes: h }, Z))); });
  add(ctx.box([88, 5, 24], { at: [166, 246, -64], r: 1, rot: [0, 0, 0.38], zone: "guide", kind: "plastic" }));
  [[205, 332], [166, 324]].forEach(function (b) { add(ctx.cyl([b[0], b[1], -76], [b[0], b[1], -52], 10, Z), ctx.bolt([b[0], b[1], -79], [0, 0, -1], 6, { head: "button", zone: "bolts" })); });
  add(flat(ctx, [[222, 330], [150, 326], [156, 352], [218, 372]], 71, 75, -1, Z));
});
add("rearDiscGuard", "fin", function (ctx, add) { /* shark-fin plate low on the right arm, ahead of the disc */
  var o = [[92, 302], [48, 268], [22, 214], [-14, 190], [-30, 196], [-6, 222], [8, 262], [30, 294], [70, 322]];
  add(flat(ctx, soft(o, 10), 72, 78, 1, { zone: "guard", kind: "alloy", bevel: 1.5 }), flat(ctx, [[100, 330], [58, 312], [58, 290], [100, 306]], 77, 82, 1, { zone: "guard", kind: "alloy" }));
  [[68, 303], [90, 314]].forEach(function (b) { add(ctx.bolt([b[0], b[1], 72], [0, 0, -1], 5, { head: "button", zone: "bolts" })); });
});

/* ===================================================================== MOTOR */
function rev(ctx, c, pr, z, zone, n) { return ctx.lathe(pr, { axis: "z", at: [c[0], c[1], z], zone: zone, kind: "alloy", segs: lite(ctx) ? 32 : 60, crease: 24 }); }
add("motor", "side", function (ctx, add) {
  var L = lite(ctx), i, M = MOT;
  add(rev(ctx, M, [[0, 0], [66, 0], [70, 3], [70, 92], [66, 95], [0, 95]], -40, "case"));
  if (!L) for (i = 0; i < 9; i++) add(rev(ctx, M, [[69, 0], [74, 0.8], [74, 3.6], [69, 4.4]], -32 + i * 8.6, "case"));
  /* gear case on the left with the output shaft; ears for the frame bolts */
  add(flat(ctx, hull(circle(546, 497, 58, 24).concat(circle(505, 495, 30, 18))), 38, 49, -1, { zone: "case", kind: "alloy", bevel: 2 }));
  SIDES.forEach(function (s) { add(flat(ctx, hull(circle(MTOP[0], MTOP[1], 12, 16).concat([[560, 560], [505, 552]])), 40, 59, s, { zone: "case", kind: "alloy" }), flat(ctx, hull(circle(585, 408, 10, 14).concat([[565, 432], [606, 445]])), 40, 62, s, { zone: "case", kind: "alloy" })); });
  /* lead block, front top */
  add(ctx.box([34, 26, 46], { at: [612, 540, 8], r: 4, rot: [0, 0, -0.7], zone: "case", kind: "alloy" }));
});
add("motorCover", "roundAndPanels", function (ctx, add) {
  var L = lite(ctx), i, a, M = MOT;
  /* LEFT: big round cover with rings, a skirt open to the rear for the chain */
  add(ctx.lathe([[0, 0], [30, 0], [32, -2.5], [46, -2.5], [48, 0.5], [60, 0.5], [62, -2], [70, -2], [76, -5], [80, -11], [80, -15], [76, -15], [74, -12], [0, -12]].reverse(), { axis: [0, 0, -1], at: [M[0], M[1], -95], zone: "cap", kind: "alloy", segs: L ? 36 : 72, crease: 20 }));
  add(ctx.lathe([[75, 0], [79.5, 0], [79.5, 42], [75, 42]], { axis: "z", at: [M[0], M[1], -82], start: -1.95, arc: 3.9, zone: "cap", kind: "alloy", closed: true, segs: L ? 24 : 48 }));
  /* RIGHT: end plate with a ring of vents, bright bolts round a raised centre */
  add(rev(ctx, M, [[0, 0], [76, 0], [78, 2], [78, 12], [75, 16], [58, 18], [57, 24], [44, 26], [42, 23], [0, 23]], 55, "end"));
  var n = L ? 24 : 44; for (i = 0; i < n; i++) { a = i / n * 2 * PI; if (Math.sin(a - 0.4) < -0.55) continue; add(ctx.box([13, 2.6, 2.4], { at: [M[0] + 67 * Math.cos(a), M[1] + 67 * Math.sin(a), 72.4], rot: [0, 0, a], r: 0.4, zone: "vents", kind: "black" })); }
  for (i = 0; i < 8; i++) { a = (i + 0.5) / 8 * 2 * PI; add(ctx.bolt([M[0] + 50 * Math.cos(a), M[1] + 50 * Math.sin(a), 80], [0, 0, 1], 4, { head: "button", zone: "bolts" })); }
  for (i = 0; i < 6; i++) { a = (i + 0.2) / 6 * 2 * PI; add(ctx.bolt([M[0] + 73 * Math.cos(a), M[1] + 73 * Math.sin(a), 70], [0, 0, 1], 6, { head: "flange", zone: "bolts" })); }
  /* BOTH: pressed panel that fills the frame ahead of the motor */
  SIDES.forEach(function (s) {
    add(ctx.plate(soft(panelPts(ctx, "powerCover"), 8), 5, { z: s * 74, bevel: 1.2, zone: "cover", kind: "plastic" }), ctx.plate(soft(px("664,474 696,455 699,468 703,484 678,490 668,484"), 8), 7, { z: s * 78, bevel: 3, zone: "cover", kind: "plastic" }));
    [[656, 508], [724, 440], [628, 415]].forEach(function (b) { add(ctx.bolt([b[0], b[1], s * 76.4], [0, 0, s], 5, { head: "socket", zone: "bolts" })); });
  });
});
add("primaryDrive", "shaft", function (ctx, add) {
  add(rod(ctx, 505, 495, -73, -40, 16, { zone: "shaft", kind: "steel" }), ring(ctx, 505, 495, -57, -49, 8.5, 20, { zone: "seal", kind: "rubber" }));
});

/* ===================================================================== BATTERY, ITS SIDE STRAPS, CONTROLLER */
add("battery", "slanted", function (ctx, add) {
  var o = panelPts(ctx, "batteryBox"), L = lite(ctx), W = 46, u = [0.294, 0.956];
  add(ctx.plate(o, W * 2, { bevel: 4, zone: "case", kind: "plastic" }));
  /* broad slanted bars on both faces; they lean like the front edge */
  [[664, 362, 634, 447, 11], [676, 366, 648, 440, 8], [688, 371, 664, 431, 8], [698, 376, 681, 421, 8]].forEach(function (b) {
    var a = q(b[0], b[1]), c = q(b[2], b[3]); SIDES.forEach(function (s) { add(ctx.tube([[a[0], a[1], s * (W + 1.5)], [c[0], c[1], s * (W + 1.5)]], 20, { bend: 0, rect: [b[4] * K * 0.82, 7, 2], up: [1, 0, 0], zone: "bars", kind: "plastic" })); });
  });
  /* ladder of pockets along the front edge */
  [[634, 360], [628, 381], [622, 403]].forEach(function (b) { var a = q(b[0], b[1]); SIDES.forEach(function (s) { add(ctx.box([20, 24, 4], { at: [a[0], a[1], s * (W + 1)], r: 1.5, rot: [0, 0, 0.3], zone: "bars", kind: "plastic" })); }); add(ctx.box([5, 34, 74], { at: [a[0] + 13.5, a[1] + 4, 0], r: 2, rot: [0, 0, 0.3], zone: "bars", kind: "plastic" })); });
});
add("batteryTray", "straps", function (ctx, add) {
  SIDES.forEach(function (s) {
    add(ctx.plate(panelPts(ctx, "batteryStrip"), 9, { z: s * 56, bevel: 2.5, zone: "panel" }));
    [[654, 360], [623, 449]].forEach(function (b) { var a = q(b[0], b[1]); add(ctx.bolt([a[0], a[1], s * 60.5], [0, 0, s], 7, { head: "button", washer: true, zone: "bolts" })); });
  });
  /* shelf under the pack, resting on the frame's front corner */
  add(ctx.plate(px("612,463 640,449 642,453 614,467"), 128, { bevel: 1, zone: "panel" }));
});
add("controller", "belly", function (ctx, add) {
  /* finned plate closing the front corner between the rails. Its place is seen from the front, what sits behind it is a guess */
  var a = q(608, 482), b = q(664, 521), d = [b[0] - a[0], b[1] - a[1]], len = Math.hypot(d[0], d[1]), ang = Math.atan2(d[1], d[0]) - PI, L = lite(ctx), n = L ? 11 : 17, i;
  var u = [d[0] / len, d[1] / len], v = [-u[1], u[0]]; if (v[1] > 0) v = [-v[0], -v[1]];
  function at(t, h) { return [a[0] + u[0] * t + v[0] * h, a[1] + u[1] * t + v[1] * h]; }
  add(ctx.plate([at(0, 0), at(len, 0), at(len, -7), at(0, -7)], 128, { bevel: 1, zone: "case", kind: "alloy" }), ctx.plate([at(14, -7), at(len - 14, -7), at(len - 20, -44), at(26, -44)], 108, { bevel: 4, zone: "ends", kind: "alloy" }));
  for (i = 0; i < n; i++) { var t = lerp(8, len - 8, i / (n - 1)), p = at(t, 0), r = at(t, 9); add(ctx.plate([[p[0] - u[0] * 1.6, p[1] - u[1] * 1.6], [p[0] + u[0] * 1.6, p[1] + u[1] * 1.6], [r[0] + u[0], r[1] + u[1]], [r[0] - u[0], r[1] - u[1]]], 118, { bevel: 0.3, zone: "case", kind: "alloy" })); }
  [-26, 0, 26].forEach(function (z) { var e = at(len - 30, -47); add(ctx.cyl([e[0], e[1], z], [e[0] - v[0] * 8, e[1] - v[1] * 8, z], 15, { zone: "plugs", kind: "rubber" })); });
});
add("wiring", "routed", function (ctx, add) {
  var L = lite(ctx), R = { spline: true, kind: "rubber", segs: L ? 6 : 10 };
  function w(zone, d, P) { add(ctx.tube(P, d, Object.assign({}, R, { zone: zone, step: L ? 22 : 10 }))); }
  [-16, 0, 16].forEach(function (z) { w("phase", 9, [[624, 532, 8 + z * 0.7], [648, 522, 8 + z], [690, 480, z + 4], [705, 446, z * 1.4], [694, 428, z * 1.6]]); });
  w("power", 8, [[684, 588, 24], [672, 560, 30], [688, 500, 38], [716, 450, 42]]);
  /* loom: up the front of the pack, over the neck under the top cover, then to the bars */
  w("loom", 9, [[752, 440, 42], [820, 462, 42], [846, 515, 42], [855, 565, 42], [853, 606, 42], [827, 692, 42], [803, 772, 41], [803, 850, 30], [832, 890, 27], [858, 898, 20], [882, 909, 30], [886, 936, 42]]);
  var up = ctx.tube([[886, 936, 42], [876, 975, 52], [868, 1010, 48], [872, 1034, 34]], 9, Object.assign({}, R, { zone: "loom" })); up.userData.steer = true; add(up);
});

/* ===================================================================== TOP COVER, HORN, FRONT END */
add("tankCover", "lid", function (ctx, add) {
  var S = [[597, 284.6, 40], [604, 283.8, 43], [612, 283.5, 46], [628, 288, 52], [641, 293, 57], [650, 298, 59], [655.5, 304, 60]];
  add(ctx.loft(S.map(function (p) { var m = q(p[0], p[1]), w = p[2]; return [[m[0], m[1] - 34, -w + 5], [m[0], m[1] - 9, -w], [m[0], m[1] - 2, -w * 0.72], [m[0], m[1], -w * 0.4], [m[0], m[1] + 1, 0], [m[0], m[1], w * 0.4], [m[0], m[1] - 2, w * 0.72], [m[0], m[1] - 9, w], [m[0], m[1] - 34, w - 5]]; }), { open: true, thickness: 3, steps: lite(ctx) ? 1 : 3, crease: 26, zone: "lid", kind: "plastic" }));
  var c = q(614, 283.4); add(ctx.lathe([[12, 0], [21, 0], [21, 3], [12, 4]], { axis: [-0.05, 1, 0], at: [c[0], c[1] - 1, 0], zone: "ring", kind: "plastic", closed: true }));
});
add("horn", "disc", function (ctx, add) {
  var c = [850, 778, 0];
  add(ctx.lathe([[0, 0], [22, 0], [34, 6], [36, 12], [36, 17], [32, 20], [0, 20]], { axis: [0.4, -0.9, 0], at: [c[0] - 6, c[1] + 10, 0], zone: "horn", kind: "plastic" }), ctx.lathe([[0, 0], [28, 0], [26, 2.4], [10, 1.4], [8, 4], [0, 4]], { axis: [0.4, -0.9, 0], at: [c[0] + 2, c[1] - 8, 0], zone: "face", kind: "steel" }));
  add(ctx.box([26, 26, 5], { at: [c[0] - 6, c[1] + 21, 0], r: 1.5, zone: "horn", kind: "alloy" }), ctx.bolt([c[0] - 6, c[1] + 30, 3], [0, 0, 1], 6, { zone: "bolts" }));
});
/* tall faceted lamp mask: glossy front, one square lamp in the middle, an upright light strip each side */
add("headlight", "mask", function (ctx, add) {
  var A = q(547, 231), B = q(510, 317), n = [0.906, 0.423], L = lite(ctx);
  var R = [[0, 50, 0], [0.05, 67, 1], [0.2, 80, 5], [0.36, 86, 8], [0.56, 82, 8], [0.74, 66, 5], [0.88, 54, 2], [0.96, 48, 0], [1, 37, -4]];
  function row(t, w, f, lift) { var p = [lerp(A[0], B[0], t), lerp(A[1], B[1], t)]; return [-1, -0.99, -0.72, -0.4, 0, 0.4, 0.72, 0.99, 1].map(function (k) { var a = Math.abs(k), back = (a > 0.995 ? 46 : a > 0.9 ? 30 : a > 0.6 ? 9 : 0) * (0.55 + 0.45 * w / 86), o = f - back + (lift || 0); return [p[0] + n[0] * o - 8, p[1] + n[1] * o - 4, k * w]; }); }
  add(ctx.loft(R.map(function (r) { return row(r[0], r[1], r[2]); }), { open: true, thickness: 3, steps: 1, crease: 16, zone: "housing", kind: "plastic" }));
  /* closed back */
  add(ctx.loft(R.slice(1, 8).map(function (r) { var p = [lerp(A[0], B[0], r[0]), lerp(A[1], B[1], r[0])], w = r[1] - 6; return [[p[0] - 32, p[1] - 15, -w], [p[0] - 40, p[1] - 18, -w * 0.5], [p[0] - 40, p[1] - 18, w * 0.5], [p[0] - 32, p[1] - 15, w]]; }), { open: true, thickness: 3, steps: 1, side: -1, zone: "bracket", kind: "plastic" }));
  function on(t, z, lift) { var i = 1; while (i < R.length - 1 && R[i][0] < t) i++; var a = R[i - 1], b = R[i], k = (t - a[0]) / (b[0] - a[0]), w = lerp(a[1], b[1], k), f = lerp(a[2], b[2], k), s = Math.abs(z) / w, back = (s < 0.4 ? 0 : s < 0.72 ? 9 * (s - 0.4) / 0.32 : 9 + 21 * (s - 0.72) / 0.27) * (0.55 + 0.45 * w / 86), o = f - back + lift; return [lerp(A[0], B[0], t) + n[0] * o - 8, lerp(A[1], B[1], t) + n[1] * o - 4, z]; }
  function patch(t0, t1, z0, z1, lift, th, zone, kind) { add(ctx.loft([0, 0.25, 0.5, 0.75, 1].map(function (v) { return [0, 0.5, 1].map(function (h) { var t = lerp(t0, t1, v), a = Array.isArray(z0) ? lerp(z0[0], z0[1], v) : z0, b = Array.isArray(z1) ? lerp(z1[0], z1[1], v) : z1; return on(t, lerp(a, b, h), lift); }); }), { open: true, thickness: th, steps: 1, crease: 16, zone: zone, kind: kind })); }
  patch(0.4, 0.66, -29, 29, 2.4, 1.6, "trim", "plastic"); patch(0.43, 0.63, -25, 25, 3.6, 1.4, "lens", "glass"); patch(0.46, 0.6, -18, 18, 4.2, 0.8, "lamp", "lamp");
  SIDES.forEach(function (s) { patch(0.26, 0.84, s > 0 ? [52, 31] : [-60, -37], s > 0 ? [60, 37] : [-52, -31], 2.4, 1.6, "lamp", "lamp"); });
  /* two rubber-lined bands on the fork legs with short stays */
  var h = ctx.head, off = ctx.S.steerToForkOffset, f = [h.dir.y, -h.dir.x], zz = ctx.S.forkSpacing / 2, r = ctx.S.forkTubeDia / 2;
  [46, 112].forEach(function (u, i) { SIDES.forEach(function (s) {
    var c = [h.origin.x + h.dir.x * u + f[0] * off, h.origin.y + h.dir.y * u + f[1] * off, s * zz];
    add(ctx.lathe([[r + 1, 0], [r + 5, 0], [r + 6, 1.5], [r + 6, 16.5], [r + 5, 18], [r + 1, 18]], { axis: h.dir, at: c, closed: true, zone: "bracket", kind: "plastic" }));
    var t = i ? 0.2 : 0.62, w = i ? 62 : 66, p = [lerp(A[0], B[0], t) - 28, lerp(A[1], B[1], t) - 13, s * w];
    add(ctx.tube([[c[0] + h.dir.x * 9 + f[0] * (r + 4), c[1] + h.dir.y * 9 + f[1] * (r + 4), s * (zz - 6)], p], 10, { bend: 0, zone: "bracket", kind: "plastic" }));
  }); });
});
/* half-round guards on the front of the lower tubes; the tubes stay in sight behind them */
add("forkGuards", "frontHalf", function (ctx, add) {
  var h = ctx.head, off = ctx.S.steerToForkOffset, f = [h.dir.y, -h.dir.x], zz = ctx.S.forkSpacing / 2, L = lite(ctx), a = ctx.P.frontAxle, bot = (a[0] - h.origin.x) * h.dir.x + (a[1] - h.origin.y) * h.dir.y + 46, top = -268;
  function shell(s, A0, A1, u0, u1, R, th, zone, n) { add(ctx.loft([0, 0.12, 0.35, 0.65, 0.9, 1].map(function (t) { var u = lerp(u0, u1, t), k = t === 1 && zone === "guard" ? 0.8 : 1, o = []; for (var i = 0; i <= n; i++) { var g = lerp(Array.isArray(A0) ? lerp(A0[0], A0[1], t) : A0, Array.isArray(A1) ? lerp(A1[0], A1[1], t) : A1, i / n) * k * PI / 180, c = off + Math.cos(g) * R; o.push([h.origin.x + h.dir.x * u + f[0] * c, h.origin.y + h.dir.y * u + f[1] * c, s * (zz + Math.sin(g) * R)]); } return o; }), { open: true, thickness: th, steps: L ? 1 : 2, zone: zone, kind: "plastic" })); }
  SIDES.forEach(function (s) {
    shell(s, -22, 98, bot, top, 31, 3, "guard", L ? 8 : 14);
    shell(s, [30, 20], [84, 40], bot + 26, top - 26, 32.2, 1.2, "stripe", L ? 3 : 6);
    [[bot + 12, 60], [bot + 12, 0]].forEach(function (b) { var g = b[1] * PI / 180, d = [f[0] * Math.cos(g), f[1] * Math.cos(g), s * Math.sin(g)], c = [h.origin.x + h.dir.x * b[0] + f[0] * off, h.origin.y + h.dir.y * b[0] + f[1] * off, s * zz]; add(ctx.bolt([c[0] + d[0] * 31, c[1] + d[1] * 31, c[2] + d[2] * 31], d, 5, { head: "button", zone: "bolts" }), ctx.cyl([c[0] + d[0] * 18, c[1] + d[1] * 18, c[2] + d[2] * 18], [c[0] + d[0] * 29, c[1] + d[1] * 29, c[2] + d[2] * 29], 9, { zone: "guard", kind: "plastic" })); });
  });
});
/* front fender: beak ahead of the fork and a tongue behind it, joined under the lower clamp */
add("frontFender", "beakAndTongue", function (ctx, add) {
  var L = lite(ctx), S = [[365, 363, 12, 2], [380, 352, 40, 7], [410, 334, 60, 15], [436, 321.5, 70, 26], [470, 319, 72, 36], [498, 319, 76, 44], [518, 325, 70, 44], [531, 339, 56, 28], [541, 349.5, 50, 17], [553, 354, 50, 16], [566, 362, 52, 22], [580, 380, 50, 27], [592, 402, 40, 22], [601, 423, 14, 3]];
  function sec(p, k) { /* square to the crown line, so the skirts hang towards the wheel */
    var a = S[Math.max(0, k - 1)], b = S[Math.min(S.length - 1, k + 1)], A = q(a[0], a[1]), B = q(b[0], b[1]), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, m = q(p[0], p[1]), w = p[2], d = p[3]; if (k < 7) { nx = nx * 0.4; } nx = -nx; ny = -ny; if (ny > 0) { nx = -nx; ny = -ny; }
    return [[-1, 1], [-0.95, 0.62], [-0.62, 0.2], [-0.24, 0.12], [-0.17, 0], [0, 0], [0.17, 0], [0.24, 0.12], [0.62, 0.2], [0.95, 0.62], [1, 1]].map(function (e) { return [m[0] + nx * d * e[1], m[1] + ny * d * e[1], e[0] * w]; });
  }
  add(ctx.loft(S.map(sec), { open: true, thickness: 3, steps: L ? 2 : 4, crease: 24, zone: "fender", kind: "plastic" }));
  var h = ctx.head, f = [h.dir.y, -h.dir.x]; SIDES.forEach(function (s) { [6, 36].forEach(function (o) { var a = [h.origin.x - h.dir.x * 39 + f[0] * o, h.origin.y - h.dir.y * 39 + f[1] * o, s * 24]; add(ctx.cyl(a, [a[0] - h.dir.x * 16, a[1] - h.dir.y * 16, a[2]], 12, { zone: "spacers", kind: "plastic" })); add(ctx.bolt([a[0] - h.dir.x * 20, a[1] - h.dir.y * 20, a[2]], [-h.dir.x, -h.dir.y, 0], 6, { head: "button", zone: "hardware" })); }); });
});

/* ===================================================================== PLASTICS */
function skin(ctx, o, s, f, opt) {
  var roll = opt.roll == null ? 5 : opt.roll, W = opt.rollW || 13;
  return ctx.panel(o, Object.assign({ side: s, thickness: 3, edge: lite(ctx) ? 34 : 17, zAt: function (x, y, d) { var k = 1 - clamp(d / W, 0, 1); return s * (f(x, y) - roll * k * k); }, kind: "plastic" }, opt));
}
function baseZ(x) { return ease([[197, 62], [402, 66], [537, 74], [634, 75], [730, 70], [790, 60], [840, 50]], x); }
add("sidePanels", "ribbed", function (ctx, add) {
  var o = panelPts(ctx, "seatBase");
  SIDES.forEach(function (s) {
    add(skin(ctx, o, s, baseZ, { zone: "side", roll: 3, rollW: 8, edge: lite(ctx) ? 26 : 12 }));
    /* three short pressed ribs under the seat */
    [[716, 338, 712, 346], [724.5, 341, 721, 350], [733, 342, 728, 353]].forEach(function (r) { var a = q(r[0], r[1]), b = q(r[2], r[3]); add(ctx.tube([[a[0], a[1], s * (baseZ(a[0]) - 0.4)], [b[0], b[1], s * (baseZ(b[0]) - 0.4)]], 5, { bend: 0, zone: "side", kind: "plastic" })); });
  });
});
add("tail", "blade", function (ctx, add) {
  var S = [[904, 311, 326, 58], [920, 306.5, 322, 58], [955, 306, 320, 56], [985, 306, 318, 51], [1005, 306, 316.5, 42], [1015, 307, 314.5, 32], [1020, 309.5, 312.5, 22]];
  function ringAt(p) { var x = q(p[0], 0)[0], t = q(0, p[1])[1], b = q(0, p[2])[1], w = p[3]; return [[x, b, -w * 0.94], [x, lerp(b, t, 0.5), -w], [x, t - 5, -w * 0.96], [x, t - 1, -w * 0.72], [x, t - 5, -w * 0.62], [x, t - 5, 0], [x, t - 5, w * 0.62], [x, t - 1, w * 0.72], [x, t - 5, w * 0.96], [x, lerp(b, t, 0.5), w], [x, b, w * 0.94]]; }
  add(ctx.loft(S.map(ringAt), { open: true, thickness: 3, steps: lite(ctx) ? 1 : 3, crease: 26, zone: "tail", kind: "plastic" }));
  SIDES.forEach(function (s) {
    /* arms that run forward over the lower tubes */
    var P = [[846, 350, 66], [864, 339, 65], [884, 325, 63], [900, 314, 61], [916, 309, 58]].map(function (p, i) { return q(p[0], p[1] + 3.5).concat([p[2], [22, 24, 28, 32, 28][i], 6]); });
    add(beam(ctx, P, s, { bend: 30, r: 2, zone: "tail", kind: "plastic" }));
    var b = q(858, 346); add(ctx.cyl([b[0], b[1], s * 50], [b[0], b[1], s * 64], 10, { zone: "tail", kind: "plastic" }), ctx.bolt([b[0], b[1], s * 68.6], [0, 0, s], 6, { head: "button", zone: "bolts" }));
  });
});
add("rearFender", "scoop", function (ctx, add) {
  var S = [[903, 419, 34], [894, 424, 46], [880, 433, 52], [868, 446, 54], [859, 459, 54], [854, 471, 52], [852, 482, 48]];
  add(ctx.loft(S.map(function (p, i) { var m = q(p[0], p[1]), w = p[2], d = i < 2 ? 12 : 24; return [[m[0] - d, m[1] - d * 0.72, -w], [m[0] - d * 0.45, m[1] - d * 0.3, -w * 0.99], [m[0] - 3, m[1] - 2, -w * 0.86], [m[0], m[1], -w * 0.5], [m[0] + 1, m[1] + 1, 0], [m[0], m[1], w * 0.5], [m[0] - 3, m[1] - 2, w * 0.86], [m[0] - d * 0.45, m[1] - d * 0.3, w * 0.99], [m[0] - d, m[1] - d * 0.72, w]]; }), { open: true, thickness: 3, steps: lite(ctx) ? 2 : 4, zone: "fender", kind: "plastic" }));
  SIDES.forEach(function (s) { add(ctx.box([30, 4, 22], { at: [292, 447, s * 40], r: 1, rot: [0, 0, 0.39], zone: "fender", kind: "plastic" }), ctx.bolt([296, 451, s * 40], [-0.38, 0.92, 0], 5, { head: "button", zone: "bolts" })); });
});
/* plain green slashes on the lower frame arm and thin stripes on the swingarm: no words, no logo */
add("graphics", "slashes", function (ctx, add, p) {
  var n = 0;
  function face(x, y) { /* outer face of the diagonal arm: the same two facets as the frame */
    var a = q(718, 431), b = q(688, 416), d = q(651, 470.5), ux = d[0] - a[0], uy = d[1] - a[1], l = Math.hypot(ux, uy), nx = -uy / l, ny = ux / l, w = (b[0] - a[0]) * nx + (b[1] - a[1]) * ny, t = ((x - a[0]) * nx + (y - a[1]) * ny) / w;
    return 93 + tab([[0, -15], [0.13, -3], [0.42, 0], [0.5, -0.6], [0.92, -9], [1, -15]], t) + 1.3;
  }
  SIDES.forEach(function (s) {
    if (own(ctx, "frame")) ["632,470 644,456 672,441 664,451", "640,472 655,458 666,453 652,470", "672,452 680,440 688,435 680,449", "686,444 694,432 702,427 694,441", "700,436 708,423 717,418 709,432"].forEach(function (o) {
      add(ctx.panel(px(o), { side: s, thickness: 1.2, edge: 12, zAt: function (x, y) { return s * face(x, y); }, zone: "mark", kind: "vinyl" }));
    });
    if (own(ctx, "swingarm")) add(beam(ctx, [226, 180, 134].map(function (x) { var a = armAt(x); return [x, a.y - 7, a.z + 10.8, 7, 2]; }), s, { bend: 10, r: 0.4, zone: "mark", kind: "vinyl" }));
  });
});
BP.deps.graphics = (BP.deps.graphics || []).concat(["frame", "swingarm"]);

/* ===================================================================== FASTENERS */
add("fasteners", "set", function (ctx, add, p) {
  var h = p.head || "flange", z = "bolts";
  function has(s) { return !ctx.partParams(s).none; }
  function b(c, zz, s, d, o) { add(ctx.bolt([c[0], c[1], s * zz], [0, 0, s], d, Object.assign({ head: h, zone: z }, o || {}))); }
  SIDES.forEach(function (s) {
    /* round knurled caps on the pivot */
    if (has("swingarm")) { add(ctx.lathe([[0, 0], [21, 0], [22.5, 1.5], [22.5, 7], [20, 9], [10, 9], [9, 6], [0, 6]], { axis: [0, 0, s], at: [PIV[0], PIV[1], s * 105], zone: "big", kind: "alloy", segs: 32 })); if (!lite(ctx)) for (var i = 0; i < 20; i++) { var a = i / 20 * 2 * PI; add(ctx.box([2.4, 3, 6], { at: [PIV[0] + 22.4 * Math.cos(a), PIV[1] + 22.4 * Math.sin(a), s * 109], rot: [0, 0, a], r: 0.4, zone: "big", kind: "alloy" })); } }
    b(LINK, 68, s, 9); if (has("motor")) b(MTOP, 68, s, 9);
    if (has("shock")) { b(EYE, 26, s, 9, s < 0 ? { nut: true } : null); b(FOOT, 26, s, 9, s < 0 ? { nut: true } : null); }
  });
  if (has("swingarm")) add(rod(ctx, PIV[0], PIV[1], -106, 106, 16, { zone: z, kind: "steel" }));
  if (has("shock")) add(rod(ctx, EYE[0], EYE[1], -27, 27, 10, { zone: z, kind: "steel" }), rod(ctx, FOOT[0], FOOT[1], -27, 27, 10, { zone: z, kind: "steel" }));
});
BP.deps.fasteners = (BP.deps.fasteners || []).concat(["swingarm", "shock", "motor"].filter(function (s) { return (BP.deps.fasteners || []).indexOf(s) < 0; }));
})();
