/* Ebox V3 (60R, 72RS): shapes only this bike has. Millimetres, rear axle at x 0, ground at y 0, +z the rider's right. Every name starts with "ebox-v3:". Frame, swingarm and plastics share the V2's method, re-measured on the V3's own photo.
   Nothing global besides BikeParts.add. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["ebox-v3"] = window.BIKE_DATA["ebox-v3"] || {};
(function () {
  "use strict";
  var ID = "ebox-v3:";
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
    var O = soft([[369, 471.4, 6], [390.4, 454.7, 14], [398.6, 429.1, 30], [386.8, 395.2, 20], [394.5, 368.2, 16], [420.9, 353.5, 14], [460, 347, 6], [461.4, 323.7, 6], [401.1, 317.5, 14], [388.7, 338.5, 14], [346.6, 377.6, 16], [339.1, 396.9, 14], [347.2, 415.6, 20], [358.9, 428.9, 14], [359.6, 456.1, 8]], 8), P = ctx.P.swingPivot;
    each(function (s) {
      g.add(ctx.plate(O, 18, { zone: "frame", z: 87 * s, bevel: 5, holes: [{ at: [P[0], P[1]], r: 11 }] }));
      /* raised ring round the pivot bolt */
      g.add(ctx.lathe([[11, 0], [25, 0], [25, 3], [22, 5.4], [17, 5.4], [15, 3], [11, 3]], { zone: "frame", axis: [0, 0, s], at: [P[0], P[1], 95 * s], closed: true, segs: 40 }));
      g.add(ctx.lathe([[0, 0], [10.8, 0], [10.8, 5], [0, 5]], { zone: "bare", kind: "steel", axis: [0, 0, s], at: [P[0], P[1], 94 * s], segs: 24 }));
      g.add(ctx.bolt([374, 454, 96 * s], [0, 0, s], 8, { zone: "bare" }));
      /* dropper brackets: the pegs hang below the frame */
      g.add(ctx.plate(soft([[398, 350, 6], [446, 344, 6], [444, 312, 10], [438, 270, 8], [412, 270, 8], [408, 312, 10]], 8), 7, { zone: "frame", z: 101 * s, bevel: 1.2 }));
      g.add(ctx.bolt([409, 337, 104.5 * s], [0, 0, s], 8, { zone: "bare" })); g.add(ctx.bolt([434, 331, 104.5 * s], [0, 0, s], 8, { zone: "bare" }));
      /* eyes that carry the shock cross tube, hung from the top tube */
      g.add(ctx.plate(soft([[425.9, 648], [455.6, 675.1], [467.6, 653.8], [464.8, 626.7], [443, 619.1], [434.8, 631.8]], 8), 7, { zone: "frame", z: 60 * s, bevel: 1 }));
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
      g.add(ctx.weld([62, 282.3, 88 * s], [55, 27, 0], U.dia, { zone: Z })); g.add(ctx.weld([72, 253.6, 88 * s], [55, 17, 0], D.dia, { zone: Z }));
      /* two flat plates tie the tubes, one silver bolt in each */
      g.add(ctx.plate(soft([[213.9, 370.2], [258.3, 376.9], [240.7, 313.8], [209.4, 301.8], [214.5, 332.7]], 6), 5, { zone: Z, z: 90 * s, bevel: .8, holes: [{ at: [229.5, 351], r: 5 }] }));
      g.add(ctx.plate(soft([[131.7, 322], [160.4, 332.7], [173.2, 293.7], [166, 289], [117.1, 273.7], [108.2, 298.5]], 6), 5, { zone: Z, z: 90 * s, bevel: .8 }));
      g.add(ctx.bolt([229.2, 328.5, 92.5 * s], [0, 0, s], 8, { zone: "bolts", washer: true })); g.add(ctx.bolt([142.6, 301.1, 92.5 * s], [0, 0, s], 8, { zone: "bolts", washer: true }));
      /* pivot sleeve */
      g.add(ctx.lathe([[12, 0], [21, 0], [21, 9], [20, 10], [12, 10]], { zone: Z, axis: [0, 0, s], at: [P.swingPivot[0], P.swingPivot[1], 66 * s], closed: true, segs: 30 }));
      /* cheeks of the box that holds the shock foot */
      g.add(ctx.plate(soft([[186.7, 360.2, 6], [201, 392, 14], [219.1, 417.8, 14], [245.9, 458.1, 10], [268.5, 468.2, 14], [285.9, 453, 14], [263.8, 430.3, 14], [240.4, 397.4, 12], [221.4, 363.1, 8]], 8), 9, { zone: Z, z: 33 * s, bevel: 1.4, holes: [{ at: [P.shockBottom[0], P.shockBottom[1]], r: 5 }] }));
    });
    g.add(ctx.cyl([P.swingPivot[0], P.swingPivot[1], -67], [P.swingPivot[0], P.swingPivot[1], 67], 34, { zone: Z, segs: 26 }));
    g.add(ctx.cyl([br.pts[0][0], br.pts[0][1], br.pts[0][2]], br.pts[1], br.dia, { zone: Z, segs: 24 }));
    /* back and floor of the shock box */
    g.add(ctx.tube([[190.9, 364.9, 0], [202.8, 391, 0], [220.1, 417.9, 0], [237.6, 443.7, 0]], 1, { zone: Z, rect: [4, 60, 1], up: [-.8, .6, 0], bend: 16 }));
    return g;
  });

  /* ================================================================ BATTERY: tall leaning block, two raised ribs a side */
  add("battery", "block", function (ctx) {
    var g = ctx.group(), K = "plastic", O = clear(soft(outline(ctx, "battery"), 12), tubesOf(ctx, ["frontTube", "rearPost"], 14)), hw = 50;
    g.add(ctx.plate(O, hw * 2, { zone: "case", kind: K, bevel: 4 }));
    g.add(ctx.plate(soft(outline(ctx, "batteryRear"), 8), 88, { zone: "case", kind: K, bevel: 3 }));
    var lines = [[[419.7, 379.3], [455.3, 454.6], [487, 522.1], [534.5, 617]], [[494.5, 380.5], [524.7, 439.1], [560.3, 506.4], [595.7, 581.5]]];
    each(function (s) {
      lines.forEach(function (L) { g.add(ctx.tube(L.map(function (p) { return [p[0], p[1], (hw + 1) * s]; }), 1, { zone: "ends", kind: K, rect: [6, 11, 2.4], up: [0, 0, 1], bend: 200 })); });
      [[414, 363.8], [524.4, 373.7], [529.7, 649.9], [601.8, 617.3]].forEach(function (q) { g.add(ctx.bolt([q[0], q[1], (hw - .4) * s], [0, 0, s], 5, { zone: "bolts", head: "socket" })); });
    });
    return g;
  });
  /* flat front cover with two T latches, and the tray below: the lowest point of the bike */
  add("batteryTray", "front", function (ctx) {
    var g = ctx.group(), K = "plastic", T = [[558, 362.9, 53], [579.8, 396.1, 53.5], [601.5, 437.7, 53.5], [625.2, 480, 48.5], [650, 532, 44.5], [662.4, 570.2, 39], [666, 582, 35]], n = [.886, -.464];
    g.add(ctx.loft(T.map(function (t, i) { var x = t[0], y = t[1], w = t[2], b = i === 0 ? 8 : 10; return [[x - n[0] * b, y - n[1] * b, w], [x - n[0] * 2, y - n[1] * 2, w], [x, y, w - 3], [x, y, 0], [x, y, 3 - w], [x - n[0] * 2, y - n[1] * 2, -w], [x - n[0] * b, y - n[1] * b, -w]]; }), { zone: "cover", kind: K, steps: 3, crease: 25 }));
    /* pressed panel and latches */
    var a = Math.atan2(T[4][1] - T[2][1], T[4][0] - T[2][0]), mid = function (u, h) { return [lerp(579.8, 650, u) + n[0] * h, lerp(396.1, 532, u) + n[1] * h]; };
    var p = mid(.5, .8); g.add(ctx.box([118, 2, 66], { zone: "cover", kind: K, at: [p[0], p[1], 0], rot: [0, 0, a], r: .8 }));
    [.02, 1.02].forEach(function (u) { var q = mid(u, 2.6); g.add(ctx.box([9, 5, 34], { zone: "latch", kind: K, at: [q[0], q[1], 0], rot: [0, 0, a], r: 1.6 })); q = mid(u + (u < .5 ? .09 : -.09), 2.2); g.add(ctx.box([20, 4, 11], { zone: "latch", kind: K, at: [q[0], q[1], 0], rot: [0, 0, a], r: 1.4 }));
      each(function (s) { var b = mid(u, 5); g.add(ctx.bolt([b[0], b[1], 11 * s], [n[0], n[1], 0], 5, { zone: "bolts", head: "button" })); }); });
    /* tray */
    g.add(ctx.plate(soft([[458, 328.9, 5], [473.6, 340.7, 5], [512.6, 343.1], [546.3, 361.6, 5], [556, 347.5, 6], [529, 300, 14], [506, 291, 10], [480.5, 299.6, 12], [459, 316.8, 8]], 10), 112, { zone: "tray", kind: K, bevel: 5 }));
    each(function (s) { g.add(ctx.bolt([532.6, 330, 55.6 * s], [0, 0, s], 6, { zone: "bolts", head: "button" })); g.add(ctx.bolt([472, 327, 55.6 * s], [0, 0, s], 6, { zone: "bolts", head: "button" })); });
    return g;
  });
  /* plain slanted blocks in the accent colour, no letters */
  add("graphics", "blocks", function (ctx) {
    var g = ctx.group(), u = [.475, .88], v = [.88, -.475], o = [456, 374];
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

  /* ================================================================ CONTROLLER: flat finned box under the seat, silver cover at its tail end */
  add("controller", "under", function (ctx) {
    var g = ctx.group(), q = new THREE.Group(), i, M = [], S = ctx.S.controllerBox, l = S[0], h = S[1], w = S[2];
    q.add(ctx.box([l, h * .55, w], { zone: "case", kind: "alloy", at: [0, h * .2, 0], r: 2.6 }));
    for (i = 0; i < 13; i++) M.push(new THREE.Matrix4().makeTranslation(0, -h * .22, (i - 6) * (w - 8) / 12));
    q.add(ctx.instances(ctx.geoOf.box([l - 8, h * .5, 2.4], .5), M, { zone: "case", kind: "alloy" }));
    q.add(ctx.box([3, h + 12, w + 12], { zone: "cover", kind: "alloy", at: [-l / 2 - 8, 1, 0], r: 1 }));
    each(function (s) { q.add(ctx.box([34, h + 6, 2.6], { zone: "cover", kind: "alloy", at: [-l / 2 + 8, 1, s * (w / 2 + 5)], r: .8 }));
      [-l / 2 + 4, l / 2 - 16].forEach(function (x) { q.add(ctx.bolt([x, h * .2, s * (w / 2 + (x < 0 ? 6.4 : .4))], [0, 0, s], 5, { zone: "bolts" })); }); });
    [-28, 0, 28].forEach(function (z) { q.add(ctx.box([16, 13, 20], { zone: "plugs", kind: "plastic", at: [l / 2 + 7, h * .2, z], r: 1.6 })); });
    q.rotation.z = -.4; q.position.set(ctx.P.controllerCentre[0], ctx.P.controllerCentre[1], 0); g.add(q); return g;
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
    each(function (s) { [[232, 344], [336, 356]].forEach(function (q) { g.add(ctx.cyl([q[0], q[1], s > 0 ? 24 : -50], [q[0], q[1], 79 * s], 11, { zone: "caps", kind: "black", segs: 14 })); }); });
    return g;
  });
  add("motorCover", "plate", function (ctx) {
    var g = ctx.group(), d = ctx.P.driveSprocket;
    g.add(ctx.plate(soft([[250, 411, 6], [278.8, 419, 12], [315.9, 405.2, 14], [339.7, 365, 14], [342, 336, 8], [331.9, 321, 6], [316.6, 325.9], [299.8, 344.8], [265.4, 359, 10], [250.7, 382.4, 12]], 8), 5, { zone: "cover", z: 41.6, bevel: 1, holes: [{ at: [d[0], d[1]], r: 9.5 }] }));
    [[266.5, 402.6], [315, 392], [328, 337]].forEach(function (q) { g.add(ctx.bolt([q[0], q[1], 44], [0, 0, 1], 5, { zone: "bolts", head: "button" })); g.add(ctx.cyl([q[0], q[1], 30], [q[0], q[1], 39.4], 10, { zone: "cover", segs: 14 })); });
    return g;
  });
  add("wiring", "loom", function (ctx) {
    var g = ctx.group();
    [-29, -20, -11].forEach(function (z, i) { cable(ctx, g, [[320, 400, z], [327.2, 408.9, z], [338.3, 418.6, z + 1], [351.5, 420.1, z + 3 - i * 7], [360.4, 416.5, -26 + i * 26]], 7.5, "power"); });
    /* battery lead over the top of the controller */
    cable(ctx, g, [[406.3, 507.3, 18], [414.1, 524.2, 18], [429.2, 520.7, 17], [451.6, 513.9, 15]], 9, "ground");
    /* thin loom along the inside of the top tube to the bars */
    cable(ctx, g, [[404.3, 508.5, -20], [412.3, 528.9, -24], [433.5, 573.6, -38], [468.5, 648.3, -42], [498.9, 682.4, -38], [543.6, 688.7, -28], [604, 690, -20], [639.3, 698.6, -12], [656.1, 726.7, -8], [660, 765, -10], [676, 790, -8]], 7, "loom");
    [[464.6, 636.1, -41.6], [574.3, 689.8, -23.6]].forEach(function (q, i) { g.add(ctx.tube([[q[0] - 3, q[1] - (i ? 0 : 6), q[2]], [q[0] + 3, q[1] + (i ? 0 : 6), q[2]]], 10, { zone: "clips", kind: "plastic", segs: 12 })); });
    return g;
  });

  /* ================================================================ PLASTICS */
  add("sideShrouds", "hook", function (ctx) {
    var g = ctx.group(), K = "plastic", O = clear(soft([[533, 659, 6], [546, 692, 6], [625, 694], [672, 686, 5], [690.8, 680.9, 4], [699, 667.1, 5], [697, 662, 6], [664, 634, 20], [640, 605, 20], [613, 549, 14], [604, 540, 5], [590, 541, 5], [598, 634.2, 16], [590, 648, 10], [556, 653, 12]], 8), tubesOf(ctx, ["frontTube", "topRail"], 14)), f = hood(62, 5, 7);
    var acc = clear(soft([[536, 661.1, 5], [547.9, 689.9, 5], [602, 691, 3], [579.1, 672.1, 8], [557, 659.3, 8]], 6), tubesOf(ctx, ["topRail"], 17));
    each(function (s) {
      g.add(ctx.panel(O, { side: s, thickness: 3, edge: 11, zone: "panel", kind: K, zAt: function (x, y, d) { return s * f(d); }, holes: [soft([[659.5, 678.7], [680.3, 679.9], [666.9, 668.4]], 2)] }));
      g.add(ctx.panel(acc, { side: s, thickness: 1, edge: 12, zone: "accent", kind: K, zAt: function (x, y, d) { return s * (62.7 - (d < 1 ? .4 : 0) - 2 * Math.pow(1 - Math.min(1, edgeDist(O, x, y) / 7), 2)); } }));
      /* dark groove along the bar and down the leg */
      g.add(ctx.tube(flip([[688.6, 664.3, 60.8], [653.1, 655.9, 62.2], [631.3, 641.7, 62.2], [617.5, 607.6, 62.2], [605.7, 558.6, 61.6]], s), 1, { zone: "groove", kind: "black", rect: [1.2, 6, .4], up: [0, 0, 1], bend: 16 }));
      g.add(ctx.bolt([562.3, 676, 63 * s], [0, 0, s], 6, { zone: "bolts", head: "button", washer: true }));
      /* stand-offs to the battery */
      [[562.3, 671.5], [613.4, 668.8]].forEach(function (q) { g.add(ctx.cyl([q[0], q[1], (q[0] > 580 ? 30 : 40) * s], [q[0], q[1], 59.6 * s], 10, { zone: "groove", kind: K, segs: 12 })); });
    });
    /* low lid between seat and head: lies over the two top tubes */
    var L = [[508, 728, 40, 43], [545, 732, 37, 44], [597.8, 727.4, 28, 43], [650, 723.9, 19, 38], [668, 717.6, 14, 30]];
    g.add(ctx.loft(L.map(function (t) { var x = t[0], y = t[1], a = t[2], w = t[3]; return [[x, 702, a], [x, 716.8, a], [x, 717, w], [x, y - 3, w], [x, y, w - 6], [x, y, 0], [x, y, 6 - w], [x, y - 3, -w], [x, 717, -w], [x, 716.8, -a], [x, 702, -a]]; }), { zone: "lid", kind: K, steps: 3, crease: 20 }));
    g.add(ctx.loft(L.slice(1).concat([]).map(function (t, i) { var w = [13, 12, 10, 8][i], y = t[1] + .7; return [[t[0], y - 1.4, w], [t[0], y, w - .5], [t[0], y, .5 - w], [t[0], y - 1.4, -w]]; }), { zone: "accent", kind: K, steps: 3, crease: 20 }));
    return g;
  });
  add("sidePanels", "wedge", function (ctx) {
    var g = ctx.group(), K = "plastic", O = soft([[47, 630, 5], [56, 636, 6], [104, 652, 8], [114, 650, 6], [196, 612], [252, 583], [284, 564, 12], [310, 552, 12], [322, 549, 3], [325, 540, 3], [322, 534, 10], [330, 524, 10], [346, 494, 4], [240, 512, 30], [170, 545, 30], [104, 580, 30]], 8);
    var slot = soft([[76.8, 616.3, 1.5], [108.9, 596, 2], [99.9, 593, 2]], 2), zo = [[45, 57], [120, 66], [220, 74], [300, 76], [365, 75]];
    function z(x) { return tab(zo, x); }
    function strip(P, zone, h) { each(function (s) { g.add(ctx.panel(soft(P, 3), { side: s, thickness: 1, edge: 16, zone: zone, kind: K, zAt: function (x, y) { return s * (z(x, y, edgeDist(O, x, y)) + h); } })); }); }
    each(function (s) {
      castPiece(ctx, g, [O, slot], s, function (x) { return tab(zo, x); }, 5, 3.5, { zone: "side", kind: K });
      [ctx.P.panelBoltRearR, ctx.P.panelBoltFrontR].forEach(function (q) { g.add(ctx.bolt([q[0], q[1] - (q[0] > 200 ? 1 : 2), (tab(zo, q[0]) + 1) * s], [0, 0, s], 6, { zone: "bolts", head: "button", washer: true })); });
    });
    strip([[54.3, 627.5], [114.8, 625.7], [286.9, 554.1], [322.5, 532.3], [315.6, 529.5], [292.4, 539.7], [114.8, 610.1]], "inset", .8);
    strip([[118, 644.5], [196.1, 607.3], [252.9, 577.8], [290.1, 563.9], [308.8, 550.7], [319.9, 547.1], [324.2, 549.4], [314.9, 548.6], [298.2, 566.9], [255.7, 570.7], [196.3, 600.7]], "accent", .8);
    return g;
  });
  add("tail", "blade", function (ctx) {
    var g = ctx.group(), K = "plastic", W = [[-153, 16], [-118, 28], [-57, 42], [20, 55], [108, 57]];
    g.add(sheet(ctx, [[32.9, 694.9, 55, 5], [-16.5, 700.1, 48.5, 5], [-57, 707, 42, 5], [-90.4, 712.2, 35, 4], [-118, 715, 28, 3], [-143.3, 717.2, 20, 2], [-155, 715.4, 10, 1]], { zone: "tail", thickness: 3.2, across: 14, pow: 3 }));
    var O = soft([[-153, 712, 3], [-118, 712], [-57, 702], [31.6, 689.7, 4], [35.8, 676.4, 5], [44.7, 668, 5], [102.2, 641.2, 4], [76, 635, 5], [24, 648], [-92, 688], [-116, 697, 6]], 5);
    each(function (s) {
      g.add(ctx.panel(O, { side: s, thickness: 3, edge: 14, zone: "tail", kind: K, zAt: function (x, y, d) { return s * (tab(W, x) - 2 * Math.pow(1 - Math.min(1, d / 5), 2)); } }));
      g.add(ctx.panel(soft([[-112.1, 706, 3], [-52.8, 696], [24.1, 680.6, 4], [90.5, 644.7, 3], [76, 639, 4], [20.5, 654.5], [-112.1, 698, 4]], 4), { side: s, thickness: 1, edge: 14, zone: "stripe", kind: K, zAt: function (x) { return s * (tab(W, x) + .8); } }));
    });
    /* seat clamp bolts under the blade */
    g.add(ctx.plate(soft([[-59.9, 680.4], [19.6, 654.6], [23.5, 665.8], [-59.9, 690.3]], 3), 74, { zone: "tail", kind: K, bevel: 2 }));
    return g;
  });
  add("rearFender", "flap", function (ctx) {
    var g = ctx.group();
    g.add(sheet(ctx, [[160, 549, 40, 0], [172.8, 539.9, 45, 2], [189.8, 520.1, 47, 4], [202.3, 498.1, 47, 4], [206, 473.9, 47, 3], [210.7, 447.2, 46, 2], [208.5, 430.3, 42, 0]], { zone: "fender", thickness: 3, across: 12, up: -1 }));
    each(function (s) { g.add(ctx.box([26, 8, 10], { zone: "fender", kind: "plastic", at: [171.4, 550.4, 36 * s], rot: [0, 0, .5], r: 2 })); g.add(ctx.tube([[175.1, 554.1, 40 * s], [189.1, 574.7, 45 * s], [204.4, 592.5, 48 * s]], 8, { zone: "fender", kind: "plastic", segs: 10 })); });
    each(function (s) { g.add(ctx.bolt([207.6, 432, 26 * s], [-.97, .2, 0], 5, { zone: "bolts", head: "button" })); });
    return g;
  });
  add("seat", "dip", function (ctx) {
    var g = ctx.group(), T = [[38, 682, 695, 50, 48, 5], [45, 676, 698, 58, 54, 9], [63, 666, 700, 67, 62, 13], [107, 650, 697, 72, 65, 17, 1], [162, 625, 695, 74, 67, 19, 1], [215, 604, 694, 75, 67, 20, 1], [262, 588, 696, 75, 66, 20, 1], [297, 586, 699, 73, 65, 20, 1], [330, 598, 702, 69, 62, 19, 1], [365, 622, 707, 61, 57, 18, 1], [400, 648, 715, 53, 51, 17, 1], [430, 671, 721.5, 47, 46, 15, 1], [455, 690, 727, 42, 42, 13, 1], [478, 708, 732, 40, 39, 9, 0.6], [495, 723, 733, 38, 36, 6], [505, 732, 730, 34, 33, 2]];
    cushion(ctx, g, T, { bulge: 2 });
    /* four low ribs near the back */
    var i, tops = T.map(function (t) { return [t[0], t[2]]; }), wd = T.map(function (t) { return [t[0], t[4]]; });
    for (i = 0; i < 4; i++) { var x = 112 + i * 15, y = tab(tops, x), w = tab(wd, x), P = [], k, r = 15; for (k = -1; k <= 1; k += 2) for (var j = 0; j < 3; j++) { var a = (k < 0 ? j : 2 - j) / 2 * PI / 2; P.push([x, y - r + Math.sin(a) * r + .8, k * (w - r + Math.cos(a) * r + .6)]); }
      g.add(ctx.tube(P, 1, { zone: "ribs", kind: "vinyl", rect: [2.6, 4, 1], up: [0, 1, 0], bend: 2 })); }
    g.add(ctx.tube([[52, 672, 0], [170, 620, 0], [270, 582, 0], [318, 588, 0]], 1, { zone: "pan", kind: "plastic", rect: [4, 78, 1.2], up: [.3, .95, 0], bend: 40 }));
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
    var g = ctx.group(), z = 62.6, K = "plastic", up = soft([[-92, 272, 4], [-60, 322, 12], [-35, 335, 10], [162, 365, 4], [160, 345, 6], [124, 320], [62, 300], [0, 298, 20], [-37.7, 261.2, 12], [-52.4, 261.9, 6]], 10), lo = soft([[62, 220, 6], [82, 238], [190, 268, 5], [192, 244, 6], [152, 210], [76, 155, 5], [55, 156, 5], [64, 194]], 12);
    function s2(a, b, w) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w; return soft([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], w * .95, 3); }
    g.add(ctx.plate(up, 3.4, { zone: "guard", kind: K, z: z, bevel: 1, holes: [s2([-50, 293.7], [-28.7, 312.5], 5), s2([-4.4, 316.4], [48.1, 322.2], 5), s2([71.7, 327.8], [129.5, 339.1], 5)] }));
    g.add(ctx.plate(lo, 3.4, { zone: "guard", kind: K, z: z, bevel: 1, holes: [s2([82, 186], [110.6, 220], 4.6), s2([127.1, 214.1], [142.4, 238.4], 4.6)] }));
    /* turned-in top edge, and brackets out to the arm */
    g.add(ctx.tube([[-69.1, 308.8, 57.6], [-58, 322, 57.6], [-35, 333.4, 57.6], [160, 363, 57.6]], 1, { zone: "guard", kind: K, rect: [8, 2.6, 1], up: [0, 0, 1], bend: 12 }));
    [[141.2, 346.5, 316], [27, 304.7, 266], [164.5, 255.1, 272]].forEach(function (q) { g.add(ctx.cyl([q[0], q[1], z + 1], [q[0], q[1], 88], 9, { zone: "bracket", segs: 14 })); g.add(ctx.bolt([q[0], q[1], z - 1.6], [0, 0, -1], 5, { zone: "bolts", head: "button" }));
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
  /* tall bar with a bolted crossbar and a long round pad */
  wrap("handlebar", "braced", "mx", function (g, ctx, p) {
    if (p.crossbar === false) return; var b = boxOf(g, "crossbar"), c = [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2], z = b.max.z - 34; if (!(z > 40)) return;
    g.add(ctx.lathe([[7, -z], [20, -z], [23, -z + 3], [23, z - 3], [20, z], [7, z]], { zone: "pad", kind: "vinyl", at: [c[0], c[1], 0], closed: true, segs: 36 }));
    g.add(ctx.lathe([[23, -26], [23.5, -25.4], [23.5, 25.4], [23, 26]], { zone: "middle", kind: "vinyl", at: [c[0], c[1], 0], segs: 36 }));
  });
  /* number board, not symmetrical: tall peak on the rider's right, a step, then a level top to the left. No light */
  add("numberPlate", "step", function (ctx) {
    var g = ctx.group(), K = "plastic", q = new THREE.Group(), up = new THREE.Vector3(-79, 167, 0).normalize(), n = new THREE.Vector3(up.y, -up.x, 0);
    q.matrix.makeBasis(new THREE.Vector3(0, 0, -1), up, n).setPosition(803, 706, 0); q.matrix.decompose(q.position, q.quaternion, q.scale);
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
      g.add(ctx.tube([[746, 772, 24 * s], [768, 778, 24 * s], [784, 766, 24 * s]], 1, { zone: "stay", rect: [3, 16, 1], up: [-.4, .9, 0], bend: 6 }));
      g.add(ctx.tube([[822, 628, 22 * s], [831.8, 640.2, 22 * s], [834, 644, 22 * s]], 1, { zone: "stay", rect: [3, 16, 1], up: [.9, -.4, 0], bend: 6 }));
    });
    return g;
  });
  add("frontFender", "droop", function (ctx) {
    var g = ctx.group(), top = [[839, 620, 38, 12], [858, 623.4, 47, 18], [884, 628, 53, 23], [929, 631.5, 55, 26], [960, 629.5, 53, 25], [1004, 614, 44, 20], [1044, 598, 31, 13], [1073.8, 585, 18, 6], [1091, 576.5, 7, 1]];
    g.add(sheet(ctx, top, { zone: "fender", thickness: 3, across: 18, pow: 2.6, ridge: 4, ridgeK: 5 }));
    g.add(sheet(ctx, top.slice(0, 7).map(function (p) { return [p[0], p[1] - 3.6, p[2] - 3, p[3] * .96]; }), { zone: "under", thickness: 2.4, across: 14, pow: 2.6, ridge: 4, ridgeK: 5 }));
    /* tab on the lower clamp */
    g.add(ctx.tube([[812.1, 611.5, 0], [827.3, 619.8, 0], [848.9, 617.2, 0]], 1, { zone: "under", kind: "plastic", rect: [4, 56, 1.4], up: [-.3, .95, 0], bend: 10 }));
    each(function (s) { g.add(ctx.bolt([819.7, 617.3, 18 * s], [-.36, .93, 0], 6, { zone: "bolts", head: "button" })); });
    g.add(sheet(ctx, [[784.6, 585.5, 34, 0], [764, 578, 42, 2], [745, 558.4, 45, 6], [724.6, 530.4, 44, 8], [711.4, 505.8, 36, 6], [701.9, 492.9, 22, 3]], { zone: "under", thickness: 3, across: 14, up: 1, ridge: 3 }));
    each(function (s) { g.add(ctx.cyl([781.4, 583.6, 24 * s], [777.7, 594.1, 24 * s], 12, { zone: "under", kind: "plastic", segs: 12 })); });
    return g;
  });
  rearHose("post", [[692, 826, -110], [684, 772, -118], [664, 728, -117], [640, 708, -94], [612, 703, -71], [560, 701, -68], [520, 694, -76], [504, 668, -82], [488, 630, -84], [462, 576, -90], [434, 520, -96], [408, 470, -106], [392, 444, -110], [366, 418, -109], [336, 408, -101], [300, 398, -98], [250, 383, -100], [196, 363, -101], [140, 334, -101], [96, 311, -99], [66, 298, -88]], [5, 8, 10, 15, 17, 19]);
})();
