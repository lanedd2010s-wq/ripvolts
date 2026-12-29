/* Sur-Ron Ultra Bee: the shapes only this bike has. Families are "surron-ultra-bee:<name>".
   Chain, sprockets and chain guard on the RIGHT (+z); both discs, calipers and the stand on the LEFT (-z).
   Outlines follow geometry.json (photo measurements). Hidden parts are marked "guess". Millimetres, bike axes. */
(function () {
"use strict";
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, ID = "surron-ultra-bee:", SIDES = [1, -1];
function lite(c) { return !!(c.light || c.quality === "light"); }
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function V(x, y, z) { return new T.Vector3(x, y, z || 0); }
function ext(a, b) { return Object.assign({}, a, b); }
/* table [[x, y]...] rising in x */
function tab(L, x) { if (x <= L[0][0]) return L[0][1]; for (var i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; }
function add(slot, name, build) {
  BP.add(slot, ID + name, function (ctx, params) { var g = new T.Group(); build(ctx, function () { for (var i = 0; i < arguments.length; i++) if (arguments[i]) g.add(arguments[i]); }, params || {}, g); return g; });
}
/* curve through points of any width, k steps per span */
function cr(P, k, closed) {
  var n = P.length, o = [], last = closed ? n : n - 1, i, s;
  function at(i) { return closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]; }
  for (i = 0; i < last; i++) for (s = 0; s < k; s++) {
    var a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), t = s / k, t2 = t * t, t3 = t2 * t;
    o.push(b.map(function (v, j) { return 0.5 * (2 * v + (c[j] - a[j]) * t + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * t2 + (3 * v - a[j] - 3 * c[j] + d[j]) * t3); }));
  }
  if (!closed) o.push(P[n - 1].slice()); return o;
}
function circle(x, y, r, n, a0) { var o = []; for (var i = 0; i < n; i++) { var a = (a0 || 0) + i / n * 2 * PI; o.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return o; }
function hull(E, n) {                       // outline round discs [[x, y, r]...]
  var P = []; E.forEach(function (e) { P = P.concat(circle(e[0], e[1], e[2], n || 24)); });
  P.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  function half(Q) { var o = []; Q.forEach(function (p) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 1e-9) o.pop(); o.push(p); }); o.pop(); return o; }
  return half(P).concat(half(P.reverse()));
}
/* corners rounded by r (or by the third number of a point) */
function round(P, r, n) {
  var o = [], N = P.length; n = n || 4;
  P.forEach(function (p, i) {
    var a = P[(i + N - 1) % N], b = P[(i + 1) % N], R = p[2] === undefined ? r : p[2], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), c = Math.min(R, la * 0.48, lb * 0.48);
    for (var k = 0; k <= n; k++) { var t = k / n, u = (1 - t) * (1 - t), w = t * t, m = 2 * t * (1 - t), A = [p[0] + (a[0] - p[0]) / la * c, p[1] + (a[1] - p[1]) / la * c], B = [p[0] + (b[0] - p[0]) / lb * c, p[1] + (b[1] - p[1]) / lb * c]; o.push([u * A[0] + m * p[0] + w * B[0], u * A[1] + m * p[1] + w * B[1]]); }
  });
  return o;
}
function rrect(w, h, r, n) { return round([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r, n || 5); }
/* push points that lie inside a circle out to it */
function clear(P, c, r) { return P.map(function (p) { var dx = p[0] - c[0], dy = p[1] - c[1], l = Math.hypot(dx, dy) || 1; return l < r ? [c[0] + dx / l * r, c[1] + dy / l * r].concat(p.slice(2)) : p; }); }
function mz(P, s) { return P.map(function (p) { return [p[0], p[1], p[2] * s]; }); }
/* plate in the side view between two z values, on side s */
function flat(ctx, P, z0, z1, s, o) { return ctx.plate(P, z1 - z0, ext({ z: s * (z0 + z1) / 2, bevel: 0.8 }, o)); }
function both(ctx, put, P, z0, z1, o) { SIDES.forEach(function (s) { put(flat(ctx, P, z0, z1, s, o)); }); }
/* turned ring along z */
function ring(ctx, x, y, z0, z1, ri, ro, o) { var c = Math.min(0.8, (z1 - z0) / 3, (ro - ri) / 3); return ctx.lathe([[ri, 0], [ro - c, 0], [ro, c], [ro, z1 - z0 - c], [ro - c, z1 - z0], [ri, z1 - z0]], ext({ axis: "z", at: [x, y, z0], closed: true }, o)); }
/* bar between two edges A and B (side view, matching points); tables zi, zo by station give the inner and outer face */
function barRings(A, B, zi, zo, s, r, k, L) {
  var st = A.map(function (a, i) { return [a[0], a[1], B[i][0], B[i][1], zi[i], zo[i]]; }), Q = cr(st, k), q = L ? 1 : 3;
  return Q.map(function (p) {
    var dx = p[2] - p[0], dy = p[3] - p[1], l = Math.hypot(dx, dy), ex = dx / l, ey = dy / l, h = l / 2, w = (p[5] - p[4]) / 2, mx = (p[0] + p[2]) / 2, my = (p[1] + p[3]) / 2, m = (p[4] + p[5]) / 2, rr = Math.min(r, h - 1, w - 0.5), R = [];
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (c, i) { for (var j = 0; j <= q; j++) { var t = (i + j / q) * PI / 2, u = c[0] * (h - rr) + Math.cos(t) * rr, v = c[1] * (w - rr) + Math.sin(t) * rr; R.push([mx + ex * u, my + ey * u, s * (m + v)]); } });
    return R;
  });
}
function bar(ctx, A, B, zi, zo, s, o) { return ctx.loft(barRings(A, B, zi, zo, s, o.r || 7, lite(ctx) ? 2 : 4, lite(ctx)), ext({ steps: 1, crease: 42 }, o)); }
/* plate whose two faces follow zi(x), zo(x) */
function warp(ctx, P, zi, zo, s, o) {
  var g = ctx.geoOf.plate(P, 2, ext({ bevel: 0.35 }, o)), a = (g.index ? g.toNonIndexed() : g).attributes.position.array, b = new Float32Array(a.length), i, k;
  for (i = 0; i < a.length; i += 3) { var x = a[i], y = a[i + 1], t = (a[i + 2] + 1) / 2, z = lerp(zi(x, y), zo(x, y), t) * s; k = i; b[k] = x; b[k + 1] = y; b[k + 2] = z; }
  if (s < 0) for (i = 0; i < b.length; i += 9) for (k = 0; k < 3; k++) { var q = b[i + 3 + k]; b[i + 3 + k] = b[i + 6 + k]; b[i + 6 + k] = q; }
  return ctx.mesh(ctx.geoOf.soup(b, 40), o.zone, o.kind);
}

function outline(ctx, list, name) { return (ctx.geo[list] || []).filter(function (q) { return q.name === name; })[0].sidePts.map(function (q) { return q.slice(); }); }
function steer(ctx) { var o = ctx.head.origin, u = ctx.head.dir, f = V(u.y, -u.x); return { p: function (x, y, z) { return [o.x + f.x * x + u.x * y, o.y + f.y * x + u.y * y, z || 0]; }, u: u, f: f }; }
/* part of a polygon with k*(x + sl*y) <= k*c (slanted upright cut) */
function cut(P, sl, c, k) {
  var o = [], f = function (p) { return k * (p[0] + sl * p[1] - c); };
  P.forEach(function (a, i) { var b = P[(i + 1) % P.length], u = f(a), v = f(b); if (u <= 0) o.push(a); if ((u < 0 && v > 0) || (u > 0 && v < 0)) { var t = u / (u - v); o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } });
  return o;
}
/* moulded side panel between a top edge and a bottom edge. S: [xTop,yTop,zTop, xBot,yBot,zBot, bulge]; surface point u along, v 0 top..1 bottom */
function side(S, k) {
  var Q = cr(S.map(function (q) { q = q.slice(); q[1] -= Math.min(5, Math.max(0, (q[1] - q[4]) * 0.3)); return q; }), k);
  function at(i, v, s, up) { var q = Q[i]; return [lerp(q[0], q[3], v), lerp(q[1], q[4], v), s * (lerp(q[2], q[5], v) + q[6] * Math.sin(PI * v) + (up || 0))]; }
  return { n: Q.length, at: at, mesh: function (ctx, s, o) {
    return ctx.loft(Q.map(function (q, i) { var a = at(i, 0, s), b = at(i, 1, s), R = [[a[0], a[1], a[2] - s * 9]], j, m = lite(ctx) ? 4 : 7; for (j = 0; j <= m; j++) R.push(at(i, 0.03 + 0.94 * j / m, s)); R.push([b[0], b[1], b[2] - s * 9]); return s > 0 ? R : R.reverse(); }), ext({ open: true, thickness: 2.6, steps: 1, crease: 38, kind: "plastic" }, o));
  } };
}
function patch(ctx, pts, zone, kind) { var S = []; pts.forEach(function (t) { t.forEach(function (p) { S.push(p[0], p[1], p[2]); }); }); return ctx.mesh(ctx.geoOf.soup(new Float32Array(S), 30), zone, kind); }

/* ===================================================================== shared positions */
var MC = [653, 449], PIV = [513, 467], ROCK = [503, 573], LTOP = [371, 567], LLOW = [389, 511], SHT = [617, 722], BRIDGE = [340, 440];
/* upper bar and front bar: matching points on the two edges, inner and outer face by station */
var UA = [[934, 930], [883, 896], [805, 854], [726, 810], [667, 776], [630, 757], [604, 735], [588, 704], [567, 651], [552, 617], [531, 568], [516, 524], [505, 494]];
var UB = [[954, 872], [899, 846], [840, 811], [760, 772], [697, 739], [660, 722], [638, 712], [625, 692], [611, 641], [598, 610], [586, 574], [580, 530], [573, 500]];
var UZ = { i: [20, 38, 52, 59, 60, 60, 60, 60, 60, 60, 64, 78, 81], o: [49, 66, 80, 88, 88, 88, 88, 88, 88, 88, 88, 89, 90] };
var FA = [[938, 852], [908, 834], [893, 783], [882, 734], [870, 676], [861, 638], [850, 619], [811, 595], [776, 571], [737, 550], [702, 536], [663, 527], [618, 515], [584, 506], [560, 497]];
var FB = [[902, 868], [868, 830], [852, 783], [844, 728], [833, 677], [822, 650], [808, 634], [785, 614], [752, 590], [716, 569], [686, 559], [655, 553], [612, 546], [574, 532], [548, 520]];
var FZ = { i: [18, 32, 46, 57, 60, 60, 60, 60, 60, 60, 60, 60, 64, 78, 81], o: [42, 60, 75, 86, 88, 88, 88, 88, 88, 88, 88, 88, 88, 89, 90] };
var ARM_ZI = [[-60, 76.5], [380, 76.5], [440, 75.4], [560, 75.4]], ARM_ZO = [[-60, 92], [44, 92], [58, 98], [372, 98], [452, 80], [560, 80]];
var DROP = 17 * PI / 180;
function drop(a, h) { return [a * Math.cos(DROP) - h * Math.sin(DROP), 318 + a * Math.sin(DROP) + h * Math.cos(DROP)]; }
var SEAT_W = [[-20, 86], [16, 98], [100, 102], [200, 101], [300, 95], [420, 82], [540, 70], [640, 62], [740, 56], [790, 46], [810, 44]];
var SEAT_T = [[-20, 978], [-9, 988], [16, 987], [118, 967], [219, 948], [320, 932], [421, 925], [502, 923], [582, 927], [662, 940], [722, 954], [772, 965], [787, 962], [801, 950]];
var SEAT_B = [[-20, 976], [16, 969], [117, 940], [249, 898], [359, 851], [420, 838], [500, 831], [540, 831], [580, 839], [641, 868], [711, 909], [761, 938], [801, 949]];

