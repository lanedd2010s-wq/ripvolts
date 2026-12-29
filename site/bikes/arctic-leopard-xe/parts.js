/* Arctic Leopard XE Pro S (measured on the Enduro, 21/18 wheels): the shapes only this bike has. Families are "arctic-leopard-xe:<name>".
   Chain on the RIGHT (+z); discs, round motor cover and stand on the LEFT (-z). Outlines were read on one square left photo, widths from two
   angled photos. The right side was never seen: what is only there is marked "guess". Millimetres, bike axes. */
(function () {
"use strict";
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, SIDES = [1, -1], ID = "arctic-leopard-xe:";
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


/* a spot on the left-side photo (pixels) -> [x, y] in bike mm, for something d mm away from the middle of the bike towards the camera */
function Q(px, py, d) { var k = 1 - (d || 0) / 3500; return [(1082.5 - 685 - (px - 685) * k) * 1.856, (748 - 160 - (py - 160) * k) * 1.856]; }
function QL(L, d) { return L.map(function (p) { return Q(p[0], p[1], d); }); }
/* back again, for depths given by photo column */
function px(x, y, d) { var k = 1 - (d || 0) / 3500; return [685 + (1082.5 - 685 - x / 1.856) / k, 160 + (748 - 160 - y / 1.856) / k]; }
function distPoly(P, x, y) { var m = 1e9; for (var i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); m = Math.min(m, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)); } return m; }
function pp(L, d, side) { return L.map(function (p) { var q = Q(p[0], p[1], d); return [q[0], q[1], side * (p[2] == null ? d : p[2])].concat(p.slice(3)); }); }
function skin(ctx, o, s, f, opt) {
  var roll = opt.roll == null ? 5 : opt.roll, W = opt.rollW || 13;
  return ctx.panel(o, Object.assign({ side: s, thickness: 3, edge: lite(ctx) ? 30 : 10, zAt: function (x, y, d) { var k = 1 - clamp(d / W, 0, 1); return s * (f(x, y) - roll * k * k); }, kind: "plastic" }, opt));
}

/* ===================================================================== FRAME: cast sides with one big window, tied by cross tubes */
var WIN = [[650, 293], [668, 303], [703, 329], [713, 343], [733, 366], [746, 401], [757, 426], [757, 440], [748, 446], [700, 464], [674, 476], [666, 440], [660, 400], [652, 340]];
var SIDE = [[570, 247], [586, 232], [602, 232], [622, 244], [655, 268], [690, 290], [712, 308], [740, 322], [775, 338], [806, 352], [803, 372], [808, 400], [822, 438], [829, 456], [826, 467], [842, 503], [843, 540], [838, 550], [815, 560], [790, 574], [735, 573], [716, 558], [679, 503], [655, 488], [657, 481], [670, 476], [664, 455], [655, 420], [640, 385], [617, 345], [590, 306], [571, 285]];
var NECK = [[588, 262], [606, 266], [617, 284], [620, 303], [611, 300], [597, 282]];
function faceZ(p) {
  var hi = tab([[570, 32], [588, 42], [612, 74], [640, 102], [665, 113], [705, 120], [745, 127], [775, 133], [842, 133]], p[0]), lo = tab([[648, 97], [700, 100], [806, 106.5], [817, 114], [842, 115]], p[0]);
  /* tucked under the side covers above the ridge */
  var ridge = tab([[700, 318], [760, 351], [806, 362]], p[0]), up = p[0] > 698 ? smooth((ridge - p[1] + 4) / 16) * 15 : 0;
  return lerp(hi - up, lo, smooth((p[1] - 450) / 34));
}
var cross = {}; /* x, y, diameter, half length */
cross.shock = Q(802, 353, 0).concat([30, 118]); cross.link = Q(807, 437, 0).concat([26, 118]); cross.mid = Q(700, 300, 0).concat([26, 104]); cross.low = Q(812, 548, 0).concat([20, 98]); cross.front = Q(664, 492, 0).concat([22, 84]);
var RAIL = [[770, 330], [830, 322], [880, 307], [950, 287], [998, 271]];
add("frame", "cast", function (ctx, add) {
  var Z = { zone: "frame" }, L = lite(ctx), hb = ctx.P.headBottom, ht = ctx.P.headTop, len = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]), pv = ctx.P.swingPivot;
  add(ctx.lathe([[21, 0], [28, 0], [29.5, 1.5], [29.5, 18], [27, 23], [27, len - 23], [29.5, len - 18], [29.5, len - 1.5], [28, len], [21, len]], { axis: ctx.head.dir, at: hb, closed: true, zone: "frame" }));
  [[-1, 8], [len - 7, 8]].forEach(function (q) { var p = ctx.head.origin.clone().addScaledVector(ctx.head.dir, q[0]); add(ctx.lathe([[14, 0], [22, 0], [22, q[1]], [14, q[1]]], { axis: ctx.head.dir, at: p, closed: true, zone: "bare", kind: "steel" })); });
  var out = QL(SIDE, 110), win = QL(WIN, 112), nk = QL(NECK, 50);
  SIDES.forEach(function (s) {
    add(ctx.panel(out, { side: s, thickness: 11, edge: L ? 30 : 11.5, holes: [win.map(function (p) { return p.slice(); }), nk.map(function (p) { return p.slice(); })], crease: 52, zone: "frame", zAt: function (x, y, d) {
      var p = px(x, y, 112), dw = distPoly(win, x, y), rear = smooth((p[0] - 688) / 14), w = lerp(20, 44, Math.max(rear, smooth((p[1] - 440) / 20))), k = 1 - clamp(d / 22, 0, 1);
      return s * (faceZ(p) - lerp(9, 24, rear) * (1 - clamp(dw / w, 0, 1)) - 5 * k * k);
    } }));
    /* neck: wide webs from the head tube out to the cast sides */
    add(beam(ctx, pp([[576, 243, 18, 36, 18], [592, 248, 32, 36, 18], [616, 258, 60, 38, 18], [640, 272, 84, 34, 18]], 30, 1), s, Z), beam(ctx, pp([[566, 270, 18, 36, 18], [582, 292, 32, 40, 18], [607, 330, 74, 40, 16], [630, 366, 94, 24, 9], [640, 390, 93, 8, 4]], 30, 1), s, Z));
    /* seat rails under the side covers: guess */
    add(beam(ctx, pp(RAIL.map(function (p, i) { return [p[0], p[1], lerp(62, 40, i / 4), lerp(18, 11, i / 4), 12]; }), 0, 1), s, { zone: "rails", r: 3 }));
    add(ctx.cyl([Q(790, 331, 0)[0], Q(790, 331, 0)[1], s * 58], [Q(790, 331, 0)[0], Q(790, 331, 0)[1], s * 112], 14, { zone: "rails" }));
    /* shock clevis and link lugs on their cross tubes */
    var a = ctx.P.shockTop, b = ctx.P.linkFront;
    add(flat(ctx, link([[cross.shock[0], cross.shock[1], 19], [a[0], a[1], 14]]), 21, 28, s, { zone: "frame", holes: [{ at: [a[0], a[1]], r: 5.5 }] }));
    add(flat(ctx, link([[cross.link[0], cross.link[1], 17], [b[0], b[1], 11]]), 30, 37, s, { zone: "frame", holes: [{ at: [b[0], b[1]], r: 5 }] }));
    /* pivot boss inside the plate */
    add(ring(ctx, pv[0], pv[1], s > 0 ? 97.5 : -114, s > 0 ? 114 : -97.5, 8.5, 22, Z));
    /* raised pad round the front motor bolt */
    var m = ctx.P.frameBoltR; add(ring(ctx, m[0], m[1], s > 0 ? 86 : -104, s > 0 ? 104 : -86, 6, 17, Z));
  });
  Object.keys(cross).forEach(function (k) { var c = cross[k]; add(rod(ctx, c[0], c[1], -c[3], c[3], c[2], Z)); });
  RAIL.slice(3).concat([[850, 317]]).forEach(function (p) { var q = Q(p[0], p[1], 0); add(rod(ctx, q[0], q[1], -44, 44, 10, { zone: "rails" })); });
  /* floor under the battery and the wall behind it: guess */
  add(ctx.loft(QL([[668, 487], [700, 475], [750, 456], [780, 446]], 80).map(function (p) { return [[p[0], p[1], -92], [p[0], p[1], 0], [p[0], p[1], 92]]; }), { open: true, thickness: 4, steps: 1, zone: "web" }));
  add(ctx.loft(QL([[775, 345], [782, 390], [795, 440], [800, 470]], 80).map(function (p) { return [[p[0], p[1], -94], [p[0], p[1], 0], [p[0], p[1], 94]]; }), { open: true, thickness: 4, steps: 2, zone: "web" }));
});

