/* Sur-Ron Hyper Bee 14/12: the shapes only this bike has. Families are "surron-hyper-bee:<name>".
   Outlines come from square right side studio photos (geometry.json), widths from the maker's front photo. Millimetres, bike axes.
   RIGHT (+z): chain, both sprockets, chain guard. LEFT (-z): both discs, stand. The motor lies lengthwise. Hidden parts are marked "guess". */
(function () {
"use strict";
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, ID = "surron-hyper-bee:", SIDES = [1, -1];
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
/* outline moved inwards by d */
function inset(P, d) {
  var N = P.length, a = 0, i; for (i = 0; i < N; i++) { var q = P[(i + 1) % N]; a += P[i][0] * q[1] - q[0] * P[i][1]; } var g = a > 0 ? 1 : -1;
  var O = P.map(function (p, i) { var u = P[(i + N - 1) % N], v = P[(i + 1) % N], x = v[0] - u[0], y = v[1] - u[1], l = Math.hypot(x, y) || 1; return [p[0] - y / l * d * g, p[1] + x / l * d * g]; });
  return O.filter(function (p) { return P.every(function (a, i) { var b = P[(i + 1) % N], x = b[0] - a[0], y = b[1] - a[1], t = clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1), 0, 1); return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t) > d * 0.93; }); });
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

/* fork frame for the front plate: x forward of the steering axis, y up along it */
function steer(ctx) { var o = ctx.head.origin, u = ctx.head.dir, f = V(u.y, -u.x); return { p: function (x, y, z) { return [o.x + f.x * x + u.x * y, o.y + f.y * x + u.y * y, z || 0]; }, u: u, f: f }; }

var PIV = [405, 320], MA = 337;                    // swingarm pivot, height of the motor's axis
function tube(ctx, P, d, s, o) { return ctx.tube(mz(P, s), d, ext({ spline: true, segs: lite(ctx) ? 10 : 16, step: lite(ctx) ? 30 : 14 }, o)); }
/* sheet through rows [[x, y, z]...]; both sides when mirrored */
function sheet(ctx, rows, o) { return ctx.loft(rows, ext({ open: true, thickness: 2.6, steps: 1, crease: 34 }, o)); }
function smoothRows(rows, k) { var n = rows[0].length, F = cr(rows.map(function (r) { return r.reduce(function (a, q) { return a.concat(q); }, []); }), k); return F.map(function (f) { var o = []; for (var i = 0; i < n; i++) o.push(f.slice(i * 3, i * 3 + 3)); return o; }); }

/* ===================================================================== FRAME: tubes from the head, forged upright each side, open cradle under the motor */
var UPR = [[424, 536], [440, 545], [478, 546], [497, 538], [502, 522], [492, 507], [474, 490], [463, 468], [452, 425], [441, 372], [434, 344], [436, 322], [434, 300], [446, 280], [470, 262], [480, 250], [474, 241], [452, 240], [438, 252], [420, 274], [404, 290], [386, 296], [377, 308], [377, 332], [388, 350], [398, 372], [412, 424], [424, 476], [428, 500], [422, 520]];
add("frame", "cradle", function (ctx, put) {
  var F = { zone: "frame" }, L = lite(ctx), hb = ctx.P.headBottom, len = Math.hypot(ctx.P.headTop[0] - hb[0], ctx.P.headTop[1] - hb[1]);
  put(ctx.lathe([[17, 0], [25, 0], [26, 1.5], [26, 14], [23, 18], [23, len - 18], [26, len - 14], [26, len - 1.5], [25, len], [17, len]], ext(F, { axis: ctx.head.dir, at: hb, closed: true, segs: 36 })));
  SIDES.forEach(function (s) {
    /* top tube: head to upright, kinked over the battery */
    put(tube(ctx, [[738, 700, 14], [716, 690, 26], [668, 660, 50], [604, 612, 66], [540, 566, 70], [482, 531, 73]], 32, s, F));
    /* down tube and cradle */
    put(tube(ctx, [[762, 646, 12], [740, 612, 26], [700, 540, 48], [664, 462, 56], [638, 400, 59], [614, 332, 61], [596, 286, 62], [566, 261, 62], [520, 256, 62], [462, 256, 66]], 24, s, F));
    put(tube(ctx, [[708, 556, 44], [660, 566, 52], [596, 604, 64]], 18, s, F));
    /* forged upright with a round eye at the pivot */
    put(flat(ctx, cr(UPR, L ? 2 : 4, true), 73, 85, s, ext(F, { bevel: 3.5, crease: 50, holes: [{ at: PIV, r: 9 }] })));
    var rib = [[446, 528], [474, 528], [478, 518], [456, 492], [446, 462], [436, 416], [426, 374], [414, 364], [418, 392], [430, 444], [438, 488], [436, 512]];
    put(flat(ctx, cr(rib, L ? 2 : 3, true), 84.4, 86.4, s, ext(F, { bevel: 1.2 })));
    put(ring(ctx, PIV[0], PIV[1], s > 0 ? 84 : -88, s > 0 ? 88 : -84, 9, 26, F), ring(ctx, PIV[0], PIV[1], s > 0 ? 72 : -74, s > 0 ? 74 : -72, 9, 22, F));
    /* inner web behind the upright */
    put(flat(ctx, round([[432, 526], [480, 534], [482, 520], [452, 480], [438, 430], [424, 372], [408, 372], [418, 430], [430, 486]], 6, 3), 60, 74, s, ext(F, { bevel: 2 })));
    /* lugs: shock plate, seat strut, engine mount, foot of the cradle, peg bracket */
    put(flat(ctx, hull([[398, 464, 10], [418, 456, 12]]), 60, 72, s, ext(F, { bevel: 2 })));
    put(flat(ctx, hull([[452, 404, 9], [478, 398, 10]]), 62, 72, s, ext(F, { bevel: 1.5 })), ctx.bolt([480, 398, s * 72], [0, 0, s], 7, { head: "button", washer: true }));
    put(ctx.weld([738, 700, s * 14], [-0.7, -0.32, s * 0.4], 32, F), ctx.weld([762, 646, s * 12], [-0.5, -0.8, s * 0.3], 24, F));
    put(ctx.bolt([462, 256, s * 85], [0, 0, s], 8, { head: "button", washer: true }), ctx.bolt([640, 404, s * 72], [0, 0, s], 6, { head: "button" }));
    put(ctx.cyl([PIV[0], PIV[1], s * 40], [PIV[0], PIV[1], s * 88], 17.6, { zone: "bare", kind: "steel" }), ctx.lathe([[0, 0], [15, 0], [15, 2], [12, 4.5], [7, 5], [6.4, 2.6], [0, 2.6]], { axis: [0, 0, s], at: [PIV[0], PIV[1], s * 87.8], zone: "bare", kind: "steel" }));
  });
  /* cross tubes: seat, shock, battery stop, bottom */
  put(ctx.cyl([468, 524, -74], [468, 524, 74], 28, F), ctx.cyl([452, 262, -74], [452, 262, 74], 18, F), ctx.cyl([664, 470, -56], [664, 470, 56], 16, F), ctx.cyl([600, 607, -64], [600, 607, 64], 16, F));
  put(ctx.box([46, 40, 34], ext(F, { r: 6, at: [734, 672, 0], rot: [0, 0, 0.42] })));
});

