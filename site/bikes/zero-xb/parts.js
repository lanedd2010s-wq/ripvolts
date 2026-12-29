/* Zero XB: the shapes only this bike has. Families are "zero-xb:<name>".
   Chain, sprockets and seat lock on the RIGHT (+z); both discs and the stand on the LEFT (-z).
   Side outlines are measured on the maker's flat pictures; widths and hidden parts are guesses. Millimetres, bike axes. */
(function () {
"use strict";
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, ID = "zero-xb:", SIDES = [1, -1];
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
function panel(ctx, name) { return (ctx.geo.bodyPanels || []).filter(function (q) { return q.name === name; })[0].sidePts.map(function (q) { return q.slice(); }); }

function O(ctx, n) { return panel(ctx, n); }
/* half the outside size of the fork tubes now fitted */
function legR(ctx) { var q = ctx.paramsOf("fork") || {}; return (q.outerDia || ctx.S.forkTubeDia || 42) / 2 + 0.3; }
function rod(ctx, x, y, z0, z1, d, o) { return ctx.cyl([x, y, z0], [x, y, z1], d, o); }
/* curved side panel with a rolled edge; f(x, y) = outer face */
function skin(ctx, o, s, f, opt) {
  var roll = opt.roll == null ? 5 : opt.roll, W = opt.rollW || 12;
  return ctx.panel(o, ext({ side: s, thickness: 3, edge: lite(ctx) ? 34 : 16, zAt: function (x, y, d) { var k = 1 - clamp(d / W, 0, 1); return s * (f(x, y) - roll * k * k); }, kind: "plastic" }, opt));
}

/* ===================================================================== shared positions */
var PIV = [460, 430], MC = [576, 379], TOP = [539, 677], FOOT = [375, 488], LA = [346, 514], TIE = [486, 508], RE = [396, 523], BRIDGE = [318, 476];
var SUBU = [566, 710], SUBL = [507, 594];                       // subframe bolts on the frame
function barZ(x) { return tab([[500, 86], [740, 86], [800, 76], [870, 50], [940, 40]], x); }
function shroudZ(x) { return tab([[600, 94], [700, 97], [780, 92], [850, 70], [900, 55], [940, 44]], x); }
function subZ(x, y) { return 72 + 26 * clamp(Math.max((755 - y) / 130, (x - 400) / 130), 0, 1); }
var ARM_ZI = [[-60, 70], [395, 70], [425, 63.5], [520, 63.5]], ARM_ZO = [[-60, 90], [368, 90], [416, 71], [520, 71]];
var DROP = 7 * PI / 180;
function drop(a, h) { return [a * Math.cos(DROP) - h * Math.sin(DROP), 309 + a * Math.sin(DROP) + h * Math.cos(DROP)]; }

/* ===================================================================== FRAME: two broad forged bars a side, each stepped into a slimmer lower piece */
add("frame", "steppedBars", function (ctx, put) {
  var F = { zone: "frame" }, L = lite(ctx), P = ctx.P, hb = P.headBottom, ht = P.headTop, len = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]);
  put(ctx.lathe([[19, 0], [28, 0], [29, 1.5], [29, 13], [26, 18], [26, len - 18], [29, len - 13], [29, len - 1.5], [28, len], [19, len]], ext(F, { axis: ctx.head.dir, at: hb, closed: true, segs: 40 })));
  [[-6, 6], [len, 6]].forEach(function (q) { put(ctx.lathe([[18, 0], [26, 0], [27.5, 1.5], [27.5, 4.5], [26, 6], [18, 6]], { axis: ctx.head.dir, at: ctx.head.origin.clone().addScaledVector(ctx.head.dir, q[0]), closed: true, zone: "bare", kind: "steel", segs: 36 })); });
  /* hollow neck that spreads into the four bars */
  var NK = [[[886, 922], [932, 822], 24], [[874, 913], [914, 812], 34], [[858, 902], [896, 808], 46], [[842, 892], [876, 808], 53]];
  put(ctx.loft(cr(NK.map(function (n) { return [n[0][0], n[0][1], n[1][0], n[1][1], n[2]]; }), L ? 2 : 4).map(function (p) {
    var R = [], h = Math.hypot(p[2] - p[0], p[3] - p[1]) / 2, ex = (p[2] - p[0]) / h / 2, ey = (p[3] - p[1]) / h / 2, r = 13, q = L ? 2 : 4;
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (c, i) { for (var j = 0; j <= q; j++) { var t = (i + j / q) * PI / 2, u = c[0] * (h - r) + Math.cos(t) * r, v = c[1] * (p[4] - r) + Math.sin(t) * r; R.push([(p[0] + p[2]) / 2 + ex * u, (p[1] + p[3]) / 2 + ey * u, v]); } });
    return R;
  }), ext(F, { steps: 1, crease: 45 })));
  var A = O(ctx, "rearBarBack"), B = O(ctx, "rearBarFront"), C = O(ctx, "frontBarFwd"), D = O(ctx, "frontBarBack"), a = O(ctx, "rearLegBack"), b = O(ctx, "rearLegFront"), c = O(ctx, "railLow"), d = O(ctx, "railTop");
  function zo(P1, P2, cut) { return P1.map(function (q, i) { return barZ((q[0] + P2[i][0]) / 2) - (cut || 0); }); }
  function zi(P1, P2, w) { return zo(P1, P2).map(function (z, i) { return (P1[i][0] + P2[i][0]) / 2 < 815 ? Math.max(55.5, z - w) : z - w; }); }
  SIDES.forEach(function (s) {
    put(bar(ctx, A, B, zi(A, B, 31), zo(A, B), s, ext(F, { r: 8 })), bar(ctx, C, D, zi(C, D, 29), zo(C, D, 1), s, ext(F, { r: 8 })));
    put(bar(ctx, a, b, a.map(function () { return 64; }), a.map(function () { return 82; }), s, ext(F, { r: 7 })), bar(ctx, c, d, c.map(function () { return 63.5; }), c.map(function () { return 81; }), s, ext(F, { r: 7 })));
    put(flat(ctx, cr(O(ctx, "pivotPlate"), L ? 1 : 3, true), 72.5, 84, s, ext(F, { bevel: 2.5, holes: [{ at: PIV, r: 9 }, round([[466, 336], [478, 344], [507, 306], [495, 297]], 6, 3)] })));
    /* inner foot that ties both plates and the motor together */
    put(flat(ctx, round([[446, 392], [452, 350], [470, 316], [490, 294], [540, 290], [520, 306], [496, 334], [484, 366], [478, 392]], 6, 2), s > 0 ? 64.5 : 50, 73.5, s, ext(F, { bevel: 2.5 })));
    put(ring(ctx, PIV[0], PIV[1], s > 0 ? 71.4 : -76, s > 0 ? 76 : -71.4, 9, 20, F));
    /* sloping web in the corner where the battery stands */
    put(flat(ctx, round([[548, 540], [556, 500], [660, 503], [640, 521], [600, 530]], 6, 2), 58, 70, s, ext(F, { bevel: 2 })));
    put(ctx.bolt([551, 484, s * 81], [0, 0, s], 8, { head: "button", washer: true }));
    /* lugs: subframe, shock, pull rod */
    [SUBU, SUBL].forEach(function (q, i) { put(flat(ctx, hull([[q[0], q[1], 13], i ? [532, 606, 14] : [598, 718, 14]]), 60, 85, s, ext(F, { bevel: 2 }))); });
    put(flat(ctx, hull([[TOP[0], TOP[1], 14], [566, 661, 13]]), 16.8, 23.5, s, ext(F, { bevel: 1.2, holes: [{ at: TOP, r: 5.2 }] })));
    put(flat(ctx, hull([[TIE[0], TIE[1], 12], [514, 510, 15]]), 42, 60, s, ext(F, { bevel: 2, holes: [{ at: TIE, r: 5.2 }] })));
  });
  put(rod(ctx, 566, 661, -60, 60, 23, F), rod(ctx, 512, 292, -52, 52, 14, F));
  put(ctx.box([104, 6, 130], { r: 2, at: [604, 497, 0], zone: "frame" }));
});

