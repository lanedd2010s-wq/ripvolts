/* Stark Varg EX: the Varg MX shapes, turned 1.2 degrees nose down to the EX steering angle, plus the EX light, tail, stand and guards.
   The shapes that make this bike recognisable. Everything else comes from the shared families.
   Millimetres in bike coordinates (CONTRACT.md). No names, logos or factory graphics. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["stark-varg-ex"] = window.BIKE_DATA["stark-varg-ex"] || {};
(function () {
'use strict';
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, ID = 'stark-varg-ex:';
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
/* piecewise linear table [[x, y]...] with rising x */
function tab(t, x) { if (x <= t[0][0]) return t[0][1]; for (var i = 1; i < t.length; i++) if (x <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t[t.length - 1][1]; }
function cr(a, b, c, d, t) { return b.map(function (_, i) { return 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t); }); }
/* smooth curve through points, n steps per span */
function curve(p, n, closed) {
  var o = [], L = p.length, m = closed ? L : L - 1, i, j, g = function (k) { return closed ? p[(k + L) % L] : p[clamp(k, 0, L - 1)]; };
  for (i = 0; i < m; i++) for (j = 0; j < n; j++) o.push(cr(g(i - 1), g(i), g(i + 1), g(i + 2), j / n));
  if (!closed) o.push(p[L - 1]); return o;
}
function line(p, n) { var o = [p[0]]; for (var i = 1; i < p.length; i++) for (var k = 1; k <= n; k++) o.push(p[i].map(function (v, c) { return lerp(p[i - 1][c], v, k / n); })); return o; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
/* grid normals, turned to face out(p) */
function normals(R, out) {
  var n = R.length, m = R[0].length, v = 0, N = R.map(function (r, i) { return r.map(function (p, j) {
    var c = unit(cross(sub(r[Math.min(m - 1, j + 1)], r[Math.max(0, j - 1)]), sub(R[Math.min(n - 1, i + 1)][j], R[Math.max(0, i - 1)][j]))); v += dot(c, out(p)); return c; }); });
  if (v < 0) N.forEach(function (r) { r.forEach(function (c) { c[0] = -c[0]; c[1] = -c[1]; c[2] = -c[2]; }); });
  return { N: N, sg: v < 0 ? -1 : 1 };
}
/* moulded sheet from a grid of points: outer face, inner face th behind it, softened rim.
   pick(i, j) sorts cells into several geometries (marbling, weave). Returns one geometry or a list. */
function sheet(ctx, R, o) {
  var q = normals(R, o.out), N = q.N, th = o.th || 3, n = R.length, m = R[0].length, S = [], k = o.pick ? o.kinds : 1, i, j; for (i = 0; i < k; i++) S.push([]);
  var B = R.map(function (r, a) { return r.map(function (p, b) { var c = N[a][b]; return [p[0] - c[0] * th, p[1] - c[1] * th, p[2] - c[2] * th]; }); });
  function put(L, a, b, c, d, f) { if (f) { var t = b; b = d; d = t; } L.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]); }
  if (o.split) smoothFace();
  function smoothFace() { /* normals averaged by area, kept apart only at the crease columns */
    var pos = [], nor = [], idx = [], cut = [0].concat(o.split, [m - 1]);
    for (var c = 0; c < cut.length - 1; c++) {
      var a0 = cut[c], w = cut[c + 1] - a0 + 1, base = pos.length / 3, A = [], x, y;
      for (x = 0; x < n * w; x++) A.push([0, 0, 0]);
      for (x = 0; x < n - 1; x++) for (y = 0; y < w - 1; y++) { var p = R[x][a0 + y], e = cross(sub(R[x + 1][a0 + y + 1], p), sub(R[x + 1][a0 + y], R[x][a0 + y + 1])); [[x, y], [x, y + 1], [x + 1, y], [x + 1, y + 1]].forEach(function (v) { var t = A[v[0] * w + v[1]]; t[0] -= e[0]; t[1] -= e[1]; t[2] -= e[2]; }); }
      for (x = 0; x < n; x++) for (y = 0; y < w; y++) { var u = unit(A[x * w + y]), v = R[x][a0 + y]; pos.push(v[0], v[1], v[2]); nor.push(u[0], u[1], u[2]); }
      var flip = 0; for (x = 0; x < n * w; x++) flip += dot([nor[(base + x) * 3], nor[(base + x) * 3 + 1], nor[(base + x) * 3 + 2]], N[Math.floor(x / w)][a0 + x % w]);
      if (flip < 0) for (x = base * 3; x < nor.length; x++) nor[x] = -nor[x];
      for (x = 0; x < n - 1; x++) for (y = 0; y < w - 1; y++) { var q0 = base + x * w + y, q1 = q0 + 1, q2 = q0 + w + 1, q3 = q0 + w; if (q.sg < 0) idx.push(q0, q2, q1, q0, q3, q2); else idx.push(q0, q1, q2, q0, q2, q3); }
    }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); o.face = g;
  }
  for (i = 0; i < n - 1; i++) for (j = 0; j < m - 1; j++) {
    var L = S[o.pick ? o.pick(i, j) : 0]; if (!o.split) put(L, R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j], q.sg < 0);
    if (!o.noBack) put(S[0], B[i][j], B[i][j + 1], B[i + 1][j + 1], B[i + 1][j], q.sg > 0);
  }
  function rim(a, b, a2, b2, na, nb, away) { /* two facets so the edge catches light */
    var f = function (p, c, w) { return [p[0] - c[0] * th * 0.45 + w[0] * th * 0.3, p[1] - c[1] * th * 0.45 + w[1] * th * 0.3, p[2] - c[2] * th * 0.45 + w[2] * th * 0.3]; }, ma = f(a, na, away), mb = f(b, nb, away);
    [[a, b, mb, ma], [ma, mb, b2, a2]].forEach(function (z) { var c = cross(sub(z[1], z[0]), sub(z[3], z[0])); put(S[0], z[0], z[1], z[2], z[3], dot(c, away) < 0); });
  }
  if (!o.noRim) {
    for (j = 0; j < m - 1; j++) [[0, 1], [n - 1, n - 2]].forEach(function (e) { rim(R[e[0]][j], R[e[0]][j + 1], B[e[0]][j], B[e[0]][j + 1], N[e[0]][j], N[e[0]][j + 1], unit(sub(R[e[0]][j], R[e[1]][j]))); });
    for (i = 0; i < n - 1; i++) [[0, 1], [m - 1, m - 2]].forEach(function (e) { rim(R[i][e[0]], R[i + 1][e[0]], B[i][e[0]], B[i + 1][e[0]], N[i][e[0]], N[i + 1][e[0]], unit(sub(R[i][e[0]], R[i][e[1]]))); });
  }
  var g = S.map(function (s) { return s.length ? ctx.geoOf.soup(s, o.crease || 30) : null; }); return o.pick ? g : g[0];
}
/* a grid from stations of control points: smooth along, and across either smooth or straight spans with a bulge */
function grid(st, along, spans, straight) {
  var cols = st[0].map(function (_, j) { var c = st.map(function (s) { return s[j]; }); return straight === j ? line(c, along) : curve(c, along); });
  return cols[0].map(function (_, i) {
    var r = [];
    for (var j = 0; j < cols.length - 1; j++) { var a = cols[j][i], b = cols[j + 1][i], n = spans[j][0], w = spans[j][1] || [0, 0, 0]; for (var k = 0; k < n; k++) { var t = k / n, h = 4 * t * (1 - t); r.push([lerp(a[0], b[0], t) + w[0] * h, lerp(a[1], b[1], t) + w[1] * h, lerp(a[2], b[2], t) + w[2] * h]); } }
    r.push(cols[cols.length - 1][i]); return r;
  });
}
function mirror(g) {
  var h = g.clone(), p = h.attributes.position.array, q = h.attributes.normal.array, i; for (i = 2; i < p.length; i += 3) { p[i] = -p[i]; q[i] = -q[i]; }
  if (h.index) { var x = h.index.array; for (i = 0; i < x.length; i += 3) { var t = x[i + 1]; x[i + 1] = x[i + 2]; x[i + 2] = t; } } return h;
}
/* builder: G.add shortcuts */
function Kit(ctx) {
  var G = new T.Group(), K = {
    G: G, ctx: ctx, lite: !!ctx.light, n: function (full, lite) { return ctx.light ? lite : full; },
    add: function (g, zone, kind) { if (g) G.add(g.isObject3D ? g : ctx.mesh(g, zone, kind)); return K; },
    both: function (g, zone, kind) { K.add(g, zone, kind); return K.add(mirror(g), zone, kind); },
    tube: function (p, d, zone, kind, o) { o = Object.assign({ zone: zone, kind: kind || 'powder' }, o || {}); G.add(ctx.tube(p, d, o)); return K; },
    tubes: function (p, d, zone, kind, o) { K.tube(p, d, zone, kind, o); return K.tube(p.map(function (q) { return [q[0], q[1], -q[2]]; }), d, zone, kind, o); },
    /* plate between two z values */
    plate: function (pts, z0, z1, zone, kind, o) { o = Object.assign({ zone: zone, kind: kind || 'alloy' }, o || {}); o.z = (z0 + z1) / 2; G.add(ctx.plate(pts, Math.abs(z1 - z0), o)); return K; },
    plates: function (pts, z0, z1, zone, kind, o) { K.plate(pts, z0, z1, zone, kind, o); return K.plate(pts, -z0, -z1, zone, kind, o); },
    box: function (s, at, rot, zone, kind, r) { G.add(ctx.box(s, { at: at, rot: rot || [0, 0, 0], r: r == null ? 2 : r, zone: zone, kind: kind || 'plastic' })); return K; },
    lathe: function (pr, axis, at, zone, kind, o) { G.add(ctx.lathe(pr, Object.assign({ axis: axis, at: at, zone: zone, kind: kind || 'alloy' }, o || {}))); return K; },
    bolt: function (p, d, s, o) { G.add(ctx.bolt(p, d, s, o || {})); return K; },
    bolts: function (p, d, s, o) { K.bolt(p, d, s, o); return K.bolt([p[0], p[1], -p[2]], [d[0], d[1], -d[2]], s, o); }
  };
  return K;
}
/* The shapes below are listed in the frame of the MX. "body" parts are turned with the chassis, "arm" parts with the swingarm; the rest are placed from this bike's own points. */
var MXP = {"rearAxle":[0,339,0],"frontAxle":[1486,346,0],"headTop":[1026,1135,0],"headBottom":[1100,992,0],"swingPivot":[540,480,0],"motorCentre":[638,555,0],"driveSprocket":[588,495,-65],"rearSprocket":[0,339,-65],"shockTop":[543,862,0],"shockBottom":[468,420,0],"pegL":[545,425,-165],"pegR":[545,425,165],"pegPivotL":[575,422,-125],"pegPivotR":[575,422,125],"pegTipL":[530,427,-205],"pegTipR":[530,427,205],"kickstandPivot":[560,405,-110],"seatNose":[925,1076,0],"seatTail":[18,1007,0],"barClamp":[1035,1212,0],"forkUpperClamp":[1040,1158,0],"forkLowerClamp":[1138,968,0],"controllerCentre":[665,705,45],"batteryCentre":[800,620,0],"tailTip":[-293,1016,0],"frontFenderCentre":[1400,960,0],"headlightCentre":[1135,1120,0],"numberPlateCentre":[1135,1120,0],"displayCentre":[1010,1255,0],"barPadCentre":[1010,1255,0],"gripTipR":[960,1243,405],"gripTipL":[960,1243,-405],"gripInnerR":[985,1246,290],"gripInnerL":[985,1246,-290],"leverTipR":[1080,1255,365],"leverTipL":[1080,1255,-365],"throttleHousing":[990,1246,275],"frontCaliper":[1345,350,-75],"rearCaliper":[70,438,62],"mudflapTop":[365,648,0],"chargePort":[960,1030,-60],"batteryGuardBoltR":[918,592,115],"batteryGuardBoltL":[918,592,-115],"sidePanelBoltR":[495,636,130],"sidePanelBoltL":[495,636,-130],"swingarmPlugR":[390,445,112],"swingarmPlugL":[390,445,-92],"motorPlugR":[588,592,140],"frontAxleBoltR":[1486,346,118],"frontAxleBoltL":[1486,346,-118],"pivotBoltR":[540,480,122],"pivotBoltL":[540,480,-122]};
var TURN = { body: [-0.020944, 1486, 346, 1482, 337], arm: [0.017394, 540, 480, 539.0, 490.8] };
var MOVE = { frame: 'body', fasteners: 'body', subframe: 'body', swingarm: 'arm', linkage: 'arm', shock: 'body', battery: 'body', skidPlate: 'body', motor: 'body', motorCover: 'body', controller: 'body', wiring: 'body', sideShrouds: 'body', sidePanels: 'body', tankCover: 'body', frameGuards: 'body', swingarmGuard: 'arm', chainGuide: 'arm', graphics: 'body' };
function add(slot, name, fn) {
  var m = TURN[MOVE[slot]]; BP.add(slot, ID + name, function (ctx, p) {
    var c = ctx; if (m) { c = Object.create(ctx); Object.defineProperty(c, 'P', { value: MXP }); }
    var K = Kit(c); fn(K, c, p || {});
    if (m) { var X = new T.Matrix4().makeTranslation(m[3], m[4], 0).multiply(new T.Matrix4().makeRotationZ(m[0])).multiply(new T.Matrix4().makeTranslation(-m[1], -m[2], 0)); K.G.children.forEach(function (o) { o.updateMatrix(); o.applyMatrix4(X); }); }
    return K.G;
  });
}
function area(p) { var a = 0; for (var i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; }
/* move an outline inwards by d (outwards when d is negative) */
function inset(p, d) {
  var s = area(p) > 0 ? 1 : -1, n = p.length; return p.map(function (q, i) {
    var a = p[(i - 1 + n) % n], b = p[(i + 1) % n], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(u[0], u[1]) || 1, lv = Math.hypot(v[0], v[1]) || 1;
    var m = [-(u[1] / lu + v[1] / lv), u[0] / lu + v[0] / lv], l = Math.hypot(m[0], m[1]) || 1; return [q[0] + m[0] / l * d * s, q[1] + m[1] / l * d * s]; });
}
var RIGHT = function () { return [0, 0, 1]; }, UPW = function () { return [0, 1, 0]; };

/* ===================== outlines, all read from geometry.json ===================== */
var CAPSULE = [[555, 640], [580, 663], [620, 674], [655, 670], [690, 650], [712, 610], [720, 560], [722, 500], [715, 460], [690, 440], [650, 432], [610, 435], [580, 455], [562, 500], [555, 560]];
var CAST = [[500, 608], [522, 632], [532, 668], [553, 648], [548, 560], [553, 495], [572, 452], [600, 432], [592, 418], [562, 405], [545, 402], [527, 450], [517, 500], [510, 560]];
/* shroud: top edge, crease, bottom or front edge. One unbroken surface from under the seat to the fork. */
var SHROUD = [
  [[235, 945, 62], [246, 922, 68], [255, 905, 67]], [[300, 934, 66], [300, 911, 75], [300, 889, 74]], [[400, 916, 74], [402, 893, 83], [408, 872, 80]],
  [[500, 903, 82], [498, 881, 91], [492, 858, 87]], [[560, 898, 86], [562, 877, 95], [560, 845, 88]], [[620, 899, 88], [630, 872, 104], [630, 826, 98]],
  [[650, 906, 87], [695, 865, 114], [685, 814, 109]], [[700, 931, 83], [750, 858, 118], [732, 811, 112]], [[750, 961, 78], [800, 852, 122], [778, 816, 115]],
  [[800, 991, 73], [845, 847, 127], [826, 832, 118]], [[850, 1021, 69], [880, 844, 132], [866, 838, 124]], [[882, 1036, 67], [908, 846, 137], [899, 832, 128]],
  [[887, 1015, 77], [936, 852, 142], [925, 819, 130]], [[901, 985, 91], [966, 866, 146], [945, 790, 130]], [[925, 970, 100], [1000, 880, 149], [961, 752, 127]],
  [[970, 963, 114], [1032, 891, 152], [985, 738, 124]], [[1050, 957, 135], [1068, 901, 155], [1012, 716, 125]], [[1100, 954, 148], [1098, 906, 157], [1040, 748, 134]],
  [[1140, 954, 158], [1125, 910, 158], [1080, 815, 146]], [[1166, 956, 157], [1146, 916, 158], [1118, 878, 152]], [[1186, 955, 157.5], [1172, 933, 158], [1156, 919, 156]]
];
/* the depth of each long line is evened out along the bike, so the panel flows as one surface with a single crisp line */
SHROUD = (function (S) {
  var n = S.length, c, k, i; for (c = 0; c < 3; c++) for (k = 0; k < 7; k++) { var z = S.map(function (r) { return r[c][2]; }), x = S.map(function (r) { return r[c][0]; }); for (i = 1; i < (c ? n - 1 : 9); i++) { var a = x[i] - x[i - 1] + 6, b = x[i + 1] - x[i] + 6; S[i][c][2] = 0.4 * z[i] + 0.6 * (z[i - 1] * b + z[i + 1] * a) / (a + b); } }
  for (k = 0; k < 3; k++) { var y = S.map(function (r) { return r[1][1]; }); for (i = 1; i < n - 1; i++) S[i][1][1] = 0.5 * y[i] + 0.25 * (y[i - 1] + y[i + 1]); }
  S.forEach(function (r, j) { r[2][2] -= 9 * smooth((j - 6) / 5) * (1 - smooth((j - n + 3) / 2)); }); return S;   /* lower face tucks in under the line */
})(SHROUD);
function shroudGrid(K) { return grid(SHROUD, K.n(5, 2), [[K.n(9, 5), [0, 0, 7]], [K.n(6, 4), [0, 0, 2.5]]], 0); }
var SIDE = [
  [[66, 969, 61], [50, 928, 60]], [[105, 952, 63], [100, 893, 63]], [[160, 932, 66], [150, 860, 67]], [[210, 915, 68], [200, 818, 72]], [[255, 902, 69], [250, 767, 79]],
  [[300, 892, 69], [300, 718, 88]], [[350, 882, 71], [350, 682, 98]], [[400, 872, 74], [400, 655, 108]], [[455, 850, 86], [450, 632, 118]], [[481, 825, 94], [478, 616, 125]],
  [[490, 780, 104], [492, 611, 128]], [[500, 700, 121], [504, 610, 130]], [[518, 677, 127], [512, 616, 130.5]], [[530, 667, 129], [522, 633, 131]]
];
function sideGrid(K) { return grid(SIDE, K.n(4, 2), [[K.n(12, 7), [0, 0, 7]]]); }

/* ===================== FRAME ===================== */
add('frame', 'frame', function (K, ctx) {
  var P = ctx.P, ht = P.headTop, hb = P.headBottom, u = unit(sub(ht, hb)), pv = P.swingPivot, Z = 'frame';
  function on(s) { return [hb[0] + u[0] * s, hb[1] + u[1] * s, 0]; }
  var L = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]);
  K.tube([on(4), on(L - 4)], 56, Z);
  K.lathe([[24, 0], [33, 0], [33.5, 1.5], [33.5, 10], [31, 13], [28, 13]], u, on(-4), 'bare').lathe([[24, 0], [31, 0], [33.5, 3], [33.5, 11.5], [33, 13], [24, 13]], u, on(L - 9), 'bare');
  var bb = [[1046, 1086, 0], [930, 1002, 0], [780, 902, 0], [660, 868, 0], [598, 862, 0]];
  K.tube(bb, 45, Z, 'powder', { bend: 160 });
  K.add(ctx.weld([1030, 1075, 0], [0.81, 0.586, 0], 46, { normal: u, zone: Z }));
  /* gusset under the head, twin upper rails down to the battery top */
  K.plate([[1062, 1062], [1090, 1010], [985, 1036], [945, 1010], [1000, 1052]], -5, 5, Z, 'powder', { holes: [{ at: [1040, 1035], r: 9 }] });
  K.tubes([[1078, 1016, 20], [1020, 950, 46], [930, 880, 58], [820, 850, 60], [690, 852, 44], [625, 864, 14]], 26, Z, 'powder', { bend: 90 });
  /* battery hangers */
  [[900, 866, 57], [745, 851, 52]].forEach(function (h) { K.box([34, 34, 7], [h[0], h[1] - 15, h[2]], null, Z, 'powder', 2).box([34, 34, 7], [h[0], h[1] - 15, -h[2]], null, Z, 'powder', 2); });
  /* clevis for the top of the shock */
  K.plates([[528, 868], [540, 878], [600, 884], [612, 862], [600, 846], [556, 848], [532, 852]], 17, 23, Z, 'powder', { holes: [{ at: [P.shockTop[0], P.shockTop[1]], r: 6 }] });
  /* curved hoop ahead of the shock, down to the cast uprights */
  K.tubes([[588, 852, 26], [588, 812, 50], [550, 742, 78], [548, 700, 92], [540, 650, 106]], 28, Z, 'powder', { bend: 70 });
  K.tubes([[P.pivotBoltR[0], pv[1], 0], [pv[0], pv[1], 98]], 32, Z).tubes([[572, 420, 0], [572, 420, 99]], 28, Z);
  /* cast alloy uprights */
  K.plates(CAST, 98, 119, 'uprights', 'alloy', { bevel: 3.2, smooth: 2, holes: [{ at: [pv[0] - 6, pv[1]], r: 11 }] });
  K.plates([[533, 646], [538, 656], [549, 648], [546, 560], [551, 497], [570, 455], [597, 433], [592, 425], [562, 447], [541, 494], [536, 560], [540, 640]], 117, 124, 'uprights', 'alloy', { bevel: 2.4, smooth: 2 });
  K.lathe([[10, 0], [18, 0], [19, 1.5], [19, 4], [17.5, 5.5], [10, 5.5]], 'z', [pv[0] - 6, pv[1], 118.5], 'uprights').lathe([[10, 0], [18, 0], [19, 1.5], [19, 4], [17.5, 5.5], [10, 5.5]], [0, 0, -1], [pv[0] - 6, pv[1], -118.5], 'uprights');
  /* peg carriers, part of the feet */
  K.plates([[524, 403], [522, 446], [566, 450], [600, 434], [598, 412], [572, 401]], 116, 124, 'uprights', 'alloy', { bevel: 2 });
  /* the black bar across the battery */
  var W0 = batteryHalf(590) + 1, a = [737, 586], b = [922, 814], d = unit([b[0] - a[0], b[1] - a[1], 0]), w = 13, nx = -d[1] * w, ny = d[0] * w;
  K.plates([[a[0] + nx, a[1] + ny], [a[0] - d[0] * 14, a[1] - d[1] * 14], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + d[0] * 14, b[1] + d[1] * 14], [b[0] + nx, b[1] + ny]], 104.6, 113, Z, 'powder', { bevel: 2.4 });
  K.bolts([a[0] + d[0] * 6, a[1] + d[1] * 6, 110], [0, 0, 1], 8, { head: 'button' }).bolts([a[0] + d[0] * 120, a[1] + d[1] * 120, 110], [0, 0, 1], 6, { head: 'button' });
  K.tubes([[a[0] + d[0] * 6, a[1] + d[1] * 6, W0 - 22], [a[0] + d[0] * 6, a[1] + d[1] * 6, 101]], 20, Z);
});