/* ===================================================================== SUBFRAME: thin tubes under the seat and a strut each side */
add("subframe", "tubes", function (ctx, put) {
  var S = { zone: "subframe" };
  SIDES.forEach(function (s) {
    put(tube(ctx, [[452, 538, 64], [400, 560, 60], [300, 598, 52], [200, 634, 42], [140, 656, 32]], 18, s, S));
    put(tube(ctx, [[408, 460, 63], [360, 506, 60], [304, 552, 55], [252, 596, 48], [200, 628, 42]], 17, s, S));
    put(ctx.lathe([[0, 0], [9, 0], [9, 13], [0, 13]], ext(S, { axis: "z", at: [406, 460, s > 0 ? 58 : -71] })), ctx.bolt([406, 460, s * 71], [0, 0, s], 7, { head: "button" }));
    /* shock plate: shaped alloy lug with the two height holes */
    put(flat(ctx, hull([[408, 512, 12], [424, 524, 11], [440, 538, 10], [418, 470, 9]]), 17, 23, s, { zone: "plate", kind: "alloy", bevel: 1.2, holes: [{ at: [405, 512], r: 5.2 }, { at: [414, 489], r: 4 }] }));
    [[414, 489], [437, 536]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 23], [0, 0, s], 7, { washer: true })); });
  });
  put(ctx.cyl([144, 654, -31], [144, 654, 31], 14, S), ctx.cyl([304, 596, -52], [304, 596, 52], 12, S), ctx.cyl([437, 536, -52], [437, 536, 52], 14, S));
  put(ctx.box([26, 4, 58], ext(S, { r: 1.5, at: [150, 663, 0], rot: [0, 0, -0.35] })));
});

/* ===================================================================== SWINGARM: straight pressed arm with one three-cornered window near the pivot */
var ARM = [[-30, 234], [-34, 214], [-26, 205], [30, 205], [60, 208], [137, 233], [222, 253], [288, 271], [350, 288], [382, 296], [402, 300], [420, 308], [424, 322], [416, 334], [398, 339], [372, 334], [310, 330], [262, 327], [244, 322], [200, 296], [150, 270], [90, 246], [40, 236]];
add("swingarm", "wedge", function (ctx, put) {
  var A = { zone: "arm" }, L = lite(ctx), k = L ? 2 : 4, zi = function (x) { return tab([[-60, 60], [240, 58], [330, 55], [500, 55]], x); }, zo = function (x) { return tab([[-60, 82], [250, 82], [340, 76], [385, 70], [500, 70]], x); };
  var out = cr(ARM, k, true), W = cr([[222, 285], [240, 300], [258, 309], [296, 310], [306, 305], [294, 297], [262, 288], [232, 280]], k, true), slot = round([[-22, 214], [22, 214], [22, 230], [-22, 230]], 7, 4);
  SIDES.forEach(function (s) {
    put(warp(ctx, out, zi, zo, s, ext(A, { bevel: 0.16, holes: [W, slot, { at: PIV, r: 12 }] })));
    /* raised face with a crisp upper ridge */
    var face = cr([[34, 214], [62, 214], [140, 238], [230, 259], [300, 279], [352, 294], [350, 300], [312, 297], [262, 282], [226, 276], [214, 284], [232, 304], [256, 317], [250, 319], [204, 290], [152, 264], [92, 240], [44, 230]], k, true);
    put(warp(ctx, face, function (x) { return zo(x) - 1.5; }, function (x) { return zo(x) + 2; }, s, ext(A, { bevel: 0.5 })));
    put(ctx.tube(cr([[214, 284, 82], [236, 306, 82], [258, 316, 82], [300, 317, 80], [318, 306, 79], [298, 290, 80], [262, 281, 82], [228, 273, 82]], k, true).map(function (q) { return [q[0], q[1], s * q[2]]; }), 3, ext(A, { closed: true, segs: 8 })));
    put(ring(ctx, PIV[0], PIV[1], s > 0 ? 58.5 : -72, s > 0 ? 72 : -58.5, 9.4, 19, A));
  });
  /* bridge ahead of the wheel, lug for the shock */
  put(ctx.loft([[-62, 1], [-50, 0.9], [-24, 0.78], [24, 0.78], [50, 0.9], [62, 1]].map(function (q) { return round([[252, 276], [284, 280], [300, 300], [296, 324], [262, 322], [248, 306]], 8, L ? 2 : 4).map(function (p) { return [276 + (p[0] - 276) * q[1], 302 + (p[1] - 302) * q[1], q[0]]; }); }), ext(A, { steps: 1, crease: 45 })));
  SIDES.forEach(function (s) { put(flat(ctx, hull([[243, 352, 11], [262, 316, 15]]), 17.2, 24, s, ext(A, { bevel: 1.5, holes: [{ at: [243, 352], r: 5.2 }] })), ctx.bolt([243, 352, s * 24], [0, 0, s], 9, { nut: s < 0, washer: true })); });
  put(ctx.cyl([243, 352, -21], [243, 352, 21], 10, { zone: "bare", kind: "steel" }));
  /* rubber runner for the chain */
  put(ctx.tube([[392, 341, 63], [350, 335.5, 63], [300, 331.5, 64], [262, 329, 64]], 1, { zone: "slider", kind: "rubber", spline: true, rect: [3.4, 8, 1.4], up: [0, 1, 0], step: 16 }));
});
add("axleBlocks", "cast", function (ctx, put) {
  var B = { zone: "block", kind: "alloy" }, b = { zone: "bare", kind: "steel" };
  SIDES.forEach(function (s) {
    put(flat(ctx, round([[-26, 211, 5], [14, 209, 5], [30, 216, 6], [30, 228, 6], [14, 236, 5], [-22, 234, 5]], 5, 3), 82, 87, s, ext(B, { bevel: 1.6, holes: [{ at: [0, 222], r: 6.2 }] })), flat(ctx, round([[-14, 215], [14, 215], [14, 229], [-14, 229]], 1.5, 2), 60, 83, s, ext(B, { bevel: 0.3, holes: [{ at: [0, 222], r: 6.2 }] })));
    put(ctx.cyl([28, 222, s * 78], [50, 226, s * 78], 6, ext(b, { segs: 12 })), ctx.bolt([48, 225.6, s * 78], [1, 0.18, 0], 6, { zone: "bare" }));
  });
});