/* ===================================================================== SUBFRAME: Y arms bolted outside the frame, slim rails under the seat */
add("subframe", "openY", function (ctx, put) {
  var S = { zone: "subframe" }, L = lite(ctx);
  var zo = function (x, y) { return subZ(x, y); }, zi = function (x, y) { return subZ(x, y) - 11; };
  var R = [[352, 771, 63], [300, 781, 60], [240, 798, 55], [180, 815, 49], [138, 830, 42]];
  SIDES.forEach(function (s) {
    put(warp(ctx, cr(O(ctx, "subframeY"), L ? 1 : 3, true), zi, zo, s, ext(S, { bevel: 0.25, holes: [{ at: SUBU, r: 4.4 }, { at: SUBL, r: 4.4 }] })));
    put(ctx.tube(mz(R, s), 1, ext(S, { spline: true, rect: [18, 12, 3], up: [0, 1, 0], step: L ? 40 : 18 })));
    [[298, 782, 60], [172, 818, 48]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * (q[2] + 6)], [0, 0, s], 7, { head: "button", washer: true })); });
    put(ctx.box([9, 18, 14], { r: 2, at: [324, 777, s * 62], rot: [0, 0, -0.3], zone: "plugs", kind: "rubber" }));
  });
  [[440, 742, 66, 13], [250, 802, 54, 12], [142, 834, 41, 12]].forEach(function (c) { put(rod(ctx, c[0], c[1], -c[2], c[2], c[3], S)); });
});

/* ===================================================================== SWINGARM: bent forged arms with two sunken pockets a side */
add("swingarm", "pocketed", function (ctx, put) {
  var A = { zone: "arm" }, L = lite(ctx), Q = O(ctx, "swingarm"), i, a;
  var zi = function (x) { return tab(ARM_ZI, x); }, zo = function (x) { return tab(ARM_ZO, x); }, mid = function (x) { return zo(x) - (x < 380 ? 5 : 0.5); };
  var eye = []; for (i = 0; i <= 12; i++) { a = lerp(-2.2, 2.2, i / 12); eye.push([PIV[0] + 25 * Math.cos(a), PIV[1] + 25 * Math.sin(a)]); }
  var body = cr(Q.slice(1, -1).reverse(), L ? 1 : 3).concat(eye), sl = round([drop(-18, 8), drop(-18, -8), drop(20, -8), drop(20, 8)], 7.5, 4);
  var pk = [round(O(ctx, "armPocket1"), 5, 3), round(O(ctx, "armPocket2"), 5, 3)], sk = body.filter(function (q) { return q[0] < 372; });
  SIDES.forEach(function (s) {
    put(warp(ctx, body, zi, mid, s, ext(A, { bevel: 0.15, holes: [sl, { at: PIV, r: 13.5 }] })));
    put(warp(ctx, sk, function (x) { return mid(x) - 0.4; }, zo, s, ext(A, { bevel: 0.35, holes: pk.concat([sl]) })));
    pk.forEach(function (k) { put(flat(ctx, k, 84.6, 85.4, s, { zone: "pocket", kind: "plastic", bevel: 0 })); });
    /* raised ridge over the bend */
    put(ctx.tube([[286, 452], [306, 480], [336, 486], [360, 477]].map(function (q) { return [q[0], q[1], s * 89.4]; }), 5, ext(A, { spline: true, segs: 8, step: 10 })));
    put(ring(ctx, PIV[0], PIV[1], s > 0 ? 70.4 : -72, s > 0 ? 72 : -70.4, 9, 16, { zone: "bare", kind: "steel" }));
    /* lower web behind the pivot */
    put(flat(ctx, round([[300, 412], [420, 422], [440, 410], [424, 398], [340, 396]], 5, 2), 64, 69, s, ext(A, { bevel: 1 })));
    /* boss for the shock rocker */
    put(flat(ctx, hull([[LA[0], LA[1], 13], [330, 486, 18]]), 33, 60, s, ext(A, { bevel: 2, holes: [{ at: LA, r: 5.2 }] })));
  });
  put(rod(ctx, BRIDGE[0], BRIDGE[1], -72, 72, 46, A));
  put(ctx.tube([[430, 461, 55], [400, 470, 55], [360, 488, 58], [300, 500, 62]].map(function (q) { return [q[0], q[1] + 1, q[2] + 9]; }), 1, { zone: "slider", kind: "rubber", spline: true, rect: [4, 8, 1.2], up: [0, 1, 0], step: 16 }));
});
add("axleBlocks", "square", function (ctx, put, p) {
  var B = { zone: "block", kind: "alloy" }, bare = { zone: "bare", kind: "steel" }, big = p.billet, w = big ? 42 : 34, h = big ? 34 : 28, th = big ? 7 : 4;
  SIDES.forEach(function (s) {
    var q = function (P) { return P.map(function (a) { return drop(a[0], a[1]); }); };
    put(flat(ctx, round(q([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]), big ? 8 : 3, 3), 90.2, 90.2 + th, s, ext(B, { bevel: 1, holes: [{ at: [0, 309], r: 7 }] })));
    put(flat(ctx, round(q([[-11, -7.3], [11, -7.3], [11, 7.3], [-11, 7.3]]), 1.5, 2), 70, 91, s, ext(B, { bevel: 0.3, holes: [{ at: [0, 309], r: 6.4 }] })));
    if (big) [[-15, 11], [15, 11], [-15, -11], [15, -11]].forEach(function (c) { var o = drop(c[0], c[1]); put(ctx.bolt([o[0], o[1], s * (90 + th)], [0, 0, s], 4, { head: "socket", zone: "bare" })); });
    var l = drop(37, 1), a = drop(w / 2 - 1, 0), b = drop(49, 0), n = [Math.cos(DROP), Math.sin(DROP), 0], z = s * 94;
    put(ctx.box([8, 18, 9], { r: 1.6, at: [l[0], l[1], s * 93.8], rot: [0, 0, DROP], zone: "block", kind: "alloy" }));
    put(ctx.cyl([a[0], a[1], z], [b[0], b[1], z], 5.6, ext(bare, { segs: 12 })), ctx.bolt([drop(41.2, 0)[0], drop(41.2, 0)[1], z], n, 6, { nut: true, zone: "bare" }), ctx.bolt([b[0], b[1], z], n, 6, { zone: "bare" }));
    if (!lite(ctx)) for (var i = 0; i < 5; i++) { var m = drop(-8 + i * 4, 17 + (big ? 3 : 0)); put(ctx.box([0.7, i % 2 ? 3 : 5, 0.4], { r: 0, at: [m[0], m[1], s * 90.2], rot: [0, 0, DROP], zone: "bare", kind: "black" })); }
  });
});

