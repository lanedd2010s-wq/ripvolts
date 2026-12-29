/* Altis Sigma MX: the shapes only this bike has. Families are "altis-sigma:<name>".
   Chain, sprocket and round motor cap on the RIGHT (+z); discs, gear cover and stand on the LEFT (-z).
   Outlines come from geometry.json; anything hidden in the photos is marked "guess" below. Millimetres, bike axes. */
(function () {
"use strict";
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, SIDES = [1, -1], ID = "altis-sigma:";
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

/* ===================================================================== shared positions */
var BEAM = [[912, 936, 17, 42, 22], [862, 922, 42, 46, 24], [799, 903, 62, 50, 24], [691, 864, 80, 50, 24], [628, 839, 84, 50, 24], [545, 804, 87, 50, 24], [512, 780, 90, 50, 24]];
var POST = [[522, 792, 92, 44, 24], [496, 732, 97, 50, 24], [477, 684, 101, 54, 24], [475, 567, 104, 55, 24], [477, 464, 105, 55, 24], [477, 362, 105, 52, 24]];
var JOINT = [515, 780];
var ARM = [[496, 461, 78, 36, 22], [452, 462, 81, 38, 22], [432, 462, 83, 44, 22], [400, 452, 91, 54, 22], [310, 420, 95, 70, 22], [213, 380, 96, 62, 22], [117, 345, 97, 52, 22], [52, 309, 98, 42, 22]];
var BRIDGE = [345, 451];
var CROSS = { shock: [478, 690, 30, 92], top: [514, 782, 26, 80], low: [478, 384, 22, 95], rearMotor: [530, 527, 22, 92], frontMotor: [702, 372, 26, 74], nose: [748, 462, 24, 74], front: [832, 768, 24, 60] };
function armAt(x) { var A = ARM.slice().reverse(); return { y: tab(A.map(function (p) { return [p[0], p[1]]; }), x), z: tab(A.map(function (p) { return [p[0], p[2]]; }), x), h: tab(A.map(function (p) { return [p[0], p[3]]; }), x) }; }
var RAIL = [[505, 786, 62], [440, 786, 58], [393, 789, 54], [254, 826, 46], [118, 871, 40], [90, 880, 37]];
function shroudZ(x) { return ease([[561, 112], [700, 116], [830, 126], [900, 136], [1000, 144], [1071, 145]], x); }

/* ===================================================================== FRAME */
add("frame", "cage", function (ctx, add) {
  var Z = { zone: "frame" }, L = lite(ctx), hb = ctx.P.headBottom, ht = ctx.P.headTop, len = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]);
  /* head tube with thick ends, bearing cups */
  add(ctx.lathe([[21, 0], [27, 0], [28, 1.5], [28, 16], [26, 20], [26, len - 20], [28, len - 16], [28, len - 1.5], [27, len], [21, len]], { axis: ctx.head.dir, at: hb, closed: true, zone: "frame" }));
  [[-1, 8], [len - 7, 8]].forEach(function (q) { var p = ctx.head.origin.clone().addScaledVector(ctx.head.dir, q[0]); add(ctx.lathe([[14, 0], [22, 0], [22, q[1]], [14, q[1]]], { axis: ctx.head.dir, at: p, closed: true, zone: "bare", kind: "steel" })); });
  SIDES.forEach(function (s) {
    add(beam(ctx, BEAM, s, Z), beam(ctx, POST, s, Object.assign({ bend: 40 }, Z)));
    /* cage: round upper brace, thin slanted strut, thick lower bar with the upward kink */
    add(ctx.tube(mz([[488, 666, 100], [564, 700, 95], [691, 751, 86], [764, 780, 82], [796, 778, 80], [818, 764, 72]], s), 26, { bend: 90, zone: "frame" }));
    add(ctx.tube(mz([[532, 541, 100], [569, 606, 98], [634, 725, 91]], s), 16, { bend: 120, zone: "frame" }));
    add(beam(ctx, [[494, 534, 102, 32, 26], [584, 548, 102, 32, 26], [652, 553, 100, 32, 26], [701, 581, 98, 34, 26], [735, 644, 94, 34, 26], [774, 707, 87, 32, 25], [806, 752, 74, 30, 24], [838, 769, 66, 30, 24]], s, Object.assign({ bend: 34, r: 8 }, Z)));
    /* curved cradle round the motor, down to the foot of the post */
    add(beam(ctx, [[708, 586, 93, 34, 22], [738, 498, 88, 38, 24], [751, 448, 82, 38, 24], [728, 397, 80, 38, 24], [691, 377, 80, 38, 24], [603, 362, 83, 38, 24], [540, 363, 92, 38, 24], [486, 370, 102, 38, 24]], s, Object.assign({ bend: 42, r: 8 }, Z)));
    /* down tube from the cage to the head: hidden by the shroud, guess */
    add(beam(ctx, [[828, 766, 42, 32, 20], [880, 834, 26, 34, 20], [936, 882, 11, 36, 18]], s, Z));
    add(flat(ctx, [[848, 908], [905, 925], [928, 893], [884, 852], [862, 850]], 28, 32, s, { zone: "frame", holes: [{ at: [884, 890], r: 11 }] }));
    /* forged joint with the big round bolt, pivot boss */
    add(ring(ctx, JOINT[0], JOINT[1], s > 0 ? 74 : -106, s > 0 ? 106 : -74, 9, 25, Z));
    add(ring(ctx, 496, 459, s > 0 ? 92 : -119, s > 0 ? 119 : -92, 9, 23, Z));
    /* post foot: peg ears bolt here */
    add(flat(ctx, [[450, 399], [505, 399], [503, 362], [492, 350], [462, 350], [451, 362]], 117, 121, s, { zone: "frame", smooth: false }));
    /* shock clevis on its cross tube: guess */
    add(flat(ctx, link([[478, 690, 19], [420, 660, 15]]), 21, 27, s, { zone: "frame", holes: [{ at: [420, 660], r: 5.5 }] }));
    /* mounting lugs: motor, battery floor, seat and shroud */
    add(flat(ctx, link([[530, 527, 14], [556, 508, 11]]), 54, 60, s, { zone: "frame", holes: [{ at: [556, 508], r: 4.5 }] }));
    add(flat(ctx, link([[702, 372, 15], [684, 392, 11]]), 60, 66, s, { zone: "frame", holes: [{ at: [684, 392], r: 4.5 }] }));
    add(flat(ctx, [[655, 842], [686, 852], [681, 812], [664, 806]], 95, 99, s, { zone: "frame", holes: [{ at: [671, 820], r: 3.5 }] }));
    add(rod(ctx, 672, 819, s * 97, s * (shroudZ(672) - 5), 12, Z));
    add(rod(ctx, 884, 838, s * 30, s * (shroudZ(884) - 6), 12, Z));
    if (!L) {
      [[[512, 545, 100], [1, 0.12, 0], 33], [[727, 641, 95], [0.5, 0.87, 0], 0], [[490, 667, 100], [1, 0.45, 0], 27.5], [[624, 707, 92], [0.5, 0.87, 0], 17.5], [[540, 554, 100], [0.5, 0.87, 0], 17.5]].forEach(function (w) { if (w[2]) add(ctx.weld([w[0][0], w[0][1], s * w[0][2]], w[1], w[2], { zone: "frame", r: 2 })); });
    }
  });
  /* cross tubes */
  Object.keys(CROSS).forEach(function (k) { var c = CROSS[k]; add(rod(ctx, c[0], c[1], -c[3], c[3], c[2], Z)); if (!L) SIDES.forEach(function (s) { add(ctx.weld([c[0], c[1], s * (c[3] - (k === "front" || k === "nose" || k === "frontMotor" ? 4 : 0.5))], [0, 0, 1], c[2] + 1, { zone: "frame", r: 2 })); }); });
  /* sheet between the beams that carries the lock and the charge socket: guess */
  add(ctx.loft([[861, 950, 34], [838, 938, 43], [778, 914, 58], [738, 899, 63], [690, 888, 68], [640, 874, 70]].map(function (p) { return [[p[0], p[1] - 6, -p[2]], [p[0], p[1], -p[2] + 5], [p[0], p[1], p[2] - 5], [p[0], p[1] - 6, p[2]]]; }), { open: true, thickness: 3, steps: 2, zone: "frame" }));
});

