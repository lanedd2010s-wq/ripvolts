/* Segway Xaber 300: the shapes only this bike has. Families are "segway-xaber:<name>".
   Chain, sprocket, front disc and stand on the LEFT (-z); rear disc and the finned motor cover on the RIGHT (+z).
   Side outlines are measured on one square left picture; widths and hidden parts are guesses. Millimetres, bike axes. */
(function () {
"use strict";
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, SIDES = [1, -1], ID = "segway-xaber:";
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

/* ===================================================================== shared positions */
var Z0 = 95, Z1 = 112; /* inner and outer face of the forged side frames; the battery is 184 wide between them */
var RAIL = [[950, 886, 20, 74, 24], [905, 880, 42, 62, 22], [852, 860, 84, 52, 18], [800, 828, 103, 38, 17], [735, 787, 103.5, 29, 17], [640, 729, 103.5, 27, 17], [556, 680, 103.5, 29, 17], [508, 652, 103.5, 34, 17]];
var ARM = [[497, 417, 84, 52, 22], [450, 419, 84, 66, 22], [405, 416, 85, 68, 22], [330, 391, 88, 58, 22], [200, 351, 90, 49, 22], [100, 327, 91, 48, 22], [66, 317, 91, 46, 22]];
var STRUT = [[464, 628, 103, 46, 16], [395, 680, 95, 48, 16], [330, 728, 87, 46, 16], [250, 773, 74, 38, 15], [198, 795, 62, 26, 14]];
var SEATR = [[642, 736, 96.5, 22, 14], [545, 751, 96.5, 22, 14], [450, 763, 90, 22, 14], [300, 781, 80, 22, 14], [196, 795, 64, 20, 14]];
var CAST = [[596, 705, 4], [500, 663, 14], [448, 653, 20], [431, 628, 20], [446, 602, 18], [489, 580, 16], [491, 478, 20], [449, 440, 24], [450, 398, 24], [482, 368, 16], [484, 336, 14], [528, 293, 8], [592, 293, 7], [619, 315, 6], [596, 332, 12], [540, 361, 14], [526, 392, 16], [534, 462, 18], [560, 485, 14], [622, 501, 20], [722, 507, 2], [723, 519, 2], [628, 518, 20], [545, 500, 10], [542, 646, 16], [602, 692, 4]];
var COLUMN = [[833, 760, 3], [769, 760, 3], [772, 566, 14], [724, 513, 10], [690, 503, 3], [766, 468, 6], [815, 530, 10], [838, 548, 8], [833, 600, 20]];
function railZ(x) { return tab(RAIL.slice().reverse().map(function (p) { return [p[0], p[2]]; }), x); }
function shroudZ(x) { return ease([[500, 112], [560, 118], [640, 124], [760, 126], [840, 119], [885, 96], [925, 66], [968, 44]], x); }
function rearZ(x) { return ease([[70, 78], [180, 90], [300, 108], [400, 115]], x); }
function xs(P, k) { return P.map(function (p) { return [p[0] * k, p[1]]; }); }

/* ===================================================================== FRAME */
add("frame", "forged", function (ctx, add) {
  var Z = { zone: "frame" }, L = lite(ctx), hb = ctx.P.headBottom, ht = ctx.P.headTop, len = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]);
  add(ctx.lathe([[21, 0], [28, 0], [29, 1.5], [29, 18], [27, 22], [27, len - 22], [29, len - 18], [29, len - 1.5], [28, len], [21, len]], { axis: ctx.head.dir, at: hb, closed: true, zone: "frame" }));
  [[-1, 7], [len - 6, 7]].forEach(function (q) { var p = ctx.head.origin.clone().addScaledVector(ctx.head.dir, q[0]); add(ctx.lathe([[14, 0], [22, 0], [22, q[1]], [14, q[1]]], { axis: ctx.head.dir, at: p, closed: true, zone: "bare", kind: "steel" })); });
  SIDES.forEach(function (s) {
    add(beam(ctx, RAIL, s, { bend: 40, r: 3, zone: "frame" }));
    /* forged rear casting: shock eye, upright, pivot, foot and the thin strip under the battery, all one piece */
    add(crisp(ctx, CAST, s, Z1 + 1.5, { r: 9, thick: Z1 + 1.5 - Z0, bev: [[0, 6], [2.6, 2.6], [8, 0]], zone: "frame" }));
    /* front column that wraps the battery */
    add(crisp(ctx, COLUMN, s, Z1 + 0.6, { r: 8, thick: Z1 + 0.6 - Z0, bev: [[0, 6], [2.6, 2.6], [8, 0]], zone: "frame" }));
    add(flat(ctx, soft([[822, 698], [806, 698], [806, 566], [790, 540], [806, 530], [828, 556]], 5), Z1 - 1, Z1 + 3, s, { zone: "frame", bevel: 1.4 }));
    add(ring(ctx, 464, 628, s > 0 ? Z1 - 2 : -Z1 - 7, s > 0 ? Z1 + 7 : -Z1 + 2, 13, 27, Z), ring(ctx, 497, 417, s > 0 ? Z1 - 2 : -Z1 - 5, s > 0 ? Z1 + 5 : -Z1 + 2, 15, 31, Z));
    /* gusset between head and rail */
    add(flat(ctx, [[986, 836], [972, 905], [905, 905], [868, 878], [880, 846]], 26, 30, s, { zone: "frame", holes: [{ at: [912, 872], r: 9 }] }));
    add(ctx.bolt([912, 872, s * 53], [0, 0, s], 6, { head: "button", zone: "bare" }));
  });
  /* cross tubes, only where nothing else sits */
  [[464, 628, 24, 96], [560, 306, 24, 96], [858, 836, 20, 78]].forEach(function (c) { add(rod(ctx, c[0], c[1], -c[3], c[3], c[2], Z)); if (!L) SIDES.forEach(function (s) { add(ctx.weld([c[0], c[1], s * (c[3] - 1)], [0, 0, 1], c[2] + 1, { zone: "frame", r: 2 })); }); });
  /* floor under the battery joins both sides */
  add(ctx.box([150, 5, 192], { at: [648, 499.5, 0], r: 1.5, zone: "frame" }));
});

/* ===================================================================== SUBFRAME */
add("subframe", "strut", function (ctx, add) {
  var Z = { zone: "subframe" };
  SIDES.forEach(function (s) {
    var S = STRUT.map(function (p, i) { return i ? p : [456, 635, 104, 42, 15]; });
    add(beam(ctx, S, s, { bend: 60, r: 4, zone: "subframe" }), beam(ctx, SEATR, s, { bend: 60, r: 4, zone: "subframe" }));
    /* black rubber stop behind the shock eye */
    add(rod(ctx, 378, 641, s * 60, s * 100, 34, { zone: "plugs", kind: "rubber" }), rod(ctx, 378, 641, s * 100, s * 104, 16, { zone: "plugs", kind: "plastic" }), flat(ctx, link([[378, 641, 12], [400, 676, 14]]), 86, 92, s, Z));
    [[560, 748, 86], [420, 771, 82], [260, 786, 72]].forEach(function (q) { add(ctx.box([28, 8, 20], { at: [q[0], q[1] + 9, s * (q[2] - 6)], r: 2.5, rot: [0, 0, -0.14], zone: "plugs", kind: "rubber" })); });
  });
  [[212, 805, 62, 13], [420, 757, 82, 18]].forEach(function (c) { add(rod(ctx, c[0], c[1], -c[2], c[2], c[3], Z)); });
});