/* ===================================================================== LINKAGE: rocker on the arm, pull rods to the frame. Mostly hidden: guess */
add("linkage", "rocker", function (ctx, put) {
  var K = { zone: "link" }, b = { zone: "bare", kind: "steel" };
  SIDES.forEach(function (s) {
    put(flat(ctx, hull([LA.concat([12]), FOOT.concat([12]), RE.concat([11])]), 19, 27, s, ext(K, { bevel: 1.5, holes: [LA, FOOT, RE].map(function (q) { return { at: q, r: 5.2 }; }) })));
    put(flat(ctx, hull([RE.concat([10]), TIE.concat([10])]), 32, 39, s, ext(K, { bevel: 1.3, holes: [RE, TIE].map(function (q) { return { at: q, r: 5.2 }; }) })));
    put(ctx.bolt([RE[0], RE[1], s * 39], [0, 0, s], 9, { nut: s < 0, zone: "bare", head: "button" }), ctx.bolt([FOOT[0], FOOT[1], s * 27], [0, 0, s], 9, { nut: s < 0, zone: "bare", head: "button" }));
    put(ring(ctx, RE[0], RE[1], s > 0 ? 26.8 : -32.2, s > 0 ? 32.2 : -26.8, 5, 9, b), ring(ctx, TIE[0], TIE[1], s > 0 ? 38.8 : -42.2, s > 0 ? 42.2 : -38.8, 5, 9, b), ring(ctx, LA[0], LA[1], s > 0 ? 26.8 : -33.2, s > 0 ? 33.2 : -26.8, 5, 9, b));
  });
  put(rod(ctx, RE[0], RE[1], -39, 39, 10, b), rod(ctx, FOOT[0], FOOT[1], -27, 27, 10, b), rod(ctx, RE[0], RE[1], -19.5, 19.5, 17, K));
});

/* ===================================================================== SKID PLATE: open-sided tray, windows show the orange motor leads */
add("skidPlate", "windowed", function (ctx, put) {
  var S = { zone: "plate", kind: "plastic" }, L = lite(ctx), o = O(ctx, "skidSide"), W = ["skidWin1", "skidWin2", "skidWin3"].map(function (n) { return round(O(ctx, n), 2, 2); });
  SIDES.forEach(function (s) {
    put(flat(ctx, round(o, 4, L ? 1 : 3), 50, 55.5, s, ext(S, { bevel: 1.5, holes: W })));
    [[540, 288], [690, 430]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 55.5], [0, 0, s], 6, { head: "button", washer: true })); });
  });
  put(ctx.loft([[757, 453], [740, 402], [719, 355], [704, 338], [666, 311], [628, 288], [561, 281], [512, 279]].map(function (p) { return [[p[0], p[1], -52], [p[0], p[1], -26], [p[0], p[1], 26], [p[0], p[1], 52]]; }), ext(S, { open: true, thickness: 4, steps: 1, side: 1 })));
  if (!L) [-30, 0, 30].forEach(function (z) { put(ctx.box([92, 1.4, 9], { r: 0.5, at: [668, 312.5, z], rot: [0, 0, 0.62], zone: "vents", kind: "black" })); });
});

/* ===================================================================== PEGS AND STAND */
add("pegs", "bright", function (ctx, put, p) {
  var x = 421, y = 322, L = lite(ctx), tip = 218, z0 = 116, M = { zone: "mount", kind: "alloy" }, wide = p.wide || 40;
  SIDES.forEach(function (s) {
    put(flat(ctx, hull([[428, 387, 11], [414, 334, 12]]), 84.4, 92, s, ext(M, { bevel: 1.4, holes: [round([[424, 372], [429, 370], [421, 342], [416, 344]], 2, 2)] })), flat(ctx, hull([[455, 344, 11], [420, 326, 12]]), 84.4, 91, s, ext(M, { bevel: 1.4 })));
    [[428, 387, 92], [455, 344, 91]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * q[2]], [0, 0, s], 8, { head: "button", washer: true, zone: "bare" })); });
    put(ctx.box([36, 34, 14], { r: 4, at: [x, y, s * 97], zone: "mount", kind: "alloy" }));
    SIDES.forEach(function (q) { put(ctx.box([30, 5, 22], { r: 1.5, at: [x, y + q * 12, s * 112], zone: "mount", kind: "alloy" })); });
    put(ctx.cyl([x, y - 20, s * 114], [x, y + 20, s * 114], 8, { zone: "bare", kind: "steel" }), ctx.box([22, 18, 18], { r: 4, at: [x, y, s * 116], zone: "body", kind: "alloy" }));
    var top = y + 9;
    SIDES.forEach(function (q) {
      var t = [[z0, top - 14], [tip - 12, top - 14], [tip - 5, top - 6]], n = L ? 6 : 10; for (var i = n; i > 0; i--) { var a = z0 + 4 + (tip - 10 - z0) * i / n, b = z0 + 4 + (tip - 10 - z0) * (i - 0.5) / n; t.push([a, top - 1], [b, top + 4.5]); } t.push([z0 + 4, top - 1], [z0, top - 4]);
      put(ctx.plate(t.map(function (c) { return [c[0] * s, c[1]]; }), 4.5, { bevel: 0.6, zone: "body", kind: "alloy", at: [x + q * (wide / 2 - 3), 0, 0], rot: [0, -PI / 2, 0] }));
    });
    var e = wide / 2 - 3; put(ctx.tube([[x - e, top - 8, s * (tip - 14)], [x - e + 5, top - 8, s * tip], [x + e - 5, top - 8, s * tip], [x + e, top - 8, s * (tip - 14)]], 9, { bend: 10, rect: [12, 5, 1.5], zone: "body", kind: "alloy" }));
    [z0 + 8, z0 + 36, z0 + 64].forEach(function (z) { put(ctx.box([wide - 6, 10, 5], { r: 1.2, at: [x, top - 9, s * z], zone: "body", kind: "alloy" })); });
    put(ctx.box([7, 8, tip - z0], { r: 1.5, at: [x, top - 10, s * (tip + z0) / 2], zone: "body", kind: "alloy" }));
  });
});
add("kickstand", "tuckedUp", function (ctx, put) {
  var S = { zone: "stand" }, a = ctx.P.kickstandPivot, f = ctx.P.kickstandFoot, L = lite(ctx);
  put(flat(ctx, hull([[a[0], a[1], 16], [446, 318, 12]]), 73, 83.5, -1, ext(S, { bevel: 1.5 })), rod(ctx, a[0], a[1], -99, -82, 26, S));
  put(ctx.lathe([[0, 0], [19, 0], [20, 1.5], [20, 11], [17, 14], [9, 14], [8, 12], [0, 12]], { axis: [0, 0, -1], at: [a[0], a[1], -97], zone: "stand", segs: L ? 24 : 40 }));
  put(ctx.tube([[a[0] - 8, a[1] - 6, -106], [340, 316, -109], [262, 356, -113], [200, 386, -118], [f[0] + 14, f[1] - 14, f[2]]], [22, 14], ext(S, { spline: true, segs: L ? 8 : 14, step: 16 })));
  put(ctx.plate(round([[f[0] - 16, f[1] + 10], [f[0] + 16, f[1] + 8], [f[0] + 22, f[1] - 16], [f[0] - 6, f[1] - 18]], 7, 3), 26, ext(S, { z: f[2] - 4, bevel: 2 })));
  put(ctx.bolt([a[0], a[1], -109], [0, 0, -1], 9, { head: "hex", zone: "bare" }));
  put(ctx.cyl([a[0] + 4, a[1] - 15, -92], [326, 306, -97], 8, { zone: "bare", kind: "steel" }));
});

/* ===================================================================== CHAIN GUARD */
add("chainGuard", "blade", function (ctx, put) {
  var P = { zone: "guard", kind: "plastic" }, L = lite(ctx), o = round(O(ctx, "chainGuard"), 6, L ? 1 : 3);
  put(flat(ctx, o, 65, 69, 1, ext(P, { bevel: 0.9, holes: [round([[60, 428], [94, 436], [90, 422], [60, 412]], 3, 2), round([[62, 402], [80, 408], [70, 390], [62, 384]], 3, 2)] })));
  put(ctx.tube([[-10, 434, 57], [15, 444, 57], [99, 470, 57], [162, 493, 57], [215, 509, 57]], 1, ext(P, { spline: true, rect: [3, 18, 1.2], up: [0, 1, 0], step: 26 })));
  put(ctx.tube([[172, 474, 71], [150, 452, 71], [140, 441, 71]], 1, ext(P, { rect: [3, 8, 1], up: [0, 0, 1] })));
  [[214, 492], [58, 352]].forEach(function (q) { put(ctx.bolt([q[0], q[1], 69], [0, 0, 1], 6, { head: "button" })); });
  put(rod(ctx, 214, 492, 52, 66, 12, P), ctx.cyl([214, 492, 55], [262, 482, 55], 11, P), ctx.box([18, 9, 14], { r: 2, at: [60, 346, 73], zone: "guard", kind: "plastic" }));
});