/* ===================================================================== SUBFRAME (hidden in the photos: guess) */
add("subframe", "rails", function (ctx, add) {
  var Z = { zone: "subframe" };
  SIDES.forEach(function (s) {
    add(ctx.tube(mz(RAIL, s), 22, { bend: 80, zone: "subframe" }), ctx.tube(mz([[468, 694, 66], [356, 746, 58], [222, 828, 47]], s), 20, { bend: 90, zone: "subframe" }));
    add(ctx.cyl([90, 880, s * 37], [86, 881.3, s * 36.6], 20, { zone: "plugs", kind: "rubber" }));
    add(flat(ctx, link([[514, 782, 17], [492, 786, 12]]), 60, 66, s, Object.assign({ holes: [{ at: [514, 782], r: 13.2 }] }, Z)));
    add(flat(ctx, link([[478, 690, 19], [460, 697, 11]]), 63, 69, s, Object.assign({ holes: [{ at: [478, 690], r: 15.2 }] }, Z)));
    /* seat pads and side panel tabs */
    [[440, 58], [300, 49], [160, 42]].forEach(function (q) { var y = tab(RAIL.slice().reverse().map(function (p) { return [p[0], p[1]]; }), q[0]); add(ctx.box([26, 9, 18], { at: [q[0], y + 13, s * q[1]], r: 2.5, rot: [0, 0, q[0] < 390 ? -0.28 : 0], zone: "plugs", kind: "rubber" })); });
    [[400, 757, 60, 108], [268, 800, 50, 91]].forEach(function (q) { add(ctx.cyl([q[0], q[1], s * q[2]], [q[0], q[1], s * q[3]], 10, Z), flat(ctx, link([[q[0], q[1], 9], [q[0], q[1] + (q[0] > 390 ? 26 : 16), 8]], 14), q[2] - 5, q[2] - 1, s, Z)); });
  });
  [[330, 806, 49, 16], [128, 868, 40, 16]].forEach(function (c) { add(rod(ctx, c[0], c[1], -c[2], c[2], c[3], Z)); });
  add(ctx.loft([[136, 866, 37], [114, 873, 36], [92, 880, 34]].map(function (p) { return [[p[0], p[1], -p[2]], [p[0], p[1] + 1, 0], [p[0], p[1], p[2]]]; }), { open: true, thickness: 3, steps: 2, zone: "subframe" }));
});

/* ===================================================================== SWINGARM */
add("swingarm", "taper", function (ctx, add) {
  var Z = { zone: "arm" }, L = lite(ctx);
  SIDES.forEach(function (s) {
    add(beam(ctx, ARM, s, { bend: 34, r: 5, zone: "arm" }));
    /* pressed line along the outside */
    var A = [[404, 0.05], [376, 0.3], [310, 0.4], [213, 0.4], [140, 0.3], [112, 0.05]].map(function (k) { var q = armAt(k[0]); return [k[0], q.y - 1, q.z + 10.8, q.h * k[1], 2.4]; });
    add(beam(ctx, A, s, { bend: 30, r: 1, zone: "armLine" }));
    /* one-piece dropout with the axle slot */
    var hw = 11, slot = [[-24, 280.5], [24, 280.5], [27, 288], [24, 295.5], [-24, 295.5], [-27, 288]];
    add(flat(ctx, soft([[76, 338], [66, 297], [30, 266], [-34, 264], [-46, 276], [-46, 302], [-32, 313], [10, 314], [38, 325]], 9), 98 - hw, 98 + hw, s, { zone: "arm", bevel: 2, holes: [slot] }));
    /* pivot boss with seal */
    add(ring(ctx, 496, 459, s > 0 ? 64 : -90, s > 0 ? 90 : -64, 9, 18.5, Z), ring(ctx, 496, 459, s > 0 ? 90 : -92, s > 0 ? 92 : -90, 9, 17, { zone: "bare", kind: "black" }));
    /* shock yoke: two plates from pivot tube and bridge down to the lower eye (guess) */
    add(flat(ctx, [[326, 441], [331, 462], [380, 470], [484, 476], [510, 467], [512, 448], [496, 432], [432, 362], [410, 353], [391, 364], [364, 424]], 29, 35, s, { zone: "arm", holes: [{ at: [410, 372], r: 5.5 }, [[404, 402], [446, 402], [474, 436], [462, 452], [400, 450], [388, 436]]] }));
    add(ring(ctx, 410, 372, s > 0 ? 20 : -29, s > 0 ? 29 : -20, 5.5, 11, Z));
    if (!L) { add(ctx.weld([BRIDGE[0], BRIDGE[1], s * 84], [0, 0, 1], 38, { zone: "arm", r: 2.2 })); }
    /* cable guide on top of the left arm */
    if (s < 0) [290, 170].forEach(function (x) { var q = armAt(x); add(ctx.box([16, 10, 12], { at: [x, q.y + q.h / 2 + 3, -(q.z - 2)], r: 2, rot: [0, 0, 0.38], zone: "slider", kind: "plastic" })); });
  });
  add(rod(ctx, 496, 459, -66, 66, 35, Z));
  add(ctx.loft([-86, 86].map(function (z) { var P = [], k; [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (c, q) { for (k = 0; k <= 3; k++) { var a = (q + k / 3) * PI / 2; P.push([BRIDGE[0] + c[0] * 14 + Math.cos(a) * 8, BRIDGE[1] + c[1] * 5.5 + Math.sin(a) * 7.5, z]); } }); return P; }), { zone: "arm" }));
  /* rubbing strip where the chain passes under the right arm */
  add(ctx.box([46, 3, 15], { at: [452, 441.6, 73], r: 1.2, zone: "slider", kind: "plastic" }));
});

