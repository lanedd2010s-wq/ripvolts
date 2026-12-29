/* Ebox 2.0 V2: shapes only this bike has. Millimetres, rear axle at x 0, ground at y 0, +z the rider's right. Every name starts with "ebox-v2:".
   Nothing global besides BikeParts.add. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["ebox-v2"] = window.BIKE_DATA["ebox-v2"] || {};
(function () {
  "use strict";
  var ID = "ebox-v2:";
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
      if ((ctx.geo.hoseRear || []).length > 1) return BikeParts.get("brakeHoses", "hoses")(ctx, p);   // way points in geometry.json win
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

  function tubesOf(ctx, L, d) { return L.map(function (n) { return [named(ctx.geo.frameTubes, n).pts, d]; }); }
  function outline(ctx, n) { return named(ctx.geo.bodyPanels, n).sidePts; }
  function hood(z, r, w) { return function (d) { return z - r * Math.pow(1 - Math.min(1, d / w), 2); }; }

  /* ================================================================ FRAME: tubes plus the thick smooth casting at the pivot */
  wrap("frame", "cage", "tubes", function (g, ctx) {
    var O = soft([[364, 462, 6], [386, 446, 14], [394, 420, 30], [379, 388, 20], [384, 362, 16], [408, 348, 14], [448, 344, 6], [449, 319, 6], [388, 312, 14], [376, 333, 14], [338, 371, 16], [331, 390, 14], [340, 408, 20], [353, 420, 14], [354, 446, 8]], 8), P = ctx.P.swingPivot;
    each(function (s) {
      g.add(ctx.plate(O, 18, { zone: "frame", z: 87 * s, bevel: 5, holes: [{ at: [P[0], P[1]], r: 11 }] }));
      /* raised ring round the pivot bolt */
      g.add(ctx.lathe([[11, 0], [25, 0], [25, 3], [22, 5.4], [17, 5.4], [15, 3], [11, 3]], { zone: "frame", axis: [0, 0, s], at: [P[0], P[1], 95 * s], closed: true, segs: 40 }));
      g.add(ctx.lathe([[0, 0], [10.8, 0], [10.8, 5], [0, 5]], { zone: "bare", kind: "steel", axis: [0, 0, s], at: [P[0], P[1], 94 * s], segs: 24 }));
      g.add(ctx.bolt([368, 443, 96 * s], [0, 0, s], 8, { zone: "bare" }));
      /* eyes that carry the shock cross tube, hung from the top tube */
      g.add(ctx.plate(soft([[424, 636], [452, 662], [462, 640], [456, 612], [434, 604], [426, 616]], 8), 7, { zone: "frame", z: 60 * s, bevel: 1 }));
    });
  });

  /* ================================================================ SWINGARM: two tubes a side like a long leaf */
  add("swingarm", "leaf", function (ctx) {
    var g = ctx.group(), A = ctx.geo.swingarmTubes, Z = "arm", U = named(A, "armUpper"), D = named(A, "armLower"), P = ctx.P, br = named(A, "bridge"), a = Math.atan2(272 - 225, 90), c = Math.cos(a), n = Math.sin(a), ax = P.rearAxle;
    function T(t, m) { return [ax[0] + t * c - m * n, ax[1] + t * n + m * c]; }
    each(function (s) {
      [U, D].forEach(function (t) { g.add(ctx.tube(flip(t.pts, s), t.dia, { zone: Z, spline: true, step: 13, segs: 18 })); });
      /* end plate with an open slot */
      g.add(ctx.plate(soft([T(-34, 19).concat(5), T(30, 21), T(66, 16).concat(8), T(74, 2).concat(8), T(64, -14).concat(8), T(26, -21), T(-34, -19).concat(5), T(-34, -7).concat(2), T(16, -7).concat(5), T(16, 7).concat(5), T(-34, 7).concat(2)], 6), 11, { zone: Z, z: 88 * s, bevel: 1.2 }));
      g.add(ctx.weld([62, 278, 88 * s], [55, 27, 0], U.dia, { zone: Z })); g.add(ctx.weld([72, 248.5, 88 * s], [55, 17, 0], D.dia, { zone: Z }));
      /* two flat plates tie the tubes, one silver bolt in each */
      g.add(ctx.plate(soft([[213, 361], [256, 366], [240, 306], [209, 293], [213, 324]], 6), 5, { zone: Z, z: 90 * s, bevel: .8, holes: [{ at: [228, 342], r: 5 }] }));
      g.add(ctx.plate(soft([[131, 315], [160, 327], [173, 284], [166, 279], [117, 265], [108, 292]], 6), 5, { zone: Z, z: 90 * s, bevel: .8 }));
      g.add(ctx.bolt([228, 320, 92.5 * s], [0, 0, s], 8, { zone: "bolts", washer: true })); g.add(ctx.bolt([142, 293, 92.5 * s], [0, 0, s], 8, { zone: "bolts", washer: true }));
      /* pivot sleeve */
      g.add(ctx.lathe([[12, 0], [21, 0], [21, 9], [20, 10], [12, 10]], { zone: Z, axis: [0, 0, s], at: [P.swingPivot[0], P.swingPivot[1], 66 * s], closed: true, segs: 30 }));
      /* cheeks of the box that holds the shock foot */
      g.add(ctx.plate(soft([[183, 352, 6], [188, 381, 14], [212, 406, 14], [235, 441, 10], [256, 450, 14], [271, 434, 14], [253, 413, 14], [236, 386, 12], [221, 354, 8]], 8), 9, { zone: Z, z: 33 * s, bevel: 1.4, holes: [{ at: [P.shockBottom[0], P.shockBottom[1]], r: 5 }] }));
    });
    g.add(ctx.cyl([P.swingPivot[0], P.swingPivot[1], -67], [P.swingPivot[0], P.swingPivot[1], 67], 34, { zone: Z, segs: 26 }));
    g.add(ctx.cyl([br.pts[0][0], br.pts[0][1], br.pts[0][2]], br.pts[1], br.dia, { zone: Z, segs: 24 }));
    /* back and floor of the shock box */
    g.add(ctx.tube([[186, 356, 0], [190, 380, 0], [213, 406, 0], [228, 428, 0]], 1, { zone: Z, rect: [4, 60, 1], up: [-.8, .6, 0], bend: 16 }));
    return g;
  });

  /* ================================================================ BATTERY: tall leaning block, two raised ribs a side */
  add("battery", "block", function (ctx) {
    var g = ctx.group(), K = "plastic", O = clear(soft(outline(ctx, "battery"), 12), tubesOf(ctx, ["frontTube", "rearPost"], 14)), hw = 50;
    g.add(ctx.plate(O, hw * 2, { zone: "case", kind: K, bevel: 4 }));
    var lines = [[[404, 372], [444, 448], [480, 516], [526, 604]], [[482, 372], [512, 432], [548, 500], [584, 570]]];
    each(function (s) {
      lines.forEach(function (L) { g.add(ctx.tube(L.map(function (p) { return [p[0], p[1], (hw + 1) * s]; }), 1, { zone: "ends", kind: K, rect: [6, 11, 2.4], up: [0, 0, 1], bend: 200 })); });
      [[400, 356], [512, 366], [524, 636], [592, 600]].forEach(function (q) { g.add(ctx.bolt([q[0], q[1], (hw - .4) * s], [0, 0, s], 5, { zone: "bolts", head: "socket" })); });
    });
    return g;
  });
  /* flat front cover with two T latches, and the tray below: the lowest point of the bike */
  add("batteryTray", "front", function (ctx) {
    var g = ctx.group(), K = "plastic", T = [[543, 344, 53], [566, 387, 53.5], [586, 424, 53.5], [612, 474, 48.5], [636, 523, 44.5], [649, 562, 39], [652, 578, 35]], n = [.886, -.464];
    g.add(ctx.loft(T.map(function (t, i) { var x = t[0], y = t[1], w = t[2], b = i === 0 ? 8 : 10; return [[x - n[0] * b, y - n[1] * b, w], [x - n[0] * 2, y - n[1] * 2, w], [x, y, w - 3], [x, y, 0], [x, y, 3 - w], [x - n[0] * 2, y - n[1] * 2, -w], [x - n[0] * b, y - n[1] * b, -w]]; }), { zone: "cover", kind: K, steps: 3, crease: 25 }));
    /* pressed panel and latches */
    var a = Math.atan2(T[4][1] - T[2][1], T[4][0] - T[2][0]), mid = function (u, h) { return [lerp(566, 636, u) + n[0] * h, lerp(387, 523, u) + n[1] * h]; };
    var p = mid(.5, .8); g.add(ctx.box([118, 2, 66], { zone: "cover", kind: K, at: [p[0], p[1], 0], rot: [0, 0, a], r: .8 }));
    [.02, 1.02].forEach(function (u) { var q = mid(u, 2.6); g.add(ctx.box([9, 5, 34], { zone: "latch", kind: K, at: [q[0], q[1], 0], rot: [0, 0, a], r: 1.6 })); q = mid(u + (u < .5 ? .09 : -.09), 2.2); g.add(ctx.box([20, 4, 11], { zone: "latch", kind: K, at: [q[0], q[1], 0], rot: [0, 0, a], r: 1.4 }));
      each(function (s) { var b = mid(u, 5); g.add(ctx.bolt([b[0], b[1], 11 * s], [n[0], n[1], 0], 5, { zone: "bolts", head: "button" })); }); });
    /* tray */
    g.add(ctx.plate(soft([[446, 314, 5], [462, 330, 5], [500, 335], [533, 351, 5], [542, 336, 6], [516, 289, 14], [493, 281, 10], [468, 288, 12], [447, 301, 8]], 10), 112, { zone: "tray", kind: K, bevel: 5 }));
    each(function (s) { g.add(ctx.bolt([520, 326, 55.6 * s], [0, 0, s], 6, { zone: "bolts", head: "button" })); g.add(ctx.bolt([460, 314, 55.6 * s], [0, 0, s], 6, { zone: "bolts", head: "button" })); });
    return g;
  });
  /* plain slanted blocks in the accent colour, no letters */
  add("graphics", "blocks", function (ctx) {
    var g = ctx.group(), u = [.475, .88], v = [.88, -.475], o = [444, 366];
    function Q(a, b) { return [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b]; }
    each(function (s) {
      function P(L, zone, dz) { g.add(ctx.plate(soft(L.map(function (q) { return Q(q[0], q[1]); }), 3), .5, { zone: zone, kind: "vinyl", z: s * (50.2 + (dz || 0)), bevel: 0 })); }
      P([[8, -26], [60, -26], [44, 26], [-8, 26]], "mark"); P([[70, -26], [126, -26], [110, 26], [54, 26]], "mark"); P([[136, -26], [206, -26], [190, 26], [120, 26]], "mark"); P([[216, -26], [240, -26], [226, 24], [200, 26]], "mark");
      P([[74, -14], [116, -14], [112, -3], [70.5, -3]], "mark2", .3); P([[140, -14], [196, -14], [192, -3], [136.5, -3]], "mark2", .3); P([[18, 5], [44, 5], [39, 18], [13, 18]], "mark2", .3);
    });
    return g;
  });
  /* eight-sided blue cap; that it covers the charge port is a guess */
  add("chargePort", "cap", function (ctx) {
    var g = ctx.group(), c = ctx.P.chargePort;
    g.add(ctx.lathe([[0, -1], [15, -1], [15, 2.4], [14, 3.4], [0, 3.4]], { zone: "housing", kind: "plastic", at: [c[0], c[1], 50], segs: 30 }));
    g.add(ctx.lathe([[0, 0], [12.4, 0], [12.4, 6.4], [10.8, 8], [6, 8], [5.4, 7.2], [0, 7.2]], { zone: "cap", kind: "alloy", at: [c[0], c[1], 53.2], segs: 8, crease: 20 }));
    return g;
  });

  /* ================================================================ CONTROLLER: finned box between battery and shock (place is a guess) */
  add("controller", "box", function (ctx) {
    var g = ctx.group(), q = new THREE.Group(), i, M = [], S = ctx.S.controllerBox, h = S[1], w = S[2];
    q.add(ctx.box([22, h, w], { zone: "case", kind: "alloy", at: [7, 0, 0], r: 2.4 }));
    for (i = 0; i < 13; i++) M.push(new THREE.Matrix4().makeTranslation(-10.5, 0, (i - 6) * (w - 10) / 12));
    q.add(ctx.instances(ctx.geoOf.box([14, h - 6, 2.2], .5), M, { zone: "case", kind: "alloy" }));
    [-26, 0, 26].forEach(function (z) { q.add(ctx.box([13, 9, 18], { zone: "plugs", kind: "plastic", at: [7, -h / 2 - 3, z], r: 1.6 })); });
    each(function (s) { [-34, 30].forEach(function (y) { q.add(ctx.box([14, 16, 21], { zone: "bracket", at: [10, y, s * (w / 2 + 9)], r: 1.4 })); q.add(ctx.bolt([2.6, y, s * (w / 2 + 12)], [-1, 0, 0], 5, { zone: "bolts" })); }); });
    q.rotation.z = -Math.atan2(56, 106); q.position.set(ctx.P.controllerCentre[0], ctx.P.controllerCentre[1], 0); g.add(q); return g;
  });

  /* ================================================================ MOTOR: bare silver can on the arm, black plate on the right */
  add("motor", "can", function (ctx) {
    var g = ctx.group(), c = ctx.P.motorCentre, R = ctx.S.motorDia / 2, z0 = -56, z1 = 36, M = [], i, a, m, n = 46;
    g.add(ctx.lathe([[0, z0 + 7], [22, z0 + 7], [22, z0 + 2], [R - 10, z0 + 2], [R - 5, z0 + 4], [R - 1, z0 + 9], [R - 1, z0 + 20], [R - 7, z0 + 22], [R - 7, z1 - 16], [R - 1, z1 - 14], [R - 1, z1 - 3], [R - 4, z1], [20, z1], [18, z1 + 3], [0, z1 + 3]], { zone: "case", kind: "alloy", at: [c[0], c[1], 0], segs: 56 }));
    for (i = 0; i < n; i++) { a = i / n * TAU; m = new THREE.Matrix4().makeRotationZ(a); m.scale(new THREE.Vector3(8, 2.2, z1 - z0 - 38)); m.setPosition(c[0] + Math.cos(a) * (R - 4.4), c[1] + Math.sin(a) * (R - 4.4), (z0 + z1) / 2 + 3); M.push(m); }
    g.add(ctx.instances(new THREE.BoxGeometry(1, 1, 1), M, { zone: "case", kind: "alloy" }));
    for (i = 0; i < 6; i++) { a = (i + .5) / 6 * TAU; g.add(ctx.bolt([c[0] + Math.cos(a) * (R - 13), c[1] + Math.sin(a) * (R - 13), z0 + 2.2], [0, 0, -1], 5, { zone: "bolts", head: "socket" })); }
    /* round sticker on the left, no words */
    g.add(ctx.lathe([[0, 0], [21, 0], [21, .8], [0, .8]], { zone: "sticker", kind: "vinyl", axis: [0, 0, -1], at: [c[0], c[1], z0 + 7], segs: 36 }));
    g.add(ctx.lathe([[14, 0], [18, 0], [18, .5], [14, .5]], { zone: "caps", kind: "vinyl", axis: [0, 0, -1], at: [c[0], c[1], z0 + 6.3], closed: true, segs: 36 }));
    var d = ctx.P.driveSprocket; g.add(ctx.cyl([d[0], d[1], z1 + 2], [d[0], d[1], d[2] - 3], 12, { zone: "shaft", kind: "steel", segs: 18 }));
    /* cable gland at the top rear */
    g.add(ctx.box([26, 16, 30], { zone: "case", kind: "alloy", at: [c[0] + 33, c[1] + 41, -20], rot: [0, 0, -.7], r: 3 }));
    /* mounting ears up to the arm */
    each(function (s) { [[222, 330], [322, 341]].forEach(function (q) { g.add(ctx.cyl([q[0], q[1], s > 0 ? 24 : -50], [q[0], q[1], 79 * s], 11, { zone: "caps", kind: "black", segs: 14 })); }); });
    return g;
  });
  add("motorCover", "plate", function (ctx) {
    var g = ctx.group(), d = ctx.P.driveSprocket;
    g.add(ctx.plate(soft([[240, 392, 6], [268, 402, 12], [304, 390, 14], [326, 350, 14], [329, 321, 8], [319, 306, 6], [304, 311], [288, 330], [254, 344, 10], [240, 366, 12]], 8), 5, { zone: "cover", z: 41.6, bevel: 1, holes: [{ at: [d[0], d[1]], r: 9.5 }] }));
    [[256, 385], [303, 377], [315, 322]].forEach(function (q) { g.add(ctx.bolt([q[0], q[1], 44], [0, 0, 1], 5, { zone: "bolts", head: "button" })); g.add(ctx.cyl([q[0], q[1], 30], [q[0], q[1], 39.4], 10, { zone: "cover", segs: 14 })); });
    return g;
  });
  add("wiring", "loom", function (ctx) {
    var g = ctx.group();
    [-29, -20, -11].forEach(function (z, i) { cable(ctx, g, [[309, 383, z], [317, 394, z], [330, 408, z + 1], [344, 411, z + 3 - i * 7], [353, 408, -26 + i * 26]], 7.5, "power"); });
    /* battery lead over the top of the controller */
    cable(ctx, g, [[404, 502, 18], [412, 520, 18], [428, 520, 17], [450, 512, 15]], 9, "ground");
    /* thin loom along the inside of the top tube to the bars */
    cable(ctx, g, [[402, 503, -20], [410, 524, -24], [430, 566, -38], [462, 634, -42], [494, 666, -38], [540, 671, -28], [600, 672, -20], [636, 676, -12], [650, 704, -8], [648, 740, -10], [661, 762, -8]], 7, "loom");
    [[455, 620, -41.6], [570, 671.8, -23.6]].forEach(function (q, i) { g.add(ctx.tube([[q[0] - 3, q[1] - (i ? 0 : 6), q[2]], [q[0] + 3, q[1] + (i ? 0 : 6), q[2]]], 10, { zone: "clips", kind: "plastic", segs: 12 })); });
    return g;
  });

  /* ================================================================ PLASTICS */
  add("sideShrouds", "hook", function (ctx) {
    var g = ctx.group(), K = "plastic", O = clear(soft([[520, 646, 6], [531, 673, 6], [610, 676], [654, 674, 5], [661, 659, 4], [684, 654, 5], [682, 642, 6], [659, 611, 20], [626, 590, 20], [595, 537, 14], [585, 527, 5], [572, 529, 5], [587, 620, 16], [580, 629, 10], [550, 639, 12]], 8), tubesOf(ctx, ["frontTube", "topRail"], 14)), f = hood(62, 5, 7);
    var acc = clear(soft([[523, 648, 5], [533, 671, 5], [588, 674, 3], [568, 656, 8], [550, 645, 8]], 6), tubesOf(ctx, ["topRail"], 17));
    each(function (s) {
      g.add(ctx.panel(O, { side: s, thickness: 3, edge: 11, zone: "panel", kind: K, zAt: function (x, y, d) { return s * f(d); }, holes: [soft([[640, 662], [654, 660], [646, 650]], 2)] }));
      g.add(ctx.panel(acc, { side: s, thickness: 1, edge: 12, zone: "accent", kind: K, zAt: function (x, y, d) { return s * (62.7 - (d < 1 ? .4 : 0) - 2 * Math.pow(1 - Math.min(1, edgeDist(O, x, y) / 7), 2)); } }));
      /* dark groove along the bar and down the leg */
      g.add(ctx.tube(flip([[671, 646, 60.8], [637, 638, 62.2], [618, 625, 62.2], [604, 592, 62.2], [588, 546, 61.6]], s), 1, { zone: "groove", kind: "black", rect: [1.2, 6, .4], up: [0, 0, 1], bend: 16 }));
      g.add(ctx.bolt([551, 660, 63 * s], [0, 0, s], 6, { zone: "bolts", head: "button", washer: true }));
      /* stand-offs to the battery */
      [[552, 656], [600, 652]].forEach(function (q) { g.add(ctx.cyl([q[0], q[1], (q[0] > 580 ? 30 : 40) * s], [q[0], q[1], 59.6 * s], 10, { zone: "groove", kind: K, segs: 12 })); });
    });
    /* low lid between seat and head: lies over the two top tubes */
    var L = [[495, 713, 40, 43], [534, 714, 37, 44], [586, 710.5, 28, 43], [638, 706, 19, 38], [656, 703.6, 14, 30]];
    g.add(ctx.loft(L.map(function (t) { var x = t[0], y = t[1], a = t[2], w = t[3]; return [[x, 686, a], [x, 700.8, a], [x, 701, w], [x, y - 3, w], [x, y, w - 6], [x, y, 0], [x, y, 6 - w], [x, y - 3, -w], [x, 701, -w], [x, 700.8, -a], [x, 686, -a]]; }), { zone: "lid", kind: K, steps: 3, crease: 20 }));
    g.add(ctx.loft(L.slice(1).concat([]).map(function (t, i) { var w = [13, 12, 10, 8][i], y = t[1] + .7; return [[t[0], y - 1.4, w], [t[0], y, w - .5], [t[0], y, .5 - w], [t[0], y - 1.4, -w]]; }), { zone: "accent", kind: K, steps: 3, crease: 20 }));
    return g;
  });
  add("sidePanels", "wedge", function (ctx) {
    var g = ctx.group(), K = "plastic", O = soft([[47, 610, 5], [60, 617, 6], [105, 630, 8], [114, 627, 6], [196, 596], [256, 576], [286, 568, 12], [310, 571, 12], [359, 606, 3], [364, 601, 3], [291, 545, 10], [300, 539, 10], [336, 478, 4], [233, 497, 30], [168, 527, 30], [103, 561, 30]], 8);
    var slot = soft([[77, 596, 1.5], [108, 577, 2], [99, 574, 2]], 2), zo = [[45, 57], [120, 66], [220, 74], [300, 76], [365, 75]];
    function z(x) { return tab(zo, x); }
    function strip(P, zone, h) { each(function (s) { g.add(ctx.panel(soft(P, 3), { side: s, thickness: 1, edge: 16, zone: zone, kind: K, zAt: function (x, y) { return s * (z(x, y, edgeDist(O, x, y)) + h); } })); }); }
    each(function (s) {
      castPiece(ctx, g, [O, slot], s, function (x) { return tab(zo, x); }, 5, 3.5, { zone: "side", kind: K });
      [ctx.P.panelBoltRearR, ctx.P.panelBoltFrontR].forEach(function (q) { g.add(ctx.bolt([q[0], q[1] - (q[0] > 200 ? 1 : 2), (tab(zo, q[0]) + 1) * s], [0, 0, s], 6, { zone: "bolts", head: "button", washer: true })); });
    });
    strip([[56, 608], [114, 604], [275, 551], [293, 543], [289, 539], [276, 542], [114, 590]], "inset", .8);
    strip([[118, 622], [196, 591.6], [256, 571.4], [287, 563.4], [306, 565.6], [346, 592], [343, 586], [306, 559], [288, 557.6], [256, 566], [196, 586]], "accent", .8);
    return g;
  });
  add("tail", "blade", function (ctx) {
    var g = ctx.group(), K = "plastic", W = [[-153, 16], [-118, 28], [-57, 42], [20, 55], [108, 57]];
    g.add(sheet(ctx, [[23, 672, 55, 5], [-20, 676.5, 48.5, 5], [-57, 681, 42, 5], [-90, 684.6, 35, 4], [-118, 687, 28, 3], [-142, 688, 20, 2], [-153, 685.4, 10, 1]], { zone: "tail", thickness: 3.2, across: 14, pow: 3 }));
    var O = soft([[-151, 682, 3], [-118, 684], [-57, 676], [22, 667, 4], [27, 656, 5], [35, 648, 5], [104, 628, 4], [74, 619, 5], [24, 630], [-90, 659], [-116, 669, 6]], 5);
    each(function (s) {
      g.add(ctx.panel(O, { side: s, thickness: 3, edge: 14, zone: "tail", kind: K, zAt: function (x, y, d) { return s * (tab(W, x) - 2 * Math.pow(1 - Math.min(1, d / 5), 2)); } }));
      g.add(ctx.panel(soft([[-112, 678, 3], [-53, 670], [16, 659, 4], [90, 629.5, 3], [74, 623, 4], [19, 636], [-112, 670, 4]], 4), { side: s, thickness: 1, edge: 14, zone: "stripe", kind: K, zAt: function (x) { return s * (tab(W, x) + .8); } }));
    });
    /* seat clamp bolts under the blade */
    g.add(ctx.plate(soft([[-60, 654], [18, 636], [18, 646], [-60, 664]], 3), 74, { zone: "tail", kind: K, bevel: 2 }));
    return g;
  });
  add("rearFender", "flap", function (ctx) {
    var g = ctx.group();
    g.add(sheet(ctx, [[160, 525, 40, 0], [174, 517, 45, 2], [192, 498, 47, 4], [204, 476, 47, 4], [208, 450, 47, 3], [203, 428, 46, 2], [197, 410, 42, 0]], { zone: "fender", thickness: 3, across: 12, up: -1 }));
    each(function (s) { g.add(ctx.box([26, 8, 10], { zone: "fender", kind: "plastic", at: [172, 527, 36 * s], rot: [0, 0, .5], r: 2 })); g.add(ctx.tube([[176, 531, 40 * s], [190, 552, 45 * s], [205, 570, 48 * s]], 8, { zone: "fender", kind: "plastic", segs: 10 })); });
    each(function (s) { g.add(ctx.bolt([197, 413, 26 * s], [-.97, .2, 0], 5, { zone: "bolts", head: "button" })); });
    return g;
  });
  add("seat", "dip", function (ctx) {
    var g = ctx.group(), T = [[25, 658, 671, 50, 48, 5], [32, 653, 672, 58, 54, 9], [63, 645, 668, 65, 60, 12], [107, 632, 661, 69, 63, 15, 1], [162, 609, 657.5, 70, 64, 17, 1], [215, 590, 656, 70, 64, 18, 1], [262, 574, 657, 70, 63, 18, 1], [286, 569.5, 659.5, 69, 62, 18, 1], [306, 571.5, 661.5, 68, 60, 18, 1], [337, 586, 667, 63, 56, 17, 1], [365, 604, 673.5, 58, 52, 16, 1], [395, 627, 683, 51, 48, 15, 1], [425, 652, 695, 45, 44, 13, 1], [448, 671, 706, 42, 41, 11, 1], [466, 687, 713.5, 40, 39, 8, .6], [482, 700, 715, 38, 36, 5], [491, 707.5, 712.5, 34, 33, 2]];
    cushion(ctx, g, T, { bulge: 2 });
    /* rows of small ribs over the rear half */
    var i, tops = T.map(function (t) { return [t[0], t[2]]; }), wd = T.map(function (t) { return [t[0], t[4]]; });
    for (i = 0; i < 15; i++) { var x = 46 + i * 12.5, y = tab(tops, x), w = tab(wd, x), P = [], k, r = 15; for (k = -1; k <= 1; k += 2) for (var j = 0; j < 3; j++) { var a = (k < 0 ? j : 2 - j) / 2 * PI / 2; P.push([x, y - r + Math.sin(a) * r + .8, k * (w - r + Math.cos(a) * r + .6)]); }
      g.add(ctx.tube(P, 1, { zone: "ribs", kind: "vinyl", rect: [2.6, 4, 1], up: [0, 1, 0], bend: 2 })); }
    g.add(ctx.tube([[40, 646, 0], [170, 602, 0], [280, 566, 0], [310, 568, 0]], 1, { zone: "pan", kind: "plastic", rect: [4, 78, 1.2], up: [.3, .95, 0], bend: 40 }));
    return g;
  });
  /* small dark window in the lid: the battery gauge */
  add("display", "window", function (ctx) {
    var g = ctx.group(), c = ctx.P.displayCentre, q = new THREE.Group(); q.userData.steer = false;
    q.add(ctx.box([26, 4, 50], { zone: "case", kind: "plastic", at: [c[0], c[1] + 1, 0], r: 1.6 })); q.add(ctx.box([20, 1.2, 44], { zone: "screen", kind: "screen", at: [c[0], c[1] + 3.2, 0], r: .5 }));
    [-14, -7, 0, 7, 14].forEach(function (z, i) { q.add(ctx.box([7, .6, 4], { zone: i === 4 ? "button" : "readout", kind: "lamp", at: [c[0], c[1] + 3.9, z], r: .2 })); });
    g.add(q); return g;
  });

  /* ================================================================ RIGHT SIDE GUARDS over and under the chain */
  add("chainGuard", "pair", function (ctx) {
    var g = ctx.group(), z = 62.6, K = "plastic", up = soft([[-93, 267, 4], [-60, 318, 12], [-35, 328, 10], [150, 351, 4], [146, 331, 6], [108, 309], [64, 291], [0, 290, 20], [-42, 255, 12], [-56, 256, 6]], 10), lo = soft([[50, 217, 6], [74, 232], [174, 264, 5], [177, 238, 6], [134, 204], [76, 155, 5], [55, 156, 5], [53, 190]], 12);
    function s2(a, b, w) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w; return soft([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], w * .95, 3); }
    g.add(ctx.plate(up, 3.4, { zone: "guard", kind: K, z: z, bevel: 1, holes: [s2([-52, 288], [-30, 306], 5), s2([-6, 309], [44, 314], 5), s2([66, 319], [116, 328], 5)] }));
    g.add(ctx.plate(lo, 3.4, { zone: "guard", kind: K, z: z, bevel: 1, holes: [s2([82, 186], [98, 214], 4.6), s2([112, 208], [128, 232], 4.6)] }));
    /* turned-in top edge, and brackets out to the arm */
    g.add(ctx.tube([[-70, 304, 57.6], [-58, 318, 57.6], [-35, 326.4, 57.6], [148, 349, 57.6]], 1, { zone: "guard", kind: K, rect: [8, 2.6, 1], up: [0, 0, 1], bend: 12 }));
    [[128, 334, 316], [24, 297, 266], [150, 249, 272]].forEach(function (q) { g.add(ctx.cyl([q[0], q[1], z + 1], [q[0], q[1], 88], 9, { zone: "bracket", segs: 14 })); g.add(ctx.bolt([q[0], q[1], z - 1.6], [0, 0, -1], 5, { zone: "bolts", head: "button" }));
      g.add(ctx.plate(soft([[q[0] - 8, q[1] + (q[2] > q[1] ? -8 : 8)], [q[0] + 8, q[1] + (q[2] > q[1] ? -8 : 8)], [q[0] + 8, q[2]], [q[0] - 8, q[2]]], 5), 4, { zone: "bracket", z: 86, bevel: .6 })); });
    return g;
  });

  /* ================================================================ FRONT END */
  function legFrame(ctx) { var F = BikeFront.frameOf(ctx.geo), u = new THREE.Vector3(0, 1, 0).transformDirection(F.M); return { F: F, u: [u.x, u.y, u.z], W: function (x, y, z) { var v = new THREE.Vector3(x, y, z).applyMatrix4(F.M); return [v.x, v.y, v.z]; }, D: function (x, y, z) { var v = new THREE.Vector3(x, y, z).transformDirection(F.M); return [v.x, v.y, v.z]; } }; }
  /* upper tubes flare at the bottom; coloured guard on each lower leg; red cap right, blue cap left */
  wrap("fork", "usd", "usd", function (g, ctx) {
    var L = legFrame(ctx), F = L.F, R = F.R;
    each(function (s) {
      var z = F.half * s, b = F.outerBottom;
      g.add(ctx.lathe([[R - 1, 0], [23, 0], [23.4, 1], [23.4, 26], [22, 34], [R + .4, 62], [R - 1, 62]], { zone: "outer", kind: "alloy", axis: L.u, at: L.W(F.off, b, z), closed: true, segs: 32 }));
      g.add(ctx.lathe([[0, 0], [R - 1, 0], [R - 1, 4], [R - 3, 6], [9, 6], [9, 10], [7.6, 11.4], [0, 11.4]], { zone: s > 0 ? "capR" : "capL", kind: "alloy", axis: L.u, at: L.W(F.off, F.top + .3, z), segs: 28 }));
      var S = [], i, k, y0 = F.axle.y + 52, y1 = b + 24;
      for (i = 0; i <= 7; i++) { var t = i / 7, y = lerp(y0, y1, t), r = lerp(22.5, 27, Math.min(1, t * 1.5)), a0 = lerp(-32, -58, t), a1 = lerp(130, 122, t), cut = i === 0 ? 26 : i === 7 ? 20 : 0, Q = []; for (k = 0; k <= 12; k++) { var a = lerp(a0 + cut, a1 - cut, k / 12) * PI / 180; Q.push(L.W(F.off + Math.cos(a) * r, y, s * (F.half + Math.sin(a) * r))); } S.push(Q); }
      g.add(ctx.loft(S, { open: true, thickness: 2.6, zone: "guard", kind: "plastic", steps: 2 }));
      [[14, y0 + 10], [78, y0 + 10], [30, y1 - 9]].forEach(function (q) { var a = q[0] * PI / 180, r = q[1] < y0 + 20 ? 22.6 : 26.6; g.add(ctx.bolt(L.W(F.off + Math.cos(a) * r, q[1], s * (F.half + Math.sin(a) * r)), L.D(Math.cos(a), 0, Math.sin(a) * s), 5, { zone: "hardware", head: "button" })); });
    });
  });
  /* wide faceted block on the bar clamp, coloured middle */
  wrap("handlebar", "block", "mx", function (g, ctx) {
    var L = legFrame(ctx), F = L.F, c = new THREE.Vector3().fromArray(ctx.P.barPadCentre).applyMatrix4(F.M.clone().invert()), S = ctx.S.barPadBox, h = S[2] / 2, q = new THREE.Group();
    var oct = [[-30, -14], [-20, -24], [20, -24], [30, -12], [30, 6], [14, 22], [-14, 24], [-30, 10]];
    function part(z0, z1, k, zone) { q.add(ctx.loft([[z0, .86], [z0 + (z1 > z0 ? 5 : -5), 1], [z1, 1]].map(function (e) { return oct.map(function (p) { return [c.x + p[0] * e[1] * k, c.y + p[1] * e[1] * k, e[0]]; }); }), { zone: zone, kind: "vinyl", steps: 1, crease: 15 })); }
    part(h, 20, 1, "pad"); part(-h, -20, 1, "pad"); q.add(ctx.loft([-20.5, 20.5].map(function (z) { return oct.map(function (p) { return [c.x + p[0] * 1.02, c.y + p[1] * 1.02, z]; }); }), { zone: "middle", kind: "vinyl", steps: 1, crease: 15 }));
    q.applyMatrix4(F.M); g.add(q);
  });
  /* number board, not symmetrical: tall peak on the rider's right, a step, then a level top to the left. No light */
  add("numberPlate", "step", function (ctx) {
    var g = ctx.group(), K = "plastic", q = new THREE.Group(), up = new THREE.Vector3(-69, 158, 0).normalize(), n = new THREE.Vector3(up.y, -up.x, 0);
    q.matrix.makeBasis(new THREE.Vector3(0, 0, -1), up, n).setPosition(775.5, 693, 0); q.matrix.decompose(q.position, q.quaternion, q.scale);
    /* local x runs to the rider's left, local y up the board */
    var O = [[-31, -79, 6], [31, -79, 6], [56, -40, 20], [87, 8, 10], [82, 36, 8], [-4, 40, 3], [-22, 74, 6], [-44, 87, 6], [-62, 84, 8], [-88, 14, 10], [-56, -40, 20]];
    function inset(P, d) { return P.map(function (p, i) { var a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], x1 = p[0] - a[0], y1 = p[1] - a[1], x2 = b[0] - p[0], y2 = b[1] - p[1], l1 = Math.hypot(x1, y1), l2 = Math.hypot(x2, y2), nx = -y1 / l1 - y2 / l2, ny = x1 / l1 + x2 / l2, l = nx * nx + ny * ny; return [p[0] + nx * 2 / l * d, p[1] + ny * 2 / l * d, p[2]]; }); }
    q.add(ctx.plate(soft(O, 6), 3.6, { zone: "plate", kind: K, bevel: 1.2 }));
    q.add(ctx.plate(soft(inset(O, 5), 5), .7, { zone: "outline", kind: K, z: 2, bevel: 0, holes: [soft(inset(O, 8.4), 4)] }));
    /* fold line, and the small piece that fills the step */
    q.add(ctx.plate(soft([[-20, -66], [20, -66], [40, -30], [-40, -30]], 6), 1.4, { zone: "plate", kind: K, z: 2.2, bevel: .6 }));
    q.add(ctx.plate(soft([[1, 45, 2], [36, 45, 5], [20, 60, 5], [-12, 66, 3]], 4), 3.4, { zone: "piece", kind: K, z: -1, bevel: 1 })); q.add(ctx.bolt([10, 53, .8], [0, 0, 1], 6, { zone: "hardware", head: "button" }));
    q.add(ctx.box([44, 16, 3], { zone: "stay", kind: "powder", at: [8, 48, -5], r: 1 }));
    g.add(q);
    /* stays from the clamps to the board */
    each(function (s) {
      g.add(ctx.tube([[726, 746, 24 * s], [741, 751, 24 * s], [751, 744, 24 * s]], 1, { zone: "stay", rect: [3, 16, 1], up: [-.4, .9, 0], bend: 6 }));
      g.add(ctx.tube([[790, 616, 22 * s], [797, 630, 22 * s], [799, 634, 22 * s]], 1, { zone: "stay", rect: [3, 16, 1], up: [.9, -.4, 0], bend: 6 }));
    });
    return g;
  });
  add("frontFender", "droop", function (ctx) {
    var g = ctx.group(), top = [[812, 612, 38, 12], [832, 617, 47, 18], [860, 622, 53, 23], [905, 626.5, 55, 26], [937, 624.5, 53, 25], [976, 612, 44, 20], [1012, 595, 31, 13], [1038, 582, 18, 6], [1053, 573.5, 7, 1]];
    g.add(sheet(ctx, top, { zone: "fender", thickness: 3, across: 18, pow: 2.6, ridge: 4, ridgeK: 5 }));
    g.add(sheet(ctx, top.slice(0, 7).map(function (p) { return [p[0], p[1] - 3.6, p[2] - 3, p[3] * .96]; }), { zone: "under", thickness: 2.4, across: 14, pow: 2.6, ridge: 4, ridgeK: 5 }));
    /* tab on the lower clamp */
    g.add(ctx.tube([[784, 607.5, 0], [800, 613, 0], [822, 610, 0]], 1, { zone: "under", kind: "plastic", rect: [4, 56, 1.4], up: [-.3, .95, 0], bend: 10 }));
    each(function (s) { g.add(ctx.bolt([792, 612, 18 * s], [-.36, .93, 0], 6, { zone: "bolts", head: "button" })); });
    g.add(sheet(ctx, [[760, 570, 34, 0], [744, 560, 42, 2], [724, 543, 45, 6], [706, 518, 44, 8], [692, 497, 36, 6], [683, 483, 22, 3]], { zone: "under", thickness: 3, across: 14, up: 1, ridge: 3 }));
    each(function (s) { g.add(ctx.cyl([757, 568, 24 * s], [752, 579, 24 * s], 12, { zone: "under", kind: "plastic", segs: 12 })); });
    return g;
  });
  rearHose("post", [[692, 826, -110], [684, 772, -118], [664, 728, -117], [640, 708, -94], [612, 703, -71], [560, 701, -68], [520, 694, -76], [504, 668, -82], [488, 630, -84], [462, 576, -90], [434, 520, -96], [408, 470, -106], [392, 444, -110], [366, 418, -109], [336, 408, -101], [300, 398, -98], [250, 383, -100], [196, 363, -101], [140, 334, -101], [96, 311, -99], [66, 298, -88]], [5, 8, 10, 15, 17, 19]);
})();
