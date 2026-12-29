/* Ridstar Q20: shapes only this bike has. Millimetres, rear axle at x 0, ground at y 0, +z = rider's right.
   Pedal e-bike with a hub motor in the back wheel: open round-tube frame with a D loop each side, white perforated side panels,
   long battery on the down tube, bench seat, wide silver fork tubes, round mesh lamp, cranks, cassette and derailleur.
   Every name starts with "ridstar-q20:". Nothing global besides BikeParts.add. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["ridstar-q20"] = window.BIKE_DATA["ridstar-q20"] || {};
(function () {
  "use strict";
  var ID = "ridstar-q20:", PI = Math.PI, K = window.BikeKitPB, M4 = THREE.Matrix4, mul = K.mul, T = K.T, RX = K.RX, RY = K.RY, RZ = K.RZ, lerp = K.lerp || function (a, b, t) { return a + (b - a) * t; };
  var ZL = new M4().makeScale(1, 1, -1), CZ = 68, PITCH = 12.7, COGS = [28, 24, 22, 20, 18, 16, 14], GAP = 4.2, GP = [38, 206], TP = [82, 150];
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

  /* ---------------------------------------------------------------- frame */
  add("frame", "loops", function (ctx) {
    var g = ctx.group(), H = ctx.head, L = ctx.S.headTubeLen, Z = { zone: "frame" };
    function tb(pts, dia, o) { g.add(ctx.tube(pts, dia, Object.assign({ zone: "frame", spline: true, step: ctx.light ? 26 : 12, segs: ctx.light ? 11 : 18 }, o))); }
    function weld(p, dir, dia, n) { g.add(ctx.weld(p, dir, dia, { zone: "frame", r: 1.8, normal: n })); }
    g.add(ctx.lathe([[16, 0], [24, 0], [25, 1], [25, 13], [22.6, 16], [22.6, L - 16], [25, L - 13], [25, L - 1], [24, L], [16, L]], { zone: "frame", axis: H.dir, at: H.origin, closed: true, segs: 40 }));
    [[-5, 0], [L, L + 5]].forEach(function (q) { g.add(ctx.lathe([[14, q[0]], [22, q[0]], [22, q[1]], [14, q[1]]], { zone: "bare", kind: "steel", axis: H.dir, at: H.origin, closed: true, segs: 36 })); });
    var D = tubeOf(ctx, "downTube"), loop = tubeOf(ctx, "topRailLoop"), dg = tubeOf(ctx, "diagonal"), rail = tubeOf(ctx, "seatRail"), st = tubeOf(ctx, "seatStay"), bb = ctx.P.bottomBracket, pv = ctx.P.swingPivot;
    g.add(ctx.tube([D.pts[0], D.pts[D.pts.length - 1]], 42, { zone: "frame", rect: [42, 50, 6], up: [-.7, .7, 0] }));
    both3(function (s) {
      tb(flip(loop.pts, s), 25); tb(flip(dg.pts, s), 25, { spline: false }); tb(flip(st.pts, s), 22);
      weld([521, 744, 76 * s], [-.65, -.75, 0], 25, [0, 1, 0]); weld([359, 560, 78 * s], [.66, .75, 0], 25, [.6, -.8, 0]);
      weld([322, 557, 78 * s], [-.83, .55, 0], 22); weld([54, 819, 88 * s], [.55, -.83, 0], 22, [.8, .6, 0]); weld([257, 706, 80 * s], [-.88, .47, 0], 25);
      weld([893, 790, 25 * s], [1, 0, -.2 * s], 25); weld([486, 352, 32 * s], [.6, -.8, 0], 25);
    });
    var r = rail.pts.slice(0, -1); tb(r.concat(flip(r, -1).reverse()), 25);
    /* crank shell, pivot tube just behind it and the plates that tie them */
    g.add(ctx.lathe([[17, -37], [21.6, -37], [22.4, -36], [22.4, 36], [21.6, 37], [17, 37]], { zone: "frame", at: [bb[0], bb[1], 0], closed: true, segs: 40 }));
    g.add(ctx.lathe([[8, -27], [16, -27], [16, 27], [8, 27]], { zone: "frame", at: [pv[0], pv[1], 0], closed: true, segs: 32 }));
    both3(function (s) { g.add(ctx.plate(K.fillet([[430, 292], [447, 288], [503, 284], [503, 328], [447, 324], [430, 320]], 10, 4), 6, { zone: "frame", z: 23 * s, bevel: 1, holes: [{ at: [pv[0], pv[1]], r: 8 }] })); });
    /* cross tubes, and the ears that hold the top of the shock */
    [[374, 758, 78, 18], [178, 746, 84, 16], [560, 757, 76, 16]].forEach(function (c) { g.add(ctx.cyl([c[0], c[1], -c[2]], [c[0], c[1], c[2]], c[3], { zone: "frame", segs: 18 })); both3(function (s) { weld([c[0], c[1], (c[2] - 11.5) * s], [0, 0, s], c[3]); }); });
    var t = ctx.P.shockTop; both3(function (s) { g.add(ctx.plate(K.fillet([[t[0] - 12, t[1] - 4], [t[0], t[1] - 13], [t[0] + 13, t[1] - 6], [386, 752], [382, 768], [366, 768]], 7, 4), 5, { zone: "frame", z: 20 * s, bevel: .8, holes: [{ at: [t[0], t[1]], r: 5.2 }] })); });
    /* threaded rail on the down tube for the battery */
    var a = [608, 448], b = [764, 623], u = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(u[0], u[1]), an = Math.atan2(u[1], u[0]); g.add(ctx.box([l, 9, 30], { zone: "frame", at: [(a[0] + b[0]) / 2 - Math.sin(an) * 0, (a[1] + b[1]) / 2, 0], rot: [0, 0, an], r: 1.5 }));
    void Z; return g;
  });

  /* ---------------------------------------------------------------- swingarm: straight lower tube, thin curved hoop, thick strut, axle plate with holes */
  add("swingarm", "triangle", function (ctx) {
    var g = ctx.group(), pv = ctx.P.swingPivot, ax = ctx.P.rearAxle, st = tubeOf(ctx, "arm"), hp = tubeOf(ctx, "uprightHoop"), sr = tubeOf(ctx, "strut"), sb = ctx.P.shockBottom, br = tubeOf(ctx, "strutBridge").pts[1];
    function tb(pts, dia, o) { g.add(ctx.tube(pts, dia, Object.assign({ zone: "arm", spline: true, step: ctx.light ? 26 : 12, segs: ctx.light ? 11 : 18 }, o))); }
    both3(function (s) {
      tb(flip(st.pts.slice(0, -1), s), 27); tb(flip(hp.pts, s), 18); tb(flip(sr.pts, s), function (t) { return 20 + 12 * Math.pow(Math.sin(PI * Math.max(0, Math.min(1, t))), .7); });
      g.add(ctx.lathe([[8, 28], [19.4, 28], [20, 28.6], [20, 55], [19.4, 55.6], [8, 55.6]], { zone: "arm", at: [pv[0], pv[1], 0], axis: [0, 0, s], closed: true, segs: 36 }));
      g.add(ctx.weld([330, 316, hp.pts[0][2] * s], [0, 1, 0], 18, { zone: "arm", r: 1.7 })); g.add(ctx.weld([br[0] - 6, br[1] - 2, (br[2] - 10) * s], [0, 0, s], 24, { zone: "arm", r: 1.7 }));
      var O = K.fillet([[66, 304], [50, 330], [34, 362], [6, 366], [-22, 340], [-34, 312], [-30, 272], [0, 262], [36, 268], [66, 276]], 9, 4);
      g.add(ctx.plate(O, 8, { zone: "arm", z: 96 * s, bevel: 1.2, holes: [{ at: [ax[0], ax[1]], r: 6.6 }, { at: [12, 336], r: 8 }, { at: [34, 316], r: 6 }] }));
    });
    g.add(ctx.cyl([br[0], br[1], -br[2]], br, 24, { zone: "arm", segs: 24 }));
    /* bridge ahead of the tyre and the lugs for the shock */
    g.add(ctx.cyl([360, 303, -52], [360, 303, 52], 20, { zone: "arm", segs: 22 }));
    both3(function (s) { g.add(ctx.plate(K.fillet([[210, 538], [226, 538], [sb[0] + 10, sb[1] - 10], [sb[0] + 12, sb[1] + 6], [sb[0], sb[1] + 13], [214, 562]], 7, 4), 5, { zone: "arm", z: 20 * s, bevel: .8, holes: [{ at: [sb[0], sb[1]], r: 5.2 }] })); });
    /* pivot bolt */
    g.add(ctx.cyl([pv[0], pv[1], -56], [pv[0], pv[1], 56], 15, { zone: "bare", kind: "steel", segs: 20 })); return g;
  });

  /* ---------------------------------------------------------------- shock: fat plain cylinder, bronze shaft, no spring to be seen */
  add("shock", "air", function (ctx) {
    var B = new K.Builder(ctx, "shock"), a = ctx.P.shockBottom, b = ctx.P.shockTop, L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = K.along(a, [b[0] - a[0], b[1] - a[1], 0]), R = ctx.S.shockBodyDia / 2, r = ctx.S.shockShaftDia / 2;
    B.add(K.lathe([[0, 9], [r - 2, 9], [r, 11], [r, L * .42]], 28), "shaft", "alloy", m); B.add(K.lathe([[r, 14], [17, 14], [18, 15], [18, 21], [16, 23], [r, 23]], 30), "body", "alloy", m);
    B.add(K.lathe([[r, L * .36], [R - 4, L * .36], [R - 1, L * .36 + 3], [R - 1, L * .36 + 12], [R - 2.4, L * .36 + 13], [R - 2.4, L * .36 + 15], [R, L * .36 + 16], [R, L - 34], [R - 1, L - 32], [R - 6, L - 24], [12, L - 10], [0, L - 10]], 40), "body", "alloy", m);
    B.add(K.ring(R + .7, R - 1, 7, .8, 40), "collar", "alloy", mul(m, T(0, L - 44, 0))); B.add(K.cyl(3.6, 9, .8, 12), "collar", "alloy", mul(m, T(R + 2, L - 54, 0), RZ(PI / 2)));
    [a, b].forEach(function (q) { B.add(K.ring(12.5, 5.2, 33, 1, 28), "body", "alloy", mul(T(q[0], q[1], 0), RX(PI / 2))); rod(B, [q[0], q[1], -25], [q[0], q[1], 25], 5, "bare", "steel"); both3(function (s) { K.bolt(B, [q[0], q[1], 22.6 * s], [0, 0, s], 8, "bare"); }); });
    return B.group();
  });

  /* ---------------------------------------------------------------- white sheets full of round holes */
  add("sidePanels", "dots", function (ctx) {
    var B = new K.Builder(ctx, "sidePanels"), P = K.fillet(K.ccw([[506, 745], [361, 755], [330, 745], [301, 719], [289, 689], [294, 650], [312, 612], [347, 577]]), 12, 5), N = P.length, step = 11, holes = [], n = K.detail < 1 ? 5 : 8, x, y, i;
    function deep(x, y) { var d = 1e9, ins = false; for (var i = 0, j = N - 1; i < N; j = i++) { var a = P[i], b = P[j], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)); if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins; } return ins ? d : -1; }
    for (x = 290; x < 510; x += step) for (y = 578; y < 758; y += step) if (deep(x, y) > 9.5) holes.push(circle(x, y, 3.3, n).reverse());
    flat(B, P, 73.6, 76, "side", "powder", { r: 0, b: 0, holes: holes });
    /* tabs behind the sheet onto the tubes, with screws */
    [[472, 748], [345, 748], [300, 672], [352, 592], [436, 664]].forEach(function (q) { both3(function (s) { rod(B, [q[0], q[1], 68 * s], [q[0], q[1], 73.8 * s], 5, "clips", "black", 14); K.bolt(B, [q[0], q[1], 76 * s], [0, 0, s], 4, "bolts"); }); }); void i;
    return B.group();
  });

  /* ---------------------------------------------------------------- battery, controller, wiring, charge socket */
  add("battery", "slab", function (ctx) {
    var B = new K.Builder(ctx, "battery"), O = [[800, 657], [796, 677], [774, 688], [658, 686], [492, 520], [488, 496], [502, 450], [521, 428], [562, 406]], u = [.69, .724];
    flat(B, O, -48, 48, "case", "plastic", { r: 9, b: 7, one: true });
    /* raised face on each side with a split line round it */
    flat(B, [[782, 657], [779, 668], [766, 675], [664, 673], [505, 514], [502, 497], [514, 457], [529, 441], [558, 424]], 47.4, 50, "case", "plastic", { r: 9, b: 1.4 });
    [[522, 502, 594, 430], [700, 676, 742, 604]].forEach(function (q) { var l = Math.hypot(q[2] - q[0], q[3] - q[1]); B.both(K.rbox(l, 2.4, 1.2, .6, .2, 1), "ends", "plastic", mul(T((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 50), RZ(Math.atan2(q[3] - q[1], q[2] - q[0])))); });
    /* key lock, front upper corner, left; power button beside it */
    var k = [748, 656, -50]; B.add(K.lathe([[0, 0], [12, 0], [12, 2.4], [10.4, 3.6], [8.4, 3.6], [8, 2.6], [0, 2.6]], 30), "latch", "steel", K.along(k, [0, 0, -1])); B.add(K.rbox(2, 9, .8, .4, .2, 1), "ends", "black", T(k[0], k[1], -52.8));
    /* carrying handle on the upper face */
    var h = function (t, o) { return [492 + u[0] * t - .7 * o, 520 + u[1] * t + .7 * o, 0]; }; hose(B, [h(74, -3), h(78, 9), h(92, 13), h(140, 13), h(154, 9), h(158, -3)], 10, "handle", 26);
    /* four-bar charge gauge on the right */
    B.add(K.rbox(34, 9, 1.4, 2, .4, 1), "ends", "plastic", mul(T(716, 652, 50.4), RZ(0))); for (var i = 0; i < 4; i++) B.add(new THREE.BoxGeometry(5, 4, .6), "gauge", "lamp", T(705 + i * 7.4, 652, 51.2));
    /* foot that slides on the rail of the down tube */
    var an = Math.atan2(176, 156); B.add(K.rbox(206, 9, 46, 2, 1, 1), "ends", "plastic", mul(T(679 - .75 * 9, 540 + .66 * 7, 0), RZ(an))); return B.group();
  });
  add("controller", "box", function (ctx) {
    var B = new K.Builder(ctx, "controller"), O = pan(ctx, "controllerBox"); flat(B, O, -44, 44, "case", "alloy", { r: 7, b: 2.4, one: true });
    var u = [.86, -.51]; for (var i = -2; i <= 2; i++) B.add(K.rbox(112, 3, 5, 1, .6, 1), "case", "alloy", mul(T(160 + .51 * -31, 729 - .86 * 31, i * 15), RZ(-.535)));
    both3(function (s) { [[118, 760], [206, 706]].forEach(function (q) { B.add(K.rbox(18, 14, 36, 2, 1, 1), "bracket", "powder", T(q[0], q[1] - 2, 60 * s)); K.bolt(B, [q[0], q[1] - 9, 60 * s], [0, -1, 0], 5, "bolts"); }); });
    [-24, 0, 24].forEach(function (z) { B.add(K.rbox(14, 12, 15, 3, 1, 1), "plugs", "plastic", mul(T(230, 696, z), RZ(-.5))); }); void u; return B.group();
  });
  add("wiring", "loom", function (ctx) {
    var B = new K.Builder(ctx, "wiring"), L = tubeOf(ctx, "arm").pts;
    /* motor cable: out of the axle on the left, along the arm, up the hoop to the controller */
    hose(B, [[2, 285, -116], [16, 276, -120], [46, 268, -112], [90, 272, -104], [200, 276, -93], [300, 288, -88], [322, 330, -98], [318, 396, -98], [298, 452, -92], [262, 520, -84], [240, 566, -68], [246, 620, -56], [252, 668, -40], [238, 692, -24]], 8, "power", 60);
    /* battery lead, inside the loops */
    hose(B, [[500, 505, 0], [474, 520, 6], [440, 610, 30], [420, 690, 40], [392, 716, 40], [330, 712, 36], [270, 694, 14], [238, 692, 0]], 8, "loom", 44);
    /* loom from the controller along the left loop to the steering head */
    hose(B, [[238, 696, 24], [262, 700, 44], [300, 732, 60], [352, 748, 62], [470, 744, 62], [590, 738, 58], [690, 740, 44], [800, 766, 26], [858, 764, 36], [900, 786, 34], [905, 830, 30]], 7, "loom", 60);
    [[322, 330, -98], [298, 452, -92], [200, 276, -93]].forEach(function (q) { B.add(K.ring(6.6, 4.4, 5, .6, 14), "clips", "plastic", K.along(q, q[0] === 200 ? [1, .1, 0] : [-.1, 1, 0])); }); void L; return B.group();
  });
  add("chargePort", "socket", function (ctx) {
    var B = new K.Builder(ctx, "chargePort"), m = K.along([540, 462, 50], [0, 0, 1]); B.add(K.lathe([[0, 0], [12, 0], [12, 2.6], [10.6, 4], [0, 4]], 28), "plate", "plastic", m); B.add(K.lathe([[0, 4], [9.6, 4], [10, 5], [10, 8], [8.6, 9.4], [0, 9.4]], 26), "cap", "rubber", m); B.add(K.rbox(7, 13, 2.6, 3, .8, 1), "cap", "rubber", T(540, 476, 52.4)); return B.group();
  });

  /* ---------------------------------------------------------------- pedal drive */
  function toothed(z, ph) { var R = pr(z), O = [], n = K.detail < 1 ? 4 : 6, st = 2 * PI / z, prof = n === 4 ? [[-.5, -3.6], [-.2, .5], [-.07, 4], [.07, 4], [.2, .5]] : [[-.5, -3.9], [-.36, -3], [-.22, .3], [-.07, 4], [.07, 4], [.22, .3], [.36, -3]]; for (var k = 0; k < z; k++) prof.forEach(function (q) { var a = (ph || 0) + (k + .5 + q[0]) * st; O.push([(R + q[1]) * Math.cos(a), (R + q[1]) * Math.sin(a)]); }); return O; }
  /* chain path: top run, ring, back to the tension pulley, up in front of the guide pulley, round the cog */
  function path(ctx) {
    var b = ctx.P.bottomBracket, a = ctx.P.rearAxle, C = [[b[0], b[1], pr(48), -1], [TP[0], TP[1], pr(11), -1], [GP[0], GP[1], pr(11), 1], [a[0], a[1], pr(20), -1]], S = [], i;
    var tn = C.map(function (c, i) { var d = C[(i + 1) % 4], dx = d[0] - c[0], dy = d[1] - c[1], th = Math.atan2(dy, dx) - Math.asin((d[3] * d[2] - c[3] * c[2]) / Math.hypot(dx, dy)), L = [-Math.sin(th), Math.cos(th)]; return { th: th, p: [c[0] - c[3] * c[2] * L[0], c[1] - c[3] * c[2] * L[1]], q: [d[0] - d[3] * d[2] * L[0], d[1] - d[3] * d[2] * L[1]] }; });
    for (i = 0; i < 4; i++) { var c = C[i], in_ = tn[(i + 3) % 4], out = tn[i], a0 = Math.atan2(in_.q[1] - c[1], in_.q[0] - c[0]), a1 = Math.atan2(out.p[1] - c[1], out.p[0] - c[0]), w = c[3] * (a1 - a0); while (w < 0) w += 2 * PI; w = w % (2 * PI); S.push({ c: c, a0: a0, w: w, len: w * c[2] }); S.push({ p: out.p, q: out.q, len: Math.hypot(out.q[0] - out.p[0], out.q[1] - out.p[1]) }); }
    var tot = S.reduce(function (s, q) { return s + q.len; }, 0);
    return { total: tot, starts: S, at: function (s) { s = ((s % tot) + tot) % tot; for (var i = 0; i < S.length && s > S[i].len; i++) s -= S[i].len; var q = S[Math.min(i, S.length - 1)]; if (q.c) { var a = q.a0 + q.c[3] * s / q.c[2]; return [q.c[0] + q.c[2] * Math.cos(a), q.c[1] + q.c[2] * Math.sin(a)]; } var t = s / q.len; return [lerp(q.p[0], q.q[0], t), lerp(q.p[1], q.q[1], t)]; } };
  }
  add("chain", "derailleurRun", function (ctx) {
    var P = path(ctx), N = Math.round(P.total / PITCH / 2) * 2, e = P.total / N, g = ctx.group(), Ms = [[], []], i;
    for (i = 0; i < N; i++) { var a = P.at(i * e), b = P.at((i + 1) * e); Ms[i % 2].push(mul(T((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, CZ), RZ(Math.atan2(b[1] - a[1], b[0] - a[0])))); }
    function plates(z, t) { var h = 6.35, o = [[-h - 3.9, 0], [-h - 2.6, -3], [-h, -4], [0, -3], [h, -4], [h + 2.6, -3], [h + 3.9, 0], [h + 2.6, 3], [h, 4], [0, 3], [-h, 4], [-h - 2.6, 3]], G = []; if (ctx.light) o = [[-h - 3.6, 0], [-h, -4], [h, -4], [h + 3.6, 0], [h, 4], [-h, 4]]; [z, -z].forEach(function (q) { var x = new THREE.ExtrudeGeometry(K.poly(o), { depth: t, bevelEnabled: false }); x.translate(0, 0, q - t / 2); G.push(x.index ? x.toNonIndexed() : x); }); return merge(G); }
    function merge(G) { var p = [], n = []; G.forEach(function (x) { p.push.apply(p, Array.from(x.attributes.position.array)); n.push.apply(n, Array.from(x.attributes.normal.array)); }); return K.raw(p, n); }
    var roll = merge([-6.35, 6.35].map(function (x) { var c = K.lathe([[3.8, -1.7], [3.8, 1.7]], ctx.light ? 5 : 9); c.applyMatrix4(mul(T(x, 0, 0), RX(PI / 2))); return c; }));
    g.add(ctx.instances(plates(2.9, .7), Ms[0], { zone: "outer", kind: "steel" })); g.add(ctx.instances(plates(2.05, .7), Ms[1], { zone: "inner", kind: "steel" })); g.add(ctx.instances(roll, Ms[1], { zone: "rollers", kind: "steel" }));
    return g;
  });
  add("driveSprocket", "ring", function (ctx) {
    var B = new K.Builder(ctx, "driveSprocket"), b = ctx.P.bottomBracket, h = [], i, n = 5, st = 2 * PI / n;
    /* chainring with five open spokes */
    for (i = 0; i < n; i++) { var a = i * st + .3, w = [], k; for (k = 0; k <= 8; k++) { var t = lerp(.16, st - .16, k / 8); w.push([80 * Math.cos(a + t), 80 * Math.sin(a + t)]); } for (k = 5; k >= 0; k--) { t = lerp(.36, st - .36, k / 5); w.push([30 * Math.cos(a + t), 30 * Math.sin(a + t)]); } h.push(K.fillet(w, 5, 2).reverse()); }
    B.add(K.ext(K.poly(toothed(48), h.concat([circle(0, 0, 11, 24).reverse()])), 2.6, 0, 1), "sprocket", "steel", T(b[0], b[1], CZ));
    B.add(K.ring(86, 82, 1.6, .5, 64), "sprocket", "steel", mul(T(b[0], b[1], CZ + 1.6), RX(PI / 2)));
    for (i = 0; i < n; i++) { a = i * st + .3; K.bolt(B, [b[0] + 72 * Math.cos(a), b[1] + 72 * Math.sin(a), CZ + 1.3], [0, 0, 1], 5, "bolts", false); }
    return B.group();
  });
  add("rearSprocket", "cassette", function (ctx) {
    var B = new K.Builder(ctx, "rearSprocket"), a = ctx.P.rearAxle;
    COGS.forEach(function (z, i) { var r = pr(z), zz = CZ + (i - 3) * GAP, h = [circle(0, 0, 17, 22).reverse()]; if (z > 21 && !ctx.light) for (var k = 0; k < 6; k++) h.push(circle((r * .5 + 11) * Math.cos(k * PI / 3 + i * .3), (r * .5 + 11) * Math.sin(k * PI / 3 + i * .3), r * .5 - 13, 10).reverse()); B.add(K.ext(K.poly(toothed(z), h), 1.8, 0, 1), "sprocket", "steel", T(a[0], a[1], zz)); });
    B.add(K.lathe([[9, -13.6], [19, -13.6], [19, 13.6], [9, 13.6]], 30), "carrier", "steel", mul(T(a[0], a[1], CZ), RX(PI / 2)));
    B.add(K.lathe([[9, 0], [20, 0], [20, 2], [18.6, 3], [14, 3], [13, 1.6], [9, 1.6]], 30), "bolts", "steel", mul(T(a[0], a[1], CZ + 13.6), RX(PI / 2))); return B.group();
  });
  add("derailleur", "long", function (ctx) {
    var B = new K.Builder(ctx, "derailleur"), a = ctx.P.rearAxle, an = Math.atan2(TP[1] - GP[1], TP[0] - GP[0]), L = Math.hypot(TP[0] - GP[0], TP[1] - GP[1]), i;
    [GP, TP].forEach(function (q) { B.add(K.ext(K.poly(toothed(11), [circle(0, 0, 4, 12).reverse()].concat([0, 1, 2, 3, 4].map(function (k) { return circle(11 * Math.cos(k * 1.2566), 11 * Math.sin(k * 1.2566), 3.4, 8).reverse(); }))), 3, 0, 1), "pulleys", "plastic", T(q[0], q[1], CZ)); rod(B, [q[0], q[1], CZ - 7.6], [q[0], q[1], CZ + 7.6], 4, "bolts", "steel", 14); K.bolt(B, [q[0], q[1], CZ + 6.8], [0, 0, 1], 5, "bolts", false); });
    /* cage: a long plate each side of the pulleys with a slot in it */
    var cage = function (w) { var o = [], k; for (k = 0; k <= 8; k++) { var t = PI / 2 + k / 8 * PI; o.push([w * Math.cos(t), w * Math.sin(t)]); } for (k = 0; k <= 8; k++) { t = -PI / 2 + k / 8 * PI; o.push([L + w * Math.cos(t), w * Math.sin(t)]); } return o; };
    [-5.8, 5.8].forEach(function (z, k) { B.add(K.ext(K.poly(cage(k ? 11 : 9), [K.fillet([[16, -4], [16, 4], [L - 16, 4], [L - 16, -4]], 3.8, 3)]), 1.8, .4, 1), "cage", "alloy", mul(T(GP[0], GP[1], CZ + z), RZ(an))); });
    /* hanger on the axle plate, top knuckle, two parallel links, lower knuckle */
    flat(B, [[-6, 280], [-10, 262], [2, 238], [18, 236], [22, 250], [12, 268], [10, 282]], 100.2, 105, "body", "alloy", { r: 7, one: true });
    var kn = [11, 246]; B.add(K.cyl(12, 26, 1.6, 26), "body", "alloy", mul(T(kn[0], kn[1], 91), RX(PI / 2))); K.bolt(B, [kn[0], kn[1], 105], [0, 0, 1], 8, "bolts");
    B.add(K.rbox(30, 17, 20, 5, 2, 2), "body", "alloy", mul(T(24, 232, 90), RZ(-.9)));
    [[-5, 0], [5, 0]].forEach(function (o) { var p = K.V3([27 + o[0], 228 + o[0] * .6, 88]), q = K.V3([40 + o[0], 210 + o[0] * .6, 82]), v = q.clone().sub(p); B.add(K.rbox(v.length() + 10, 8, 5, 2, .8, 1), "body", "alloy", mul(T((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2), RZ(Math.atan2(v.y, v.x)))); });
    B.add(K.cyl(13, 13, 1.6, 26), "body", "alloy", mul(T(GP[0], GP[1], CZ + 14), RX(PI / 2)));
    /* gear cable: under the arm and up the down tube to the steering head */
    hose(B, [[8, 226, 94], [30, 236, 110], [74, 262, 112], [200, 270, 91], [300, 280, 83], [380, 284, 60], [440, 276, 42], [480, 274, 30], [530, 296, 30], [580, 356, 30], [690, 478, 30], [800, 602, 30], [880, 690, 32], [902, 736, 36], [905, 790, 34], [908, 850, 34]], 4.6, "cable", 90);
    [[80, 262.4, 111], [200, 270, 91], [580, 356, 30], [690, 478, 30], [800, 602, 30]].forEach(function (q, k) { B.add(K.ring(4, 2.4, 6, .5, 12), "clips", "plastic", K.along(q, k < 2 ? [1, .06, -.15] : [.67, .74, 0])); }); void a; void i;
    return B.group();
  });
  add("cranks", "arms", function (ctx) {
    var B = new K.Builder(ctx, "cranks"), b = ctx.P.bottomBracket;
    B.add(K.cyl(9, 184, 1, 22), "axle", "steel", mul(T(b[0], b[1], 0), RX(PI / 2)));
    [[1, ctx.P.pedalR], [-1, ctx.P.pedalL]].forEach(function (q) {
      var s = q[0], e = q[1], d = [e[0] - b[0], e[1] - b[1]], l = Math.hypot(d[0], d[1]), n = K.sg(14, 8), P = [], I = [], i, j, m = 12, an = Math.atan2(d[1], d[0]);
      /* arm: oval section, leans outward from the shaft to the pedal */
      for (i = 0; i <= n; i++) { var t = i / n, w = lerp(15, 11.5, t) - 2.5 * Math.sin(PI * t), z = lerp(81, 103, sm(.12, .72, t)); for (j = 0; j < m; j++) { var a = j / m * 2 * PI, c = Math.cos(a), v = Math.sin(a); P.push(l * t, Math.sign(c) * Math.pow(Math.abs(c), .55) * w, z + Math.sign(v) * Math.pow(Math.abs(v), .55) * 6); } }
      for (i = 0; i < n; i++) for (j = 0; j < m; j++) { var k = (j + 1) % m, A = i * m + j, C = A + m; I.push(A, C, i * m + k, C, C - j + k, i * m + k); }
      var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals();
      var M = mul(T(b[0], b[1], 0), RZ(an)); if (s < 0) M = mul(T(b[0], b[1], 0), ZL, RZ(an)); B.add(g, "arm", "alloy", M);
      B.add(K.cyl(18, 15, 1.6, 30), "arm", "alloy", mul(T(b[0], b[1], s * 81.5), RX(PI / 2))); B.add(K.cyl(13.5, 13, 1.4, 28), "arm", "alloy", mul(T(e[0], e[1], s * 103), RX(PI / 2)));
      B.add(K.lathe([[0, 0], [11, 0], [11, 1.6], [9, 3], [0, 3]], 26), "caps", "plastic", K.along([b[0], b[1], s * 89], [0, 0, s]));
    });
    /* carrier between the right arm and the ring */
    B.add(K.lathe([[10, CZ + 1.4], [26, CZ + 1.4], [26, CZ + 4], [19, CZ + 7.5], [10, CZ + 7.5]], 34), "arm", "alloy", mul(T(b[0], b[1], 0), RX(PI / 2))); return B.group();
  });
  add("pedals", "flat", function (ctx) {
    var B = new K.Builder(ctx, "pedals");
    [[1, ctx.P.pedalR], [-1, ctx.P.pedalL]].forEach(function (q) {
      var s = q[0], e = q[1], M = T(e[0], e[1], s * 158), W = 82, L = 92, x;
      rod(B, [e[0], e[1], s * 97], [e[0], e[1], s * 196], 5, "axle", "steel", 16); B.add(K.cyl(9, 84, 1.2, 20), "body", "plastic", mul(M, RX(PI / 2)));
      /* open cage: two end rails, two long rails and cross ribs */
      [-1, 1].forEach(function (k) { B.add(K.rbox(L, 17, 9, 4, 1.4, 1), "body", "plastic", mul(M, T(0, 0, k * (W / 2 - 4.5)))); B.add(K.rbox(9, 21, W, 3, 1.4, 1), "body", "plastic", mul(M, T(k * (L / 2 - 4), 0, 0))); B.add(K.rbox(5, 13, W - 8, 1.6, .8, 1), "body", "plastic", mul(M, T(k * 24, 0, 0)));
        /* yellow reflector front and back */
        B.add(K.rbox(3, 11, 42, 1.2, .6, 1), "reflector", "glass", mul(M, T(k * (L / 2 + 1.4), 0, 0))); });
      B.add(K.rbox(L - 8, 5, 12, 1.6, .8, 1), "body", "plastic", M); for (x = -3; x <= 3; x++) [-1, 1].forEach(function (k) { [-1, 1].forEach(function (v) { B.add(new THREE.BoxGeometry(4, 3, 5), "body", "plastic", mul(M, T(k * (L / 2 - 4), v * 11, x * 11))); }); });
    });
    return B.group();
  });

  /* ---------------------------------------------------------------- stand under the left arm: the leg is a guess */
  add("kickstand", "side", function (ctx) {
    var B = new K.Builder(ctx, "kickstand"), a = ctx.P.kickstandPivot, f = ctx.P.kickstandFoot; flat(B, [[128, 300], [172, 304], [172, 262], [160, 244], [140, 244], [128, 262]], -72, -68, "stand", "powder", { r: 6, one: true });
    B.add(K.rbox(40, 6, 26, 2, 1, 1), "stand", "powder", T(150, 274.6, -84)); B.add(K.rbox(26, 24, 26, 5, 2, 1), "stand", "powder", T(a[0], a[1] + 6, -84)); K.bolt(B, [a[0], a[1] + 4, -97], [0, 0, -1], 8, "bolts");
    B.add(K.cable([[a[0], a[1] + 2, -88], [a[0] - 8, a[1] - 40, -104], [f[0] + 10, 70, f[2] + 36], [f[0], 14, f[2]]], 15, 24, 14), "stand", "powder"); B.add(K.cyl(17, 9, 2, 26), "foot", "rubber", T(f[0], 4.6, f[2])); rod(B, [f[0], 6, f[2]], [f[0] + 2, 24, f[2] + 4], 9, "foot", "rubber"); return B.group();
  });

  /* ---------------------------------------------------------------- front end */
  function forkLocal(ctx) { return window.BikeFront.frameOf(ctx.geo); }
  var UPZ = new M4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0));
  add("fork", "wide", function (ctx, p) {
    var F = forkLocal(ctx), sl = ctx.S.forkLowerLen - 10, G = shared("fork", "conventional", ctx, Object.assign({}, p, { sliderLen: sl })), B = new K.Builder(ctx, "forkArch"), y0 = F.axle.y + sl - 62, top = F.axle.y + 346, pts = [], i, n = 28;
    /* wide arch over the tyre, bolted to the top of both lower legs */
    var out = [], inn = []; for (i = 0; i <= n; i++) { var t = i / n * PI, c = Math.cos(t), s = Math.sin(t), q = Math.pow(Math.abs(c), .5) * Math.sign(c), v = Math.pow(s, .55); out.push([q * 92, y0 + 10 + v * (top - y0 - 10)]); inn.push([q * 73, y0 - 6 + v * (top - 17 - y0 + 6)]); }
    B.add(K.ext(K.poly(K.ccw(out.concat(inn.reverse()))), 18, 3, 2), "lower", "alloy", mul(F.M, T(F.off + 19, 0, 0), RY(-PI / 2)));
    both3(function (s) { B.add(K.rbox(20, 36, 30, 4, 2, 1), "lower", "alloy", mul(F.M, T(F.off + 16, y0 + 8, s * 84))); [-9, 11].forEach(function (d) { K.bolt(B, new THREE.Vector3(F.off + 28, y0 + d + 2, s * 86).applyMatrix4(F.M).toArray(), new THREE.Vector3(1, 0, 0).transformDirection(F.M).toArray(), 6, "hardware"); }); }); void pts;
    return join(G, B.group());
  });
  /* top clamp, lamp bracket and the lower clamp with holes in it */
  add("tripleClamps", "plates", function (ctx) {
    var F = forkLocal(ctx), B = new K.Builder(ctx, "tripleClamps"), o = F.off, hs = F.half, R = F.R;
    function P(pts, y, h, zone, holes, r) { B.add(K.ext(K.poly(K.fillet(K.ccw(pts), r || 12, 4), holes), h, 1.6, 2), zone, "alloy", mul(F.M, T(0, y + h / 2, 0), UPZ)); }
    function sym(h) { return h.concat(h.slice().reverse().map(function (q) { return [-q[0], q[1]]; })); }
    var bore = [circle(hs, o, R + .1, 32).reverse(), circle(-hs, o, R + .1, 32).reverse()], big = sym([[24, -26], [60, 2], [hs + 12, o - 32], [hs + 31, o - 12], [hs + 31, o + 14], [hs + 12, o + 32], [hs - 26, o + 27], [22, o + 18]]);
    P(big, F.lowTop - 25, 24, "clamps", bore.concat([circle(38, 22, 8, 18).reverse(), circle(-38, 22, 8, 18).reverse(), circle(0, 34, 9, 18).reverse()])); P(big, F.upBot, 20, "clamps", bore);
    /* middle bracket: a flat bar with a collar round each tube, ahead of the steering head */
    var ym = 128, r = ctx.S.forkStanchionDia / 2; both3(function (s) { B.add(K.ring(r + 7, r, 24, 1.2, 32), "clamps", "alloy", mul(F.M, T(o, ym, s * hs))); });
    P(sym([[hs - 21, o - 7], [hs - 18, o + 11], [36, o + 16], [30, o + 16]]).concat([]), ym - 5, 10, "clamps", [circle(48, o + 3, 5, 14).reverse(), circle(-48, o + 3, 5, 14).reverse()], 4);
    B.add(K.cyl(12, F.L + 52, 0, 22), "stem", "steel", mul(F.M, T(0, F.L / 2 - 4, 0)));
    both3(function (s) { [F.lowTop - 13, F.upBot + 10].forEach(function (y) { K.bolt(B, new THREE.Vector3(o - 20, y, s * (hs + 26)).applyMatrix4(F.M).toArray(), new THREE.Vector3(-1, 0, 0).transformDirection(F.M).toArray(), 6, "hardware"); }); }); return B.group();
  });
  /* tall post on the top clamp, short stem forward to the bar */
  add("risers", "post", function (ctx) {
    var F = forkLocal(ctx), B = new K.Builder(ctx, "risers"), y = F.upBot + F.upH, b = F.bar, rb = ctx.S.barDia / 2, st = F.loc(ctx.P.stemTop), h = st.y - y;
    B.add(K.lathe([[0, 0], [23, 0], [23, 6], [19, 12], [17, 16], [17, h - 26], [21, h - 24], [21, h + 16], [19, h + 18], [0, h + 18]], 34), "risers", "alloy", mul(F.M, T(0, y, 0)));
    var l = b.x - 14; B.add(K.rbox(l, 30, 34, 9, 4, 2), "risers", "alloy", mul(F.M, T(b.x / 2, b.y, 0))); B.add(K.ring(rb + 9, rb + .1, 44, 1.4, 32), "caps", "alloy", mul(F.M, T(b.x, b.y, 0), RX(PI / 2)));
    [-15, 15].forEach(function (z) { [-12, 12].forEach(function (d) { K.bolt(B, new THREE.Vector3(b.x + rb + 6, b.y + d * .6, z).applyMatrix4(F.M).toArray(), new THREE.Vector3(1, 0, 0).transformDirection(F.M).toArray(), 5, "hardware"); }); });
    [-8, 9].forEach(function (d) { K.bolt(B, new THREE.Vector3(-20, y + h - 6 + d, 0).applyMatrix4(F.M).toArray(), new THREE.Vector3(-1, 0, 0).transformDirection(F.M).toArray(), 6, "hardware"); }); return B.group();
  });
  /* big round pot with a square wire mesh over the glass */
  add("headlight", "mesh", function (ctx) {
    var B = new K.Builder(ctx, "headlight"), c = ctx.P.headlightCentre, R = ctx.S.headlightDia / 2, D = ctx.S.headlightDepth, m = mul(T(c[0], c[1], 0), RZ(-.06), RZ(-PI / 2)), y1 = D / 2, i, F = forkLocal(ctx);
    B.add(K.lathe([[0, -y1], [26, -y1], [38, -y1 + 5], [56, -y1 + 22], [66, -y1 + 46], [68, y1 - 30], [68, y1 - 12], [64, y1 - 12]], 48), "housing", "plastic", m); B.add(K.lathe([[62, y1 - 16], [R, y1 - 16], [R, y1 - 3], [R - 3, y1], [R - 9, y1], [R - 9, y1 - 6]], 52), "trim", "alloy", m);
    B.add(K.lathe([[8, y1 - 52], [30, y1 - 44], [50, y1 - 28], [63, y1 - 9]].reverse(), 44), "reflector", "steel", m); B.add(K.lathe([[0, y1 - 50], [9, y1 - 50], [9, y1 - 34], [6, y1 - 29], [0, y1 - 28]], 18), "lamp", "lamp", m); B.add(K.lathe([[62, y1 - 8], [40, y1 - 5.4], [0, y1 - 4.6]], 40), "lens", "glass", m);
    for (i = -5; i <= 5; i++) { var h = Math.sqrt(63 * 63 - i * i * 121); B.add(new THREE.CylinderGeometry(1.1, 1.1, 2 * h, 6), "mesh", "steel", mul(m, T(i * 11, y1 - 1.6, 0), RX(PI / 2))); B.add(new THREE.CylinderGeometry(1.1, 1.1, 2 * h, 6), "mesh", "steel", mul(m, T(0, y1 - .2, i * 11), RZ(PI / 2))); }
    /* strap from the middle bracket under the lamp to an ear on each side */
    var q = new THREE.Vector3(F.off + 12, 128, 0).applyMatrix4(F.M); both3(function (s) { B.add(K.cable([[q.x, q.y, 30 * s], [q.x + 10, q.y - 2, 52 * s], [c[0] - 34, c[1] - 6, 72 * s], [c[0] + 2, c[1], 74 * s]], 9, 18, 8), "bracket", "powder"); K.bolt(B, [c[0] + 4, c[1], 74 * s], [0, 0, s], 8, "hardware"); rod(B, [c[0] + 4, c[1], 64 * s], [c[0] + 4, c[1], 76 * s], 8, "bracket", "powder"); });
    /* loose cables that loop down behind the lamp */
    [[20, -24, 0], [-22, -34, 1], [6, -46, 2]].forEach(function (v) { hose(B, [[c[0] - 52, c[1] + 8, v[0] * .4], [c[0] - 66, c[1] - 20, v[0]], [c[0] - 74 - v[2] * 4, c[1] + v[1] - 14, v[0] * 1.6], [c[0] - 98, c[1] - 8, v[0] * 1.5], [c[0] - 94, c[1] + 44, v[0] * 1.8], [c[0] - 112, c[1] + 104, v[0] * 2.4 + (v[0] > 0 ? 6 : -6)]], 5.4, "lead", 26); });
    return B.group();
  });
  add("shifter", "thumb", function (ctx) {
    var B = new K.Builder(ctx, "shifter"), BL = window.BikeFront.barLine(ctx), at = BL.pos(BL.lever - 42), p = at.p.clone().applyMatrix4(BL.F.M), t = at.t.clone().transformDirection(BL.F.M), m = K.along(p.toArray(), t.toArray()), r = BL.r;
    B.add(K.ring(r + 5, r, 15, 1, 28), "body", "plastic", m); B.add(K.lathe([[0, 0], [19, 0], [20, 1.4], [20, 14], [17, 17], [0, 17]], 32), "body", "plastic", K.along([p.x + 5, p.y - r - 2, p.z - 1], [.35, -1, 0])); B.add(K.lathe([[0, 17], [9, 17], [8, 19], [0, 19]], 22), "cap", "alloy", K.along([p.x + 5, p.y - r - 2, p.z - 1], [.35, -1, 0]));
    B.add(K.rbox(38, 6, 12, 2.6, 1.6, 1), "lever", "plastic", mul(T(p.x - 18, p.y - r - 17, p.z + 6), RY(.4), RZ(.25)));
    hose(B, [[p.x + 18, p.y - 22, p.z - 6], [p.x + 40, p.y - 34, p.z - 44], [p.x + 40, p.y - 100, p.z * .45], [p.x + 26, p.y - 190, 62], [p.x - 6, p.y - 232, 40], [912, 858, 34]], 4.6, "cable", 40); var G = B.group(); G.userData.steer = true; return G;
  });

  /* ---------------------------------------------------------------- fenders */
  add("frontFender", "split", function (ctx, p) {
    var B = new K.Builder(ctx, "frontFender"), c = ctx.P.frontAxle, hw = (p.width || 120) / 2 - .5;
    fender(B, c, 84, 113, function (u) { return 318 + 10 * Math.pow(1 - Math.min(1, u * 2.6), 2); }, hw, 24, "fender", 22);
    fender(B, c, 117, 162, function (u) { return 318 + 30 * Math.pow(Math.max(0, (u - .76) / .24), 1.7); }, hw, function () { return 24; }(), "fender", 32);
    /* joining strap under the fork arch with its two screws, and the stays down to the legs */
    fender(B, c, 109, 121, function () { return 315; }, hw - 4, 18, "stays", 8);
    [111, 119].forEach(function (d) { [-26, 26].forEach(function (z) { var a = d * PI / 180; K.bolt(B, [c[0] + 315.5 * Math.cos(a), c[1] + 315.5 * Math.sin(a), z], [Math.cos(a), Math.sin(a), 0], 5, "hardware"); }); });
    var F = forkLocal(ctx), q = new THREE.Vector3(F.off + 14, F.axle.y + 333, 0).applyMatrix4(F.M), a = 114 * PI / 180; [-20, 20].forEach(function (z) { rod(B, [c[0] + 314 * Math.cos(a), c[1] + 314 * Math.sin(a), z], [q.x, q.y, z], 5, "hardware", "steel", 14); });
    return B.group();
  });
  add("rearFender", "long", function (ctx, p) {
    var B = new K.Builder(ctx, "rearFender"), c = ctx.P.rearAxle, hw = (p.width || 113) / 2;
    fender(B, c, 6, 123, function (u) { return 315 + 36 * Math.pow(Math.max(0, (u - .9) / .1), 1.6) + 6 * sm(.45, .8, u); }, hw, 26, "fender", 70);
    /* bracket up to the strut bridge, foot on the lower cross tube, and a wire stay each side to the axle plate */
    B.add(K.rbox(20, 4, 60, 1.5, .8, 1), "stays", "powder", mul(T(208, 533, 0), RZ(.68 + PI / 2 - PI / 2 - 1.36))); [-20, 20].forEach(function (z) { rod(B, [196, 527, z], [212, 543, z], 5, "stays", "powder", 12); });
    rod(B, [313, 318, -18], [352, 306, -18], 4, "stays", "powder", 12); rod(B, [313, 318, 18], [352, 306, 18], 4, "stays", "powder", 12);
    both3(function (s) { hose2(B, [[-20, 330, 101.5 * s], [-32, 352, 101 * s], [-60, 450, 82 * s], [-88, 560, 59 * s]], 5); K.bolt(B, [-20, 330, 101 * s], [0, 0, s], 5, "bolts"); K.bolt(B, [-88, 562, 57 * s], [0, 0, s], 5, "bolts"); });
    function hose2(B, q, d) { B.add(K.cable(q, d, 18, 8), "stays", "steel"); }
    return B.group();
  });

  /* ---------------------------------------------------------------- tail light and slotted plate holder */
  add("taillight", "wide", function (ctx) {
    var B = new K.Builder(ctx, "taillight"), c = ctx.P.taillight, a = .34, m = mul(T(c[0] - 4, c[1] - 3, 0), RZ(-a)); /* lens looks back */
    B.add(K.rbox(26, 28, 146, 7, 4, 2), "housing", "plastic", m); B.add(K.rbox(5, 20, 78, 2, 1.4, 1), "lens", "lamp", mul(m, T(-13, 0, 0))); both3(function (s) { B.add(K.rbox(5, 20, 27, 2, 1.4, 1), "clear", "glass", mul(m, T(-13, 0, s * 54))); });
    for (var i = -3; i <= 3; i++) B.add(new THREE.BoxGeometry(1, 13, 1.4), "housing", "plastic", mul(m, T(-15.6, 0, i * 11)));
    /* two arms up to the seat hoop, plate holder below */
    [-24, 24].forEach(function (z) { B.add(K.rbox(5, 48, 14, 2, 1, 1), "bracket", "powder", mul(T(-3, c[1] + 34, z), RZ(.14))); });
    var h = []; for (i = 0; i < 3; i++) h.push(K.fillet([[-34, -14 + i * 14], [34, -14 + i * 14], [34, -8 + i * 14], [-34, -8 + i * 14]], 2.8, 2).reverse()); B.add(K.ext(K.poly(K.fillet([[-60, -26], [60, -26], [66, 34], [-66, 34]], 9, 4), h), 3, .8, 1), "bracket", "plastic", mul(T(-3, c[1] - 47, 0), RZ(-.1), RY(-PI / 2)));
    hose(B, [[16, c[1] + 2, 20], [40, c[1] - 8, 24], [70, 780, 22], [96, 764, 18]], 5, "lead", 14); return B.group();
  });

  /* ---------------------------------------------------------------- soft bag strapped on ahead of the seat */
  add("toolBag", "soft", function (ctx) {
    var B = new K.Builder(ctx, "toolBag"), O = [[828, 906], [806, 934], [778, 926], [764, 908], [648, 860], [640, 816], [643, 771], [682, 769], [800, 796], [840, 840]];
    flat(B, O, -52, 52, "bag", "vinyl", { r: 16, b: 11, one: true }); /* seams, zip and window */
    both3(function (s) { var z = 45 * s, q = [[818, 896], [772, 893], [764, 884], [662, 845], [656, 812], [659, 793]]; hose(B, q.map(function (v) { return [v[0], v[1] - 1, 52.2 * s]; }), 2.6, "zip", 30); void z; });
    var a = Math.atan2(48, 116); B.add(K.rbox(98, 3, 66, 3, 1, 1), "zip", "rubber", mul(T(706, 886, 0), RZ(a))); B.add(K.rbox(84, 2, 52, 2, .6, 1), "window", "glass", mul(T(705.4, 887.8, 0), RZ(a))); B.add(K.rbox(10, 7, 16, 2, 1, 1), "zip", "plastic", T(818, 900, 52.6));
    /* straps round the frame loops */
    [[690, 746], [770, 768]].forEach(function (q) { both3(function (s) { var z = q[0] < 700 ? 60 : 45; B.add(K.cable([[q[0], q[1] + 56, 51.5 * s], [q[0], q[1] + 30, (z + 14) * s], [q[0], q[1] + 8, (z + 16) * s], [q[0], q[1] - 6, z * s], [q[0], q[1] + 10, (z - 16) * s], [q[0], q[1] + 40, (z - 16) * s]], 5, 18, 6), "strap", "rubber"); }); }); return B.group();
  });

  /* ---------------------------------------------------------------- bench seat on this bike's outline, and the slip-on cover */
  add("seat", "bench", function (ctx, p) { return shared("seat", "bench", ctx, Object.assign({ style: "bench", seam: "piping", edge: 14 }, p)); });
})();