add("axleBlocks", "cheeks", function (ctx, add) {
  SIDES.forEach(function (s) {
    add(flat(ctx, [[-22, 268], [23, 268], [23, 308], [-22, 308]], 109.2, 113.6, s, { zone: "block", kind: "alloy", bevel: 1.4, holes: [{ at: [0, 288], r: 6.4 }] }));
    add(flat(ctx, [[-13, 281], [13, 281], [13, 295], [-13, 295]], 88, 109.4, s, { zone: "block", kind: "alloy", holes: [{ at: [0, 288], r: 6.4 }] }));
    /* adjuster screw out of the back of the dropout, with lock nut */
    add(ctx.cyl([-14, 288, s * 98], [-66, 288, s * 98], 7, { zone: "bare", kind: "steel" }), ctx.bolt([-66, 288, s * 98], [-1, 0, 0], 7, { zone: "bare" }), ctx.bolt([-44, 288, s * 98], [-1, 0, 0], 7, { nut: true, zone: "bare" }));
    if (!lite(ctx)) for (var i = -4; i <= 4; i++) add(ctx.box([0.9, i % 4 ? 4 : 7, 0.5], { at: [i * 4.6, 304 - (i % 4 ? 0 : 1.5), s * 113.7], r: 0.15, zone: "marks", kind: "black" }));
  });
});

/* ===================================================================== SHOCK */
add("shock", "upright", function (ctx, add, p) {
  var a = new T.Vector3(410, 372, 0), b = new T.Vector3(420, 660, 0), D = b.clone().sub(a).normalize(), Len = a.distanceTo(b), L = lite(ctx);
  function at(t, off) { var q = a.clone().addScaledVector(D, t); if (off) q.add(new T.Vector3(-D.y, D.x, 0).multiplyScalar(off)); return q; }
  function rev(pr, t, zone, kind) { return ctx.lathe(pr, { axis: D, at: at(t), zone: zone, kind: kind || "alloy" }); }
  [[0, 372], [Len, 660]].forEach(function (e) { var c = at(e[0]); add(ring(ctx, c.x, c.y, -17, 17, 8, 14, { zone: "body", kind: "alloy" }), ring(ctx, c.x, c.y, -20, 20, 5.2, 8, { zone: "bare", kind: "steel" })); });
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
  /* side reservoir behind the top of the body, blue adjuster on its end */
  function res(pr, t, zone, kind) { return ctx.lathe(pr, { axis: D, at: at(t, 44), zone: zone, kind: kind || "alloy" }); }
  var r0 = Len - 152;
  add(res([[0, 0], [15, 0], [17, 2], [17, 98], [15, 101], [0, 101]], r0, "reservoir"), res([[17, 0], [17.7, 0.6], [17.7, 5.4], [17, 6]], r0 + 12, "body"), res([[17, 0], [17.7, 0.6], [17.7, 5.4], [17, 6]], r0 + 82, "body"));
  add(ctx.tube([at(Len - 34, 6), at(Len - 34, 44)], 20, { zone: "body", kind: "alloy", bend: 0 }), res([[0, 0], [13, 0], [13, 16], [0, 16]], Len - 52, "body"));
  add(ctx.lathe([[0, 0], [9, 0], [9, 7], [7.6, 8.6], [0, 8.6]], { axis: [0, 0, 1], at: at(Len - 34, 44).add(new T.Vector3(0, 0, 9)), zone: "adjuster", kind: "alloy", segs: 24 }));
  add(res([[0, 0], [10, 0], [10, 6], [8, 8], [0, 8]], Len - 36, "adjuster"), ctx.lathe([[0, 0], [8, 0], [8, 5], [0, 6]], { axis: [0, 0, 1], at: at(22).add(new T.Vector3(0, 0, 14)), zone: "adjuster", kind: "alloy", segs: 20 }));
});

/* ===================================================================== PEGS, STAND, CHAIN COVER */
add("pegs", "saw", function (ctx, add) {
  var c = ctx.P.pegPivotR, x = 474, y = c[1] + 3, L = lite(ctx), wT = 15;
  SIDES.forEach(function (s) {
    var M = { zone: "mount" }, B = { zone: "body" };
    SIDES.forEach(function (q) { add(flat(ctx, [[x - 11, y + q * 10], [x + 11, y + q * 10], [x + 11, y + q * 15], [x - 11, y + q * 15]], 120.5, 142, s, M)); });
    add(flat(ctx, [[x - 12, y - 16], [x + 12, y - 16], [x + 12, y + 16], [x - 12, y + 16]], 120.5, 125, s, M));
    add(ctx.cyl([x, y - 18, s * 134], [x, y + 18, s * 134], 8, { zone: "bare", kind: "steel" }));
    add(ctx.box([20, 18.6, 18], { at: [x, y, s * 135], r: 4, zone: "body" }));
    /* tread: two toothed rails, a rounded tip and three bars */
    var top = y + 9, tip = 218;
    SIDES.forEach(function (q) {
      var t = [[139, top - 15], [tip - 12, top - 15], [tip - 6, top - 6]], n = L ? 6 : 10; for (var i = n; i > 0; i--) { var a = 142 + (tip - 8 - 142) * i / n, b = 142 + (tip - 8 - 142) * (i - 0.5) / n; t.push([a, top - 1], [b, top + 5]); } t.push([142, top - 1], [139, top - 4]);
      var m = ctx.plate(t.map(function (p) { return [p[0] * s, p[1]]; }), 4.5, { bevel: 0.6, zone: "body", at: [x + q * 20, 0, 0], rot: [0, PI / 2 * -1, 0] }); add(m);
    });
    add(ctx.tube([[x - 20, top - 8, s * (tip - 14)], [x - 14, top - 8, s * tip], [x + 14, top - 8, s * tip], [x + 20, top - 8, s * (tip - 14)]], 9, { bend: 10, rect: [13, 5, 1.5], zone: "body" }));
    [146, 170, 194].forEach(function (z) { add(ctx.box([40, 11, 5], { at: [x, top - 9, s * z], r: 1.2, zone: "body" })); });
    add(ctx.box([7, 9, 74], { at: [x, top - 11, s * 178], r: 1.5, zone: "body" }));
    if (!L) { var S = []; for (var i = 0; i < 26; i++) { var u = i / 25, an = u * 5 * 2 * PI; S.push([x + 7 * Math.cos(an), y - 9 + 18 * u, s * (134 + 7 * Math.sin(an))]); } add(ctx.tube(S, 1.8, { spline: true, segs: 6, zone: "bare", kind: "steel" })); }
  });
});