/* ===================================================================== CHAIN GUARD: long upper blade, slotted lower guide */
add("chainGuard", "blades", function (ctx, put) {
  var P = { zone: "guard", kind: "plastic" }, L = lite(ctx), k = L ? 2 : 4;
  var up = round([[-83, 311, 2], [-60, 317, 10], [-33, 322, 10], [90, 333, 30], [206, 345, 8], [244, 340, 6], [250, 328, 5], [214, 316, 8], [150, 307, 20], [82, 299, 8], [70, 288, 6], [72, 268, 6], [44, 250, 5], [34, 256, 6], [14, 288, 14], [-24, 304, 20]], 6, k);
  put(flat(ctx, up, 84.4, 87.4, 1, ext(P, { bevel: 0.8, holes: [round([[84, 304], [150, 313], [146, 318], [92, 314]], 3, 2)] })));
  put(ctx.tube([[-40, 319, 74], [90, 331, 74], [204, 342, 74]], 1, ext(P, { spline: true, rect: [3, 24, 1.2], up: [0, 1, 0], step: 30 })));
  put(ctx.bolt([232, 334, 87.4], [0, 0, 1], 7, { head: "button", washer: true }), ctx.bolt([54, 262, 87.4], [0, 0, 1], 6, { head: "button" }), ctx.cyl([54, 262, 80], [54, 262, 85], 10, P), ctx.cyl([232, 334, 74], [232, 334, 85], 11, P));
  var lo = round([[24, 136, 4], [62, 133, 8], [84, 146, 10], [142, 198, 6], [156, 224, 5], [120, 212, 6], [80, 205, 6], [62, 190, 8], [58, 172, 8], [32, 158, 8]], 6, k), H = [[[84, 158], [94, 164], [122, 204], [112, 201]], [[100, 168], [111, 176], [134, 204], [128, 206]], [[66, 150], [80, 156], [100, 190], [88, 186]]].map(function (h) { return round(h, 2.5, 2); });
  put(flat(ctx, lo, 58, 61, 1, ext(P, { bevel: 0.8, holes: H })), flat(ctx, lo, 37, 40, 1, ext(P, { bevel: 0.8 })));
  [[70, 192], [136, 208]].forEach(function (q) { put(ctx.bolt([q[0], q[1], 61], [0, 0, 1], 6, { head: "button" }), ctx.cyl([q[0], q[1], 39], [q[0], q[1], 60], 9, P)); });
  put(ctx.box([12, 30, 5], ext(P, { r: 2, at: [136, 222, 62.5], rot: [0, 0, 0.3] })), ctx.box([12, 28, 5], ext(P, { r: 2, at: [70, 205, 62.5] })));
});

/* ===================================================================== SKID GUARD: open truss each side and a slotted plate under the motor */
add("skidPlate", "truss", function (ctx, put) {
  var P = { zone: "plate", kind: "plastic" }, L = lite(ctx), k = L ? 2 : 4;
  var o = round([[648, 412, 5], [664, 404, 6], [668, 356, 8], [640, 316, 10], [598, 256, 14], [572, 236, 10], [452, 235, 5], [452, 246, 5], [566, 248, 10], [590, 268, 12], [612, 330, 14], [634, 392, 8]], 6, k);
  var w1 = round([[642, 388], [658, 392], [660, 360], [648, 344], [632, 352]], 4, 3), w2 = round([[628, 340], [642, 332], [606, 280], [598, 276]], 4, 3);
  SIDES.forEach(function (s) {
    put(flat(ctx, o, 75, 80, s, ext(P, { bevel: 1.6, holes: [w1, w2] })));
    put(flat(ctx, round([[596, 420, 6], [650, 412, 6], [650, 402, 6], [600, 408, 6]], 4, 3), 75, 80, s, ext(P, { bevel: 1.4 })), ctx.bolt([604, 414, s * 80], [0, 0, s], 6, { head: "button" }), ctx.bolt([652, 404, s * 80], [0, 0, s], 6, { head: "button", washer: true }), ctx.bolt([468, 241, s * 80], [0, 0, s], 6, { head: "button" }));
    put(ctx.cyl([604, 414, s * 60], [604, 414, s * 77], 10, P), ctx.cyl([652, 404, s * 58], [652, 404, s * 77], 10, P));
  });
  var c = [[668, 368], [660, 340], [640, 308], [614, 268], [598, 248], [574, 236], [540, 233], [456, 233]], R = cr(c.map(function (q) { return q.concat([0]); }), k);
  put(ctx.loft(R.map(function (q) { return [[q[0] - 4, q[1] + 5, 77], [q[0], q[1], 73], [q[0] + 1, q[1] - 0.5, 40], [q[0] + 1, q[1] - 0.5, -40], [q[0], q[1], -73], [q[0] - 4, q[1] + 5, -77]]; }), ext(P, { open: true, thickness: 3.6, steps: 1, crease: 40 })));
  /* three cooling slots a side on the slope, long ribs under the belly */
  [[645.5, 319], [632, 298.5], [619, 278.5]].forEach(function (q) { SIDES.forEach(function (s) { put(ctx.box([12, 1.6, 40], { r: 0.6, at: [q[0], q[1], s * 30], rot: [0, 0, 1.0], zone: "vents", kind: "black" })); }); });
  [-48, -24, 0, 24, 48].forEach(function (z) { put(ctx.box([94, 3, 6], ext(P, { r: 1.2, at: [514, 231.4, z] }))); });
});

