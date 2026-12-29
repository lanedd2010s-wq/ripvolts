/* RFN Ares Rally Pro: the shapes only this bike has. Families are "rfn-ares:<name>". Millimetres, bike axes.
   Chain, sprocket and round motor cover on the RIGHT (+z); both discs on the LEFT (-z). Outlines come from geometry.json, traced on
   the photos. The left side was never seen: it mirrors the right, and hidden parts are marked "guess". No factory names or logos. */
(function () {
"use strict";
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, SIDES = [1, -1], ID = "rfn-ares:";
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
var MC = [604, 455], JOINT = [556, 646], PIV = [500, 420], NUT = [380, 399], TOP = [534, 583];
var SPAR = [[545, 656, 92, 40, 24], [566, 668, 92.5, 50, 24], [600, 690, 93, 54, 24], [700, 751, 92, 54, 24], [780, 800, 88, 54, 24], [860, 850, 76, 52, 24], [930, 892, 56, 50, 22], [1010, 928, 26, 46, 18]];
var ARM = [[500, 420, 92, 56, 20], [456, 417, 95, 72, 22], [380, 400, 97, 76, 22], [300, 384, 97, 74, 22], [200, 366, 97, 62, 22], [100, 339, 97, 54, 22], [46, 326, 97, 48, 22]];
var BRIDGE = [366, 420];
var CROSS = { joint: [556, 646, 26, 82], top: [542, 613, 22, 82], low: [566, 372, 24, 88], front: [912, 639, 20, 66], nose: [884, 834, 20, 60] };
function shroudZ(x) { return ease([[488, 84], [560, 100], [640, 112], [760, 118], [840, 121], [940, 131], [1000, 139], [1093, 141]], x); }
function ringPts(cx, cy, r, a0, a1, n) { var o = []; for (var i = 0; i <= n; i++) { var a = lerp(a0, a1, i / n) * PI / 180; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; }

/* ===================================================================== FRAME: two forged spars, posts round the motor */
var POST = [[523, 662], [532, 610], [508, 590], [497, 574], [499, 558], [528, 548], [544, 526]].concat(ringPts(604, 455, 75, 132, 50, 9), [[664, 530], [650, 540], [634, 556], [606, 604], [588, 646], [580, 664], [556, 676], [536, 674]]);
add("frame", "spar", function (ctx, add) {
  var Z = { zone: "frame" }, L = lite(ctx), hb = ctx.P.headBottom, ht = ctx.P.headTop, len = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]);
  add(ctx.lathe([[20, 0], [27, 0], [28, 1.5], [28, 15], [26, 19], [26, len - 19], [28, len - 15], [28, len - 1.5], [27, len], [20, len]], { axis: ctx.head.dir, at: hb, closed: true, zone: "frame" }));
  [[-1, 8], [len - 7, 8]].forEach(function (q) { var p = ctx.head.origin.clone().addScaledVector(ctx.head.dir, q[0]); add(ctx.lathe([[14, 0], [22, 0], [22, q[1]], [14, q[1]]], { axis: ctx.head.dir, at: p, closed: true, zone: "bare", kind: "steel" })); });
  var truss = panelPts(ctx, "truss"), hbk = panelPts(ctx, "headBracket");
  SIDES.forEach(function (s) {
    add(beam(ctx, SPAR, s, { bend: 60, r: 6, zone: "frame" }));
    /* long groove along the spar */
    add(beam(ctx, SPAR.slice(2, 7).map(function (p) { return [p[0], p[1] - 1, p[2] + p[4] / 2, 5, 1.4]; }), s, { bend: 60, r: 0.6, zone: "groove", kind: "plastic" }));
    /* post plate with its raised rib, ring round the motor, foot under it */
    add(flat(ctx, soft(POST, 7), 86, 107, s, { zone: "frame", bevel: 2.5, holes: [{ at: [534, 583], r: 6 }, soft([[566, 604], [578, 610], [590, 604], [614, 548], [606, 540], [576, 542], [564, 548]], 6)] }));
    add(flat(ctx, soft([[566, 604], [578, 610], [590, 604], [614, 548], [606, 540], [576, 542], [564, 548]], 6), 86, 98, s, Z));
    add(flat(ctx, ringPts(604, 455, 75, 125, 236, 14).concat(ringPts(604, 455, 67.5, 236, 125, 14)), 86, 107, s, Z));
    add(flat(ctx, soft([[640, 386], [662, 380], [684, 380], [690, 368], [680, 356], [650, 350], [600, 350], [556, 356], [546, 376], [556, 400], [572, 388], [600, 380]], 7), 84, 95, s, { zone: "frame", bevel: 2, holes: [{ at: [671, 368], r: 5 }] }));
    /* round joint cover */
    add(ctx.lathe([[0, 0], [30, 0], [31, 1.5], [31, 5], [29, 7], [24, 7.6], [22, 5.6], [15, 5.6], [13, 8.4], [0, 9]], { axis: [0, 0, s], at: [JOINT[0], JOINT[1], s * 106], zone: "frame", segs: L ? 24 : 44 }));
    /* diagonal brace beside the battery with three windows */
    add(flat(ctx, soft(truss, 5), 79, 87, s, { zone: "brace", bevel: 1.5, holes: [soft([[662, 548], [676, 573], [684, 571], [690, 549]], 3), soft([[692, 594], [745, 686], [756, 688], [759, 674], [705, 570], [693, 583]], 4), soft([[764, 711], [793, 719], [775, 687], [767, 694]], 3)] }));
    add(flat(ctx, soft([[688, 590], [743, 694], [762, 692], [762, 670], [705, 562], [688, 578]], 4), 79, 82, s, { zone: "brace" }));
    add(rod(ctx, 798, 724, s * 72, s * 86, 14, { zone: "brace" }));
    /* plate from the spar down to the front of the battery cradle, three bolts */
    add(flat(ctx, soft(hbk, 9), 64, 72, s, { zone: "bracket", bevel: 1.5, holes: [soft([[834, 714], [849, 715], [868, 699], [863, 692], [848, 691]], 3)] }));
    add(flat(ctx, soft([[797, 734], [835, 739], [846, 782], [806, 792]], 6), 64, 78, s, { zone: "bracket" }));
    /* gusset at the head */
    add(flat(ctx, [[958, 922], [1003, 948], [1024, 918], [1040, 876], [1010, 872], [966, 884]], 24, 30, s, { zone: "frame", holes: [{ at: [1000, 906], r: 9 }] }));
    if (!L) [[[1003, 926, 32], [1, 0.5, 0], 23]].forEach(function (w) { add(ctx.weld([w[0][0], w[0][1], s * w[0][2]], w[1], w[2], { zone: "frame", r: 1.8 })); });
  });
  Object.keys(CROSS).forEach(function (k) { var c = CROSS[k]; add(rod(ctx, c[0], c[1], -c[3], c[3], c[2], Z)); });
  /* shock mount ears on the cross tube */
  SIDES.forEach(function (s) { add(flat(ctx, link([[542, 613, 14], [534, 583, 13]]), 20.5, 27, s, { zone: "frame", holes: [{ at: TOP, r: 5.5 }] })); });
});

/* ===================================================================== SUBFRAME: a pair of stays each side */
var UP = [[524, 668, 94, 34, 18], [470, 687, 90, 36, 18], [400, 722, 84, 34, 18], [318, 768, 70, 30, 18], [250, 806, 60, 26, 16], [130, 868, 50, 24, 16]];
add("subframe", "stays", function (ctx, add) {
  var Z = { zone: "subframe" }, L = lite(ctx);
  SIDES.forEach(function (s) {
    add(beam(ctx, UP, s, { bend: 70, r: 6, zone: "subframe" }));
    add(beam(ctx, UP.slice(1, 4).map(function (p) { return [p[0], p[1] - 3, p[2] + p[4] / 2, 3.5, 1.2]; }), s, { bend: 70, r: 0.5, zone: "groove", kind: "plastic" }));
    add(beam(ctx, [[508, 571, 76, 24, 16], [420, 640, 77, 28, 16], [340, 710, 72, 28, 16], [294, 752, 66, 26, 16]], s, { bend: 60, r: 6, zone: "subframe" }));
    add(ctx.cyl([130, 868, s * 50], [122, 872, s * 49], 20, { zone: "plugs", kind: "rubber" }));
    [[300, 792, 52], [180, 852, 44]].forEach(function (q) { add(ctx.box([26, 8, 18], { at: [q[0], q[1] + 6, s * q[2]], r: 2.5, rot: [0, 0, -0.5], zone: "plugs", kind: "rubber" })); });
  });
  [[300, 768, 62, 18], [140, 862, 46, 16]].forEach(function (c) { add(rod(ctx, c[0], c[1], -c[2], c[2], c[3], Z)); });
});

/* ===================================================================== SWINGARM: flat arms with pressed pockets */
add("swingarm", "pocket", function (ctx, add) {
  var L = lite(ctx), O = soft([[-44, 330], [20, 343], [100, 370], [200, 398], [300, 424], [330, 433], [452, 453], [492, 450], [521, 436], [523, 404], [494, 392], [462, 380], [400, 362], [330, 346], [200, 334], [100, 311], [60, 304], [10, 294], [-44, 304]], 8);
  var pk = [[[72, 331], [80, 351], [200, 385], [292, 409], [286, 398], [176, 354]], [[120, 330], [200, 348], [306, 392], [346, 398], [346, 372], [240, 354]], [[412, 424], [470, 428], [470, 396], [412, 380]]].map(function (q) { return soft(q, 5); });
  var slot = [[-22, 311], [22, 311], [26, 318], [22, 325], [-22, 325], [-26, 318]];
  SIDES.forEach(function (s) {
    add(flat(ctx, O, 86, 101, s, { zone: "arm", holes: [slot, { at: PIV, r: 9 }] }), flat(ctx, O, 101, 108, s, { zone: "arm", bevel: 1.8, holes: pk.concat([slot, { at: PIV, r: 9 }]) }));
    /* raised rail on top at the front */
    add(beam(ctx, [[322, 437, 97, 12, 14], [380, 447, 97, 14, 14], [448, 457, 96, 14, 14]], s, { bend: 20, r: 3, zone: "arm" }));
    add(ring(ctx, PIV[0], PIV[1], s > 0 ? 60 : -86, s > 0 ? 86 : -60, 9, 22, { zone: "arm" }));
    add(ctx.lathe([[0, 0], [18, 0], [19, 1], [19, 4], [17, 5.5], [0, 5.5]], { axis: [0, 0, s], at: [NUT[0], NUT[1], s * 108], zone: "bare", kind: "steel", segs: 28 }));
    /* shock ears under the bridge (guess) */
    add(flat(ctx, link([[366, 420, 16], [380, 399, 13]]), 22, 30, s, { zone: "arm", holes: [{ at: NUT, r: 5.5 }] }));
  });
  add(rod(ctx, PIV[0], PIV[1], -62, 62, 36, { zone: "arm" }), rod(ctx, BRIDGE[0], BRIDGE[1], -88, 88, 30, { zone: "arm" }));
  add(rod(ctx, NUT[0], NUT[1], 30, 87, 12, { zone: "bare", kind: "steel" }), rod(ctx, NUT[0], NUT[1], -87, -30, 12, { zone: "bare", kind: "steel" }));
});
/* shield over the front of the arm where the chain passes (photo, both views) */
add("chainGuard", "hood", function (ctx, add) {
  add(flat(ctx, soft([[318, 484], [424, 492], [462, 484], [440, 462], [400, 451], [346, 448]], 6), 85, 89.6, 1, { zone: "guard", kind: "plastic", bevel: 1.2 }));
  add(ctx.box([92, 4, 26], { at: [372, 490, 77], r: 1.5, rot: [0, 0, 0.07], zone: "guard", kind: "plastic" }));
  add(ctx.bolt([420, 466, 89.6], [0, 0, 1], 6, { head: "button", zone: "bolts" }), ctx.bolt([360, 462, 89.6], [0, 0, 1], 6, { head: "button", zone: "bolts" }));
});
add("chainGuide", "plate", function (ctx, add) {
  var o = soft(panelPts(ctx, "chainPlate"), 7);
  add(ctx.plate(o, 6, { z: 105 + 6.5, bevel: 1.4, zone: "guide", kind: "alloy", holes: [soft([[112, 300], [120, 316], [160, 322], [153, 309]], 3), soft([[118, 285], [152, 294], [142, 268], [128, 266]], 4), soft([[96, 262], [112, 263], [121, 246], [101, 231], [88, 240]], 4), soft([[66, 219], [66, 229], [78, 232], [83, 222]], 3)] }));
  add(ctx.plate(soft([[70, 238], [120, 232], [158, 262], [166, 250], [138, 220], [84, 214]], 5), 16, { z: 96, bevel: 1, zone: "slider", kind: "plastic" }));
  [[187, 313], [101, 303]].forEach(function (b) { add(ctx.bolt([b[0], b[1], 114.5], [0, 0, 1], 7, { head: "button", zone: "bolts" })); });
});
add("axleBlocks", "cheeks", function (ctx, add) {
  SIDES.forEach(function (s) {
    add(flat(ctx, soft([[-24, 304], [22, 304], [22, 332], [-24, 332]], 3), 108.4, 114, s, { zone: "block", kind: "alloy", bevel: 1.4, holes: [{ at: [0, 318], r: 10.4 }] }));
    add(ctx.cyl([18, 318, s * 97], [58, 326, s * 97], 9, { zone: "bare", kind: "steel" }), ctx.bolt([-44, 317, s * 97], [-1, 0, 0], 7, { zone: "bare" }));
    if (!lite(ctx)) for (var i = -3; i <= 3; i++) add(ctx.box([0.9, i % 3 ? 4 : 7, 0.5], { at: [i * 4.6, 329 - (i % 3 ? 0 : 1.5), s * 114.1], r: 0.15, zone: "marks", kind: "black" }));
  });
});

/* ===================================================================== SHOCK: black coil, leaning forward, blue adjuster */
add("shock", "coil", function (ctx, add) {
  var a = new T.Vector3(NUT[0], NUT[1], 0), b = new T.Vector3(TOP[0], TOP[1], 0), D = b.clone().sub(a).normalize(), Len = a.distanceTo(b), L = lite(ctx);
  function at(t, off) { var q = a.clone().addScaledVector(D, t); if (off) q.add(new T.Vector3(-D.y, D.x, 0).multiplyScalar(off)); return q; }
  function rev(pr, t, zone, kind) { return ctx.lathe(pr, { axis: D, at: at(t), zone: zone, kind: kind || "alloy" }); }
  [0, Len].forEach(function (e) { var c = at(e); add(ring(ctx, c.x, c.y, -17, 17, 8, 14, { zone: "body", kind: "alloy" }), ring(ctx, c.x, c.y, -20, 20, 5.2, 8, { zone: "bare", kind: "steel" })); });
  add(rev([[0, 10], [15, 12], [16, 20], [12, 28], [8, 32], [0, 32]], 0, "body"), rev([[0, 0], [7, 0], [7, 80], [0, 80]], 28, "shaft", "steel"));
  var od = ctx.S.shockCoilOD || 62, w = 9.5, s0 = 38, s1 = Len - 62, n = ctx.S.shockCoils || 7;
  add(rev([[8, -8], [od / 2 - 7, -8], [od / 2 + 1, -5], [od / 2 + 1, -1], [od / 2 - w - 0.4, 0], [od / 2 - w - 0.4, 6], [8, 6]], s0, "collar"));
  add(rev([[0, 0], [18, 0], [18.5, 1], [18.5, Len - 126], [0, Len - 126]], 100, "body"));
  add(rev([[18, -6], [od / 2 - w - 0.4, -6], [od / 2 - w - 0.4, 0], [od / 2 + 1, 1], [od / 2 + 1, 7], [od / 2 - 4, 9], [18, 9]], s1, "collar"));
  add(rev([[0, 0], [18, 0], [21, 4], [21, 20], [16, 30], [10, 38], [0, 38]], Len - 46, "body"));
  var P = [], m = n * (L ? 12 : 20), U = new T.Vector3(-D.y, D.x, 0), Zz = new T.Vector3(0, 0, 1), R = od / 2 - w / 2;
  for (var i = 0; i <= m; i++) { var t = i / m, e = t * n, h = (e < 0.8 ? e * 0.55 : e > n - 0.8 ? n - 0.72 - (n - e) * 0.55 : e - 0.36) / (n - 0.72), an = t * n * 2 * PI; P.push(at(lerp(s0 + w / 2, s1 - w / 2, h)).addScaledVector(U, Math.cos(an) * R).addScaledVector(Zz, Math.sin(an) * R)); }
  add(ctx.tube(P, w, { bend: 0, segs: L ? 6 : 10, zone: "spring", kind: "powder" }));
  /* reservoir points back from the head, blue adjuster on its end */
  var h0 = at(Len - 30, 14), dir = new T.Vector3(-1, 0.03, 0).normalize();
  function res(pr, t, zone) { return ctx.lathe(pr, { axis: dir, at: h0.clone().addScaledVector(dir, t), zone: zone, kind: "alloy", segs: L ? 16 : 28 }); }
  add(res([[0, 0], [16, 0], [17, 2], [17, 44], [15, 47], [0, 47]], 0, "reservoir"), res([[0, 0], [10, 0], [10, 11], [8, 13], [0, 13]], 47, "adjuster"));
});

/* ===================================================================== FOOT PEGS on the loop bracket */
add("pegs", "loop", function (ctx, add, p) {
  var o = soft(panelPts(ctx, "pegBracket"), 6), x = 505, y = 362, L = lite(ctx);
  SIDES.forEach(function (s) {
    add(flat(ctx, o, 116, 130, s, { zone: "mount", bevel: 3, holes: [{ at: [552, 351], r: 5.5 }, { at: [576, 350], r: 5.5 }, { at: [600, 349], r: 5.5 }] }));
    [[543, 534, 84], [600, 349, 100]].forEach(function (q) { add(rod(ctx, q[0], q[1], s * q[2], s * 117, 15, { zone: "mount" })); });
    /* silver clevis and toothed peg */
    [11, -11].forEach(function (d) { add(ctx.box([26, 5, 24], { at: [x, y + d, s * 142], r: 1.5, zone: "clevis", kind: "alloy" })); });
    add(ctx.box([28, 28, 6], { at: [x, y, s * 133], r: 2, zone: "clevis", kind: "alloy" }), ctx.cyl([x, y - 17, s * 146], [x, y + 17, s * 146], 8, { zone: "bare", kind: "steel" }));
    add(ctx.box([20, 16, 20], { at: [x, y, s * 152], r: 3, zone: "body", kind: "alloy" }));
    [-21, 21].forEach(function (d) {
      var t = [[156, y - 12], [236, y - 7], [240, y]], n = L ? 6 : 11, i; for (i = n; i > 0; i--) { t.push([lerp(160, 238, i / n), y + 8], [lerp(160, 238, (i - 0.5) / n), y + 13]); } t.push([156, y + 8]);
      add(ctx.plate(t.map(function (q) { return [q[0] * s, q[1]]; }), 5, { bevel: 0.5, zone: "body", kind: "alloy", at: [x + d, 0, 0], rot: [0, -PI / 2, 0] }));
    });
    [160, 186, 212, 238].forEach(function (z) { add(ctx.box([42, 13, 5], { at: [x, y + 0.5, s * z], r: 1, zone: "body", kind: "alloy" })); });
  });
});

/* ===================================================================== MOTOR: direct drive, chain sprocket on its own shaft */
add("motor", "drum", function (ctx, add) {
  var L = lite(ctx), i;
  function rev(pr, z) { return ctx.lathe(pr, { axis: "z", at: [MC[0], MC[1], z], zone: "case", kind: "alloy", segs: L ? 32 : 60 }); }
  add(rev([[0, 0], [62, 0], [64, 2], [64, 136], [62, 138], [0, 138]], -84));
  if (!L) for (i = 0; i < 11; i++) add(rev([[62, 0], [66, 0.8], [66, 3.6], [62, 4.4]], -66 + i * 10));
  add(ctx.box([56, 26, 50], { at: [566, 520, -20], r: 5, rot: [0, 0, 0.6], zone: "case", kind: "alloy" }));
  [-34, -20, -6].forEach(function (z) { add(ctx.lathe([[5, 0], [9, 0], [9, 7], [5, 9]], { axis: [-0.56, 0.83, 0], at: [557, 529, z], zone: "seals", kind: "rubber", closed: true })); });
});
add("motorCover", "sixBolt", function (ctx, add) {
  var L = lite(ctx);
  SIDES.forEach(function (s) {
    add(ctx.lathe([[0, 0], [62, 0], [65.5, 3], [65.5, 22], [63, 25.5], [58, 26.5], [36, 27], [33, 25], [0, 25]], { axis: [0, 0, s], at: [MC[0], MC[1], s * 98], zone: "cover", kind: "alloy", segs: L ? 36 : 72, crease: 20 }));
    /* raised six-lobed face: flats between the bolts */
    for (var i = 0; i < 6; i++) {
      var a = (i * 60 + 3) * PI / 180, b = a + PI / 6, x = MC[0] + 52 * Math.cos(a), y = MC[1] + 52 * Math.sin(a);
      add(ctx.lathe([[4, 0], [9.5, 0], [10, 1], [10, 2.6], [4, 2.6]], { axis: [0, 0, s], at: [x, y, s * 124], zone: "cover", kind: "alloy", closed: true, segs: L ? 14 : 24 }), ctx.bolt([x, y, s * 126.6], [0, 0, s], 9, { head: "button", zone: "bolts" }));
      if (i % 2) { var u = [Math.cos(b), Math.sin(b)], v = [-u[1], u[0]], q = [[63, 15], [50, 10], [50, -10], [63, -15]].map(function (k) { return [MC[0] + u[0] * k[0] + v[0] * k[1], MC[1] + u[1] * k[0] + v[1] * k[1]]; }); add(ctx.tube(q.map(function (k) { return [k[0], k[1], s * 124.6]; }), 2.4, { bend: 3, segs: 6, zone: "line", kind: "plastic" })); }
    }
  });
});
add("primaryDrive", "shaft", function (ctx, add) {
  var d = ctx.P.driveSprocket, z = d[2];
  add(rod(ctx, d[0], d[1], 50, z - 5, 24, { zone: "shaft", kind: "steel" }), rod(ctx, d[0], d[1], z + 5, 99, 18, { zone: "shaft", kind: "steel" }));
});

/* ===================================================================== BATTERY, tilted under the spar */
var BU = [0.852, 0.524], BV = [0.524, -0.852], BO = [612, 634];
function bp(u, v) { return [BO[0] + BU[0] * u + BV[0] * v, BO[1] + BU[1] * u + BV[1] * v]; }
add("battery", "tilted", function (ctx, add) {
  var W = 61, L = lite(ctx), len = 388, dep = 138;
  add(ctx.plate(soft([bp(0, 0), bp(len, 0), bp(len, dep - 30), bp(len - 30, dep), bp(0, dep)], 9), W * 2 - 6, { bevel: 4, zone: "case", kind: "plastic" }));
  SIDES.forEach(function (s) {
    add(flat(ctx, soft([bp(10, 10), bp(len - 14, 10), bp(len - 14, 62), bp(10, 62)], 6), W - 4, W + 1, s, { zone: "side", kind: "plastic", bevel: 1.5 }), flat(ctx, soft([bp(10, 70), bp(len - 14, 70), bp(len - 36, dep - 8), bp(10, dep - 8)], 6), W - 4, W + 1, s, { zone: "side", kind: "plastic", bevel: 1.5 }));
    /* plain pale label with bars, no words */
    if (!L) for (var i = 0; i < 6; i++) { var a = bp(26 + i * 6, 16), b = bp(26 + i * 6, 52); add(ctx.cyl([a[0], a[1], s * (W + 1)], [b[0], b[1], s * (W + 1)], 1.6, { segs: 6, zone: "label", kind: "plastic" })); }
  });
  var h = bp(len, 40), k = bp(len, 90); add(ctx.tube([[h[0] - 2, h[1], 0], [h[0] + 22, h[1] + 8, 0], [k[0] + 22, k[1] + 12, 0], [k[0] - 2, k[1], 0]], 12, { bend: 10, rect: [10, 60, 4], zone: "handle", kind: "rubber" }));
  var c = bp(-6, 34); add(ctx.box([24, 40, 46], { at: [c[0], c[1], -28], r: 4, rot: [0, 0, 0.55], zone: "plug", kind: "plastic" }));
});
/* black shell that carries the battery: flat sides, chamfered front, sweeping under the motor */
add("batteryTray", "belly", function (ctx, add) {
  var L = lite(ctx), S = [
    /* front edge x,y | rear edge x,y | half width front, half width side */
    [600, 338, 604, 356, 50, 84], [650, 336, 646, 358, 52, 84], [700, 342, 686, 378, 54, 86], [738, 352, 712, 402, 55, 88], [780, 382, 738, 432, 56, 88], [838, 455, 772, 478, 56, 88], [908, 556, 836, 560, 56, 88], [956, 630, 888, 634, 54, 86], [988, 664, 925, 660, 50, 80], [990, 690, 950, 688, 48, 76]];
  var R = S.map(function (q) {
    var fx = q[0], fy = q[1], rx = q[2], ry = q[3], mx = lerp(fx, rx, 0.42), my = lerp(fy, ry, 0.42);
    return [[rx, ry, -q[5]], [mx, my, -q[5]], [fx, fy, -q[4]], [fx, fy, 0], [fx, fy, q[4]], [mx, my, q[5]], [rx, ry, q[5]]];
  });
  add(ctx.loft(R, { open: true, thickness: 4, steps: L ? 2 : 4, crease: 24, zone: "shell", kind: "plastic" }));
  SIDES.forEach(function (s) {
    [[878, 580, 87.6], [776, 440, 88]].forEach(function (b) { add(ctx.bolt([b[0], b[1], s * b[2]], [0, 0, s], 6, { head: "button", zone: "bolts" })); });
    [[893, 557, 71.5], [771, 392, 71.5]].forEach(function (b) { add(ctx.bolt([b[0], b[1], s * b[2]], [0.62, -0.42, s * 0.66], 5, { head: "button", zone: "bolts" })); });
    /* ear up to the head bracket */
    add(flat(ctx, soft([[876, 650], [905, 632], [944, 676], [940, 700], [908, 696]], 6), 73, 79, s, { zone: "shell", kind: "plastic" }));
    add(flat(ctx, link([[671, 368, 16], [688, 381, 9]]), 95.5, 104, s, { zone: "shell", kind: "alloy" }));
  });
  /* floor under the battery */
  add(ctx.loft([[698, 508], [784, 553], [888, 618]].map(function (p) { return [[p[0], p[1], -70], [p[0], p[1], 0], [p[0], p[1], 70]]; }), { open: true, thickness: 4, steps: 1, side: -1, zone: "shell", kind: "plastic" }));
});

/* ===================================================================== CONTROLLER behind meshed side covers */
add("controller", "meshed", function (ctx, add) {
  var L = lite(ctx), o = soft(panelPts(ctx, "trim"), 5), W = [[[735, 537], [806, 588], [838, 592], [782, 521]], [[727, 529], [771, 513], [714, 450], [700, 447]]], i;
  /* box in the space under the battery (place is a guess) */
  add(ctx.box([140, 50, 140], { at: [738, 472, 0], r: 5, rot: [0, 0, 0.9], zone: "case", kind: "alloy" }));
  if (!L) for (i = -5; i <= 5; i++) add(ctx.box([130, 10, 3], { at: [738 + 21, 472 - 17, i * 12], r: 0.8, rot: [0, 0, 0.9], zone: "case", kind: "alloy" }));
  function insidePoly(p, Q) { var c = false; for (var a = 0, b = Q.length - 1; a < Q.length; b = a++) if ((Q[a][1] > p[1]) !== (Q[b][1] > p[1]) && p[0] < (Q[b][0] - Q[a][0]) * (p[1] - Q[a][1]) / (Q[b][1] - Q[a][1]) + Q[a][0]) c = !c; return c; }
  SIDES.forEach(function (s) {
    add(flat(ctx, o, 90, 99, s, { zone: "cover", kind: "plastic", bevel: 2.5, holes: W.map(function (w) { return soft(w, 4); }).concat([soft([[676, 424], [718, 431], [704, 414], [682, 402]], 3)]) }));
    /* mesh: crossing wires cut to each window */
    W.forEach(function (w) {
      var st = L ? 14 : 7, k; [[0.707, 0.707], [-0.707, 0.707]].forEach(function (d) { for (k = -200; k <= 200; k += st) {
        var c = [770 - d[1] * k, 520 + d[0] * k], a = null, b = null; for (var t = -160; t <= 160; t += 2) { var p = [c[0] + d[0] * t, c[1] + d[1] * t]; if (insidePoly(p, w)) { a = a || p; b = p; } } if (a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) > 4) add(ctx.cyl([a[0] - d[0] * 3, a[1] - d[1] * 3, s * 92.5], [b[0] + d[0] * 3, b[1] + d[1] * 3, s * 92.5], 1.5, { segs: 4, zone: "mesh", kind: "steel" })); } });
    });
    add(ctx.lathe([[4, 0], [12, 0], [12, 3], [4, 3]], { axis: [0, 0, s], at: [680, 512, s * 98.5], zone: "cover", kind: "plastic", closed: true }), ctx.bolt([680, 512, s * 101], [0, 0, s], 9, { head: "button", zone: "bolts" }), ctx.bolt([704, 526, s * 99], [0, 0, s], 6, { head: "button", zone: "bolts" }));
  });
});

