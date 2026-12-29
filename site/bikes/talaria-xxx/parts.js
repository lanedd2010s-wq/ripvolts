/* Talaria X3 / XXX: shapes only this bike has. Millimetres, bike axes, +z is the rider's right.
   Outlines were measured on one square photo (geometry.json, notes.md). Hidden parts are marked as guesses.
   Families: frame beam | subframe vArm | swingarm openA | axleBlocks blocks | shock laidBack | skidPlate belly | pegs saw |
   kickstand side | chainGuard blade | fasteners set | motor twin | motorCover pocketed | primaryDrive gearCase | battery slim |
   controller hourglass | wiring routed | sidePanels ribbed | sideShrouds capAndDuct | tail blade | taillight strip |
   rearFender fin | frontFender beak | numberPlate tabbed | headlight oval | fork usd */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["talaria-xxx"] = window.BIKE_DATA["talaria-xxx"] || {};
(function () {
"use strict";
var ID = "talaria-xxx:";
function add(slot, name, fn) { window.BikeParts.add(slot, ID + name, function (ctx, p) { var K = kit(ctx); fn(K, ctx, p || {}); return K.g; }); }
var PI = Math.PI, SIDES = [1, -1], T3 = window.THREE;
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function mix(a, b, t) { return a.map(function (v, i) { return lerp(v, b[i], t); }); }
/* straight-line table [[x, y], ...] in rising x, and the same without corners */
function tab(T, x) { if (x <= T[0][0]) return T[0][1]; for (var i = 1; i < T.length; i++) if (x <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; }
function soft(T, x, w) { var s = 0, k; for (k = -2; k <= 2; k++) s += tab(T, x + k * (w || 16) / 2) * [1, 2, 3, 2, 1][k + 2]; return s / 9; }
function unit(d) { var l = Math.hypot(d[0], d[1], d[2] || 0) || 1; return d.map(function (v) { return v / l; }); }
function mz(P, s) { return P.map(function (p) { return [p[0], p[1], p[2] * s].concat(p.slice(3)); }); }
function area(p) { var a = 0, i, j = p.length - 1; for (i = 0; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a / 2; }
function circle(x, y, r, n, a0) { var o = [], i; for (i = 0; i < n; i++) { var a = (a0 || 0) + i / n * 2 * PI; o.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return o; }
function hull(P) {
  P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  function half(Q) { var o = []; Q.forEach(function (p) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 1e-9) o.pop(); o.push(p); }); o.pop(); return o; }
  return half(P).concat(half(P.reverse()));
}
/* outline that hugs round eyes [[x, y, r], ...] */
function link(E, n) { var c = []; E.forEach(function (e) { c = c.concat(circle(e[0], e[1], e[2], n || 22)); }); return hull(c); }
/* outline with rounded corners: radius from the third value of a point, else r */
function rnd(P, r, n) {
  var o = [], N = P.length, i, k; n = n || 3; for (i = 0; i < N; i++) {
    var p = P[i], a = P[(i + N - 1) % N], b = P[(i + 1) % N], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    var ua = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], ub = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb], c = clamp(ua[0] * ub[0] + ua[1] * ub[1], -1, 1), h = Math.acos(c) / 2, R = p[2] === undefined ? r : p[2];
    var d = Math.min(R / Math.max(0.05, Math.tan(h)), la * 0.46, lb * 0.46); if (d < 0.4 || h > 1.54) { o.push([p[0], p[1]]); continue; }
    for (k = 0; k <= n; k++) { var t = k / n, u = 1 - t; o.push([u * u * (p[0] + ua[0] * d) + 2 * u * t * p[0] + t * t * (p[0] + ub[0] * d), u * u * (p[1] + ua[1] * d) + 2 * u * t * p[1] + t * t * (p[1] + ub[1] * d)]); }
  } return o;
}
/* outline moved inwards by d */
function inset(p, d) {
  var s = area(p) > 0 ? 1 : -1, N = p.length; return p.map(function (q, i) {
    var a = p[(i + N - 1) % N], b = p[(i + 1) % N], u = unit([q[0] - a[0], q[1] - a[1]]), v = unit([b[0] - q[0], b[1] - q[1]]), n = unit([-(u[1] + v[1]) * s, (u[0] + v[0]) * s]), k = Math.max(0.5, n[0] * -v[1] * s + n[1] * v[0] * s); return [q[0] + n[0] * d / k, q[1] + n[1] * d / k];
  });
}
/* rounded rectangle in a side view, centred, turned by a (radians) */
function rrect(x, y, w, h, r, a, n) { var c = Math.cos(a || 0), s = Math.sin(a || 0); return rnd([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r, n).map(function (q) { return [x + q[0] * c - q[1] * s, y + q[0] * s + q[1] * c]; }); }
/* line [a, b] cut to the inside of an outline; longest piece */
function inside(P, x, y) { var c = false, i, j = P.length - 1; for (i = 0; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
function cutLine(P, a, b) { var n = 160, best = null, run = null, i; for (i = 0; i <= n; i++) { var q = mix(a, b, i / n); if (inside(P, q[0], q[1])) { if (!run) run = [i, i]; run[1] = i; if (!best || run[1] - run[0] > best[1] - best[0]) best = run; } else run = null; } return best ? [mix(a, b, best[0] / n), mix(a, b, best[1] / n)] : null; }

/* ---- drawing kit: every call adds one part to the group ---- */
function kit(ctx) {
  var g = new T3.Group(), G = ctx.geoOf, K = {
    g: g, ctx: ctx, lite: ctx.light, n: function (a, b) { return ctx.light ? b : a; },
    mesh: function (geo, zone, kind) { g.add(ctx.mesh(geo, zone, kind)); return K; },
    /* outline between two depths. c = chamfer (mm in the side view), ct = chamfer depth, soft = rounded edge */
    ext: function (P, z0, z1, zone, kind, o) {
      o = o || {}; var a = Math.min(z0, z1), b = Math.max(z0, z1), d = b - a, bs = o.c === undefined ? Math.min(1, d * 0.2) : o.c, bt = Math.min(o.ct || bs, d / 2 - 0.05), sh = new T3.Shape(P.map(function (q) { return new T3.Vector2(q[0], q[1]); }));
      (o.holes || []).forEach(function (h) { if (h.length === 3 && typeof h[0] === "number") h = circle(h[0], h[1], h[2], K.n(24, 12)); sh.holes.push(new T3.Path(h.map(function (q) { return new T3.Vector2(q[0], q[1]); }))); });
      var e = new T3.ExtrudeGeometry(sh, { depth: d - 2 * bt, bevelEnabled: bs > 0, bevelThickness: bt, bevelSize: bs, bevelOffset: -bs, bevelSegments: o.soft && !ctx.light ? 3 : 1, curveSegments: 4 }); e.translate(0, 0, a + bt);
      var p = e.index ? e.toNonIndexed() : e, A = p.attributes.position.array, i; if (o.map) for (i = 0; i < A.length; i += 3) { var q = o.map(A[i], A[i + 1], A[i + 2]); A[i] = q[0]; A[i + 1] = q[1]; A[i + 2] = q[2]; }
      return K.mesh(G.soup(A, o.crease || 30), zone, kind);
    },
    /* flat sheet (u, v) with holes, cut into small faces, then bent by f(u, v, w); w runs 0 (outside) to -t */
    sheet: function (P, f, t, zone, kind, o) {
      o = o || {}; var e = G.panel(P, { z: 0, side: 1, thickness: t, edge: o.edge || 12, holes: o.holes }), p = e.index ? e.toNonIndexed() : e, A = new Float32Array(p.attributes.position.array), i;
      for (i = 0; i < A.length; i += 3) { var q = f(A[i], A[i + 1], A[i + 2]); A[i] = q[0]; A[i + 1] = q[1]; A[i + 2] = q[2]; }
      return K.mesh(G.soup(A, o.crease || 34), zone, kind);
    },
    /* flat-sided bar along [x, y, z, height in the side view, width across] */
    bar: function (P, s, zone, kind, o) {
      o = o || {}; var Q = o.bend === 0 ? P.map(function (p) { return p.slice(); }) : [], i, j, N = P.length, m = K.n(o.m || 4, 2), r = o.r || 4, k = o.flat ? 1 : K.n(3, 1);
      if (!Q.length) { Q.push(P[0].slice()); for (i = 1; i < N - 1; i++) { var a = P[i - 1], b = P[i], c = P[i + 1], la = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), lb = Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]), d = Math.min(o.bend || 22, la * 0.45, lb * 0.45); for (j = 0; j <= m; j++) { var t = j / m, u = 1 - t, p0 = mix(b, a, d / la), p1 = mix(b, c, d / lb); Q.push(p0.map(function (v, q) { return u * u * v + 2 * u * t * b[q] + t * t * p1[q]; })); } } Q.push(P[N - 1].slice()); }
      var R = Q.map(function (p, i) {
        var a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], u = unit([b[0] - a[0], b[1] - a[1]]), h = p[3] / 2, w = p[4] / 2, rr = Math.min(r, h - 0.5, w - 0.5), o2 = [];
        [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (c, q) { for (var j = 0; j <= k; j++) { var t = (q + j / k) * PI / 2, y = c[0] * (h - rr) + Math.cos(t) * rr, v = c[1] * (w - rr) + Math.sin(t) * rr; o2.push([p[0] - u[1] * y, p[1] + u[0] * y, s * (p[2] + v)]); } }); return o2;
      });
      return K.loft(R, zone, kind, { steps: 1, crease: o.flat ? 25 : 40 });
    },
    loft: function (R, zone, kind, o) { g.add(ctx.loft(R, Object.assign({ zone: zone, kind: kind }, o))); return K; },
    /* moulding along a crown line: T top points, B lower edge, W half widths. crossing profile p = [[share of the way down, share of the width], ...] */
    skin: function (T, B, W, t, zone, kind, o) {
      o = o || {}; var p = o.p || [[1, 1], [0.35, 1], [0.05, 0.86], [0, 0.5], [0, 0]], N = T.length, R = T.map(function (a, i) {
        var L = p.map(function (q) { var c = mix([a[0], a[1]], B[i], q[0]); return [c[0], c[1] + (o.ridge || 0) * (q[1] === 0 ? 1 : q[2] || 0), q[1] * W[i]]; }), M = L.slice(0, -1).reverse().map(function (q) { return [q[0], q[1], -q[2]]; }); return L.concat(M);
      }); return K.loft(R, zone, kind, { open: true, thickness: t, steps: K.n(o.steps || 3, 2), crease: o.crease || 32, side: o.side || 1 });
    },
    rod: function (x, y, z0, z1, d, zone, kind, segs) { g.add(ctx.cyl([x, y, z0], [x, y, z1], d, { zone: zone, kind: kind, segs: segs || K.n(20, 12) })); return K; },
    cyl: function (a, b, d, zone, kind, segs) { g.add(ctx.cyl(a, b, d, { zone: zone, kind: kind, segs: segs || K.n(18, 10) })); return K; },
    tube: function (P, d, zone, kind, o) { g.add(ctx.tube(P, d, Object.assign({ zone: zone, kind: kind }, o))); return K; },
    lathe: function (p, at, axis, zone, kind, o) { g.add(ctx.lathe(p, Object.assign({ at: at, axis: axis, zone: zone, kind: kind }, o))); return K; },
    /* ring round a bolt or tube, along the bike's width */
    ring: function (x, y, z0, z1, ri, ro, zone, kind, segs) { var l = Math.abs(z1 - z0), c = Math.min(0.8, l * 0.3); return K.lathe([[ri, 0], [ro - c, 0], [ro, c], [ro, l - c], [ro - c, l], [ri, l]], [x, y, z0], [0, 0, z1 > z0 ? 1 : -1], zone, kind, { closed: true, segs: segs || K.n(30, 16) }); },
    box: function (s, at, rot, zone, kind, r) { g.add(ctx.box(s, { at: at, rot: rot, zone: zone, kind: kind, r: r })); return K; },
    /* many equal boxes: [[at, rot], ...] */
    boxes: function (s, L, zone, kind, r) { var e = new T3.Euler(), q = new T3.Quaternion(); g.add(ctx.instances(G.box(s, r === undefined ? 0.6 : r), L.map(function (l) { e.set.apply(e, l[1] || [0, 0, 0]); q.setFromEuler(e); return new T3.Matrix4().compose(new T3.Vector3(l[0][0], l[0][1], l[0][2]), q.clone(), new T3.Vector3(1, 1, 1)); }), { zone: zone, kind: kind })); return K; },
    bolt: function (p, d, size, o) { g.add(ctx.bolt(p, d, size, o)); return K; },
    weld: function (p, d, dia, zone, r, normal) { if (!ctx.light) g.add(ctx.weld(p, d, dia, { zone: zone, r: r || 2, normal: normal })); return K; },
    /* coil spring from a to b; turns may be given as f(t) for uneven spacing */
    coil: function (a, b, R, wire, turns, zone, f) {
      var A = new T3.Vector3().fromArray(a), D = new T3.Vector3().fromArray(b).sub(A), len = D.length(), u = D.clone().normalize(), x = new T3.Vector3(0, 0, 1), y = new T3.Vector3().crossVectors(u, x).normalize(), P = [], n = Math.round(turns * K.n(18, 11)), i;
      for (i = 0; i <= n; i++) { var t = i / n, h = f ? f(t) : t, w = t * turns * 2 * PI, q = A.clone().addScaledVector(u, h * len).addScaledVector(x, Math.cos(w) * R).addScaledVector(y, Math.sin(w) * R); P.push([q.x, q.y, q.z]); }
      return K.tube(P, wire, zone, "powder", { spline: true, step: K.n(7, 11), segs: K.n(9, 6) });
    },
    /* a shared family drawn inside this one */
    use: function (slot, fam, p) { var f = window.BikeParts.get(slot, fam); if (f) g.add(f(ctx, p || {})); return K; }
  };
  return K;
}
function panel(ctx, n) { var p = ctx.geo.bodyPanels.filter(function (q) { return q.name === n; })[0]; return p.sidePts.map(function (q) { return [q[0], q[1]]; }); }
/* shared brake hoses, but with this bike's own way for the rear one: keep n points at the lever end, then the way points, then the caliper end */
function rearHose(K, ctx, p, way, o) {
  if ((ctx.geo.hoseRear || []).length > 1) { K.g.add(window.BikeParts.get("brakeHoses", "hoses")(ctx, p)); return; }   // way points in geometry.json win
  var g = window.BikeParts.get("brakeHoses", "hoses")(ctx, p), H = g.userData.hosePath || {}, R = (H.rear || []).map(function (q) { return q.x === undefined ? [q[0], q[1], q[2]] : [q.x, q.y, q.z]; }), n = R.length, d = p.dia || 5.4;
  if (!n) { K.g.add(g); return; }
  g.children.slice().forEach(function (c) { if (c.userData.steer !== true) g.remove(c); }); K.g.add(g);
  var A = R.filter(function (q, i) { return i < n * o.lever && i % 3 === 0; }), e = R[n - 1], f = R[n - 5], g2 = o.end || [lerp(e[0], f[0], 2.2), lerp(e[1], f[1], 2.2), lerp(e[2], f[2], 2.2)], P = A.concat(way, [g2, f, e]);
  K.tube(P, d, "rear", p.kind === "steel" ? "steel" : "rubber", { spline: true, step: K.n(9, 15), segs: K.n(9, 6) });
  K.cyl(R[0], R[3], d + 3, "fittings", "steel", 12); K.cyl(e, f, d + 3, "fittings", "steel", 12);
  var u = unit([f[0] - e[0], f[1] - e[1], f[2] - e[2]]); K.cyl([e[0] - u[0] * 1, e[1] - 4, e[2]], [e[0] - u[0], e[1] + 4, e[2]], 13, "fittings", "steel", 16);
  (o.clips || []).forEach(function (i) { var a = way[i - 1], b = way[i + 1], c = way[i], w = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); K.lathe([[d / 2, -4], [d / 2 + 2.2, -4], [d / 2 + 2.2, 4], [d / 2, 4]], c, w, "fittings", "black", { closed: true, segs: 14 }); });
}
/* outline of a case from a shaft back to a round motor: hugs the motor's edge */
function hugCase(cx, cy, r, mx, my, R, a0, a1, b0, b1) { var P = [], i, n = 18, D = PI / 180; for (i = 0; i <= n; i++) { var a = lerp(b0, b1, i / n) * D; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } for (i = 0; i <= n; i++) { a = lerp(a0, a1, i / n) * D; P.push([mx + Math.cos(a) * R, my + Math.sin(a) * R]); } return P; }
/* bar mount narrow enough to sit between close fork tubes: two posts at |z| = zc. Reads the same params as the shared one (extra, forward, clampDia of the bar) */
function barPosts(K, ctx, p, zc, wd) {
  var F = window.BikeFront.frameOf(ctx.geo), hb = ctx.paramsOf("handlebar") || {}, rb = (hb.clampDia || p.clampDia || ctx.S.barDia || 28.6) / 2, k = kit(ctx), x = F.bar.x + (p.forward || 0), bx = F.bar.x, y = F.bar.y + (p.extra || 0), y0 = F.upBot + F.upH + 0.2, w = rb + 12;
  function arc(a, b, r) { var o = [], i, n = K.n(12, 7); for (i = 0; i <= n; i++) { var t = lerp(a, b, i / n) * PI / 180; o.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } return o; }
  var low = [[bx - 14, y0], [bx + 14, y0], [bx + 13, y0 + (y - y0) * 0.35], [x + w, y - rb * 0.7], [x + w, y - 0.8]].concat(arc(-4, -176, rb + 0.1), [[x - w, y - 0.8], [x - w, y - rb * 0.7], [bx - 13, y0 + (y - y0) * 0.35]]);
  var cap = [[x + w, y + 0.8], [x + w, y + rb * 0.6], [x + w - 4, y + rb * 0.6 + 4]].concat(arc(50, 130, rb + 6), [[x - w + 4, y + rb * 0.6 + 4], [x - w, y + rb * 0.6], [x - w, y + 0.8]], arc(176, 4, rb + 0.1));
  SIDES.forEach(function (s) { k.ext(low, s * (zc - wd / 2), s * (zc + wd / 2), "risers", "alloy", { c: 1.5 }); if (!p.bridge) k.ext(cap, s * (zc - wd / 2), s * (zc + wd / 2), "caps", "alloy", { c: 1.5 }); [-1, 1].forEach(function (i) { [-1, 1].forEach(function (j) { k.bolt([x + i * (rb + 7), y + rb * 0.6 + 3, s * zc + j * (wd / 2 - 6)], [0, 1, 0], 5, { head: "socket", zone: "hardware" }); }); }); });
  if (p.bridge) k.ext(cap, -zc - wd / 2, zc + wd / 2, "caps", "alloy", { c: 1.5 });
  k.g.applyMatrix4(F.M); K.g.add(k.g);
}
/* ===================================================================== shared positions */
/* the plank: outline of the box beam in the side view */
var BEAM = [[344, 592, 14], [423, 633, 60], [502, 685, 60], [561, 727], [674, 803], [719, 835], [811, 899, 5], [865, 798, 5], [847, 782], [798, 742], [739, 698], [636, 627], [581, 586], [522, 545], [443, 497, 30], [401, 484, 18], [379, 496, 16], [356, 518, 16], [346, 545, 12]];
/* its top wall dips at the back so the shock can lie in it */
var WALL = [[366, 574, 10], [440, 610, 20], [486, 662, 20], [561, 725], [674, 801], [719, 833], [806, 894, 5], [860, 796, 5], [847, 784], [798, 744], [739, 700], [636, 629], [581, 588], [522, 547], [443, 499, 30], [401, 486, 18], [379, 498, 16], [358, 519, 16], [352, 545, 12]];
var TILT = 0.605; /* 34.7 degrees */
var HW = 52;
function armZ(x) { return 82.5 + (430 - x) * 0.029; } /* middle of the arm, right side */
var ARMW = 24, AXA = 0.17; /* arm width; slope of the axle slot */
var MOTOR = [578, 423], RAIL = [[799, 746, 59, 30, 15], [763, 658, 59, 28, 15], [733, 575, 62, 27, 15], [699, 481, 67, 26, 16], [667, 403, 74, 26, 18], [651, 358, 79, 25, 20], [622, 338, 82, 24, 22], [580, 328, 84, 24, 22], [536, 332, 87, 24, 22], [500, 350, 91, 26, 20]];
function plateZ(y) { return soft([[330, 97], [352, 103], [380, 107], [448, 107], [470, 93], [501, 73], [545, 60]], y, 14); }
var SEATBASE = [[66, 798], [104, 808], [174, 789], [253, 771], [332, 753], [382, 739], [470, 731]];
function castZ(x) { return soft([[330, 50], [400, 57], [436, 64], [545, 65]], x, 20); }