/* ===================== CHASSIS BOLTS ===================== */
add('fasteners', 'bolts', function (K, ctx) {
  var P = ctx.P, pv = P.swingPivot;
  /* swingarm pivot: a hollow bolt through both uprights */
  K.tube([[pv[0] - 6, pv[1], -122], [pv[0] - 6, pv[1], 122]], 16, 'pivot', 'steel');
  [1, -1].forEach(function (s) { K.lathe([[6, 0], [6, 7], [8.6, 7], [9.6, 6], [15.4, 6], [16.4, 5], [16.4, 0]].reverse(), [0, 0, s], [pv[0] - 6, pv[1], s * 122.5], 'pivot', 'steel').lathe([[0, 0], [6.2, 0], [6.2, 0.6], [0, 0.6]], [0, 0, s], [pv[0] - 6, pv[1], s * 124], 'pivot', 'steel', { segs: 6 }); });
  K.bolts([523, 604, 119], [0, 0, 1], 8, { head: 'button', washer: true }).bolts([P.shockTop[0], P.shockTop[1], 23], [0, 0, 1], 10, { head: 'flange' });
  K.bolts([900, 844, 60.5], [0, 0, 1], 8, { head: 'flange' }).bolts([745, 829, 55.5], [0, 0, 1], 8, { head: 'flange' });
  /* motor to uprights, from inside */
  K.bolts([550, 618, 98], [0, 0, -1], 10, { head: 'flange' });
  K.bolt([1040, 1035, 5], [0, 0, 1], 8, { head: 'flange' });
  if (ctx.paramsOf('pegs')) [[-14, 12], [14, 12], [0, -13]].forEach(function (q) { K.bolts([P.pegR[0] + q[0], P.pegR[1] + q[1], 130], [0, 0, 1], 7, { head: 'flange' }); });
});