/* ===================================================================== SWINGARM */
add("swingarm", "forgedArm", function (ctx, add) {
  var L = lite(ctx), Z = { zone: "arm" };
  SIDES.forEach(function (s) {
    var A = ARM.map(function (p, i) { return i ? p : [470, 418, 84, 58, 22]; });
    add(beam(ctx, A, s, { bend: 40, r: 3.4, zone: "arm" }));
    /* fork end: top and bottom fingers round the axle, open at the back */
    add(flat(ctx, soft([[104, 352], [70, 343], [20, 326], [-50, 305], [-50, 262], [-38, 260], [40, 285], [104, 303], [104, 316], [82, 318], [82, 330], [104, 332]], 5), 81, 101, s, { zone: "arm", bevel: 2, holes: [[[66, 318], [30, 310], [-40, 291], [-40, 276], [-20, 277], [30, 289], [66, 300]]] }));
    /* dark sticker-shaped recess with no lettering */
    add(flat(ctx, [[318, 397], [292, 402], [190, 366], [200, 352], [226, 356]], 100.6, 102, s, { zone: "armLine", bevel: 0.3 }));
    add(ring(ctx, 497, 417, s > 0 ? 62 : -93, s > 0 ? 93 : -62, 12, 27, Z), ring(ctx, 497, 417, s > 0 ? 92.5 : -94.7, s > 0 ? 94.7 : -92.5, 12, 24, { zone: "bare", kind: "black" }));
    if (!L) add(ctx.weld([352, 398, s * 76], [0, 0, 1], 38, { zone: "arm", r: 2 }));
  });
  add(rod(ctx, 497, 417, -64, 64, 40, Z), rod(ctx, 352, 398, -80, 80, 36, Z));
  /* two ears under the bridge for the link (guess) */
  SIDES.forEach(function (s) { add(flat(ctx, link([[352, 398, 17], [366, 346, 13]]), 22, 28, s, { zone: "arm", holes: [{ at: [366, 346], r: 5.5 }] })); });
  /* rub strip on the left arm where the chain passes */
  add(ctx.tube([[470, 450, -80], [405, 453, -80], [340, 429, -82]], 6, { bend: 30, rect: [5, 12, 1], zone: "slider", kind: "plastic" }));
});
add("linkage", "rocker", function (ctx, add) {
  /* mostly hidden in the pictures: guess */
  SIDES.forEach(function (s) {
    add(flat(ctx, link([[400, 352, 14], [366, 346, 13], [420, 326, 12]]), 14.5, 21, s, { zone: "link", kind: "alloy", bevel: 1.2, holes: [{ at: [400, 352], r: 5.5 }, { at: [366, 346], r: 5.5 }, { at: [420, 326], r: 5.5 }] }));
    add(flat(ctx, link([[420, 326, 10], [548, 309, 11]]), 22, 27, s, { zone: "link", kind: "alloy", bevel: 1 }));
  });
  [[366, 346, 30], [420, 326, 29]].forEach(function (p) { add(rod(ctx, p[0], p[1], -p[2], p[2], 10.8, { zone: "bare", kind: "steel" })); });
});

/* ===================================================================== SHOCK */
add("shock", "redCoil", function (ctx, add) {
  var b = new T.Vector3(464, 628, 0), a = new T.Vector3(400, 352, 0), D = b.clone().sub(a).normalize(), Len = a.distanceTo(b), L = lite(ctx), U = new T.Vector3(-D.y, D.x, 0), ZZ = new T.Vector3(0, 0, 1);
  function at(t, off) { return a.clone().addScaledVector(D, t).addScaledVector(U, off || 0); }
  function rev(pr, t, zone, kind) { return ctx.lathe(pr, { axis: D, at: at(t), zone: zone, kind: kind || "alloy" }); }
  add(ring(ctx, 400, 352, -13, 13, 5.5, 13, { zone: "body", kind: "alloy" }), rod(ctx, 400, 352, -23, 23, 10.6, { zone: "bare", kind: "steel" }));
  add(ring(ctx, 464, 628, -18, 18, 12.4, 19, { zone: "body", kind: "alloy" }));
  add(rev([[0, 8], [14, 10], [18, 18], [14, 28], [0, 28]], 0, "body"), rev([[0, 0], [7, 0], [7, 70], [0, 70]], 26, "shaft", "steel"), rev([[7, 0], [14, 0], [15, 5], [11, 20], [7, 22]], 44, "bump", "rubber"));
  var od = ctx.S.shockCoilOD || 72, w = 11, s0 = 34, s1 = Len - 50, n = ctx.S.shockCoils || 7;
  add(rev([[8, -8], [od / 2 - 7, -8], [od / 2 + 1, -5], [od / 2 + 1, -1], [od / 2 - w - 0.6, 0], [od / 2 - w - 0.6, 6], [8, 6]], s0, "collar"));
  add(rev([[0, 0], [20, 0], [21, 1.5], [21, Len - 128], [0, Len - 128]], 92, "body"));
  add(rev([[20, -7], [od / 2 - w - 0.6, -7], [od / 2 - w - 0.6, 0], [od / 2 + 1, 1], [od / 2 + 1, 7], [od / 2 - 6, 10], [20, 10]], s1, "collar"), rev([[20, 0], [30, 0], [31, 1], [31, 7], [20, 8]], s1 + 12, "collar"));
  add(rev([[0, 0], [20, 0], [22, 3], [22, 12], [16, 22], [0, 24]], Len - 36, "body"));
  var P = [], m = n * (L ? 12 : 22), R = od / 2 - w / 2;
  for (var i = 0; i <= m; i++) { var t = i / m, e = t * n, h = (e < 0.8 ? e * 0.55 : e > n - 0.8 ? (n - 1.6) + 0.88 - (n - e) * 0.55 : e - 0.8 + 0.44) / (n - 1.6 + 0.88), an = t * n * 2 * PI; P.push(at(lerp(s0 + w / 2, s1 - w / 2, h)).addScaledVector(U, Math.cos(an) * R).addScaledVector(ZZ, Math.sin(an) * R)); }
  add(ctx.tube(P, w, { bend: 0, segs: L ? 6 : 12, zone: "spring", kind: "powder" }));
  add(ctx.lathe([[0, 0], [8, 0], [8, 6], [6.6, 7.6], [0, 7.6]], { axis: [0, 0, -1], at: at(Len - 27).add(new T.Vector3(0, 0, -20)), zone: "adjuster", kind: "alloy", segs: 20 }));
});