/* ===================================================================== FRAME */
add("frame", "beam", function (K, ctx) {
  var F = "frame", P = "powder", O = rnd(BEAM, 40, 2), Wl = rnd(WALL, 30, 2), h0 = ctx.P.headBottom, u = ctx.head.dir, L = ctx.S.headTubeLen;
  /* four walls, then a flat side sheet each side with a narrow bevel */
  K.ext(Wl, -45, 45, F, P, { c: 0, holes: [inset(Wl, 7)] });
  SIDES.forEach(function (s) {
    K.ext(O, -8, 8, F, P, { c: 7.5, ct: 7.5, map: function (x, y, z) { return [x, y, s * (z < 0 ? 44.5 + z * 0.05 : 44.5 + z * 0.94)]; } });
  });
  /* gusset: the box narrows to the head tube */
  var A = [[[806, 895], [860, 795], 47], [[832, 911], [878, 783], 43], [[852, 920], [904, 789], 36], [[869, 917], [930, 805], 29]];
  K.loft(A.map(function (q) {
    var a = q[0], b = q[1], d = unit([b[0] - a[0], b[1] - a[1]]), len = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, m = mix(a, b, 0.5), o = [], n = K.n(3, 1), r = 9;
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (c, i) { for (var j = 0; j <= n; j++) { var t = (i + j / n) * PI / 2, v = c[0] * (len - r) + Math.cos(t) * r, z = c[1] * (q[2] - r) + Math.sin(t) * r; o.push([m[0] + d[0] * v, m[1] + d[1] * v, z]); } }); return o;
  }), F, P, { steps: K.n(4, 2), crease: 35 });
  K.lathe([[21, 0], [30, 0], [31.5, 1.5], [31.5, 15], [29.5, 19], [29.5, L - 19], [31.5, L - 15], [31.5, L - 1.5], [30, L], [21, L]], h0, u, F, P, { closed: true, segs: 38 });
  [[-0.6, 9], [L - 8.4, 9]].forEach(function (q) { K.lathe([[14, 0], [22, 0], [22, q[1]], [14, q[1]]], [h0[0] + u.x * q[0], h0[1] + u.y * q[0], 0], u, "bare", "steel", { closed: true, segs: 28 }); });
  K.weld([901, 912, 27], [0.45, -0.9, 0], 5, F, 2);
  SIDES.forEach(function (s) {
    /* plain label plate on the gusset */
    K.ext(rrect(860, 852, 26, 46, 3, 0.49), s * 39, s * 42.4, "bare", "alloy", { c: 0.5, map: function (x, y, z) { return [x, y, z - s * (x - 860) * 0.17]; } });
    /* cast pivot plate, sweeping out from the beam */
    var pv = rnd([[445, 505], [440, 462], [420, 426], [409, 402], [418, 378], [448, 350], [480, 336], [533, 330], [536, 352], [511, 385], [500, 424], [505, 472], [519, 501], [525, 546], [484, 520]], 10, 3);
    K.sheet(pv, function (x, y, w) { return [x, y, s * (plateZ(y) + w)]; }, 12, F, P, { edge: 13, holes: [circle(437, 404, 9, 20)], crease: 42 });
    K.ring(437, 404, s * 105.5, s * 109, 13, 21, F, P);
    K.tube([[449, 498, s * (plateZ(498) - 1)], [446, 462, s * (plateZ(462) - 0.5)], [457, 430, s * 106.4]], 5, F, P, { bend: 20, segs: 8 });
    /* raised web over the motor */
    var web = rnd([[524, 548], [581, 588], [625, 629], [637, 632], [645, 617], [620, 560], [601, 512], [596, 503], [561, 501], [528, 484], [514, 501]], 7, 3);
    K.ext(web, s * 44, s * 60, F, P, { c: 4, ct: 4 });
    K.ext(rnd([[552, 548], [583, 571], [612, 596], [602, 560], [586, 523], [560, 521], [540, 516], [533, 526]], 6, 3), s * 59, s * 63, F, P, { c: 2.6, ct: 3 });
    /* down rail and cradle, one flat bar */
    K.bar(RAIL, s, F, P, { r: 4, bend: 26 });
    K.weld([789, 727, s * 60], [0.4, 0.9, 0], 26, F, 2, [0.7, 0.7, 0]);
    /* lugs on the beam: seat subframe and shock bolt through them */
    K.ext(rnd([[404, 612], [408, 648], [428, 660], [440, 690], [452, 708], [498, 716], [520, 714], [540, 702], [560, 716], [540, 690], [470, 640]], 6, 3), s * 39, s * 51.4, F, P, { c: 1.4, holes: [[456, 690, 5.4], [507, 701, 4.4], [429, 640, 4.4]] });
    K.ring(456, 690, s * 17, s * 39.2, 5.4, 11, F, P);
  });
  /* cross members (hidden: a guess) */
  K.rod(650, 352, -72, 72, 22, F, P); K.rod(480, 350, -90, 90, 20, F, P);
  SIDES.forEach(function (s) { K.weld([650, 352, s * 70], [0, 0, 1], 22, F, 2); });
});