add("kickstand", "long", function (ctx, add) {
  var k = ctx.P.kickstandPivot, f = ctx.P.kickstandFoot, x = k[0] - 2, y = k[1], B = { zone: "bare", kind: "steel" };
  add(flat(ctx, link([[x, y, 13], [470, y + 6, 17]]), 106, 116.5, -1, { zone: "stand", holes: [{ at: [x, y], r: 5 }] }));
  add(flat(ctx, link([[x, y, 11.5], [x - 44, y + 6, 10]]), 118, 127, -1, { zone: "stand", bevel: 1.5 }));
  add(ctx.tube([[x - 34, y + 4.5, -122.5], [x - 80, y + 11, -125], [f[0] + 30, f[1] - 3, -129], [f[0], f[1] - 1, -131]], 17, { bend: 120, zone: "stand" }));
  /* foot turned up so it lies flat on the ground when the stand is down */
  add(ctx.loft([[f[0] + 8, 0.5], [f[0] - 3, 1], [f[0] - 9, 1]].map(function (q) { return circle(0, 0, 1, 16).map(function (c) { return [q[0], f[1] + c[0] * 19 * q[1], -131 + c[1] * 13 * q[1]]; }); }), { zone: "stand", steps: 2 }));
  add(ctx.bolt([x, y, -127], [0, 0, -1], 9, { len: 34, head: "flange", zone: "bare" }));
  if (!lite(ctx)) { var P = []; for (var i = 0; i <= 150; i++) { var u = i / 150, a = u * 13 * 2 * PI, q = [lerp(456, 372, u), lerp(413, 402, u), -130]; P.push([q[0], q[1] + 4.6 * Math.cos(a), q[2] + 4.6 * Math.sin(a)]); } add(ctx.tube(P, 1.8, { bend: 0, segs: 5, zone: "bare", kind: "steel" })); }
  else add(ctx.cyl([456, 413, -130], [372, 402, -130], 10, B));
  add(ctx.cyl([456, 413, -114], [456, 413, -134], 6, B), ctx.cyl([371, 402, -134], [371, 390, -126], 5, B));
});

add("chainGuard", "slotPlate", function (ctx, add) {
  var o = panelPts(ctx, "chainCover"), z0 = 87, Z = { zone: "guard", kind: "alloy" };
  o[4] = [404, 486]; /* keeps 4 mm off the arm */
  add(ctx.plate(o, 4, Object.assign({ z: z0 + 2, bevel: 1, holes: [[[172, 449], [178, 444], [306, 477], [312, 485], [306, 492], [178, 465], [172, 458]]] }, Z)));
  /* folded top lip, two feet on the arm */
  add(ctx.tube([[-46, 421, z0 - 3], [150, 472, z0 - 3], [336, 521, z0 - 3]], 4, Object.assign({ rect: [3.4, 12, 1], bend: 200 }, Z)));
  [[232, 446], [116, 386]].forEach(function (q) { var a = armAt(q[0]), t = a.y + a.h / 2; add(flat(ctx, [[q[0] - 11, t - 4], [q[0] + 11, t + 4], [q[0] + 11, q[1] + 16], [q[0] - 11, q[1] + 14]], z0 + 4, z0 + 7.5, 1, Z)); add(ctx.bolt([q[0], q[1] + 7, z0 + 7.5], [0, 0, 1], 6, { head: "button", zone: "bolts" })); });
});

/* ===================================================================== MOTOR */
add("motor", "side", function (ctx, add) {
  var c = ctx.P.motorCentre, d = ctx.P.driveSprocket, L = lite(ctx), A = { zone: "case", kind: "alloy" }, i;
  function rev(pr, z, zone) { return ctx.lathe(pr, { axis: "z", at: [c[0], c[1], z], zone: zone || "case", kind: "alloy", segs: L ? 32 : 56 }); }
  add(rev([[0, 0], [66, 0], [68, 2], [68, 110], [66, 112], [0, 112]], -56));
  if (L) add(rev([[60, 0], [72, 0], [72, 92], [60, 92]], -48)); else for (i = 0; i < 12; i++) add(rev([[66, 0], [72, 0.8], [72, 3.6], [66, 4.4]], -47 + i * 8));
  /* neck out to the round end cap, clear of the cradle and the chain */
  add(rev([[0, 0], [50, 0], [51, 1], [51, 38], [52, 43], [0, 43]], 54.5));
  /* gear case on the left, reaching back to the output shaft; flat along the bottom above the cradle */
  add(flat(ctx, soft(GEAR, 16), 54, 72, -1, A));
  add(ring(ctx, d[0], d[1], -58, 40, 11, 19, A));
  /* ears to the frame lugs */
  SIDES.forEach(function (s) {
    add(flat(ctx, hull(circle(556, 508, 11, 18).concat([[566, 470], [600, 502], [590, 470]])), 47.5, 53.5, s, A), flat(ctx, hull(circle(684, 392, 11, 18).concat([[672, 408], [650, 382], [656, 400]])), 53.5, 59.5, s, A));
  });
  /* lead block on top */
  add(ctx.box([46, 24, 44], { at: [648, 510, 26], r: 4, zone: "case", kind: "alloy", rot: [0, 0, -0.3] }));
  [12, 26, 40].forEach(function (z) { add(ctx.lathe([[5.5, 0], [9, 0], [9, 7], [5.5, 9]], { axis: [0.5, 0.86, 0], at: [655, 518, z], zone: "seals", kind: "rubber", closed: true })); });
});
var GEAR = [[498, 388], [600, 390], [650, 394], [677, 405], [702, 432], [698, 464], [676, 496], [640, 511], [602, 507], [568, 486], [534, 451], [506, 432], [492, 412]];
add("motorCover", "capAndGear", function (ctx, add) {
  var c = ctx.P.motorCentre, L = lite(ctx), i;
  /* RIGHT: big round cap with rings */
  add(ctx.lathe([[0, 0], [70, 0], [73, 3], [73, 13], [70, 17], [64, 18], [62, 15.5], [57, 15.5], [55, 19], [44, 20.5], [42, 18], [37, 18], [35, 22], [20, 24], [18.5, 21], [12, 21], [11, 23], [0, 23.4]], { axis: "z", at: [c[0], c[1], 98], zone: "cap", kind: "alloy", segs: L ? 36 : 72, crease: 20 }));
  for (i = 0; i < 6; i++) { var a = (i + 0.5) / 6 * 2 * PI; add(ctx.bolt([c[0] + 67 * Math.cos(a), c[1] + 67 * Math.sin(a), 115], [0, 0, 1], 5, { head: "socket", zone: "bolts" })); }
  /* LEFT: flat gear cover with ten silver bolts */
  function scaled(k, h) { return soft(GEAR.map(function (p) { return [lerp(p[0], 610, k), lerp(p[1], 445, h)]; }), 16); }
  add(ctx.plate(soft(GEAR, 16), 9, { z: -76.6, bevel: 2, zone: "gear", kind: "alloy" }), ctx.plate(scaled(0.19, 0.3), 4, { z: -82.5, bevel: 1.4, zone: "gear", kind: "alloy" }));
  [[507, 398], [562, 397], [620, 400], [669, 410], [693, 436], [689, 464], [668, 490], [636, 501], [603, 497], [574, 477], [542, 446], [505, 422]].filter(function (q, k) { return k !== 5 && k !== 8; }).forEach(function (q) { add(ctx.bolt([q[0], q[1], -81], [0, 0, -1], 5, { head: "flange", zone: "bolts" })); });
});
add("primaryDrive", "shaft", function (ctx, add) {
  var d = ctx.P.driveSprocket, z = d[2];
  add(rod(ctx, d[0], d[1], -50, z - 6, 17, { zone: "shaft", kind: "steel" }), ring(ctx, d[0], d[1], 40, 45, 9, 22, { zone: "seal", kind: "rubber" }), ring(ctx, d[0], d[1], 45, z - 12, 8.5, 13.5, { zone: "shaft", kind: "steel" }));
});