/* ===================== SUBFRAME: carbon at the front, straight alloy tubes behind ===================== */
add('subframe', 'subframe', function (K) {
  K.tubes([[425, 892, 46], [200, 951, 43], [66, 962, 36]], 22, 'subframe', 'alloy', { bend: 300 });
  K.tubes([[415, 752, 57], [240, 922, 45]], 20, 'subframe', 'alloy');
  K.tube([[70, 960, -36], [70, 960, 36]], 18, 'subframe', 'alloy').tube([[240, 936, -43], [240, 936, 43]], 16, 'subframe', 'alloy');
  /* moulded front half */
  K.plates([[566, 866], [560, 846], [540, 838], [520, 700], [516, 648], [500, 640], [486, 652], [404, 744], [398, 772], [412, 800], [418, 876], [406, 902], [440, 906]], 50, 58, 'front', 'plastic', { bevel: 2, holes: [[[525, 836], [506, 700], [488, 690], [428, 760], [440, 872], [500, 858]]] });
  K.tubes([[420, 893, 47], [560, 857, 50]], 24, 'front', 'plastic').tubes([[404, 762, 57], [500, 652, 58]], 22, 'front', 'plastic');
  K.tubes([[507, 650, 58], [522, 618, 97]], 20, 'front', 'plastic');
  K.bolts([556, 857, 60], [0, 0, 1], 8, { head: 'button' }).bolts([432, 890, 58], [0, 0, 1], 6, { head: 'button' }).bolts([418, 754, 66], [0, 0, 1], 6, { head: 'button' });
});

/* ===================== SWINGARM ===================== */
var ARM = [ /* x, top y, bottom y, inner z, outer z */
  [558, 494, 466, 79, 96], [548, 503, 457, 79, 96], [522, 507, 460, 79, 97], [500, 507, 455, 80, 98], [470, 505, 440, 83, 105], [440, 503, 427, 86, 110], [400, 497, 402, 87, 112],
  [350, 483, 388, 87, 112], [300, 468, 375, 88, 112], [200, 440, 353, 90, 112], [120, 412, 334, 91, 112], [60, 392, 318, 92, 112], [40, 386, 313, 92, 112]];
add('swingarm', 'swingarm', function (K, ctx) {
  var P = ctx.P, Z = 'arm';
  var rows = ARM.map(function (s, i) {
    var t = s[1], b = s[2], h = t - b, z0 = s[3], z1 = s[4], r = 9, e = 13, rec = i < 3 ? 0.4 : 1.6, q = [
      [t, z0 + r], [t, z1 - r], [t - 2, z1 - 2], [t - r, z1], [t - e, z1], [t - e - 5, z1 - rec], [(t + b) / 2, z1 - rec + 0.8], [b + e + 5, z1 - rec], [b + e, z1], [b + r, z1], [b + 2, z1 - 2], [b, z1 - r], [b, z0 + r], [b + 2, z0 + 2], [b + r, z0], [(t + b) / 2, z0], [t - r, z0], [t - 2, z0 + 2]];
    return q.map(function (c) { return [s[0], c[0], c[1]]; });
  });
  K.both(ctx.geoOf.loft(rows, { steps: K.n(4, 2), crease: 28 }), Z, 'alloy');
  /* open slots at the axle, cast ends */
  K.plates([[52, 390], [20, 380], [-34, 354], [-44, 344], [-42, 316], [-34, 306], [-16, 303], [52, 316]], 93, 111, Z, 'alloy', { bevel: 2.4, holes: [[[30, 352], [30, 325], [-24, 322], [-24, 350]]] });
  /* bridge behind the shock, with lugs for the rocker */
  K.add(ctx.geoOf.loft([-90, -70, -40, 0, 40, 70, 90].map(function (z) { var k = Math.abs(z) / 90, h = 23 + 10 * k * k, x = 388 + 5 * k * k; return curve([[x + 22, 452 + h], [x + 27, 452], [x + 22, 452 - h], [x - 22, 452 - h], [x - 26, 452], [x - 22, 452 + h]].map(function (p) { return [p[0], p[1], z]; }), 3, true); }), { steps: K.n(4, 2), crease: 50 }), Z, 'alloy');
  K.plates([[392, 442], [418, 456], [430, 444], [424, 428], [404, 418], [388, 424]], 26, 36, Z, 'alloy', { bevel: 2, holes: [{ at: [414, 438], r: 6 }] });
  /* pivot bosses, scooped pocket and its round plug */
  K.lathe([[17, 0], [23, 0], [23, 18], [17, 18]], 'z', [534, 481, 79], Z).lathe([[17, 0], [23, 0], [23, 18], [17, 18]], [0, 0, -1], [534, 481, -79], Z);
  [1, -1].forEach(function (s) { var ax = [0, 0, s]; K.lathe([[17, 0], [27, 0], [29, 1.4], [29, 3], [24, 4.6], [17, 1.4]], ax, [394, 448, s * 109], Z).lathe([[0, 0], [17, 0], [17, 2], [15, 4], [6, 4.6], [0, 4.6]], ax, [394, 448, s * 109], 'plug', 'plastic'); });
  /* chain slider: over the top of the left arm at the pivot, and its lower rub strip */
  K.plate([[512, 503], [440, 500], [380, 491], [312, 478], [296, 466], [300, 456], [380, 470], [440, 482], [512, 488]], -54, -88, 'slider', 'plastic', { bevel: 2.5, smooth: 2 });
  K.plate([[506, 456], [470, 441], [430, 424], [425, 432], [470, 452], [500, 466]], -54, -86, 'slider', 'plastic', { bevel: 2 });
  K.bolt([470, 492, -98], [0, 0.1, -1], 5, { head: 'button' });
});

/* ===================== LINKAGE under the arm ===================== */
add('linkage', 'link', function (K, ctx) {
  var sb = ctx.P.shockBottom;
  K.plates([[sb[0] + 14, sb[1] + 2], [sb[0] + 4, sb[1] + 14], [424, 450], [404, 446], [402, 430], [428, 376], [440, 370], [453, 376], [455, 390]], 17, 25, 'rocker', 'alloy', { bevel: 2, smooth: 2, holes: [[[428, 428], [446, 422], [440, 402], [432, 404]]] });
  K.tube([[414, 438, -40], [414, 438, 40]], 12, 'bare', 'steel').tube([[440, 384, -40], [440, 384, 40]], 12, 'bare', 'steel').tube([[sb[0], sb[1], -29], [sb[0], sb[1], 29]], 10, 'bare', 'steel');
  /* pull rods, H shaped */
  K.plates([[440, 372], [430, 384], [440, 396], [510, 399], [572, 422], [584, 412], [572, 400], [510, 386]], 27, 36, 'rod', 'alloy', { bevel: 2, smooth: 2 });
  K.box([18, 12, 56], [510, 392.5, 0], null, 'rod', 'alloy', 3);
  [[414, 438, 38], [440, 384, 37], [sb[0], sb[1], 26]].forEach(function (p) { K.bolts([p[0], p[1], p[2]], [0, 0, 1], 10, { head: 'flange' }); });
});

/* ===================== SHOCK ===================== */
add('shock', 'shock', function (K, ctx) {
  var A = ctx.P.shockBottom, B = ctx.P.shockTop, L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L, 0], q = [-d[1], d[0], 0];
  function at(s, o) { return [A[0] + d[0] * s + q[0] * (o || 0), A[1] + d[1] * s + q[1] * (o || 0), 0]; }
  function rev(pr, s, o, z, k) { K.lathe(pr, d, at(s, o), z, k); }
  /* lower clevis and rod */
  K.box([30, 40, 30], at(18), [0, 0, Math.atan2(d[1], d[0]) - PI / 2], 'clevis', 'alloy', 5); K.lathe([[6, -15.5], [14, -15.5], [14, 15.5], [6, 15.5]], 'z', at(0), 'clevis');
  rev([[0, 30], [37, 30], [39.5, 33], [39.5, 40], [30, 46], [0, 46]], 0, 0, 'clevis', 'alloy');
  rev([[8, 40], [8, 190]], 0, 0, 'shaft', 'steel'); rev([[8, 44], [17, 44], [19, 50], [18, 82], [13, 92], [8, 92]], 0, 0, 'bumper', 'rubber');
  /* body, spring collar, bridge to the reservoir */
  rev([[8, 184], [25, 184], [27, 188], [27, 392], [28.5, 396], [28.5, 420], [22, 426], [0, 426]], 0, 0, 'body', 'alloy');
  rev([[27, 300], [39.5, 300], [39.5, 306], [36, 310], [36, 322], [27, 322]], 0, 0, 'collar', 'alloy');
  for (var i = 0; i < 4; i++) rev([[27, 326 + i * 9], [27.8, 327 + i * 9], [27.8, 330 + i * 9], [27, 331 + i * 9]], 0, 0, 'body', 'alloy');
  K.box([26, 34, 30], at(L - 14), [0, 0, Math.atan2(d[1], d[0]) - PI / 2], 'body', 'alloy', 5); K.lathe([[6, -16], [15, -16], [15, 16], [6, 16]], 'z', at(L), 'body');
  rev([[0, 296], [18, 296], [23.5, 300], [24, 304], [24, 404], [22, 409], [0, 409]], 0, 54, 'reservoir', 'alloy'); rev([[24, 366], [24.8, 367], [24.8, 371], [24, 372]], 0, 54, 'reservoir', 'alloy');
  K.box([34, 22, 34], at(399, 27), [0, 0, Math.atan2(d[1], d[0]) - PI / 2], 'body', 'alloy', 5);
  /* adjusters: blue dial with a red centre */
  rev([[0, 409], [15, 409], [15, 415], [13.5, 417], [0, 417]], 0, 54, 'dial', 'alloy'); rev([[0, 417], [8, 417], [8, 422], [6.8, 423], [0, 423]], 0, 54, 'knob', 'alloy');
  K.lathe([[0, 0], [8, 0], [8, 5], [7, 6], [0, 6]], 'z', [at(399, 34)[0], at(399, 34)[1], 17], 'dial');
  /* spring */
  var p = [], N = 9.5, m = Math.round(N * K.n(16, 11)), R = 34, ex = [0, 0, 1];
  for (i = 0; i <= m; i++) { var t = i / m, a = t * N * 2 * PI, q9 = t * N, f9 = q9 < 0.8 ? 0.032 * q9 / 0.8 : q9 > N - 0.8 ? 1 - 0.032 * (N - q9) / 0.8 : lerp(0.032, 0.968, (q9 - 0.8) / (N - 1.6)), s = lerp(46, 295, f9); p.push([at(s)[0] + q[0] * Math.cos(a) * R, at(s)[1] + q[1] * Math.cos(a) * R, Math.sin(a) * R]); }
  K.tube(p, 11.4, 'spring', 'steel', { spline: true, step: K.n(12, 18), segs: K.n(8, 6) });
});