/* ===================================================================== WIRING */
add("wiring", "routed", function (ctx, add) {
  var L = lite(ctx), R = { spline: true, kind: "rubber", segs: L ? 6 : 10 };
  function w(zone, d, P) { return ctx.tube(P, d, Object.assign({}, R, { zone: zone, step: L ? 22 : 10 })); }
  /* orange leads from the green plug behind the battery: seen in the rear photo */
  add(ctx.box([26, 40, 34], { at: [505, 640, 26], r: 4, rot: [0, 0, 0.5], zone: "plug", kind: "plastic" }), ctx.box([20, 16, 38], { at: [517, 662, 26], r: 4, rot: [0, 0, 0.5], zone: "plugTop", kind: "plastic" }));
  [16, 36].forEach(function (z, i) { add(w("phase", 10, [[497, 622, z], [488, 604, z + 6], [492, 578, 44 + i * 6], [510, 548, 46 + i * 6], [536, 528, 38 + i * 6]])); });
  add(w("phase", 8, [[520, 668, 30], [540, 674, 44], [570, 680, 52], [604, 690, 46], [628, 680, 24], [634, 654, 6]]));
  add(w("phase", 7, [[516, 670, 20], [488, 686, 34], [470, 712, 44], [474, 736, 40], [482, 748, 30]]), w("phase", 6, [[512, 768, 57], [514, 784, 61.5], [530, 787, 61.5], [560, 780, 61], [572, 774, 57]]));
  add(w("loom", 10, [[700, 470, -76], [660, 500, -74], [640, 640, -71], [700, 716, -70], [800, 772, -60], [840, 822, -54], [872, 866, -46], [925, 908, -36], [966, 944, -34]]));
  var up = w("loom", 9, [[966, 944, -34], [956, 988, -44], [950, 1030, -34], [956, 1076, -16]]); up.userData.steer = true; add(up);
  if (!L) [[700, 716, -70], [800, 776, -64]].forEach(function (p) { add(ctx.sphere(12.5, { at: p, segs: 10, zone: "clips", kind: "plastic" })); });
});