/* ===================================================================== SUBFRAME */
add("subframe", "vArm", function (K) {
  var F = "subframe", P = "powder";
  SIDES.forEach(function (s) {
    var o = rnd([[337, 750], [374, 737], [423, 712], [455, 702], [470, 690], [435, 666], [416, 653], [405, 638], [410, 616], [432, 611], [482, 648], [522, 678], [539, 698], [532, 714], [507, 730], [482, 736], [433, 740], [384, 746]], 9, 3);
    K.sheet(o, function (x, y, w) { return [x, y - (x < 500 && y > 720 ? 2.5 : 0), s * (castZ(x) + w)]; }, 11.5, F, P, { edge: 12, crease: 42 });
    /* raised edge along the casting */
    K.tube([[352, 747, 0], [400, 734, 0], [440, 727, 0], [500, 717, 0], [521, 703, 0], [508, 684, 0], [470, 655, 0], [430, 627, 0]].map(function (p) { return [p[0], p[1], s * (castZ(p[0]) - 0.4)]; }), 5, F, P, { bend: 14, segs: 8 });
    [[507, 701], [429, 640]].forEach(function (q) { K.ring(q[0], q[1], s * 63, s * 67, 4.5, 10, F, P); });
  });
  /* black plastic seat base from the castings to the tail */
  var X = [470, 400, 332, 253, 174, 110, 68], W = [38, 37, 38, 40, 39, 36, 32];
  K.loft(X.map(function (x, i) { var y = tab(SEATBASE, x), w = W[i]; return [[x, y - 13, w], [x, y - 3, w], [x, y, w - 4], [x, y, w * 0.4], [x, y, -w * 0.4], [x, y, 4 - w], [x, y - 3, -w], [x, y - 13, -w]]; }), "base", "plastic", { open: true, thickness: 3, steps: 2, crease: 32 });
  if (!K.lite) [380, 300, 220, 140].forEach(function (x) { K.box([4, 9, 66], [x, tab(SEATBASE, x) - 7, 0], [0, 0, 0], "base", "plastic", 1); });
});