/* ===================================================================== FRAME: slanted "D" of two box bars a side */
add("frame", "dloop", function (ctx, put) {
  var F = { zone: "frame" }, L = lite(ctx), P = ctx.P, hb = P.headBottom, ht = P.headTop, len = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]);
  put(ctx.lathe([[20, 0], [28, 0], [29, 1.5], [29, 13], [27, 17], [27, len - 17], [29, len - 13], [29, len - 1.5], [28, len], [20, len]], ext(F, { axis: ctx.head.dir, at: hb, closed: true, segs: 40 })));
  [[-6, 6], [len, 6]].forEach(function (q) { put(ctx.lathe([[19, 0], [26, 0], [27.5, 1.5], [27.5, 4.5], [26, 6], [19, 6]], { axis: ctx.head.dir, at: ctx.head.origin.clone().addScaledVector(ctx.head.dir, q[0]), closed: true, zone: "bare", kind: "steel", segs: 36 })); });
  /* boxed neck: flat plates from the head tube back to both bars */
  var NK = [[983, 988, 1024, 884, 24], [962, 985, 1003, 869, 33], [930, 971, 974, 856, 42], [906, 950, 940, 848, 42], [893, 922, 918, 843, 38]];
  put(ctx.loft(cr(NK, L ? 2 : 4).map(function (p) {
    var R = [], h = Math.hypot(p[2] - p[0], p[3] - p[1]) / 2, ex = (p[2] - p[0]) / h / 2, ey = (p[3] - p[1]) / h / 2, r = 9, q = L ? 1 : 3;
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (c, i) { for (var j = 0; j <= q; j++) { var t = (i + j / q) * PI / 2, u = c[0] * (h - r) + Math.cos(t) * r, v = c[1] * (p[4] - r) + Math.sin(t) * r; R.push([(p[0] + p[2]) / 2 + ex * u, (p[1] + p[3]) / 2 + ey * u, v]); } });
    return R;
  }), ext(F, { steps: 1, crease: 40 })));
  function seam(A, B, z, s) { var P = [], k; for (k = 0; k <= 6; k++) P.push([lerp(A[0], B[0], 0.06 + 0.88 * k / 6), lerp(A[1], B[1], 0.06 + 0.88 * k / 6), s * z]); return ctx.tube(P, 1, ext(F, { rect: [7, 3, 1.4], up: [A[1] - B[1], B[0] - A[0], 0] })); }
  SIDES.forEach(function (s) {
    put(bar(ctx, UA, UB, UZ.i, UZ.o, s, F), bar(ctx, FA, FB, FZ.i, FZ.o, s, F));
    /* weld seams the photos show */
    put(seam([538, 582], [589, 582], 88.4, s), seam([653, 527], [647, 553], 88.4, s));
    /* cast pivot plate that curves behind the motor to a foot with the belt adjuster window */
    var pp = cr([[566, 528], [534, 532], [507, 494], [488, 474], [490, 452], [508, 441], [530, 432], [541, 420], [552, 408], [574, 414], [572, 432], [570, 448], [571, 470], [582, 500]], L ? 2 : 4, true);
    var lo = cr([[534, 430], [543, 420], [550, 400], [558, 364], [567, 348], [586, 341], [621, 336], [632, 346], [630, 374], [614, 391], [592, 398], [580, 418], [574, 432], [556, 436]], L ? 2 : 4, true), win = round([[573, 364], [610, 358], [616, 374], [580, 384]], 6, 4);
    put(flat(ctx, pp, 81.6, 91, s, ext(F, { bevel: 2.5, holes: [{ at: PIV, r: 10 }] })), flat(ctx, lo, 64, 87, s, ext(F, { bevel: 2.5, holes: [win] })));
    put(ctx.plate(round([[582, 362], [600, 359], [604, 374], [586, 378]], 3, 2), 10, { z: s * 77, zone: "bracket", kind: "alloy" }), ctx.bolt([594, 368, s * 82], [0, 0, s], 7, { head: "hex" }));
    put(ctx.lathe([[10, 0], [27, 0], [26, 6], [23, 10], [22, 12], [10, 12]], ext(F, { axis: [0, 0, s], at: [PIV[0], PIV[1], s * 90], closed: true })));
    /* motor lugs under the front bar */
    put(flat(ctx, round([[664, 535], [676, 511, 10], [700, 508, 10], [716, 526], [734, 520, 8], [776, 523, 10], [786, 536, 8], [784, 584], [740, 562], [700, 548]], 5, 3), 64, 85, s, ext(F, { bevel: 2.5, holes: [{ at: [696, 518], r: 4.5 }, { at: [744, 529], r: 4.5 }, { at: [771, 534], r: 4.5 }] })));
    /* lug forward to the controller */
    put(flat(ctx, hull([[846, 628, 14], [884, 606, 11]]), 76.5, 84, s, ext(F, { bevel: 1.5, holes: [{ at: [885, 605], r: 4 }] })));
    /* lugs: linkage, subframe, shock */
    put(flat(ctx, hull([[ROCK[0], ROCK[1], 13], [548, 582, 18]]), 57, 70, s, ext(F, { bevel: 2, holes: [{ at: ROCK, r: 5.2 }] })));
    put(flat(ctx, hull([[523, 607, 12], [566, 606, 16]]), 60.5, 70.5, s, ext(F, { bevel: 1.5, holes: [{ at: [523, 607], r: 4.2 }] })));
    put(flat(ctx, hull([[587, 758, 11], [622, 738, 14]]), 60.5, 70.5, s, ext(F, { bevel: 1.5, holes: [{ at: [587, 758], r: 4.2 }] })));
    put(flat(ctx, hull([[P.shockTop[0], P.shockTop[1], 14], [SHT[0], SHT[1], 15]]), 17.5, 25, s, ext(F, { bevel: 1.4, holes: [{ at: [P.shockTop[0], P.shockTop[1]], r: 5.2 }] })), ctx.weld([SHT[0], SHT[1], s * 25.6], [0, 0, 1], 27, F));
    /* ledge the battery stands on */
    put(flat(ctx, round([[598, 556], [640, 549], [700, 556], [752, 584], [742, 592], [700, 566], [640, 557], [600, 564]], 3, 2), 42, 62, s, ext(F, { bevel: 1.5 })), ctx.bolt([617, 536, s * 88], [0, 0, s], 7, { head: "button" }));
    /* peg and stand bracket behind the plate */
    put(flat(ctx, round([[500, 408, 8], [548, 414, 6], [556, 372, 6], [520, 368, 8], [500, 378, 8]], 7, 3), 87, 95, s, { zone: "bracket", bevel: 1.2 }));
    if (s < 0) put(flat(ctx, round([[448, 352, 10], [560, 362, 5], [556, 392, 6], [512, 396, 8], [450, 380, 12]], 8, 3), 66, 84, s, { zone: "bracket", bevel: 1.5 }));
  });
  put(ctx.cyl([SHT[0], SHT[1], -62], [SHT[0], SHT[1], 62], 27, F), ctx.cyl([619, 349, -66], [619, 349, 66], 20, F));
  put(ctx.box([14, 40, 124], ext(F, { r: 4, at: [844, 668, 0], rot: [0, 0, -0.2] })));
});

/* ===================================================================== SUBFRAME: angular arm, long leg, plate up to the tail */
add("subframe", "angular", function (ctx, put) {
  var S = { zone: "subframe" }, L = lite(ctx);
  var ST = [[413, 786], [430, 792], [522, 792], [580, 772], [598, 760], [590, 746], [576, 747], [510, 773], [466, 769], [456, 746], [457, 698], [468, 668], [528, 622], [536, 604], [524, 593], [508, 600], [426, 676], [414, 694]];
  var RP = outline(ctx, "subframePlates", "rearPlate"), W = 45;
  var R = [[585, 790, 42], [540, 806, W], [500, 808, W], [420, 815, W], [352, 830, W + 1], [249, 877, W + 4], [117, 920, W + 4], [40, 936, 40]];
  SIDES.forEach(function (s) {
    put(flat(ctx, round(ST, 7, L ? 2 : 4), 71, 84, s, ext(S, { bevel: 3, holes: [{ at: [523, 607], r: 4.3 }, { at: [587, 758], r: 4.3 }] })));
    put(flat(ctx, round([[420, 780], [515, 783], [550, 772], [505, 776], [460, 772], [449, 748], [450, 694], [420, 690]], 6, 2), 52, 72, s, ext(S, { bevel: 2 })));
    put(flat(ctx, round(RP, 8, L ? 2 : 4), 60, 76, s, ext(S, { bevel: 3 })));
    put(flat(ctx, round([[236, 815], [300, 777], [368, 750], [414, 752], [392, 772], [326, 786], [262, 824]], 6, 3), 75.4, 77.4, s, ext(S, { bevel: 0.8 })));
    put(ctx.tube(mz(R, s), 1, ext(S, { spline: true, rect: [15, 14, 4], up: [0, 1, 0], step: L ? 40 : 18 })));
    [[430, 772, 815], [560, 772, 800], [214, 836, 886]].forEach(function (q) { put(ctx.box([20, q[2] - q[1] + 8, 9], ext(S, { r: 2, at: [q[0], (q[1] + q[2]) / 2, s * 56] }))); });
    [[430, 765], [214, 838]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * (q[0] > 300 ? 84 : 76)], [0, 0, s], 6, { head: "button" })); });
    [150, 330, 480].forEach(function (x) { put(ctx.box([24, 7, 13], { r: 2, at: [x, tab([[117, 931], [249, 888], [352, 841], [420, 826], [500, 819], [540, 817]], x), s * (W + 2)], rot: [0, 0, x < 300 ? -0.33 : -0.1], zone: "plugs", kind: "rubber" })); });
  });
  [[520, 807], [330, 840], [120, 919]].forEach(function (q) { put(ctx.cyl([q[0], q[1], -W], [q[0], q[1], W], 13, S)); });
});

/* ===================================================================== SWINGARM: straight deep box beams, no window */
add("swingarm", "straight", function (ctx, put) {
  var A = { zone: "arm" }, L = lite(ctx), k = L ? 2 : 4;
  var O = [[470, 489], [430, 489], [378, 488], [356, 484], [278, 455], [228, 434], [87, 383], [57, 368], [6, 349], [-26, 341], [-37, 322], [-35, 300], [-20, 289], [46, 302], [86, 318], [227, 361], [327, 394], [362, 405], [440, 433], [478, 443]], eye = [], i;
  for (i = 0; i <= 12; i++) { var a = lerp(-2, 2.1, i / 12); eye.push([PIV[0] + 26 * Math.cos(a), PIV[1] + 26 * Math.sin(a)]); }
  var out = round(O, 8, k).concat(eye), sl = round([drop(-22, 8.5), drop(-22, -8.5), drop(24, -8.5), drop(24, 8.5)], 8, 4);
  var zi = function (x) { return tab(ARM_ZI, x); }, zo = function (x) { return tab(ARM_ZO, x); };
  /* extra points along both edges so the face can bend where the front end narrows */
  out = resample(out, 34);
  SIDES.forEach(function (s) {
    put(warp(ctx, out, zi, zo, s, ext(A, { bevel: L ? 0.1 : 0.16, holes: [sl, { at: PIV, r: 13 }] })));
    /* raised flat step along the upper middle, with crisp edges */
    put(flat(ctx, round([[70, 361], [92, 374], [232, 424], [280, 443], [352, 471], [366, 470], [366, 446], [330, 430], [226, 396], [92, 350]], 6, 3), 97.4, 100.4, s, ext(A, { bevel: 1.6 })));
    put(ctx.tube([[70, 321, s * 98], [226, 370, s * 98], [330, 404, s * 98], [364, 417, s * 98]], 4, ext(A, { segs: 6 })));
    put(ring(ctx, PIV[0], PIV[1], s > 0 ? 79.8 : -81.4, s > 0 ? 81.4 : -79.8, 9, 19, { zone: "bare", kind: "steel" }));
    put(ctx.lathe([[29, 0], [33, 0], [32, 2.5], [31, 7], [30, 13], [29, 13]], ext(A, { axis: [0, 0, -s], at: [BRIDGE[0], BRIDGE[1], s * 74.4], closed: true })));
  });
  put(ctx.cyl([BRIDGE[0], BRIDGE[1], -75], [BRIDGE[0], BRIDGE[1], 75], 58, A));
  put(ctx.plate(hull([[BRIDGE[0] + 6, BRIDGE[1] + 6, 24], [LLOW[0], LLOW[1], 12]]), 32, ext(A, { bevel: 3, holes: [{ at: LLOW, r: 5.2 }] })));
  /* chain pad on the bridge */
  put(ctx.tube([[362, 455, 66], [340, 465, 66], [318, 460, 66]], 1, { zone: "slider", kind: "rubber", spline: true, rect: [5, 14, 2], up: [0, 1, 0], step: 8 }));
});
function resample(P, d) { var o = []; P.forEach(function (a, i) { var b = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / d)); for (var j = 0; j < n; j++) o.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); }); return o; }