/* ===================================================================== BATTERY */
function batteryOutline(ctx) { var o = panelPts(ctx, "batteryBox"); /* a little inside the measured slab so it lifts out past the cage */ return o.map(function (p) { return [p[0] === 779 ? 772 : p[0], p[1] < 560 ? p[1] + 5 : p[1]]; }); }
add("battery", "slab", function (ctx, add) {
  var o = batteryOutline(ctx), L = lite(ctx), W = 61, i;
  function span(x) { var ys = []; o.forEach(function (p, k) { var q = o[(k + 1) % o.length]; if ((p[0] - x) * (q[0] - x) <= 0 && p[0] !== q[0]) ys.push(lerp(p[1], q[1], (x - p[0]) / (q[0] - p[0]))); }); return [Math.min.apply(null, ys), Math.max.apply(null, ys)]; }
  add(ctx.plate(o, W * 2, { bevel: 4, zone: "case", kind: "plastic" }));
  /* upright grooves: raised bars on both sides leave the gaps */
  var n = L ? 9 : 13; for (i = 0; i < n; i++) { var x = lerp(522, 762, i / (n - 1)), s = span(x), h = s[1] - s[0] - 26; if (h < 14) continue; SIDES.forEach(function (q) { add(ctx.box([240 / (n - 1) - 6, h, 8], { at: [x, (s[0] + s[1]) / 2, q * (W + 2)], r: 2, zone: "bars", kind: "plastic" })); }); }
  /* lifting strap and main plug on top */
  add(ctx.tube([[596, 724, 0], [600, 750, 0], [622, 764, 0], [650, 763, 0], [668, 752, 0], [672, 742, 0]], 6, { spline: true, rect: [5, 26, 2], zone: "handle", kind: "rubber" }));
  add(ctx.box([30, 26, 34], { at: [718, 742, 26], r: 4, rot: [0, 0, -0.5], zone: "plug", kind: "plastic" }), ctx.box([22, 18, 24], { at: [566, 712, -30], r: 3, rot: [0, 0, 0.66], zone: "plug", kind: "plastic" }));
});
add("batteryTray", "floor", function (ctx, add) {
  var Z = { zone: "tray" };
  /* floor under the pack (guess), lips and four feet out to the cage bar */
  add(ctx.loft([[508, 550], [580, 557], [650, 565], [682, 582], [712, 600]].map(function (p) { return [[p[0], p[1] + 9, -70], [p[0], p[1], -69], [p[0], p[1], 0], [p[0], p[1], 69], [p[0], p[1] + 9, 70]]; }), { open: true, thickness: 3, steps: 1, side: -1, zone: "tray" }));
  SIDES.forEach(function (s) {
    [[572, 556], [664, 573]].forEach(function (q) { add(ctx.box([26, 30, 4], { at: [q[0], q[1] - 13, s * 66], r: 1, zone: "tray" }), ctx.box([26, 4, 28], { at: [q[0], q[1] - 26, s * 78], r: 1, zone: "tray" })); add(ctx.bolt([q[0], q[1] - 28, s * 78], [0, -1, 0], 6, { zone: "bolts" })); });
    /* clamp from the upper brace on to the top corner of the pack */
    add(flat(ctx, link([[588, 708, 10], [596, 690, 10]]), 70, 74, s, Z), ctx.cyl([590, 710, s * 70], [590, 710, s * 84], 9, Z), ctx.bolt([596, 690, s * 74], [0, 0, s], 6, { head: "button", zone: "bolts" }));
  });
});