/* ===================================================================== PEGS, STAND, GUARDS */
add("pegs", "block", function (ctx, add) {
  var x = 482, y = 318, L = lite(ctx), tip = 214;
  SIDES.forEach(function (s) {
    var M = { zone: "mount" };
    add(flat(ctx, soft([[524, 362], [500, 364], [470, 346], [452, 306], [470, 290], [500, 292], [516, 312]], 6), Z1 + 6, Z1 + 13, s, M), flat(ctx, [[508, 356], [512, 312], [496, 312], [494, 356]], Z1, Z1 + 6, s, M));
    SIDES.forEach(function (q) { add(flat(ctx, [[x - 13, y + q * 9.5], [x + 13, y + q * 9.5], [x + 13, y + q * 14.5], [x - 13, y + q * 14.5]], Z1 + 12, Z1 + 32, s, M)); });
    add(ctx.cyl([x, y - 18, s * (Z1 + 23)], [x, y + 18, s * (Z1 + 23)], 8, { zone: "bare", kind: "steel" }), ctx.box([22, 18, 18], { at: [x, y, s * (Z1 + 25)], r: 4, zone: "body" }));
    var top = y + 8, z0 = Z1 + 30;
    SIDES.forEach(function (q) {
      var t = [[z0, top - 14], [tip - 12, top - 14], [tip - 6, top - 6]], n = L ? 5 : 8; for (var i = n; i > 0; i--) { var a = z0 + 3 + (tip - 11 - z0) * i / n, b = z0 + 3 + (tip - 11 - z0) * (i - 0.5) / n; t.push([a, top - 1], [b, top + 4]); } t.push([z0 + 3, top - 1], [z0, top - 4]);
      add(ctx.plate(t.map(function (p) { return [p[0] * s, p[1]]; }), 4.5, { bevel: 0.6, zone: "body", at: [x + q * 17, 0, 0], rot: [0, -PI / 2, 0] }));
    });
    add(ctx.tube([[x - 17, top - 8, s * (tip - 14)], [x - 12, top - 8, s * tip], [x + 12, top - 8, s * tip], [x + 17, top - 8, s * (tip - 14)]], 9, { bend: 10, rect: [12, 5, 1.5], zone: "body" }));
    [z0 + 6, z0 + 32].forEach(function (z) { add(ctx.box([34, 10, 5], { at: [x, top - 9, s * z], r: 1.2, zone: "body" })); });
    add(ctx.box([7, 8, tip - z0], { at: [x, top - 10, s * (tip + z0) / 2], r: 1.5, zone: "body" }));
  });
});
add("kickstand", "folded", function (ctx, add) {
  var x = 446, y = 300, B = { zone: "bare", kind: "steel" };
  add(flat(ctx, link([[x, y, 15], [478, 306, 14]]), Z1 + 13.5, Z1 + 20, -1, { zone: "stand", bevel: 1.2 }));
  add(flat(ctx, soft([[464, 308], [440, 318], [424, 306], [424, 284], [452, 280]], 5), Z1 + 20.5, Z1 + 32, -1, { zone: "bare", kind: "alloy", bevel: 1.5 }));
  add(beam(ctx, [[430, 296, Z1 + 26, 22, 11], [360, 294, Z1 + 24, 20, 11], [330, 300, Z1 + 22, 18, 11], [172, 352, Z1 + 14, 13, 10]].map(function (p) { return p; }), -1, { bend: 50, r: 3, zone: "stand" }));
  add(ctx.box([20, 34, 24], { at: [165, 355, -(Z1 + 14)], r: 6, rot: [0, 0, 0.3], zone: "stand" }));
  add(ctx.bolt([x, y, -(Z1 + 32)], [0, 0, -1], 9, { len: 20, head: "flange", zone: "bare" }));
  add(ctx.cyl([452, 285, -(Z1 + 22)], [344, 264, -(Z1 + 18)], 7, B), ctx.cyl([344, 264, -(Z1 + 18)], [338, 290, -(Z1 + 20)], 5, B));
});
add("chainGuard", "openTop", function (ctx, add) {
  var o = panelPts(ctx, "chainCover"), Z = { zone: "guard", kind: "plastic" };
  add(ctx.plate(o, 4, Object.assign({ z: -104.5, bevel: 1.2, holes: [[[-10, 398], [-20, 398], [-34, 381], [-24, 379]]] }, Z)));
  /* folded top lip over the chain, one foot on the arm */
  add(ctx.tube([[300, 449, -78], [120, 432, -78], [-66, 413, -78]], 4, Object.assign({ rect: [3.4, 52, 1], bend: 60 }, Z)));
  add(ctx.bolt([50, 350.5, -106.5], [0, 0, -1], 6, { head: "button", zone: "bolts" }), ctx.bolt([312, 430, -106.5], [0, 0, -1], 6, { head: "button", zone: "bolts" }), rod(ctx, 50, 350, -103, -90, 14, Z), rod(ctx, 312, 430, -103, -88, 12, Z));
});
add("chainGuide", "lowerPlate", function (ctx, add) {
  var Z = { zone: "guide", kind: "plastic" }, L = lite(ctx);
  add(flat(ctx, soft([[200, 334], [176, 334], [110, 312], [76, 302], [66, 262], [56, 205], [72, 210], [172, 227], [176, 240], [160, 256]], 4), 74, 77.5, -1, Object.assign({ holes: [{ at: [166, 304], r: 4 }, [[134, 243], [118, 238], [104, 228], [128, 231]], [[104, 240], [88, 236], [76, 219], [92, 223]]] }, Z)));
  add(ctx.box([92, 6, 26], { at: [118, 206, -62], r: 2, rot: [0, 0, 0.33], zone: "guide", kind: "plastic" }));
  if (!L) [[166, 237], [84, 215]].forEach(function (p) { add(ctx.bolt([p[0], p[1], -77.5], [0, 0, -1], 5, { head: "button", zone: "bolts" })); });
  [[176, 330], [110, 306]].forEach(function (p) { add(rod(ctx, p[0], p[1], -88, -74, 12, Z)); });
});
add("skidPlate", "belly", function (ctx, add) {
  var L = lite(ctx);
  SIDES.forEach(function (s) {
    add(crisp(ctx, [[848, 504, 4], [816, 528, 6], [770, 467, 14], [764, 442, 14], [694, 354, 20], [657, 320, 16], [622, 310, 12], [603, 291.6, 5], [560, 291.6, 1], [560, 286, 1], [652, 286.6, 16], [688, 306, 24]], s, Z1, { bev: [[0, 6], [2, 2.4], [6, 0]], thick: 14, zone: "plate", kind: "plastic" }));
    [[808, 494], [642, 303]].forEach(function (b) { add(ctx.bolt([b[0], b[1], s * Z1], [0, 0, s], 7, { head: "button", zone: "bolts" })); });
    /* slanted vents low on both sides */
    if (!L) for (var i = 0; i < 4; i++) add(flat(ctx, [[716 - i * 14, 372 - i * 15], [709 - i * 14, 372 - i * 15], [692 - i * 14, 340 - i * 10], [699 - i * 14, 340 - i * 10]], Z1 - 1, Z1 + 0.3, s, { zone: "vents", kind: "black", bevel: 0.2 }));
  });
  /* one-piece floor from the controller down to the frame feet */
  add(ctx.loft([[846, 502], [766, 411], [688, 311], [670, 297], [650, 290], [600, 288], [560, 288.4]].map(function (p) { return [[p[0], p[1], -100], [p[0], p[1], -50], [p[0], p[1], 50], [p[0], p[1], 100]]; }), { open: true, thickness: 4, steps: 1, side: 1, zone: "plate", kind: "plastic" }));
});
add("axleBlocks", "forkEnd", function (ctx, add) {
  SIDES.forEach(function (s) {
    add(flat(ctx, soft([[-24, 281], [22, 290], [28, 306], [-20, 296]].map(function (p) { return [p[0], p[1] + 2]; }), 3), 101.6, 107, s, { zone: "block", kind: "alloy", bevel: 1, holes: [{ at: [0, 296], r: 6.4 }] }));
    add(ctx.cyl([-16, 291, s * 91], [-62, 279, s * 91], 7, { zone: "bare", kind: "steel" }), ctx.bolt([-62, 279, s * 91], [-1, -0.27, 0], 7, { zone: "bare" }));
    if (!lite(ctx)) for (var i = -3; i <= 3; i++) add(ctx.box([0.9, 4, 0.5], { at: [i * 5, 321 + i * 1.6, s * 101.2], r: 0.15, zone: "marks", kind: "black" }));
  });
});

