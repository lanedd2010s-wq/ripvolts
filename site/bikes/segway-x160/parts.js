/* Segway Dirt eBike X160: the shapes only this bike has. Families are "segway-x160:<name>".
   Small brother of the X260 and made of the same shapes. They are drawn here in X260 millimetres and set on this bike by place(): size K about the swingarm pivot,
   K taken from the side photo at the published 1250 wheelbase. bend() leads the arm, chain guard and hugger down to this bike's lower, further rear axle.
   Its own: conventional fork in one clamp, bare steering head with a stem, no lamp, no front plate.
   Chain, chain guard and battery lock on the RIGHT (+z); both discs and the stand on the LEFT (-z). */
(function () {
"use strict";
var T = window.THREE, BP = window.BikeParts, PI = Math.PI, ID = "segway-x160:", SIDES = [1, -1];
function lite(c) { return !!(c.light || c.quality === "light"); }
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function V(x, y, z) { return new T.Vector3(x, y, z || 0); }
function ext(a, b) { return Object.assign({}, a, b); }
/* table [[x, y]...] rising in x */
function tab(L, x) { if (x <= L[0][0]) return L[0][1]; for (var i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; }
var K = 0.9457, PV = [459, 432], QV = [473, 419];          // X260 pivot and this bike's pivot
var REAL = { fork: 1, tripleClamps: 1, risers: 1, rearDiscGuard: 1 }, BENT = { swingarm: 1, axleBlocks: 1, chainGuard: 1, rearFender: 1, graphics: 1 };
function back(q) { return [PV[0] + (q[0] - QV[0]) / K, PV[1] + (q[1] - QV[1]) / K].concat(q.slice(2)); }
var OWN = null;
/* this bike's points in X260 millimetres, for shapes that read them */
function drawCtx(ctx) {
  if (!OWN || OWN.from !== ctx.geo) {
    var g = Object.assign({}, ctx.geo), P = {}, S = Object.assign({}, ctx.geo.sizes), k; for (k in ctx.geo.points) P[k] = back(ctx.geo.points[k]);
    ["seatLen", "headTubeLen", "shockLen", "steerToForkOffset", "jackPulleyDia", "rearTireOD", "frontTireOD", "discRear", "discFront"].forEach(function (n) { if (S[n]) S[n] /= K; }); S.controllerBox = [40, 235, 110]; S.rearLightBox = [16, 40, 75];
    g.points = P; g.sizes = S; g.swingarmPlates = []; OWN = { from: ctx.geo, geo: g };
  }
  var c = Object.create(ctx), p = OWN.geo.points; c.geo = OWN.geo; c.P = p; c.S = OWN.geo.sizes; c.head = { origin: V(p.headBottom[0], p.headBottom[1], 0), dir: V(p.headTop[0] - p.headBottom[0], p.headTop[1] - p.headBottom[1], 0).normalize() }; return c;
}
function bend(g, A) {
  var dx = A[0], dy = A[1] - 309, v = V(0, 0, 0); g.updateMatrixWorld(true);
  function mv(v) { var t = clamp((300 - v.x) / 300, 0, 1); v.x += dx * t; v.y += dy * t; return v; }
  var L = []; g.traverse(function (o) { if (o !== g && (o.isMesh || o.userData.bolt)) L.push(o); });
  L.forEach(function (o) {
    if (o.userData.bolt || o.isInstancedMesh) { v.setFromMatrixPosition(o.matrixWorld); var q = v.clone(); mv(q); if (o.parent === g) o.position.add(q.sub(v)); return; }
    var m = o.geometry.clone().applyMatrix4(o.matrixWorld), a = m.attributes.position, i; for (i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); mv(v); a.setXYZ(i, v.x, v.y, v.z); }
    m.boundingBox = m.boundingSphere = null; o.geometry = m; o.position.set(0, 0, 0); o.quaternion.set(0, 0, 0, 1); o.scale.set(1, 1, 1); o.updateMatrix(); if (o.parent !== g) g.add(o);
  });
}
function add(slot, name, build) {
  BP.add(slot, ID + name, function (ctx, params) {
    var g = new T.Group(), put = function () { for (var i = 0; i < arguments.length; i++) if (arguments[i]) g.add(arguments[i]); };
    if (REAL[slot]) { build(ctx, put, params || {}, g); return g; }
    var c = drawCtx(ctx); build(c, put, params || {}, g); if (BENT[slot]) bend(g, c.P.rearAxle);
    g.scale.set(K, K, 1); g.position.set(QV[0] - K * PV[0], QV[1] - K * PV[1], 0); var out = new T.Group(); out.userData = Object.assign({}, g.userData); out.add(g); return out;
  });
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
function panel(ctx, name) { return (ctx.geo.bodyPanels || []).filter(function (q) { return q.name === name; })[0].sidePts.map(function (q) { return q.slice(); }); }

/* ===================================================================== shared positions */
var MC = [578, 378];                               // motor
var UA = [[862, 890], [800, 852], [745, 821], [699, 794], [646, 758], [618, 731], [600, 699], [556, 622], [522, 558], [498, 513], [474, 468]];
var UB = [[851, 806], [778, 772], [738, 751], [699, 729], [672, 701], [658, 668], [647, 636], [611, 571], [575, 512], [556, 473], [538, 437]];
var UZ = { i: [24, 50, 55, 56, 56, 56, 56, 56, 56, 56, 58], o: [47, 70, 78, 80, 80, 80, 80, 80, 80, 80, 80] };
var FA = clear([[908, 790], [866, 746], [846, 711], [827, 694], [819, 656], [798, 596], [782, 536], [755, 487], [723, 462], [689, 453], [622, 439], [576, 448], [545, 430], [515, 404]], MC, 70);
var FB = [[850, 806], [802, 783], [779, 748], [774, 705], [769, 665], [757, 600], [739, 543], [716, 507], [696, 491], [672, 487], [622, 477], [574, 466], [532, 450], [500, 430]];
var FZ = { i: [22, 30, 42, 50, 55, 56, 56, 56, 56, 56, 56, 56, 57, 58], o: [44, 53, 65, 74, 79, 80, 80, 80, 80, 80, 80, 80, 80, 80] };
/* point on the outer face of a frame bar: u 0..1 along, v 0..1 across, lift off the face */
function faceOf(A, B, Z, s, lift) {
  var Q = cr(A.map(function (a, i) { return [a[0], a[1], B[i][0], B[i][1], Z.o[i]]; }), 6), n = Q.length - 1, L = [0], i;
  for (i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot((Q[i][0] + Q[i][2] - Q[i - 1][0] - Q[i - 1][2]) / 2, (Q[i][1] + Q[i][3] - Q[i - 1][1] - Q[i - 1][3]) / 2));
  function f(d, v, up) { d = clamp(d, 0, L[n]); for (var i = 1; i < n && L[i] < d; i++); var t = (d - L[i - 1]) / (L[i] - L[i - 1]), a = Q[i - 1], b = Q[i]; return [lerp(lerp(a[0], b[0], t), lerp(a[2], b[2], t), v), lerp(lerp(a[1], b[1], t), lerp(a[3], b[3], t), v), s * (lerp(a[4], b[4], t) + lift + (up || 0))]; }
  f.len = L[n]; return f;
}
var ARM_ZI = [[-60, 62.8], [500, 62.8]], ARM_ZO = [[-60, 83], [372, 83], [430, 72], [500, 72]];
function armPlate(ctx) { return (ctx.geo.swingarmPlates || [])[0] || { sidePts: [[460, 459], [441, 463], [401, 475], [331, 507], [308, 518], [292, 515], [264, 497], [153, 427], [63, 373], [34, 353], [-34, 326], [-38, 295], [34, 292], [103, 320], [192, 358], [292, 390], [401, 428], [441, 427], [458, 417], [480, 437]], holes: [[[207, 406], [242, 432], [272, 444], [326, 441], [287, 413], [237, 392]]] }; }
var DROP = 10 * PI / 180;                          // the dropout slopes about 10 degrees
function drop(a, h) { return [a * Math.cos(DROP) - h * Math.sin(DROP), 309 + a * Math.sin(DROP) + h * Math.cos(DROP)]; }
var BRIDGE = [300, 480], SHTUBE = [607, 656];
var PIV = [459, 432];
/* the seat's underside, for rails and tail */
function seatLow(x) { return tab([[112, 884], [120, 874], [150, 856], [200, 830], [360, 769], [400, 758], [440, 755], [470, 757], [492, 766], [512, 785]], x); }

/* ===================================================================== FRAME: two flat forged bars a side */
add("frame", "forged", function (ctx, put) {
  var F = { zone: "frame" }, L = lite(ctx), P = ctx.P, hb = P.headBottom, ht = P.headTop, len = Math.hypot(ht[0] - hb[0], ht[1] - hb[1]);
  put(ctx.lathe([[20, 0], [29, 0], [30, 1.5], [30, 13], [27, 18], [27, len - 18], [30, len - 13], [30, len - 1.5], [29, len], [20, len]], ext(F, { axis: ctx.head.dir, at: hb, closed: true, segs: 40 })));
  [[-6, 6], [len, 6]].forEach(function (q) { put(ctx.lathe([[19, 0], [27, 0], [28.5, 1.5], [28.5, 4.5], [27, 6], [19, 6]], { axis: ctx.head.dir, at: ctx.head.origin.clone().addScaledVector(ctx.head.dir, q[0]), closed: true, zone: "bare", kind: "steel", segs: 36 })); });
  /* hollow neck blending the head tube into both bars */
  var NK = [[[899, 914], [944, 806], 25], [[884, 908], [922, 797], 33], [[871, 891], [893, 791], 42], [[861, 879], [862, 798], 46], [[849, 868], [846, 806], 46]];
  put(ctx.loft(cr(NK.map(function (n) { return [n[0][0], n[0][1], n[1][0], n[1][1], n[2]]; }), L ? 2 : 4).map(function (p) {
    var R = [], h = Math.hypot(p[2] - p[0], p[3] - p[1]) / 2, ex = (p[2] - p[0]) / h / 2, ey = (p[3] - p[1]) / h / 2, r = 13, q = L ? 2 : 4;
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (c, i) { for (var j = 0; j <= q; j++) { var t = (i + j / q) * PI / 2, u = c[0] * (h - r) + Math.cos(t) * r, v = c[1] * (p[4] - r) + Math.sin(t) * r; R.push([(p[0] + p[2]) / 2 + ex * u, (p[1] + p[3]) / 2 + ey * u, v]); } });
    return R;
  }), ext(F, { steps: 1, crease: 45 })));
  put(ctx.box([3, 44, 58], { r: 1, at: [846, 838, 0], zone: "hollow", kind: "black" }));        // the opening at the back of the neck
  SIDES.forEach(function (s) {
    put(bar(ctx, UA, UB, UZ.i, UZ.o, s, F), bar(ctx, FA, FB, FZ.i, FZ.o, s, F));
    /* pressed line that crosses the upper bar */
    put(ctx.plate([[519, 547], [582, 537], [583, 540], [520, 550]], 0.6, { z: s * 80.1, bevel: 0, zone: "hollow", kind: "black" }));
    /* pivot plate: thin where the arm swings behind it, full depth below */
    var pp = clear([[474, 468], [448, 456], [437, 436], [445, 418], [434, 404], [450, 386], [462, 358], [480, 330], [496, 309], [500, 291], [515, 286], [558, 286], [563, 303], [546, 311], [528, 343], [517, 370], [519, 400], [536, 424], [552, 440], [540, 456], [505, 470]], MC, 70);
    put(flat(ctx, cr(pp, L ? 2 : 4, true), 73.5, 82, s, ext(F, { bevel: 3, holes: [{ at: PIV, r: 9 }] })));
    var low = clear([[452, 385], [464, 357], [482, 330], [498, 309], [502, 293], [516, 288], [556, 288], [560, 302], [544, 312], [526, 344], [510, 372], [508, 385]], MC, 71);
    put(flat(ctx, round(low, 6, 2), 50, 75, s, ext(F, { bevel: 2.5 })));
    /* deep opening between the bars, and the slotted adjuster plate below it */
    put(flat(ctx, round([[498, 443], [540, 445], [515, 411], [487, 413]], 6, 3), 81.4, 82.3, s, { zone: "hollow", kind: "black", bevel: 0 }), ctx.tube(round([[498, 443], [540, 445], [515, 411], [487, 413]], 6, 3).map(function (q) { return [q[0], q[1], s * 82]; }), 2.4, ext(F, { closed: true, segs: 6 })));
    put(flat(ctx, hull([[495, 352, 7.5], [510, 330, 7.5]]), 81.6, 83, s, { zone: "hollow", kind: "black", bevel: 0.4 }));
    /* bosses that carry the pivot bolt */
    put(ring(ctx, PIV[0], PIV[1], s > 0 ? 72.4 : -76, s > 0 ? 76 : -72.4, 9, 20, F), ring(ctx, PIV[0], PIV[1], s > 0 ? 81.6 : -84, s > 0 ? 84 : -81.6, 9, 19, F));
    /* sunken ledge the battery stands on */
    put(flat(ctx, round([[556, 500], [556, 466], [575, 462], [649, 480], [698, 489], [704, 494], [619, 495]], 7, 3), 44, 60, s, ext(F, { bevel: 2 })));
    put(ctx.bolt([571, 484, s * 60], [0, 0, s], 7, { head: "button", washer: true }));
    /* lugs: linkage, shock, seat frame */
    put(flat(ctx, hull([[486, 523, 13], [522, 520, 17]]), 47, 57.5, s, ext(F, { bevel: 2, holes: [{ at: [486, 523], r: 5.2 }] })));
    put(flat(ctx, hull([[597, 719, 11], [628, 709, 15]]), 48, 58, s, ext(F, { bevel: 1.5, holes: [{ at: [597, 719], r: 4.2 }] })));
    put(flat(ctx, hull([[531, 604, 11], [566, 600, 15]]), 48, 58, s, ext(F, { bevel: 1.5, holes: [{ at: [531, 604], r: 4.2 }] })));
    var a = P.shockTop; put(flat(ctx, hull([[a[0], a[1], 14], [SHTUBE[0], SHTUBE[1], 15]]), 16.8, 23.5, s, ext(F, { bevel: 1.2, holes: [{ at: [a[0], a[1]], r: 5.2 }] })));
    put(ctx.weld([SHTUBE[0], SHTUBE[1], s * 24.2], [0, 0, 1], 25, F));
    /* black bracket behind the pivot plate for the peg; on the left it runs on to the stand */
    put(flat(ctx, round([[414, 303, 6], [468, 303, 8], [484, 318, 6], [478, 344, 8], [466, 350, 8], [414, 348, 6]], 6, 3), 78, 84, s, { zone: "bracket", bevel: 1 }));
    put(flat(ctx, round(s < 0 ? [[372, 312, 12], [384, 307, 10], [470, 306, 6], [500, 312, 4], [486, 340, 6], [400, 340, 10], [374, 336, 12]] : [[430, 306, 6], [500, 310, 4], [486, 340, 6], [430, 340, 6]], 8, 3), 73, 79.5, s, { zone: "bracket", bevel: 1 }));
  });
  /* cross pieces: shock mount, floor under the battery, bottom tie */
  put(ctx.cyl([SHTUBE[0], SHTUBE[1], -58], [SHTUBE[0], SHTUBE[1], 58], 25, F));
  put(ctx.cyl([535, 298, -56], [535, 298, 56], 14, F));
  put(ctx.box([92, 6, 92], { r: 2, at: [634, 484, 0], rot: [0, 0, 0.2], zone: "frame" }));
  put(ctx.cyl([486, 523, -48], [486, 523, -38.6], 17, F), ctx.cyl([486, 523, 38.6], [486, 523, 48], 17, F));
});

/* ===================================================================== SUBFRAME: Y arm each side, thin seat rails */
add("subframe", "yarm", function (ctx, put, p) {
  var S = { zone: "subframe" }, L = lite(ctx), up = p.raise || 0;
  var Y = [[608, 726], [597, 708], [560, 725], [530, 741], [480, 749], [453, 746], [450, 734], [480, 685], [538, 620], [546, 604], [534, 592], [521, 596], [441, 680], [357, 764], [361, 773], [376, 773], [431, 757], [465, 764], [498, 775], [518, 771], [545, 757], [597, 738]];
  var R = [[482, 748, 46], [462, 744, 46], [440, 742, 46], [400, 745, 46], [365, 753, 46], [335, 762, 45], [200, 811, 41], [150, 833, 37], [116, 849, 33]].map(function (q) { return [q[0], q[1] + up * 0, q[2]]; });
  SIDES.forEach(function (s) {
    put(flat(ctx, cr(Y, L ? 2 : 4, true), 58.5, 72, s, ext(S, { bevel: 4, crease: 55, holes: [{ at: [597, 719], r: 4.3 }, { at: [531, 604], r: 4.3 }] })));
    put(ctx.tube(mz(R, s), 1, ext(S, { spline: true, rect: [14, 13, 4], up: [0, 1, 0], step: L ? 40 : 18 })));
    [[378, 754], [470, 750]].forEach(function (q) { put(ctx.cyl([q[0], q[1], s * 48], [q[0], q[1], s * 60], 13, S), ctx.bolt([q[0], q[1], s * 72], [0, 0, s], 6, { head: "button" })); });
    put(ctx.box([5, 13, 12], { r: 2, at: [114, 850, s * 33], rot: [0, 0, -0.45], zone: "plugs", kind: "rubber" }));
    [250, 420].forEach(function (x) { put(ctx.box([22, 5, 13], { r: 1.5, at: [x, seatLow(x) - 5.5, s * 45], rot: [0, 0, x < 360 ? -0.37 : 0], zone: "plugs", kind: "rubber" })); });
  });
  put(ctx.cyl([458, 743, -45], [458, 743, 45], 13, S), ctx.cyl([335, 762, -44], [335, 762, 44], 13, S), ctx.cyl([152, 832, -36], [152, 832, 36], 12, S));
});
/* seat riser kit: drilled alloy plates and spacers under the seat edge, on the stock arms */
add("subframe", "riser", function (ctx, put, p) {
  put(BP.get("subframe", ID + "yarm")(ctx, p));
  SIDES.forEach(function (s) {
    var O = [[366, 768], [372, 778], [430, 765], [470, 768], [496, 780], [512, 778], [508, 768], [470, 749], [430, 751]], H = [392, 416, 444, 472].map(function (x) { return { at: [x, tab([[392, 767], [416, 762], [444, 759], [472, 760]], x)], r: 3.6 }; });
    put(flat(ctx, round(O, 5, 3), 72.4, 78, s, { zone: "riser", kind: "alloy", bevel: 1, holes: H }));
    [[378, 770], [494, 773]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 78], [0, 0, s], 6, { head: "button", washer: true })); });
  });
});

