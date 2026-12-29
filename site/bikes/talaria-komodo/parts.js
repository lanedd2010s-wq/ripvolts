/* Talaria Komodo: shapes only this bike has. Millimetres, bike axes, +z is the rider's right.
   Outlines were measured on one square photo, widths on one three-quarter photo (geometry.json, notes.md). Hidden parts are marked as guesses.
   Families: frame bars | subframe rails | swingarm deepBox | linkage rocker | axleBlocks blocks | shock barrel | skidPlate shell | pegs studs |
   kickstand side | chainGuard wedge | chainGuide skeleton | fasteners set | motor spoked | motorCover castGears | primaryDrive case |
   battery tall | controller zigzag | wiring routed | brakeHoses inner | sidePanels infill | sideShrouds wedge | tail needle | taillight strip |
   rearFender hanging | frontFender creased | numberPlate tall | risers posts | graphics flash */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["talaria-komodo"] = window.BIKE_DATA["talaria-komodo"] || {};
(function () {
"use strict";
var ID = "talaria-komodo:";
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
/* sheet bent along a side-view path, with flanges turned away from the outside. hw(u) = half width, fl = flange length, out(p) = rough outside direction at a path point */
function bentSheet(K, path, hw, fl, t, zone, kind, holesOf, o) {
  o = o || {}; var c = new T3.CatmullRomCurve3(path.map(function (q) { return new T3.Vector3(q[0], q[1], 0); }), false, "centripetal"), len = c.getLength(), R = o.r || 9, N = 14, L = [], i;
  function f(u, v, w) {
    var k = clamp(u / len, 0, 1), q = c.getPointAt(k), d = c.getTangentAt(k), n = o.flip ? [d.y, -d.x] : [-d.y, d.x], W = hw(u), a = Math.abs(v), sg = v < 0 ? -1 : 1, x0 = W - R, z, h;
    if (a <= x0) { z = a; h = w; } else { var th = (a - x0) / R; if (th < PI / 2) { z = x0 + Math.sin(th) * (R + w); h = Math.cos(th) * (R + w) - R; } else { z = x0 + R + w; h = -R - (a - x0 - R * PI / 2); } }
    return [q.x + n[0] * h, q.y + n[1] * h, sg * z];
  }
  function F(u) { return typeof fl === "function" ? fl(u) : fl; }
  for (i = 0; i <= N; i++) { var u = len * i / N; L.push([u, hw(u) + F(u) - 4 + (i === 0 || i === N ? -Math.min(9, F(u) * 0.4) : 0)]); }
  K.sheet(L.concat(L.slice().reverse().map(function (q) { return [q[0], -q[1]]; })), f, t, zone, kind, { edge: o.edge || K.n(10, 16), holes: holesOf ? holesOf(len) : [], crease: 40 });
  return f;
}
/* ===================================================================== shared positions */
function sparZ(x) { return soft([[400, 103], [800, 105], [882, 90], [955, 58], [1000, 42]], x, 20); }
function upZ(y) { return soft([[355, 108], [385, 119], [430, 126], [485, 128], [554, 125], [632, 115], [700, 107], [735, 105]], y, 20); }
function armZ(x) { return 91 + (480 - x) * 0.077; }
var ARMH = 13, AXA = 0.2, MOTOR = [682, 453], PIV = [495, 483];
var RAIL = [[606, 806, 91, 34, 24], [560, 805, 90, 42, 24], [511, 817, 86, 42, 24], [412, 834, 77, 40, 24], [312, 859, 66, 36, 23], [212, 884, 55, 32, 22], [108, 908, 42, 27, 20], [66, 918, 38, 18, 18]];
var STRUT = [[404, 726, 91, 36, 24], [345, 772, 85, 38, 24], [284, 827, 73, 38, 23], [238, 860, 61, 30, 22]];

/* ===================================================================== FRAME: flat bars, open sideways K, ring round the battery */
add("frame", "bars", function (K, ctx) {
  var F = "frame", P = "powder", h0 = ctx.P.headBottom, u = ctx.head.dir, L = ctx.S.headTubeLen, e = K.n(26, 44);
  K.lathe([[22, 0], [33, 0], [34.5, 1.5], [34.5, 15], [32.5, 19], [32.5, L - 19], [34.5, L - 15], [34.5, L - 1.5], [33, L], [22, L]], h0, u, F, P, { closed: true, segs: 40 });
  [[-0.6, 9], [L - 8.4, 9]].forEach(function (q) { K.lathe([[14, 0], [23, 0], [23, q[1]], [14, q[1]]], [h0[0] + u.x * q[0], h0[1] + u.y * q[0], 0], u, "bare", "steel", { closed: true, segs: 28 }); });
  var spar = rnd([[412, 730], [467, 727], [550, 770], [628, 812], [707, 854], [804, 907], [883, 955], [932, 993], [957, 1004], [986, 947], [998, 938], [961, 896], [902, 847], [873, 818], [852, 811], [812, 811], [804, 837], [777, 861], [707, 828], [648, 789], [609, 765], [582, 748], [550, 729], [511, 705], [472, 688], [423, 695]], 7, 3);
  var ring = rnd([[549, 698], [566, 734], [583, 746], [610, 742], [649, 757], [707, 782], [766, 813], [778, 838], [806, 840], [814, 813], [854, 813], [852, 778], [842, 700], [834, 602], [819, 573], [800, 549], [776, 538], [582, 540], [573, 485], [559, 446], [527, 505], [532, 559], [546, 641]], 12, 3);
  var hole = rnd([[588, 583], [741, 583], [776, 593], [790, 628], [793, 800], [774, 792], [707, 759], [649, 726], [610, 706], [592, 690], [589, 661]], 26, 4);
  var up = rnd([[415, 730], [471, 727], [476, 690], [485, 642], [510, 559], [534, 496], [560, 448], [560, 418], [588, 380], [574, 361], [556, 361], [542, 372], [526, 380], [518, 409], [503, 446], [474, 452], [467, 484], [474, 525], [469, 545], [455, 593], [431, 651], [424, 690]], 10, 3);
  function face(P2, zf, t, holes, ch) { return function (s) { K.sheet(P2, function (x, y, w) { return [x, y, s * (zf(x, y) + w)]; }, t, F, P, { edge: e, holes: holes, crease: 36 }); }; }
  /* a second, slightly smaller skin on the outside gives the bevelled edge */
  SIDES.forEach(function (s) {
    var z1 = function (x) { return sparZ(x); };
    K.sheet(spar, function (x, y, w) { return [x, y, s * (z1(x) - 3.5 + w)]; }, 25, F, P, { edge: e, crease: 36 });
    K.sheet(inset(spar, 4.5), function (x, y, w) { return [x, y, s * (z1(x) + w)]; }, 5, F, P, { edge: e, crease: 36 });
    K.sheet(ring, function (x, y, w) { return [x, y, s * (97.5 + w)]; }, 21.5, F, P, { edge: e * 2, holes: [hole], crease: 36 });
    K.sheet(inset(ring, 4), function (x, y, w) { return [x, y, s * (101 + w)]; }, 5, F, P, { edge: e * 2, holes: [inset(hole, -4.5)], crease: 36 });
    K.sheet(up, function (x, y, w) { return [x, y, s * (upZ(y) - 3 + w)]; }, 20, F, P, { edge: e, holes: [circle(PIV[0], PIV[1], 9, 18)], crease: 36 });
    K.sheet(inset(up, 4.5), function (x, y, w) { return [x, y, s * (upZ(y) + w)]; }, 5, F, P, { edge: e, holes: [circle(PIV[0], PIV[1], 15, 22)], crease: 36 });
    /* pressed line on the deep front part, weld where upright meets ring */
    K.tube([[806, 822], [852, 850], [900, 893], [944, 938]].map(function (p) { return [p[0], p[1], s * (sparZ(p[0]) - 0.4)]; }), 4, F, P, { bend: 40, segs: 7 });
    K.weld([540, 610, s * 101], [0.17, 1, 0], 8, F, 2); K.weld([549, 455, s * 104], [0.5, -0.86, 0], 8, F, 2);
    /* lugs for the seat rails */
    K.ext(link([[567, 804, 12], [575, 776, 15]]), s * 68, s * 77, F, P, { c: 1, holes: [[567, 804, 4.4]] });
    K.ext(link([[392, 738, 12], [428, 712, 15]]), s * 70, s * 78, F, P, { c: 1, holes: [[392, 738, 4.4]] });
    /* ears for the shock bolt */
    K.ext(link([[484, 716, 14], [446, 747, 13]]), s * 17, s * 27, F, P, { c: 1.5, holes: [[446, 747, 5.4]] });
    /* ears for the linkage rod and the motor bracket */
    K.ext(link([[540, 385, 14], [524, 390, 11]]), s * 17, s * 25, F, P, { c: 1, holes: [[524, 390, 5]] });
    K.ext(rnd([[561, 447], [571, 494], [582, 533], [645, 535], [620, 486], [607, 446], [586, 432]], 7, 3), s * 55, s * (s > 0 ? 78 : 62), "mount", "alloy", { c: s > 0 ? 4 : 2, holes: [rnd([[586, 470], [604, 474], [622, 516], [596, 518]], 5, 3)] });
    K.rod(578, 460, s * 60, s * 100, 13, "mount", "alloy");
  });
  /* box between the bars behind the head, cross tubes (guesses) */
  K.ext(rnd([[884, 944], [934, 982], [958, 992], [978, 948], [954, 906], [906, 868]], 8, 3), -40, 40, F, P, { c: 3, map: function (x, y, z) { return [x, y, z / 40 * (sparZ(x) - 14)]; } });
  [[484, 716, 82, 26], [540, 385, 100, 24], [808, 561, 80, 22]].forEach(function (c) { K.rod(c[0], c[1], -c[2], c[2], c[3], F, P); SIDES.forEach(function (s) { K.weld([c[0], c[1], s * (c[2] - 6)], [0, 0, 1], c[3], F, 1.8); }); });
  /* thin black strap under the motor */
  SIDES.forEach(function (s) { K.tube([[554, 376, 92], [580, 364, 64], [626, 356, 52], [705, 350, 49], [742, 357, 48], [772, 384, 46]].map(function (p) { return [p[0], p[1], s * p[2]]; }), 12, "strap", P, { bend: 34, segs: 12 }); });
  K.rod(772, 384, -46, 46, 12, "strap", P);
});

/* ===================================================================== SUBFRAME: painted seat rails and struts */
add("subframe", "rails", function (K) {
  var F = "subframe", P = "powder";
  SIDES.forEach(function (s) {
    K.bar(RAIL, s, F, P, { r: 5, bend: 60 }); K.bar(STRUT, s, F, P, { r: 5, bend: 60 });
    [[567, 804, 102.5], [392, 737, 102]].forEach(function (q) { K.ring(q[0], q[1], s * q[2], s * (q[2] + 3), 4.5, 11, F, P); });
    K.weld([236, 872, s * 61], [0.7, -0.6, 0], 26, F, 2, [1, 0.3, 0]);
    /* small tabs that hold the seat */
    [[470, 846, 78], [330, 878, 66], [190, 908, 52]].forEach(function (q) { K.box([20, 16, 5], [q[0], q[1], s * q[2]], [0, 0, -0.2], "tabs", "plastic", 1.2); });
  });
  K.rod(314, 802, -68, 68, 16, F, P); K.rod(116, 907, -40, 40, 16, F, P); K.rod(330, 855, -64, 64, 14, F, P);
});

/* ===================================================================== SWINGARM: one deep box each side */
add("swingarm", "deepBox", function (K, ctx) {
  var F = "arm", P = "powder", o = rnd([[-46, 324, 6], [48, 362], [107, 389], [175, 423], [252, 453, 60], [301, 478, 60], [359, 494], [417, 504], [476, 508], [508, 508, 16], [524, 484, 18], [508, 458, 16], [478, 455], [456, 447], [398, 425], [340, 403], [282, 383], [223, 364], [155, 335], [87, 315], [29, 301], [-28, 284, 10], [-42, 311, 6]], 26, 3);
  var slot = rrect(0, 316, 62, 21, 8, AXA, 3), pan = rnd([[76, 346], [150, 382], [226, 418], [290, 446], [352, 470], [412, 480], [440, 474], [432, 456], [372, 438], [300, 412], [226, 388], [150, 356], [84, 332]], 9, 3);
  function m(s) { return function (x, y, z) { return [x, y, s * (armZ(x) + z)]; }; }
  SIDES.forEach(function (s) {
    K.ext(o, -ARMH, ARMH - 2.4, F, P, { c: 4, soft: true, holes: [slot], map: m(s) });
    K.ext(inset(o, 3), ARMH - 3, ARMH, F, P, { c: 1.4, holes: [pan, slot], map: m(s) });
    K.ring(PIV[0], PIV[1], s * 76.5, s * 104.5, 9.5, 22, F, P); K.ring(PIV[0], PIV[1], s * 104.3, s * 106, 9.5, 18, "seals", "rubber");
    /* round plug, scale marks at the slot */
    var pz = armZ(332) + ARMH; K.lathe([[0, 0], [15, 0], [15, 2], [13, 3.4], [6, 3.4], [5, 2.6], [0, 2.6]], [332, 441, s * (pz - 1.6)], [0, 0, s], "plugs", "rubber", { segs: 26 });
    if (!K.lite) K.boxes([0.9, 6, 0.6], [0, 1, 2, 3, 4, 5].map(function (i) { return [[34 + i * 4.5, 340 + i * 0.9 + 1, s * (armZ(40) + ARMH)], [0, 0, AXA]]; }), "marks", "steel", 0.1);
    /* lugs under the bridge for the rocker */
    K.ext(link([[338, 448, 19], [347, 390, 13]]), s * 27, s * 37, F, P, { c: 1.5, holes: [[347, 390, 5.4]] });
  });
  var B = [[-108, 34, 36], [-70, 38, 38], [0, 40, 40], [70, 38, 38], [108, 34, 36]]; K.loft(B.map(function (b) { return rrect(338, 448, b[1], b[2], 12, 0.2, K.n(4, 2)).map(function (q) { return [q[0], q[1], b[0]]; }); }), F, P, { steps: K.n(3, 1), crease: 40 });
  SIDES.forEach(function (s) { K.weld([338, 448, s * 90], [0, 0, 1], 38, F, 2.2); });
  /* black slider on top of the right arm, under the chain */
  K.ext(rnd([[352, 474], [356, 485], [430, 494], [470, 497], [474, 488], [430, 482]], 4, 3), 56, 84, "slider", "plastic", { c: 1.5 });
});

/* ===================================================================== LINKAGE under the arm (mostly hidden: a guess) */
add("linkage", "rocker", function (K) {
  SIDES.forEach(function (s) {
    K.ext(rnd(link([[347, 390, 13], [385, 402, 14], [420, 376, 12]]), 2, 1), s * 17.5, s * 25.5, "rocker", "alloy", { c: 1.5, holes: [[347, 390, 5.4], [385, 402, 5.4], [420, 376, 5.4]] });
    K.ring(347, 390, s * 25, s * 28, 5.4, 10, "bare", "steel", 20);
  });
  K.rod(347, 390, -18, 18, 17, "rocker", "alloy");
  K.ring(420, 376, -15, 15, 5.4, 13, "rod", "alloy"); K.ring(524, 390, -15, 15, 5.4, 12, "rod", "alloy");
  K.bar([[430, 377.4, 0, 15, 18], [514, 388.6, 0, 15, 18]], 1, "rod", "alloy", { bend: 0, r: 4 });
  [[420, 376, 28], [347, 390, 39.5]].forEach(function (q) { K.rod(q[0], q[1], -q[2], q[2], 10, "bare", "steel"); SIDES.forEach(function (s) { K.bolt([q[0], q[1], s * (q[2] - 2)], [0, 0, s], 10, { zone: "bare" }); }); });
});

/* ===================================================================== AXLE BLOCKS */
add("axleBlocks", "blocks", function (K) {
  var M = "block", ca = Math.cos(AXA), sa = Math.sin(AXA), z1 = armZ(0) + ARMH; function at(a, h) { return [a * ca - h * sa, 316 + a * sa + h * ca]; }
  SIDES.forEach(function (s) {
    K.ext(rrect(0, 316, 46, 38, 5, AXA, 3), s * (z1 - 1), s * (z1 + 8), M, "alloy", { c: 1.5, holes: [[0, 316, 6.3]] });
    K.ext(rrect(0, 316, 34, 19.5, 2, AXA, 2), s * (z1 - 2 * ARMH + 1), s * z1, M, "alloy", { c: 0.6, holes: [[0, 316, 6.3]] });
    var a = at(-60, -4), b = at(-15, -1), z = s * armZ(-20); K.cyl([a[0], a[1], z], [b[0], b[1], z], 8, "bare", "steel").bolt([a[0], a[1], z], [-ca, -sa, 0], 8, { zone: "bare" });
    var c = at(-48, -3); K.lathe([[4.2, 0], [9, 0], [9, 6], [4.2, 6]], [c[0], c[1], z], [-ca, -sa, 0], "bare", "steel", { closed: true, segs: 6 });
  });
});

/* ===================================================================== SHOCK with the barrel lying across the bike */
add("shock", "barrel", function (K, ctx) {
  var a = ctx.P.shockTop, b = ctx.P.shockBottom, d = unit([b[0] - a[0], b[1] - a[1]]), n = [d[1], -d[0]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), D = [d[0], d[1], 0], Z = [0, 0, 1];
  function at(t, h, z) { return [a[0] + d[0] * t + n[0] * (h || 0), a[1] + d[1] * t + n[1] * (h || 0), z || 0]; }
  [a, b].forEach(function (q) { K.ring(q[0], q[1], -12, 12, 9, 15, "body", "alloy"); K.ring(q[0], q[1], -16.5, 16.5, 5.2, 9.2, "bare", "steel", 20); });
  K.lathe([[0, 9], [14, 9], [21, 17], [22, 21], [22, 40], [20, 43], [20, 150], [18, 154], [0, 154]], at(0), D, "body", "alloy", { segs: 32 });
  K.lathe([[20, 44], [31, 44], [33.5, 45.5], [33.5, 52], [31, 53.5], [20, 53.5]], at(0), D, "collar", "alloy", { closed: true, segs: 36 });
  K.cyl(at(152), at(len - 13), 14, "shaft", "steel"); K.lathe([[7, 0], [14, 1], [17, 9], [13, 17], [16, 25], [11, 34], [7, 34]], at(len - 86), D, "bare", "rubber", { segs: 22 });
  K.lathe([[7, len - 50], [32, len - 50], [34, len - 48.5], [34, len - 42], [27, len - 38], [15, len - 28], [12, len - 12], [7, len - 12]], at(0), D, "collar", "alloy", { closed: true, segs: 36 });
  K.coil(at(58), at(len - 54), 28.5, 9, 8, "spring");
  /* barrel */
  var c = [366, 672]; K.loft([[a[0] - 2, a[1] - 26, 20, 15], [402, 700, 22, 14], [380, 684, 24, 14]].map(function (q) { var o = [], i; for (i = 0; i < 12; i++) { var t = i / 12 * 2 * PI; o.push([q[0] + Math.sin(t) * -0.5 * q[3], q[1] + Math.sin(t) * 0.86 * q[3], Math.cos(t) * q[2]]); } return o; }), "body", "alloy", { steps: 2 });
  K.lathe([[0, -44], [25, -44], [27, -42], [27, 42], [25, 44], [0, 44]], [c[0], c[1], 0], Z, "reservoir", "alloy", { segs: 36 });
  K.lathe([[0, 0], [24, 0], [24.5, 1], [24.5, 6], [22, 8], [10, 8], [9, 6.6], [0, 6.6]], [c[0], c[1], -43.6], [0, 0, -1], "cap", "alloy", { segs: 36 });
  K.lathe([[0, 0], [24, 0], [24, 5], [22, 6.5], [0, 6.5]], [c[0], c[1], 43.6], Z, "reservoir", "alloy", { segs: 36 }).lathe([[9, 0], [16, 0], [16, 4], [14.5, 5], [9, 5]], [c[0], c[1], 50], Z, "adjusterBlue", "alloy", { closed: true, segs: 26 }).lathe([[0, 0], [8, 0], [8, 7], [6.6, 8.4], [0, 8.4]], [c[0], c[1], 50], Z, "adjusterRed", "alloy", { segs: 22 });
});

/* ===================================================================== BELLY SHELL */
add("skidPlate", "shell", function (K) {
  var hw = function (u) { return tab([[0, 52], [120, 56], [250, 58]], u); };
  bentSheet(K, [[857, 566], [853, 534], [841, 482], [822, 446], [803, 414], [778, 374], [758, 352]], hw, function (u) { return tab([[0, 24], [40, 40], [120, 42], [200, 26], [250, 16]], u); }, 3.2, "plate", "plastic", function (len) {
    var H = []; [[40, 26, 20], [76, 30, 22], [114, 26, 24], [152, 28, 20], [186, 20, 18]].forEach(function (q, i) { SIDES.forEach(function (s) { H.push(rnd(s > 0 ? [[q[0] - q[1] / 2, 10], [q[0] + q[1] / 2 - 4, 9], [q[0] + q[1] / 2, 10 + q[2]], [q[0] - q[1] / 2 + 7, 12 + q[2]]] : [[q[0] - q[1] / 2, -10], [q[0] + q[1] / 2 - 4, -9], [q[0] + q[1] / 2, -10 - q[2]], [q[0] - q[1] / 2 + 7, -12 - q[2]]], 4, 3)); }); });
    SIDES.forEach(function (s) { H.push(rrect(102, s * 78, 44, 9, 4, 0, 3)); }); return H;
  }, { edge: 11 });
  SIDES.forEach(function (s) { K.box([16, 16, 14], [826, 562, s * 46], [0, 0, 0.2], "plate", "plastic", 2).box([14, 14, 10], [774, 371, s * 42], [0, 0, 0.5], "plate", "plastic", 2).bolt([836, 561, s * 40], [1, 0, 0], 5, { head: "button" }); });
});

/* ===================================================================== PEGS: wide, black, silver studs */
add("pegs", "studs", function (K, ctx, p) {
  var c = [504, 392], y = c[1] - (p.drop || 0), z0 = upZ(400), tip = 202, dep = 58, B = "body", P = "powder";
  SIDES.forEach(function (s) {
    K.ext(rnd([[484, 412], [530, 414], [538, 388], [526, 376], [526, y - 18], [484, y - 18]], 6, 3), s * (z0 + 0.5), s * (z0 + 7), "mount", P, { c: 1.2 });
    [-15, 15].forEach(function (x) { K.box([6, 28, 22], [c[0] + x, y, s * (z0 + 16)], [0, 0, 0], "mount", P, 2.5); });
    K.cyl([c[0] - 22, y, s * (z0 + 18)], [c[0] + 22, y, s * (z0 + 18)], 9, "bare", "steel"); K.coil([c[0] + 5, y, s * (z0 + 18)], [c[0] + 12, y, s * (z0 + 18)], 7, 1.9, 3, "bare"); K.box([20, 15, 18], [c[0] - 2, y - 1, s * (z0 + 26)], [0, 0, 0], B, P, 4);
    var a = z0 + 33, m = (a + tip) / 2, L = tip - a, pin = [], i, j;
    [-dep / 2 + 3, 0, dep / 2 - 3].forEach(function (x) { K.box([6, 14, L], [c[0] + x, y, s * m], [0, 0, 0], B, P, 2.5); }); [a + 3, m, tip - 3].forEach(function (z) { K.box([dep, 13, 6], [c[0], y, s * z], [0, 0, 0], B, P, 2.5); });
    for (i = 0; i < 4; i++) [-dep / 2 + 3, 0, dep / 2 - 3].forEach(function (x) { pin.push([[c[0] + x, y + 8.5, s * lerp(a + 4, tip - 5, i / 3)], [0, 0, 0]]); }); K.boxes([4.4, 8, 4.4], pin, "pins", "steel", 1.8);
  });
});

/* ===================================================================== KICKSTAND, left */
add("kickstand", "side", function (K, ctx, p) {
  var F = "stand", P = "powder", dia = p.dia || 19, f = [531, 9, -212];
  K.ext(link([[449, 351, 15], [468, 356, 15], [545, 386, 15]]), -79, -70, F, P, { c: 1.2, holes: [[449, 351, 5]] }); K.rod(545, 386, -96, -70, 20, F, P);
  K.ext(link([[449, 351, 14], [456, 320, 10]]), -90, -79.5, F, P, { c: 1.2 }); K.tube([[455, 324, -86], [462, 296, -92], f], dia, F, P, { bend: 26, segs: 16 });
  K.box([p.foot ? 58 : 50, 8, p.foot ? 42 : 34], [f[0] + 3, 5, f[2] - 3], [0, 0, 0], F, P, 3);
  K.bolt([449, 351, -90], [0, 0, -1], 10, { zone: "bare" }).cyl([492, 366, -78], [492, 366, -92], 6, "bare", "steel").coil([492, 364, -88], [477, 262, -106], 5.4, 1.9, 16, "spring");
});

/* ===================================================================== CHAIN GUARD and CHAIN GUIDE, right */
add("chainGuard", "wedge", function (K) {
  var o = rnd([[-180, 440, 1], [-98, 456], [20, 474], [181, 509, 6], [193, 502, 6], [243, 448, 5], [206, 431, 5], [186, 446], [166, 474, 8], [80, 451, 8], [106, 401, 6], [80, 387, 6], [66, 392], [29, 435, 10], [0, 441]], 14, 3);
  K.ext(o, 79.5, 84, "guard", "plastic", { c: 1.2 });
  K.ext(rnd([[-172, 441, 1], [-98, 456], [20, 474], [181, 509, 3], [186, 503, 3], [20, 467], [-98, 450]], 4, 2), 56, 82, "guard", "plastic", { c: 1 });
  [[-20, 456], [40, 466], [104, 478]].forEach(function (q) { K.box([44, 4, 2.4], [q[0], q[1] - 2, 84], [0, 0, 0.62], "grooves", "plastic", 1); });
  [[84, 397, 356], [206, 446, 408]].forEach(function (q) { var z = armZ(q[0]) - ARMH; K.ext(link([[q[0], q[1], 8], [q[0] + 4, q[2], 12]]), z - 6, z + 1.5, "bracket", "alloy", { c: 0.8 }).rod(q[0], q[1], 82, z - 5, 11, "bracket", "alloy").bolt([q[0], q[1], 80], [0, 0, -1], 5, { zone: "bracket", head: "button" }); });
});
add("chainGuide", "skeleton", function (K) {
  var o = rnd([[84, 312, 8], [212, 350, 8], [229, 341, 6], [219, 307], [166, 243, 12], [84, 192, 8], [74, 200, 6], [92, 292]], 14, 3), H = [[[100, 300], [150, 314], [104, 262]], [[170, 322], [210, 332], [204, 308], [168, 270]], [[98, 246], [100, 212], [150, 244], [152, 296]]].map(function (h) { return rnd(h, 7, 3); });
  [[51.5, 54.5], [77.5, 80.5]].forEach(function (z) { K.ext(o, z[0], z[1], "guide", "plastic", { c: 0.7, holes: H }); });
  K.ext(rnd([[82, 194], [168, 246], [176, 240], [90, 187]], 3, 2), 54, 78, "guide", "plastic", { c: 1 });
  [[214, 341], [96, 306]].forEach(function (q) { K.rod(q[0], q[1], 52, 78, 9, "guide", "plastic"); }); var z = armZ(205) - ARMH;
  K.ext(link([[204, 372, 14], [212, 341, 9]]), z - 6, z + 1.5, "bracket", "alloy", { c: 0.8 }).rod(212, 341, 80, z - 5, 11, "bracket", "alloy").bolt([212, 341, 52], [0, 0, -1], 5, { zone: "bracket", head: "button" });
});

/* ===================================================================== FASTENERS */
add("fasteners", "set", function (K, ctx, p) {
  var Z = p.zone || "bolts", o = { zone: Z, head: p.head || "button", washer: true }, hx = { zone: Z, head: p.head || "hex", washer: true }, has = function (s) { return !ctx.partParams(s).none; };
  function thru(x, y, z, d) { K.bolt([x, y, z], [0, 0, 1], d, hx).bolt([x, y, -z], [0, 0, -1], d, { zone: Z, nut: true, washer: true }).rod(x, y, -z, z, d, Z, "steel", 12); }
  SIDES.forEach(function (s) {
    var d = [0, 0, s], z = upZ(PIV[1]); K.lathe([[0, 0], [15, 0], [16, 1.5], [16, 4], [12, 5.5], [9, 3.4], [0, 3.4]], [PIV[0], PIV[1], s * (z + 0.6)], d, Z, "steel", { segs: 28 }).ring(PIV[0], PIV[1], s * (z - 2), s * (z + 3), 15.5, 20, "rings", "rubber");
    if (has("subframe")) [[567, 804, 105.5], [392, 737, 105]].forEach(function (q) { K.bolt([q[0], q[1], s * q[2]], d, 8, o); });
    if (has("pegs")) [[494, 403], [519, 404]].forEach(function (q) { K.bolt([q[0], q[1], s * (upZ(400) + 7)], d, 8, o); });
    K.bolt([578, 460, s * 101], d, 8, o);
    if (has("sideShrouds")) [[556, 836], [792, 940]].forEach(function (q) { K.bolt([q[0], q[1], s * (coverZ(q[0], q[1]) + 0.2)], d, 5, o); });
    if (has("rearFender")) K.bolt([333, 730, s * 57], d, 5, o);
  });
  K.rod(PIV[0], PIV[1], -127, 127, 17, Z, "steel", 18); if (has("shock")) { thru(446, 747, 28, 10); thru(385, 402, 27, 10); }
  if (has("linkage")) thru(524, 390, 26.5, 10);
});

/* ===================================================================== MOTOR: sculpted spokes on the right, cast gear case on the left */
add("motor", "spoked", function (K) {
  var x = MOTOR[0], y = MOTOR[1], c = [x, y, 0], Z = [0, 0, 1], i, t, L = [];
  K.lathe([[0, -62], [73, -62], [75, -60], [75, 78], [73, 80], [0, 80]], c, Z, "case", "alloy", { segs: 60 });
  for (i = 0; i < K.n(9, 5); i++) { var h = lerp(-46, 50, i / K.n(8, 4)); K.lathe([[74, h - 2], [81, h - 1.3], [81, h + 1.3], [74, h + 2]], c, Z, "case", "alloy", { closed: true, segs: 60 }); }
  /* cover: plain band, dish, six wide spokes, hub */
  K.lathe([[0, 78], [81, 78], [82.5, 80], [82.5, 104], [80, 109], [77, 110], [64, 110], [60, 107], [58, 96], [0, 96]], c, Z, "cover", "powder", { segs: K.n(64, 36) });
  for (i = 0; i < 6; i++) { t = i / 6 * 2 * PI + 0.3; var R = [[17, 13, 108], [34, 9.5, 105.5], [50, 12, 105], [62, 20, 107.5]].map(function (q) { function pt(a, z) { return [x + Math.cos(t) * q[0] - Math.sin(t) * a, y + Math.sin(t) * q[0] + Math.cos(t) * a, z]; } return [pt(-q[1] - 2, 95), pt(-q[1], q[2] - 2), pt(-q[1] * 0.6, q[2]), pt(q[1] * 0.6, q[2]), pt(q[1], q[2] - 2), pt(q[1] + 2, 95)]; }); K.loft(R, "cover", "powder", { steps: K.n(3, 1), crease: 38 }); }
  K.lathe([[0, 95], [23, 95], [23, 109], [21, 111.5], [15, 112], [13, 109], [0, 109]], c, Z, "cover", "powder", { segs: 36 });
  for (i = 0; i < 3; i++) { t = i / 3 * 2 * PI + 0.85; K.bolt([x + Math.cos(t) * 70.5, y + Math.sin(t) * 70.5, 109.8], Z, 5, { head: "button" }); }
  K.lathe([[0, 0], [12, 0], [12, 7], [10, 9], [0, 9]], [728, 477, 101], Z, "bolts", "steel", { segs: 24 }).bolt([728, 477, 110], Z, 8);
});
add("motorCover", "castGears", function (K) {
  var o = rnd([[592, 432], [598, 496], [642, 531], [718, 533], [762, 503], [781, 445], [762, 388], [702, 352], [626, 354], [594, 386]], 30, 4), Z = [0, 0, -1], i, B = [], q = inset(o, 7), per = 0, seg = [];
  K.ext(o, -63, -96, "case", "alloy", { c: 3, soft: true }); K.ext(inset(o, 13), -95, -106, "case", "alloy", { c: 5, soft: true });
  [[640, 446, 30], [716, 442, 35]].forEach(function (c) { K.lathe([[0, 104], [c[2], 104], [c[2], 113], [c[2] - 2.5, 116.5], [c[2] - 7, 118], [0, 118]], [c[0], c[1], 0], Z, "caps", "alloy", { segs: 44 }); });
  /* ribs between the caps and the edge, bolts round the rim */
  if (!K.lite) [[640, 505, 1.9], [676, 512, 1.57], [715, 505, 1.25], [640, 382, -1.9], [680, 374, -1.57], [722, 380, -1.2], [608, 470, 2.9], [608, 420, -2.9], [764, 470, 0.3], [764, 415, -0.3]].forEach(function (r) { K.box([28, 4, 12], [r[0], r[1], -104], [0, 0, r[2]], "case", "alloy", 1.4); });
  q.forEach(function (a, j) { var b = q[(j + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push([a, b, l]); per += l; });
  for (i = 0; i < 20; i++) { var d = per * i / 20, j = 0; while (d > seg[j][2]) { d -= seg[j][2]; j++; } var m = mix(seg[j][0], seg[j][1], d / seg[j][2]); K.bolt([m[0], m[1], -96], Z, 5, { head: "socket" }); }
});
add("primaryDrive", "case", function (K) {
  var o = hugCase(PIV[0], PIV[1] - 3, 40, MOTOR[0], MOTOR[1], 82, 215, 148, 80, 285), Z = [0, 0, 1];
  K.ext(o, -50, 46, "housing", "alloy", { c: 6, soft: true }); K.ext(inset(o, 10), 45, 50, "housing", "alloy", { c: 2 }).ext(inset(o, 10), -49, -54, "housing", "alloy", { c: 2 });
  [[495, 448], [466, 492], [530, 508], [540, 440]].forEach(function (q) { K.bolt([q[0], q[1], 46], Z, 6, { head: "socket" }).bolt([q[0], q[1], -50], [0, 0, -1], 6, { head: "socket" }); });
  K.lathe([[9.2, 49], [24, 49], [24, 53], [17, 55], [9.2, 55]], [495, 477, 0], Z, "seal", "rubber", { closed: true, segs: 28 });
});

/* ===================================================================== BATTERY, CONTROLLER, WIRING */
add("battery", "tall", function (K) {
  var W = 65, o = rnd([[514, 568], [586, 556], [790, 566], [790, 796], [772, 850], [705, 846], [568, 786], [514, 768]], 12, 3);
  K.ext(o, -W + 3, W - 3, "case", "plastic", { c: 4, soft: true });
  SIDES.forEach(function (s) { K.ext(rnd([[520, 576], [588, 564], [629, 566], [629, 802], [570, 776], [520, 760]], 8, 3), s * (W - 4), s * (W - 1), "case", "plastic", { c: 1.5 }); K.ext(rnd([[635, 566], [784, 572], [784, 794], [768, 840], [706, 836], [635, 804]], 8, 3), s * (W - 4), s * (W + 1.5), "case", "plastic", { c: 2 }); });
  K.tube([[690, 845, -24], [694, 866, -24], [694, 866, 24], [690, 845, 24]], 9, "handle", "rubber", { bend: 9, segs: 10 }); K.box([34, 12, 46], [744, 853, 0], [0, 0, 0.15], "plug", "plastic", 3);
});
add("controller", "zigzag", function (K) {
  var C = [858, 687], u = unit([17, 235]), n = [u[1], -u[0]], H = 116, i, j; function P(v, z, h) { return [C[0] + u[0] * v * H + n[0] * h, C[1] + u[1] * v * H + n[1] * h, z]; }
  function slab(h0, h1, w, v0, v1, zone) { var r = 5, q = [[w - r, v1], [w, v1 - r / H], [w, v0 + r / H], [w - r, v0], [r - w, v0], [-w, v0 + r / H], [-w, v1 - r / H], [r - w, v1]]; K.loft([h0, h1].map(function (h) { return q.map(function (c) { return P(c[1], c[0], h); }); }), zone, "powder", { steps: 1, crease: 30 }); }
  slab(-18, 9, 54, -1, 1, "case"); slab(-26, -17.5, 40, -0.8, 0.8, "ends");
  for (i = 0; i < 25; i++) { var v = lerp(-0.94, 0.94, i / 24), A = [], N = 8; for (j = 0; j <= N; j++) { var z = lerp(-51, 51, j / N), y = v + (j % 2 ? 0.014 : -0.014); A.push([P(y - 0.013, z, 8), P(y - 0.008, z, 19), P(y + 0.008, z, 19), P(y + 0.013, z, 8)]); } K.loft(A, "case", "powder", { steps: 1, crease: 20 }); }
  /* plain side plates out to the frame */
  SIDES.forEach(function (s) {
    K.ext(rnd([[846, 786], [872, 801], [886, 796], [878, 700], [870, 602], [864, 574], [842, 578], [848, 700]], 6, 3), s * 86, s * 91, "bracket", "powder", { c: 1.2 });
    [[872, 777], [853, 598]].forEach(function (q) { K.rod(q[0], q[1], s * 50, s * 87, 14, "bracket", "powder").bolt([q[0], q[1], s * 91], [0, 0, s], 8, { head: "button" }); });
  });
  [-30, 0, 30].forEach(function (z) { K.box([22, 14, 20], P(-0.6, z, -34), [0, 0, 0.07], "plugs", "plastic", 2); });
});
add("wiring", "routed", function (K) {
  var sp = function (P, d, z) { K.tube(P, d, z, "rubber", { spline: true, step: K.n(10, 16), segs: K.n(8, 6) }); };
  [["phaseU", -22], ["phaseV", 0], ["phaseW", 22]].forEach(function (q) { sp([[730, 512, q[1]], [760, 540, q[1]], [794, 584, q[1]], [810, 612, q[1] * 1.3], [820, 617, q[1] * 1.35]], 9, q[0]); });
  sp([[756, 856, -10], [800, 850, -14], [824, 800, -16], [832, 760, -16], [838, 740, -16]], 10, "power"); sp([[756, 856, 10], [800, 850, 14], [824, 800, 16], [832, 760, 16], [838, 740, 16]], 10, "ground");
  sp([[728, 477, 112], [742, 492, 110], [758, 512, 98], [776, 528, 74], [800, 575, 58], [818, 606, 48]], 7, "lead");
  sp([[840, 780, 30], [848, 830, 44], [866, 868, 52], [900, 930, 60], [918, 990, 52], [934, 1030, 46]], 9, "loom");
  sp([[806, 866, 40], [760, 868, 62], [640, 824, 68], [540, 784, 68], [470, 764, 60], [392, 790, 60], [330, 826, 56], [312, 802, 40], [306, 775, 20]], 5.5, "loom");
  [[848, 830, 44], [640, 824, 68]].forEach(function (p) { K.box([13, 8, 13], p, [0, 0, 0.8], "clips", "black", 1.5); });
});
add("brakeHoses", "inner", function (K, ctx, p) {
  rearHose(K, ctx, p, [[1006, 1064, -38], [982, 1022, -44], [950, 1006, -52], [905, 980, -46], [862, 930, -58], [812, 884, -69], [740, 846, -69.5], [640, 806, -69], [540, 762, -69], [476, 690, -72], [462, 610, -74], [462, 540, -72], [430, 516, -76], [370, 508, -84], [300, 486, -92], [220, 448, -98], [150, 440, -92]], { lever: 0.13, clips: [5, 7, 10, 14] });
});

/* ===================================================================== SIDE PANELS: black triangle behind the seat rail */
add("sidePanels", "infill", function (K) {
  var o = rnd([[276, 852], [314, 842], [441, 809], [456, 796], [412, 742], [373, 776], [323, 818]], 8, 3);
  SIDES.forEach(function (s) { K.sheet(o, function (x, y, w) { return [x, y, s * (soft([[276, 58], [330, 66], [456, 80]], x, 20) - 2 + w)]; }, 3, "panel", "plastic", { edge: 14 }); K.sheet(inset(o, 14), function (x, y, w) { return [x, y, s * (soft([[276, 58], [330, 66], [456, 80]], x, 20) + w)]; }, 3, "panel", "plastic", { edge: 16 }); });
});

/* ===================================================================== SIDE COVERS: one gloss wedge each side, joined ahead of the seat */
function coverLow(x) { return tab([[518, 834], [547, 827], [612, 812], [626, 814], [705, 860], [744, 888], [803, 929], [892, 978]], x); }
function coverZ(x, y) { return soft([[510, 72], [580, 78], [700, 82], [790, 76], [850, 62], [892, 46]], x, 24) - 7 * ease01((y - coverLow(x)) / 80); }
function ease01(t) { t = clamp(t, 0, 1); return t * t; }
add("sideShrouds", "wedge", function (K) {
  var o = rnd([[516, 848, 3], [567, 869], [626, 896], [705, 933], [784, 965], [800, 976], [812, 980], [872, 988], [888, 991, 4], [892, 977, 4], [803, 929], [744, 888], [705, 860], [628, 814, 6], [612, 812, 6], [547, 827]], 12, 3);
  var sc = rnd([[548, 842], [612, 826], [640, 836], [724, 890], [716, 914], [628, 880]], 12, 3), sk = rnd([[588, 844], [622, 846], [690, 890], [680, 898], [628, 872]], 7, 3);
  SIDES.forEach(function (s) {
    K.sheet(o, function (x, y, w) { return [x, y, s * (coverZ(x, y) + w)]; }, 3, "panel", "plastic", { edge: K.n(20, 32) });
    K.sheet(sc, function (x, y, w) { return [x, y, s * (coverZ(x, y) + 2.6 + w)]; }, 3.4, "panel", "plastic", { edge: K.n(20, 32), holes: [sk] });
    K.sheet(sk, function (x, y, w) { return [x, y, s * (coverZ(x, y) + 0.3 + w)]; }, 1.5, "scoop", "plastic", { edge: 16 });
  });
  /* deck over the top ahead of the seat */
  var X = [798, 814, 840, 868, 888], T = X.map(function (x) { return [x, tab([[798, 992], [814, 996], [840, 1000], [868, 1002], [888, 1003]], x)]; }), B = X.map(function (x) { return [x, tab([[800, 974], [812, 979], [872, 987], [888, 990]], x)]; });
  K.skin(T, B, X.map(function (x, i) { return coverZ(x, B[i][1]) + 0.4; }), 3, "panel", "plastic", { p: [[1, 1], [0.6, 0.98], [0.2, 0.84], [0.03, 0.5], [0, 0]] });
  /* ridged black duct under the head */
  var d = rnd([[852, 814], [868, 838], [900, 862], [954, 898], [964, 888], [960, 862], [940, 838], [904, 816], [878, 808]], 9, 3);
  K.ext(d, -38, 38, "duct", "plastic", { c: 4, soft: true }); SIDES.forEach(function (s) { [6, 13].forEach(function (q, i) { K.ext(inset(d, q), s * 36, s * (41 + i * 3), "duct", "plastic", { c: 1.5 }); }); });
  [0, 1, 2, 3].forEach(function (i) { var c = [880 + i * 20, 806 + i * 11 + (i === 3 ? 5 : 0)]; K.box([5, 8, 82], [c[0], c[1] + 2, 0], [0, 0, 0.5], "duct", "plastic", 2); });
});

/* ===================================================================== TAIL: long flat needle */
add("tail", "needle", function (K) {
  var X = [92, 60, 6, -60, -120, -165, -192], T = X.map(function (x) { return [x, tab([[-195, 971], [-173, 972], [6, 958], [92, 947]], x)]; }), B = X.map(function (x) { return [x, tab([[-195, 967], [-158, 957], [-54, 928], [65, 906], [97, 912]], x)]; }), W = [54, 52, 45, 36, 27, 19, 10];
  K.skin(T, B, W, 3, "tail", "plastic", { p: [[1, 1], [0.5, 1], [0.12, 0.9], [0.02, 0.6], [0, 0]], steps: 3 });
  K.loft(X.slice(1).map(function (x, i) { var t = T[i + 1][1], b = B[i + 1][1], y = lerp(b, t, 0.35), w = W[i + 1] - 3; return [[x, y, w], [x, lerp(b, t, 0.55), w * 0.5], [x, lerp(b, t, 0.55), -w * 0.5], [x, y, -w]]; }), "tail", "plastic", { open: true, thickness: 2, steps: 2 });
  K.ext(rrect(-142, 0, 36, 7, 3.4, 0, 4), -0.6, 0.6, "slit", "black", { c: 0.2, map: function (x, y, z) { return [x, tab([[-195, 971], [-173, 972], [6, 958]], x) + z + 0.4, y]; } });
  SIDES.forEach(function (s) { K.bolt([80, 926, s * 53.6], [0, 0, s], 5, { head: "button" }); });
});

/* ===================================================================== REAR PANEL behind the shock, with the light strip */
var HANG = [[303, 789], [316, 762], [325, 726], [325, 684], [314, 614], [299, 548], [288, 500]];
add("rearFender", "hanging", function (K) {
  bentSheet(K, HANG, function (u) { return soft([[0, 58], [90, 58], [180, 52], [310, 38]], u, 20); }, 13, 3, "fender", "plastic", null, { flip: true, r: 7 });
  bentSheet(K, HANG.slice(2).map(function (q) { return [q[0] - 1.6, q[1] - 6]; }), function (u) { return tab([[0, 34], [220, 20]], u); }, 5, 2.4, "fender", "plastic", null, { flip: true, r: 3 });
  SIDES.forEach(function (s) { K.box([20, 18, 4], [318, 790, s * 48], [0, 0, 0], "fender", "plastic", 1).box([14, 14, 4], [334, 730, s * 54], [0, 0, 0], "fender", "plastic", 1); });
});
add("taillight", "strip", function (K) {
  var c = [305, 764], r = [0, 0, 0.42]; K.box([12, 26, 101], c, r, "housing", "plastic", 4).box([5, 19, 95], [c[0] - 5.4, c[1] - 2.2, 0], r, "lens", "lamp", 2);
  if (!K.lite) K.boxes([1.6, 15, 1.4], [-36, -24, -12, 0, 12, 24, 36].map(function (z) { return [[c[0] - 8, c[1] - 3.4, z], r]; }), "housing", "plastic", 0.3);
});

/* ===================================================================== FRONT FENDER: straight blade with a crisp bend */
add("frontFender", "creased", function (K, ctx) {
  var T = [[1040, 901], [1075, 916], [1105, 936], [1150, 956], [1198, 970], [1262, 980], [1320, 987], [1344, 983], [1440, 957], [1500, 941], [1541, 930]], B = [[1046, 886], [1080, 896], [1110, 904], [1150, 912], [1198, 921], [1262, 937], [1328, 950], [1346, 948], [1440, 935], [1500, 927], [1541, 925]], W = [44, 46, 50, 63, 70, 74, 74, 72, 50, 28, 8];
  K.skin(T, B, W, 3.2, "fender", "plastic", { p: [[1, 1], [0.4, 1], [0.08, 0.88], [0.02, 0.5], [0, 0]], steps: 1, crease: 16 });
  SIDES.forEach(function (s) { K.bar([[1130, 949, 10], [1198, 971, 16], [1262, 981, 19], [1321, 988, 20], [1344, 984, 20], [1440, 958, 12], [1490, 944.5, 6]].map(function (q) { return [q[0], q[1] - 0.6, q[2], 6, 9]; }), s, "fender", "plastic", { bend: 0, r: 2.5 }); });
  K.skin([[1030, 893], [1012, 876], [985, 850], [962, 815], [945, 788], [934, 774]], [[1045, 877], [1030, 858], [1004, 838], [975, 808], [953, 781], [938, 771]], [44, 46, 40, 28, 17, 5], 3, "fender", "plastic", { p: [[1, 1], [0.4, 1], [0.05, 0.85], [0, 0.4], [0, 0]], steps: 3 });
  var F = window.BikeFront.frameOf(ctx.geo), y = F.lowTop - F.lowH; SIDES.forEach(function (s) { [16, 52].forEach(function (o) { var a = new T3.Vector3(o, y + 0.5, s * 26).applyMatrix4(F.M), b = new T3.Vector3(o, y - 14, s * 26).applyMatrix4(F.M); K.cyl([a.x, a.y, a.z], [b.x, b.y, b.z], 10, "spacers", "alloy").bolt([b.x, b.y - 4, b.z], [-F.u.x, -F.u.y, 0], 5); }); });
});

/* ===================================================================== NUMBER PLATE: tall shield, sides folded back round the fork */
add("numberPlate", "tall", function (K, ctx) {
  var a = [1010, 1141], t = unit([106, -206]), n = [-t[1], t[0]], F = window.BikeFront.frameOf(ctx.geo);
  function f(u, v, w) { var b = Math.max(0, Math.abs(v) - 42), h = w - 0.95 * b * b / (b + 16) + 3 * (1 - Math.min(1, v * v / 6400)); return [a[0] + t[0] * u + n[0] * h, a[1] + t[1] * u + n[1] * h, v]; }
  var o = rnd([[0, -66], [12, -82], [120, -80], [200, -68], [221, -54], [224, -20], [215, 0], [224, 20], [221, 54], [200, 68], [120, 80], [12, 82], [0, 66]], 8, 3);
  K.sheet(o, f, 3, "plate", "plastic", { edge: K.n(12, 18), crease: 40 });
  K.sheet(rnd([[22, -46], [22, 46], [150, 44], [186, 24], [186, -24], [150, -44]], 9, 3), function (u, v, w) { return f(u, v, w + 1.3); }, 1.7, "field", "plastic", { edge: K.n(14, 20) });
  SIDES.forEach(function (s) {
    var y = 88, c = new T3.Vector3(F.off, y, s * F.half).applyMatrix4(F.M), u = F.u; K.lathe([[F.R + 0.1, -8], [F.R + 2.8, -8], [F.R + 2.8, 8], [F.R + 0.1, 8]], [c.x, c.y, c.z], [u.x, u.y, 0], "straps", "rubber", { closed: true, segs: K.n(32, 18) });
    var e = [c.x + F.f.x * (F.R + 1), c.y + F.f.y * (F.R + 1), s * (F.half - 6)], k = (e[0] - a[0]) * t[0] + (e[1] - a[1]) * t[1], m = f(k, s * 66, -2); K.tube([e, m], 5, "straps", "rubber", { rect: [14, 3, 1], up: [u.x, u.y, 0] });
    [[40, 60], [200, 40]].forEach(function (q) { K.bolt(f(q[0], s * q[1], 0), [n[0], n[1], 0], 5, { head: "button" }); });
  });
  /* foot onto the lower clamp */
  var g = new T3.Vector3(F.off + F.R, F.lowTop - 13, 0).applyMatrix4(F.M), q = f(196, 0, -3); SIDES.forEach(function (s) { K.tube([[g.x - 2, g.y, s * 26], [q[0], q[1], s * 26]], 5, "straps", "steel", { rect: [16, 3, 1], up: [0, 0, 1] }); });
});

/* ===================================================================== BAR MOUNT */
add("risers", "posts", function (K, ctx, p) { barPosts(K, ctx, p, 36, 28); });

/* ===================================================================== GRAPHICS KIT: plain flashes on the side covers and the fender */
add("graphics", "flash", function (K) {
  SIDES.forEach(function (s) {
    [[[738, 898], [800, 938], [868, 974], [846, 974], [786, 948], [728, 914]], [[760, 918], [822, 956], [800, 954], [752, 934]]].forEach(function (o, i) { K.sheet(rnd(o, 2, 2), function (x, y, w) { return [x, y, s * (coverZ(x, y) + 0.6 + i * 0.3 + w)]; }, 0.5, i ? "accent" : "main", "vinyl", { edge: 16 }); });
    K.sheet(rnd([[552, 851], [596, 868], [640, 890], [610, 882], [556, 860]], 1.5, 2), function (x, y, w) { return [x, y, s * (coverZ(x, y) + 0.6 + w)]; }, 0.5, "main", "vinyl", { edge: 16 });
  });
});
})();