/* ===================================================================== AXLE BLOCKS */
add("axleBlocks", "square", function (ctx, put, p) {
  var B = { zone: "block", kind: "alloy" }, bare = { zone: "bare", kind: "steel" }, w = p.pocket ? 50 : 44, h = p.pocket ? 42 : 40, z1 = p.pocket ? 99.5 : 97;
  SIDES.forEach(function (s) {
    var q = function (P) { return P.map(function (a) { return drop(a[0], a[1]); }); };
    put(flat(ctx, round(q([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]), p.pocket ? 10 : 5, 4), 92.2, z1, s, ext(B, { bevel: 1, holes: [{ at: [0, 318], r: 8.2 }] })));
    put(flat(ctx, round(q([[-13, -8], [13, -8], [13, 8], [-13, 8]]), 1.5, 2), 74.5, 92.6, s, ext(B, { bevel: 0.3, holes: [{ at: [0, 318], r: 7.6 }] })));
    if (p.pocket) [[-17, 13], [17, 13], [-17, -13], [17, -13]].forEach(function (c) { var o = drop(c[0], c[1]); put(ctx.bolt([o[0], o[1], s * z1], [0, 0, s], 4, { head: "socket", zone: "bare" })); });
    var l = drop(46, 0), a = drop(w / 2 - 1, 0), b = drop(58, 0), n = [Math.cos(DROP), Math.sin(DROP), 0], z = s * 97;
    put(ctx.box([9, 22, 13], { r: 2, at: [l[0], l[1], s * 97], rot: [0, 0, DROP], zone: "block", kind: "alloy" }), ctx.cyl([a[0], a[1], z], [b[0], b[1], z], 6.5, ext(bare, { segs: 12 })), ctx.bolt([drop(50.5, 0)[0], drop(50.5, 0)[1], z], n, 7, { nut: true, zone: "bare" }), ctx.bolt([b[0], b[1], z], n, 6, { zone: "bare" }));
    for (var i = 0; i < 5; i++) { var m = drop(-9 + i * 4.5, h / 2 - 3.4); put(ctx.box([0.8, i % 2 ? 3 : 5, 0.4], { r: 0, at: [m[0], m[1], s * (z1 + 0.1)], rot: [0, 0, DROP], zone: "bare", kind: "black" })); }
  });
});

/* ===================================================================== LINKAGE: rocker on the frame, short link to the arm. Lower shock eye is a guess. */
add("linkage", "rocker", function (ctx, put, p) {
  var P = ctx.P, a = ROCK, c = [P.shockBottom[0], P.shockBottom[1]], u = LTOP, d = LLOW, K = { zone: "link" }, b = { zone: "bare", kind: "steel" }, r = p.billet ? 16 : 14;
  var hs = [{ at: a, r: 5.2 }, { at: c, r: 5.2 }, { at: u, r: 5.2 }], wins = p.solid ? [] : p.billet ? [circle(460, 573, 9, 18), circle(436, 573, 7, 18), circle(400, 565, 7, 18)] : [round([[476, 577], [444, 566], [430, 570], [440, 582]], 4, 3)];
  SIDES.forEach(function (s) {
    put(flat(ctx, hull([a.concat([r - 1]), [440, 574, r + 5], c.concat([r]), u.concat([r - 1])]), 47, 54.5, s, ext(K, { bevel: 1.8, holes: hs.concat(wins) })));
    var up = p.lift ? 9 : 0;
    put(flat(ctx, hull([[d[0], d[1] - up * 0.4, 12], [u[0], u[1] + up, 12]]), 18, 27, s, { zone: p.lift ? "accent" : "link", bevel: 1.6, holes: [{ at: d, r: 5.2 }, { at: u, r: 5.2 }].concat(p.lift ? [{ at: [380, 539], r: 5 }] : []) }));
    put(ring(ctx, u[0], u[1], s > 0 ? 27.2 : -46.9, s > 0 ? 46.9 : -27.2, 5, 9, b), ring(ctx, c[0], c[1], s > 0 ? 16.5 : -46.9, s > 0 ? 46.9 : -16.5, 5, 8.5, b));
    [a, u, c].forEach(function (q) { put(ring(ctx, q[0], q[1], s > 0 ? 54 : -56.6, s > 0 ? 56.6 : -54, 5, 10, { zone: p.billet || p.lift ? "accent" : "bare", kind: "steel" })); });
    [u, c].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 56.6], [0, 0, s], 10, { nut: s < 0, zone: "bare" })); });
    put(ctx.bolt([d[0], d[1], s * 27], [0, 0, s], 10, { nut: s < 0, zone: "bare", head: "button" }));
  });
  [u, c, d].forEach(function (q, i) { var z = i === 2 ? 27 : 55; put(ctx.cyl([q[0], q[1], -z], [q[0], q[1], z], 10, b)); });
  put(ctx.cyl([462, 580, -47], [462, 580, 47], 11, K));
});

/* ===================================================================== SKID PLATE: deep faceted boat up to the controller */
add("skidPlate", "boat", function (ctx, put, p) {
  var Q = [[[862, 527], [838, 504]], [[869, 512], [826, 492]], [[878, 480], [806, 470]], [[874, 453], [786, 448]], [[838, 402], [756, 416]], [[808, 377], [736, 396]], [[757, 348], [718, 380]], [[708, 335], [690, 362]], [[646, 336], [644, 352]], [[634, 336], [634, 344]]];
  var L = lite(ctx), th = p.th || 4, Z = 76 + (p.wide || 0), S = { zone: "plate", kind: "plastic" };
  put(ctx.loft(cr(Q.map(function (q) { return q[0].concat(q[1]); }), L ? 1 : 3).map(function (q) {
    var o = [q[0], q[1]], i = [q[2], q[3]]; function m(t, z) { return [lerp(o[0], i[0], t), lerp(o[1], i[1], t), z]; }
    var H = [m(1, Z), m(0.55, Z), m(0.34, Z - 1), m(0.2, Z - 9), m(0.02, Z - 26), m(0, Z - 34), m(0.05, Z - 40), m(0.05, 0)]; return H.concat(H.slice(0, -1).reverse().map(function (w) { return [w[0], w[1], -w[2]]; }));
  }), ext(S, { open: true, thickness: th, steps: 1, crease: 24 })));
  SIDES.forEach(function (s) {
    if (!p.wide) put(flat(ctx, round([[776, 500], [832, 498], [812, 464], [772, 420], [764, 430], [770, 474]], 6, 3), Z - 3, Z + 2.5, s, { zone: "insert", kind: "plastic", bevel: 1.5 }));
    else [[[770, 398], [752, 380]], [[800, 424], [782, 406]], [[828, 456], [810, 438]]].forEach(function (v) { put(ctx.tube([[v[0][0], v[0][1], s * (Z + 0.6)], [v[1][0], v[1][1], s * (Z + 0.6)]], 7, { zone: "vents", kind: "black" })); });
    put(ctx.tube([[773, 495, s * 76], [775, 512, s * 76]], 1, ext(S, { rect: [16, 4, 1.5], up: [1, 0, 0] })), ctx.bolt([773, 495, s * (Z + 2.5)], [0, 0, s], 6, { head: "button", washer: true }), ctx.bolt([660, 345, s * Z], [0, 0, s], 6, { head: "button", washer: true }));
    put(flat(ctx, round([[764, 488], [782, 488], [786, 530], [766, 530]], 4, 2), 68, 73.4, s, ext(S, { bevel: 1 })));
    put(flat(ctx, round([[618, 338], [664, 338], [664, 352], [618, 356]], 3, 2), 60, 66, s, ext(S, { bevel: 1 })));
  });
});