/* ===================================================================== MOTOR */
add("motor", "mid", function (ctx, add) {
  var c = ctx.P.motorCentre, d = ctx.P.driveSprocket, L = lite(ctx), A = { zone: "case", kind: "alloy" };
  function rev(pr, z) { return ctx.lathe(pr, { axis: "z", at: [c[0], c[1], z], zone: "case", kind: "alloy", segs: L ? 32 : 56 }); }
  add(rev([[0, 0], [68, 0], [70, 2], [70, 112], [68, 114], [0, 114]], -42));
  if (!L) for (var i = 0; i < 10; i++) add(rev([[69, 0], [74, 0.8], [74, 3.4], [69, 4.2]], -30 + i * 9.4)); else add(rev([[69, 0], [74, 1], [74, 88], [69, 89]], -30));
  /* gear case reaching back to the output shaft */
  add(flat(ctx, link([[c[0], c[1], 66], [d[0], d[1], 42]], L ? 20 : 34), 24, 46, -1, Object.assign({ bevel: 3 }, A)));
  /* ears to the frame feet and the battery floor */
  SIDES.forEach(function (s) { add(flat(ctx, hull(circle(578, 313, 13, 16).concat([[560, 350], [612, 345]])), 40, 94, s, A)); });
  add(ctx.box([52, 40, 60], { at: [640, 474, 20], r: 4, zone: "case", kind: "alloy" }));
  [2, 20, 38].forEach(function (z) { add(ctx.lathe([[5.5, 0], [9, 0], [9, 7], [5.5, 9]], { axis: [1, 0.1, 0], at: [666, 477, z], zone: "seals", kind: "rubber", closed: true })); });
});
add("primaryDrive", "shaft", function (ctx, add) {
  var d = ctx.P.driveSprocket;
  add(rod(ctx, d[0], d[1], -78, -40, 17, { zone: "shaft", kind: "steel" }), ring(ctx, d[0], d[1], -50, -46, 8.5, 20, { zone: "seal", kind: "rubber" }));
});
add("motorCover", "capAndFins", function (ctx, add) {
  var L = lite(ctx), i, G = { zone: "gear", kind: "plastic" };
  /* LEFT: dark cover with a ribbed field, gray strut and the round cap with a red ring */
  var A = [[768, 456], [692, 486], [644, 484], [604, 452], [580, 392], [536, 388], [538, 370], [604, 339], [626, 324], [652, 325], [690, 360], [760, 444]];
  add(flat(ctx, soft(A, 6), 96, 104, -1, Object.assign({ bevel: 2 }, G)));
  var F = [[742, 440], [700, 470], [660, 440], [612, 382], [600, 342], [640, 332], [682, 356]];
  add(flat(ctx, soft(F, 8), 104, 106.5, -1, { zone: "field", kind: "black", bevel: 1 }));
  if (!L) for (i = 0; i < 9; i++) { var k = i / 8, a = [lerp(728, 634, k), lerp(436, 338, k)], b = [lerp(692, 604, k), lerp(462, 350, k)]; add(ctx.tube([[a[0], a[1], -107], [b[0], b[1], -107]], 2.4, { bend: 0, segs: 6, zone: "field", kind: "black" })); }
  add(crisp(ctx, [[543, 594, 4], [566, 591, 8], [686, 501, 8], [687, 469, 10], [619, 397, 12], [612, 364, 14], [588, 342, 10], [532, 366, 14], [544, 394, 10], [600, 405, 14], [647, 472, 8], [638, 485, 6], [544, 552, 4]], -1, 122.4, { bev: [[0, 4], [2.4, 1.6], [7, 0]], thick: 8.4, zone: "strut", kind: "plastic" }));
  add(ctx.lathe([[0, 0], [33, 0], [33, 18], [44, 18.2], [46, 20], [46, 29], [42, 34], [34, 35], [34, 32.5], [0, 32.5]], { axis: [0, 0, -1], at: [566, 418, -96], zone: "cap", kind: "alloy", segs: L ? 32 : 64, crease: 20 }));
  add(ctx.lathe([[22, 0], [33.4, 0], [33.4, 3], [31, 4.4], [24, 4.4], [22, 3]], { axis: [0, 0, -1], at: [566, 418, -128.3], zone: "ring", kind: "alloy", closed: true, segs: L ? 32 : 56 }), ctx.lathe([[0, 0], [21.6, 0], [21.6, 2.4], [0, 2.4]], { axis: [0, 0, -1], at: [566, 418, -128.4], zone: "cap", kind: "alloy", segs: 32 }));
  /* RIGHT: big round cover with stepped rings, three cooling breaks, on a dark side plate */
  var B = [[768, 462], [700, 500], [640, 498], [560, 476], [548, 450], [548, 376], [604, 340], [628, 324], [652, 325], [690, 360], [760, 448]];
  add(flat(ctx, soft(B, 6), 86, 95, 1, Object.assign({ bevel: 2, holes: [{ at: [618, 408], r: 60 }] }, G)));
  var pr = [[0, 0], [68, 0], [71.5, 3], [71.5, 12]], n = L ? 3 : 6; for (i = 0; i < n; i++) { var r0 = 71.5 - i * 28 / n, r1 = 71.5 - (i + 1) * 28 / n, h = 12 + i * 12 / n; pr.push([r0 - 0.8, h + 1.4], [r1 + 1.6, h + 1.4], [r1 + 0.8, h + 0.2]); } pr.push([42, 24], [40, 27], [0, 27.6]);
  add(ctx.lathe(pr, { axis: "z", at: [618, 408, 90], zone: "fins", kind: "alloy", segs: L ? 36 : 72, crease: 18 }));
  add(ctx.lathe([[0, 0], [36, 0], [36, 1.4], [33, 2.6], [0, 2.6]], { axis: "z", at: [618, 408, 116.9], zone: "cap", kind: "alloy", segs: 36 }));
  for (i = 0; i < 5; i++) { var q = i / 5 * 2 * PI + 0.5; add(ctx.tube([[618 + 43 * Math.cos(q), 408 + 43 * Math.sin(q), 114.6], [618 + 69.5 * Math.cos(q), 408 + 69.5 * Math.sin(q), 104.4]], 4, { bend: 0, segs: 6, zone: "cap", kind: "alloy" })); }
  [[742, 452, 1], [682, 480, 1], [576, 460, 1]].forEach(function (b) { add(ctx.bolt([b[0], b[1], 95], [0, 0, 1], 6, { head: "button", zone: "bolts" })); });
  [[745, 452, 104], [562, 572, 122.4], [593, 359, 122.4]].forEach(function (b) { add(ctx.bolt([b[0], b[1], -b[2]], [0, 0, -1], 6, { head: "button", zone: "bolts" })); });
});