/* ===================== BATTERY: black magnesium, fine level fins, V shaped ===================== */
var BW = [[425, 80], [470, 86], [600, 93], [700, 100], [770, 104], [799, 104], [811, 86], [840, 82]];
var BB = [[425, 728], [560, 728], [600, 742], [650, 762], [745, 693], [826, 622], [840, 622]], BF = [[425, 850], [432, 905], [455, 962], [520, 968], [600, 973], [665, 989], [735, 1003], [775, 975], [826, 928], [835, 905]];
function batteryHalf(y) { return tab(BW, y); }
add('battery', 'battery', function (K, ctx) {
  var tilt = 0.0875, rows = [], k = K.n(4, 2);
  function ring(Y, d) {
    var xb = tab(BB, Y + 9) + d, xf = tab(BF, Y - 13) - d, w = batteryHalf(Y) - d, r = Math.min(24, (xf - xb) / 2 - 2), o = [];
    [[xf, w, 0], [xb, w, 1], [xb, -w, 2], [xf, -w, 3]].forEach(function (c) { var sx = c[2] === 0 || c[2] === 3 ? 1 : -1, sz = c[1] > 0 ? 1 : -1; for (var j = 0; j <= k; j++) { var a = (c[2] + j / k) * PI / 2, x = c[0] - sx * r + Math.sin(a + PI / 2 - (0)) * 0, z; x = c[0] - sx * r + r * Math.cos(a); z = c[1] - sz * r + r * Math.sin(a); o.push([x, Y - tilt * (x - 820), z]); } });
    return o;
  }
  var y = 432, top = 800, pitch = 13.2, deep = 4.2; rows.push(ring(426, 6), ring(432, 0));
  while (y < top) { rows.push(ring(y + 0.01, 0), ring(y + 6.4, 0), ring(y + 7.4, deep), ring(y + pitch - 1, deep)); y += pitch; }
  rows.push(ring(y, 0), ring(y + 4, 1), ring(822, 1), ring(830, 7));
  K.add(ctx.geoOf.loft(rows, { steps: 1, crease: 30 }), 'case', 'powder');
  /* bare finned strip across the front, just above the skid plate */
  for (var i = 0; i < 6; i++) { var yy = 609 + i * 10.5, x = tab(BF, yy); K.add(ctx.geoOf.loft([-74, -66, 0, 66, 74].map(function (z) { var e = Math.abs(z) > 70 ? 7 : 0; return [[x - 8, yy - 2.6], [x + 7 - e, yy - 2.6], [x + 8 - e, yy - 1.6], [x + 8 - e, yy + 1.6], [x + 7 - e, yy + 2.6], [x - 8, yy + 2.6]].map(function (p) { return [p[0], p[1], z]; }); }), { steps: 1, crease: 30 }), 'fins', 'alloy'); }
  K.add(ctx.geoOf.loft([605, 640, 667].map(function (yy) { var x = tab(BF, yy); return [[x - 9, yy, -76], [x + 2.4, yy, -72], [x + 2.4, yy, 72], [x - 9, yy, 76]]; }), { steps: 1 }), 'fins', 'alloy');
  /* lid line, plug to the inverter, case bolts */
  K.box([250, 7, 120], [775, 834, 0], [0, 0, -0.04], 'case', 'powder', 3);
  K.box([26, 34, 60], [688, 792, 0], [0, 0, 0.75], 'plug', 'plastic', 4);
  [[742, 470], [742, 800], [950, 640], [958, 470], [905, 797]].forEach(function (p) { K.lathe([[0, 0], [8.5, 0], [8.5, 9], [7.5, 10], [0, 10]], 'z', [p[0], p[1], batteryHalf(p[1]) - 6], 'case', 'powder').lathe([[0, 0], [8.5, 0], [8.5, 9], [7.5, 10], [0, 10]], [0, 0, -1], [p[0], p[1], -batteryHalf(p[1]) + 6], 'case', 'powder'); K.bolts([p[0], p[1], batteryHalf(p[1]) + 4], [0, 0, 1], 6, { head: 'button' }); });
});

/* ===================== SKID PLATE ===================== */
var SKID = [[[982, 603], [918, 606], 108], [[980, 580], [904, 590], 107], [[978, 535], [910, 562], 105], [[970, 480], [900, 522], 102], [[962, 450], [886, 497], 100], [[940, 430], [858, 477], 98], [[850, 406], [790, 462], 95], [[740, 391], [722, 447], 93], [[640, 387], [650, 429], 92], [[598, 393], [600, 425], 90]];
var SKIDLINK = [[[600, 384], [604, 424], 88], [[560, 370], [566, 392], 60], [[500, 358], [502, 378], 47], [[440, 353], [440, 372], 44], [[405, 362], [406, 380], 42]];
function skidGrid(K, st) {
  st = curve(st.map(function (s) { return [s[0][0], s[0][1], s[1][0], s[1][1], s[2]]; }), K.n(5, 2));
  var k = K.n(6, 4); return st.map(function (s) {
    var w = s[4], dx = s[2] - s[0], dy = s[3] - s[1], l = Math.hypot(dx, dy), r = Math.min(28, l * 0.6, w * 0.6), h = [], j;
    [0, 0.25, 0.5, 0.75].forEach(function (t) { h.push([s[0], s[1], (w - r) * t]); });
    for (j = 0; j <= k; j++) { var a = j / k * PI / 2, e = r * (1 - Math.cos(a)); h.push([s[0] + dx / l * e, s[1] + dy / l * e, w - r + r * Math.sin(a)]); }
    [0.34, 0.67, 1].forEach(function (t) { h.push([lerp(s[0] + dx / l * r, s[2], t), lerp(s[1] + dy / l * r, s[3], t), w]); });
    return h.slice(1).reverse().map(function (p) { return [p[0], p[1], -p[2]]; }).concat(h);
  });
}
function skid(K, ctx, p) {
  var out = function (q) { return [q[0] - 850, q[1] - 640, q[2] * 1.5]; };
  function lay(st) {
    var R = skidGrid(K, st);
    if (!p.weave) { K.add(sheet(ctx, R, { th: 4, out: out, crease: 40 }), 'plate', 'plastic'); return; }
    /* carbon: a fine two-tone twill */
    var F = []; R.forEach(function (r, i) { if (i) [0.5, 1].forEach(function (t) { if (t < 1 && K.lite) return; F.push(r.map(function (q, j) { return q.map(function (v, c) { return lerp(R[i - 1][j][c], v, t); }); })); }); else F.push(r); });
    F = F.map(function (r) { var o = [r[0]]; for (var j = 1; j < r.length; j++) { var n = K.n(clamp(Math.round(Math.hypot(r[j][0] - r[j - 1][0], r[j][1] - r[j - 1][1], r[j][2] - r[j - 1][2]) / 12), 1, 2), 1); for (var c = 1; c <= n; c++) o.push(r[j].map(function (v, a) { return lerp(r[j - 1][a], v, c / n); })); } return o; });
    var w = Math.min.apply(null, F.map(function (r) { return r.length; })); F = F.map(function (r) { return r.slice(0, w); });
    sheet(ctx, F, { th: 3, out: out, crease: 40, kinds: 2, pick: function (i, j) { return (i + j) % 4 < 2 ? 0 : 1; } }).forEach(function (g, i) { K.add(g, i ? 'weave' : 'plate', 'plastic'); });
  }
  lay(SKID); if (p.link) lay(SKIDLINK);
  K.bolts([918, 592, 107], [0, 0, 1], 8, { head: 'button', washer: true }).bolts([640, 414, 92], [0, 0, 1], 6, { head: 'button' });
  if (p.link) K.bolts([500, 372, 46.5], [0, 0, 1], 5, { head: 'button' });
}
add('skidPlate', 'tub', skid);

/* ===================== MOTOR, COVERS, INVERTER ===================== */
add('motor', 'motor', function (K, ctx) {
  var ds = ctx.P.driveSprocket, body = curve(inset(CAPSULE, 6), K.n(3, 2), true);
  K.plate(body, -46, 4, 'case', 'alloy', { bevel: 4 }).plate(curve(inset(CAPSULE, 8), K.n(3, 2), true), 4, 96, 'case', 'alloy', { bevel: 1 }).plate(curve(inset(CAPSULE, 3), K.n(3, 2), true), 22, 30, 'case', 'alloy', { bevel: 1 }).plate(curve(inset(CAPSULE, 3), K.n(3, 2), true), 58, 66, 'case', 'alloy', { bevel: 1 });
  /* output bearing housing behind the front sprocket, and the shaft */
  K.lathe([[10, 0], [30, 0], [32, 2], [32, 6], [24, 8], [10, 8]], [0, 0, -1], [ds[0], ds[1], -45], 'case').lathe([[0, 0], [11, 0], [11, 26], [0, 26]], [0, 0, -1], [ds[0], ds[1], -48], 'shaft', 'steel');
  /* ears that bolt to the uprights and to the battery */
  [[566, 618, -72], [566, 452, -40]].forEach(function (p) { K.tube([[p[0] - 16, p[1], p[2]], [p[0] - 16, p[1], 96]], 24, 'case', 'alloy').box([34, 22, 60], [p[0] + 4, p[1], 20], null, 'case', 'alloy', 5); });
  K.box([30, 26, 70], [724, 585, 10], null, 'case', 'alloy', 5).box([30, 22, 70], [722, 470, 10], null, 'case', 'alloy', 5);
  K.lathe([[0, 0], [9, 0], [9, 14], [11, 14], [11, 18], [0, 18]], [0, 1, 0], [606, 668, -20], 'case').lathe([[0, 0], [9, 0], [9, 14], [11, 14], [11, 18], [0, 18]], [0.5, 1, 0], [668, 660, -20], 'case');
});
function rimBolts(K, poly, z, s, n, size) { var P = curve(poly, 6, true), i, acc = [0], L; for (i = 1; i <= P.length; i++) acc.push(acc[i - 1] + Math.hypot(P[i % P.length][0] - P[i - 1][0], P[i % P.length][1] - P[i - 1][1])); L = acc[P.length];
  for (i = 0; i < n; i++) { var d = L * (i + 0.5) / n, k = 0; while (acc[k + 1] < d) k++; var a = P[k % P.length]; K.lathe([[0, 0], [size + 3.4, 0], [size + 3.4, 5], [size + 2.4, 6], [0, 6]], [0, 0, s], [a[0], a[1], z], 'cover').bolt([a[0], a[1], z + s * 6], [0, 0, s], size, { head: 'socket' }); } }