/* ===================================================================== MOTOR and drive */
add("motor", "ringfin", function (ctx, put, p) {
  var L = lite(ctx), C = { zone: "case", kind: "alloy" }, K = { zone: "caps", kind: "alloy" }, z0 = -58, z1 = 8, R = p.R || 88, pr = [[30, z0], [R - 9, z0], [R - 7, z0 + 2]], n = p.fins || 9, i;
  for (i = 0; i < n; i++) { var a = lerp(z0 + 5, z1 - 8, i / n), w = (z1 - 13 - z0) / n; pr.push([R - 8, a], [R - 0.6, a + 0.4], [R, a + 1], [R, a + w * 0.4], [R - 0.6, a + w * 0.4 + 0.6], [R - 8, a + w * 0.45 + 1]); }
  pr.push([R - 7, z1 - 5], [R - 4, z1 - 4], [R - 4, z1 - 1], [R - 5, z1], [30, z1]);
  put(ctx.lathe(pr, ext(C, { axis: "z", at: [MC[0], MC[1], 0], closed: true, segs: L ? 40 : 72 })));
  put(ring(ctx, MC[0], MC[1], -70, -57.5, 0.1, 58, K), ring(ctx, MC[0], MC[1], 44, 70, 24, 58, K), ring(ctx, MC[0], MC[1], 8, 44, 0.1, 10, { zone: "shaft", kind: "steel" }));
  [80, 25, -30, -80].forEach(function (d) { var a = d * PI / 180; put(ctx.cyl([MC[0] + 50 * Math.cos(a), MC[1] + 50 * Math.sin(a), 6], [MC[0] + 50 * Math.cos(a), MC[1] + 50 * Math.sin(a), 46], 14, K)); });
  /* arms up to the two lugs of the front bar, and back to the belt adjuster */
  SIDES.forEach(function (s) {
    var z = s > 0 ? [46, 62] : [48, 62], H = [[696, 518], [744, 529]];
    H.forEach(function (q) { put(flat(ctx, hull([[q[0], q[1], 11], [lerp(MC[0], q[0], 0.55), lerp(MC[1], q[1], 0.55), 14]]), z[0], z[1], s, ext(K, { bevel: 1.5 })), ctx.cyl([q[0], q[1], s * 55], [q[0], q[1], s * 64], 14, K)); });
    put(flat(ctx, hull([[594, 372, 10], [620, 405, 16]]), z[0], z[1], s, ext(K, { bevel: 1.5 })), ctx.cyl([594, 370, s * 60], [594, 370, s * 74], 12, K));
  });
  /* cable glands at the front */
  [[24, -40], [14, -22], [4, -4]].forEach(function (g) { var a = g[0] * PI / 180, d = V(Math.cos(a), Math.sin(a)); put(ctx.lathe([[0.1, 0], [8, 0], [8, 9], [9.5, 10], [9.5, 17], [7, 19], [6, 26], [0.1, 26]], { axis: d, at: [MC[0] + (R - 12) * d.x, MC[1] + (R - 12) * d.y, g[1]], zone: "bolts", kind: "steel", segs: 18 })); });
  if (p.liquid) [[70, -46], [70, -12]].forEach(function (g) { put(ctx.cyl([MC[0] + 24, MC[1] + 78, g[1]], [MC[0] + 30, MC[1] + 98, g[1]], 11, { zone: "bolts", kind: "steel" })); });
});
add("motorCover", "cring", function (ctx, put) {
  var L = lite(ctx), n = L ? 30 : 48, C = { zone: "cover", kind: "plastic" };
  /* LEFT: black cap round at the front, wedge pointing back, bright C ring */
  var o = cr([[596, 424], [596, 474], [612, 493], [653, 499], [684, 488], [702, 466], [703, 435], [689, 411], [662, 398], [620, 399]], L ? 2 : 5, true);
  put(flat(ctx, o, 70, 88, -1, ext(C, { bevel: 4 })), flat(ctx, cr([[604, 432], [604, 466], [616, 485], [653, 491], [679, 482], [694, 463], [695, 438], [683, 417], [660, 406], [624, 407]], L ? 2 : 5, true), 87, 93, -1, ext(C, { bevel: 2.5 })));
  var A = [], i, c = [657, 449]; for (i = 0; i <= n; i++) { var a = lerp(-2.35, 2.35, i / n); A.push([c[0] + 32 * Math.cos(a), c[1] + 32 * Math.sin(a)]); } for (i = n; i >= 0; i--) { a = lerp(-2.35, 2.35, i / n); A.push([c[0] + 24 * Math.cos(a), c[1] + 24 * Math.sin(a)]); }
  put(flat(ctx, A, 92, 96.5, -1, { zone: "ring", kind: "plastic", bevel: 0.8 }), ctx.lathe([[0, 0], [20, 0], [20, 2], [17, 4], [0, 4]], ext(C, { axis: [0, 0, -1], at: [c[0], c[1], -92.6] })));
  [[612, 414], [608, 482], [690, 480], [692, 420]].forEach(function (q) { put(ctx.bolt([q[0], q[1], -88], [0, 0, -1], 4, { head: "button" })); });
  /* RIGHT: silver cap, sunken round centre, wedge pointing forward */
  var S = { zone: "coverR", kind: "alloy" }, r = [664, 449], W = hull([[r[0] - 4, r[1], 62], [r[0] + 60, r[1] + 6, 12]], 48);
  put(flat(ctx, W, 70, 88, 1, ext(S, { bevel: 3.5, holes: [circle(r[0] - 4, r[1], 34, 40)] })), ring(ctx, r[0] - 4, r[1], 70, 78, 0.1, 35, S), ring(ctx, r[0] - 4, r[1], 77.5, 81, 0.1, 13, S));
  for (i = 0; i < 6; i++) { a = i * PI / 3 + 0.3; put(ctx.bolt([r[0] - 4 + 49 * Math.cos(a), r[1] + 49 * Math.sin(a), 88], [0, 0, 1], 5, { head: "socket" })); }
});
/* belt (or a chain kit) from the motor to the big wheel on the swingarm pivot, under a half-round slotted cover */
add("primaryDrive", "belt", function (ctx, put, p) {
  var L = lite(ctx), chain = p.kind === "chain", R = chain ? 76 : (ctx.S.jackPulleyDia || 175) / 2, r = chain ? 24 : 27, z = 28, D = Math.hypot(PIV[0] - MC[0], PIV[1] - MC[1]), d = Math.atan2(PIV[1] - MC[1], PIV[0] - MC[0]), be = Math.acos((r - R) / D), i, a, path = [], n = L ? 14 : 26;
  for (i = 0; i <= n; i++) { a = lerp(d - be, d - be - (2 * PI - 2 * be), i / n); path.push([MC[0] + r * Math.cos(a), MC[1] + r * Math.sin(a), z]); }
  for (i = 0; i <= n; i++) { a = lerp(d + be, d - be, i / n); path.push([PIV[0] + R * Math.cos(a), PIV[1] + R * Math.sin(a), z]); }
  var W = { zone: "carrier", kind: "alloy" }, holes = [{ at: PIV, r: 10 }]; for (i = 0; i < 6; i++) holes.push({ at: [PIV[0] + R * 0.6 * Math.cos(i * PI / 3), PIV[1] + R * 0.6 * Math.sin(i * PI / 3)], r: R * 0.17 });
  function teeth(c, R, n, h) { var o = []; for (var i = 0; i < n * 4; i++) { var a = i / (n * 4) * 2 * PI, k = i % 4; o.push([c[0] + (R + (k < 2 ? h : 0)) * Math.cos(a), c[1] + (R + (k < 2 ? h : 0)) * Math.sin(a)]); } return o; }
  put(ctx.plate(circle(PIV[0], PIV[1], R - 3, L ? 40 : 72), chain ? 6 : 9, ext(W, { z: z, holes: holes, bevel: 1 })));
  put(ctx.plate(teeth(PIV, R - (chain ? 5 : 3), chain ? 30 : 64, chain ? 7 : 1.6), chain ? 6 : 24, ext(W, { z: z, bevel: 0.3, holes: [circle(PIV[0], PIV[1], R - 12, 40)] })));
  put(ctx.plate(teeth(MC, r - 2, chain ? 11 : 20, chain ? 6 : 1.6), chain ? 6 : 24, { z: z, bevel: 0.3, zone: "shaft", kind: "steel", holes: [{ at: MC, r: 10 }] }));
  put(ring(ctx, PIV[0], PIV[1], 14, 42, 9, 20, W), ctx.cyl([PIV[0], PIV[1], -72], [PIV[0], PIV[1], 72], 18, { zone: "shaft", kind: "steel" }));
  SIDES.forEach(function (s) { put(ring(ctx, PIV[0], PIV[1], s > 0 ? 42 : -72, s > 0 ? 52 : -58, 9, 18, { zone: "seal", kind: "rubber" })); });
  if (!chain) put(ctx.tube(path, 1, { zone: "belt", kind: "rubber", closed: true, spline: true, rect: [4, 23, 0.8], up: [0, 1, 0], step: L ? 14 : 8 }));
  else {
    var cv = new T.CatmullRomCurve3(path.map(function (q) { return V(q[0], q[1], q[2]); }), true, "centripetal"), M, G = ctx.geoOf.plate(hull([[-7.9, 0, 6], [7.9, 0, 6]], 10), 1.8, { bevel: 0 }), out = [], pin = [];
    cv.arcLengthDivisions = 400; cv.updateArcLengths(); var N = Math.round(cv.getLength() / 15.875);
    for (i = 0; i < N; i++) { var c = cv.getPointAt((i + 0.5) / N), t = cv.getTangentAt((i + 0.5) / N); SIDES.forEach(function (s) { M = new T.Matrix4().makeRotationZ(Math.atan2(t.y, t.x)); M.setPosition(c.x, c.y, z + s * (i % 2 ? 7.4 : 5.4)); out.push(M); }); var e = cv.getPointAt(i / N); M = new T.Matrix4(); M.setPosition(e.x, e.y, z); pin.push(M); }
    put(ctx.instances(G, out, { zone: "belt", kind: "steel" }), ctx.instances(ctx.geoOf.lathe([[0.1, -9], [2.5, -9], [2.5, -4.5], [5, -4.5], [5, 4.5], [2.5, 4.5], [2.5, 9], [0.1, 9]], { segs: 10 }), pin, { zone: "shaft", kind: "steel" }));
  }
  /* cover behind the pivot */
  function arc(r0, r1, a0, a1) { var o = [], i, m = L ? 10 : 20; for (i = 0; i <= m; i++) { var a = lerp(a0, a1, i / m); o.push([PIV[0] + r1 * Math.cos(a), PIV[1] + r1 * Math.sin(a)]); } for (i = m; i >= 0; i--) { a = lerp(a0, a1, i / m); o.push([PIV[0] + r0 * Math.cos(a), PIV[1] + r0 * Math.sin(a)]); } return o; }
  var C = { zone: "cover", kind: "plastic", bevel: 0.5 }, a0 = 1.75, a1 = 3.75;
  put(ctx.plate(arc(92, 94.5, a0, a1), 31, ext(C, { z: 28 })), ctx.plate(arc(40, 94.5, a0, a1), 2.4, ext(C, { z: 44.6, holes: [arc(56, 66, 2.1, 3.3).reverse(), arc(74, 84, 2.05, 3.4).reverse()] })), ctx.plate(arc(60, 94.5, a0, a1), 2.4, ext(C, { z: 12.2 })));
  put(ctx.plate(arc(40, 46, a0 - 0.5, a0 + 0.1), 2.4, ext(C, { z: 44.6 })), ring(ctx, PIV[0], PIV[1], 43.5, 45.8, 20, 42, C));
});

/* ===================================================================== BATTERY: fills the D, five upright ribs with four deep grooves */
add("battery", "ribbed", function (ctx, put, p) {
  var C = { zone: "case", kind: "plastic" }, L = lite(ctx), up = p.taller || 0;
  var core = [[606, 572], [614, 640], [630, 696], [676, 728], [714, 843 + up], [856, 841 + up], [858, 795], [838, 690], [816, 646], [750, 594], [711, 571], [652, 559]];
  put(ctx.plate(round(core, 9, L ? 2 : 4), 82, ext(C, { bevel: 4 })), ctx.plate(round([[612, 580], [620, 640], [637, 692], [684, 718], [750, 752], [840, 795], [834, 700], [810, 652], [748, 602], [708, 580], [652, 568]], 7, 2), 110, ext(C, { bevel: 3 })));
  var win = [[597, 566], [604, 606], [617, 640], [631, 688], [644, 706], [702, 734], [764, 767], [844, 806], [847, 783], [838, 728], [827, 680], [816, 654], [802, 638], [779, 620], [747, 596], [711, 575], [682, 564], [650, 559], [616, 553]], sl = 0.1, X = [646, 693, 740, 787, 834, 884, 940];
  SIDES.forEach(function (s) {
    for (var i = 0; i < 5; i++) { var q = cut(cut(win, sl, X[i] + 5, -1), sl, X[i + 1] - 5, 1); if (i === 0) q = cut(win, sl, X[1] - 5, 1); if (i === 4) q = cut(win, sl, X[4] + 5, -1); if (q.length > 2) put(flat(ctx, round(clean(q), 5, L ? 1 : 3), 54, 67, s, ext(C, { bevel: 3.5 }))); }
  });
  if (p.taller) put(ctx.box([128, up, 74], { r: 3, at: [785, 842 + up / 2, 0], zone: "case", kind: "plastic" }));
  /* top: round plug, handle strap, gauge */
  var y = 843 + up;
  put(ctx.lathe([[0, 0], [17, 0], [17, 7], [15, 9], [13, 9], [13, 14], [0, 15]], { axis: "y", at: [733, y - 1, 0], zone: "plug", kind: "plastic" }), ctx.tube([[768, y, 0], [774, y + 10, 0], [800, y + 13, 0], [826, y + 10, 0], [832, y, 0]], 1, { zone: "handle", kind: "rubber", spline: true, rect: [3.5, 22, 1.2], up: [0, 1, 0], step: 7 }), ctx.box([24, 2, 12], { r: 0.6, at: [800, y + 0.6, -26], zone: "gauge", kind: "screen" }));
  put(ctx.box([20, 34, 44], { r: 4, at: [852, 752, 0], rot: [0, 0, -0.16], zone: "ends", kind: "plastic" }));
});
function clean(P) { return P.filter(function (p, i) { var q = P[(i + 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 3; }); }
/* grey slanted brace on both sides, black lid under the seat, black box behind the shock */
add("batteryTray", "brace", function (ctx, put, p) {
  var L = lite(ctx), B = { zone: "brace", kind: "plastic" }, K = { zone: "cover", kind: "plastic" }, up = p.taller || 0;
  var O = [[641, 692, 5], [668, 713, 5], [683, 727, 5], [708, 700, 10], [746, 689, 14], [826, 649, 6], [829, 634, 5], [806, 620, 5], [782, 634, 14], [724, 664, 20], [686, 681, 12], [647, 682, 5]];
  SIDES.forEach(function (s) {
    put(flat(ctx, round(O, 6, L ? 2 : 4), 67.4, 91, s, ext(B, { bevel: 2.5, holes: [round([[660, 690], [686, 689], [681, 708]], 3, 2), round([[790, 640], [812, 631], [815, 645], [792, 656]], 3, 2)] })));
    put(flat(ctx, round([[696, 685, 4], [728, 673, 10], [784, 645, 4], [786, 655, 4], [742, 680, 10], [700, 692, 4]], 4, 2), 90.4, 92.6, s, ext(B, { bevel: 0.8 })));
    put(flat(ctx, round([[652, 684], [690, 682], [690, 712], [682, 716]], 4, 2), 67.4, 80, s, ext(B, { bevel: 1 })), flat(ctx, round([[784, 634], [808, 624], [822, 636], [822, 648], [788, 660]], 4, 2), 67.4, 80, s, ext(B, { bevel: 1 })));
    [[651, 688], [684, 719], [823, 639], [796, 632]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 91], [0, 0, s], 5, { head: "button" })); });
  });
  put(ctx.plate(round([[704, 862 + up], [860, 862 + up], [874, 885], [842, 930], [788, 932], [738, 902], [706, 880 + up]], 9, 3), 66, ext(K, { bevel: 3 })));
  SIDES.forEach(function (s) { put(flat(ctx, round([[712, 868 + up], [716, 826], [734, 818], [838, 822], [852, 868 + up]], 5, 3), 42.4, 46, s, ext(K, { bevel: 1 })), ctx.box([120, 4, 14], ext(K, { r: 1, at: [780, 866 + up, s * 38] }))); });
  put(ctx.plate(round([[349, 732], [358, 702], [416, 701], [450, 724], [468, 736], [470, 760], [442, 762], [414, 742]], 7, 3), 98, ext(K, { bevel: 3 })));
});