/* ===================================================================== FRONT PLATE between the fork legs */
add("numberPlate", "shield", function (ctx, add) {
  var E = [[1056, 1045], [1078, 990], [1106, 924], [1126, 868]], rows = [[0, 34], [0.12, 60], [0.4, 74], [0.7, 66], [1, 46]];
  function edge(t) { return [0, 1].map(function (j) { return tab(E.map(function (p, i) { return [i / 3, p[j]]; }), t); }); }
  function row(t, w, lift) { var p = edge(t); return [-1, -0.94, -0.55, 0, 0.55, 0.94, 1].map(function (k) { var a = Math.abs(k), back = 9 * a * a + (a > 0.97 ? 4 : 0); return [p[0] - back + 22 + lift, p[1] - back * 0.35 + lift * 0.4, k * w]; }); }
  var T1 = [0, 0.06, 0.12, 0.26, 0.4, 0.55, 0.7, 0.85, 1];
  add(ctx.loft(T1.map(function (t) { return row(t, tab(rows, t), 0); }), { open: true, thickness: 3, steps: 2, zone: "plate", kind: "plastic", crease: 20 }));
  SIDES.forEach(function (s) {
    [[0.16, 1000], [0.86, 878]].forEach(function (q) { var a = edge(q[0]); add(ctx.bolt([a[0] + 20.5, a[1], s * 26], [0.93, 0.37, 0], 5, { head: "button", zone: "bolts" }), ctx.tube([[a[0] + 14, a[1] - 2, s * 26], [a[0] - 8, a[1] - 8, s * 27], [a[0] - 24, a[1] - 14, s * 30]], 9, { bend: 10, zone: "bracket", kind: "plastic" })); });
  });
});