/* black guard that closes the belly, chamfered in towards the bottom */
add("skidPlate", "belly", function (ctx, add, p) {
  var W = p.wide || 0, th = p.th || 4, S = [[646, 494, 78, 656, 489, 84], [654, 507, 72, 679, 508, 85], [690, 543, 62, 698, 534, 86], [727, 580, 54, 722, 562, 88], [780, 580.5, 54, 783, 566, 90], [818, 563, 60, 818, 552, 92]];
  add(ctx.loft(S.map(function (q) { var a = Q(q[0], q[1], 0), b = Q(q[3], q[4], 95), y = a[1] - W; return [[b[0], b[1], -q[5]], [lerp(a[0], b[0], 0.06), lerp(y, b[1], 0.06), -q[2] - 2], [a[0], y, -q[2] + 8], [a[0], y, 0], [a[0], y, q[2] - 8], [lerp(a[0], b[0], 0.06), lerp(y, b[1], 0.06), q[2] + 2], [b[0], b[1], q[5]]]; }), { open: true, thickness: th, steps: lite(ctx) ? 1 : 3, crease: 24, zone: "plate", kind: "plastic" }));
  if (p.skid) { var A = Q(732, 580, 0), B = Q(782, 580, 0); add(ctx.box([Math.abs(A[0] - B[0]), 8, 96], { at: [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - W - 3, 0], r: 2, zone: "skid", kind: "plastic" })); }
  SIDES.forEach(function (s) {
    [[676, 493], [722, 556]].forEach(function (q) { var a = Q(q[0], q[1], 100); add(ctx.bolt([a[0], a[1], s * (faceZ(q) - 2)], [0, 0, s], 6, { head: "button", zone: "bolts" })); });
  });
});