/* ===================================================================== SWINGARM: bent, with one long window */
add("swingarm", "boomerang", function (ctx, put) {
  var A = { zone: "arm" }, L = lite(ctx), pl = armPlate(ctx), k = L ? 2 : 5;
  var zi = function (x) { return tab(ARM_ZI, x); }, zo = function (x) { return tab(ARM_ZO, x); };
  /* round eye at the pivot added to the measured outline */
  var O = [[401, 475], [331, 507], [308, 517], [290, 514], [264, 497], [153, 427], [63, 374], [34, 353], [0, 338], [-30, 328], [-39, 320], [-41, 300], [-34, 292], [0, 289], [34, 293], [103, 320], [192, 358], [292, 390], [401, 426], [430, 420]];
  var eye = []; for (var i = 0; i <= 12; i++) { var a = lerp(-2.1, 2.2, i / 12); eye.push([PIV[0] + 25 * Math.cos(a), PIV[1] + 25 * Math.sin(a)]); }
  var out = cr(O, k).concat(eye), W = cr([[190, 389], [210, 405], [242, 428], [274, 441], [312, 442.5], [324, 435], [287, 411.5], [237, 390.5], [205, 380], [190, 380]], k, true);
  var sl = round([drop(-19, 8), drop(-19, -8), drop(19, -8), drop(19, 8)], 7.9, 4);
  SIDES.forEach(function (s) {
    put(warp(ctx, out, zi, zo, s, ext(A, { bevel: L ? 0.12 : 0.2, holes: [W, sl, { at: PIV, r: 13.5 }] })));
    /* raised lip along the outline: a forged arm, not a flat cut plate */
    var face = out.filter(function (q, i) { return i % (L ? 2 : 1) === 0 && q[0] > 52 && q[0] < 396; }); put(warp(ctx, inset(face, 3.2), function (x) { return zo(x) - 2; }, function (x) { return zo(x) + 1.7; }, s, ext(A, { bevel: L ? 0 : 0.5, holes: [inset(face, 10.5).filter(function (q) { return q[0] > 82 && q[0] < 352; })] })));
    /* raised rib round the window */
    put(ctx.tube(cr([[176, 388, 83], [204, 411, 83], [238, 435, 83], [272, 450, 83], [330, 450, 83], [338, 434, 83], [292, 403, 83], [238, 381, 83], [204, 370, 83], [180, 370, 83]], L ? 2 : 4, true).map(function (q) { return [q[0], q[1], s * q[2]]; }), 3.4, ext(A, { closed: true, spline: true, segs: 8, step: L ? 26 : 12 })));
    put(ctx.loft([[60, 338, 5, 0.6], [95, 356, 13, 3], [150, 391, 17, 5], [215, 433, 19, 6.5], [275, 473, 20, 7], [306, 488, 17, 5], [340, 482, 12, 3], [378, 466, 7, 0.8]].map(function (q) {
      var z = 82.6, n = q[0] < 290 ? [-0.55, 0.84] : [0.38, 0.92], w = q[2], u = [[-1, 0], [-0.45, 0.95], [0.3, 1], [1, 0]];
      var R = u.map(function (k) { return [q[0] + n[0] * w * k[0], q[1] + n[1] * w * k[0], s * (z + q[3] * k[1])]; }); return s > 0 ? R : R.reverse();
    }), ext(A, { open: false, steps: L ? 1 : 2, crease: 30 })));
    put(ring(ctx, PIV[0], PIV[1], s > 0 ? 71.6 : -73, s > 0 ? 73 : -71.6, 9, 16, { zone: "bare", kind: "steel" }));
    put(ctx.lathe([[24, 0], [34, 0], [29, 2.5], [26, 8], [24.5, 14], [24, 14]], ext(A, { axis: [0, 0, -s], at: [BRIDGE[0], BRIDGE[1], s * 62], closed: true })));
  });
  put(ctx.cyl([BRIDGE[0], BRIDGE[1], -62], [BRIDGE[0], BRIDGE[1], 62], 49, A));
  /* lug on the bridge for the linkage */
  put(ctx.plate(hull([[BRIDGE[0] + 8, BRIDGE[1] + 6, 19], [346, 526, 11.5]]), 31, ext(A, { bevel: 3, holes: [{ at: [346, 526], r: 5.2 }] })));
  /* chain runs over a rubber pad on the right arm */
  put(ctx.tube([[430, 463, 66], [400, 473, 68], [362, 492, 71], [334, 505, 71]].map(function (q) { return [q[0], q[1] + 1.5, q[2]]; }), 1, { zone: "slider", kind: "rubber", spline: true, rect: [4, 9, 1.5], up: [0, 1, 0], step: 16 }));
});

