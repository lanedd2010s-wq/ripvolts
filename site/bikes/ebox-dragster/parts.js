/* Ebox Dragster: shapes only this bike has. Positions from geometry.json, millimetres, rear axle at x 0, ground at y 0.
   Rigid loop frame, slab battery leaning in an open cage, finned motor low behind it, chain and guard on the right, discs on the left.
   Every name starts with "ebox-dragster:". Nothing global besides BikeParts.add. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["ebox-dragster"] = window.BIKE_DATA["ebox-dragster"] || {};
(function () {
  "use strict";
  var ID = "ebox-dragster:", PI = Math.PI;
  function add(slot, name, fn) { BikeParts.add(slot, ID + name, function (ctx, p) { return fn(ctx, p || {}); }); }
  /* 1 mm cube for stretched copies; keep stops light mode from thinning something this small away */
  function unit() { var b = new THREE.BoxGeometry(1, 1, 1); b.userData.keep = true; return b; }
  function each(fn) { [1, -1].forEach(fn); }
  function flip(pts, s) { return pts.map(function (q) { return [q[0], q[1], q[2] * s]; }); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  /* rounds the corners of an outline; [x, y, r] overrides r for one corner */
  function soft(P, r, n) {
    var out = [], N = P.length; n = n || 4;
    P.forEach(function (p, i) {
      var a = P[(i + N - 1) % N], b = P[(i + 1) % N], ax = a[0] - p[0], ay = a[1] - p[1], bx = b[0] - p[0], by = b[1] - p[1], la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
      var ang = Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by) / (la * lb)))), rr = p[2] === undefined ? r : p[2], t = Math.min(rr / Math.tan(ang / 2), la * .46, lb * .46);
      if (!(t > .05)) { out.push([p[0], p[1]]); return; }
      var s = [p[0] + ax / la * t, p[1] + ay / la * t], e = [p[0] + bx / lb * t, p[1] + by / lb * t];
      for (var k = 0; k <= n; k++) { var u = k / n, w = 1 - u; out.push([w * w * s[0] + 2 * w * u * p[0] + u * u * e[0], w * w * s[1] + 2 * w * u * p[1] + u * u * e[1]]); }
    });
    return out;
  }
  var T = THREE; function lite(c) { return !!(c.light || c.lite || c.quality === "light"); }
/* ---- crisp forgings and mouldings: a side outline with true corner radii, flat faces and machined bevels.
   P [[x, y, corner radius]...], counter-clockwise for solids, clockwise for holes; zf(x, y) outer face; o.bev rows [inset, drop] from the edge inwards; o.holes the same kind of outline; o.thick depth */
