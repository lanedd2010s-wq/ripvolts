/* Macfox X1S: shapes only this bike has. Millimetres, rear axle at x 0, ground at y 0, +z = rider's right.
   Hardtail pedal e-bike with a hub motor in the back wheel: flat top rail with a bent tube each side that ends in a triangle behind the cranks,
   slab battery on a square down tube, bench seat on a hoop tail, flat fins under it, shield with an eight-sided lamp, tall fork arch.
   Every name starts with "macfox-x1s:". Nothing global besides BikeParts.add. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["macfox-x1s"] = window.BIKE_DATA["macfox-x1s"] || {};
(function () {
  "use strict";
  var ID = "macfox-x1s:", PI = Math.PI, K = window.BikeKitPB, M4 = THREE.Matrix4, mul = K.mul, T = K.T, RX = K.RX, RY = K.RY, RZ = K.RZ, lerp = K.lerp || function (a, b, t) { return a + (b - a) * t; };
  var ZL = new M4().makeScale(1, 1, -1), CZ = 68;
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


  /* ---------------------------------------------------------------- frame: hardtail, all welded */
  add("frame", "hardtail", function (ctx) {
    var g = ctx.group(), H = ctx.head, L = ctx.S.headTubeLen, bb = ctx.P.bottomBracket;
    function tb(pts, dia, o) { g.add(ctx.tube(pts, dia, Object.assign({ zone: "frame", spline: true, step: ctx.light ? 24 : 11, segs: ctx.light ? 11 : 20 }, o))); }
    function weld(p, dir, dia, n) { g.add(ctx.weld(p, dir, dia, { zone: "frame", r: 1.8, normal: n })); }
    g.add(ctx.lathe([[17, 0], [25, 0], [26, 1], [26, 13], [23.4, 16], [23.4, L - 16], [26, L - 13], [26, L - 1], [25, L], [17, L]], { zone: "frame", axis: H.dir, at: H.origin, closed: true, segs: 40 }));
    [[-5, 0], [L, L + 5]].forEach(function (q) { g.add(ctx.lathe([[14, q[0]], [22, q[0]], [22, q[1]], [14, q[1]]], { zone: "bare", kind: "steel", axis: H.dir, at: H.origin, closed: true, segs: 36 })); });
    var D = tubeOf(ctx, "downTube").pts, R = tubeOf(ctx, "topRail").pts, loop = tubeOf(ctx, "topRailLoop").pts, st = tubeOf(ctx, "rearStay").pts, ch = tubeOf(ctx, "chainStay").pts, rail = tubeOf(ctx, "seatRail").pts, n = [D[1][0] - D[0][0], D[1][1] - D[0][1]], nl = Math.hypot(n[0], n[1]);
    g.add(ctx.tube([D[0], D[1]], 34, { zone: "frame", rect: [34, 58, 9], up: [-n[1] / nl, n[0] / nl, 0] }));
    g.add(ctx.tube(R, 25, { zone: "frame", rect: [25, 40, 8], up: [0, 1, 0] }));
    both3(function (s) {
      tb(flip(loop, s), 25); tb(flip(st, s), 28); tb(flip(ch.slice(0, -1), s), 28);
      /* rounded end of the loop where it lies against the top rail */
      g.add(ctx.lathe([[0, 0], [7, 1], [11, 4.4], [12.5, 9]], { zone: "frame", at: [576, 748, 33 * s], axis: [-1, 0, 0], segs: 20 }));
      weld([182, 550.5, 67.6 * s], [.64, .77, 0], 28); weld([32, 370, 91.5 * s], [-.66, -.75, 0], 28); weld([66, 283, 93 * s], [-1, 0, 0], 28); weld([202, 703.5, 66 * s], [-.92, .38, 0], 22); weld([448, 316, 34 * s], [.7, -.7, 0], 25);
      /* dropout plate, bolted for the brake on the left and the chain pull on the right */
      var O = K.fillet([[72, 268], [70, 299], [44, 318], [34, 352], [40, 372], [18, 386], [-2, 366], [-20, 336], [-34, 312], [-32, 270], [-6, 260], [30, 262]], 9, 4);
      g.add(ctx.plate(O, 8, { zone: "frame", z: 96 * s, bevel: 1.2, holes: [{ at: [0, 283], r: 6.6 }, { at: [18, 344], r: 7 }, { at: [-6, 322], r: 4 }, { at: [20, 316], r: 4 }] }));
      /* web at the head: closes the corner under the top rail */
      g.add(ctx.plate(K.fillet([[806, 738], [780, 737], [768, 700], [752, 662], [738, 622], [760, 634], [812, 696]], 7, 4), 4, { zone: "frame", z: 17 * s, bevel: 1 }));
      /* ears that hold the crank end of the triangle */
      g.add(ctx.plate(K.fillet([[386, 402], [426, 380], [452, 350], [440, 332], [410, 348], [392, 372]], 8, 4), 4, { zone: "frame", z: 33 * s, bevel: 1 }));
    });
    var r = rail.slice(0, -1); tb(flip(r, 1).concat([rail[rail.length - 1]], flip(r, -1).reverse()), 22);
    g.add(ctx.lathe([[17, -37], [21.6, -37], [22.4, -36], [22.4, 36], [21.6, 37], [17, 37]], { zone: "frame", at: [bb[0], bb[1], 0], closed: true, segs: 40 }));
    /* cross tubes: behind the seat, ahead of the back tire, between the chain stays */
    [[214, 699, 66, 20], [181, 575, 65, 18], [352, 283, 57, 18], [300, 748, 62, 16]].forEach(function (c) { g.add(ctx.cyl([c[0], c[1], -c[2]], [c[0], c[1], c[2]], c[3], { zone: "frame", segs: 20 })); both3(function (s) { weld([c[0], c[1], (c[2] - 12.5) * s], [0, 0, s], c[3]); }); });
    /* flat bracket under the rails that takes the seat bolts */
    g.add(ctx.box([160, 6, 92], { zone: "frame", at: [430, 732.5, 0], r: 2 }));
    [[365, 24], [365, -24], [430, 0], [495, 24], [495, -24]].forEach(function (q) { g.add(ctx.bolt([q[0], 729.5, q[1]], [0, -1, 0], 6, { head: "button", zone: "bare" })); });
    [[622, 760.5], [706, 760.5]].forEach(function (q) { g.add(ctx.bolt([q[0], q[1], 0], [0, 1, 0], 5, { head: "button", zone: "bare" })); });
    both3(function (s) { [[10, 782], [72, 757], [132, 731]].forEach(function (q) { g.add(ctx.bolt([q[0], q[1], 80 * s], [0, 0, s], 5, { head: "button", zone: "bare" })); }); });
    return g;
  });
  /* splash plate with two slots, on top of the frame tubes ahead of the back tire */
  add("mudPlate", "slots", function (ctx) {
    var B = new K.Builder(ctx, "mudPlate"), a = [204, 551], b = [306, 460], u = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(u[0], u[1]), an = Math.atan2(u[1], u[0]), W = 66, h = [];
    [-1, 1].forEach(function (s) { h.push(K.fillet([[s * 10 - 5, -W * .36], [s * 22 - 5, -W * .36 + 8], [s * 22 - 5, W * .36], [s * 10 - 5, W * .36 - 8]], 3, 2)); });
    var O = K.fillet(K.ccw([[-l / 2, -W], [l / 2, -W + 9], [l / 2, W - 9], [-l / 2, W], [-l / 2 + 5, W * .6], [-l / 2 + 8, 0], [-l / 2 + 5, -W * .6]]), 7, 4), nx = -Math.sin(an), ny = Math.cos(an), up = 14;
    B.add(K.ext(K.poly(O, h.map(function (q) { return K.ccw(q).reverse(); })), 2.4, .7, 1), "plate", "powder", mul(T((a[0] + b[0]) / 2 + nx * up, (a[1] + b[1]) / 2 + ny * up, 0), RZ(an), RX(-PI / 2)));
    both3(function (s) { [-.36, .36].forEach(function (t) { K.bolt(B, [(a[0] + b[0]) / 2 + u[0] * t + nx * (up + 1.2), (a[1] + b[1]) / 2 + u[1] * t + ny * (up + 1.2), (54 - t * 8) * s], [nx, ny, 0], 5, "bolts"); }); });
    return B.group();
  });
  /* flat fins under the seat rail */
  add("tail", "fins", function (ctx) {
    var B = new K.Builder(ctx, "tail"), O = pan(ctx, "tailFin"); flat(B, O, 60.6, 63.4, "tail", "powder", { r: 5, b: .8 });
    both3(function (s) { [[52, 755], [122, 727]].forEach(function (q) { B.add(K.rbox(26, 5, 12, 1.5, .8, 1), "clips", "steel", mul(T(q[0], q[1] - 3, 66 * s), RZ(-.4))); }); K.bolt(B, [176, 648, 63.4 * s], [0, 0, s], 5, "bolts"); }); return B.group();
  });

  /* ---------------------------------------------------------------- battery, base, controller, wiring, charge socket */
  function pack(B, O, F, key, L, first) {
    var z = 44; flat(B, O, -z + 1, z - 1, "case", "plastic", { r: 9, b: 8, one: true });
    flat(B, F, z - 1.8, z + 1.2, "face", "plastic", { r: 8, b: 1.4 });
    /* dark corner plate with the key lock on the left, power switch on the right */
    both3(function (s) { var m = K.fillet(K.ccw(key), 6, 4), g = K.ext(K.poly(m), 3, 1, 2); B.add(g, "ends", "plastic", T(0, 0, s * (z + 1.4))); });
    var k = key.reduce(function (a, q) { return [a[0] + q[0] / key.length, a[1] + q[1] / key.length]; }, [0, 0]);
    B.add(K.lathe([[0, 0], [9, 0], [9, 2.4], [7.6, 3.6], [6.2, 3.6], [6, 2.6], [0, 2.6]], 28), "latch", "steel", K.along([k[0], k[1], -z - 2.6], [0, 0, -1])); B.add(K.rbox(2, 7, .8, .4, .2, 1), "ends", "black", T(k[0], k[1], -z - 5.4));
    B.add(K.lathe([[0, 0], [8, 0], [8, 1.6], [7, 2.6], [0, 2.6]], 24), "ends", "rubber", K.along([k[0], k[1], z + 2.6], [0, 0, 1])); void L; void first;
  }
  var B1 = { f: [[466, 436], [470, 450], [606, 594], [628, 612], [656, 622], [676, 620], [660, 572], [508, 402], [486, 408], [468, 424]], k: [[676, 625], [702, 628], [716, 612], [714, 602], [690, 572], [676, 596]] };
  add("battery", "slab", function (ctx, p) {
    var B = new K.Builder(ctx, "battery"); pack(B, pan(ctx, "battery"), B1.f, B1.k);
    /* rubber strap handle on the front end */
    B.add(K.rbox(66, 4, 34, 2, 1.4, 1), "handle", "rubber", mul(T(668, 647, 0), RZ(-.02))); both3(function (s) { K.bolt(B, [640, 648.4, 10 * s], [0, 1, 0], 4, "ends"); });
    /* charge lights along the top edge */
    for (var i = 0; i < 4; i++) B.add(K.rbox(5, 1.2, 5, .5, .3, 1), "gauge", "lamp", mul(T(604 - i * 9, 620 - i * 9.6, 14), RZ(.82)));
    if (p.dual) {
      pack(B, pan(ctx, "battery2"), [[566, 716], [262, 714], [256, 690], [264, 664], [284, 652], [504, 654], [534, 664], [560, 690]], [[582, 726], [548, 726], [538, 704], [560, 684], [586, 704]]);
      /* slide rail between the pack and the seat bracket, and the lead to the first pack */
      B.add(K.rbox(230, 8, 34, 2, 1, 1), "ends", "plastic", T(396, 733, 0)); hose(B, [[560, 690, -30], [600, 668, -34], [618, 640, -30]], 8, "handle", 14);
    } return B.group();
  });
  add("batteryTray", "base", function (ctx) {
    var B = new K.Builder(ctx, "batteryTray"), D = tubeOf(ctx, "downTube").pts, an = Math.atan2(D[0][1] - D[1][1], D[0][0] - D[1][0]), c = Math.cos(an), s = Math.sin(an);
    function at(t, o) { return [D[1][0] + c * t - s * o, D[1][1] + s * t + c * o]; }
    var m = at(235, 23); B.add(K.rbox(316, 11, 62, 3, 1.6, 2), "tray", "plastic", mul(T(m[0], m[1], 0), RZ(an))); m = at(82, 34); B.add(K.rbox(26, 30, 70, 5, 2, 2), "tray", "plastic", mul(T(m[0], m[1], 0), RZ(an)));
    both3(function (q) { [110, 190, 270, 350].forEach(function (t) { var b = at(t, 23); K.bolt(B, [b[0], b[1], 31 * q], [0, 0, q], 4.5, "bolts"); }); }); return B.group();
  });
  add("controller", "box", function (ctx) {
    var B = new K.Builder(ctx, "controller"), c = ctx.P.controllerCentre; flat(B, [[c[0] - 40, c[1] - 25], [c[0] + 42, c[1] - 25], [c[0] + 42, c[1] + 18], [c[0] + 30, c[1] + 27], [c[0] - 40, c[1] + 24]], -28, 28, "case", "alloy", { r: 5, b: 2, one: true });
    for (var i = -2; i <= 2; i++) B.add(K.rbox(56, 3, 4, 1, .6, 1), "case", "alloy", T(c[0] - 6, c[1] + 26, i * 10)); [-14, 8].forEach(function (z) { B.add(K.rbox(16, 12, 13, 3, 1, 1), "plugs", "plastic", T(c[0] + 48, c[1] - 6, z)); });
    both3(function (s) { B.add(K.rbox(12, 26, 4, 2, .8, 1), "bracket", "powder", T(c[0] + 6, c[1] - 24, 26 * s)); K.bolt(B, [c[0] + 24, c[1] + 8, 28 * s], [0, 0, s], 5, "bolts"); }); return B.group();
  });
  add("wiring", "loom", function (ctx) {
    var B = new K.Builder(ctx, "wiring"), c = ctx.P.controllerCentre;
    /* motor cable: out of the axle on the left, along the chain stay to the controller */
    hose(B, [[2, 283, -116], [16, 272, -120], [52, 262, -112], [120, 264, -102], [240, 262, -92], [300, 264, -84], [326, 270, -64], [340, 300, -38], [364, 322, -14], [392, 322, -14]], 8, "power", 60);
    /* loom from the controller under the down tube to the steering head */
    hose(B, [[396, 322, 8], [430, 316, 14], [478, 262, 14], [506, 304, 14], [560, 376, 14], [660, 492, 14], [770, 620, 14], [806, 658, 14], [826, 668, 24], [838, 716, 34], [846, 790, 34], [860, 834, 26], [866, 868, 18], [856, 890, 12], [843, 877, 8]], 7, "loom", 70);
    [[560, 372], [660, 489], [748, 591]].forEach(function (q) { B.add(K.ring(5.6, 3.6, 6, .6, 14), "clips", "plastic", K.along([q[0], q[1] + 2, 14], [.65, .76, 0])); });
    void c; return B.group();
  });
  add("chargePort", "socket", function (ctx) {
    var B = new K.Builder(ctx, "chargePort"), q = ctx.P.chargePort, m = K.along([q[0] + 6, q[1] + 52, -44], [0, 0, -1]); B.add(K.lathe([[0, 0], [11, 0], [11, 2.6], [9.6, 4], [0, 4]], 28), "plate", "plastic", m); B.add(K.lathe([[0, 4], [8.8, 4], [9.2, 5], [9.2, 8], [8, 9.2], [0, 9.2]], 26), "cap", "rubber", m); B.add(K.rbox(7, 12, 2.6, 3, .8, 1), "cap", "rubber", T(q[0] + 6, q[1] + 65, -46.4)); return B.group();
  });

  /* ---------------------------------------------------------------- pedal drive, one speed */
  function toothed(z, ph) { var R = pr(z), O = [], n = K.detail < 1 ? 4 : 6, st = 2 * PI / z, prof = n === 4 ? [[-.5, -3.6], [-.2, .5], [-.07, 4], [.07, 4], [.2, .5]] : [[-.5, -3.9], [-.36, -3], [-.22, .3], [-.07, 4], [.07, 4], [.22, .3], [.36, -3]]; for (var k = 0; k < z; k++) prof.forEach(function (q) { var a = (ph || 0) + (k + .5 + q[0]) * st; O.push([(R + q[1]) * Math.cos(a), (R + q[1]) * Math.sin(a)]); }); return O; }

  add("driveSprocket", "ring", function (ctx) {
    var B = new K.Builder(ctx, "driveSprocket"), b = ctx.P.bottomBracket, h = [], i, n = 5, st = 2 * PI / n, z = ctx.S.driveTeeth, R = pr(z);
    /* five spokes, thick rim, and the smooth guard ring that hides the teeth */
    for (i = 0; i < n; i++) { var a = i * st + PI / 2, w = [], k, t; for (k = 0; k <= 8; k++) { t = lerp(.2, st - .2, k / 8); w.push([(R - 15) * Math.cos(a + t), (R - 15) * Math.sin(a + t)]); } for (k = 5; k >= 0; k--) { t = lerp(.46, st - .46, k / 5); w.push([31 * Math.cos(a + t), 31 * Math.sin(a + t)]); } h.push(K.fillet(w, 5, 2).reverse()); }
    B.add(K.ext(K.poly(toothed(z), h.concat([circle(0, 0, 11, 24).reverse()])), 2.6, 0, 1), "sprocket", "steel", T(b[0], b[1], CZ));
    B.add(K.lathe([[R - 14, 2], [R + 6, 2], [R + 7.4, 3], [R + 7.4, 6.4], [R + 5, 8], [R - 11, 8], [R - 14, 6]], 72), "guard", "plastic", mul(T(b[0], b[1], CZ + 4), RX(PI / 2)));
    for (i = 0; i < n; i++) { a = i * st + PI / 2; var g = K.ext(K.poly(K.fillet([[24, -13], [R - 12, -7], [R - 12, 7], [24, 13]], 3, 3)), 5, 1.6, 2); B.add(g, "guard", "plastic", mul(T(b[0], b[1], CZ + 6.6), RZ(a))); }
    B.add(K.ring(30, 11, 5, 1, 40), "guard", "plastic", mul(T(b[0], b[1], CZ + 4.4), RX(PI / 2))); return B.group();
  });
  add("rearSprocket", "single", function (ctx) {
    var B = new K.Builder(ctx, "rearSprocket"), a = ctx.P.rearAxle, z = ctx.S.drivenTeeth; B.add(K.ext(K.poly(toothed(z), [circle(0, 0, 17, 22).reverse()]), 3, 0, 1), "sprocket", "steel", T(a[0], a[1], CZ));
    B.add(K.lathe([[9, -14], [25, -14], [26, -13], [26, 5], [24, 6.6], [9, 6.6]], 34), "carrier", "steel", mul(T(a[0], a[1], CZ), RX(PI / 2))); return B.group();
  });
  add("cranks", "arms", function (ctx) {
    var B = new K.Builder(ctx, "cranks"), b = ctx.P.bottomBracket;
    B.add(K.cyl(9, 196, 1, 22), "axle", "steel", mul(T(b[0], b[1], 0), RX(PI / 2)));
    [[1, ctx.P.pedalR], [-1, ctx.P.pedalL]].forEach(function (q) {
      var s = q[0], e = q[1], d = [e[0] - b[0], e[1] - b[1]], l = Math.hypot(d[0], d[1]), n = K.sg(14, 8), P = [], I = [], i, j, m = 12, an = Math.atan2(d[1], d[0]);
      /* arm: oval section, leans outward from the shaft to the pedal */
      for (i = 0; i <= n; i++) { var t = i / n, w = lerp(15, 11.5, t) - 2.5 * Math.sin(PI * t), z = lerp(88, 106, sm(.12, .72, t)); for (j = 0; j < m; j++) { var a = j / m * 2 * PI, c = Math.cos(a), v = Math.sin(a); P.push(l * t, Math.sign(c) * Math.pow(Math.abs(c), .55) * w, z + Math.sign(v) * Math.pow(Math.abs(v), .55) * 6); } }
      for (i = 0; i < n; i++) for (j = 0; j < m; j++) { var k = (j + 1) % m, A = i * m + j, C = A + m; I.push(A, C, i * m + k, C, C - j + k, i * m + k); }
      var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals();
      var M = mul(T(b[0], b[1], 0), RZ(an)); if (s < 0) M = mul(T(b[0], b[1], 0), ZL, RZ(an)); B.add(g, "arm", "alloy", M);
      B.add(K.cyl(18, 15, 1.6, 30), "arm", "alloy", mul(T(b[0], b[1], s * 88.5), RX(PI / 2))); B.add(K.cyl(13.5, 13, 1.4, 28), "arm", "alloy", mul(T(e[0], e[1], s * 106), RX(PI / 2)));
      B.add(K.lathe([[0, 0], [11, 0], [11, 1.6], [9, 3], [0, 3]], 26), "caps", "plastic", K.along([b[0], b[1], s * 96], [0, 0, s]));
    });
 return B.group();
  });
  add("pedals", "flat", function (ctx) {
    var B = new K.Builder(ctx, "pedals");
    [[1, ctx.P.pedalR], [-1, ctx.P.pedalL]].forEach(function (q) {
      var s = q[0], e = q[1], M = T(e[0], e[1], s * 158), W = 82, L = 92, x;
      rod(B, [e[0], e[1], s * 100], [e[0], e[1], s * 196], 5, "axle", "steel", 16); B.add(K.cyl(9, 84, 1.2, 20), "body", "plastic", mul(M, RX(PI / 2)));
      /* open cage: two end rails, two long rails and cross ribs */
      [-1, 1].forEach(function (k) { B.add(K.rbox(L, 17, 9, 4, 1.4, 1), "body", "plastic", mul(M, T(0, 0, k * (W / 2 - 4.5)))); B.add(K.rbox(9, 21, W, 3, 1.4, 1), "body", "plastic", mul(M, T(k * (L / 2 - 4), 0, 0))); B.add(K.rbox(5, 13, W - 8, 1.6, .8, 1), "body", "plastic", mul(M, T(k * 24, 0, 0)));
        /* yellow reflector front and back */
        B.add(K.rbox(3, 11, 42, 1.2, .6, 1), "reflector", "glass", mul(M, T(k * (L / 2 + 1.4), 0, 0))); });
      B.add(K.rbox(L - 8, 5, 12, 1.6, .8, 1), "body", "plastic", M); for (x = -3; x <= 3; x++) [-1, 1].forEach(function (k) { [-1, 1].forEach(function (v) { B.add(new THREE.BoxGeometry(4, 3, 5), "body", "plastic", mul(M, T(k * (L / 2 - 4), v * 11, x * 11))); }); });
    });
    return B.group();
  });

  /* folding rear pegs: a bolted block on the chain stay end and a knurled bar */
  add("pegs", "rearFold", function (ctx) {
    var B = new K.Builder(ctx, "pegs"); both3(function (s) {
      var p = ctx.P["peg" + (s > 0 ? "Pivot" : "Pivot") + (s > 0 ? "R" : "L")], x = p[0], y = p[1]; flat2(B, [[34, 234], [72, 234], [72, 298], [34, 298]], 100.4, 110, s, "mount", 4); flat2(B, [[-6, 238], [40, 238], [40, 262], [-6, 264]], 110, 116, s, "mount", 6);
      [[53, 246], [53, 286]].forEach(function (q) { K.bolt(B, [q[0], q[1], 110 * s], [0, 0, s], 6, "bare"); });
      B.add(K.lathe([[0, 0], [9, 0], [9, 8], [12, 10], [12.6, 12], [12.6, 84], [11.4, 86], [0, 86]], 28), "body", "alloy", K.along([x, y, 116 * s], [0, 0, s])); for (var i = 0; i < 9; i++) B.add(K.ring(13.5, 12.2, 3.6, .8, 28), "body", "alloy", mul(T(x, y, (134 + i * 7.6) * s), RX(PI / 2)));
    });
    function flat2(B, o, z0, z1, s, zone, r) { B.add(K.ext(K.poly(K.fillet(K.ccw(o), r, 3)), z1 - z0, 1, 2), zone, "powder", T(0, 0, s * (z0 + z1) / 2)); } return B.group();
  });
  add("kickstand", "side", function (ctx) {
    var B = new K.Builder(ctx, "kickstand"), a = ctx.P.kickstandPivot, f = ctx.P.kickstandFoot; flat(B, [[104, 296], [168, 296], [168, 262], [156, 250], [116, 250], [104, 262]], -78, -72, "stand", "powder", { r: 5, one: true });
    B.add(K.rbox(34, 26, 24, 5, 2, 1), "stand", "powder", T(a[0], a[1] - 4, -88)); [[116, 288], [156, 288]].forEach(function (q) { K.bolt(B, [q[0], q[1] - 16, -78], [0, 0, -1], 6, "bolts"); });
    /* leg: flat bar that widens to a boot-shaped foot */
    var d = [f[0] - a[0], f[1] - a[1] + 8], l = Math.hypot(d[0], d[1]), O = [[0, -9], [l * .62, -8], [l * .72, -13], [l, -20], [l + 4, 18], [l * .72, 11], [l * .62, 8], [0, 9]], M = mul(K.along([a[0], a[1] - 8, -92], [d[0], d[1], f[2] + 92]), RZ(PI / 2)); B.add(K.ext(K.poly(K.fillet(K.ccw(O), 4, 3)), 12, 3, 2), "stand", "powder", M); return B.group();
  });

  /* ---------------------------------------------------------------- front end */
  function forkLocal(ctx) { return window.BikeFront.frameOf(ctx.geo); }
  var UPZ = new M4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0));
  add("fork", "arch", function (ctx, p) {
    var F = forkLocal(ctx), sl = ctx.S.forkLowerLen, G = shared("fork", "conventional", ctx, Object.assign({}, p, { sliderLen: sl })), B = new K.Builder(ctx, "forkArch"), y0 = F.axle.y + sl - 60, top = F.axle.y + 347, i, n = 30, out = [], inn = [];
    /* tall hoop over the tire that stands ahead of the legs */
    for (i = 0; i <= n; i++) { var t = i / n * PI, c = Math.cos(t), s = Math.sin(t), q = Math.pow(Math.abs(c), .42) * Math.sign(c), v = Math.pow(s, .5); out.push([q * 94, y0 + v * (top - y0)]); inn.push([q * 76, y0 - 8 + v * (top - 14 - y0 + 8)]); }
    B.add(K.ext(K.poly(K.ccw(out.concat(inn.reverse()))), 17, 3.4, 2), "lower", "alloy", mul(F.M, T(F.off + 21, 0, 0), RY(-PI / 2)));
    both3(function (s) { B.add(K.ext(K.poly(K.fillet(K.ccw([[-6, -40], [10, -44], [30, 6], [33, 34], [16, 34], [4, 4]]), 6, 3)), 18, 3, 2), "lower", "alloy", mul(F.M, T(F.off, y0, s * 85))); }); [-1, 1].forEach(function (s) { K.bolt(B, new THREE.Vector3(F.off + 21, top, s * 10).applyMatrix4(F.M).toArray(), new THREE.Vector3(0, 1, 0).transformDirection(F.M).toArray(), 5, "hardware"); });
    return join(G, B.group());
  });
  add("tripleClamps", "split", function (ctx) {
    var F = forkLocal(ctx), B = new K.Builder(ctx, "tripleClamps"), o = F.off, hs = F.half, R = F.R;
    function P(pts, y, h, holes, r) { B.add(K.ext(K.poly(K.fillet(K.ccw(pts), r || 10, 4), holes), h, 1.6, 2), "clamps", "alloy", mul(F.M, T(0, y + h / 2, 0), UPZ)); }
    function sym(h) { return h.concat(h.slice().reverse().map(function (q) { return [-q[0], q[1]]; })); }
    var bore = [circle(hs, o, R + .1, 32).reverse(), circle(-hs, o, R + .1, 32).reverse()], big = sym([[26, -27], [58, -6], [hs - 6, o - 32], [hs + 20, o - 30], [hs + 29, o - 12], [hs + 29, o + 14], [hs + 10, o + 30], [hs - 24, o + 24], [24, o - 2]]);
    P(big, F.lowTop - 25, 23, bore); P(big, F.upBot, 19, bore);
    /* wide band half way up that carries the shield */
    var r = ctx.S.forkStanchionDia / 2, ym = F.L * .42; both3(function (s) { B.add(K.ring(r + 6, r, 30, 1.6, 34), "clamps", "alloy", mul(F.M, T(o, ym, s * hs))); B.add(K.rbox(30, 22, 10, 3, 1.4, 1), "clamps", "alloy", mul(F.M, T(o + r + 12, ym, s * hs))); });
    B.add(K.cyl(12, F.L + 60, 0, 22), "stem", "steel", mul(F.M, T(0, F.L / 2, 0)));
    both3(function (s) { [F.lowTop - 13.5, F.upBot + 9.5].forEach(function (y) { [-1, 1].forEach(function (k) { K.bolt(B, new THREE.Vector3(o - 28, y + k * 4.6, s * (hs + 4 + k * 9)).applyMatrix4(F.M).toArray(), new THREE.Vector3(-1, 0, 0).transformDirection(F.M).toArray(), 5, "hardware"); }); }); }); return B.group();
  });
  /* short square stem: clamps the steering shaft at the back and the bar at the front */
  add("risers", "stem", function (ctx) {
    var F = forkLocal(ctx), B = new K.Builder(ctx, "risers"), b = F.bar, rb = ctx.S.barDia / 2, st = F.loc(ctx.P.stemTop), y = F.upBot + F.upH, dx = b.x - st.x, dy = b.y - st.y, l = Math.hypot(dx, dy), an = Math.atan2(dy, dx);
    B.add(K.lathe([[0, 0], [17, 0], [17, st.y - y + 14], [15, st.y - y + 16], [0, st.y - y + 16]], 32), "risers", "alloy", mul(F.M, T(0, y, 0)));
    B.add(K.ext(K.poly(K.fillet(K.ccw([[-22, -15], [l - 6, -13], [l + 14, -9], [l + 16, 9], [l - 4, 13], [-22, 15]]), 5, 3), [circle(l, 0, rb + .05, 26).reverse()]), 46, 3, 2), "risers", "alloy", mul(F.M, T(st.x, st.y, 0), RZ(an)));
    B.add(K.rbox(4, 30, 40, 1, .6, 1), "caps", "alloy", mul(F.M, T(st.x, st.y, 0), RZ(an), T(l + 15, 0, 0))); void dx;
    both3(function (s) { [-6, 6].forEach(function (d) { var v = new THREE.Vector3(st.x - 12 * Math.cos(an) - d * Math.sin(an), st.y - 12 * Math.sin(an) + d * Math.cos(an), 23 * s).applyMatrix4(F.M); K.bolt(B, v.toArray(), [0, 0, s], 5, "hardware"); var w = new THREE.Vector3(st.x + (l + 17) * Math.cos(an) - d * 1.4 * Math.sin(an), st.y + (l + 17) * Math.sin(an) + d * 1.4 * Math.cos(an), 15 * s).applyMatrix4(F.M); K.bolt(B, w.toArray(), new THREE.Vector3(Math.cos(an), Math.sin(an), 0).transformDirection(F.M).toArray(), 5, "hardware"); }); }); return B.group();
  });
  /* shield: one bent sheet with a curled top edge, a notched tail and a wing each side back to the fork bands */
  function shieldLine(v) { var P = [[894, 853], [905, 838], [908, 812], [941, 652]], L = [0], i, t; for (i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); t = v * L[P.length - 1]; for (i = 1; i < P.length - 1 && L[i] < t; i++); var k = (t - L[i - 1]) / (L[i] - L[i - 1]); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; }
  add("numberPlate", "shield", function (ctx) {
    var B = new K.Builder(ctx, "numberPlate"), F = forkLocal(ctx);
    sheet(B, function (u, v) {
      var s = 2 * u - 1, a = Math.abs(s), w = lerp(73, 88, sm(.12, 1, v)), c = Math.min(1, v / .11), rd = v < .11 ? w - 22 * (1 - Math.sqrt(1 - (1 - c) * (1 - c))) : w, v2 = v * (1 - .075 * (1 - Math.pow(Math.min(1, a / .72), 2)) * sm(.8, 1, v)), q = shieldLine(v2), back = a > .9 ? (a - .9) / .1 : 0;
      return [q[0] - 5 * a * a - back * 6, q[1] - back * 2, -s * rd];
    }, 34, 30, 2.6, "plate", "plastic");
    /* side wings with a long slot */
    var O = [[884, 792], [902, 800], [936, 660], [918, 654], [902, 686]]; flat(B, O, 80.6, 83.4, "plate", "plastic", { r: 4, b: .8, holes: [K.fillet(K.ccw([[894, 776], [904, 778], [921, 690], [912, 692]]), 3, 3).reverse()] });
    both3(function (s) { rod(B, [881, 775, 83 * s], [898, 780, 83 * s], 5, "bolts", "steel", 14); K.bolt(B, [896, 786, 83.4 * s], [0, 0, s], 6, "bolts"); }); void F; return B.group();
  });
  /* eight-sided lamp: dark body with cooling ribs at the sides, bright ring, two small eyes and a middle pair */
  add("headlight", "octagon", function (ctx) {
    var B = new K.Builder(ctx, "headlight"), c = ctx.P.headlightCentre, W = ctx.S.lampBox[0] / 2, H = ctx.S.lampBox[1] / 2, m = mul(T(c[0], c[1], 0), RZ(-.1), RY(PI / 2));
    function oct(w, h, k) { return K.fillet([[-w + k, -h], [w - k, -h], [w, -h + k], [w, h - k], [w - k, h], [-w + k, h], [-w, h - k], [-w, -h + k]], 4, 3); }
    function put(g, z, zone, kind) { B.add(g, zone, kind, mul(m, T(0, 0, z))); }
    put(K.ext(K.poly(oct(W, H, 34)), 34, 5, 2), 3, "housing", "plastic"); put(K.ext(K.poly(oct(W - 7, H - 7, 30), [oct(W - 17, H - 17, 25).reverse()]), 6, 1.6, 2), 21, "trim", "plastic");
    put(K.ext(K.poly(oct(W - 17.4, H - 17.4, 25)), 2, .3, 1), 19.6, "reflector", "steel"); put(K.ext(K.poly(oct(W - 18, H - 18, 24.6), [oct(W - 25, H - 25, 21).reverse()]), 1.6, .4, 1), 21.4, "ring", "lamp");
    [-1, 1].forEach(function (s) { put2(s * 29, 0, 7, 7, 3.4); put2(s * 7, 0, 4.6, 10, 2); });
    function put2(x, y, a, b, r) { B.add(K.rbox(a * 2, b * 2, 2, r, .5, 1), "lamp", "lamp", mul(m, T(x, y, 21.6))); }
    put(K.ext(K.poly(oct(W - 17.6, H - 17.6, 25)), 1.4, .3, 1), 24, "lens", "glass");
    [-1, 1].forEach(function (s) { for (var i = -2; i <= 2; i++) B.add(K.rbox(4, 5, 22, 1, .6, 1), "housing", "plastic", mul(m, T(s * (W + 1), i * 9, 2))); [-26, 26].forEach(function (y) { var v = new THREE.Vector3(s * (W - 4), y, 20).applyMatrix4(m); K.bolt(B, v.toArray(), new THREE.Vector3(0, 0, 1).transformDirection(m).toArray(), 4, "hardware"); }); });
    /* foot through the shield, and the lead */
    B.add(K.rbox(50, 30, 16, 3, 1, 1), "bracket", "powder", mul(m, T(0, 0, -20))); hose(B, [[c[0] - 26, c[1] + 4, 0], [c[0] - 44, c[1] - 4, 6], [c[0] - 52, c[1] + 30, 16], [874, 800, 14], [868, 850, 12]], 5, "lead", 22); return B.group();
  });

  /* ---------------------------------------------------------------- tail light: small block on a bracket under the hoop */
  add("taillight", "block", function (ctx) {
    var B = new K.Builder(ctx, "taillight"), c = ctx.P.taillight, m = mul(T(c[0], c[1], 0), RZ(-.34)); B.add(K.rbox(13, 46, 66, 3, 2, 2), "housing", "plastic", mul(m, T(7, 0, 0))); B.add(K.rbox(6, 44, 62, 2.4, 1.6, 2), "lens", "lamp", mul(m, T(-1.5, 0, 0)));
    for (var i = -2; i <= 2; i++) B.add(new THREE.BoxGeometry(1, 30, 1.4), "housing", "plastic", mul(m, T(-4.6, 0, i * 12)));
    B.add(K.rbox(14, 60, 40, 2, 1, 1), "bracket", "powder", mul(m, T(20, 20, 0))); both3(function (s) { rod(B, [-6, 781, 14 * s], [-46, 806, 14 * s], 4, "bracket", "powder", 12); rod(B, [-46, 806, 14 * s], [-46, 806, 58 * s], 4, "bracket", "powder", 12); K.bolt(B, [c[0] + 24, c[1] + 2, 20 * s], [0, 0, s], 5, "bolts"); });
    hose(B, [[-6, 756, 6], [20, 764, 10], [80, 744, 20], [160, 712, 40], [206, 690, 52]], 5, "lead", 24); return B.group();
  });
  add("seat", "bench", function (ctx, p) { return shared("seat", "bench", ctx, Object.assign({ style: "bench", seam: "none", edge: 16 }, p)); });

  /* ---------------------------------------------------------------- fender set and rack the shops sell for this bike */
  add("frontFender", "kit", function (ctx) {
    var B = new K.Builder(ctx, "frontFender"), c = ctx.P.frontAxle, F = forkLocal(ctx); fender(B, c, 64, 156, function (u) { return 302 + 26 * Math.pow(Math.max(0, (u - .86) / .14), 1.7); }, 60, 30, "fender", 56);
    var a = 108 * PI / 180, q = new THREE.Vector3(F.off + 24, F.axle.y + 322, 0).applyMatrix4(F.M); [-12, 12].forEach(function (z) { rod(B, [c[0] + 300 * Math.cos(a), c[1] + 300 * Math.sin(a), z], [q.x, q.y, z], 4, "stays", "steel", 12); K.bolt(B, [c[0] + 302 * Math.cos(a + .04), c[1] + 302 * Math.sin(a + .04), z], [Math.cos(a), Math.sin(a), 0], 5, "hardware"); }); return B.group();
  });
  add("rearFender", "kit", function (ctx) {
    var B = new K.Builder(ctx, "rearFender"), c = ctx.P.rearAxle; fender(B, c, 34, 152, function (u) { return 303 + 26 * Math.pow(Math.max(0, (u - .9) / .1), 1.7); }, 57, 28, "fender", 70);
    var a = 57 * PI / 180, p = [303 * Math.cos(a), 283 + 303 * Math.sin(a)]; [-14, 14].forEach(function (z) { rod(B, [p[0], p[1] - 2, z], [181, 566, z], 4, "stays", "steel", 12); K.bolt(B, [303 * Math.cos(a + .05), 283 + 303 * Math.sin(a + .05), z], [Math.cos(a), Math.sin(a), 0], 5, "bolts"); });
    both3(function (s) { B.add(K.cable([[-22, 318, 101.5 * s], [-60, 380, 92 * s], [-110, 470, 74 * s], [-140, 540, 57 * s]], 5, 18, 8), "stays", "steel"); K.bolt(B, [-22, 318, 101 * s], [0, 0, s], 5, "bolts"); }); return B.group();
  });
  add("rearRack", "small", function (ctx) {
    /* 16.4 x 9.7 x 5.7 in deck from the listing, bolted to the four outer rail bolts */
    var B = new K.Builder(ctx, "rearRack"), y = 878, x0 = -232, x1 = 30, w = 116; void ctx;
    B.add(K.cable([[x1, y - 8, w - 10], [0, y, w], [x0 + 40, y, w], [x0, y, w - 30], [x0, y, -w + 30], [x0 + 40, y, -w], [0, y, -w], [x1, y - 8, -w + 10]], 14, 70, 12), "rack", "powder"); [-150, -80, -10].forEach(function (x) { rod(B, [x, y, -w + 2], [x, y, w - 2], 6, "rack", "powder", 16); });
    both3(function (s) { rod(B, [-10, y, w * s], [10, 783, 86 * s], 6, "rack", "powder", 16); rod(B, [-120, y, w * s], [-40, 806, 84 * s], 6, "rack", "powder", 16); K.bolt(B, [10, 783, 91 * s], [0, 0, s], 6, "bolts"); }); return B.group();
  });
})();