/* ===================================================================== MOTOR: round, silver cable glands at the front */
add("motor", "inrunner", function (ctx, put) {
  var L = lite(ctx), C = { zone: "case", kind: "alloy" }, z0 = -52, z1 = 6, R = 80, pr = [[26, z0], [R - 9, z0], [R - 7, z0 + 2]], n = L ? 4 : 8, i;
  for (i = 0; i < n; i++) { var a = lerp(z0 + 5, z1 - 6, i / n), w = (z1 - 11 - z0) / n; pr.push([R - 6, a], [R - 0.6, a + 0.4], [R, a + 1], [R, a + w * 0.45], [R - 0.6, a + w * 0.45 + 0.6], [R - 6, a + w * 0.5 + 1]); }
  pr.push([R - 6, z1 - 3], [R - 7, z1], [26, z1]);
  put(ctx.lathe(pr, ext(C, { axis: "z", at: [MC[0], MC[1], 0], closed: true, segs: L ? 36 : 64 })));
  [75, 20, -35, -100].forEach(function (d) { var a = d * PI / 180; put(ctx.cyl([MC[0] + 53 * Math.cos(a), MC[1] + 53 * Math.sin(a), 4], [MC[0] + 53 * Math.cos(a), MC[1] + 53 * Math.sin(a), 38], 13, C)); });
  put(ring(ctx, MC[0], MC[1], 36, 57, 26, 62, C), ring(ctx, MC[0], MC[1], 5, 36, 0.1, 9, { zone: "shaft", kind: "steel" }), ring(ctx, MC[0], MC[1], z0 - 6, z0 + 1, 0.1, 58, C));
  /* silver glands: one lead each, stacked down the front */
  [19, 0, -19].forEach(function (d, k) { var t = d * PI / 180, u = V(Math.cos(t), Math.sin(t) * 0.55).normalize(), z = [22, -4, -30][k]; put(ctx.lathe([[0.1, 0], [10, 0], [10, 11], [11.5, 12], [11.5, 21], [8, 23], [7, 30], [0.1, 30]], { axis: u, at: [MC[0] + 70 * Math.cos(t), MC[1] + 70 * Math.sin(t), z], zone: "bolts", kind: "steel", segs: 6 * (L ? 2 : 4) })); });
  /* ears to the lower rail and the plates */
  SIDES.forEach(function (s) { [[575, 478], [632, 470], [512, 296]].forEach(function (m, i) { var t = Math.atan2(m[1] - MC[1], m[0] - MC[0]); put(flat(ctx, hull([[m[0], m[1], 11], [MC[0] + 74 * Math.cos(t), MC[1] + 74 * Math.sin(t), 14]]), 34, 49, s, ext(C, { bevel: 1.5 }))); }); });
});
add("motorCover", "ribbedAndCup", function (ctx, put) {
  var L = lite(ctx), C = { zone: "cover", kind: "plastic" }, H = { zone: "hub", kind: "plastic" }, i, a, x = MC[0], y = MC[1], sg = L ? 40 : 72;
  /* RIGHT: thick rim, dished face with thin ribs, plain hub with five bright bolts */
  put(ctx.lathe([[0, 0], [83, 0], [84.5, 2], [84.5, 25], [82, 27.5], [79, 27.5], [77, 25], [76, 21], [36, 24], [0, 24]], ext(C, { axis: "z", at: [x, y, 57], segs: sg, crease: 30 })));
  put(ctx.lathe([[0, 0], [33.5, 0], [33.5, 6], [31.5, 8], [0, 8]], ext(H, { axis: "z", at: [x, y, 80], segs: L ? 32 : 48 })));
  for (i = 0; i < 12; i++) { a = i / 12 * 2 * PI + 0.26; put(ctx.tube([[x + 32 * Math.cos(a), y + 32 * Math.sin(a), 81.4], [x + 77 * Math.cos(a), y + 77 * Math.sin(a), 78.6]], 1, ext(C, { rect: [3, 3, 0.6], up: [0, 0, 1] }))); }
  if (!L) put(ctx.lathe([[54, 0], [57, 0], [56.6, 1.8], [54.4, 1.8]], ext(C, { axis: "z", at: [x, y, 79.2], closed: true, segs: 60 })));
  for (i = 0; i < 5; i++) { a = i / 5 * 2 * PI + 0.98; put(ctx.bolt([x + 35.5 * Math.cos(a), y + 35.5 * Math.sin(a), 81], [0, 0, 1], 5, { head: "button" })); }
  /* LEFT: same rim, deep round cup set forward, fan of cooling ribs behind it */
  var N = [0, 0, -1], cx = 594, cy = 381;
  put(ctx.lathe([[0, 0], [83, 0], [84.5, 2], [84.5, 18], [81, 22], [74, 23], [0, 23]], ext(C, { axis: N, at: [x, y, -58], segs: sg, crease: 30 })));
  put(ctx.lathe([[0, 0], [48, 0], [48, 8], [45, 11], [33, 11], [31, 6], [0, 6]], ext(H, { axis: N, at: [cx, cy, -80.6], segs: L ? 36 : 60, crease: 25 })));
  put(ctx.lathe([[0, 0], [23, 0], [23, 2], [21, 3.4], [0, 3.4]], ext(C, { axis: N, at: [cx, cy, -86.4], segs: 32 })));
  for (i = 0; i < (L ? 7 : 13); i++) { a = lerp(100, 178, i / (L ? 6 : 12)) * PI / 180; put(ctx.tube([[x + 40 * Math.cos(a), y + 40 * Math.sin(a), -81.6], [x + 74 * Math.cos(a), y + 74 * Math.sin(a), -81.6]], 1, ext(C, { rect: [3, 2.4, 0.6], up: [0, 0, 1] }))); }
  [35, 95, 200, 300].forEach(function (d) { var t = d * PI / 180; put(ctx.bolt([x + 77 * Math.cos(t), y + 77 * Math.sin(t), -80.4], N, 5, { head: "button" })); });
});
/* belt (or the 420 chain kit) from the motor to the big wheel that shares the swingarm pivot. Hidden on the bike: guess */
add("primaryDrive", "belt", function (ctx, put, p) {
  var L = lite(ctx), chain = p.kind === "chain", R = chain ? 62 : (ctx.S.jackPulleyDia || 142) / 2, r = chain ? 21 : 22, z = 20, D = Math.hypot(PIV[0] - MC[0], PIV[1] - MC[1]), d = Math.atan2(PIV[1] - MC[1], PIV[0] - MC[0]), be = Math.acos((r - R) / D), i;
  var path = [], n = L ? 14 : 26; for (i = 0; i <= n; i++) { var a = lerp(d - be, d - be - (2 * PI - 2 * be), i / n); path.push([MC[0] + r * Math.cos(a), MC[1] + r * Math.sin(a), z]); }
  for (i = 0; i <= n; i++) { a = lerp(d + be, d - be, i / n); path.push([PIV[0] + R * Math.cos(a), PIV[1] + R * Math.sin(a), z]); }
  var W = { zone: "carrier", kind: "alloy" }, holes = [{ at: PIV, r: 10 }]; for (i = 0; i < 6; i++) holes.push({ at: [PIV[0] + R * 0.6 * Math.cos(i * PI / 3), PIV[1] + R * 0.6 * Math.sin(i * PI / 3)], r: R * 0.17 });
  function teeth(c, R, n, h) { var o = []; for (var i = 0; i < n * 4; i++) { var a = i / (n * 4) * 2 * PI, k = i % 4; o.push([c[0] + (R + (k < 2 ? h : 0)) * Math.cos(a), c[1] + (R + (k < 2 ? h : 0)) * Math.sin(a)]); } return o; }
  put(ctx.plate(circle(PIV[0], PIV[1], R - 3, L ? 40 : 72), chain ? 5 : 8, ext(W, { z: z, holes: holes, bevel: 1 })));
  put(ctx.plate(teeth(PIV, R - (chain ? 4 : 3), chain ? 30 : 56, chain ? 6 : 1.6), chain ? 5 : 18, ext(W, { z: z, bevel: 0.3, holes: [circle(PIV[0], PIV[1], R - 12, 40)] })));
  if (!chain) [z - 10, z + 8.6].forEach(function (q) { put(ring(ctx, PIV[0], PIV[1], q, q + 1.4, R - 12, R + 3.4, W)); });
  put(ctx.plate(teeth(MC, r - 2, chain ? 11 : 17, chain ? 5 : 1.6), chain ? 5 : 18, { z: z, bevel: 0.3, zone: "shaft", kind: "steel", holes: [{ at: MC, r: 9.2 }] }));
  put(ring(ctx, PIV[0], PIV[1], 10, 30, 8, 18, W), ctx.cyl([PIV[0], PIV[1], -61], [PIV[0], PIV[1], 42], 17, { zone: "shaft", kind: "steel" }));
  [-1, 1].forEach(function (s) { put(ring(ctx, PIV[0], PIV[1], s > 0 ? 31 : -60, s > 0 ? 41 : -50, 8.6, 17, { zone: "seal", kind: "rubber" })); });
  if (!chain) put(ctx.tube(path, 1, { zone: "belt", kind: "rubber", closed: true, spline: true, rect: [4, 17, 0.8], up: [0, 1, 0], step: L ? 14 : 8 }));
  else {
    var cv = new T.CatmullRomCurve3(path.map(function (q) { return V(q[0], q[1], q[2]); }), true, "centripetal"), len = cv.getLength(), N = Math.round(len / 12.7), M = [], m, G = ctx.geoOf.plate(hull([[-6.35, 0, 5], [6.35, 0, 5]], 10), 1.4, { bevel: 0 }), out = [], pin = [];
    cv.arcLengthDivisions = 400; cv.updateArcLengths();
    for (i = 0; i < N; i++) { var c = cv.getPointAt((i + 0.5) / N), t = cv.getTangentAt((i + 0.5) / N); [-1, 1].forEach(function (s) { m = new T.Matrix4().makeRotationZ(Math.atan2(t.y, t.x)); m.setPosition(c.x, c.y, z + s * (i % 2 ? 6.4 : 4.7)); out.push(m); }); var e = cv.getPointAt(i / N); m = new T.Matrix4(); m.setPosition(e.x, e.y, z); pin.push(m); }
    put(ctx.instances(G, out, { zone: "belt", kind: "steel" }), ctx.instances(ctx.geoOf.lathe([[0.1, -7.6], [2, -7.6], [2, -4], [4.1, -4], [4.1, 4], [2, 4], [2, 7.6], [0.1, 7.6]], { segs: 10 }), pin, { zone: "shaft", kind: "steel" }));
  }
});



