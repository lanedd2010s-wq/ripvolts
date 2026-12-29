/* Rerode R1+: the shapes only this bike has. Families are "rerode-r1:<name>".
   Both discs, both calipers and the drop-shaped drive case on the LEFT (-z); chain, sprockets and chain guard on the RIGHT (+z).
   Outlines come from geometry.json (square left side photo). Hidden in the photos, so a guess: the whole right side, cross tubes,
   subframe rails, shock foot, motor body, drive belt. Slab, link and fork helpers are shared practice with the E Ride Pro bikes.
   Millimetres, bike axes. */
(function () {
"use strict";
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, SIDES = [1, -1], ID = "rerode-r1:";
function lite(c) { return !!(c.light || c.lite || c.quality === "light" || window.BIKE_LIGHT); }
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
/* table [[x, y]...] rising in x -> y at x */
function tab(L, x) { if (x <= L[0][0]) return L[0][1]; for (var i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; }
function pts(c, name) { var p = (c.geo.bodyPanels || []).filter(function (q) { return q.name === name; })[0]; return p.sidePts.map(function (q) { return [q[0], q[1]]; }); }
function add(slot, name, build) {
  BP.add(slot, ID + name, function (ctx, params) {
    var g = new T.Group();
    build(ctx, function () { for (var i = 0; i < arguments.length; i++) if (arguments[i]) g.add(arguments[i]); }, params || {}, g);
    return g;
  });
}

/* ===================================================================== slab: a flat-faced, chamfered plate that may bend in z */
function area(P) { var a = 0; P.forEach(function (p, i) { var q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a / 2; }
function round2(P, r, n) { /* corners eased; a point's own third number wins */
  var o = [], N = P.length;
  P.forEach(function (b, i) {
    var a = P[(i + N - 1) % N], c = P[(i + 1) % N], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    var cs = ((a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1])) / (la * lc || 1), d = Math.min(b[2] === undefined ? r : b[2], la * 0.45, lc * 0.45);
    if (d < 0.3 || cs < -0.985) { o.push([b[0], b[1]]); return; }
    for (var k = 0; k <= n; k++) { var t = k / n, u = 1 - t, A = d / la, C = d / lc; o.push([u * u * lerp(b[0], a[0], A) + 2 * u * t * b[0] + t * t * lerp(b[0], c[0], C), u * u * lerp(b[1], a[1], A) + 2 * u * t * b[1] + t * t * lerp(b[1], c[1], C)]); }
  });
  return o;
}
/* extra corners where an edge crosses one of the bend lines x = c */
function cutLoop(P, C) {
  var o = []; P.forEach(function (p, i) {
    var q = P[(i + 1) % P.length], H = []; o.push(p); C.forEach(function (c) { if ((p[0] - c) * (q[0] - c) < -1e-9) H.push([c, lerp(p[1], q[1], (c - p[0]) / (q[0] - p[0]))]); });
    H.sort(function (a, b) { return Math.abs(a[0] - p[0]) - Math.abs(b[0] - p[0]); }).forEach(function (h) { h.cut = [q[0] - p[0], q[1] - p[1]]; o.push(h); });
  }); return o;
}
function inset(P, d) { /* material lies on the left of the loop */
  var N = P.length; return P.map(function (p, i) {
    var a = P[(i + N - 1) % N], c = P[(i + 1) % N], ux = p[0] - a[0], uy = p[1] - a[1], vx = c[0] - p[0], vy = c[1] - p[1], l = Math.hypot(ux, uy) || 1, m = Math.hypot(vx, vy) || 1;
    var nx = -uy / l - vy / m, ny = ux / l + vx / m, k = Math.hypot(nx, ny) || 1; nx /= k; ny /= k; var c2 = Math.max(0.55, -uy / l * nx + ux / l * ny); var x = p[0] + nx * d / c2, y = p[1] + ny * d / c2;
    if (p.cut && Math.abs(p.cut[0]) > 0.3 * Math.abs(p.cut[1])) { y += p.cut[1] * (p[0] - x) / p.cut[0]; x = p[0]; } return [x, y];
  });
}
/* flat triangles with soft normals below the crease angle */
function soup(P, deg) {
  var n = P.length / 9, F = [], M = {}, cs = Math.cos((deg || 30) * PI / 180), N = new Float32Array(P.length), i, j, k;
  function key(o) { return Math.round(P[o] * 20) + "," + Math.round(P[o + 1] * 20) + "," + Math.round(P[o + 2] * 20); }
  for (i = 0; i < n; i++) {
    var o = i * 9, a = [P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]], b = [P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]], c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(c[0], c[1], c[2]);
    F.push(l > 1e-9 ? [c[0] / l, c[1] / l, c[2] / l, l] : [0, 0, 0, 0]); for (j = 0; j < 3; j++) { k = key(o + j * 3); (M[k] = M[k] || []).push(i); }
  }
  for (i = 0; i < n; i++) for (j = 0; j < 3; j++) {
    o = i * 9 + j * 3; var f = F[i], s = [0, 0, 0]; M[key(o)].forEach(function (q) { var g = F[q]; if (g[0] * f[0] + g[1] * f[1] + g[2] * f[2] >= cs) { s[0] += g[0] * g[3]; s[1] += g[1] * g[3]; s[2] += g[2] * g[3]; } });
    l = Math.hypot(s[0], s[1], s[2]) || 1; N[o] = s[0] / l; N[o + 1] = s[1] / l; N[o + 2] = s[2] / l;
  }
  var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); return g;
}
/* o: in, out (number or f(x, y), positive = away from the bike), side, holes, r corner easing, bevel, bevelIn, cuts = x of the bend lines */
function slab(ctx, outline, o) {
  var L = lite(ctx), side = o.side || 1, bo = o.bevel === undefined ? 1 : o.bevel, bi = o.bevelIn === undefined ? Math.min(bo, 1) : o.bevelIn, n = L ? 2 : 4, C = o.cuts || [];
  var zo = typeof o.out === "function" ? o.out : function () { return o.out; }, zi = typeof o.in === "function" ? o.in : function () { return o.in; };
  function prep(P, cw) { var q = round2(P, o.r === undefined ? (P.length > 18 ? 0 : 3) : o.r, n); if ((area(q) < 0) !== cw) q.reverse(); return cutLoop(q, C); }
  var loops = [prep(outline, false)].concat((o.holes || []).map(function (h) { return prep(Array.isArray(h) ? h : circle(h.at[0], h.at[1], h.r, L ? 12 : 24), true); })), S = [];
  function put(a, b, c) { if (side < 0) { var t = b; b = c; c = t; } [a, b, c].forEach(function (p) { S.push(p[0], p[1], p[2] * side); }); }
  function strip(A, B) { for (var i = 0; i < A.length; i++) { var j = (i + 1) % A.length; put(A[i], A[j], B[j]); put(A[i], B[j], B[i]); } }
  function lift(P, f, d) { return P.map(function (p) { return [p[0], p[1], f(p[0], p[1]) + d]; }); }
  function face(ls, f, up) {
    var V = function (l) { return l.map(function (p) { return new T.Vector2(p[0], p[1]); }); }, F = T.ShapeUtils.triangulateShape(V(ls[0]), ls.slice(1).map(V)), Q = [];
    ls.forEach(function (l) { l.forEach(function (p) { Q.push(p); }); });
    C.forEach(function (c) { /* fold the triangles along the bend line */
      var nf = [], M = {}; function on(a, b) { var k = Math.min(a, b) + "_" + Math.max(a, b); if (M[k] === undefined) { M[k] = Q.length; Q.push([c, lerp(Q[a][1], Q[b][1], (c - Q[a][0]) / (Q[b][0] - Q[a][0]))]); } return M[k]; }
      F.forEach(function (t) {
        var g = t.map(function (v) { var d = Q[v][0] - c; return Math.abs(d) < 1e-6 ? 0 : d < 0 ? -1 : 1; }); if (g.indexOf(1) < 0 || g.indexOf(-1) < 0) { nf.push(t); return; }
        [-1, 1].forEach(function (sd) { var R = []; for (var i = 0; i < 3; i++) { var j = (i + 1) % 3; if (g[i] * sd >= 0) R.push(t[i]); if (g[i] * g[j] < 0) R.push(on(t[i], t[j])); } for (i = 1; i + 1 < R.length; i++) nf.push([R[0], R[i], R[i + 1]]); });
      }); F = nf;
    });
    var W = Q.map(function (p) { return [p[0], p[1], f(p[0], p[1])]; }); F.forEach(function (t) { var a = W[t[0]], b = W[t[1]], c = W[t[2]], pos = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0; if (pos === up) put(a, b, c); else put(a, c, b); });
  }
  var top = loops.map(function (l) { return bo ? inset(l, bo) : l; }), bot = loops.map(function (l) { return bi ? inset(l, bi) : l; });
  loops.forEach(function (l, i) {
    strip(lift(l, zi, bi), lift(l, zo, -bo)); if (bo) strip(lift(l, zo, -bo), top[i].map(function (p) { return [p[0], p[1], zo(p[0], p[1])]; })); if (bi) strip(bot[i].map(function (p) { return [p[0], p[1], zi(p[0], p[1])]; }), lift(l, zi, bi));
  });
  face(top, zo, true); face(bot, zi, false);
  return ctx.mesh(soup(S, o.crease || 30), o.zone, o.kind || "powder");
}
function slab2(ctx, outline, o) { return SIDES.map(function (s) { return slab(ctx, outline, Object.assign({}, o, { side: s })); }); }
function circle(x, y, r, n) { var o = []; for (var i = 0; i < n; i++) { var a = i / n * 2 * PI; o.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return o; }
function hull(P) {
  P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  function half(Q) { var o = []; Q.forEach(function (p) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 1e-9) o.pop(); o.push(p); }); o.pop(); return o; }
  return half(P).concat(half(P.reverse()));
}
/* outline hugging round eyes [[x, y, r]...] */
function link(E, n) { var c = []; E.forEach(function (e) { c = c.concat(circle(e[0], e[1], e[2], n || 24)); }); return hull(c); }
function rod(ctx, x, y, z0, z1, d, o) { return ctx.cyl([x, y, z0], [x, y, z1], d, o); }
function ring(ctx, x, y, z0, z1, ri, ro, o) { return ctx.lathe([[ri, 0], [ro - 0.8, 0], [ro, 0.8], [ro, z1 - z0 - 0.8], [ro - 0.8, z1 - z0], [ri, z1 - z0]], Object.assign({ axis: "z", at: [x, y, z0], closed: true }, o || {})); }
/* rippled weld bead laid on a face */
function bead(ctx, a, b, zone, d) {
  if (lite(ctx)) return null; var l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), n = Math.max(2, Math.round(l / 3)), P = [], i; d = d || 6;
  for (i = 0; i <= n; i++) P.push([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), lerp(a[2], b[2], i / n)]);
  return ctx.tube(P, function (t) { return d * (0.86 + 0.14 * Math.cos(t * n * PI)); }, { zone: zone, segs: 6, bend: 0.1 });
}
/* fork axes: point at f ahead of the steerer, h up it from the lower bearing, z across */
function onFork(ctx) {
  var F = window.BikeFront.frameOf(ctx.geo), H = F.H0, u = F.u, f = F.f;
  return { F: F, u: [u.x, u.y, 0], f: [f.x, f.y, 0], p: function (a, h, z) { return [H.x + f.x * a + u.x * h, H.y + f.y * a + u.y * h, z || 0]; } };
}