/* ===================================================================== HEAT SINK (taken to be the controller: guess) */
add("controller", "tower", function (ctx, add) {
  var L = lite(ctx), O = [820, 511], u = [0.139, 0.990], H = 214, W = 62;
  function at(f, h) { return [O[0] + u[1] * f + u[0] * h, O[1] - u[0] * f + u[1] * h]; }
  function sl(f0, f1, h0, h1) { return [at(f0, h0), at(f1, h0), at(f1, h1), at(f0, h1)]; }
  add(ctx.plate(sl(-14, 0, 0, H), W * 2, { bevel: 2, zone: "case", kind: "alloy" }));
  var n = L ? 11 : 19, i; for (i = 0; i < n; i++) add(ctx.plate([at(-1, 3), at(22, 3), at(26, 10), at(26, H - 12), at(20, H - 3), at(-1, H - 3)], 2.6, { z: lerp(-W + 4, W - 4, i / (n - 1)), bevel: 0.4, zone: "case", kind: "alloy" }));
  /* side rails seen under the shroud edge */
  SIDES.forEach(function (s) {
    add(flat(ctx, [at(-14, 0), at(20, 0), at(28, 12), at(28, H - 14), at(20, H), at(-14, H)], W, W + 4, s, { zone: "case", kind: "alloy" }));
    var lo = at(-6, 34), hi = at(-7, 204);
    add(flat(ctx, link([[752, 500, 10], [lo[0], lo[1], 12]]), W + 4, W + 7.5, s, { zone: "bracket" }), ctx.cyl([752, 500, s * (W + 4)], [752, 500, s * 79], 12, { zone: "bracket" }));
    add(flat(ctx, link([[832, 768, 15.5], [hi[0], hi[1] - 4, 10]]), 27, 31, s, { zone: "bracket", holes: [{ at: [832, 768], r: 12.2 }] }), ctx.box([26, 5, 20], { at: [hi[0] - 4, hi[1] + 10, s * 30], r: 1, zone: "bracket" }));
    add(ctx.bolt([lo[0], lo[1], s * (W + 7.5)], [0, 0, s], 6, { zone: "bolts" }), ctx.bolt([752, 500, s * (W + 7.5)], [0, 0, s], 5, { zone: "bolts" }));
    /* spacer that holds the foot of the shroud */
    var q = [834, 641]; add(ctx.cyl([q[0], q[1], s * (W + 3)], [q[0], q[1], s * (tab([[561, 112], [830, 126]], 830) - 16)], 12, { zone: "bracket" }));
  });
  add(ctx.plate(sl(-44, -13, 36, 182), 100, { bevel: 3, zone: "ends", kind: "plastic" }));
  [-28, 0, 28].forEach(function (z) { var p = at(-34, 37); add(ctx.lathe([[0, 0], [9, 0], [9, 8], [7, 14], [0, 14]], { axis: [-0.3, -0.95, 0], at: [p[0], p[1], z], zone: "plugs", kind: "rubber", segs: 18 })); });
  var t = at(-30, 181); add(ctx.box([24, 16, 60], { at: [t[0], t[1] + 5, 0], r: 3, zone: "plugs", kind: "plastic" }));
});

/* ===================================================================== WIRING */
add("wiring", "routed", function (ctx, add) {
  var O = 820, L = lite(ctx), R = { spline: true, kind: "rubber", segs: L ? 6 : 10 };
  function w(zone, d, P) { add(ctx.tube(P, d, Object.assign({}, R, { zone: zone, step: L ? 22 : 10 }))); }
  /* three orange motor leads, motor block to controller, seen through the cage on the right */
  [[12, -28], [26, 0], [40, 28]].forEach(function (q, i) { w("phase", 10, [[657, 522, q[0]], [668, 540, q[0] + 6], [700, 566, lerp(q[0], q[1], 0.4) + 8], [742, 572, lerp(q[0], q[1], 0.7)], [775, 552, q[1]], [787, 536, q[1]]]); });
  /* battery leads */
  w("power", 9, [[728, 757, 32], [752, 772, 34], [786, 760, 24], [806, 722, 16], [812, 706, 14]]); w("ground", 9, [[728, 757, 20], [750, 778, 12], [786, 768, 4], [808, 724, 0], [814, 706, -2]]);
  /* loom from the controller along the inside of the left beam to the bars, and back to the tail */
  w("loom", 10, [[816, 706, -20], [806, 760, -40], [790, 850, -44], [822, 878, -30], [856, 902, -12], [872, 930, -13], [869, 958, -24]]);
  /* the last stretch, up to the bars, turns with them */
  var up = ctx.tube([[869, 958, -24], [866, 1000, -50], [870, 1036, -46], [884, 1056, -30]], 10, Object.assign({}, R, { zone: "loom" })); up.userData.steer = true; add(up);
  w("loom", 8, [[790, 850, -44], [720, 838, -56], [628, 800, -60], [540, 758, -62], [490, 750, -50], [440, 762, -44], [300, 796, -36], [150, 846, -26], [96, 889, -16], [40, 917, -6], [-46, 936, 0]]);
  w("charge", 7, [[796, 910, 0], [788, 896, 6], [768, 860, 14], [742, 800, 18], [724, 760, 22]]);
  w("signal", 5, [[856, 904, -16], [858, 918, -8], [863, 928, 0]]);
  if (!L) [[720, 838, -56], [540, 758, -62], [300, 796, -36], [150, 846, -26]].forEach(function (p) { add(ctx.sphere(12.5, { at: p, segs: 10, zone: "clips", kind: "plastic" })); });
});

/* ===================================================================== BRAKE DISCS: big triangle cut-outs */
["front", "rear"].forEach(function (e) {
  add(e + "Disc", "triangles", function (ctx, add, p) {
    var F = e === "front", a = ctx.P[e + "Axle"], R = (p.dia || (F ? ctx.S.discFront : ctx.S.discRear)) / 2, z = F ? ctx.S.discFrontZ : ctx.S.discRearZ, L = lite(ctx), n = F ? 14 : 12, r0 = 58, r1 = R - (F ? 27 : 22), H = [], i, k, out = [], M = L ? 72 : 168;
    for (i = 0; i < M; i++) { var q = i / M * 2 * PI, r = R - 1.6 + 1.6 * Math.cos(q * n); out.push([r * Math.cos(q), r * Math.sin(q)]); }
    /* triangles point in and out by turns */
    function P(r, t) { return [r * Math.cos(t), r * Math.sin(t)]; }
    function tri(A) { var o = []; for (var j = 0; j < 3; j++) { var a0 = A[(j + 2) % 3], b = A[j], c = A[(j + 1) % 3]; [0, 0.5, 1].forEach(function (t) { var m = lerp(0.13, 0, t * 2 > 1 ? 1 : t * 2), k = t <= 0.5 ? 0.13 * (1 - 2 * t) : 0, l = t > 0.5 ? 0.13 * (2 * t - 1) : 0, s = t === 0.5 ? 0.055 : 0; o.push([b[0] + (a0[0] - b[0]) * (k + s) + (c[0] - b[0]) * (l + s), b[1] + (a0[1] - b[1]) * (k + s) + (c[1] - b[1]) * (l + s)]); }); } return o; }
    var st = 2 * PI / n, gap = F ? 3.4 : 2.8;
    for (i = 0; i < n; i++) { var c = i * st, up = i % 2, w1 = st * 0.92 - gap / r1, w0 = st * 0.92 - gap / r0; if (up) H.push(tri([P(r0 + 1, c), P(r1, c + w1), P(r1, c - w1)])); else H.push(tri([P(r1 - 2, c), P(r0, c - w0 * 0.86), P(r0, c + w0 * 0.86)])); }
    for (i = 0; i < n; i++) for (k = 0; k < (L ? 1 : 2); k++) { var t = (i + k * 0.5) * st, rr = R - (k ? 9 : 16); H.push(circle(rr * Math.cos(t), rr * Math.sin(t), 3, 10)); }
    var pc = 50; for (i = 0; i < 4; i++) H.push(circle(pc * Math.cos(i * PI / 2), pc * Math.sin(i * PI / 2), 3.3, 12)); H.push(circle(0, 0, 38, L ? 28 : 44));
    add(ctx.plate(out, 3.2, { at: [a[0], a[1], z], bevel: 0.3, holes: H, zone: "track", kind: "steel" }));
    for (i = 0; i < 4; i++) add(ctx.bolt([a[0] + pc * Math.cos(i * PI / 2), a[1] + pc * Math.sin(i * PI / 2), z - 1.6], [0, 0, -1], 6, { head: "button", zone: "bolts" }));
  });
});