/* ===================================================================== BATTERY AND CONTROLLER */
add("battery", "window", function (ctx, add) {
  var o = panelPts(ctx, "batteryBox"), L = lite(ctx);
  add(ctx.plate(soft(o, 8), 176, { bevel: 4, zone: "case", kind: "plastic" }));
  SIDES.forEach(function (s) {
    /* smoked side window */
    add(flat(ctx, soft([[766, 700], [768, 562], [724, 518], [600, 518], [548, 598], [560, 622], [690, 706]], 6), 87, 91.5, s, { zone: "window", kind: "glass", bevel: 1.2 }));
    /* gray beam along the top edge of the window */
    add(crisp(ctx, [[706, 723, 3], [660, 723, 10], [554, 653, 10], [551, 606, 5], [574, 615, 4], [580, 637, 7], [707, 707, 3]], s, 102, { bev: [[0, 4], [2, 1.6], [6, 0]], thick: 11, crease: 20, zone: "trim", kind: "plastic" }));
    add(flat(ctx, soft([[628, 676], [586, 648], [588, 641], [632, 668]], 2), 101.4, 102.5, s, { zone: "case", kind: "black", bevel: 0.3 }));
  });
  add(ctx.tube([[640, 818, 0], [648, 832, 0], [668, 838, 0], [716, 838, 0], [736, 832, 0], [744, 818, 0]], 6, { spline: true, rect: [6, 28, 2], zone: "handle", kind: "rubber" }));
  add(ctx.box([34, 22, 40], { at: [778, 808, 40], r: 4, rot: [0, 0, -0.35], zone: "plug", kind: "plastic" }));
  if (!L) [-50, 50].forEach(function (z) { add(ctx.box([120, 4, 10], { at: [700, 818, z], r: 1.5, zone: "case", kind: "plastic" })); });
});
add("batteryTray", "cradle", function (ctx, add) {
  var Z = { zone: "tray" };
  /* black splash wall behind the battery, under the seat */
  add(ctx.box([5, 230, 150], { at: [536, 612, 0], r: 1.5, zone: "tray", kind: "plastic" }));
  add(ctx.plate(soft([[539, 758], [520, 762], [494, 745], [492, 686], [506, 676], [539, 690]], 5), 150, { bevel: 2, zone: "tray", kind: "plastic" }));
  SIDES.forEach(function (s) { add(ctx.bolt([500, 730, s * 77], [0, 0, s], 5, { head: "button", zone: "bolts" })); });
});
add("controller", "slantFins", function (ctx, add) {
  var L = lite(ctx), Z = { zone: "case", kind: "alloy" }, W = 74, i;
  add(ctx.plate([[840, 503], [856, 503], [866, 520], [866, 703], [840, 703]], W * 2, { bevel: 2, zone: "case", kind: "alloy" }));
  /* fins on the face: upright below, slanted above */
  var n = L ? 7 : 13; for (i = 0; i < n; i++) { var z = lerp(-W + 14, W - 14, i / (n - 1)), up = 575 + (z + W) * 0.45; add(ctx.tube([[868, 524, z], [872, up, z], [873, 694, clamp(z + (694 - up) * 0.55, -W + 6, W - 6)]], 4, { bend: 4, rect: [3.4, 9, 0.8], up: [0, 0, 1], zone: "case", kind: "alloy" })); }
  SIDES.forEach(function (s) {
    add(flat(ctx, soft([[832, 508], [872, 512], [878, 600], [880, 706], [836, 706]], 4), W, W + 5, s, Z));
    add(flat(ctx, soft([[840, 560], [866, 560], [868, 650], [842, 650]], 3), W + 5, W + 9, s, { zone: "ends", kind: "plastic" }));
    [[848, 530], [852, 684]].forEach(function (b) { add(ctx.lathe([[4, 0], [11, 0], [11, 5], [4, 6]], { axis: [0, 0, s], at: [b[0], b[1], s * (W + 5)], closed: true, zone: "ends", kind: "plastic", segs: 20 }), ctx.bolt([b[0], b[1], s * (W + 9)], [0, 0, s], 6, { head: "button", zone: "bolts" })); });
    /* arms back to the frame column */
    [540, 684].forEach(function (y) { add(ctx.box([14, 16, 26], { at: [834, y, s * 90], r: 2, zone: "bracket" })); });
  });
  [-30, 0, 30].forEach(function (z) { add(ctx.lathe([[0, 0], [9, 0], [9, 8], [7, 14], [0, 14]], { axis: [-0.2, 0.98, 0], at: [851, 701, z], zone: "plugs", kind: "rubber", segs: 18 })); });
});

/* ===================================================================== WIRING */
add("wiring", "routed", function (ctx, add) {
  var L = lite(ctx), R = { spline: true, kind: "rubber", segs: L ? 6 : 10 };
  function w(zone, d, P) { add(ctx.tube(P, d, Object.assign({}, R, { zone: zone, step: L ? 22 : 10 }))); }
  [[2, -30], [20, 0], [38, 30]].forEach(function (q) { w("phase", 9, [[674, 478, q[0]], [716, 484, q[0]], [780, 490, q[1]], [818, 494, q[1]], [831, 512, q[1]], [831.5, 560, q[1]], [832, 690, q[1]], [842, 724, q[1]], [849, 714, q[1]]]); });
  w("power", 9, [[792, 806, 46], [816, 800, 40], [836, 770, 26], [846, 730, 16], [849, 714, 14]]); w("ground", 9, [[792, 806, 32], [812, 806, 20], [834, 776, 6], [846, 732, -14], [849, 714, -16]]);
  w("loom", 10, [[850, 714, -44], [858, 760, -48], [886, 820, -18], [900, 870, -16], [908, 934, -20], [906, 965, -26]]);
  var up = ctx.tube([[906, 965, -26], [896, 1000, -36], [898, 1034, -34], [908, 1052, -28]], 10, Object.assign({}, R, { zone: "loom" })); up.userData.steer = true; add(up);
  w("loom", 8, [[858, 760, -48], [838, 838, -50], [780, 846, -40], [660, 834, -34], [600, 805, -36], [520, 773, -40], [300, 776, -36], [225, 790, -30], [160, 800, -20], [90, 818, 0]]);
  w("charge", 7, [[648, 784, -99], [646, 812, -88], [662, 834, -72], [700, 845, -50], [760, 845, -22], [786, 820, 26]]);
  w("signal", 5, [[848, 910, 0], [862, 890, -8], [888, 868, -18]]);
  if (!L) [[780, 846, -40], [660, 834, -34], [300, 772, -36]].forEach(function (p) { add(ctx.sphere(12.5, { at: p, segs: 10, zone: "clips", kind: "plastic" })); });
});
add("chargePort", "sidePlug", function (ctx, add) {
  /* rounded triangle cap in the black field on the left */
  var c = ctx.P.chargePort; add(flat(ctx, soft([[c[0] - 30, c[1] + 18], [c[0] + 28, c[1] + 18], [c[0] + 26, c[1] - 6], [c[0], c[1] - 24], [c[0] - 26, c[1] - 6]], 12), 98, 114, -1, { zone: "housing", kind: "plastic", bevel: 2 }));
  add(ctx.lathe([[0, 0], [17, 0], [17, 3], [14, 5], [0, 5]], { axis: [0, 0, -1], at: [c[0], c[1] + 2, -114], zone: "cap", kind: "rubber", segs: 28 }));
});