/* ===================================================================== SWINGARM: deep in the middle, thin at the axle */
var ARMPX = [[824, 512, 40], [846, 514, 48], [872, 523, 66], [900, 536.5, 80], [930, 543, 76], [962, 552, 62], [1000, 565, 52], [1045, 580, 46], [1072, 586, 40]];
function arm() { return ARMPX.map(function (p) { var q = Q(p[0], p[1], 97); return [q[0], q[1], 85.5, p[2], 20]; }); }
function armAt(x) { var A = arm().reverse(); return { y: tab(A.map(function (p) { return [p[0], p[1]]; }), x), h: tab(A.map(function (p) { return [p[0], p[3]]; }), x) }; }
var BR = Q(893, 523, 0);
add("swingarm", "forged", function (ctx, add) {
  var Z = { zone: "arm" }, L = lite(ctx), pv = ctx.P.swingPivot, rk = ctx.P.rockerPivot;
  SIDES.forEach(function (s) {
    add(beam(ctx, arm(), s, { bend: 34, r: 7, zone: "arm" }));
    /* long pressed hollow on the outside */
    add(beam(ctx, [[395, 0.06], [360, 0.34], [300, 0.42], [230, 0.4], [150, 0.34], [110, 0.05]].map(function (k) { var q = armAt(k[0]); return [k[0], q.y + 2, 95.3, q.h * k[1], 2.2]; }), s, { bend: 30, r: 1, zone: "armLine" }));
    /* open axle end with its slot */
    add(flat(ctx, soft([[66, 341], [50, 300], [-14, 296], [-46, 300], [-52, 314], [-48, 332], [-34, 340], [20, 345]], 8), 75.5, 95.5, s, { zone: "arm", bevel: 2, holes: [[[-24, 309.5], [22, 309.5], [25, 317], [22, 324.5], [-24, 324.5], [-27, 317]]] }));
    add(ring(ctx, pv[0], pv[1], s > 0 ? 75.5 : -96.5, s > 0 ? 96.5 : -75.5, 8.5, 21, Z));
    /* tower that carries the rocker */
    add(flat(ctx, hull(circle(rk[0], rk[1], 13, 18).concat(circle(BR[0] - 18, BR[1] + 4, 15, 14), circle(BR[0] + 20, BR[1], 14, 14))), 39, 46, s, { zone: "arm", holes: [{ at: [rk[0], rk[1]], r: 5.5 }] }));
    if (!L) add(ctx.weld([BR[0], BR[1], s * 46.5], [0, 0, 1], 35, { zone: "arm", r: 2 }));
    if (s < 0) [230, 130].forEach(function (x) { var q = armAt(x); add(ctx.box([16, 9, 12], { at: [x, q.y + q.h / 2 + 2.5, -86], r: 2, rot: [0, 0, 0.3], zone: "slider", kind: "plastic" })); });
  });
  add(rod(ctx, pv[0], pv[1], -75, 48, 34, Z), rod(ctx, BR[0], BR[1], -80, 80, 34, Z));
  /* chain slider over the top of the right arm: guess */
  add(ctx.box([52, 4, 15], { at: [BR[0] + 6, BR[1] + 19, 62], r: 1.4, rot: [0, 0, 0.1], zone: "slider", kind: "plastic" }));
});
add("axleBlocks", "cheeks", function (ctx, add) {
  SIDES.forEach(function (s) {
    add(flat(ctx, [[-22, 299], [24, 299], [24, 335], [-22, 335]], 95.5, 100.5, s, { zone: "block", kind: "alloy", bevel: 1.4, holes: [{ at: [0, 317], r: 7.7 }] }));
    add(ctx.cyl([24, 317, s * 98.5], [58, 322, s * 98.5], 8, { zone: "bare", kind: "steel" }), ctx.bolt([56, 321.7, s * 98.5], [1, 0.14, 0], 7, { nut: true, zone: "bare" }), ctx.bolt([36, 318.7, s * 98.5], [1, 0.14, 0], 7, { nut: true, zone: "bare" }));
    if (!lite(ctx)) for (var i = -4; i <= 4; i++) add(ctx.box([0.9, i % 4 ? 4 : 7, 0.5], { at: [i * 4.6, 331 - (i % 4 ? 0 : 1.5), s * 100.6], r: 0.15, zone: "marks", kind: "black" }));
  });
});

/* ===================================================================== LINKAGE: rocker on the swingarm, held to the frame by two long links */
add("linkage", "rocker", function (ctx, add, p) {
  var a = ctx.P.rockerPivot, b = ctx.P.linkRear, c = ctx.P.shockBottom, f = ctx.P.linkFront, G = { zone: "link", kind: "alloy" };
  SIDES.forEach(function (s) {
    var tri = hull(circle(a[0], a[1], 14, 18).concat(circle(b[0], b[1], 13, 18), circle(c[0], c[1], 13, 18))), mx = (a[0] + b[0] + c[0]) / 3, my = (a[1] + b[1] + c[1]) / 3 + 1;
    add(flat(ctx, tri, 30, 37, s, Object.assign({ bevel: p.billet ? 1.6 : 2.4, holes: [{ at: a, r: 5.5 }, { at: b, r: 5.5 }, { at: c, r: 5.5 }].concat(p.billet ? [] : [{ at: [mx - 4, my], r: 8 }]) }, G)));
    /* links, thin in the middle */
    add(flat(ctx, link([[b[0], b[1], 14], [f[0], f[1], 11]], 24).map(function (q) { return q; }), 38.5, 45, s, Object.assign({ bevel: 2 }, G, { holes: [{ at: b, r: 5.5 }, { at: f, r: 5.5 }] })));
    add(ring(ctx, b[0], b[1], s > 0 ? 37 : -38.5, s > 0 ? 38.5 : -37, 5.5, 9, { zone: "bare", kind: "steel" }), ring(ctx, a[0], a[1], s > 0 ? 37 : -39, s > 0 ? 39 : -37, 5.5, 9, { zone: "bare", kind: "steel" }), ring(ctx, c[0], c[1], s > 0 ? 20 : -30, s > 0 ? 30 : -20, 5.5, 9, { zone: "bare", kind: "steel" }));
    add(ctx.bolt([b[0], b[1], s * 45], [0, 0, s], 10, { head: "flange", zone: "bolts" }), ctx.bolt([a[0], a[1], s * 46], [0, 0, s], 10, { head: "flange", zone: "bolts" }), ctx.bolt([f[0], f[1], s * 45], [0, 0, s], 9, { head: "flange", zone: "bolts" }));
  });
  add(rod(ctx, a[0], a[1], -30, 30, 22, G), rod(ctx, b[0], b[1], -30, 30, 20, G));
  [[a, 46], [b, 45]].forEach(function (q) { add(rod(ctx, q[0][0], q[0][1], -q[1], q[1], 10, { zone: "bolts", kind: "steel" })); });
  SIDES.forEach(function (s) { add(rod(ctx, f[0], f[1], s * 28, s * 45, 9, { zone: "bolts", kind: "steel" })); });
});