/* ===================================================================== MOTOR: lies lengthwise, two ribbed black bells and a ring of bronze fins */
add("motor", "longways", function (ctx, put) {
  var L = lite(ctx), C = { zone: "case", kind: "alloy" }, K = { zone: "caps", kind: "alloy" }, at = [0, MA, 0], n = L ? 32 : 48, i;
  put(ctx.lathe([[0, 470], [46, 470], [54, 474], [57, 480], [57, 492], [62, 494], [62, 500], [55, 501], [55, 553], [62, 554], [62, 561], [57, 563], [56, 578], [50, 586], [30, 590], [28, 594], [0, 594]], ext(K, { axis: [1, 0, 0], at: at, segs: L ? 36 : 60 })));
  /* fins run along the motor */
  var G = ctx.geoOf.box([52, 11, 2.6], { r: 0.6 }), M = []; for (i = 0; i < n; i++) { var a = i / n * 2 * PI, m = new T.Matrix4().makeRotationX(a); m.setPosition(527, MA + 60.5 * Math.cos(a), 60.5 * Math.sin(a)); M.push(m); }
  put(ctx.instances(G, M, C));
  put(ctx.lathe([[55, 500], [58, 500], [58, 554], [55, 554]], ext(C, { axis: [1, 0, 0], at: at, closed: true, segs: L ? 36 : 60 })));
  /* ribs on the bells */
  var R = ctx.geoOf.box([17, 7, 3], { r: 0.8 }), Q = []; for (i = 0; i < (L ? 20 : 30); i++) { a = i / (L ? 20 : 30) * 2 * PI; [484, 572].forEach(function (x) { m = new T.Matrix4().makeRotationX(a); m.setPosition(x, MA + 57 * Math.cos(a), 57 * Math.sin(a)); Q.push(m); }); }
  put(ctx.instances(R, Q, K));
  for (i = 0; i < 6; i++) { a = i / 6 * 2 * PI + 0.4; put(ctx.bolt([590, MA + 40 * Math.cos(a), 40 * Math.sin(a)], [1, 0, 0], 5, { head: "socket" })); }
  /* cable glands on the front bell */
  [-18, 0, 18].forEach(function (z) { put(ctx.lathe([[0.1, 0], [7.5, 0], [7.5, 8], [9, 9], [9, 15], [6, 22], [0.1, 22]], { axis: [0.55, 0.83, 0], at: [577, MA + 46, z], zone: "bolts", kind: "steel", segs: 18 })); });
});
/* reduction gearbox behind the motor with the front sprocket on the pivot line. Inside: guess */
add("primaryDrive", "gearbox", function (ctx, put) {
  var C = { zone: "box", kind: "alloy" }, L = lite(ctx);
  put(ctx.lathe([[0, 440], [40, 440], [44, 444], [44, 462], [50, 466], [50, 471], [0, 471]], ext(C, { axis: [1, 0, 0], at: [0, MA, 0], segs: L ? 32 : 52 })));
  put(ctx.lathe([[0, -44], [30, -44], [40, -38], [43, -30], [43, 28], [38, 34], [24, 37], [0, 37]], ext(C, { axis: "z", at: [PIV[0] + 3, PIV[1] + 4, 0], segs: L ? 32 : 52 })));
  put(ctx.box([44, 62, 52], ext(C, { r: 10, at: [430, MA - 4, -2] })));
  put(ctx.lathe([[0, 0], [22, 0], [22, 2], [19, 3.4], [0, 3.4]], { axis: [0, 0, -1], at: [PIV[0] + 3, PIV[1] + 4, -43.8], zone: "badge", kind: "alloy" }));
  for (var i = 0; i < 6; i++) { var a = i / 6 * 2 * PI; put(ctx.bolt([PIV[0] + 3 + 35 * Math.cos(a), PIV[1] + 4 + 35 * Math.sin(a), -40.4], [0, 0, -1], 5, { head: "socket" })); }
  put(ctx.cyl([PIV[0], PIV[1], 34], [PIV[0], PIV[1], 53], 16, { zone: "shaft", kind: "steel" }));
  put(ctx.tube([[430, 362, -18], [428, 392, -18], [436, 430, -20], [452, 470, -22]], 11, { zone: "hose", kind: "rubber", spline: true, step: 14 }));
});
add("motorCover", "sprocketcap", function (ctx, put) {
  var P = { zone: "cover", kind: "plastic" };
  put(ctx.plate(round([[372, 364, 10], [404, 374, 16], [438, 362, 12], [448, 340, 10], [441, 344, 10], [404, 362, 14], [378, 356, 8]], 6, 3), 16, ext(P, { z: 48, bevel: 1.4 })), ctx.box([26, 5, 14], ext(P, { r: 2, at: [366, 380, 48], rot: [0, 0, -0.45] })), ctx.bolt([438, 352, 56], [0, 0, 1], 5, { head: "button" }));
});

/* ===================================================================== BATTERY leaning in the frame, gray carry loop on top, tray underneath */
add("battery", "pack", function (ctx, put) {
  var C = { zone: "case", kind: "plastic" }, L = lite(ctx), core = [[500, 452], [640, 432], [656, 470], [672, 560], [668, 612], [636, 672], [556, 684], [520, 664], [512, 600], [504, 520]];
  put(ctx.plate(round(core, 10, L ? 2 : 4), 92, ext(C, { bevel: 5, crease: 50 })));
  SIDES.forEach(function (s) { put(flat(ctx, round([[516, 462], [630, 446], [644, 476], [656, 556], [524, 566]], 6, 3), 45.6, 49, s, ext(C, { bevel: 2 }))); [0, 1, 2].forEach(function (i) { put(flat(ctx, round([[536 + i * 34, 470], [544 + i * 34, 469], [556 + i * 34, 546], [548 + i * 34, 547]], 2, 2), 48.6, 50.6, s, ext(C, { bevel: 0.8 }))); }); });
  /* top deck, lock housing, charge hatch side */
  put(ctx.plate(round([[546, 678], [636, 668], [640, 676], [620, 690], [560, 696], [546, 690]], 4, 3), 70, ext(C, { bevel: 2 })));
  /* carry loop */
  var h = [[552, 686, 31], [560, 704, 31], [582, 709, 31], [606, 703, 30], [626, 686, 28], [634, 666, 27]];
  SIDES.forEach(function (s) { put(ctx.tube(mz(h, s), 1, { zone: "handle", kind: "plastic", spline: true, rect: [11, 13, 4], up: [0, 1, 0], step: L ? 20 : 9 })); });
  put(ctx.tube([[570, 707.5, -31], [570, 707.5, 31]], 1, { zone: "handle", kind: "plastic", rect: [11, 20, 4], up: [0, 1, 0] }));
  put(ctx.box([34, 2, 40], { r: 0.8, at: [592, 693, 0], rot: [0, 0, -0.1], zone: "label", kind: "vinyl" }));
});
add("batteryTray", "shelf", function (ctx, put) {
  var P = { zone: "tray", kind: "plastic" };
  SIDES.forEach(function (s) {
    put(flat(ctx, round([[470, 444, 6], [500, 452, 10], [600, 436, 14], [646, 424, 6], [642, 410, 6], [600, 414, 8], [500, 420, 8], [472, 428, 6]], 6, 4), 52, 62, s, ext(P, { bevel: 2.5 })));
    put(flat(ctx, round([[506, 446], [594, 431], [592, 424], [508, 434]], 3, 3), 61.6, 64, s, ext(P, { bevel: 0.8 })), ctx.bolt([484, 436, s * 62], [0, 0, s], 6, { head: "button", washer: true }), ctx.bolt([632, 418, s * 62], [0, 0, s], 6, { head: "button" }));
  });
  put(ctx.loft([[474, 430], [520, 428], [600, 420], [642, 412]].map(function (q) { return [[q[0], q[1], -54], [q[0], q[1], 54]]; }), ext(P, { open: true, thickness: 5, steps: 2 })));
  /* lock arm by the head */
  put(ctx.tube([[676, 650, 0], [688, 672, 0], [676, 696, 0], [660, 702, 0]], 1, { zone: "lock", kind: "alloy", spline: true, rect: [12, 26, 4], up: [0, 1, 0], step: 10 }), ctx.box([26, 22, 30], { r: 5, at: [690, 690, 0], rot: [0, 0, 0.4], zone: "lock", kind: "plastic" }));
});