/* ===================================================================== CONTROLLER: tall finned block ahead of the frame */
add("controller", "tall", function (ctx, put, p) {
  var L = lite(ctx), W = p.wide || 146, n = p.fins || (L ? 13 : 19), C = { zone: "case", kind: "alloy" }, i;
  var O = [[884, 734, 6], [908, 728, 8], [922, 709, 8], [921, 636, 20], [913, 559, 14], [908, 530, 8], [896, 516, 7], [878, 507, 5], [869, 516, 5], [868, 560, 10], [873, 637, 20], [879, 695, 10]];
  var core = O.map(function (q) { return [q[0] > 895 ? q[0] - 17 : q[0], q[1], 5]; });
  put(ctx.plate(round(core, 5, 3), W, ext(C, { bevel: 3 })));
  for (i = 0; i < n; i++) { var t = i / (n - 1), e = Math.min(i, n - 1 - i) < 1 ? 7 : 0; put(ctx.plate(round(O.map(function (q) { return [q[0] > 895 ? q[0] - e : q[0] + 6, q[1] - (q[1] > 700 ? 3 : -3), q[2]]; }), 6, L ? 1 : 3), 3, ext(C, { z: lerp(-W / 2 + 3, W / 2 - 3, t), bevel: 0.5 }))); }
  if (p.badge) put(ctx.plate(round([[917, 600], [926, 600], [927, 672], [920, 672]], 2, 2), 74, { zone: "cover", kind: "plastic" }));
  /* plugs on top and copper studs behind the foot */
  [-34, 0, 34].forEach(function (z) { put(ctx.box([16, 12, 26], { r: 2.5, at: [890, 738, z], rot: [0, 0, -0.2], zone: "plugs", kind: "plastic" }), ctx.cyl([872, 534, z], [860, 531, z], 12, { zone: "lugs", kind: "copper" })); });
  SIDES.forEach(function (s) { put(ctx.bolt([885, 605, s * 84], [0, 0, s], 7, { head: "button", washer: true }), ctx.cyl([885, 605, s * (W / 2 - 3)], [885, 605, s * 77], 16, { zone: "bracket", kind: "alloy" })); });
});

/* ===================================================================== WIRING: orange phase leads, loom, horn, little warning box */
add("wiring", "loom", function (ctx, put, p, g) {
  var kind = p.sleeve ? "vinyl" : "rubber"; function run(P, dia, zone) { return ctx.tube(P, dia, { zone: zone, kind: kind, spline: true, segs: 9, step: 12 }); }
  [[24, -40, -34], [14, -22, 0], [4, -4, 34]].forEach(function (q) { var a = q[0] * PI / 180, c = Math.cos(a), n = Math.sin(a), x = MC[0] + 100 * c, y = MC[1] + 100 * n; put(run([[x, y, q[1]], [x + 16 * c, y + 16 * n + 2, q[1]], [796, 494 + (q[0] - 14) * 0.5, lerp(q[1], q[2], 0.5)], [838, 516, q[2]], [862, 531, q[2]]], 9.5, "power")); });
  [[13, "lead"], [-13, "ground"]].forEach(function (q) { put(run([[860, 752, q[0]], [872, 756, q[0]], [884, 752, q[0] * 1.2], [890, 742, q[0] * 1.3]], 8, q[1])); });
  put(run([[892, 742, -34], [900, 768, -44], [918, 800, -52], [944, 838, -53], [966, 880, -47], [985, 925, -42], [996, 968, -40]], 10, "loom"));
  put(run([[900, 768, -44], [912, 772, -20], [935, 778, -4]], 5, "loom"));
  var up = run([[996, 968, -40], [1003, 1000, -40], [1012, 1040, -38], [1018, 1078, -30]], 9, "loom"); up.userData.steer = true; put(up);
  put(run([[720, 868, 38], [690, 852, 42], [650, 822, 44], [600, 792, 33], [500, 797, 32], [400, 805, 32], [330, 828, 32], [230, 872, 33], [120, 908, 32], [20, 926, 26], [-60, 944, 14]], 5, "loom"));
  [[500, 797, 36], [330, 828, 36], [120, 908, 37]].forEach(function (q) { put(ctx.box([6, 11, 14], { r: 1.5, at: q, zone: "clips", kind: "plastic" })); });
  /* small box between battery and controller, bright triangle on it */
  SIDES.forEach(function (s) { put(flat(ctx, round([[780, 534], [814, 532], [824, 590], [806, 590], [788, 568]], 4, 3), 34, 60, s, { zone: "box", kind: "plastic", bevel: 2 }), ctx.plate(round([[794, 542], [811, 542], [803, 558]], 1.5, 2), 0.6, { z: s * 60.2, bevel: 0, zone: "sign", kind: "vinyl" })); });
  put(ctx.cyl([803, 560, -36], [803, 560, 36], 12, { zone: "box", kind: "plastic" }));
  var h = ctx.P.horn, ax = V(0.95, -0.3);
  put(ctx.lathe([[0, 0], [9, 0], [10, 7], [22, 9], [25, 11], [25, 15], [23, 17], [17, 17.5], [15, 15.5], [5, 15.5], [4, 18], [0, 18]], { axis: ax, at: [h[0] - 18, h[1] + 3, 0], zone: "box", kind: "plastic" }), ctx.tube([[h[0] - 19, h[1] + 4, 0], [924, 800, 0], [930, 836, 0], [938, 854, 0]], 1, { zone: "clips", kind: "steel", rect: [2.4, 16, 0.6], up: [1, 0, 0], bend: 14 }));
});
add("chargePort", "neck", function (ctx, put) {
  /* place is a guess: left side of the lid behind the neck */
  var x = 888, y = 976, u = [-0.2, 1, 0];
  put(ctx.lathe([[0.1, 0], [17, 0], [17, 4], [15, 6], [0.1, 6]], { axis: u, at: [x, y, 0], zone: "plate", kind: "plastic" }), ctx.lathe([[0.1, 0], [12.5, 0], [13, 1], [13, 6], [11, 8.5], [0.1, 9.5]], { axis: u, at: [x - 1, y + 5, 0], zone: "cap", kind: "rubber" }));
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { put(ctx.bolt([x - 1 + q[0] * 10.6, y + 5.6 + q[0] * 2, q[1] * 10.6], u, 3, { head: "button" })); });
});

