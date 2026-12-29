/* Electro & Co The Rizzler: shapes only this bike has. Millimetres, rear axle at x 0, ground at y 0, +z the rider's right. Every name starts with "rizzler:".
   Nothing global besides BikeParts.add. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["rizzler"] = window.BIKE_DATA["rizzler"] || {};
(function () {
  "use strict";
  var ID = "rizzler:";
  /* ---------------------------------------------------------------- small helpers */
  var PI = Math.PI, TAU = PI * 2;
  /* thin bent sheets can come out inside out: turn any closed shape whose signed volume is negative */
  function outward(m) {
    var G = m.geometry, P = G.attributes.position.array, N = G.attributes.normal, I = G.index, n = I ? I.count : P.length / 3, v = 0, i, a, b, c, t;
    var at = function (k) { return (I ? I.array[k] : k) * 3; }, o = at(0), ox = P[o], oy = P[o + 1], oz = P[o + 2];
    for (i = 0; i < n; i += 3) { a = at(i); b = at(i + 1); c = at(i + 2); var ax = P[a] - ox, ay = P[a + 1] - oy, az = P[a + 2] - oz, bx = P[b] - ox, by = P[b + 1] - oy, bz = P[b + 2] - oz, cx = P[c] - ox, cy = P[c + 1] - oy, cz = P[c + 2] - oz; v += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx); }
    if (v >= 0) return m;
    if (!I) { var L = []; for (i = 0; i < n; i++) L.push(i); G.setIndex(L); I = G.index; }
    for (i = 0; i < n; i += 3) { t = I.array[i + 1]; I.array[i + 1] = I.array[i + 2]; I.array[i + 2] = t; }
    if (N) for (i = 0; i < N.array.length; i++) N.array[i] = -N.array[i];
    return m;
  }
  function add(slot, name, fn) { BikeParts.add(slot, ID + name, function (ctx, p) { var c = Object.create(ctx); c.loft = function (s, o) { return outward(ctx.loft(s, o)); }; return fn(c, p || {}); }); }
  function each(fn) { fn(1); fn(-1); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function flip(pts, s) { return pts.map(function (q) { return [q[0], q[1], (q[2] || 0) * s]; }); }
  /* value at x from a table [[x, v], ...], x rising */
  function tab(T, x) { if (x <= T[0][0]) return T[0][1]; for (var i = 1; i < T.length; i++) if (x <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; }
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
  function named(list, name) { return (list || []).filter(function (t) { return t.name === name; })[0]; }
  function dseg(p, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))), x = a[0] + dx * t, y = a[1] + dy * t; return [Math.hypot(p[0] - x, p[1] - y), x, y]; }
  /* pushes a side view outline off tubes that lie at the same depth. tubes [[pts, distance], ...] */
  function clear(P, tubes, step) {
    var O = [], i, k, N = P.length, cx = 0, cy = 0; P.forEach(function (p) { cx += p[0] / N; cy += p[1] / N; });
    for (i = 0; i < N; i++) { var a = P[i], b = P[(i + 1) % N], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (step || 9))); for (k = 0; k < n; k++) O.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }
    for (k = 0; k < 4; k++) O = O.map(function (p) {
      p = p.slice(); tubes.forEach(function (t) { var B = null, j; for (j = 0; j < t[0].length - 1; j++) { var d = dseg(p, t[0][j], t[0][j + 1]); if (!B || d[0] < B[0]) B = d; }
        if (B[0] < 60) { var ux = p[0] - B[1], uy = p[1] - B[2], l = Math.hypot(ux, uy), ins = (cx - B[1]) * ux + (cy - B[2]) * uy > 0; if (l < .01) { ux = cx - B[1]; uy = cy - B[2]; l = Math.hypot(ux, uy); ins = true; }
          if (ins && l >= t[1]) return; var q = (ins ? 1 : -1) / l * t[1]; p[0] = B[1] + ux * q; p[1] = B[2] + uy * q; } });
      return p; });
    for (k = 0; k < 5; k++) O = O.map(function (p, i) { var a = O[(i + O.length - 1) % O.length], b = O[(i + 1) % O.length]; return [p[0] * .5 + (a[0] + b[0]) * .25, p[1] * .5 + (a[1] + b[1]) * .25]; });
    return O.filter(function (p, i) { var q = O[(i + 1) % O.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.2; });
  }
  function edgeDist(P, x, y) { var m = 1e9; for (var i = 0; i < P.length; i++) m = Math.min(m, dseg([x, y], P[i], P[(i + 1) % P.length])[0]); return m; }
  /* pieces of the line through p along d that lie inside outline P */
  function cutLine(P, p, d) {
    var T = [], i, o = []; for (i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length], ex = b[0] - a[0], ey = b[1] - a[1], D = d[0] * ey - d[1] * ex; if (Math.abs(D) < 1e-9) continue; var t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / D, u = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / D; if (u >= 0 && u < 1) T.push(t); }
    T.sort(function (x, y) { return x - y; }); for (i = 0; i + 1 < T.length; i += 2) o.push([[p[0] + d[0] * T[i], p[1] + d[1] * T[i]], [p[0] + d[0] * T[i + 1], p[1] + d[1] * T[i + 1]]]);
    return o;
  }
  /* bent sheet: runs along [[x, y, halfWidth, crown], ...] in the side view, spans the bike. o: thickness, pow, across, zone, kind, steps */
  function sheet(ctx, L, o) {
    var n = o.across || 14, S = L.map(function (p, i) {
      var a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, R = [], k; if (ny * (o.up || 1) < 0) { nx = -nx; ny = -ny; }
      for (k = 0; k <= n; k++) { var u = k / n * 2 - 1, c = -(p[3] || 0) * Math.pow(Math.abs(u), o.pow || 2.2) + (o.ridge ? (p[4] === undefined ? o.ridge : p[4]) * Math.max(0, 1 - Math.abs(u) * (o.ridgeK || 5)) : 0); R.push([p[0] + nx * c, p[1] + ny * c, u * p[2]]); }
      return R; });
    return ctx.loft(S, { open: true, thickness: o.thickness || 3, zone: o.zone, kind: o.kind || "plastic", steps: o.steps || 3, crease: o.crease });
  }
  function cable(ctx, g, p, dia, zone, kind) { g.add(ctx.tube(p, dia, { zone: zone, kind: kind || "rubber", spline: true, step: Math.max(7, dia), segs: 12 })); }
  /* a shared shape with something added. fn(group, ctx, params) */
  function wrap(slot, name, base, fn) { add(slot, name, function (ctx, p) { var g = BikeParts.get(slot, base)(ctx, p); fn(g, ctx, p); return g; }); }
  function clean(g, test) { var L = []; g.traverse(function (m) { if ((m.isMesh || (m.userData && m.userData.bolt)) && test(m)) L.push(m); }); L.forEach(function (m) { m.parent.remove(m); }); }
  function boxOf(g, zone) { g.updateMatrixWorld(true); var B = new THREE.Box3(); g.traverse(function (m) { if (m.isMesh && m.userData.zone === zone) B.union(new THREE.Box3().setFromObject(m)); }); return B; }
  /* own rear hose: keeps the shared front hose and both ends, runs the rear one through the given points */
  function rearHose(name, run, clips) {
    add("brakeHoses", name, function (ctx, p) {
      var c = Object.create(ctx), g = BikeParts.get("brakeHoses", "hoses")(c, p), path = g.userData.hosePath && g.userData.hosePath.rear, old = ctx.mat("fittings", "black"), i, a, b; if (!path) return g;
      var P = path.map(function (q) { return q.isVector3 ? [q.x, q.y, q.z] : q; }), n = P.length, far = function (q, r) { return Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2]); };
      g.children.slice().forEach(function (m) { if (m.isMesh && (m.userData.zone === "rear" || (m.material === old && m.userData.steer !== true))) g.remove(m); });
      for (i = 0; i < n && far(P[i], P[0]) < 22; i++); a = P[Math.min(i, n - 1)]; for (i = n - 1; i > 0 && far(P[i], P[n - 1]) < 26; i--); b = P[i];
      g.add(ctx.tube([P[0], a].concat(run, [b, P[n - 1]]), p.dia || 5.4, { zone: "rear", kind: p.kind || "rubber", spline: true, step: 9, segs: 10 }));
      (clips || []).forEach(function (k) { var q = run[k], d = run[k + 1], l = far(q, d) / 4; g.add(ctx.tube([q, [q[0] + (d[0] - q[0]) / l, q[1] + (d[1] - q[1]) / l, q[2] + (d[2] - q[2]) / l]], 9, { zone: "fittings", kind: "black", segs: 12 })); });
      return g;
    });
  }
  /* rear sprocket with its own cut-outs, teeth in step with the chain. holes(rootRadius) returns the openings round the axle */
  function sprocket(name, holes, o) {
    add("rearSprocket", name, function (ctx, p) {
      var L = BikeParts.chainLayout(function (id) { return ctx.partParams(id); }, p.teeth ? { rear: p.teeth } : null, ctx.geo), z = L.n.rear, R = L.Rr, rs = L.n.std.rd * .52, st = TAU / z, tip = R + L.pitch * .27, out = [], k, j, n = ctx.light ? 2 : 4;
      for (k = 0; k < z; k++) { var a = L.rearPhase + k * st, c = Math.cos(a), s = Math.sin(a), f = function (x, y) { out.push([x * c - y * s, x * s + y * c]); };
        for (j = 0; j <= n; j++) { var b = PI - 1.05 + 2.1 * j / n; f(R + rs * Math.cos(b), -rs * Math.sin(b)); }
        var m = st / 2, w = L.pitch * .09 / tip; [[tip, m - w], [tip, m + w]].forEach(function (q) { f(q[0] * Math.cos(q[1]), q[0] * Math.sin(q[1])); }); }
      var g = ctx.group(), i = new THREE.Group(), sg = L.A[2] < 0 ? -1 : 1, t = L.n.std.wi * .92; i.position.set(L.A[0], L.A[1], 0); i.userData.spinAxis = { point: [L.A[0], L.A[1], 0], ratio: 1 }; g.add(i);
      i.add(ctx.plate(out, t, { zone: "sprocket", kind: "alloy", z: L.A[2], bevel: .5, holes: holes(R - rs) }));
      for (k = 0; k < (o.bolts || 4); k++) { a = (k + .5) / (o.bolts || 4) * TAU; i.add(ctx.bolt([Math.cos(a) * o.pcd / 2, Math.sin(a) * o.pcd / 2, L.A[2] + sg * t / 2], [0, 0, sg], 6, { zone: "bolts" })); }
      g.userData.teeth = z; g.userData.pitchRadius = R; return g;
    });
  }
  /* cushion lofted from cross sections [x, yBottom, yTop, half width low, half width high, edge radius, crown]. Zones: top, sides */
  function cushion(ctx, g, T, o) {
    o = o || {}; var n = ctx.light ? 4 : 7, tops = [], L = { 1: [], "-1": [] }, all = [];
    T.forEach(function (t) {
      var x = t[0], yb = t[1], yt = t[2], wb = t[3], wt = t[4], c = t[6] || 0, r = Math.min(t[5], (yt - yb) * .8, wt * .8), side = [], top = [], k, a;
      side.push([x, yb, wb - 5], [x, yb + 3, wb]); for (k = 1; k <= 3; k++) side.push([x, lerp(yb + 3, yt - r, k / 4), lerp(wb, wt, Math.sin(k / 4 * PI / 2)) + (o.bulge || 2) * Math.sin(k / 4 * PI)]);
      for (k = 0; k <= 2; k++) { a = k / n * PI / 2; side.push([x, yt - r + Math.sin(a) * r, wt - r + Math.cos(a) * r]); }
      for (k = 2; k <= n; k++) { a = k / n * PI / 2; top.push([x, yt - r + Math.sin(a) * r, wt - r + Math.cos(a) * r]); }
      for (k = 1; k <= 3; k++) top.push([x, yt + c * Math.sin(k / 3 * PI / 2), (wt - r) * (1 - k / 3)]);
      tops.push(top.concat(top.slice(0, -1).reverse().map(function (p) { return [p[0], p[1], -p[2]]; })));
      each(function (s) { L[s].push(side.map(function (p) { return [p[0], p[1], p[2] * s]; })); }); all.push([[x, yb + .4, wb - 6], [x, yb + .4, 6 - wb]]);
    });
    var st = o.steps || 4, A = { open: true, thickness: 2.5, kind: "vinyl", steps: st, crease: 40 };
    g.add(ctx.loft(tops, Object.assign({ zone: "top" }, A))); each(function (s) { g.add(ctx.loft(L[s], Object.assign({ zone: "sides", crease2: 0 }, A))); });
    g.add(ctx.loft(all, Object.assign({ zone: "sides" }, A, { up: 1 })));
    /* closed ends */
    [0, T.length - 1].forEach(function (i) { var R = L[1][i].concat(tops[i].slice(1, -1), L["-1"][i].slice().reverse()), d = i ? -1.2 : 1.2; g.add(ctx.loft([R, R.map(function (p) { return [p[0] + d, p[1], p[2]]; })], { zone: "sides", kind: "vinyl", steps: 1, crease: 30 })); });
    /* seam along both edges */
    if (o.seam) each(function (s) { g.add(ctx.tube(L[s].map(function (q) { var p = q[q.length - 1]; return [p[0], p[1] + .3, p[2] + .5 * s]; }), o.seam, { zone: "thread", kind: "vinyl", spline: true, step: 16, segs: 6 })); });
  }
  /* cast or moulded side piece: flat face that follows zf(x, y), an even bevel round every edge and full walls. loops[0] is the outline, the rest are openings */
  function castPiece(ctx, g, loops, s, zf, t, b, o) {
    var R = [], step = o.step || 7;
    loops.forEach(function (L, q) {
      var A = 0, P = [], i, n = L.length, acc = 0; for (i = 0; i < n; i++) { var c = L[i], d = L[(i + 1) % n], l = Math.hypot(d[0] - c[0], d[1] - c[1]), m = Math.max(1, Math.round(l / (step * 3))); A += c[0] * d[1] - d[0] * c[1]; if (l < .4) continue; for (var k = 0; k < m; k++) P.push([lerp(c[0], d[0], k / m), lerp(c[1], d[1], k / m)]); }
      if (A < 0) P.reverse(); void acc; n = P.length; var sg = q ? -1 : 1;
      var N = P.map(function (p, i) { var a = P[(i + n - 1) % n], c = P[(i + 1) % n], x = c[1] - a[1], y = a[0] - c[0], l = Math.hypot(x, y) || 1; return [x / l * sg, y / l * sg]; });
      var I = P.map(function (p, i) { return [p[0] - N[i][0] * b, p[1] - N[i][1] * b]; });
      for (var it = 0; it < 3; it++) I = I.map(function (p, i) { var a = I[(i + n - 1) % n], c = I[(i + 1) % n]; return [p[0] * .6 + (a[0] + c[0]) * .2, p[1] * .6 + (a[1] + c[1]) * .2]; });
      R.push({ P: P, N: N, I: I });
    });
    var pos = [], nor = [];
    function strip(r, a, b0) { var n = r.P.length; for (var i = 0; i < n; i++) { var j = (i + 1) % n, V = [a(i), a(j), b0(j), a(i), b0(j), b0(i)], T = s > 0 ? [0, 1, 2, 3, 4, 5] : [0, 2, 1, 3, 5, 4]; T.forEach(function (k) { var v = V[k]; pos.push(v[0], v[1], v[2]); nor.push(v[3], v[4], v[5]); }); } }
    R.forEach(function (r, q) {
      var rev = q ? 1 : 0, z = function (p) { return zf(p[0], p[1]); }, k = Math.SQRT1_2;
      function mk(p, dz, i, nx, nz) { return [p[0], p[1], s * (z(p) - dz), r.N[i][0] * nx, r.N[i][1] * nx, s * nz]; }
      var a1 = function (i) { return mk(r.I[i], 0, i, k, k); }, a2 = function (i) { return mk(r.P[i], b * .85, i, k, k); }, w1 = function (i) { return mk(r.P[i], b * .85, i, 1, 0); }, w2 = function (i) { return mk(r.P[i], t, i, 1, 0); }, c1 = function (i) { return mk(r.P[i], t, i, 0, -1); }, c2 = function (i) { return mk(r.I[i], t, i, 0, -1); };
      if (rev) { strip(r, a1, a2); strip(r, w1, w2); strip(r, c1, c2); } else { strip(r, a2, a1); strip(r, w2, w1); strip(r, c2, c1); }
    });
    var G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); G.setIndex(pos.filter(function (v, i) { return i % 3 === 0; }).map(function (v, i) { return i; }));
    g.add(ctx.mesh(G, o.zone, o.kind || "powder"));
    g.add(ctx.panel(R[0].I, { side: s, thickness: t, edge: o.edge || 16, zone: o.zone, kind: o.kind || "powder", zAt: function (x, y) { return s * zf(x, y); }, holes: R.slice(1).map(function (r) { return r.I.slice(); }) }));
  }

  /* ================================================================ FRAME */
  /* inner face of the top rails and lower spars, by x */
  var RAILZ = [[600, 66], [651, 58], [707, 38], [753, 16]], TOPZ = [[651, 72], [707, 52], [753, 30]], LOWZ = [[698, 74], [739, 52], [781, 30]];
  function cheekZ(x, y) { var t = Math.max(0, Math.min(1, (y - 580) / 58)); return lerp(tab(LOWZ, x), tab(TOPZ, x), t) - 3; }
  wrap("frame", "loop", "tubes", function (g, ctx) {
    /* cheek plates between the two upper tubes, just behind the steering head */
    var O = soft([[704, 636, 3], [750, 632, 3], [772, 586, 3], [742, 588, 6], [712, 585, 3]], 5);
    each(function (s) {
      g.add(ctx.panel(O, { side: s, thickness: 4, edge: 9, zone: "frame", kind: "powder", zAt: function (x, y) { return s * cheekZ(x, y); }, holes: s > 0 ? [{ at: [719, 609], r: 11 }] : [] }));
      g.add(ctx.bolt([746, 608, s * (cheekZ(746, 608) + .5)], [.45, .1, s], 5, { zone: "bare", head: "button" }));
      /* big round boss round the pivot, on the inside of each plate */
      g.add(ctx.lathe([[12, 0], [25, 0], [25, 9], [23, 11], [12, 11]], { zone: "frame", axis: [0, 0, -s], at: [361, 280, 84 * s], closed: true, segs: 32 }));
    });
  });

  /* ================================================================ SWINGARM: two round tubes a side in a long triangle, from one small bracket in the middle */
  add("swingarm", "loop", function (ctx) {
    var g = ctx.group(), A = ctx.geo.swingarmTubes, R = named(A, "armRearLoop"), F = named(A, "armFrontTube"), P = ctx.P, Z = "arm";
    each(function (s) {
      [R, F].forEach(function (t) { g.add(ctx.tube(flip(t.pts, s), t.dia, { zone: Z, spline: true, step: 12, segs: 18 })); });
      /* pivot boss outside the frame plate */
      g.add(ctx.lathe([[10, 0], [25, 0], [26, 1], [26, 12], [24, 14], [10, 14]], { zone: Z, axis: [0, 0, s], at: [P.swingPivot[0], P.swingPivot[1], 92.6 * s], closed: true, segs: 36 }));
      g.add(ctx.lathe([[0, 0], [9.9, 0], [9.9, 14.6], [0, 14.6]], { zone: "caps", kind: "black", axis: [0, 0, s], at: [P.swingPivot[0], P.swingPivot[1], 92.6 * s], segs: 20 }));
      g.add(ctx.weld([336, 294.5, 98 * s], [1, .28, 0], F.dia, { zone: Z })); g.add(ctx.weld([336, 261.5, 100 * s], [1, .25, -.05 * s], R.dia, { zone: Z }));
      /* axle plate in the rear bend: long slot, and a hole for a stunt peg */
      var pl = named(ctx.geo.bodyPanels, "axlePlate"), ax = P.rearAxle;
      g.add(ctx.plate(soft(pl.sidePts, 5), pl.zOuter - pl.zInner, { zone: Z, z: s * (pl.zInner + pl.zOuter) / 2, bevel: 1, holes: [soft([[ax[0] - 15, ax[1] - 7.2], [ax[0] + 17, ax[1] - 4.6], [ax[0] + 17, ax[1] + 9], [ax[0] - 15, ax[1] + 6.4]], 6.4), { at: [36, 188], r: 8 }] }));
      g.add(ctx.lathe([[8, 0], [13, 0], [13, 4], [12, 5], [8, 5]], { zone: Z, axis: [0, 0, s], at: [36, 188, 106 * s], closed: true, segs: 24 }));
      /* bracket for the foot of the shock */
      g.add(ctx.plate(soft(named(ctx.geo.bodyPanels, "shockMount").sidePts, 4), 6, { zone: Z, z: 24 * s, bevel: .8, holes: [{ at: [P.shockBottom[0], P.shockBottom[1]], r: 5 }] }));
      g.add(ctx.weld([156, 354.5, 33 * s], [-.35, -.3, s], R.dia, { zone: Z }));
    });
    g.add(ctx.cyl([161, 357.5, -29], [161, 357.5, 29], 25, { zone: Z, segs: 20 }));
    return g;
  });

  /* ================================================================ SEAT BOX, LID, UPPER PANELS */
  add("sidePanels", "box", function (ctx) {
    var g = ctx.group(), K = "plastic", O = soft([[-6, 602, 5], [69, 592], [258, 569], [316, 561, 6], [290, 513, 8], [276, 508, 8], [162, 528], [97, 539], [59, 549], [24, 564, 10]], 12), i;
    g.add(ctx.plate(O, 126, { zone: "side", kind: K, bevel: 2 }));
    each(function (s) {
      /* flat pressed side, split by one upright line near the front */
      g.add(ctx.plate(soft([[8, 594, 4], [240, 565, 4], [228, 523, 4], [100, 545], [62, 555], [30, 567, 8]], 8), 3, { zone: "inset", kind: K, z: 63 * s, bevel: .9 }));
      g.add(ctx.plate(soft([[245, 564.4, 4], [304, 557, 5], [285, 519, 6], [233, 522, 4]], 5), 3, { zone: "inset", kind: K, z: 63 * s, bevel: .9 }));
      /* small lugs along the bottom edge, screwed to the lower rail */
      [[118, 534], [176, 524], [246, 512]].forEach(function (q) {
        g.add(ctx.box([13, 15, 3], { zone: "side", kind: K, at: [q[0], q[1] + 2, 64 * s], rot: [0, 0, -.17], r: 1 })); g.add(ctx.bolt([q[0], q[1] - 1, 65.4 * s], [0, 0, s], 4, { zone: "bolts", head: "button" }));
      });
    });
    return g;
  });
  add("sideShrouds", "lid", function (ctx) {
    var g = ctx.group(), K = "plastic", T = [[581, 676], [608, 675.5], [640, 671], [664, 667], [692, 661.5], [715, 655]];
    /* low lid between seat and steering head: flat top, bevelled sides, narrow at the front */
    g.add(ctx.loft(T.map(function (t) { var w = tab(RAILZ, t[0]) - 1, y = t[1], b = y - 11; return [[t[0], 637, w], [t[0], b, w], [t[0], y, w - 13], [t[0], y, 0], [t[0], y, 13 - w], [t[0], b, -w], [t[0], 637, -w]]; }), { zone: "tank", kind: K, steps: 3, crease: 20 }));
    each(function (s) { [[598, 676], [656, 668.6]].forEach(function (q) { g.add(ctx.bolt([q[0], q[1] - .4, (tab(RAILZ, q[0]) - 24) * s], [.1, 1, 0], 4, { zone: "bolts", head: "button" })); }); });
    /* smooth panel between the two upper tubes, one bolt */
    var O = soft([[526, 516, 4], [592, 621, 8], [606, 630, 8], [694, 630, 4], [694, 592, 6], [676, 586, 8], [634, 564], [536, 514, 6]], 10);
    each(function (s) {
      g.add(ctx.panel(O, { side: s, thickness: 3, edge: 14, zone: "panel", kind: K, zAt: function (x, y, d) { return s * (tab(RAILZ, x) - .8 - 3 * Math.pow(1 - Math.min(1, d / 7), 2)); } }));
      g.add(ctx.bolt([601, 596, 65 * s], [0, 0, s], 6, { zone: "bolts", head: "button" }));
    });
    return g;
  });

  /* ================================================================ BATTERY AND ITS COVERS */
  function coverPlane(y) { return tab([[230, 71.4], [548, 85.8]], y); }
  add("battery", "block", function (ctx) {
    var g = ctx.group(), K = "plastic", O = soft([[424, 312, 8], [416, 332, 8], [498, 460, 8], [560, 494], [640, 526, 8], [650, 516, 6], [645, 380], [640, 326], [616, 272], [600, 258, 8], [560, 262], [492, 298]], 14);
    g.add(ctx.plate(O, 122, { zone: "case", kind: K, bevel: 3 }));
    each(function (s) {
      g.add(ctx.plate(soft([[446, 326], [508, 440], [566, 476], [628, 498], [630, 380], [622, 330], [596, 284], [560, 282], [496, 312]], 14), 3, { zone: "ends", kind: K, z: 61 * s, bevel: 1 }));
      [[430, 320], [636, 512], [606, 270], [506, 458]].forEach(function (q) { g.add(ctx.bolt([q[0], q[1], 61 * s], [0, 0, s], 4, { zone: "bolts", head: "socket" })); });
    });
    return g;
  });
  add("batteryTray", "covers", function (ctx) {
    var g = ctx.group(), K = "plastic", B = ctx.geo.bodyPanels, tubes = ["rearPost", "diagonal", "lowerSpar"].map(function (n) { return [named(ctx.geo.frameTubes, n).pts, 14.2]; });
    var raw = named(B, "batteryCover").sidePts, O = clear(soft(raw, 14), tubes), S = clear(soft(named(B, "batteryCoverBand").sidePts, 10, 5), tubes.map(function (t) { return [t[0], 20.5]; }));
    function roll(d) { return 4.5 * Math.pow(1 - Math.min(1, d / 6), 2); }
    each(function (s) {
      g.add(ctx.panel(O, { side: s, thickness: 3, edge: 18, zone: "cover", kind: K, zAt: function (x, y, d) { return s * (coverPlane(y) - roll(d)); } }));
      /* wide lighter stripe */
      g.add(ctx.panel(S, { side: s, thickness: 1.2, edge: 16, zone: "stripe", kind: K, zAt: function (x, y, d) { return s * (coverPlane(y) + 1 - .5 * (1 - Math.min(1, d / 2))); } }));
      /* four thin grooves, sloping down to the rear */
      var I = clear(O, tubes.map(function (t) { return [t[0], 21]; })), d = [-Math.cos(.5), -Math.sin(.5)];
      [[640, 470], [640, 412], [638, 354], [618, 300]].forEach(function (p) { cutLine(I, p, d).forEach(function (q) {
        g.add(ctx.tube([[q[0][0], q[0][1], s * (coverPlane(q[0][1]) + .1)], [q[1][0], q[1][1], s * (coverPlane(q[1][1]) + .1)]], 1, { zone: "groove", kind: "black", rect: [.9, 2.6, .3], up: [0, 0, 1] }));
      }); });
      ["coverBoltTopR", "coverBoltLowR"].forEach(function (n) { var q = ctx.P[n]; g.add(ctx.bolt([q[0], q[1], s * (coverPlane(q[1]) - .3)], [0, -.045, s], 6, { zone: "bolts", head: "button", washer: true })); });
      /* spacers from the pack to the cover */
      [[655, 529], [576, 246], [440, 336]].forEach(function (q) { g.add(ctx.cyl([q[0], q[1], 62.6 * s], [q[0], q[1], (coverPlane(q[1]) - 3) * s], 12, { zone: "nose", kind: K, segs: 14 })); });
    });
    /* plain case seen behind the rear post */
    g.add(ctx.plate(soft([[443, 557, 5], [494, 594, 6], [546, 594, 8], [492, 508], [434, 416, 6], [421, 414, 5]], 12), 128, { zone: "nose", kind: K, bevel: 3 }));
    /* bevelled box that closes the front of the loop, below the controller */
    g.add(ctx.plate(soft([[607, 210, 5], [619, 214, 8], [639, 248], [658, 288], [673, 330], [677, 366, 5], [659, 366, 4], [655, 332], [638, 292], [617, 256], [605, 240, 4]], 12), 126, { zone: "nose", kind: K, bevel: 6 }));
    return g;
  });

  /* ================================================================ CONTROLLER: finned plate facing forward */
  add("controller", "fins", function (ctx) {
    var g = ctx.group(), q = new THREE.Group(), i, h = 166, w = 118, M = [];
    q.add(ctx.box([12, h, w], { zone: "case", kind: "alloy", at: [0, 0, 0], r: 2 }));
    for (i = 0; i < 24; i++) M.push(new THREE.Matrix4().makeTranslation(11.5, (i - 11.5) * (h - 14) / 23, 0));
    q.add(ctx.instances(ctx.geoOf.box([12, 1.9, w - 8], .5), M, { zone: "case", kind: "alloy" }));
    each(function (s) {
      [-1, 1].forEach(function (t) { q.add(ctx.lathe([[0, 0], [6, 0], [6, 13], [0, 13]], { zone: "case", kind: "alloy", axis: [1, 0, 0], at: [5, t * (h / 2 - 9), s * (w / 2 - 8)], segs: 16 })); q.add(ctx.bolt([18, t * (h / 2 - 9), s * (w / 2 - 8)], [1, 0, 0], 5, { zone: "bolts", head: "socket" })); });
      /* tabs to the front tubes */
      [-52, 54].forEach(function (y) { q.add(ctx.box([5, 16, 14], { zone: "bracket", at: [-4, y, s * (w / 2 + 4)], r: 1 })); });
    });
    /* plugs on the lower edge */
    [-30, 0, 30].forEach(function (z) { q.add(ctx.box([9, 7, 20], { zone: "plugs", kind: "plastic", at: [0, -h / 2 - 1.5, z], r: 1.5 })); });
    q.rotation.z = -.062; q.position.set(690, 456, 0); g.add(q); return g;
  });

  /* ================================================================ MOTOR on the swingarm, plates, orange leads */
  add("motor", "can", function (ctx) {
    var g = ctx.group(), c = ctx.P.motorCentre, R = 64, h = 50, M = [], i, a, m, n = 44;
    g.add(ctx.lathe([[0, -h], [R - 6, -h], [R - 1, -h + 4], [R - 1, -h + 14], [R - 8, -h + 16], [R - 8, h - 13], [R - 1, h - 11], [R - 1, h - 3], [R - 4, h], [R - 12, h], [R - 13, h - 5], [38, h - 5], [36, h], [0, h]], { zone: "case", kind: "alloy", at: c, segs: 60 }));
    for (i = 0; i < n; i++) { a = i / n * TAU; m = new THREE.Matrix4().makeRotationZ(a); m.scale(new THREE.Vector3(10, 2.4, 2 * h - 28)); m.setPosition(c[0] + Math.cos(a) * (R - 5.5), c[1] + Math.sin(a) * (R - 5.5), c[2] + 1.5); M.push(m); }
    /* finned ring in the right face */
    for (i = 0; i < 36; i++) { a = i / 36 * TAU; m = new THREE.Matrix4().makeRotationZ(a); m.scale(new THREE.Vector3(14, 2, 6)); m.setPosition(c[0] + Math.cos(a) * 44.5, c[1] + Math.sin(a) * 44.5, h - 2.5); M.push(m); }
    g.add(ctx.instances(new THREE.BoxGeometry(1, 1, 1), M, { zone: "case", kind: "alloy" }));
    /* smooth round cap on the left */
    g.add(ctx.lathe([[0, 0], [R - 7, 0], [R - 7, 4], [R - 10, 7.5], [R - 24, 9.5], [0, 10.5]], { zone: "caps", kind: "alloy", axis: [0, 0, -1], at: [c[0], c[1], -h], segs: 60 }));
    /* lugs the plates bolt to, and the shaft */
    each(function (s) { ["motorBolt1R", "motorBolt2R", "motorBolt3R"].forEach(function (k) { var q = ctx.P[k]; g.add(ctx.cyl([q[0], q[1], 36 * s], [q[0], q[1], 95.6 * s], 14, { zone: "caps", kind: "alloy", segs: 18 })); }); });
    g.add(ctx.lathe([[0, 0], [24, 0], [24, 4], [22, 6], [13, 7], [13, 10], [0, 10]], { zone: "caps", kind: "alloy", at: [256, 258, h], segs: 32 }));
    g.add(ctx.cyl([256, 258, h], [256, 258, 80], 13, { zone: "shaft", kind: "steel", segs: 18 }));
    /* cable gland, low at the front */
    g.add(ctx.box([14, 26, 60], { zone: "case", kind: "alloy", at: [310, 243, -4], rot: [0, 0, -.42], r: 3 }));
    [-22, -2, 18].forEach(function (z) { g.add(ctx.lathe([[0, 0], [9, 0], [9, 5], [7.5, 8], [0, 8]], { zone: "leads", kind: "rubber", axis: [.913, -.408, 0], at: [315.5, 240.5, z], segs: 18 })); });
    return g;
  });
  add("motorCover", "plates", function (ctx) {
    var g = ctx.group(), O = soft([[227, 305], [242, 301], [239, 272], [243, 254, 8], [262, 238, 10], [284, 244, 8], [306, 254], [309, 218, 8], [294, 211], [256, 203], [245, 196], [229, 197, 8], [213, 220], [216, 266]], 6);
    each(function (s) {
      g.add(ctx.plate(O, 8, { zone: "cover", z: 100 * s, bevel: 1, holes: [{ at: [270, 224], r: 6 }] }));
      ["motorBolt1R", "motorBolt2R", "motorBolt3R"].forEach(function (k) { var q = ctx.P[k]; g.add(ctx.bolt([q[0], q[1], 104 * s], [0, 0, s], 8, { zone: "bolts", washer: true })); });
      /* foot on the front arm tube */
      g.add(ctx.cyl([233, 301, 84 * s], [233, 301, 97 * s], 12, { zone: "cover", segs: 16 })); g.add(ctx.bolt([233, 299, 104 * s], [0, 0, s], 5, { zone: "bolts", head: "button" }));
    });
    return g;
  });
  add("wiring", "leads", function (ctx) {
    var g = ctx.group(), i;
    /* three thick orange motor leads: forward past the pivot, under the plate, up into the battery bay */
    [-24, -4, 16].forEach(function (z, i) { var w = (i - 1) * 13;
      cable(ctx, g, [[321, 237.5, z], [334, 231, z], [358, 219, w - 1], [392, 211, w], [440, 211, w], [486, 222, w], [522, 240, w], [540, 262, w]], 10.5, "power"); });
    [[392, 211], [470, 217]].forEach(function (q) { g.add(ctx.box([11, 14, 40], { zone: "clips", kind: "plastic", at: [q[0], q[1], 0], rot: [0, 0, q[0] > 400 ? .2 : -.05], r: 4 })); });
    /* thin loom from the controller up behind the steering head to the bars */
    cable(ctx, g, [[694, 538, 26], [690, 556, 26], [692, 600, 24], [699, 634, 18], [699, 662, 13], [698, 690, 12], [708, 722, 11], [727, 743, 8]], 8, "loom");
    cable(ctx, g, [[694, 538, -26], [689, 552, -26], [660, 562, -24], [610, 572, -20], [560, 588, -10]], 8, "ground");
    /* tail light lead along the seat box */
    cable(ctx, g, [[320, 566, 20], [330, 560, 26], [410, 572, 30], [440, 552, 30]], 5, "signal");
    g.add(ctx.tube([[691, 585, 24.6], [691.6, 594, 24.2]], 11, { zone: "clips", kind: "plastic", segs: 14 }));
    return g;
  });
  /* rubber plug in the right cheek plate; that it covers the charge port is a guess */
  add("chargePort", "plug", function (ctx) {
    var g = ctx.group(), x = 719, y = 609, z = cheekZ(x, y), n = new THREE.Vector3(.42, .1, 1).normalize(), ax = [n.x, n.y, n.z];
    g.add(ctx.lathe([[0, -8], [9, -8], [9.6, 0], [14.5, .4], [14.5, 2.4], [12, 4.2], [0, 5]], { zone: "cap", kind: "rubber", axis: ax, at: [x, y, z], segs: 30 }));
    g.add(ctx.lathe([[0, -14], [8, -14], [8, -7], [0, -7]], { zone: "housing", kind: "plastic", axis: ax, at: [x, y, z], segs: 20 }));
    g.add(ctx.box([11, 3, 3], { zone: "cap", kind: "rubber", at: [x + n.x * 5.4, y + n.y * 5.4, z + n.z * 5.4], rot: [0, .4, .5], r: 1 }));
    return g;
  });

  /* ================================================================ WHEELS: stepped pressed dishes; sprocket with crossed spokes */
  ["front", "rear"].forEach(function (e) {
    wrap(e + "Rim", "pressed", "dish", function (g, ctx) {
      var a = ctx.P[e + "Axle"]; each(function (s) {
        var q = ctx.lathe([[75.5, 40], [73, 41], [69, 36], [62, 34.5], [59, 30], [50, 29], [47, 33], [39, 34], [36, 31], [30.5, 30.5], [30.5, 27.5], [38, 28], [46, 30], [49, 26], [60, 27], [64, 31.5], [70, 33], [75.5, 37]], { zone: "rim", axis: [0, 0, s], at: a, closed: true, segs: 60 });
        g.add(q); for (var i = 0; i < 4; i++) { var t = (i + .5) / 4 * TAU; g.add(ctx.bolt([a[0] + Math.cos(t) * 54.5, a[1] + Math.sin(t) * 54.5, s * 29.4], [0, 0, s], 7, { zone: "nuts" })); }
      });
    });
  });
  sprocket("truss", function (root) {
    var H = [{ at: [0, 0], r: 26 }], n = 12, i, ri = 41, ro = root - 5, st = TAU / n, w = .075;
    function P(r, a) { return [Math.cos(a) * r, Math.sin(a) * r]; }
    for (i = 0; i < n; i++) { var a = i * st;
      /* wide side out, then wide side in */
      H.push(soft([P(ro, a + w), P(ro + .6, a + st / 2), P(ro, a + st - w), P(ri + 7, a + st / 2)], 2.4, 2));
      H.push(soft([P(ri, a - st / 2 + w * 1.7), P(ri - .3, a), P(ri, a + st / 2 - w * 1.7), P(ro - 11, a)], 2.4, 2)); }
    for (i = 0; i < 4; i++) H.push({ at: P(33, (i + .5) / 4 * TAU), r: 3.2 });
    return H;
  }, { pcd: 66, bolts: 4 });

  /* ================================================================ FRONT END */
  /* half-round guard over the front of each lower leg, and a thin gold ring at the seal */
  wrap("fork", "usd", "usd", function (g, ctx) {
    var F = BikeFront.frameOf(ctx.geo), W = function (x, y, z) { var v = new THREE.Vector3(x, y, z).applyMatrix4(F.M); return [v.x, v.y, v.z]; }, u = new THREE.Vector3(0, 1, 0).transformDirection(F.M), ax = [u.x, u.y, u.z];
    each(function (s) {
      g.add(ctx.lathe([[17, 0], [21, 0], [21.6, 1], [21.6, 4], [21, 5], [17, 5]], { zone: "ring", kind: "alloy", axis: ax, at: W(F.off, F.outerBottom - 6.5, F.half * s), closed: true, segs: 32 }));
      var S = [], i, k, y0 = F.axle.y + 40, y1 = F.outerBottom - 12;
      for (i = 0; i <= 6; i++) { var t = i / 6, y = lerp(y0, y1, t), r = 25 + 2.5 * Math.sin(t * PI), a0 = lerp(-18, -14, t), a1 = lerp(150, 140, t) - (i === 6 ? 24 : i === 0 ? 16 : 0), R = []; for (k = 0; k <= 12; k++) { var a = lerp(a0, a1, k / 12) * PI / 180; R.push(W(F.off + Math.cos(a) * r, y, s * (F.half + Math.sin(a) * r))); } S.push(R); }
      g.add(ctx.loft(S, { open: true, thickness: 2.6, zone: "guard", kind: "plastic", steps: 2 }));
      [[18, y0 + 9], [100, y0 + 9], [40, y1 - 10]].forEach(function (q) { var a = q[0] * PI / 180, d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a) * s).transformDirection(F.M); g.add(ctx.bolt(W(F.off + Math.cos(a) * 25.8, q[1], s * (F.half + Math.sin(a) * 25.8)), [d.x, d.y, d.z], 4, { zone: "hardware", head: "button" })); });
    });
  });
  /* fat round pad on the crossbar */
  wrap("handlebar", "pad", "mx", function (g, ctx) {
    var c = boxOf(g, "crossbar").getCenter(new THREE.Vector3()), S = ctx.S.barPadBox, r = S[0] / 2, h = S[2] / 2, a = [c.x + 2, c.y + 1, 0];
    g.add(ctx.lathe([[0, -h], [r - 9, -h], [r - 3, -h + 2.5], [r, -h + 8], [r, h - 8], [r - 3, h - 2.5], [r - 9, h], [0, h]], { zone: "pad", kind: "vinyl", at: a, segs: 40 }));
    g.add(ctx.box([5, 2, 2 * h - 20], { zone: "padStrap", kind: "rubber", at: [a[0] - r + .4, a[1], 0], r: .8 }));
  });
  /* six-sided shield with a fold down the middle: pointed top, widest a third of the way down, narrow foot */
  add("numberPlate", "shield", function (ctx) {
    var g = ctx.group(), K = "plastic";
    var S = [[727, 10, 809, 806], [716, 34, 815, 809], [694, 74, 823.5, 813.5], [672, 95, 831.5, 821.5], [654, 90, 838, 828], [625, 73, 851, 842], [606, 61, 861, 852.5], [588, 51, 871, 863.5]];
    g.add(ctx.loft(S.map(function (q) { var y = q[0], w = q[1], c = q[2], e = q[3]; return [[e, y, w], [lerp(c, e, .5), y, w * .5], [c, y, 0], [lerp(c, e, .5), y, -w * .5], [e, y, -w]]; }), { open: true, thickness: 3.4, zone: "plate", kind: K, steps: 1, crease: 12, side: 1 }));
    /* bolt in a round recess near the top */
    var n = [.93, .36, 0], c = [822.5, 692, 0];
    g.add(ctx.lathe([[6, 0], [17, 0], [17, 3], [14.5, 3.6], [12.5, 1.4], [6, 1.4]], { zone: "plate", kind: K, axis: n, at: c, closed: true, segs: 32 }));
    g.add(ctx.bolt([c[0] + n[0] * 1.2, c[1] + n[1] * 1.2, 0], n, 6, { zone: "hardware", head: "button" }));
    /* stay back to the upper clamp, and two pads on the legs */
    g.add(ctx.tube([[819, 690, 0], [806, 694, 0], [789, 712, 0]], 1, { zone: "stay", kind: "powder", rect: [3, 26, 1], up: [.3, .95, 0], bend: 10 }));
    each(function (s) { var a = [828, 652, 79 * s], b = [813, 645, 79 * s]; g.add(ctx.cyl(a, b, 13, { zone: "stay", kind: "rubber", segs: 14 })); });
    return g;
  });
  /* flat duck-bill, and a separate tongue behind the fork */
  add("frontFender", "bill", function (ctx) {
    var g = ctx.group();
    g.add(sheet(ctx, [[881, 583, 46, 3], [893, 583.5, 56, 6], [912, 583, 61, 8], [940, 580, 60, 9], [966, 575, 54, 9], [990, 570, 43, 7], [1008, 566.5, 29, 4], [1019, 564.5, 14, 1.5]], { zone: "fender", thickness: 3.4, ridge: 5, ridgeK: 6, across: 18 }));
    /* underside rib and the tab on the lower clamp */
    g.add(ctx.plate(soft([[880, 580], [960, 572], [940, 562], [902, 560], [880, 566]], 5), 4, { zone: "fender", kind: "plastic", z: 0, bevel: .6 }));
    g.add(ctx.tube([[846, 564.6, 0], [866, 574.6, 0], [882, 580.5, 0]], 1, { zone: "fender", kind: "plastic", rect: [4, 66, 1.4], up: [-.45, .9, 0], bend: 12 }));
    each(function (s) { g.add(ctx.bolt([855, 571.2, 22 * s], [-.435, .9, 0], 6, { zone: "bolts", head: "button" })); });
    g.add(sheet(ctx, [[846, 527, 40, 0], [824, 515, 46, 2], [800, 499, 49, 6], [778, 475, 48, 9], [757, 450, 43, 9], [744, 432, 34, 7], [737, 421, 20, 3]], { zone: "fender", thickness: 3.2, up: 1, ridge: 3, ridgeK: 6, across: 16 }));
    each(function (s) { g.add(ctx.cyl([842, 525, 30 * s], [839, 532, 30 * s], 13, { zone: "fender", kind: "plastic", segs: 14 })); g.add(ctx.bolt([843.4, 522.6, 30 * s], [.435, -.9, 0], 6, { zone: "bolts", head: "button" })); });
    return g;
  });

  /* ================================================================ REAR: blade, inner guard, tail light, hose */
  add("rearFender", "blade", function (ctx) {
    var g = ctx.group();
    g.add(sheet(ctx, [[18, 394, 28, 1], [34, 391, 44, 4], [60, 385.5, 52, 7], [90, 377, 54, 8], [112, 369, 46, 6], [126, 363.5, 24, 1], [140, 360, 13, 0]], { zone: "fender", thickness: 3.2, across: 14 }));
    /* tongue bolted over the bracket tube */
    g.add(ctx.tube([[128, 365, 0], [146, 371, 0], [163, 374, 0]], 1, { zone: "fender", kind: "plastic", rect: [4, 26, 1.2], up: [-.2, 1, 0], bend: 12 }));
    g.add(ctx.bolt([150, 374, 0], [-.18, .98, 0], 6, { zone: "bolts", head: "button" }));
    /* curved inner part between tyre and motor */
    g.add(sheet(ctx, [[152, 342, 12, 0], [158, 324, 18, 1], [165, 304, 42, 3], [172, 283, 48, 4], [176.5, 260, 48, 4], [182, 236, 44, 3]], { zone: "flap", thickness: 2.8, across: 12 }));
    return g;
  });
  add("taillight", "block", function (ctx) {
    var g = ctx.group(), q = new THREE.Group();
    q.add(ctx.box([13, 23, 60], { zone: "housing", kind: "plastic", at: [4, 0, 0], r: 3 })); q.add(ctx.box([8, 20, 56], { zone: "lens", kind: "glass", at: [-5, 0, 0], r: 3 }));
    [-18, 0, 18].forEach(function (z) { q.add(ctx.box([1.2, 13, 13], { zone: "leds", kind: "lamp", at: [-8.8, 0, z], r: .5 })); });
    q.rotation.z = -.5; q.position.set(-30, 584, 0); g.add(q);
    /* strap up to the seat pan */
    g.add(ctx.tube([[-24, 586, 0], [-14, 596, 0], [-2, 598, 0]], 1, { zone: "bracket", rect: [3, 30, 1], up: [-.4, .9, 0], bend: 8 }));
    g.add(ctx.bolt([-9, 599, 0], [0, 1, 0], 5, { zone: "bolts", head: "button" }));
    return g;
  });
  rearHose("loop", [[750, 814, -152], [724, 772, -152], [699, 718, -144], [691, 668, -130], [698, 632, -110], [702, 612, -99], [694, 596, -92], [630, 562, -98], [560, 528, -98], [505, 500, -98], [470, 440, -98], [430, 382, -98], [404, 342, -99], [378, 316, -108], [340, 300, -115], [300, 272, -116], [255, 254, -115], [205, 241, -113], [150, 226, -115], [116, 226, -110]], [6, 8, 10, 17, 18]);

  /* ================================================================ SEAT: long flat bench, round hump at the back, sharp nose */
  add("seat", "bench", function (ctx) {
    var g = ctx.group(), T = [[-31, 632, 641, 46, 44, 4], [-26, 630, 654, 60, 57, 12], [-14, 628, 671, 72, 68, 24], [6, 626, 685, 80, 76, 32, 3], [28, 622, 690, 84, 80, 36, 4], [70, 618, 687, 85, 82, 34, 4], [130, 610.5, 680, 86, 83, 30, 3], [206, 601, 671, 86, 84, 26, 2], [306, 589, 656, 85, 83, 22, 1.5], [353, 584, 653.5, 84, 81, 20, 1.5], [402, 582, 654, 82, 78, 20, 1.5], [430, 592, 655.5, 79, 75, 20, 1.5], [470, 608, 660.5, 75, 70, 19, 1.5], [510, 625, 667, 70, 64, 17, 1.5], [545, 641, 674, 65, 57, 13, 1.5], [562, 652, 677.5, 60, 51, 9, 1], [573, 671, 679, 53, 46, 4]];
    cushion(ctx, g, T, { bulge: 1.5 });
    /* pan with feet on the cross tube, quick release knob under the hump */
    g.add(ctx.tube([[-14, 624, 0], [130, 604.5, 0], [306, 584.5, 0], [398, 576.5, 0]], 1, { zone: "pan", kind: "plastic", rect: [4, 122, 1.2], up: [.12, 1, 0], bend: 60 }));
    return g;
  });
})();