var GX = 588, GY = 495;
function arc(r, a0, a1, n) { var o = []; for (var i = 0; i <= n; i++) { var a = lerp(a0, a1, i / n) * PI / 180; o.push([GX + r * Math.cos(a), GY + r * Math.sin(a)]); } return o; }
function covers(K, ctx, p) {
  var n = K.n(4, 2), O = curve(CAPSULE, n, true), I = curve(inset(CAPSULE, 13), n, true);
  /* RIGHT: tall capsule */
  K.plate(O, 97, 109, 'cover', 'alloy', { bevel: 2 });
  K.plate(I, 108, 138, 'cover', 'alloy', { bevel: 9 });
  var step = curve(inset(CAPSULE, 28), n, true).filter(function (q) { return q[1] < 612 - (q[0] - 588) * 0.52 && Math.hypot(q[0] - 593, q[1] - 594) > 30; });
  for (var e = 0; e <= 6; e++) { var ea = (215 + e * 20) * PI / 180; step.push([593 + 26 * Math.cos(ea), 594 + 26 * Math.sin(ea)]); }
  K.plate(step, 137, 141.5, 'cover', 'alloy', { bevel: 2 });
  rimBolts(K, inset(CAPSULE, 6), 108, 1, 9, 5);
  K.lathe([[14, 0], [21, 0], [22, 1.5], [22, 4], [20, 5.5], [15, 5.5], [14, 3]], 'z', [593, 594, 136.5], 'cover').lathe([[0, 0], [14.5, 0], [14.5, 2.5], [6, 3.4], [5, 1.4], [0, 1.4]], 'z', [593, 594, 138], 'plug', 'plastic');
  /* LEFT: smaller round cover with a flat centre */
  K.lathe([[0, 0], [63, 0], [64, 1.5], [64, 14], [61, 20], [53, 26], [47, 27.5], [44, 26], [41, 27.5], [0, 28.5]], [0, 0, -1], [662, 586, -45], 'cover');
  for (var i = 0; i < 6; i++) { var a = (i * 60 + 20) * PI / 180; K.bolt([662 + 56.5 * Math.cos(a), 586 + 56.5 * Math.sin(a), -67], [0, 0, -1], 5, { head: 'socket' }); }
  /* crescent sprocket guard with three slots, on a wall outside the chain */
  var o1 = arc(72, -96, 62, K.n(18, 10)), i1 = arc(27, 62, -96, 10);
  K.plate(o1.concat(i1), -86, -91, 'guard', 'alloy', { bevel: 1.2, holes: [[-80, -40], [-28, 10], [20, 54]].map(function (q) { return arc(63, q[0], q[1], 6).concat(arc(53, q[1], q[0], 6)); }) });
  K.plate(arc(72, -96, 52, K.n(18, 10)).concat(arc(67, 52, -96, K.n(18, 10))), -46, -87, 'guard', 'alloy', { bevel: 0.6 });
  [[-88, 0], [-32, 0], [32, 0]].forEach(function (q) { var r = 69, b = q[0] * PI / 180; K.bolt([GX + 61 * Math.cos(b + 0.06), GY + 61 * Math.sin(b + 0.06), -91], [0, 0, -1], 5, { head: 'button' }); });
}
add('motorCover', 'covers', covers);
/* bolt-on vented guards that go over the stock covers */
add('motorCover', 'guarded', function (K, ctx, p) {
  covers(K, ctx, p); var n = K.n(4, 2), G = 'shell', i, v = [];
  for (i = 0; i < 4; i++) { var y = 488 + i * 27; v.push([[612, y], [686, y - 14], [690, y - 4], [614, y + 11]]); }
  K.plate(curve(inset(CAPSULE, 10), n, true).filter(function (q) { return q[1] < 640; }), 143, 148, G, 'plastic', { bevel: 1.8, holes: v });
  K.plate(curve(inset(CAPSULE, 6), n, true).filter(function (q) { return q[1] < 640; }).concat(curve(inset(CAPSULE, 11.5), n, true).filter(function (q) { return q[1] < 640; }).reverse()), 112, 145, G, 'plastic', { bevel: 1 });
  [[584, 520], [700, 470], [698, 600]].forEach(function (q) { K.bolt([q[0], q[1], 148], [0, 0, 1], 6, { head: 'button' }); });
  v = []; for (i = 0; i < 4; i++) v.push([[632, 548 + i * 22], [692, 548 + i * 22], [692, 558 + i * 22], [632, 558 + i * 22]].reverse());
  var c = []; for (i = 0; i < K.n(40, 20); i++) { var a = i / K.n(40, 20) * 2 * PI; c.push([662 + 68 * Math.cos(a), 586 + 68 * Math.sin(a)]); }
  K.plate(c, -75, -80, G, 'plastic', { bevel: 1.8, holes: v });
  K.lathe([[64.6, 0], [68, 0], [68, 26], [64.6, 26]], [0, 0, -1], [662, 586, -50], G, 'plastic', { closed: true, start: -0.75, arc: 4.0 });
  K.plate(arc(76, -100, 60, 16).concat(arc(34, 60, -100, 10)), -92.5, -97.5, G, 'plastic', { bevel: 1.6, holes: [[-70, -30], [-10, 34]].map(function (q) { return arc(64, q[0], q[1], 6).concat(arc(50, q[1], q[0], 6)); }) });
});
var INV = [[622, 802], [650, 776], [757, 655], [748, 625], [728, 622], [700, 650], [655, 682], [612, 682], [574, 724], [600, 758]];
add('controller', 'inverter', function (K, ctx) {
  var box = [[617, 800], [634, 794], [752, 662], [754, 645], [742, 628], [730, 630], [698, 660], [660, 684], [622, 688], [580, 724], [580, 738], [604, 790]], n = 2;
  var S = curve(box, n, true);
  K.plate(S, 36, 92, 'case', 'alloy', { bevel: 5 }).plate(curve(inset(box, 2.5), n, true), 32, 36.5, 'gasket', 'rubber', { bevel: 0.4 }).plate(S, -18, 32.5, 'case', 'alloy', { bevel: 4 });
  /* shallow ribs run the long way */
  var a = -Math.atan2(0.75, 0.66), dx = Math.cos(a), dy = Math.sin(a);
  [[-27, 104], [-14, 132], [0, 140], [14, 128]].forEach(function (r) { K.box([r[1], 5, 5], [667 - dy * r[0] * 1, 715 + dx * r[0] * 1, 92], [0, 0, a], 'case', 'alloy', 1.8); });
  /* cable clamps and screws along the front edge */
  [0, 1, 2, 3].forEach(function (i) { var t = (i + 0.5) / 4, x = lerp(637, 748, t), y = lerp(788, 664, t); K.box([20, 9, 40], [x - dy * 0.5, y + dx * 0.5, 66], [0, 0, a], 'clamp', 'plastic', 2.5).bolt([x - 9, y - 8, 92], [0, 0, 1], 5, { head: 'socket' }); });
  K.box([172, 7, 26], [690, 733, 66], [0, 0, a], 'clamp', 'plastic', 3);
});

/* ===================== WIRING: short, black, tucked in ===================== */
add('wiring', 'loom', function (K, ctx) {
  function c(p, d, z, o) { K.tube(p, d, z, 'rubber', Object.assign({ spline: true, segs: K.n(10, 6), step: 14 }, o || {})); }
  c([[622, 790, -8], [610, 826, -14], [640, 850, -26], [700, 842, -30]], 13, 'power'); c([[634, 786, 12], [630, 826, 10], [660, 848, 0], [705, 842, -6]], 13, 'power');
  /* cooling hoses from the motor up to the inverter */
  c([[606, 684, -20], [600, 712, -36], [606, 748, -34], [618, 762, -16]], 16, 'hose'); c([[677, 676, -20], [690, 702, -40], [676, 728, -36], [664, 736, -16]], 16, 'hose');
  /* main loom along the backbone to the bars */
  c([[610, 772, -14], [622, 832, -36], [690, 878, -34], [800, 900, -34], [930, 958, -36], [990, 1010, -36], [1008, 1084, -32]], 9, 'loom');
  c([[1022, 1212, -30], [990, 1200, -27], [966, 1172, -24], [980, 1142, -18], [1006, 1126, -12]], 7, 'loom'); K.G.children[K.G.children.length - 1].userData.steer = true;
  c([[958, 1012, -40], [930, 978, -46], [840, 906, -44], [780, 850, -30]], 11, 'loom');
  [[700, 880, -34], [860, 928, -35], [990, 1010, -36]].forEach(function (p) { K.lathe([[4, -3], [6.6, -3], [6.6, 3], [4, 3]], [0.8, 0.6, 0], p, 'clips', 'plastic'); });
  /* motor speed lead behind the upright */
  c([[580, 640, -40], [562, 690, -46], [590, 760, -30], [612, 778, -14]], 6, 'loom');
});

/* ===================== SHROUDS ===================== */
add('sideShrouds', 'shroud', function (K, ctx) {
  var R = shroudGrid(K), so = { th: 3.2, out: RIGHT, crease: 40, split: [K.n(8, 5)] }; K.both(sheet(ctx, R, so), 'panel', 'plastic').both(so.face, 'panel', 'plastic');
  /* lip turned in along the front edge, like a scoop */
  var from = Math.round((R.length - 1) * 0.7), lip = R.slice(from).map(function (r, i, a) { var p = r[r.length - 1], t = i / (a.length - 1), w = 15 * Math.min(1, t * 5) * (1 - 0.65 * smooth((t - 0.75) * 4)); return [[p[0], p[1], p[2] - 0.5], [p[0] - w * 0.45, p[1] + w * 0.1, p[2] - w * 0.6], [p[0] - w * 1.2, p[1] + w * 0.4, p[2] - w]]; });
  K.both(sheet(ctx, lip, { th: 2.4, out: function () { return [1, -0.5, 0]; }, crease: 40 }), 'panel', 'plastic');
  /* second flap behind the fork: a V from the front */
  var wing = [[[1168, 934], [1150, 926], 46, 76], [[1140, 902], [1122, 896], 41, 74], [[1108, 850], [1090, 846], 34, 70], [[1078, 800], [1060, 797], 27, 63], [[1052, 750], [1036, 749], 20, 55], [[1036, 706], [1022, 708], 15, 46]].map(function (s) { return [[s[0][0], s[0][1], s[2]], [lerp(s[0][0], s[1][0], 0.4) + 3, lerp(s[0][1], s[1][1], 0.4), lerp(s[2], s[3], 0.55)], [s[1][0], s[1][1], s[3]]]; });
  K.both(sheet(ctx, grid(wing, K.n(4, 2), [[3], [3]]), { th: 3, out: function () { return [1, -0.4, 0.2]; }, crease: 30 }), 'wing', 'plastic');
  /* stays that carry the wing and the shroud off the battery */
  K.tubes([[985, 775, 60], [1002, 778, 98], [1000, 790, 128]], 9, 'stay', 'powder').tubes([[1046, 766, 38], [1010, 772, 50], [975, 772, 62]], 9, 'stay', 'powder');
  K.tubes([[962, 906, 50], [985, 900, 100], [992, 892, 136]], 10, 'stay', 'powder', { bend: 30 });
});

/* ===================== SIDE PANELS ===================== */
add('sidePanels', 'side', function (K, ctx) {
  var so = { th: 3, out: RIGHT, crease: 40, split: [] }; K.both(sheet(ctx, sideGrid(K), so), 'panel', 'plastic').both(so.face, 'panel', 'plastic');
  /* white edge shaped like a 7 round the open slot, and the dark inside of the slot */
  var t = [[68, 969, 60], [140, 957, 64], [212, 943.5, 68], [229, 938, 69.5], [240, 922, 71], [249, 904, 73]];
  K.tubes(t, 9, 'edge', 'plastic', { rect: [9.5, 7, 2.4], bend: 9, up: [0, 1, 0] });
  K.plates([[78, 966], [214, 942], [246, 900], [200, 906], [120, 938]], 24, 27, 'slot', 'plastic', { bevel: 0.4 });
  K.bolts([497, 634, 131], [0, 0, 1], 8, { head: 'button' });
  K.tubes([[497, 634, 118], [497, 634, 129]], 16, 'slot', 'plastic');
});

