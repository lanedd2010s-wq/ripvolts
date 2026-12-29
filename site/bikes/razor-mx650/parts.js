/* Razor MX650: shapes only this bike has. Millimetres, rear axle at x 0, ground at y 0, +z = rider's right.
   Small electric dirt bike: yellow frame, big black battery covers, black mock tank, striped side fairings, white number panels,
   silver swingarm that carries the motor, wide black chain guard on the right, silver fork, high bar with a pad, cable brakes.
   Every name starts with "razor-mx650:". Nothing global besides BikeParts.add. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["razor-mx650"] = window.BIKE_DATA["razor-mx650"] || {};
(function () {
  "use strict";
  var ID = "razor-mx650:", PI = Math.PI, K = window.BikeKitPB, M4 = THREE.Matrix4, mul = K.mul, T = K.T, RX = K.RX, RY = K.RY, RZ = K.RZ, lerp = K.lerp || function (a, b, t) { return a + (b - a) * t; };
  var ZL = new M4().makeScale(1, 1, -1), CZ = 52;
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


  function cr(A, u) { var n = A.length - 1, f = Math.max(0, Math.min(1, u)) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, a = A[Math.max(0, i - 1)], b = A[i], c = A[i + 1], d = A[Math.min(n, i + 2)], h = function (a, b, c, d) { return b + .5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a))); }; return Array.isArray(b) ? b.map(function (q, j) { return h(a[j], q, c[j], d[j]); }) : h(a, b, c, d); }
  function crx(A, x) { var i = 1; while (i < A.length - 1 && A[i][0] < x) i++; return cr(A, (i - 1 + (x - A[i - 1][0]) / (A[i][0] - A[i - 1][0])) / (A.length - 1))[1]; }
  function hole(x, y, r, n) { return circle(x, y, r, n || 18).reverse(); }
  function tab(T0, x) { return K.tab(T0, x); }
  function inset(P, d) { return K.inset ? K.inset(P, d) : P; }

  /* ---------------------------------------------------------------- frame */
  add("frame", "tubes", function (ctx) {
    var g = ctx.group(), H = ctx.head, L = ctx.S.headTubeLen, pv = ctx.P.swingPivot, st = ctx.P.shockTop, D = tubeOf(ctx, "downTube").pts, k = ctx.light;
    function tb(pts, dia, o) { g.add(ctx.tube(pts, dia, Object.assign({ zone: "frame", spline: true, step: k ? 26 : 13, segs: k ? 11 : 20 }, o))); }
    g.add(ctx.lathe([[17, 0], [25, 0], [26, 1], [26, 12], [24, 15], [24, L - 15], [26, L - 12], [26, L - 1], [25, L], [17, L]], { zone: "frame", axis: H.dir, at: H.origin, closed: true, segs: 40 }));
    [[-5, 0], [L, L + 5]].forEach(function (q) { g.add(ctx.lathe([[13, q[0]], [22, q[0]], [22, q[1]], [13, q[1]]], { zone: "bare", kind: "steel", axis: H.dir, at: H.origin, closed: true, segs: 36 })); });
    tb(tubeOf(ctx, "backbone").pts, 42);
    /* folded front member: wide and flat, the covers screw to its sides */
    g.add(ctx.tube([D[0], D[1]], 34, { zone: "frame", rect: [30, 96, 6], up: [.93, -.37, 0] })); g.add(ctx.tube([[746, 474, 0], D[2]], 34, { zone: "frame", rect: [32, 128, 7], up: [.96, -.26, 0] }));
    both3(function (s) {
      ["floorRail", "upright", "tailRail"].forEach(function (n) { var t = tubeOf(ctx, n); tb(flip(t.pts, s), t.dia); });
      g.add(ctx.weld([366, 392, 54.5 * s], [-.83, .56, 0], 26, { zone: "frame", r: 1.8 }));
      /* deep gusset from the head to the backbone */
      g.add(ctx.plate(K.fillet([[728, 668], [664, 648], [612, 590], [640, 560], [770, 552], [800, 520], [812, 540], [764, 640]], 9, 4), 4, { zone: "frame", z: 25 * s, bevel: 1 }));
      /* lugs that hold the top of the shock */
      g.add(ctx.plate(K.fillet([[st[0] - 14, st[1] - 8], [st[0] + 2, st[1] - 15], [st[0] + 16, st[1] - 4], [482, 522], [452, 520]], 7, 4), 5, { zone: "frame", z: 20 * s, bevel: .8, holes: [{ at: [st[0], st[1]], r: 5.2 }] }));
      /* pivot plate */
      g.add(ctx.plate(K.fillet([[372, 206], [380, 188], [406, 188], [420, 212], [420, 244], [374, 244]], 9, 4), 6, { zone: "frame", z: 66 * s, bevel: 1.2, holes: [{ at: [pv[0], pv[1]], r: 8 }] }));
    });
    /* arched cross tubes seen from behind, and the peg bar under the floor */
    tb([[348, 450, -50], [350, 474, -40], [352, 486, -16], [352, 486, 16], [350, 474, 40], [348, 450, 50]], 30); [[372, 340, 54, 20], [48, 558, 40, 20], [682, 228, 46, 24]].forEach(function (c) { g.add(ctx.cyl([c[0], c[1], -c[2]], [c[0], c[1], c[2]], c[3], { zone: "frame", segs: 20 })); });
    g.add(ctx.tube([[452, 208, -70], [452, 208, 70]], 26, { zone: "frame", rect: [12, 34, 2], up: [0, 1, 0] })); g.add(ctx.tube([[420, 212, 0], [684, 214, 0]], 20, { zone: "frame", rect: [8, 96, 2], up: [0, 1, 0] }));
    return g;
  });
  add("swingarm", "truss", function (ctx) {
    var g = ctx.group(), pv = ctx.P.swingPivot, ax = ctx.P.rearAxle, sb = ctx.P.shockBottom, A = tubeOf(ctx, "arm").pts, T1 = tubeOf(ctx, "armTop").pts, H = tubeOf(ctx, "armHoop").pts, k = ctx.light;
    function tb(pts, dia) { g.add(ctx.tube(pts, dia, { zone: "arm", spline: true, step: k ? 24 : 12, segs: k ? 11 : 20 })); }
    both3(function (s) {
      g.add(ctx.tube(flip([[374, 205, 83], [22, 187, 83]], s), 42, { zone: "arm", rect: [42, 22, 3], up: [0, 1, 0] }));
      g.add(ctx.lathe([[13, -14], [20, -14], [21, -13], [21, 13], [20, 14], [13, 14]], { zone: "arm", at: [pv[0], pv[1], 83 * s], axis: [0, 0, 1], closed: true, segs: 36 })); g.add(ctx.cyl([pv[0], pv[1], 70 * s], [pv[0], pv[1], 90 * s], 25, { zone: "bush", kind: "rubber", segs: 26 })); g.add(ctx.bolt([pv[0], pv[1], 90 * s], [0, 0, s], 9, { zone: "bare" }));
      tb(flip(T1, s), 30); tb(flip(H, s), 28); g.add(ctx.weld([52, 209, 83 * s], [.8, .6, 0], 30, { zone: "arm", r: 1.8 })); g.add(ctx.weld([348, 226, 80 * s], [0, 1, 0], 28, { zone: "arm", r: 1.8 }));
      /* flat dropout, bolted through a slot */
      g.add(ctx.plate(K.fillet([[34, 166], [34, 208], [6, 214], [-28, 210], [-36, 196], [-34, 176], [-10, 164]], 7, 4), 6, { zone: "arm", z: 78 * s, bevel: 1, holes: [{ at: [ax[0], ax[1]], r: 6.4 }] }));
      g.add(ctx.plate(K.fillet([[sb[0] - 14, sb[1] + 26], [sb[0] + 4, sb[1] + 22], [sb[0] + 15, sb[1]], [sb[0] - 2, sb[1] - 44], [sb[0] - 10, sb[1] - 44], [sb[0] - 34, sb[1] + 10]], 6, 4), 4, { zone: "arm", z: 24 * s, bevel: .8, holes: [{ at: [sb[0], sb[1]], r: 5.2 }] }));
    });
    g.add(ctx.tube([[286, 386, -62], [292, 388, -30], [292, 388, 30], [286, 386, 62]], 30, { zone: "arm", spline: true, step: 12, segs: 20 })); g.add(ctx.cyl([350, 206, -74], [350, 206, 74], 22, { zone: "arm", segs: 20 }));
    /* motor cradle: a flat bar on lugs each end */
    [[-70, 1], [30, 1]].forEach(function (q) { g.add(ctx.plate(K.fillet([[212, 208], [218, 232], [226, 238], [324, 240], [334, 234], [338, 210]], 5, 3), 5, { zone: "arm", z: q[0], bevel: .8 })); }); g.add(ctx.box([130, 6, 150], { zone: "arm", at: [276, 206, 0], r: 2 }));
    /* carrier for the rear caliper, left */
    g.add(ctx.plate(K.fillet([[34, 206], [32, 228], [20, 238], [-24, 240], [-34, 230], [-32, 204]], 8, 4), 5, { zone: "arm", z: -70, bevel: 1 })); return g;
  });
  add("shock", "coil", function (ctx) {
    var B = new K.Builder(ctx, "shock"), a = ctx.P.shockBottom, b = ctx.P.shockTop, L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = K.along(a, [b[0] - a[0], b[1] - a[1], 0]), i, n = K.detail < 1 ? 60 : 130, Q = [], t0 = 5.2, y0 = 50, y1 = L - 18;
    B.add(K.lathe([[0, 9], [11, 9], [13, 12], [13, 30], [16, 32], [16, 66], [15, 68], [0, 68]], 30), "body", "alloy", m); B.add(K.lathe([[5, 60], [5, L - 14]], 18), "shaft", "steel", m); B.add(K.lathe([[5, L - 20], [22, L - 20], [23, L - 18], [23, L - 14], [10, L - 10], [0, L - 9]], 30), "body", "alloy", m);
    /* castle nut that sets the spring */
    var O = []; for (i = 0; i < 16; i++) { var an = i / 16 * 2 * PI, r = i % 2 ? 21 : 27; O.push([r * Math.cos(an - .12), r * Math.sin(an - .12)], [r * Math.cos(an + .12), r * Math.sin(an + .12)]); } B.add(K.ext(K.poly(O, [hole(0, 0, 15.5, 24)]), 9, 1.2, 2), "collar", "alloy", mul(m, T(0, y0 - 6, 0), RX(PI / 2)));
    for (i = 0; i <= n; i++) { var t = i / n, q = t * t0 * 2 * PI; Q.push(K.V3([21 * Math.cos(q), y0 + 3 + (y1 - y0 - 6) * t, 21 * Math.sin(q)])); } B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q), n, 3.6, K.detail < 1 ? 5 : 8), "spring", "powder", m);
    [a, b].forEach(function (q) { B.add(K.ring(12, 5.2, 32, 1.2, 28), "body", "alloy", mul(T(q[0], q[1], 0), RX(PI / 2))); rod(B, [q[0], q[1], -28], [q[0], q[1], 28], 5, "bare", "steel"); both3(function (s) { K.bolt(B, [q[0], q[1], (q === a ? 26 : 22.6) * s], [0, 0, s], 8, "bare"); }); }); return B.group();
  });

  /* ---------------------------------------------------------------- moulded battery covers: ribs, two round lids, vents. Nothing written on them */
  add("batteryCover", "moulded", function (ctx) {
    var B = new K.Builder(ctx, "batteryCover"), O = pan(ctx, "cover"), z = function (x, y) { return 92 - 4 * K.smooth(560, 720, x) - 4 * K.smooth(400, 480, y); };
    K.panel(B, O, { z: z, t: 2.6, e: 5, ret: 30, r: 12, res: 16, zone: "cover", kind: "plastic", side: "both" });
    both3(function (s) {
      function disc(x, y, R, h) { B.add(K.lathe([[0, 0], [R - 12, 0], [R - 10, -1.6], [R - 7, -1.6], [R - 5, h], [R - 1, h], [R, h - 1], [R, -4]].reverse(), 60), "raised", "plastic", K.along([x, y, (z(x, y) + .3) * s], [0, 0, s])); }
      disc(524, 298, 50, 5); disc(632, 312, 36, 4); for (var i = 0; i < 6; i++) { var a = i / 6 * 2 * PI + .3; K.bolt(B, [524 + 66 * Math.cos(a), 298 + 62 * Math.sin(a), z(524, 298) * s], [0, 0, s], 4, "bolts", false); }
      /* vents behind and below, two slanted ribs above */
      for (i = 0; i < 7; i++) B.add(K.rbox(26, 3.4, 4, 1.4, .8, 1), "raised", "plastic", T(422, 330 + i * 8.6, 92 * s)); for (i = 0; i < 5; i++) B.add(K.rbox(38, 3.2, 4, 1.4, .8, 1), "raised", "plastic", mul(T(606, 268 - i * 8, 90.6 * s), RZ(-.12)));
      [[596, 398], [650, 396]].forEach(function (q) { B.add(K.rbox(6, 34, 5, 2.4, 1.2, 1), "raised", "plastic", mul(T(q[0], q[1], 90 * s), RZ(-.2))); });
      hose(B, [[398, 402, 92 * s], [500, 386, 92.6 * s], [548, 376, 92.4 * s], [578, 340, 91.6 * s], [586, 296, 91.6 * s]], 4, "raised", 24);
      [[716, 404], [682, 272], [404, 252], [404, 396]].forEach(function (q) { B.add(K.cyl(7, 6, 1.4, 22), "raised", "plastic", mul(T(q[0], q[1], (z(q[0], q[1]) + 1) * s), RX(PI / 2))); K.bolt(B, [q[0], q[1], (z(q[0], q[1]) + 4) * s], [0, 0, s], 5, "bolts"); });
    }); return B.group();
  });
  add("battery", "three", function (ctx) {
    /* three 12 V blocks side by side behind the covers */
    var B = new K.Builder(ctx, "battery"); void ctx; [-52, 0, 52].forEach(function (z) { B.add(K.rbox(152, 96, 48, 3, 2, 1), "case", "plastic", T(540, 272, z)); B.add(K.rbox(148, 6, 44, 2, 1, 1), "ends", "plastic", T(540, 322, z)); [-60, 60].forEach(function (x) { B.add(K.rbox(9, 10, 4, 1, .6, 1), "plug", "steel", T(540 + x, 329, z)); }); });
    hose(B, [[480, 332, -52], [496, 346, -26], [600, 346, -14], [600, 332, 0]], 5, "leads", 14); hose(B, [[480, 332, 0], [496, 348, 26], [600, 348, 34], [600, 332, 52]], 5, "leads", 14); B.add(K.rbox(30, 116, 162, 3, 1, 1), "ends", "rubber", T(540, 272, 0)); return B.group();
  });
  add("controller", "finned", function (ctx) {
    var B = new K.Builder(ctx, "controller"), c = ctx.P.controllerCentre, i; B.add(K.rbox(24, 104, 74, 3, 1.6, 2), "case", "alloy", T(c[0] + 4, c[1], 0)); for (i = -6; i <= 6; i++) B.add(K.rbox(8, 100, 2.4, 1, .6, 1), "case", "alloy", T(c[0] - 11, c[1], i * 5.6)); both3(function (s) { B.add(K.rbox(4, 20, 14, 1.4, .8, 1), "bracket", "powder", T(c[0] - 2, c[1] + 40, 42 * s)); K.bolt(B, [c[0] - 4, c[1] + 40, 43 * s], [-1, 0, 0], 5, "bolts"); }); B.add(K.rbox(14, 12, 40, 2, 1, 1), "plugs", "plastic", T(c[0] + 8, c[1] - 56, 0)); return B.group();
  });
  add("wiring", "loom", function (ctx) {
    var B = new K.Builder(ctx, "wiring"); void ctx; hose(B, [[318, 240, -40], [344, 232, -44], [366, 240, -36], [388, 262, -20], [398, 282, -10]], 8, "power", 22); hose(B, [[402, 392, -14], [420, 430, -22], [470, 494, -28], [560, 540, -30], [660, 596, -32], [716, 650, -34], [742, 712, -30], [760, 752, -20], [752, 800, 34], [716, 836, 90]], 7, "loom", 60);
    [[470, 494, -28], [660, 596, -32]].forEach(function (q) { B.add(K.ring(5.8, 3.6, 6, .6, 14), "clips", "plastic", K.along(q, [.85, .5, 0])); }); return B.group();
  });
  /* rocker switch and charging socket on the left cover */
  add("chargePort", "switchPlate", function (ctx) {
    var B = new K.Builder(ctx, "chargePort"), q = ctx.P.chargePort, z = -93; B.add(K.rbox(62, 40, 4, 5, 1.4, 1), "plate", "plastic", T(q[0], q[1], z)); B.add(K.rbox(16, 24, 5, 2, 1, 1), "plate", "black", T(q[0] - 15, q[1], z - 2)); B.add(K.rbox(11, 18, 5, 1.6, 1.4, 1), "cap", "rubber", mul(T(q[0] - 15, q[1], z - 4), RX(.12))); B.add(K.lathe([[7, 0], [12, 0], [12, 5], [10.6, 6.4], [9, 6.4], [8.4, 1]], 28), "cap", "plastic", K.along([q[0] + 14, q[1], z - 2], [0, 0, -1])); return B.group();
  });

  /* ---------------------------------------------------------------- motor on the swingarm, drive on the right */
  add("motor", "can", function (ctx) {
    var B = new K.Builder(ctx, "motor"), c = ctx.P.motorCentre, R = ctx.S.motorDia / 2, m = mul(T(c[0], c[1], -20), RX(PI / 2)), i;
    B.add(K.lathe([[R - 6, -46], [R - 1, -46], [R, -45], [R, 45], [R - 1, 46], [R - 6, 46]], 56), "case", "alloy", m); [-1, 1].forEach(function (s) { var h = [hole(0, 0, 5, 16)]; for (i = 0; i < 6; i++) { var a = i / 6 * 2 * PI + .52; h.push(hole((R - 20) * Math.cos(a), (R - 20) * Math.sin(a), 5, 14)); } B.add(K.ext(K.poly(circle(0, 0, R + .6, 60), h), 11, 2, 2), "caps", "alloy", T(c[0], c[1], -20 + 50 * s)); B.add(K.cyl(R - 8, 2, 0, 40), "phase", "black", mul(T(c[0], c[1], -20 + 46 * s), RX(PI / 2)));
      for (i = 0; i < 4; i++) { a = i / 4 * 2 * PI + .78; K.bolt(B, [c[0] + (R - 7) * Math.cos(a), c[1] + (R - 7) * Math.sin(a), -20 + 55.4 * s], [0, 0, s], 5, "bolts", false); } });
    B.add(K.cyl(5, 34, .6, 18), "shaft", "steel", mul(T(c[0], c[1], 44), RX(PI / 2))); B.add(K.cyl(9, 7, 1, 6.0001), "bolts", "steel", mul(T(c[0], c[1], 57.4), RX(PI / 2))); return B.group();
  });
  add("chainGuard", "teardrop", function (ctx) {
    var B = new K.Builder(ctx, "chainGuard"), a = ctx.P.rearAxle, c = ctx.P.motorCentre, R = 106, r = 33, d = [c[0] - a[0], c[1] - a[1]], l = Math.hypot(d[0], d[1]), th = Math.atan2(d[1], d[0]), be = Math.acos((R - r) / l), O = [], i, n = K.detail < 1 ? 28 : 60;
    for (i = 0; i <= n; i++) { var t = th + be + (2 * PI - 2 * be) * i / n; O.push([a[0] + R * Math.cos(t), a[1] + R * Math.sin(t)]); } for (i = 0; i <= 14; i++) { t = th - be + 2 * be * i / 14; O.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]); }
    var slot = function (x, y, w, h, an) { return K.fillet([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], h / 2 - .1, 3).map(function (q) { return [x + q[0] * Math.cos(an) - q[1] * Math.sin(an), y + q[0] * Math.sin(an) + q[1] * Math.cos(an)]; }).reverse(); };
    B.add(K.ext(K.poly(O, [hole(a[0], a[1], 46, 40), slot(24, 276, 32, 7, .02), slot(82, 272, 32, 7, .04)]), 3, 1, 2), "guard", "plastic", T(0, 0, 64));
    /* rolled lip along the edge */
    var C = O.concat([O[0]]).map(function (q) { return [q[0], q[1], 0]; }), P = [], I = [], N = C.length; for (i = 0; i < N; i++) P.push(C[i][0], C[i][1], 64.6, C[i][0], C[i][1], 44, C[i][0] + (a[0] + 60 - C[i][0]) * .02, C[i][1] + (a[1] + 20 - C[i][1]) * .02, 44, C[i][0] + (a[0] + 60 - C[i][0]) * .02, C[i][1] + (a[1] + 20 - C[i][1]) * .02, 64); for (i = 0; i < N - 1; i++) [[0, 1], [1, 2], [2, 3]].forEach(function (e) { var p = i * 4 + e[0], q = i * 4 + e[1]; I.push(p, q, q + 4, p, q + 4, p + 4); });
    var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); B.add(g, "guard", "plastic");
    B.add(K.rbox(16, 40, 4, 6, 1, 1), "bracket", "steel", T(192, 224, 69)); K.bolt(B, [192, 236, 71], [0, 0, 1], 6, "bare"); [[-68, 222], [-30, 142], [4, 262]].forEach(function (q) { K.bolt(B, [q[0], q[1], 65.5], [0, 0, 1], 5, "bare"); }); return B.group();
  });
  add("kickstand", "folded", function (ctx) {
    var B = new K.Builder(ctx, "kickstand"), a = ctx.P.kickstandPivot, f = ctx.P.kickstandFoot; B.add(K.ext(K.poly(K.fillet(K.ccw([[196, 180], [150, 178], [158, 146], [170, 134], [186, 136]]), 6, 4)), 6, 1.2, 2), "stand", "powder", T(0, 0, -78)); K.bolt(B, [a[0], a[1], -98], [0, 0, -1], 8, "bare"); rod(B, [a[0], a[1], -78], [a[0], a[1], -97], 11, "stand", "powder", "alloy" ? 20 : 20);
    B.add(K.cable([[a[0], a[1], -91], [a[0] - 40, a[1] - 2, -94], [f[0] + 20, f[1] + 1, -96], f.slice(0, 2).concat([-96])], 19, 20, 16), "stand", "powder"); B.add(K.rbox(48, 5, 40, 4, 1.6, 1), "stand", "powder", mul(T(f[0] - 4, f[1] - 9, -92), RZ(.06))); B.add(K.cable([[a[0] + 8, a[1] + 20, -84], [a[0] - 30, a[1] + 14, -84], [a[0] - 60, a[1] + 6, -86]], 6, 12, 6), "spring", "steel"); return B.group();
  });

  /* ---------------------------------------------------------------- plastics */
  add("tank", "mock", function (ctx) {
    var B = new K.Builder(ctx, "tank"), O = pan(ctx, "tank"); flat(B, O, -58, 58, "tank", "plastic", { r: 16, b: 22, one: true });
    /* round cap with finger notches */
    var m = mul(T(584, 688, 0), RZ(.05)), i; B.add(K.lathe([[0, 0], [22, 0], [22, 5], [19, 7], [19, 17], [16, 19], [0, 19]], 40), "cap", "plastic", m); for (i = 0; i < 8; i++) { var a = i / 8 * 2 * PI; B.add(K.rbox(7, 11, 6, 1.6, 1, 1), "cap", "plastic", mul(m, RY(a), T(19, 12, 0))); } return B.group();
  });
  /* side fairing with plain stripes of its own */
  add("sideShrouds", "striped", function (ctx) {
    var B = new K.Builder(ctx, "sideShrouds"), O = pan(ctx, "fairing"), z = function (x, y) { return 70 + 22 * K.smooth(380, 700, x) - 14 * K.smooth(585, 680, y) + 14 * (1 - K.smooth(440, 488, y)) * K.smooth(500, 560, x) * (1 - .6 * K.smooth(680, 760, x)); };
    K.panel(B, O, { z: z, t: 2.8, e: 5, ret: 12, r: 9, res: 15, zone: "panel", kind: "plastic", side: "both" });
    function lay(P, h, zone) { K.panel(B, P, { z: function (x, y) { return z(x, y) + h; }, t: .8, e: .5, ret: .9, r: 5, res: 18, zone: zone, kind: "plastic", side: "both" }); }
    lay([[404, 552], [462, 587], [530, 628], [582, 655], [596, 652], [598, 634], [634, 600], [560, 578], [430, 562]], .9, "white"); lay([[442, 568], [560, 584], [636, 606], [606, 630], [560, 604]], 1.8, "black");
    lay([[336, 508], [394, 544], [470, 556], [650, 562], [680, 592], [744, 560], [773, 534], [770, 512], [754, 492], [640, 500], [604, 507], [520, 508], [450, 500], [380, 490], [338, 494]], .9, "red"); lay([[402, 538], [560, 546], [760, 546], [769, 530], [700, 524], [560, 526], [440, 528]], 1.8, "white");
    lay([[344, 506], [384, 528], [470, 514], [430, 502], [380, 493], [348, 495]], 1.8, "black"); lay([[562, 444], [570, 434], [604, 427], [648, 424], [684, 436], [730, 468], [640, 482], [614, 482], [592, 468]], .9, "black");
    both3(function (s) { [[622, 648], [350, 500], [764, 516]].forEach(function (q) { K.bolt(B, [q[0], q[1], (z(q[0], q[1]) + 1.6) * s], [0, 0, s], 6, "bolts"); }); /* posts back to the frame */ rod(B, [622, 648, 24 * s], [622, 648, (z(622, 648) - 2) * s], 5, "bolts", "steel", 12); rod(B, [770, 516, 40 * s], [770, 516, (z(770, 516) - 2) * s], 5, "bolts", "steel", 12); }); return B.group();
  });
  add("sidePanels", "numberPanels", function (ctx) {
    var B = new K.Builder(ctx, "sidePanels"), O = pan(ctx, "sidePlate"), cx = 110, cy = 488, z = function (x) { return 54 + 12 * K.smooth(-40, 260, x); }; K.panel(B, O, { z: z, t: 2.6, e: 4, ret: 10, r: 10, res: 18, zone: "side", kind: "plastic", side: "both" });
    var I = K.resample(K.fillet(K.ccw(O), 10), 8), n = I.length, J = I.map(function (q, i) { var a = I[(i + n - 1) % n], b = I[(i + 1) % n], x = b[1] - a[1], y = -(b[0] - a[0]), l = Math.hypot(x, y) || 1; return [q[0] - x / l * 9, q[1] - y / l * 9]; }); void cx; void cy;
    K.panel(B, J, { z: function (x, y) { return z(x, y) + 1; }, t: .8, e: .6, ret: 1, r: 3, res: 22, zone: "inset", kind: "plastic", side: "both" });
    both3(function (s) { [[2, 540], [272, 486], [96, 420]].forEach(function (q) { K.bolt(B, [q[0], q[1], (z(q[0]) + 1.8) * s], [0, 0, s], 5, "bolts"); }); rod(B, [110, 535, 44 * s], [110, 520, (z(110) - 2) * s], 4, "bolts", "steel", 12); }); return B.group();
  });
  /* long tail: one moulded piece that wraps under the seat and ends in a flat blade */
  add("tail", "blade", function (ctx) {
    var B = new K.Builder(ctx, "tail"), up = [[-173, 629], [-160, 637], [-100, 635], [0, 621], [60, 596], [160, 566], [280, 530]], lo = [[-173, 624], [-160, 617], [-100, 600], [-20, 570], [60, 549], [160, 527], [280, 500]], hw = [[-173, 14], [-160, 32], [-100, 50], [-20, 62], [80, 64], [280, 60]]; void ctx;
    sheet(B, function (u, v) { var x = lerp(-173, 280, u), s = 2 * v - 1, a = Math.abs(s), t = crx(up, x), l = crx(lo, x), w = crx(hw, x), k = a < .6 ? a / .6 : 1, d = a < .6 ? 6 * k * k : 6 + (t - l - 6) * Math.pow((a - .6) / .4, 1.25), z = a < .6 ? k * (w - 8) : w - 8 + 8 * Math.sin(Math.min(1, (a - .6) / .22) * PI / 2); return [x, t - Math.max(0, d), -Math.sign(s) * z]; }, 46, 24, 2.6, "tail", "plastic");
    return B.group();
  });
  add("seat", "saddle", function (ctx, p) { return shared("seat", "outline", ctx, Object.assign({ style: "dished", dish: 2, seam: "none", ribType: "none", edge: 14 }, p)); });

  /* ---------------------------------------------------------------- front end */
  function forkLocal(ctx) { return window.BikeFront.frameOf(ctx.geo); }
  add("frontFender", "flat", function (ctx) {
    var B = new K.Builder(ctx, "frontFender"), F = forkLocal(ctx), C = [[766, 446], [792, 482], [822, 520], [856, 552], [900, 572], [960, 580], [1030, 573], [1092, 548], [1136, 509]], W = [40, 46, 48, 50, 56, 58, 54, 44, 16], Dp = [10, 22, 26, 30, 34, 34, 28, 18, 3], n = C.length - 1;
    var at = cr; void n;
    sheet(B, function (u, v) { u = 1 - u; var s = 2 * v - 1, a = Math.abs(s), c = at(C, u), c2 = at(C, Math.min(1, u + .02)), c1 = at(C, Math.max(0, u - .02)), tx = c2[0] - c1[0], ty = c2[1] - c1[1], l = Math.hypot(tx, ty) || 1, w = at(W, u), dp = at(Dp, u), d = a < .72 ? 5 * a * a : 2.6 + dp * Math.pow((a - .72) / .28, 1.2), z = a < .72 ? a / .72 * (w - 6) : w - 6 + 6 * Math.sin((a - .72) / .28 * PI / 2); return [c[0] + ty / l * d, c[1] - tx / l * d, Math.sign(s) * z]; }, 56, 24, 2.6, "fender", "plastic");
    /* four screws up into the lower clamp */
    var y = F.lowTop - F.lowH; [[8, 22], [8, -22], [34, 22], [34, -22]].forEach(function (q) { var v = new THREE.Vector3(q[0], y - 4, q[1]).applyMatrix4(F.M), w = new THREE.Vector3(q[0], y + 2, q[1]).applyMatrix4(F.M); rod(B, v.toArray(), w.toArray(), 6, "hardware", "steel", 14); K.bolt(B, v.toArray(), F.u.clone().negate().toArray(), 6, "hardware"); }); return B.group();
  });
  add("numberPlate", "blank", function (ctx) {
    var B = new K.Builder(ctx, "numberPlate"), F = forkLocal(ctx), a = F.loc([801, 742, 0]), b = F.loc([868, 578, 0]), M = F.M; void ctx;
    sheet(B, function (u, v) { var s = 2 * u - 1, c = Math.max(0, v < .1 ? 1 - v / .1 : v > .9 ? (v - .9) / .1 : 0), w = lerp(66, 74, sm(0, .5, v)) - 10 * sm(.55, 1, v) - 13 * (1 - Math.sqrt(1 - c * c)), p = new THREE.Vector3(lerp(a.x, b.x, v) - 9 * s * s, lerp(a.y, b.y, v), -s * w).applyMatrix4(M); return p.toArray(); }, 24, 26, 2.6, "plate", "plastic");
    /* two straps round the clamps */
    both3(function (s) { [.16, .86].forEach(function (t) { var x = lerp(a.x, b.x, t), y = lerp(a.y, b.y, t), p = new THREE.Vector3(x + 1, y, 34 * s).applyMatrix4(M), q = new THREE.Vector3(F.off + 12, t < .5 ? F.upBot + 10 : F.lowTop - 13, 40 * s).applyMatrix4(M); rod(B, [p.x - 3, p.y, p.z], q.toArray(), 5, "bolts", "steel", 12); K.bolt(B, p.toArray(), new THREE.Vector3(1, 0, 0).transformDirection(M).toArray(), 6, "bolts"); }); }); return B.group();
  });
  /* cable levers: slim perch, barrel adjuster, short curved blade */
  function lever(ctx, side) {
    var B = new K.Builder(ctx, side < 0 ? "leverL" : "leverR"), BL = window.BikeFront.barLine(ctx), F = BL.F, q = BL.pos(BL.lever), t = BL.pos(BL.gripIn + 24).t.clone(), G = ctx.P, an = Math.min(.42, Math.atan2(G.gripTipR[1] - G.leverTipR[1], G.leverTipR[0] - G.gripTipR[0])), d = new THREE.Vector3(Math.cos(an), -Math.sin(an), 0), e = new THREE.Vector3(d.dot(F.f), d.dot(F.u), 0); e.addScaledVector(t, -e.dot(t)).normalize();
    var L = new M4().makeBasis(e, new THREE.Vector3().crossVectors(t, e), t); L.setPosition(q.p); var M = mul(side < 0 ? ZL : new M4(), F.M, L), r = BL.r; function put(g, z, k, m) { B.add(g, z, k, mul(M, m)); }
    put(K.ring(r + 6, r, 20, 1.6, 30), "body", "alloy", RX(PI / 2)); put(K.ext(K.poly(K.fillet(K.ccw([[14, -24], [40, -34], [46, -20], [50, 14], [40, 24], [14, 10]]), 5, 3)), 14, 3, 2), "body", "alloy", RX(PI / 2)); K.bolt; put(K.cyl(4, 14, 1, 16), "hardware", "steel", mul(T(-r - 4, 0, 0), RX(0)));
    put(K.lathe([[0, 0], [5, 0], [5, 14], [7, 15], [7, 24], [4, 26], [0, 26]], 20), "adjuster", "alloy", mul(T(35, 1, -32), RX(-PI / 2))); put(K.cyl(5.4, 17, 1, 20), "hardware", "steel", T(40, 0, 12));
    var P = [[34, 16], [50, 14], [58, 30], [62, 60], [58, 92], [62, 116], [70, 126], [62, 130], [50, 112], [47, 88], [50, 60], [46, 36]]; put(K.ext(K.poly(K.ccw(K.fillet(P, 9, 4))), 9, 3, 2), "lever", "alloy", RX(PI / 2));
    /* first bit of the cable, from the adjuster to where the brake cable part begins */
    var N = window.BikeFront.anchors(ctx), w = K.V3(side < 0 ? N.brakeL : N.brakeR), wd = K.V3(side < 0 ? N.brakeLDir : N.brakeRDir).normalize(), f = new THREE.Vector3(35, 1, -54).applyMatrix4(M), f2 = new THREE.Vector3(35, 1, -64).applyMatrix4(M); B.add(K.cable([f, f2, w.clone().addScaledVector(wd, 10), w.clone().addScaledVector(wd, 22)].map(function (v) { return v.toArray(); }), 5.4, 12, 8), "body", "rubber"); return B.group();
  }
  /* ribbed grips with a closed end */
  add("grips", "closed", function (ctx, p) {
    var G = shared("grips", "ribs", ctx, p), B = new K.Builder(ctx, "gripEnds"), BL = window.BikeFront.barLine(ctx), q = BL.pos(BL.W - 1), r = (ctx.S.gripDia || 32) / 2;
    both3(function (s) { B.add(K.lathe([[r - 1, -6], [r + 1.5, -4], [r + 1.5, 2], [r - 3, 5], [0, 5]], 30), "grip", "rubber", mul(s < 0 ? ZL : new M4(), BL.F.M, K.along(q.p.toArray(), q.t.toArray()))); }); return join(G, B.group());
  });
  add("leverL", "cable", function (ctx) { return lever(ctx, -1); }); add("leverR", "cable", function (ctx) { return lever(ctx, 1); });
})();