/* ===================================================================== SWINGARM: open A */
add("swingarm", "openA", function (K, ctx) {
  var F = "arm", P = "powder";
  var o = rnd([[-54, 300, 9], [14, 342], [72, 376], [131, 409], [190, 443], [221, 466], [251, 481, 18], [283, 480, 20], [317, 461], [371, 441], [430, 434], [457, 424, 16], [466, 404, 14], [454, 383, 14], [430, 380], [376, 394], [327, 390], [258, 372], [190, 348], [112, 322], [55, 297], [32, 272, 14], [-36, 262, 10], [-48, 280, 8]], 24, 3);
  var win = rnd([[74, 341, 7], [141, 374], [190, 401], [238, 434, 10], [264, 441, 12], [294, 432, 14], [337, 414, 7], [307, 402, 16], [249, 389], [200, 373], [141, 350], [100, 337, 8]], 20, 3);
  var slot = rrect(0, 285, 56, 17, 7, AXA, 3);
  SIDES.forEach(function (s) {
    K.ext(o, -ARMW / 2, ARMW / 2, F, P, { c: 5, ct: 5, soft: true, crease: 34, holes: [win, slot], map: function (x, y, z) { return [x, y, s * armZ(x) + z]; } });
    K.ring(437, 404, s * 76, s * 95, 9.5, 21, F, P); K.ring(437, 404, s * 94.6, s * 95.6, 9.5, 17, "seals", "rubber");
    /* cast ears that carry the shock */
    var t = [[231, 521, 6], [226, 536, 10], [238, 547, 10], [252, 541, 8], [267, 528], [300, 480], [292, 452], [262, 440], [240, 452], [234, 480], [229, 501]];
    K.ext(rnd(t, 9, 3), s * 17, s * 31, F, P, { c: 2, holes: [[238, 534, 5.4], rnd([[251, 484], [262, 486], [252, 507], [245, 508]], 4, 3)] });
    K.ring(238, 534, s * 30.5, s * 33, 5.4, 11, F, P);
  });
  /* bridge */
  var B = [[-80, 34, 36], [-56, 40, 42], [0, 42, 44], [56, 40, 42], [80, 34, 36]];
  K.loft(B.map(function (b) { var R = rrect(266, 461, b[1], b[2], 12, 0.1, K.n(4, 2)); return R.map(function (q) { return [q[0], q[1], b[0]]; }); }), F, P, { steps: K.n(3, 1), crease: 40 });
  SIDES.forEach(function (s) { K.weld([266, 461, s * 73], [0, 0, 1], 41, F, 2.2); });
  /* chain rubs on this, right side */
  K.ext(rnd([[326, 402], [330, 412], [396, 420], [410, 415], [404, 398], [372, 398]], 4, 3), 51, 71, "slider", "plastic", { c: 1.5 });
});

/* ===================================================================== AXLE BLOCKS */
add("axleBlocks", "blocks", function (K, ctx, p) {
  var M = "block", ca = Math.cos(AXA), sa = Math.sin(AXA), z1 = armZ(0) + ARMW / 2;
  function at(a, h) { return [a * ca - h * sa, 285 + a * sa + h * ca]; }
  SIDES.forEach(function (s) {
    K.ext(rrect(0, 285, 37, 34, p.r || 4, AXA, 3), s * (z1 - 2.5), s * (z1 + 5), M, "alloy", { c: 1.2, holes: [[0, 285, 6.3]] });
    K.ext(rrect(0, 285, 30, 15.5, 2, AXA, 2), s * (z1 - ARMW), s * (z1 - 2), M, "alloy", { c: 0.6, holes: [[0, 285, 6.3]] });
    var a = at(-58, -1), b = at(-14, 0), z = s * armZ(-20);
    K.cyl([a[0], a[1], z], [b[0], b[1], z], 7, "bare", "steel").bolt([a[0] - 1, a[1], z], [-ca, -sa, 0], 7, { zone: "bare" });
    K.lathe([[4, 0], [8, 0], [8, 5], [4, 5]], [at(-51, -1)[0], at(-51, -1)[1], z], [-ca, -sa, 0], "bare", "steel", { closed: true, segs: 6 });
    if (p.pocket) [-1, 1].forEach(function (i) { [-1, 1].forEach(function (j) { var q = at(i * 12, j * 11); K.lathe([[0, 0], [2.6, 0], [2.6, 0.5], [0, 0.5]], [q[0], q[1], s * (z1 + 4.8)], [0, 0, s], "bare", "black", { segs: 10 }); }); });
    if (!K.lite) K.boxes([0.9, 6, 0.6], [0, 1, 2, 3, 4].map(function (i) { var q = at(24 + i * 5, 14); return [[q[0], q[1], s * (z1 + 0.1)], [0, 0, AXA]]; }), "bare", "steel", 0.1);
  });
});

