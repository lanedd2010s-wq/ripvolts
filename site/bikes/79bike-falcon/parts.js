/* 79Bike Falcon Pro: shapes only this bike has. Millimetres, rear axle at x 0, ground at y 0, +z the rider's right. Every name starts with "79bike-falcon:".
   Nothing global besides BikeParts.add. */
window.BIKE_DATA = window.BIKE_DATA || {}; window.BIKE_DATA["79bike-falcon"] = window.BIKE_DATA["79bike-falcon"] || {};
(function () {
  "use strict";
  var ID = "79bike-falcon:";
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
    var R = [], step = (o.step || 7) * (ctx.light ? 2.2 : 1);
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
    g.add(ctx.panel(R[0].I, { side: s, thickness: t, edge: (o.edge || 16) * (ctx.light ? 2 : 1), zone: o.zone, kind: o.kind || "powder", zAt: function (x, y) { return s * zf(x, y); }, holes: R.slice(1).map(function (r) { return r.I.slice(); }) }));
  }

  function outline(ctx, n) { return named(ctx.geo.bodyPanels, n).sidePts; }
  /* the cast sides lean in toward the head: middle depth of the casting anywhere in the side view, from the measured paths */
  var FIELD = null;
  function castZ(ctx, x, y) {
    if (!FIELD || FIELD.geo !== ctx.geo) { var L = []; ["upperSpar", "frontSpar", "midBrace", "motorHanger"].forEach(function (n) { var P = named(ctx.geo.frameTubes, n).pts; for (var i = 0; i < P.length - 1; i++) for (var k = 0; k < 4; k++) L.push([lerp(P[i][0], P[i + 1][0], k / 4), lerp(P[i][1], P[i + 1][1], k / 4), lerp(P[i][2], P[i + 1][2], k / 4)]); L.push(P[P.length - 1]); }); FIELD = { geo: ctx.geo, L: L }; }
    var s = 0, z = 0; FIELD.L.forEach(function (p) { var d = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y) + 500, w = 1 / (d * d); s += w; z += w * p[2]; }); return z / s;
  }
  function holesOf(ctx, names, r) { return names.map(function (n) { return soft(outline(ctx, n), r); }); }

  /* ================================================================ FRAME: one cast piece a side, two slanted windows */
  var SIDE = [[896, 927, 5], [930, 897, 8], [952, 828, 8], [966, 807, 4], [945, 806, 6], [914, 788], [862, 770], [851, 757], [837, 707], [803, 634], [778, 562], [772, 525, 14], [742, 493, 14], [724, 482, 10], [658, 457, 10], [652, 436, 8], [623, 436, 14], [572, 446, 40], [528, 430, 24], [503, 388, 24], [503, 350, 24], [520, 314, 12], [540, 296, 8], [538, 283, 6], [518, 285, 6], [500, 294, 14], [480, 328], [461, 357], [446, 396], [437, 433, 14], [455, 457, 12], [475, 456, 14], [534, 567], [578, 652], [605, 702], [620, 720, 20], [664, 740], [783, 816], [873, 872], [907, 898], [890, 920, 5]];
  function castOut(ctx, H) { void H; return function (x, y) { return castZ(ctx, x, y) + 14; }; }
  function castSet(ctx) { return [soft(SIDE, 12)].concat(holesOf(ctx, ["frameWindowUpper", "frameWindowLower"], 9)); }
  add("frame", "cast", function (ctx) {
    var g = ctx.group(), H = castSet(ctx), out = castOut(ctx, H), P = ctx.P, Z = { zone: "frame" }, HD = ctx.head, L = ctx.S.headTubeLen, i;
    g.add(ctx.lathe([[19, 0], [28, 0], [29.5, 1.5], [29.5, 11], [27, 14], [27, L - 14], [29.5, L - 11], [29.5, L - 1.5], [28, L], [19, L]], { zone: "frame", axis: HD.dir, at: HD.origin, closed: true, segs: 44 }));
    [0, L].forEach(function (h) { var a = HD.origin.clone().addScaledVector(HD.dir, h); g.add(ctx.lathe([[13, -2.5], [24, -2.5], [24, 2.5], [13, 2.5]], { zone: "bare", kind: "steel", axis: HD.dir, at: a, closed: true, segs: 36 })); });
    each(function (s) {
      castPiece(ctx, g, H, s, out, 20, 6, { zone: "frame" });
      /* weld beads at the head */
      for (i = 0; i < 9; i++) { var t = i / 8, c = [lerp(899, 950, t), lerp(918, 818, t), 28 * s]; g.add(ctx.sphere(7, { at: c, zone: "frame", segs: 8 })); }
      /* lugs for the subframe and the shock */
      g.add(ctx.plate(soft([[546, 668, 10], [556, 644, 12], [596, 640], [625, 705], [612, 728], [578, 722, 10]], 8), 15, { zone: "frame", z: 65.5 * s, bevel: 1.5 }));
      g.add(ctx.plate(soft([[511, 600, 10], [522, 577, 10], [566, 590], [576, 626], [532, 614, 10]], 8), 17, { zone: "frame", z: 68 * s, bevel: 1.5 }));
      g.add(ctx.lathe([[0, 0], [14, 0], [16, 1], [16, 14], [0, 14]], { zone: "frame", axis: [0, 0, s], at: [484, 514, 64.5 * s], segs: 24 }));
      /* pivot boss */
      g.add(ctx.lathe([[12, 0], [27, 0], [27, 3], [25, 5], [12, 5]], { zone: "frame", axis: [0, 0, s], at: [P.swingPivot[0], P.swingPivot[1], 101 * s], closed: true, segs: 36 }));
      /* bracket for the peg */
      g.add(ctx.plate(soft([[424, 312, 8], [462, 312, 8], [482, 346, 10], [458, 408, 10], [434, 404, 8]], 8), 6, { zone: "bracket", z: 107 * s, bevel: 1 }));
      ["pegBoltLowR", "pegBoltUpR"].forEach(function (n) { g.add(ctx.bolt([P[n][0], P[n][1], 110 * s], [0, 0, s], 8, { zone: "bolts" })); g.add(ctx.cyl([P[n][0], P[n][1], 98 * s], [P[n][0], P[n][1], 104.4 * s], 16, { zone: "bracket", segs: 16 })); });
      ["frameBoltFrontR", "frameBoltBottomR"].forEach(function (n) { var q = P[n]; g.add(ctx.bolt([q[0] - (n === "frameBoltBottomR" ? 12 : 0), q[1], s * (out(q[0], q[1]) - .5)], [0, 0, s], 8, { zone: "bolts", washer: true })); });
    });
    /* stand lug on the left */
    g.add(ctx.plate(soft([[368, 336, 8], [396, 330, 8], [452, 352], [446, 392], [418, 388, 8]], 10), 6, { zone: "bracket", z: -107, bevel: 1 }));
    g.add(ctx.cyl([565, 667, -66], [565, 667, 66], 22, { zone: "frame", segs: 20 })); g.add(ctx.cyl([640, 455, -72], [640, 455, 72], 20, { zone: "frame", segs: 18 })); g.add(ctx.cyl([850, 790, -40], [850, 790, 40], 20, { zone: "frame", segs: 18 }));
    void Z; return g;
  });
  /* accent stripe down the upper spar; its lower part breaks into thin level bars */
  add("graphics", "stripe", function (ctx) {
    var g = ctx.group(), H = castSet(ctx), out = castOut(ctx, H), A = soft([[849, 847, 3], [849, 841, 3], [723, 767], [664, 735], [634, 694], [612, 634], [594, 602, 3], [562, 612, 3], [582, 652], [618, 715, 14], [670, 742]], 6), B = soft([[590, 594], [561, 528], [530, 477], [484, 432], [476, 440], [487, 462], [531, 552], [553, 596]], 5), i;
    each(function (s) {
      g.add(ctx.panel(A, { side: s, thickness: .8, edge: ctx.light ? 24 : 13, zone: "mark", kind: "vinyl", zAt: function (x, y) { return s * (out(x, y) + .9); } }));
      for (i = 0; i < 13; i++) { var y = 592 - i * 12, h = 8.5 - i * .5, q = cutLine(B, [560, y], [1, 0])[0]; if (!q || q[1][0] - q[0][0] < 6) continue; var a = q[0], b = q[1]; g.add(ctx.tube([[a[0] + 1, y, s * (out(a[0] + 1, y) + .3)], [b[0] - 1, y, s * (out(b[0] - 1, y) + .3)]], 1, { zone: "mark", kind: "vinyl", rect: [1, h, .2], up: [0, 0, 1] })); }
    });
    return g;
  });

  /* ================================================================ SUBFRAME: flat cast sideways V, thin seat rails */
  add("subframe", "vee", function (ctx) {
    var g = ctx.group(), O = soft([[364, 755, 4], [399, 738, 8], [434, 711], [457, 673], [510, 584, 10], [519, 575, 8], [537, 584, 10], [547, 606, 10], [496, 703, 8], [500, 707, 6], [576, 682, 10], [588, 680, 8], [598, 700, 12], [593, 718, 10], [505, 757], [457, 744], [380, 762, 5]], 14), T = named(ctx.geo.subframeTubes, "seatRail");
    var z = [[364, 76], [440, 88], [600, 90]];
    each(function (s) {
      castPiece(ctx, g, [O], s, function (x) { return tab(z, x); }, 14, 4, { zone: "subframe" });
      g.add(ctx.tube(flip(T.pts, s), T.dia, { zone: "subframe", spline: true, step: 18, segs: 14 }));
      g.add(ctx.bolt([525, 596, 89.6 * s], [0, 0, s], 10, { zone: "plugs", washer: true })); g.add(ctx.bolt([584, 703, 89.6 * s], [0, 0, s], 10, { zone: "plugs", washer: true }));
    });
    g.add(ctx.cyl([400, 746, -72], [400, 746, 72], 18, { zone: "subframe", segs: 16 })); g.add(ctx.tube([[134, 822, 30], [122, 826, 0], [134, 822, -30]], 18, { zone: "subframe", bend: 14, segs: 14 }));
    return g;
  });

  /* ================================================================ SWINGARM: cast, humped top, pointed window, narrow slot */
  add("swingarm", "hump", function (ctx) {
    var g = ctx.group(), Z = "arm", ax = ctx.P.rearAxle, pv = ctx.P.swingPivot, br = named(ctx.geo.swingarmTubes, "bridge").pts;
    var O = soft([[-37, 329, 4], [-29, 333, 4], [19, 333, 14], [66, 367, 20], [168, 433], [206, 453], [224, 463], [281, 507, 24], [307, 511, 24], [338, 500, 24], [439, 456, 10], [462, 457, 18], [484, 430, 26], [462, 404, 18], [442, 408], [401, 417], [287, 390], [262, 385], [154, 360], [85, 329], [28, 303], [-24, 289, 5], [-36, 296, 3], [-36, 303, 3], [16, 304, 6], [16, 317, 6], [-36, 317, 3]], 16);
    var W = [soft(outline(ctx, "swingarmWindow"), 7), soft(outline(ctx, "swingarmSlot"), 7)], T = [[386, 98], [428, 82.6], [490, 82.6]];
    each(function (s) {
      castPiece(ctx, g, [O].concat(W), s, function (x) { return tab(T, x); }, 23, 5, { zone: Z });
      /* hard crease along the hump */
      g.add(ctx.tube(flip([[70, 357, 98.2], [170, 419, 98.2], [250, 470, 98.2], [300, 490, 98.2], [372, 466, 98]], s), 1, { zone: Z, rect: [2.4, 5, .8], up: [0, 0, 1], bend: 60 }));
    });
    g.add(ctx.cyl([pv[0], pv[1], -58], [pv[0], pv[1], 10], 42, { zone: Z, segs: 28 })); /* slim and set high, so the chain passes under it even on the 60 tooth sprocket */
    g.add(ctx.cyl([330, 473, br[0][2]], [330, 473, br[1][2]], 26, { zone: Z, segs: 26 }));
    /* tower for the rocker, on the bridge */
    each(function (s) { g.add(ctx.plate(soft([[330, 478, 6], [356, 474, 8], [384, 508, 12], [370, 530, 12], [352, 522, 12]], 8), 7, { zone: Z, z: 9 * s, bevel: 1, holes: [{ at: [367, 515], r: 5 }] }));
      g.add(ctx.plate(soft([[332, 452, 8], [392, 452, 12], [396, 478, 12], [372, 484, 12], [334, 484, 8]], 8), 6, { zone: Z, z: 24 * s, bevel: 1 })); });
    void ax; return g;
  });
  /* silver rocker on the arm, long link forward to the frame */
  add("linkage", "rocker", function (ctx) {
    var g = ctx.group(), R = soft([[354, 512, 10], [360, 564, 10], [372, 580, 10], [386, 570, 10], [384, 519, 10], [368, 501, 10]], 8), a = [371, 564], b = [484, 514];
    each(function (s) {
      g.add(ctx.plate(R, 9, { zone: "link", kind: "alloy", z: 19 * s, bevel: 1.6 }));
      g.add(ctx.bolt([367, 515, 23.6 * s], [0, 0, s], 12, { zone: "bolts", washer: true }));
      var L = new THREE.Group(), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), za = 31, zb = 56;
      L.add(ctx.plate(soft([[-15, -13, 12], [30, -12, 30], [l + 13, -14, 12], [l + 13, 14, 12], [30, 12, 30], [-15, 13, 12]], 10), 9, { zone: "link", kind: "alloy", bevel: 1.8 }));
      L.position.set(a[0], a[1], za * s); L.rotation.set(0, 0, Math.atan2(dy, dx)); L.rotateY(-Math.atan2((zb - za) * s, l)); g.add(L);
      g.add(ctx.bolt([a[0], a[1], (za + 4) * s], [0, 0, s], 12, { zone: "bolts", washer: true })); g.add(ctx.bolt([b[0] - 2, b[1] + 1, (zb - 5) * s], [0, 0, -s], 10, { zone: "bolts" }));
    });
    g.add(ctx.cyl([367, 515, -23], [367, 515, 23], 12, { zone: "bolts", kind: "steel", segs: 14 })); g.add(ctx.cyl([371, 564, -34], [371, 564, 34], 12, { zone: "bolts", kind: "steel", segs: 14 }));
    return g;
  });

  /* ================================================================ BATTERY and the plates round it */
  var BATW = [[540, 58], [640, 58], [700, 52], [757, 45], [785, 41]];
  add("battery", "ribbed", function (ctx) {
    var g = ctx.group(), K = "plastic", O = soft([[668, 826, 6], [782, 821, 8], [770, 745], [753, 602], [713, 479, 12], [543, 452, 10], [567, 524], [634, 674], [648, 745]], 10);
    g.add(ctx.plate(O, 78, { zone: "case", kind: K, bevel: 4 }));
    var ribs = [[[606, 502], [676, 660], [706, 806]], [[646, 498], [712, 650], [738, 806]], [[686, 502], [742, 640], [764, 800]], [[576, 480], [646, 640], [676, 790]]];
    each(function (s) {
      g.add(ctx.panel(O, { side: s, thickness: 18, edge: ctx.light ? 40 : 20, zone: "case", kind: K, zAt: function (x, y, d) { return s * (tab(BATW, x) - 3 * Math.pow(1 - Math.min(1, d / 8), 2)); } }));
      ribs.forEach(function (r) { g.add(ctx.tube(r.map(function (p) { return [p[0], p[1], s * (tab(BATW, p[0]) + .8)]; }), 1, { zone: "ends", kind: K, rect: [5, 12, 2], up: [0, 0, 1], bend: 200 })); });
    });
    return g;
  });
  add("controller", "tall", function (ctx) {
    var g = ctx.group(), q = new THREE.Group(), i, h = 194, w = 98, M = [];
    q.add(ctx.box([11, h, w], { zone: "case", kind: "alloy", r: 2 }));
    for (i = 0; i < 14; i++) M.push(new THREE.Matrix4().makeTranslation(11.5, 0, (i - 6.5) * (w - 8) / 13));
    q.add(ctx.instances(ctx.geoOf.box([13, h - 6, 2.4], .6), M, { zone: "case", kind: "alloy" }));
    each(function (s) { [-1, 1].forEach(function (t) { q.add(ctx.box([5, 18, 16], { zone: "bracket", at: [-5, t * 62, s * 46], r: 1 })); q.add(ctx.bolt([5.6, t * (h / 2 - 7), s * (w / 2 - 12)], [1, 0, 0], 5, { zone: "bolts", head: "socket" })); }); });
    [-32, 0, 32].forEach(function (z) { q.add(ctx.box([9, 9, 20], { zone: "plugs", kind: "plastic", at: [0, -h / 2 - 2, z], r: 1.6 })); });
    q.rotation.z = -.169; q.position.set(806, 602, 0); g.add(q); return g;
  });

  /* ================================================================ MOTOR: fixed in the frame, belt to the pivot shaft, lit right end */
  add("motor", "mid", function (ctx) {
    var g = ctx.group(), c = ctx.P.motorCentre, R = 61, M = [], i, a, m, z0 = -62, z1 = 14;
    g.add(ctx.lathe([[0, z0], [R - 4, z0], [R, z0 + 4], [R, z0 + 14], [R - 7, z0 + 16], [R - 7, z1 - 8], [R, z1 - 6], [R, z1 - 2], [R - 3, z1], [0, z1]], { zone: "case", kind: "alloy", at: [c[0], c[1], 0], segs: 60 }));
    for (i = 0; i < 48; i++) { a = i / 48 * TAU; m = new THREE.Matrix4().makeRotationZ(a); m.scale(new THREE.Vector3(8, 2.2, z1 - z0 - 24)); m.setPosition(c[0] + Math.cos(a) * (R - 4.6), c[1] + Math.sin(a) * (R - 4.6), (z0 + z1) / 2 + 4); M.push(m); }
    g.add(ctx.instances(new THREE.BoxGeometry(1, 1, 1), M, { zone: "case", kind: "alloy" }));
    /* left end: plain black cap, oval grey part beside it */
    g.add(ctx.lathe([[0, 0], [R - 6, 0], [R - 6, 6], [R - 9, 9.5], [R - 26, 11.5], [0, 12]], { zone: "caps", kind: "alloy", axis: [0, 0, -1], at: [c[0], c[1], z0], segs: 56 }));
    g.add(ctx.plate(soft([[602, 400, 16], [628, 372, 18], [634, 336, 16], [616, 330, 14], [596, 362, 18], [588, 392, 14]], 14), 10, { zone: "oval", kind: "alloy", z: z0 - 11, bevel: 2.5 }));
    for (i = 0; i < 6; i++) { a = (i + .5) / 6 * TAU; g.add(ctx.bolt([c[0] + Math.cos(a) * 33, c[1] + Math.sin(a) * 33, z0 - 11.4], [0, 0, -1], 5, { zone: "bolts", head: "socket" })); }
    g.add(ctx.cyl([c[0], c[1], z1], [c[0], c[1], 40], 15, { zone: "shaft", kind: "steel", segs: 18 }));
    /* ears up to the frame */
    each(function (s) { [[600, 424], [522, 338]].forEach(function (q) { g.add(ctx.cyl([q[0], q[1], (s > 0 ? 6 : -50)], [q[0], q[1], 70 * s], 14, { zone: "caps", kind: "black", segs: 14 })); }); });
    g.add(ctx.box([24, 26, 46], { zone: "case", kind: "alloy", at: [c[0] + 48, c[1] + 40, -24], rot: [0, 0, -.7], r: 3 }));
    return g;
  });
  add("motorCover", "ring", function (ctx) {
    var g = ctx.group(), c = ctx.P.motorCentre, M = [], i, a, m, at = [c[0], c[1], 0];
    g.add(ctx.lathe([[0, 36], [50, 36], [52, 38], [52, 58], [64, 60], [66, 62], [66, 71], [50, 71], [50, 74], [0, 74]], { zone: "cover", kind: "alloy", at: at, segs: 60 }));
    for (i = 0; i < 40; i++) { a = i / 40 * TAU; m = new THREE.Matrix4().makeRotationZ(a); m.scale(new THREE.Vector3(9, 2, 20)); m.setPosition(c[0] + Math.cos(a) * 55, c[1] + Math.sin(a) * 55, 48); M.push(m); }
    /* fins between the ring and the cap */
    for (i = 0; i < 30; i++) { a = i / 30 * TAU; m = new THREE.Matrix4().makeRotationZ(a); m.scale(new THREE.Vector3(12, 2.4, 7)); m.setPosition(c[0] + Math.cos(a) * 44, c[1] + Math.sin(a) * 44, 77); M.push(m); }
    g.add(ctx.instances(new THREE.BoxGeometry(1, 1, 1), M, { zone: "cover", kind: "alloy" }));
    /* the ring that lights up */
    g.add(ctx.lathe([[51, 71], [66, 71], [66, 78], [64, 80.5], [53, 80.5], [51, 78]], { zone: "ring", kind: "lamp", at: at, closed: true, segs: 72 }));
    g.add(ctx.lathe([[0, 74], [37, 74], [37, 82], [34, 85.5], [0, 86]], { zone: "trim", kind: "alloy", at: at, segs: 48 }));
    for (i = 0; i < 6; i++) { a = i / 6 * TAU; g.add(ctx.bolt([c[0] + Math.cos(a) * 26, c[1] + Math.sin(a) * 26, 85.6], [0, 0, 1], 5, { zone: "bolts", head: "socket" })); }
    return g;
  });
  var GUARDZ = [[290, 78], [400, 76], [440, 67], [470, 58], [500, 55]];
  add("skidPlate", "shell", function (ctx) {
    var g = ctx.group(), K = "plastic", O = soft([[656, 446, 6], [668, 461, 8], [764, 497, 6], [784, 490, 5], [779, 462], [763, 422], [733, 372], [661, 294, 16], [626, 281, 10], [579, 274], [540, 272, 3], [540, 279, 3], [617, 292, 14], [649, 331, 20], [660, 380]], 14), H = [], i;
    /* three uneven columns of square holes */
    [[676, 330, 5], [698, 356, 6], [720, 388, 5]].forEach(function (c, k) { for (i = 0; i < c[2]; i++) { var x = c[0] + i * 4 - (k === 0 ? 5 : 0), y = c[1] + i * 17, r = 4.2; H.push([[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]]); } });
    each(function (s) {
      castPiece(ctx, g, [O], s, function (x, y) { return tab(GUARDZ, y); }, 5, 4, { zone: "plate", kind: K, step: 5 });
      H.forEach(function (h) { var x = (h[0][0] + h[2][0]) / 2, y = (h[0][1] + h[2][1]) / 2, a = Math.atan2(tab(GUARDZ, y + 4) - tab(GUARDZ, y - 4), 8); g.add(ctx.box([8.4, 8.4, .8], { zone: "vents", kind: "black", at: [x, y, s * (tab(GUARDZ, y) + .1)], rot: [-a * s, 0, 0], r: .2 })); });
      g.add(ctx.plate(soft([[528, 275, 4], [562, 277, 4], [554, 300, 6], [530, 300, 6]], 4), 5, { zone: "vents", z: 71 * s, bevel: .8 }));
    });
    g.add(sheet(ctx, [[541, 272.5, 73, 0], [579, 274.5, 73, 0], [626, 281.5, 73, 0], [660, 295, 73, 0], [697, 333, 72, 0], [733, 373, 72, 0], [763, 423, 66, 0], [779, 463, 55, 0], [783, 488, 51, 0]], { zone: "plate", kind: K, thickness: 4, across: 6, up: -1, steps: 2 }));
    each(function (s) { g.add(ctx.bolt([668, 444, 68 * s], [0, 0, s], 6, { zone: "bolts", head: "button" })); g.add(ctx.bolt([600, 283, 75 * s], [0, 0, s], 5, { zone: "bolts", head: "button" })); g.add(ctx.cyl([632, 446, 60 * s], [662, 452, 60 * s], 12, { zone: "vents", kind: "black", segs: 12 })); });
    return g;
  });
  add("wiring", "loom", function (ctx) {
    var g = ctx.group();
    [-34, -24, -14].forEach(function (z, i) { cable(ctx, g, [[629, 419, z], [648, 430, z], [688, 446, z + 6], [732, 466, z + 14], [762, 488, z + 20], [782, 503, z + 24]], 9, "power"); void i; });
    /* orange lead from the top front of the battery, seen through the notch in the cover */
    cable(ctx, g, [[728, 819, 14], [732, 831, 16], [752, 834, 18], [778, 824, 18], [794, 806, 16], [806, 766, 12], [816, 722, 8], [821, 700, 6]], 11, "power");
    g.add(ctx.box([24, 14, 24], { zone: "plugs", kind: "plastic", at: [728, 827, 14], rot: [0, 0, .1], r: 3 }));
    cable(ctx, g, [[822, 700, -20], [838, 752, -18], [848, 772, -14], [852, 840, -12], [850, 890, -12], [852, 940, -12], [860, 980, -11], [885, 1003, -8]], 8, "loom");
    /* tail light lead */
    cable(ctx, g, [[640, 772, -28], [560, 772, -28], [480, 736, -28], [400, 730, -24], [340, 742, -14], [316, 744, -8]], 5, "signal");
    /* horn under the head, facing forward and down */
    var c = ctx.P.horn, d = [.8, -.6, 0]; g.add(ctx.lathe([[0, -14], [14, -14], [16, -8], [29, -6], [31, -3], [31, 3], [28, 5], [10, 3], [0, 6]], { zone: "horn", kind: "alloy", axis: d, at: [c[0] + 3, c[1] - 2, 0], segs: 36 }));
    g.add(ctx.tube([[c[0] - 10, c[1] + 8, 0], [c[0] - 20, c[1] + 30, 0], [856, 786, 0]], 1, { zone: "horn", kind: "powder", rect: [3, 18, 1], up: [1, .3, 0], bend: 8 }));
    return g;
  });

  /* ================================================================ PLASTICS */
  add("sideShrouds", "cover", function (ctx) {
    var g = ctx.group(), K = "plastic", T = [[557, 836, 779, 55, 44], [612, 850, 768, 58, 42], [635, 855.5, 770, 58, 40], [672, 864, 837, 56, 34], [698, 875, 848, 54, 28], [724, 889, 847, 52, 22], [748, 881, 844, 50, 24], [772, 874, 830, 47, 24], [802, 867, 838, 44, 24], [829, 860, 848, 40, 26]];
    g.add(ctx.loft(T.map(function (t) { var x = t[0], y = t[1], b = t[2], w = t[3], v = t[4], m = lerp(b, y, .62); return [[x, b, w - 3], [x, m, w], [x, y - 3, v + 3], [x, y, v - 6], [x, y, 0], [x, y, 6 - v], [x, y - 3, -v - 3], [x, m, -w], [x, b, 3 - w]]; }), { zone: "tank", kind: K, steps: 1, crease: 12 }));
    each(function (s) { g.add(ctx.bolt([818, 858, 33 * s], [.1, .7, s * .7], 5, { zone: "bolts", head: "button" })); g.add(ctx.box([13, 16, 10], { zone: "tank", kind: K, at: [806, 836, 34 * s], r: 2 })); });
    return g;
  });
  add("chargePort", "cap", function (ctx) {
    var g = ctx.group(), c = ctx.P.chargePort, n = [.22, .975, 0];
    g.add(ctx.lathe([[0, -2], [15, -2], [15, 2], [13.6, 3.4], [0, 3.4]], { zone: "housing", kind: "plastic", axis: n, at: c, segs: 32 })); g.add(ctx.lathe([[0, 3.4], [12, 3.4], [12, 6], [10.6, 7.4], [0, 7.6]], { zone: "cap", kind: "rubber", axis: n, at: c, segs: 28 }));
    return g;
  });
  /* accent plate between seat, cover and spar */
  add("sidePanels", "bracket", function (ctx) {
    var g = ctx.group(), O = soft([[497, 765, 5], [528, 785, 8], [581, 773], [647, 764, 6], [657, 748, 6], [652, 740, 5], [634, 729], [611, 720, 6], [540, 745]], 8);
    each(function (s) {
      g.add(ctx.panel(O, { side: s, thickness: 5, edge: 12, zone: "side", kind: "alloy", zAt: function (x, y, d) { return s * (tab([[500, 80], [600, 80], [657, 74]], x) - 2.4 * Math.pow(1 - Math.min(1, d / 5), 1.6)); } }));
      g.add(ctx.bolt([640, 748, 76.4 * s], [0, 0, s], 5, { zone: "bolts", head: "button" })); if (s < 0) g.add(ctx.lathe([[0, 0], [14, 0], [14, 2], [12, 3.4], [0, 3.4]], { zone: "bolts", kind: "alloy", axis: [0, 0, -1], at: [579, 750, -79.6], segs: 30 }));
      [[540, 762], [612, 746]].forEach(function (q) { g.add(ctx.cyl([q[0], q[1], 55 * s], [q[0], q[1], 75.4 * s], 12, { zone: "inset", kind: "black", segs: 14 })); });
    });
    g.add(ctx.tube([[612, 742, -57], [612, 742, 57]], 1, { zone: "inset", kind: "powder", rect: [4, 22, 1], up: [0, 1, 0] })); g.add(ctx.tube([[540, 760, -57], [540, 760, 57]], 1, { zone: "inset", kind: "powder", rect: [4, 22, 1], up: [0, 1, 0] }));
    return g;
  });
  add("keySwitch", "side", function (ctx) {
    var g = ctx.group(), q = new THREE.Group(), c = ctx.P.keySwitch; q.userData.steer = false;
    q.add(ctx.lathe([[0, 0], [17, 0], [17, 4], [15, 6.4], [8.5, 6.4], [8.5, 5], [0, 5]], { zone: "barrel", kind: "steel", at: [c[0], c[1], 79.4], segs: 36 })); q.add(ctx.box([2.4, 10, 1.4], { zone: "seals", kind: "black", at: [c[0], c[1], 84.4], r: .3 })); q.add(ctx.lathe([[17.2, 0], [20, 0], [20, 2], [17.2, 2]], { zone: "pod", kind: "plastic", at: [c[0], c[1], 79.4], closed: true, segs: 36 }));
    g.add(q); return g;
  });
  function falconSeat(ctx, p) {
    var g = ctx.group(), T = [[122, 853, 868, 44, 42, 5], [128, 848, 872, 50, 48, 9], [142, 839, 876, 57, 54, 13, 1], [165, 827, 873.5, 63, 58, 16, 1.5], [204, 809, 866.5, 70, 64, 18, 1.5], [280, 783, 852.5, 77, 70, 19, 1.5], [369, 757, 836, 80, 72, 20, 1.5], [412, 751, 830.5, 80, 71, 20, 1.5], [457, 749, 828, 78, 68, 19, 1.5], [487, 760, 830, 74, 64, 17, 1.5], [512, 778, 834, 68, 59, 14, 1], [532, 806, 837.5, 61, 54, 10, 1], [546, 827, 837.5, 54, 49, 4], [553, 833, 836.6, 49, 46, 1.5]], i, k, j;
    cushion(ctx, g, T, { bulge: 2.5 });
    if (p.ribs) { var ty = T.map(function (t) { return [t[0], t[2]]; }), tw = T.map(function (t) { return [t[0], t[4]]; }); for (i = 0; i < p.ribs; i++) { var x = 190 + i * 38, y = tab(ty, x), w = tab(tw, x), P = []; for (k = -1; k <= 1; k += 2) for (j = 0; j < 3; j++) { var a = (k < 0 ? j : 2 - j) / 2 * PI / 2; P.push([x + (1 - Math.sin(a)) * 6, y - 18 + Math.sin(a) * 18 + 2.4, k * (w - 18 + Math.cos(a) * 18 + 1.6)]); } g.add(ctx.tube(P, 1, { zone: "ribs", kind: "vinyl", rect: [5, 9, 2], up: [0, 1, 0], bend: 3 })); } }
    /* thin black edge of the seat pan */
    g.add(ctx.tube([[196, 806, 0], [280, 777, 0], [368, 751, 0], [440, 741, 0]], 1, { zone: "pan", kind: "plastic", rect: [6, 118, 1.4], up: [.25, .96, 0], bend: 60 }));
    return g;
  }
  add("seat", "slim", falconSeat);
  add("tail", "blade", function (ctx) {
    var g = ctx.group(), L = [[-1, 879.5, 13, 1], [10, 880, 22, 3], [36, 875.5, 31, 5], [70, 868.5, 38, 6], [104, 859, 42, 5], [120, 852, 40, 2], [136, 844.5, 34, 0]];
    g.add(sheet(ctx, L, { zone: "tail", thickness: 5, across: 14, ridge: 3, ridgeK: 3 }));
    each(function (s) { g.add(ctx.bolt([124, 846, 16 * s], [-.4, -.9, 0], 6, { zone: "bolts", head: "button" })); });
    return g;
  });
  function fin(ctx, g) {
    g.add(sheet(ctx, [[300, 494, 34, 0], [284, 508, 40, 1], [262, 524, 45, 3], [238, 547, 48, 4], [215, 577, 47, 5], [198, 605, 40, 5], [186, 624, 26, 3], [181, 632, 12, 1]], { zone: "fender", thickness: 3.2, across: 14, up: 1 }));
    g.add(ctx.tube([[322, 488, 0], [306, 497, 0], [286, 510, 0]], 1, { zone: "bracket", kind: "powder", rect: [4, 40, 1.2], up: [.6, .8, 0], bend: 10 })); each(function (s) { g.add(ctx.bolt([296, 505, 13 * s], [.56, .83, 0], 6, { zone: "bolts", head: "button" })); });
  }
  add("rearFender", "fin", function (ctx) { var g = ctx.group(); fin(ctx, g); return g; });
  /* the longer rear fender people sell for it: an under-tail blade and two side panels, with the stock fin left on */
  add("rearFender", "long", function (ctx) {
    var g = ctx.group(); fin(ctx, g);
    g.add(sheet(ctx, [[-150, 846, 26, 2], [-130, 850, 44, 5], [-70, 852, 56, 8], [0, 846, 62, 9], [70, 832, 64, 8], [130, 808, 60, 5], [200, 782, 54, 2], [262, 762, 48, 0]], { zone: "fender", thickness: 3.2, across: 16 }));
    var O = soft([[150, 806, 6], [206, 798], [290, 768], [360, 742, 8], [372, 706, 14], [330, 700, 14], [236, 742]], 14);
    each(function (s) { g.add(ctx.panel(O, { side: s, thickness: 3, edge: 14, zone: "fender", kind: "plastic", zAt: function (x, y, d) { return s * (tab([[150, 73], [372, 86]], x) - 3 * Math.pow(1 - Math.min(1, d / 8), 2)); } })); g.add(ctx.cyl([262, 758, 48 * s], [262, 758, 77 * s], 10, { zone: "bracket", kind: "black", segs: 12 })); });
    return g;
  });
  add("taillight", "plate", function (ctx) {
    var g = ctx.group();
    g.add(sheet(ctx, [[313, 754, 40, 0], [308, 744, 70, 0], [303, 710, 73, 0], [297, 676, 73, 0], [294, 664, 66, 0]], { zone: "housing", thickness: 3, across: 8, up: 1, steps: 2 }));
    g.add(ctx.tube([[334, 756, 0], [320, 755, 0], [311, 744, 0]], 1, { zone: "bracket", rect: [3, 50, 1], up: [.6, .8, 0], bend: 8 }));
    g.add(ctx.box([14, 18, 64], { zone: "housing", kind: "plastic", at: [298, 739, 0], rot: [0, 0, -.14], r: 4 })); g.add(ctx.box([8, 15, 60], { zone: "lens", kind: "glass", at: [290, 740, 0], rot: [0, 0, -.14], r: 3 }));
    [-20, 0, 20].forEach(function (z) { g.add(ctx.box([1, 9, 14], { zone: "leds", kind: "lamp", at: [286, 740.6, z], rot: [0, 0, -.14], r: .4 })); });
    each(function (s) { g.add(ctx.bolt([302.6, 690, 40 * s], [-.99, .14, 0], 5, { zone: "bolts", head: "button" })); });
    return g;
  });
  /* folded plate over the chain, long flat top past the sprocket */
  function guard(ctx, o) {
    var g = ctx.group(), z = 66, O = soft([[-103, 438, 4], [214, 464, 5], [223, 458, 5], [187, 443], [161, 425], [107, 403], [72, 394, 12], [45, 358, 8], [32, 349, 5], [-8, 381, 20], [-43, 406, 16], [-83, 418, 12]], 14), H = [];
    function slot(x, y, l, a, w) { var c = Math.cos(a), s = Math.sin(a); return soft([[x - l * c + w * s, y - l * s - w * c], [x + l * c + w * s, y + l * s - w * c], [x + l * c - w * s, y + l * s + w * c], [x - l * c - w * s, y - l * s + w * c]], w * .95, 3); }
    H.push(slot(-30, 424, 16, .08, 4), slot(20, 428, 16, .08, 4), slot(70, 432, 16, .08, 4), slot(118, 436, 14, .08, 4)); if (o.race) H.push(slot(10, 398, 14, .5, 5), slot(48, 410, 12, .5, 5));
    g.add(ctx.plate(O, 3, { zone: "guard", kind: o.race ? "alloy" : "powder", z: z, bevel: .8, holes: H }));
    g.add(ctx.tube([[-103, 437.6, 57], [214, 463.6, 57]], 1, { zone: "guard", rect: [2.6, 20, 1], up: [-.08, 1, 0] }));
    [[60, 380, 372], [190, 452, 440]].forEach(function (q) { g.add(ctx.plate(soft([[q[0] - 9, q[1] + 10], [q[0] + 9, q[1] + 10], [q[0] + 9, q[2] - 22], [q[0] - 9, q[2] - 22]], 5), 4, { zone: "bracket", z: 70, bevel: .6 })); g.add(ctx.cyl([q[0], q[2] - 14, 71], [q[0], q[2] - 14, 78], 12, { zone: "bracket", segs: 14 })); g.add(ctx.bolt([q[0], q[1] + 2, 72], [0, 0, 1], 6, { zone: "bolts", head: "button" })); });
    return g;
  }
  add("chainGuard", "fold", function (ctx) { return guard(ctx, {}); });
  add("chainGuard", "race", function (ctx) { return guard(ctx, { race: true }); });

  /* ================================================================ FRONT END */
  function legFrame(ctx) { var F = BikeFront.frameOf(ctx.geo), u = new THREE.Vector3(0, 1, 0).transformDirection(F.M); return { F: F, u: [u.x, u.y, u.z], W: function (x, y, z) { var v = new THREE.Vector3(x, y, z).applyMatrix4(F.M); return [v.x, v.y, v.z]; }, D: function (x, y, z) { var v = new THREE.Vector3(x, y, z).transformDirection(F.M); return [v.x, v.y, v.z]; } }; }
  /* dark guard on each lower leg, with accent flashes */
  wrap("fork", "usd", "usd", function (g, ctx) {
    var L = legFrame(ctx), F = L.F;
    each(function (s) {
      function skin(y0, y1, r0, a0, a1, th, zone, cut) { var S = [], i, k; for (i = 0; i <= 7; i++) { var t = i / 7, y = lerp(y0, y1, t), r = r0 + 2.5 * Math.sin(t * PI), c = cut ? (i === 0 || i === 7 ? 22 : 0) : 0, Q = []; for (k = 0; k <= 12; k++) { var a = (lerp(a0 + c, a1 - c, k / 12) + (cut ? 0 : 26 * (t - .5))) * PI / 180; Q.push(L.W(F.off + Math.cos(a) * r, y, s * (F.half + Math.sin(a) * r))); } S.push(Q); } g.add(ctx.loft(S, { open: true, thickness: th, zone: zone, kind: "plastic", steps: 2 })); }
      var y0 = F.axle.y + 46, y1 = F.outerBottom - 14;
      skin(y0, y1, 25, -48, 128, 2.6, "guard", true); skin(y0 + 34, y0 + 92, 26.4, 40, 78, .8, "flash"); skin(y0 + 104, y0 + 150, 26.8, 48, 80, .8, "flash");
      [[10, y0 + 9], [90, y0 + 9]].forEach(function (q) { var a = q[0] * PI / 180; g.add(ctx.bolt(L.W(F.off + Math.cos(a) * 25.4, q[1], s * (F.half + Math.sin(a) * 25.4)), L.D(Math.cos(a), 0, Math.sin(a) * s), 5, { zone: "hardware", head: "button" })); });
    });
  });
  /* flat black shield between the legs, held by a strap round each upper tube */
  add("numberPlate", "shield", function (ctx) {
    var g = ctx.group(), L = legFrame(ctx), F = L.F, q = new THREE.Group(), y = (F.L + F.lowTop) / 2 - 2, x = F.off + 27;
    q.add(ctx.plate(soft([[-66, -72, 10], [66, -72, 10], [70, 20, 14], [58, 70, 12], [-58, 70, 12], [-70, 20, 14]], 10), 4, { zone: "plate", kind: "plastic", bevel: 1.4 })); q.add(ctx.plate(soft([[-50, -56], [50, -56], [54, 14], [44, 54], [-44, 54], [-54, 14]], 10), 1.4, { zone: "field", kind: "plastic", z: 2.4, bevel: .6 }));
    each(function (s) { q.add(ctx.bolt([52 * s, 0, 2.4], [0, 0, 1], 6, { zone: "hardware", head: "button" })); });
    q.matrix.makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(x, y, 0); q.matrix.premultiply(F.M); q.matrix.decompose(q.position, q.quaternion, q.scale); g.add(q);
    each(function (s) { g.add(ctx.lathe([[F.R + .2, -9], [F.R + 4, -9], [F.R + 4, 9], [F.R + .2, 9]], { zone: "strap", kind: "rubber", axis: L.u, at: L.W(F.off, y, F.half * s), closed: true, segs: 32 })); g.add(ctx.tube([L.W(x - 4, y, 50 * s), L.W(x - 8, y, 62 * s), L.W(F.off + 14, y, (F.half - F.R - 1) * s)], 1, { zone: "strap", rect: [3, 16, 1], up: L.D(1, 0, 0), bend: 6 })); });
    return g;
  });
  /* separate rounded lamp: three round lights side by side */
  add("headlight", "trio", function (ctx) {
    var g = ctx.group(), q = new THREE.Group(), S = ctx.S.headlightBox, c = ctx.P.headlightCentre, L = legFrame(ctx), F = L.F, W = S[2], H = S[1], D = S[0], O = soft([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]], 18, 6), i;
    q.add(ctx.plate(O, 26, { zone: "housing", kind: "plastic", z: 5, bevel: 3 })); q.add(ctx.plate(soft([[-W / 2 + 8, -H / 2 + 7], [W / 2 - 8, -H / 2 + 7], [W / 2 - 8, H / 2 - 7], [-W / 2 + 8, H / 2 - 7]], 14, 5), 18, { zone: "housing", kind: "plastic", z: -15, bevel: 4 }));
    [-43, 0, 43].forEach(function (x) { q.add(ctx.lathe([[17.4, 0], [20.4, 0], [20.4, 3], [19, 4.4], [17.4, 3.4]], { zone: "trim", kind: "alloy", at: [x, 0, 17], closed: true, segs: 36 })); q.add(ctx.lathe([[0, 0], [17.6, 0], [17.6, 1.2], [0, 1.2]], { zone: "reflector", kind: "steel", at: [x, 0, 17.4], segs: 30 })); q.add(ctx.lathe([[0, 0], [8, 0], [7, 2.4], [0, 3]], { zone: "lamp", kind: "lamp", at: [x, 0, 18.4], segs: 24 })); q.add(ctx.lathe([[17.4, 0], [13, 2.4], [7, 3.8], [0, 4.2]], { zone: "lens", kind: "glass", at: [x, 0, 19], segs: 28 })); });
    q.matrix.makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(.05, 1, 0).normalize(), new THREE.Vector3(1, -.05, 0).normalize()).setPosition(c[0], c[1], c[2]); q.matrix.decompose(q.position, q.quaternion, q.scale); g.add(q);
    each(function (s) { var y = F.upTop; g.add(ctx.tube([L.W(F.off + 4, y + 2, 34 * s), L.W(F.off + 24, y + 2.4, 34 * s), [c[0] - 22, c[1] - 14, 34 * s]], 1, { zone: "bracket", rect: [3, 14, 1], up: L.D(0, 1, 0), bend: 8 })); g.add(ctx.bolt(L.W(F.off + 9, y + 3.6, 34 * s), L.u, 5, { zone: "hardware", head: "button" })); });
    return g;
  });
  /* wide eight-sided screen facing the rider */
  add("display", "wide", function (ctx) {
    var g = ctx.group(), q = new THREE.Group(), S = ctx.S.displayBox, c = ctx.P.displayCentre, W = S[2], H = 62, n = new THREE.Vector3(-.62, .785, 0), up = new THREE.Vector3(.785, .62, 0), i;
    function oct(w, h, k) { return [[-w / 2 + k, -h / 2], [w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2, h / 2 - k], [w / 2 - k, h / 2], [-w / 2 + k, h / 2], [-w / 2, h / 2 - k], [-w / 2, -h / 2 + k]]; }
    q.add(ctx.plate(oct(W, H, 15), 15, { zone: "case", kind: "plastic", bevel: 2 })); q.add(ctx.plate(oct(W - 34, H - 22, 9), 12, { zone: "mount", kind: "plastic", z: -11, bevel: 2 })); q.add(ctx.plate(oct(W - 9, H - 9, 12), .8, { zone: "screen", kind: "screen", z: 7.6, bevel: 0 }));
    [-36, 36].forEach(function (x) { q.add(ctx.lathe([[19, 0], [21.5, 0], [21.5, .5], [19, .5]], { zone: "dial", kind: "lamp", at: [x, 0, 8.1], closed: true, segs: 40 })); for (i = 0; i < 9; i++) { var a = (-210 + i * 30) * PI / 180; q.add(ctx.box([4.4, 1.2, .5], { zone: "dial", kind: "lamp", at: [x + Math.cos(a) * 15.6, Math.sin(-a) * 15.6, 8.4], rot: [0, 0, -a], r: .1 })); } });
    /* a two digit speed in the middle, made of bars */
    [[-5.5, "1111110"], [5.5, "1111110"]].forEach(function (d) { [[0, 8, 6, 1.4], [3.2, 4, 1.4, 6], [3.2, -4, 1.4, 6], [0, -8, 6, 1.4], [-3.2, -4, 1.4, 6], [-3.2, 4, 1.4, 6]].forEach(function (b) { q.add(ctx.box([b[2], b[3], .5], { zone: "readout", kind: "lamp", at: [d[0] + b[0], b[1] + 1, 8.4], r: .1 })); }); });
    q.matrix.makeBasis(new THREE.Vector3(0, 0, 1), up, n).setPosition(c[0], c[1], 0); q.matrix.decompose(q.position, q.quaternion, q.scale); g.add(q);
    each(function (s) { g.add(ctx.tube([[c[0] + 8, c[1] - 12, 22 * s], [c[0] + 9, c[1] - 34, 22 * s], [c[0] - 2, c[1] - 53, 22 * s]], 1, { zone: "mount", kind: "powder", rect: [4, 14, 1], up: [1, 0, 0], bend: 10 })); });
    return g;
  });
  add("frontFender", "beak", function (ctx) {
    var g = ctx.group();
    g.add(sheet(ctx, [[1036, 777, 44, 6], [1062, 787, 54, 10], [1110, 803, 62, 15], [1160, 812, 65, 18], [1206, 816, 64, 18], [1252, 813, 57, 15], [1300, 807, 43, 10], [1330, 803, 26, 4], [1346, 801, 11, 1]], { zone: "fender", thickness: 3.2, across: 18, pow: 2.6, ridge: 5, ridgeK: 4 }));
    g.add(ctx.tube([[1016, 771, 0], [1032, 778, 0], [1062, 788, 0]], 1, { zone: "fender", kind: "plastic", rect: [4, 68, 1.4], up: [-.4, .9, 0], bend: 10 }));
    g.add(sheet(ctx, [[1000, 762, 46, 0], [984, 752, 50, 2], [962, 732, 52, 7], [938, 703, 52, 10], [916, 676, 46, 9], [903, 662, 34, 6], [896, 654, 20, 3]], { zone: "tongue", thickness: 3.2, across: 16, ridge: 3 }));
    each(function (s) { g.add(ctx.bolt([1026, 778.6, 22 * s], [-.44, .9, 0], 6, { zone: "bolts", head: "button" })); g.add(ctx.cyl([999, 760, 28 * s], [994, 771, 28 * s], 14, { zone: "tongue", kind: "plastic", segs: 14 })); });
    return g;
  });
  sprocket("ten", function (root) {
    var H = [{ at: [0, 0], r: 27 }], n = 10, st = TAU / n, ri = 48, ro = root - 7, i; function P(r, a) { return [Math.cos(a) * r, Math.sin(a) * r]; }
    for (i = 0; i < n; i++) { var a = i * st, w0 = 3.4 / ri, w1 = 3 / ro, tw = .12; H.push(soft([P(ri, a + w0), P(ro, a + w1 + tw), P(ro + 1, a + st / 2 + tw), P(ro, a + st - w1 + tw), P(ri, a + st - w0), P(ri - 1, a + st / 2)], 4, 3)); }
    for (i = 0; i < 4; i++) H.push({ at: P(38, (i + .5) / 4 * TAU), r: 4 }); return H;
  }, { pcd: 76, bolts: 4 });
  rearHose("spar", [[930, 1036, -168], [900, 1006, -154], [878, 960, -152], [868, 905, -134], [876, 850, -88], [872, 768, -60], [846, 706, -66], [812, 632, -72], [788, 560, -79], [768, 504, -88], [730, 474, -96], [668, 448, -98], [625, 425, -99], [570, 432, -104], [520, 440, -108], [488, 470, -106], [440, 476, -101], [380, 493, -92], [310, 519, -88], [250, 489, -88], [170, 441, -88], [92, 394, -84]], [6, 8, 13, 17, 19]);
})();