/* ===================================================================== PLASTICS */
/* front side panel: seat to neck, pointed front */
var SP = [[566, 830, 72, 572, 823, 90, 0], [590, 839, 70, 611, 804, 94, 2], [619, 853, 68, 640, 794, 96, 4], [652, 869, 66, 664, 822, 96, 5], [718, 908, 62, 712, 860, 93, 6], [768, 934, 58, 762, 877, 88, 6], [806, 948, 54, 815, 882, 79, 6], [842, 953, 52, 852, 889, 70, 5], [874, 935, 52, 880, 897, 60, 3], [904, 919, 51, 904, 915, 52, 0]];
var RP2 = [[117, 922, 100, 122, 910, 94, 0], [160, 915, 103, 160, 888, 94, 2], [202, 903, 104, 205, 866, 92, 4], [276, 886, 99, 286, 832, 90, 5], [330, 861, 95, 334, 800, 89, 5], [378, 848, 90, 396, 782, 88, 4], [433, 835, 85, 428, 798, 88, 2], [500, 829, 78, 505, 796, 89, 2], [558, 827, 74, 570, 796, 91, 2], [586, 812, 88, 588, 799, 91, 0]];
add("sideShrouds", "pointed", function (ctx, put, p) {
  var L = lite(ctx), k = L ? 2 : 4, S = side(SP, k), C = { zone: "panel", kind: "plastic" };
  SIDES.forEach(function (s) {
    put(S.mesh(ctx, s, C));
    /* raised diamond facet and the slim slot behind it */
    var f = function (i, v, up) { return S.at(Math.round(i * k), v, s, up); }, a = f(5.2, 0.5, 0.4), b = f(6.6, 0.1, 0.4), c = f(8.3, 0.5, 0.4), d = f(6.9, 0.9, 0.4), m = f(6.8, 0.48, 8), t = [[a, b, m], [b, c, m], [c, d, m], [d, a, m]];
    put(patch(ctx, s > 0 ? t.map(function (q) { return [q[1], q[0], q[2]]; }) : t, "facet", "plastic"));
    put(ctx.tube([f(3.4, 0.42, 0.4), f(4.1, 0.45, 0.4), f(4.9, 0.48, 0.4)], 1, { zone: "trim", kind: "plastic", rect: [5, 2, 0.8], up: [0, 1, 0] }));
    /* black prong at the lower rear */
    put(flat(ctx, round([[600, 800], [610, 786], [633, 780], [650, 796], [658, 812], [636, 800]], 4, 3), 82, 95, s, { zone: "trim", kind: "plastic", bevel: 2 }));
    put(ctx.bolt([609, 812, s * 95], [0, 0, s], 6, { head: "button", washer: true }), ctx.cyl([612, 795, s * 70], [612, 795, s * 84], 14, { zone: "trim", kind: "plastic" }), ctx.cyl([618, 758, s * 76], [612, 792, s * 80], 10, { zone: "trim", kind: "plastic" }));
    var q = f(8.4, 0.35, 0.2); put(ctx.bolt(q, [0.3, 0.1, s], 5, { head: "button" }));
  });
  /* lid between seat and neck */
  var Q = [[799, 957, 947, 44], [824, 966, 952, 46], [873, 975, 947, 47], [902, 982, 946, 47.5], [924, 988, 967, 47], [944, 990, 981, 44]];
  put(ctx.loft(cr(Q, k).map(function (q) { var o = [], j; for (j = -4; j <= 4; j++) { var a = Math.abs(j) / 4; o.push([q[0], lerp(q[1], q[2], a < 0.7 ? a * 0.12 : 0.085 + (a - 0.7) / 0.3 * 0.915), j / 4 * q[3]]); } return o; }), { zone: "lid", kind: "plastic", open: true, thickness: 3, steps: 1, crease: 40 }));
  SIDES.forEach(function (s) { put(ctx.bolt([912, 967, s * 46.5], [0, 0.6, s], 5, { head: "button" })); });
});
add("sidePanels", "strip", function (ctx, put) {
  var L = lite(ctx), k = L ? 2 : 4, S = side(RP2, k);
  SIDES.forEach(function (s) {
    put(S.mesh(ctx, s, { zone: "side" }));
    [[2, 0.6], [5, 0.75], [8, 0.5]].forEach(function (q) { var a = S.at(q[0] * k, q[1], s, 0.2); put(ctx.bolt(a, [0, 0, s], 6, { head: "button" }), ctx.cyl([a[0], a[1], a[2] - s * 3], [a[0], a[1] - (q[0] === 2 ? 8 : 0), s * (q[0] === 2 ? 74 : 60)], 11, { zone: "trim", kind: "plastic" })); });
    put(ctx.tube([[404, 774, s * 80], [420, 794, s * 82], [500, 795, s * 84], [582, 794, s * 85]], 1, { zone: "trim", kind: "plastic", spline: true, rect: [6, 8, 2], up: [0, 1, 0] }));
  });
});
/* long flat motocross seat */
add("seat", "flat", function (ctx, put, p) {
  var L = lite(ctx), low = p.lower || 0, X = [-20, -12, 6, 50, 118, 200, 290, 380, 460, 540, 610, 670, 722, 762, 786, 801], k = L ? 1 : 2, C = cr(X.map(function (x) { return [x, tab(SEAT_T, x) - low * clamp((x + 20) / 80, 0, 1) * clamp((801 - x) / 100, 0, 1), tab(SEAT_B, x), tab(SEAT_W, x)]; }), k);
  /* x, top, bottom, half width; zones: top cap and the skirts */
  function ringAt(q, a, b) { var T = q[1], B = q[2], w = q[3], h = T - B, w2 = Math.min(w, 36 + w * 0.42), pr = [[0, T], [w2 * 0.5, T - 0.4], [w2 * 0.86, T - 2], [w2, T - Math.min(7, h * 0.3)], [lerp(w2, w, 0.5), T - h * 0.5], [w - 1, B + h * 0.16], [w, B + 1], [w - 5, B - 3]]; pr = pr.slice(a, b); return pr; }
  put(ctx.loft(C.map(function (q) { var P = ringAt(q, 0, 4), o = P.slice(1).reverse().map(function (z) { return [q[0], z[1], -z[0]]; }); return o.concat(P.map(function (z) { return [q[0], z[1], z[0]]; })); }), { zone: "top", kind: "vinyl", open: true, thickness: 6, steps: 1, crease: 60 }));
  SIDES.forEach(function (s) { put(ctx.loft(C.map(function (q) { var P = ringAt(q, 3, 8).map(function (z) { return [q[0], z[1], s * z[0]]; }); return s > 0 ? P : P.reverse(); }), { zone: "sides", kind: "vinyl", open: true, thickness: 5, steps: 1, crease: 60 })); });
  /* seam between top and side */
  SIDES.forEach(function (s) { put(ctx.tube(C.filter(function (q, i) { return i % 2 === 0; }).map(function (q) { var z = ringAt(q, 3, 4)[0]; return [q[0], z[1] + 0.4, s * (z[0] + 0.4)]; }), 2.4, { zone: "thread", kind: "vinyl", spline: true, segs: 6, step: 40 })); });
  /* two V grooves near the back, gripper ribs when chosen */
  function vee(x, d, zone, w) { var o = []; for (var j = -6; j <= 6; j++) { var a = Math.abs(j) / 6, xx = x + d * a, W = tab(SEAT_W, xx), ww = Math.min(W, 36 + W * 0.42); o.push([xx, tab(SEAT_T, xx) - low * clamp((xx + 20) / 80, 0, 1) + (a > 0.9 ? -3.4 : a > 0.7 ? -0.6 : 0.6), j / 6 * ww * 0.97]); } return ctx.tube(o, w, { zone: zone, kind: "vinyl", segs: 6 }); }
  put(vee(150, 46, "thread", 3), vee(196, 46, "thread", 3));
  var n = p.ribs || 0; for (var i = 0; i < n; i++) put(vee(280 + i * 38, 0, "ribs", 5));
  /* base under the foam with its feet on the rails */
  put(ctx.loft(C.slice(1, -1).map(function (q) { var B = q[2] - 1.5, w = q[3] - 6; return [[q[0], B, -w], [q[0], B - 3, -w * 0.4], [q[0], B - 3, w * 0.4], [q[0], B, w]]; }), { zone: "pan", kind: "plastic", open: true, thickness: 3, steps: 1 }));
  put(ctx.box([30, 9, 60], { r: 2, at: [776, 936, 0], rot: [0, 0, 0.4], zone: "pan", kind: "plastic" }));
});
/* wide flat tail in one piece with a raised middle */
add("tail", "flat", function (ctx, put) {
  var L = lite(ctx), k = L ? 2 : 4, S = [[-255, 1000, 70, 3], [-240, 1003, 75, 5], [-215, 999, 78, 9], [-138, 989, 82, 14], [-46, 979, 87, 22], [-22, 975, 90, 26], [14, 961, 90, 24], [60, 949, 90, 20], [126, 928, 88, 6]];
  put(ctx.loft(cr(S, k).map(function (q) { var x = q[0], y = q[1], w = q[2], d = q[3], m = x < -26 ? 4 : 1; return [[x, y - d, w], [x, y - d * 0.35, w], [x, y - 1.5, w - 4], [x, y - 1, w * 0.56], [x, y + m, w * 0.44], [x, y + m, -w * 0.44], [x, y - 1, -w * 0.56], [x, y - 1.5, 4 - w], [x, y - d * 0.35, -w], [x, y - d, -w]]; }), { zone: "tail", kind: "plastic", open: true, thickness: 3, steps: 1, crease: 26 }));
  SIDES.forEach(function (s) { put(ctx.bolt([-40, 978, s * 66], [0.1, 1, 0], 6, { head: "button" }), ctx.bolt([60, 930, s * 74], [0, -1, 0], 6, { head: "button" })); });
  put(ctx.box([64, 4, 60], { r: 1.5, at: [-120, 985.5, 0], rot: [0, 0, -0.11], zone: "insert", kind: "plastic" }));
});
add("rearFender", "inner", function (ctx, put) {
  var L = lite(ctx), k = L ? 2 : 4, S = [[-14, 940, 60, 6], [40, 923, 62, 14], [112, 902, 58, 22], [172, 858, 52, 26], [236, 808, 46, 14], [300, 760, 44, 8], [338, 724, 46, 6], [351, 690, 48, 6], [352, 640, 50, 6], [347, 570, 50, 6], [336, 472, 48, 4]], Q = cr(S, k);
  function sheet(q, i, A) { var a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, d = q[3], w = q[2]; return [[q[0] + nx * d, q[1] + ny * d, w], [q[0], q[1], w - 2], [q[0] - nx * 2, q[1] - ny * 2, w * 0.5], [q[0] - nx * 3, q[1] - ny * 3, 0], [q[0] - nx * 2, q[1] - ny * 2, -w * 0.5], [q[0], q[1], 2 - w], [q[0] + nx * d, q[1] + ny * d, -w]]; }
  var cutAt = 6 * k; put(ctx.loft(Q.map(sheet).slice(0, cutAt + 1), { zone: "fender", kind: "plastic", open: true, thickness: 3, steps: 1, crease: 40 }), ctx.loft(Q.map(sheet).slice(cutAt), { zone: "flap", kind: "rubber", open: true, thickness: 3, steps: 1, crease: 40 }));
  SIDES.forEach(function (s) { put(flat(ctx, round([[-8, 943], [32, 933], [112, 912], [180, 872], [195, 857], [171, 824], [148, 830], [141, 862], [72, 902], [21, 910]], 6, 3), 58, 63, s, { zone: "fender", kind: "plastic", bevel: 1.5 }), ctx.bolt([170, 848, s * 63], [0, 0, s], 6, { head: "button" }), ctx.bolt([336, 495, s * 40], [1, 0.1, 0], 5, { head: "button" })); });
});
/* black plate with two windows over the chain */
add("chainGuard", "plate", function (ctx, put) {
  var L = lite(ctx), O = [[-144, 455, 4], [3, 470, 40], [183, 494, 5], [176, 478, 8], [152, 414, 6], [128, 420, 6], [74, 428, 8], [66, 384, 8], [28, 360, 6], [6, 384, 10], [-36, 419, 20], [-120, 436, 8]], P = { zone: "guard", kind: "plastic" };
  put(flat(ctx, round(O, 6, L ? 2 : 4), 78, 81.5, 1, ext(P, { holes: [round([[36, 455], [52, 438], [106, 447], [94, 464]], 4, 3), round([[-26, 434], [-8, 421], [26, 424], [30, 442]], 4, 3)], bevel: 0.8 })));
  put(ctx.tube([[-140, 454, 75], [3, 468.5, 75], [120, 484, 75], [178, 492, 75]], 1, ext(P, { spline: true, rect: [3, 9, 1.2], up: [0, 1, 0], step: 30 })));
  put(ctx.box([24, 8, 12], ext(P, { r: 2, at: [140, 410, 84], rot: [0, 0, 0.35] })), ctx.bolt([139, 413, 86], [-0.34, 0.94, 0], 5, { head: "button" }), ctx.box([18, 8, 12], ext(P, { r: 2, at: [32, 364, 84], rot: [0, 0, 0.35] })), ctx.bolt([36, 376, 81.5], [0, 0, 1], 5, { head: "button" }), ctx.cyl([36, 376, 79], [36, 356, 84], 9, P));
});
add("chainGuide", "vee", function (ctx, put, p) {
  var e = p.big ? 5 : 0, O = [[72, 326, 5], [104, 279, 8], [90 - e, 226 - e, 6], [121, 224 - e, 6], [172, 262 - e, 8], [212, 352, 5], [196, 350, 5], [176, 309, 8], [90, 322, 5]], G = { zone: "guide", kind: p.metal ? "alloy" : "plastic" }, R = p.metal ? { zone: "guide", kind: "alloy" } : G;
  var H = p.metal ? [round([[112, 292], [120, 270], [150, 280], [160, 298]], 4, 3)] : [];
  put(flat(ctx, round(O, 6, 4), 75, 78.5, 1, ext(G, { bevel: 0.8, holes: H })), flat(ctx, round([[92, 262, 6], [90 - e, 226 - e, 6], [121, 224 - e, 6], [172, 262 - e, 8], [180, 290, 8], [120, 282, 8]], 6, 4), 46.6, 50, 1, ext(R, { bevel: 0.8 })));
  put(ctx.box([64, 9, 26], { r: 3, at: [130, 238 - e, 63], rot: [0, 0, 0.44], zone: "block", kind: "plastic" }), ctx.cyl([168, 304, 50], [168, 304, 74], p.big ? 20 : 15, { zone: "roller", kind: "rubber" }), ctx.cyl([168, 304, 46], [168, 304, 76], 7, { zone: "bolts", kind: "steel" }), ctx.plate(hull([[168, 304, 8], [176, 288, 8]]), 3.4, ext(R, { z: 48.3 })));
  [[108, 240 - e], [152, 260 - e], [168, 304]].forEach(function (q) { put(ctx.bolt([q[0], q[1], 78.5], [0, 0, 1], 5, { head: "button" })); });
  put(ctx.box([26, 10, 10], ext(G, { r: 2, at: [88, 322, 80], rot: [0, 0, 0.3] })), ctx.box([18, 10, 10], ext(G, { r: 2, at: [203, 352, 80], rot: [0, 0, 0.3] })));
});