/* ===================================================================== CONTROLLER: heat sink with slanted ribs, right behind the front wheel */
add("controller", "slab", function (ctx, put) {
  var C = { zone: "case", kind: "alloy" }, L = lite(ctx), a = 13 * PI / 180, o = ctx.P.controllerCentre, B = ctx.S.controllerBox, H = B[1], W = B[2], g = ctx.group();
  /* local: x forward, y up the slab */
  g.add(ctx.box([20, H, W], ext(C, { r: 4, at: [-4, 0, 0] })), ctx.box([14, H - 22, W - 16], ext({ zone: "ends", kind: "plastic" }, { r: 3, at: [-19, 0, 0] })));
  var n = 9, i, face = []; function clip(z0, y0, z1, y1) { return ctx.cyl([7, y0, z0], [7, y1, z1], 3.4, C); }
  /* two fans of slanted ribs that meet on a diagonal, as on the bike */
  for (i = 0; i < n; i++) { var y = -H / 2 + 12 + i * (H - 24) / (n - 1), hw = W / 2 - 6; [[-hw, y, 0, y + 22], [0, y + 22, hw, y]].forEach(function (q) { var y0 = clamp(q[1], -H / 2 + 6, H / 2 - 6), y1 = clamp(q[3], -H / 2 + 6, H / 2 - 6); g.add(ctx.tube([[7, y0, q[0]], [7, y1, q[2]]], 1, ext(C, { rect: [9, 3.4, 0.8], up: [1, 0, 0] }))); }); }
  g.add(ctx.box([9, H - 8, 4], ext(C, { r: 1.4, at: [7, 0, W / 2 - 3] })), ctx.box([9, H - 8, 4], ext(C, { r: 1.4, at: [7, 0, -W / 2 + 3] })));
  SIDES.forEach(function (s) { [-H / 2 + 14, H / 2 - 14].forEach(function (y) { g.add(ctx.box([16, 14, 10], ext({ zone: "bracket", kind: "alloy" }, { r: 3, at: [-12, y, s * (W / 2 + 4)] })), ctx.bolt([-3, y, s * (W / 2 + 4)], [1, 0, 0], 5, { head: "socket" })); }); });
  [-24, 0, 24].forEach(function (z) { g.add(ctx.cyl([-12, -H / 2 - 9, z], [-12, -H / 2 + 2, z], 10, { zone: "lugs", kind: "copper" })); });
  g.rotation.z = -a; g.position.set(o[0], o[1], 0); put(g);
  /* mud plate on top */
  put(ctx.box([34, 4, W + 6], { r: 1.6, at: [o[0] + 18, o[1] + H / 2 + 2, 0], rot: [0, 0, -0.5], zone: "ends", kind: "plastic" }));
});
add("wiring", "loom", function (ctx, put) {
  function run(P, d, z) { return ctx.tube(P, d, { zone: z, kind: "rubber", spline: true, segs: 9, step: 13 }); }
  [[-18, "phaseU"], [0, "phaseV"], [18, "phaseW"]].forEach(function (q) { put(run([[588, 401, q[0]], [596, 410, q[0]], [614, 402, q[0] * 1.1], [634, 374, q[0] * 1.2], [650, 356, q[0] * 1.3]], 8, q[1])); });
  put(run([[700, 506, 6], [706, 545, 8], [710, 590, 8], [706, 632, 6], [700, 668, 4]], 9, "loom"), run([[694, 506, 22], [688, 526, 24], [676, 536, 24], [668, 536, 24]], 9, "power"), run([[694, 506, -22], [688, 526, -24], [676, 536, -24], [668, 536, -24]], 9, "ground"));
  put(run([[466, 541, -30], [492, 584, -56], [556, 646, -57], [630, 668, -54], [688, 700, -30]], 7, "loom"));
  /* speaker and horn under the right shroud */
  put(ctx.lathe([[0, 0], [16, 0], [22, 5], [24, 9], [24, 13], [20, 15], [6, 13], [0, 13]], { axis: [0.4, 0, 0.9], at: [664, 566, 62], zone: "horn", kind: "plastic" }), ctx.box([18, 5, 26], { r: 1.5, at: [660, 566, 54], zone: "clips", kind: "steel" }));
  put(ctx.box([46, 30, 26], { r: 4, at: [470, 480, 0], zone: "plugs", kind: "plastic" }));
});
add("chargePort", "magnet", function (ctx, put) {
  var q = ctx.P.chargePort; put(ctx.lathe([[0.1, 0], [15, 0], [15, 5], [13, 7], [0.1, 7]], { axis: [0.1, 1, 0], at: [q[0], q[1], q[2]], zone: "plate", kind: "plastic" }), ctx.lathe([[0.1, 0], [10, 0], [10.6, 1], [10.6, 5], [9, 7], [0.1, 7.6]], { axis: [0.1, 1, 0], at: [q[0] + 0.6, q[1] + 6, q[2]], zone: "cap", kind: "rubber" }));
});