/* ===================================================================== shared positions */
var PV = [447, 418], MOT = [563, 363], AX = [0, 310];
/* outer and inner face of the frame side: upright round the battery, drawn in at the head, thinned round the chain */
function FO(x) { return tab([[498, 86], [512, 72], [745, 72], [800, 62], [850, 49], [896, 33], [940, 28]], x); }
function FI(x) { return tab([[498, 77], [512, 51], [745, 51], [800, 42], [850, 29], [896, 13], [940, 8]], x); }
var FCUT = [498, 512, 745, 800, 850, 896];
var CROSS = [[446, 690, 20, 77], [474, 470, 18, 77], [610, 452, 18, 51], [700, 462, 18, 51], [500, 288, 20, 77], [742, 742, 22, 51], [838, 790, 22, 32]];

/* ===================================================================== FRAME */
add("frame", "ring", function (ctx, add) {
  var Z = { zone: "frame" }, hb = ctx.P.headBottom, ht = ctx.P.headTop, len = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]), L = lite(ctx);
  add(ctx.lathe([[20, 0], [28, 0], [29.5, 1.5], [29.5, 13], [27.5, 16], [27.5, len - 16], [29.5, len - 13], [29.5, len - 1.5], [28, len], [20, len]], { axis: ctx.head.dir, at: hb, closed: true, zone: "frame" }));
  [[-1, 8], [len - 7, 8]].forEach(function (q) { var p = ctx.head.origin.clone().addScaledVector(ctx.head.dir, q[0]); add(ctx.lathe([[13, 0], [22, 0], [22, q[1]], [13, q[1]]], { axis: ctx.head.dir, at: p, closed: true, zone: "bare", kind: "steel" })); });
  slab2(ctx, pts(ctx, "frameSide"), { in: FI, out: FO, holes: [pts(ctx, "frameWindow")], r: 9, bevel: 7, bevelIn: 1.5, cuts: FCUT, zone: "frame", crease: 26 }).forEach(function (m) { add(m); });
  /* rear leg is a box above the chain: fill its inner half */
  slab2(ctx, [[498, 505], [478, 520], [474, 568], [469, 615], [475, 634], [498, 663], [498, 716], [470, 702], [447, 686], [427, 652], [423, 620], [425, 568], [432, 496], [446, 484]], { in: 52, out: 78, r: 6, bevel: 1.5, zone: "frame" }).forEach(function (m) { add(m); });
  CROSS.forEach(function (c) { add(rod(ctx, c[0], c[1], -c[3], c[3], c[2], Z)); if (!L) SIDES.forEach(function (s) { add(ctx.weld([c[0], c[1], s * (c[3] - 1)], [0, 0, s], c[2], { r: 2.2, zone: "frame" })); }); });
  /* folded sheets close the beam behind the head, above and below */
  function sheet(P) { add(ctx.loft(P.map(function (p) { return [[p[0], p[1], -p[2]], [p[0], p[1], 0], [p[0], p[1], p[2]]]; }), { open: true, thickness: 4, steps: 1, zone: "frame" })); }
  sheet([[776, 818, 44], [820, 856, 36], [866, 874, 24], [896, 884, 11]]); sheet([[812, 743, 38], [838, 758, 32], [866, 772, 24], [900, 788, 13]]);
  SIDES.forEach(function (s) {
    function w(a, b) { add(bead(ctx, [a[0], a[1], s * (FO(a[0]) - 0.6)], [b[0], b[1], s * (FO(b[0]) - 0.6)], "frame")); }
    w([744, 802], [762, 700]); w([674, 520], [712, 484]); w([486, 520], [424, 500]);
    /* raised crease along the head beam, as on the real pressing */
    add(slab(ctx, [[748, 768], [800, 796], [884, 842], [884, 834], [800, 786], [752, 758]], { side: s, in: function (x) { return FO(x) - 3; }, out: function (x) { return FO(x) + 2.4; }, r: 2, bevel: 2, cuts: [800, 850], zone: "frame" }));
    /* ears that hold the top of the shock */
    add(slab(ctx, link([[446, 690, 15], [444, 640, 16], [ctx.P.shockTop[0], ctx.P.shockTop[1], 14]]), { side: s, in: 16, out: 22, r: 0, holes: [{ at: [ctx.P.shockTop[0], ctx.P.shockTop[1]], r: 5.2 }], zone: "frame" }));
    add(ring(ctx, PV[0], PV[1], s > 0 ? 76.5 : -89, s > 0 ? 89 : -76.5, 8.5, 21, Z));
  });
});
add("subframe", "rails", function (ctx, add) {
  SIDES.forEach(function (s) {
    add(ctx.tube([[456, 708, s * 44], [380, 722, s * 44], [300, 732, s * 44], [210, 768, s * 38], [146, 797, s * 32]], 18, { bend: 60, zone: "subframe" }), ctx.tube([[436, 668, s * 44], [330, 674, s * 42], [240, 754, s * 40]], 16, { bend: 50, zone: "subframe" }));
    add(ctx.bolt([456, 708, s * 53], [0, 0, s], 6, { head: "button", zone: "bolts" }));
    [[340, 732], [190, 782]].forEach(function (p) { add(ctx.box([26, 6, 14], { at: [p[0], p[1] + 5, s * 42], rot: [0, 0, -0.28], r: 1.5, zone: "pads", kind: "rubber" })); });
  });
  [[300, 731, 44], [160, 790, 33], [345, 676, 42]].forEach(function (c) { add(rod(ctx, c[0], c[1], -c[2], c[2], 13, { zone: "subframe" })); });
});