/* ===================================================================== BATTERY, its arched cover and the controller */
add("battery", "slab", function (ctx, put) {
  var C = { zone: "case", kind: "plastic" }, L = lite(ctx), top = O(ctx, "arch");
  put(ctx.plate(round([[545, 505], [660, 505], [708, 566], [752, 662], [782, 742], [794, 820], [778, 836], [725, 846], [648, 830], [600, 814], [580, 796], [596, 750], [596, 704], [576, 632], [545, 566]], 8, L ? 2 : 4), 100, ext(C, { bevel: 4, crease: 50 })));
  /* flat raised panels in the window, split by upright grooves */
  var win = [[[552, 520], [588, 520], [622, 648], [606, 622], [570, 560]], [[593, 518], [646, 515], [672, 704], [664, 708], [626, 648]], [[651, 514], [664, 518], [700, 592], [724, 660], [728, 716], [677, 706]], [[706, 604], [724, 640], [772, 730], [768, 746], [733, 718], [729, 660]]];
  SIDES.forEach(function (s) {
    win.forEach(function (w, i) { put(flat(ctx, round(w, 4, 2), 48, i === 2 ? 55.5 : 54, s, { zone: i === 2 ? "face" : "case", kind: "plastic", bevel: 1.6, crease: 45 })); });
    /* ribbed shoulder that shows above the white panels */
    [[600, 640], [644, 684], [688, 728], [732, 776]].forEach(function (r, i) { var lo = i ? 772 : 780, a = [812, 824, 838, 832][i], b = [822, 836, 838, 820][i]; put(flat(ctx, round([[r[0], lo], [r[0], a], [r[1], b], [r[1], lo]], 3, 2), 48, 53.5, s, ext(C, { bevel: 1.5 }))); });
  });
  put(ctx.box([30, 14, 44], { r: 3, at: [690, 846, 18], zone: "ends", kind: "plastic" }), ctx.lathe([[0, 0], [15, 0], [15, 10], [12, 13], [0, 13]], { axis: [0, 1, 0], at: [664, 836, -26], zone: "ends", kind: "rubber", segs: 24 }));
});
/* arch over the battery with open sides and one red band */
add("batteryTray", "openArch", function (ctx, put) {
  var L = lite(ctx), tp = [[546, 813], [569, 836], [594, 856], [645, 871], [715, 890], [738, 893], [761, 890], [803, 875], [835, 861]], bt = [[561, 803], [578, 817], [605, 839], [645, 853], [712, 868], [738, 871], [757, 868], [795, 856], [826, 846]], W = [56, 57, 57, 57, 56, 55, 54, 48, 40];
  var S = cr(tp.map(function (t, i) { return [t[0], t[1], bt[i][0], bt[i][1], W[i]]; }), L ? 2 : 4);
  function sheet(Q, zone, up) {
    return ctx.loft(Q.map(function (q) {
      var R = [], w = q[4] + up, j; function m(t, z) { return [lerp(q[0], q[2], t), lerp(q[1], q[3], t) + up, z]; }
      R.push(m(1, w), m(0.7, w)); for (j = 0; j <= 4; j++) { var a = j / 4 * PI / 2; R.push(m(0.4 * (1 - Math.sin(a)) + 0.04, w - 12 * (1 - Math.cos(a)))); }
      R.push(m(0.01, w * 0.4), m(0, 0)); var l = R.length; for (j = l - 2; j >= 0; j--) R.push([R[j][0], R[j][1], -R[j][2]]); return R;
    }), { zone: zone, kind: "plastic", open: true, thickness: up ? 1.2 : 3, steps: 1, crease: 48 });
  }
  put(sheet(S, "cover", 0), sheet(S.filter(function (q) { return q[0] > 712 && q[0] < 764; }), "stripe", 0.9));
  SIDES.forEach(function (s) {
    put(ctx.bolt([806, 864, s * 48], [0, 0, s], 7, { head: "button", washer: true }), ctx.bolt([570, 824, s * 57], [0, 0, s], 5, { head: "button" }));
    put(ctx.box([5, 60, 22], { r: 2, at: [800, 780, s * 30], rot: [0, 0, 0.1], zone: "pads", kind: "rubber" }));
    put(flat(ctx, hull([[828, 854, 8], [848, 868, 9]]), 24, 30, s, { zone: "tray" }));
  });
  put(rod(ctx, 828, 854, -34, 34, 9, { zone: "tray", kind: "steel" }));
});
/* finned block hung in front of the forward bars; the fins bend like contour lines */
add("controller", "contour", function (ctx, put) {
  var L = lite(ctx), C = { zone: "case", kind: "alloy" }, a = 10 * PI / 180, c = [782, 590], H = 214, W = 104, D = 32, i;
  function q(f, u) { return [c[0] + f * Math.cos(a) + u * Math.sin(a), c[1] - f * Math.sin(a) + u * Math.cos(a)]; }
  function rect(f0, f1, u0, u1, r) { return round([q(f0, u0), q(f1, u0), q(f1, u1), q(f0, u1)], r, 3); }
  put(ctx.plate(rect(-D / 2, D / 2 - 12, -H / 2, H / 2, 4), W, ext(C, { bevel: 2 })));
  var n = L ? 9 : 15; for (i = 0; i < n; i++) { var z = lerp(-W / 2 + 4, W / 2 - 4, i / (n - 1)), k = z * 0.45, P = [[-H / 2 + 6, z], [-34, z], [-12, k], [30, k], [52, z], [H / 2 - 6, z]].map(function (e) { var r = q(D / 2 - 6, e[0]); return [r[0], r[1], e[1]]; }); put(ctx.tube(P, 1, ext(C, { bend: 8, rect: [15, 2.8, 0.8], up: [Math.cos(a), -Math.sin(a), 0] }))); }
  put(ctx.plate(rect(-D / 2 + 2, D / 2 - 4, H / 2 - 1, H / 2 + 5, 2), W - 8, { zone: "ends", kind: "alloy" }), ctx.plate(rect(-D / 2 + 2, D / 2 - 4, -H / 2 - 5, -H / 2 + 1, 2), W - 8, { zone: "ends", kind: "alloy" }));
  [-30, 0, 30].forEach(function (z) { var e = q(-6, -H / 2 - 4), f = q(-6, -H / 2 - 14); put(ctx.cyl([e[0], e[1], z], [f[0], f[1], z], 12, { zone: "lugs", kind: "copper" })); });
  [-24, 16].forEach(function (z) { var e = q(-4, H / 2 + 10); put(ctx.box([16, 14, 26], { r: 2.5, at: [e[0], e[1], z], rot: [0, 0, -a], zone: "plugs", kind: "plastic" })); });
  /* side brackets back to the bars */
  SIDES.forEach(function (s) {
    var b0 = q(-4, -22), b1 = [744, 585]; put(flat(ctx, hull([[b0[0], b0[1], 9], [b1[0], b1[1], 10]]), W / 2 - 1, W / 2 + 7, s, { zone: "bracket", bevel: 1.2 }), ctx.bolt([b0[0], b0[1], s * (W / 2 + 7)], [0, 0, s], 7, { head: "button", washer: true }));
    var t0 = q(-6, 84); put(flat(ctx, hull([[t0[0], t0[1], 8], [t0[0] - 6, t0[1] + 30, 8]]), W / 2 - 1, W / 2 + 6, s, { zone: "bracket", bevel: 1.2 }));
    put(flat(ctx, round([[666, 470], [690, 462], [748, 462], [764, 480], [756, 496], [742, 492], [736, 476], [676, 486]], 5, 2), 46, 54, s, { zone: "bracket", bevel: 1.2 }));
    [[676, 477], [700, 470]].forEach(function (b) { put(ctx.bolt([b[0], b[1], s * 54], [0, 0, s], 7, { head: "button", washer: true })); });
  });
});