/* ===================================================================== PLASTICS */
/* curved side panel with a rolled edge; f(x) gives the outer face */
function skin(ctx, o, s, f, opt) {
  var roll = opt.roll == null ? 5 : opt.roll, W = opt.rollW || 13;
  return ctx.panel(o, Object.assign({ side: s, thickness: 3, edge: lite(ctx) ? 34 : 17, zAt: function (x, y, d) { var k = 1 - clamp(d / W, 0, 1); return s * (f(x, y) - roll * k * k); }, kind: "plastic" }, opt));
}
function face(x, y) { return shroudZ(x) - 5 * smooth((y - 0.62 * (x - 600) - 790) / 60); }
add("sideShrouds", "split", function (ctx, add) {
  var o = panelPts(ctx, "shroud"), L = lite(ctx);
  SIDES.forEach(function (s) {
    add(skin(ctx, o, s, face, { zone: "panel", roll: 7, rollW: 12 }));
    [[640, 822, 95], [806, 752, 90], [930, 824, 74]].forEach(function (b) { var z = face(b[0], b[1]); add(ctx.cyl([b[0], b[1], s * b[2]], [b[0], b[1], s * (z - 3)], 11, { zone: "trim", kind: "plastic" }), ctx.bolt([b[0], b[1], s * (z - 0.4)], [0, 0, s], 6, { head: "button", zone: "bolts" })); });
    /* step along the top, where the seat side meets the tank cover */
    add(ctx.tube([[668, 853], [770, 883], [836, 911], [880, 925]].map(function (p) { return [p[0], p[1] - 9, s * (face(p[0], p[1]) - 0.5)]; }), 2.6, { spline: true, segs: 6, zone: "trim", kind: "plastic" }));
  });
  /* tank cover across the top, open at the front for the forks */
  var S = [[748, 909, 60, 884, 100], [800, 921, 66, 899, 107], [843, 933, 72, 914, 110], [909, 952, 82, 936, 117], [940, 958, 86, 944, 122], [952, 957, 88, 943, 126]];
  add(ctx.loft(S.map(function (q) { var h = q[1], w = q[2], e = q[3], z = q[4]; return [[q[0], e, -z], [q[0], lerp(e, h, 0.75), -lerp(z, w, 0.55)], [q[0], h, -w * 0.8], [q[0], h + 3, -w * 0.4], [q[0], h + 4, 0], [q[0], h + 3, w * 0.4], [q[0], h, w * 0.8], [q[0], lerp(e, h, 0.75), lerp(z, w, 0.55)], [q[0], e, z]]; }), { open: true, thickness: 3, steps: L ? 2 : 4, zone: "top", kind: "plastic" }));
});
/* gray slashes that follow the panels; made up, no letters */
add("graphics", "slashes", function (ctx, add) {
  var p = ctx.partParams("sideShrouds"); if (p.none || String(p.family).indexOf(ID) !== 0) return;
  var o = { thickness: 1.8, roll: 1.2, rollW: 3, edge: lite(ctx) ? 24 : 11 };
  SIDES.forEach(function (s) {
    [["mark", [[560, 817], [640, 832], [700, 802], [684, 783], [630, 798]]], ["mark", [[664, 836], [716, 848], [772, 838], [716, 801]]], ["mark", [[748, 762], [784, 786], [838, 740], [818, 737]]], ["mark2", [[800, 795], [866, 822], [916, 806], [848, 745]]], ["mark2", [[966, 858], [972, 896], [996, 898], [1020, 860], [1010, 834], [980, 826]]], ["mark", [[664, 798], [712, 792], [700, 782], [688, 778], [650, 788]]]].forEach(function (q) { add(skin(ctx, q[1], s, function (x, y) { return face(x, y) + 1.9; }, Object.assign({ zone: q[0] }, o))); });
  });
});
add("tail", "blade", function (ctx, add) {
  var S = [[111, 903, 878, 66], [57, 914, 884, 65], [0, 921, 898, 62], [-40, 927, 911, 56], [-80, 933, 922, 47], [-112, 938, 930, 34], [-130, 939, 934, 20], [-137, 938, 935.5, 8]], L = lite(ctx);
  function R(q) { var w = q[3], t = q[1], b = q[2]; return [[q[0], b, -w], [q[0], lerp(b, t, 0.6), -w - 0.6], [q[0], t - 1, -w * 0.94], [q[0], t + 1, -w * 0.76], [q[0], t + 3, 0], [q[0], t + 1, w * 0.76], [q[0], t - 1, w * 0.94], [q[0], lerp(b, t, 0.6), w + 0.6], [q[0], b, w]]; }
  add(ctx.loft(S.map(R), { open: true, thickness: 3, steps: L ? 2 : 4, zone: "tail", kind: "plastic" }));
  /* side strips running down under the seat to the stays */
  var o = [[100, 899], [111, 903], [238, 828], [326, 767], [318, 756], [283, 762], [242, 791], [152, 847], [90, 872]];
  SIDES.forEach(function (s) { add(skin(ctx, o, s, function (x) { return ease([[60, 68], [150, 73], [260, 80], [330, 86]], x); }, { zone: "strip", roll: 4, rollW: 9 })); [[270, 789, 76], [140, 868, 66]].forEach(function (b) { add(ctx.bolt([b[0], b[1], s * (b[2] + 6)], [0, 0, s], 5, { head: "button", zone: "bolts" })); }); });
  /* ribbed liner under the blade */
  add(ctx.loft([[150, 836, 60], [100, 868, 60], [40, 886, 58], [-30, 908, 53], [-84, 923, 42], [-112, 930, 30]].map(function (q) { return [[q[0], q[1], -q[2]], [q[0], q[1] - 3, 0], [q[0], q[1], q[2]]]; }), { open: true, thickness: 3, steps: 2, side: -1, zone: "liner", kind: "plastic" }));
  if (!L) { [110, 60, 10, -40, -84].forEach(function (x) { var y = tab([[-112, 930], [-84, 923], [-30, 908], [40, 886], [100, 868], [150, 836]], x), w = tab([[-112, 30], [-84, 42], [-30, 53], [150, 60]], x); add(ctx.box([4, 5, w * 1.9], { at: [x, y - 5, 0], r: 1, zone: "liner", kind: "plastic" })); }); }
});
add("rearFender", "flap", function (ctx, add) {
  /* long inner guard from the tail down behind the shock */
  var S = [[150, 833, 58], [212, 806, 60], [262, 768, 62], [306, 716, 62], [336, 660, 60], [350, 600, 54], [358, 545, 50], [368, 500, 48]];
  add(ctx.loft(S.map(function (q) { var w = q[2]; return [[q[0] - 12, q[1] - 8, -w], [q[0] - 2, q[1] - 1, -w * 0.92], [q[0], q[1], -w * 0.5], [q[0] + 1, q[1] + 1, 0], [q[0], q[1], w * 0.5], [q[0] - 2, q[1] - 1, w * 0.92], [q[0] - 12, q[1] - 8, w]]; }), { open: true, thickness: 3, steps: lite(ctx) ? 2 : 4, zone: "fender", kind: "plastic" }));
  /* arms to the seat stays */
  SIDES.forEach(function (s) { add(ctx.cyl([304, 716, s * 48], [338, 713, s * 66], 9, { zone: "fender", kind: "plastic" })); });
  /* four bolts on the tire side (rear photo) */
  SIDES.forEach(function (s) { [[258, 767, [-0.62, -0.78, 0]], [333, 657, [-0.95, -0.3, 0]]].forEach(function (b) { add(ctx.bolt([b[0], b[1], s * 34], b[2], 7, { head: "button", washer: true, zone: "bolts" })); }); });
});