/* ===================================================================== SWINGARM, ROCKER */
function armO(x) { return tab([[340, 98], [408, 76]], x); }
function armI(x) { return tab([[340, 78], [408, 68.8]], x); }
add("swingarm", "blade", function (ctx, add) {
  var Q = [], L = lite(ctx);
  pts(ctx, "swingarmSide").forEach(function (p) {
    if (p[0] > 410) { if (p[1] > 420) Q.push([420, 440], [447, 441, 12], [469, 430, 10], [469, 406, 10], [447, 395, 12], [420, 395]); return; }
    Q.push(p);
  });
  slab2(ctx, Q, { in: armI, out: armO, r: 7, bevel: 6, bevelIn: 2, cuts: [340, 408], holes: [{ at: PV, r: 12 }, link([[6, 310, 7], [-14, 310, 7]], 16)], zone: "arm", crease: 26 }).forEach(function (m) { add(m); });
  slab2(ctx, pts(ctx, "swingarmStay"), { in: 79, out: 92, r: 4, bevel: 3, zone: "arm" }).forEach(function (m) { add(m); });
  add(rod(ctx, 344, 410, -80, 80, 24, { zone: "arm" }));
  SIDES.forEach(function (s) {
    if (!L) add(ctx.weld([344, 410, s * 79], [0, 0, s], 24, { r: 2.2, zone: "arm" }));
    /* long crease on the outer face, and the bracket that carries the rocker and the stay */
    add(slab(ctx, [[352, 424], [270, 410], [150, 372], [60, 336], [60, 328], [150, 362], [270, 400], [352, 412]], { side: s, in: 95, out: 100.6, r: 2, bevel: 2.4, zone: "arm" }));
    add(slab(ctx, [[372, 404], [318, 400], [330, 356], [340, 296], [358, 290], [372, 304], [366, 352]], { side: s, in: 72, out: 79.5, r: 8, bevel: 1.4, zone: "arm", holes: [{ at: [345, 365], r: 5 }] }));
  });
  add(slab(ctx, [[362, 425], [402, 430], [406, 425], [402, 419], [362, 414]], { in: 44, out: 64, r: 3, bevel: 1.5, zone: "slider", kind: "plastic" }), ctx.box([26, 8, 24], { at: [376, 418, 68], r: 2, zone: "slider", kind: "plastic" }));
});
add("linkage", "rocker", function (ctx, add) {
  var b = ctx.P.shockBottom, A = [345, 365], C = [364, 311], F = [456, 338];
  SIDES.forEach(function (s) {
    add(slab(ctx, link([[A[0], A[1], 15], [b[0], b[1], 13], [C[0], C[1], 13]]), { side: s, in: 16, out: 23, r: 0, bevel: 1.4, zone: "link", kind: "alloy", holes: [{ at: A, r: 6 }, { at: [b[0], b[1]], r: 5.2 }, { at: C, r: 5.2 }, { at: [365, 342], r: 9 }] }));
    add(slab(ctx, link([[C[0], C[1], 11], [F[0], F[1], 11]]), { side: s, in: 25, out: 31, r: 0, bevel: 1, zone: "link", kind: "alloy", holes: [{ at: C, r: 5.2 }, { at: F, r: 5.2 }] }));
    [[A, 23], [[b[0], b[1]], 23], [C, 31]].forEach(function (q) { add(ctx.bolt([q[0][0], q[0][1], s * q[1]], [0, 0, s], 9, { washer: true, zone: "bolts" })); });
  });
  add(rod(ctx, A[0], A[1], -73, 73, 11.6, { zone: "bolts", kind: "steel" }), rod(ctx, b[0], b[1], -23, 23, 9.8, { zone: "bolts", kind: "steel" }), rod(ctx, C[0], C[1], -31, 31, 9.8, { zone: "bolts", kind: "steel" }), rod(ctx, F[0], F[1], -78, 78, 9.8, { zone: "bolts", kind: "steel" }));
});

/* ===================================================================== BELLY GUARD, CHAIN GUARDS, AXLE BLOCKS, BOLTS */
add("skidPlate", "scoop", function (ctx, add) {
  var Z = { zone: "plate", kind: "plastic" };
  var path = [[549, 273], [574, 273], [625, 279], [653, 293], [689, 314], [701, 342], [715, 390], [725, 424], [734, 465]], inn = [[549, 283], [570, 284], [620, 290], [645, 303], [676, 322], [687, 347], [700, 393], [710, 427], [722, 465]];
  add(ctx.loft(path.map(function (p, i) { var q = inn[i]; return [[q[0], q[1], -64], [p[0], p[1], -50], [p[0], p[1], 50], [q[0], q[1], 64]]; }), Object.assign({ open: true, thickness: 3.5, steps: 1, crease: 20 }, Z)));
  slab2(ctx, [[549, 283.5, 1], [570, 284.5], [620, 290.5], [645, 303.5], [676, 322.5], [687, 347.5], [700, 393.5], [710, 427.5], [722, 465, 1], [716, 465, 1], [698, 425], [664, 412], [640, 398], [630, 365], [616, 318], [600, 296], [576, 292], [549, 291, 1]], Object.assign({ in: 60.4, out: 64, r: 4, bevel: 0.8 }, Z)).forEach(function (m) { add(m); });
  /* three cooling slots in the chin (front-left picture) */
  [[724, 418], [718, 398], [712, 374]].forEach(function (c) { SIDES.forEach(function (s) { add(ctx.box([5, 5, 26], { at: [c[0] + 1, c[1], s * 30], rot: [0, 0, 0.28], r: 2, zone: "slots", kind: "black" })); }); });
  SIDES.forEach(function (s) { [[590, 291], [690, 408]].forEach(function (p) { add(ctx.bolt([p[0], p[1], s * 64], [0, 0, s], 5, { head: "button", zone: "bolts" })); }); });
});
add("chainGuard", "blade", function (ctx, add) {
  var Z = { zone: "guard", kind: "plastic" }, o = [[169, 449], [-53, 436], [-48, 420], [-33, 420], [1, 429], [68, 435], [159, 435]];
  add(slab(ctx, o, Object.assign({ in: 66, out: 69.5, r: 4, bevel: 0.8 }, Z)));
  add(ctx.loft([[-48, 436], [60, 442.4], [164, 448.4]].map(function (p) { return [[p[0], p[1] - 2, 69], [p[0], p[1], 67], [p[0], p[1] + 0.6, 48], [p[0], p[1] - 3, 44]]; }), Object.assign({ open: true, thickness: 2.4, steps: 1, side: 1 }, Z)));
  [[148, 382], [62, 346]].forEach(function (q) { add(ctx.tube([[q[0], q[1], 82], [q[0], q[1] + 20, 74], [q[0], 437, 71]], 1, { rect: [12, 3.4, 1], up: [1, 0, 0], bend: 10, zone: "guard" }), ctx.bolt([q[0], 437, 72.4], [0, 0, 1], 5, { head: "button", zone: "bolts" })); });
  /* lower guide: a slotted block the bottom chain run passes through */
  var G = pts(ctx, "chainGuide"); [[44, 47], [65, 68.6]].forEach(function (z) { add(slab(ctx, G, Object.assign({ in: z[0], out: z[1], r: 6, bevel: 0.8 }, Z))); });
  add(ctx.loft([[-28, 190], [4, 192], [49, 215], [84, 256]].map(function (p) { return [[p[0], p[1], 46], [p[0], p[1], 66], [p[0] + 1, p[1] + 5, 66], [p[0] + 1, p[1] + 5, 46]]; }), Object.assign({ steps: 1 }, Z)));
  add(ctx.box([26, 14, 22], { at: [62, 293, 77], r: 2, zone: "guard" }), ctx.bolt([62, 291, 92], [0, 0, 1], 6, { washer: true, zone: "bolts" }));
});
add("axleBlocks", "flat", function (ctx, add) {
  SIDES.forEach(function (s) {
    add(slab(ctx, [[-20, 324], [20, 326], [22, 296], [-19, 295]], { side: s, in: 98.2, out: 102, r: 2, bevel: 0.7, zone: "block", kind: "alloy", holes: [{ at: AX, r: 6.3 }] }));
    add(ctx.cyl([-34, 310, s * 88], [-52, 311, s * 88], 7, { zone: "bare", kind: "steel" }), ctx.bolt([-41, 310.4, s * 88], [-1, 0, 0], 8, { nut: true, zone: "bare" }));
  });
});
add("fasteners", "set", function (ctx, add) {
  SIDES.forEach(function (s) {
    add(ctx.bolt([PV[0], PV[1], s * 89], [0, 0, s], 18, { head: "flange", washer: true, zone: "pivot" }));
    [[424, 645, 86, 9], [456, 481, 86, 8], [676, 437, 72, 8], [650, 433, 72, 8], [616, 424, 72, 8], [430, 374, 86, 9], [487, 329, 86, 9], [507, 298, 80, 8]].forEach(function (b) { add(ctx.bolt([b[0], b[1], s * b[2]], [0, 0, s], b[3], { head: "socket", washer: true, zone: "bolts" })); });
    add(ctx.bolt([ctx.P.shockTop[0], ctx.P.shockTop[1], s * 22], [0, 0, s], 10, { washer: true, zone: "bolts" }));
  });
  add(rod(ctx, ctx.P.shockTop[0], ctx.P.shockTop[1], -22, 22, 9.8, { zone: "bolts", kind: "steel" }), rod(ctx, PV[0], PV[1], -89, 89, 16.6, { zone: "bolts", kind: "steel" }));
});
add("brakeHoses", "routed", function (ctx, add, p, g) { var h = BP.get("brakeHoses", "hoses")(ctx, p); add(h); Object.assign(g.userData, h.userData); });