/* ===================================================================== WIRING: orange motor and battery leads, black loom, horn */
add("wiring", "orangeLeads", function (ctx, put, p, g) {
  var L = lite(ctx);
  function run(P, d, zone) { return ctx.tube(P, d, { zone: zone, kind: "rubber", spline: true, segs: L ? 6 : 10, step: L ? 20 : 10 }); }
  [[19, 22, 30], [0, -4, 0], [-19, -30, -30]].forEach(function (q) { var t = q[0] * PI / 180, x = MC[0] + 98 * Math.cos(t), y = MC[1] + 82 * Math.sin(t); put(run([[x, y, q[1]], [x + 14, y + 2, q[1]], [702, 392 + q[0] * 0.5, lerp(q[1], q[2], 0.5)], [718, 420, q[2]], [732, 450, q[2]], [752, 468, q[2]]], 10, "power")); });
  put(run([[742, 846, 14], [768, 852, 16], [798, 838, 18], [812, 800, 18], [812, 752, 16], [806, 712, 16]], 10, "power"), run([[742, 846, -8], [768, 850, -10], [796, 834, -14], [806, 790, -22], [800, 716, -24]], 9, "ground"));
  put(ctx.box([26, 18, 20], { r: 3, at: [736, 847, 12], zone: "plugs", kind: "plastic" }), ctx.box([22, 16, 18], { r: 3, at: [738, 846, -9], zone: "plugs", kind: "plastic" }));
  put(run([[812, 706, -30], [832, 742, -22], [840, 776, -18], [846, 796, -16]], 9, "loom"));
  put(run([[806, 838, -30], [838, 892, -36], [864, 934, -38], [870, 962, -40]], 8, "loom"));
  var bars = ctx.group(run([[870, 962, -40], [872, 1000, -50], [886, 1034, -80], [896, 1052, -140]], 7, "loom"), run([[870, 962, -40], [866, 1006, -20], [872, 1034, 60], [880, 1052, 150], [882, 1056, 205]], 6, "loom"));
  bars.children.slice().forEach(function (m) { m.userData.steer = true; g.add(m); });
  /* horn under the neck */
  var h = [846, 744], ax = V(0.86, -0.5);
  put(ctx.lathe([[0, 0], [9, 0], [10, 7], [20, 9], [23, 11], [23, 15], [21, 17], [15, 17.5], [13, 15.5], [5, 15.5], [4, 18], [0, 18]], { axis: ax, at: [h[0] - 6, h[1], 0], zone: "horn", kind: "plastic", segs: L ? 24 : 40 }));
  put(ctx.tube([[h[0] - 7, h[1] + 2, 0], [848, 772, 0], [866, 800, 0], [886, 812, 0]], 1, { zone: "clips", kind: "steel", rect: [2.4, 15, 0.6], up: [1, 0, 0], bend: 14 }));
});
/* blue charge plug under the arch, reached from the left */
add("chargePort", "bluePlug", function (ctx, put) {
  put(ctx.box([30, 22, 18], { r: 3, at: [724, 846, -36], zone: "plate", kind: "plastic" }), ctx.lathe([[0, 0], [11, 0], [11, 7], [9, 9], [0, 9]], { axis: [0, 0, -1], at: [724, 847, -44], zone: "cap", kind: "plastic", segs: 24 }));
});