/* ===================================================================== FRONT END */
/* shield lamp with two square lenses under a sharp faceted visor */
add("headlight", "shield", function (ctx, put) {
  var L = lite(ctx), H = { zone: "housing", kind: "plastic" }, tilt = 0.05, G = new T.Group();
  /* local: x across, y up, z out of the lens */
  var sh = [[-50, 34, 6], [50, 34, 6], [51, 2, 8], [31, -36, 8], [-31, -36, 8], [-51, 2, 8]], inn = sh.map(function (q) { return [q[0] * 0.86, q[1] * 0.86, q[2]]; });
  G.add(ctx.plate(round(sh, 6, 3), 16, ext(H, { z: -3, bevel: 3, holes: [round(inn, 6, 3).reverse()] })), ctx.plate(round(inn, 6, 3), 20, ext(H, { z: -18, bevel: 4 })), ctx.plate(round(inn, 5, 3), 2, { z: 2.6, bevel: 0.6, zone: "lens", kind: "glass" }), ctx.plate(round(inn, 5, 3), 2, { z: -8, bevel: 0, zone: "mask", kind: "black" }));
  [[0, 14, 40, 24], [0, -15, 34, 22]].forEach(function (q) { G.add(ctx.plate(rrect(q[2], q[3], 4, 3).map(function (w) { return [w[0] + q[0], w[1] + q[1]]; }), 5, { z: -3.5, bevel: 1, zone: "reflector", kind: "steel" }), ctx.plate(rrect(q[2] - 9, q[3] - 8, 3, 3).map(function (w) { return [w[0] + q[0], w[1] + q[1]]; }), 2, { z: -0.6, bevel: 0.6, zone: "lamp", kind: "lamp" })); });
  SIDES.forEach(function (s) { G.add(ctx.tube([[s * 41, 26, -1], [s * 42, 2, -1], [s * 27, -26, -1]], 1, { zone: "lamp", kind: "lamp", rect: [3.4, 2, 0.6], up: [1, 0, 0] })); });
  G.position.set(1118, 1000, 0); G.rotation.set(0, PI / 2, 0); var o = new T.Group(); o.add(G); put(o);
  /* visor: V notch at the top, ridge planes down to the lamp */
  var K = { zone: "visor", kind: "plastic" }, F = [
    /* rows from the top edge down to the brow; columns z 0..72 */
    [[1052, 1106, 0], [1050, 1119, 16], [1046, 1135, 34], [1034, 1130, 52], [1026, 1112, 60]],
    [[1080, 1094, 0], [1078, 1098, 20], [1068, 1108, 44], [1048, 1106, 60], [1032, 1092, 68]],
    [[1112, 1066, 0], [1108, 1068, 24], [1094, 1070, 48], [1062, 1078, 65], [1034, 1074, 72]],
    [[1137, 1041, 0], [1133, 1041, 26], [1121, 1040, 50], [1090, 1048, 64], [1056, 1058, 70]]];
  put(ctx.loft(F.map(function (r) { return r.slice(1).reverse().map(function (q) { return [q[0], q[1], -q[2]]; }).concat(r); }), ext(K, { open: true, thickness: 3, steps: 1, crease: 12 })));
  /* cheeks beside the lamp */
  SIDES.forEach(function (s) { put(ctx.loft([[[1123, 1041, 50], [1118, 1000, 57], [1098, 962, 38]], [[1092, 1049, 64], [1088, 1002, 66], [1080, 966, 46]], [[1062, 1056, 70], [1062, 1010, 68], [1064, 978, 52]]].map(function (r) { r = r.map(function (q) { return [q[0], q[1], s * q[2]]; }); return s > 0 ? r.reverse() : r; }), ext(K, { open: true, thickness: 3, steps: 1, crease: 12 }))); });
  /* bracket to both fork legs */
  var S = steer(ctx), off = ctx.S.steerToForkOffset, hf = ctx.S.forkSpacing / 2;
  SIDES.forEach(function (s) { [104, 150].forEach(function (y) { var a = S.p(off + 27, y + 7, s * (hf - 12)); put(ctx.lathe([[27, 0], [30, 0], [30, 14], [27, 14]], { axis: S.u, at: S.p(off, y, s * hf), zone: "bracket", kind: "rubber", closed: true, segs: 28 }), ctx.tube([a, [1072, a[1] - 4, s * 60], [1094, y > 120 ? 1026 : 984, s * 40]], 1, { zone: "bracket", kind: "steel", rect: [12, 4, 1], up: [0, 1, 0], bend: 10 })); }); });
});
/* black dash block behind the visor, small screen on the left half */
add("display", "dash", function (ctx, put, p) {
  var G = new T.Group(), C = { zone: "case", kind: "plastic" };
  /* local: x across (+ = rider's right), y up the face, z to the rider */
  G.add(ctx.plate(round([[-57, -30, 6], [57, -30, 6], [57, 20, 8], [40, 30, 6], [-40, 30, 6], [-57, 20, 8]], 6, 3), 30, ext(C, { z: -15, bevel: 3 })));
  var w = p.small ? 38 : 50, h = p.small ? 46 : 38, x = -27;
  G.add(ctx.plate(rrect(w, h, 5).map(function (q) { return [q[0] + x, q[1] + 1]; }), p.small ? 12 : 5, { z: p.small ? 5 : 1.5, bevel: 1.2, zone: "bezel", kind: "plastic" }), ctx.plate(rrect(w - 8, h - (p.small ? 16 : 9), 2).map(function (q) { return [q[0] + x, q[1] + (p.small ? 5 : 1)]; }), 0.8, { z: p.small ? 11.3 : 4.3, bevel: 0.2, zone: "screen", kind: "screen" }));
  var z = p.small ? 11.9 : 4.9, i; [[-6, 6, 9, 13], [6, 6, 9, 13]].forEach(function (q) { G.add(ctx.plate(rrect(q[2], q[3], 1.5).map(function (a) { return [a[0] + x + q[0], a[1] + q[1]]; }), 0.4, { z: z, bevel: 0, zone: "readout", kind: "lamp", holes: [rrect(q[2] - 5, q[3] - 5, 1).map(function (a) { return [a[0] + x + q[0], a[1] + q[1]]; }).reverse()] })); });
  for (i = 0; i < 6; i++) G.add(ctx.box([3.4, 3, 0.4], { r: 0, at: [x - 12.5 + i * 5, -8, z], zone: i < 4 ? "readout" : "icons", kind: i < 4 ? "lamp" : "plastic" }));
  [[-48, -22], [48, -22]].forEach(function (q) { G.add(ctx.bolt([q[0], q[1], 0], [0, 0, 1], 4, { head: "button", zone: "case" })); });
  G.position.set(1006, 1111, 0); G.rotation.set(0, -PI / 2, 0); var t = new T.Group(); t.add(G); t.rotation.set(0, 0, 0); 
  /* lean the face back 25 degrees about its centre */
  var a = 25 * PI / 180, c = V(1006, 1111), M = new T.Matrix4().makeTranslation(c.x, c.y, 0).multiply(new T.Matrix4().makeRotationZ(-a)).multiply(new T.Matrix4().makeTranslation(-c.x, -c.y, 0)); t.applyMatrix4(M); put(t);
  SIDES.forEach(function (s) { put(ctx.tube([[1024, 1090, s * 40], [1012, 1070, s * 40], [1000, 1052, s * 40]], 1, ext({ zone: "mount", kind: "plastic" }, { rect: [5, 16, 1.5], up: [1, 0, 0], bend: 10 }))); });
});
add("keySwitch", "dash", function (ctx, put, p, g) {
  var u = [-0.906, 0.423, 0], c = [1002, 1114, 18], P = function (h) { return [c[0] + u[0] * h, c[1] + u[1] * h, c[2]]; };
  put(ctx.lathe([[0.1, 0], [15, 0], [15, 3], [13, 6], [11, 6], [10.4, 4.6], [0.1, 4.6]], { axis: u, at: P(0), zone: "cover", kind: "steel" }), ctx.lathe([[0.1, 0], [9.6, 0], [9.6, 2], [0.1, 2]], { axis: u, at: P(4), zone: "barrel", kind: "steel" }), ctx.tube([P(5), P(12)], 1, { zone: "key", kind: "steel", rect: [8, 2, 0.4], up: [0, 0, 1] }), ctx.tube([P(11), P(23)], 1, { zone: "keyHead", kind: "plastic", rect: [20, 5, 2.4], up: [0, 0, 1] }));
  /* the button box on the left bar is the shared one */
  var k = BP.get("keySwitch", "keyed")(ctx, { plate: false }); k.children.slice().forEach(function (m) { if (m.userData.steer) g.add(m); });
});
add("frontFender", "beak", function (ctx, put) {
  var L = lite(ctx), S = { zone: "fender", kind: "plastic" }, k = L ? 2 : 4;
  function sheet(P, prof) { return ctx.loft(cr(P, k).map(function (q) { return prof.map(function (k) { return [q[0] + q[3] * k[0], q[1] + q[4] * k[0], q[2] * k[1]]; }); }), ext(S, { open: true, thickness: 3, steps: 1, crease: 34 })); }
  var C = [[1, 1], [0.6, 1], [0.22, 0.96], [0.06, 0.84], [0.03, 0.62], [0, 0.5], [0, 0], [0, -0.5], [0.03, -0.62], [0.06, -0.84], [0.22, -0.96], [0.6, -1], [1, -1]];
  /* x, y of the crown, half width, drop of the sides (dx, dy) */
  put(sheet([[1066, 934, 42, 2, -14], [1092, 932, 45, 4, -22], [1114, 930, 49, 6, -50], [1140, 929, 53, 10, -74], [1194, 913, 60, 0, -62], [1262, 903, 62, 0, -54], [1339, 892, 61, -4, -50], [1407, 863, 58, -8, -32], [1466, 834, 55, -6, -20], [1512, 811, 53, -3, -10], [1521, 806, 49, -2, -6]], C));
  put(sheet([[1100, 836, 45, 0, 10], [1086, 832, 47, 4, 14], [1058, 819, 50, 12, 24], [1016, 781, 50, 16, 18], [986, 738, 49, 14, 12], [962, 722, 46, 8, 6], [954, 715, 40, 4, 3]], C));
  /* mounting plate under the lower clamp joins the two */
  var F = steer(ctx), y = -37; put(ctx.plate(round([F.p(2, y - 2), F.p(66, y - 2), [1150, 905], [1138, 912], F.p(72, y + 6), F.p(66, y + 4), F.p(2, y + 4)], 3, 2), 60, { zone: "bracket", kind: "plastic", bevel: 1 }));
  SIDES.forEach(function (s) { [[12, 0], [52, 0]].forEach(function (q) { put(ctx.bolt(F.p(q[0], y - 2, s * 22), [-F.u.x, -F.u.y, 0], 6, { head: "button", zone: "hardware" })); }); put(ctx.bolt([1150, 890, s * 58], [0, 0.1, s], 6, { head: "button", zone: "hardware" }), ctx.cyl([1146, 896, s * 28], [1148, 892, s * 56], 12, { zone: "bracket", kind: "plastic" })); });
});
add("handguards", "shell", function (ctx, put) {
  var L = lite(ctx), P = outline(ctx, "bodyPanels", "handguard").slice(0, 5), B = [ctx.P.gripInnerR[0], ctx.P.gripInnerR[1]];
  var pr = [[1008, 1168], [1024, 1160], [1036, 1144], [1043, 1121], [1045, 1100], [1027, 1079], [1006, 1072]];
  SIDES.forEach(function (s) {
    /* z, x shift, scale about the middle of the shell */
    var St = [[232, -14, 0.62], [250, -4, 0.86], [282, 0, 1], [318, -5, 1], [346, -16, 0.9], [352, -22, 0.8]].map(function (q) { var R = pr.map(function (a) { return [a[0] + q[1], 1120 + (a[1] - 1120) * q[2], s * q[0]]; }); return s > 0 ? R : R.reverse(); });
    put(ctx.loft(St, { zone: "guard", kind: "plastic", open: true, thickness: 3, steps: L ? 1 : 3, crease: 34 }));
    [0, 1, 2, 3].forEach(function (i) { var z = 244 + i * 12; put(ctx.tube([[1002 - 6, 1084, s * z], [1022, 1088, s * z], [1034, 1104, s * z], [1033, 1122, s * z]], 1, { zone: "insert", kind: "plastic", rect: [4, 5, 1], up: [1, 0, 0], bend: 8 })); });
    /* clamp inboard of the lever and arm */
    var a = [lerp(ctx.P.barClamp[0], B[0], 0.8), lerp(ctx.P.barClamp[1], B[1], 0.86)];
    put(ctx.tube([[936, 1124, s * 178], [964, 1096, s * 186], [1002, 1092, s * 216], [1026, 1104, s * 244]], 1, { zone: "mount", kind: "alloy", rect: [14, 6, 1.6], up: [0, 1, 0], bend: 16 }), ctx.cyl([928, 1139.5, s * 171], [925.5, 1138.5, s * 185], 34, { zone: "mount", kind: "alloy" }), ctx.bolt([1030, 1110, s * 250], [1, 0, s * 0.3], 5, { head: "button", zone: "hardware" }));
  });
});
/* 65cc plate and its bracket, in front of the lamp */
add("numberPlate", "small", function (ctx, put) {
  var S = steer(ctx), O = [[-78, 84, 12], [-52, 96, 10], [52, 96, 10], [78, 84, 12], [84, 10, 20], [58, -84, 16], [-58, -84, 16], [-84, 10, 20]], G = new T.Group();
  G.add(ctx.plate(round(O, 10, 4), 3, { zone: "plate", kind: "plastic", bevel: 0.8 }), ctx.plate(round(O.map(function (q) { return [q[0] * 0.86, q[1] * 0.86, q[2]]; }), 10, 4), 0.8, { z: 1.8, bevel: 0.2, zone: "field", kind: "plastic" }));
  [[-56, 60], [56, 60], [-46, -56], [46, -56]].forEach(function (q) { G.add(ctx.bolt([q[0], q[1], 2.2], [0, 0, 1], 5, { head: "button", zone: "hardware" })); });
  G.rotation.set(0, PI / 2, 0); var t = new T.Group(); t.add(G); t.position.set(1152, 1010, 0); t.rotation.set(0, 0, 0.16); put(t);
  SIDES.forEach(function (s) { put(ctx.tube([[1056, 1004, s * 92], [1098, 1012, s * 78], [1149, 1020, s * 76]], 1, { zone: "louvres", kind: "steel", rect: [14, 4, 1], up: [0, 1, 0], bend: 16 })); });
});
add("steeringDamper", "stab", function (ctx, put, p, g) {
  var S = steer(ctx), D = { zone: "damper", kind: "alloy" }, by = ctx.P.barClamp[1], bx = ctx.P.barClamp[0], y = by + 34;
  var st = ctx.group(); 
  if (!p.mount) { st.add(ctx.plate(round([[bx - 34, -30, 10], [bx + 26, -34, 12], [bx + 40, 0, 14], [bx + 26, 34, 12], [bx - 34, 30, 10], [bx - 44, 0, 12]], 10, 4), 30, ext(D, { bevel: 3, at: [0, y + 15, 0], rot: [PI / 2, 0, 0] })), ctx.lathe([[0.1, 0], [15, 0], [15, 7], [13, 9], [0.1, 9]], { axis: "y", at: [bx + 2, y + 30, 0], zone: "knob", kind: "alloy" })); }
  st.add(ctx.box([64, 7, 62], { r: 2, at: [bx, y - 3, 0], zone: "bracket", kind: "alloy" }));
  SIDES.forEach(function (s) { st.add(ctx.cyl([bx, by + 6, s * 24], [bx, y - 3, s * 24], 14, { zone: "bracket", kind: "alloy" }), ctx.bolt([bx, y + 0.5, s * 24], [0, 1, 0], 7, { head: "socket" })); });
  st.userData.steer = true; g.add(st);
  /* post on the frame neck: guess */
  var f = ctx.group(ctx.cyl([924, 962, 0], [896, y + 2, 0], 16, { zone: "bracket", kind: "alloy" }), ctx.lathe([[8, 0], [21, 0], [21, 10], [8, 14]], { axis: [-0.15, 1, 0], at: [921, 982, 0], zone: "bracket", kind: "alloy" }), ctx.cyl([896, y + 2, 0], [894.6, y + 14, 0], 9, { zone: "knob", kind: "steel" }));
  if (!p.mount) f.add(ctx.plate(hull([[896, 0, 9], [bx - 30, 0, 12]]), 6, ext(D, { at: [0, y + 9, 0], rot: [PI / 2, 0, 0] })));
  f.userData.steer = false; g.add(f);
});