/* ===================================================================== FRONT END */
add("forkGuards", "leaf", function (ctx, add) {
  /* long pale leaf on the outside of each lower leg: broad at the seal, drawn to a point at the axle */
  var K = onFork(ctx), F = K.F, y0 = F.axle.y + 20, y1 = F.outerBottom + 24, L = lite(ctx), n = L ? 8 : 14;
  SIDES.forEach(function (s) {
    var S = [[0, 0.16, 25], [0.1, 0.34, 25.5], [0.35, 0.62, 26.5], [0.65, 0.92, 28], [0.86, 1, 29], [0.95, 0.82, 29], [1, 0.4, 28.6]].map(function (q) {
      var R = [], h = lerp(y0, y1, q[0]), i; for (i = 0; i <= n; i++) { var a = lerp(-30, 118, 0.42 + (i / n - 0.5) * q[1] * 0.98) * PI / 180; R.push(K.p(F.off + Math.cos(a) * q[2], h, s * (F.half + Math.sin(a) * q[2]))); } return R; });
    add(ctx.loft(S, { open: true, thickness: 2.4, steps: 3, zone: "guard", kind: "plastic", side: 1 }));
    [[0.16, 34], [0.6, 44]].forEach(function (q) { var a = q[1] * PI / 180, h = lerp(y0, y1, q[0]), d = [K.f[0] * Math.cos(a), K.f[1] * Math.cos(a), s * Math.sin(a)], r = q[0] > 0.5 ? 27.8 : 26; add(ctx.bolt(K.p(F.off + Math.cos(a) * r, h, s * (F.half + Math.sin(a) * r)), d, 5, { head: "button", zone: "bolts" }), ctx.cyl(K.p(F.off + Math.cos(a) * 14, h, s * (F.half + Math.sin(a) * 14)), K.p(F.off + Math.cos(a) * (r - 1.5), h, s * (F.half + Math.sin(a) * (r - 1.5))), 8, { zone: "guard" })); });
  });
});
add("numberPlate", "shield", function (ctx, add) {
  var K = onFork(ctx), F = K.F, n = lite(ctx) ? 8 : 16;
  var FX = [[812, 1059], [820, 1056], [864, 1030], [927, 1003], [948, 996], [958, 992]], EX = [[812, 1042], [866, 1008], [924, 979], [958, 974]], W = [[812, 46], [822, 57], [900, 60], [948, 54], [958, 46]];
  add(ctx.loft([812, 817, 822, 843, 864, 885, 905, 927, 940, 948, 954, 958].map(function (y) { var L = [], w = tab(W, y), f = tab(FX, y), e0 = tab(EX, y), i; for (i = 0; i <= n; i++) { var k = i / n * 2 - 1, a = Math.abs(k), e = a < 0.72 ? 0.05 * a / 0.72 : lerp(0.05, 1, (a - 0.72) / 0.28); L.push([lerp(f, e0, e), y, k * w]); } return L; }), { open: true, thickness: 3, steps: 1, zone: "plate", kind: "plastic", side: 1, crease: 24 }));
  /* two rubber straps to the fork tubes: the dark bands seen across the gold */
  SIDES.forEach(function (s) { [62].forEach(function (h) {
    add(ctx.lathe([[F.R + 0.1, 0], [F.R + 2.4, 0.5], [F.R + 2.4, 11.5], [F.R + 0.1, 12]], { axis: K.u, at: K.p(F.off, h, s * F.half), closed: true, zone: "bands", kind: "rubber" }));
    var a = K.p(F.off + F.R - 4, h + 6, s * (F.half - 10)); add(ctx.cyl(a, [a[0] + 14, a[1] + 6, s * 50], 9, { zone: "bands", kind: "rubber" }));
  }); });
});
add("frontFender", "beak", function (ctx, add) {
  var K = onFork(ctx), F = K.F, Z = { zone: "fender", kind: "plastic" };
  /* x, top, side edge, floor beside the middle ridge, half width */
  var S = [[1050, 822, 790, 814, 44], [1072, 831, 792, 822, 52], [1115, 835, 796, 826, 58], [1160, 838, 803, 830, 62], [1187, 839, 804, 831, 62], [1212, 835, 800, 828, 61], [1240, 826, 795, 820, 58], [1275, 812, 788, 807, 50], [1310, 800, 781, 796, 39], [1350, 784, 775, 781.5, 24], [1376, 774.5, 770.5, 773.6, 12], [1389, 769.6, 768, 769.4, 4]];
  add(ctx.loft(S.map(function (r) { var w = r[4], k = w / 62, x = r[0]; return [[x, r[2], -w], [x, lerp(r[2], r[1], 0.62), -w * 0.94], [x, r[1] - 1, -w * 0.72], [x, r[3], -w * 0.6], [x, r[3], -w * 0.3], [x, r[1], -w * 0.16], [x, r[1], w * 0.16], [x, r[3], w * 0.3], [x, r[3], w * 0.6], [x, r[1] - 1, w * 0.72], [x, lerp(r[2], r[1], 0.62), w * 0.94], [x, r[2], w]]; }), Object.assign({ open: true, thickness: 3, steps: lite(ctx) ? 1 : 3, crease: 28, side: 1 }, Z)));
  var h = F.lowTop - F.lowH; add(ctx.loft([[-20, 28], [-6, 42], [30, 44], [58, 40]].map(function (q) { return [K.p(q[0], h - 0.6, -q[1]), K.p(q[0], h - 0.6, q[1]), K.p(q[0], h - 5, q[1]), K.p(q[0], h - 5, -q[1])]; }), Object.assign({ steps: 1 }, Z)));
  SIDES.forEach(function (s) { [2, 40].forEach(function (f) { add(ctx.bolt(K.p(f, h - 5, s * 26), [-K.u[0], -K.u[1], 0], 6, { head: "button", zone: "hardware" })); }); add(ctx.box([26, 12, 10], { at: [1048, 806, s * 32], rot: [0, 0, 0.3], r: 2, zone: "fender", kind: "plastic" })); });
  /* rounded paddle hanging back and down behind the lower clamp */
  var Q = [[1000, 766, 1006, 748, 36], [975, 755, 990, 736, 40], [948, 733, 964, 714, 41], [925, 712, 940, 697, 38], [906, 693, 918, 682, 28], [895, 680, 902, 674, 12]];
  add(ctx.loft(Q.map(function (r) { var w = r[4]; return [[r[2], r[3], -w], [lerp(r[2], r[0], 0.7), lerp(r[3], r[1], 0.7), -w * 0.9], [r[0], r[1], -w * 0.55], [r[0], r[1], w * 0.55], [lerp(r[2], r[0], 0.7), lerp(r[3], r[1], 0.7), w * 0.9], [r[2], r[3], w]]; }), Object.assign({ open: true, thickness: 3, steps: 3, crease: 34, side: 1 }, Z)));
});
/* round key lock standing on the beam behind the head */
add("keySwitch", "stalk", function (ctx, add) {
  var box = BP.get("keySwitch", "keyed")(ctx, { plate: false, noKey: true }); box.children.slice().forEach(function (m) { if (m.userData.steer) add(m); });
  var h = new T.Group(), d = [0.36, 0.933, 0], k = ctx.P.keySwitch, c = [k[0] - 0.36 * 34, k[1] - 0.933 * 34, 0]; h.userData.steer = false;
  h.add(ctx.lathe([[0, 0], [15, 0], [15, 4], [9, 7], [9, 20], [14, 23], [14, 36], [12.6, 37.6], [0, 37.6]], { axis: d, at: c, zone: "pod", kind: "plastic" }), ctx.lathe([[0, 36], [9.6, 36], [9.6, 38.6], [8.6, 39.4], [0, 39.4]], { axis: d, at: c, zone: "barrel", kind: "steel" }));
  add(h);
});
add("horn", "disc", function (ctx, add) {
  var d = [0.72, -0.694, 0], c = [880, 748, 0];
  add(ctx.lathe([[0, -11], [12, -11], [15, -9], [17, -4], [21, -2], [22, 0], [22, 5], [0, 5]], { axis: d, at: c, zone: "horn", kind: "powder" }), ctx.lathe([[0, 8], [8, 8], [9, 6], [16, 7], [19, 5]].reverse(), { axis: d, at: c, zone: "face", kind: "alloy" }));
  add(ctx.tube([[871, 757, 0], [866, 762, 0], [862, 772, 0]], 1, { rect: [4, 20, 1], up: [1, 0, 0], bend: 5, zone: "horn" }), ctx.bolt([872, 756, 0], [-0.72, 0.694, 0], 6, { zone: "bolts" }));
});