/* ===================================================================== AXLE BLOCKS: bright square blocks with a screw in front */
add("axleBlocks", "square", function (ctx, put, p) {
  var B = { zone: "block", kind: "alloy" }, bare = { zone: "bare", kind: "steel" }, w = p.pocket ? 40 : 34, h = p.pocket ? 33 : 30, th = p.pocket ? 7 : 4;
  SIDES.forEach(function (s) {
    var q = function (P) { return P.map(function (a) { return drop(a[0], a[1]); }); };
    put(flat(ctx, round(q([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]), p.pocket ? 9 : 4, 4), 83.2, 83.2 + th, s, ext(B, { bevel: 1, holes: [{ at: [0, 309], r: 7 }] })));
    put(flat(ctx, round(q([[-11, -7.4], [11, -7.4], [11, 7.4], [-11, 7.4]]), 1.5, 2), 62, 84, s, ext(B, { bevel: 0.3, holes: [{ at: [0, 309], r: 6.4 }] })));
    if (p.pocket) [[-14, 10], [14, 10], [-14, -10], [14, -10]].forEach(function (c) { var o = drop(c[0], c[1]); put(ctx.bolt([o[0], o[1], s * (83 + th)], [0, 0, s], 4, { head: "socket", zone: "bare" })); });
    /* adjuster: lug on the arm, screw and lock nut pushing the block back */
    var l = drop(37, 2), a = drop(w / 2 - 1, 0), b = drop(50, 0), n = [Math.cos(DROP), Math.sin(DROP), 0], z = s * 87;
    put(ctx.box([8, 17, 9], { r: 1.6, at: [l[0], l[1], s * 86.5], rot: [0, 0, DROP], zone: "block", kind: "alloy" }));
    put(ctx.cyl([a[0], a[1], z], [b[0], b[1], z], 5.6, ext(bare, { segs: 12 })), ctx.bolt([drop(41.2, 0)[0], drop(41.2, 0)[1], z], n, 6, { nut: true, zone: "bare" }), ctx.bolt([b[0], b[1], z], n, 6, { zone: "bare" }));
    for (var i = 0; i < 5; i++) { var m = drop(-8 + i * 4, h / 2 - 3); put(ctx.box([0.7, i % 2 ? 3 : 5, 0.4], { r: 0, at: [m[0], m[1], s * (83.3 + th)], rot: [0, 0, DROP], zone: "bare", kind: "black" })); }
  });
});

/* ===================================================================== LINKAGE: slim arms from the frame to the top of a red triangle; the triangle turns on the swingarm lug and holds the foot of the shock. The shock foot is hidden: guess. */
add("linkage", "rocker", function (ctx, put, p) {
  var P = ctx.P, a = [486, 523], c = [P.shockBottom[0], P.shockBottom[1]], u = [364, 574], d = [346, 526], K = { zone: "link" }, U = { zone: "upright" }, b = { zone: "bare", kind: "steel" }, up = p.billet ? 1.5 : 0;
  var tri = hull([[u[0], u[1], 11.5 + up], [d[0], d[1], 11.5 + up], [c[0], c[1], 11 + up]]), cen = [(u[0] + d[0] + c[0]) / 3, (u[1] + d[1] + c[1]) / 3 + 5];
  SIDES.forEach(function (s) {
    put(flat(ctx, hull([[a[0], a[1], 11], [u[0], u[1], 10.5]]), 31, 38, s, ext(K, { bevel: 1.6, holes: [{ at: a, r: 5.2 }, { at: u, r: 5.2 }] })));
    if (!p.solid) put(flat(ctx, hull([[a[0] - 18, a[1] + 7.5, 4.5], [u[0] + 18, u[1] - 7.5, 4.5]]), 37.2, 39.4, s, ext(K, { bevel: 0.8 })));
    put(flat(ctx, tri, 17, 25.5, s, ext(U, { bevel: 1.6, holes: [{ at: u, r: 5.2 }, { at: d, r: 5.2 }, { at: c, r: 5.2 }].concat(p.solid ? [] : [{ at: cen, r: 5.5 }]) })));
    if (p.billet) put(flat(ctx, inset(tri, 7), 25, 26.3, s, { zone: "accent", kind: "alloy", bevel: 0.4, holes: [{ at: u, r: 6 }, { at: d, r: 6 }, { at: c, r: 6 }, { at: cen, r: 6 }] }));
    put(ring(ctx, u[0], u[1], s > 0 ? 25.6 : -30.9, s > 0 ? 30.9 : -25.6, 5, 9, b));
    [a, u].forEach(function (q) { put(ring(ctx, q[0], q[1], s > 0 ? 37.5 : -40, s > 0 ? 40 : -37.5, 5, 9, b)); });
    put(ctx.bolt([u[0], u[1], s * 40], [0, 0, s], 10, { nut: s < 0, zone: "bare" }));
    [d, c].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 25.5], [0, 0, s], 9, { nut: s < 0, zone: "bare", head: "button" })); });
  });
  put(ctx.box([12, 26, 34], { r: 3, at: [353, 551, 0], rot: [0, 0, -0.33], zone: "upright" }));
  [[u, 39], [d, 25], [c, 25]].forEach(function (q) { put(ctx.cyl([q[0][0], q[0][1], -q[1]], [q[0][0], q[0][1], q[1]], 10, b)); });
});

/* ===================================================================== SKID PLATE */
add("skidPlate", "tray", function (ctx, put, p) {
  var Q = [[[764, 427], [700, 428]], [[750, 406], [692, 411]], [[734, 384], [689, 391]], [[717, 358], [686, 366]], [[699, 332], [674, 341]], [[665, 308], [647, 317]], [[624, 288], [612, 305]], [[590, 282], [586, 299]], [[543, 281], [544, 297]]];
  var L = lite(ctx), th = p.th || 4, Z = 66 + (p.wide || 0), S = { zone: "plate", kind: p.metal ? "alloy" : "plastic" }, drop1 = p.metal ? 0 : 1;
  put(ctx.loft(cr(Q.map(function (q) { return q[0].concat(q[1]); }), L ? 2 : 4).map(function (q) {
    var o = [q[0], q[1]], i = p.metal ? [lerp(q[0], q[2], 0.45), lerp(q[1], q[3], 0.45)] : [q[2], q[3]], R = [], r = 0.16;
    function m(t, z) { return [lerp(o[0], i[0], t), lerp(o[1], i[1], t), z]; }
    R.push(m(1, Z), m(0.6, Z), m(r * 1.5, Z), m(r * 0.4, Z - 3), m(0, Z - 10), m(p.rib === false ? 0 : 0.05, Z * 0.5), m(0, Z * 0.4), m(0, -Z * 0.4), m(p.rib === false ? 0 : 0.05, -Z * 0.5), m(0, -Z + 10), m(r * 0.4, -Z + 3), m(r * 1.5, -Z), m(0.6, -Z), m(1, -Z)); return R;
  }), ext(S, { open: true, thickness: th, steps: 1, crease: 50 })));
  /* three-cornered vents along each front edge */
  var vents = p.metal ? [] : [[[744, 413], [714, 417], [711, 396]], [[728, 388], [703, 392], [698, 367]], [[707, 356], [688, 361], [678, 341]]];
  vents.forEach(function (v) { SIDES.forEach(function (s) { put(ctx.plate(round(v, 5, 3), 0.7, { z: s * (Z + 0.1), bevel: 0, zone: "vents", kind: "black" })); }); });
  if (p.slots) for (var i = -2; i <= 2; i++) put(ctx.box([34, 1.2, 9], { r: 0.5, at: [717.5, 356 - 1.4, i * 20], rot: [0, 0, 0.98], zone: "vents", kind: "black" }));
  /* bolts to the controller bracket and the pivot plate */
  SIDES.forEach(function (s) { [[712, 424], [553, 290]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * Z], [0, 0, s], 6, { head: "button", washer: true })); }); });
});