/* ===================================================================== FRONT END */
/* tall six-sided plate, folded down the middle, on the fork */
add("numberPlate", "folded", function (ctx, add) {
  /* [distance down the plate 0..1, half width], along the measured front edge */
  var E = [[985, 1042], [1005, 1004], [1031, 950], [1053, 893]], rows = [[0, 40], [0.14, 66], [0.34, 74], [0.62, 68], [0.86, 52], [1, 38]];
  function edge(t) { return [tab(E.map(function (p, i) { return [i / 3, p[0]]; }), t), tab(E.map(function (p, i) { return [i / 3, p[1]]; }), t)]; }
  function row(t, w, lift) { var p = edge(t), o = []; [-1, -0.94, -0.5, -0.04, 0, 0.04, 0.5, 0.94, 1].forEach(function (k) { var a = Math.abs(k), back = 5 * Math.max(0, a - 0.04) / 0.96 * w / 12 + (a > 0.97 ? 4 : 0); o.push([p[0] - back * 0.9 + lift, p[1] - back * 0.38 + lift * 0.4, k * w]); }); return o; }
  function R(t) { return tab(rows, t); }
  var T1 = [0, 0.05, 0.14, 0.24, 0.34, 0.48, 0.62, 0.74, 0.86, 0.95, 1];
  add(ctx.loft(T1.map(function (t) { return row(t, R(t), 0); }), { open: true, thickness: 3, steps: 1, zone: "plate", kind: "plastic", crease: 14 }));
  /* raised inner field, same six sides */
  add(ctx.loft([0.12, 0.2, 0.34, 0.48, 0.62, 0.74, 0.82].map(function (t) { return row(t, R(t) - 15 - (t < 0.15 ? 12 : 0), 1.8); }), { open: true, thickness: 1.6, steps: 1, zone: "field", kind: "plastic", crease: 14 }));
  SIDES.forEach(function (s) {
    var a = edge(0.1), b = edge(0.9); add(ctx.bolt([a[0] - 6, a[1] - 2, s * 17], [0.92, 0.38, 0], 5, { head: "button", zone: "bolts" }), ctx.bolt([b[0] - 5, b[1] - 1, s * 22], [0.92, 0.38, 0], 5, { head: "button", zone: "bolts" }));
    /* stays back to the clamps */
    add(ctx.tube([[a[0] - 10, a[1] - 3, s * 17], [a[0] - 26, a[1] - 5, s * 17], [a[0] - 38, a[1] - 14, s * 17]], 8, { bend: 10, zone: "bracket", kind: "plastic" }), ctx.tube([[b[0] - 9, b[1] - 2, s * 22], [b[0] - 36, b[1] - 12, s * 24], [b[0] - 52, b[1] - 24, s * 26]], 8, { bend: 14, zone: "bracket", kind: "plastic" }));
  });
});