/* ===================================================================== BRAKE DISCS */
["front", "rear"].forEach(function (e) {
  add(e + "Disc", "drilled", function (ctx, add, p) {
    var F = e === "front", a = ctx.P[e + "Axle"], R = (p.dia || 220) / 2, z = F ? ctx.S.discFrontZ : ctx.S.discRearZ, sd = z < 0 ? -1 : 1, L = lite(ctx), n = 12, H = [], i, k, out = [], M = L ? 72 : 168;
    for (i = 0; i < M; i++) { var q = i / M * 2 * PI, r = R - 1.8 + 1.8 * Math.cos(q * n); out.push([r * Math.cos(q), r * Math.sin(q)]); }
    for (i = 0; i < n; i++) { var t = i / n * 2 * PI; for (k = 0; k < (L ? 1 : 3); k++) { var tt = t + k * 0.13, rr = R - 9 - k * 7; H.push(circle(rr * Math.cos(tt), rr * Math.sin(tt), 2.8, 10)); }
      var c0 = t + 0.05, c1 = t + 2 * PI / n - 0.09, w = []; [[c0 + 0.1, 72], [c1 + 0.1, 72], [c1, 54], [c0, 54]].forEach(function (u) { w.push([u[1] * Math.cos(u[0]), u[1] * Math.sin(u[0])]); }); H.push(soft(w, 5, 2)); }
    H.push(circle(0, 0, 38, L ? 28 : 44));
    add(ctx.plate(out, 3, { at: [a[0], a[1], z], bevel: 0.3, holes: H, zone: "track", kind: "steel" }));
    for (i = 0; i < 6; i++) add(ctx.bolt([a[0] + 45 * Math.cos(i * PI / 3), a[1] + 45 * Math.sin(i * PI / 3), z + sd * 1.5], [0, 0, sd], 6, { head: "button", zone: "bolts" }));
  });
});

/* ===================================================================== FRONT END */
add("headlight", "shield", function (ctx, add) {
  var L = lite(ctx), S = SIDES, H = { zone: "housing", kind: "plastic" };
  function sect(P) { return P; }
  /* clear shield: one smooth curved pane, flat in the middle and wrapping back at the sides. rows [y, x at middle, half width, how far the side edge falls back] */
  var E = [[1050, 1066, 36, 10], [1034, 1074, 53, 27], [1011, 1085, 71, 47], [981, 1100, 78, 48], [948, 1115, 79, 44], [917, 1124, 74, 40], [888, 1127, 60, 33], [864, 1126, 40, 20]], n = L ? 2 : 5, m = L ? 6 : 14, W = [], i, j, k, q;
  function sp(a, b, c, d, t) { return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }
  for (i = 0; i < E.length - 1; i++) for (k = 0; k < n + (i === E.length - 2 ? 1 : 0); k++) { q = E[i].map(function (v, z) { return sp(E[Math.max(0, i - 1)][z], v, E[i + 1][z], E[Math.min(E.length - 1, i + 2)][z], k / n); }); W.push(q); }
  W = W.map(function (e) { var o = []; for (j = -m; j <= m; j++) { var u = j / m; o.push([e[1] - e[3] * Math.pow(Math.abs(u), 2.3), e[0] - 5 * u * u * (e[0] > 1030 ? (e[0] - 1030) / 20 : 0), u * e[2]]); } return o; });
  add(ctx.loft(W, { open: true, thickness: 2.4, steps: 1, crease: 60, zone: "shield", kind: "glass" }));
  /* dark housing behind it, gray brow above */
  add(ctx.loft([[1006, 962, 902, 40], [1040, 976, 886, 56], [1066, 984, 874, 60], [1088, 966, 874, 48], [1100, 950, 878, 32]].map(function (q) { return [[q[0], q[1], -q[3] * 0.7], [q[0], q[1], q[3] * 0.7], [q[0], lerp(q[1], q[2], 0.35), q[3]], [q[0], q[2] + 12, q[3] * 0.9], [q[0], q[2], q[3] * 0.6], [q[0], q[2], -q[3] * 0.6], [q[0], q[2] + 12, -q[3] * 0.9], [q[0], lerp(q[1], q[2], 0.35), -q[3]]]; }), { steps: L ? 1 : 4, crease: 48, zone: "housing", kind: "plastic" }));
  add(ctx.loft([[1012, 1006, 972, 24], [1034, 1008, 974, 32], [1062, 1006, 978, 28], [1080, 990, 970, 16]].map(function (q) { return [[q[0], q[1], -q[3]], [q[0], q[1], q[3]], [q[0], q[2], q[3] + 7], [q[0], q[2], -q[3] - 7]]; }), { steps: 1, crease: 20, zone: "brow", kind: "plastic" }));
  /* two stacked square lamps in one bezel */
  add(ctx.box([12, 78, 40], { at: [1102, 914, 0], r: 5, zone: "bezel", kind: "plastic" }));
  [933, 896].forEach(function (y) { add(ctx.box([6, 28, 28], { at: [1108, y, 0], r: 3, zone: "reflector", kind: "steel" }), ctx.sphere(20, { at: [1106, y, 0], segs: L ? 12 : 20, zone: "lamp", kind: "lamp" })); });
  S.forEach(function (s) {
    /* slanted clear side lenses */
    add(ctx.loft([[1052, 912, 884, 60], [1078, 926, 878, 52], [1098, 926, 878, 26]].map(function (q) { return [[q[0], q[1], s * q[3]], [q[0] + 4, lerp(q[1], q[2], 0.5), s * (q[3] + 6)], [q[0], q[2], s * q[3]]]; }), { open: true, thickness: 2, side: -s, steps: 1, zone: "lens", kind: "glass" }));
    /* arms back to the lower clamp and the fork tubes */
    add(ctx.tube([[1020, 940, s * 46], [1000, 940, s * 60], [978, 934, s * 66]], 12, { bend: 14, zone: "bracket", kind: "plastic" }), ctx.bolt([1046, 940, s * 57], [0, 0, s], 7, { head: "button", zone: "hardware" }));
  });
});
add("frontFender", "wedge", function (ctx, add) {
  /* rows: x, top middle, edge height, half width */
  var S = [[1040, 852, 836, 58], [1080, 850, 834, 62], [1125, 841, 824, 64], [1180, 836, 814, 64], [1240, 828, 806, 63], [1295, 819, 795, 59], [1340, 808, 788, 48], [1370, 792, 782, 30], [1384, 779, 777, 14]], L = lite(ctx);
  add(ctx.loft(S.map(function (q) { var w = q[3], t = q[1], b = q[2]; return [[q[0], b - 4, -w], [q[0], lerp(b, t, 0.55), -w * 0.9], [q[0], lerp(b, t, 0.86), -w * 0.5], [q[0], t, 0], [q[0], lerp(b, t, 0.86), w * 0.5], [q[0], lerp(b, t, 0.55), w * 0.9], [q[0], b - 4, w]]; }), { open: true, thickness: 3, steps: L ? 1 : 3, crease: 14, zone: "fender", kind: "plastic" }));
  /* red wedges on top at the root */
  SIDES.forEach(function (s) { add(ctx.loft([[1126, 834, 34, 54], [1100, 846, 28, 56], [1066, 860, 20, 52], [1050, 862, 20, 46]].map(function (q) { return [[q[0], q[1] + 9, s * q[2]], [q[0], q[1] + 3, s * q[3]], [q[0], q[1] - 7, s * (q[3] + 2)], [q[0], q[1] - 5, s * q[2]]]; }), { steps: 1, crease: 20, zone: "wedge", kind: "plastic" })); });
  /* black support under it, back to the lower clamp */
  add(ctx.loft([[1132, 818, 812, 50], [1100, 822, 790, 52], [1078, 826, 776, 46], [1060, 828, 782, 34]].map(function (q) { return [[q[0], q[1], -q[3]], [q[0], q[1], q[3]], [q[0], q[2], q[3] * 0.8], [q[0], q[2], -q[3] * 0.8]]; }), { steps: 1, crease: 25, zone: "spacers", kind: "plastic" }));
  /* flap behind the fork */
  add(ctx.loft([[1024, 768, 30], [980, 767, 42], [940, 736, 44], [896, 701, 38]].map(function (q) { return [[q[0], q[1] - 5, -q[2]], [q[0], q[1], -q[2] * 0.8], [q[0], q[1] + 2, 0], [q[0], q[1], q[2] * 0.8], [q[0], q[1] - 5, q[2]]]; }), { open: true, thickness: 4, steps: L ? 1 : 3, zone: "spacers", kind: "plastic" }));
  SIDES.forEach(function (s) { add(ctx.bolt([1058, 812, s * 30], [0, 0, s], 6, { head: "button", zone: "hardware" })); });
});