/* ===================================================================== MOTOR AND DRIVE */
add("motor", "inner", function (ctx, add) {
  var x = MOT[0], y = MOT[1], A = { axis: "z", at: [x, y, 0], zone: "case", kind: "powder" }, i, L = lite(ctx), P = [[14, -26], [54, -26], [56, -24]], n = L ? 5 : 9;
  for (i = 0; i < n; i++) { var z = lerp(-18, 38, i / (n - 1)); P.push([57, z - 2.2], [61, z - 1.6], [61, z + 1.6], [57, z + 2.2]); } P.push([57, 44], [54, 48], [42, 50], [14, 50]);
  add(ctx.lathe(P, A), ctx.lathe([[0, 0], [36, 0], [36, 5], [33, 8], [22, 8], [20, 6], [0, 6]], { axis: "z", at: [x, y, 49.6], zone: "caps", kind: "alloy" }), rod(ctx, x, y, -46, -24, 18, { zone: "shaft", kind: "steel" }));
  for (i = 0; i < 6; i++) { var a = (i + 0.5) / 6 * 2 * PI; add(ctx.bolt([x + 48 * Math.cos(a), y + 48 * Math.sin(a), 49], [0, 0, 1], 5, { head: "socket", zone: "bolts" })); }
  [[500, 288, 12, 10], [610, 452, 11, 9]].forEach(function (c) { var v = [x - c[0], y - c[1]], l = Math.hypot(v[0], v[1]), r = l - 52; [-10, 34].forEach(function (z0) { add(slab(ctx, link([[c[0], c[1], 17], [c[0] + v[0] / l * r, c[1] + v[1] / l * r, 15]]), { in: z0, out: z0 + 8, r: 0, zone: "case", holes: [{ at: [c[0], c[1]], r: c[3] }] })); }); });
  add(ctx.box([30, 24, 36], { at: [x + 48, y + 34, 24], rot: [0, 0, 0.7], r: 4, zone: "case" }));
});
/* drop-shaped case on the left: small wheel on the motor, big one on the swingarm pivot shaft */
add("primaryDrive", "drop", function (ctx, add) {
  var O = link([[PV[0], PV[1], 47], [MOT[0], MOT[1], 50]], 48), I = link([[PV[0], PV[1], 43.6], [MOT[0], MOT[1], 46.6]], 48), a, i;
  add(slab(ctx, O, { side: -1, in: 28, out: 56, r: 0, bevel: 5, bevelIn: 0.6, zone: "cover", kind: "powder", holes: [{ at: MOT, r: 34 }] }));
  add(slab(ctx, I, { side: -1, in: 27, out: 28.5, r: 0, bevel: 0, zone: "belt", kind: "rubber", holes: [{ at: PV, r: 12 }, { at: MOT, r: 12 }] }));
  add(rod(ctx, PV[0], PV[1], -57, 62, 24, { zone: "shaft", kind: "steel" }), ctx.lathe([[12, -26], [25, -26], [25, 40], [12, 40]], { axis: "z", at: [PV[0], PV[1], 0], closed: true, zone: "cover" }));
  if (!lite(ctx)) for (i = 0; i < 7; i++) { a = (i * 40 - 150) * PI / 180; add(ctx.bolt([MOT[0] + 42 * Math.cos(a), MOT[1] + 42 * Math.sin(a), -56], [0, 0, -1], 4, { head: "button", zone: "bolts" })); }
});
add("motorCover", "caps", function (ctx, add) {
  var x = MOT[0], y = MOT[1], i, A = function (s, z) { return { axis: [0, 0, s], at: [x, y, s * z], zone: "cap", kind: "plastic", segs: 48 }; };
  /* left: stepped round cap with two rings */
  add(ctx.lathe([[37, 0], [37, 9], [35, 11], [28, 11], [27, 8], [23, 8], [22, 13], [20, 15], [14, 15], [13, 12.5], [0, 12.5]], A(-1, 50)));
  for (i = 0; i < (lite(ctx) ? 10 : 20); i++) { var a = i / (lite(ctx) ? 10 : 20) * 2 * PI; add(ctx.box([5, 2, 3], { at: [x + 31.5 * Math.cos(a), y + 31.5 * Math.sin(a), -61.6], rot: [0, 0, a], r: 0.6, zone: "cap", kind: "plastic" })); }
});