/* ===================================================================== PLASTICS */
/* curved side panel with a rolled edge; f(x) gives the outer face */
function skin(ctx, o, s, f, opt) {
  var roll = opt.roll == null ? 5 : opt.roll, W = opt.rollW || 13;
  return ctx.panel(o, Object.assign({ side: s, thickness: 3, edge: lite(ctx) ? 34 : 17, zAt: function (x, y, d) { var k = 1 - clamp(d / W, 0, 1); return s * (f(x, y) - roll * k * k); }, kind: "plastic" }, opt));
}
function shroudFace(x, y) { return shroudZ(x) - 0.045 * Math.max(0, 850 - y) + 5 * smooth((y - 775) / 26) * smooth((x - 700) / 70); } /* pressed step under the top edge */
add("sideShrouds", "deepV", function (ctx, add) {
  var o = panelPts(ctx, "shroud");
  SIDES.forEach(function (s) {
    add(skin(ctx, o, s, shroudFace, { zone: "panel" }));
    [[672, 819], [884, 838], [834, 641]].forEach(function (b) { var z = shroudFace(b[0], b[1]); add(ctx.lathe([[3, 0], [10, 0], [10, 1.6], [3, 2]], { axis: [0, 0, s], at: [b[0], b[1], s * (z - 0.6)], zone: "trim", kind: "plastic", closed: true, segs: 20 }), ctx.bolt([b[0], b[1], s * (z + 1.2)], [0, 0, s], 6, { head: "button", zone: "bolts" })); });
  });
});
function sideZ(x) { return ease([[110, 70], [200, 88], [300, 101], [400, 114], [452, 122], [490, 123]], x); }
function coverZ(x) { return ease([[477, 109], [640, 109], [740, 99], [800, 86], [840, 71]], x); }
add("sidePanels", "tailAndBeam", function (ctx, add) {
  var a = panelPts(ctx, "sidePanel"), b = panelPts(ctx, "beamCover");
  SIDES.forEach(function (s) {
    add(skin(ctx, a, s, sideZ, { zone: "side" }), skin(ctx, b, s, coverZ, { zone: "cover", roll: 3, rollW: 9 }));
    [[400, 757], [268, 800]].forEach(function (q) { add(ctx.bolt([q[0], q[1], s * (sideZ(q[0]) + (q[0] < 300 ? 0 : 0))], [0, 0, s], 6, { head: "button", washer: true, zone: "bolts" })); });
    [[560, 822], [700, 882], [790, 915]].forEach(function (q) { var z = coverZ(q[0]), zi = tab([[545, 99], [691, 92], [799, 74], [862, 54]], q[0]); add(ctx.cyl([q[0], q[1], s * (zi - 2)], [q[0], q[1], s * (z - 2)], 10, { zone: "trim", kind: "plastic" }), ctx.bolt([q[0], q[1], s * z], [0, 0, s], 6, { head: "button", zone: "bolts" })); });
  });
});
/* plain white shapes that follow the V and the side panel; only on this bike's own panels */
add("graphics", "slashes", function (ctx, add) {
  var o = { zone: "mark", thickness: 2.2, roll: 1.4, rollW: 3, edge: lite(ctx) ? 24 : 11 };
  function own(slot) { var p = ctx.partParams(slot); return !p.none && String(p.family).indexOf(ID) === 0; }
  SIDES.forEach(function (s) {
    if (own("sideShrouds")) [[[846, 826], [905, 846], [944, 834], [902, 752], [857, 668], [846, 660], [838, 672], [872, 756], [884, 800]], [[640, 790], [742, 797], [800, 790], [806, 774], [716, 776], [652, 779]]].forEach(function (q) { add(skin(ctx, q, s, function (x, y) { return shroudFace(x, y) + 2.4; }, o)); });
    if (own("sidePanels")) add(skin(ctx, [[250, 780], [330, 706], [440, 668], [446, 690], [420, 712], [340, 742], [270, 800]], s, function (x) { return sideZ(x) + 2.4; }, o));
  });
});
add("tail", "blade", function (ctx, add) {
  var S = [[86, 922, 895, 66], [40, 930, 905, 64], [-16, 939, 920, 55], [-60, 946, 933, 43], [-98, 952, 943, 29], [-120, 955, 950, 17], [-130, 954, 951.5, 7]];
  function ringAt(q, lift) { var w = q[3], t = q[1], b = q[2]; return [[q[0], b, -w], [q[0], lerp(b, t, 0.55), -w + 0.6], [q[0], t - 2, -w * 0.93], [q[0], t + 0.6, -w * 0.78], [q[0], t + 1.8, -w * 0.4], [q[0], t + 2.4, 0], [q[0], t + 1.8, w * 0.4], [q[0], t + 0.6, w * 0.78], [q[0], t - 2, w * 0.93], [q[0], lerp(b, t, 0.55), w - 0.6], [q[0], b, w]].map(function (p) { return [p[0], p[1] + (lift || 0), p[2]]; }); }
  add(ctx.loft(S.map(function (q) { return ringAt(q); }), { open: true, thickness: 3, steps: lite(ctx) ? 2 : 4, zone: "tail", kind: "plastic" }));
  /* tongue forward under the seat, bolted to the rails */
  add(ctx.loft([[118, 885, 44], [90, 895, 48], [70, 903, 50]].map(function (q) { return [[q[0], q[1], -q[2]], [q[0], q[1] + 1, 0], [q[0], q[1], q[2]]]; }), { open: true, thickness: 3, steps: 2, zone: "tail", kind: "plastic" }));
  /* two pressed ribs along the top */
  SIDES.forEach(function (s) { add(ctx.tube(S.slice(0, 5).map(function (q) { return [q[0] - 6, q[1] + 1.6, s * q[3] * 0.42]; }), 4, { spline: true, segs: 8, zone: "tail", kind: "plastic" })); add(ctx.bolt([62, 914, s * 65], [0, 0, s], 6, { head: "button", washer: true, zone: "bolts" })); });
});
add("rearFender", "splash", function (ctx, add) {
  /* mud guard on the swingarm, between tyre and shock */
  var S = [[186, 586, 40], [214, 572, 48], [252, 545, 51], [279, 506, 51], [290, 466, 50], [287, 438, 46]];
  add(ctx.loft(S.map(function (q) { var w = q[2]; return [[q[0] - 9, q[1] - 6, -w], [q[0] - 2, q[1] - 1, -w * 0.9], [q[0], q[1], -w * 0.5], [q[0] + 1, q[1] + 1, 0], [q[0], q[1], w * 0.5], [q[0] - 2, q[1] - 1, w * 0.9], [q[0] - 9, q[1] - 6, w]]; }), { open: true, thickness: 3, steps: lite(ctx) ? 2 : 4, zone: "fender", kind: "plastic" }));
  SIDES.forEach(function (s) { add(ctx.box([44, 4, 20], { at: [309, 455, s * 24], r: 1, zone: "fender", kind: "plastic" }), ctx.bolt([290.6, 466, s * 24], [1, 0.1, 0], 5, { head: "button", zone: "bolts" })); });
});

/* ===================================================================== FASTENERS */
add("fasteners", "set", function (ctx, add, p) {
  var h = p.head || "flange", z = "bolts";
  function has(s) { return !ctx.partParams(s).none; }
  function b(x, y, zz, s, d, o) { add(ctx.bolt([x, y, s * zz], [0, 0, s], d, Object.assign({ head: h, zone: z }, o || {}))); }
  SIDES.forEach(function (s) {
    /* the big round bolt at the top of the post */
    add(ctx.lathe([[0, 0], [19, 0], [20, 1], [20, 5], [18, 8], [11, 8.6], [10, 6], [0, 6]], { axis: [0, 0, s], at: [JOINT[0], JOINT[1], s * 106], zone: "big", kind: "steel", segs: 32 }));
    if (has("swingarm")) add(ctx.lathe([[0, 0], [15, 0], [16, 1], [16, 4], [14, 6], [0, 6]], { axis: [0, 0, s], at: [496, 459, s * 119], zone: "big", kind: "steel", segs: 28 }), ctx.bolt([496, 459, s * 125], [0, 0, s], 13, { head: "hex", zone: z }));
    if (has("shock")) { b(420, 660, 27, s, 10, s < 0 ? { nut: true } : null); b(410, 372, 35, s, 10, s < 0 ? { nut: true } : null); }
    if (has("motor")) { b(556, 508, 60, s, 8); b(684, 392, 66, s, 8); }
    if (has("pegs")) [[463, 0], [491, 0]].forEach(function (q) { b(q[0], 358.5, 121, s, 8); });
    if (has("subframe")) { b(492, 786, 66, s, 7); b(460, 697, 69, s, 7); }
  });
  if (has("swingarm")) add(rod(ctx, 496, 459, -120, 120, 16, { zone: z, kind: "steel" }));
  if (has("shock")) add(rod(ctx, 420, 660, -28, 28, 10, { zone: z, kind: "steel" }), rod(ctx, 410, 372, -36, 36, 10, { zone: z, kind: "steel" }));
});
BP.deps.fasteners = (BP.deps.fasteners || []).concat(["swingarm", "shock", "motor", "pegs", "subframe"].filter(function (s) { return (BP.deps.fasteners || []).indexOf(s) < 0; }));
})();