/* ===================================================================== PLASTICS */
/* side shroud: one folded skin. up(x) and low(x) are its edges, the crease runs from the rear tip to the nose */
var S_UP = [[332, 559], [360, 581], [400, 597], [430, 606], [515, 623], [547, 632], [579, 639], [654, 648], [700, 627], [803, 561]], S_CR = [[332, 557], [420, 560], [560, 560], [700, 556], [803, 557]], S_LO = [[332, 555], [345, 549], [421, 546], [622, 541], [700, 541], [787, 541], [803, 555]];
var L_UP = [[467, 457], [520, 485], [579, 518], [622, 538], [660, 545], [787, 545]], L_LO = [[467, 451], [480, 447.5], [579, 454], [640, 480], [692, 505], [787, 530]];
function sz(x) { return tab([[332, 78], [430, 93], [500, 97], [600, 111], [700, 127], [764, 137], [803, 126]], x); }
function shroudZ(x, y) { var c = tab(S_CR, x); return sz(x) - (y > c ? 0.38 * (y - c) * tab([[332, 0.3], [480, 0.55], [600, 1]], x) : 0.24 * (c - y)); }
add("sideShrouds", "fold", function (ctx, put) {
  var P = { zone: "panel", kind: "plastic" }, L = lite(ctx), n = L ? 16 : 34;
  SIDES.forEach(function (s) {
    function V3(x, y, d) { return [x, y, s * (shroudZ(x, y) - (d || 0))]; }
    function skin(lo, hi, x0, x1, crease) {
      var R = []; for (var i = 0; i <= n; i++) { var x = lerp(x0, x1, i / n), a = tab(lo, x), b = tab(hi, x), c = crease ? clamp(tab(S_CR, x), a, b) : lerp(a, b, 0.5), f = Math.min(5, (b - a) * 0.2);
        R.push([V3(x, a, 9), V3(x, a, 1.5), V3(x, a + f, 0)].concat(crease ? [V3(x, lerp(a, c, 0.6)), V3(x, c), V3(x, lerp(c, b, 0.33)), V3(x, lerp(c, b, 0.66))] : [V3(x, lerp(a, b, 0.4)), V3(x, lerp(a, b, 0.7))], [V3(x, b - f, 0), V3(x, b, 1.5), V3(x, b, 9)])); }
      put(sheet(ctx, R, ext(P, { thickness: 2.4, crease: 26 })));
    }
    skin(S_LO, S_UP, 333, 802, true); skin(L_LO, L_UP, 468, 786, false);
    /* rubber knee pad, standing 3 mm proud with a rim */
    var pad = [[489, 599], [579, 629], [630, 611], [737, 561], [714, 549], [626, 549], [495, 587]], tri = [[[566, 595], [604, 616], [622, 606], [596, 570]], [[606, 568], [632, 602], [672, 582], [652, 562]], [[540, 588], [556, 600], [586, 570], [560, 566]]];
    put(shell(ctx, round(pad, 7, 3), s, 0.4, 3.4, ext({ zone: "pad", kind: "rubber" }, {})));
    tri.forEach(function (t) { put(shell(ctx, round(t, 4, 2), s, 3.2, 4.6, { zone: "padRib", kind: "rubber" })); });
    /* bolts and their stand-offs */
    [[491, 459], [672, 634]].forEach(function (q) { var z = shroudZ(q[0], q[1]); put(ctx.bolt([q[0], q[1], s * (z + 0.4)], [0, 0, s], 7, { head: "button", washer: true })); put(ctx.cyl([q[0], q[1], s * 50], [q[0], q[1], s * (z - 1)], 11, { zone: "mount", kind: "plastic" })); });
  });
});
/* skin that lies on the shroud: outline in side view, z0..z1 above the surface; cut fine so it follows the fold */
function shell(ctx, P, s, z0, z1, o, fz) {
  fz = fz || shroudZ; var x0 = 1e9, x1 = -1e9, n, i, R = []; P.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); }); n = Math.max(3, Math.ceil((x1 - x0) / (lite(ctx) ? 16 : 7)));
  for (i = 0; i <= n; i++) {
    var x = lerp(x0 + 0.15, x1 - 0.15, i / n), Y = []; P.forEach(function (a, j) { var b = P[(j + 1) % P.length]; if ((a[0] - x) * (b[0] - x) < 0) Y.push(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); }); if (Y.length < 2) continue;
    var a = Math.min.apply(null, Y), b = Math.max.apply(null, Y), m = 6, r = [], j, f = Math.min(1.2, (b - a) * 0.2);
    r.push([x, a, s * (fz(x, a) + z0)]); for (j = 0; j <= m; j++) { var y = lerp(a + f, b - f, j / m); r.push([x, y, s * (fz(x, y) + z1)]); } r.push([x, b, s * (fz(x, b) + z0)]); R.push(r);
  }
  return ctx.loft(R, ext({ open: true, thickness: 0.8, steps: 1, crease: 40 }, o));
}
/* tail: long pointed fender whose sides are the rear number panels */
var T_UP = [[-82, 720], [0, 713], [98, 702], [150, 680], [196, 665], [270, 636], [338, 611]], T_LO = [[-82, 716], [0, 690], [78, 660], [104, 645], [190, 596], [276, 549], [300, 546], [338, 571]], T_Z = [[-82, 15], [-40, 30], [20, 48], [98, 66], [190, 78], [276, 83], [338, 80]];
function tailZ(x, y) { var a = tab(T_LO, x), b = tab(T_UP, x), w = tab(T_Z, x); return w - 0.2 * (b - y) * (x < 98 ? 1.2 : 0.6) ; }
add("tail", "wedge", function (ctx, put) {
  var P = { zone: "tail", kind: "plastic" }, L = lite(ctx), n = L ? 16 : 30, R = [], i;
  for (i = 0; i <= n; i++) { var x = lerp(-82, 338, i / n), a = tab(T_LO, x), b = tab(T_UP, x), w = tab(T_Z, x), r = [], c = x < 98 ? 2.5 : 1; [1, 0.72, 0.4, 0.08].forEach(function (t) { var y = lerp(b, a, t); r.push([x, y, tailZ(x, y)]); }); r.push([x, b + c * 0.4, w - 4], [x, b + c, w * 0.6], [x, b + c * 1.3, 0]); R.push(r.concat(r.slice(0, -1).reverse().map(function (q) { return [q[0], q[1], -q[2]]; }))); }
  put(sheet(ctx, R, ext(P, { thickness: 2.6, crease: 30 })));
  /* white-edged rear corner, ribs under the blade */
  SIDES.forEach(function (s) { put(ctx.box([70, 3, 6], ext(P, { r: 1, at: [10, 708, s * 16], rot: [0, 0, -0.09] })), ctx.bolt([312, 566, s * (tailZ(312, 566) + 0.4)], [0, 0, s], 6, { head: "button", washer: true })); });
});
/* the stay that sweeps down from the tail to the arm carries the mud flap in front of the wheel */
add("rearFender", "stay", function (ctx, put) {
  var P = { zone: "fender", kind: "plastic" }, L = lite(ctx), c = [[304, 556], [290, 546], [266, 516], [246, 480], [234, 440], [224, 396], [215, 366], [212, 346]], w = [38, 38, 34, 31, 30, 30, 31, 32], nn = c.map(function (q, i) { var a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  var R = cr(c.map(function (q, i) { return [q[0], q[1], nn[i][0], nn[i][1], w[i]]; }), L ? 2 : 4).map(function (q) { function m(d, z) { return [q[0] - q[2] * d, q[1] - q[3] * d, z]; } return [m(13, q[4]), m(2, q[4]), m(0, q[4] - 3), m(0, 12), m(2.5, 9), m(2.5, -9), m(0, -12), m(0, 3 - q[4]), m(2, -q[4]), m(13, -q[4])]; });
  put(sheet(ctx, R, ext(P, { thickness: 3, crease: 36 })));
  put(ctx.box([22, 5, 60], ext(P, { r: 2, at: [221, 341, 0] })));
  SIDES.forEach(function (s) { put(ctx.bolt([221, 344, s * 26], [0, 1, 0], 6, { head: "button" }), ctx.cyl([236, 318, s * 26], [222, 341, s * 26], 11, P), ctx.bolt([300, 553, s * 22], [-0.8, 0.5, 0], 6, { head: "button" })); });
});
/* guard in front of the seat that hooks over the battery */
add("sidePanels", "seatguard", function (ctx, put) {
  var P = { zone: "side", kind: "plastic" }, L = lite(ctx), S = [[478, 696, 26], [496, 703, 32], [524, 710, 34], [548, 713, 33], [560, 708, 31]];
  put(sheet(ctx, smoothRows(S.map(function (q) { return [[q[0] + 3, q[1] - 9, q[2] + 3], [q[0], q[1] - 2, q[2]], [q[0], q[1], q[2] - 5], [q[0], q[1] + 1, 0], [q[0], q[1], 5 - q[2]], [q[0], q[1] - 2, -q[2]], [q[0] + 3, q[1] - 9, -q[2] - 3]]; }), L ? 2 : 4), ext(P, { thickness: 3 })));
  SIDES.forEach(function (s) { put(flat(ctx, round([[540, 706, 5], [562, 706, 5], [586, 668, 6], [572, 660, 6], [548, 676, 6]], 5, 3), 34, 39, s, ext(P, { bevel: 1.2 })), ctx.bolt([570, 672, s * 39], [0, 0, s], 5, { head: "button" })); });
});

/* ===================================================================== FRONT END */
/* tall folded plate between the fork legs with the lamp slot low in the middle */
function plateRows(F) { return [[2, 104, 28, 34], [22, 108, 34, 40], [44, 110, 40, 48], [58, 109, 70, 60], [92, 105, 84, 66], [140, 97, 84, 62], [176, 91, 78, 54], [190, 87, 66, 48]].map(function (r) { var y = r[0], x = r[1], w = r[2], b = r[3]; var e = y > 130 ? 24 : 34; return [F.p(x - e, y - 2, w + 5), F.p(x - 16, y, w), F.p(x - 3, y, w * 0.74), F.p(x, y, w * 0.42), F.p(x + 1.5, y, 0), F.p(x, y, -w * 0.42), F.p(x - 3, y, -w * 0.74), F.p(x - 16, y, -w), F.p(x - e, y - 2, -w - 5)]; }); }
add("numberPlate", "mask", function (ctx, put) {
  var F = steer(ctx), P = { zone: "plate", kind: "plastic" };
  put(sheet(ctx, plateRows(F), ext(P, { thickness: 2.8, crease: 28 })));
  /* straps to the legs */
  SIDES.forEach(function (s) { [78, 160].forEach(function (y) { put(ctx.lathe([[22.9, 0], [25.6, 0], [25.6, 13], [22.9, 13]], ext({ zone: "strap", kind: "rubber" }, { axis: F.u, at: F.p(ctx.S.steerToForkOffset, y, s * ctx.S.forkSpacing / 2), closed: true, segs: 26 })), ctx.tube([F.p(ctx.S.steerToForkOffset + 21, y + 6, s * 74), F.p(64, y + 6, s * 82), F.p(74, y + 6, s * 82)], 1, { zone: "strap", kind: "rubber", rect: [12, 3, 1], up: [F.u.x, F.u.y, 0], bend: 8 })); }); });
});
add("headlight", "slot", function (ctx, put) {
  var F = steer(ctx), g = ctx.group(), y = 42, x = 112; g.applyMatrix4(new T.Matrix4().makeBasis(V(0, 0, -1), F.u, F.f).setPosition(F.p(x, y, 0)[0], F.p(x, y, 0)[1], 0));
  g.add(ctx.plate(rrect(74, 27, 7, 4), 16, { z: -4, bevel: 1.6, zone: "housing", kind: "plastic" }), ctx.plate(rrect(58, 14, 6, 4), 2, { z: 4.6, bevel: 0.6, zone: "mask", kind: "black" }), ctx.plate(rrect(54, 11, 5.2, 4), 2, { z: 6, bevel: 0.6, zone: "lens", kind: "glass" }));
  for (var i = -2; i <= 2; i++) g.add(ctx.box([6, 5, 1.4], { r: 0.6, at: [i * 9.4, 0, 6.6], zone: "lamp", kind: "lamp" })); put(g);
});
add("frontFender", "blade", function (ctx, put) {
  var P = { zone: "fender", kind: "plastic" }, L = lite(ctx);
  /* x, y of the crown, half width, drop of the sides, edge pulled back by */
  var R = [[848, 652, 40, 48, 10], [868, 661, 45, 56, 8], [894, 665, 48, 58, 2], [950, 661, 51, 58, 0], [1000, 654, 52, 48, 0], [1040, 643, 51, 36, 0], [1080, 627, 47, 26, 0], [1120, 608, 40, 18, 0], [1150, 594.5, 32, 12, 0], [1168, 586, 22, 8, 0]].map(function (q) { var x = q[0], y = q[1], w = q[2], d = q[3], e = q[4]; return [[x - e, y - d, w * 0.96], [x - e * 0.5, y - d * 0.55, w], [x, y - d * 0.2 - 3, w * 0.9], [x, y - 3, w * 0.5], [x, y, w * 0.22], [x, y + 0.5, 0], [x, y, -w * 0.22], [x, y - 3, -w * 0.5], [x, y - d * 0.2 - 3, -w * 0.9], [x - e * 0.5, y - d * 0.55, -w], [x - e, y - d, -w * 0.96]]; });
  put(sheet(ctx, smoothRows(R, L ? 1 : 4), ext(P, { thickness: 3, crease: 26 })));
  /* flap behind the fork */
  put(sheet(ctx, smoothRows([[824, 582, 34], [812, 576, 40], [798, 566, 42], [784, 545, 40], [776, 532, 32]].map(function (q) { var x = q[0], y = q[1], w = q[2]; return [[x + 13, y - 11, w], [x + 3, y - 3, w * 0.9], [x, y, w * 0.4], [x, y, -w * 0.4], [x + 3, y - 3, -w * 0.9], [x + 13, y - 11, -w]]; }), L ? 2 : 3), ext(P, { thickness: 3 })));
  var F = steer(ctx); SIDES.forEach(function (s) { [[2, -4], [34, 0]].forEach(function (q) { put(ctx.cyl(F.p(q[0], -36, s * 20), F.p(q[0], -47, s * 20), 12, { zone: "hardware", kind: "alloy" }), ctx.bolt(F.p(q[0], -47, s * 20), [-F.u.x, -F.u.y, 0], 5, { head: "button", zone: "hardware" })); }); });
});
/* dash: low box right ahead of the bar */
add("display", "dash", function (ctx, put) {
  var F = steer(ctx), b = window.BikeFront.frameOf(ctx.geo).bar, g = ctx.group(), n = V(-0.5, 0.866), x = V(0, 0, 1), y = V(0.866, 0.5), o = F.p(b.x + 42, b.y + 8, 0);
  var N = V(F.f.x * n.x + F.u.x * n.y, F.f.y * n.x + F.u.y * n.y), Y = V(F.f.x * y.x + F.u.x * y.y, F.f.y * y.x + F.u.y * y.y); g.applyMatrix4(new T.Matrix4().makeBasis(x, Y, N).setPosition(o[0], o[1], 0));
  g.add(ctx.plate(rrect(88, 44, 8, 4), 24, { z: 0, bevel: 2.4, zone: "case", kind: "plastic" }), ctx.plate(rrect(80, 36, 5, 4), 1.6, { z: 12.4, bevel: 0.4, zone: "bezel", kind: "plastic" }), ctx.plate(rrect(58, 27, 2, 3), 1, { z: 13.4, bevel: 0.2, zone: "screen", kind: "screen" }));
  [[-14, 8, 0], [-14, -8, 0], [-4, 8, 1], [-4, -8, 1], [4, 8, 1], [4, -8, 1]].forEach(function (q, i) { g.add(ctx.box(i === 1 ? [1.6, 7, 0.5] : [1.6, 8, 0.5], { r: 0, at: [q[0], q[1] * 0.55, 14.1], zone: "readout", kind: "lamp" })); });
  g.add(ctx.box([9, 1.6, 0.5], { r: 0, at: [0, 8.4, 14.1], zone: "readout", kind: "lamp" }), ctx.box([9, 1.6, 0.5], { r: 0, at: [0, -8.4, 14.1], zone: "readout", kind: "lamp" }), ctx.box([14, 3, 0.5], { r: 0, at: [18, -7, 14.1], zone: "readout", kind: "lamp" }));
  [-1, 1].forEach(function (s) { g.add(ctx.lathe([[0, 0], [4, 0], [3.6, 1.6], [0, 1.6]], { axis: "z", at: [s * 34.5, 0, 13], zone: "buttons", kind: "rubber" }), ctx.box([14, 26, 9], { r: 2, at: [s * 27, -20, -13], zone: "case", kind: "plastic" })); });
  put(g);
});

add("fasteners", "set", function (ctx, put) {
  var has = function (s) { return !ctx.partParams(s).none; };
  SIDES.forEach(function (s) {
    var D = [0, 0, s];
    if (has("pegs")) [[372, 296], [392, 262]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 88], D, 8, { head: "socket", washer: true })); });
    put(ctx.bolt([405, 512, s * 23], D, 9, { nut: s < 0, washer: true }), ctx.bolt([452, 262, s * 86], D, 6, { head: "button" }));
  });
  put(ctx.cyl([405, 512, -23], [405, 512, 23], 10, { zone: "bolts", kind: "steel" }));
});
/* ===================================================================== GRAPHICS: plain yellow flashes with a white edge. No names, no logos. */
add("graphics", "flashes", function (ctx, put) {
  var on = function (n) { return !ctx.partParams(n).none; };
  SIDES.forEach(function (s) {
    function flash(P, z, fz) { put(shell(ctx, P, s, 0.1, 0.55, { zone: z, kind: "vinyl", thickness: 0.3 }, fz)); }
    if (on("sideShrouds")) {
      flash([[420, 583], [494, 599], [500, 582], [560, 562], [615, 551], [580, 550], [480, 566]], "mark"); flash([[405, 580], [420, 583], [480, 566], [580, 550], [560, 549], [470, 562]], "edge");
      flash([[656, 640], [672, 637], [716, 606], [788, 566], [764, 566], [700, 596]], "mark"); flash([[650, 645], [656, 640], [700, 596], [764, 566], [752, 566], [692, 594]], "edge");
      flash([[602, 543], [664, 540], [742, 540], [782, 533], [700, 510], [640, 520]], "mark"); flash([[566, 508], [602, 543], [640, 520], [628, 514], [604, 528], [578, 508]], "edge");
    }
    if (on("tail")) { flash([[112, 664], [250, 626], [332, 598], [290, 600], [200, 622], [118, 652]], "mark", tailZ); flash([[106, 672], [112, 664], [250, 626], [332, 602], [334, 598], [246, 629]], "edge", tailZ); }
  });
  if (on("tail")) SIDES.forEach(function (s) { put(ctx.box([84, 0.8, 9], { r: 0.2, at: [44, 712.4, s * 34], rot: [0, s * 0.18, -0.11], zone: "mark", kind: "vinyl" })); });
  if (on("numberPlate")) { var F = steer(ctx); SIDES.forEach(function (s) { put(ctx.tube([F.p(96, 178, s * 62), F.p(103, 140, s * 74), F.p(111, 92, s * 74)], 1, { zone: "mark", kind: "vinyl", rect: [9, 0.8, 0.2], up: [0, 0, 1], bend: 40 })); }); }
});
})();