/* black storage box under the seat, seen dark through the opening between seat and spar */
add("storageBox", "tub", function (ctx, add) {
  add(ctx.plate(soft([[352, 774], [490, 812], [640, 840], [742, 842], [716, 790], [648, 766], [560, 752], [452, 733], [392, 742]], 10), 112, { bevel: 5, zone: "box", kind: "plastic" }));
  SIDES.forEach(function (s) { add(flat(ctx, soft([[404, 764], [492, 790], [620, 812], [640, 778], [548, 762], [452, 746]], 6), 55, 58, s, { zone: "box", kind: "plastic", bevel: 1 })); });
});

/* guard for the rear disc sold for this bike. The shop page gives no size, so the outline is a guess */
add("rearDiscGuard", "shark", function (ctx, add) {
  var c = ringPts(0, 318, 122, 205, 318, 16).concat(ringPts(0, 318, 86, 318, 205, 16)), z = 82;
  add(ctx.plate(c, 5, { z: -z, bevel: 1.2, zone: "guard", kind: "alloy", holes: [225, 250, 275, 300].map(function (a) { return { at: [104 * Math.cos(a * PI / 180), 318 + 104 * Math.sin(a * PI / 180)], r: 9 }; }) }));
  add(flat(ctx, link([[66, 241, 12], [84, 316, 12]]), 79.5, 85, -1, { zone: "guard", kind: "alloy" }), ctx.bolt([84, 316, -79.5], [0, 0, 1], 6, { head: "button", zone: "bolts" }));
});