/* ===================================================================== SHOCK */
add("shock", "piggy", function (ctx, add, p) {
  var a = new T.Vector3().fromArray(ctx.P.shockBottom), b = new T.Vector3().fromArray(ctx.P.shockTop), D = b.clone().sub(a).normalize(), Len = a.distanceTo(b), L = lite(ctx);
  function at(t, off) { var q = a.clone().addScaledVector(D, t); if (off) q.add(new T.Vector3(-D.y, D.x, 0).multiplyScalar(off)); return q; }
  function rev(pr, t, zone, kind) { return ctx.lathe(pr, { axis: D, at: at(t), zone: zone, kind: kind || "alloy" }); }
  [[0], [Len]].forEach(function (e) { var c = at(e[0]); add(ring(ctx, c.x, c.y, -17, 17, 8, 14, { zone: "body", kind: "alloy" }), ring(ctx, c.x, c.y, -20, 20, 5.2, 8, { zone: "bare", kind: "steel" })); });
  add(rev([[0, 10], [15, 12], [16, 20], [12, 30], [8, 34], [0, 34]], 0, "body"), rev([[0, 0], [7, 0], [7, 92], [0, 92]], 30, "shaft", "steel"), rev([[7, 0], [15, 0], [17, 6], [12, 26], [7, 28]], 46, "bump", "rubber"));
  var od = (ctx.S.shockCoilOD || 52), w = 8.6, s0 = 48, s1 = Len - 74, n = ctx.S.shockCoils || 8;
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
  function res(pr, t, zone, kind) { return ctx.lathe(pr, { axis: D, at: at(t, 52), zone: zone, kind: kind || "alloy" }); }
  var r0 = Len - 152;
  add(res([[0, 0], [15, 0], [17, 2], [17, 98], [15, 101], [0, 101]], r0, "reservoir"), res([[17, 0], [17.7, 0.6], [17.7, 5.4], [17, 6]], r0 + 12, "body"), res([[17, 0], [17.7, 0.6], [17.7, 5.4], [17, 6]], r0 + 82, "body"));
  add(ctx.tube([at(Len - 34, 6), at(Len - 34, 52)], 20, { zone: "body", kind: "alloy", bend: 0 }), res([[0, 0], [13, 0], [13, 16], [0, 16]], Len - 52, "body"));
  add(ctx.lathe([[0, 0], [9, 0], [9, 7], [7.6, 8.6], [0, 8.6]], { axis: [0, 0, 1], at: at(Len - 34, 52).add(new T.Vector3(0, 0, 9)), zone: "adjuster", kind: "alloy", segs: 24 }));
  add(res([[0, 0], [10, 0], [10, 6], [8, 8], [0, 8]], Len - 36, "adjuster"), ctx.lathe([[0, 0], [8, 0], [8, 5], [0, 6]], { axis: [0, 0, 1], at: at(22).add(new T.Vector3(0, 0, 14)), zone: "adjuster", kind: "alloy", segs: 20 }));
});