/* ===================================================================== PLASTICS */
add("sideShrouds", "arrow", function (ctx, add) {
  var L = lite(ctx);
  var ARROW = [[969, 822, 8], [932, 847, 5], [752, 862, 4], [625, 738, 4], [772, 711, 12], [801, 711, 16], [963, 807, 8]], CUT = [[838, 832, 3], [751, 847, 3], [652, 757, 3], [702, 747, 4]];
  function trimZ(x) { return ease([[500, 90], [600, 95], [700, 96], [800, 82], [872, 54]], x); }
  function fieldZ(x) { return ease([[540, 98], [640, 113], [740, 117], [836, 112]], x); }
  SIDES.forEach(function (s) {
    /* white arrow with a black cut-in, ribbed */
    add(crisp(ctx, ARROW, s, shroudZ, { bev: [[0, 9], [2, 5], [15, 0]], thick: 11, crease: 12, edge: 13, zone: "panel", kind: "plastic" }));
    add(crisp(ctx, CUT, s, function (x) { return shroudZ(x) + 1.4; }, { bev: [[0, 1.6], [1.2, 0]], thick: 4, back: false, zone: "inset", kind: "plastic" }));
    if (!L) for (var i = 0; i < 9; i++) { var k = i / 8, x = lerp(806, 712, k), y = lerp(822, 763, k); add(crisp(ctx, [[x - 6, y - 6, 1], [x + 1, y - 2, 1], [x + 1, y + 9, 1], [x - 6, y + 5, 1]], s, function (x) { return shroudZ(x) + 2.8; }, { bev: [[0, 1.2], [1, 0]], thick: 3, n: 1, back: false, zone: "ribs", kind: "plastic" })); }
    /* black field between the arrow and the seat trim */
    add(crisp(ctx, [[768, 861, 3], [744, 850, 3], [640, 757, 3], [558, 770, 3], [702, 838, 4]], s, fieldZ, { bev: [[0, 3], [2.4, 0.6], [7, 0]], thick: 6, crease: 14, zone: "field", kind: "plastic" }));
    /* gray strip along the seat, up to the lock */
    add(crisp(ctx, [[875, 914, 4], [846, 918, 4], [735, 890, 24], [520, 777, 3], [562, 771, 5], [765, 862, 8], [842, 868, 8]], s, trimZ, { bev: [[0, 5.4], [2, 3], [9, 0]], thick: 7, crease: 14, zone: "trim", kind: "plastic" }));
    add(ctx.box([54, 9, 12], { at: [800, 893, s * 72], r: 3, rot: [0, 0, -0.3], zone: "accent", kind: "plastic" }));
    [[812, 893], [809, 874]].forEach(function (b) { add(ctx.bolt([b[0], b[1], s * (trimZ(b[0]) + 0.5)], [0, 0, s], 7, { head: "button", washer: true, zone: "bolts" })); });
    /* stand-offs on the frame rail */
    [[735, 783], [800, 828]].forEach(function (b) { add(rod(ctx, b[0], b[1], s * 111, s * (shroudZ(b[0]) - 2.5), 14, { zone: "under", kind: "plastic" })); });
    /* black fairing under the front edge, down to the controller */
    add(crisp(ctx, [[972, 832, 3], [958, 780, 16], [928, 748, 14], [884, 734, 6], [876, 712, 4], [806, 712, 3], [950, 810, 4]], s, function (x) { return shroudZ(x) - 10; }, { bev: [[0, 6], [2, 3], [8, 0]], thick: 9, crease: 16, zone: "under", kind: "plastic" }));
  });
  /* black bridge over the battery, between the two gray strips */
  add(ctx.loft([[862, 914, 48], [830, 916, 66], [796, 902, 74], [752, 895, 84], [740, 884, 84]].map(function (q) { return [[q[0], q[1] - 5, -q[2]], [q[0], q[1], -q[2] * 0.85], [q[0], q[1] + 2, 0], [q[0], q[1], q[2] * 0.85], [q[0], q[1] - 5, q[2]]]; }), { open: true, thickness: 3, steps: L ? 1 : 3, zone: "field", kind: "plastic" }));
});
add("sidePanels", "railAndTail", function (ctx, add) {
  var L = lite(ctx);
  function railF(x) { return ease([[196, 83], [300, 96], [450, 104], [600, 109], [650, 112]], x); }
  SIDES.forEach(function (s) {
    add(crisp(ctx, [[652, 752, 3], [420, 777, 60], [195, 806, 2], [206, 797, 4], [450, 750, 60], [627, 733, 3]], s, railF, { bev: [[0, 2], [1.2, 0.4], [3, 0]], thick: 3.6, crease: 16, zone: "side", kind: "plastic" }));
    add(ctx.bolt([600, 743, s * railF(600)], [0, 0, s], 7, { head: "button", washer: true, zone: "bolts" }));
    /* tail pod: broad flank with a wide lower bevel, stepped where the strut passes */
    add(crisp(ctx, [[72, 827, 3], [182, 820, 4], [200, 799, 4], [266, 737, 6], [309, 713, 6], [357, 714, 6], [400, 679, 3], [352, 676, 8], [255, 687, 8], [130, 779, 10], [84, 812, 5]], s, rearZ, { bev: [[0, 8], [2, 5], [15, 0]], thick: 9.5, crease: 12, zone: "tailSide", kind: "plastic" }));
    if (!L) add(crisp(ctx, [[176, 808, 3], [252, 733, 5], [300, 704, 6], [338, 704, 4], [322, 697, 4], [262, 700, 6], [150, 786, 6]], s, function (x) { return rearZ(x) + 1.6; }, { bev: [[0, 1.8], [1.6, 0]], thick: 3, back: false, crease: 12, zone: "tailSide", kind: "plastic" }));
    [[340, 697], [170, 790]].forEach(function (q) { add(rod(ctx, q[0], q[1], s * (q[0] > 300 ? 96 : 66), s * (rearZ(q[0]) - 2.5), 12, { zone: "clips", kind: "plastic" })); });
  });
});
add("tail", "blade", function (ctx, add) {
  var S = [[146, 829, 818, 66], [86, 872, 824, 69], [50, 881, 842, 68], [0, 885, 853, 62], [-50, 888, 864, 52], [-90, 890, 873, 40], [-125, 891, 882, 26], [-140, 890, 886, 16]], L = lite(ctx);
  add(ctx.loft(S.slice(1).map(function (q) { var w = q[3], t = q[1], b = q[2]; return [[q[0], b, -w], [q[0], lerp(b, t, 0.6), -w + 0.6], [q[0], t - 2, -w * 0.92], [q[0], t, -w * 0.72], [q[0], t + 1, 0], [q[0], t, w * 0.72], [q[0], t - 2, w * 0.92], [q[0], lerp(b, t, 0.6), w - 0.6], [q[0], b, w]]; }), { open: true, thickness: 3, steps: L ? 1 : 3, crease: 16, zone: "tail", kind: "plastic" }));
  /* black inner shell from the seat to the light */
  add(ctx.loft([[166, 811, 56], [120, 817, 58], [84, 830, 58], [30, 850, 52], [-30, 866, 42]].map(function (q) { return [[q[0], q[1] - 12, -q[2]], [q[0], q[1], -q[2] * 0.9], [q[0], q[1] + 2, 0], [q[0], q[1], q[2] * 0.9], [q[0], q[1] - 12, q[2]]]; }), { open: true, thickness: 3, steps: 2, zone: "inner", kind: "plastic" }));
  SIDES.forEach(function (s) { add(ctx.bolt([76, 852, s * 69.5], [0, 0, s], 6, { head: "button", zone: "bolts" })); });
});
add("rearFender", "flap", function (ctx, add) {
  /* tall black flap between tire and shock, with a honeycomb face */
  var S = [[352, 668, 50], [345, 640, 56], [335, 600, 56], [322, 540, 56], [312, 490, 55], [303, 452, 50]], L = lite(ctx);
  add(ctx.loft(S.map(function (q) { return [[q[0] - 7, q[1], -q[2]], [q[0], q[1], -q[2] * 0.9], [q[0] + 2, q[1], 0], [q[0], q[1], q[2] * 0.9], [q[0] - 7, q[1], q[2]]]; }), { open: true, thickness: 4, steps: L ? 1 : 2, zone: "fender", kind: "plastic" }));
  if (!L) for (var r = 0; r < 6; r++) for (var c = 0; c < 4 - r % 2; c++) { var y = 480 + r * 23, z = (c - (3 - r % 2) / 2) * 26, x = tab(S.slice().reverse().map(function (p) { return [p[1], p[0]]; }), y) + 2.5, H = []; for (var i = 0; i < 6; i++) H.push([x + 0.24 * 13 * Math.sin(i * PI / 3 + PI / 6), y + 13 * Math.sin(i * PI / 3 + PI / 6), z + 13 * Math.cos(i * PI / 3 + PI / 6)]); H.push(H[0].slice()); add(ctx.tube(H, 2.2, { bend: 0, segs: 5, zone: "fender", kind: "plastic" })); }
  /* top shell up to the subframe cross tubes */
  add(ctx.loft([[352, 668, 50], [330, 712, 56], [290, 752, 56], [222, 786, 50]].map(function (q) { return [[q[0] + 4, q[1] - 10, -q[2]], [q[0], q[1], -q[2] * 0.85], [q[0], q[1] + 1, 0], [q[0], q[1], q[2] * 0.85], [q[0] + 4, q[1] - 10, q[2]]]; }), { open: true, thickness: 4, steps: 2, zone: "fender", kind: "plastic" }));
  SIDES.forEach(function (s) { add(rod(ctx, 360, 650, s * 48, s * 61, 14, { zone: "fender", kind: "plastic" }), rod(ctx, 360, 650, s * 44, s * 50, 22, { zone: "fender", kind: "plastic" })); });
});