/* ===================================================================== BATTERY, TANK COVER, PLUG, CONTROLLER */
add("battery", "ribbed", function (ctx, add) {
  slab2(ctx, pts(ctx, "battery"), { in: 0, out: 49, r: 6, bevel: 4, bevelIn: 0, zone: "case", kind: "plastic" }).forEach(function (m) { add(m); });
  /* three broad upright faces with thin dark gaps between, all leaning with the front leg */
  [[[715, 748], [666, 745], [604, 492], [647, 484]], [[659, 744], [611, 726], [553, 500], [597, 491]], [[604, 722], [554, 698], [517, 540], [512, 514], [546, 502]]].forEach(function (P) {
    slab2(ctx, P, { in: 48, out: 58, r: 7, bevel: 4.5, zone: "faces", kind: "plastic" }).forEach(function (m) { add(m); });
  });
  add(ctx.tube([[690, 798, -28], [690, 814, -24], [690, 814, 24], [690, 798, 28]], 1, { rect: [4, 18, 1.5], bend: 9, up: [1, 0, 0], zone: "handle", kind: "rubber" }));
});
add("batteryTray", "floor", function (ctx, add) {
  add(ctx.loft([[510, 503.5], [567, 481.6], [629, 465.6], [652, 471]].map(function (q) { return [[q[0], q[1] + 12, -50.4], [q[0], q[1], -50.4], [q[0], q[1], 50.4], [q[0], q[1] + 12, 50.4]]; }), { open: true, thickness: 1.8, steps: 1, zone: "tray", kind: "powder" }));
});
function TK(y) { return clamp(66 - 0.2 * (y - 770), 36, 68); }
add("tankCover", "peak", function (ctx, add) {
  var out = function (x, y) { return TK(y); }, O = [[822, 860], [787, 873], [761, 878], [737, 884], [706, 888], [672, 884], [650, 879], [629, 862], [565, 832], [534, 799], [467, 770], [412, 751], [448, 734], [482, 718], [534, 742], [570, 765], [617, 777], [696, 773], [737, 784], [772, 811]];
  var H = [[748, 859], [692, 859], [677, 832], [690, 827], [726, 823], [738, 838]];
  O = [[822, 860], [787, 873], [761, 878], [737, 884], [706, 888], [672, 884], [653, 877], [658, 849], [629, 837], [534, 799], [467, 770], [412, 751], [448, 734], [482, 718], [534, 742], [570, 765], [617, 777], [696, 773], [737, 784], [772, 811]];
  slab2(ctx, O, { in: function (x, y) { return TK(y) - 4; }, out: out, r: 4, bevel: 1.6, holes: [H], zone: "cover", kind: "plastic", crease: 20 }).forEach(function (m) { add(m); });
  /* deck: x, ridge, shoulder */
  add(ctx.loft([[823, 864, 858], [787, 881, 871], [761, 888, 876], [737, 895, 882], [706, 899.4, 886], [672, 894.6, 882], [650, 889, 876], [629, 883, 873], [600, 875, 868], [566, 865.6, 862]].map(function (r, i) { var w = i < 7 ? TK(r[2]) : [0, 0, 0, 0, 0, 0, 0, 35, 30, 23][i]; return [[r[0], r[2], -w], [r[0], lerp(r[2], r[1], 0.86), -w * 0.62], [r[0], r[1], -w * 0.3], [r[0], r[1], w * 0.3], [r[0], lerp(r[2], r[1], 0.86), w * 0.62], [r[0], r[2], w]]; }), { open: true, thickness: 3.4, steps: 1, crease: 16, zone: "deck", kind: "plastic", side: 1 }));
  /* pocket behind the opening, and the folded edge under it */
  slab2(ctx, H.map(function (p) { return [p[0], p[1]]; }), { in: 34, out: 37, r: 3, bevel: 0.5, zone: "pocket", kind: "plastic" }).forEach(function (m) { add(m); });
  SIDES.forEach(function (s) { add(ctx.loft([[680, 831], [726, 823], [738, 837]].map(function (q) { return [[q[0], q[1], s * (TK(q[1]) - 1)], [q[0], q[1] + 3, s * (TK(q[1]) - 1)], [q[0], q[1] + 6, s * 36], [q[0], q[1] + 3, s * 36]]; }), { steps: 1, zone: "cover", kind: "plastic" })); add(ctx.bolt([462, 754, s * (TK(754) - 0.2)], [0, 0.2 * s * 0, s], 6, { head: "button", zone: "bolts" })); });
});
add("chargePort", "round", function (ctx, add) {
  var c = [712, 842], z = -37; /* left side only, as pictured */
  add(ctx.lathe([[0, 0], [14, 0], [14, 8], [12.5, 9.5], [10.6, 9.5], [10.6, 4], [0, 4]], { axis: [0, 0, -1], at: [c[0], c[1], z], zone: "housing", kind: "plastic" }));
  [[-4.6, 3], [4.6, 3], [-4, -4.4], [4, -4.4], [0, 0]].forEach(function (q) { add(ctx.cyl([c[0] + q[0], c[1] + q[1], z - 3.6], [c[0] + q[0], c[1] + q[1], z - 8], 3, { zone: "pins", kind: "copper" })); });
});
add("controller", "slab", function (ctx, add) {
  var lean = Math.atan2(62, 232), R = [0, 0, -lean], cs = Math.cos(lean), sn = Math.sin(lean), c = [768, 584], W = 122, n = lite(ctx) ? 11 : 17, i;
  function at(a, b, z) { b = b || 0; return [c[0] + a * cs + b * sn, c[1] - a * sn + b * cs, z || 0]; }
  add(ctx.box([14, 236, W], { at: at(-1), rot: R, r: 3, zone: "case" }), ctx.box([26, 200, 88], { at: at(-19), rot: R, r: 3, zone: "case" }));
  for (i = 0; i < n; i++) add(ctx.box([9, 186, 3], { at: at(8, 6, lerp(-W / 2 + 8, W / 2 - 8, i / (n - 1))), rot: R, r: 0.8, zone: "fins" }));
  [110, -106].forEach(function (b) { add(ctx.box([10, 14, W - 4], { at: at(8, b), rot: R, r: 2, zone: "case" })); });
  SIDES.forEach(function (s) { [66, 0, -64].forEach(function (b) { add(ctx.bolt(at(0, b, s * 61), [0, 0, s], 5, { head: "button", zone: "bolts" })); }); [80, -84].forEach(function (b) { add(ctx.box([16, 20, 10], { at: at(-14, b, s * 47), rot: R, r: 2, zone: "bracket" })); }); });
});

/* ===================================================================== SEAT, SIDE PANELS, TAIL, FLAP, LAMP */
/* x, top, bottom, half width */
var SEAT = [[652, 868, 846, 38], [629, 867, 837, 45], [600, 864, 826, 51], [565, 858.5, 812, 57], [522, 851, 796, 63], [474, 840, 775, 68], [426, 833, 758, 72], [379, 831, 746, 74], [340, 832.5, 747, 73], [295, 835, 761, 69], [247, 841, 781, 63], [199, 847, 803, 57], [155, 853, 822, 50], [122, 857.5, 834, 44], [104, 859, 842, 40], [94, 856, 848, 34]];
add("seat", "slim", function (ctx, add, p) {
  var S = SEAT, st = lite(ctx) ? 1 : 2;
  function sec(r) { var h = r[1] - r[2], w = r[3], c = Math.min(4, h * 0.12); return [[0, r[1]], [w * 0.42, r[1] - c * 0.25], [w * 0.7, r[1] - c], [w * 0.86, r[1] - c - h * 0.08], [w * 0.94, r[1] - c - h * 0.2], [w, r[1] - c - h * 0.42], [w * 0.985, lerp(r[1], r[2], 0.78)], [w * 0.93, r[2] + h * 0.04], [w * 0.86, r[2]]]; }
  var T1 = [], A = [], B = [], C = [];
  S.forEach(function (r) { var q = sec(r), x = r[0], a = q.slice(0, 5), b = q.slice(4); T1.push(a.slice(1).reverse().map(function (v) { return [x, v[1], -v[0]]; }).concat(a.map(function (v) { return [x, v[1], v[0]]; }))); A.push(b.map(function (v) { return [x, v[1], v[0]]; })); B.push(b.map(function (v) { return [x, v[1], -v[0]]; })); C.push([[x, r[2] + 0.4, -r[3] * 0.87], [x, r[2] + 0.4, 0], [x, r[2] + 0.4, r[3] * 0.87]]); });
  var O = { open: true, thickness: 3, steps: st, ringSteps: lite(ctx) ? 1 : 2, kind: "vinyl", crease: 60, side: 1 };
  add(ctx.loft(T1, Object.assign({ zone: "top" }, O))); [A, B].forEach(function (k) { add(ctx.loft(k, Object.assign({}, O, { zone: "sides" }))); });
  add(ctx.loft(C, { open: true, thickness: 3, steps: st, zone: "pan", kind: "plastic", crease: 60 }));
  [0, S.length - 1].forEach(function (i) { var r = S[i], q = sec(r), x = r[0] + (i ? 0.6 : -0.6), P = q.map(function (v) { return [v[0], v[1]]; }).concat(q.slice(1).reverse().map(function (v) { return [-v[0], v[1]]; })); add(ctx.plate(P, 1.4, { rot: [0, -PI / 2, 0], at: [x, 0, 0], bevel: 0, zone: "sides", kind: "vinyl" })); });
  if (p.ribs) { var R = [], x0 = 150, k; for (k = 0; k < p.ribs; k++) R.push(x0 + k * 330 / (p.ribs - 1)); R.forEach(function (x) { /* gripper ribs over the top; arrow ribs lean forward in the middle */
    var P = [], i; for (i = -4; i <= 4; i++) { var a = Math.abs(i), xx = x + (p.arrow ? (4 - a) * 6 : 0), r = [0, 1, 2, 3].map(function (j) { return tab(S.map(function (q) { return [q[0], q[j]]; }).reverse(), xx); }), q = sec(r)[a]; P.push([xx, q[1] + 0.8, (i < 0 ? -1 : 1) * q[0]]); }
    add(ctx.tube(P, 4.6, { spline: true, zone: "ribs", kind: "vinyl", segs: 7 })); }); }
  if (p.ribs) SIDES.forEach(function (s) { add(ctx.tube(S.slice(1, -1).map(function (r) { var q = sec(r)[4]; return [r[0], q[1], s * (q[0] + 0.5)]; }), 2, { spline: true, zone: "thread", kind: "vinyl", segs: 6 })); });
});
function PO(x) { return tab([[80, 38], [140, 47], [240, 58], [330, 67], [410, 68], [482, 66]], x); }
add("sidePanels", "wedge", function (ctx, add) {
  var O = pts(ctx, "sidePanel");
  slab2(ctx, O, { in: function (x) { return PO(x) - 4; }, out: PO, r: 4, bevel: 1.6, cuts: [140, 240, 330, 410], zone: "side", kind: "plastic", crease: 18 }).forEach(function (m) { add(m); });
  /* fold line that splits the panel into two flat faces */
  slab2(ctx, [[408, 744], [362, 738], [300, 750], [243, 772], [176, 797], [170, 786], [240, 756], [330, 716], [396, 712]], { in: function (x) { return PO(x) - 2; }, out: function (x) { return PO(x) + 3; }, r: 2, bevel: 3, cuts: [240, 330], zone: "side", kind: "plastic" }).forEach(function (m) { add(m); });
  SIDES.forEach(function (s) { add(ctx.box([14, 12, 16], { at: [412, 690, s * 55], r: 2, zone: "side", kind: "plastic" }), ctx.box([12, 12, 14], { at: [300, 712, s * 52], r: 2, zone: "side", kind: "plastic" })); });
});
add("tail", "point", function (ctx, add) {
  add(ctx.loft([[168, 820, 792, 42], [126, 834, 797, 43], [104, 841, 803, 42], [88, 849, 811, 40], [60, 853, 822, 38], [30, 857, 833, 35], [0, 860, 843, 31], [-40, 866, 856, 25], [-80, 874, 867, 17], [-108, 880, 877, 9], [-120, 883, 882, 3]].map(function (r) { var w = r[3]; return [[r[0], r[2], -w * 0.8], [r[0], lerp(r[2], r[1], 0.5), -w], [r[0], r[1] - 1, -w * 0.84], [r[0], r[1], -w * 0.3], [r[0], r[1], w * 0.3], [r[0], r[1] - 1, w * 0.84], [r[0], lerp(r[2], r[1], 0.5), w], [r[0], r[2], w * 0.8]]; }), { open: true, thickness: 3, steps: lite(ctx) ? 1 : 2, crease: 30, zone: "tail", kind: "plastic", side: 1 }));
  add(ctx.box([26, 6, 56], { at: [112, 822, 0], rot: [0, 0, -0.38], r: 1.5, zone: "tail", kind: "plastic" })); SIDES.forEach(function (s) { add(ctx.bolt([110, 818, s * 18], [0.3, -0.95, 0], 6, { head: "button", zone: "bolts" })); });
});
/* soft splash strip between the shock and the tyre */
add("rearFender", "strip", function (ctx, add) {
  add(ctx.loft([[342, 662, 30], [337, 600, 33], [328, 530, 36], [317, 452, 38]].map(function (r) { return [[r[0] + 7, r[1], -r[2]], [r[0] - 5, r[1], -r[2] * 0.8], [r[0] - 7, r[1], 0], [r[0] - 5, r[1], r[2] * 0.8], [r[0] + 7, r[1], r[2]]]; }), { open: true, thickness: 3, steps: 3, zone: "flap", kind: "rubber", crease: 40 }));
  SIDES.forEach(function (s) { add(ctx.bolt([344, 656, s * 18], [1, 0, 0], 6, { head: "button", zone: "bolts" })); });
});
add("taillight", "slim", function (ctx, add) {
  var c = [44, 818, 0], R = [0, 0, -0.38]; add(ctx.box([16, 14, 58], { at: c, rot: R, r: 3, zone: "housing", kind: "plastic" }), ctx.box([4, 10, 52], { at: [c[0] - 8.6, c[1] + 3.4, 0], rot: R, r: 1.6, zone: "lens", kind: "plastic" }));
  for (var i = -2; i <= 2; i++) add(ctx.box([1.2, 5, 7], { at: [c[0] - 10.6, c[1] + 4.2, i * 10], rot: R, r: 0.5, zone: "leds", kind: "lamp" }));
  add(ctx.box([12, 16, 26], { at: [c[0] + 4, c[1] + 10, 0], rot: R, r: 1.5, zone: "housing", kind: "plastic" }));
});