/* ===================================================================== PLASTICS */
add("sideShrouds", "arrow", function (ctx, put) {
  var L = lite(ctx), f = function (x) { return shroudZ(x); };
  SIDES.forEach(function (s) {
    put(skin(ctx, O(ctx, "shroudTop"), s, f, { zone: "panel", roll: 5 }), skin(ctx, O(ctx, "shroudLow"), s, function (x) { return f(x) - 1; }, { zone: "panel", roll: 4 }));
    put(skin(ctx, O(ctx, "shroudInset"), s, function (x) { return f(x) - 6; }, { zone: "inset", roll: 0, thickness: 2.4 }), skin(ctx, O(ctx, "shroudVent"), s, function (x) { return f(x) - 2.6; }, { zone: "inset", roll: 3, rollW: 6, thickness: 3 }));
    put(skin(ctx, O(ctx, "redStripe"), s, function (x, y) { return f(x) + 0.7; }, { zone: "stripe", roll: 0, thickness: 0.8, edge: L ? 24 : 12 }));
    /* stand-offs on the frame */
    [[700, 762], [860, 872]].forEach(function (q) { put(rod(ctx, q[0], q[1], s * (barZ(q[0]) - 3), s * (f(q[0]) - 2.6), 13, { zone: "inset", kind: "plastic" })); });
  });
});
add("sidePanels", "seatBase", function (ctx, put) {
  var L = lite(ctx), k = ctx.P.seatLock;
  SIDES.forEach(function (s) {
    put(flat(ctx, round(O(ctx, "seatBase"), 6, L ? 2 : 4), 57, 69, s, { zone: "side", kind: "plastic", bevel: 3, crease: 50 }));
    put(flat(ctx, round(O(ctx, "seatBaseInset"), 3, 2), 68.4, 70, s, { zone: "inset", kind: "plastic", bevel: 0.4 }));
    put(ctx.bolt([628, 762, s * 69], [0, 0, s], 7, { head: "button", washer: true }), rod(ctx, 594, 736, s * 60, s * 58, 18, { zone: "side", kind: "plastic" }));
  });
  put(ctx.lathe([[0, 0], [13, 0], [13, 2.5], [11.5, 4], [9.5, 4], [9, 2.6], [0, 2.6]], { axis: "z", at: [k[0], k[1], 68.6], zone: "lock", kind: "steel" }), ctx.box([1.8, 9, 0.6], { r: 0, at: [k[0], k[1], 71.4], rot: [0, 0, 0.3], zone: "slot", kind: "black" }));
  put(rod(ctx, 574, 752, -58, 58, 9, { zone: "side", kind: "plastic" }), rod(ctx, 534, 768, -58, 58, 9, { zone: "side", kind: "plastic" }));
});
add("tail", "whiteTip", function (ctx, put) {
  var L = lite(ctx), S = [[31, 893, 12, 2], [42, 895, 27, 3.5], [70, 889.5, 37, 5], [100, 883, 44, 8], [113, 878, 48, 13], [124, 866, 50, 14], [140, 853, 51, 9], [157, 846, 49, 4]];
  put(ctx.loft(cr(S, L ? 2 : 4).map(function (q) { var c = q[3], w = q[2], y = q[1]; return [[q[0], y - c, w], [q[0], y - c * 0.35, w], [q[0], y, w - Math.min(4, w * 0.3)], [q[0], y + 1, w * 0.5], [q[0], y + 1.6, 0], [q[0], y + 1, -w * 0.5], [q[0], y, -w + Math.min(4, w * 0.3)], [q[0], y - c * 0.35, -w], [q[0], y - c, -w]]; }), { zone: "tail", kind: "plastic", open: true, thickness: 3, steps: 1, crease: 42 }));
  put(ctx.box([64, 6, 62], { r: 2, at: [128, 846, 0], rot: [0, 0, -0.42], zone: "insert", kind: "plastic" }));
  SIDES.forEach(function (s) { put(ctx.bolt([118, 847, s * 20], [-0.4, -1, 0], 5, { head: "button" })); });
});
/* short mudguard on the swingarm, plus the thin strips that arch past the shock */
add("rearFender", "stub", function (ctx, put) {
  var L = lite(ctx), F = { zone: "fender", kind: "plastic" }, S = [[146, 616, 30, 3], [180, 602, 40, 10], [218, 577, 43, 14], [247, 549, 43, 15], [261, 532, 42, 13], [272, 506, 40, 6]];
  put(ctx.loft(cr(S, L ? 2 : 4).map(function (q) { var d = q[3], w = q[2]; return [[q[0] - d * 0.8, q[1] - d, w], [q[0] - d * 0.2, q[1] - d * 0.3, w], [q[0], q[1], w * 0.82], [q[0] + 2, q[1] + 1.5, w * 0.3], [q[0] + 2, q[1] + 1.5, -w * 0.3], [q[0], q[1], -w * 0.82], [q[0] - d * 0.2, q[1] - d * 0.3, -w], [q[0] - d * 0.8, q[1] - d, -w]]; }), ext(F, { open: true, thickness: 3, steps: 1, crease: 45 })));
  put(ctx.box([28, 14, 72], { r: 3, at: [281, 501, 0], rot: [0, 0, -0.5], zone: "fender", kind: "plastic" }));
  SIDES.forEach(function (s) {
    put(ctx.tube([[276, 507], [316, 526], [369, 537], [433, 537], [480, 524]].map(function (q) { return [q[0], q[1], s * 53]; }), 1, ext(F, { spline: true, rect: [3, 13, 1], up: [0, 1, 0], step: L ? 26 : 12 })));
    put(ctx.bolt([282, 508, s * 28], [0, 1, 0], 5, { head: "button" }), ctx.box([14, 8, 20], { r: 2, at: [274, 505, s * 44], zone: "fender", kind: "plastic" }));
  });
});