/* ===================================================================== SHOCK, lying back with its reservoir above */
add("shock", "laidBack", function (K, ctx) {
  var a = ctx.P.shockTop, b = ctx.P.shockBottom, d = unit([b[0] - a[0], b[1] - a[1]]), n = [d[1], -d[0]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (n[1] < 0) n = [-n[0], -n[1]];
  function at(t, h, z) { return [a[0] + d[0] * t + n[0] * (h || 0), a[1] + d[1] * t + n[1] * (h || 0), z || 0]; }
  var D = [d[0], d[1], 0];
  [[a, 0], [b, 1]].forEach(function (q) { K.ring(q[0][0], q[0][1], -12, 12, 9, 14.5, "body", "alloy"); K.ring(q[0][0], q[0][1], -16.5, 16.5, 5.2, 9.2, "bare", "steel", 20); });
  /* head with the arm out to the reservoir, threaded body, shaft */
  K.lathe([[0, 9], [13, 9], [19, 15], [20, 18], [20, 27], [17, 29], [17, 96], [15, 99], [0, 99]], at(0), D, "body", "alloy", { segs: 30 });
  K.loft([[16, 0, 15, 13], [16, 24, 13, 12], [20, 46, 11, 10]].map(function (q) { var o = [], i; for (i = 0; i < 12; i++) { var t = i / 12 * 2 * PI, c = at(q[0] + 6 + Math.cos(t) * q[3], q[1], Math.sin(t) * q[2]); o.push(c); } return o; }), "body", "alloy", { steps: 2 });
  K.lathe([[17, 30], [25, 30], [27.5, 31], [27.5, 36], [26, 37], [17, 37]], at(0), D, "collar", "alloy", { closed: true, segs: 34 });
  K.cyl(at(97), at(len - 13), 12, "shaft", "steel"); K.lathe([[6, 0], [12, 1], [14, 8], [11, 14], [13, 20], [9, 27], [6, 27]], at(len - 62), D, "bare", "rubber", { segs: 22 });
  K.lathe([[6, len - 35], [26, len - 35], [28.5, len - 34], [28.5, len - 28], [24, len - 25], [14, len - 21], [11, len - 12], [6, len - 12]], at(0), D, "collar", "alloy", { closed: true, segs: 34 });
  /* tight coils at the top, wide ones at the bottom */
  K.coil(at(40), at(len - 38), 23.6, 6.8, 9.6, "spring", function (t) { return 0.62 * t + 0.38 * t * t * t; });
  /* reservoir with coloured cap, clear of the coils */
  K.lathe([[0, 22], [12, 22], [15, 24], [16, 28], [16, 112], [15, 114], [0, 114]], at(0, 56), D, "reservoir", "alloy", { segs: 28 });
  K.lathe([[0, 0], [14, 0], [15, 1], [15, 6], [13, 8], [6, 8], [5, 7], [0, 7]], at(114, 56), D, "cap", "alloy", { segs: 28 });
  K.lathe([[0, 0], [5, 0], [5, 5], [0, 5]], at(122, 56), D, "bare", "steel", { segs: 12 });
  /* red rebound screw at the lower eye */
  K.lathe([[0, 0], [7.5, 0], [7.5, 6], [6, 8], [0, 8]], at(len - 19, 10), [n[0], n[1], 0], "adjuster", "alloy", { segs: 18 });
});

/* ===================================================================== BELLY GUARD: bent sheet */
var BELLY = [[725, 471], [712, 436], [693, 395], [670, 361], [651, 341], [620, 325], [578, 313], [534, 313]];
add("skidPlate", "belly", function (K, ctx, p) {
  var c = new T3.CatmullRomCurve3(BELLY.map(function (q) { return new T3.Vector3(q[0], q[1], 0); }), false, "centripetal"), len = c.getLength(), t = p.t || 3, fl = p.flange || 15;
  function hw(u) { return tab([[0, 53], [110, 55], [170, 61], [len, 64]], u); }
  function f(u, v, w) {
    var k = clamp(u / len, 0, 1), q = c.getPointAt(k), d = c.getTangentAt(k), n = [-d.y, d.x], W = hw(u), a = Math.abs(v), sg = v < 0 ? -1 : 1, R = 9, x0 = W - R, z, h; if (n[0] < 0) n = [-n[0], -n[1]];
    if (a <= x0) { z = a; h = w; } else { var th = (a - x0) / R; if (th < PI / 2) { z = x0 + Math.sin(th) * (R + w); h = Math.cos(th) * (R + w) - R; } else { z = x0 + R + w; h = -R - (a - x0 - R * PI / 2); } }
    return [q.x + n[0] * h, q.y + n[1] * h, sg * z];
  }
  var ext = fl - 4, L = [], i, N = 14; for (i = 0; i <= N; i++) { var u = len * i / N; L.push([u, hw(u) + ext + (i === 0 || i === N ? -9 : 0)]); }
  var P = L.concat(L.slice().reverse().map(function (q) { return [q[0], -q[1]]; })), H = [];
  if (!p.plain) for (i = -3; i <= 3; i++) H.push(rrect(20, i * 13, 28, 6.5, 3, i < 0 ? -0.35 : 0.35, 3)); else for (i = -2; i <= 2; i++) H.push(circle(40, i * 20, 6, 14));
  if (!p.plain) for (i = 0; i < 5; i++) SIDES.forEach(function (s) { H.push(rrect(62 + i * 15, s * (hw(62) - 15), 7, 7, 1.5, 0, 2)); });
  K.sheet(P, f, t, "plate", p.plain ? "alloy" : "plastic", { edge: K.n(9, 15), holes: H, crease: 40 });
  /* it hangs on the rails and the cross tube */
  SIDES.forEach(function (s) { [[704, 455, 53], [598, 322, 63]].forEach(function (q) { K.cyl([q[0], q[1], s * (q[2] - 5)], [q[0], q[1], s * (q[2] + 13)], 9, "bolts", "steel"); }); });
});

/* ===================================================================== PEGS */
add("pegs", "saw", function (K, ctx, p) {
  var c = [511, 346], y = c[1] - (p.drop || 0), plat = p.type === "plat", z0 = 104, tip = 196 + (p.extra || 0), dep = p.depth || 46, B = "body", P = "powder";
  SIDES.forEach(function (s) {
    K.ext(rnd([[488, 354], [496, 364], [528, 362], [535, 350], [530, y - 14], [496, y - 14]], 6, 3), s * (plateZ(346) - 0.2), s * (plateZ(346) + 5), "mount", P, { c: 1.2 });
    [-14, 14].forEach(function (x) { K.box([6, 26, 20], [c[0] + x, y, s * (z0 + 12)], [0, 0, 0], "mount", P, 2.5); });
    K.cyl([c[0] - 21, y, s * (z0 + 14)], [c[0] + 21, y, s * (z0 + 14)], 8, "bare", "steel"); K.coil([c[0] + 5, y, s * (z0 + 14)], [c[0] + 11, y, s * (z0 + 14)], 6.4, 1.8, 3, "bare");
    K.box([20, 15, 22], [c[0] - 2, y - 1, s * (z0 + 23)], [0, 0, 0], B, P, 4);
    var a = z0 + 32, m = (a + tip) / 2, L = tip - a, n = Math.round(L / 9), pin = [];
    if (plat) { [-dep / 2 + 3, dep / 2 - 3].forEach(function (x) { K.box([6, 13, L], [c[0] + x, y + 1, s * m], [0, 0, 0], B, P, 2.5); }); [a + 3, m, tip - 3].forEach(function (z) { K.box([dep, 12, 6], [c[0], y + 1, s * z], [0, 0, 0], B, P, 2.5); }); K.box([5, 10, L], [c[0], y, s * m], [0, 0, 0], B, P, 2); for (var i = 0; i < 4; i++) [-dep / 2 + 3, dep / 2 - 3].forEach(function (x) { pin.push([[c[0] + x, y + 9, s * lerp(a + 4, tip - 5, i / 3)], [0, 0, 0]]); }); K.boxes([4, 7, 4], pin, "pins", "steel", 1.6); }
    else [-dep / 2 + 3, 0, dep / 2 - 3].forEach(function (x, j) { /* three toothed rails */
      var o = [[a, -7], [tip, -7]], i, h = j === 1 ? 4 : 7; for (i = n; i > 0; i--) { var q = lerp(a, tip, i / n); o.push([q, h - 5], [q - L / n / 2, h]); } o.push([a, h - 5]);
      K.ext(o, c[0] + x - 2.5, c[0] + x + 2.5, B, P, { c: 0.4, map: function (u, v, w) { return [w, y + 1 + v, s * u]; } });
    });
    if (!plat) [a + 3, tip - 3].forEach(function (z) { K.box([dep, 11, 6], [c[0], y - 1, s * z], [0, 0, 0], B, P, 2.5); });
  });
});

/* ===================================================================== KICKSTAND (no photo: a guess) */
add("kickstand", "side", function (K, ctx, p) {
  var F = "stand", P = "powder", dia = p.dia || 18, a = [540, 327], z = -99, f = [560, 9, -208];
  K.ext(rnd([[518, 340], [560, 338], [562, 322], [548, 312], [530, 312], [518, 324]], 6, 3), -106.5, -99, F, P, { c: 1, holes: [[540, 326, 5]] });
  K.ext(link([[540, 326, 13], [545, 296, 9]]), -115.5, -107, F, P, { c: 1.2 });
  K.tube([[544, 300, -111], [547, 282, -115], f], dia, F, P, { bend: 24, segs: 16 });
  K.box([p.foot ? 54 : 46, 7, p.foot ? 40 : 30], [f[0] + 2, 4.5, f[2] - 3], [0, 0, 0], F, P, 3);
  K.bolt([540, 326, -115.5], [0, 0, -1], 10, { zone: "bare" }).coil([522, 332, -112], [549, 262, -125], 5, 1.8, 14, "spring");
  K.cyl([522, 334, -104], [522, 334, -116], 5, "bare", "steel");
});

/* ===================================================================== CHAIN GUARD, right side */
add("chainGuard", "blade", function (K, ctx) {
  var o = rnd([[-128, 418, 1], [12, 431], [110, 437], [181, 445, 3], [184, 440, 3], [125, 416, 8], [74, 392, 10], [29, 349, 8], [12, 343, 8], [-9, 353, 8]], 10, 3);
  var H = [[[-60, 410, 3], [-6, 414, 4], [4, 372, 3]], [[14, 415, 4], [62, 418, 4], [28, 372, 3]], [[78, 419, 4], [140, 426, 3], [92, 408, 3]]].map(function (h) { return rnd(h, 4, 3); });
  K.ext(o, 69.5, 73, "guard", "plastic", { c: 0.8, holes: H });
  K.ext(rnd([[-122, 419, 1], [12, 431], [110, 437], [180, 445, 2], [180, 441, 2], [110, 432], [12, 426], [-116, 415, 1]], 3, 2), 60, 73, "guard", "plastic", { c: 0.8 });
  [[118, 416], [30, 356]].forEach(function (q) { K.rod(q[0], q[1], 72, armZ(q[0]) - ARMW / 2 + 3, 9, "bracket", "steel"); K.bolt([q[0], q[1], 69.5], [0, 0, -1], 4, { head: "button", zone: "bracket" }); });
});

/* ===================================================================== FASTENERS */
add("fasteners", "set", function (K, ctx, p) {
  var Z = p.zone || "bolts", h = p.head || "button", o = { zone: Z, head: h, washer: true }, hx = { zone: Z, head: p.head || "hex", washer: true }, has = function (s) { return !ctx.partParams(s).none; };
  function thru(x, y, z, d, r) { K.bolt([x, y, z], [0, 0, 1], d, hx).bolt([x, y, -z], [0, 0, -1], d, { zone: Z, nut: true, washer: true }).rod(x, y, -z, z, r, Z, "steel", 12); }
  K.lathe([[0, 0], [15, 0], [17, 1.5], [17, 3.5], [13, 5], [11, 3], [0, 3]], [437, 404, 108.6], [0, 0, 1], Z, "steel", { segs: 28 }).lathe([[0, 0], [15, 0], [17, 1.5], [17, 3.5], [13, 5], [11, 3], [0, 3]], [437, 404, -108.6], [0, 0, -1], Z, "steel", { segs: 28 }).rod(437, 404, -108.6, 108.6, 17, Z, "steel", 18);
  if (has("shock")) { thru(238, 534, 33, 10, 10); thru(456, 690, 51.6, 10, 10); }
  SIDES.forEach(function (s) {
    var d = [0, 0, s];
    [[771, 684, 67.2], [745, 611, 68.4], [711, 517, 73], [652, 357, 89]].forEach(function (q) { K.bolt([q[0], q[1], s * q[2]], d, 8, o); });
    if (has("subframe")) [[507, 701], [429, 640]].forEach(function (q) { K.bolt([q[0], q[1], s * 67], d, 8, o); });
    [[546, 508], [588, 511]].forEach(function (q) { K.bolt([q[0], q[1], s * 60], d, 8, o); });
    [[603, 333, 95], [560, 329, 97]].forEach(function (q) { K.bolt([q[0], q[1], s * q[2]], d, 8, o); });
    if (has("pegs")) [[500, 357], [525, 355]].forEach(function (q) { K.bolt([q[0], q[1], s * (plateZ(346) + 5)], d, 7, o); });
  });
});

/* ===================================================================== MOTOR and its two round covers */
add("motor", "twin", function (K, ctx, p) {
  var x = MOTOR[0], y = MOTOR[1], c = [x, y, 0], Z = [0, 0, 1], i, L = [];
  K.lathe([[0, -62], [66, -62], [68, -60], [68, 62], [66, 64], [0, 64]], c, Z, "case", "alloy", { segs: 60 });
  for (i = 0; i < K.n(9, 5); i++) { var h = lerp(-50, 50, i / K.n(8, 4)); K.lathe([[67, h - 1.8], [74, h - 1.2], [74, h + 1.2], [67, h + 1.8]], c, Z, "case", "alloy", { closed: true, segs: 60 }); }
  /* ears up to the web and down to the cradle */
  SIDES.forEach(function (s) { K.ext(link([[546, 508, 11], [560, 480, 16]]), s * 30, s * 44.6, "case", "alloy", { c: 1.5 }); K.ext(link([[588, 511, 11], [590, 480, 16]]), s * 30, s * 44.6, "case", "alloy", { c: 1.5 }); K.ext(link([[603, 333, 10], [560, 329, 10], [580, 360, 26]]), s * 54, s * 74, "case", "alloy", { c: 2 }); });
  /* right cover: rim, ring of small ribs, flat disc with four screws, cable lug */
  K.lathe([[0, 63], [76, 63], [77.5, 65], [77.5, 79], [74.5, 82.5], [70, 83], [69, 80.5], [57, 80.5], [56, 83], [53, 87], [51, 88], [0, 88]], c, Z, "cover", "powder", { segs: K.n(64, 36) });
  var n = p.finned ? 36 : 28; for (i = 0; i < n; i++) { var t = i / n * 2 * PI; L.push([[x + Math.cos(t) * 63, y + Math.sin(t) * 63, 81.6], [0, 0, t]]); } K.boxes([13, 3, p.finned ? 9 : 4.4], L, "cover", "powder", 0.8);
  if (p.finned) for (i = 0; i < 5; i++) K.lathe([[14 + i * 8, 87.5], [18 + i * 8, 87.5], [17.5 + i * 8, 92], [14.5 + i * 8, 92]], c, Z, "cover", "powder", { closed: true, segs: 44 });
  for (i = 0; i < 4; i++) { t = (i + 0.5) * PI / 2; K.bolt([x + Math.cos(t) * 44, y + Math.sin(t) * 44, 87.6], Z, 5, { head: "button" }); }
  K.lathe([[0, 0], [11, 0], [11, 6], [9, 8], [0, 8]], [626, 461, 80], Z, "bolts", "steel", { segs: 24 }).bolt([626, 461, 88], Z, 7);
});
add("motorCover", "pocketed", function (K) {
  var x = MOTOR[0], y = MOTOR[1], c = [x, y, 0], Z = [0, 0, -1], H = [], i, n = 16;
  K.lathe([[0, 61], [76, 61], [77.5, 63], [77.5, 80], [0, 80]], c, Z, "cover", "powder", { segs: K.n(64, 36) });
  for (i = 0; i < n; i++) { var t = i / n * 2 * PI; H.push(rrect(x + Math.cos(t) * 62.5, y + Math.sin(t) * 62.5, 17, 11, 5, t, K.n(4, 2))); }
  K.ext(circle(x, y, 77.5, K.n(64, 32)), -79.5, -92, "cover", "powder", { c: 2.5, holes: H });
  K.lathe([[0, 91], [47, 91], [49, 92.5], [47, 95], [0, 95]], c, Z, "disc", "powder", { segs: 48 });
  for (i = 0; i < 4; i++) { t = (i + 0.5) * PI / 2; K.bolt([x + Math.cos(t) * 39, y + Math.sin(t) * 39, -94.8], Z, 5, { head: "button" }); }
});
/* gear case from the motor back to the front sprocket; the pivot bolt runs through its hollow shaft (hidden: a guess) */
add("primaryDrive", "gearCase", function (K, ctx) {
  var o = hugCase(437, 404, 33, MOTOR[0], MOTOR[1], 75.5, 226, 122, 78, 284), Z = [0, 0, 1];
  K.ext(o, -52, 42, "housing", "alloy", { c: 5, soft: true });
  K.ext(inset(o, 9), 41, 46, "housing", "alloy", { c: 2 }).ext(inset(o, 9), -51, -56, "housing", "alloy", { c: 2 });
  [[437, 378], [414, 416], [462, 436], [478, 382]].forEach(function (q) { K.bolt([q[0], q[1], 42], Z, 5, { head: "socket" }).bolt([q[0], q[1], -52], [0, 0, -1], 5, { head: "socket" }); });
  K.lathe([[9.2, 44], [22, 44], [22, 48], [16, 50], [9.2, 50]], [437, 404, 0], Z, "seal", "rubber", { closed: true, segs: 28 });
  K.lathe([[9.2, 48], [12, 48], [12, 52], [11, 53], [9.2, 53]], [437, 404, 0], Z, "shaft", "steel", { closed: true, segs: 28 });
  if (!K.lite) [-30, -10, 10, 30].forEach(function (z) { K.box([54, 3, 4], [474, 442.5, z], [0, 0, 0.57], "housing", "alloy", 1); });
});

/* ===================================================================== BATTERY, inside the beam */
add("battery", "slim", function (K) {
  var d = [Math.cos(TILT), Math.sin(TILT)], n = [-d[1], d[0]], C = [667, 723], r = [0, 0, TILT];
  function at(a, h, z) { return [C[0] + d[0] * a + n[0] * h, C[1] + d[1] * a + n[1] * h, z || 0]; }
  K.box([326, 98, 82], at(0, 0), r, "case", "plastic", 7);
  [-157, 157].forEach(function (a) { K.box([20, 101, 85], at(a, 0), r, "ends", "plastic", 6); });
  SIDES.forEach(function (s) { [-26, 0, 26].forEach(function (h) { K.box([284, 6, 3], at(0, h, s * 41.6), r, "ends", "plastic", 1.2); }); });
  K.tube([at(168, 44, -22), at(178, 40, -22), at(178, 40, 22), at(168, 44, 22)], 6, "handle", "rubber", { bend: 8, segs: 8 });
  K.box([16, 24, 36], at(172, -24), r, "plug", "plastic", 3); K.box([14, 18, 26], at(172, 8), r, "plug", "plastic", 3);
  [[-120, -40], [120, -40]].forEach(function (q) { SIDES.forEach(function (s) { K.bolt(at(q[0], q[1], s * 41), [0, 0, s], 5, { head: "button" }); }); });
});

/* ===================================================================== CONTROLLER with the hourglass ribs */
add("controller", "hourglass", function (K, ctx) {
  var H = 100, W = 58, a = [725, 481], b = [790, 668], u = unit([b[0] - a[0], b[1] - a[1]]), n = [u[1], -u[0]], C = mix(a, b, 0.5), i, k, v, m = K.n(16, 9);
  function P(v, z, h) { return [C[0] + u[0] * v * H + n[0] * h, C[1] + u[1] * v * H + n[1] * h, z]; }
  function slab(h0, h1, w, v0, v1, zone, r) { var q = [[w - r, v1], [w, v1 - r / H], [w, v0 + r / H], [w - r, v0], [r - w, v0], [-w, v0 + r / H], [-w, v1 - r / H], [r - w, v1]]; K.loft([h0, h1 - 1.2, h1].map(function (h, j) { return q.map(function (c) { var f = j === 2 ? 0.985 : 1; return P(c[1] * f, c[0] * f, h); }); }), zone, "powder", { steps: 1, crease: 30 }); }
  slab(-8, 3, W, -1, 1, "case", 5); slab(-40, -7.6, 36.5, -0.7, 0.93, "ends", 5);
  function rib(line, w, h, zone, h0) { var A = [], j; for (j = 0; j < line.length; j++) { var p = line[j], q0 = line[Math.max(0, j - 1)], q1 = line[Math.min(line.length - 1, j + 1)], dv = (q1[0] - q0[0]) * H, dz = q1[1] - q0[1], l = Math.hypot(dv, dz) || 1, ev = -dz / l * w / 2 / H, ez = dv / l * w / 2; A.push([P(p[0] - ev, p[1] - ez, h0), P(p[0] - ev, p[1] - ez, h), P(p[0] + ev, p[1] + ez, h), P(p[0] + ev, p[1] + ez, h0)]); } K.loft(A, zone, zone === "tips" ? "alloy" : "powder", { steps: 1, crease: 30 }); }
  var mid = [6, 13.5, 21, 28.5, 36], end = [23, 30.5, 38, 45.5, 52];
  for (i = 0; i < 5; i++) SIDES.forEach(function (s) { var L = []; for (k = 0; k <= m; k++) { v = -0.92 + 1.84 * k / m; L.push([v, s * lerp(mid[i], end[i], Math.pow(Math.min(1, Math.abs(v) / 0.92), 1.7))]); } rib(L, 3.3, 13, "case", 2); rib(L, 2.3, 14.2, "tips", 12.6); });
  SIDES.forEach(function (s) { for (i = 0; i < 5; i++) { var e = 0.92 - i * 0.12, w = lerp(4, 19.5, Math.pow(Math.max(0, e) / 0.92, 1.7)) - 1.5; if (w < 4) continue; var L = [[s * e, -w], [s * (e - 0.1 * w / 18), 0], [s * e, w]]; rib(L, 3.2, 13, "case", 2); rib(L, 2.2, 14.2, "tips", 12.6); } });
  [0.95, -0.95].forEach(function (v) { SIDES.forEach(function (s) { K.bolt(P(v, s * 54.5, 3), [n[0], n[1], 0], 4, { head: "button" }); }); });
  [-26, 0, 26].forEach(function (z) { K.box([18, 12, 18], P(-0.74, z, -24), [0, 0, 0.33], "plugs", "plastic", 2); });
  /* tabs back to the rails */
  SIDES.forEach(function (s) { [0.55, -0.35].forEach(function (v) { K.box([16, 18, 16], P(v, s * 43.5, -14), [0, 0, 0.33 - PI / 2], "bracket", "powder", 1.5); }); });
});

/* ===================================================================== WIRING */
add("wiring", "routed", function (K, ctx) {
  var sp = function (P, d, z) { K.tube(P, d, z, "rubber", { spline: true, step: K.n(9, 14), segs: K.n(8, 6) }); };
  [["phaseU", -16], ["phaseV", 0], ["phaseW", 16]].forEach(function (q) { sp([[612, 480, q[1]], [640, 520, q[1]], [672, 530, q[1] * 1.3], [704, 515, q[1] * 1.6], [717, 521, q[1] * 1.6]], 8, q[0]); });
  sp([[800, 812, -10], [806, 780, -14], [786, 734, -15], [764, 690, -14], [752, 662, -14]], 9, "power"); sp([[800, 812, 10], [806, 780, 14], [786, 734, 15], [764, 690, 14], [752, 662, 14]], 9, "ground");
  /* silver lug on the right cover: its lead tucks in behind the ribbed cover */
  sp([[626, 461, 92], [642, 474, 90], [655, 492, 74], [662, 512, 46], [668, 540, 30]], 6.5, "lead"); K.lathe([[0, 0], [6, 0], [6, 4], [0, 4]], [626, 461, 89], [0, 0, 1], "lead", "rubber", { segs: 16 });
  /* main loom: controller, behind the duct, up the back of the head to the bars */
  sp([[764, 664, 26], [784, 676, 40], [802, 694, 54.5], [828, 737, 55], [852, 776, 53], [848, 830, 48], [842, 878, 46], [856, 903, 41], [866, 914, 36]], 8.5, "loom");
  /* tail light lead under the seat base */
  sp([[470, 713, 30], [400, 723, 30], [332, 739, 31], [253, 757, 32], [174, 775, 32], [110, 788, 24], [70, 788, 8]], 5, "loom");
  sp([[670, 603, -30], [690, 610, -24], [716, 620, -20], [735, 612, -20]], 6.5, "charge");
  [[802, 694, 54.5], [848, 830, 48]].forEach(function (p) { K.box([13, 6, 13], p, [0, 0, 0.9], "clips", "black", 1.5); });
});

/* ===================================================================== RIBBED COVERS (left one holds the charge port) */
add("sidePanels", "ribbed", function (K, ctx) {
  var o = rnd([[648, 618], [699, 656], [752, 692], [740, 657], [727, 600], [698, 522], [676, 474], [659, 446], [640, 472], [605, 500], [609, 520]], 5, 3), e = unit([64, 178]), nn = [-e[1], e[0]], inn = inset(o, 7), port = ctx.P.chargePort;
  SIDES.forEach(function (s) {
    K.ext(o, s * 38, s * 51, "cover", "plastic", { c: 2.2, holes: s < 0 ? [[port[0], port[1], 13.6]] : [] });
    for (var i = 0; i < 5; i++) {
      var c = [703 + nn[0] * i * 13, 590 + nn[1] * i * 13], q = cutLine(inn, [c[0] - e[0] * 170, c[1] - e[1] * 170], [c[0] + e[0] * 170, c[1] + e[1] * 170]); if (!q) continue;
      var run = [q]; if (s < 0 && port) { /* gap round the port */ var a = q[0], b = q[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = ((port[0] - a[0]) * (b[0] - a[0]) + (port[1] - a[1]) * (b[1] - a[1])) / L, h = Math.hypot(a[0] + (b[0] - a[0]) * t / L - port[0], a[1] + (b[1] - a[1]) * t / L - port[1]), R = 28; if (h < R) { var w = Math.sqrt(R * R - h * h); run = []; if (t - w > 14) run.push([a, mix(a, b, (t - w) / L)]); if (L - t - w > 14) run.push([mix(a, b, (t + w) / L), b]); } }
      run.forEach(function (r) { K.bar([[r[0][0], r[0][1], 50, 5, 3], [r[0][0] + e[0] * 5, r[0][1] + e[1] * 5, 52, 6, 7], [r[1][0] - e[0] * 5, r[1][1] - e[1] * 5, 52, 6, 7], [r[1][0], r[1][1], 50, 5, 3]], s, "ribs", "plastic", { r: 2, bend: 0 }); });
    }
    [[654, 612], [738, 678], [664, 464], [621, 507]].forEach(function (q) { K.bolt([q[0], q[1], s * 51], [0, 0, s], 5, { head: "button" }); });
  });
});

/* ===================================================================== NOSE CAP over the beam and DUCT under the head */
add("sideShrouds", "capAndDuct", function (K) {
  /* cap: carries the seat line up to the head */
  var T = [[704, 872], [721, 884], [749, 897], [779, 909], [808, 917], [828, 921], [842, 924]], B = [[704, 829], [716, 834], [746, 855], [778, 876], [806, 896], [827, 909], [841, 918]];
  K.skin(T, B, [45, 45, 44, 42, 38, 33, 24], 3, "cap", "plastic", { p: [[1, 1], [0.45, 0.98], [0.14, 0.86], [0.02, 0.56], [0, 0]] });
  SIDES.forEach(function (s) { K.bolt([747, 877, s * 43.6], [0, 0.2, s], 5, { head: "button" }); });
  /* duct */
  var o = rnd([[794, 731], [850, 777], [870, 783], [885, 777], [888, 765], [880, 745], [862, 722], [846, 702], [817, 680], [794, 672], [784, 676]], 10, 3);
  K.ext(o, -40, 40, "duct", "plastic", { c: 0, holes: [inset(o, 3)] });
  SIDES.forEach(function (s) { K.ext(o, -13, 13, "duct", "plastic", { c: 13, ct: 12.9, soft: true, crease: 50, map: function (x, y, z) { return [x, y, s * (z > 0 ? 38 + z : 38 + z * 0.1)]; } }); });
  if (!K.lite) SIDES.forEach(function (s) { K.ext(rnd([[806, 730], [848, 764], [860, 754], [836, 716], [812, 700]], 6, 3), s * 48, s * 51.5, "duct", "plastic", { c: 1.2 }); });
  /* round horn poking forward */
  var d = unit([0.86, -0.5, 0]); K.lathe([[0, 0], [15, 0], [17, 3], [18, 16], [24, 28], [25, 31], [23, 32], [16, 18], [0, 14]], [842, 716, 0], d, "horn", "plastic", { segs: 36 });
  K.lathe([[0, 0], [15, 0]], [842 + d[0] * 17, 716 + d[1] * 17, 0], d, "grille", "black", { segs: 24 });
});

/* ===================================================================== TAIL */
var TAILW = [[-40, 17], [-30, 27], [-12, 38], [10, 45], [40, 46], [90, 45]];
add("tail", "blade", function (K) {
  var X = [86, 60, 30, 8, -12, -28, -39], T = X.map(function (x) { return [x, soft([[-40, 845], [-24, 848], [24, 849], [60, 844], [90, 839]], x, 10)]; }), B = X.map(function (x) { return [x + 1, tab([[-40, 842], [-24, 835], [7, 818], [42, 804], [64, 797], [90, 798]], x)]; });
  K.skin(T, B, X.map(function (x) { return soft(TAILW, x, 6); }), 3, "tail", "plastic", { p: [[1, 1], [0.4, 1], [0.08, 0.93], [0, 0.72], [0, 0]], steps: 3 });
  SIDES.forEach(function (s) { K.ext(rnd([[80, 798], [170, 797], [150, 804], [104, 815], [80, 826]], 3, 2), s * 41, s * 45, "tail", "plastic", { c: 1 }); K.bolt([112, 804, s * 45], [0, 0, s], 5, { head: "button" }); });
  /* fixing plate under the blade */
  K.box([36, 3, 70], [49, 801, 0], [0, 0, -0.06], "tail", "plastic", 1.2);
  K.loft(X.slice(1).map(function (x, i) { var b = B[i + 1], w = soft(TAILW, x, 6) - 3, h = T[i + 1][1] - b[1], y = b[1] + Math.min(4, h * 0.3), e = Math.min(5, h * 0.25); return [[b[0], y, w], [b[0], y + e, w * 0.6], [b[0], y + e, -w * 0.6], [b[0], y, -w]]; }), "tail", "plastic", { open: true, thickness: 2, steps: K.n(3, 2) });
});
add("taillight", "strip", function (K) {
  SIDES.forEach(function (s) { K.sheet(rnd([[-21, 835], [40, 820], [43, 806], [8, 820]], 3, 2), function (x, y, w) { return [x, y, s * (soft(TAILW, x, 6) + 2.4 + w)]; }, 3, "reflector", "plastic", { edge: 9 }); });
  K.box([16, 20, 84], [55, 783, 0], [0, 0, 0.1], "housing", "plastic", 3.5).box([4, 14, 76], [46.4, 782, 0], [0, 0, 0.1], "lens", "lamp", 1.6);
  [-22, 22].forEach(function (z) { K.box([22, 3, 12], [62, 795, z], [0, 0, 0], "bracket", "steel", 1).box([3, 12, 12], [64, 790, z], [0, 0, 0], "bracket", "steel", 1).bolt([56, 793.4, z], [0, -1, 0], 4); });
});

/* ===================================================================== HUGGER: fin that rises backwards from the shock tower */
add("rearFender", "fin", function (K) {
  var T = [[250, 494], [240, 512], [226, 532], [190, 553], [150, 570], [108, 586]], B = [[226, 474], [206, 494], [190, 516], [164, 536], [134, 554], [106, 578]];
  K.skin(T, B, [14, 24, 38, 40, 38, 27], 3, "fender", "plastic", { p: [[1, 1], [0.5, 1], [0.12, 0.9], [0.02, 0.55], [0, 0]], steps: 3 });
  SIDES.forEach(function (s) { K.ext(link([[249, 512, 7], [228, 512, 7]]), s * 31.2, s * 34, "fender", "plastic", { c: 0.8 }).bolt([246, 512, s * 34], [0, 0, s], 5, { head: "button" }); });
});

/* ===================================================================== FRONT FENDER */
add("frontFender", "beak", function (K, ctx) {
  var T = [[966, 754], [1000, 774], [1030, 794], [1060, 808], [1126, 828], [1176, 836], [1225, 826], [1285, 811], [1330, 800], [1352, 796]], B = [[972, 742], [1010, 755], [1036, 763], [1062, 771], [1118, 788], [1176, 803], [1225, 799], [1285, 793], [1328, 790], [1351, 793]], W = [36, 40, 42, 52, 61, 62, 58, 47, 30, 12];
  K.skin(T, B, W, 3, "fender", "plastic", { p: [[1, 1], [0.45, 1], [0.1, 0.84], [0.02, 0.4], [0, 0.32], [0, 0]], ridge: 2, steps: 3, crease: 26 });
  /* small slot in each side */
  SIDES.forEach(function (s) { K.ext(rrect(1160, 812, 34, 8, 4, 0.12, 4), s * 60.6, s * 62.6, "slits", "black", { c: 0.5 }); });
  /* tongue behind the fork */
  K.skin([[968, 756], [945, 742], [922, 722], [902, 700], [880, 664], [866, 640]], [[978, 744], [958, 722], [936, 702], [914, 684], [889, 656], [870, 638]], [38, 41, 42, 38, 27, 9], 3, "fender", "plastic", { p: [[1, 1], [0.4, 1], [0.05, 0.85], [0, 0.4], [0, 0]], steps: 3 });
  var F = window.BikeFront.frameOf(ctx.geo), y = F.lowTop - F.lowH; SIDES.forEach(function (s) { [12, 42].forEach(function (o) { var a = new T3.Vector3(o, y + 0.5, s * 23).applyMatrix4(F.M), b = new T3.Vector3(o, y - 14, s * 23).applyMatrix4(F.M); K.cyl([a.x, a.y, a.z], [b.x, b.y, b.z], 9, "spacers", "alloy").bolt([b.x, b.y - 4, b.z], [F.u.x * -1, F.u.y * -1, 0], 5); }); });
});

/* ===================================================================== NUMBER PLATE on tabs from the fork legs */
add("numberPlate", "tabbed", function (K, ctx) {
  var a = [940, 978], t = unit([63, -152]), n = [-t[1], t[0]], F = window.BikeFront.frameOf(ctx.geo);
  function f(u, v, w) { var b = Math.max(0, Math.abs(v) - 34), h = w - b * 0.62 + 2.5 * Math.cos(clamp(v / 34, -1, 1) * PI / 2); return [a[0] + t[0] * u + n[0] * h, a[1] + t[1] * u + n[1] * h, v]; }
  var o = rnd([[0, -46], [10, -59], [70, -57], [166, -47], [172, -40], [160, -20], [150, -13], [150, 13], [160, 20], [172, 40], [166, 47], [70, 57], [10, 59], [0, 46]], 6, 3);
  K.sheet(o, f, 3, "plate", "plastic", { edge: K.n(9, 14), crease: 28 });
  K.sheet(rnd([[14, -32], [14, 32], [128, 28], [140, 12], [140, -12], [128, -28]], 6, 3), function (u, v, w) { return f(u, v, w + 1.2); }, 1.6, "field", "plastic", { edge: K.n(10, 16) });
  SIDES.forEach(function (s) { [[142, 0], [66, 1]].forEach(function (q) {
    var c = new T3.Vector3(F.off, q[0], s * F.half).applyMatrix4(F.M), u = F.u; K.lathe([[F.R + 0.1, -7], [F.R + 2.6, -7], [F.R + 2.6, 7], [F.R + 0.1, 7]], [c.x, c.y, c.z], [u.x, u.y, 0], "tabs", "plastic", { closed: true, segs: K.n(32, 18) });
    var e = [c.x + F.f.x * (F.R + 1), c.y + F.f.y * (F.R + 1), s * (F.half - 6)], k = (e[0] - a[0]) * t[0] + (e[1] - a[1]) * t[1], m = f(k, s * 47, -1.5); K.tube([e, [lerp(e[0], m[0], 0.5), lerp(e[1], m[1], 0.5), s * 58], m], 5, "tabs", "plastic", { rect: [12, 3, 1], up: [u.x, u.y, 0], bend: 8 });
    m = f(k, s * 47, 0); K.bolt(m, [0.8, 0.33, s * 0.45], 5, { head: "button" });
  }); });
});

/* ===================================================================== HEADLIGHT: oval pod */
add("headlight", "oval", function (K, ctx) {
  var h0 = ctx.P.headlightCentre, c = [h0[0] + 5, h0[1], 0], S = ctx.S.headlightBox, d = [Math.cos(0.05), -Math.sin(0.05)], u = [-d[1], d[0]], N = K.n(36, 22);
  function R(x, k, h) { var o = [], i; for (i = 0; i < N; i++) { var t = i / N * 2 * PI, y = Math.sin(t), z = Math.cos(t), e = 0.72; y = Math.sign(y) * Math.pow(Math.abs(y), e) * S[1] / 2 * k + (h || 0); z = Math.sign(z) * Math.pow(Math.abs(z), e) * S[2] / 2 * k; o.push([c[0] + d[0] * x + u[0] * y, c[1] + d[1] * x + u[1] * y, z]); } return o; }
  K.loft([R(-26, 0.5, 3), R(-20, 0.68, 2), R(-6, 0.86, 1), R(14, 0.97), R(26, 1), R(32, 0.98), R(32, 0.88), R(20, 0.86)], "housing", "plastic", { steps: K.n(3, 1), crease: 40 });
  K.loft([R(20, 0.87), R(20.6, 0.1)], "bowl", "alloy", { steps: 1 }); K.loft([R(28.5, 0.885), R(31.4, 0.8), R(33.4, 0.5), R(34, 0.05)], "lens", "glass", { steps: 2 });
  SIDES.forEach(function (s) { K.lathe([[0, 0], [6, 1], [17, 6], [20, 9], [20, 10]], [c[0] + d[0] * 18, c[1] + d[1] * 18, s * 27], [d[0], d[1], 0], "bowl", "alloy", { segs: 26 }).lathe([[0, 0], [8, 0], [7, 4], [0, 6]], [c[0] + d[0] * 20, c[1] + d[1] * 20, s * 27], [d[0], d[1], 0], "lamp", "lamp", { segs: 18 }); });
  /* two arms from the upper clamp */
  var F = window.BikeFront.frameOf(ctx.geo); SIDES.forEach(function (s) { var p = new T3.Vector3(F.off + 8, F.upTop + 1.5, s * 22).applyMatrix4(F.M); K.tube([[p.x - 8, p.y - 4, p.z], [p.x + 14, p.y + 7, p.z], [c[0] - 16, c[1] - 27, s * 22], [c[0] - 5, c[1] - 24, s * 22]], 4, "bracket", "steel", { rect: [3, 12, 0.8], up: [-0.5, 0.86, 0], bend: 9 }).bolt([p.x, p.y + 2, p.z], [F.u.x, F.u.y, 0], 5); });
});

/* ===================================================================== FORK: shared legs, one red and one blue cap */
add("fork", "usd", function (K, ctx, p) {
  K.use("fork", "usd", p); if (p.adjusters) return; var F = window.BikeFront.frameOf(ctx.geo);
  SIDES.forEach(function (s) { var c = new T3.Vector3(F.off, F.top + 8, s * F.half).applyMatrix4(F.M); K.lathe([[0, 0], [11, 0], [11, 3.4], [9.6, 4.6], [4, 4.6], [3.4, 3.6], [0, 3.6]], [c.x, c.y, c.z], [F.u.x, F.u.y, 0], s > 0 ? "capRight" : "capLeft", "alloy", { segs: 26 }); });
});

/* ===================================================================== BRAKE HOSES: the rear one runs down the head, inside the duct and along the underside of the beam */
add("brakeHoses", "underBeam", function (K, ctx, p) {
  rearHose(K, ctx, p, [[922, 938, -33], [913, 885, -37], [896, 822, -46], [872, 780, -36], [832, 746, -31], [790, 716, -31], [739, 688, -32], [636, 617, -32], [581, 576, -32], [522, 535, -33], [462, 494, -42], [400, 474, -58], [340, 470, -65], [270, 489, -66], [200, 465, -69], [130, 426, -70]], { lever: 0.13, clips: [6, 8, 10] });
});

/* ===================================================================== BAR MOUNT: tall, between the close fork tubes */
add("risers", "tall", function (K, ctx, p) { barPosts(K, ctx, p, 31, 23); });
})();