/* ===================================================================== add-ons */
function arcBand(c, r0, r1, a0, a1, n) { var o = [], i, a; for (i = 0; i <= n; i++) { a = lerp(a0, a1, i / n); o.push([c[0] + r1 * Math.cos(a), c[1] + r1 * Math.sin(a)]); } for (i = n; i >= 0; i--) { a = lerp(a0, a1, i / n); o.push([c[0] + r0 * Math.cos(a), c[1] + r0 * Math.sin(a)]); } return o; }
function discGuard(slot, axle, dz, a0, a1, arms) {
  add(slot, "band", function (ctx, put, prm, g) {
    var c = ctx.P[axle], r = (ctx.paramsOf(slot === "frontDiscGuard" ? "frontDisc" : "rearDisc") || {}).dia || 240, G = { zone: "guard", kind: "alloy" }, n = lite(ctx) ? 14 : 30, R = r / 2;
    put(ctx.plate(arcBand(c, R + 5, R + 8.5, a0, a1, n), 14, ext(G, { z: dz + 1, bevel: 0.6 })), ctx.plate(arcBand(c, R - 14, R + 8.5, a0, a1, n), 2.6, ext(G, { z: dz - 7, bevel: 0.6 })));
    arms.forEach(function (a) { put(ctx.plate(hull([[c[0] + 17 * Math.cos(a), c[1] + 17 * Math.sin(a), 6], [c[0] + (R - 6) * Math.cos(a), c[1] + (R - 6) * Math.sin(a), 9]]), 2.6, ext(G, { z: dz - 7, bevel: 0.6 }))); });
    put(ring(ctx, c[0], c[1], dz - 8.3, dz - 5.7, 9, 22, G));
    if (slot === "frontDiscGuard") g.children.forEach(function (m) { m.userData.steer = true; });
  });
}
discGuard("frontDiscGuard", "frontAxle", -66, -2.0, 1.15, [-1.6, -0.4, 0.75]);
discGuard("rearDiscGuard", "rearAxle", -62, 2.4, 5.9, [2.8, 4.1, 5.4]);
add("frameGuards", "grip", function (ctx, put) {
  SIDES.forEach(function (s) {
    var a = [[610, 744], [592, 704], [571, 651], [556, 617], [545, 590], [586, 586], [594, 612], [607, 643], [621, 690], [632, 712]], b = [[694, 531], [664, 527], [622, 517], [600, 512], [592, 532], [612, 543], [655, 550], [686, 555]], H = [], i;
    for (i = 0; i < 5; i++) H.push(i);
    put(flat(ctx, round(a, 6, 3), 87.6, 91, s, { zone: "guard", kind: "rubber", bevel: 1 }), flat(ctx, round(b, 6, 3), 87.6, 90.4, s, { zone: "guard", kind: "rubber", bevel: 1 }));
    for (i = 0; i < 9; i++) { var t = i / 8, x0 = lerp(556, 599, t), y0 = lerp(606, 716, t); put(ctx.box([34, 4, 1.6], { r: 0.7, at: [x0 + 20, y0, s * 91.4], rot: [0, 0, 0.35], zone: "guard", kind: "rubber" })); }
  });
});
add("swingarmGuard", "cover", function (ctx, put) {
  SIDES.forEach(function (s) {
    var O = [[92, 382], [232, 432], [280, 452], [356, 481], [366, 470], [366, 410], [330, 398], [228, 364], [92, 322]];
    put(flat(ctx, round(O, 8, 4), 100.2, 103.4, s, { zone: "guard", kind: "plastic", bevel: 1.2 }));
    put(ctx.tube([[96, 384, s * 98], [232, 434, s * 98], [280, 453.6, s * 98], [354, 483, s * 98]], 1, { zone: "guard", kind: "plastic", rect: [3, 12, 1], up: [0, 1, 0] }));
    [[120, 350], [220, 386], [340, 440]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 103.4], [0, 0, s], 5, { head: "button" })); });
  });
});
add("rearRack", "rack", function (ctx, put, p) {
  var R = { zone: "rack", kind: "alloy" }, y = 1030, st = p.style || "tube", x0 = -236, x1 = -44, w = st === "wide" ? 104 : 80;
  if (st === "plate") { var H = [], i; for (i = 0; i < 5; i++) [-1, 1].forEach(function (s) { H.push(rrect(22, 50, 8).map(function (q) { return [q[0] + x0 + 28 + i * 34, q[1] + s * 38]; })); }); put(ctx.plate(round([[x0, -w, 16], [x1, -w, 16], [x1, w, 16], [x0, w, 16]], 16, 4), 5, ext(R, { bevel: 1, holes: H, at: [0, y, 0], rot: [PI / 2, 0, 0] }))); }
  else {
    put(ctx.tube([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], 14, ext(R, { closed: true, bend: 26 })));
    (st === "wide" ? [-66, -22, 22, 66] : [-40, 0, 40]).forEach(function (z) { put(ctx.cyl([x0, y, z], [x1, y, z], 10, R)); });
    if (st === "wide") [x0 + 64, x0 + 128].forEach(function (x) { put(ctx.cyl([x, y - 2, -w], [x, y - 2, w], 9, R)); });
  }
  SIDES.forEach(function (s) {
    [[-66, 981], [-196, 996]].forEach(function (q) { put(ctx.cyl([q[0], q[1] - 3, s * 64], [q[0], y - 1, s * 64], 13, R), ctx.lathe([[6, 0], [13, 0], [13, 3], [6, 3]], ext(R, { axis: "y", at: [q[0], q[1] - 1, s * 64] }))); });
    put(ctx.tube([[-56, y, s * w], [-20, 1000, s * (Math.max(w, 98))], [60, 944, s * 109], [160, 900, s * 109]], 1, ext(R, { rect: [16, 4, 1.4], up: [0, 1, 0], bend: 30 })), ctx.bolt([156, 902, s * 111], [0, 0, s], 6, { head: "button", washer: true }));
  });
});

/* ===================================================================== small tail lamp under the tail (road version; the off-road photos show none) */
add("taillight", "small", function (ctx, put, p) {
  var w = p.wide ? 104 : 74, x = -206, y = 968, H = { zone: "housing", kind: "plastic" };
  put(ctx.box([26, 20, w], ext(H, { r: 5, at: [x, y, 0], rot: [0, 0, -0.12] })), ctx.box([6, 14, w - 8], { r: 2.6, at: [x - 12.6, y + 1.4, 0], rot: [0, 0, -0.12], zone: "lens", kind: "glass" }));
  for (var i = -4; i <= 4; i++) put(ctx.box([1.6, 7, (w - 18) / 11], { r: 0.5, at: [x - 15.4, y + 1.6, i * (w - 14) / 9.4], zone: "leds", kind: "lamp" }));
  SIDES.forEach(function (s) { put(ctx.box([16, 22, 10], { r: 2, at: [x + 4, y + 16, s * 22], zone: "bracket", kind: "plastic" })); });
  put(ctx.tube([[x + 10, y, 0], [-150, 962, 6], [-60, 944, 14]], 5, { zone: "lead", kind: "rubber", spline: true }));
});

/* ===================================================================== BOLTS */
add("fasteners", "set", function (ctx, put, p) {
  var P = ctx.P, h = p.head || "hex", z = p.zone || "bolts", has = function (s) { return !ctx.partParams(s).none; }, B = { zone: z, kind: "steel" };
  SIDES.forEach(function (s) {
    var D = [0, 0, s], o = function (q) { return ext({ zone: z }, q); };
    /* big hollow pivot bolt */
    put(ctx.lathe([[9, 0], [20, 0], [20, 2], [16, 3], [16, 8], [14, 10], [9, 10]], ext(B, { axis: D, at: [PIV[0], PIV[1], s * 102], closed: true })), ctx.cyl([PIV[0], PIV[1], s * 72], [PIV[0], PIV[1], s * 102], 19, B), ctx.lathe([[0.1, 0], [9.2, 0], [9.2, 1], [0.1, 1]], { axis: D, at: [PIV[0], PIV[1], s * 106], zone: "hollow", kind: "black" }));
    if (has("shock")) put(ctx.bolt([P.shockTop[0], P.shockTop[1], s * 25], D, 10, o({ head: h, nut: s < 0, washer: true })));
    if (has("linkage")) put(ctx.bolt([ROCK[0], ROCK[1], s * 70], D, 10, o({ head: h, nut: s < 0, washer: true })));
    if (has("subframe")) [[523, 607], [587, 758]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 84], D, 8, o({ head: h, washer: true }))); });
    if (has("motor")) [[696, 518], [744, 529], [771, 534]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 85], D, 7, o({ head: h }))); });
    if (has("pegs")) [[532, 404], [512, 394]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 95], D, 8, o({ head: h }))); });
    put(ctx.bolt([619, 349, s * 86], D, 8, o({ head: h, washer: true })), ctx.bolt([930, 906, s * 45], D, 7, o({ head: "button" })), ctx.bolt([930, 880, s * 45], D, 7, o({ head: "button" })));
  });
  put(ctx.cyl([P.shockTop[0], P.shockTop[1], -25], [P.shockTop[0], P.shockTop[1], 25], 10, B), ctx.cyl([ROCK[0], ROCK[1], -70], [ROCK[0], ROCK[1], 70], 10, B));
});

/* ===================================================================== GRAPHICS: plain stripes on the plastics. No names, no logos. */
add("graphics", "stripes", function (ctx, put) {
  var a = side(SP, 6), b = side(RP2, 6);
  function strip(S, s, i0, i1, v0, v1, w0, w1, zone) { var t = [], i; for (i = i0; i < i1; i++) { var f = (i - i0) / (i1 - i0), g = (i + 1 - i0) / (i1 - i0), p = S.at(i, lerp(v0, v1, f), s, 0.5), q = S.at(i + 1, lerp(v0, v1, g), s, 0.5), P = S.at(i, lerp(v0, v1, f) + lerp(w0, w1, f), s, 0.5), Q = S.at(i + 1, lerp(v0, v1, g) + lerp(w0, w1, g), s, 0.5); if (s > 0) t.push([p, P, q], [q, P, Q]); else t.push([p, q, P], [q, Q, P]); } put(patch(ctx, t, zone, "vinyl")); }
  SIDES.forEach(function (s) {
    if (!ctx.partParams("sideShrouds").none) { strip(a, s, 12, 30, 0.74, 0.66, 0.05, 0.2, "mark"); strip(a, s, 14, 29, 0.6, 0.55, 0.03, 0.05, "mark2"); }
    if (!ctx.partParams("sidePanels").none) { strip(b, s, 14, 42, 0.32, 0.4, 0.1, 0.34, "mark"); strip(b, s, 16, 40, 0.18, 0.22, 0.05, 0.08, "mark2"); }
  });
});
})();
