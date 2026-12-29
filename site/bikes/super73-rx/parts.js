/* Super73 R-Series (sold as the RX, now as the R Brooklyn SE): shapes only this bike has. Millimetres, rear axle at x 0, ground at y 0, +z = rider's right.
   Pedal e-bike with a hub motor: one bent top hoop, a tank that is the battery, long stays, hooped swingarm, coil shock, upside-down fork, round deep lamp.
   Every name starts with "super73-rx:". Nothing global besides BikeParts.add. No logos. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["super73-rx"] = window.BIKE_DATA["super73-rx"] || {};
(function () {
  "use strict";
  var ID = "super73-rx:", PI = Math.PI, K = window.BikeKitPB, M4 = THREE.Matrix4, mul = K.mul, T = K.T, RX = K.RX, RY = K.RY, RZ = K.RZ, lerp = K.lerp, ZL = new M4().makeScale(1, 1, -1);
  function add(slot, name, fn) { BikeParts.add(slot, ID + name, function (ctx, p) { return fn(ctx, p || {}); }); }
  function shared(slot, fam, ctx, p) { return BikeParts.get(slot, fam)(ctx, p || {}); }
  function join(G, H) { H.children.slice().forEach(function (c) { G.add(c); }); return G; }
  function both3(fn) { fn(1); fn(-1); }
  function flip(pts, s) { return pts.map(function (q) { return [q[0], q[1], q[2] * s]; }); }
  function tubeOf(ctx, n) { return ctx.geo.frameTubes.concat(ctx.geo.swingarmTubes).filter(function (t) { return t.name === n; })[0]; }
  function pan(ctx, n) { return ctx.geo.bodyPanels.filter(function (q) { return q.name === n; })[0].sidePts; }
  function pr(z) { var r = 12.7 / (2 * Math.sin(PI / z)); return r; }
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function circle(x, y, r, n) { var o = []; for (var i = 0; i < n; i++) o.push([x + r * Math.cos(i / n * 2 * PI), y + r * Math.sin(i / n * 2 * PI)]); return o; }
  /* side-view plate from depth z0 to z1; side 1, -1 or both */
  function flat(B, pts, z0, z1, zone, kind, o) {
    o = o || {}; var g = K.ext(K.poly(o.r === 0 ? pts : K.fillet(K.ccw(pts), o.r || 4, 4), o.holes), z1 - z0, o.b === undefined ? 1 : o.b, 2, 8), m = T(0, 0, (z0 + z1) / 2);
    if (o.one) B.add(g, zone, kind, m); else B.both(g, zone, kind, m);
  }
  function rod(B, a, b, r, zone, kind, seg, c) { var A = K.V3(a), D = K.V3(b).sub(A), l = D.length(); B.add(K.cyl(r, l, c === undefined ? Math.min(1, r * .2) : c, seg || 18), zone, kind, K.along(A.clone().addScaledVector(D, .5).toArray(), D.toArray())); }
  function hose(B, pts, d, zone, seg) { B.add(K.cable(pts, d, seg, 8), zone, "rubber"); }
  /* smooth sheet with a wall: f(u, v) -> outer face, th mm towards the wheel centre c */
  function sheet(B, f, nu, nv, th, zone, kind) {
    var P = [], I = [], i, j, k, e = .002; nu = K.sg(nu, 8); nv = K.sg(nv, 6);
    function nrm(u, v) { var a = K.V3(f(Math.min(1, u + e), v)).sub(K.V3(f(Math.max(0, u - e), v))), b = K.V3(f(u, Math.min(1, v + e))).sub(K.V3(f(u, Math.max(0, v - e)))); return a.cross(b).normalize(); }
    for (k = 0; k < 2; k++) for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) { var q = K.V3(f(i / nu, j / nv)); if (k) q.addScaledVector(nrm(i / nu, j / nv), -th); P.push(q.x, q.y, q.z); }
    var N = (nu + 1) * (nv + 1), id = function (k, i, j) { return k * N + i * (nv + 1) + j; };
    function quad(a, b, c, d) { I.push(a, b, c, a, c, d); }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { quad(id(0, i, j), id(0, i + 1, j), id(0, i + 1, j + 1), id(0, i, j + 1)); quad(id(1, i, j), id(1, i, j + 1), id(1, i + 1, j + 1), id(1, i + 1, j)); }
    function hard(a, b, c, d) { [a, b, c, d].forEach(function (x) { P.push(P[x * 3], P[x * 3 + 1], P[x * 3 + 2]); }); var n = P.length / 3 - 4; quad(n, n + 1, n + 2, n + 3); }
    for (i = 0; i < nu; i++) { hard(id(0, i, 0), id(1, i, 0), id(1, i + 1, 0), id(0, i + 1, 0)); hard(id(0, i + 1, nv), id(1, i + 1, nv), id(1, i, nv), id(0, i, nv)); }
    for (j = 0; j < nv; j++) { hard(id(0, 0, j + 1), id(1, 0, j + 1), id(1, 0, j), id(0, 0, j)); hard(id(0, nu, j), id(1, nu, j), id(1, nu, j + 1), id(0, nu, j + 1)); }
    var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); B.add(g, zone, kind);
  }
  /* fender section round a wheel: r(a) crown radius, half width, skirt depth */
  function fender(B, c, a0, a1, r, hw, skirt, zone, n) {
    sheet(B, function (u, v) {
      var a = lerp(a0, a1, u) * PI / 180, s = 2 * v - 1, w = typeof hw === "function" ? hw(u) : hw, t = Math.abs(s), k = t < .62 ? t / .62 : 1, z = Math.sign(s) * (t < .62 ? k * (w - 9) : t < .8 ? w - 9 + 9 * Math.sin((t - .62) / .18 * PI / 2) : w), drop = t < .62 ? 5 * k * k : t < .8 ? 5 + 9 * (1 - Math.cos((t - .62) / .18 * PI / 2)) : 14 + (t - .8) / .2 * (skirt - 14), R = r(u) - drop;
      return [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a), -z];
    }, n || 44, 22, 2.6, zone, "plastic");
  }
  /* ---------------------------------------------------------------- shared by both Super73 files */
  var CZ = 78, PITCH = 12.7;
  function U(n) { return new THREE.Vector3(n[0], n[1], n[2]); }
  function forkLocal(ctx) { return window.BikeFront.frameOf(ctx.geo); }
  var UPZ = new M4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0));
  function toothed(z, ph) { var R = pr(z), O = [], n = K.detail < 1 ? 4 : 6, st = 2 * PI / z, prof = n === 4 ? [[-.5, -3.6], [-.2, .5], [-.07, 4], [.07, 4], [.2, .5]] : [[-.5, -3.9], [-.36, -3], [-.22, .3], [-.07, 4], [.07, 4], [.22, .3], [.36, -3]]; for (var k = 0; k < z; k++) prof.forEach(function (q) { var a = (ph || 0) + (k + .5 + q[0]) * st; O.push([(R + q[1]) * Math.cos(a), (R + q[1]) * Math.sin(a)]); }); return O; }
  function tb(ctx, g, pts, dia, zone, o) { g.add(ctx.tube(pts, dia, Object.assign({ zone: zone, spline: true, step: ctx.light ? 26 : 12, segs: ctx.light ? 11 : 20 }, o))); }
  function weld(ctx, g, zone, p, dir, dia, n) { g.add(ctx.weld(p, dir, dia, { zone: zone, r: 1.8, normal: n })); }
  function hoop(pts) { return pts.concat(flip(pts.slice(0, -1), -1).reverse()); }
  /* flat gusset plate each side with real holes; no lettering */
  function gusset(B, pts, z, t, zone, holes, r) { flat(B, pts, z - t / 2, z + t / 2, zone, "alloy", { r: r === undefined ? 6 : r, b: .8, holes: (holes || []).map(function (h) { return h.length === 3 ? circle(h[0], h[1], h[2], 18).reverse() : K.fillet(K.ccw(h), 3, 2).reverse(); }) }); }
  /* open beak: crown line top(u), side edge low(u), half width hw(u); u 0 at the bracket, 1 at the tip */
  function beak(B, x0, x1, top, low, hw, zone, n) {
    sheet(B, function (u, v) {
      var s = 2 * v - 1, a = Math.abs(s), w = hw(u), y0 = top(u), y1 = Math.min(low(u), y0 - .5), z, y;
      if (a < .72) { var k = a / .72; z = Math.sign(s) * k * w * .9; y = y0 - 5 * k * k * Math.min(1, w / 40); } else { var c = (a - .72) / .28 * PI / 2; z = Math.sign(s) * w * (.9 + .1 * Math.sin(c)); y = lerp(y0 - 5 * Math.min(1, w / 40), y1, 1 - Math.cos(c)); }
      return [lerp(x0, x1, u), y, x1 > x0 ? -z : z];
    }, n || 34, 20, 2.6, zone, "plastic");
  }
  function curve(T) { return function (u) { return K.tab(T, u); }; }
  /* smooth table: monotone enough for fender lines */
  function soft(T) { return function (u) { var n = T.length, i = 0; while (i < n - 2 && u > T[i + 1][0]) i++; var a = T[Math.max(0, i - 1)], b = T[i], c = T[i + 1], d = T[Math.min(n - 1, i + 2)], h = c[0] - b[0], t = Math.max(0, Math.min(1, (u - b[0]) / h)), m0 = c[0] === a[0] ? 0 : (c[1] - a[1]) / (c[0] - a[0]) * h, m1 = d[0] === b[0] ? 0 : (d[1] - b[1]) / (d[0] - b[0]) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c[1] + (t3 - t2) * m1; }; }
  /* cushion built from flat faces with soft corners: outline from geometry.json, ch(x) = [chamfer across, chamfer down], hw(x) = half width */
  function facetSeat(B, pts, o) {
    var P = K.resample(K.ccw(pts), 4), xs = P.map(function (q) { return q[0]; }), x0 = Math.min.apply(null, xs) + .5, x1 = Math.max.apply(null, xs) - .5, n = K.sg(o.n || 56, 30), S = [], i, j, m;
    for (i = 0; i <= n; i++) S.push(lerp(x0, x1, .5 - .5 * Math.cos(PI * i / n))); (o.at || []).forEach(function (x) { S.push(x); }); S.sort(function (a, b) { return a - b; });
    var R = S.map(function (x) {
      var q = K.span(P, x), lo = q[0], hi = Math.max(q[1], lo + 3), h = hi - lo, e = Math.min(x - x0, x1 - x), rd = o.round || 24, w = o.hw(x) - (e < rd ? rd - Math.sqrt(Math.max(0, rd * rd - (rd - e) * (rd - e))) : 0), c = o.ch(x), cx = Math.min(c[0], w * .7), cy = Math.min(c[1], h * .8), rr = Math.min(o.soft || 7, h * .3), O = [];
      /* half section from the centre line out and down, corners eased with two points each */
      function L(a, b) { O.push([a, b]); }
      L(0, hi); L(w - cx - rr, hi); L(w - cx - rr * .3, hi - rr * .12); L(w - cx + rr * .4, hi - cy * rr / Math.max(rr, cx + 1) * .5 - rr * .1); L(w - rr * .35, hi - cy + rr * .45); L(w - .3, hi - cy - rr * .3); L(w, hi - cy - rr); L(w - (o.under || 0), lo + 5); L(w - 5 - (o.under || 0), lo);
      return O;
    }), M = R[0].length;
    function tri(a, b, c, Z) { Z.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
    function V(i, j, s) { return [S[i], R[i][j][1], s * R[i][j][0]]; }
    [["top", 0, 3], ["sides", 3, M - 1]].forEach(function (z) {
      var I = [], Po = [], idx = {}, id = function (i, j, s) { var k = i + "_" + j + "_" + s; if (idx[k] === undefined) { idx[k] = Po.length / 3; var v = V(i, j, s); Po.push(v[0], v[1], v[2]); } return idx[k]; };
      for (i = 0; i < S.length - 1; i++) for (j = z[1]; j < z[2]; j++) [1, -1].forEach(function (s) { var ks = j === 0 ? 1 : s, a = id(i, j, j ? s : 1), b = id(i, j + 1, s), c = id(i + 1, j + 1, s), d = id(i + 1, j, j ? s : 1); if (s > 0) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); void ks; });
      var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(Po, 3)); g.setIndex(I); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(Po.length / 3 * 2), 2)); g.computeVertexNormals(); B.add(g, z[0], "vinyl");
    });
    /* ends and base */
    var E = []; [0, S.length - 1].forEach(function (i) { for (j = 0; j < M - 1; j++) { var a = V(i, j, 1), b = V(i, j + 1, 1), c = V(i, j + 1, -1), d = V(i, j, -1); if (i) { tri(a, b, c, E); tri(a, c, d, E); } else { tri(a, c, b, E); tri(a, d, c, E); } } }); B.add(K.raw(E), "sides", "vinyl");
    var D = []; for (i = 0; i < S.length - 1; i++) { var a = V(i, M - 1, 1), b = V(i, M - 1, -1), c = V(i + 1, M - 1, -1), d = V(i + 1, M - 1, 1); tri(a, b, c, D); tri(a, c, d, D); } B.add(K.raw(D), "pan", "plastic"); void m;
    return { x0: x0, x1: x1, hi: function (x) { return K.span(P, x)[1]; } };
  }
  /* raised pads across the top, chamfered */
  function pads(B, info, list, w, h, zone) { list.forEach(function (q) { var a = info.hi(q[0] + 4), b = info.hi(q[1] - 4), l = q[1] - q[0], an = Math.atan2(b - a, l); B.add(K.rbox(l, 10, w, 2.4, 2.2, 2), zone, "vinyl", mul(T((q[0] + q[1]) / 2, (a + b) / 2 + h - 5, 0), RZ(an))); }); }

  /* ---------------------------------------------------------------- tyre with a skin of small lugs, as on the stock pair */
  function fineTyre(e, ctx, p) {
    var slot = e + "Tire", G = shared(slot, "street", ctx, Object.assign({ pattern: "street", knob: 3 }, p)), inner = null; G.traverse(function (q) { if (q.userData && q.userData.spin === e) inner = q; }); if (!inner) return G;
    inner.children.slice().forEach(function (m) { if (m.isInstancedMesh) inner.remove(m); });
    var s = ctx.S, Rr = s[e + "TireOD"] / 2, W = p.width || s[e + "TireW"], Hk = 3, a = Rr - Hk, rb = s[e + "RimOuterDia"] / 2 - 9, rc = rb + (a - rb) * .52, b = (W - 2 * Hk * .35) / 2, ex = .92;
    function crown(f) { var q = f * PI / 2, c = Math.cos(q), z = Math.sin(q); return [rc + (a - rc) * Math.pow(Math.max(0, c), ex), b * (z < 0 ? -1 : 1) * Math.pow(Math.abs(z), ex)]; }
    var n = ctx.light ? 84 : 140, st = 2 * PI / n, l = st * Rr, rows = ctx.light ? 9 : 13, F = [], i, k, Ms = [];
    for (i = 0; i < rows; i++) F.push(-.72 + 1.44 * i / (rows - 1));
    var w = 1.44 * PI / 2 * b / (rows - 1) * 1.02, h = Hk, x = l * .84, y = w * .86, sh = [[-x * .5, 0], [-x * .22, -y * .5], [x * .22, -y * .5], [x * .5, 0], [x * .22, y * .5], [-x * .22, y * .5]], g = [], N = 6;
    var P3 = function (q, z, d) { return [q[0] * d, q[1] * d, z]; }; for (k = 0; k < N; k++) { var A = P3(sh[k], -1.5, 1.12), C = P3(sh[(k + 1) % N], -1.5, 1.12), D = P3(sh[(k + 1) % N], h, .86), Eo = P3(sh[k], h, .86); g.push.apply(g, A.concat(C, D, A, D, Eo)); if (k > 0 && k < N - 1) g.push.apply(g, P3(sh[0], h, .86).concat(P3(sh[k], h, .86), P3(sh[k + 1], h, .86))); }
    var lug = K.raw(g), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
    F.forEach(function (f, ri) { var c = crown(f), d = crown(f + .01), q = crown(f - .01), nr = d[1] - q[1], nz = -(d[0] - q[0]), nl = Math.hypot(nr, nz); nr /= nl; nz /= nl; for (k = 0; k < n; k++) { var th = (k + (ri % 2) * .5) * st; Z.set(nr * Math.cos(th), nr * Math.sin(th), nz); X.set(-Math.sin(th), Math.cos(th), 0); Y.crossVectors(Z, X); var m = new M4().makeBasis(X, Y, Z); m.setPosition(c[0] * Math.cos(th), c[0] * Math.sin(th), c[1]); Ms.push(m); } });
    inner.add(ctx.instances(lug, Ms, { zone: "tread", kind: "rubber" })); return G;
  }
  add("frontTire", "fine", function (ctx, p) { return fineTyre("front", ctx, p); }); add("rearTire", "fine", function (ctx, p) { return fineTyre("rear", ctx, p); });

  /* ---------------------------------------------------------------- hub motor: plain drum plus the two wavy cover rings and the right-hand gear neck */
  add("rearHub", "wavy", function (ctx, p) {
    var G = shared("rearHub", "hubMotor", ctx, p), inner = null; G.traverse(function (q) { if (q.userData && q.userData.spin === "rear") inner = q; }); if (!inner) return G;
    var B = new K.Builder(ctx, "rearHub"), R = p.dia / 2, w = p.width / 2, n = 18, O = [], i, m = K.detail < 1 ? 4 : 8;
    for (i = 0; i < n * m; i++) { var t = i / (n * m) * 2 * PI, k = Math.pow(.5 + .5 * Math.cos(n * t), 1.8); O.push([(R + 3.4 - 4.6 * k) * Math.cos(t), (R + 3.4 - 4.6 * k) * Math.sin(t)]); }
    [w - 4, -w + 4].forEach(function (z) { B.add(K.ext(K.poly(O, [circle(0, 0, R - 16, 48).reverse()]), 7, 1, 1), "hub", "alloy", T(0, 0, z)); });
    B.add(K.lathe([[R - 15, w - 2], [R - 17, w + 2.4], [R - 34, w + 5], [44, w + 9], [31, w + 9.6], [27, w + 13], [27, CZ - 8]], 48), "hub", "alloy", RX(PI / 2));
    for (i = 0; i < 9; i++) { var a = (i + .5) / 9 * 2 * PI; K.bolt(B, [(R - 7) * Math.cos(a), (R - 7) * Math.sin(a), w - .4], [0, 0, 1], 4, "bearing", false); }
    B.group().children.slice().forEach(function (c) { inner.add(c); }); return G;
  });

  /* ---------------------------------------------------------------- pedal drive: one ring, one cog. T0 = tensioner pulley [x, y, teeth] or null */
  function path(ctx) {
    var b = ctx.P.bottomBracket, a = ctx.P.rearAxle, q0 = ctx.partParams("derailleur"), t = q0.none ? null : (q0.params.at || ctx.P.tensioner), C = [[b[0], b[1], pr(ctx.partParams("driveSprocket").params.teeth || ctx.S.driveTeeth), -1]], S = [], i, n;
    if (t) C.push([t[0], t[1], pr(11), -1]); C.push([a[0], a[1], pr(ctx.partParams("rearSprocket").params.chainOn || ctx.S.drivenTeeth), -1]); n = C.length;
    var tn = C.map(function (c, i) { var d = C[(i + 1) % n], dx = d[0] - c[0], dy = d[1] - c[1], th = Math.atan2(dy, dx) - Math.asin((d[3] * d[2] - c[3] * c[2]) / Math.hypot(dx, dy)), L = [-Math.sin(th), Math.cos(th)]; return { p: [c[0] - c[3] * c[2] * L[0], c[1] - c[3] * c[2] * L[1]], q: [d[0] - d[3] * d[2] * L[0], d[1] - d[3] * d[2] * L[1]] }; });
    for (i = 0; i < n; i++) { var c = C[i], in_ = tn[(i + n - 1) % n], out = tn[i], a0 = Math.atan2(in_.q[1] - c[1], in_.q[0] - c[0]), a1 = Math.atan2(out.p[1] - c[1], out.p[0] - c[0]), w = c[3] * (a1 - a0); while (w < 0) w += 2 * PI; w = w % (2 * PI); S.push({ c: c, a0: a0, w: w, len: w * c[2] }); S.push({ p: out.p, q: out.q, len: Math.hypot(out.q[0] - out.p[0], out.q[1] - out.p[1]) }); }
    var tot = S.reduce(function (s, q) { return s + q.len; }, 0);
    return { total: tot, at: function (s) { s = ((s % tot) + tot) % tot; for (var i = 0; i < S.length && s > S[i].len; i++) s -= S[i].len; var q = S[Math.min(i, S.length - 1)]; if (q.c) { var a = q.a0 + q.c[3] * s / q.c[2]; return [q.c[0] + q.c[2] * Math.cos(a), q.c[1] + q.c[2] * Math.sin(a)]; } var t = s / q.len; return [lerp(q.p[0], q.q[0], t), lerp(q.p[1], q.q[1], t)]; } };
  }
  /* spring tensioner under the cog */
  add("derailleur", "tensioner", function (ctx, p) {
    var B = new K.Builder(ctx, "derailleur"), a = ctx.P.rearAxle, t = p.at || ctx.P.tensioner, k = [18, 252];
    B.add(K.ext(K.poly(toothed(11), [circle(0, 0, 4, 12).reverse()]), 5, .6, 1), "pulleys", "plastic", T(t[0], t[1], CZ)); rod(B, [t[0], t[1], CZ - 10], [t[0], t[1], CZ + 12], 4, "bolts", "steel", 14); K.bolt(B, [t[0], t[1], CZ + 11], [0, 0, 1], 6, "bolts", false);
    [CZ - 7, CZ + 8].forEach(function (z) { flat(B, [[t[0] + 16, t[1] - 9], [t[0] - 6, t[1] - 17], [t[0] - 14, t[1] + 4], [k[0] - 13, k[1] - 4], [k[0] - 8, k[1] + 14], [k[0] + 13, k[1] + 8], [t[0] + 14, t[1] + 12]], z - 1.6, z + 1.6, "cage", "alloy", { r: 8, b: .6, one: true, holes: [circle(lerp(k[0], t[0], .45), lerp(k[1], t[1], .45), 7, 16).reverse()] }); });
    B.add(K.cyl(13, 32, 2, 28), "body", "alloy", mul(T(k[0], k[1], CZ + 12), RX(PI / 2))); flat(B, [[a[0] - 14, a[1] + 8], [a[0] + 16, a[1] + 6], [k[0] + 14, k[1] - 8], [k[0] - 14, k[1] - 6]], 97.6, 103, "body", "alloy", { r: 9, one: true, holes: [circle(a[0], a[1], 7, 18).reverse()] }); K.bolt(B, [k[0], k[1], 103], [0, 0, 1], 8, "bolts"); 
    if (p.guide) { var u = [lerp(k[0], t[0], .34) + 10, lerp(k[1], t[1], .34)]; B.add(K.ext(K.poly(toothed(11), [circle(0, 0, 4, 12).reverse()]), 4, .6, 1), "pulleys", "plastic", T(u[0], u[1], CZ)); }
    return B.group();
  });
  add("rearSprocket", "cassette", function (ctx) {
    var B = new K.Builder(ctx, "rearSprocket"), a = ctx.P.rearAxle; [42, 36, 32, 28, 24, 21, 18, 16, 13, 11].forEach(function (z, i) { var r = pr(z), h = [circle(0, 0, 15, 22).reverse()]; if (z > 26 && !ctx.light) for (var k = 0; k < 6; k++) h.push(circle((r * .5 + 11) * Math.cos(k * PI / 3 + i * .3), (r * .5 + 11) * Math.sin(k * PI / 3 + i * .3), r * .5 - 13, 10).reverse()); B.add(K.ext(K.poly(toothed(z), h), 1.5, 0, 1), "sprocket", "steel", T(a[0], a[1], CZ - 13.5 + i * 2.5)); });
    B.add(K.lathe([[9, -14], [17, -14], [17, 10], [9, 10]], 30), "carrier", "steel", mul(T(a[0], a[1], CZ), RX(PI / 2))); return B.group();
  });
  add("chain", "single", function (ctx) {
    var P = path(ctx), N = Math.round(P.total / PITCH / 2) * 2, e = P.total / N, g = ctx.group(), Ms = [[], []], i;
    for (i = 0; i < N; i++) { var a = P.at(i * e), b = P.at((i + 1) * e); Ms[i % 2].push(mul(T((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, CZ), RZ(Math.atan2(b[1] - a[1], b[0] - a[0])))); }
    function plates(z, t) { var h = 6.35, o = [[-h - 3.9, 0], [-h - 2.6, -3], [-h, -4], [0, -3], [h, -4], [h + 2.6, -3], [h + 3.9, 0], [h + 2.6, 3], [h, 4], [0, 3], [-h, 4], [-h - 2.6, 3]], G = []; if (ctx.light) o = [[-h - 3.6, 0], [-h, -4], [h, -4], [h + 3.6, 0], [h, 4], [-h, 4]]; [z, -z].forEach(function (q) { var x = new THREE.ExtrudeGeometry(K.poly(o), { depth: t, bevelEnabled: false }); x.translate(0, 0, q - t / 2); G.push(x.index ? x.toNonIndexed() : x); }); return merge(G); }
    function merge(G) { var p = [], n = []; G.forEach(function (x) { p.push.apply(p, Array.from(x.attributes.position.array)); n.push.apply(n, Array.from(x.attributes.normal.array)); }); return K.raw(p, n); }
    var roll = merge([-6.35, 6.35].map(function (x) { var c = K.lathe([[3.8, -2], [3.8, 2]], ctx.light ? 5 : 9); c.applyMatrix4(mul(T(x, 0, 0), RX(PI / 2))); return c; }));
    g.add(ctx.instances(plates(3.4, .9), Ms[0], { zone: "outer", kind: "steel" })); g.add(ctx.instances(plates(2.4, .9), Ms[1], { zone: "inner", kind: "steel" })); g.add(ctx.instances(roll, Ms[1], { zone: "rollers", kind: "steel" }));
    return g;
  });
  add("rearSprocket", "cog", function (ctx) {
    var B = new K.Builder(ctx, "rearSprocket"), a = ctx.P.rearAxle, z = ctx.S.drivenTeeth;
    B.add(K.ext(K.poly(toothed(z), [circle(0, 0, 15, 22).reverse()]), 2.6, .4, 1), "sprocket", "steel", T(a[0], a[1], CZ)); B.add(K.lathe([[9, -8], [24, -8], [24, 1], [20, 5], [9, 5]], 30), "carrier", "steel", mul(T(a[0], a[1], CZ), RX(PI / 2)));
    B.add(K.lathe([[9, 5], [15, 5], [15, 7], [13, 8.4], [9, 8.4]], 24), "bolts", "steel", mul(T(a[0], a[1], CZ), RX(PI / 2))); return B.group();
  });
  function bolts5(B, b, r, z, n, d) { for (var i = 0; i < n; i++) { var a = (i + .5) / n * 2 * PI; K.bolt(B, [b[0] + r * Math.cos(a), b[1] + r * Math.sin(a), z], [0, 0, 1], d, "bolts", false); } }
  /* chainring: toothed ring on five arms; guard = round plate outside it with open windows */
  add("driveSprocket", "ring", function (ctx, p) {
    var B = new K.Builder(ctx, "driveSprocket"), b = ctx.P.bottomBracket, z = p.teeth || ctx.S.driveTeeth, R = pr(z), h = [], i, n = 5, st = 2 * PI / n, k, a, w, t, ri = R - 13;
    function win(r0, r1, m) { var H = []; for (i = 0; i < n; i++) { a = i * st + PI / 2 + st / 2; w = []; for (k = 0; k <= 8; k++) { t = lerp(m, st - m, k / 8); w.push([r1 * Math.cos(a + t), r1 * Math.sin(a + t)]); } for (k = 5; k >= 0; k--) { t = lerp(m * 2.1, st - m * 2.1, k / 5); w.push([r0 * Math.cos(a + t), r0 * Math.sin(a + t)]); } H.push(K.fillet(w, 5, 2).reverse()); } return H; }
    h = win(28, ri, .17); B.add(K.ext(K.poly(toothed(z), h.concat([circle(0, 0, 11, 24).reverse()])), 3, .4, 1), "sprocket", "steel", T(b[0], b[1], CZ));
    if (p.guard) { h = win(34, 50, .3); B.add(K.ext(K.poly(circle(0, 0, p.guard, 72), h.concat([circle(0, 0, 12, 24).reverse()])), 3.4, 1, 2), "guard", "alloy", T(b[0], b[1], CZ + 8)); [0, 1, 2, 3, 4].forEach(function (i) { a = (i + .5) / 5 * 2 * PI + PI / 2 + PI / 5; rod(B, [b[0] + 57 * Math.cos(a), b[1] + 57 * Math.sin(a), CZ + 1], [b[0] + 57 * Math.cos(a), b[1] + 57 * Math.sin(a), CZ + 7], 5, "bolts", "steel", 14); K.bolt(B, [b[0] + 57 * Math.cos(a), b[1] + 57 * Math.sin(a), CZ + 9.7], [0, 0, 1], 6, "bolts", false); }); }
    else bolts5(B, b, 46, CZ + 1.5, 5, 6); return B.group();
  });
  add("cranks", "arms", function (ctx) {
    var B = new K.Builder(ctx, "cranks"), b = ctx.P.bottomBracket; B.add(K.cyl(9, 208, 1, 22), "axle", "steel", mul(T(b[0], b[1], 0), RX(PI / 2)));
    [[1, ctx.P.pedalR], [-1, ctx.P.pedalL]].forEach(function (q) {
      var s = q[0], e = q[1], d = [e[0] - b[0], e[1] - b[1]], l = Math.hypot(d[0], d[1]), n = K.sg(14, 8), P = [], I = [], i, j, m = 12, an = Math.atan2(d[1], d[0]), zi = 98, zo = 112;
      for (i = 0; i <= n; i++) { var t = i / n, w = lerp(19, 14.5, t) - 2.5 * Math.sin(PI * t), z = lerp(zi, zo, sm(.12, .72, t)); for (j = 0; j < m; j++) { var a = j / m * 2 * PI, c = Math.cos(a), v = Math.sin(a); P.push(l * t, Math.sign(c) * Math.pow(Math.abs(c), .5) * w, z + Math.sign(v) * Math.pow(Math.abs(v), .5) * 7); } }
      for (i = 0; i < n; i++) for (j = 0; j < m; j++) { var k = (j + 1) % m, A = i * m + j, C = A + m; I.push(A, C, i * m + k, C, C - j + k, i * m + k); }
      var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals();
      var M = mul(T(b[0], b[1], 0), RZ(an)); if (s < 0) M = mul(T(b[0], b[1], 0), ZL, RZ(an)); B.add(g, "arm", "alloy", M);
      B.add(K.cyl(21, 17, 1.6, 30), "arm", "alloy", mul(T(b[0], b[1], s * zi), RX(PI / 2))); B.add(K.cyl(16, 14.5, 1.4, 28), "arm", "alloy", mul(T(e[0], e[1], s * zo), RX(PI / 2)));
      B.add(K.lathe([[0, 0], [11, 0], [11, 1.6], [9, 3], [0, 3]], 26), "caps", "plastic", K.along([b[0], b[1], s * (zi + 8.5)], [0, 0, s]));
    });
    B.add(K.lathe([[10, CZ + 1.4], [30, CZ + 1.4], [30, CZ + 5], [20, CZ + 12], [10, CZ + 12]], 34), "arm", "alloy", mul(T(b[0], b[1], 0), RX(PI / 2))); return B.group();
  });
  add("pedals", "flat", function (ctx) {
    var B = new K.Builder(ctx, "pedals");
    [[1, ctx.P.pedalR], [-1, ctx.P.pedalL]].forEach(function (q) {
      var s = q[0], e = q[1], M = T(e[0], e[1], s * 170), W = 86, L = 98, x;
      rod(B, [e[0], e[1], s * 106], [e[0], e[1], s * 212], 5, "axle", "steel", 16); B.add(K.cyl(9.5, 88, 1.2, 20), "body", "plastic", mul(M, RX(PI / 2)));
      [-1, 1].forEach(function (k) { B.add(K.rbox(L, 17, 10, 4, 1.4, 1), "body", "plastic", mul(M, T(0, 0, k * (W / 2 - 5)))); B.add(K.rbox(10, 20, W, 3, 1.4, 1), "body", "plastic", mul(M, T(k * (L / 2 - 4), 0, 0))); B.add(K.rbox(6, 14, W - 8, 1.6, .8, 1), "body", "plastic", mul(M, T(k * 25, 0, 0)));
        B.add(K.rbox(3, 10, 44, 1.2, .6, 1), "reflector", "glass", mul(M, T(k * (L / 2 + 1.4), 0, 0))); });
      B.add(K.rbox(L - 8, 6, 14, 1.6, .8, 1), "body", "plastic", M); for (x = -2; x <= 2; x++) [-1, 1].forEach(function (k) { [-1, 1].forEach(function (v) { B.add(K.cyl(2, 4, 0, 8), "axle", "steel", mul(M, T(k * (L / 2 - 4), v * 11, x * 16))); }); });
    });
    return B.group();
  });

  /* ---------------------------------------------------------------- front end */
  add("tripleClamps", "forged", function (ctx) {
    var F = forkLocal(ctx), B = new K.Builder(ctx, "tripleClamps"), o = F.off, hs = F.half, R = F.R;
    function P(pts, y, h, holes) { B.add(K.ext(K.poly(K.fillet(K.ccw(pts), 13, 4), holes), h, 2.2, 2), "clamps", "alloy", mul(F.M, T(0, y + h / 2, 0), UPZ)); }
    function sym(h) { return h.concat(h.slice().reverse().map(function (q) { return [-q[0], q[1]]; })); }
    var e = R + 9, bore = [circle(hs, o, R + .1, 32).reverse(), circle(-hs, o, R + .1, 32).reverse()];
    var top = sym([[20, -33], [32, -22], [58, -4], [hs - 8, o - e - 1], [hs + 14, o - e + 2], [hs + e, o - 10], [hs + e, o + 14], [hs + 12, o + e], [hs - 14, o + e - 2], [54, o + 13], [26, o + 20]]), h = [];
    [1, -1].forEach(function (s) { h.push(circle(s * 47, o - 13, 8.5, 20).reverse(), circle(s * 58, o + 5, 3.6, 12).reverse(), circle(s * 33, o + 9, 3.6, 12).reverse()); });
    P(top, F.upBot, 22, bore.concat(h));
    var low = sym([[22, -30], [60, -8], [hs - 8, o - e], [hs + 14, o - e + 2], [hs + e, o - 10], [hs + e, o + 16], [hs + 12, o + e], [hs - 14, o + e - 2], [50, o + 17], [24, o + 22]]); P(low, F.lowTop - 27, 28, bore.concat([circle(48, 10, 7, 16).reverse(), circle(-48, 10, 7, 16).reverse()]));
    B.add(K.cyl(12, F.L + 54, 0, 22), "stem", "steel", mul(F.M, T(0, F.L / 2 - 4, 0)));
    B.add(K.lathe([[0, 0], [17, 0], [17, 5], [15.6, 6.6], [9, 6.6], [8, 5], [0, 5]], 30), "stem", "alloy", mul(F.M, T(0, F.upBot + 22, 0))); K.bolt(B, new THREE.Vector3(0, F.upBot + 27, 0).applyMatrix4(F.M).toArray(), F.u.toArray(), 7, "hardware", false);
    both3(function (s) { [[F.lowTop - 21, 7], [F.lowTop - 6, 7]].forEach(function (q) { K.bolt(B, new THREE.Vector3(o - 4, q[0], s * (hs + e)).applyMatrix4(F.M).toArray(), new THREE.Vector3(0, 0, s).toArray(), q[1], "hardware"); }); K.bolt(B, new THREE.Vector3(o - e - 3, F.upBot + 11, s * (hs + 6)).applyMatrix4(F.M).toArray(), new THREE.Vector3(-1, 0, 0).transformDirection(F.M).toArray(), 7, "hardware"); }); return B.group();
  });
  /* square stem block that grows out of the top clamp, cap with four bolts over the bar */
  add("risers", "stem", function (ctx, p) {
    var F = forkLocal(ctx), B = new K.Builder(ctx, "risers"), b = F.bar, rb = ctx.S.barDia / 2, y = F.upBot + 20, m = mul(F.M, T(0, 0, 0)), O = [[b.x - 24, y], [b.x + 30, y], [b.x + 23, b.y - 8], [b.x + 20, b.y - .6], [b.x - 20, b.y - .6], [b.x - 21, b.y - 10]];
    var g = circle(b.x, b.y, rb + .1, 28), up = [], dn = [], i; for (i = 0; i <= 14; i++) { var a = i / 14 * PI; up.push([b.x + (rb + .1) * Math.cos(a), b.y + (rb + .1) * Math.sin(a)]); dn.push([b.x + (rb + .1) * Math.cos(-a), b.y + (rb + .1) * Math.sin(-a)]); }
    B.add(K.ext(K.poly(K.ccw(K.fillet(O.slice(0, 4), 3, 3).concat(dn.map(function (q) { return [q[0], q[1] - .6]; }), K.fillet(O.slice(4), 1, 2)))), 52, 2.4, 2), "risers", "alloy", m);
    B.add(K.ext(K.poly(K.ccw([[b.x + 20, b.y + .8]].concat([[b.x + 20, b.y + 10], [b.x + 12, b.y + rb + 8], [b.x - 12, b.y + rb + 8], [b.x - 20, b.y + 10], [b.x - 20, b.y + .8]], up.slice().reverse().map(function (q) { return [q[0], q[1] + .8]; })))), 52, 1.8, 2), "caps", "alloy", m);
    [-17, 17].forEach(function (z) { [-15.4, 15.4].forEach(function (d) { K.bolt(B, new THREE.Vector3(b.x + d, b.y + 13.6, z).applyMatrix4(F.M).toArray(), new THREE.Vector3(Math.sign(d) * .3, 1, 0).transformDirection(F.M).toArray(), 5, "hardware"); }); });
    if (p.gopro) { [-5, 0, 5].forEach(function (z) { B.add(K.ext(K.poly(K.fillet([[-7, 0], [7, 0], [7, 18], [-7, 18]], 6.4, 5), [circle(0, 11, 2.7, 14).reverse()]), 2.8, .5, 1), "caps", "alloy", mul(m, T(b.x, b.y + rb + 7, z))); }); }
    void g; return B.group();
  });
  /* high BMX-style bar: rises from the real clamp and joins the shared bar line where levers and grips sit.
     The stock stem carries params extra and forward, which put that line above the clamp. */
  add("handlebar", "bmx", function (ctx, p) {
    var BL = window.BikeFront.barLine(ctx), F = BL.F, b = F.bar, B = new K.Builder(ctx, "handlebar"), rr = BL.r, zj = p.join || 176, j = BL.pos(zj).p, j2 = BL.pos(zj + 24).p, zo = p.out || 112, N = [], i, k;
    var up = [lerp(b.x, j.x, .97), j.y - (p.dip || 1.5), zo], C = [[b.x, b.y, 0, 0], [b.x, b.y, p.base || 58, 72], [up[0], up[1], up[2], 62], [j.x, j.y, j.z, 0]];
    for (i = 0; i < C.length; i++) { var q = C[i], v = U(q); if (!q[3]) { N.push(v); continue; } var a = U(C[i - 1]).sub(v), d = U(C[i + 1]).sub(v), la = a.length(), ld = d.length(), an = a.angleTo(d), t = Math.min(q[3] / Math.tan(an / 2), la * .48, ld * .48); a.setLength(t).add(v); d.setLength(t).add(v); for (k = 0; k <= 8; k++) { var s = k / 8; N.push(a.clone().multiplyScalar((1 - s) * (1 - s)).addScaledVector(v, 2 * s * (1 - s)).addScaledVector(d, s * s)); } }
    BL.pts.forEach(function (q) { if (q.z > zj + 14) N.push(q.clone()); }); void j2;
    var L = N.slice(1).reverse().map(function (q) { return [q.x, q.y, -q.z]; }).concat(N.map(function (q) { return [q.x, q.y, q.z]; }));
    var dense = []; for (i = 0; i < L.length - 1; i++) { var A = U(L[i]), D = U(L[i + 1]), n = Math.max(1, Math.round(A.distanceTo(D) / (ctx.light ? 40 : 22))); for (k = 0; k < n; k++) dense.push(A.clone().lerp(D, k / n)); } dense.push(U(L[L.length - 1]));
    var crv = new THREE.CatmullRomCurve3(dense, false, "centripetal"); B.add(new THREE.TubeGeometry(crv, Math.min(170, dense.length * 2), rr, ctx.light ? 9 : 18), "bar", "alloy", F.M);
    if (p.crossbar) { var y = lerp(b.y, j.y, p.cross || .66), z = 0, x = 0; for (i = 0; i < N.length - 1; i++) if (N[i].y <= y && N[i + 1].y > y) { k = (y - N[i].y) / (N[i + 1].y - N[i].y); z = lerp(N[i].z, N[i + 1].z, k); x = lerp(N[i].x, N[i + 1].x, k); break; } B.add(K.cyl(9.5, 2 * z - 6, 0, 24), "crossbar", "alloy", mul(F.M, T(x, y, 0), RX(PI / 2))); both3(function (s) { B.add(K.ring(11.6, 9, 4, 1.4, 24), "crossbar", "alloy", mul(F.M, T(x, y, s * (z - 11.4)), RX(PI / 2))); }); }
    return B.group();
  });
  /* round lamp in a deep pot: one lens above a row of four small ones, on two side plates from the fork */
  add("headlight", "pot", function (ctx) {
    var B = new K.Builder(ctx, "headlight"), c = ctx.P.headlightCentre, R = ctx.S.headlightDia / 2, F = forkLocal(ctx), m = mul(T(c[0], c[1], 0), RZ(-.07), RZ(-PI / 2)), f = 36, i;
    B.add(K.lathe([[0, -38], [20, -38], [34, -35], [46, -27], [56, -14], [R - 5, 2], [R - 3, f - 15], [R - 6, f - 15]], 56), "housing", "plastic", m);
    B.add(K.lathe([[R - 8, f - 17], [R - .5, f - 17], [R, f - 15], [R, f - 3], [R - 3, f], [R - 8.4, f], [R - 9.4, f - 5]], 56), "trim", "alloy", m);
    B.add(K.lathe([[R - 8, f - 6], [R - 14, f - 14], [0, f - 14]], 48), "mask", "black", m);
    /* m: local x = down, y = forward, z = side */
    B.add(K.lathe([[21, f - 14], [22, f - 9], [19, f - 7], [16, f - 10], [0, f - 12]], 36), "reflector", "steel", mul(m, T(-18, 0, 0))); B.add(K.lathe([[14, f - 11], [11, f - 8], [0, f - 6.4]], 30), "lamp", "lamp", mul(m, T(-18, 0, 0)));
    for (i = -1.5; i <= 1.5; i++) { B.add(K.rbox(13, 6, 12, 2, 1, 1), "reflector", "steel", mul(m, T(17, f - 13, i * 16))); B.add(K.rbox(9, 5, 8, 2, 1, 1), "lamp", "lamp", mul(m, T(17, f - 11, i * 16))); }
    B.add(K.lathe([[R - 9, f - 5], [R * .5, f - 3], [0, f - 2]], 48), "lens", "glass", m);
    for (i = -3; i <= 3; i++) B.add(K.rbox(4, 40, 3, 1, .6, 1), "housing", "plastic", mul(m, T(Math.cos(i * .3 + PI) * 40, -24, Math.sin(i * .3) * 40), RY(0)));
    /* side plates: collar round the leg, flat plate forward to the pivot */
    var L = function (x, y) { var v = new THREE.Vector3(x, y, 0).applyMatrix4(F.M); return [v.x, v.y]; }, a = L(F.off - 4, F.L - 4), b = L(F.off - 2, F.L - 48);
    both3(function (s) {
      B.add(K.ext(K.poly(K.fillet(K.ccw([a, [a[0] + 34, a[1] + 1], [c[0] + 6, c[1] + 23], [c[0] + 20, c[1] + 2], [c[0] + 8, c[1] - 19], b]), 14, 5), [circle(c[0] - 21, c[1] + 4, 5.6, 16).reverse()]), 5, 1, 2), "bracket", "alloy", T(0, 0, s * (R + 5)));
      rod(B, [c[0], c[1], s * (R - 6)], [c[0], c[1], s * (R + 3)], 11, "bracket", "alloy"); B.add(K.lathe([[0, 0], [11, 0], [11, 2], [9.6, 3.4], [7, 3.4], [6, 2], [0, 2]], 28), "hardware", "steel", K.along([c[0], c[1], s * (R + 7.4)], [0, 0, s]));
      var y = F.L - 26; B.add(K.ring(F.R + 5, F.R + .1, 26, 1.4, 36), "bracket", "alloy", mul(F.M, T(F.off, y, s * F.half))); B.add(K.rbox(22, 26, F.half - R - F.R - 1, 3, 1, 1), "bracket", "alloy", mul(F.M, T(F.off + 2, y, s * ((F.half - F.R + R + 2) / 2))));
    });
    return B.group();
  });
  add("frontFender", "beak", function (ctx, p) {
    var B = new K.Builder(ctx, "frontFender"), O = pan(ctx, "frontFender"), P = K.resample(K.ccw(O), 3), xs = P.map(function (q) { return q[0]; }), x0 = Math.min.apply(null, xs) + 6, x1 = Math.max.apply(null, xs) - .6, F = forkLocal(ctx), w = (p.width || 112) / 2;
    beak(B, x0, x1, function (u) { return K.span(P, Math.min(x1 - .4, lerp(x0, x1, u)))[1]; }, function (u) { return K.span(P, Math.min(x1 - .4, lerp(x0, x1, u)))[0]; }, function (u) { return w * lerp(.74, 1, sm(0, .3, u)) * Math.sqrt(Math.max(.02, 1 - Math.pow(Math.max(0, (u - .62) / .38), 2.4))); }, "fender", 40);
    /* flat bracket under the lower clamp */
    var q = new THREE.Vector3(F.off + 6, F.lowTop - 29, 0).applyMatrix4(F.M), y = K.span(P, x0 + 24)[1] - 9, r = [x0 + 34, y + 2], an = Math.atan2(r[1] - q.y, r[0] - q.x), l = Math.hypot(r[0] - q.x, r[1] - q.y);
    B.add(K.rbox(l + 16, 5, 64, 2, 1, 1), "stays", "alloy", mul(T((q.x + r[0]) / 2, (q.y + r[1]) / 2, 0), RZ(an))); [-22, 22].forEach(function (z) { K.bolt(B, [x0 + 26, K.span(P, x0 + 26)[1] - .8 - 5 * Math.pow(22 / (w * .8), 2), z], [-.25, 1, 0], 6, "hardware"); }); return B.group();
  });

  /* ---------------------------------------------------------------- tank battery shape: used flat as a tank or upright on the down tube. o.up: unit normal of the spine side */
  function packShell(B, O, face, hw, o) {
    /* body: two mirrored crowned shells, full width along the middle and narrower at the rim, then the flat side badge panel and a groove round it */
    var A = K.ccw(O), z = function (x, y) { var d = K.edgeDist(A, x, y); return hw - 15 * Math.pow(1 - Math.min(1, d / 34), 1.7); };
    K.panel(B, O, { z: z, zone: "case", t: 3, e: 5, r: 10, retZ: 0, res: 15 });
    var fz = function (x, y) { return z(x, y) + .9; }; K.panel(B, face, { z: fz, zone: "face", t: 1.6, e: 1.6, r: 12, ret: 3, res: 16 }); void o;
  }
  add("kickstand", "side", function (ctx) {
    var B = new K.Builder(ctx, "kickstand"), a = ctx.P.kickstandPivot, f = ctx.P.kickstandFoot, z = a[2];
    B.add(K.rbox(30, 30, 24, 5, 2, 1), "stand", "powder", T(a[0], a[1], z)); K.bolt(B, [a[0], a[1], z - 12], [0, 0, -1], 9, "bolts");
    B.add(K.cable([[a[0], a[1] - 8, z - 2], [a[0] - 5, a[1] - 50, z - 24], [f[0] + 12, 70, f[2] + 32], [f[0], 14, f[2]]], 17, 24, 14), "stand", "powder"); B.add(K.cyl(18, 10, 2, 26), "foot", "rubber", T(f[0], 5, f[2])); rod(B, [f[0], 6, f[2]], [f[0] + 3, 28, f[2] + 5], 11, "foot", "rubber"); return B.group();
  });
  /* small bar lamp under the back of the seat hoop */
  add("taillight", "slim", function (ctx) {
    var B = new K.Builder(ctx, "taillight"), c = ctx.P.taillight, w = 74; B.add(K.rbox(20, 15, w, 4, 2.4, 2), "housing", "plastic", T(c[0], c[1], 0)); B.add(K.rbox(4, 10, w - 8, 1.6, 1, 1), "lens", "lamp", T(c[0] - 9.4, c[1], 0));
    [-20, 20].forEach(function (z) { B.add(K.rbox(4, 34, 12, 1.4, .8, 1), "bracket", "powder", T(c[0] + 8, c[1] + 16, z)); }); return B.group();
  });
  /* electronics case on the front of the twin down tubes: core between the tubes, folded side plates, two battery hooks behind */
  function slab(ctx, hooks, O) {
    var B = new K.Builder(ctx, "controller"), P = pan(ctx, "controller"); void O;
    flat(B, P, -26, 26, "case", "alloy", { r: 8, b: 2, one: true });
    /* front cover, bent round the tubes */
    var a = P[0], b = [P[5][0] + 8, P[5][1] - 10], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]), an = Math.atan2(d[1], d[0]), nx = -d[1] / l, ny = d[0] / l; if (nx < 0) { nx = -nx; ny = -ny; }
    var m = mul(T((a[0] + b[0]) / 2 - nx * 13, (a[1] + b[1]) / 2 - ny * 13, 0), RZ(an)); B.add(K.rbox(l - 6, 12, 96, 5, 3, 2), "case", "alloy", m); for (var i = -3; i <= 3; i++) B.add(K.rbox(l * .56, 5, 4, 1.4, 1, 1), "case", "alloy", mul(m, T(0, (Math.sin(an) < 0 ? 1 : 1) * 6.4 * Math.sign(nx * -Math.sin(an) + ny * Math.cos(an)), i * 11)));
    flat(B, [a, [a[0] - 32, a[1] - 14], [lerp(a[0], b[0], .3) - 38, lerp(a[1], b[1], .3)], [lerp(a[0], b[0], .86) - 34, lerp(a[1], b[1], .86) + 4], b], 48, 52, "bracket", "alloy", { r: 12, b: 1 });
    [.2, .5, .8].forEach(function (t) { both3(function (s) { K.bolt(B, [lerp(a[0], b[0], t) - 14, lerp(a[1], b[1], t) + 4, s * 52], [0, 0, s], 6, "bolts"); }); });
    [[.3, 1], [.72, 1]].forEach(function (q) { var x = lerp(a[0], b[0], q[0]), y = lerp(a[1], b[1], q[0]); rod(B, [x - 20, y + 5, -62], [x - 20, y + 5, 62], 4.6, "plugs", "steel", 14); });
    [-14, 6].forEach(function (z) { B.add(K.rbox(16, 14, 14, 3, 1, 1), "plugs", "plastic", mul(T(a[0] - 18, a[1] + 1, z), RZ(an))); }); return B.group();
  }
  /* ---------------------------------------------------------------- add-ons. Simple, honest versions of the real products; no lettering */
  add("seat", "cushion", function (ctx, p) { /* p.x [tail, nose], p.h height, p.hump [from, to, rise], p.w [tail, nose] widths, p.pads count, p.cap piped edge */
    var B = new K.Builder(ctx, "seat"), O = pan(ctx, "seat"), lo = function (x) { return K.span(O, Math.max(O.reduce(function (a, q) { return Math.min(a, q[0]); }, 1e9) + 1, Math.min(O.reduce(function (a, q) { return Math.max(a, q[0]); }, -1e9) - 1, x)))[0]; };
    var a = p.x[0], b = p.x[1], h = p.h || 48, U = p.hump, top = [], bot = [], i, n = 48; for (i = 0; i <= n; i++) { var x = lerp(a, b, i / n), e = Math.min(x - a, b - x), y = lo(x) + h - (e < 22 ? (22 - Math.sqrt(Math.max(0, 484 - (22 - e) * (22 - e)))) * .7 : 0) + (U ? U[2] * (1 - sm(U[0], U[1], x)) * sm(a - 30, a + (p.kick || 40), x) : 0); top.push([x, y]); bot.push([x, lo(x)]); }
    var info = facetSeat(B, bot.concat(top.reverse()), { hw: function (x) { return lerp(p.w[0], p.w[1], sm(lerp(a, b, .2), b, x)) / 2; }, ch: function () { return [p.ch || 16, p.ch || 14]; }, round: p.round || 40, soft: 12, under: 4 });
    if (p.pads) { var L = [], s = (b - a - 90) / p.pads; for (i = 0; i < p.pads; i++) L.push([a + 60 + i * s, a + 60 + i * s + s * .72]); pads(B, info, L, lerp(p.w[0], p.w[1], .5) * .6, 4, "ribs"); }
    var c = [], q = lerp(p.w[0], p.w[1], .5); void q; for (i = 1; i < 24; i++) { x = lerp(a, b, i / 24); c.push(x); }
    [1, -1].forEach(function (s) { hose(B, c.map(function (x) { var e = Math.min(x - a, b - x), rd = p.round || 40, w = lerp(p.w[0], p.w[1], sm(lerp(a, b, .2), b, x)) / 2 - (e < rd ? rd - Math.sqrt(Math.max(0, rd * rd - (rd - e) * (rd - e))) : 0); return [x, info.hi(x) - (p.ch || 14) - 11, s * (w + .4)]; }), 3, "thread", 50); });
    return B.group();
  });
  add("rearRack", "platform", function (ctx, p) { /* p.x [front, back] of the platform, p.w width, p.arm x where the arms reach forward to */
    var g = ctx.group(), R = tubeOf(ctx, "topRail").pts, end = R[R.length - 1], y = end[1] + (p.lift || 34), a = p.x[0], b = p.x[1], w = p.w / 2, d = p.dia || 15, Z = "rack", i, B = new K.Builder(ctx, "rearRack");
    tb(ctx, g, hoop([[a, y, w - 18], [a - 14, y, w - 4], [a - 34, y, w], [b + 34, y, w], [b + 10, y, w - 8], [b, y, w - 34], [b, y, 0]]), d, Z);
    g.add(ctx.cyl([a, y, -w + 18], [a, y, w - 18], d, { zone: Z, segs: 16 }));
    if (p.slats) for (i = 1; i <= p.slats; i++) { var z = lerp(-w, w, i / (p.slats + 1)); B.add(K.rbox(a - b, 5, 24, 2, 1, 1), "rack", "powder", T((a + b) / 2, y, z)); }
    else for (i = 1; i < 5; i++) { var x = lerp(a, b, i / 5); g.add(ctx.cyl([x, y, -w], [x, y, w], d * .75, { zone: Z, segs: 14 })); }
    /* arms along the frame rails, two clamps a side */
    both3(function (s) { var r0 = R.filter(function (q) { return q[0] < p.arm + 40; })[0], zr = r0[2] + 21; flat(B, [[p.arm, r0[1] - 9], [end[0] + 20, r0[1] - 11], [b + (a - b) * .55, y - 9], [a - (a - b) * .2, y - 3], [end[0] + 24, r0[1] + 13], [p.arm, r0[1] + 11]], zr - 2.5, zr + 2.5, "rack", "alloy", { r: 8, b: 1, one: s < 0 ? false : true }); void s; });
    [p.arm - 16, end[0] + 44].forEach(function (x) { both3(function (s) { var zr = R[4][2] + 21; rod(B, [x, end[1], s * (R[4][2] - 2)], [x, end[1], s * (zr + 1)], 6, "rack", "alloy", 16); K.bolt(B, [x, end[1], s * (zr + 2.5)], [0, 0, s], 8, "bolts"); }); });
    [lerp(a, b, .18), lerp(a, b, .62)].forEach(function (x) { both3(function (s) { rod(B, [x, y - 6, s * (w - 2)], [x + 6, y - 9, s * (R[4][2] + 19)], 5, "rack", "alloy", 14); }); });
    return join(g, B.group());
  });
  /* flat panel full of webbing slots */
  function molle(B, pts, z, t, zone, o) { var P = K.ccw(pts), h = [], x, y, xs = pts.map(function (q) { return q[0]; }), ys = pts.map(function (q) { return q[1]; }); o = o || {};
    function ok(x, y) { return K.inPoly(P, x, y) && K.edgeDist(P, x, y) > 13; }
    for (y = Math.min.apply(null, ys) + 18; y < Math.max.apply(null, ys); y += 26) for (x = Math.min.apply(null, xs) + 12; x < Math.max.apply(null, xs); x += 39) if (ok(x - 16, y - 5) && ok(x + 16, y - 5) && ok(x - 16, y + 5) && ok(x + 16, y + 5)) h.push((K.detail < 1 ? [[-15, -4.5], [15, -4.5], [15, 4.5], [-15, 4.5]] : K.fillet([[-15, -4.5], [15, -4.5], [15, 4.5], [-15, 4.5]], 3, 2)).map(function (q) { return [q[0] + x, q[1] + y]; }).reverse());
    flat(B, pts, z - t / 2, z + t / 2, zone, "powder", { r: 10, b: .6, holes: h, one: o.one }); }
  add("pegs", "folding", function (ctx, p) { /* a peg each side bolted to a small plate on the frame */
    var B = new K.Builder(ctx, "pegs"), a = p.at; both3(function (s) {
      flat(B, [[a[0] - 20, a[1] - 15], [a[0] + 20, a[1] - 15], [a[0] + 20, a[1] + 15], [a[0] - 20, a[1] + 15]], a[2] - 3, a[2] + 3, "mount", "alloy", { r: 8 }); K.bolt(B, [a[0] - 12, a[1], s * (a[2] + 3)], [0, 0, s], 6, "bolts"); K.bolt(B, [a[0] + 12, a[1], s * (a[2] + 3)], [0, 0, s], 6, "bolts");
      B.add(K.rbox(24, 20, 20, 4, 2, 1), "body", "alloy", T(a[0], a[1], s * (a[2] + 12))); var m = K.along([a[0], a[1], s * (a[2] + 20)], [0, 0, s]), L = p.len || 100, R = p.r || 14, q = [[0, 0], [R - 2, 0], [R, 2]], y; for (y = 8; y < L - 8; y += 7) q.push([R, y], [R - 1.8, y + 1.6], [R - 1.8, y + 3.4], [R, y + 5]); q.push([R, L - 3], [R - 2, L], [0, L]); B.add(K.lathe(q, 28), "body", "alloy", m); }); return B.group();
  });
  add("headlight", "pod", function (ctx, p) { /* square LED pod(s) on a flat bracket between the legs */
    var B = new K.Builder(ctx, "headlight"), c = ctx.P.headlightCentre, F = forkLocal(ctx), w = p.size || 76, n = p.count || 1, i, m0 = mul(T(c[0] - 4, c[1], 0), RZ(-.05), RY(PI / 2));
    for (i = 0; i < n; i++) { var z = (i - (n - 1) / 2) * (w + 8), m = mul(m0, T(-z, 0, 0)); B.add(K.rbox(w, w, 34, 12, 4, 2), "housing", "alloy", m); B.add(K.ext(K.poly(K.fillet([[-w / 2 + 3, -w / 2 + 3], [w / 2 - 3, -w / 2 + 3], [w / 2 - 3, w / 2 - 3], [-w / 2 + 3, w / 2 - 3]], 10, 4), [K.fillet([[-w / 2 + 9, -w / 2 + 9], [w / 2 - 9, -w / 2 + 9], [w / 2 - 9, w / 2 - 9], [-w / 2 + 9, w / 2 - 9]], 8, 4).reverse()]), 5, 1, 2), "trim", "alloy", mul(m, T(0, 0, 18)));
      B.add(K.rbox(w - 17, w - 17, 1.6, 6, .4, 1), "lens", "glass", mul(m, T(0, 0, 18.6))); [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { var r = (w - 20) / 4; B.add(K.lathe([[r, 5], [r * .55, 1], [r * .3, .4]].reverse(), 22), "reflector", "steel", mul(m, T(a * r, b * r, 12.6), RX(PI / 2))); B.add(K.cyl(r * .3, 3, .6, 14), "lamp", "lamp", mul(m, T(a * r, b * r, 14), RX(PI / 2))); }); });
      for (var k = -3; k <= 3; k++) B.add(K.rbox(3, w - 14, 12, 1, .6, 1), "housing", "alloy", mul(m, T(k * w / 8, 0, -21))); }
    var y = F.L - 26, a = new THREE.Vector3(F.off + 4, y, 0).applyMatrix4(F.M); both3(function (s) { B.add(K.ring(F.R + 5, F.R + .1, 26, 1.4, 36), "bracket", "alloy", mul(F.M, T(F.off, y, s * F.half))); B.add(K.cable([[a.x + 6, a.y, s * (F.half - F.R)], [a.x + 24, a.y - 2, s * (F.half - F.R - 14)], [c[0] - 14, c[1] + 2, s * (n * (w + 8) / 2 + 6)]], 12, 18, 10), "bracket", "alloy"); K.bolt(B, [c[0] - 6, c[1], s * (n * (w + 8) / 2 + 3)], [0, 0, s], 8, "hardware"); rod(B, [c[0] - 6, c[1], s * (n * (w + 8) / 2 - 8)], [c[0] - 6, c[1], s * (n * (w + 8) / 2 + 3)], 7, "bracket", "alloy", 16); }); return B.group();
  });
  add("numberPlate", "flatPlate", function (ctx, p) { /* plate over the lamp, held on the fork; opening for the lamp */
    var B = new K.Builder(ctx, "numberPlate"), c = ctx.P.headlightCentre, F = forkLocal(ctx), O = K.fillet([[-92, 88], [92, 88], [98, 40], [78, -74], [48, -96], [-48, -96], [-78, -74], [-98, 40]], 14, 5), R = ctx.S.headlightDia / 2 + 3;
    B.add(K.ext(K.poly(O, p.hole === false ? [] : [circle(0, -6, R, 48).reverse()]), 4, 1.2, 2), "plate", "plastic", mul(T(c[0] + 24, c[1] + 6, 0), RZ(.06), RY(PI / 2))); var y = F.L - 4, a = new THREE.Vector3(F.off + 6, y, 0).applyMatrix4(F.M);
    both3(function (s) { B.add(K.cable([[a.x + 14, a.y + 6, s * (F.half - 6)], [a.x + 50, a.y + 8, s * (F.half - 6)], [c[0] + 20, c[1] + 44, s * 86]], 8, 16, 8), "hardware", "steel"); K.bolt(B, [c[0] + 24, c[1] + 46, s * 84], [1, .06, 0], 6, "hardware"); }); return B.group();
  });
  /* ---------------------------------------------------------------- frame: one bent hoop on top, twin seat tubes, twin down tubes, long stays */
  add("frame", "hoop", function (ctx) {
    var g = ctx.group(), H = ctx.head, L = ctx.S.headTubeLen || Math.hypot(ctx.P.headTop[0] - ctx.P.headBottom[0], ctx.P.headTop[1] - ctx.P.headBottom[1]), B = new K.Builder(ctx, "frame"), pv = ctx.P.swingPivot, bb = ctx.P.bottomBracket, z = "frame";
    var top = tubeOf(ctx, "topRail").pts, ss = tubeOf(ctx, "seatStay").pts, st = tubeOf(ctx, "seatTube").pts, dt = tubeOf(ctx, "downTube").pts;
    g.add(ctx.lathe([[15, 0], [22, 0], [23.4, 1.4], [23.4, 12], [20.6, 15], [20.6, L - 15], [23.4, L - 12], [23.4, L - 1.4], [22, L], [15, L]], { zone: z, axis: H.dir, at: H.origin, closed: true, segs: 40 }));
    [[-12, 0], [L, L + 8]].forEach(function (q) { g.add(ctx.lathe([[13, q[0]], [21.6, q[0]], [21.6, q[1]], [13, q[1]]], { zone: "bare", kind: "alloy", axis: H.dir, at: H.origin, closed: true, segs: 36 })); });
    tb(ctx, g, hoop(top), 27, z);
    both3(function (s) {
      tb(ctx, g, flip(ss, s), 26, z, { spline: false }); tb(ctx, g, flip(st, s), 27, z); tb(ctx, g, flip(dt, s), 27, z);
      weld(ctx, g, z, [ss[0][0] + 14, ss[0][1] - 13, ss[0][2] * s], [-.8, .6, 0], 27, [.5, .8, 0]); weld(ctx, g, z, [ss[1][0] - 12, ss[1][1] + 9, (ss[1][2] + 1) * s], [.8, -.6, 0], 27, [.35, -.93, 0]);
      weld(ctx, g, z, [st[0][0] - 5, st[0][1] - 13, st[0][2] * s], [.35, .93, 0], 28, [0, 1, 0]); weld(ctx, g, z, [893, 758, 25 * s], [1, 0, -.3 * s], 27); weld(ctx, g, z, [891, 716, 23 * s], [.45, .89, 0], 27);
      /* bolt heads along the tubes, as on the bike */
      [[ss, .14], [ss, .53]].forEach(function (q) { var a = q[0][0], b = q[0][1], t = q[1]; K.bolt(B, [lerp(a[0], b[0], t), lerp(a[1], b[1], t), s * (lerp(a[2], b[2], t) + 13)], [0, 0, s], 5, "bolts"); }); [[507, 695, 71], [480, 634, 63]].forEach(function (q) { K.bolt(B, [q[0], q[1], s * (q[2] + 12.4)], [0, 0, s], 4, "bolts"); }); K.bolt(B, [14, top[8][1], s * (top[8][2] + 13)], [0, 0, s], 5, "bolts");
    });
    /* crank shell, pivot tube, cross tubes */
    g.add(ctx.lathe([[17, -58], [22, -58], [23, -57], [23, 57], [22, 58], [17, 58]], { zone: z, at: [bb[0], bb[1], 0], closed: true, segs: 40 })); g.add(ctx.lathe([[9, -56], [18, -56], [18, 56], [9, 56]], { zone: z, at: [pv[0], pv[1], 0], closed: true, segs: 34 }));
    [[480, 655, 64], [440, 548, 56], [818, 548, 40], [742, 380, 41], [505, top[6][1], 76], [250, top[7][1], 81], [40, top[8][1], 81], [780, 759, 60]].forEach(function (c) { g.add(ctx.cyl([c[0], c[1], -c[2]], [c[0], c[1], c[2]], 15, { zone: z, segs: 18 })); });
    /* plates: tail pair, shock pair, head pair. Cut-outs are plain */
    gusset(B, pan(ctx, "rearPlate"), 80, 4, "plates", [[-4, 737, 5.4], [16, 719, 3], [98, 711, 3], [[38, 716], [82, 712], [70, 733], [42, 733]]]); gusset(B, pan(ctx, "shockPlate"), 58, 4, "plates", [[[470, 700], [482, 722], [492, 734], [478, 712]]]); gusset(B, pan(ctx, "headPlate"), 24, 4, "plates", [[866, 723, 8]]);
    gusset(B, pan(ctx, "headPlateTop"), 12, 4, "plates");
    /* shock ears between the plates */
    var t = ctx.P.shockTop; both3(function (s) { rod(B, [t[0], t[1], s * 18], [t[0], t[1], s * 61], 8, "plates", "alloy", 22); K.bolt(B, [t[0], t[1], s * 60.4], [0, 0, s], 8, "bolts"); });
    /* red band on each rail and the bolt row of the battery tray */
both3(function (s) { var a = top[4], b = top[3]; B.add(K.ring(14.3, 12.6, Math.hypot(b[0] - a[0], b[2] - a[2]), .4, 30), "accent", "powder", K.along([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, s * (a[2] + b[2]) / 2], [b[0] - a[0], b[1] - a[1], s * (b[2] - a[2])])); });
    B.add(K.rbox(330, 4, 92, 6, 1.4, 1), "bare", "powder", T(664, 771, 0)); [560, 640, 720, 800].forEach(function (x) { B.add(K.rbox(16, 24, 2 * lerp(top[5][2], top[2][2], sm(620, 780, x)) - 14, 3, 1, 1), "bare", "powder", T(x, 757, 0)); });
    return join(g, B.group());
  });
  add("swingarm", "hooped", function (ctx) {
    var g = ctx.group(), B = new K.Builder(ctx, "swingarm"), pv = ctx.P.swingPivot, ax = ctx.P.rearAxle, lo = tubeOf(ctx, "lowerArm").pts, up = tubeOf(ctx, "upperHoop").pts, sb = ctx.P.shockBottom, z = "arm";
    tb(ctx, g, hoop(up), 23, z); both3(function (s) {
      tb(ctx, g, flip(lo, s), 25, z); g.add(ctx.lathe([[9, 59], [21, 59], [22, 60], [22, 70], [21, 71], [9, 71]], { zone: z, at: [pv[0], pv[1], 0], axis: [0, 0, s], closed: true, segs: 36 }));
      K.bolt(B, [pv[0], pv[1], s * 71], [0, 0, s], 11, "bare");
      weld(ctx, g, z, [up[0][0] + 10, up[0][1] + 14, up[0][2] * s], [-.55, -.83, 0], 23); weld(ctx, g, z, [92, 306, 95 * s], [-1, 0, 0], 25);
    });
    /* forged link from the lower tube up to the pivot, drop-out plates, kickstand ear */
    flat(B, [[318, 294], [346, 286], [364, 296], [384, 330], [392, 350], [382, 367], [362, 367], [350, 352], [342, 326], [318, 318]], 60, 70, z, "alloy", { r: 9, b: 2.4 });
    flat(B, [[80, 352], [56, 356], [18, 334], [-20, 312], [-27, 288], [-14, 268], [14, 264], [40, 282], [98, 292], [100, 316], [84, 322]], 88, 97, z, "alloy", { r: 8, b: 1.6, holes: [circle(ax[0], ax[1], 7, 20).reverse()] });
    [[22, 318], [40, 306]].forEach(function (q) { K.bolt(B, [q[0], q[1], 97], [0, 0, 1], 6, "bare"); }); flat(B, [[100, 284], [142, 284], [142, 244], [104, 244]], -98, -91, z, "alloy", { r: 4, one: true, holes: [circle(121, 262, 7, 18).reverse()] }); flat(B, [[100, 284], [142, 284], [142, 244], [104, 244]], 91, 98, z, "alloy", { r: 4, one: true, holes: [circle(121, 262, 7, 18).reverse()] });
    g.add(ctx.cyl([330, 298, -72], [330, 298, 72], 22, { zone: z, segs: 24 }));
    /* shock ears on the hoop */
    both3(function (s) { flat(B, [[218, 552], [232, 562], [246, 556], [282, 528], [276, 508], [256, 508], [226, 532]], 25, 31, z, "alloy", { r: 8, b: 1.2, one: true, holes: [circle(sb[0], sb[1], 5.4, 16).reverse()] }); void s; }); flat(B, [[218, 552], [232, 562], [246, 556], [282, 528], [276, 508], [256, 508], [226, 532]], 25, 31, z, "alloy", { r: 8, b: 1.2, holes: [circle(sb[0], sb[1], 5.4, 16).reverse()] });
    /* red band on the right tube */
    both3(function (s) { B.add(K.ring(12.9, 12, 32, .3, 28), "accent", "powder", K.along([168, lo[1][1] + .6, 96 * s], [1, -.004, 0])); });
    g.add(ctx.cyl([pv[0], pv[1], -58], [pv[0], pv[1], 58], 17, { zone: "bare", kind: "steel", segs: 20 })); return join(g, B.group());
  });
  add("battery", "tank", function (ctx) {
    var B = new K.Builder(ctx, "battery"); packShell(B, pan(ctx, "tank"), pan(ctx, "tankFace"), ctx.S.batteryBox[2] / 2, {});
    /* skid along the bottom, vent slots, key lock at the back, charge gauge on the top spine */
    B.add(K.rbox(300, 8, 80, 3, 2, 1), "ends", "plastic", T(668, 776, 0)); for (var i = 0; i < 9; i++) B.both(K.rbox(16, 5, 2, 1.6, .6, 1), "ends", "black", T(640 + i * 21, 783, 45));
    var k = [524, 806, 53]; B.both(K.lathe([[0, 0], [15, 0], [15, 2.6], [13.4, 4], [11, 4], [10.4, 2.8], [0, 2.8]], 34), "ends", "plastic", K.along(k, [0, 0, 1])); B.add(K.lathe([[0, 2.6], [8.6, 2.6], [8.6, 4.6], [7.4, 5.4], [0, 5.4]], 28), "latch", "steel", K.along(k, [0, 0, 1])); B.add(K.rbox(1.8, 8, .8, .4, .2, 1), "ends", "black", T(k[0], k[1], k[2] + 5.6));
    var a = Math.atan2(905 - 880, 625 - 545); B.add(K.rbox(74, 3, 26, 3, 1, 1), "ends", "plastic", mul(T(590, 896.5, 0), RZ(a * .98))); for (i = 0; i < 4; i++) B.add(K.rbox(9, 2, 5, .8, .3, 1), "gauge", "lamp", mul(T(566 + i * 15, 890.6 + i * 4.4, 0), RZ(a)));
    return B.group();
  });
  add("controller", "slab", function (ctx) { return slab(ctx, [[846, 560], [822, 502], [797, 446], [770, 388]], [[868, 602], [842, 586], [824, 540], [774, 428], [756, 402], [746, 352], [738, 324], [756, 344], [800, 440]]); });
  add("wiring", "loom", function (ctx) {
    var B = new K.Builder(ctx, "wiring");
    hose(B, [[-4, 291, -124], [24, 284, -122], [60, 312, -112], [110, 318, -110], [230, 318, -108], [296, 326, -102], [346, 384, -86], [371, 398, -58], [402, 440, -24], [430, 520, -22], [470, 636, -24], [506, 728, -30], [560, 756, -40], [760, 756, -36], [838, 742, -14], [858, 700, -4], [856, 640, 0], [838, 590, 0]], 8, "power", 90);
    hose(B, [[770, 752, 14], [812, 740, 14], [850, 726, 10], [866, 690, 8], [858, 630, 8], [842, 592, 6]], 8, "loom", 26); hose(B, [[528, 744, 40], [556, 730, 44], [568, 742, 40], [560, 756, 34]], 5, "loom", 16);
    var c = [462, 478], n = [.88, -.38, .28]; B.add(K.lathe([[0, -14], [15, -14], [19, -8], [26, -4], [27, 3], [25, 6], [21, 6]], 34), "horn", "plastic", K.along([c[0], c[1], 40], n)); B.add(K.lathe([[21, 5], [19, 3], [0, 5]], 30), "horn", "black", K.along([c[0], c[1], 40], n)); for (var i = -2; i <= 2; i++) B.add(K.rbox(Math.sqrt(400 - i * i * 49) * 2, 3, 2.4, 1, .5, 1), "horn", "plastic", mul(K.along([c[0], c[1], 40], n), T(0, 6, i * 7), RX(PI / 2))); rod(B, [c[0] - 10, c[1] + 4, 36], [430, 498, 44], 4, "clips", "steel", 12);
    [[230, 318, -108], [430, 520, -22], [640, 743, -34]].forEach(function (q) { B.add(K.ring(6.6, 4.4, 5, .6, 14), "clips", "plastic", K.along(q, q[0] === 430 ? [.4, 1, 0] : [1, 0, 0])); }); return B.group();
  });
  add("chargePort", "socket", function (ctx) { var B = new K.Builder(ctx, "chargePort"), m = K.along([548, 795, -50], [0, 0, -1]); B.add(K.lathe([[0, 0], [11, 0], [11, 3], [9.8, 4.4], [0, 4.4]], 28), "plate", "plastic", m); B.add(K.lathe([[0, 4.4], [8.6, 4.4], [9, 5.4], [9, 8], [7.6, 9.2], [0, 9.2]], 26), "cap", "rubber", m); return B.group(); });
  add("seat", "scrambler", function (ctx) {
    var B = new K.Builder(ctx, "seat"), O = pan(ctx, "seat"); facetSeat(B, O, { at: [102, 116, 138], hw: function (x) { return lerp(ctx.S.seatWidthRear, ctx.S.seatWidthNose, sm(60, 430, x)) / 2; }, ch: function (x) { return [lerp(34, 16, sm(80, 150, x)), lerp(30, 14, sm(80, 150, x))]; }, round: 30, soft: 9, under: 3 });
    /* shoulder line and base strip */
    both3(function (s) { hose(B, [[-46, 812], [20, 822], [90, 828], [130, 815], [250, 809], [430, 803]].map(function (q) { var w = lerp(ctx.S.seatWidthRear, ctx.S.seatWidthNose, sm(60, 430, q[0])) / 2 - (q[0] < -30 ? 8 : q[0] > 428 ? .4 : 0); return [q[0], q[1], s * (w + .2)]; }), 2.6, "thread", 40); }); B.add(K.rbox(480, 6, 128, 10, 2, 1), "pan", "plastic", T(200, 779, 0)); return B.group();
  });
  add("rearFender", "pair", function (ctx, p) {
    var B = new K.Builder(ctx, "rearFender"), O = pan(ctx, "tailFender"), P = K.resample(K.ccw(O), 3), xs = P.map(function (q) { return q[0]; }), x0 = Math.max.apply(null, xs) - 1, x1 = Math.min.apply(null, xs) + 1, w = (p.width || 104) / 2, c = ctx.P.rearAxle;
    if (p.tail !== false) { beak(B, x0, x1, function (u) { return K.span(P, lerp(x0, x1, u))[1]; }, function (u) { return K.span(P, lerp(x0, x1, u))[0]; }, function (u) { return w * lerp(.82, 1, sm(0, .4, u)) * Math.sqrt(Math.max(.03, 1 - Math.pow(Math.max(0, (u - .72) / .28), 2.6))); }, "fender", 40); [-34, 34].forEach(function (z) { rod(B, [-8, 738, z], [-8, 737, Math.sign(z) * 78], 5, "stays", "powder", 12); }); K.bolt(B, [-22, 742, 0], [0, 1, 0], 6, "bolts"); }
    if (p.hugger !== false) { /* scoop between tyre and frame, moves with the arm */
      var r = soft([[0, 344], [.25, 343], [.52, 329], [.8, 324], [1, 321]]), sk = soft([[0, 40], [.18, 78], [.4, 118], [.62, 104], [.8, 88], [1, 14]]);
      sheet(B, function (u, v) { var a = lerp(14, 66, u) * PI / 180, s = 2 * v - 1, t = Math.abs(s), hw = 70 * (1 - .3 * Math.pow(Math.max(0, (u - .86) / .14), 2)), z, d; if (t < .5) { z = s / .5 * (hw - 10); d = 0; } else if (t < .64) { var q = (t - .5) / .14 * PI / 2; z = Math.sign(s) * (hw - 10 + 10 * Math.sin(q)); d = 10 * (1 - Math.cos(q)); } else { z = Math.sign(s) * hw; d = 10 + (t - .64) / .36 * (sk(u) - 10); } var R = r(u) - Math.max(0, d); return [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a), -z]; }, 40, 30, 2.6, "hugger", "plastic");
      both3(function (s) { [[276, 474], [310, 405]].forEach(function (q) { K.bolt(B, [q[0] - 8, q[1], s * 70], [0, 0, s], 5, "bolts"); }); rod(B, [262, 505, s * 40], [262, 516, s * 40], 5, "stays", "powder", 12); rod(B, [332, 372, s * 40], [352, 356, s * 40], 5, "stays", "powder", 12); }); }
    return B.group();
  });
  /* long guards in front of the lower half of the upside-down fork */
  add("forkGuards", "blade", function (ctx) {
    var B = new K.Builder(ctx, "forkGuards"), F = forkLocal(ctx), R = F.R + 5, y1 = F.axle.y + 336, y0 = F.axle.y + 46, g = [];
    both3(function (s) {
      var I = [], P = [], n = K.sg(12, 7), m = K.sg(16, 9), k, i, j, id = function (k, i, j) { return k * (n + 1) * (m + 1) + i * (m + 1) + j; };
      for (k = 0; k < 2; k++) for (i = 0; i <= n; i++) for (j = 0; j <= m; j++) { var v = j / m, a = lerp(-52, 98, v) * PI / 180, yy = lerp(y0 + 26 * Math.pow(Math.max(0, .35 - v) / .35, 1.5), y1 - 40 * Math.pow(1 - Math.abs(2 * v - .9), 0) * Math.pow(Math.max(0, v - .45) / .55, 1.6) - 26 * Math.pow(Math.max(0, .3 - v) / .3, 1.6), i / n), r = R + (k ? -2.4 : 0) + 1.6 * Math.cos(6 * a) * .4; P.push(F.off + r * Math.cos(a), yy, s * (F.half + r * Math.sin(a))); }
      function q(a, b, c, d) { if (s > 0) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); }
      for (i = 0; i < n; i++) for (j = 0; j < m; j++) { q(id(0, i, j), id(0, i + 1, j), id(0, i + 1, j + 1), id(0, i, j + 1)); q(id(1, i, j), id(1, i, j + 1), id(1, i + 1, j + 1), id(1, i + 1, j)); }
      for (i = 0; i < n; i++) { q(id(0, i, 0), id(1, i, 0), id(1, i + 1, 0), id(0, i + 1, 0)); q(id(0, i, m), id(0, i + 1, m), id(1, i + 1, m), id(1, i, m)); } for (j = 0; j < m; j++) { q(id(0, 0, j), id(0, 0, j + 1), id(1, 0, j + 1), id(1, 0, j)); q(id(0, n, j), id(1, n, j), id(1, n, j + 1), id(0, n, j + 1)); }
      var G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); G.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); B.add(G, "guard", "plastic", F.M);
      [.1, .22].forEach(function (t) { var y = lerp(y0, y1, t), a = 62 * PI / 180, v = new THREE.Vector3(F.off + R * Math.cos(a), y, s * (F.half + R * Math.sin(a))).applyMatrix4(F.M), d = new THREE.Vector3(Math.cos(a), 0, s * Math.sin(a)).transformDirection(F.M); K.bolt(B, v.toArray(), d.toArray(), 5, "bolts"); });
    }); void g; return B.group();
  });
  add("accessories", "inFrame", function (ctx) { var B = new K.Builder(ctx, "accessories"); molle(B, [[546, 738], [826, 738], [848, 690], [716, 404], [690, 372], [430, 384], [416, 398]], 0, 3.4, "rack", { one: true }); [[540, 700], [452, 480], [800, 590], [735, 440]].forEach(function (q) { rod(B, [q[0], q[1], -40], [q[0], q[1], 40], 4, "bolts", "steel", 12); }); return B.group(); });
  add("accessories", "splash", function (ctx) { var B = new K.Builder(ctx, "accessories"), O = [[-46, 0], [46, 0], [56, 60], [56, 230], [40, 262], [-40, 262], [-56, 230], [-56, 60]]; B.add(K.ext(K.poly(K.fillet(O, 12, 4), [-1, 1].map(function (s) { return K.fillet([[s * 14 - 6, 90], [s * 14 + 6, 90], [s * 14 + 6, 180], [s * 14 - 6, 180]], 5, 3).reverse(); })), 3, .8, 1), "rack", "alloy", mul(T(754, 336.5, 0), RZ(-Math.atan2(278, 130) * 0 - .437), RY(PI / 2))); [-34, 34].forEach(function (z) { [40, 220].forEach(function (h) { K.bolt(B, [754 + h * .423 + 1.4, 336.5 + h * .906 - .7, z], [.906, -.423, 0], 6, "bolts"); }); }); return B.group(); });
  add("accessories", "sidePanels", function (ctx) { var B = new K.Builder(ctx, "accessories"); molle(B, [[-90, 744], [70, 744], [210, 640], [214, 470], [180, 440], [-60, 440], [-96, 480]], 114, 4, "rack"); both3(function (s) { [[-20, 752], [58, 752]].forEach(function (q) { rod(B, [q[0], q[1] - 14, s * 84], [q[0], q[1] - 14, s * 113], 5, "bolts", "steel", 12); }); rod(B, [180, 676, s * 86], [180, 640, s * 113], 5, "bolts", "steel", 12); }); return B.group(); });
  add("shock", "air", function (ctx) { /* plain air can over a chrome shaft */
    var B = new K.Builder(ctx, "shock"), a = ctx.P.shockBottom, b = ctx.P.shockTop, L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = K.along(a, [b[0] - a[0], b[1] - a[1], 0]);
    B.add(K.lathe([[0, 10], [11, 10], [12, 12], [12, L * .5]], 30), "bareShaft", "steel", m); B.add(K.lathe([[12, L * .3], [26, L * .3], [28, L * .3 + 3], [28, L - 52], [26, L - 48], [23, L - 46], [23, L - 26], [18, L - 14], [0, L - 12]], 44), "air", "alloy", m); [.36, .4, .72].forEach(function (t) { B.add(K.ring(28.6, 27, 3, .6, 40), "air", "alloy", mul(m, T(0, L * t, 0))); }); B.add(K.cyl(9, 74, 2, 24), "air", "alloy", mul(m, T(-31, L - 86, 0))); B.add(K.rbox(20, 14, 20, 4, 1.6, 1), "air", "alloy", mul(m, T(-18, L - 40, 0)));
    [a, b].forEach(function (q) { B.add(K.ring(12, 5.2, 36, 1, 28), "air", "alloy", mul(T(q[0], q[1], 0), RX(PI / 2))); rod(B, [q[0], q[1], -27], [q[0], q[1], 27], 5, "bareShaft", "steel"); }); return B.group();
  });
  /* the adjuster on the right leg is red, the left cap is plain */
  add("fork", "mixedCaps", function (ctx, p) {
    var G = shared("fork", "usd", ctx, p), m = null; G.traverse(function (q) { if (q.isMesh && q.userData.zone === "adjusters") m = q; }); if (!m) return G;
    var g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, A = g.attributes, keep = [[], []], i, k; for (i = 0; i < A.position.count; i += 3) keep[A.position.array[i * 3 + 2] > 0 ? 0 : 1].push(i);
    function cut(L) { var h = new THREE.BufferGeometry(); ["position", "normal", "uv"].forEach(function (n) { if (!A[n]) return; var s = A[n].itemSize, a = new Float32Array(L.length * 3 * s); L.forEach(function (i, q) { for (k = 0; k < 3 * s; k++) a[q * 3 * s + k] = A[n].array[i * s + k]; }); h.setAttribute(n, new THREE.BufferAttribute(a, s)); }); return h; }
    var l = new THREE.Mesh(cut(keep[1]), ctx.mat("caps", "alloy")); l.userData.zone = "caps"; l.castShadow = l.receiveShadow = true; m.geometry = cut(keep[0]); m.parent.add(l); return G;
  });
})();