/* ===================================================================== MOTOR: round, finned, cable glands at the front */
add("motor", "inrunner", function (ctx, put, p) {
  var L = lite(ctx), C = { zone: "case", kind: "alloy" }, K = { zone: "caps", kind: "alloy" }, z0 = -48, z1 = 8, R = 82, pr = [[30, z0]], n = p.fins || 8, i;
  pr.push([R - 9, z0], [R - 7, z0 + 2]);
  for (i = 0; i < n; i++) { var a = lerp(z0 + 5, z1 - 8, i / n), w = (z1 - 13 - z0) / n; pr.push([R - 8, a], [R - 0.6, a + 0.4], [R, a + 1], [R, a + w * 0.45], [R - 0.6, a + w * 0.45 + 0.6], [R - 8, a + w * 0.5 + 1]); }
  pr.push([R - 7, z1 - 5], [R - 4, z1 - 4], [R - 4, z1 - 1], [R - 5, z1], [30, z1]);
  put(ctx.lathe(pr, ext(C, { axis: "z", at: [MC[0], MC[1], 0], closed: true, segs: L ? 40 : 72 })));
  if (p.style === "axial") for (i = 0; i < 24; i++) { var t = i / 24 * 2 * PI; put(ctx.box([4, 3, z1 - z0 - 4], { r: 1, at: [MC[0] + (R + 0.6) * Math.cos(t), MC[1] + (R + 0.6) * Math.sin(t), (z0 + z1) / 2], rot: [0, 0, t], zone: "case", kind: "alloy" })); }
  /* left end bell, right gear-side plate on four posts, output shaft */
  put(ring(ctx, MC[0], MC[1], -57, -47.5, 0.1, 60, K), ring(ctx, MC[0], MC[1], 36, 57, 26, 62, K), ring(ctx, MC[0], MC[1], 8, 36, 0.1, 9, { zone: "shaft", kind: "steel" }));
  [75, 20, -35, -100].forEach(function (d) { var a = d * PI / 180; put(ctx.cyl([MC[0] + 53 * Math.cos(a), MC[1] + 53 * Math.sin(a), 6], [MC[0] + 53 * Math.cos(a), MC[1] + 53 * Math.sin(a), 38], 13, K)); });
  /* silver cable glands */
  [[34, -30], [27, -12], [34, 6 - 12 + 12 - 6], [18, -30]].slice(0, p.glands || 3).forEach(function (g, i) {
    var a = [33, 25, 17][i] * PI / 180, d = V(Math.cos(a), Math.sin(a)), q = [MC[0] + (R - 10) * d.x, MC[1] + (R - 10) * d.y, [-32, -14, 0][i] - 4];
    put(ctx.lathe([[0.1, 0], [8, 0], [8, 9], [9.5, 10], [9.5, 17], [7, 19], [6, 26], [0.1, 26]], { axis: d, at: q, zone: "bolts", kind: "steel", segs: 18 }));
  });
  /* mounts to the lower bar and the pivot plate */
  SIDES.forEach(function (s) { [[112, 80], [62, 80], [-125, 78]].forEach(function (m) { var a = m[0] * PI / 180, x = MC[0] + m[1] * Math.cos(a), y = MC[1] + m[1] * Math.sin(a), zz = s > 0 ? [2, 56] : [-56, -42]; put(ctx.cyl([x, y, zz[0]], [x, y, zz[1]], 13, K)); }); });
  if (p.liquid) [[-50, -30], [-50, 0]].forEach(function (q) { var a = 60 * PI / 180, d = [Math.cos(a), Math.sin(a), 0]; put(ctx.cyl([MC[0] + 70 * d[0], MC[1] + 70 * d[1], q[1]], [MC[0] + 98 * d[0], MC[1] + 98 * d[1], q[1]], 11, { zone: "bolts", kind: "steel" })); });
});
add("motorCover", "sixslot", function (ctx, put, p) {
  var C = { zone: "cover", kind: "plastic" }, L = lite(ctx);
  SIDES.forEach(function (s) {
    var at = [MC[0], MC[1], s * 57.5];
    put(ctx.lathe([[60, 0], [66, 0], [67.5, 1.5], [67.5, 7], [65, 10.5], [60, 12], [42, 13], [39.5, 14], [38.5, 16.5], [36.5, 17.5], [0, 17.5]], ext(C, { axis: [0, 0, s], at: at, segs: L ? 40 : 64 })));
    put(ctx.lathe([[30, 0], [31, 0.5], [31, 1], [27, 1], [27, 0]], { axis: [0, 0, s], at: [MC[0], MC[1], s * 74.8], zone: "trim", kind: "plastic", closed: true }));
    /* right: a wide dish with three shallow ribs. left: ring of six short slots */
    if (s > 0 && !p.weave) { put(ctx.lathe([[41, 0], [57, 0], [58, 0.8], [57, 1.8], [43, 1.8], [41, 1]], { axis: "z", at: [MC[0], MC[1], 69.4], zone: "trim", kind: "plastic", closed: true, segs: L ? 40 : 64 })); [0.3, 2.4, 4.5].forEach(function (a) { var O = [], k; for (k = 0; k <= 8; k++) O.push([MC[0] + 24 * Math.cos(a + k / 8 * 1.3), MC[1] + 24 * Math.sin(a + k / 8 * 1.3)]); for (k = 8; k >= 0; k--) O.push([MC[0] + 17 * Math.cos(a + k / 8 * 1.3), MC[1] + 17 * Math.sin(a + k / 8 * 1.3)]); put(ctx.plate(O, 1, { z: 75.2, bevel: 0.3, zone: "trim", kind: "plastic" })); }); }
    for (var i = s > 0 && !p.weave ? 6 : 0; i < 6; i++) { var a0 = i / 6 * 2 * PI + 0.2, O = [], k; for (k = 0; k <= 6; k++) O.push([MC[0] + 56 * Math.cos(a0 + k / 6 * 0.62), MC[1] + 56 * Math.sin(a0 + k / 6 * 0.62)]); for (k = 6; k >= 0; k--) O.push([MC[0] + 48.5 * Math.cos(a0 + k / 6 * 0.62), MC[1] + 48.5 * Math.sin(a0 + k / 6 * 0.62)]); put(ctx.plate(O, 1.2, { z: s * 70.3, bevel: 0.3, zone: "slots", kind: "plastic" })); }
    [0, 1, 2, 3].forEach(function (i) { var a = i * PI / 2 + PI / 4; put(ctx.bolt([MC[0] + 62 * Math.cos(a), MC[1] + 62 * Math.sin(a), s * 69], [0, 0, s], 4, { head: "button" })); });
    if (p.weave) for (i = -3; i <= 3; i++) { var w = Math.sqrt(36 * 36 - i * i * 100); put(ctx.plate([[MC[0] - w, MC[1] + i * 10 - 2.4], [MC[0] + w, MC[1] + i * 10 - 2.4], [MC[0] + w, MC[1] + i * 10 + 2.4], [MC[0] - w, MC[1] + i * 10 + 2.4]], 0.5, { z: s * 75.2, bevel: 0, zone: "trim", kind: "plastic" })); }
  });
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

/* ===================================================================== BATTERY: tall leaning black case that is the bike's body */
function batteryTop(x) { return tab([[600, 830], [640, 840], [689, 849], [744, 843]], x); }
add("battery", "tower", function (ctx, put, p) {
  var C = { zone: "case", kind: "plastic" }, L = lite(ctx), up = p.taller || 0;
  var core = [[596, 792], [606, 834], [689, 851 + up], [744, 843 + up], [772, 772], [764, 629], [742, 545], [706, 500], [640, 500], [566, 506], [600, 566], [636, 630], [656, 690], [640, 740]];
  put(ctx.plate(round(core, 10, L ? 2 : 4), 96, ext(C, { bevel: 5, crease: 50 })));
  /* the part you see through the window: a raised skin split by three deep upright grooves */
  var win = [[[583, 511], [628, 505], [666, 566], [702, 640], [722, 706], [735, 758], [703, 744], [681, 716], [665, 660], [622, 578]], [[634, 505], [668, 503], [702, 566], [731, 640], [748, 706], [752, 764], [741, 760], [728, 706], [708, 640], [672, 564]], [[674, 503], [694, 502], [727, 566], [752, 640], [764, 706], [768, 768], [758, 765], [754, 706], [737, 640], [708, 564]]];
  SIDES.forEach(function (s) {
    win.forEach(function (w, i) { var c = [0, 0]; w.forEach(function (q) { c[0] += q[0] / w.length; c[1] += q[1] / w.length; }); w = w.map(function (q) { return [c[0] + (q[0] - c[0]) * 0.96, c[1] + (q[1] - c[1]) * 0.965]; }); put(flat(ctx, round(w, 4, 2), 47, [61, 60, 57][i], s, ext(C, { bevel: 3, crease: 45 }))); });
    /* pressed diamond pattern on the two strips you see through the window */
    var dm = [], pitch = L ? 15 : 10.5, G = ctx.geoOf.plate([[-0.36 * pitch, 0], [0, -0.36 * pitch], [0.36 * pitch, 0], [0, 0.36 * pitch]], 1.1, { bevel: 0 });
    [[[604, 522], [640, 568], [684, 650], [706, 716], 21, 61.3], [[652, 520], [687, 572], [719, 650], [739, 728], 19, 60.3]].forEach(function (st) {
      var Q = cr(st.slice(0, 4), 12), len = 0, i; for (i = 1; i < Q.length; i++) { var dx = Q[i][0] - Q[i - 1][0], dy = Q[i][1] - Q[i - 1][1], l = Math.hypot(dx, dy); len += l; if (len < pitch * 0.5) continue; len -= pitch * 0.5; st.n = (st.n || 0) + 1;
        for (var k = -3; k <= 3; k++) { var v = (k + (st.n % 2) * 0.5) * pitch; if (Math.abs(v) > st[4] - 4) continue; var m = new T.Matrix4().makeRotationZ(Math.atan2(dy, dx)); m.setPosition(Q[i][0] - dy / l * v, Q[i][1] + dx / l * v, s * st[5]); dm.push(m); } }
    });
    put(ctx.instances(G, dm, { zone: "pattern", kind: "plastic" }));
    /* upper shoulder above the frame bar */
    put(flat(ctx, round([[606, 800], [612, 828], [640, 838], [689, 846 + up], [736, 839 + up], [742, 826], [699, 798], [660, 776]], 6, 3), 46, 54, s, ext(C, { bevel: 3 })));
  });
  if (p.taller) put(ctx.box([120, up, 84], { r: 3, at: [690, 846 + up / 2, 0], rot: [0, 0, 0.05], zone: "case", kind: "plastic" }));
  /* top: seam, handle strap with a bright tab, plug, gauge */
  var y = batteryTop(660) + up;
  put(ctx.tube([[628, y - 9, 0], [636, y - 4, 0], [656, y - 3, 0], [680, y - 1, 0], [690, y - 2, 0]], 1, { zone: "handle", kind: "rubber", spline: true, rect: [3.5, 24, 1.2], up: [0, 1, 0], step: 7 }));
  put(ctx.box([16, 3, 26], { r: 1, at: [657, y - 2.4, 0], rot: [0, 0, 0.1], zone: "tab", kind: "plastic" }));
  put(ctx.box([26, 11, 30], { r: 2.5, at: [622, batteryTop(622) + up - 6, -30], rot: [0, 0, 0.2], zone: "plug", kind: "plastic" }));
  put(ctx.box([20, 2, 12], { r: 0.6, at: [700, batteryTop(700) + up + 2.4, -28], zone: "gauge", kind: "screen" }));
  [[628, -40], [628, 40], [738, -40], [738, 40]].forEach(function (q) { put(ctx.bolt([q[0], batteryTop(q[0]) + up + 1.6, q[1]], [0, 1, 0], 4, { head: "button" })); });
  put(ctx.box([34, 7, 60], { r: 2, at: [650, 500.5, 0], zone: "ends", kind: "rubber" }));
});
/* grey arched lid over the battery */
add("batteryTray", "lid", function (ctx, put, p) {
  var bp = ctx.paramsOf("battery"), up = p.taller || (bp && bp.taller) || 0, L = lite(ctx), top = [[574, 803], [582, 820], [598, 834], [620, 844.5], [660, 855], [699, 863], [728, 867.5], [748, 868.5], [772, 866.5], [799, 861], [818, 856]], bot = [[592, 793], [600, 803], [612, 813], [632, 824], [664, 833], [699, 842], [724, 848], [745, 850], [769, 848], [794, 846], [818, 848]], W = [46, 56, 60, 62, 62, 62, 62, 60, 54, 46, 36];
  var S = cr(top.map(function (t, i) { var u = up * Math.sin(PI * i / 10); return [t[0], t[1] + u, bot[i][0], bot[i][1], W[i]]; }), L ? 2 : 4);
  put(ctx.loft(S.map(function (q) {
    var R = [], w = q[4], j; function m(t, z) { return [lerp(q[0], q[2], t), lerp(q[1], q[3], t), z]; }
    R.push(m(1, w), m(0.72, w)); for (j = 0; j <= 4; j++) { var a = j / 4 * PI / 2; R.push(m(0.42 * (1 - Math.sin(a)) + 0.05, w - 15 * (1 - Math.cos(a)))); }
    R.push(m(0.015, w * 0.42), m(0, 0)); var l = R.length; for (j = l - 2; j >= 0; j--) R.push([R[j][0], R[j][1], -R[j][2]]); return R;
  }), { zone: "cover", kind: "plastic", open: true, thickness: 3, steps: 1, crease: 48 }));
  /* raised centre panel */
  put(ctx.loft(S.filter(function (q) { return q[0] > 628 && q[0] < 776; }).map(function (q, i, a) { var k = Math.sin(PI * (i + 0.6) / (a.length + 0.2)), w = 26 + 10 * k; return [[q[0], q[1] + 0.2, w], [q[0], q[1] + 1.6, w - 3], [q[0], q[1] + 1.8, 0], [q[0], q[1] + 1.6, 3 - w], [q[0], q[1] + 0.2, -w]]; }), { zone: p.weave ? "weave" : "coverTop", kind: "plastic", open: true, thickness: 1.4, steps: 1 }));
  /* hinge at the neck, front mounting plate */
  put(ctx.cyl([814, 858, -40], [814, 858, 40], 9, { zone: "tray", kind: "steel" }));
  SIDES.forEach(function (s) { put(ctx.plate(hull([[814, 858, 8], [838, 852, 11]]), 5, { z: s * 30, zone: "tray" }), ctx.bolt([814, 858, s * 40], [0, 0, s], 6, { head: "button" })); });
  /* pads the battery sits against */
  SIDES.forEach(function (s) { put(ctx.box([5, 60, 22], { r: 2, at: [775, 705, s * 34], rot: [0, 0, -0.05], zone: "pads", kind: "rubber" }), ctx.plate(round([[772, 740], [780, 736], [783, 690], [774, 676], [779, 700]], 2, 2), 14, { z: s * 34, zone: "tray" })); });
});

/* ===================================================================== CONTROLLER: finned black block hung on the front of the frame */
add("controller", "radiator", function (ctx, put, p) {
  var c = ctx.P.controllerCentre, B = ctx.S.controllerBox, L = p.long || B[1] - 6, D = p.deep || 34, W = p.wide || B[2], a = 11.5 * PI / 180, n = p.fins === undefined ? 11 : p.fins, C = { zone: "case", kind: "alloy" }, o = c[1] + 5 + (p.up || 0);
  /* f forward off the block, u up along it */
  function q(f, u) { return [c[0] - 2 + f * Math.cos(a) + u * Math.sin(a), o + 2 - f * Math.sin(a) + u * Math.cos(a)]; }
  function rect(f0, f1, u0, u1, r) { return round([q(f0, u0), q(f1, u0), q(f1, u1), q(f0, u1)], r, 3); }
  var fd = n ? 17 : 2;
  put(ctx.plate(rect(-D / 2, D / 2 - fd, -L / 2, L / 2, 4), W, ext(C, { bevel: 2 })));
  for (var i = 0; i < n; i++) put(ctx.plate(round([q(-D / 2 + 8, -L / 2 + 7), q(D / 2 - 5, -L / 2 + 5), q(D / 2, -L / 2 + 16), q(D / 2, L / 2 - 16), q(D / 2 - 5, L / 2 - 5), q(-D / 2 + 8, L / 2 - 7)], 3, 2), 3.2, ext(C, { z: lerp(-W / 2 + 3, W / 2 - 3, i / (n - 1)), bevel: 0.5 })));
  if (!n) { put(ctx.plate(rect(D / 2 - 3, D / 2 + 2, -L / 2 + 9, L / 2 - 9, 6), W - 14, { zone: "cover", kind: "plastic", bevel: 1.5 })); for (i = -3; i <= 3; i++) put(ctx.plate(rect(D / 2 + 1, D / 2 + 3, i * L / 9 - 2, i * L / 9 + 2, 0.8), W - 34, ext(C, { bevel: 0.5 }))); }
  /* end plates with plugs and studs */
  put(ctx.plate(rect(-D / 2 + 2, D / 2 - 5, L / 2 - 1, L / 2 + 4, 2), W - 8, { zone: "ends", kind: "alloy" }), ctx.plate(rect(-D / 2 + 2, D / 2 - 5, -L / 2 - 4, -L / 2 + 1, 2), W - 8, { zone: "ends", kind: "alloy" }));
  [-30, 0, 30].forEach(function (z) { var e = q(-6, -L / 2 - 3), f = q(-6, -L / 2 - 13); put(ctx.cyl([e[0], e[1], z], [f[0], f[1], z], 12, { zone: "lugs", kind: "copper" })); });
  [-26, 14].forEach(function (z) { var e = q(-4, L / 2 + 9); put(ctx.box([16, 14, 26], { r: 2.5, at: [e[0], e[1], z], rot: [0, 0, -a], zone: "plugs", kind: "plastic" })); });
  /* lower side brackets with two bolts, upper tabs to the front bars */
  SIDES.forEach(function (s) {
    put(flat(ctx, round([[752, 470], [768, 500], [790, 494], [799, 446], [783, 429], [722, 429], [701, 447], [718, 456]], 6, 3), 55, 65, s, { zone: "bracket", bevel: 1.5 }));
    [[776, 478], [742, 444]].forEach(function (b) { put(ctx.bolt([b[0], b[1], s * 65], [0, 0, s], 7, { head: "button", washer: true })); });
    var t = q(-D / 2 + 8, L / 2 - 22); put(flat(ctx, hull([[t[0], t[1], 9], [t[0] - 14, t[1] + 4, 9]]), W / 2 - 1, W / 2 + 6, s, { zone: "bracket" }), ctx.bolt([t[0], t[1], s * (W / 2 + 6)], [0, 0, s], 6, { head: "button" }));
  });
});

/* ===================================================================== WIRING, with the horn */
add("wiring", "loom", function (ctx, put, p, g) {
  var hi = p.orange ? "power" : "loom", d = p.power || 9, kind = p.sleeve ? "vinyl" : "rubber";
  function run(P, dia, zone) { return ctx.tube(P, dia, { zone: zone, kind: kind, spline: true, segs: 9, step: 12 }); }
  /* motor phases: glands to the foot of the controller */
  [[33, -36, "phaseU", -30], [25, -18, "phaseV", 0], [17, -4, "phaseW", 30]].forEach(function (q) { var a = q[0] * PI / 180, x = MC[0] + 96 * Math.cos(a), y = MC[1] + 96 * Math.sin(a), c = Math.cos(a), n = Math.sin(a); put(run([[x, y, q[1]], [x + 14 * c, y + 14 * n, q[1]], [700, 418 + (q[0] - 25) * 0.6, lerp(q[1], q[3], 0.4)], [746, 413 + (q[0] - 25) * 0.3, lerp(q[1], q[3], 0.85)], [768, 418, q[3]], [776, 432, q[3]]], 8.5, q[2])); });
  /* battery to controller */
  [[14, "power"], [-14, "ground"]].forEach(function (q) { put(run([[762, 742, q[0]], [786, 746, q[0]], [808, 730, q[0] * 1.1], [821, 704, q[0] * 1.3], [828, 678, q[0] * 1.5]], d, q[1])); put(ctx.box([20, 17, 18], { r: 3, at: [768, 743, q[0] * 1.2], zone: "plugs", kind: "plastic" })); });
  /* main loom: controller, up behind the neck, to the key and the bars */
  put(run([[830, 672, -26], [842, 700, -18], [846, 745, -12], [838, 790, -10], [834, 830, -10], [838, 852, -10]], 10, "loom"));
  put(run([[846, 862, 20], [843, 884, 24], [844, 912, 30], [843, 936, 32]], 7, "loom"));
  var BF = window.BikeFront, BL = BF && BF.barLine ? BF.barLine(ctx) : null, FM = BL && BL.F.M;
  /* a point beside the bar: z across, under and behind its centre line */
  function onBar(z, dn, bk) { var q = BL.pos(Math.abs(z)).p, v = V(q.x - bk, q.y - dn, 0).applyMatrix4(FM); return [v.x, v.y, z]; }
  if (BL) {
    var bars = ctx.group(), r0 = BL.r; SIDES.forEach(function (s) {
      var RB = function (z) { return lerp(BL.h.clampDia / 2, r0, clamp((z - 58) / 96, 0, 1)); }, L0 = [[843, 936, 32], [845, 964, 32], [853, 992, s > 0 ? 40 : 14]].concat(s < 0 ? [[855, 1004, -30]] : [], [onBar(s * 68, RB(68) + 5, 16), onBar(s * 92, RB(92) + 4.6, 5), onBar(s * 130, RB(130) + 4.6, 3), onBar(s * 170, r0 + 4.6, 2), onBar(s * (BL.lever - 44), r0 + 4.6, 2), onBar(s * (BL.lever - 14), r0 + 8, -2)]);
      bars.add(run(L0, s > 0 ? 5 : 6, "loom"));
      [100, 176].forEach(function (z) { var q = BL.pos(z), c = V(q.p.x, q.p.y, s * z).applyMatrix4(FM), t = V(q.t.x, q.t.y, s * q.t.z).transformDirection(FM), R = (z < 120 ? lerp(BL.h.clampDia / 2, r0, 0.2) : r0) + 0.4, o = onBar(s * z, r0 + 5, 3); bars.add(ctx.lathe([[R - 1.5, -2], [R + 1, -2], [R + 1, 2], [R - 1.5, 2]], { axis: t, at: [c.x, c.y, c.z], zone: "clips", kind: "plastic", closed: true, segs: 18 }), ctx.box([7, 8, 4], { r: 1.2, at: o, zone: "clips", kind: "plastic" })); });
    });
    bars.children.slice().forEach(function (m) { m.userData.steer = true; g.add(m); });
  }
  /* thin lead back to the tail lamp under the right seat rail */
  put(run([[612, 756, 52], [600, 744, 50], [545, 741, 46], [480, 736, 40], [420, 733, 36], [360, 744, 34], [335, 752, 26]], 4.5, "signal"));
  [[545, 741, 46], [420, 733, 36]].forEach(function (q) { put(ctx.box([5, 9, 9], { r: 1.5, at: q, zone: "clips", kind: "plastic" })); });
  /* horn under the neck */
  var hn = ctx.P.horn || [882, 714, 0], ax = V(0.93, -0.36);
  put(ctx.lathe([[0, 0], [9, 0], [10, 7], [22, 9], [25, 11], [25, 15], [23, 17], [17, 17.5], [15, 15.5], [5, 15.5], [4, 18], [0, 18]], { axis: ax, at: [hn[0] - 8, hn[1] + 3, 0], zone: "horn", kind: "plastic" }));
  put(ctx.tube([[hn[0] - 9, hn[1] + 4, 0], [860, 740, 0], [868, 776, 0], [874, 798, 0]], 1, { zone: "clips", kind: "steel", rect: [2.4, 15, 0.6], up: [1, 0, 0], bend: 14 }));
});
add("chargePort", "topcap", function (ctx, put) {
  var x = ctx.P.chargePort[0] - 6, y = batteryTop(x) + 1;
  put(ctx.lathe([[0.1, 0], [17, 0], [17, 4], [15, 6], [0.1, 6]], { axis: [0.1, 1, 0], at: [x, y, 0], zone: "plate", kind: "plastic" }), ctx.lathe([[0.1, 0], [12.5, 0], [13, 1], [13, 6], [11, 8.5], [0.1, 9.5]], { axis: [0.1, 1, 0], at: [x, y + 5, 0], zone: "cap", kind: "rubber" }));
  put(ctx.tube([[x - 11, y + 9, 0], [x - 22, y + 11, 5], [x - 27, y + 3, 10]], 1, { zone: "cap", kind: "rubber", spline: true, rect: [2, 7, 0.8], step: 6 }));
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { put(ctx.bolt([x + q[0] * 10.6, y + 5.4, q[1] * 10.6], [0.1, 1, 0], 3, { head: "button" })); });
});


/* ===================================================================== PLASTICS */
add("sidePanels", "bracket", function (ctx, put, p) {
  var L = lite(ctx), O = [[522, 774], [536, 788], [558, 791], [600, 785], [646, 778], [654, 774], [652, 768], [638, 763], [612, 743], [603, 741], [560, 755]], k = ctx.P.seatLock || [581, 768, 66];
  SIDES.forEach(function (s) {
    put(flat(ctx, cr(O, L ? 2 : 4, true), 55, 66, s, { zone: "side", kind: "plastic", bevel: 3, crease: 55 }));
    put(flat(ctx, round([[600, 777], [644, 770], [636, 760], [612, 748], [598, 754]], 5, 3), 65.4, 66.6, s, { zone: "inset", kind: "plastic", bevel: 0.4 }));
    put(ctx.bolt([545, 773, s * 66], [0, 0, s], 6, { head: "button" }));
    if (s < 0) put(ctx.lathe([[0, 0], [12, 0], [12, 1], [10, 2], [0, 2]], { axis: [0, 0, -1], at: [k[0], k[1], -65.8], zone: "inset", kind: "plastic" }));
  });
  /* round silver battery lock, right side only */
  put(ctx.lathe([[0, 0], [13, 0], [13, 2.5], [11.5, 4], [9.5, 4], [9, 2.6], [0, 2.6]], { axis: "z", at: [k[0], k[1], 65.6], zone: "lock", kind: "steel" }), ctx.box([1.8, 9, 0.6], { r: 0, at: [k[0], k[1], 68.4], rot: [0, 0, 0.3], zone: "slot", kind: "black" }), ctx.cyl([k[0], k[1], 48], [k[0], k[1], 58], 15, { zone: "lock", kind: "steel" }));
  put(ctx.cyl([606, 760, -57], [606, 760, 57], 8, { zone: "inset", kind: "plastic" }));
});
add("tail", "blade", function (ctx, put, p) {
  /* thin pointed blade behind the seat that carries on as a strip under its edge */
  var L = lite(ctx), S = [[-12, 898, 5, 0.8], [2, 895, 21, 1.6], [28, 890, 33, 3], [60, 883.5, 42, 5], [92, 875, 49, 7], [112, 866.5, 52, 7.5], [132, 858, 54, 8], [170, 842, 58, 8], [230, 817, 62, 8], [300, 791, 64, 8], [345, 774, 64, 7]];
  put(ctx.loft(cr(S, L ? 2 : 4).map(function (q) { var c = q[3], w = q[2], y = q[1]; return [[q[0], y - c, w], [q[0], y - c * 0.35, w], [q[0], y, w - Math.min(4, w * 0.3)], [q[0], y + 0.8, w * 0.5], [q[0], y + 1.2, 0], [q[0], y + 0.8, -w * 0.5], [q[0], y, -w + Math.min(4, w * 0.3)], [q[0], y - c * 0.35, -w], [q[0], y - c, -w]]; }), { zone: "tail", kind: "plastic", open: true, thickness: 3, steps: 1, crease: 42 }));
  /* two sunken black pads underneath */
  SIDES.forEach(function (s) { put(ctx.box([58, 4, 24], { r: 2, at: [66, 874, s * 19], rot: [0, 0, -0.27], zone: "insert", kind: "rubber" })); put(ctx.bolt([98, 865, s * 19], [-0.3, -1, 0], 5, { head: "button" })); });
});
/* tall hugger on the swingarm: hugs the tire at the foot, then kicks away to a rounded tip. ext makes the long versions */
add("rearFender", "hugger", function (ctx, put, p) {
  var L = lite(ctx), R0 = 311, a0 = 34.5, a1 = 66.5 + (p.ext || 0), n = L ? 9 : 16, S = [], i, w1 = (p.wide || 0) + 42;
  function rad(t) { return R0 + 25 + (p.ext ? 20 * Math.min(1, t * 1.6) : 40 * Math.pow(t, 2.1)); }
  for (i = 0; i <= n; i++) (function (t) {
    var a = lerp(a0, a1, t) * PI / 180, r = rad(t), dr = lerp(24, p.ext ? 14 : 5, t * t), w = w1 * (t > 0.86 ? Math.sqrt(Math.max(0.2, 1 - Math.pow((t - 0.86) / 0.155, 2))) : 1), c = Math.cos(a), s = Math.sin(a);
    S.push([[1, 1], [0.35, 1], [0.08, 0.94], [0, 0.8], [-0.04, 0.4], [-0.07, 0], [-0.04, -0.4], [0, -0.8], [0.08, -0.94], [0.35, -1], [1, -1]].map(function (q) { var rr = r - q[0] * dr; return [c * rr, 309 + s * rr, q[1] * w]; }));
  })(i / n);
  put(ctx.loft(S, { zone: "fender", kind: "plastic", open: true, thickness: 3, steps: 1, crease: 48 }));
  /* two long pressed lines on the back */
  SIDES.forEach(function (s) { var q = []; for (var j = 1; j <= n - 3; j++) { var a = lerp(a0, a1, j / n) * PI / 180, r = rad(j / n) + 1.2; q.push([Math.cos(a) * r, 309 + Math.sin(a) * r, s * 26]); } put(ctx.tube(q, 1, { zone: "flap", kind: "plastic", spline: true, rect: [2.2, 4, 0.6], up: [1, 0, 0], step: 20 })); });
  if (p.weave) for (i = -1; i <= 1; i++) { var q = []; for (var j = 1; j < n - 1; j++) { var a = lerp(a0, a1, j / n) * PI / 180, r = rad(j / n) + 1.6; q.push([Math.cos(a) * r, 309 + Math.sin(a) * r, i * 13]); } put(ctx.tube(q, 1, { zone: "flap", kind: "plastic", spline: true, rect: [1, 5, 0.3], up: [1, 0, 0], step: 14 })); }
  /* side ears to the arms, foot on the bridge */
  SIDES.forEach(function (s) { put(ctx.tube([[272, 509, s * 40], [274, 508, s * 52], [279, 498, s * 60.6]], 1, { zone: "fender", kind: "plastic", rect: [16, 4, 1.2], up: [1, 0, 0], bend: 5 }), ctx.bolt([272, 511.5, s * 44], [0, 1, 0], 5, { head: "button" })); });
  put(ctx.box([14, 16, 50], { r: 3, at: [288, 503, 0], rot: [0, 0, 0.6], zone: "fender", kind: "plastic" }));
  if (p.ext) SIDES.forEach(function (s) { put(ctx.tube([[200, 470, s * 74], [190, 520, s * 62], [178, 588, s * (w1 - 2)]], 9, { zone: "flap", kind: "plastic", bend: 60 })); });
});
add("chainGuard", "blade", function (ctx, put) {
  var g = (ctx.geo.bodyPanels || []).filter(function (q) { return q.slot === "chainGuard"; })[0], L = lite(ctx), P = { zone: "guard", kind: "plastic" };
  var O = round([[-113, 434, 3], [-104, 440, 4], [22, 449, 40], [136, 462, 40], [216, 471, 5], [184, 449, 16], [118, 407, 6], [92, 401, 6], [72, 414, 12], [46, 408, 12], [42, 380, 8], [44, 356, 6], [22, 346, 6], [-4, 361, 14], [-56, 406, 30], [-88, 414, 20]], 6, L ? 2 : 4);
  var H = [round([[19, 436], [30, 426], [62, 427], [82, 437], [74, 442]], 3, 3)]; [[-36, 411, 40], [-20, 415, 38], [-3, 419, 32]].forEach(function (q) { var k = 0.79, d = q[2]; H.push(round([[q[0], q[1]], [q[0] + 4, q[1] + 4], [q[0] + 4 + d, q[1] + 4 - d * k], [q[0] + d, q[1] - d * k]], 2, 2)); });
  put(flat(ctx, O, 62.6, 66, 1, ext(P, { holes: H, bevel: 0.8 })));
  /* rolled top edge over the chain */
  put(ctx.tube([[-98, 438.5, 57], [22, 447, 57], [136, 459.5, 57], [206, 468, 57]], 1, ext(P, { spline: true, rect: [3, 10, 1.2], up: [0, 1, 0], step: 30 })));
  /* screwed to the arm at two points */
  put(ctx.box([22, 5, 16], { r: 1.5, at: [92, 398, 70], rot: [0, 0, 0.55], zone: "guard", kind: "plastic" }), ctx.bolt([90.5, 400.8, 73], [-0.52, 0.85, 0], 5, { head: "button" }), ctx.bolt([28, 366, 66], [0, 0, 1], 5, { head: "button" }), ctx.cyl([28, 361, 64], [28, 349, 66], 9, P));
});
add("taillight", "lamp", function (ctx, put) {
  var x = ctx.P.rearLight[0], y = ctx.P.rearLight[1], B = ctx.S.rearLightBox, H = { zone: "housing", kind: "plastic" };
  put(ctx.box([14, B[1] - 6, B[2] - 5], ext(H, { r: 5, at: [x + 1, y - 4, 0] })), ctx.box([6, B[1] - 12, B[2] - 11], { r: 2.6, at: [x - 7, y - 4, 0], zone: "lens", kind: "glass" }));
  for (var i = -4; i <= 4; i++) [-1, 1].forEach(function (k) { put(ctx.box([1.5, 5, 4.4], { r: 0.5, at: [x - 9.4, y - 4 + k * 5, i * 6.8], zone: "leds", kind: "lamp" })); });
  /* bracket up to the rail tie, small plate below */
  put(ctx.box([5, 16, 30], { r: 1.2, at: [334, 754, 0], zone: "bracket", kind: "steel" }), ctx.box([13, 4, 30], { r: 1, at: [x + 2, y + 13, 0], zone: "bracket", kind: "steel" }));
  put(ctx.plate(rrect(96, 46, 8), 2.4, { at: [x - 4, y - 44, 0], rot: [0, PI / 2, 0], zone: "bracket", kind: "plastic" }), ctx.box([9, 12, 24], { r: 1.5, at: [x + 1, y - 26, 0], zone: "bracket", kind: "plastic" }));
  SIDES.forEach(function (s) { put(ctx.lathe([[0, 0], [9, 0], [9, 1.6], [8, 2.2], [0, 2.2]], { axis: [-1, 0, 0], at: [x - 5.2, y - 44, s * 34], zone: "reflector", kind: "glass" }), ctx.bolt([x - 5.4, y - 32, s * 14], [-1, 0, 0], 4, { head: "button" })); });
});

/* rear disc guard: a drilled fin just outside the disc, held on the axle */
add("rearDiscGuard", "fin", function (ctx, put) {
  var A = ctx.P.rearAxle, L = lite(ctx), o = [], i, n = L ? 12 : 24, a, z = -57.6, r = (ctx.S.discRear || 203) / 2; r = Math.max(r, (ctx.partParams("rearDisc").params || {}).dia / 2 || 0);
  function P(q, a) { return [A[0] + q * Math.cos(a * PI / 180), A[1] + q * Math.sin(a * PI / 180)]; }
  for (i = 0; i <= n; i++) o.push(P(r + 9 - 6 * Math.abs(i / n - 0.5), lerp(172, 292, i / n)));
  for (i = n; i >= 0; i--) { a = i / n; o.push(P(a > 0.36 && a < 0.64 ? 21 : lerp(r - 26, 34, 1 - Math.min(1, Math.min(Math.abs(a - 0.36), Math.abs(a - 0.64)) / 0.1)), lerp(172, 292, a))); }
  var h = [{ at: P(12, 232), r: 0.1 }]; h = []; [186, 202, 262, 278].forEach(function (d) { h.push({ at: P(r - 9, d), r: 6 }); }); [222, 242].forEach(function (d) { h.push({ at: P(r - 12, d), r: 8 }, { at: P(r - 36, d), r: 6 }); });
  put(ctx.plate(round(o, 2, 2), 3, { z: z, bevel: 0.8, zone: "guard", kind: "alloy", holes: h }), ctx.lathe([[12.4, 0], [24, 0], [24, 3], [12.4, 3]], { axis: "z", at: [A[0], A[1], z - 1.5], closed: true, zone: "guard", kind: "alloy" }));
});

/* ===================================================================== FRONT END */
/* one clamp under the steering head: the fork is the shared conventional one, told that its upper clamp sits right on the lower */
add("fork", "single", function (ctx, put, p) {
  var h = ctx.head, u = h.dir, o = h.origin, G = Object.assign({}, ctx.geo), c = Object.create(ctx); function q(d) { return [o.x + u.x * d, o.y + u.y * d, 0]; }
  G.points = Object.assign({}, ctx.geo.points, { headBottom: q(-24), headTop: q(-23) }); G.sizes = Object.assign({}, ctx.geo.sizes, { forkTopY: 0 }); c.geo = G; c.P = G.points; c.S = G.sizes; c.head = { origin: V(q(-24)[0], q(-24)[1], 0), dir: u };
  put(BP.get("fork", "conventional")(c, p));
});
function local(ctx) { var g = ctx.group ? ctx.group() : new T.Group(), F = steer(ctx), o = ctx.head.origin; g.applyMatrix4(new T.Matrix4().makeBasis(F.f, F.u, V(0, 0, 1)).setPosition(o)); return g; }
function headLen(ctx) { var a = ctx.P.headBottom, b = ctx.P.headTop; return Math.hypot(a[0] - b[0], a[1] - b[1]); }
/* local axes: x forward of the steering line, y up along it, z right */
add("tripleClamps", "single", function (ctx, put) {
  var g = local(ctx), L = headLen(ctx), h = ctx.S.forkSpacing / 2, o = ctx.S.steerToForkOffset, C = { zone: "clamps", kind: "alloy" }, R = (ctx.S.forkTubeDia || 45) / 2, half = [[0, o + 6], [26, o + 10], [h - 26, o + R + 4], [h - 6, o + R + 9], [h + R + 7, o + R], [h + R + 8, o - 8], [h + 14, o - R - 7], [h - 22, o - R], [34, -8], [24, -24], [0, -29]];
  var out = round(half.concat(half.slice(1, -1).reverse().map(function (q) { return [-q[0], q[1]]; })), 12, 4), P = ctx.plate(out, 26, ext(C, { bevel: 3, holes: [{ at: [h, o], r: R + 0.05 }, { at: [-h, o], r: R + 0.05 }] }));
  P.applyMatrix4(new T.Matrix4().makeBasis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)).setPosition(0, -25, 0)); g.add(P);
  /* pockets under the clamp arms, pinch bolts at the back of each leg */
  SIDES.forEach(function (s) {
    [-19, -31].forEach(function (y) { g.add(ctx.bolt([o - R - 6, y, s * (h + 11)], [0, 0, s], 6, { head: "socket", zone: "hardware" })); });
    g.add(ctx.box([1.6, 27, 14], { r: 0.2, at: [o - R - 5, -25, s * h], zone: "seals", kind: "black" }));
    g.add(ctx.lathe([[R + 0.05, 0], [R + 5, 0], [R + 4, 2.4], [R + 0.05, 2.4]], ext(C, { axis: "y", at: [o, -12.3, s * h], closed: true })));
  });
  /* steering tube, lower bearing cover, upper race and spacers up to the stem */
  g.add(ctx.lathe([[0, 0], [15, 0], [15, L + 44], [0, L + 44]], { axis: "y", at: [0, -40, 0], zone: "stem", kind: "steel" }));
  g.add(ctx.lathe([[15, 0], [27, 0], [27, 4], [24, 11], [15, 11]], { axis: "y", at: [0, -12, 0], zone: "seals", kind: "rubber", closed: true }));
  g.add(ctx.lathe([[15.2, 0], [29, 0], [29, 4], [26, 11], [21, 15], [15.2, 15]], { axis: "y", at: [0, L + 5.5, 0], zone: "clamps", kind: "alloy", closed: true }));
  [0, 1].forEach(function (i) { g.add(ctx.lathe([[15.2, 0], [19, 0], [19.6, 0.7], [19.6, 8.3], [19, 9], [15.2, 9]], { axis: "y", at: [0, L + 21 + i * 9.6, 0], zone: "clamps", kind: "alloy", closed: true })); });
  put(g);
});
/* stem: clamps the steering tube, two caps hold the bar */
add("risers", "stem", function (ctx, put) {
  var g = local(ctx), L = headLen(ctx), F = window.BikeFront.frameOf(ctx.geo), b = F.bar, C = { zone: "risers", kind: "alloy" }, r = (ctx.S.barDia || 31.8) / 2, y0 = L + 40.5, top = Math.max(y0 + 22, b.y - r + 2), h = top - y0;
  g.add(ctx.lathe([[15.2, 0], [20.5, 0], [21.5, 1], [21.5, h - 1], [20.5, h], [15.2, h]], ext(C, { axis: "y", at: [0, y0, 0], closed: true })));
  g.add(ctx.cyl([0, y0 - 30, 0], [0, top + 1, 0], 29, { zone: "risers", kind: "steel" }), ctx.lathe([[0, 0], [18, 0], [18, 3], [16, 5], [0, 5]], ext(C, { axis: "y", at: [0, top, 0] })), ctx.bolt([0, top + 5, 0], [0, 1, 0], 8, { head: "socket", zone: "hardware" }));
  SIDES.forEach(function (s) {
    var z = s * 25;
    g.add(ctx.plate(round([[6, y0 + 3], [16, y0 + 2], [b.x + 3, b.y - r - 9], [b.x + r + 9, b.y - r - 3], [b.x + r + 10, b.y - 0.8], [b.x - r - 10, b.y - 0.8], [b.x - r - 11, b.y - r - 6], [-6, top - 4]], 5, 3), 19, ext(C, { z: z, bevel: 1.5 })));
    var A = []; for (var i = 0; i <= 12; i++) { var a = i / 12 * PI; A.push([b.x + (r + 6.5) * Math.cos(a), b.y + 0.8 + (r + 6.5) * Math.sin(a)]); }
    A = [[b.x + r + 10, b.y + 0.8], [b.x + r + 10, b.y + 7]].concat(A.slice(2, 11), [[b.x - r - 10, b.y + 7], [b.x - r - 10, b.y + 0.8]]);
    g.add(ctx.plate(A, 19, { z: z, bevel: 1.2, zone: "caps", kind: "alloy" }));
    SIDES.forEach(function (k) { g.add(ctx.bolt([b.x + k * (r + 5.6), b.y + 10, z], [0, 1, 0], 5, { head: "socket", zone: "hardware" })); });
  });
  put(g);
});
/* fork frame for the front plate: x forward of the steering axis, y up along it */
function steer(ctx) { var o = ctx.head.origin, u = ctx.head.dir, f = V(u.y, -u.x); return { p: function (x, y, z) { return [o.x + f.x * x + u.x * y, o.y + f.y * x + u.y * y, z || 0]; }, u: u, f: f }; }
/* high beak and the separate flap behind the fork */
add("frontFender", "beak", function (ctx, put, p) {
  var L = lite(ctx), S = { zone: "fender", kind: "plastic" }, low = 14;
  function sheet(P, prof, o) { P = P.map(function (q) { q = q.slice(); q[1] -= low * (q[0] < 960 ? 1 : clamp((q[0] - 996) / 70, 0, 1)); return q; }); return ctx.loft(cr(P, L ? 2 : 4).map(function (q) { return prof.map(function (k) { return [q[0] + q[4] * k[0], q[1] + q[5] * k[0], q[2] * k[1]]; }); }), ext(S, ext({ open: true, thickness: 3, steps: 1, crease: 46 }, o))); }
  var C = [[1, 1], [0.62, 0.99], [0.3, 0.95], [0.1, 0.86], [0.02, 0.7], [0, 0.5], [0.05, 0.42], [0.04, 0], [0.05, -0.42], [0, -0.5], [0.02, -0.7], [0.1, -0.86], [0.3, -0.95], [0.62, -0.99], [1, -1]];
  /* x, y of the crown, half width, spare, drop of the sides (dx, dy) */
  put(sheet([[996, 777, 42, 0, 5, -14], [1012, 787, 45, 0, 8, -20], [1034, 797, 48, 0, 6, -29], [1062, 805, 53, 0, 3, -32], [1100, 811, 56, 0, 0, -29], [1145, 814, 57.5, 0, 0, -25], [1185, 812, 57, 0, 0, -22], [1222, 807.5, 55, 0, 0, -18], [1256, 801.5, 52, 0, 0, -14], [1288, 794, 48, 0, 0, -10], [1308, 788, 42, 0, 0, -6], [1320, 784, 32, 0, 0, -3]], C));
  /* flap: arched, hollow side to the front, rounded foot */
  put(sheet([[953, 755, 40, 0, 17, -10], [942, 746, 43, 0, 22, -14], [926, 727, 45, 0, 23, -17], [908, 704, 45, 0, 20, -15], [892, 683, 43, 0, 15, -12], [880, 668, 38, 0, 10, -7], [875, 661, 29, 0, 5, -4]], C));
  /* four bolts up into the lower clamp */
  var F = steer(ctx), y = -39; SIDES.forEach(function (s) { [[4, -4], [44, -4]].forEach(function (q) { var a = F.p(q[0], y, s * 22), b = F.p(q[0], y - (q[0] > 10 ? 6 : 4), s * 22); put(ctx.cyl(a, b, 13, { zone: "spacers", kind: "alloy" }), ctx.bolt(F.p(q[0], y - 9, s * 22), [-F.u.x, -F.u.y, 0], 5, { head: "button", zone: "hardware" })); }); });
  if (p.weave) [-2, -1, 0, 1, 2].forEach(function (i) { put(ctx.tube([[1070, 802, i * 15], [1145, 810, i * 16], [1200, 807, i * 16], [1256, 797.5, i * 14], [1296, 788, i * 11]], 1, { zone: "wedge", kind: "plastic", spline: true, rect: [1.2, 6, 0.3], up: [0, 1, 0], step: 18 })); });
});