/* ===================================================================== FASTENERS */
add("fasteners", "set", function (ctx, add) {
  function has(s) { return !ctx.partParams(s).none; }
  function b(x, y, zz, s, d, o) { add(ctx.bolt([x, y, s * zz], [0, 0, s], d, Object.assign({ head: "button", zone: "bolts" }, o || {}))); }
  SIDES.forEach(function (s) {
    b(556, 646, 114.6, s, 9);
    [[874, 665], [919, 683], [896, 649]].forEach(function (q) { b(q[0], q[1], 72, s, 9); });
    if (has("shock")) { b(534, 583, 27, s, 10, { head: "hex" }); }
    if (has("swingarm")) { b(380, 399, 113.5, s, 12, { head: "hex" }); b(500, 420, has("pegs") ? 130 : 108, s, 12, { head: "hex" }); }
    if (has("pegs")) { b(543, 534, 130, s, 11, { washer: true }); b(520, 352, 130, s, 8); }
    if (has("subframe")) b(508, 571, 107, s, 9, { head: "hex" });
    b(671, 368, 104, s, 10);
  });
  if (has("swingarm")) add(rod(ctx, 500, 420, -116, 116, 16, { zone: "bolts", kind: "steel" }));
  if (has("shock")) add(rod(ctx, 534, 583, -27, 27, 10, { zone: "bolts", kind: "steel" }), rod(ctx, 380, 399, -31, 31, 10, { zone: "bolts", kind: "steel" }));
});
BP.deps.fasteners = (BP.deps.fasteners || []).concat(["swingarm", "shock", "pegs", "subframe"].filter(function (s) { return (BP.deps.fasteners || []).indexOf(s) < 0; }));
})();