/* ===================================================================== FRONT END */
/* two round lamps, one above the other, between slotted side plates */
add("headlight", "stacked", function (ctx, put) {
  var L = lite(ctx), P = [ctx.P.headlightCentre, ctx.P.headlightLower], B = { zone: "bracket", kind: "steel" }, h = ctx.head, off = ctx.S.steerToForkOffset, zz = ctx.S.forkSpacing / 2, R = legR(ctx);
  P.forEach(function (c, i) {
    var at = [c[0] - 28, c[1], 0], H = { zone: "housing", kind: "alloy", axis: "x", at: at, segs: L ? 28 : 48 };
    var pr = [[0, 0], [17, 0], [19, 2]], n = 4, k; for (k = 0; k < n; k++) pr.push([20, 4 + k * 5], [26, 4.6 + k * 5], [26, 6.8 + k * 5], [20, 7.4 + k * 5]); pr.push([27, 25], [29, 28], [29, 46], [27, 48], [25.5, 48], [25.5, 42], [0, 42]);
    put(ctx.lathe(pr, ext(H, { crease: 30 })));
    put(ctx.lathe([[0, 0], [8, 0.4], [16, 2.6], [22, 6], [22, 7], [15.6, 3.8], [8, 1.6], [0, 1.2]], { axis: "x", at: [c[0] + 12, c[1], 0], zone: "reflector", kind: "steel", segs: 32 }));
    put(ctx.box([3, 14, 30], { r: 4, at: [c[0] + 15.5, c[1] + 2, 0], zone: "lamp", kind: "lamp" }), ctx.lathe([[0, 0], [25.4, 0], [25, 1.2], [14, 3], [0, 3.6]], { axis: "x", at: [c[0] + 17.5, c[1], 0], zone: "lens", kind: "glass", segs: 32 }));
    if (i) put(ctx.sphere(8, { at: [c[0] + 17, c[1] - 14, 0], segs: 12, zone: "lamp", kind: "lamp" }));
  });
  SIDES.forEach(function (s) {
    put(flat(ctx, round([[934, 988], [960, 990], [984, 970], [1002, 938], [1026, 902], [1020, 852], [1008, 838], [992, 846], [984, 884], [966, 926], [944, 950]], 7, 3), 30, 34.5, s, ext(B, { bevel: 0.8, holes: [round([[1002, 890], [1010, 872], [1006, 858], [998, 868]], 3, 2)] })));
    [[982, 962, 0], [996, 962, 0], [1010, 896, 1], [1024, 896, 1]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 34.5], [0, 0, s], 6, { head: "button" }), rod(ctx, q[0], q[1], s * 20, s * 31, 8, B)); });
    /* rubber-lined straps round the fork tubes */
    [66, -10].slice(0, 1).forEach(function (u) { var o = h.origin.clone().addScaledVector(h.dir, u), f = V(h.dir.y, -h.dir.x), c = o.addScaledVector(f, off); c.z = s * zz;
      put(ctx.lathe([[R, 0], [R + 3.7, 0], [R + 3.7, 24], [R, 24]], { axis: h.dir, at: c, closed: true, zone: "strap", kind: "rubber", segs: 32 })); var m = c.clone().addScaledVector(h.dir, 12); put(ctx.box([16, 18, 26], { r: 3, at: [m.x + 14, m.y + 4, s * 44], zone: "strap", kind: "rubber" })); });
  });
});
/* round amber reflectors in black clamps on both fork legs */
add("reflectors", "forkRound", function (ctx, put, p, g) {
  var h = ctx.head, off = ctx.S.steerToForkOffset, zz = ctx.S.forkSpacing / 2, f = V(h.dir.y, -h.dir.x), R = legR(ctx);
  SIDES.forEach(function (s) {
    var c = h.origin.clone().addScaledVector(h.dir, -66).addScaledVector(f, off); c.z = s * zz;
    put(ctx.lathe([[R, 0], [R + 4.7, 0], [R + 5.7, 1.5], [R + 5.7, 30.5], [R + 4.7, 32], [R, 32]], { axis: h.dir, at: c, closed: true, zone: "clamp", kind: "plastic", segs: 32 }));
    var m = c.clone().addScaledVector(h.dir, 16), n = [0, 0, s];
    put(ctx.lathe([[0, 0], [14, 0], [25, 8], [28, 9], [28, 14], [26, 16], [25, 15], [0, 15]], { axis: n, at: [m.x, m.y, s * (zz + R - 1.3)], zone: "clamp", kind: "plastic", segs: 40 }), ctx.lathe([[0, 0], [25, 0], [25, 1.6], [23, 2.6], [0, 3]], { axis: n, at: [m.x, m.y, s * (zz + R + 13.3)], zone: "lens", kind: "plastic", segs: 40 }));
  });
  g.children.forEach(function (m) { m.userData.steer = true; });
});
/* white shells on the front and outside of the lower legs, one slanted red band */
add("forkGuards", "bandedShell", function (ctx, put) {
  var h = ctx.head, off = ctx.S.steerToForkOffset, f = [h.dir.y, -h.dir.x], zz = ctx.S.forkSpacing / 2, L = lite(ctx), a = ctx.P.frontAxle, bot = (a[0] - h.origin.x) * h.dir.x + (a[1] - h.origin.y) * h.dir.y + 36, top = -312, n = L ? 8 : 16;
  function P(s, g, u, R) { var c = off + Math.cos(g) * R; return [h.origin.x + h.dir.x * u + f[0] * c, h.origin.y + h.dir.y * u + f[1] * c, s * (zz + Math.sin(g) * R)]; }
  function shell(s, u0, u1, R, th, zone, slant) { put(ctx.loft([0, 0.15, 0.4, 0.7, 0.92, 1].map(function (t) { var u = lerp(u0, u1, t), o = []; for (var i = 0; i <= n; i++) { var v = i / n, k = zone === "guard" ? (t === 1 ? 0.62 : t > 0.9 ? 0.86 : t === 0 ? 0.9 : 1) : 1, g = lerp(-48, 96, v) * k * PI / 180; o.push(P(s, g, u + slant * (v - 0.35), R)); } return o; }), { open: true, thickness: th, steps: L ? 1 : 2, zone: zone, kind: "plastic" })); }
  SIDES.forEach(function (s) {
    shell(s, bot, top, 32, 3, "guard", 0); shell(s, lerp(bot, top, 0.44), lerp(bot, top, 0.64), 32.8, 0.8, "band", -20);
    [62, 8].forEach(function (d) { var g = d * PI / 180, w = P(s, g, bot + 12, 32), q = P(s, g, bot + 12, 19), e = [w[0] - q[0], w[1] - q[1], w[2] - q[2]]; put(ctx.bolt(w, e, 5, { head: "button" }), ctx.cyl(q, P(s, g, bot + 12, 30), 9, { zone: "guard", kind: "plastic" })); });
  });
});
/* high front fender and the separate tongue behind the fork */
add("frontFender", "bladeAndTongue", function (ctx, put) {
  var L = lite(ctx), S = { zone: "fender", kind: "plastic" };
  function sheet(P, prof, o) { return ctx.loft(cr(P, L ? 2 : 4).map(function (q) { return prof.map(function (k) { return [q[0] + q[3] * k[0], q[1] + q[4] * k[0], q[2] * k[1]]; }); }), ext(S, ext({ open: true, thickness: 3, steps: 1, crease: 40 }, o))); }
  var C = [[1, 1], [0.6, 0.98], [0.22, 0.86], [0.06, 0.66], [0, 0.42], [0.05, 0.36], [0.05, 0], [0.05, -0.36], [0, -0.42], [0.06, -0.66], [0.22, -0.86], [0.6, -0.98], [1, -1]];
  put(sheet([[1026, 824, 44, 0, -47], [1050, 826, 50, 0, -44], [1090, 824, 56, 0, -34], [1150, 820.5, 61, 0, -24], [1200, 816, 62, 0, -19], [1245, 806, 60, 0, -22], [1285, 793, 52, 0, -17], [1316, 781, 38, 0, -8], [1332, 774, 18, 0, -3]], C));
  put(sheet([[992, 772, 34, 6, -20], [966, 763, 42, 14, -24], [941, 750, 45, 18, -24], [912, 725, 44, 20, -20], [884, 695, 38, 16, -13], [868, 668, 29, 9, -6], [861, 652, 17, 4, -2]], C));
  /* black mount under the lower clamp */
  put(ctx.loft([[1062, 806, 788, 40], [1034, 808, 776, 40], [1002, 796, 766, 34], [976, 784, 760, 30]].map(function (q) { return [[q[0], q[1], -q[3]], [q[0], q[1], q[3]], [q[0], q[2], q[3] * 0.8], [q[0], q[2], -q[3] * 0.8]]; }), { steps: 1, crease: 25, zone: "spacers", kind: "plastic" }));
  SIDES.forEach(function (s) { [[1000, 765], [1026, 773]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 16], [0.2, -1, 0], 6, { head: "button", zone: "hardware" })); }); });
});

/* ===================================================================== FASTENERS */
add("fasteners", "set", function (ctx, put, p) {
  var h = p.head || "button", has = function (s) { return !ctx.partParams(s).none; }, B = { zone: "bolts", kind: "steel" };
  put(rod(ctx, PIV[0], PIV[1], 41, 86, 16.5, B), rod(ctx, PIV[0], PIV[1], -86, -60, 16.5, B));
  SIDES.forEach(function (s) {
    var D = [0, 0, s];
    put(ctx.lathe([[0, 0], [21, 0], [22, 1.5], [22, 6], [19, 9], [0, 9]], { axis: D, at: [PIV[0], PIV[1], s * 84.2], zone: "caps", kind: "plastic", segs: 32 }));
    put(ctx.bolt([TOP[0], TOP[1], s * 23.5], D, 10, { head: h, washer: true, nut: s < 0 }), ctx.bolt([LA[0], LA[1], s * 60], D, 11, { head: h, washer: true }), ctx.bolt([TIE[0], TIE[1], s * 60], D, 9, { head: h }));
    if (has("subframe")) [SUBU, SUBL].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * subZ(q[0], q[1])], D, 9, { head: h, washer: true })); });
    put(ctx.bolt([522, 288, s * 84], D, 8, { head: h, washer: true }));
  });
  put(rod(ctx, TOP[0], TOP[1], -23.5, 23.5, 10, B), rod(ctx, LA[0], LA[1], -60, 60, 10, B), rod(ctx, TIE[0], TIE[1], -60, 60, 10, B));
});
BP.deps.fasteners = (BP.deps.fasteners || []).concat(["subframe"].filter(function (s) { return (BP.deps.fasteners || []).indexOf(s) < 0; }));
})();