add("wiring", "looms", function (ctx, add) {
  function run(P, d, zone) { add(ctx.tube(P, d, { spline: true, zone: zone, kind: "rubber", segs: 8 })); }
  /* three motor leads from the foot of the controller, behind the belly guard */
  ["phaseU", "phaseV", "phaseW"].forEach(function (z, k) { run([[716, 482, -26 + k * 14], [700, 440 - k * 4, -20 + k * 14], [672, 404 - k * 6, 0 + k * 12], [634, 410 - k * 8, 14 + k * 9], [618, 400 - k * 6, 18 + k * 8]], 8, z); });
  /* battery leads: over the pack, down behind the head beam to the controller */
  [["power", 18], ["ground", -18]].forEach(function (q) { run([[716, 800, q[1]], [744, 812, q[1]], [778, 790, q[1]], [790, 744, q[1]], [782, 706, q[1]], [768, 684, q[1]]], 9, q[0]); });
  /* loom inside the beam, out behind the head tube and up to the bar */
  run([[748, 700, 30], [772, 772, 30], [806, 818, 22], [832, 866, 20], [850, 906, 22], [868, 960, 30], [890, 1010, 24], [912, 1032, 12]], 7, "loom"); run([[832, 866, -20], [850, 912, -26], [874, 980, -34], [900, 1040, -70]], 5, "loom");
  /* tail wire along the left rail, horn wire */
  run([[700, 806, -20], [640, 808, -24], [560, 800, -26], [500, 748, -30], [440, 722, -30], [380, 734, -34], [300, 744, -34], [210, 778, -28], [120, 806, -18], [58, 818, -8]], 5, "loom");
  run([[866, 760, 8], [852, 774, 10], [830, 790, 14]], 3, "loom");
  [[850, 906, 22, 9], [500, 748, -30, 7], [300, 744, -34, 7]].forEach(function (p) { add(ctx.sphere(p[3] + 3, { at: [p[0], p[1], p[2]], segs: 10, zone: "clips", kind: "plastic" })); });
});
add("shock", "reservoir", function (ctx, add, o) {
  var r0 = o.resFrom || 82, rl = (o.resLen || 126);
  var a = ctx.P.shockBottom, b = ctx.P.shockTop, d = [b[0] - a[0], b[1] - a[1], 0], l = Math.hypot(d[0], d[1]), L = lite(ctx), z = 0; d = [d[0] / l, d[1] / l, 0]; var n = [-d[1], d[0], 0];
  function p(t, o, w) { return [a[0] + d[0] * t + n[0] * (o || 0), a[1] + d[1] * t + n[1] * (o || 0), z + (w || 0)]; }
  function lat(prof, t, zone, kind, o) { return ctx.lathe(prof, { axis: d, at: p(t, o), zone: zone, kind: kind }); }
  [[0, 13], [l, 13]].forEach(function (e) { var q = p(e[0]); add(ring(ctx, q[0], q[1], z - 14, z + 14, 6, e[1], { zone: "body", kind: "alloy" }), ring(ctx, q[0], q[1], z - 14.4, z + 14.4, 5, 7.2, { zone: "bare", kind: "steel" })); });
  add(lat([[0, 0], [11, 0], [11, 12], [16, 16], [16, 24], [27, 25], [28.5, 27], [28.5, 31], [21, 32], [21, 38], [0, 38]], 9, "collar", "alloy"));     /* lower eye and spring cup */
  add(lat([[0, 0], [8, 0], [8, 80], [0, 80]], 40, "shaft", "steel"), lat([[0, 0], [14, 0], [16, 4], [14, 8], [16, 12], [13, 18], [0, 18]], 48, "bump", "rubber"));
  add(lat([[0, 0], [16, 0], [18.4, 2], [18.4, 124], [0, 124]], 92, "body", "alloy"));
  add(lat([[18.4, 0], [28.5, 0], [28.5, 5], [26, 7], [26, 9], [28.5, 11], [28.5, 17], [18.4, 17]], 210, "collar", "alloy"));                         /* preload rings */
  add(lat([[0, 0], [19, 0], [21, 2], [21, 14], [17, 20], [11, 24], [11, 34], [0, 34]], 222, "body", "alloy"));
  /* spring: 9 coils, 54 across */
  var N = 8, R = 22, w = 8, y0 = 45, y1 = 206, S = [], st = N * (L ? 11 : 18), u = [n[0], n[1], 0];
  for (var i = 0; i <= st; i++) { var t = i / st, k = clamp(t * N, 0, N), e = k < 1 ? k * k * 0.5 * 0.7 : k > N - 1 ? (N - 1.3) + 0.0 + (1 - Math.pow(N - k, 2)) * 0.35 : 0.35 + (k - 1) * (N - 1.65) / (N - 2), h = lerp(y0, y1, clamp(e / (N - 0.95), 0, 1)), c = Math.cos(k * 2 * PI) * R, s = Math.sin(k * 2 * PI) * R, q = p(h); S.push([q[0] + u[0] * c, q[1] + u[1] * c, q[2] + s]); }
  add(ctx.tube(S, w, { zone: "spring", segs: 9, spline: true, step: L ? 11 : 1 }));
  /* reservoir: above and behind, on a bridge from the head */
  add(lat([[0, 0], [12, 0], [19, 3], [21, 7], [21, 9], [20, 11], [20, 14], [21, 16], [21, rl - 4], [19, rl], [0, rl]], r0, "reservoir", "alloy", 52));
  add(lat([[21.6, 0], [22.4, 0.8], [22.4, 15], [21.6, 16], [21, 16], [21, 0]], r0 + rl - 26, "body", "alloy", 52));
  add(ctx.loft([[218, 8, 20], [210, 24, 17], [198, 38, 17]].map(function (q) { var c = p(q[0], q[1]); return [[d[0] * 9, d[1] * 9, q[2]], [-d[0] * 9, -d[1] * 9, q[2]], [-d[0] * 9, -d[1] * 9, -q[2]], [d[0] * 9, d[1] * 9, -q[2]]].map(function (v) { return [c[0] + v[0], c[1] + v[1], c[2] + v[2] * 0.7]; }); }), { steps: 2, zone: "body", kind: "alloy", crease: 40 }));
  /* red knob at the bottom, small blue one at the top */
  add(ctx.cyl(p(18, -8), p(18, -21), 13, { zone: "rebound", kind: "alloy" }), ctx.cyl(p(214, 50, -21), p(214, 50, -21).map(function (v, j) { return v + d[j] * 8; }), 10, { zone: "body", kind: "alloy" }));
  add(ctx.lathe([[0, 0], [6.5, 0], [6.5, 6], [5.6, 7], [0, 7]], { axis: d, at: p(207, 52), zone: "adjuster", kind: "alloy" }));
});
add("pegs", "saw", function (ctx, add, p) {
  SIDES.forEach(function (s) {
    var P = ctx.P.pegPivotR, T1 = ctx.P.pegTipR, x = P[0], y = P[1], dy = (T1[1] - y - 14) / (T1[2] - 125), B = { zone: "body" }, M = { zone: "mount" };
    /* bracket on the outside of the frame leg */
    add(slab(ctx, link([[430, 352, 12], [458, 337, 12], [x, y, 17]]), { side: s, in: 87.4, out: 92.4, r: 0, zone: "mount" }));
    [[430, 352], [458, 337]].forEach(function (q) { add(ctx.bolt([q[0], q[1], s * 92.4], [0, 0, s], 8, { washer: true, zone: "bare" })); });
    [-15, 15].forEach(function (e) { add(ctx.plate([[99, y - 13], [112, y - 11], [119, y], [112, y + 10], [99, y + 12]].map(function (q) { return [q[0] * s, q[1]]; }), 5, { rot: [0, -PI / 2, 0], at: [x + e, 0, 0], zone: "mount" })); });
    add(ctx.cyl([x - 21, y, s * 104], [x + 21, y, s * 104], 8, { zone: "bare", kind: "steel" }), ctx.cyl([x - 12, y, s * 104], [x + 12, y, s * 104], 15, B));
    /* tread: two toothed rails, a rounded toothed end and three webs, rising a little outwards */
    function Y(z) { return y + 7 + (z - 118) * dy; }
    function rail(xx) {
      var o = [[118, Y(118) - 8], [204, Y(204) - 8], [204, Y(204) + 3]], n = 8; for (var i = n; i > 0; i--) { var z1 = 118 + 86 * i / n, z0 = 118 + 86 * (i - 1) / n; o.push([z1 - 1, Y(z1) + 8], [lerp(z0, z1, 0.5), Y(z0) + 8], [lerp(z0, z1, 0.35), Y(z0) + 2.5], [z0 + 0.5, Y(z0) + 2.5]); }
      add(ctx.plate(o.map(function (q) { return [q[0] * s, q[1]]; }), 5, { rot: [0, -PI / 2, 0], at: [xx, 0, 0], zone: "body", bevel: 0.5 }));
    }
    if (p.plat) { /* wide platform with windows and steel studs */
      var h = p.plat > 1 ? 9 : 11, X0 = x - 33, X1 = x + 25, win = [], st = [], M4 = new T.Matrix4().makeRotationX(-s * Math.atan(dy)), G = new T.Group(); G.matrixAutoUpdate = true;
      for (var a = 0; a < 2; a++) for (var c = 0; c < 3; c++) win.push([[X0 + 7 + a * 25.5, 127 + c * 26], [X0 + 25.5 + a * 25.5, 127 + c * 26], [X0 + 25.5 + a * 25.5, 147 + c * 26], [X0 + 7 + a * 25.5, 147 + c * 26]]);
      var pl = slab(ctx, [[X0 + 5, 119], [X1 - 5, 119], [X1, 132], [X1, 200], [X1 - 12, 213], [X0 + 12, 213], [X0, 200], [X0, 132]], { in: -h / 2, out: h / 2, r: 6, bevel: 1.2, holes: win.map(function (w) { return w; }), zone: "body" });
      G.add(pl); for (a = 0; a < 5; a++) [X0 + 3.6, X1 - 3.6].forEach(function (q) { st.push([q, 134 + a * 16]); }); [[x - 4, 124], [x - 4, 150], [x - 4, 176], [x - 12, 209], [x + 4, 209]].forEach(function (q) { st.push(q); });
      st.forEach(function (q) { G.add(ctx.lathe([[0, h / 2 - 1], [2.6, h / 2 - 1], [2.6, h / 2 + 4], [1.8, h / 2 + 5], [0, h / 2 + 5]], { axis: "z", at: [q[0], q[1], 0], zone: "pins", kind: "steel", segs: 8 })); });
      /* drawn flat in x and "out"; laid down so that its face looks up */
      G.matrixAutoUpdate = false; G.matrix.makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, dy, s), new T.Vector3(0, 1, -s * dy)).setPosition(0, y + 9 - 118 * dy, 0);
      add(G, ctx.box([20, 10, 16], { at: [x, y + 3, s * 118], r: 2, zone: "body" }));
      return;
    }
    rail(x - 27); rail(x + 18);
    add(ctx.tube([[x - 27, Y(203) - 2, s * 203], [x - 25, Y(212) - 2, s * 213], [x - 4.5, Y(215) - 2, s * 218], [x + 16, Y(212) - 2, s * 213], [x + 18, Y(203) - 2, s * 203]], 1, { rect: [11, 5, 1], up: [0, 1, 0], bend: 9, zone: "body" }));
    [120.5, 148, 176].forEach(function (z) { add(ctx.box([46, 9, 5], { at: [x - 4.5, Y(z) - 3, s * z], r: 1, zone: "body" })); });
    add(ctx.box([20, 10, 14], { at: [x, y + 2, s * 116], r: 2, zone: "body" }), ctx.box([5, 8, 92], { at: [x - 4.5, Y(165) - 3.5, s * 165], rot: [-s * Math.atan(dy), 0, 0], r: 1, zone: "body" }));
  });
});
add("tripleClamps", "tall", function (ctx, add, p) {
  var K = onFork(ctx), F = K.F, y1 = F.lowTop - F.lowH + 1, y0 = y1 - 38; add(BP.get("tripleClamps", "cast")(ctx, p));
  SIDES.forEach(function (s) {
    add(ctx.lathe([[F.R + 0.1, 0], [F.R + 5.5, 0], [F.R + 7.5, 2], [F.R + 7.5, y1 - y0], [F.R + 0.1, y1 - y0]], { axis: K.u, at: K.p(F.off, y0, s * F.half), closed: true, zone: "clamps", kind: "alloy" }));
    [-7, 7].forEach(function (z) { add(ctx.loft([y0 + 1, y1].map(function (h) { return [[-F.R - 4, z - 5], [-F.R - 4, z + 5], [-F.R - 15, z + 5], [-F.R - 15, z - 5]].map(function (q) { return K.p(F.off + q[0], h, s * F.half + q[1]); }); }), { steps: 1, zone: "clamps", kind: "alloy" })); });
    [10, 27].forEach(function (h) { add(ctx.bolt(K.p(F.off - F.R - 10, y0 + h, s * F.half + 12), [0, 0, 1], 5, { head: "socket", zone: "hardware" })); });
  });
});})();