/* ===================================================================== FASTENERS */
add("fasteners", "set", function (ctx, add, p) {
  var h = p.head || "button", z = "bolts";
  function has(s) { return !ctx.partParams(s).none; }
  SIDES.forEach(function (s) {
    /* red ringed bolt at the shock eye */
    add(ctx.lathe([[12, 0], [22, 0], [23, 1.4], [23, 5], [21, 7], [12, 7]], { axis: [0, 0, s], at: [464, 628, s * 118.5], closed: true, zone: "accent", kind: "alloy", segs: 32 }), ctx.lathe([[0, 0], [12, 0], [12, 5], [0, 5]], { axis: [0, 0, s], at: [464, 628, s * 118], zone: z, kind: "steel", segs: 24 }));
    if (has("swingarm")) add(ctx.lathe([[0, 0], [20, 0], [21, 1], [21, 5], [18, 7], [11, 7], [10, 5], [0, 5]], { axis: [0, 0, s], at: [497, 417, s * 117], zone: "big", kind: "steel", segs: 28 }));
    add(ctx.bolt([578, 313, s * 112], [0, 0, s], 9, { head: h, zone: z }));
    if (has("pegs")) [[508, 350], [462, 304]].forEach(function (q) { add(ctx.bolt([q[0], q[1], s * 125], [0, 0, s], 7, { head: h, zone: z })); });
  });
  add(rod(ctx, 464, 628, -120, 120, 11.6, { zone: z, kind: "steel" }));
  if (has("swingarm")) add(rod(ctx, 497, 417, -118, 118, 22, { zone: z, kind: "steel" }));
});
/* shown on the help and My build pages */
var D = window.BIKE_DATA && window.BIKE_DATA["segway-xaber"]; if (D) D.notes = { model: "We found no aftermarket parts that name the Xaber 300, so only its stock parts are listed. You can still change every color, and try powder coat on the metal parts." };
BP.deps.fasteners = (BP.deps.fasteners || []).concat(["swingarm", "pegs"].filter(function (s) { return (BP.deps.fasteners || []).indexOf(s) < 0; }));
})();