/* ===================================================================== BOLTS that hold the chassis together */
add("fasteners", "set", function (ctx, put, p) {
  var P = ctx.P, h = p.head || "flange", ww = !!p.head, has = function (s) { return !ctx.partParams(s).none; }, B = { zone: "bolts", kind: "steel" };
  function thru(x, y, z, d, big) { put(ctx.bolt([x, y, z], [0, 0, 1], d, { head: h, washer: ww }), ctx.bolt([x, y, -z], [0, 0, -1], d, { nut: true, washer: true }), ctx.cyl([x, y, -z], [x, y, z], d, ext(B, { segs: 14 }))); }
  put(ctx.cyl([PIV[0], PIV[1], 42], [PIV[0], PIV[1], 84], 16.5, B), ctx.cyl([PIV[0], PIV[1], -84], [PIV[0], PIV[1], -60], 16.5, B));
  put(ctx.bolt([PIV[0], PIV[1], 84], [0, 0, 1], 14, { head: h, washer: ww }), ctx.bolt([PIV[0], PIV[1], -84], [0, 0, -1], 14, { nut: true, washer: true }));
  thru(P.shockTop[0], P.shockTop[1], 23.5, 10);
  thru(486, 523, 57.5, 10);
  SIDES.forEach(function (s) {
    var D = [0, 0, s];
    if (has("subframe")) [[597, 719], [531, 604]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 72], D, 8, { head: h, washer: ww }), ctx.bolt([q[0], q[1], s * 48], [0, 0, -s], 8, { nut: true })); });
    if (has("pegs")) [[-14, 12], [14, 12], [0, -13]].forEach(function (q) { put(ctx.bolt([441 + q[0], 326 + q[1], s * 90], D, 7, { head: h })); });
    /* three down the back edge of the pivot plate, spare hole in the front bar */
    [[466, 376], [482, 348], [512, 300]].forEach(function (q) { put(ctx.bolt([q[0], q[1], s * 82], D, 7, { head: "button" })); });
    put(ctx.bolt([828, 748, s * 71], [0.1, 0, s], 7, { head: "button" }));
  });
  if (has("kickstand")) put(ctx.bolt([P.kickstandPivot[0], P.kickstandPivot[1], -91], [0, 0, -1], 10, { head: h, washer: ww }));
});