function area2(p) { var a = 0; for (var i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; }
function lane(P, d, r0, n, ed) {
  var N = P.length, A = 1, C = [], i, j, o = [];
  P.forEach(function (p, i) {
    var a = P[(i + N - 1) % N], b = P[(i + 1) % N], la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, ux = (p[0] - a[0]) / la, uy = (p[1] - a[1]) / la, vx = (b[0] - p[0]) / lb, vy = (b[1] - p[1]) / lb;
    var mx = -(uy + vy), my = ux + vx, ml = Math.hypot(mx, my) || 1, k = Math.min(2.4, 1 / Math.max(0.2, ml / 2)), cr = (ux * vy - uy * vx) * A, r = p[2] === undefined ? r0 : p[2];
    C.push([p[0] + mx / ml * k * d * A, p[1] + my / ml * k * d * A, Math.max(0.6, cr > 0 ? r - d * 0.8 : r + d * 0.8), la, lb]);
  });
  function cut(i) { var p = C[i], a = C[(i + N - 1) % N], b = C[(i + 1) % N]; return Math.min(p[2], Math.hypot(p[0] - a[0], p[1] - a[1]) * 0.44, Math.hypot(p[0] - b[0], p[1] - b[1]) * 0.44); }
  for (i = 0; i < N; i++) {
    var p = C[i], a = C[(i + N - 1) % N], b = C[(i + 1) % N], c = cut(i), c2 = cut((i + 1) % N), L = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, l0 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, S = [p[0] + (a[0] - p[0]) / l0 * c, p[1] + (a[1] - p[1]) / l0 * c], E = [p[0] + (b[0] - p[0]) / L * c, p[1] + (b[1] - p[1]) / L * c], F = [b[0] + (p[0] - b[0]) / L * c2, b[1] + (p[1] - b[1]) / L * c2];
    for (j = 0; j <= n; j++) { var t = j / n, w = 1 - t; o.push([w * w * S[0] + 2 * w * t * p[0] + t * t * E[0], w * w * S[1] + 2 * w * t * p[1] + t * t * E[1]]); }
    var m = Math.max(1, Math.ceil(P[i] && C[i][4] / ed)); for (j = 1; j < m; j++) { t = j / m; var h = 0.1 * t * (1 - t) * 4; o.push([lerp(E[0], F[0], t) + (F[1] - E[1]) / L * h, lerp(E[1], F[1], t) - (F[0] - E[0]) / L * h]); }
  }
  return o;
}
function fillFace(P, H, m) {
  function v2(l) { return l.map(function (p) { return new T.Vector2(p[0], p[1]); }); }
  var pts = P.slice(), F = T.ShapeUtils.triangulateShape(v2(P), H.map(v2)); H.forEach(function (h) { pts = pts.concat(h); });
  function ds(a, b) { return Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]); }
  for (var pass = 0; pass < 8; pass++) {
    var mids = {}, out = [], any = false, mid = function (a, b) { if (ds(a, b) < m) return -1; var k = Math.min(a, b) + "_" + Math.max(a, b); if (mids[k] === undefined) { mids[k] = pts.length; pts.push([(pts[a][0] + pts[b][0]) / 2, (pts[a][1] + pts[b][1]) / 2]); any = true; } return mids[k]; };
    F.forEach(function (f) {
      var a = f[0], b = f[1], c = f[2], x = mid(a, b), y = mid(b, c), z = mid(c, a), n = (x >= 0) + (y >= 0) + (z >= 0), t;
      if (!n) { out.push(f); return; } if (n === 3) { out.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); return; }
      while (!(n === 1 ? x >= 0 : z < 0)) { t = a; a = b; b = c; c = t; t = x; x = y; y = z; z = t; }
      if (n === 1) out.push([a, x, c], [x, b, c]); else out.push([a, x, y], [x, b, y], [a, y, c]);
    }); F = out; if (!any) break;
  }
  if (window.BikeKitPB && window.BikeKitPB.relax) window.BikeKitPB.relax(pts, F, 0);
  return F.map(function (f) { var q = f.map(function (i) { return pts[i]; }); return (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0 ? [q[0], q[2], q[1]] : q; });
}
function crisp(ctx, P, s, zf, o) {
  o = o || {}; var L = lite(ctx), ed = (o.edge || 24) * (L ? 1.8 : 1), n = o.n || (L ? 2 : 4), z = typeof zf === "function" ? zf : function () { return zf; }, B = o.bev || [[0, 2], [2, 0]], S = [], th = Math.max(o.thick || 4, B[0][1] + 1.5);
  if (L && B.length > 2) B = [B[0], B[B.length - 1]];
  P = area2(P) < 0 ? P.slice().reverse() : P; var H = (o.holes || []).map(function (h) { return area2(h) < 0 ? h : h.slice().reverse(); });
  var R = B.map(function (b) { return lane(P, b[0], o.r === undefined ? 5 : o.r, n, ed); }), Q = H.map(function (h) { return B.map(function (b) { return lane(h, b[0] * (o.hk || 1), o.hr === undefined ? 4 : o.hr, n, ed); }); });   // a hole runs the other way round, so moving left widens it
  function tri(a, b, c) { if (s > 0) S.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); else S.push(a[0], a[1], -a[2], c[0], c[1], -c[2], b[0], b[1], -b[2]); }
  function rows(K) {
    var W = [K[0].map(function (q) { return [q[0], q[1], z(q[0], q[1]) - th]; })].concat(K.map(function (r, i) { return r.map(function (q) { return [q[0], q[1], z(q[0], q[1]) - B[i][1]]; }); }));
    for (var i = 0; i < W.length - 1; i++) for (var j = 0, N = W[i].length; j < N; j++) { var k = (j + 1) % N; tri(W[i][j], W[i][k], W[i + 1][k]); tri(W[i][j], W[i + 1][k], W[i + 1][j]); }
  }
  rows(R); Q.forEach(rows); var last = B.length - 1;
  fillFace(R[last], Q.map(function (q) { return q[last]; }), ed * 1.7).forEach(function (f) { var a = f.map(function (q) { return [q[0], q[1], z(q[0], q[1]) - B[last][1]]; }); tri(a[0], a[1], a[2]); });
  if (o.back !== false) fillFace(R[0], Q.map(function (q) { return q[0]; }), L ? 1e9 : ed * 3).forEach(function (f) { var a = f.map(function (q) { return [q[0], q[1], z(q[0], q[1]) - th]; }); tri(a[0], a[2], a[1]); });
  return ctx.mesh(ctx.geoOf.soup(S, o.crease || 26), o.zone, o.kind || "powder");
}
  function tubeOf(ctx, name) { return ctx.geo.frameTubes.filter(function (t) { return t.name === name; })[0]; }
  function panelPts(ctx, name) { return ctx.geo.bodyPanels.filter(function (t) { return t.name === name; })[0].sidePts; }
  /* points along a polyline, evenly by length, with the direction */
  function along(P, n) {
    var L = [0], i, o = [], j = 0; for (i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    for (i = 0; i <= n; i++) { var d = L[L.length - 1] * i / n; while (j < P.length - 2 && L[j + 1] < d) j++; var t = (d - L[j]) / (L[j + 1] - L[j]); o.push([lerp(P[j][0], P[j + 1][0], t), lerp(P[j][1], P[j + 1][1], t)]); }
    return o;
  }

  /* ---------------------------------------------------------------- frame: loops, posts, seat rails, brace, welds */
  add("frame", "loop", function (ctx) {
    var g = ctx.group(), Z = { zone: "frame" }, H = ctx.head, L = ctx.S.headTubeLen, d = tubeOf(ctx, "mainLoop").dia;
    function T(pts, dia, o) { g.add(ctx.tube(pts, dia, Object.assign({ zone: "frame", spline: true, step: 13, segs: 18 }, o))); }
    function W(p, dir, dia, n) { g.add(ctx.weld(p, dir, dia, { zone: "frame", r: 2, normal: n })); }
    /* steering head with a ring at each end */
    g.add(ctx.lathe([[16, 0], [23.4, 0], [24, .6], [24, 9], [22, 11], [22, L - 11], [24, L - 9], [24, L - .6], [23.4, L], [16, L]], { zone: "frame", axis: H.dir, at: H.origin, closed: true, segs: 40 }));
    var loop = tubeOf(ctx, "mainLoop").pts.slice(0, -1).concat([[696.5, 457.8, 18]]), post = tubeOf(ctx, "topPost").pts.slice(0, -1).concat([[651, 553, 16.5]]), brace = tubeOf(ctx, "batteryBrace"), rail = tubeOf(ctx, "seatRail").pts;
    each(function (s) {
      T(flip(loop, s), d); T(flip(post, s), tubeOf(ctx, "topPost").dia);
      g.add(ctx.tube(flip(brace.pts, s), brace.dia, { zone: "frame", segs: 14 }));
      var b0 = brace.pts[0], b1 = brace.pts[1], bd = [b1[0] - b0[0], b1[1] - b0[1], (b1[2] - b0[2]) * s];
      W([b0[0] + 7, b0[1] - 2.6, b0[2] * s], bd, brace.dia); W([b1[0] - 4, b1[1] + 1.5, b1[2] * s], bd, brace.dia);
      W([407, 138, 100 * s], [0, 1, 0], d); W([466, 508, 74 * s], [1, .04, 0], d);
      W([636, 553.4, 26 * s], [1, 0, -.42 * s], d); W([684, 450, 32 * s], [.6, .5, -.62 * s], d); W([52, 480, 104 * s], [.05, 1, -.2 * s], d, [0, 1, .5 * s]);
      /* towing pegs on the rear stays: short round stubs with a rolled end */
      var t0 = [-28, 311, 109 * s], t1 = [-62, 300, 111 * s];
      g.add(ctx.tube([t0, t1], 17, { zone: "frame", segs: 18 })); g.add(ctx.tube([[-57, 301.6, 110.7 * s], [-64, 299.4, 111.1 * s]], 21, { zone: "frame", segs: 20 }));
      W([-38, 307.8, 109.6 * s], [-34, -11, 2 * s], 17);
    });
    /* seat rails and the tail loop are one bent tube */
    var r = rail.slice().reverse().map(function (q) { return q.slice(); }); r[r.length - 1] = [4, 489.5, 81];
    T(r.concat([[-13, 487.5, 66], [-21, 486, 38], [-21, 486, -38], [-13, 487.5, -66]], flip(r, -1).reverse()), d);
    /* cross tubes (hidden, placed by reason): front of the cage, foot of the posts, and one under the seat front */
    [[[587, 211, 90], 22], [[407, 131, 100], 22], [[440, 507, 76], 18]].forEach(function (c) {
      var p = c[0]; g.add(ctx.cyl([p[0], p[1], -p[2]], p, c[1], { zone: "frame", segs: 16 })); each(function (s) { W([p[0], p[1], (p[2] - d / 2 - 1) * s], [0, 0, s], c[1]); });
    });
    each(function (s) { g.add(crisp(ctx, [[348, 131, 3], [396, 131, 3], [396, 196, 5], [386, 196, 5]], s, 102.5, { bev: [[0, 1], [1, 0]], thick: 5, holes: [[[378, 141, 6], [388, 141, 6], [388, 165, 5]]], zone: "frame" })); });
    /* tabs the shared pegs and stand bolt to */
    var F = window.BikeFrame, lay = null; try { lay = F && F.layout(ctx); } catch (e) { lay = null; }
    (lay && lay.lugs || []).forEach(function (l) { each(function (s) {
      if (l.side && l.side !== s) return;
      g.add(ctx.plate(l.poly, l.th, { zone: "frame", z: s * (l.z + l.th / 2), bevel: .8, holes: (l.holes || []).map(function (h) { return { at: [h[0], h[1]], r: h[2] }; }) }));
    }); });
    return g;
  });

  /* ---------------------------------------------------------------- flat board under each seat rail */
  add("sidePanels", "boards", function (ctx) {
    var g = ctx.group(), P = panelPts(ctx, "railSidePlate").slice(), O = soft([[60, 485, 2], [471, 505, 2], [456, 468, 8], [282, 463, 14], [267, 436, 14], [241, 414, 14], [42, 404, 10], [47, 440, 30]], 8);
    if (P.length !== 7) O = soft(P, 8);
    each(function (s) {
      var h = new THREE.Group(), OC = [[60, 486, 3], [471, 505, 3], [456, 468, 8], [284, 463, 16], [266, 434, 14], [240, 414, 14], [42, 404, 10], [47, 442, 30]];
      h.add(crisp(ctx, OC, s, 1.6, { bev: [[0, 2.2], [1.4, 0.6], [3, 0]], thick: 4.4, zone: "plate" }));
      h.add(crisp(ctx, [[78, 474, 9], [236, 480, 9], [262, 452, 12], [232, 427, 12], [66, 420, 9]], s, 3.2, { bev: [[0, 1.8], [2.6, 0]], thick: 3, back: false, zone: "plate" }));
      /* folded flange round the free edge, turned in toward the wheel */
      var lip = [[455, 469], [284, 464.5], [266.5, 435.5], [240, 415.5], [44, 405.5]];
      h.add(ctx.tube(lip.map(function (q) { return [q[0], q[1] + 1.2, -6 * s]; }), 1, { zone: "plate", rect: [14, 2.6, 1], up: [0, 0, 1], bend: 14 }));
      [[57, 416], [250, 429], [300, 476], [438, 482]].forEach(function (q) { h.add(ctx.bolt([q[0], q[1], 1.6 * s], [0, 0, s], 5, { washer: true, head: "button", zone: "bolts" })); });
      h.rotation.y = .028 * s; h.position.z = 90 * s; g.add(h);
    });
    return g;
  });

  /* ---------------------------------------------------------------- triangle at the foot of the battery cage */
  add("batteryTray", "gusset", function (ctx) {
    var g = ctx.group(), O = soft([[402, 206], [410, 206, 3], [513, 153, 6], [512, 131], [404, 131]], 2);
    each(function (s) { g.add(ctx.plate(O, 5, { zone: "tray", z: 89 * s, bevel: .8, holes: [soft([[424, 178], [472, 153], [424, 147]], 7)] })); });
    /* sloped floor the battery stands on, with rubber pads */
    var a = Math.atan2(137 - 195, 515 - 406), c = [460.5, 166], n = [-Math.sin(a), Math.cos(a)];
    g.add(ctx.box([112, 4, 176], { zone: "tray", at: [c[0] - n[0] * 5, c[1] - n[1] * 5, 0], rot: [0, 0, a], r: 1 }));
    each(function (s) {
      g.add(ctx.box([88, 3.4, 16], { zone: "pads", kind: "rubber", at: [c[0] - n[0] * 1.6, c[1] - n[1] * 1.6, 34 * s], rot: [0, 0, a], r: 1 }));
      [-38, 38].forEach(function (t) { g.add(ctx.bolt([c[0] + Math.cos(a) * t - n[0] * 7, c[1] + Math.sin(a) * t - n[1] * 7, 70 * s], [-n[0], -n[1], 0], 6, { zone: "bolts" })); });
    });
    return g;
  });

  /* ---------------------------------------------------------------- battery: slab with a ribbed U channel in each face */
  add("battery", "slab", function (ctx) {
    var g = ctx.group(), hw = ctx.S.batteryBox[2] / 2, K = "plastic";
    var body = [[499, 477, 2], [628, 430, 2], [637, 421, 8], [611, 325, 60], [567, 197, 40], [555, 167, 14], [515, 138, 12], [406, 195, 12], [441, 325, 60], [490, 468, 6]];
    var o1 = [[503, 448], [459, 322], [427, 205], [512, 158], [550, 204], [594, 328], [617, 408]], i1 = [[599, 415], [577, 334], [535, 214], [508, 180], [449, 212], [477, 317], [520, 441]];
    var hole = soft(o1.concat(i1), 9);
    g.add(ctx.plate(soft(body, 8), hw * 2 - 8, { zone: "case", kind: K, bevel: 1 }));
    each(function (s) {
      g.add(ctx.plate(soft(body, 8), 5, { zone: "case", kind: K, z: s * (hw - 2.5), bevel: 1.4, holes: [hole] }));
      g.add(ctx.plate(hole, .6, { zone: "groove", kind: "plastic", z: s * (hw - 3.9), bevel: 0 }));
      g.add(crisp(ctx, [[523, 432, 7], [592, 407, 8], [570, 335, 60], [530, 219, 30], [507, 189, 10], [458, 216, 9], [484, 316, 60]], s, hw + 2.2, { bev: [[0, 2], [2.4, 0]], thick: 3, back: false, zone: "case", kind: K }));
      [[530, 421], [583, 402], [505, 200], [467, 222]].forEach(function (c) { g.add(ctx.bolt([c[0], c[1], s * (hw + 2.2)], [0, 0, s], 3.5, { zone: "bolts", head: "socket" })); });
      if (!lite(ctx)) [0, 1, 2, 3, 4].forEach(function (k) { var x = 512 - k * 4.4, y = 300 - k * 13; g.add(crisp(ctx, [[x, y, 2.4], [x + 44, y - 16, 2.4], [x + 42.4, y - 21, 2.4], [x - 1.6, y - 5, 2.4]], s, hw + 2.5, { bev: [[0, 0.3], [0.3, 0]], thick: 2.4, n: 2, back: false, zone: "groove", kind: K })); });   // cooling slots
    });
    /* ribs across the channel */
    var N = 46, A = along(o1, N), B = along(i1.slice().reverse(), N), M = [], m, k;
    for (k = 1; k < N; k++) {
      var p = A[k], q = B[k], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      each(function (s) { m = new THREE.Matrix4().makeRotationZ(a); m.scale(new THREE.Vector3(l + 1, 3.6, 3.6)); m.setPosition((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, s * (hw - 2.6)); M.push(m); });
    }
    g.add(ctx.instances(unit(), M, { zone: "groove", kind: "plastic" }));
    /* lid with a split line, corner screws and a carry handle */
    var lid = soft([[487, 490, 5], [518, 500, 8], [634, 456, 8], [627, 429.5, 4], [500, 475, 4]], 6), u = [.935, -.355], n = [.355, .935];
    g.add(ctx.plate(lid, hw * 2 + 8, { zone: "lid", kind: K, bevel: 3 }));
    g.add(ctx.box([128, 1.4, hw * 2 + 1], { zone: "groove", kind: K, at: [563.5, 451.4, 0], rot: [0, 0, Math.atan2(-.355, .935)], r: 0 }));
    each(function (s) { [[508, 482], [618, 442.5]].forEach(function (c) { g.add(ctx.bolt([c[0], c[1], (hw + 4) * s], [0, 0, s], 5, { zone: "bolts", head: "socket" })); }); });
    var at = function (t, h) { return [518 + u[0] * t + n[0] * h, 500 + u[1] * t + n[1] * h, 0]; };
    g.add(ctx.tube([at(24, -2), at(27, 13), at(86, 13), at(89, -2)], 1, { zone: "handle", kind: "rubber", rect: [26, 6, 2], up: [0, 0, 1], bend: 9 }));
    [23, 90].forEach(function (t) { g.add(ctx.box([13, 4, 34], { zone: "lid", kind: K, at: at(t, 1), rot: [0, 0, Math.atan2(-.355, .935)], r: 1.4 })); });
    /* blue-ringed knob on the right */
    var kp = ctx.P.batteryKnob, z0 = hw + 3.5;
    g.add(ctx.lathe([[0, 0], [16, 0], [16, 2.4], [14.6, 3.6], [0, 3.6]], { zone: "lid", kind: K, at: [kp[0], kp[1], z0], segs: 32 }));
    g.add(ctx.lathe([[11, 0], [14.2, 0], [14.2, 2.6], [13, 3.6], [11, 3.6]], { zone: "ring", kind: K, at: [kp[0], kp[1], z0 + 3], closed: true, segs: 36 }));
    g.add(ctx.lathe([[0, 0], [11.4, 0], [11.4, 9], [10, 10.4], [0, 10.4]], { zone: "knob", kind: K, at: [kp[0], kp[1], z0 + 3], segs: 28 }));
    g.add(ctx.box([4.4, 20, 5], { zone: "knob", kind: K, at: [kp[0], kp[1], z0 + 15], rot: [0, 0, .5], r: 1.4 }));
    return g;
  });

  /* ---------------------------------------------------------------- motor: finned can across the bike, round cap on the left */
  add("motor", "can", function (ctx) {
    var g = ctx.group(), c = ctx.P.motorCentre, R = ctx.S.motorDia / 2, h = ctx.S.motorW / 2 - 3, i, M = [], n = 40;
    g.add(ctx.lathe([[0, -h], [R - 6, -h], [R - 1, -h + 3], [R - 1, -h + 11], [R - 9, -h + 13], [R - 9, h - 13], [R - 1, h - 11], [R - 1, h - 3], [R - 6, h], [0, h]], { zone: "case", kind: "alloy", at: c, segs: 56 }));
    for (i = 0; i < n; i++) { var a = i / n * PI * 2, m = new THREE.Matrix4().makeRotationZ(a); m.scale(new THREE.Vector3(11, 2.6, 2 * h - 22)); m.setPosition(c[0] + Math.cos(a) * (R - 6), c[1] + Math.sin(a) * (R - 6), 0); M.push(m); }
    g.add(ctx.instances(unit(), M, { zone: "case", kind: "alloy" }));
    /* round left cap: stepped, with a ring of screws */
    g.add(ctx.lathe([[0, 0], [R - 5, 0], [R - 5, 5], [R - 8, 8], [R - 18, 9.5], [R - 21, 12.5], [23, 13.5], [21, 12], [0, 12]], { zone: "caps", kind: "alloy", axis: [0, 0, -1], at: [c[0], c[1], -h], segs: 56 }));
    for (i = 0; i < 8; i++) { a = (i + .5) / 8 * PI * 2; g.add(ctx.bolt([c[0] + Math.cos(a) * (R - 12), c[1] + Math.sin(a) * (R - 12), -h - 8.6], [0, 0, -1], 4, { head: "socket", zone: "bolts" })); }
    /* drive end: boss and shaft to the sprocket */
    g.add(ctx.lathe([[0, 0], [30, 0], [30, 5], [28, 7], [15, 8], [15, 12], [0, 12]], { zone: "caps", kind: "alloy", at: [c[0], c[1], h], segs: 40 }));
    g.add(ctx.cyl([c[0], c[1], h], [c[0], c[1], Math.abs(ctx.P.driveSprocket[2]) + 7], 12, { zone: "shaft", kind: "steel", segs: 18 }));
    /* cable gland on top, leaning forward */
    var d = [.24, .97, 0], g0 = [c[0] + d[0] * (R - 9), c[1] + d[1] * (R - 9), 0], g1 = [c[0] + d[0] * (R + 7), c[1] + d[1] * (R + 7), 0];
    g.add(ctx.box([34, 14, 34], { zone: "case", kind: "alloy", at: [c[0] + d[0] * (R - 1), c[1] + d[1] * (R - 1), 0], rot: [0, 0, -.243], r: 3 }));
    g.add(ctx.lathe([[0, 0], [11, 0], [11, 5], [9.4, 7], [9.4, 12], [8, 14], [0, 14]], { zone: "caps", kind: "rubber", axis: d, at: g1, segs: 24 }));
    void g0; return g;
  });
  /* plate and cradle that bolt the motor down across the two lower tubes (hidden: a guess) */
  add("motorCover", "cradle", function (ctx) {
    var g = ctx.group(), c = ctx.P.motorCentre, R = ctx.S.motorDia / 2, tilt = .042, i, arc = [];
    g.add(ctx.box([95, 6, 204], { zone: "mount", at: [279.5, 134.6, 0], rot: [0, 0, tilt], r: 1.2 }));
    each(function (s) {
      [246, 314].forEach(function (x) { g.add(ctx.bolt([x, 137.6 + (x - 279.5) * tilt, 97 * s], [0, 1, 0], 8, { zone: "bolts", washer: true })); });
    });
    /* left saddle follows the can */
    for (i = 0; i <= 14; i++) { var a = lerp(-2.62, -.52, i / 14); arc.push([c[0] + Math.cos(a) * (R + .4), c[1] + Math.sin(a) * (R + .4)]); }
    g.add(ctx.plate([[326, 137], [234, 137]].concat(arc), 8, { zone: "mount", z: -32, bevel: .8 }));
    /* right face plate: four bolts into the motor's drive end */
    g.add(ctx.plate(soft([[234, 136, 2], [328, 136, 2], [336, 200, 26], [322, 252, 26], [254, 252, 26], [240, 200, 26]], 20), 6, { zone: "mount", z: 60, bevel: 1, holes: [{ at: [c[0], c[1]], r: 17 }] }));
    [.6, 2.54, -2.54, -.6].forEach(function (a) { g.add(ctx.bolt([c[0] + Math.cos(a) * 38, c[1] + Math.sin(a) * 38, 63], [0, 0, 1], 6, { head: "socket", zone: "bolts" })); });
    return g;
  });

  /* ---------------------------------------------------------------- long black chain guard: lightning hole and five slanted slots */
  add("chainGuard", "bolt", function (ctx) {
    var g = ctx.group(), P = panelPts(ctx, "chainGuard"), Wn = panelPts(ctx, "chainGuardWindow"), z = 108.5, i, holes = [soft(Wn, 4)], u = [Math.cos(.62), Math.sin(.62)], v = [-u[1], u[0]];
    for (i = 0; i < 5; i++) { var c = [289 - i * 1.5, 160 + i * 24], a = 25 - Math.abs(i - 2) * 2, w = 5; holes.push(soft([[c[0] - u[0] * a - v[0] * w, c[1] - u[1] * a - v[1] * w], [c[0] + u[0] * a - v[0] * w, c[1] + u[1] * a - v[1] * w], [c[0] + u[0] * a + v[0] * w, c[1] + u[1] * a + v[1] * w], [c[0] - u[0] * a + v[0] * w, c[1] - u[1] * a + v[1] * w]], 4.6)); }
    g.add(crisp(ctx, P, 1, z + 2.4, { r: 7, hr: 3.6, hk: 0.3, holes: [Wn].concat(holes.slice(1)), bev: [[0, 2.8], [1.8, 0.8], [4.5, 0]], thick: 5, zone: "guard" }));
    g.add(crisp(ctx, [[2, 242, 3.4], [12, 245.6, 3.4], [172, 247.6, 3.4], [204, 246, 3.4], [204, 239, 3.4], [172, 240.4, 3.4], [16, 238.4, 3.4], [6, 235.6, 3.4]], 1, z + 4.2, { bev: [[0, 2], [2, 0]], thick: 2.6, back: false, zone: "guard" }));
    /* rolled top edge turned in over the chain */
    g.add(ctx.tube([[-14, 246, 105], [13, 251.6, 105], [174, 253.6, 105], [210, 251.8, 105]], 1, { zone: "guard", rect: [9, 2.6, 1], up: [0, 0, 1], bend: 20 }));
    g.add(ctx.tube([[218, 280.4, 105], [304, 280.4, 105], [328, 262, 105]], 1, { zone: "guard", rect: [9, 2.6, 1], up: [0, 0, 1], bend: 14 }));
    /* feet on the lower tube, and a rear stay to the axle plate */
    [[250, 117.8], [314, 120.4]].forEach(function (q) {
      g.add(ctx.plate(soft([[q[0] - 10, q[1] + 6], [q[0] + 10, q[1] + 6], [q[0] + 10, 156], [q[0] - 10, 156]], 4), 3.4, { zone: "bracket", z: z - 3.6, bevel: .5 }));
      g.add(ctx.bolt([q[0], 147, z + 2.4], [0, 0, 1], 6, { washer: true, head: "button", zone: "bolts" }));
    });
    g.add(ctx.plate(soft([[-20, 196], [-2, 196], [0, 224], [-14, 236], [-24, 226]], 5), 3.4, { zone: "bracket", z: z - 3.6, bevel: .5 }));
    g.add(ctx.bolt([-10, 226, z + 2.4], [0, 0, 1], 6, { washer: true, head: "button", zone: "bolts" }));
    return g;
  });

  /* ---------------------------------------------------------------- welded axle plates, sliding blocks and adjusters */
  add("axleBlocks", "plates", function (ctx) {
    var g = ctx.group(), A = ctx.P.rearAxle, O = soft([[-70, 208, 3], [-7, 208, 12], [85, 139, 12], [100, 121, 4], [-20, 118, 4], [-64, 138, 6], [-72, 170, 10]], 6);
    var slot = soft([[A[0] - 16, A[1] - 7.5], [A[0] + 24, A[1] - 7.5], [A[0] + 24, A[1] + 7.5], [A[0] - 16, A[1] + 7.5]], 7);
    each(function (s) {
      g.add(ctx.plate(O, 6, { zone: "plate", z: 99 * s, bevel: 1, holes: [slot, { at: [-44, 186], r: 6 }, { at: [36, 144], r: 7 }] }));
      g.add(ctx.plate(soft([[-15, A[1] - 15], [15, A[1] - 15], [15, A[1] + 15], [-15, A[1] + 15]], 3), 12.6, { zone: "block", kind: "alloy", z: 108.4 * s, bevel: 1, holes: [{ at: [A[0], A[1]], r: 6.4 }] }));
      /* adjuster: tab on the plate, long bolt pushing the block back */
      g.add(ctx.box([5, 22, 15], { zone: "plate", at: [40, A[1], 108.5 * s], r: 1 }));
      g.add(ctx.cyl([14, A[1], 108.5 * s], [58, A[1], 108.5 * s], 6, { zone: "bolts", kind: "steel", segs: 12 }));
      g.add(ctx.bolt([58, A[1], 108.5 * s], [1, 0, 0], 6, { zone: "bolts" })); g.add(ctx.bolt([42.5, A[1], 108.5 * s], [1, 0, 0], 6, { zone: "bolts", nut: true }));
    });
    return g;
  });

  /* ---------------------------------------------------------------- black box under the top tubes (controller inside: a guess) */
  add("controller", "box", function (ctx) {
    var g = ctx.group(), K = "plastic";
    g.add(ctx.plate(soft([[501, 535, 4], [624, 535, 6], [621, 514, 8], [575, 504, 20], [520, 514, 8], [501, 526, 5]], 6), 100, { zone: "case", kind: K, bevel: 4 }));
    /* lid narrows with the tubes; seen from above it is a wedge */
    g.add(ctx.plate(soft([[511, -40], [530, -38], [599, -21], [617, -15], [617, 15], [599, 21], [530, 38], [511, 40]], 5), 15, { zone: "cover", kind: K, bevel: 2.4, at: [0, 541.5, 0], rot: [PI / 2, 0, 0] }));
    each(function (s) {
      g.add(ctx.box([62, 2.4, 1.6], { zone: "case", kind: K, at: [560, 522, 50 * s], r: .6 })); g.add(ctx.box([62, 2.4, 1.6], { zone: "case", kind: K, at: [566, 515, 50 * s], r: .6 }));
      /* clips up to the tubes */
      g.add(ctx.box([14, 14, 5], { zone: "bracket", kind: "powder", at: [534, 539, 51.5 * s], r: 1 })); g.add(ctx.bolt([534, 531, 50 * s], [0, 0, s], 5, { zone: "bolts", head: "button" }));
      g.add(ctx.bolt([524, 549, 28 * s], [0, 1, 0], 4, { zone: "bolts", head: "socket" })); g.add(ctx.bolt([604, 549, 13 * s], [0, 1, 0], 4, { zone: "bolts", head: "socket" }));
    });
    return g;
  });
  /* USB outlet in the left side of the box (its place on the bike is a guess) */
  add("chargePort", "usb", function (ctx) {
    var c = ctx.P.chargePort, s = c[2] < 0 ? -1 : 1, g = ctx.group(), ax = [0, 0, s];
    g.add(ctx.lathe([[0, 0], [11.5, 0], [11.5, 3], [10, 4.6], [8, 4.6], [8, 3.4], [0, 3.4]], { zone: "housing", kind: "plastic", axis: ax, at: c, segs: 30 }));
    [[0, 3.4, 8.6, 3.6], [0, -3.4, 7.4, 2.4]].forEach(function (q) { g.add(ctx.box([q[2], q[3], 1], { zone: "pins", kind: "steel", at: [c[0] + q[0], c[1] + q[1], c[2] + s * 3.6], r: .4 })); });
    g.add(ctx.box([20, 5, 3], { zone: "cap", kind: "rubber", at: [c[0], c[1] + 12.6, c[2] + s * 1.6], r: 1.2 }));
    g.add(ctx.plate(soft([[-10, -8], [10, -8], [10, 8], [-10, 8]], 7), 3, { zone: "cap", kind: "rubber", at: [c[0], c[1] + 14, c[2] + s * 6], rot: [-1.25 * s, 0, 0] }));
    return g;
  });

  /* ---------------------------------------------------------------- wiring: orange motor cable, battery lead, thin loom up to the bars */
  add("wiring", "loom", function (ctx) {
    var g = ctx.group(), c = ctx.P.motorCentre, R = ctx.S.motorDia / 2, d = [.24, .97];
    function C(p, dia, zone) { g.add(ctx.tube(p, dia, { zone: zone, kind: "rubber", spline: true, step: Math.max(7, dia), segs: 12 })); }
    C([[c[0] + d[0] * (R + 16), c[1] + d[1] * (R + 16), 0], [c[0] + d[0] * (R + 34), c[1] + d[1] * (R + 34), 0], [350, 345, 4], [410, 404, 6], [452, 452, 4], [472, 490, 0], [487, 510, 0], [503, 523, 0]], 13, "power");
    [[330, 327, 3], [428, 424, 5.5]].forEach(function (q, i) { g.add(ctx.tube([[q[0] - 4, q[1] - 4.2, q[2]], [q[0] + 4, q[1] + 4.2, q[2]]], 16, { zone: "clips", kind: "plastic", segs: 16 })); void i; });
    /* battery plug and lead */
    g.add(ctx.box([20, 17, 24], { zone: "plugs", kind: "plastic", at: [604, 473, 34], rot: [0, 0, -.363], r: 3 }));
    C([[606, 479, 34], [609, 492, 34], [604, 504, 33], [598, 516, 32]], 10, "loom");
    /* loom: along the left top tube and up to the bar, clear of the key and the clamps */
    C([[596, 522, -46], [604, 528, -58], [600, 560, -60], [592, 604, -52], [606, 640, -56], [640, 648, -60], [652, 640, -60]], 8, "loom");
    g.add(ctx.tube([[601.4, 549, -59.8], [600, 557, -60]], 11, { zone: "clips", kind: "plastic", segs: 14 }));
    return g;
  });

  /* ---------------------------------------------------------------- tyres: the shared balloon, tucked in beside the rim so the calipers clear it */
  ["front", "rear"].forEach(function (e) { ["street", "knobby"].forEach(function (f) {
    add(e + "Tire", f, function (ctx, p) {
      var g = BikeParts.get(e + "Tire", f)(ctx, p), done = [];
      g.traverse(function (m) {
        if (!m.isMesh || m.isInstancedMesh || !m.geometry.attributes.position || done.indexOf(m.geometry) >= 0) return; done.push(m.geometry);
        var a = m.geometry.attributes.position, N = m.geometry.attributes.normal, i, sl, l, x, y, z, r, k, lim;
        for (i = 0; i < a.count; i++) {
          x = a.getX(i); y = a.getY(i); z = a.getZ(i); r = Math.hypot(x, y); if (r > 117 || r < 60) continue;
          k = Math.max(0, Math.min(1, (r - 92) / 25)); lim = 47 + 28 * k * k * (3 - 2 * k); if (Math.abs(z) <= lim) continue;
          a.setZ(i, z < 0 ? -lim : lim); if (N) { sl = 28 * 6 * k * (1 - k) / 25; l = Math.hypot(sl, 1); N.setXYZ(i, -sl * x / r / l, -sl * y / r / l, (z < 0 ? -1 : 1) / l); }
        }
        a.needsUpdate = true;
      });
      /* how far out the wall stands at each radius, read off the carcass itself */
      var wall = {}, host = null, mat = null; g.traverse(function (m) {
        if (!m.isMesh || m.isInstancedMesh || m.userData.zone !== "carcass") return; host = m.parent; mat = m; var a = m.geometry.attributes.position, i; for (i = 0; i < a.count; i++) { var r = Math.round(Math.hypot(a.getX(i), a.getY(i)) / 3), z = Math.abs(a.getZ(i)); if (!(wall[r] >= z)) wall[r] = z; }
      });
      function wz(r) { var k = r / 3, a = Math.floor(k), b = a + 1; while (a > 20 && wall[a] === undefined) a--; while (b < 90 && wall[b] === undefined) b++; return wall[a] === undefined || wall[b] === undefined ? null : lerp(wall[a], wall[b], (k - a) / (b - a)); }
      var top = g.userData.tyreRadius || 180;
      if (host && wz(120) && wz(top - 30)) each(function (s) {
        [[top * 0.655, 2.6, 1.7], [top * 0.7, 1.1, 0.8], [top * 0.72, 1.1, 0.8], [top * 0.815, 1.6, 1]].forEach(function (q) { var r = q[0], w = q[1], h = q[2]; host.add(ctx.lathe([[r - w - 1, wz(r - w - 1) - 1], [r - w, wz(r - w) + h], [r + w, wz(r + w) + h], [r + w + 1, wz(r + w + 1) - 1]].map(function (e) { return [e[0], e[1]]; }), { axis: [0, 0, s], at: [0, 0, 0], zone: "carcass", kind: "rubber", closed: true, segs: lite(ctx) ? 40 : 72 })); });
      });
      return g;
    });
  }); });

  /* ---------------------------------------------------------------- brake hoses: shared front hose and fittings, own rear run inside the left loop */
  add("brakeHoses", "loop", function (ctx, p) {
    var c = Object.create(ctx), g = BikeParts.get("brakeHoses", "hoses")(c, p), path = g.userData.hosePath && g.userData.hosePath.rear, old = ctx.mat("fittings", "black"), i, a, b;
    if (!path) return g;
    var P = path.map(function (q) { return q.isVector3 ? [q.x, q.y, q.z] : q; }), n = P.length, far = function (q, r) { return Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2]); };
    g.children.slice().forEach(function (m) { if (m.isMesh && (m.userData.zone === "rear" || m.material === old)) g.remove(m); });
    for (i = 0; i < n && far(P[i], P[0]) < 22; i++); a = P[Math.min(i, n - 1)]; for (i = n - 1; i > 0 && far(P[i], P[n - 1]) < 30; i--); b = P[i];
    var run = [[606, 700, -112], [600, 652, -84], [600, 604, -73], [608, 548, -70], [616, 480, -74], [614, 412, -78], [590, 312, -80], [567, 214, -74], [550, 166, -74], [522, 132, -76], [494, 118, -78], [440, 112, -82], [404, 110, -84], [322, 108, -89], [232, 106, -92], [186, 122, -93], [142, 168, -92]];
    g.add(ctx.tube([P[0], a].concat(run, [b, P[n - 1]]), p.dia || 5.4, { zone: "rear", kind: p.kind || "rubber", spline: true, step: 9, segs: 10 }));
    [4, 6, 11, 13].forEach(function (k) { var q = run[k], d = run[k + 1], l = far(q, d) / 4; g.add(ctx.tube([q, [q[0] + (d[0] - q[0]) / l, q[1] + (d[1] - q[1]) / l, q[2] + (d[2] - q[2]) / l]], 9, { zone: "fittings", kind: "black", segs: 12 })); });
    return g;
  });

  /* ---------------------------------------------------------------- flat shield between the fork legs, and a board for it */
  function shield(ctx, g) {
    var L = [[695, 611], [728, 553], [764, 460]], n = [], out = [], i, t = 1.7;
    for (i = 0; i < 2; i++) { var dx = L[i + 1][0] - L[i][0], dy = L[i + 1][1] - L[i][1], l = Math.hypot(dx, dy); n.push([-dy / l, dx / l]); }
    var fz = [[-76, -15], [-76, -2.4], [-74.4, -0.5], [-72, 0], [-61, 0], [-57, 2.6], [57, 2.6], [61, 0], [72, 0], [74.4, -0.5], [76, -2.4], [76, -15]], sgn = n[0][0] > 0 ? 1 : -1, rowsS = [];
    [[0, 0], [0.05, 0], [0.12, 0], [0.86, 0], [0.96, 0], [0.04, 1], [0.12, 1], [0.9, 1], [0.95, 1], [1, 1]].forEach(function (q, k) {
      var a = L[q[1]], b = L[q[1] + 1], w = k < 3 ? 0 : k === 3 ? 0.12 : k === 4 ? 0.36 : k === 5 ? 0.64 : k === 6 ? 0.88 : 1, mx = lerp(n[0][0], n[1][0], w) * sgn, my = lerp(n[0][1], n[1][1], w) * sgn, x = lerp(a[0], b[0], q[0]), y = lerp(a[1], b[1], q[0]), up = k < 2 || k > 7 ? 0 : 1;
      if (k === 1 || k === 8) up = 0;
      rowsS.push(fz.map(function (f) { var h = f[1] > 0 ? f[1] * up : f[1]; return [x + mx * (h + t), y + my * (h + t), f[0]]; }));
    });
    g.add(ctx.loft(rowsS, { open: true, thickness: 2.4, steps: 1, crease: 24, zone: "plate" }));
    void out;
    each(function (s) { [[.22, 0], [.86, 1]].forEach(function (q) {
      var a = L[q[1]], b = L[q[1] + 1], m = n[q[1]], x = lerp(a[0], b[0], q[0]), y = lerp(a[1], b[1], q[0]), k = m[0] > 0 ? 1 : -1;
      g.add(ctx.lathe([[3.4, 0], [8.4, 0], [8.4, 1.4], [7, 2.2], [3.4, 2.2]], { axis: [m[0] * k, m[1] * k, 0], at: [x + m[0] * t * k, y + m[1] * t * k, 67 * s], closed: true, zone: "hardware", kind: "rubber", segs: 18 })); g.add(ctx.bolt([x + m[0] * (t + 2.2) * k, y + m[1] * (t + 2.2) * k, 67 * s], [m[0] * k, m[1] * k, 0], 5, { head: "button", zone: "hardware" }));
      /* tab back to the leg */
      g.add(ctx.box([16, 14, 20], { zone: "plate", at: [x - m[0] * k * 9, y - m[1] * k * 9, 70 * s], rot: [0, 0, Math.atan2(m[1] * k, m[0] * k)], r: 1.5 }));
    }); });
    return g;
  }
  add("numberPlate", "shield", function (ctx) { return shield(ctx, ctx.group()); });
  add("numberPlate", "board", function (ctx) {
    var g = shield(ctx, ctx.group()), a = Math.atan2(93, 36) - PI / 2; /* lean of the lower part of the shield */
    var b = new THREE.Group(), o = soft([[-92, -84], [92, -84], [100, 20], [78, 92], [-78, 92], [-100, 20]], 14);
    b.add(ctx.plate(o, 3.4, { zone: "field", kind: "plastic", bevel: 1 }));
    each(function (s) { [-52, 58].forEach(function (y) { b.add(ctx.cyl([44 * s, y, -14], [44 * s, y, 0], 11, { zone: "hardware", kind: "rubber", segs: 14 })); b.add(ctx.bolt([44 * s, y, 1.7], [0, 0, 1], 6, { head: "button", zone: "hardware" })); }); });
    b.rotation.set(0, PI / 2, 0); var h = new THREE.Group(); h.add(b); h.rotation.z = PI / 2 - Math.atan2(93, -36) + .0 * a; h.rotation.z = Math.atan2(36, 93); h.position.set(758, 531, 0); g.add(h);
    return g;
  });

  /* ---------------------------------------------------------------- red bands on the rear stays, no words */
  add("graphics", "bands", function (ctx) {
    var g = ctx.group();
    each(function (s) { g.add(ctx.tube(flip([[-21.5, 325, 108.8], [-5, 360, 108], [9.5, 386, 107.4]], s), ctx.S.frameTube + 3, { zone: "mark", kind: "vinyl", spline: true, step: 9, segs: 18, wall: 1.4 })); });
    return g;
  });

  /* ---------------------------------------------------------------- seats: the shared bench, on this bike's outlines */
  function bench(ctx, p, side) {
    var c = ctx; if (side) { c = Object.create(ctx); c.geo = Object.assign({}, ctx.geo, { bodyPanels: ctx.geo.bodyPanels.map(function (b) { return b.slot === "seat" ? Object.assign({}, b, { sidePts: side }) : b; }) }); }
    return BikeParts.get("seat", "bench")(c, Object.assign({ style: "bench" }, p));
  }
  add("seat", "bench", function (ctx, p) { return bench(ctx, Object.assign({ seam: "stitch", edge: 11, upright: [78] }, p)); });
  add("seat", "wedge", function (ctx, p) { return bench(ctx, Object.assign({ seam: "stitch", edge: 12, upright: [70] }, p), [[-24, 504], [-30, 590], [-16, 640], [10, 646], [40, 622], [90, 602], [220, 580], [380, 562], [458, 552], [474, 532], [470, 517], [203, 507], [44, 502]]); });

  /* ---------------------------------------------------------------- bolt-on racks and bars. Their outlines are drawn from the names only */
  function T(ctx, g, pts, dia, bend) { g.add(ctx.tube(pts, dia, { zone: "bar", bend: bend || 28, segs: 16 })); }
  function clamp(ctx, g, p, dir, dia, s) { g.add(ctx.weld(p, dir, dia, { zone: "bar", r: 2 })); void s; }
  add("accessories", "sissy", function (ctx) {
    var g = ctx.group();
    T(ctx, g, [[60, 474, 121], [30, 520, 118], [-46, 640, 104], [-84, 838, 92], [-84, 838, -92], [-46, 640, -104], [30, 520, -118], [60, 474, -121]], 19, 46);
    T(ctx, g, [[-30, 616, 105], [-222, 616, 92], [-222, 616, -92], [-30, 616, -105]], 16, 34);
    [0, 1, 2].forEach(function (i) { T(ctx, g, [[-44, 616, -50 + i * 50], [-222, 616, -50 + i * 50]], 10); });
    each(function (s) { T(ctx, g, [[-190, 614, 92 * s], [-66, 740, 96 * s]], 12); g.add(ctx.box([26, 40, 6], { zone: "bar", at: [52, 474, 121 * s], rot: [0, 0, .3], r: 2 })); [462, 486].forEach(function (y) { g.add(ctx.bolt([52, y, 124 * s], [0, 0, s], 8, { zone: "bolts" })); }); });
    g.add(ctx.box([14, 96, 160], { zone: "pad", kind: "vinyl", at: [-66, 772, 0], rot: [0, 0, .18], r: 6 }));
    return g;
  });
  add("accessories", "rack", function (ctx) {
    var g = ctx.group();
    T(ctx, g, [[-6, 528, 112], [-300, 528, 112], [-300, 528, -112], [-6, 528, -112], [-6, 528, 112]].slice(0, 4), 16, 34); T(ctx, g, [[-40, 528, -112], [-40, 528, 112]], 13);
    [-75, -25, 25, 75].forEach(function (z) { T(ctx, g, [[-40, 528, z], [-300, 528, z]], 10); }); T(ctx, g, [[-170, 519, -112], [-170, 519, 112]], 12);
    each(function (s) { T(ctx, g, [[-58, 302, 124 * s], [-90, 318, 124 * s], [-250, 520, 112 * s]], 14, 24); T(ctx, g, [[52, 470, 122 * s], [20, 524, 118 * s], [-10, 528, 112 * s]], 14, 24); g.add(ctx.cyl([-58, 302, 108 * s], [-58, 302, 134 * s], 25, { zone: "bar", segs: 20 })); g.add(ctx.bolt([-58, 302, 134 * s], [0, 0, s], 8, { zone: "bolts" })); });
    return g;
  });
  add("accessories", "tow", function (ctx) {
    var g = ctx.group();
    T(ctx, g, [[-50, 304, 124], [-236, 300, 124], [-236, 300, -124], [-50, 304, -124]], 22, 44);
    each(function (s) { g.add(ctx.cyl([-58, 302, 108 * s], [-58, 302, 140 * s], 26, { zone: "bar", segs: 20 })); g.add(ctx.bolt([-58, 302, 140 * s], [0, 0, s], 8, { zone: "bolts" })); T(ctx, g, [[-77, 196, 122 * s], [-96, 206, 124 * s], [-196, 296, 124 * s]], 16, 18); });
    g.add(ctx.plate(soft([[-30, -26], [44, -20], [44, 20], [-30, 26]], 8), 8, { zone: "bar", at: [-268, 300, 0], rot: [PI / 2, 0, PI] }));
    g.add(ctx.lathe([[0, 0], [17, 0], [17, 6], [10, 10], [10, 16], [21, 26], [24, 36], [21, 47], [12, 55], [0, 57]], { zone: "ball", kind: "steel", axis: "y", at: [-286, 304, 0], segs: 28 }));
    return g;
  });
  add("accessories", "wheelie", function (ctx) {
    var g = ctx.group();
    each(function (s) {
      T(ctx, g, [[-52, 303, 124 * s], [-90, 292, 124 * s], [-360, 66, 60 * s]], 19, 26); T(ctx, g, [[-40, 116, 127 * s], [-110, 108, 122 * s], [-346, 74, 62 * s]], 19, 26);
      g.add(ctx.cyl([-58, 302, 108 * s], [-58, 302, 138 * s], 26, { zone: "bar", segs: 20 })); g.add(ctx.bolt([-58, 302, 138 * s], [0, 0, s], 8, { zone: "bolts" }));
      g.add(ctx.lathe([[8, -12], [26, -14], [32, -10], [33, 0], [32, 10], [26, 14], [8, 12]], { zone: "wheel", kind: "rubber", at: [-362, 60, 34 * s], closed: true, segs: 32 }));
    });
    g.add(ctx.cyl([-362, 60, -72], [-362, 60, 72], 14, { zone: "bolts", kind: "steel", segs: 16 })); T(ctx, g, [[-210, 192, -94], [-210, 192, 94]], 15);
    return g;
  });
})();