/* ===================================================================== PEGS, STAND */
add("pegs", "saw", function (ctx, add) {
  var c = ctx.P.pegPivotR, x = 474, y = c[1] + 3, L = lite(ctx), wT = 15;
  SIDES.forEach(function (s) {
    var b1 = Q(836, 537, 112), b2 = Q(818, 553, 112); add(flat(ctx, hull(circle(b1[0], b1[1], 13, 16).concat(circle(b2[0], b2[1], 13, 16), circle(440, 377, 12, 16), [[x + 12, y + 17]])), 109, 120.6, s, { zone: "mount", bevel: 1.6 }));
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


add("kickstand", "folded", function (ctx, add) {
  var k = ctx.P.kickstandPivot, f = ctx.P.kickstandFoot, x = k[0], y = k[1], B = { zone: "bare", kind: "steel" };
  add(flat(ctx, link([[x, y, 13], [440, 377, 11]]), 120.8, 127, -1, { zone: "stand", holes: [{ at: [x, y], r: 5 }] }), flat(ctx, link([[x, y, 11], [x - 40, y + 8, 9]]), 128, 136, -1, { zone: "stand", bevel: 1.5 }));
  add(ctx.tube([[x - 30, y + 6, -132], [x - 90, y + 18, -136], [f[0] + 40, f[1] - 9, -148], [f[0], f[1], -151]], 17, { bend: 120, zone: "stand" }));
  add(ctx.box([14, 40, 26], { at: [f[0] - 4, f[1] + 1, -151], r: 4, rot: [0, 0, -0.28], zone: "stand" }), ctx.bolt([x, y, -136], [0, 0, -1], 9, { len: 34, head: "flange", zone: "bare" }));
  if (!lite(ctx)) { var P = []; for (var i = 0; i <= 150; i++) { var u = i / 150, a = u * 14 * 2 * PI; P.push([lerp(440, 330, u), lerp(384, 398, u) + 4.6 * Math.cos(a), lerp(-139, -146, u) + 4.6 * Math.sin(a)]); } add(ctx.tube(P, 1.9, { bend: 0, segs: 5, zone: "bare", kind: "steel" })); }
  else add(ctx.cyl([440, 384, -139], [330, 398, -146], 10, B));
  add(ctx.cyl([440, 384, -122], [440, 384, -143], 6, B), ctx.cyl([330, 398, -150], [330, 388, -137], 5, B));
});

/* thin blade over the top chain run, and the block that keeps the lower run straight. Seen through the wheel, on the RIGHT */
add("chainGuard", "blade", function (ctx, add) {
  var o = QL([[960, 494], [985, 496], [1100, 504], [1100, 507], [1052, 507], [1042, 513], [1016, 516], [985, 509], [962, 506]], 0), a = armAt(150);
  add(ctx.plate(o, 4, { z: 78, bevel: 1, zone: "guard", kind: "plastic" }));
  add(ctx.tube(QL([[962, 495], [985, 496], [1098, 504]], 0).map(function (q) { return [q[0], q[1] - 1, 69]; }), 4, { rect: [3, 20, 1], bend: 200, zone: "guard", kind: "plastic" }));
  [[190, 0], [118, 0]].forEach(function (q) { var b = armAt(q[0]), t = b.y + b.h / 2, top = Q(1082.5 - q[0] / 1.856, 509, 0)[1]; add(flat(ctx, [[q[0] - 9, t - 3], [q[0] + 9, t - 3], [q[0] + 7, top + 6], [q[0] - 7, top + 6]], 80, 84, 1, { zone: "guard", kind: "plastic" }), ctx.bolt([q[0], top - 1, 84], [0, 0, 1], 6, { head: "button", zone: "bolts" })); });
});
add("chainGuide", "block", function (ctx, add) {
  var o = soft(QL([[980, 580], [1022, 590], [1036, 612], [1028, 616], [986, 604]], 60), 6), h = QL([[992, 589], [1016, 595], [1024, 607], [994, 599]], 60);
  [[71.5, 75.5], [49, 52.5]].forEach(function (z) { add(ctx.plate(o, z[1] - z[0], { z: (z[0] + z[1]) / 2, bevel: 0.8, holes: z[0] > 60 ? [h] : [], zone: "guide", kind: "plastic" })); });
  [[984, 583], [1030, 613]].forEach(function (p) { var q = Q(p[0], p[1], 60); add(rod(ctx, q[0], q[1], 49, 75, 8, { zone: "guide", kind: "plastic" })); });
  var a = armAt(172), t = a.y - a.h / 2, b = Q(990, 588, 60); add(flat(ctx, [[162, t + 6], [186, t + 6], [186, b[1] - 6], [162, b[1] - 6]], 75.4, 80, 1, { zone: "guide", kind: "plastic" }), ctx.bolt([174, t - 6, 80], [0, 0, 1], 6, { head: "button", zone: "bolts" }));
});

/* ===================================================================== MOTOR. Right half and gear case: guess */
add("motor", "drum", function (ctx, add) {
  var c = ctx.P.motorCentre, d = ctx.P.driveSprocket, L = lite(ctx), A = { zone: "case", kind: "alloy" }, i;
  function rev(pr, z, zone) { return ctx.lathe(pr, { axis: "z", at: [c[0], c[1], z], zone: zone || "case", kind: "alloy", segs: L ? 32 : 56 }); }
  add(rev([[0, 0], [68, 0], [70, 2], [70, 116], [68, 118], [0, 118]], -82));
  if (!L) for (i = 0; i < 10; i++) add(rev([[70, 0], [74, 0.8], [74, 3.6], [70, 4.4]], -72 + i * 9.6)); else add(rev([[62, 0], [74, 0], [74, 92], [62, 92]], -72));
  add(flat(ctx, hull(circle(c[0], c[1], 66, 28).concat(circle(d[0], d[1], 30, 20))), 36, 46, 1, A), ring(ctx, d[0], d[1], 20, 50, 10, 24, A));
  /* ears to the four frame bolts */
  var f = ctx.P.frameBoltR; SIDES.forEach(function (s) { add(flat(ctx, hull(circle(f[0], f[1], 13, 16).concat([[c[0] + 40, c[1] + 44], [c[0] + 58, c[1] - 6]])), 70, s < 0 ? 81 : 78, s, A)); });
  add(flat(ctx, hull(circle(f[0], f[1], 13, 16).concat([[c[0] + 40, c[1] + 44], [c[0] + 58, c[1] - 6]])), 28, 80, 1, A));
  add(ctx.box([50, 18, 46], { at: [c[0] + 30, c[1] + 72, 0], r: 4, zone: "case", kind: "alloy", rot: [0, 0, -0.36] }));
  [-14, 0, 14].forEach(function (z) { add(ctx.lathe([[5.5, 0], [8, 0], [8, 7], [5.5, 9]], { axis: [0.36, 0.93, 0], at: [c[0] + 34, c[1] + 79, z], zone: "seals", kind: "rubber", closed: true })); });
});
add("motorCover", "pockets", function (ctx, add) {
  var c = ctx.P.motorCentre, L = lite(ctx), n = L ? 40 : 72, i, k;
  function rev(pr, z, zone, s) { return ctx.lathe(pr, { axis: [0, 0, s || -1], at: [c[0], c[1], z], zone: zone || "cap", kind: "alloy", segs: n, crease: 22 }); }
  /* LEFT: deep round cover, six pockets round a plain middle */
  add(rev([[0, 0], [78, 0], [80, 1.5], [80, 7], [77, 9], [0, 9]], -109));
  add(rev([[66, 0], [74, 0], [75, 2], [74, 5], [71, 7], [66, 6]], -118), rev([[0, 0], [41, 0], [42, 1.5], [41, 6], [38, 8.5], [0, 9]], -118));
  add(rev([[41, 0], [66, 0], [66, 0.7], [41, 0.7]], -118, "pocket"));
  for (i = 0; i < 6; i++) { var a = (i + 0.5) / 6 * 2 * PI, b = [], w = 0.17;
    for (k = 0; k <= 4; k++) b.push([c[0] + 68 * Math.cos(a + w * (k / 2 - 1)), c[1] + 68 * Math.sin(a + w * (k / 2 - 1))]); for (k = 4; k >= 0; k--) b.push([c[0] + 40 * Math.cos(a + w * 1.5 * (k / 2 - 1)), c[1] + 40 * Math.sin(a + w * 1.5 * (k / 2 - 1))]);
    add(ctx.plate(b, 5.5, { z: -120.6, bevel: 0.8, zone: "cap", kind: "alloy" }), ctx.bolt([c[0] + 47 * Math.cos(a), c[1] + 47 * Math.sin(a), -123.2], [0, 0, -1], 5, { head: "button", zone: "bolts" })); }
  /* RIGHT: plain round cover, guess */
  add(rev([[0, 0], [74, 0], [76, 1.5], [76, 5], [70, 8], [58, 8], [56, 6], [0, 6]], 109, "cap", 1));
});
add("primaryDrive", "shaft", function (ctx, add) {
  var d = ctx.P.driveSprocket, z = d[2];
  add(rod(ctx, d[0], d[1], 8, z - 5, 17, { zone: "shaft", kind: "steel" }), ring(ctx, d[0], d[1], 46, 51, 8.6, 19, { zone: "seal", kind: "rubber" }));
});

/* ===================================================================== BATTERY behind the window */
add("battery", "slab", function (ctx, add) {
  var W = 74, L = lite(ctx), o = QL([[646, 300], [654, 292], [676, 297], [708, 322], [742, 366], [764, 428], [756, 452], [676, 483], [664, 470], [655, 410]], 78), z0 = W + 1;
  add(ctx.plate(soft(o, 9), W * 2, { bevel: 4, zone: "case", kind: "plastic" }));
  SIDES.forEach(function (s) {
    /* tall rails and the two smooth fields between them */
    [[659, 318, 683, 466, 16], [672, 320, 696, 462, 7], [700, 340, 722, 453, 9], [738, 390, 750, 436, 8]].forEach(function (r) { add(beam(ctx, [Q(r[0], r[1], 80).concat([z0 + 3, r[4], 10]), Q(r[2], r[3], 80).concat([z0 + 3, r[4], 10])], s, { zone: "rails", kind: "alloy", r: 2 })); });
    [[[676, 322], [695, 335], [717, 453], [701, 459]], [[705, 345], [729, 374], [741, 404], [746, 440], [727, 449]]].forEach(function (f) { add(flat(ctx, QL(f, 78), W - 1, W + 1.6, s, { zone: "field", kind: "plastic" })); });
    add(flat(ctx, QL([[697, 440], [715, 451], [716.5, 458], [698.5, 448.5]], 78), W + 1, W + 2.4, s, { zone: "slash", kind: "plastic" }));
    /* fine slanted lines, no lettering */
    if (!L) for (var i = 0; i < 9; i++) { var y = 398 + i * 4; add(flat(ctx, QL([[689.5 + i * 0.75, y], [706.5 + i * 0.7, y + 6], [706.7 + i * 0.7, y + 7.2], [689.7 + i * 0.75, y + 1.2]], 78), W + 1, W + 2.1, s, { zone: "lines", kind: "plastic", bevel: 0 })); y = 404 + i * 4; add(flat(ctx, QL([[718.5 + i * 0.75, y], [737 + i * 0.5, y + 4], [737.2 + i * 0.5, y + 5.2], [718.7 + i * 0.75, y + 1.2]], 78), W + 1, W + 2.1, s, { zone: "lines", kind: "plastic", bevel: 0 })); }
  });
  var t = Q(684, 317, 0); add(ctx.tube([[t[0] + 20, t[1] + 4, 0], [t[0] + 14, t[1] + 20, 0], [t[0] - 12, t[1] + 4, 0], [t[0] - 22, t[1] - 14, 0]], 6, { spline: true, rect: [5, 26, 2], zone: "handle", kind: "rubber" }));
  t = Q(664, 304, 0); add(ctx.box([26, 18, 34], { at: [t[0] + 2, t[1] + 6, 30], r: 4, zone: "plug", kind: "plastic" }));
});

/* ===================================================================== HEAT SINK facing the front wheel (taken to be the controller: guess) */
add("controller", "chevrons", function (ctx, add) {
  var a = Q(645, 494, 70), b = Q(621, 344, 70), H = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / H, (b[1] - a[1]) / H], n = [u[1], -u[0]], W = 73, L = lite(ctx);
  function at(f, h, z) { return [a[0] + n[0] * f + u[0] * h, a[1] + n[1] * f + u[1] * h, z || 0]; }
  function sl(f0, f1, h0, h1) { return [at(f0, h0), at(f1, h0), at(f1, h1), at(f0, h1)]; }
  add(ctx.plate(sl(-16, 4, 0, H), W * 2, { bevel: 2.5, zone: "case", kind: "alloy" }));
  /* raised lines: straight up the lower half, then fanned out to the edges; short V lines on top */
  var N = L ? 4 : 6, i; for (i = 0; i < N; i++) { var z = lerp(24, 66, i / (N - 1)), br = lerp(0.62, 0.36, i / (N - 1)) * H, e = Math.min(H - 6, br + (W - 4 - z) * 1.35);
    SIDES.forEach(function (s) { add(ctx.tube([at(5, 6, s * z), at(5, br, s * z), at(5, e, s * (W - 4))].filter(function (p, k) { return k < 2 || W - 4 - z > 5; }), 4, { rect: [3.4, 7, 0.8], up: [n[0], n[1], 0], bend: 5, zone: "lines", kind: "alloy" })); }); }
  for (i = 0; i < (L ? 2 : 4); i++) { var t = H * 0.70 + i * 15; add(ctx.tube([at(5, Math.min(H - 5, t + 48), -(W - 6)), at(5, t, 0), at(5, Math.min(H - 5, t + 48), W - 6)].map(function (p, k) { return k === 1 ? p : at(5, Math.min(H - 5, t + 48), (k ? 1 : -1) * Math.min(W - 6, (Math.min(H - 5, t + 48) - t) * 1.35)); }), 4, { rect: [3.4, 7, 0.8], up: [n[0], n[1], 0], bend: 4, zone: "lines", kind: "alloy" })); }
  add(ctx.plate(sl(-33, -15, 40, H - 26), 112, { bevel: 3, zone: "ends", kind: "plastic" }));
  SIDES.forEach(function (s) {
    /* side stay with three triangle holes, down to the front cross tube */
    var c = cross.front, q = at(-8, 26), r = at(-10, H - 30);
    var o = QL([[641, 404], [650, 404], [667, 478], [661, 488], [646, 488]], 76);
    add(flat(ctx, o, W + 1, W + 4.5, s, { zone: "bracket", holes: [0, 1, 2].map(function (j) { return QL([[645.5 + j * 1.6, 440 + j * 13], [651 + j * 1.6, 445 + j * 13], [647.5 + j * 1.6, 450 + j * 13]], 76); }) }));
    add(ctx.bolt([q[0], q[1], s * (W + 4.5)], [0, 0, s], 6, { zone: "bolts" }), ctx.bolt([c[0], c[1], s * 85], [0, 0, s], 6, { zone: "bolts" }));
    var h = Q(628, 352, 60); add(ctx.cyl([r[0], r[1], s * 50], [h[0], h[1], s * 66], 10, { zone: "bracket" }));
  });
  [-26, 0, 26].forEach(function (z) { var p = at(-24, H - 27, z); add(ctx.lathe([[0, 0], [8, 0], [8, 9], [6, 14], [0, 14]], { axis: [u[0], u[1], 0], at: p, zone: "plugs", kind: "rubber", segs: 16 })); });
});

/* ===================================================================== BRAKE DISCS: slotted band on a truss of triangles */
["front", "rear"].forEach(function (e) {
  add(e + "Disc", "triangles", function (ctx, add, p) {
    var F = e === "front", a = ctx.P[e + "Axle"], R = (p.dia || (F ? ctx.S.discFront : ctx.S.discRear)) / 2, z = F ? ctx.S.discFrontZ : ctx.S.discRearZ, L = lite(ctx), n = 12, r0 = 60, r1 = R - 24, H = [], i, k, out = [], M = L ? 72 : 168;
    for (i = 0; i < M; i++) { var q = i / M * 2 * PI, r = R - 1.6 + 1.6 * Math.cos(q * n); out.push([r * Math.cos(q), r * Math.sin(q)]); }
    /* triangles point in and out by turns */
    function P(r, t) { return [r * Math.cos(t), r * Math.sin(t)]; }
    function tri(A) { var o = []; for (var j = 0; j < 3; j++) { var a0 = A[(j + 2) % 3], b = A[j], c = A[(j + 1) % 3]; [0, 0.5, 1].forEach(function (t) { var m = lerp(0.13, 0, t * 2 > 1 ? 1 : t * 2), k = t <= 0.5 ? 0.13 * (1 - 2 * t) : 0, l = t > 0.5 ? 0.13 * (2 * t - 1) : 0, s = t === 0.5 ? 0.055 : 0; o.push([b[0] + (a0[0] - b[0]) * (k + s) + (c[0] - b[0]) * (l + s), b[1] + (a0[1] - b[1]) * (k + s) + (c[1] - b[1]) * (l + s)]); }); } return o; }
    var st = 2 * PI / n, gap = F ? 3.4 : 2.8;
    for (i = 0; i < n; i++) { var c = i * st, up = i % 2, w1 = st * 0.92 - gap / r1, w0 = st * 0.92 - gap / r0; if (up) H.push(tri([P(r0 + 1, c), P(r1, c + w1), P(r1, c - w1)])); else H.push(tri([P(r1 - 2, c), P(r0, c - w0 * 0.86), P(r0, c + w0 * 0.86)])); }
    for (i = 0; i < n; i++) for (k = 0; k < (L ? 1 : 2); k++) { var t = (i + k * 0.5) * st, rr = R - (k ? 9 : 16); H.push(circle(rr * Math.cos(t), rr * Math.sin(t), 3, 10)); }
    var pc = 50; for (i = 0; i < 6; i++) H.push(circle(pc * Math.cos(i * PI / 3), pc * Math.sin(i * PI / 3), 3.3, 12)); H.push(circle(0, 0, 38, L ? 28 : 44));
    add(ctx.plate(out, 3.2, { at: [a[0], a[1], z], bevel: 0.3, holes: H, zone: "track", kind: "steel" }));
    for (i = 0; i < 6; i++) add(ctx.bolt([a[0] + pc * Math.cos(i * PI / 3), a[1] + pc * Math.sin(i * PI / 3), z - 1.6], [0, 0, -1], 6, { head: "button", zone: "bolts" }));
  });
});


/* small guard under the rear disc, for the shop part */
add("rearDiscGuard", "fin", function (ctx, add) {
  var o = soft([[70, 296], [38, 296], [-30, 226], [-62, 214], [-40, 204], [20, 206], [66, 250]], 8);
  add(ctx.plate(o, 6, { z: -80, bevel: 1.4, holes: [{ at: [28, 252], r: 11 }, { at: [2, 226], r: 8 }], zone: "guard", kind: "alloy" }));
  [[60, 291], [42, 291]].forEach(function (q) { add(rod(ctx, q[0], q[1] + 12, -90, -77, 11, { zone: "guard", kind: "alloy" }), flat(ctx, [[q[0] - 7, 285], [q[0] + 7, 285], [q[0] + 7, 308], [q[0] - 7, 308]], 77, 83, -1, { zone: "guard", kind: "alloy" }), ctx.bolt([q[0], q[1], -83], [0, 0, -1], 6, { head: "button", zone: "bolts" })); });
});

/* ===================================================================== BODYWORK */
/* cover between the head and the seat: long top strip, dark net under it, vented foot */
function tankZ(x, y) { var p = px(x, y, 90), low = tab([[622, 60], [655, 90], [690, 106], [715, 116], [750, 120], [808, 112]], p[0]), yl = tab([[622, 246], [655, 268], [706, 319], [738, 328], [800, 303]], p[0]), yt = tab([[622, 242], [662, 242], [690, 249], [740, 268], [808, 297]], p[0]); return lerp(low, tab([[622, 48], [660, 62], [690, 68], [740, 76], [808, 88]], p[0]), smooth((yl - p[1]) / Math.max(22, yl - yt))); }
add("sideShrouds", "tankCover", function (ctx, add) {
  var o = QL([[620, 246], [624, 241], [640, 240], [662, 242.5], [690, 250], [740, 269], [806, 296.5], [796, 305], [780, 316], [738, 327], [708, 318], [713, 311], [690, 288.5], [655, 266.5]], 85), net = QL([[666, 263], [678, 263], [742, 287], [774, 300], [714, 302.5], [698, 291]], 95);
  SIDES.forEach(function (s) {
    add(skin(ctx, o, s, tankZ, { zone: "panel", holes: [net.map(function (p) { return p.slice(); })], crease: 60 }));
    add(ctx.panel(net.map(function (p) { return [lerp(p[0], 745, -0.04), lerp(p[1], 885, -0.04)]; }), { side: s, thickness: 2, edge: 20, zone: "net", kind: "plastic", zAt: function (x, y) { return s * (tankZ(x, y) - 7); } }));
    /* square rubber plug and the three slots in the foot */
    var k = Q(708, 287, 95); add(ctx.box([36, 36, 5], { at: [k[0], k[1], s * (tankZ(k[0], k[1]) - 4)], r: 2.4, zone: "trim", kind: "rubber" }));
    [731, 740, 749].forEach(function (x, i) { var q = Q(x, 308.5 - i * 1.4, 110); add(ctx.box([13, 4.4, 2], { at: [q[0], q[1], s * (tankZ(q[0], q[1]) + 0.2)], r: 0.9, rot: [0, 0, -0.62], zone: "trim", kind: "black" })); });
  });
  /* top skin across, from the head to the seat nose */
  add(ctx.loft([[622, 242.5, 47], [640, 240.5, 54], [662, 243, 61], [684, 249, 65]].map(function (p) { var q = Q(p[0], p[1], 40), w = p[2]; return [[q[0], q[1] - 1, -w], [q[0], q[1] + 3, -w * 0.7], [q[0], q[1] + 5, 0], [q[0], q[1] + 3, w * 0.7], [q[0], q[1] - 1, w]]; }), { open: true, thickness: 3, steps: 3, zone: "panel", kind: "plastic" }));
});
/* side cover: folded edge down the pillar, then one long wing back under the seat */
function wingZ(p) { return ease([[706, 123], [760, 137], [800, 134], [840, 121], [900, 97], [950, 79], [1012, 62]].map(function (q) { return q; }), p[0]); }
add("sidePanels", "wing", function (ctx, add) {
  var o = QL([[705, 320], [738, 329], [780, 319], [796, 306.5], [830, 307.5], [880, 298], [950, 281], [1011, 263], [1009, 281.5], [950, 301], [905, 316], [860, 331], [832, 342], [815, 352], [808, 362], [790, 358], [760, 352]], 105);
  function f(x, y) { var p = px(x, y, 105), low = tab([[705, 321], [760, 352], [808, 362], [832, 342], [905, 316], [1010, 281]], p[0]), top = tab([[705, 319], [740, 328], [796, 306], [830, 307], [1011, 262]], p[0]), v = clamp((low - p[1]) / Math.max(6, low - top), 0, 1); return wingZ(p) - 12 * smooth((v - 0.45) / 0.5) * smooth((p[0] - 750) / 40); }
  SIDES.forEach(function (s) {
    add(skin(ctx, o, s, f, { zone: "side", roll: 4, rollW: 12, crease: 60 }));
    [[830, 322], [925, 298]].forEach(function (b) { var q = Q(b[0], b[1], 100), z = f(q[0], q[1]); add(ctx.cyl([q[0], q[1], s * 48], [q[0], q[1], s * (z - 3)], 10, { zone: "trim", kind: "plastic" }), ctx.bolt([q[0], q[1], s * z], [0, 0, s], 5, { head: "button", zone: "bolts" })); });
  });
  /* tray that closes the wing from below */
  add(ctx.loft([[826, 338, 118], [860, 326, 106], [905, 311, 91], [950, 296, 75], [1000, 279.5, 60]].map(function (p) { var q = Q(p[0], p[1], 60); return [[q[0], q[1], -p[2]], [q[0], q[1] + 2, 0], [q[0], q[1], p[2]]]; }), { open: true, thickness: 3, steps: 3, side: -1, zone: "trim", kind: "plastic" }));
});
add("rearFender", "blade", function (ctx, add) {
  var S = [[1000, 264, 284.5, 58], [1012, 260, 280, 60], [1030, 256.5, 273, 58], [1060, 250.5, 262, 50], [1090, 244, 251, 32], [1110, 239.5, 242.5, 15], [1119, 237, 238, 5]];
  add(ctx.loft(S.map(function (q) { var a = Q(q[0], q[1], 0), b = Q(q[0], q[2], 0), w = q[3], x = a[0], t = a[1], l = b[1]; return [[x, l, -w * 0.84], [x, lerp(l, t, 0.5), -w * 0.96], [x, t - 2, -w], [x, t - 0.4, -w * 0.8], [x, t + 1, -w * 0.4], [x, t + 1.6, 0], [x, t + 1, w * 0.4], [x, t - 0.4, w * 0.8], [x, t - 2, w], [x, lerp(l, t, 0.5), w * 0.96], [x, l, w * 0.84]]; }), { open: true, thickness: 3, steps: lite(ctx) ? 2 : 4, crease: 24, zone: "fender", kind: "plastic" }));
  /* tongue forward on to the seat rails, light tab for the plate */
  add(ctx.loft([[1024, 262, 46], [1008, 268, 48], [990, 274, 46]].map(function (p) { var q = Q(p[0], p[1], 0); return [[q[0], q[1], -p[2]], [q[0], q[1] + 1, 0], [q[0], q[1], p[2]]]; }), { open: true, thickness: 3, steps: 2, zone: "fender", kind: "plastic" }));
  SIDES.forEach(function (s) { var q = Q(1016, 269, 60); add(ctx.bolt([q[0], q[1], s * 60.5], [0, 0, s], 5, { head: "button", zone: "bolts" })); });
});

/* socket under the back of the seat, sitting on the tray. Place from the manual, shape a guess */
add("chargePort", "capped", function (ctx, add) {
  var p = ctx.P.chargePort, y = p[1];
  add(ctx.box([44, 4, 46], { at: [p[0], y - 13, 0], r: 1.4, rot: [0, 0, -0.31], zone: "plate", kind: "plastic" }), ctx.lathe([[0, 0], [15, 0], [15, 13], [13.5, 15], [0, 15]], { axis: [0.3, 0.95, 0], at: [p[0], y - 12, 0], zone: "port", kind: "plastic", segs: 28 }), ctx.lathe([[0, 0], [17.5, 0], [17.5, 4], [16, 6], [0, 6]], { axis: [0.3, 0.95, 0], at: [p[0] + 4.4, y + 2, 0], zone: "cap", kind: "rubber", segs: 28 }));
});

/* ===================================================================== FASTENERS */
add("fasteners", "set", function (ctx, add, p) {
  var h = p.head || "flange", z = "bolts", P = ctx.P;
  function has(s) { return !ctx.partParams(s).none; }
  function b(q, zz, s, d, o) { add(ctx.bolt([q[0], q[1], s * zz], [0, 0, s], d, Object.assign({ head: h, zone: z }, o || {}))); }
  SIDES.forEach(function (s) {
    if (has("swingarm")) add(ctx.lathe([[0, 0], [15, 0], [16, 1], [16, 4], [14, 6], [0, 6]], { axis: [0, 0, s], at: [P.swingPivot[0], P.swingPivot[1], s * 114], zone: z, kind: "steel", segs: 28 }));
    if (has("motor")) { b(P.frameBoltR, 104, s, 9); var c = Q(726, 559, 100); b(c, 101, s, 7); }
    if (has("shock")) b(P.shockTop, 28, s, 10, s < 0 ? { nut: true } : null);
    if (has("shock")) b(P.shockBottom, 37, s, 10, s < 0 ? { nut: true } : null);
    if (has("pegs")) [Q(836, 537, 112), Q(818, 553, 112)].forEach(function (q) { b(q, 120.6, s, 9); });
  });
  if (has("swingarm")) add(rod(ctx, P.swingPivot[0], P.swingPivot[1], -115, 115, 16, { zone: z, kind: "steel" }));
  if (has("shock")) add(rod(ctx, P.shockTop[0], P.shockTop[1], -29, 29, 10, { zone: z, kind: "steel" }), rod(ctx, P.shockBottom[0], P.shockBottom[1], -37, 37, 10, { zone: z, kind: "steel" }));
});
BP.deps.fasteners = (BP.deps.fasteners || []).concat(["swingarm", "shock", "motor", "pegs"].filter(function (s) { return (BP.deps.fasteners || []).indexOf(s) < 0; }));
})();