/* ===================================================================== GRAPHICS: plain slanted blocks, or a wrap of the frame bars. No names, no logos. */
function decal(ctx, f, poly, zone) {              // poly: [[mm along, 0..1 across]...] laid on a bar face
  var n = lite(ctx) ? 4 : 8, c = [0, 0], P, S = [], i, j;
  P = []; poly.forEach(function (a, i) { var b = poly[(i + 1) % poly.length], k = Math.max(1, Math.round(Math.hypot(a[0] - b[0], (a[1] - b[1]) * 55) / (110 / n))); for (var j = 0; j < k; j++) P.push([lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)]); });
  P.forEach(function (q) { c[0] += q[0] / P.length; c[1] += q[1] / P.length; });
  var tri = T.ShapeUtils.triangulateShape(P.map(function (q) { return new T.Vector2(q[0], q[1] * 55); }), []), W = P.map(function (q) { return f(q[0], clamp(q[1], 0.09, 0.91)); }), out = f(10, 0.5)[2] > 0 ? 1 : -1;
  tri.forEach(function (t) { var a = W[t[0]], b = W[t[1]], d = W[t[2]], z = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); if (z * out < 0) { var q = b; b = d; d = q; } S.push(a[0], a[1], a[2], b[0], b[1], b[2], d[0], d[1], d[2]); });
  return ctx.mesh(ctx.geoOf.soup(new Float32Array(S), 60), zone, "vinyl");
}
function blocks(ctx, put, f, rows) { rows.forEach(function (r) { var a = r[0], w = r[1], sl = r[2]; put(decal(ctx, f, [[a, r[3] === undefined ? 0.09 : r[3]], [a + w, r[3] === undefined ? 0.09 : r[3]], [a + w + sl, r[4] === undefined ? 0.91 : r[4]], [a + sl, r[4] === undefined ? 0.91 : r[4]]], r[5])); }); }
/* thin band that bends with a bar face: d along, v across, both ends cut on a slant */
function strip(ctx, f, d0, d1, v0, v1, slant, s) {
  var n = Math.max(2, Math.ceil((d1 - d0) / (lite(ctx) ? 16 : 7))), m = 4, S = [], i, j;
  function P(i, j) { var v = j / m; return f(lerp(d0, d1, i / n) + slant * (v - 0.5), lerp(v0, v1, v)); }
  for (i = 0; i < n; i++) for (j = 0; j < m; j++) { var a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), z = ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])) * s; (z > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]).forEach(function (q) { S.push(q[0], q[1], q[2]); }); }
  return ctx.mesh(ctx.geoOf.soup(new Float32Array(S), 60), "mark", "vinyl");
}
add("graphics", "blocks", function (ctx, put) {
  SIDES.forEach(function (s) {
    var u = faceOf(FA, FB, FZ, s, 0.35);
    [[112, 262], [272, 281], [291, 300]].forEach(function (r) { put(strip(ctx, u, r[0], r[1], 0.3, 0.74, 9, s)); });
    if (!ctx.partParams("swingarm").none) put(ctx.plate([[120, 377], [212, 435], [206, 445], [112, 386]], 0.4, { z: s * 89.4, bevel: 0, zone: "mark", kind: "vinyl" }));
  });
});
add("graphics", "wrap", function (ctx, put, p) {
  var L = lite(ctx), R = ctx.rng;
  SIDES.forEach(function (s, si) {
    [[UA, UB, UZ], [FA, FB, FZ]].forEach(function (b, bi) {
      if (p.base !== false) { var k = L ? 2 : 4, G = barRings(b[0], b[1], b[2].i.map(function (z) { return z + 5; }), b[2].o.map(function (z) { return z + 0.5; }), s, 7, k, L).map(function (r) { var c = [0, 0]; r.forEach(function (q) { c[0] += q[0] / r.length; c[1] += q[1] / r.length; }); return r.map(function (q) { var dx = q[0] - c[0], dy = q[1] - c[1], l = Math.hypot(dx, dy) || 1; return [q[0] + dx / l * 0.5, q[1] + dy / l * 0.5, q[2]]; }); }); put(ctx.loft(G.slice(2, -2), { zone: "base", kind: "vinyl", steps: 1, crease: 42, caps: false })); }
      var f = faceOf(b[0], b[1], b[2], s, p.base === false ? 0.35 : 0.9), i, d, v, n, a, P, st = p.pattern; if (!st) return;
      var seed = ctx.rng, len = f.len - 60;
      if (st === "camo" || st === "battle") for (i = 0; i < (L ? 10 : 18); i++) { d = 50 + (i + 0.5) / (L ? 10 : 18) * (len - 20); v = 0.2 + ((i * 37) % 10) / 16; P = []; n = st === "camo" ? 9 : 5; for (a = 0; a < n; a++) { var t = a / n * 2 * PI, rr = (st === "camo" ? 13 : 19) * (0.7 + 0.55 * seed()); P.push([d + Math.cos(t) * rr * 1.25, v + Math.sin(t) * rr / 58]); } put(decal(ctx, f, st === "camo" ? cr(P, 2, true) : P, i % 2 ? "mark" : "mark2")); }
      if (st === "sketch") for (i = 0; i < (L ? 14 : 26); i++) { d = 50 + i / (L ? 14 : 26) * len; blocks(ctx, put, f, [[d, 2.4, i % 3 ? 16 : -14, 0.09, 0.91, i % 4 ? "mark" : "mark2"]]); }
      if (st === "lines") for (i = 0; i < 4; i++) { P = []; n = 18; for (a = 0; a <= n; a++) P.push([50 + a / n * len, 0.2 + i * 0.2 + 0.07 * Math.sin(a * 0.8 + i)]); put(decal(ctx, f, P.concat(P.slice().reverse().map(function (q) { return [q[0], q[1] + 0.035]; })), i % 2 ? "mark" : "mark2")); }
      if (st === "splatter") for (i = 0; i < (L ? 14 : 28); i++) { d = 50 + seed() * len; v = 0.15 + 0.7 * seed(); P = []; n = 14; var r0 = 3 + 8 * seed() * seed(); for (a = 0; a < n; a++) { t = a / n * 2 * PI; rr = r0 * (a % 2 ? 0.75 : 1.1 + 0.8 * seed()); P.push([d + Math.cos(t) * rr, v + Math.sin(t) * rr / 58]); } put(decal(ctx, f, P, i % 3 ? "mark" : "mark2")); }
    });
  });
});
})();