/* ===================== TANK COVER: gloss black forged carbon with big side openings ===================== */
var TANK = [[925, 1078], [965, 1097], [1002, 1111], [1024, 1082], [1046, 1040], [1056, 1000], [1060, 968], [1040, 960], [970, 964], [925, 970], [901, 985], [887, 1015], [884, 1036], [905, 1058]];
var TWIN = [[935, 1004], [950, 1030], [980, 1052], [1006, 1068], [1016, 1062], [1032, 1034], [1042, 996], [1043, 979], [1010, 976], [955, 982]];
add('tankCover', 'tank', function (K, ctx) {
  var zf = function (x, y, d) { return 72 - 27 * Math.pow(clamp((y - 962) / 150, 0, 1), 1.5); }, rnd = ctx.rng, seeds = [];
  for (var i = 0; i < 260; i++) seeds.push([rnd.range(880, 1095), rnd.range(955, 1115), rnd.range(-75, 75), Math.floor(rnd() * 3), rnd.range(0.5, 1.6)]);
  function marble(g) { /* flakes: nearest seed decides which of three shades a triangle gets */
    var p = g.attributes.position.array, x = g.index.array, L = [[], [], []], k, s;
    for (k = 0; k < x.length; k += 3) {
      var c = [0, 1, 2].map(function (a) { return (p[x[k] * 3 + a] + p[x[k + 1] * 3 + a] + p[x[k + 2] * 3 + a]) / 3; }), b = 1e9, w = 0;
      for (s = 0; s < seeds.length; s++) { var q = seeds[s], d = (Math.pow(c[0] - q[0], 2) + Math.pow(c[1] - q[1], 2) + Math.pow(c[2] - q[2], 2)) * q[4]; if (d < b) { b = d; w = q[3]; } } L[w].push(x[k], x[k + 1], x[k + 2]);
    }
    L.forEach(function (l, a) { if (!l.length) return; var h = new T.BufferGeometry(); h.setAttribute('position', g.attributes.position); h.setAttribute('normal', g.attributes.normal); h.setIndex(l); K.add(h.toNonIndexed(), ['cover', 'marble', 'flake'][a], 'plastic'); });
  }
  var side = ctx.geoOf.panel(TANK, { side: 1, thickness: 3, edge: K.n(9, 13), zAt: zf, holes: [TWIN], crease: 40 }); marble(side); marble(mirror(side));
  /* narrow flat top */
  var tp = [[905, 1058], [925, 1078], [965, 1097], [1002, 1111]], st = [], sn = K.n(5, 3);
  tp.forEach(function (p, i) { if (i) for (var k = 1; k <= sn; k++) st.push([lerp(tp[i - 1][0], p[0], k / sn), lerp(tp[i - 1][1], p[1], k / sn)]); else st.push(p); });
  st = st.map(function (p, i) { var a = st[Math.max(0, i - 1)], b = st[Math.min(st.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, z = zf(p[0], p[1], 0) + 0.4; return [[-1.5, z], [1.6, z - 2.5], [2.6, z - 8], [2.8, z * 0.4], [2.8, 0]].map(function (q) { return [p[0] + nx * q[0], p[1] + ny * q[0], q[1]]; }); });
  st = st.map(function (r) { return r.slice(0, 4).map(function (p) { return [p[0], p[1], -p[2]]; }).concat(r.slice().reverse()); });
  marble(sheet(ctx, st, { th: 3, out: UPW, crease: 40 }));
  K.lathe([[0, 0], [23, 0], [24, 1.5], [24, 7], [22, 9], [17, 9.6], [16, 8], [0, 8]], [-0.4, 0.92, 0], [964, 1097, 0], 'cap', 'plastic').box([26, 4, 6], [961, 1105, 0], [0, 0, 0.41], 'cap', 'plastic', 1.5);
  K.bolts([915, 992, 69], [0, 0.1, 1], 5, { head: 'button' }).bolts([1050, 972, 70], [0, 0.1, 1], 5, { head: 'button' });
});

/* ===================== FORK GUARDS ===================== */
add('forkGuards', 'guards', function (K, ctx) {
  var F = window.BikeFront.frameOf(ctx.geo), r = (ctx.S.forkStanchionDia || 48) / 2 + 17, y1 = F.outerBottom + 34, y0 = F.axle.y + 22, n = K.n(16, 8), m = K.n(14, 8), R = [], i, j;
  function pt(y, a, q) { var v = new T.Vector3(F.off + 1 + Math.cos(a) * q, y, F.half + Math.sin(a) * q).applyMatrix4(F.M); return [v.x, v.y, v.z]; }
  for (i = 0; i <= n; i++) { var u = i / n, row = [], y = lerp(y0, y1, u), sw = 1 - 0.25 * smooth((u - 0.86) / 0.14), low = smooth((0.16 - u) / 0.16);
    for (j = 0; j <= m; j++) { var a = lerp(-58, 122, j / m); a = (a - 30) * sw * (1 - 0.18 * low) + 30; var k = r + 2.5 * Math.sin(u * PI) + 2.6 * smooth((j / m - 0.28) * 14) * smooth((0.72 - j / m) * 14) * smooth(u * 9) * smooth((1 - u) * 9); row.push(pt(y, a * PI / 180, k)); } R.push(row); }
  K.both(sheet(ctx, R, { th: 2.8, out: function (p) { return [1, 0, 0.8]; }, crease: 34 }), 'guard', 'plastic');
  [[10, 16], [84, 16], [48, 40]].forEach(function (q) { var a = q[0] * PI / 180, p = pt(y0 + q[1], a, r), c = pt(y0 + q[1], a, 24), d = unit(sub(p, c)); K.bolts([p[0] + d[0], p[1] + d[1], p[2] + d[2]], d, 5, { head: 'button' }).tubes([c, p], 9, 'mount', 'plastic'); });
});

/* ===================== MODE SWITCH: small round pod on the left bar ===================== */
function barAt(ctx, z) { var B = window.BikeFront.barLine(ctx), q = B.pos(Math.abs(z)), M = B.F.M, p = q.p.clone(), t = q.t.clone(); p.z *= Math.sign(z); t.z *= Math.sign(z); t = t.transformDirection(M); p.applyMatrix4(M); return { p: [p.x, p.y, p.z], t: [t.x, t.y, t.z], B: B }; }
/* ===================== DISPLAY: a tough phone lying in a thick rubber frame over the bar clamp ===================== */
add('display', 'phone', function (K, ctx) {
  var B = window.BikeFront.barLine(ctx), M = B.F.M, bar = new T.Vector3(B.x0, B.y0, 0).applyMatrix4(M), a = 27 * PI / 180, f = [Math.cos(a), Math.sin(a), 0], u = [-Math.sin(a), Math.cos(a), 0], rb = 14.3;
  var c = [bar.x + f[0] * 4 + u[0] * 40, bar.y + f[1] * 4 + u[1] * 40, 0], R = [0, 0, a], bs = ctx.S.displayBox || [160, 20, 85], L = bs[0], th = bs[1], D = bs[2];
  function at(x, y, z) { return [c[0] + f[0] * x + u[0] * y, c[1] + f[1] * x + u[1] * y, z]; }
  K.box([D, th - 3, L], at(0, 0, 0), R, 'frame', 'rubber', 7).box([D - 9, 4, L - 9], at(0, th / 2 - 2.4, 0), R, 'case', 'plastic', 1.8);
  [1, -1].forEach(function (s) { K.box([D + 5, th + 1, 15], at(0, 0, s * (L / 2 - 6)), R, 'frame', 'rubber', 6).box([D * 0.5, 3, 5], at(0, th / 2 + 0.6, s * (L / 2 - 5)), R, 'frame', 'rubber', 1.4); });
  K.box([D - 19, 1.4, L - 34], at(0, th / 2 - 0.1, 0), R, 'screen', 'screen', 0.6);
  /* a plain riding screen: ring gauge, charge bar, two tiles */
  var y = th / 2 + 0.75, seg = K.n(26, 14); for (var i = 0; i < seg; i++) { var g = (-130 + 260 * i / (seg - 1)) * PI / 180; K.box([5, 0.5, 1.7], at(Math.cos(g) * 23, y, Math.sin(g) * 23), [R[0], R[1], R[2]], i < seg * 0.62 ? 'readout' : 'icons', i < seg * 0.62 ? 'lamp' : 'plastic', 0); }
  K.box([15, 0.5, 4], at(1, y, -5), R, 'readout', 'lamp', 0).box([15, 0.5, 9], at(1, y, 5), R, 'readout', 'lamp', 0).box([7, 0.6, 4], at(1, y, 5), R, 'screen', 'screen', 0);
  K.box([5, 0.5, 26], at(25, y, -44), R, 'readout', 'lamp', 0).box([14, 0.5, 22], at(2, y, -46), R, 'icons', 'plastic', 0).box([14, 0.5, 22], at(2, y, 46), R, 'icons', 'plastic', 0).box([5, 0.5, 26], at(25, y, 44), R, 'icons', 'plastic', 0);
  /* dock and its two clamps on the bar */
  K.box([56, 9, 74], at(0, -th / 2 - 2, 0), R, 'mount', 'plastic', 3);
  [1, -1].forEach(function (s) { K.box([22, 14, 12], [bar.x + u[0] * 29.5, bar.y + u[1] * 29.5, s * 27], R, 'mount', 'alloy', 2.5); });
});

/* ===================== ADD-ONS sold for this bike ===================== */
/* slim textured covers for the cast uprights */
add('frameGuards', 'covers', function (K) {
  var p = [[504, 606], [522, 628], [533, 658], [547, 645], [543, 560], [546, 512], [522, 512], [514, 560]];
  K.plates(p, 124.6, 128.4, 'guard', 'plastic', { bevel: 1.5, smooth: 2 });
  for (var i = 0; i < K.n(9, 5); i++) { var y = 528 + i * K.n(11, 20); K.box([20, 3, 2.4], [529, y, 128.8], [0, 0, 0.35], 'grip', 'rubber', 0.8).box([20, 3, 2.4], [529, y, -128.8], [0, 0, 0.35], 'grip', 'rubber', 0.8); }
});
/* two bolt-on covers for the arm */
add('swingarmGuard', 'covers', function (K) {
  K.plates([[366, 482], [346, 474], [300, 461], [220, 438], [204, 424], [206, 368], [222, 362], [300, 380], [350, 392], [362, 402], [358, 440]], 112.4, 117, 'guard', 'plastic', { bevel: 1.8, holes: [[[338, 456], [338, 440], [290, 426], [290, 443]].reverse(), [[270, 437], [270, 420], [232, 409], [232, 427]].reverse()] });
  K.bolts([340, 414, 117], [0, 0, 1], 6, { head: 'button', washer: true }).bolts([224, 388, 117], [0, 0, 1], 6, { head: 'button', washer: true });
});
/* chain guide under the arm */
add('chainGuide', 'guide', function (K) {
  K.plate([[176, 300], [190, 322], [186, 352], [160, 350], [112, 336], [92, 318], [96, 262], [108, 240], [150, 246], [170, 262]], -79, -84, 'guide', 'plastic', { bevel: 1.4, smooth: 2, holes: [[[120, 312], [158, 322], [158, 302], [122, 292]]] });
  K.plate([[176, 300], [190, 322], [186, 338], [160, 332], [112, 318], [96, 306], [96, 262], [108, 240], [150, 246], [170, 262]], -46, -51, 'guide', 'plastic', { bevel: 1.4, smooth: 2, holes: [[[120, 304], [158, 314], [158, 300], [122, 290]]] });
  K.box([78, 10, 30], [134, 246, -65], [0, 0, 0.12], 'guide', 'plastic', 3).box([72, 8, 30], [140, 304, -65], [0, 0, 0.16], 'guide', 'plastic', 3);
  K.tube([[150, 350, -84], [150, 350, -92]], 14, 'guide', 'plastic').bolt([110, 268, -84], [0, 0, -1], 5, { head: 'button' }).bolt([158, 280, -84], [0, 0, -1], 5, { head: 'button' });
});
/* contour lines laid on the shroud and side panel */
add('graphics', 'topo', function (K, ctx) {
  var ph = [ctx.rng() * 6, ctx.rng() * 6, ctx.rng() * 6], f = function (p) { return Math.sin(p[0] * 0.016 + ph[0]) + Math.sin(p[1] * 0.031 + p[0] * 0.007 + ph[1]) + 0.7 * Math.sin((p[0] - p[1]) * 0.027 + ph[2]); };
  [[shroudGrid({ n: function () { return K.n(6, 4); } }), 0.16, 1], [sideGrid({ n: function () { return K.n(6, 4); } }), 0.1, 1]].forEach(function (job) {
    var R = job[0], N = normals(R, RIGHT).N, S = [[], []], i, j, q, lo = Math.floor(R.length * job[1]);
    for (i = lo; i < R.length - 2; i++) for (j = 0; j < R[0].length - 1; j++) [[[i, j], [i, j + 1], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i + 1, j]]].forEach(function (t) {
      var P = t.map(function (c) { return R[c[0]][c[1]]; }), v = P.map(f), n = N[i][j];
      for (q = -9; q <= 9; q++) { var h = q * 0.27 + 0.05, e = []; [[0, 1], [1, 2], [2, 0]].forEach(function (g) { var a = v[g[0]] - h, b = v[g[1]] - h; if (a * b < 0) { var k = a / (a - b); e.push([0, 1, 2].map(function (c) { return lerp(P[g[0]][c], P[g[1]][c], k) + n[c] * 0.9; })); } });
        if (e.length === 2) { var d = unit(sub(e[1], e[0])), w = unit(cross(n, d)), z = q % 3 ? 0.7 : 1.3, A = [0, 1, 2].map(function (c) { return e[0][c] - w[c] * z; }), B = [0, 1, 2].map(function (c) { return e[1][c] - w[c] * z; }), C = [0, 1, 2].map(function (c) { return e[1][c] + w[c] * z; }), D = [0, 1, 2].map(function (c) { return e[0][c] + w[c] * z; });
          var o = dot(cross(sub(B, A), sub(D, A)), n) > 0 ? [A, B, C, A, C, D] : [A, C, B, A, D, C]; o.forEach(function (p) { S[q % 3 ? 1 : 0].push(p[0], p[1], p[2]); }); } }
    });
    S.forEach(function (s, k) { if (s.length) K.both(ctx.geoOf.soup(s, 60), k ? 'mark2' : 'mark', 'vinyl'); });
  });
});

/* ############################ ONLY ON THE EX ############################ */
/* ===================== REAR FENDER: longer tip, a holder tongue for the plate below it, and the flap behind the shock ===================== */
function stadium(cx, cy, l, w, a, n) { var o = [], r = w / 2, i; for (i = 0; i <= n; i++) { var t = -PI / 2 + PI * i / n; o.push([l / 2 - r + r * Math.cos(t), r * Math.sin(t)]); } for (i = 0; i <= n; i++) { t = PI / 2 + PI * i / n; o.push([-l / 2 + r + r * Math.cos(t), r * Math.sin(t)]); } return o.map(function (p) { return [cx + p[0] * Math.cos(a) - p[1] * Math.sin(a), cy + p[0] * Math.sin(a) + p[1] * Math.cos(a)]; }); }
add('rearFender', 'tail', function (K, ctx) {
  var st = [[80, 981, 955, 59], [56, 999, 950, 62], [32, 1021, 959, 66], [10, 1029, 967, 69], [-50, 1034, 982, 72], [-140, 1039, 1003, 66], [-205, 1042, 1018, 56], [-255, 1044.6, 1029, 42], [-292, 1046.4, 1038, 25], [-311, 1047.4, 1043, 11], [-318, 1047.6, 1045, 4]].map(function (s) {
    var t = s[1], b = s[2], w = s[3]; return [[s[0], b, -w], [s[0], lerp(b, t, 0.62), -w * 0.965], [s[0], t - (t - b) * 0.05, -w * 0.78], [s[0], t, -w * 0.5], [s[0], t + 0.5, 0], [s[0], t, w * 0.5], [s[0], t - (t - b) * 0.05, w * 0.78], [s[0], lerp(b, t, 0.62), w * 0.965], [s[0], b, w]]; });
  K.add(sheet(ctx, grid(st, K.n(5, 3), [[3], [2], [2], [3], [3], [2], [2], [3]]), { th: 3.2, out: UPW, crease: 24 }), 'fender', 'plastic');
  K.plates([[70, 962], [70, 976], [-60, 1026], [-150, 1031], [-60, 1012]], 24, 27, 'fender', 'plastic', { bevel: 0.5 });
  K.bolts([54, 971, 62], [0, 0, 1], 6, { head: 'button' });
  /* belly that grows out of the fender behind the light and thins into the plate tongue */
  var bl = [[-96, 1001, 1012, 60], [-150, 1000, 1010.5, 53], [-196, 997, 1008.5, 46], [-232, 990.5, 1006, 38], [-262, 981.5, 998, 33], [-292, 973, 986.5, 30.5], [-322, 965.4, 976, 29.5]];
  K.add(ctx.geoOf.loft(bl.map(function (s) { var x = s[0], b = s[1], t = s[2], w = s[3], k = [[-1, 0.62], [-0.93, 0.95], [-0.5, 1.02], [0, 1.04], [0.5, 1.02], [0.93, 0.95], [1, 0.62], [0.9, 0.2], [0.5, 0], [0, -0.06], [-0.5, 0], [-0.9, 0.2]]; return k.map(function (q) { return [x, lerp(b, t, q[1]), q[0] * w]; }); }), { steps: K.n(4, 2), crease: 40 }), 'holder', 'plastic');
  /* tongue with its three slots, tilted with the belly */
  var a = Math.atan2(976 - 958, -322 + 368), o = [], i, n = K.n(12, 7); for (i = 0; i <= n; i++) { var u = -PI / 2 + PI * i / n; o.push([24 + 26 * Math.cos(u), 29 * Math.sin(u)]); } o.push([-14, 29.5], [-14, -29.5]);
  var g = ctx.geoOf.plate(o, 6, { bevel: 2, holes: [stadium(33, 0, 13, 7, PI / 2, 5), stadium(6, 14, 13, 7, PI / 2, 5), stadium(6, -14, 13, 7, PI / 2, 5)] });
  g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(-Math.cos(a), -Math.sin(a), 0), new T.Vector3(0, 0, 1), new T.Vector3(-Math.sin(a), Math.cos(a), 0)).setPosition(-320, 971.5, 0)); K.add(g, 'holder', 'plastic');
  var fl = [[398, 677, 40], [383, 655, 50], [364, 615, 56], [354, 575, 58], [349, 531, 56]].map(function (s) { var w = s[2]; return [[s[0] - 16, s[1], -w], [s[0] - 3, s[1], -w * 0.72], [s[0], s[1], 0], [s[0] - 3, s[1], w * 0.72], [s[0] - 16, s[1], w]]; });
  K.add(sheet(ctx, grid(fl, K.n(4, 2), [[2], [3], [3], [2]]), { th: 3.4, out: function () { return [1, 0, 0]; }, crease: 40 }), 'flap', 'rubber');
  K.tubes([[396, 671, 36], [417, 759, 50]], 8, 'flap', 'plastic'); K.bolts([396, 669, 22], [1, -0.3, 0], 5, { head: 'button' });
});
/* ===================== TAIL LIGHT: a red crescent wrapped round under the tip; the turn signals sit inside it ===================== */
add('taillight', 'crescent', function (K, ctx) {
  function ring(s, e) { var w = s[1] + e, b = s[2] - e * 0.4, t = s[3] + e * 0.4; return [[s[0], b, -w * 0.9], [s[0], (b + t) / 2, -w], [s[0], t, -w * 0.94], [s[0], t, 0], [s[0], t, w * 0.94], [s[0], (b + t) / 2, w], [s[0], b, w * 0.9], [s[0], b, 0]]; }
  var L = [[-178, 55, 1012.6, 1015], [-205, 51.5, 1009.6, 1019], [-232, 45, 1009.6, 1024], [-256, 36.5, 1012.5, 1029.4], [-276, 26, 1018, 1034], [-290, 13, 1024, 1037.4], [-296, 3, 1029.4, 1037]];
  K.add(ctx.geoOf.loft(L.map(function (s) { return ring(s, 0); }), { steps: K.n(5, 3), crease: 50 }), 'lens', 'lamp');
  /* dark seat the lens is bedded in */
  K.add(ctx.geoOf.loft([[-168, 54, 1009, 1017], [-205, 49, 1006.4, 1022.5], [-240, 40, 1003.6, 1027], [-264, 28, 1000, 1032]].map(function (s) { return ring(s, 0); }), { steps: K.n(3, 2), crease: 50 }), 'housing', 'plastic');
  /* bright line through the middle of it */
  K.add(ctx.geoOf.loft(L.slice(0, 6).map(function (q) { var m = (q[2] + q[3]) / 2 + 0.6; return ring([q[0] - 1, q[1] + 0.7, m - 1.3, m + 1.3], 0); }), { steps: K.n(5, 3), crease: 50 }), 'leds', 'lamp');
});
/* ===================== FRONT PLATE: white shield that bulges forward round the headlight ===================== */
var FACE = [[1000, 1248.5], [1030, 1240], [1062, 1226], [1100, 1207], [1140, 1183], [1180, 1153], [1212, 1124], [1240, 1096]];
function faceAt(y, z, out) { var s = faceSlope(y), k = Math.abs(z) / 118; return [tab(FACE, y) - 4 * smooth(k * 4) - 26 * k * k + s[0] * (out || 0), y - 3 * k + s[1] * (out || 0), z]; }
function faceSlope(y) { var a = tab(FACE, y - 14), b = tab(FACE, y + 14), l = Math.hypot(28, b - a); return [28 / l, (a - b) / l]; }
add('numberPlate', 'plate', function (K, ctx) {
  var W = [[1000, 57], [1012, 59], [1030, 65], [1092, 113], [1104, 118], [1120, 117.5], [1226, 100], [1236, 95], [1240, 88]], R = [], ys = [1240, 1236, 1226], y;
  for (y = 1226 - K.n(12, 22); y > 1124; y -= K.n(12, 22)) ys.push(y); ys.push(1120, 1112, 1104, 1098, 1092); for (y = 1092 - K.n(12, 20); y > 1034; y -= K.n(12, 20)) ys.push(y); ys.push(1030, 1020, 1012, 1000);
  ys.forEach(function (q) { var w = tab(W, q); R.push(curve([-1, -0.72, -0.36, 0, 0.36, 0.72, 1].map(function (u) { return faceAt(q, u * w); }), K.n(4, 2))); });
  K.add(sheet(ctx, R, { th: 3, out: function () { return [1, 0.4, 0]; }, crease: 34 }), 'plate', 'plastic');
  /* sides turned back beside the lamp: the lower half reads as one shell */
  var side = [1106, 1090, 1070, 1050, 1030, 1012, 1002].map(function (q) { var w = tab(W, q), p = faceAt(q, w), k = smooth((1108 - q) / 30); return [[p[0] - 0.5, p[1], p[2] - 0.6], [p[0] - 12 * k, p[1] - 2, p[2] - 0.5], [p[0] - 30 * k, p[1] - 5 * k, p[2] - 4 * k]]; });
  K.both(sheet(ctx, grid(side, K.n(3, 2), [[2], [2]]), { th: 2.4, out: RIGHT, crease: 40 }), 'plate', 'plastic');
  K.tubes([[1080, 1187, 46], [tab(FACE, 1196) - 9, 1194, 46]], 11, 'mount', 'plastic').tubes([[1178, 1004, 20], [tab(FACE, 1012) - 5, 1010, 20]], 10, 'mount', 'plastic');
  [46].forEach(function (z) { var p = faceAt(1194, z, 1.4), s = faceSlope(1194); K.bolts([p[0] - 0.6, p[1], z], [s[0], s[1], 0], 5, { head: 'button', washer: true }); });
});
/* ===================== HEADLIGHT: one tall rounded lens in the plate; reflectors on top, a bright bar of light below. The front turn signals are inside it. ===================== */
add('headlight', 'slot', function (K, ctx) {
  var Y0 = 1014, Y1 = 1130, n = K.n(16, 9), m = K.n(8, 5);
  function shell(grow, lift, y0, y1, dome) { var R = [], a = Y0 - grow, b = Y1 + grow, r = 25 + grow, i, j; for (i = 0; i <= n; i++) { var y = lerp(b, a, (1 - Math.cos(PI * i / n)) / 2), e = Math.min(b - y, y - a), w = e >= r ? r : Math.sqrt(Math.max(0, r * r - (r - e) * (r - e))), row = []; w = Math.max(w, 0.5); for (j = 0; j <= m; j++) { var z = lerp(-w, w, j / m), q = z / r; row.push(faceAt(y, z, lift + (dome || 0) * (1 - q * q) * Math.min(1, e / r))); } R.push(row); } return R; }
  var out = function () { return [1, 0.3, 0]; };
  K.add(sheet(ctx, shell(3.4, 2.1, 0, 0), { th: 7, out: out, crease: 40 }), 'housing', 'plastic').add(sheet(ctx, shell(0, 3.2, 0, 0, 1.8), { th: 1.2, out: out, crease: 60 }), 'glass', 'glass');
  /* lit part, seen through the lens */
  function patch(y0, y1, w, lift, zone, kind) { var R = [], i, j, k = K.n(8, 5); for (i = 0; i <= k; i++) { var row = []; for (j = 0; j <= 4; j++) row.push(faceAt(lerp(y1, y0, i / k), lerp(-w, w, j / 4), lift)); R.push(row); } K.add(sheet(ctx, R, { th: 0.8, out: out, crease: 50 }), zone, kind); }
  patch(1030, 1082, 17, 2.9, 'lamp', 'lamp');
  [[1092, -11], [1092, 11], [1112, -8.5], [1112, 8.5]].forEach(function (q) { var p = faceAt(q[0], q[1], 2.2), s = faceSlope(q[0]); K.lathe([[0, 0], [7.6, 0], [7.6, 0.5], [6, 0.8], [2.6, 0.5], [2.6, 0.9], [0, 0.9]], [s[0], s[1], 0], p, 'reflector', 'steel').lathe([[0, 0.8], [2.4, 0.8], [2.4, 1.2], [0, 1.2]], [s[0], s[1], 0], p, 'lamp', 'lamp'); });
  /* lamp body behind the plate */
  K.add(ctx.geoOf.loft([1122, 1096, 1064, 1032, 1014].map(function (y, i) { var x = tab(FACE, y) - 7, d = [12, 22, 27, 24, 14][i], w = [18, 26, 28, 26, 18][i]; return [[x, y, -w], [x, y, w], [x - d * 0.7, y - d * 0.35, w * 0.9], [x - d, y - d * 0.5, w * 0.5], [x - d, y - d * 0.5, -w * 0.5], [x - d * 0.7, y - d * 0.35, -w * 0.9]]; }), { steps: K.n(3, 2), crease: 40 }), 'housing', 'plastic');
});
/* ===================== KICKSTAND: long silver leg on the left, folded up beside the wheel; a strap holds it to the fender ===================== */
add('kickstand', 'leg', function (K, ctx) {
  var a = ctx.P.kickstandPivot, f = ctx.P.kickstandFoot, d = unit(sub(f, a)), L = Math.hypot(f[0] - a[0], f[1] - a[1], f[2] - a[2]), n = unit([-d[1], d[0], 0]);
  function at(s, u, w) { return [a[0] + d[0] * s + n[0] * (u || 0), a[1] + d[1] * s + n[1] * (u || 0), a[2] + d[2] * s + (w || 0)]; }
  /* bracket on the foot of the left upright, pivot bolt */
  K.plate([[548, 440], [530, 436], [498, 420], [496, 404], [510, 396], [540, 404], [560, 416]], -118, -125, 'bracket', 'alloy', { bevel: 1.6, smooth: 2 });
  K.lathe([[0, -8], [13, -8], [13, 8], [0, 8]], 'z', [a[0], a[1], a[2] - 3], 'stand').bolt([a[0], a[1], a[2] - 11], [0, 0, -1], 9, { head: 'button' }).bolt([540, 420, -125], [0, 0, -1], 7, { head: 'flange' });
  /* flat-sided leg with a groove down it, a little deeper at the pivot */
  K.tube([at(6), at(L * 0.5), at(L - 16)], 20, 'stand', 'alloy', { rect: [23, 14, 5], up: n });
  K.tube([at(40, 0, -6.6), at(L - 60, 0, -6.6)], 6, 'stand', 'alloy', { rect: [7, 2.4, 1], up: n });
  /* wide foot */
  K.add(ctx.geoOf.loft([[L - 22, 9, 8], [L - 8, 14, 12], [L + 2, 23, 19], [L + 9, 24, 20], [L + 12, 21, 17]].map(function (s) { var o = [], q = K.n(16, 10); for (var i = 0; i < q; i++) { var t = i / q * 2 * PI; o.push(at(s[0], Math.cos(t) * s[1], Math.sin(t) * s[2])); } return o; }), { steps: K.n(3, 2), crease: 40 }), 'stand', 'alloy');
  /* return springs beside the pivot */
  var p = [], i, N = 13, m = N * K.n(12, 8), s0 = [530, 432, -131]; for (i = 0; i <= m; i++) { var t = i / m, c = at(lerp(0, 74, t), 0, 0), g = [lerp(s0[0], c[0], t), lerp(s0[1], c[1] + 15, t), lerp(s0[2], c[2] - 6, t)], w = t * N * 2 * PI; p.push([g[0] + n[0] * 4.6 * Math.cos(w), g[1] + n[1] * 4.6 * Math.cos(w), g[2] + 4.6 * Math.sin(w)]); }
  K.tube(p, 1.9, 'spring', 'steel', { spline: true, step: 40, segs: 5 });
  /* rubber strap: button under the side panel, loop round the leg */
  var q0 = at(L - 34, 0, 0); K.tube([[q0[0] - n[0] * 13, q0[1] - n[1] * 13, q0[2] + 4], [q0[0] + n[0] * 13, q0[1] + n[1] * 13, q0[2] + 7], [262, 748, -104], [282, 772, -80]], 6, 'strap', 'rubber', { rect: [10, 3.4, 1.4], bend: 14, up: d });
});
/* ===================== CHAIN GUARD: black, over the top run of the chain ===================== */
add('chainGuard', 'cover', function (K) {
  var o = [[428, 541], [380, 541], [250, 527], [110, 510], [28, 494], [-6, 481], [-8, 473], [18, 468], [80, 474], [170, 481], [262, 494], [330, 508], [428, 528]];
  K.plate(o, -95.5, -99.5, 'guard', 'plastic', { bevel: 1.6, smooth: 2, holes: [[[300, 522], [300, 513], [214, 499], [214, 511]], [[196, 508], [196, 496], [112, 486], [104, 496]]] });
  /* turned-in top */
  K.add(sheet(ctx0(K), [[424, 541], [380, 541], [250, 527], [110, 510], [28, 494], [0, 484]].map(function (p) { return [[p[0], p[1] - 0.5, -97], [p[0], p[1] + 2, -89], [p[0], p[1] + 1.5, p[0] > 300 ? -58 : -78]]; }), { th: 3, out: UPW, crease: 50 }), 'guard', 'plastic');
  [[400, 535], [252, 508]].forEach(function (p) { K.tube([[p[0], p[1] - 1, -97], [p[0], p[1] - 1, -103]], 13, 'guard', 'plastic').bolt([p[0], p[1] - 1, -103], [0, 0, -1], 6, { head: 'button' }); });
  /* feet down to the arm */
  K.plate([[414, 540], [386, 540], [378, 508], [384, 496], [412, 500], [420, 512]], -98, -103, 'guard', 'plastic', { bevel: 1 });
});
function ctx0(K) { return K.ctx; }
/* ===================== DISC GUARDS sold with this bike ===================== */
/* silver shark fin under the rear axle */
add('rearDiscGuard', 'fin', function (K, ctx) {
  var a = ctx.P.rearAxle, x = a[0], y = a[1];
  K.plate([[x + 14, y - 22], [x + 62, y - 14], [x + 122, y - 6], [x + 126, y - 30], [x + 116, y - 58], [x + 94, y - 84], [x + 62, y - 104], [x + 26, y - 113], [x - 2, y - 112], [x - 14, y - 106], [x + 8, y - 97], [x + 24, y - 80], [x + 26, y - 56]], 65, 73, 'fin', 'alloy', { bevel: 2.6, smooth: 2, holes: [[[x + 42, y - 32], [x + 70, y - 27], [x + 62, y - 62], [x + 44, y - 84], [x + 42, y - 60]].reverse(), [[x + 82, y - 26], [x + 108, y - 24], [x + 100, y - 52], [x + 80, y - 74], [x + 62, y - 86], [x + 76, y - 58]].reverse()] });
  K.box([60, 14, 24], [x + 62, y - 14, 80], [0, 0, 0.2], 'fin', 'alloy', 3).bolt([x + 40, y - 20, 73], [0, 0, 1], 6, { head: 'button' }).bolt([x + 104, y - 14, 73], [0, 0, 1], 6, { head: 'button' });
});
/* black drilled cover over the front disc, open where the caliper sits */
add('frontDiscGuard', 'drilled', function (K, ctx) {
  var a = ctx.P.frontAxle, o = [], i, h = [], n = K.n(48, 26), A0 = -146, A1 = 92; function pt(r, t) { t *= PI / 180; return [a[0] + r * Math.cos(t), a[1] + r * Math.sin(t)]; }
  for (i = 0; i <= n; i++) o.push(pt(140, lerp(A0, A1, i / n))); for (i = 0; i <= n / 2; i++) o.push(pt(36, lerp(A1, A0, i / n * 2)));
  for (i = 0; i < 26; i++) { var t = lerp(A0 + 9, A1 - 9, i / 25); h.push({ at: pt(118, t), r: 4.6 }); if (!K.lite) h.push({ at: pt(103, t + 2.6), r: 3.8 }); if (i % 2 === 0) h.push({ at: pt(86, t), r: 4.2 }); }
  K.plate(o, -72, -75, 'cover', 'plastic', { bevel: 0.8, holes: h, segs: 8 });
  K.lathe([[136, 0], [140, 0], [140, 12], [136, 12]], 'z', [a[0], a[1], -75], 'cover', 'plastic', { closed: true, start: (A0) * PI / 180, arc: (A1 - A0) * PI / 180 });
  K.G.children.forEach(function (c) { c.userData.steer = true; c.userData.spin = false; });
});
/* ===================== SWITCH POD: silver rosette of six buttons round a red one ===================== */
add('mapSwitch', 'pod', function (K, ctx) {
  var B = window.BikeFront.barLine(ctx), q = barAt(ctx, -(B.gripIn - 30)), c = q.p, r = B.r, d = unit([-0.5, 0.86, 0]), e = [d[1], -d[0], 0];
  K.lathe([[r - 0.3, -11], [r + 5, -11], [r + 6.5, -9], [r + 6.5, 9], [r + 5, 11], [r - 0.3, 11]], q.t, c, 'housing', 'plastic');
  var o = [c[0] + d[0] * (r + 3), c[1] + d[1] * (r + 3), c[2]], at = function (h, u, w) { return [o[0] + d[0] * h + e[0] * u, o[1] + d[1] * h + e[1] * u, o[2] + w]; };
  K.lathe([[0, 0], [22, 0], [24.5, 3], [24.5, 9], [22.5, 11], [0, 11]], d, o, 'housing', 'plastic').lathe([[0, 0], [19, 0], [19, 3], [17.4, 4.4], [0, 4.4]], d, at(10.6, 0, 0), 'keys', 'alloy');
  for (var i = 0; i < 6; i++) { var a = i * PI / 3; K.lathe([[0, 0], [7.2, 0], [7.2, 3], [5.4, 4.6], [0, 5]], d, at(11.6, 14.6 * Math.cos(a), 14.6 * Math.sin(a)), 'keys', 'alloy'); }
  K.lathe([[0, 0], [5.4, 0], [5.4, 2], [4.4, 2.8], [0, 2.8]], d, at(14.8, 0, 0), 'button', 'plastic');
  K.bolt([c[0] - d[0] * (r + 6), c[1] - d[1] * (r + 6), c[2]], [-d[0], -d[1], 0], 4, { head: 'socket' });
  K.tube([at(4, 20, 4), at(-6, 30, 18), at(-22, 28, 60), at(-30, 20, 110)], 4.5, 'housing', 'rubber', { spline: true, segs: 7 });
});
})();
