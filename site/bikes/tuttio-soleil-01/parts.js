/* Tuttio Soleil 01: shapes only this bike has. Millimetres, rear axle at x 0, ground at y 0, +z = rider's right.
   A bare welded plate frame like a leaning 7: flat upper beam, fat rounded rear post, thin down tubes, black battery in the opening,
   X-shaped controller cage in front, skinny triangle subframe with the reservoir shock in open air.
   Every name starts with "tuttio-soleil-01:". Nothing global besides BikeParts.add. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["tuttio-soleil-01"] = window.BIKE_DATA["tuttio-soleil-01"] || {};
(function () {
  "use strict";
  var ID = "tuttio-soleil-01:", PI = Math.PI, K = window.BikeKitPB, M4 = THREE.Matrix4, mul = K.mul, T = K.T, RX = K.RX, RY = K.RY, RZ = K.RZ;
  var lerp = K.lerp, ZL = new M4().makeScale(1, 1, -1);
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function add(slot, name, fn) { BikeParts.add(slot, ID + name, function (ctx, p) { return fn(ctx, p || {}); }); }
  function pan(ctx, n) { return ctx.geo.bodyPanels.filter(function (q) { return q.name === n; })[0].sidePts; }
  function shared(slot, fam, ctx, p) { return BikeParts.get(slot, fam)(ctx, p || {}); }
  function join(G, H) { H.children.slice().forEach(function (c) { G.add(c); }); return G; }

  /* ---------------------------------------------------------------- small makers on top of the shared mesh kit */
  /* side-view plate from |z| z0 to z1. o: r corner radius, b bevel, holes, side 1 | -1 | both */
  function flat(B, pts, z0, z1, zone, kind, o) {
    o = o || {}; var g = K.ext(K.poly(o.r === 0 ? pts : K.fillet(K.ccw(pts), o.r || 4, 4), o.holes), z1 - z0, o.b === undefined ? 1.4 : o.b, 2, 8), m = T(0, 0, (z0 + z1) / 2);
    if (o.side) B.add(g, zone, kind, o.side < 0 ? mul(ZL, m) : m); else if (z0 + z1 === 0) B.add(g, zone, kind, m); else B.both(g, zone, kind, m);
  }
  /* smooth sheet from f(u, v) -> [x, y, z] */
  function surf(B, f, nu, nv, zone, kind, side) {
    var P = [], I = [], U = [], i, j; nu = K.sg(nu, 4); nv = K.sg(nv, 4);
    for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) { var q = f(i / nu, j / nv); P.push(q[0], q[1], q[2]); U.push(q[0] / 100, q[1] / 100); }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    if (side === 0) B.add(g, zone, kind); else B.both(g, zone, kind);
  }
  function rod(B, a, b, r, zone, kind, seg, c) { var A = K.V3(a), D = K.V3(b).sub(A), l = D.length(); B.add(K.cyl(r, l, c === undefined ? Math.min(1, r * .2) : c, seg || 20), zone, kind, K.along(A.clone().addScaledVector(D, .5).toArray(), D.toArray())); }
  function both3(fn) { fn(1); fn(-1); }
  function hose(B, pts, d, zone, kind, seg) { B.add(K.cable(pts, d, seg, 8), zone, kind || "rubber"); }
  /* rippled weld along a line of points */
  function bead(B, pts, r, zone, sides) {
    var c = new THREE.CatmullRomCurve3(pts.map(function (p) { return K.V3(p); }), false, "centripetal"), L = c.getLength(), n = Math.max(4, Math.round(L / (K.detail < 1 ? 7 : 2.2))), m = K.detail < 1 ? 4 : 6, P = [], I = [], F = c.computeFrenetFrames(n, false), i, j;
    for (i = 0; i <= n; i++) { var o = c.getPointAt(i / n), rr = r * (i === 0 || i === n ? .35 : K.detail < 1 ? 1 : (i % 2 ? 1.05 : .74)); for (j = 0; j < m; j++) { var a = j / m * 2 * PI, v = F.normals[i].clone().multiplyScalar(Math.cos(a) * rr).addScaledVector(F.binormals[i], Math.sin(a) * rr).add(o); P.push(v.x, v.y, v.z); } }
    for (i = 0; i < n; i++) for (j = 0; j < m; j++) { var k = (j + 1) % m, A = i * m + j, C = A + m; I.push(A, i * m + k, C, C, i * m + k, C - j + k); }
    var g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    if (sides === 1) B.add(g, zone, "powder"); else B.both(g, zone, "powder");
  }
  /* sheet metal strip following a side-view path, straight across the bike */
  function strip(B, path, half, th, zone, kind, o) {
    o = o || {}; var P = o.r === 0 ? path : roundPath(path, o.r || 14), n = P.length, N = P.map(function (q, i) { var a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l * th, x / l * th]; });
    var ring = P.concat(P.map(function (q, i) { return [q[0] + N[i][0], q[1] + N[i][1]]; }).reverse());
    B.add(K.ext(K.poly(K.ccw(ring)), 2 * half, Math.min(1, th * .35), 1), zone, kind || "powder", T(0, 0, o.z || 0));
  }
  function roundPath(p, r) { var out = [p[0]], i, k; for (i = 1; i < p.length - 1; i++) { var a = p[i - 1], b = p[i], c = p[i + 1], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), d = Math.min(b[2] || r, la * .45, lc * .45), A = [b[0] + (a[0] - b[0]) / la * d, b[1] + (a[1] - b[1]) / la * d], C = [b[0] + (c[0] - b[0]) / lc * d, b[1] + (c[1] - b[1]) / lc * d]; for (k = 0; k <= 5; k++) { var t = k / 5, u = 1 - t; out.push([u * u * A[0] + 2 * u * t * b[0] + t * t * C[0], u * u * A[1] + 2 * u * t * b[1] + t * t * C[1]]); } } out.push(p[p.length - 1]); return out; }
  function boltZ(B, x, y, z, d, zone, w) { both3(function (s) { K.bolt(B, [x, y, s * z], [0, 0, s], d, zone || "bolts", w); }); }
  /* knurled round cap or knob about any axis */
  function knurl(B, at, dir, r, h, zone, kind) {
    var m = K.along(at, dir); B.add(K.cyl(r - .8, h, 1, 28), zone, kind, m);
    if (K.detail === 1) for (var i = 0; i < 26; i++) { var a = i / 26 * 2 * PI; B.add(new THREE.BoxGeometry(1.7, h - 2.4, 1.7), zone, kind, mul(m, RY(a), T(r - .7, 0, 0), RY(PI / 4))); }
  }
  /* point on the handlebar at distance z from the middle, bike coordinates; s = side */
  function onBar(ctx, z, s) { var BL = window.BikeFront.barLine(ctx), q = BL.pos(z), p = q.p.clone().applyMatrix4(BL.F.M), t = q.t.clone().transformDirection(BL.F.M); return { p: [p.x, p.y, s * p.z], t: [t.x, t.y, s * t.z], r: BL.r, BL: BL }; }
  function fork(ctx, x, y, z) { var v = new THREE.Vector3(x, y, z).applyMatrix4(window.BikeFront.frameOf(ctx.geo).M); return [v.x, v.y, v.z]; }

  /* outline of the rear post: back and front edge by height, foot and mitred top by depth */
  var PB = [[262, 404], [277, 386], [295, 378], [377, 380], [508, 382], [615, 383]], PF = [[262, 462], [424, 469], [555, 471], [615, 471]];
  var MITRE = [[383, 612], [471, 555]];
  function postPt(u, v) { var y0 = 266 + 26 * Math.pow(1 - sm(0, .34, u), 2), y1 = lerp(612, 555, u), y = lerp(y0, y1, v), x = lerp(K.tab(PB, y), K.tab(PF, y), u); return [x, y]; }
  function postZ(u, v) { var y = postPt(u, v)[1], k = sm(0, 46, lerp(612, 555, u) - y), e = Math.abs(2 * u - 1), round = 75 + 18 * Math.pow(Math.max(0, 1 - Math.pow(e, 2.5)), .5), plain = 88.5 + 3.5 * Math.pow(Math.max(0, 1 - Math.pow(e, 14)), .5); return lerp(plain, round, k) - 5 * Math.pow(1 - sm(0, 18, y - 264), 2); }

  /* ---------------------------------------------------------------- frame */
  add("frame", "plate", function (ctx) {
    var B = new K.Builder(ctx, "frame"), F = "frame", P = ctx.P, piv = P.swingPivot;
    /* upper beam: one flat band each side, boxed, with a folded edge */
    var beam = [[383, 612], [699, 756], [711, 724], [728, 676], [471, 555]];
    flat(B, beam, 67, 92, F, "powder", { r: 2, b: 3 });
    /* rear post: half-round outer face over a hollow box. The back is cut away round the pivot so the swingarm can sit inside it */
    surf(B, function (v, u) { var q = postPt(u, v); return [q[0], q[1], postZ(u, v)]; }, 36, 18, F, "powder");
    var inner = function (y) { return y < 385 ? lerp(77, 62, sm(368, 384, y)) : 62; };
    [0, 1].forEach(function (u) { surf(B, function (v, k) { var q = postPt(u, v), z = postZ(u, v), zi = Math.min(inner(q[1]), z - 2); return [q[0], q[1], lerp(z, zi, k)]; }, 44, 3, F, "powder"); });
    surf(B, function (v, u) { var q = postPt(u, v), z = postZ(u, v), zi = Math.min(inner(q[1]), z - 2); return [q[0], q[1], zi]; }, 44, 3, F, "powder");
    surf(B, function (u, k) { var q = postPt(u, 0), z = postZ(u, 0); return [q[0], q[1], lerp(z, 74, k)]; }, 14, 3, F, "powder");
    /* the sharp diagonal seam between beam and post, and the other seams you can see */
    bead(B, [[384, 611, 91.4], [427, 583, 92.6], [470, 555.6, 91.4]], 1.9, F);
    /* down tubes: thin flat strips leaning back to the bottom corner */
    flat(B, [[703, 659], [731, 648], [736, 639], [617, 392], [566, 284], [552, 266], [530, 266], [547, 281], [534, 300], [591, 421]], 67, 91, F, "powder", { r: 5, b: 2.6 });
    bead(B, [[704, 660, 91.2], [718, 655, 91.8], [732, 649, 91.2]], 1.8, F);
    /* second, shorter plate behind each down tube */
    flat(B, [[659, 636], [700, 655], [627, 498], [618, 503], [621, 563]], 56, 68, F, "powder", { r: 4, b: 1.4 });
    /* head box: narrower than the beams, rounded over the steering head */
    var rB = [738, 646], fB = [829, 678], rT = [704, 766], fT = [788, 789], zs = [[0, 66], [.12, 64.5], [.2, 58], [.62, 56], [.84, 47], [.95, 34], [1, 18], [1, 0]];
    surf(B, function (v, s) {
      var e = Math.min(1, Math.min(v, 1 - v) * 14), t = s * (zs.length - 1), i = Math.min(zs.length - 2, Math.floor(t)), k = t - i, a = lerp(zs[i][0], zs[i + 1][0], k), z = lerp(zs[i][1], zs[i + 1][1], k), ins = 3.5 * (1 - Math.sqrt(1 - (1 - e) * (1 - e)));
      var q0 = [lerp(rB[0], rT[0], v), lerp(rB[1], rT[1], v)], q1 = [lerp(fB[0], fT[0], v), lerp(fB[1], fT[1], v)], f = a * (1 - ins / 45); return [lerp(q0[0], q1[0], f), lerp(q0[1], q1[1], f), Math.max(0, z - ins * (z > 20 ? 1 : 0))];
    }, 24, 28, F, "powder");
    [[rB, fB], [rT, fT]].forEach(function (c) { surf(B, function (s, k) { var i = s * .93, z = lerp(K.tab(zs.slice(0, 7), i), 0, k) - 3.4; return [lerp(c[0][0], c[1][0], i), lerp(c[0][1], c[1][1], i), Math.max(0, z)]; }, 14, 3, F, "powder"); });
    bead(B, [[705, 762, 66.5], [716, 722, 66.8], [727, 683, 66.5]], 1.7, F);
    /* steering head with a bearing cup at each end */
    var H = ctx.head, L = ctx.S.headTubeLen, m = K.along(H.origin, H.dir);
    B.add(K.lathe([[16, 0], [25, 0], [25, 9], [23, 11], [23, L - 11], [25, L - 9], [25, L], [16, L], [16, 0]], 40), F, "powder", m);
    B.add(K.lathe([[15, -7], [22, -7], [24.4, -4], [24.4, 0], [15, 0]], 36), "bare", "steel", m); B.add(K.lathe([[15, L], [24.4, L], [24.4, L + 3], [21, L + 6], [15, L + 6]], 36), "bare", "steel", m);
    /* cross members */
    rod(B, [407, 590, -67], [407, 590, 67], 12, F, "powder", 22, 0); rod(B, [568, 636, -67], [568, 636, 67], 11, F, "powder", 20, 0); rod(B, [548, 276, -67], [548, 276, 67], 9, F, "powder", 18, 0);
    both3(function (s) { [[407, 590, 12], [568, 636, 11]].forEach(function (q) { B.add(new THREE.TorusGeometry(q[2] + .6, 1.7, 5, K.sg(22)), F, "powder", T(q[0], q[1], s * 66.6)); }); });
    /* two ears that carry the top of the shock */
    var st = P.shockTop, ear = [[st[0] - 13, st[1] - 2], [st[0] - 9, st[1] - 12], [st[0] + 4, st[1] - 14], [st[0] + 48, st[1] + 6], [st[0] + 44, st[1] + 26], [st[0] + 28, st[1] + 27], [st[0] - 9, st[1] + 12]];
    flat(B, ear, 17, 23, F, "powder", { r: 7, holes: [{ x: st[0], y: st[1], r: 5.2 }] });
    /* pivot: coloured ring standing out of the post */
    both3(function (s) { var d = [0, 0, s]; B.add(K.lathe([[19, -4], [30, -4], [30, 4], [28.5, 5.5], [21, 5.5], [19.5, 4], [19, 4]], 40), F, "powder", K.along([piv[0], piv[1], s * 92], d)); B.add(K.ring(18, 7.6, 14, .6, 30), "bare", "steel", K.along([piv[0], piv[1], s * 85], d)); });
    /* seat rail tabs, peg plates and the stand lug */
    [[548, 684], [640, 726]].forEach(function (q) { flat(B, [[q[0] - 12, q[1] - 9], [q[0] + 12, q[1] + 2], [q[0] + 9, q[1] + 13], [q[0] - 9, q[1] + 5]], 58, 64, F, "powder", { r: 4, b: .8 }); both3(function (s) { rod(B, [q[0], q[1] - 6, s * 62], [q[0], q[1] - 6, s * 69], 5, F, "powder", 12, 0); }); });
    flat(B, [[400, 270], [440, 270], [434, 240], [426, 233], [410, 233], [402, 242]], 80, 86, F, "powder", { r: 7, b: 1, side: -1, holes: [{ x: 417, y: 246, r: 5.2 }] });
    return B.group();
  });

  /* folded belly plate between the down tubes: closes the front and floor of the motor bay */
  var BELLY = [[607, 417], [617.6, 392], [567.6, 284], [553, 264], [404, 264]];
  function belly(B, zone) {
    strip(B, BELLY.map(function (q) { return [q[0], q[1]]; }), 85, -3, zone, "powder", { r: 12 });
    flat(B, [[466, 265.5], [466, 300], [533, 300], [553, 282], [550, 265.5]], 80, 85, zone, "powder", { r: 5, b: 1 });
    both3(function (s) { [[590, 337, .9, -.42], [470, 260.5, 0, -1]].forEach(function (q) { K.bolt(B, [q[0] + q[2] * 3, q[1], s * 79], [q[2], q[3], 0], 6, "bolts", true); }); });
  }
  add("skidPlate", "belly", function (ctx) { var B = new K.Builder(ctx, "skidPlate"); belly(B, "plate"); return B.group(); });
  add("skidPlate", "bash", function (ctx) {
    var B = new K.Builder(ctx, "skidPlate"); belly(B, "plate");
    /* thick alloy guard bolted over it, with side wings, ribs and drain slots */
    strip(B, [[616, 372], [571, 276], [554, 254], [425, 254]], 78, -5, "guard", "alloy", { r: 16 });
    flat(B, [[612, 368], [571, 280], [552, 258], [440, 258], [440, 268], [544, 270], [560, 290], [600, 374]], 78, 83, "guard", "alloy", { r: 4 });
    for (var i = -2; i <= 2; i++) { strip(B, [[613, 358], [576, 279], [556, 249.5], [440, 249.5]], 3.5, -3.4, "guard", "alloy", { r: 16, z: i * 27 }); }
    for (i = -1; i <= 2; i++) [-40.5, -13.5, 13.5, 40.5].forEach(function (z) { B.add(K.rbox(20, 1, 9, .4, .2, 1), "vents", "black", T(480 + i * 28, 248.8, z)); });
    both3(function (s) { [[604, 346, .91, -.42], [452, 248.6, 0, -1], [530, 248.6, 0, -1]].forEach(function (q) { K.bolt(B, [q[0] + 4, q[1], s * 68], [q[2], q[3], 0], 7, "bolts", true); }); });
    return B.group();
  });

  /* ---------------------------------------------------------------- rear subframe: a long thin triangle each side */
  add("subframe", "bars", function (ctx) {
    var B = new K.Builder(ctx, "subframe"), F = "subframe";
    function bar(a, b, h, w) { // straight flat bar between two side-view points with its own depth at each end
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), dz = b[2] - a[2], q = Math.atan2(dy, dx), tilt = -Math.asin(dz / Math.hypot(l, dz)), g = K.rbox(Math.hypot(l, dz), h, w, 3, 2.4, 2);
      B.both(g, F, "powder", mul(T((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), RZ(q), RY(tilt)));
    }
    bar([133, 668, 74], [384, 600, 81.5], 26, 17); bar([156, 652, 74], [386, 520, 81.5], 27, 17);
    both3(function (s) { bead(B, [[383, 613, s * 90], [382, 600, s * 91], [381, 588, s * 90]], 1.9, F, 1); bead(B, [[383, 534, s * 90], [382, 521, s * 91], [381, 508, s * 90]], 1.9, F, 1); });
    /* nose plate that ties both bars together, and the cross tube */
    flat(B, [[93, 659], [94, 675], [112, 684], [150, 676], [196, 652], [186, 628], [170, 630], [140, 648]], 68, 76, F, "powder", { r: 6 });
    rod(B, [105, 667, -72], [105, 667, 72], 11, F, "powder", 22, 0); rod(B, [300, 621, -74], [300, 621, 74], 9, F, "powder", 18, 0);
    /* knurled cap on a bead chain */
    knurl(B, [105, 667, 86], [0, 0, 1], 14.5, 15, "cap", "powder"); B.add(K.ring(16, 8, 3, .6, 26), "bare", "steel", K.along([105, 667, 77.6], [0, 0, 1]));
    var c = new THREE.CatmullRomCurve3([[105, 667, 95], [112, 646, 97], [128, 632, 92], [146, 640, 86], [152, 650, 83.5]].map(function (q) { return K.V3(q); })), n = K.detail < 1 ? 14 : 26, ball = new THREE.SphereGeometry(1.7, K.sg(8, 5), K.sg(6, 4));
    for (var i = 0; i <= n; i++) { var p = c.getPointAt(i / n); B.add(ball, "bare", "steel", T(p.x, p.y, p.z)); }
    return B.group();
  });

  /* ---------------------------------------------------------------- swingarm: straight flat-sided box arms */
  var ARM = [[404, 336, 69, 13, 46], [372, 331, 69, 13, 46], [340, 324, 74, 18, 47], [300, 313, 82, 24, 47], [252, 296, 88, 26, 47], [129, 265, 98, 26, 47], [58, 245, 104, 26, 46]];
  function armAt(x) { for (var i = 1; i < ARM.length; i++) if (x >= ARM[i][0]) break; i = Math.min(i, ARM.length - 1); var t = Math.max(0, Math.min(1, (ARM[i - 1][0] - x) / (ARM[i - 1][0] - ARM[i][0]))); return ARM[i].map(function (v, k) { return lerp(ARM[i - 1][k], v, t); }); }
  add("swingarm", "box", function (ctx) {
    var B = new K.Builder(ctx, "swingarm"), F = "arm", P = ctx.P, pv = P.swingPivot, ax = P.rearAxle, sb = P.shockBottom, c = 3.2, n = K.sg(26, 12);
    var sec = [[-1, -1, 0, 1], [-1, -1, 1, 0], [1, -1, -1, 0], [1, -1, 0, 1], [1, 1, 0, -1], [1, 1, -1, 0], [-1, 1, 1, 0], [-1, 1, 0, -1]]; // [z side, y side, chamfer dz, dy]
    var P0 = [], quad = function (a, b, d, e) { P0.push.apply(P0, a.concat(b, d, a, d, e)); }, ringAt = function (i) { var q = armAt(lerp(404, 58, i / n)); return sec.map(function (s) { return [q[0], q[1] + s[1] * q[4] / 2 + s[3] * c, q[2] + s[0] * q[3] / 2 + s[2] * c]; }); };
    for (var i = 0; i < n; i++) { var a = ringAt(i), b = ringAt(i + 1); for (var j = 0; j < 8; j++) { var k = (j + 1) % 8; quad(a[j], b[j], b[k], a[k]); } }
    [ringAt(0), ringAt(n).reverse()].forEach(function (r) { for (var j = 1; j < 7; j++) P0.push.apply(P0, r[0].concat(r[j], r[j + 1])); });
    B.both(K.raw(P0), F, "powder");
    /* round pivot eye, stepped axle plate with an open slot and a rounded window */
    flat(B, circle(pv[0], pv[1], 25), 62.6, 75.4, F, "powder", { r: 0, holes: [{ x: pv[0], y: pv[1], r: 8 }] });
    var hole = [], q; for (i = 0; i <= 14; i++) { q = PI / 2 + i / 14 * PI; }
    var y0 = ax[1], slot = [[-33, y0 + 8], [-33, y0 + 15], [-17, y0 + 18], [40, y0 + 29], [74, y0 + 34], [74, y0 - 6], [54, y0 - 13], [-18, y0 - 22], [-33, y0 - 15], [-33, y0 - 8], [22, y0 - 8, 7], [22, y0 + 8, 7]].map(function (p) { return p; });
    flat(B, slot, 97, 110, F, "powder", { r: 4, b: 1.6, holes: [K.fillet([[36, y0 - 6], [50, y0 - 3], [50, y0 + 14], [36, y0 + 11]], 5, 3).reverse()] });
    bead(B, [[66, y0 + 33, 111], [66, y0 + 12, 111.4], [66, y0 - 10, 111]], 1.8, F);
    /* pivot tube (thin where the front sprocket passes), bridge, lugs for the shock */
    rod(B, [pv[0], pv[1], -41], [pv[0], pv[1], 63], 20, F, "powder", 30, 0); rod(B, [pv[0], pv[1], -63], [pv[0], pv[1], -40], 11, F, "powder", 24, 0);
    rod(B, [274, 314, -76], [274, 314, 76], 18, F, "powder", 28, 0);
    both3(function (s) { B.add(new THREE.TorusGeometry(18.6, 1.9, 6, K.sg(28)), F, "powder", T(274, 314, s * 72.4)); });
    flat(B, [[sb[0] - 16, 318], [sb[0] - 13, sb[1] + 4], [sb[0] - 7, sb[1] + 12], [sb[0] + 7, sb[1] + 12], [sb[0] + 13, sb[1] + 4], [sb[0] + 17, 318]], 17, 23, F, "powder", { r: 6, holes: [{ x: sb[0], y: sb[1], r: 5.2 }] });
    /* flat web between pivot and bridge: right side only is open to the motor, so it stays clear of the chain */
    B.add(K.rbox(96, 4, 78, 3, 1, 1), F, "powder", mul(T(334, 322, 8), RZ(.17)));
    /* rubber slider where the chain would rub */
    strip(B, [[404, 353], [372, 350], [345, 346]], 5, 3, "slider", "rubber", { z: -68, r: 20 });
    return B.group();
  });
  function circle(x, y, r, n) { var o = []; n = K.sg(n || 32, 14); for (var i = 0; i < n; i++) { var a = i / n * 2 * PI; o.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return o; }

  /* black block in the open slot, with adjuster bolt and end cap */
  add("axleBlocks", "blocks", function (ctx, p) {
    var B = new K.Builder(ctx, "axleBlocks"), a = ctx.P.rearAxle, x = a[0], y = a[1];
    both3(function (s) {
      var hole = [{ x: x, y: y, r: 7.6 }]; flat(B, [[x - 17, y - 17], [x + 17, y - 17], [x + 17, y + 17], [x - 17, y + 17]], 110.2, p.pocket ? 116 : 115, "block", "alloy", { r: p.pocket ? 9 : 4, side: s, holes: hole }); flat(B, [[x - 15, y - 7.4], [x + 13, y - 7.4], [x + 13, y + 7.4], [x - 15, y + 7.4]], 97.5, 110.2, "block", "alloy", { r: 2, b: .5, side: s, holes: hole });
      if (p.pocket) [[-11, -11], [11, -11], [11, 11], [-11, 11]].forEach(function (q) { B.add(K.cyl(2.4, .5, 0, 12), "bare", "black", K.along([x + q[0], y + q[1], s * 116.1], [0, 0, s])); });
      B.add(K.rbox(5, 30, 17, 3, 1, 1), "block", "alloy", T(x - 36, y, s * 103.5)); rod(B, [x - 48, y, s * 103.5], [x - 14, y, s * 103.5], 3.4, "bare", "steel", 12);
      B.add(K.lathe([[6.5, 0], [6.5, 5], [0, 5]], 6), "bare", "steel", K.along([x - 38.5, y, s * 103.5], [-1, 0, 0])); B.add(K.lathe([[5.6, 0], [5.6, 4], [0, 4]], 6), "bare", "steel", K.along([x - 47, y, s * 103.5], [-1, 0, 0]));
      for (var i = 0; i < 5; i++) B.add(new THREE.BoxGeometry(.8, i % 2 ? 4 : 6, .4), "bare", "steel", T(x + 21 + i * 4 - 2, y + 15 - 0, s * 110.2));
    });
    return B.group();
  });

  /* ---------------------------------------------------------------- shock: slim coil-over with a hanging reservoir */
  add("shock", "coil", function (ctx, p) {
    var G = shared("shock", "coilover", ctx, Object.assign({ wire: 6, coils: 8, coilOD: 44 }, p)), B = new K.Builder(ctx, "shockReservoir"), t = ctx.P.shockReservoirTop, b = ctx.P.shockReservoirBottom, a = ctx.P.shockTop, c = ctx.P.shockBottom;
    var u = K.V3(t).sub(K.V3(b)), L = u.length() + 4, r = ctx.S.reservoirDia / 2, m = K.along(b, u.toArray());
    B.add(K.lathe([[0, 0], [r - 4, 0], [r - 1, 3], [r - 1, 9], [r, 10], [r, L - 12], [r - 1, L - 11], [r - 1, L - 4], [r - 4, L], [0, L]], 34), "reservoir", "alloy", m);
    B.add(K.cyl(4.6, 6, 1, 14), "bare", "steel", mul(m, T(0, -2.6, 0)));
    /* cast bridge from the shock's head to the top of the bottle */
    var d = K.V3(c).sub(K.V3(a)).normalize(), h = K.V3(a).addScaledVector(d, 23), e = K.V3(t).addScaledVector(u.clone().normalize(), -11), v = e.clone().sub(h), l = v.length();
    B.add(K.rbox(l - 6, 15, 20, 5, 3, 2), "body", "alloy", mul(T((h.x + e.x) / 2, (h.y + e.y) / 2, 0), RZ(Math.atan2(v.y, v.x)))); B.add(K.ring(r + 1.8, r - .5, 10, 1, 32), "body", "alloy", mul(m, T(0, L - 15, 0)));
    return join(G, B.group());
  });

  /* ---------------------------------------------------------------- frame bolts */
  add("fasteners", "set", function (ctx) {
    var B = new K.Builder(ctx, "fasteners"), P = ctx.P, pv = P.swingPivot, on = function (s) { return !ctx.partParams(s).none; };
    rod(B, [pv[0], pv[1], -98], [pv[0], pv[1], 98], 7, "bolts", "steel", 16, 0);
    both3(function (s) { B.add(K.lathe([[0, 0], [18.8, 0], [18.8, 4], [17, 5.4], [8, 5.4], [8, 3], [0, 3]], 34), "pivotCaps", "plastic", K.along([pv[0], pv[1], s * 97.6], [0, 0, s])); K.bolt(B, [pv[0], pv[1], s * 100.4], [0, 0, s], 9, "bolts", false); });
    [P.shockTop, P.shockBottom].forEach(function (q) { rod(B, [q[0], q[1], -26], [q[0], q[1], 26], 5, "bolts", "steel", 14, 0); K.bolt(B, [q[0], q[1], 23], [0, 0, 1], 9, "bolts"); B.add(K.lathe([[8.6, 0], [8.6, 7], [5, 7]], 6), "bolts", "steel", K.along([q[0], q[1], -23], [0, 0, -1])); });
    boltZ(B, 712, 700, 92, 7, "bolts"); boltZ(B, 545, 274, 91, 6, "bolts");
    if (on("subframe")) { boltZ(B, 128, 667, 76, 6, "bolts"); }
    if (on("kickstand")) { K.bolt(B, [417, 246, -96], [0, 0, -1], 10, "bolts"); }
    return B.group();
  });

  /* ---------------------------------------------------------------- frame guards sold for this bike: thin covers on beam and post */
  add("frameGuards", "covers", function (ctx) {
    var B = new K.Builder(ctx, "frameGuards");
    flat(B, [[410, 610], [692, 739], [712, 685], [478, 572]], 92.4, 95, "guard", "plastic", { r: 8, b: .9 });
    var ring = []; for (var i = 0; i < 28; i++) { var a = -i / 28 * 2 * PI; ring.push([396 + 33 * Math.cos(a), 333 + 33 * Math.sin(a)]); }
    surf(B, function (v, u) { var uu = lerp(.05, .95, u), vv = lerp(.32, .9, v), q = postPt(uu, vv); return [q[0], q[1], postZ(uu, vv) + 2.4]; }, 24, 16, "guard", "plastic");
    [.05, .95].forEach(function (uu) { surf(B, function (v, k) { var q = postPt(uu, lerp(.32, .9, v)); return [q[0], q[1], postZ(uu, lerp(.32, .9, v)) + 2.4 * k]; }, 24, 2, "guard", "plastic"); });
    [.32, .9].forEach(function (vv) { surf(B, function (u, k) { var uu = lerp(.05, .95, u), q = postPt(uu, vv); return [q[0], q[1], postZ(uu, vv) + 2.4 * k]; }, 16, 2, "guard", "plastic"); });
    [[430, 610], [560, 668], [690, 718], [500, 592]].forEach(function (q) { boltZ(B, q[0], q[1], 95, 4.5, "bolts"); }); return B.group();
  });

  /* ---------------------------------------------------------------- battery, covers, motor plate */
  add("battery", "box", function (ctx, p) {
    var B = new K.Builder(ctx, "battery"), O = K.inset(pan(ctx, "battery"), 2.2), z = p.ext ? 81.5 : 79.5;
    B.add(K.ext(K.poly(K.fillet(K.ccw([[474, 553.6], [581, 600], [583.4, 594], [608, 594], [610.6, 470], [589, 425], [474, 426.4]]), 7, 4)), 2 * z - 8, 4, 3), "case", "plastic");
    /* screwed end plates each side, as thick as sheet */
    flat(B, [[479, 550], [578, 592], [581, 588], [603, 588], [605, 473], [586, 431], [479, 432]], z - 4.6, z, "ends", "plastic", { r: 6, b: 1.2 });
    [[487, 544], [574, 581], [597, 581], [598, 478], [582, 438], [487, 439]].forEach(function (q) { boltZ(B, q[0], q[1], z, 3.6, "bolts", false); });
    if (p.ext) flat(B, [[492, 535], [570, 568], [592, 568], [592, 482], [577, 446], [492, 446]], z - .5, z + 2, "handle", "plastic", { r: 8, b: .8 });
    /* carry strap over the top edge, power plug at the front corner */
    B.add(K.rbox(56, 3, 26, 1.4, 1, 1), "handle", "rubber", mul(T(520, 581, 0), RZ(.41))); [-24, 24].forEach(function (d) { B.add(K.rbox(9, 6, 32, 2, 1, 1), "latch", "steel", mul(T(520 + d * .917, 579.4 + d * .4, 0), RZ(.41))); });
    B.add(K.rbox(12, 24, 34, 3, 1.5, 1), "plug", "plastic", T(616, 560, 24)); B.add(K.rbox(7, 14, 24, 2, 1, 1), "plug", "plastic", T(624, 560, 24));
    return B.group();
  });
  add("batteryTray", "floor", function (ctx, p) {
    var B = new K.Builder(ctx, "batteryTray");
    strip(B, [[472, 434], [472, 422], [590, 420.5], [597, 434]], 62, -2.6, "tray", "powder", { r: 4 });
    [-1, 1].forEach(function (s) { B.add(K.rbox(104, 2.4, 14, 1, .6, 1), "pads", "rubber", T(531, 424.4, s * 40)); });
    both3(function (s) { rod(B, [500, 419, s * 60], [500, 419, s * 78], 4, "tray", "powder", 12); rod(B, [566, 418.6, s * 60], [566, 418.6, s * 78], 4, "tray", "powder", 12); });
    if (p.cover) { flat(B, [[475, 551], [580, 597], [584, 592], [608, 592], [610, 471], [589, 426], [475, 427]], 82.6, 85.6, "cover", "plastic", { r: 7, b: 1, holes: [0, 1, 2, 3].map(function (i) { var x = 500 + i * 24; return K.fillet([[x - 5, 450], [x + 5, 450], [x + 15, 530], [x + 5, 530]], 4, 3).reverse(); }) }); [[486, 545], [600, 584], [600, 477], [486, 437]].forEach(function (q) { boltZ(B, q[0], q[1], 85.6, 4.5, "bolts"); }); }
    return B.group();
  });
  add("motorCover", "plate", function (ctx, p) {
    var B = new K.Builder(ctx, "motorCover"), O = [[472, 420], [588, 418], [535, 303], [470, 303]];
    flat(B, O, 80, 84, "cover", p.spikes ? "alloy" : "powder", { r: 5, b: 1 });
    [[482, 411], [576, 409.6]].forEach(function (q) { boltZ(B, q[0], q[1], 84, 6, "bolts"); }); [[480, 312], [530, 312]].forEach(function (q) { boltZ(B, q[0], q[1], 84, 5, "bolts"); });
    if (p.spikes) { var g = K.lathe([[4.4, 0], [3.6, 2], [0, 10]], 10); for (var r = 0; r < 5; r++) for (var i = 0; i < 6; i++) { var x = 486 + i * 15 + (r % 2) * 7, y = 328 + r * 17; if (x > 526 + (y - 312) * .47 || x > 574) continue; both3(function (s) { B.add(g, "spikes", "alloy", K.along([x, y, s * 84], [0, 0, s])); }); } }
    return B.group();
  });
  add("sidePanels", "infill", function (ctx) { // panel sold for the bike: fills the frame opening flush with the frame
    var B = new K.Builder(ctx, "sidePanels"), Z = function (x, y) { return 91 - 1.6 * sm(60, 110, Math.hypot(x - 545, y - 470)); };
    K.panel(B, [[475, 551], [655, 633], [596, 421], [538, 305], [474, 305]], { z: Z, t: 2.4, e: 3, ret: 7, r: 9, res: 24, zone: "side", kind: "plastic" });
    K.panel(B, [[500, 540], [622, 594], [582, 432], [548, 360], [500, 360]], { z: function (x, y) { return Z(x, y) + 1.8; }, t: 1.8, e: 1.6, ret: 2.6, r: 10, res: 26, zone: "inset", kind: "plastic" });
    [[486, 544], [630, 612], [488, 318], [532, 318]].forEach(function (q) { boltZ(B, q[0], q[1], Z(q[0], q[1]), 5, "bolts"); }); return B.group();
  });

  /* ---------------------------------------------------------------- controller: finned block on the down tubes behind an X cage */
  add("controller", "cage", function (ctx) {
    var B = new K.Builder(ctx, "controller"), a = Math.atan2(247, 119), c = [698, 560], M = mul(T(c[0], c[1], 0), RZ(a)), put = function (g, z, k, m) { B.add(g, z, k, mul(M, m)); }, i;
    /* local x runs up the tubes, -y points forward */
    put(K.rbox(148, 24, 108, 4, 2.4, 2), "case", "alloy", T(0, 6, 0));
    for (i = 0; i < 13; i++) put(new THREE.BoxGeometry(142, 13, 2.6), "case", "alloy", T(0, -11, lerp(-50, 50, i / 12)));
    [1, -1].forEach(function (s) { put(K.rbox(5, 28, 109, 2, 1, 1), "ends", "alloy", T(s * 75, 5, 0)); });
    [-26, 0, 26].forEach(function (z) { put(K.cyl(4.6, 10, .8, 12), "lugs", "copper", mul(T(-82, 6, z), RZ(PI / 2))); });
    [-30, 6].forEach(function (z) { put(K.rbox(14, 14, 24, 2.5, 1.2, 1), "plugs", "plastic", T(-84, 16, z + 42)); });
    /* the cage: one plate with four windows that leave an X, folded back to the tubes at both sides */
    var W = 88, L0 = -76, L1 = 80, m = 13, t = 8.5, cx = 2, sh = new THREE.Shape(), P = function (x, z) { return new THREE.Vector2(x, z); };
    K.fillet([[L0 + 10, -W + 22], [L0, -W + 40], [L0, W - 40], [L0 + 10, W - 22], [L0 + 32, W], [L1 - 14, W], [L1, W - 16], [L1, -W + 16], [L1 - 14, -W], [L0 + 32, -W]], 7, 3).forEach(function (q, k) { k ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1]); });
    var xi = L0 + m, xa = L1 - m, zi = W - m - 9, k = zi / ((xa - xi) / 2), off = t * Math.sqrt(1 + k * k);
    var win = [[[xi, -zi + 0 + off], [xi, zi - off], [cx - off / k, 0]], [[xa, zi - off], [xa, -zi + off], [cx + off / k, 0]], [[xi + off / k, zi], [xa - off / k, zi], [cx, off]], [[xa - off / k, -zi], [xi + off / k, -zi], [cx, -off]]];
    win.forEach(function (w, n) { var q = w.slice(); if (n === 0) { q = [[xi, -zi + off + 24], [xi, zi - off - 24], [cx - off / k, 0]]; q = [[xi, -(zi - off) * .72], [xi, (zi - off) * .72], [xi + 14, (zi - off) * .72], [cx - off / k, 0], [xi + 14, -(zi - off) * .72]]; } if (n === 2) q[0] = [xi + off / k + 8, zi]; if (n === 3) q[1] = [xi + off / k + 8, -zi]; var h = new THREE.Path(); K.fillet(K.ccw(q), 6, 3).reverse().forEach(function (v, j) { j ? h.lineTo(v[0], v[1]) : h.moveTo(v[0], v[1]); }); sh.holes.push(h); });
    var g = K.ext(sh, 4, 1, 1); put(g, "bracket", "powder", mul(T(0, -27, 0), RX(PI / 2)));
    [1, -1].forEach(function (s) { put(K.rbox(118, 26, 4, 3, 1, 1), "bracket", "powder", T(14, -15, s * (W - 2.4))); for (i = 0; i < 5; i++) { var v = new THREE.Vector3(lerp(L0 + 34, L1 - 10, i / 4), -29, s * (W - 8)).applyMatrix4(M); K.bolt(B, v, [Math.sin(a), -Math.cos(a), 0], 5, "bolts"); } });
    /* two straps that carry the block between the tubes */
    [-44, 44].forEach(function (x) { put(K.rbox(16, 4, 146, 1.5, 1, 1), "bracket", "powder", T(x, 21, 0)); });
    return B.group();
  });

  /* ---------------------------------------------------------------- black cap over the steering head, reads as the front end of the seat */
  add("headCap", "cap", function (ctx) {
    var B = new K.Builder(ctx, "headCap"), top = [[697, 789], [720, 795], [750, 800.5], [772, 803], [781, 800], [785, 791]], n = K.sg(12, 6);
    surf(B, function (u, v) { var f = u * 5, i = Math.min(4, Math.floor(f)), t = f - i, x = lerp(top[i][0], top[i + 1][0], t), y = lerp(top[i][1], top[i + 1][1], t), w = 57 - 17 * sm(745, 786, x), a = v * 1.0, q = Math.min(1, a / .72), z = w * Math.pow(q, .8), low = lerp(765, 789, sm(697, 786, x)); if (a <= .72) return [x, y - 4.5 * Math.pow(q, 6), Math.min(z, w - 1.5)]; return [x, lerp(y - 4.5, low, (a - .72) / .28), w - 1.5 + 1.5 * sm(0, 1, (a - .72) / .28)]; }, 14, 16, "pan", "plastic");
    [[730, 789, 54.8], [764, 795, 47]].forEach(function (q) { boltZ(B, q[0], q[1], q[2], 4, "pan", false); });
    return B.group();
  });

  /* ---------------------------------------------------------------- fenders */
  function shell(ctx, S, th, zone, kind) { return ctx.loft(S, { open: true, thickness: th, zone: zone, kind: kind || "plastic", steps: ctx.light ? 2 : 4, ringSteps: 1 }); }
  add("rearFender", "blade", function (ctx, p) {
    var G = ctx.group(), B = new K.Builder(ctx, "rearFender"), ext = p.ext || 0, wide = p.wide || 0;
    /* x, middle, top of the side fin, half width */
    var R = [[158, 676, 678, 52], [128, 668, 672, 58], [96, 672, 679, 61], [62, 682, 700, 65], [40, 693, 724, 68], [14, 704, 733, 70], [-20, 714, 735.5, 68], [-58, 719.5, 736, 62], [-100, 724, 737, 52], [-128 - ext * .7, 728 - ext * .08, 736 - ext * .08, 40], [-143 - ext, 732 - ext * .13, 734 - ext * .13, 27], [-150 - ext, 734 - ext * .15, 733.6 - ext * .15, 12]];
    var z = [-1, -.97, -.9, -.8, -.68, -.4, 0, .4, .68, .8, .9, .97, 1], h = [1, .93, .55, .18, 0, .02, .05, .02, 0, .18, .55, .93, 1];
    G.add(shell(ctx, R.map(function (r) { var w = r[3] + (r[0] < 60 ? wide : wide * .3); return z.map(function (k, i) { return [r[0] + (Math.abs(k) > .9 ? 1.5 : 0), r[1] + 3 + (r[2] - r[1] - 3) * h[i], k * w]; }); }), 3.4, "fender"));
    /* stiffening ridge under the middle, bolts up into the subframe plates */
    [-16, 16].forEach(function (q) { hose(B, [[130, 667, q], [96, 670, q], [62, 680, q], [14, 702, q], [-58, 717, q], [-96, 722, q]], 5, "fender", "plastic", 18); });
    both3(function (s) { rod(B, [128, 671, s * 50], [128, 667, s * 72], 5, "fender", "plastic", 12); K.bolt(B, [140, 673.4, s * 38], [.2, 1, 0], 5, "bolts"); K.bolt(B, [106, 673.8, s * 38], [-.1, 1, 0], 5, "bolts"); });
    if (p.guard) { // mud guard in front of the wheel, under the shock
      var Q = [[286, 420, 34], [262, 452, 46], [236, 486, 54], [206, 520, 56], [172, 556, 54], [146, 596, 50], [134, 640, 46], [130, 664, 44]]; G.add(shell(ctx, Q.map(function (r) { return [-1, -.86, -.5, 0, .5, .86, 1].map(function (k) { var e = Math.pow(Math.abs(k), 4) * 11; return [r[0] - e * .7, r[1] - e * .7, k * r[2]]; }); }), 2.8, "flap"));
      both3(function (s) { K.bolt(B, [132, 652, s * 24], [1, .1, 0], 5, "bolts"); });
    }
    return join(G, B.group());
  });
  add("frontFender", "beak", function (ctx, p) {
    var G = ctx.group(), B = new K.Builder(ctx, "frontFender"), tip = p.tip || 0, F = window.BikeFront.frameOf(ctx.geo), yb = F.lowTop - F.lowH;
    /* long front beak: x, crown, lower edge at the side, half width. The lower edge steps up half way along */
    var R = [[877, 692, 676, 38], [889, 698, 668, 47], [906, 703.5, 657, 57], [935, 702, 657.5, 63], [972, 696.5, 660, 65], [1012, 690, 659, 65], [1032, 686, 657, 64.5], [1046, 681.5, 663, 62], [1080, 669, 648, 54], [1110, 654, 636, 43], [1136 + tip * .5, 638 - tip * .2, 624 - tip * .2, 31], [1156 + tip, 624 - tip * .5, 616 - tip * .5, 17], [1167 + tip, 615 - tip * .6, 612 - tip * .6, 5]];
    var z = [-1, -.985, -.94, -.84, -.66, -.4, -.2, 0, .2, .4, .66, .84, .94, .985, 1], h = [1, .72, .4, .17, .07, .05, 0, -.03, 0, .05, .07, .17, .4, .72, 1];
    G.add(shell(ctx, R.map(function (r) { return z.map(function (k, i) { return [r[0], r[1] - (r[1] - r[2]) * h[i], k * r[3]]; }); }), 3, "fender"));
    /* rear tongue: a separate curved blade behind the fork, down to a point */
    var a = fork(ctx, 34, yb - 4, 0), b = fork(ctx, 6, yb - 4, 0), Q = [[a[0], a[1], 44, 5], [b[0], b[1], 52, 10], [792, 609, 54, 16], [770, 586, 51, 19], [754, 558, 42, 18], [743, 532, 27, 13], [738, 514, 9, 5]];
    G.add(shell(ctx, Q.map(function (r, i) { var u = Q[Math.max(0, i - 1)], v = Q[Math.min(Q.length - 1, i + 1)], tx = v[0] - u[0], ty = v[1] - u[1], l = Math.hypot(tx, ty), nx = -ty / l, ny = tx / l; return [-1, -.96, -.8, -.5, 0, .5, .8, .96, 1].map(function (k) { var e = r[3] * Math.pow(Math.abs(k), 5); return [r[0] + nx * e, r[1] + ny * e, k * r[2]]; }); }), 3, "fender"));
    /* carrier: strap from the lower clamp to the beak, four bolts */
    var c0 = fork(ctx, 30, yb - 1.5, 0), c1 = fork(ctx, F.off + 14, yb - 1.5, 0), c2 = fork(ctx, F.off + 30, yb + 20, 0); strip(B, [[c0[0], c0[1]], [c1[0], c1[1]], [c2[0] + 6, c2[1] + 6], [914, 697], [946, 696.5]], 24, 3, "wedge", "plastic", { r: 9 });
    both3(function (s) { K.bolt(B, [926, 703, s * 16], [0, 1, 0], 5, "hardware"); [[34, 24], [10, 30]].forEach(function (q) { K.bolt(B, fork(ctx, q[0], yb - 7.4, s * q[1]), K.V3(fork(ctx, 0, -1, 0)).sub(K.V3(fork(ctx, 0, 0, 0))).toArray(), 5.5, "hardware"); }); });
    return join(G, B.group());
  });

  /* ---------------------------------------------------------------- blank six-sided front plate on its own fork bands */
  add("numberPlate", "board", function (ctx) {
    var B = new K.Builder(ctx, "numberPlate"), a = [829, 858], b = [893, 706], d = K.V3([b[0] - a[0], b[1] - a[1], 0]).normalize(), n = new THREE.Vector3(-d.y, d.x, 0), M = new M4().makeBasis(new THREE.Vector3(0, 0, -1), d.clone().negate(), n).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0), h = 82.5;
    if (M.determinant() < 0) M.makeBasis(new THREE.Vector3(0, 0, 1), d.clone().negate(), n).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
    var O = [[-75, h], [75, h], [82, h - 55], [31, -h], [-31, -h], [-82, h - 55]], I = [[-65, h - 10], [65, h - 10], [70, h - 53], [25, -h + 12], [-25, -h + 12], [-70, h - 53]];
    B.add(K.ext(K.poly(K.fillet(K.ccw(O), 9, 4)), 4, 1.3, 2), "plate", "plastic", M); B.add(K.ext(K.poly(K.fillet(K.ccw(I), 8, 4)), 2, .7, 1), "field", "plastic", mul(M, T(0, 0, 2)));
    [[-52, h - 22], [52, h - 22], [0, -h + 24]].forEach(function (q) { var v = new THREE.Vector3(q[0], q[1], 2.8).applyMatrix4(M); K.bolt(B, v, n.toArray(), 5, "hardware"); });
    /* bands round both fork tubes and arms to the back of the board */
    var F = window.BikeFront.frameOf(ctx.geo), up = K.V3(fork(ctx, 0, 1, 0)).sub(K.V3(fork(ctx, 0, 0, 0))).toArray(), R = F.R, y = 96;
    both3(function (s) { var c = fork(ctx, F.off, y, s * F.half), e = fork(ctx, F.off + R + 4, y, s * (F.half - 6)), v = new THREE.Vector3(s * 58, (y - 70), -2).applyMatrix4(M); B.add(K.ring(R + 5, R + .2, 17, 1, 34), "plate", "plastic", K.along(c, up)); B.add(K.rbox(30, 13, 12, 3, 1.2, 1), "plate", "plastic", mul(T((e[0] + v.x) / 2, (e[1] + v.y) / 2, s * 68), RZ(Math.atan2(v.y - e[1], v.x - e[0])))); K.bolt(B, fork(ctx, F.off, y, s * (F.half + R + 5)), [0, 0, s], 5, "hardware"); });
    return B.group();
  });

  /* ---------------------------------------------------------------- controls */
  add("handlebar", "highRise", function (ctx, p) {
    var q = Object.assign({}, p); delete q.pad; var G = shared("handlebar", "mx", ctx, q), B = new K.Builder(ctx, "barPad"), BL = window.BikeFront.barLine(ctx), g0 = BL.F.M, c = new THREE.Vector3(BL.x0, BL.y0, 0).applyMatrix4(g0), pc = K.V3(ctx.P.barPadCentre), r = ctx.S.barPadDia / 2, L = ctx.S.barPadLen, m = K.along([pc.x, pc.y, 0], [0, 0, 1]);
    if (p.pad === "box") { B.add(K.rbox(70, 46, L, 16, 9, 3), "pad", "vinyl", mul(T(pc.x, pc.y, 0), RZ(-.3))); [-64, 64].forEach(function (z) { B.add(K.rbox(72, 48, 15, 16, 2, 2), "padStrap", "rubber", mul(T(pc.x, pc.y, z), RZ(-.3))); }); }
    else { B.add(K.lathe([[0, -L / 2], [r - 9, -L / 2], [r - 3, -L / 2 + 3], [r, -L / 2 + 10], [r, L / 2 - 10], [r - 3, L / 2 - 3], [r - 9, L / 2], [0, L / 2]], 40), "pad", "vinyl", m); [-1, 1].forEach(function (s) { B.add(K.ring(r + .9, r - 2, 13, .8, 40), "padStrap", "rubber", mul(m, T(0, s * 66, 0))); B.add(K.ring(r + .7, r - 2, 1.6, .5, 40), "padStrap", "rubber", mul(m, T(0, s * 96, 0))); }); }
    /* its own cross mount: two plates from the bar clamp up into the pad */
    both3(function (s) { var z = s * 14; B.add(K.ring(BL.h.clampDia / 2 + 5, BL.h.clampDia / 2, 8, .8, 28), "crossbar", "alloy", K.along([c.x, c.y, z], [0, 0, 1])); var v = pc.clone().sub(c), l = v.length() - r + 8, u = v.clone().normalize(); B.add(K.rbox(l, 15, 6, 4, 1, 1), "crossbar", "alloy", mul(T(c.x + u.x * (l / 2 + 8), c.y + u.y * (l / 2 + 8), z), RZ(Math.atan2(u.y, u.x)))); K.bolt(B, [c.x - u.y * 0 + 13, c.y + 4, z], [1, .3, 0], 4, "hardware"); });
    return join(G, B.group());
  });
  /* small square screen just inside the right grip, tipped back to the rider */
  add("display", "square", function (ctx, p) {
    var B = new K.Builder(ctx, "display"), BL = window.BikeFront.barLine(ctx), q = onBar(ctx, BL.thr - (p.joined ? 0 : 2), 1), w = p.joined ? 58 : 50, h = p.joined ? 58 : 44, up = K.V3([.62, .78, 0]), n = K.V3([-.78, .62, 0]), c = K.V3(q.p).addScaledVector(up, 24).addScaledVector(n, 21), M = new M4().makeBasis(new THREE.Vector3(0, 0, 1), up, n).setPosition(c), P = function (g, z, k, x, y, d) { B.add(g, z, k, mul(M, T(x, y, d))); };
    P(K.rbox(w, h, 20, 7, 2.6, 2), "case", "plastic", 0, 0, 0); P(K.rbox(w - 5, h - 5, 1.6, 5, .6, 1), "bezel", "plastic", 0, 0, 10.4); P(K.rbox(w - 13, h - 17, 1, 2.5, .2, 1), "screen", "screen", 0, 3, 11.4);
    /* number bars, battery bars and two keys under the glass */
    var seg = function (x, y, a, b) { P(new THREE.BoxGeometry(a, b, .5), "readout", "lamp", x, y, 12); }; [-8, 4].forEach(function (x) { seg(x, 11, 7, 1.5); seg(x, 4, 7, 1.5); seg(x, -3, 7, 1.5); seg(x + 3.6, 7.5, 1.5, 6); seg(x - 3.6, .5, 1.5, 6); }); for (var i = 0; i < 4; i++) seg(14, -3 + i * 4.4, 4, 2.6);
    [-11, 11].forEach(function (x) { P(K.rbox(13, 5, 2, 2, .6, 1), "buttons", "rubber", x, -h / 2 + 6.5, 11.4); });
    /* foot on the throttle housing and the lead */
    var f = K.V3(q.p).addScaledVector(n, 14).addScaledVector(up, 16); B.add(K.rbox(20, 26, 20, 4, 1.6, 1), "mount", "plastic", new M4().makeBasis(new THREE.Vector3(0, 0, 1), up, n).setPosition(f)); B.add(K.ring(25, 20.6, 13, 1, 30), "mount", "plastic", K.along(q.p, q.t));
    var a = K.V3(q.p), e = window.BikeFront.barLine(ctx), g = onBar(ctx, 120, 1).p; hose(B, [[c.x + up.x * -h * .45, c.y - up.y * h * .45, c.z - 6], [a.x + 12, a.y - 28, a.z - 22], [a.x + 18, a.y - 34, a.z - 62], [g[0] + 6, g[1] - 14, g[2]]], 4.4, "seals", "rubber", 18);
    return B.group();
  });
  /* lock barrel under the bar with the key in it and a spare on the ring */
  add("keySwitch", "hanging", function (ctx) {
    var B = new K.Builder(ctx, "keySwitch"), BL = window.BikeFront.barLine(ctx), q = onBar(ctx, BL.lever - 40, 1), p = q.p, x = p[0] - 12, y = p[1] - 14, z = p[2];
    B.add(K.ring(16, BL.r, 14, 1, 28), "body", "plastic", K.along(p, q.t)); B.add(K.rbox(16, 22, 13, 3, 1.4, 1), "body", "plastic", T(p[0] - 5, p[1] - 17, z));
    B.add(K.lathe([[0, 0], [12, 0], [13, 1.4], [13, 24], [11, 26], [0, 26]], 28), "body", "plastic", K.along([x + 5, y - 9, z], [-.2, -1, 0])); var e = [x - .5, y - 36, z]; B.add(K.ring(9.5, 5, 4, .8, 26), "barrel", "steel", K.along(e, [-.2, -1, 0]));
    var key = function (m) { B.add(K.ext(K.poly(K.fillet([[-10, 0], [10, 0], [11, -20], [-11, -20]], 6, 3), [{ x: 0, y: -14, r: 3 }]), 3.4, .8, 1), "key", "plastic", m); B.add(K.rbox(5.4, 24, 1.8, 1, .3, 1), "barrel", "steel", mul(m, T(0, 10, 0))); };
    key(mul(T(e[0] - 3, e[1] - 10, z), RZ(-.2))); B.add(new THREE.TorusGeometry(12, .9, 6, K.sg(26, 14)), "barrel", "steel", mul(T(e[0] - 6, e[1] - 35, z), RY(.7))); key(mul(T(e[0] - 8, e[1] - 58, z + 1), RZ(PI + .1), RY(.8)));
    hose(B, [[p[0], p[1] - 24, z - 6], [p[0] + 16, p[1] - 30, z - 24], [p[0] + 20, p[1] - 20, z - 60]], 4, "lead", "rubber", 12); return B.group();
  });
  /* red magnetic stop button, left, with its long orange cord */
  add("killSwitch", "cord", function (ctx) {
    var B = new K.Builder(ctx, "killSwitch"), BL = window.BikeFront.barLine(ctx), q = onBar(ctx, BL.gripIn - 14, -1), p = q.p, n = K.V3([-.5, .86, 0]), c = K.V3(p).addScaledVector(n, 13);
    B.add(K.ring(17, BL.r, 18, 1.2, 28), "body", "plastic", K.along(p, q.t)); var m = K.along(c.toArray(), n.toArray()); B.add(K.lathe([[0, 0], [15, 0], [16, 1.4], [16, 13], [14.5, 14.5], [0, 14.5]], 30), "body", "plastic", m); B.add(K.lathe([[0, 14.5], [12.4, 14.5], [13.4, 15.6], [13.4, 22], [11.4, 24.4], [0, 24.8]], 30), "button", "plastic", m);
    var t = K.V3(c).addScaledVector(n, 25), z = t.z; B.add(new THREE.TorusGeometry(4.4, 1.1, 6, K.sg(18, 10)), "clip", "steel", mul(T(t.x - 2, t.y + 3, z), RY(.4)));
    hose(B, [[t.x - 3, t.y + 6, z], [t.x - 14, t.y - 2, z - 8], [t.x - 20, t.y - 44, z - 18], [t.x + 2, t.y - 130, z - 14], [t.x + 26, t.y - 220, z - 2], [t.x + 33, t.y - 300, z + 4], [t.x + 32, t.y - 350, z + 5]], 3.4, "cord", "rubber", 46);
    for (var i = 0; i < 9; i++) B.add(new THREE.TorusGeometry(3.6, 1.35, 5, K.sg(12, 7)), "cord", "rubber", mul(T(t.x + 32.6 - i * .05, t.y - 306 - i * 4.1, z + 4.4), RX(PI / 2 + .2)));
    B.add(new THREE.TorusGeometry(9, 1.3, 6, K.sg(22, 12)), "clip", "steel", mul(T(t.x + 32, t.y - 360, z + 5), RY(.5))); return B.group();
  });

  /* ---------------------------------------------------------------- wiring and charge socket */
  add("wiring", "loop", function (ctx, p) {
    var B = new K.Builder(ctx, "wiring"), P = ctx.P, mc = P.motorCentre, H = P.headTop;
    /* three thick leads hang in a loop below the controller and run back under the battery to the motor */
    [-26, 0, 26].forEach(function (z, i) { hose(B, [[656, 484, z], [648, 468, z], [640, 452, z * .95], [628, 446, z * .9], [618, 440, z * .8], [604, 414, z * .7], [586, 392, z * .62], [mc[0] + 62, mc[1] + 36, z * .55], [mc[0] + 46, mc[1] + 34, z * .5]], 10, "phase", "rubber", 26); });
    /* battery leads to the controller */
    [["power", 16], ["ground", 32]].forEach(function (q) { hose(B, [[627, 560, q[1]], [640, 562, q[1]], [652, 540, q[1] - 2], [657, 505, q[1]], [650, 480, q[1] + 8], [660, 478, q[1] + 14]], 8, q[0], "rubber", 22); });
    /* loom up beside the steering head to the bars, and back along the left rail to the tail */
    hose(B, [[664, 480, -34], [648, 500, -44], [656, 560, -48], [676, 640, -50], [684, 700, -46], [690, 752, -34], [706, 792, -26], [722, 830, -20], [736, 862, -16]], 10, "loom", "rubber", 40);
    hose(B, [[648, 520, -47], [634, 600, -54], [560, 610, -56], [470, 584, -56], [410, 566, -56], [372, 566, -62], [300, 598, -62], [220, 630, -60], [150, 654, -56]], 6, "loom", "rubber", 40);
    [[656, 560, -48, .2, 1], [684, 700, -46, .1, 1], [722, 830, -20, .4, 1]].forEach(function (q) { B.add(K.ring(6.6, 4.8, 4, .6, 14), "clips", "plastic", K.along([q[0], q[1], q[2]], [q[3], q[4], 0])); });
    B.add(K.rbox(13, 22, 16, 3, 1.2, 1), "plugs", "plastic", mul(T(738, 868, -15), RZ(-.45))); return B.group();
  });
  add("chargePort", "socket", function (ctx, p) { // where it sits on the real bike is not shown in any picture
    var B = new K.Builder(ctx, "chargePort"), c = [592, 540, -79.5], m = K.along(c, [0, 0, -1]);
    B.add(K.lathe([[0, 0], [14, 0], [14, 3], [12.4, 4.4], [10, 4.4], [10, 9], [0, 9]], 30), "plate", "plastic", m);
    if (p.plug) { B.add(K.lathe([[0, 5], [12, 5], [12, 26], [8, 34], [5, 48], [0, 48]], 26), "housing", "plastic", m); hose(B, [[592, 540, -124], [590, 532, -150], [586, 480, -166], [592, 380, -170], [610, 250, -176], [640, 120, -190], [648, 24, -204], [640, 5, -240], [664, 6, -290], [720, 20, -290]], 6, "lead", "rubber", 50); B.add(K.rbox(150, 60, 82, 8, 4, 2), "housing", "plastic", T(790, 31, -290)); for (var i = 0; i < 8; i++) B.add(new THREE.BoxGeometry(3, 40, 83), "cap", "plastic", T(748 + i * 12, 31, -290)); }
    else { B.add(K.lathe([[0, 5], [12.4, 5], [13, 6], [13, 11], [11.5, 12.4], [0, 12.4]], 28), "cap", "rubber", m); B.add(K.rbox(9, 16, 3, 3, .8, 1), "cap", "rubber", T(592, 525, -84)); }
    return B.group();
  });
})();
