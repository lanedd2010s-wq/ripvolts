/* Onyx RCR 80V: shapes only this bike has. Millimetres, rear axle at x 0, ground at y 0, +z = rider's right.
   Retro moped: folded aluminum body between two black V-shaped rails, flat bench seat, round lamp with a light ring, two rear shocks,
   cast 17 inch wheels with five Y arms, hub motor, pedals with a chain on the right, small rack behind the seat.
   Every name starts with "onyx-rcr-80v:". Nothing global besides BikeParts.add. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["onyx-rcr-80v"] = window.BIKE_DATA["onyx-rcr-80v"] || {};
(function () {
  "use strict";
  var ID = "onyx-rcr-80v:", PI = Math.PI, K = window.BikeKitPB, M4 = THREE.Matrix4, mul = K.mul, T = K.T, RX = K.RX, RY = K.RY, RZ = K.RZ, lerp = K.lerp || function (a, b, t) { return a + (b - a) * t; };
  var ZL = new M4().makeScale(1, 1, -1), CZ = 66;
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


  /* plate with a hole list, on one side or both */
  function hole(x, y, r, n) { return circle(x, y, r, n || 18).reverse(); }
  /* prism whose side faces lean in below y0: half width w at y0, w - k * (y0 - y) under it */
  function prism(B, pts, w, y0, k, b, zone, kind, r) {
    var g = K.ext(K.poly(K.fillet(K.ccw(pts), r, 5)), 2 * w, b, 3, 8); if (g.index) g = g.toNonIndexed(); var p = g.attributes.position, i;
    if (k) { for (i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (w - k * Math.max(0, y0 - p.getY(i))) / w); g.computeVertexNormals(); } B.add(g, zone, kind);
  }

  /* ---------------------------------------------------------------- frame */
  add("frame", "vRails", function (ctx) {
    var g = ctx.group(), H = ctx.head, L = ctx.S.headTubeLen, bb = ctx.P.bottomBracket, pv = ctx.P.swingPivot, M = tubeOf(ctx, "mainRail").pts, D = tubeOf(ctx, "diagonal").pts;
    g.add(ctx.lathe([[19, 0], [28, 0], [29, 1], [29, 15], [26, 18], [26, L - 18], [29, L - 15], [29, L - 1], [28, L], [19, L]], { zone: "frame", axis: H.dir, at: H.origin, closed: true, segs: 44 }));
    [[-5, 0], [L, L + 5]].forEach(function (q) { g.add(ctx.lathe([[15, q[0]], [25, q[0]], [25, q[1]], [15, q[1]]], { zone: "bare", kind: "steel", axis: H.dir, at: H.origin, closed: true, segs: 36 })); });
    both3(function (s) {
      g.add(ctx.tube(flip(M, s), 36, { zone: "frame", rect: [36, 30, 8], up: [.5, .85, 0], spline: true, step: ctx.light ? 24 : 12 }));
      g.add(ctx.tube(flip(D, s), 48, { zone: "frame", rect: [48, 30, 9], up: [.68, .73, 0] }));
      /* web behind the steering head */
      g.add(ctx.plate(K.fillet([[846, 846], [838, 830], [868, 776], [862, 706], [886, 700], [918, 738], [884, 846]], 9, 4), 6, { zone: "frame", z: 24 * s, bevel: 1.2, holes: [{ at: [878, 772], r: 9 }] }));
      /* ears for the shocks */
      g.add(ctx.plate(K.fillet([[88, 718], [102, 690], [122, 682], [146, 690], [196, 682], [212, 700], [196, 726], [92, 734]], 9, 4), 8, { zone: "frame", z: 66 * s, bevel: 1.4 }));
      g.add(ctx.cyl([122, 702, 62 * s], [122, 702, 90 * s], 22, { zone: "frame", segs: 24 })); [[160, 706], [184, 706]].forEach(function (q) { g.add(ctx.bolt([q[0], q[1], 70 * s], [0, 0, s], 6, { head: "button", zone: "bare" })); });
      /* cast case round the cranks: two cheeks with a raised rim */
      var C = K.fillet(pan(ctx, "crankCase"), 14, 5); g.add(ctx.plate(C, 9, { zone: "frame", z: 40 * s, bevel: 2, holes: [{ at: [bb[0], bb[1]], r: 17 }, { at: [pv[0], pv[1]], r: 8 }] }));
      [[470, 456], [554, 456], [534, 404], [452, 396]].forEach(function (q) { g.add(ctx.bolt([q[0], q[1], 44.5 * s], [0, 0, s], 8, { head: "socket", zone: "bare" })); });
    });
    g.add(ctx.plate(K.fillet(pan(ctx, "crankCase").map(function (q) { return [508 + (q[0] - 508) * .9, 404 + (q[1] - 404) * .92]; }), 14, 5), 72, { zone: "frame", z: 0, bevel: 2, holes: [{ at: [bb[0], bb[1]], r: 17 }, { at: [pv[0], pv[1]], r: 8 }] }));
    g.add(ctx.lathe([[14, -47], [24, -47], [25, -46], [25, 46], [24, 47], [14, 47]], { zone: "frame", at: [bb[0], bb[1], 0], closed: true, segs: 40 }));
    /* cross members */
    [[640, 452, 40, 24], [806, 600, 40, 22], [270, 646, 40, 24], [886, 738, 30, 22]].forEach(function (c) { g.add(ctx.cyl([c[0], c[1], -c[2]], [c[0], c[1], c[2]], c[3], { zone: "frame", segs: 20 })); });
    g.add(ctx.box([66, 14, 62], { zone: "frame", at: [608, 432, 0], r: 3 })); return g;
  });
  add("subframe", "rails", function (ctx) {
    var g = ctx.group(), R = ctx.geo.subframeTubes[0].pts; both3(function (s) { g.add(ctx.tube(flip(R, s), 34, { zone: "subframe", rect: [32, 24, 6], up: [0, 1, 0] })); });
    [320, 110, -6].forEach(function (x) { g.add(ctx.box([16, 20, 76], { zone: "subframe", at: [x, 724, 0], r: 3 })); }); return g;
  });
  add("swingarm", "blade", function (ctx) {
    var g = ctx.group(), pv = ctx.P.swingPivot, O = K.fillet(pan(ctx, "arm"), 8, 4), slot = K.fillet([[-26, 285], [14, 285], [14, 301], [-26, 301]], 7.6, 4);
    both3(function (s) {
      g.add(ctx.plate(O, 14, { zone: "arm", z: 83 * s, bevel: 2.4, holes: [{ at: [pv[0], pv[1]], r: 8 }, slot.slice().reverse()] }));
      /* raised lower rib, chain pull and lower shock lug */
      g.add(ctx.plate(K.fillet([[398, 344], [240, 319], [70, 292], [40, 288], [40, 280], [240, 306], [398, 332]], 4, 3), 3, { zone: "arm", z: 91 * s, bevel: 1 }));
      g.add(ctx.plate(K.fillet([[-34, 326], [-26, 362], [-16, 388], [4, 390], [22, 374], [40, 332]], 10, 4), 12, { zone: "arm", z: 83 * s, bevel: 1.8 })); g.add(ctx.cyl([-5, 375, 88 * s], [-5, 375, 92 * s], 24, { zone: "arm", segs: 24 }));
      g.add(ctx.box([12, 26, 18], { zone: "bare", kind: "steel", at: [-46, 293, 83 * s], r: 2 })); g.add(ctx.bolt([-52, 293, 83 * s], [-1, 0, 0], 7, { zone: "bare" })); g.add(ctx.bolt([pv[0], pv[1], 90 * s], [0, 0, s], 12, { zone: "bare" }));
    });
    g.add(ctx.lathe([[8, -76], [17, -76], [17, 76], [8, 76]], { zone: "arm", at: [pv[0], pv[1], 0], closed: true, segs: 32 })); g.add(ctx.box([26, 26, 152], { zone: "arm", at: [334, 342, 0], r: 5 }));
    /* brake caliper plate on the left */
    g.add(ctx.plate(K.fillet([[34, 330], [30, 372], [46, 392], [70, 386], [96, 350], [92, 330]], 8, 4), 6, { zone: "arm", z: -73, bevel: 1.2 })); return g;
  });
  /* two coil shocks, one each side, springs wound closer at the top */
  add("shock", "twin", function (ctx, p) {
    var B = new K.Builder(ctx, "shock"), a = ctx.P.shockBottom, b = ctx.P.shockTop; both3(function (s) {
      var z = 104 * s, L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = K.along([a[0], a[1], z], [b[0] - a[0], b[1] - a[1], 0]), i, n = K.detail < 1 ? 90 : 200, T0 = 10.5, P0 = [], y0 = 54, y1 = L - 76, R = 26;
      B.add(K.lathe([[0, 12], [11, 12], [15, 16], [15, 46], [27, 48], [30, 50], [30, 55], [18, 57], [18, 60], [6, 60]], 32), "body", "alloy", m); B.add(K.lathe([[6.4, 56], [6.4, L * .62]], 20), "shaft", "steel", m);
      B.add(K.lathe([[6.4, L * .5], [17, L * .5], [18.4, L * .5 + 2], [18.4, L - 92], [21, L - 90], [21, L - 58], [18, L - 52], [15, L - 30], [11, L - 14], [0, L - 14]], 34), "body", "alloy", m); B.add(K.lathe([[18, L - 82], [30, L - 82], [31, L - 80], [31, L - 72], [28, L - 70], [18, L - 70]], 34), "collar", "alloy", m); B.add(K.lathe([[18, L - 69], [27, L - 69], [27, L - 63], [18, L - 63]], 34), "collar", "alloy", m);
      for (i = 0; i <= n; i++) { var t = i / n, u = 1 - Math.pow(1 - t, 1.35), an = t * T0 * 2 * PI; P0.push([R * Math.cos(an), y0 + 5 + (y1 - y0 - 12) * u, R * Math.sin(an)]); }
      var c = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P0.map(function (q) { return K.V3(q); })), n, 4.2, K.detail < 1 ? 5 : 8); B.add(c, "spring", "powder", m);
      [a, b].forEach(function (q, k) { B.add(K.ring(14, 7, 22, 1.4, 28), "body", "alloy", mul(T(q[0], q[1], z), RX(PI / 2))); rod(B, [q[0], q[1], z - 13 * s], [q[0], q[1], z + 14 * s], 6, "bare", "steel"); B.add(K.cyl(14, 4, 1, 28), "bare", "steel", mul(T(q[0], q[1], z + 13 * s), RX(PI / 2))); K.bolt(B, [q[0], q[1], z + 15 * s], [0, 0, s], 9, "bare", false); void k; });
      if (p.res) { var r = mul(m, T(-38, L - 96, 0)); B.add(K.lathe([[0, -44], [14, -44], [17, -41], [17, 40], [14, 44], [0, 44]], 30), "reservoir", "alloy", r); B.add(K.rbox(34, 18, 20, 4, 2, 2), "body", "alloy", mul(m, T(-20, L - 58, 0))); B.add(K.cyl(9, 6, 1, 20), "collar", "alloy", mul(r, T(0, 47, 0))); }
    }); return B.group();
  });

  /* ---------------------------------------------------------------- folded aluminum body */
  add("bodyShell", "folded", function (ctx) {
    var B = new K.Builder(ctx, "bodyShell"); prism(B, pan(ctx, "shellUpper"), 75, 0, 0, 2.2, "body", "alloy", 14); prism(B, pan(ctx, "shellLower"), 75.4, 614, .146, 2.2, "body", "alloy", 14);
    /* tabs that hold the shell to the rails, under it */
    both3(function (s) { [[606, 470], [660, 470]].forEach(function (q) { K.bolt(B, [q[0], q[1] - 3, 28 * s], [0, -1, 0], 6, "bolts"); }); }); return B.group();
  });
  add("batteryLid", "lid", function (ctx) {
    var B = new K.Builder(ctx, "batteryLid"), q = ctx.P.batteryLock; prism(B, pan(ctx, "lid"), 74.8, 0, 0, 20, "lid", "alloy", 12);
    both3(function (s) { B.add(K.ext(K.poly(K.fillet(K.ccw([[738, 794], [738, 811], [842, 809], [858, 791]]), 1.5, 2)), 1.6, .4, 1), "strip", "plastic", T(0, 0, 75 * s)); });
    /* key lock at the back, wooden plug at the front */
    B.add(K.lathe([[0, 0], [11, 0], [11, 5], [9, 7], [7, 7], [6.6, 5.6], [0, 5.6]], 28), "lock", "steel", T(q[0], q[1] - 3, 0)); B.add(K.rbox(2.4, 1, 8, .4, .3, 1), "strip", "black", T(q[0], q[1] + 3, 0));
    var a = -.0195, m = mul(T(752, 855.6, 0), RZ(a), RX(PI / 2)); B.add(K.ext(K.rrect ? K.rrect(74, 26, 12.8) : K.poly(K.fillet([[-37, -13], [37, -13], [37, 13], [-37, 13]], 12.8, 6)), 5, 1.4, 2), "plug", "vinyl", m); return B.group();
  });
  add("sidePanels", "strip", function (ctx) {
    var B = new K.Builder(ctx, "sidePanels"); flat(B, pan(ctx, "rearCover"), 66, 69, "side", "alloy", { r: 5, b: .8 }); both3(function (s) { [[276, 697], [392, 616], [492, 506]].forEach(function (q) { rod(B, [q[0], q[1], 60 * s], [q[0], q[1], 66.4 * s], 6, "clips", "black", 14); K.bolt(B, [q[0], q[1], 69 * s], [0, 0, s], 5, "bolts"); }); }); return B.group();
  });
  /* thin sheet ahead of the down tubes */
  add("skidPlate", "cowl", function (ctx, p) {
    var B = new K.Builder(ctx, "skidPlate"), a = [866, 652], b = [742, 448], l = Math.hypot(a[0] - b[0], a[1] - b[1]), an = Math.atan2(a[1] - b[1], a[0] - b[0]), m = mul(T((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0), RZ(an), RX(PI / 2)), W = 62, h = [], i;
    if (p.vents) for (i = -2; i <= 2; i++) h.push(K.fillet([[i * 30 - 6, -34], [i * 30 + 6, -34], [i * 30 + 6, 34], [i * 30 - 6, 34]], 5, 3).reverse()); else [-1, 1].forEach(function (s) { h.push(K.fillet(K.ccw([[-l / 2 + 12, s * 14], [-l / 2 + 26, s * 14], [-l / 2 + 26, s * 38], [-l / 2 + 12, s * 34]]), 4, 3).reverse()); });
    B.add(K.ext(K.poly(K.fillet(K.ccw([[-l / 2, -42], [-l / 2, 42], [-l / 2 + 26, W - 8], [-10, W], [l / 2 - 24, W], [l / 2, 40], [l / 2, -40], [l / 2 - 24, -W], [-10, -W], [-l / 2 + 26, -W + 8]]), 8, 4), h), 3, .8, 1), "plate", "powder", m);
    both3(function (s) { [-.32, .26].forEach(function (t) { var x = (a[0] + b[0]) / 2 + (a[0] - b[0]) * t, y = (a[1] + b[1]) / 2 + (a[1] - b[1]) * t; rod(B, [x - Math.sin(an) * 1, y, 48 * s], [x - 17, y + 10, 48 * s], 6, "bolts", "steel", 14); K.bolt(B, [x + 1.3, y - .8, 48 * s], [Math.sin(an), -Math.cos(an), 0], 6, "bolts"); }); }); return B.group();
  });

  /* ---------------------------------------------------------------- power: battery inside the body, controller under the seat */
  add("battery", "inner", function (ctx) {
    var B = new K.Builder(ctx, "battery"), O = [[432, 736], [818, 736], [752, 616], [690, 520], [590, 520], [540, 560], [446, 654], [418, 690]]; flat(B, O, -46, 46, "case", "plastic", { r: 10, b: 5, one: true });
    both3(function (s) { [540, 610, 680].forEach(function (x) { B.add(K.rbox(5, 110, 3, 1.5, .8, 1), "ends", "plastic", T(x, 640, 46.4 * s)); }); }); B.add(K.cable([[560, 736, 0], [566, 758, 0], [600, 762, 0], [664, 762, 0], [698, 758, 0], [704, 736, 0]], 11, 24, 10), "handle", "rubber"); return B.group();
  });
  add("controller", "flat", function (ctx) {
    var B = new K.Builder(ctx, "controller"), c = ctx.P.controllerCentre, i; B.add(K.rbox(150, 26, 66, 5, 2, 2), "case", "alloy", T(c[0], c[1], 0)); for (i = -4; i <= 4; i++) B.add(K.rbox(3.4, 7, 60, 1, .6, 1), "case", "alloy", T(c[0] + i * 14, c[1] - 15, 0));
    [-16, 6].forEach(function (z) { B.add(K.rbox(16, 13, 15, 3, 1, 1), "plugs", "plastic", T(c[0] + 82, c[1] + 1, z)); }); both3(function (s) { B.add(K.rbox(24, 5, 12, 1.5, .8, 1), "bracket", "powder", T(c[0] - 40, c[1] + 11, 34 * s)); }); return B.group();
  });
  add("wiring", "loom", function (ctx) {
    var B = new K.Builder(ctx, "wiring"); /* battery leads that show under the body, then the motor cable along the left arm */
    hose(B, [[540, 520, -14], [518, 516, -18], [508, 500, -18], [516, 486, -16], [530, 476, -14]], 9, "power", 18); hose(B, [[548, 516, 10], [530, 520, 12], [522, 502, 12], [530, 484, 12], [540, 474, 12]], 7, "loom", 16);
    hose(B, [[424, 396, -30], [396, 398, -52], [360, 372, -66], [300, 348, -70], [180, 330, -70], [90, 314, -70], [30, 304, -70]], 10, "power", 40); [[300, 348], [180, 330]].forEach(function (q) { B.add(K.ring(7.6, 5.2, 7, .7, 14), "clips", "plastic", K.along([q[0], q[1], -70], [1, .16, 0])); });
    hose(B, [[276, 722, 14], [310, 716, 20], [350, 716, 20]], 9, "power", 10); hose(B, [[846, 800, 10], [872, 812, 34], [884, 846, 40], [884, 890, 36], [874, 940, 20], [872, 968, 8]], 8, "loom", 24); hose(B, [[840, 790, -10], [874, 806, -34], [900, 850, -40], [912, 880, -30], [930, 866, -10]], 6, "loom", 22); return B.group();
  });
  add("chargePort", "socket", function (ctx) {
    var B = new K.Builder(ctx, "chargePort"), q = ctx.P.chargePort, m = K.along([q[0], q[1], q[2]], [0, 0, -1]); B.add(K.lathe([[0, 0], [13, 0], [13, 2.4], [11.4, 4], [0, 4]], 30), "plate", "plastic", m); B.add(K.lathe([[0, 4], [10.4, 4], [10.8, 5], [10.8, 8], [9.6, 9.4], [0, 9.4]], 28), "cap", "rubber", m); return B.group();
  });

  /* ---------------------------------------------------------------- cast wheels: five nodes, one wide arm and two thin ones from each */
  function wheel(ctx, e) {
    var B = new K.Builder(ctx, e + "Spokes"), c = ctx.P[e + "Axle"], S = ctx.S, Ro = S[e + "RimInnerDia"] / 2 + 2, rn = e === "rear" ? S.motorDia / 2 - 2 : 104, i, st = 2 * PI / 5, ph = PI / 2, r0 = e === "rear" ? rn - 6 : 34;
    function bar(a0, ra, a1, rb, w0, w1, d) { var x0 = ra * Math.cos(a0), y0 = ra * Math.sin(a0), x1 = rb * Math.cos(a1), y1 = rb * Math.sin(a1), l = Math.hypot(x1 - x0, y1 - y0), an = Math.atan2(y1 - y0, x1 - x0); B.add(K.ext(K.poly([[0, -w0], [l * .9, -w1], [l, -w1 - 5], [l, w1 + 5], [l * .9, w1], [0, w0]]), d, 2, 2), "spokes", "powder", mul(T(c[0], c[1], 0), T(x0, y0, 0), RZ(an))); }
    for (i = 0; i < 5; i++) { var a = ph + i * st; if (e === "front") bar(a, r0, a, rn + 6, 13, 9, 26); bar(a, rn - 8, a, Ro, 10, 6, 20); bar(a - .05, rn - 4, a - st * .37, Ro, 5, 3.6, 15); bar(a + .05, rn - 4, a + st * .37, Ro, 5, 3.6, 15); }
    if (e === "front") { B.add(K.lathe([[21, -34], [36, -34], [38, -32], [44, -15], [44, 15], [38, 32], [36, 34], [21, 34]], 48), "spokes", "powder", mul(T(c[0], c[1], 0), RX(PI / 2))); }
    else B.add(K.lathe([[rn - 8, -13], [rn + 5, -13], [rn + 6, -12], [rn + 6, 12], [rn + 5, 13], [rn - 8, 13]], 72), "spokes", "powder", mul(T(c[0], c[1], 0), RX(PI / 2))); return B.group();
  }
  add("frontSpokes", "yArms", function (ctx) { return wheel(ctx, "front"); }); add("rearSpokes", "yArms", function (ctx) { return wheel(ctx, "rear"); });
  /* bolt-on fan covers for the rear wheel */
  add("wheelCovers", "fan", function (ctx) {
    var B = new K.Builder(ctx, "wheelCovers"), c = ctx.P.rearAxle, h = [], i, n = 16; for (i = 0; i < n; i++) { var a = i / n * 2 * PI; h.push(K.fillet(K.ccw([[142, -5], [142, 8], [184, 20], [186, 6]].map(function (q) { var r = q[0], t = a + q[1] / r; return [r * Math.cos(t), r * Math.sin(t)]; })), 4, 2).reverse()); } h.push(circle(0, 0, 124, 60).reverse());
    var g = K.ext(K.poly(circle(0, 0, 196, 90), h), 2.4, .6, 1); [38, -38].forEach(function (z) { B.add(g.clone(), "cover", "alloy", T(c[0], c[1], z)); }); both3(function (s) { for (var k = 0; k < 5; k++) { var t = k / 5 * 2 * PI + .3; K.bolt(B, [c[0] + 132 * Math.cos(t), c[1] + 132 * Math.sin(t), 39.2 * s], [0, 0, s], 5, "bolts"); } }); B.group; var G = B.group(); G.userData.spin = "rear"; return G;
  });

  /* ---------------------------------------------------------------- pedal drive */
  function toothed(z, ph) { var R = pr(z), O = [], n = K.detail < 1 ? 4 : 6, st = 2 * PI / z, prof = n === 4 ? [[-.5, -3.6], [-.2, .5], [-.07, 4], [.07, 4], [.2, .5]] : [[-.5, -3.9], [-.36, -3], [-.22, .3], [-.07, 4], [.07, 4], [.22, .3], [.36, -3]]; for (var k = 0; k < z; k++) prof.forEach(function (q) { var a = (ph || 0) + (k + .5 + q[0]) * st; O.push([(R + q[1]) * Math.cos(a), (R + q[1]) * Math.sin(a)]); }); return O; }

  add("driveSprocket", "ring", function (ctx) {
    var B = new K.Builder(ctx, "driveSprocket"), b = ctx.P.bottomBracket, z = ctx.S.driveTeeth, R = pr(z), h = [], i, st = 2 * PI / 5; for (i = 0; i < 5; i++) { var a = i * st, w = [], k, t; for (k = 0; k <= 8; k++) { t = lerp(.2, st - .2, k / 8); w.push([(R - 12) * Math.cos(a + t), (R - 12) * Math.sin(a + t)]); } for (k = 5; k >= 0; k--) { t = lerp(.44, st - .44, k / 5); w.push([30 * Math.cos(a + t), 30 * Math.sin(a + t)]); } h.push(K.fillet(w, 5, 2).reverse()); }
    B.add(K.ext(K.poly(toothed(z), h.concat([circle(0, 0, 11, 24).reverse()])), 3, 0, 1), "sprocket", "steel", T(b[0], b[1], CZ)); for (i = 0; i < 5; i++) K.bolt(B, [b[0] + 27 * Math.cos(i * st), b[1] + 27 * Math.sin(i * st), CZ + 1.5], [0, 0, 1], 6, "bolts", false); return B.group();
  });
  add("rearSprocket", "single", function (ctx) {
    var B = new K.Builder(ctx, "rearSprocket"), a = ctx.P.rearAxle, z = ctx.S.drivenTeeth; B.add(K.ext(K.poly(toothed(z), [circle(0, 0, 17, 22).reverse()]), 3, 0, 1), "sprocket", "steel", T(a[0], a[1], CZ)); B.add(K.lathe([[9, -12], [23, -12], [24, -11], [24, 4], [22, 5.6], [9, 5.6]], 34), "carrier", "steel", mul(T(a[0], a[1], CZ), RX(PI / 2))); return B.group();
  });
  add("cranks", "arms", function (ctx) {
    var B = new K.Builder(ctx, "cranks"), b = ctx.P.bottomBracket;
    B.add(K.cyl(9, 206, 1, 22), "axle", "steel", mul(T(b[0], b[1], 0), RX(PI / 2)));
    [[1, ctx.P.pedalR], [-1, ctx.P.pedalL]].forEach(function (q) {
      var s = q[0], e = q[1], d = [e[0] - b[0], e[1] - b[1]], l = Math.hypot(d[0], d[1]), n = K.sg(14, 8), P = [], I = [], i, j, m = 12, an = Math.atan2(d[1], d[0]);
      /* arm: oval section, leans outward from the shaft to the pedal */
      for (i = 0; i <= n; i++) { var t = i / n, w = lerp(15, 11.5, t) - 2.5 * Math.sin(PI * t), z = lerp(101, 113, sm(.12, .72, t)); for (j = 0; j < m; j++) { var a = j / m * 2 * PI, c = Math.cos(a), v = Math.sin(a); P.push(l * t, Math.sign(c) * Math.pow(Math.abs(c), .55) * w, z + Math.sign(v) * Math.pow(Math.abs(v), .55) * 6); } }
      for (i = 0; i < n; i++) for (j = 0; j < m; j++) { var k = (j + 1) % m, A = i * m + j, C = A + m; I.push(A, C, i * m + k, C, C - j + k, i * m + k); }
      var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals();
      var M = mul(T(b[0], b[1], 0), RZ(an)); if (s < 0) M = mul(T(b[0], b[1], 0), ZL, RZ(an)); B.add(g, "arm", "alloy", M);
      B.add(K.cyl(18, 15, 1.6, 30), "arm", "alloy", mul(T(b[0], b[1], s * 101.5), RX(PI / 2))); B.add(K.cyl(13.5, 13, 1.4, 28), "arm", "alloy", mul(T(e[0], e[1], s * 113), RX(PI / 2)));
      B.add(K.lathe([[0, 0], [11, 0], [11, 1.6], [9, 3], [0, 3]], 26), "caps", "plastic", K.along([b[0], b[1], s * 109], [0, 0, s]));
    });
    /* carrier between the right arm and the ring */
    B.add(K.lathe([[10, CZ + 1.4], [26, CZ + 1.4], [26, CZ + 4], [17, CZ + 9], [17, CZ + 28], [10, CZ + 28]], 34), "arm", "alloy", mul(T(b[0], b[1], 0), RX(PI / 2))); return B.group();
  });
  add("cranks", "off", function (ctx) { var B = new K.Builder(ctx, "cranks"), b = ctx.P.bottomBracket; B.add(K.cyl(9, 190, 1, 22), "axle", "steel", mul(T(b[0], b[1], 0), RX(PI / 2))); return B.group(); });
  add("pedals", "flat", function (ctx) {
    var B = new K.Builder(ctx, "pedals");
    [[1, ctx.P.pedalR], [-1, ctx.P.pedalL]].forEach(function (q) {
      var s = q[0], e = q[1], M = T(e[0], e[1], s * 168), W = 82, L = 92, x;
      rod(B, [e[0], e[1], s * 108], [e[0], e[1], s * 206], 5, "axle", "steel", 16); B.add(K.cyl(9, 84, 1.2, 20), "body", "plastic", mul(M, RX(PI / 2)));
      /* open cage: two end rails, two long rails and cross ribs */
      [-1, 1].forEach(function (k) { B.add(K.rbox(L, 17, 9, 4, 1.4, 1), "body", "plastic", mul(M, T(0, 0, k * (W / 2 - 4.5)))); B.add(K.rbox(9, 21, W, 3, 1.4, 1), "body", "plastic", mul(M, T(k * (L / 2 - 4), 0, 0))); B.add(K.rbox(5, 13, W - 8, 1.6, .8, 1), "body", "plastic", mul(M, T(k * 24, 0, 0)));
        /* yellow reflector front and back */
        B.add(K.rbox(3, 11, 42, 1.2, .6, 1), "reflector", "glass", mul(M, T(k * (L / 2 + 1.4), 0, 0))); });
      B.add(K.rbox(L - 8, 5, 12, 1.6, .8, 1), "body", "plastic", M); for (x = -3; x <= 3; x++) [-1, 1].forEach(function (k) { [-1, 1].forEach(function (v) { B.add(new THREE.BoxGeometry(4, 3, 5), "body", "plastic", mul(M, T(k * (L / 2 - 4), v * 11, x * 11))); }); });
    });
    return B.group();
  });

  /* fixed pegs in place of the cranks */
  add("pedals", "pegs", function (ctx, p) {
    var B = new K.Builder(ctx, "pedals"), b = ctx.P.bottomBracket; both3(function (s) {
      B.add(K.rbox(44, 36, 16, 10, 2.4, 2), "body", "alloy", T(b[0], b[1], 101 * s)); K.bolt(B, [b[0], b[1], 109 * s], [0, 0, s], 9, "axle");
      if (p.round) { B.add(K.lathe([[0, 0], [14, 0], [16, 2], [16, 88], [14, 90], [0, 90]], 32), "body", "alloy", K.along([b[0] - 2, b[1] - 8, 109 * s], [0, 0, s])); for (var i = 0; i < 9; i++) B.add(K.ring(17.4, 15.6, 4, .9, 32), "body", "alloy", mul(T(b[0] - 2, b[1] - 8, (118 + i * 8.6) * s), RX(PI / 2))); }
      else { [-1, 1].forEach(function (k) { B.add(K.rbox(5, 14, 84, 1.6, .8, 1), "body", "alloy", T(b[0] + k * 24, b[1] + 6, 152 * s)); for (var j = 0; j < 7; j++) B.add(K.rbox(5, 5, 5, .8, .6, 1), "body", "alloy", T(b[0] + k * 24, b[1] + 15, (120 + j * 11) * s)); }); [112, 152, 192].forEach(function (z) { B.add(K.rbox(50, 14, 5, 1.6, .8, 1), "body", "alloy", T(b[0], b[1] + 6, z * s)); }); }
    }); return B.group();
  });
  add("kickstand", "folded", function (ctx) {
    var B = new K.Builder(ctx, "kickstand"), a = ctx.P.kickstandPivot, f = ctx.P.kickstandFoot; B.add(K.ext(K.poly(K.fillet([[168, 300], [226, 306], [222, 268], [204, 244], [184, 246], [172, 270]], 8, 4)), 7, 1.4, 2), "stand", "powder", T(0, 0, -94)); K.bolt(B, [a[0], a[1], -97.6], [0, 0, -1], 9, "bolts");
    B.add(K.cable([[a[0], a[1], -104], [a[0] - 30, a[1] - 5, -105], [f[0] + 30, f[1] + 4, -105], [f[0], f[1], f[2] - 3]], 14, 24, 14), "stand", "powder"); B.add(K.rbox(34, 9, 30, 4, 2, 1), "foot", "powder", mul(T(f[0] - 6, f[1] - 1, -110), RZ(.12))); B.add(K.cable([[a[0] - 6, a[1] + 34, -100], [a[0] - 40, a[1] + 8, -112], [a[0] - 96, a[1] - 8, -112]], 5, 14, 6), "bolts", "steel"); return B.group();
  });

  /* ---------------------------------------------------------------- front end */
  function forkLocal(ctx) { return window.BikeFront.frameOf(ctx.geo); }
  /* round pot, light ring and two small round lamps one above the other */
  add("headlight", "ring", function (ctx) {
    var B = new K.Builder(ctx, "headlight"), c = ctx.P.headlightCentre, R = ctx.S.headlightDia / 2, F = forkLocal(ctx), m = mul(T(c[0], c[1], 0), RZ(-PI / 2 - .02)), y1 = 50, i;
    var pot = [], np = K.detail < 1 ? 12 : 34; for (i = 0; i <= np; i++) { var ph = i / np * PI / 2; pot.push([79 * Math.pow(Math.sin(ph), .92), -60 + 94 * (1 - Math.pow(Math.cos(ph), .92))]); } B.add(K.lathe(pot.concat([[79, y1 - 2], [74, y1 - 2]]), 64), "housing", "plastic", m); B.add(K.lathe([[72, y1 - 8], [R, y1 - 8], [R + 1, y1 - 6], [R + 1, y1 + 2], [R - 2, y1 + 5], [R - 7, y1 + 5], [R - 7, y1]], 56), "trim", "alloy", m);
    B.add(K.lathe([[0, y1 - 18], [73, y1 - 18]].reverse(), 48), "inside", "black", m); B.add(K.lathe([[R - 21, y1 - 2], [R - 20, y1 + 3], [R - 9, y1 + 3], [R - 8, y1 - 2]], 56), "ring", "lamp", m);
    [-1, 1].forEach(function (s) { var q = mul(m, T(s * 25, 0, 0)); B.add(K.lathe([[14, y1 - 17], [22, y1 - 17], [22, y1 - 2], [19, y1], [18, y1 - 4], [13, y1 - 12]], 34), "bezel", "alloy", q); B.add(K.lathe([[0, y1 - 1], [8, y1 - 2.4], [14, y1 - 6], [17, y1 - 11]].reverse(), 30), "lamp", "lamp", q); });
    [-1, 1].forEach(function (s) { B.add(K.rbox(16, 3, 26, 2, .8, 1), "ring", "lamp", mul(m, T(0, y1 - 8, s * 38))); }); B.add(K.lathe([[R - 7.4, y1 + 2.6], [50, y1 + 10], [26, y1 + 14], [0, y1 + 15]], 48), "lens", "glass", m);
    /* arms back to a clamp round each fork leg */
    var y = F.loc([c[0], c[1] + 6, 0]).y; both3(function (s) { var q = new THREE.Vector3(F.off, y, F.half * s).applyMatrix4(F.M); B.add(K.ring(F.R + 5, F.R + .1, 30, 1.4, 36), "bracket", "alloy", mul(F.M, T(F.off, y, F.half * s)));
      var A = [q.x + F.R - 2, q.y, (F.half - 2) * s], C = [c[0] + 2, c[1], 82 * s], d = Math.hypot(C[0] - A[0], C[2] - A[2]); B.add(K.rbox(d + 14, 30, 5, 8, 1.4, 2), "bracket", "alloy", mul(T((A[0] + C[0]) / 2, (A[1] + C[1]) / 2, (A[2] + C[2]) / 2), RY(-Math.atan2(C[2] - A[2], C[0] - A[0])), RZ(Math.atan2(C[1] - A[1], C[0] - A[0])))); K.bolt(B, [C[0], C[1], 86 * s], [0, 0, s], 9, "hardware"); rod(B, [C[0], C[1], 76 * s], [C[0], C[1], 85 * s], 7, "bracket", "alloy"); K.bolt(B, [A[0] + 14, A[1], 95 * s], [0, 0, s], 5, "amber"); });
    hose(B, [[c[0] - 58, c[1], 0], [c[0] - 72, c[1] + 6, 4], [c[0] - 78, c[1] + 26, 10], [c[0] - 86, c[1] + 40, 14]], 7, "lead", 16); return B.group();
  });
  /* square LED lamp the shops sell, on two plates bolted to clamps round the fork */
  add("headlight", "pod", function (ctx, p) {
    var G = shared("headlight", "baja", ctx, p), B = new K.Builder(ctx, "podMount"), c = ctx.P.headlightCentre, F = forkLocal(ctx), w = (p.w || 84) / 2 + 5, y = F.loc([c[0], c[1], 0]).y;
    both3(function (s) { var q = new THREE.Vector3(F.off, y, F.half * s).applyMatrix4(F.M), A = [q.x + F.R - 4, q.y, (F.half - 10) * s], C = [c[0] - 8, c[1] - 2, w * s], l = Math.hypot(C[0] - A[0], C[2] - A[2]); B.add(K.ring(F.R + 5, F.R + .1, 30, 1.4, 36), "bracket", "alloy", mul(F.M, T(F.off, y, F.half * s)));
      B.add(K.rbox(l + 18, 28, 6, 8, 1.4, 2), "bracket", "alloy", mul(T((A[0] + C[0]) / 2, (A[1] + C[1]) / 2, (A[2] + C[2]) / 2), RY(-Math.atan2(C[2] - A[2], C[0] - A[0])), RZ(Math.atan2(C[1] - A[1], l)))); K.bolt(B, [C[0], C[1], (w + 4) * s], [0, 0, s], 8, "hardware"); rod(B, [C[0], C[1], (w - 12) * s], [C[0], C[1], (w + 3) * s], 7, "bracket", "alloy"); }); return join(G, B.group());
  });
  /* switch pod inboard of each grip with one orange button */
  add("switches", "pods", function (ctx) {
    var B = new K.Builder(ctx, "switches"), BL = window.BikeFront.barLine(ctx), at = BL.pos(BL.gripIn - (0)), G; both3(function (s) {
      if (s > 0) return; var q = BL.pos(BL.gripIn - 18), p = q.p.clone().applyMatrix4(BL.F.M), t = q.t.clone().transformDirection(BL.F.M); p.z *= s; t.z *= s; var m = K.along(p.toArray(), t.toArray());
      B.add(K.lathe([[BL.r, -17], [20, -17], [23, -14], [24, 10], [21, 16], [BL.r, 16]], 32), "body", "plastic", m); var u = K.V3([-.72, -.2, 0]).normalize(); B.add(K.rbox(9, 13, 15, 3, 2, 2), "button", "plastic", T(p.x - 22, p.y - 12, p.z)); B.add(K.rbox(8, 9, 13, 2, 1, 1), "knob", "plastic", T(p.x - 22, p.y + 8, p.z)); void u;
    });
    var q = BL.pos(BL.gripIn - 34), p = q.p.clone().applyMatrix4(BL.F.M), t = q.t.clone().transformDirection(BL.F.M); B.add(K.ring(BL.r + 9, BL.r, 16, 2, 30), "body", "plastic", K.along(p.toArray(), t.toArray())); B.add(K.rbox(9, 13, 14, 3, 2, 2), "button", "plastic", T(p.x - 18, p.y - 8, p.z)); void at; G = B.group(); G.userData.steer = true; return G;
  });
  add("seat", "bench", function (ctx, p) { return shared("seat", "bench", ctx, Object.assign({ style: "bench", seam: "none", edge: 18 }, p)); });

  /* ---------------------------------------------------------------- rack behind the seat, tail light on its end */
  add("rearRack", "tail", function (ctx, p) {
    var B = new K.Builder(ctx, "rearRack"), y = 740, h = [], i; void ctx;
    B.add(K.cable([[24, 716, 62], [-10, 710, 64], [-60, 706, 66], [-216, 712, 66], [-256, 720, 62], [-268, 724, 40], [-270, 725, 0], [-268, 724, -40], [-256, 720, -62], [-216, 712, -66], [-60, 706, -66], [-10, 710, -64], [24, 716, -62]], 12, 80, 12), "rack", "powder"); [-110, -190].forEach(function (x) { rod(B, [x, 709, -65], [x, 709, 65], 5, "rack", "powder", 16); both3(function (s) { rod(B, [x, 709, 40 * s], [x, y - 1, 40 * s], 5, "rack", "powder", 14); }); });
    for (i = 0; i < (p.topper ? 7 : 3); i++) h.push(K.fillet([[-(p.topper ? 222 : 150) + i * 26, -34], [-(p.topper ? 222 : 150) + i * 26 + 10, -34], [-(p.topper ? 222 : 150) + i * 26 + 10, 34], [-(p.topper ? 222 : 150) + i * 26, 34]], 4.6, 3).reverse());
    var x0 = p.topper ? -262 : -196; B.add(K.ext(K.poly(K.fillet(K.ccw([[x0, -44], [x0 + 22, -62], [-20, -62], [-20, 62], [x0 + 22, 62], [x0, 44]]), 10, 4), h), 3.4, 1, 2), "deck", "alloy", mul(T(0, y, 0), RX(PI / 2)));
    both3(function (s) { [-40, -170].forEach(function (x) { K.bolt(B, [x, y + 1.7, 46 * s], [0, 1, 0], 5, "bolts"); }); rod(B, [24, 716, 60 * s], [24, 716, 70 * s], 7, "bolts", "steel", 14); }); return B.group();
  });
  add("taillight", "bar", function (ctx) {
    var B = new K.Builder(ctx, "taillight"), c = ctx.P.taillight; B.add(K.rbox(26, 14, 92, 4, 2.4, 2), "housing", "plastic", T(c[0] + 2, c[1] + 5, 0)); B.add(K.rbox(8, 11, 88, 3, 2, 2), "lens", "lamp", T(c[0] - 11, c[1] + 5, 0)); both3(function (s) { B.add(K.rbox(18, 9, 14, 3, 1.6, 1), "lens", "lamp", T(c[0] - 2, c[1] + 5, 50 * s)); K.bolt(B, [c[0] + 4, c[1] + 12, 30 * s], [0, 1, 0], 4, "bolts"); });
    hose(B, [[c[0] + 14, c[1] + 2, 8], [c[0] + 60, 716, 30], [-120, 714, 52], [-20, 718, 40]], 5, "lead", 24); return B.group();
  });
  /* add-ons the shops sell */
  add("sidePack", "molle", function (ctx) {
    var B = new K.Builder(ctx, "sidePack"), O = [[410, 766], [838, 758], [800, 690], [752, 622], [452, 622], [398, 690]], h = [], x, y; void ctx; for (y = 642; y < 750; y += 27) for (x = 440; x < 790; x += 42) if (K.inPoly(O, x - 4, y - 6) && K.inPoly(O, x + 34, y - 6) && K.inPoly(O, x - 4, y + 16) && K.inPoly(O, x + 34, y + 16)) h.push(K.fillet([[x, y], [x + 30, y], [x + 30, y + 10], [x, y + 10]], 4, 2).reverse());
    B.add(K.ext(K.poly(K.fillet(K.ccw(O), 14, 4), h), 3, .8, 1), "panel", "alloy", T(0, 0, 86)); [[430, 744], [800, 738], [470, 636], [744, 636]].forEach(function (q) { rod(B, [q[0], q[1], 75], [q[0], q[1], 85], 7, "bolts", "steel", 14); K.bolt(B, [q[0], q[1], 87.5], [0, 0, 1], 6, "bolts"); }); return B.group();
  });
  add("lidHandle", "grab", function (ctx) {
    var B = new K.Builder(ctx, "lidHandle"); void ctx; B.add(K.cable([[540, 858, 0], [544, 878, 0], [558, 888, 0], [612, 887, 0], [626, 877, 0], [630, 857, 0]], 12, 28, 12), "handle", "alloy"); [540, 630].forEach(function (x) { B.add(K.rbox(30, 5, 26, 3, 1.4, 1), "handle", "alloy", mul(T(x, 859.4 - (x - 540) * .0195, 0), RZ(-.0195))); [-8, 8].forEach(function (z) { K.bolt(B, [x + (x < 580 ? -9 : 9), 862 - (x - 540) * .02, z], [0, 1, 0], 4, "bolts"); }); }); return B.group();
  });
  add("ballMount", "ball", function (ctx) {
    var B = new K.Builder(ctx, "ballMount"), F = forkLocal(ctx), y = F.upTop, v = new THREE.Vector3(-6, y, 0).applyMatrix4(F.M), G; void v; B.add(K.rbox(34, 6, 60, 3, 1.4, 1), "mount", "alloy", mul(F.M, T(F.off + 6, y + 3, 0))); B.add(K.cyl(6, 26, 1, 20), "mount", "alloy", mul(F.M, T(F.off + 12, y + 18, 0))); B.add(new THREE.SphereGeometry(12.7, 24, 16), "ball", "rubber", mul(F.M, T(F.off + 12, y + 40, 0))); both3(function (s) { K.bolt(B, new THREE.Vector3(F.off + 4, y + 6, 22 * s).applyMatrix4(F.M).toArray(), F.u.toArray(), 5, "bolts"); }); G = B.group(); G.userData.steer = true; return G;
  });
})();
