/* Wheels, brakes and final drive for the full-bike builder. Millimetres, +X forward, +Y up, +Z rider's right.
   Every wheel part is built round its own axle in an inner group that sits on the axle point, so it can spin.
   Cross-slot sizes come from ctx.partParams(slot); without it the stock sizes in ctx.geo are used. */
/* Works from ctx.geo for any bike. Reads:
   points  rearAxle frontAxle rearSprocket driveSprocket (sign of z = chain side) swingPivot headTop headBottom forkUpperClamp forkLowerClamp barClamp,
           frontCaliper rearCaliper (optional: used when over 25 degrees from the usual place), shockTop shockBottom headlightCentre (hoses keep clear)
   sizes   front/rear TireOD TireW RimIn RimOuterDia RimInnerDia Spokes (0 = none) RimWidthIn TireNominalOD, discFront discRear discFrontZ discRearZ (sign = side)
           frontDiscs (2 = both sides) discBolts discBCD, chainPitch chainSize driveTeeth drivenTeeth sprocketBolts sprocketBCD sprocketBore,
           forkSpacing forkStanchionDia frontAxleHalfLen rearAxleHalfLen swingarmHeight, hubMotor (true or {dia,width})
   other   swingarmTubes frameTubes subframeTubes, absent (slot ids the bike lacks), hoseFront hoseRear (optional way points between lever and caliper)
   Families: tires knobby|street with pattern mx sand trail street semi; rims dropCentre|dish; spokes laced solid cast{arms:3..10} cast5 castTwin castTri castMesh;
   rearHub hub|hubMotor{dia,width}; discs wave round slotted {dia,floating,dual}; caliper{big}; chain roller{std:219 25 35 410 415 420 428 520 525 530, gold}.
   Light mode: ctx.detail scales the round segments. */
(function () {
  'use strict';
  var T = window.THREE, PI = Math.PI, TAU = PI * 2;
  var BP = window.BikeParts = window.BikeParts || {
    reg: {}, add: function (s, f, b) { (this.reg[s] = this.reg[s] || {})[f] = b; }
  };
  var cos = Math.cos, sin = Math.sin, abs = Math.abs, sqrt = Math.sqrt, max = Math.max, min = Math.min;
  function v3(a) { return new T.Vector3(a[0], a[1], a[2]); }
  /* share of the round segments to draw, 1 = full. Set from ctx.detail while a part is being built (phones ask for less). */
  var Q = 1;
  function sc(n, lo) { return Q === 1 || n <= lo ? n : max(lo, Math.round(n * Q)); }
  function num(a, b) { return typeof a === 'number' && isFinite(a) ? a : b; }

  /* ------------------------------------------------------------------ mesh bag: merges pieces per zone + material */
  function Bag(ctx) { this.ctx = ctx; this.b = {}; this.inst = []; }
  Bag.prototype.buf = function (zone, kind) {
    var k = zone + '|' + kind;
    return this.b[k] || (this.b[k] = { zone: zone, kind: kind, p: [], n: [], i: [] });
  };
  Bag.prototype.add = function (zone, kind, g, m) {
    var b = this.buf(zone, kind), o = b.p.length / 3, i, v = new T.Vector3(), nm, flip = false;
    if (m) { nm = new T.Matrix3().getNormalMatrix(m); flip = m.determinant() < 0; }
    for (i = 0; i < g.p.length; i += 3) {
      if (m) {
        v.set(g.p[i], g.p[i + 1], g.p[i + 2]).applyMatrix4(m); b.p.push(v.x, v.y, v.z);
        v.set(g.n[i], g.n[i + 1], g.n[i + 2]).applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z);
      } else { b.p.push(g.p[i], g.p[i + 1], g.p[i + 2]); b.n.push(g.n[i], g.n[i + 1], g.n[i + 2]); }
    }
    for (i = 0; i < g.i.length; i += 3) {
      if (flip) b.i.push(o + g.i[i], o + g.i[i + 2], o + g.i[i + 1]);
      else b.i.push(o + g.i[i], o + g.i[i + 1], o + g.i[i + 2]);
    }
    return this;
  };
  function toGeo(b) {
    var g = new T.BufferGeometry(), n = b.p.length / 3, uv = new Float32Array(n * 2), i, ax, ay, az, S = 1 / 60;
    for (i = 0; i < n; i++) {
      ax = abs(b.n[i * 3]); ay = abs(b.n[i * 3 + 1]); az = abs(b.n[i * 3 + 2]);
      if (az >= ax && az >= ay) { uv[i * 2] = b.p[i * 3] * S; uv[i * 2 + 1] = b.p[i * 3 + 1] * S; }
      else if (ax >= ay) { uv[i * 2] = b.p[i * 3 + 2] * S; uv[i * 2 + 1] = b.p[i * 3 + 1] * S; }
      else { uv[i * 2] = b.p[i * 3] * S; uv[i * 2 + 1] = b.p[i * 3 + 2] * S; }
    }
    g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setIndex(b.i); g.computeBoundingSphere();
    return g;
  }
  Bag.prototype.into = function (group) {
    for (var k in this.b) {
      var b = this.b[k], m = new T.Mesh(toGeo(b), this.ctx.mat(b.zone, b.kind));
      m.userData.zone = b.zone; m.castShadow = m.receiveShadow = true; group.add(m);
    }
    this.b = {};
    return group;
  };
  /* instanced copies of one piece */
  function instanced(ctx, group, zone, kind, piece, mats) {
    var m = new T.InstancedMesh(toGeo(piece), ctx.mat(zone, kind), mats.length);
    for (var i = 0; i < mats.length; i++) m.setMatrixAt(i, mats[i]);
    m.instanceMatrix.needsUpdate = true; m.frustumCulled = false;
    m.userData.zone = zone; m.castShadow = m.receiveShadow = true; group.add(m);
    return m;
  }

  /* ------------------------------------------------------------------ shape pieces */
  /* closed [r,z] outline turned about Z. Corners sharper than ~38 deg stay sharp. */
  function latheZ(prof, seg, a0, a1) {
    var o = { p: [], n: [], i: [] }, N = prof.length, A = 0, i, j, k, nr = [], nz = [];
    a0 = a0 || 0; if (a1 === undefined) a1 = TAU; seg = sc(seg, seg > 40 ? 24 : seg > 11 ? 8 : 6);
    for (i = 0; i < N; i++) { j = (i + 1) % N; A += prof[i][0] * prof[j][1] - prof[j][0] * prof[i][1]; }
    var s = A > 0 ? 1 : -1;
    for (i = 0; i < N; i++) {
      j = (i + 1) % N; var dr = prof[j][0] - prof[i][0], dz = prof[j][1] - prof[i][1], L = Math.hypot(dr, dz) || 1;
      nr[i] = s * dz / L; nz[i] = -s * dr / L;
    }
    function vn(seg_, end) {
      var q = end ? (seg_ + 1) % N : (seg_ + N - 1) % N, d = nr[seg_] * nr[q] + nz[seg_] * nz[q];
      if (d < 0.79) return [nr[seg_], nz[seg_]];
      var x = nr[seg_] + nr[q], y = nz[seg_] + nz[q], l = Math.hypot(x, y); return [x / l, y / l];
    }
    for (i = 0; i < N; i++) {
      j = (i + 1) % N;
      if (prof[i][0] < 1e-6 && prof[j][0] < 1e-6) continue;
      if (Math.hypot(prof[i][0] - prof[j][0], prof[i][1] - prof[j][1]) < 1e-6) continue;
      var na = vn(i, false), nb = vn(i, true), base = o.p.length / 3;
      for (k = 0; k <= seg; k++) {
        var t = a0 + (a1 - a0) * k / seg, c = cos(t), S = sin(t);
        o.p.push(prof[i][0] * c, prof[i][0] * S, prof[i][1], prof[j][0] * c, prof[j][0] * S, prof[j][1]);
        o.n.push(na[0] * c, na[0] * S, na[1], nb[0] * c, nb[0] * S, nb[1]);
      }
      for (k = 0; k < seg; k++) {
        var q0 = base + k * 2;
        if (s > 0) { if (prof[i][0] > 1e-6) o.i.push(q0, q0 + 2, q0 + 1); if (prof[j][0] > 1e-6) o.i.push(q0 + 1, q0 + 2, q0 + 3); }
        else { if (prof[i][0] > 1e-6) o.i.push(q0, q0 + 1, q0 + 2); if (prof[j][0] > 1e-6) o.i.push(q0 + 1, q0 + 3, q0 + 2); }
      }
    }
    return o;
  }
  function area(c) { for (var a = 0, i = 0, j = c.length - 1; i < c.length; j = i++) a += c[j][0] * c[i][1] - c[i][0] * c[j][1]; return a / 2; }
  /* flat plate from a contour with holes, z0..z1, small chamfer on the outside (ch) and on the holes (hc) */
  function plate(outer, holes, z0, z1, ch, hc) {
    var o = { p: [], n: [], i: [] }; ch = ch || 0; hc = hc || 0; holes = holes || []; if (Q < 0.8) { hc = 0; if (outer.length > 60) ch = 0; }
    var caps = [];
    function wall(c, isHole, h) {
      c = c.slice(); if ((area(c) > 0) === isHole) c.reverse();       // outer CCW, holes CW: solid is always on the left
      var N = c.length, i, nx = [], ny = [], vx = [], vy = [], f = [];
      for (i = 0; i < N; i++) { var j = (i + 1) % N, dx = c[j][0] - c[i][0], dy = c[j][1] - c[i][1], l = Math.hypot(dx, dy) || 1; nx[i] = dy / l; ny[i] = -dx / l; }
      for (i = 0; i < N; i++) {
        var q = (i + N - 1) % N, x = nx[i] + nx[q], y = ny[i] + ny[q], L = Math.hypot(x, y) || 1; vx[i] = x / L; vy[i] = y / L;
        f[i] = min(1.6, 1 / max(0.3, vx[i] * nx[i] + vy[i] * ny[i]));
      }
      var cap = c.map(function (p, i) { return [p[0] - vx[i] * h * f[i], p[1] - vy[i] * h * f[i]]; });
      caps.push(cap);
      function band(a, za, b, zb, nzv) {
        for (var i = 0; i < N; i++) {
          var j = (i + 1) % N, sharp = nx[i] * nx[(i + N - 1) % N] + ny[i] * ny[(i + N - 1) % N] < 0.75, sharp2 = nx[i] * nx[j] + ny[i] * ny[j] < 0.75;
          var n0 = sharp ? [nx[i], ny[i]] : [vx[i], vy[i]], n1 = sharp2 ? [nx[i], ny[i]] : [vx[j], vy[j]], k = o.p.length / 3, w = nzv ? Math.SQRT1_2 : 1;
          o.p.push(a[i][0], a[i][1], za, a[j][0], a[j][1], za, b[j][0], b[j][1], zb, b[i][0], b[i][1], zb);
          o.n.push(n0[0] * w, n0[1] * w, nzv * w, n1[0] * w, n1[1] * w, nzv * w, n1[0] * w, n1[1] * w, nzv * w, n0[0] * w, n0[1] * w, nzv * w);
          o.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
        }
      }
      band(c, z0 + h, c, z1 - h, 0);
      if (h) { band(cap, z0, c, z0 + h, -1); band(c, z1 - h, cap, z1, 1); }
    }
    wall(outer, false, ch); holes.forEach(function (h) { wall(h, true, hc); });
    var V = caps.map(function (c) { return c.map(function (p) { return new T.Vector2(p[0], p[1]); }); });
    var tri = T.ShapeUtils.triangulateShape(V[0], V.slice(1)), all = [].concat.apply([], caps);
    [[z0, -1], [z1, 1]].forEach(function (z) {
      var k = o.p.length / 3;
      all.forEach(function (p) { o.p.push(p[0], p[1], z[0]); o.n.push(0, 0, z[1]); });
      tri.forEach(function (t) {
        var a = all[t[0]], b = all[t[1]], c = all[t[2]], s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if ((s > 0) === (z[1] > 0)) o.i.push(k + t[0], k + t[1], k + t[2]); else o.i.push(k + t[0], k + t[2], k + t[1]);
      });
    });
    return o;
  }
  function circ(x, y, r, n, ph) { n = sc(n, 8); for (var o = [], i = 0; i < n; i++) o.push([x + r * cos((ph || 0) + TAU * i / n), y + r * sin((ph || 0) + TAU * i / n)]); return o; }
  function arc(cx, cy, r, a0, a1, n) { for (var o = [], i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; o.push([cx + r * cos(a), cy + r * sin(a)]); } return o; }
  /* round the corners of a polygon */
  function rounded(pts, r, n) {
    var o = [], N = pts.length; n = n || 4;
    for (var i = 0; i < N; i++) {
      var p = pts[i], a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], R = p[2] !== undefined ? p[2] : r;
      var ax = a[0] - p[0], ay = a[1] - p[1], bx = b[0] - p[0], by = b[1] - p[1], la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
      var c = min(R, la * 0.48, lb * 0.48);
      for (var k = 0; k <= n; k++) {
        var t = k / n, u = (1 - t) * (1 - t), w = t * t, m = 2 * t * (1 - t);
        o.push([u * (p[0] + ax / la * c) + m * p[0] + w * (p[0] + bx / lb * c), u * (p[1] + ay / la * c) + m * p[1] + w * (p[1] + by / lb * c)]);
      }
    }
    return o;
  }
  /* rounded sector window between two radii */
  function window_(r0, r1, a0, a1, rad, n) {
    var o = [], c0 = min(rad, (a1 - a0) * r0 * 0.45), c1 = min(rad, (a1 - a0) * r1 * 0.45), d0 = c0 / r0, d1 = c1 / r1, k;
    function P(r, a) { return [r * cos(a), r * sin(a)]; }
    function corner(p, q, s) { for (k = 1; k < 4; k++) { var t = k / 4; o.push([(1 - t) * (1 - t) * p[0] + 2 * t * (1 - t) * q[0] + t * t * s[0], (1 - t) * (1 - t) * p[1] + 2 * t * (1 - t) * q[1] + t * t * s[1]]); } }
    for (k = 0; k <= n; k++) o.push(P(r1, a0 + d1 + (a1 - a0 - 2 * d1) * k / n));
    corner(P(r1, a1 - d1), P(r1, a1), P(r1 - c1, a1));
    o.push(P(r1 - c1, a1)); o.push(P(r0 + c0, a1));
    corner(P(r0 + c0, a1), P(r0, a1), P(r0, a1 - d0));
    for (k = 0; k <= n; k++) o.push(P(r0, a1 - d0 - (a1 - a0 - 2 * d0) * k / n));
    corner(P(r0, a0 + d0), P(r0, a0), P(r0 + c0, a0));
    o.push(P(r0 + c0, a0)); o.push(P(r1 - c1, a0));
    corner(P(r1 - c1, a0), P(r1, a0), P(r1, a0 + d1));
    return o;
  }
  /* same window with its sides leaning round the wheel: arms of even width that sweep back like a stamped rotor */
  function swept(r0, r1, a0, a1, h0, h1, lean, rad, n) {
    var m = (a0 + a1) / 2, H = (a1 - a0) / 2;
    return window_(r0, r1, a0, a1, rad, n).map(function (q) {
      var r = Math.hypot(q[0], q[1]), a = Math.atan2(q[1], q[0]) - m; a = Math.atan2(sin(a), cos(a)); var t = (r - r0) / (r1 - r0), A = m + a / H * (H - (h0 + (h1 - h0) * t) / r) + lean * t;
      return [r * cos(A), r * sin(A)];
    });
  }
  /* round-ended slot: centre at radius r and angle a, half length l, half width w, leaning by k from the radius */
  function capsule(r, a, l, w, k) {
    var o = [], c = cos(a + k), s_ = sin(a + k), x = r * cos(a), y = r * sin(a), n = sc(4, 2), i, t;
    for (i = 0; i <= n; i++) { t = -PI / 2 + PI * i / n; o.push([l + w * cos(t), w * sin(t)]); } for (i = 0; i <= n; i++) { t = PI / 2 + PI * i / n; o.push([-l + w * cos(t), w * sin(t)]); }
    return o.map(function (q) { return [x + q[0] * c - q[1] * s_, y + q[0] * s_ + q[1] * c]; });
  }
  /* solid or stepped rod along Z then moved: list of [r,z] with the axis closed */
  function rod(prof, seg) { return latheZ([[0, prof[0][1]]].concat(prof, [[0, prof[prof.length - 1][1]]]), seg || 16); }
  /* matrix that sends local +Z to dir and the origin to pos */
  function aim(pos, dir, roll) {
    var q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), v3(dir).normalize());
    if (roll) q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), roll));
    return new T.Matrix4().compose(v3(pos), q, new T.Vector3(1, 1, 1));
  }
  function move(x, y, z) { return new T.Matrix4().makeTranslation(x, y, z); }
  function rotZ(a) { return new T.Matrix4().makeRotationZ(a); }
  /* hex bolt head sitting on z=0, shank below; size = thread diameter */
  function hexBolt(d, shank, nut) {
    var af = d * 1.6, h = nut ? d * 0.8 : d * 0.6, R = af / sqrt(3), g = { p: [], n: [], i: [] };
    join(g, latheZ([[0, 0], [d * 1.16, 0], [d * 1.16, d * 0.08], [d * 0.86, d * 0.24], [0, d * 0.24]], 16));   // flanged foot
    join(g, plate(circ(0, 0, R, 6), [], d * 0.16, d * 0.16 + h, d * 0.12));
    if (nut) join(g, rod([[d * 0.5, d * 0.16 + h], [d * 0.5, d * 0.16 + h + d * 0.32], [d * 0.4, d * 0.16 + h + d * 0.42]], 10));
    if (shank) join(g, rod([[d * 0.5, -shank], [d * 0.5, 0]], 10));
    return g;
  }
  /* socket cap head: bevelled rim, six-sided recess */
  function capBolt(d, shank, sunk) {
    var R = d * 0.8, h = d * 0.78, dn = -(sunk || 0) * d, n = sc(14, 8), g = { p: [], n: [], i: [] }, m = move(0, 0, dn);
    join(g, latheZ([[R * 0.5, 0], [R, 0], [R, h - d * 0.1], [R - d * 0.1, h], [d * 0.44, h], [d * 0.44, h - 0.01]], n), m);
    socketHole(g, d * 0.44, d * 0.4, h, h * 0.45, dn);
    if (shank) join(g, rod([[d * 0.5, -shank], [d * 0.5, 0]], 8));
    return g;
  }
  /* flat ring from a circle in to a hexagon, the six walls and the floor of the recess */
  function socketHole(g, ro, rh, z, zf, dn) {
    var i, k, o, A, w = [], n = 12;
    function q(a, b, c, d_) { var u = v3(b).sub(v3(a)), v = v3(c).sub(v3(a)), N = u.cross(v).normalize(), b0 = g.p.length / 3; [a, b, c, d_].forEach(function (e) { g.p.push(e[0], e[1], e[2]); g.n.push(N.x, N.y, N.z); }); g.i.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3); }
    z += dn; zf += dn;
    for (i = 0; i < n; i++) { A = TAU * i / n; w.push([ro * cos(A), ro * sin(A), i % 2 ? rh * 0.866 : rh, A]); }
    for (i = 0; i < n; i++) { k = (i + 1) % n; q([w[i][0], w[i][1], z], [w[k][0], w[k][1], z], [w[k][2] * cos(w[k][3]), w[k][2] * sin(w[k][3]), z], [w[i][2] * cos(w[i][3]), w[i][2] * sin(w[i][3]), z]); }
    for (i = 0; i < 6; i++) { A = TAU * i / 6; o = TAU * (i + 1) / 6; q([rh * cos(A), rh * sin(A), z], [rh * cos(o), rh * sin(o), z], [rh * cos(o), rh * sin(o), zf], [rh * cos(A), rh * sin(A), zf]); }
    o = g.p.length / 3; for (i = 0; i < 6; i++) { g.p.push(rh * cos(TAU * i / 6), rh * sin(TAU * i / 6), zf); g.n.push(0, 0, 1); } for (i = 1; i < 5; i++) g.i.push(o, o + i, o + i + 1);
  }
  /* low button head: must pass under the caliper bracket */
  function discBolt() { var g = latheZ([[2.4, -0.2], [5.3, -0.2], [5.3, 0.7], [4.7, 1.7], [3.4, 2.4], [2.5, 2.4], [2.5, 2.39]], 14); socketHole(g, 2.5, 2.2, 2.4, 0.9, 0); return g; }
  function join(a, b, m) {
    var t = new Bag(null); t.b = { x: { p: a.p, n: a.n, i: a.i } }; t.buf = function () { return t.b.x; };
    t.add('', '', b, m); return a;
  }
  /* round tube along points, optional flat ends; radius may be a function of 0..1 */
  function sweep(pts, r, sides) {
    sides = sc(sides, 4);
    var o = { p: [], n: [], i: [] }, P = pts.map(function (p) { return p.isVector3 ? p : v3(p); }), N = P.length, i, k, t = [], u = new T.Vector3(), w = new T.Vector3();
    for (i = 0; i < N; i++) t.push(P[min(i + 1, N - 1)].clone().sub(P[max(i - 1, 0)]).normalize());
    u.set(0, 0, 1); if (abs(t[0].z) > 0.9) u.set(1, 0, 0);
    for (i = 0; i < N; i++) {
      u.addScaledVector(t[i], -u.dot(t[i])).normalize(); w.crossVectors(t[i], u);
      var R = typeof r === 'function' ? r(i / (N - 1)) : r;
      for (k = 0; k <= sides; k++) {
        var a = TAU * k / sides, c = cos(a), s = sin(a), nx = u.x * c + w.x * s, ny = u.y * c + w.y * s, nz = u.z * c + w.z * s;
        o.p.push(P[i].x + nx * R, P[i].y + ny * R, P[i].z + nz * R); o.n.push(nx, ny, nz);
      }
    }
    for (i = 0; i < N - 1; i++) for (k = 0; k < sides; k++) { var a0 = i * (sides + 1) + k, b0 = a0 + sides + 1; o.i.push(a0, a0 + 1, b0, a0 + 1, b0 + 1, b0); }
    [0, N - 1].forEach(function (e) {
      var b = o.p.length / 3, d = e ? 1 : -1; o.p.push(P[e].x, P[e].y, P[e].z); o.n.push(t[e].x * d, t[e].y * d, t[e].z * d);
      for (k = 0; k <= sides; k++) { var q = (e * (sides + 1) + k) * 3; o.p.push(o.p[q], o.p[q + 1], o.p[q + 2]); o.n.push(t[e].x * d, t[e].y * d, t[e].z * d); }
      for (k = 0; k < sides; k++) if (e) o.i.push(b, b + 1 + k, b + 2 + k); else o.i.push(b, b + 2 + k, b + 1 + k);
    });
    return o;
  }
  function spline(pts, n) { n = sc(n, 24); return new T.CatmullRomCurve3(pts.map(v3), false, 'centripetal').getPoints(n); }
  /* chamfered box, centred */
  function block(w, h, d, c, taper) {
    c = c || 0; taper = taper || 0;
    return plate(rounded([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], c || 0.01, 1), [], -d / 2, d / 2, c);
  }

  /* ------------------------------------------------------------------ shared sizes */
  function other(ctx, slot) {
    var r = null;
    if (lacks(ctx, slot)) return { family: 'none', params: {} };
    try { r = ctx && ctx.partParams ? ctx.partParams(slot) : null; } catch (e) { r = null; }
    return r && r.none !== true ? { family: r.family, params: r.params || {} } : { family: r && r.none ? 'none' : null, params: {} };
  }
  /* geo.absent lists slots a bike does not have; the core fills missing points with stand-ins, so absence must be asked for */
  function lacks(ctx, slot) { var g = ctx.geo || window.BIKE_GEO, a = g.absent; return !!a && a.indexOf(slot) >= 0; }
  function hasChain(ctx) { var g = ctx.geo || window.BIKE_GEO, P = g.points; return !!(P.rearSprocket && P.driveSprocket) && g.sizes.drivenTeeth !== 0 && !lacks(ctx, 'chain') && !lacks(ctx, 'rearSprocket'); }
  function hasArm(ctx) { return !!armTube(ctx) && !lacks(ctx, 'swingarm'); }
  /* the side member of the swingarm: a tube called arm, else the mirrored one that best joins pivot and axle. Points run from pivot to axle. */
  function armTube(ctx) {
    var g = ctx.geo || window.BIKE_GEO, L = g.swingarmTubes || [], a = L.filter(function (t) { return t.name === 'arm'; })[0], P = g.points, best = 1e9;
    if (!a && P.swingPivot && P.rearAxle) L.forEach(function (t) {
      if (/pivot|bridge|link|shock|lug|web/i.test(t.name) || !t.pts.some(function (q) { return abs(q[2]) > 30; })) return;
      if (min.apply(null, t.pts.map(function (q) { return Math.hypot(q[0] - P.rearAxle[0], q[1] - P.rearAxle[1]); })) > 110) return;
      var c = 0; [P.swingPivot, P.rearAxle].forEach(function (k) { c += min.apply(null, t.pts.map(function (q) { return Math.hypot(q[0] - k[0], q[1] - k[1]); })); }); if (c < best) { best = c; a = t; }
    });
    return a && a.pts[0][0] < a.pts[a.pts.length - 1][0] ? Object.assign({}, a, { pts: a.pts.slice().reverse() }) : a;
  }
  /* chain line: from the geometry, but never through the stock tyre. Its sign says which side the chain is on. */
  function chainZ(ctx) { if (!hasChain(ctx)) return null; var z = pts(ctx).rearSprocket[2]; return (z < 0 ? -1 : 1) * max(abs(z), num(sizes(ctx).rearTireW, 80) / 2 + 6 + chainStd(ctx).wi / 2 + 2 * chainStd(ctx).pt + 2.9); }
  function sizes(ctx) { return (ctx.geo || window.BIKE_GEO).sizes; }
  function pts(ctx) { return (ctx.geo || window.BIKE_GEO).points; }
  var END = {
    front: { slot: 'front', axle: 'frontAxle', od: 'frontTireOD', w: 'frontTireW', rim: 'frontRimIn', spk: 'frontSpokes', nominal: 476, stockIn: 14 },
    rear: { slot: 'rear', axle: 'rearAxle', od: 'rearTireOD', w: 'rearTireW', rim: 'rearRimIn', spk: 'rearSpokes', nominal: 465, stockIn: 12 }
  };
  /* tyre: the stock pair sits exactly on y=0; other sizes keep their nominal ratio to the stock tyre */
  function tyreSpec(ctx, e, p) {
    var s = sizes(ctx), E = END[e], ay = pts(ctx)[E.axle][1], stockR = abs(s[E.od] / 2 - ay) < 10 ? ay : s[E.od] / 2;
    p = p || other(ctx, e + 'Tire').params;
    var rimIn = num(p.rimIn, s[E.rim]);
    /* a wide rear tyre is drawn no wider than the gap beside the chain in our (estimated) geometry */
    var W = num(p.width, s[E.w]); if (e === 'rear') { var cz = chainZ(ctx); if (cz !== null) W = min(W, 2 * (abs(cz) - 9.7)); }
    /* nominal outside diameter of the stock tyre: from its size code where known, else the measured one */
    var nom = num(s[e + 'TireNominalOD'], s[E.rim] === E.stockIn && abs(s[E.od] - E.nominal) < 25 ? E.nominal : s[E.od]);
    return { R: num(p.odNominal, nom) / nom * stockR, W: W, nominalW: num(p.width, s[E.w]), rimIn: rimIn, knob: num(p.knob, e === 'rear' ? 13 : 11), pattern: p.pattern === 'mx' || !p.pattern ? (e === 'rear' ? 'mxr' : 'mx') : p.pattern };
  }
  function beadR(ctx, e, In) { var s = sizes(ctx), b = In * 12.7 + 0.5, o = num(s[e + 'RimOuterDia'], 0) / 2; return In === s[END[e].rim] && o && o < b - 6 ? o - 9 : b; }
  function rimWidthFor(w) { return w <= 66 ? 1.4 : w <= 84 ? 1.6 : w <= 96 ? 1.85 : w <= 106 ? 2.15 : w <= 118 ? 2.5 : w <= 135 ? 3 : 3.5; }
  function rimSpec(ctx, e, p) {
    var s = sizes(ctx), E = END[e]; p = p || other(ctx, e + 'Rim').params;
    var In = num(p.rimIn, s[E.rim]), bead = beadR(ctx, e, In), w = num(p.rimWidthIn, num(In === s[E.rim] ? s[e + 'RimWidthIn'] : null, rimWidthFor(s[E.w]))) * 25.4;
    var fl = num(p.flange, 13), well = num(p.well, 14);
    /* the photo gives the lip and inner diameters of the stock rims, use them when the size is stock */
    if (In === s[E.rim] && p.flange === undefined) { if (s[e + 'RimOuterDia']) fl = max(9, min(16, s[e + 'RimOuterDia'] / 2 - bead)); if (s[e + 'RimInnerDia']) well = max(10, min(18, bead - s[e + 'RimInnerDia'] / 2)); }
    return { rimIn: In, bead: bead, w: w, flange: fl, lip: bead + fl, inner: bead - well, well: well, holes: num(p.holes, 0) };
  }
  function spokeSpec(ctx, e, fam, p) {
    var s = sizes(ctx), o = other(ctx, e + 'Spokes'); fam = fam || o.family || 'laced'; p = p || o.params;
    if (fam === 'laced' && ((s[END[e].spk] === 0 && p.count === undefined) || other(ctx, e + 'Rim').family === 'dish')) fam = 'none';
    var n = num(p.count, s[END[e].spk] || 36); n = max(16, Math.round(n / 4) * 4);
    return { cast: fam !== 'laced' && fam !== 'none', laced: fam === 'laced', family: fam, count: n, cross: num(p.cross, n >= 36 ? 3 : 2), dia: num(p.dia, e === 'front' ? 3.2 : 3.6), arms: num(p.arms, 5) };
  }
  function discSpec(ctx, e, p) {
    var s = sizes(ctx); p = p || other(ctx, e + 'Disc').params;
    var E = e === 'front' ? 'Front' : 'Rear', d = num(p.dia, num(e === 'front' ? s.discFront : s.discRear, 190)), z = e === 'front' ? num(s.discFrontZ, -52) : num(s.discRearZ, 45), sg = z < 0 ? -1 : 1;
    /* tiny wheels: the caliper cannot sit inside the rim, so the disc runs just outside it */
    var bead = beadR(ctx, e, s[END[e].rim]), small = d < 175, lim = bead - 14 < d / 2 + 14 ? rimWidthFor(s[END[e].w]) * 12.7 + 6 + (small ? 20.5 : 24) : 0;
    z = sg * max(abs(z), lim); if (ctx.flipDisc) z = -z;
    return { d: d, t: num(p.thick, 3), z: z, small: small, pcd: num(p.pcd, num(s['disc' + E + 'BCD'], num(s.discBCD, small ? 62 : 100))), bolts: num(p.bolts, num(s.discBolts, 4)), band: num(p.band, d > 235 ? min(33, 27 + (d - 235) * 0.12) : 27), none: lacks(ctx, e + 'Disc') || d <= 0 };
  }
  /* front discs on both sides: sizes.frontDiscs = 2, or params.dual on the disc */
  function dual(ctx) { return num(sizes(ctx).frontDiscs, 1) > 1 || !!other(ctx, 'frontDisc').params.dual; }
  function bothSides(e, build) {
    return function (ctx, p) {
      var g = build(ctx, p); if (e !== 'front' || !(dual(ctx) || p.dual)) return g;
      var c = Object.create(ctx); c.flipDisc = true; var h = build(c, p), from = h.inner || h, to = g.inner || g; from.children.slice().forEach(function (m) { to.add(m); }); return g;
    };
  }
  function hubSpec(ctx, e) {
    var d = discSpec(ctx, e), sg = d.z < 0 ? -1 : 1, cz = chainZ(ctx), o = other(ctx, e + 'Hub'), m = e === 'rear' && (o.family === 'hubMotor' || sizes(ctx).hubMotor);
    var fz = max(14, min(abs(d.z) - 25, 30));                      // flange stays clear of the caliper's inner half
    var h = { disc: d, side: sg, fl: { r: e === 'front' ? 37 : 42 }, t: 4.5, barrel: e === 'front' ? 21 : 27, motor: !!m, chain: cz };
    h.zd = sg * fz; h.zo = -sg * (e === 'front' ? 32 : cz === null ? 30 : max(14, min(abs(cz) - 20, 30)));
    if (e === 'front' && dual(ctx)) h.zo = -h.zd;
    if (m) { var M = typeof sizes(ctx).hubMotor === 'object' ? sizes(ctx).hubMotor : {}; h.fl.r = num(o.params.dia, num(M.dia, 200)) / 2; h.mw = num(o.params.width, num(M.width, 60)); h.zd = sg * min(h.mw / 2, max(14, abs(d.z) - 22)); h.zo = -sg * h.mw / 2; }
    return h;
  }
  BP.wheelRadii = function (partParams, geo) {
    var c = { geo: geo || window.BIKE_GEO, partParams: partParams };
    return { front: tyreSpec(c, 'front').R, rear: tyreSpec(c, 'rear').R };
  };
  function wheelGroup(ctx, e, spinning) {
    var g = new T.Group(), inner = new T.Group(), a = pts(ctx)[END[e].axle];
    inner.position.set(a[0], a[1], a[2]); g.add(inner); g.inner = inner;
    inner.userData.spin = spinning ? e : false;
    if (e === 'front') g.userData.steer = true;
    return g;
  }

  /* ------------------------------------------------------------------ tyres */
  function tyreProfile(t, rim) {
    var Hk = t.knob, a = t.R - Hk, rb = rim.bead, H = a - rb, rc = rb + H * 0.52, half = rim.w / 2, b = max(half + 2, (t.W - 2 * Hk * 0.35) / 2);
    var ex = t.pattern === 'street' || t.pattern === 'semi' ? 0.92 : 0.8;
    /* f in [-1,1] across the crown, from one widest point to the other */
    function crown(f) { var p = f * PI / 2, c = cos(p), s = sin(p); return [rc + (a - rc) * Math.pow(max(0, c), ex), b * (s < 0 ? -1 : 1) * Math.pow(abs(s), ex)]; }
    return { a: a, b: b, rc: rc, half: half, crown: crown, rb: rb };
  }
  function tyreCarcass(t, rim) {
    var q = tyreProfile(t, rim), o = [], k, i, g = t.pattern === 'street' || t.pattern === 'semi';
    var right = [], kb = t.W > 125 ? 2.2 : 0.85;                          // balloon tyres on a narrow rim swell later
    /* wall from the bead (f = 0) to the widest point (f = 1): bead seat, raised rim guard, fine line, shoulder line */
    [[0, 0], [0.11, 0], [0.19, 0.1], [0.215, 1.7], [0.29, 1.9], [0.325, 0.1], [0.46, 0], [0.585, 0], [0.6, 0.75], [0.655, 0.75], [0.67, 0], [0.84, 0], [1, 0]].forEach(function (w, i) {
      if (Q < 0.8 && (i === 1 || i === 6 || i === 11)) return; var p = (1 - w[0]) * PI / 2; right.push([q.rc - (q.rc - q.rb) * sin(p), q.half - 0.8 + (q.b - q.half + 0.8) * Math.pow(max(0, cos(p)), kb) + w[1]]);
    });
    for (k = 0; k < right.length; k++) o.push([right[k][0], -right[k][1]]);          // left bead up to widest
    var n = g ? sc(24, 12) : 8;
    for (i = 1; i < n; i++) o.push(q.crown(-1 + 2 * i / n));
    right.reverse().forEach(function (r) { o.push(r); });
    /* inside face */
    o.push([q.rb + 0.2, q.half - 6], [q.a - 9, q.b * 0.6], [q.a - 9, -q.b * 0.6], [q.rb + 0.2, -q.half + 6]);
    return { prof: o, q: q };
  }
  /* moulded block. shape: outline in units of half length and half width, x round the tyre, y outward. Foot is spread by taper, top edge is bevelled. sipe: a cut across the top */
  var KNOBS = {
    box: [[-1, -1], [1, -1], [1, 1], [-1, 1]],
    centre: [[-0.9, -1], [0.55, -1], [1, -0.4], [1, 0.4], [0.55, 1], [-0.9, 1]],
    mid: [[-1, -0.62], [-0.66, -1], [0.66, -1], [1, -0.62], [0.84, 1], [-0.84, 1]],
    edge: [[-0.78, -1], [0.78, -1], [1, -0.4], [0.9, 1], [-0.9, 1], [-1, -0.4]],
    side: [[-0.6, -1], [0.6, -1], [1, 1], [-1, 1]]
  };
  function knobPiece(l, w, h, taper, siped, shape) {
    if (Q < 0.8) { siped = 0; if (shape === 'centre') shape = 'box'; }
    var g = { p: [], n: [], i: [] }, S = KNOBS[shape || 'box'], a = l / 2, b = w / 2, c = min(1.3, h * 0.16), y0 = -2.5, n = S.length, i, k;
    function quad(p, q, r, s) {
      var u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = Math.hypot(N[0], N[1], N[2]) || 1, o = g.p.length / 3;
      [p, q, r, s].forEach(function (e) { g.p.push(e[0], e[1], e[2]); g.n.push(N[0] / m, N[1] / m, N[2] / m); }); g.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    function ring(d, z) { return S.map(function (q) { return [q[0] * (a + d), q[1] * (b + d), z]; }); }
    var L = shape === 'side' ? [ring(taper, y0), ring(-0.6, h)] : [ring(taper, y0), ring(0, h - c), ring(-c, h)];
    for (k = 0; k < L.length - 1; k++) for (i = 0; i < n; i++) { var j = (i + 1) % n; quad(L[k][i], L[k][j], L[k + 1][j], L[k + 1][i]); }
    var top = L[L.length - 1], o = g.p.length / 3; top.forEach(function (q) { g.p.push(q[0], q[1], q[2]); g.n.push(0, 0, 1); });
    T.ShapeUtils.triangulateShape(top.map(function (q) { return new T.Vector2(q[0], q[1]); }), []).forEach(function (t) { var A = top[t[0]], B = top[t[1]], C = top[t[2]]; if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) > 0) g.i.push(o + t[0], o + t[1], o + t[2]); else g.i.push(o + t[0], o + t[2], o + t[1]); });
    if (siped) { var Y = b - c - 0.6, s_ = 0.55, H = h + 0.03; o = g.p.length / 3; [[s_, Y], [-s_, Y], [-s_, -Y], [s_, -Y]].forEach(function (q) { g.p.push(q[0], q[1], H); g.n.push(0.8, 0, -0.6); }); g.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }   // reads as a cut: always in shade
    return g;
  }
  /* rows: f = place across the crown, l = length round the tyre, w = width, o = phase, y = twist, s = siped. mirrored when f>0 */
  var TREADS = {
    mx: { pitch: 39, rows: [{ f: 0.0, l: 13, w: 21, o: 0, c: 1, k: 'centre' }, { f: 0.26, l: 13, w: 13, o: 0.5, y: 0.1, k: 'mid', s: 1 }, { f: 0.45, l: 14, w: 11, o: 0.04, y: -0.12, k: 'mid' }, { f: 0.665, l: 15, w: 11, o: 0.5, h: 0.92, k: 'edge', s: 1 }, { f: 0.85, l: 12, w: 9, o: 0.02, h: 0.3, k: 'side' }] },
    mxr: { pitch: 44, rows: [{ f: 0.0, l: 15, w: 24, o: 0, c: 1, k: 'centre' }, { f: 0.27, l: 15, w: 16, o: 0.5, y: 0.1, k: 'mid', s: 1 }, { f: 0.48, l: 16, w: 13, o: 0.04, y: -0.12, k: 'mid' }, { f: 0.69, l: 18, w: 12, o: 0.5, h: 0.92, k: 'edge', s: 1 }, { f: 0.86, l: 14, w: 10, o: 0.02, h: 0.3, k: 'side' }] },
    sand: { pitch: 46, rows: [{ f: 0.0, l: 11, w: 20, o: 0, c: 1, k: 'centre' }, { f: 0.28, l: 11, w: 15, o: 0.5, y: 0.14, k: 'mid' }, { f: 0.6, l: 14, w: 13, o: 0, h: 0.95, k: 'edge' }] },
    trail: { pitch: 29, rows: [{ f: 0.11, l: 18, w: 9, o: 0, y: 0.18, s: 1, k: 'mid' }, { f: 0.31, l: 17, w: 10, o: 0.5, y: -0.15, s: 1, k: 'mid' }, { f: 0.5, l: 16, w: 9, o: 0.08, y: 0.1, k: 'mid' }, { f: 0.7, l: 14, w: 8, o: 0.55, k: 'edge' }] },
    /* road patterns: curved blocks that follow the crown. f0,f1 across the crown, k = slant, g = gap in mm (0 = unbroken rib) */
    street: { pitch: 56, blocks: [{ f0: -0.085, f1: 0.085, k: 0, g: 0 }, { f0: 0.125, f1: 0.36, k: 1.5, g: 4.5, o: 0 }, { f0: 0.395, f1: 0.74, k: 1.1, g: 5.5, o: 0.45 }] },
    semi: { pitch: 37, blocks: [{ f0: -0.13, f1: 0.13, k: 0.9, g: 4, o: 0 }, { f0: 0.17, f1: 0.42, k: 0.7, g: 6, o: 0.5 }, { f0: 0.47, f1: 0.76, k: 0.35, g: 8, o: 0.1 }] }
  };
  function roadBlock(q, t, b, sgn, n) {
    var g = { p: [], n: [], i: [] }, st = TAU / n, gap = b.g / t.R, nu = sc(4, 2), nv = max(2, Math.round((b.f1 - b.f0) * 9 * Q)), h = t.knob, i, j;
    function P(u, v, lift) {                                             // u along the tyre 0..1, v across 0..1
      var f = b.f0 + (b.f1 - b.f0) * v, F = f * sgn, c = q.crown(F), d = q.crown(F + 0.01), e = q.crown(F - 0.01), nr = d[1] - e[1], nz = -(d[0] - e[0]), l = Math.hypot(nr, nz); nr /= l; nz /= l;
      var th = (b.o || 0) * st + (sgn < 0 ? st / 2 : 0) + gap / 2 + u * (st - gap) + b.k * (abs(f) - abs(b.f0)) * q.b * 1.5 / t.R, r = c[0] + nr * lift, z = c[1] + nz * lift;
      return { p: [r * cos(th), r * sin(th), z], n: [nr * cos(th), nr * sin(th), nz] };
    }
    var o0 = 0; for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) { var a = P(i / nu, j / nv, h); g.p.push(a.p[0], a.p[1], a.p[2]); g.n.push(a.n[0], a.n[1], a.n[2]); }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var k = o0 + i * (nv + 1) + j, m = k + nv + 1; if (sgn > 0) g.i.push(k, m, k + 1, k + 1, m, m + 1); else g.i.push(k, k + 1, m, k + 1, m + 1, m); }
    function skirt(list, out) {
      for (var x = 0; x < list.length - 1; x++) {
        var A = P(list[x][0], list[x][1], h).p, B = P(list[x + 1][0], list[x + 1][1], h).p, C = P(list[x + 1][0], list[x + 1][1], -1).p, D = P(list[x][0], list[x][1], -1).p;
        var U = v3(B).sub(v3(A)), W = v3(D).sub(v3(A)), N = U.clone().cross(W).normalize(), mid = P(0.5, 0.5, h).p, fl = N.dot(v3(A).sub(v3(mid))) < 0, o = g.p.length / 3; if (fl) N.negate();
        [A, B, C, D].forEach(function (v) { g.p.push(v[0], v[1], v[2]); g.n.push(N.x, N.y, N.z); });
        if (fl) g.i.push(o, o + 2, o + 1, o, o + 3, o + 2); else g.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
      }
    }
    var L0 = [], L1 = [], E0 = [], E1 = []; for (i = 0; i <= nu; i++) { L0.push([i / nu, 0]); L1.push([i / nu, 1]); } for (j = 0; j <= nv; j++) { E0.push([0, j / nv]); E1.push([1, j / nv]); }
    skirt(L0); skirt(L1); if (b.g > 0) { skirt(E0); skirt(E1); }
    return g;
  }
  function tyre(e) {
    return function (ctx, p) {
      var t = tyreSpec(ctx, e, p), rim = rimSpec(ctx, e);
      if (rim.rimIn !== t.rimIn) rim = rimSpec(ctx, e, { rimIn: t.rimIn, flange: 13, well: 14 });  // mismatch is flagged by catalog pairs
      var street = t.pattern === 'street' || t.pattern === 'semi'; if (street && p.knob === undefined) t.knob = 3.2;
      var g = wheelGroup(ctx, e, true), B = new Bag(ctx), c = tyreCarcass(t, rim), q = c.q, i, k;
      B.add('carcass', 'rubber', latheZ(c.prof, 72));
      var tr = TREADS[t.pattern] || TREADS.mx, n = Math.round(TAU * t.R / tr.pitch), ws = q.b / 32, X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
      if (e === 'front' && t.pattern === 'mx') n = Math.round(n / 2) * 2;
      if (tr.blocks) tr.blocks.forEach(function (b) {
        (b.f0 < 0 ? [1] : [1, -1]).forEach(function (s) {
          var M = []; for (k = 0; k < n; k++) M.push(rotZ(TAU * k / n)); instanced(ctx, g.inner, 'tread', 'rubber', roadBlock(q, t, b, s, n), M);
        });
      });
      var rows = tr.rows || [];
      if (!street && ws > 1.45) {                                          // very wide tyres get more rows, not giant knobs
        var w0 = rows[rows.length - 1], top = 0.74, nr0 = Math.ceil(q.b * 1.35 * top / 17); rows = []; for (i = 0; i <= nr0; i++) rows.push({ f: top * i / nr0, l: w0.l, w: 12.5 / 1, o: (i % 2) * 0.5, c: i === 0 ? 1 : 0, y: i % 3 === 1 ? 0.1 : 0 }); ws = 1;
      }
      rows.forEach(function (r) {
        var a = q.crown(r.f), d = q.crown(r.f + 0.01), c0 = q.crown(r.f - 0.01), nr = d[1] - c0[1], nz = -(d[0] - c0[0]), nl = Math.hypot(nr, nz); nr /= nl; nz /= nl;
        var h = t.knob * (r.h || 1), pitchF = TAU * t.R / n / tr.pitch, piece = knobPiece(r.l * pitchF, r.w * (street || r.f < 0.6 ? ws : min(ws, 1.15)), h, street ? 0.2 : 1.6, r.s, r.k), M = [];
        if (Q < 0.8 && r.k === 'side') return;
        for (k = 0; k < n; k++) (r.c ? [1] : [1, -1]).forEach(function (s) {
          var th = TAU * (k + r.o + (r.c || street ? 0 : 0)) / n + (s < 0 && !r.c ? (street ? PI / n : 0) : 0);
          Z.set(nr * cos(th), nr * sin(th), s * nz); X.set(-sin(th) * s, cos(th) * s, 0); Y.crossVectors(Z, X);
          var m = new T.Matrix4().makeBasis(X, Y, Z), y = (r.y || 0) * s; if (y) m.multiply(rotZ(y));
          m.setPosition(a[0] * cos(th), a[0] * sin(th), s * a[1]); M.push(m);
        });
        instanced(ctx, g.inner, 'tread', 'rubber', piece, M);
      });
      /* valve stem lives with the tube, so with the tyre: through the rim well */
      B.add('valve', 'steel', rod([[4, 0], [4, 5], [2.9, 5.5], [2.9, 26], [3.8, 26], [3.8, 34], [3, 35]], 10), aim([cos(PI / 36) * (rim.inner + 1), sin(PI / 36) * (rim.inner + 1), 0], [-cos(PI / 36), -sin(PI / 36), 0]));
      if (!street && t.rimIn >= 14 && Q === 1) {                          // rim lock: stud and nut between two spokes, opposite the valve
        var sn = spokeSpec(ctx, e).count, la = TAU * (Math.round(sn * 0.42) + 0.5) / sn, lc = cos(la), ls = sin(la);
        B.add('valve', 'steel', rod([[3.8, 0], [3.8, 15], [3, 16]], 10), aim([lc * (rim.inner + 1), ls * (rim.inner + 1), 0], [-lc, -ls, 0])).add('valve', 'steel', hexBolt(7.6, 0), aim([lc * (rim.inner - 0.2), ls * (rim.inner - 0.2), 0], [-lc, -ls, 0]));
      }
      B.into(g.inner); g.userData.tyreRadius = t.R; g.userData.tyre = t;
      return g;
    };
  }

  /* ------------------------------------------------------------------ rims */
  function rimProfile(r) {
    var h = r.w / 2, b = r.bead, L = r.lip, w = r.inner, tk = 3.2, lipT = 3, o = [];
    /* outside of the section, left lip, under the well, right lip, then back over the bead seats */
    var S = [[L, h + 1], [L - 1.1, h + lipT], [L - 3.4, h + lipT], [L - 4.4, h + lipT - 0.9], [b + 1, h + lipT - 0.9], [b - 1.6, h + lipT - 1.7], [b - 4.6, h * 0.8], [w + 3.4, h * 0.46], [w + 0.7, h * 0.36], [w, h * 0.24]];   // rolled lip, flat flange, shoulder, sloped well
    S.forEach(function (q) { o.push([q[0], -q[1]]); }); S.reverse().forEach(function (q) { o.push(q); });
    o.push([L - 1.6, h], [b, h], [b - 0.8, h * 0.72], [w + tk, h * 0.32], [w + tk, -h * 0.32], [b - 0.8, -h * 0.72], [b, -h], [L - 1.6, -h]);
    return o;
  }
  function rimHole(i, n, r) { var a = TAU * i / n, s = i % 2 ? -1 : 1; return { a: a, z: s * min(4.5, r.w * 0.11) }; }
  /* pressed steel dish that carries the rim when a wheel has neither spokes nor a cast centre */
  function dish(ctx, e, B, r, p) {
    var h = hubSpec(ctx, e), Ro = r.inner + 1, b = h.barrel + 9, z = -h.side * min(6, r.w * 0.1), t = 3.2, n = num(p.vents, Ro > 90 ? 8 : 0), holes = [circ(0, 0, b - 6, 40)], i;
    if (h.motor) { b = min(h.fl.r + 4, Ro - 8); holes = [circ(0, 0, b - 5, 48)]; }
    for (i = 0; i < n; i++) { var rr = (b + Ro) / 2 + 4; holes.push(circ(rr * cos(TAU * i / n), rr * sin(TAU * i / n), min((Ro - b) * 0.2, 15), 18)); }
    B.add('rim', p.kind || 'powder', plate(circ(0, 0, Ro - 5, 80), holes, z - t / 2, z + t / 2, 0.6, 0.6));
    /* rolled edge into the rim, raised ring round the hub, wheel nuts */
    B.add('rim', p.kind || 'powder', latheZ([[Ro - 9, z - 1.6], [Ro - 3, z - 3], [Ro, z - 8], [Ro + 1.5, z - 8], [Ro + 1.5, z + 8], [Ro, z + 8], [Ro - 3, z + 3], [Ro - 9, z + 1.6]], 80));
    B.add('rim', p.kind || 'powder', latheZ([[b - 6, z - 4.5], [b + 4, z - 4.5], [b + 9, z - 1.5], [b + 9, z + 1.5], [b + 4, z + 4.5], [b - 6, z + 4.5]], 48));
    for (i = 0; i < 4; i++) [-1, 1].forEach(function (s) { B.add('nuts', 'steel', hexBolt(7, 0), aim([(b - 1) * cos(TAU * (i + 0.5) / 4), (b - 1) * sin(TAU * (i + 0.5) / 4), z + s * 4.5], [0, 0, s])); });
  }
  function rimBuild(e) {
    return function (ctx, p) {
      var r = rimSpec(ctx, e, p), sp = spokeSpec(ctx, e), g = wheelGroup(ctx, e, true), B = new Bag(ctx), k, laced = sp.laced && !p.dish;
      B.add('rim', p.kind || 'powder', latheZ(rimProfile(r), 84));
      if (p.machined) [-1, 1].forEach(function (s) { B.add('lip', 'alloy', latheZ([[r.lip + 0.25, s * (r.w / 2 + 1.1)], [r.lip - 1.4, s * (r.w / 2 + 3.3)], [r.lip - 8, s * (r.w / 2 + 3.3)], [r.lip - 8, s * (r.w / 2 + 2.6)], [r.lip - 1.6, s * (r.w / 2 + 0.5)]], 112)); });
      if (laced) {
        var M = [], D = [], boss = latheZ([[5.6, -1.5], [4.3, 0.9], [2.6, 0.9]], 8), dark = { p: [], n: [], i: [] };
        for (k = 0; k < 8; k++) { dark.p.push(3 * cos(TAU * k / 8), 3 * sin(TAU * k / 8), 0.95); dark.n.push(0, 0, 1); if (k > 0 && k < 7) dark.i.push(0, k, k + 1); }
        for (k = 0; k < sp.count; k++) { var h = rimHole(k, sp.count, r), m = aim([cos(h.a) * r.inner, sin(h.a) * r.inner, h.z], [-cos(h.a), -sin(h.a), h.z * 0.03]); M.push(m); D.push(m); }
        instanced(ctx, g.inner, 'rim', p.kind || 'powder', boss, M); instanced(ctx, g.inner, 'holes', 'black', dark, D);
      }
      if (p.dish || (!laced && !sp.cast)) dish(ctx, e, B, r, p);
      /* weld seam pin and rim lock are left off: neither is visible in the stock photos */
      B.into(g.inner); g.userData.rim = r; return g;
    };
  }

  /* ------------------------------------------------------------------ spokes */
  function lacedSpokes(e) {
    return function (ctx, p) {
      var sp = spokeSpec(ctx, e, 'laced', p), r = rimSpec(ctx, e), h = hubSpec(ctx, e), g = wheelGroup(ctx, e, true), n = sp.count, per = n / 2, d = sp.dia, k, ends = [];
      var Mn = [], Ms = {}, delta = sp.cross * TAU / per;
      while (cos(delta) * r.inner < h.fl.r * 1.12 && delta > 0) delta -= TAU / per;       // never past the flange tangent
      for (var side = 0; side < 2; side++) {
        var sg = side ? -1 : 1, fz = (h.zd > 0) === (sg > 0) ? h.zd : h.zo;               // side 0 = +z flange, uses even rim holes
        for (k = 0; k < per; k++) {
          var lead = k % 2 ? -1 : 1, rimA = TAU * (2 * k + side) / n, hubA = rimA - lead * delta;
          var hole = rimHole(2 * k + side, n, r), out = (k % 2 ? 1 : -1) * sg;             // leading spokes run inside the flange, trailing outside
          var z0 = fz + out * (h.t / 2 + d * 0.55), H = [cos(hubA) * h.fl.r, sin(hubA) * h.fl.r, z0], Rr = r.inner - 0.5;
          var E = [cos(hole.a) * Rr, sin(hole.a) * Rr, hole.z], v = v3(E).sub(v3(H)), len = v.length();
          var key = out * 1; (Ms[key] = Ms[key] || []).push({ H: H, E: E, len: len });
          Mn.push(aim(E, [v.x, v.y, v.z])); ends.push({ hub: H, rim: E, flangeZ: fz });
        }
      }
      for (var key2 in Ms) (function (list, out) {
        /* local frame: Z along the spoke from the hub, bend toward the flange at the start */
        var L0 = list[0].len, elbow = h.t + d * 1.1, X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
        var piece = sweep(Q < 0.8 ? [[0, -out * elbow, -0.2], [0, 0, d * 0.6], [0, 0, L0]] : [[0, -out * elbow, -0.2], [0, -out * d * 0.9, -0.1], [0, -out * d * 0.25, d * 0.25], [0, 0, d * 0.95], [0, 0, L0 * 0.5], [0, 0, L0]], d / 2, 6);
        join(piece, rod([[d * 0.84, 0], [d * 0.84, d * 0.28], [d * 0.5, d * 0.5]], 8), aim([0, -out * elbow, -0.2], [0, -out, 0]));
        instanced(ctx, g.inner, 'spokes', 'steel', piece, list.map(function (s) {
          Z.copy(v3(s.E)).sub(v3(s.H)).normalize(); Y.set(0, 0, 1).addScaledVector(Z, -Z.z).normalize(); X.crossVectors(Y, Z);
          return new T.Matrix4().makeBasis(X, Y, Z.clone().multiplyScalar(s.len / L0)).setPosition(s.H[0], s.H[1], s.H[2]);
        }));
      })(Ms[key2], +key2);
      var nip = { p: [], n: [], i: [] }; join(nip, rod([[d * 0.58, -13.4], [d * 0.72, -12.6], [d * 0.72, -4.6], [d * 0.82, -3.8], [d * 0.82, 1.5]], 6));
      instanced(ctx, g.inner, 'nipples', 'alloy', nip, Mn);
      g.userData.spokeEnds = ends; g.userData.hubFlange = h.fl.r; g.userData.rimInner = r.inner; return g;
    };
  }
  /* cast wheel centre: one bevelled plate per face with windows between the arms, joined to the hub barrel and rim well */
  function castSpokes(style) {
    return function (e) {
      return function (ctx, p) {
        var r = rimSpec(ctx, e), h = hubSpec(ctx, e), g = wheelGroup(ctx, e, true), B = new Bag(ctx), n = num(p.arms, style === 'tri' ? 3 : style === 'mesh' ? 10 : 5), Ro = r.inner + 1, Ri = h.barrel + 14, k, holes = [], thick = num(p.thick, 17);
        function tw(a, x) { return a; }
        for (k = 0; k < n; k++) {
          var a0 = TAU * k / n, st = TAU / n, wa = (style === 'tri' ? 0.36 : style === 'mesh' ? 0.1 : 0.21);
          holes.push(window_(Ri + 6, Ro - 9, a0 + wa, a0 + st - wa, 9, 9));
        }
        /* arms narrow toward the rim: widen each window at the rim side */
        holes = holes.map(function (c, k) { var mid = TAU * (k + 0.5) / n; return c.map(function (q) { var R = Math.hypot(q[0], q[1]), a = Math.atan2(q[1], q[0]) - mid; a = Math.atan2(sin(a), cos(a)); var f = 1 + 0.20 * (R - Ri) / (Ro - Ri) * (style === 'mesh' ? 0.6 : 1); return [R * cos(mid + a * f), R * sin(mid + a * f)]; }); });
        B.add('spokes', 'powder', plate(circ(0, 0, Ro, 90), holes.concat([circ(0, 0, h.barrel - 3, 40)]), -thick / 2, thick / 2, 1.5, 3));
        if (style === 'twin') for (k = 0; k < n; k++) {                                     // groove down each arm makes it read as a pair
          var a = TAU * k / n, A = Ri + 14, C = Ro - 14; [-1, 1].forEach(function (s) {
            B.add('groove', 'black', plate(rounded([[A, -2.2], [C, -3.4], [C, 3.4], [A, 2.2]], 2, 3), [], 0, 0.5, 0.2), new T.Matrix4().multiplyMatrices(rotZ(a), move(0, 0, s > 0 ? thick / 2 : -thick / 2 - 0.5)));
          });
        }
        B.add('spokes', 'powder', latheZ([[h.barrel - 1, -abs(h.zd)], [h.barrel + 7, -abs(h.zd)], [h.barrel + 13, -thick / 2 - 1], [h.barrel + 13, thick / 2 + 1], [h.barrel + 7, abs(h.zd)], [h.barrel - 1, abs(h.zd)]], 48));
        B.into(g.inner); g.userData.castOuter = Ro; g.userData.rimInner = r.inner; return g;
      };
    };
  }

  /* plain one-piece centre with no spokes: a shallow dished web, both faces */
  function solidCentre(e) {
    return function (ctx, p) {
      var r = rimSpec(ctx, e), h = hubSpec(ctx, e), g = wheelGroup(ctx, e, true), B = new Bag(ctx), Ro = r.inner + 1, b = h.barrel, w = max(8, abs(h.zd) - 6);
      B.add('web', 'powder', latheZ([[b - 3, -w], [b + 12, -w], [b + 17, -w + 2.5], [Ro * 0.62, -5], [Ro - 16, -5], [Ro - 7, -9], [Ro, -10], [Ro, 10], [Ro - 7, 9], [Ro - 16, 5], [Ro * 0.62, 5], [b + 17, w - 2.5], [b + 12, w], [b - 3, w]], 96));
      B.into(g.inner); g.userData.castOuter = Ro; g.userData.rimInner = r.inner; return g;
    };
  }

  /* ------------------------------------------------------------------ hubs and axles */
  /* disc carrier: a neck inside the spoke heads, then a lobed plate that meets the rotor. z0 = where it leaves the hub */
  function discMount(ctx, B, d, s, z0, nk, p) {
    if (d.none) return;
    var lobes = [], i, PC = d.pcd / 2, bore = 7.5, face = d.z - s * d.t / 2, seg = sc(72, 48), core = min(31, d.d / 2 - d.band - 3);
    for (i = 0; i < seg; i++) { var an = TAU * i / seg, rr = core + (PC + 7 - core) * Math.pow(0.5 + 0.5 * cos(an * d.bolts), 1.35); lobes.push([rr * cos(an), rr * sin(an)]); }
    var zp = face - s * 6.5; B.add('hub', p.kind || 'powder', plate(lobes, [circ(0, 0, bore + 8, 32)], min(zp, face), max(zp, face), 0.8));
    B.add('hub', p.kind || 'powder', latheZ([[bore + 9, z0 - s], [nk, z0 - s], [nk - 2, z0 + s * 3], [nk - 2, zp - s * 2], [nk + 2, zp + s * 0.5], [bore + 9, zp + s * 0.5]], 48));
  }
  /* motor inside the rear hub: finned drum, bolted side covers, spoke lugs on the rim of the drum, cable leaving through the axle */
  function motorHub(ctx, p, h, sp, g, B) {
    var R = h.fl.r - (sp.laced ? 5 : 0), w = h.mw / 2, i, t = h.t / 2, a = min(h.zd, h.zo), c = max(h.zd, h.zo), s = h.side, prof = [[R * 0.55, -w - 9], [R * 0.86, -w - 5], [R - 5, -w], [R - 1, -w + 2]], n = max(3, Math.floor((2 * w - 14) / 7));
    if (sp.laced) prof.push([R - 1, a - t], [R + 9, a - t], [R + 9, a + t], [R - 1, a + t]);
    for (i = 0; i < n; i++) { var z = -w + 9 + (2 * w - 18) * (i + 0.5) / n; if (sp.laced && (abs(z - a) < 6 || abs(z - c) < 6)) continue; prof.push([R - 1, z - 1.8], [R + 2, z - 1.4], [R + 2, z + 1.4], [R - 1, z + 1.8]); }
    if (sp.laced) prof.push([R - 1, c - t], [R + 9, c - t], [R + 9, c + t], [R - 1, c + t]);
    prof.push([R - 1, w - 2], [R - 5, w], [R * 0.86, w + 5], [R * 0.55, w + 9], [18, w + 12], [17, w + 12], [17, -w - 12], [18, -w - 12]);
    B.add('hub', p.kind || 'powder', latheZ(prof, 72));
    var M = []; [-1, 1].forEach(function (q) { for (i = 0; i < 8; i++) { var an = TAU * (i + 0.5) / 8; M.push(aim([R * 0.88 * cos(an), R * 0.88 * sin(an), q * (w + 3.6)], [0.14 * cos(an), 0.14 * sin(an), q])); } });
    instanced(ctx, g.inner, 'bearing', 'steel', capBolt(5, 0), M);
    [-1, 1].forEach(function (q) { B.add('seal', 'black', latheZ([[7.5, q * (w + 11)], [7.5, q * (w + 12.6)], [17.2, q * (w + 12.6)], [17.2, q * (w + 11)]], 32)); });
    if (h.chain !== null) {                                               // pedal or second drive: a freewheel boss out to the sprocket
      var F = sprMount(ctx), qz = h.chain < 0 ? -1 : 1, rb = max(14, F.bore / 2 - 0.4); B.add('carrier', 'alloy', latheZ([[9, qz * (w + 6)], [rb, qz * (w + 6)], [rb, h.chain + qz * 3.6], [rb - 1, h.chain + qz * 4.4], [9, h.chain + qz * 4.4]], 48));
    }
    discMount(ctx, B, h.disc, s, s * (w + 8), min(R * 0.5, max(26, h.disc.pcd / 2 - 10)), p);
    B.into(g.inner); g.userData.hub = h; return g;
  }
  function hubBuild(e) {
    return function (ctx, p) {
      var h = hubSpec(ctx, e), sp = spokeSpec(ctx, e), g = wheelGroup(ctx, e, true), B = new Bag(ctx), laced = sp.laced, k, d = h.disc, s = h.side, bore = 7.5, b = h.barrel;
      if (h.motor) return motorHub(ctx, p, h, sp, g, B);
      var zf = [h.zd, h.zo].sort(function (a, c) { return a - c; }), a = zf[0], c = zf[1], t = h.t / 2, F = laced ? h.fl.r + 5 : b + 8, face = d.z - s * d.t / 2;
      var prof = [[bore + 9, a - 9], [b, a - 9], [b, a - t - 2.6], [b + 1.6, a - t - 1], [F - 1, a - t], [F, a - t + 1], [F, a + t - 1], [F - 1, a + t], [b + 4, a + t + 1.4], [b - 1, a + t + 4.5], [b - 4, a + t + 11], [b - 4, c - t - 11], [b - 1, c - t - 4.5], [b + 4, c - t - 1.4], [F - 1, c - t], [F, c - t + 1], [F, c + t - 1], [F - 1, c + t], [b + 1.6, c + t + 1], [b, c + t + 2.6], [b, c + 9], [bore + 9, c + 9]];
      B.add('hub', p.kind || 'powder', latheZ(prof, 56));
      discMount(ctx, B, d, s, s * (abs(h.zd) + t), laced ? h.fl.r - 9 : b + 6, p); if (e === 'front' && dual(ctx)) discMount(ctx, B, Object.assign({}, d, { z: -d.z }), -s, -s * (abs(h.zd) + t), laced ? h.fl.r - 9 : b + 6, p);
      /* sealed bearings, dust lips and end spacers */
      [[a - 9, -1], [c + 9, 1]].forEach(function (q) {
        B.add('bearing', 'steel', latheZ([[bore, q[0] - q[1] * 2], [bore, q[0] + q[1] * 0.2], [bore + 3, q[0] + q[1] * 0.2], [bore + 3, q[0] - q[1] * 2]], 32));
        B.add('seal', 'black', latheZ([[bore + 3, q[0] - q[1] * 3], [bore + 3, q[0] - q[1] * 0.4], [bore + 9.2, q[0] - q[1] * 0.4], [bore + 9.2, q[0] - q[1] * 3]], 32));
      });
      if (e === 'rear' && h.chain !== null) {
        var SPK = sprMount(ctx);
        /* sprocket carrier: rubber-cushioned drum with six studs, reaching the sprocket's inner face */
        var zs = h.chain, q2 = zs < 0 ? -1 : 1, z1 = q2 * (abs(h.zo) + t), z2 = zs - q2 * 3.1;
        var lug = [], PB = SPK.pcd / 2, rp = SPK.bore / 2 - 0.4, zl = z2 - q2 * 7, zo2 = zs + q2 * 3.4;
        var i, m72 = sc(72, 48); for (i = 0; i < m72; i++) { var al = TAU * i / m72, rl = rp + 1 + (PB + 8 - rp - 1) * (SPK.free ? 0 : Math.pow(0.5 - 0.5 * cos(al * SPK.bolts), 1.15)); lug.push([rl * cos(al), rl * sin(al)]); }
        B.add('carrier', 'alloy', plate(lug, [circ(0, 0, bore + 9, 32)], min(zl, z2), max(zl, z2), 0.8));
        B.add('carrier', 'alloy', latheZ([[bore + 9, z1], [max(18, min(34, rp)), z1], [max(17, min(32, rp - 1)), z1 + q2 * 2], [max(17, min(32, rp - 1)), zl - q2 * 2], [max(18, min(34, rp)), zl], [rp, zl], [rp, zo2 - q2], [rp - 1, zo2], [bore + 11, zo2], [bore + 9, zo2 - q2 * 2]], 56));
      }
      if (e === 'front' && (p.sideFlange !== undefined ? p.sideFlange : d.z < 0 && chainZ(ctx) < 0) && !dual(ctx)) { var zr = h.zo - s * (t + 9), zc = zr - s * 5;                    // plain round flange on the side away from the disc
        B.add('hub', p.kind || 'powder', latheZ([[bore + 9, h.zo], [b + 2, h.zo], [b + 2, zr], [50, zr], [52, zr - s * 1.2], [52, zc + s * 1.4], [50.5, zc], [30, zc], [27, zc - s * 2.5], [bore + 9, zc - s * 2.5]], 64)); }
      if (e === 'front') B.add('hub', p.kind || 'powder', rod([[1.8, 0], [1.8, 6], [2.6, 6.5], [1.2, 9]], 8), aim([b - 5, 0, 0], [1, 0, 0]));
      B.into(g.inner); g.userData.hub = h; return g;
    };
  }
  function legs(ctx, e) {
    var s = sizes(ctx), G = ctx.geo || window.BIKE_GEO;
    if (e === 'front') { var c = num(s.forkSpacing, 176) / 2, w0 = num(s.forkStanchionDia, 32) / 2 + 1; return { inn: c - w0, out: c + w0 }; }
    var arm = hasArm(ctx) ? armTube(ctx) : null, z = 66, w = 11;
    if (arm) { var best = 1e9; arm.pts.forEach(function (p) { if (abs(p[0]) < best) { best = abs(p[0]); z = abs(p[2]); } }); w = num(arm.width, 22) / 2; }
    else { var hl = num(s.rearAxleHalfLen, 100); return { inn: hl - 22, out: hl - 6 }; }      // rigid frame: dropout plates just inside the axle ends
    return { inn: z - w, out: z + w + num(s.axleBlock && s.axleBlock[2], 14) * 0.3 };
  }
  function axleBuild(e) {
    return function (ctx, p) {
      var L = legs(ctx, e), h = hubSpec(ctx, e), g = wheelGroup(ctx, e, false), B = new Bag(ctx), r = num(p.dia, 12) / 2, hollow = !!p.hollow, k;
      var o = max(L.out, num(sizes(ctx)[e + 'AxleHalfLen'], L.out + 12) - r * 1.8);
      if (hollow) B.add('axle', 'steel', latheZ([[r, -o - 9], [r, o + 13], [r - 1, o + 14], [r - 3, o + 14], [r - 3, -o - 9]], 24));
      else B.add('axle', 'steel', rod([[r - 1.2, -o - 2 * r - 0.4], [r, -o - 2 * r + 0.8], [r, o + 10]], 20));
      B.add('nut', 'steel', hexBolt(r * 2, 0, false), aim([0, 0, o], [0, 0, 1]));
      /* flanged lock nut on the other side with cotter slot look */
      var nut = { p: [], n: [], i: [] }; join(nut, latheZ([[r, 0], [r * 2.15, 0], [r * 2.15, 1], [r * 1.6, 2.8], [r, 2.8]], 24)); join(nut, plate(circ(0, 0, r * 1.8, 6), [circ(0, 0, r * 1.02, 16)], 1.6, r * 1.5, 1)); join(nut, latheZ([[r, r * 1.4], [r * 1.36, r * 1.4], [r * 1.36, r * 1.66], [r * 1.22, r * 1.76], [r, r * 1.76]], 20));
      B.add('nut', 'steel', nut, aim([0, 0, -o], [0, 0, -1]));
      /* spacers from the hub bearings out to the legs */
      [[-1, (h.zd < 0 ? h.zd : h.zo) - 9], [1, (h.zd > 0 ? h.zd : h.zo) + 9]].forEach(function (q) {
        var za = q[1], zb = q[0] * L.inn; if (h.motor) za = q[0] * (h.mw / 2 + 12); if (abs(zb) - abs(za) > 1) B.add('spacers', 'alloy', latheZ([[r + 0.2, za], [r + 4.6, za], [r + 5, za + q[0] * 0.6], [r + 5, zb - q[0] * 0.6], [r + 4.6, zb], [r + 0.2, zb]], 28));
      });
      B.into(g.inner); return g;
    };
  }

  /* ------------------------------------------------------------------ discs */
  function discBuild(style) {
    return function (e) {
      return bothSides(e, function (ctx, p) {
        var d = discSpec(ctx, e, p), R = d.d / 2, g = wheelGroup(ctx, e, true), B = new Bag(ctx), i, j, a, rr, one = !p.floating, band = min(d.band, one ? max(17, R * 0.225) : d.band), Rb = R - band, holes = [], out = [], n = style === 'wave' ? num(p.waves, Math.round(R / 7.6)) : 0, PC = d.pcd / 2;
        if (d.none) return g; var so = n ? n * sc(12, 6) : sc(120, 60), dip = n ? 3.4 : 0, s1 = d.z < 0 ? -1 : 1, lean = s1;
        /* petal edge: round humps with a tighter valley between them */
        for (i = 0; i < so; i++) { a = TAU * i / so; rr = n ? R - dip + dip * Math.pow(0.5 + 0.5 * cos(a * n), 0.62) : R; out.push([rr * cos(a), rr * sin(a)]); }
        var inn = []; if (!one) { var si = sc(120, 60); for (i = 0; i < si; i++) { a = TAU * i / si; inn.push([Rb * cos(a), Rb * sin(a)]); } }
        /* pad track: rows of drillings and slots that repeat round the ring, so every part of the pad is wiped */
        var spin = n || Math.round(R / (style === 'slot' ? 6.6 : 5.4)), Ro_ = R - dip, vb = Ro_ - Rb, mid = (Ro_ + Rb) / 2, st0 = TAU / spin, hn = 8;
        for (i = 0; i < spin; i++) {
          a = st0 * i;
          if (style === 'slot') { holes.push(capsule(mid + vb * 0.21, a, vb * 0.14, 2.2, lean * 0.95)); holes.push(capsule(mid - vb * 0.2, a + st0 * 0.5, vb * 0.14, 2.2, lean * 0.95)); }
          else if (style === 'wave') {
            holes.push(capsule(R - dip * 0.55 - vb * 0.24, a, vb * 0.13, 2.2, lean * 0.9));
            [[0.36, 0.02, 2.4], [0.62, -0.14, 2.4], [0.87, -0.31, 2.1]].forEach(function (q) { var b = a + lean * q[0] * st0, rad = mid + q[1] * vb; holes.push(circ(rad * cos(b), rad * sin(b), q[2], hn)); });
          } else [[0, 0.3], [0.3, 0.1], [0.6, -0.11], [0.9, -0.31]].forEach(function (q) { var b = a + lean * q[0] * st0, rad = mid + q[1] * vb; holes.push(circ(rad * cos(b), rad * sin(b), 2.4, hn)); });
        }
        var t = d.t, z = d.z, arms = d.bolts * 2, ah = [];
        if (one) {                                                         // one laser-cut plate: track, leaning arms and the bolt ring
          var r0 = PC + 9.5, room = Rb - r0, na = d.bolts * (d.bolts > 5 ? 1 : 2), M1 = [];
          if (room > 9) for (i = 0; i < na; i++) { a = TAU * (i + (d.bolts > 5 ? 0 : 0.5)) / na; holes.push(swept(r0, Rb, a, a + TAU / na, 3.9, 4.4, lean * min(0.42, room / 70), min(6, room * 0.3), 4)); }
          var bore = [], sb = sc(72, 40), rin = min(PC - 7, 34); for (i = 0; i < sb; i++) { a = TAU * i / sb; rr = rin + (PC - 7.5 - rin) * Math.pow(0.5 - 0.5 * cos(a * d.bolts), 1.4); bore.push([rr * cos(a), rr * sin(a)]); }
          for (i = 0; i < d.bolts; i++) { a = TAU * i / d.bolts; holes.push(circ(PC * cos(a), PC * sin(a), 3.2, 10)); M1.push(aim([PC * cos(a), PC * sin(a), z + s1 * t / 2], [0, 0, s1])); }
          B.add('track', 'steel', plate(out, holes.concat([bore]), z - t / 2, z + t / 2, 0.35, 0));
          instanced(ctx, g.inner, 'bolts', 'steel', discBolt(), M1);
          B.into(g.inner); g.userData.disc = d; return g;
        }
        B.add('track', 'steel', plate(out, holes.concat([inn]), z - t / 2, z + t / 2, 0.35, 0));
        /* carrier: spider in its own colour, bolted to the hub, buttons at the track */
        var spider = [], Rs = Rb + 1.5, arcN = 5;
        for (i = 0; i < arms; i++) {
          var c0 = TAU * (i + 0.5) / arms, hw = 0.16, vw = TAU / arms - 2 * hw * 1.0;
          arc(0, 0, Rs, c0 - hw, c0 + hw, arcN).forEach(function (q) { spider.push(q); });
          var va = c0 + TAU / arms / 2; // valley sits over a hub bolt
          [[0.62, -0.34], [0.12, -0.16], [0, 0], [0.12, 0.16], [0.62, 0.34]].forEach(function (q) { var rq = PC + 7 + q[0] * (Rs - PC - 7) * 0.8; spider.push([rq * cos(va + q[1]), rq * sin(va + q[1])]); });
        }
        for (i = 0; i < d.bolts; i++) ah.push(circ(PC * cos(TAU * i / d.bolts), PC * sin(TAU * i / d.bolts), 3.1, 12));
        for (i = 0; i < arms; i++) { c0 = TAU * (i + 0.5) / arms; var rw = (PC + Rs) / 2 + 2; if (Rs - PC > 14) ah.push(circ(rw * cos(c0), rw * sin(c0), min(5.5, (Rs - PC) * 0.24), 14)); }
        B.add('carrier', 'alloy', plate(spider, ah.concat([circ(0, 0, min(32, PC - 8), 48)]), z - t / 2 - 0.6, z + t / 2 + 0.6, 0.8, 0.5));
        var M = [], N = [], sg = z < 0 ? -1 : 1;
        for (i = 0; i < d.bolts; i++) { a = TAU * i / d.bolts; M.push(aim([PC * cos(a), PC * sin(a), z + sg * (t / 2 + 0.6)], [0, 0, sg])); }
        instanced(ctx, g.inner, 'bolts', 'steel', discBolt(), M);
        for (i = 0; i < arms; i++) { a = TAU * (i + 0.5) / arms; N.push(move((Rb - 0.3) * cos(a), (Rb - 0.3) * sin(a), z)); }
        instanced(ctx, g.inner, 'bolts', 'steel', latheZ([[2.8, -t / 2 - 1.2], [5.8, -t / 2 - 1.2], [6.4, -t / 2 - 0.6], [6.4, t / 2 + 0.6], [5.8, t / 2 + 1.2], [2.8, t / 2 + 1.2]], 16), N);
        B.into(g.inner); g.userData.disc = d; return g;
      });
    };
  }

  /* ------------------------------------------------------------------ calipers */
  /* local frame: u radial out from the axle, v along the disc's travel, z = bike z. Body never enters the disc slot. */
  function caliperPlace(ctx, e, p) {
    var d = discSpec(ctx, e), P = pts(ctx), a = P[END[e].axle], big = !!p.big, len = big ? 92 : d.small ? 56 : 70, dep = big ? 46 : d.small ? 30 : 38, ang, ph = P[e + 'Caliper'], pa = null;
    /* where the photos clearly show the caliper somewhere else (over 25 degrees), its point gives the angle; the disc size gives the distance */
    if (ph && ctx.flipDisc !== true) { var pr = Math.hypot(ph[0] - a[0], ph[1] - a[1]); if (pr > d.d * 0.22 && pr < d.d) pa = Math.atan2(ph[1] - a[1], ph[0] - a[0]); }
    var G = ctx.geo || window.BIKE_GEO;
    if (e === 'front') {
      var c = P.forkLowerClamp, leg = Math.atan2(c[1] - a[1], c[0] - a[0]); // fork leg direction seen from the axle
      ang = leg + Math.asin(min(0.95, (len / 2 + 24) / (d.d / 2 - dep * 0.35)));
      if (pa !== null) { if (pa < 0) pa += TAU; if (abs(pa - ang) > 0.436) ang = min(max(ang, pa), leg + 2.4); }
      return { d: d, a: a, ang: ang, leg: leg, len: len, dep: dep, big: big };
    }
    var s = P.swingPivot, arm = Math.atan2(s[1] - a[1], s[0] - a[0]);
    ang = arm + num(p.above, big ? 1.12 : 1.0);
    if (pa !== null && p.above === undefined && (abs(pa - ang) > 0.436 || !hasArm(ctx))) ang = hasArm(ctx) ? max(arm + 0.8, min(pa, arm + 1.9)) : pa;
    return { d: d, a: a, ang: ang, leg: arm, len: len, dep: dep, big: big };
  }
  function caliperBuild(e) {
    return bothSides(e, function (ctx, p) {
      var c = caliperPlace(ctx, e, p), d = c.d, R = d.d / 2, g = new T.Group(), B = new Bag(ctx), sg = d.z < 0 ? -1 : 1, big = c.big, i;
      if (d.none) return g;
      if (e === 'front') g.userData.steer = true;
      var F = new T.Matrix4().multiplyMatrices(move(c.a[0], c.a[1], d.z), rotZ(c.ang)); // local x = radial
      var H = c.len / 2, gap = d.t / 2 + (big ? 6 : 5), tIn = d.small ? 8 : 12.5, tOut = big ? 19 : d.small ? 13 : 16, u0 = R - c.dep + 6, u1 = R + (d.small ? 8 : 11);
      function M(m) { return m ? new T.Matrix4().multiplyMatrices(F, m) : F; }
      function side(zA, zB) { return sg > 0 ? [min(zA, zB), max(zA, zB)] : [min(-zA, -zB), max(-zA, -zB)]; }
      /* halves: inboard towards the wheel (-sg), outboard (+sg) */
      var outl = big
        ? rounded([[u0, -H + 16], [u0 - 5, -H + 30], [u0 - 5, -6], [u0 + 1, 0], [u0 - 5, 6], [u0 - 5, H - 30], [u0, H - 16], [u1 - 14, H], [u1, H - 9], [u1 + 3, H - 26], [u1 + 3, -H + 26], [u1, -H + 9], [u1 - 14, -H]], 7, 3)
        : rounded([[u0, -H + 18], [u0 - 3, 0], [u0, H - 18], [u1 - 16, H], [u1 - 2, H - 4], [u1 + 2, H - 20], [u1 + 2, -H + 20], [u1 - 2, -H + 4], [u1 - 16, -H]], 8, 3);
      var zo = side(gap, gap + tOut), zi = side(-gap, -gap - tIn);
      /* cast halves: flank, then a smaller machined face standing proud of it */
      var ux = (u0 + u1) / 2 - 2; function shrink(o, k) { return o.map(function (q) { return [ux + (q[0] - ux) * (1 - k / (c.dep / 2)), q[1] * (1 - k / H)]; }); }
      var zs = side(gap, gap + tOut - 3), zf = side(gap + tOut - 3.4, gap + tOut);
      B.add('body', 'powder', plate(outl, [], zs[0], zs[1], 1.8), F); B.add('body', 'powder', plate(shrink(outl, 3.2), [], zf[0], zf[1], 1.4), F); zi = side(-gap, -gap - tIn + 2.2); var zj = side(-gap - tIn + 2.6, -gap - tIn); B.add('body', 'powder', plate(outl, [], zi[0], zi[1], 1.8), F); if (Q >= 0.8) B.add('body', 'powder', plate(shrink(outl, 5.5), [], zj[0], zj[1], 1.2), F);
      /* bridge over the rim of the disc, two pillars with an open pad window between */
      var br = R + 4; [-1, 1].forEach(function (s) {
        B.add('body', 'powder', plate(rounded([[br, s * (H - 5)], [br, s * 13], [u1 + 1.5, s * 13], [u1 + 1.5, s * (H - (d.small ? 9 : 14))], [u1 - 2, s * (H - 5)]], 2.5, 2), [], -gap - 1, gap + 1, 0), F);
      });
      /* piston housings on the outboard face */
      var Rp = big ? 15 : d.small ? 10.5 : 13.5, up = R - 14; (big ? [-19, 19] : [0]).forEach(function (v) {
        /* bore cap: raised collar, turned step, sunk plug with two spanner holes */
        var ph_ = big ? 4.6 : 6.5, ov = min(Rp + 2.2, (big ? 18.4 : Rp + 2.2)); B.add('body', 'powder', latheZ([[0, 1.4], [Rp - 5.4, 1.4], [Rp - 4.9, 0.9], [Rp - 3.4, 0.9], [Rp - 3.4, ph_ - 0.9], [Rp - 2.6, ph_], [ov - 2.2, ph_], [ov - 1.1, ph_ - 1.1], [ov - 0.4, 0.8], [ov + 0.8, -0.6]], 26), M(aim([up, v, sg * (gap + tOut)], [0, 0, sg])));
        [-1, 1].forEach(function (s) { B.add('pads', 'black', rod([[1.3, 1.2], [1.3, 1.48]], 8), M(aim([up, v + s * (Rp - 8.4), sg * (gap + tOut)], [0, 0, sg]))); });
      });
      if (big) B.add('body', 'powder', plate(rounded([[u0 + 1, -2.6], [u1 - 1, -3.4], [u1 - 1, 3.4], [u0 + 1, 2.6]], 1.5, 2), [], side(gap + tOut - 1, gap + tOut + 2.2)[0], side(gap + tOut - 1, gap + tOut + 2.2)[1], 0.8), F);   // rib between the bores
      /* pads: steel backing plate + friction block, 0.7 mm off the disc */
      var bk = 3, fr = gap - d.t / 2 - 0.7 - bk + 0.5, pl = big ? 27 : d.small ? 16 : 21;
      [-1, 1].forEach(function (s) {
        var A = side(s * (d.t / 2 + 0.7), s * (d.t / 2 + 0.7 + fr)), C = side(s * (d.t / 2 + 0.7 + fr), s * (gap + 0.4));
        B.add('pads', 'black', plate(rounded([[R - 25, -pl + 3], [R - 25, pl - 3], [R - 2, pl], [R - 2, -pl]], 3, 2), [], A[0], A[1], 0), F);
        B.add('bolts', 'steel', plate(rounded([[R - 26, -pl], [R - 26, pl], [R + 5, pl + 1], [R + 9, 6], [R + 9, -6], [R + 5, -pl - 1]], 3, 2), [], C[0], C[1], 0), F);
      });
      /* pad pin, bridge bolts, bleeder, banjo */
      B.add('bolts', 'steel', rod(sg > 0 ? [[2.2, -gap - tIn - 1.6], [2.2, gap + tOut + 0.6], [3.6, gap + tOut + 0.6], [3.6, gap + tOut + 1.8]] : [[3.6, -gap - tOut - 1.8], [3.6, -gap - tOut - 0.6], [2.2, -gap - tOut - 0.6], [2.2, gap + tIn + 1.6]], 10), M(move(R + 6.5, 0, 0)));
      [-1, 1].forEach(function (s) { B.add('bolts', 'steel', capBolt(big ? 7 : 6, 0, 0.42), M(aim([R + 4, s * (H - 12), sg * (gap + tOut)], [0, 0, sg]))); });
      B.add('bolts', 'steel', rod([[4, -1], [4, 3.6], [3.4, 4.2], [2, 4.4], [2, 7.6], [2.6, 8.2], [2.6, 10], [1.5, 11]], 6), M(aim([u1 - 1, -H + 12, sg * (gap + tOut * 0.6)], [0.75, -0.65, 0])));
      B.add('seal', 'rubber', rod([[3.4, 7.6], [3.8, 9], [3.8, 13], [2.4, 14.5]], 10), M(aim([u1 - 1, -H + 12, sg * (gap + tOut * 0.6)], [0.75, -0.65, 0])));
      /* bracket plate, clear of the disc by at least 2.5 mm, bolted under the ears */
      var LG = legs(ctx, e), bz0 = d.t / 2 + 3.2, bz1 = bz0 + 6, half = LG.inn - abs(d.z);
      function toLocal(x, y) { var c_ = cos(-c.ang), s_ = sin(-c.ang), X = x - c.a[0], Y = y - c.a[1]; return [X * c_ - Y * s_, X * s_ + Y * c_]; }
      var e1 = [u0 - 4, -H + 9], e2 = [u0 - 4, H - 9], bk1 = [], holesB = [], anchors = [];
      if (e === 'front') {
        var cl = pts(ctx).forkLowerClamp, dir = [cos(c.leg), sin(c.leg)], lead = num(sizes(ctx).axleLead, 0);
        var q1 = toLocal(c.a[0] + dir[0] * 34, c.a[1] + dir[1] * 34), q2 = toLocal(c.a[0] + dir[0] * (R + 12), c.a[1] + dir[1] * (R + 12));
        anchors = [q1, q2]; bk1 = [e1, e2, q1, q2];
      } else {
        var q0 = [0, 0], tq = toLocal(c.a[0] + cos(c.leg) * 62, c.a[1] + sin(c.leg) * 62); anchors = [tq]; bk1 = [e1, e2, tq, q0];
      }
      /* hull of discs round the anchor points gives a real bracket outline */
      var cloud = []; bk1.forEach(function (q, k) { var rr = e === 'rear' && k === 3 ? 17 : 9.5; circ(q[0], q[1], rr, 20).forEach(function (w) { cloud.push(w); }); });
      var hull = convex(cloud); bk1.forEach(function (q, k) { holesB.push(circ(q[0], q[1], e === 'rear' && k === 3 ? 6.3 : 3.2, 14)); });
      var cx = 0, cy = 0; bk1.forEach(function (q) { cx += q[0] / 4; cy += q[1] / 4; }); holesB.push(circ(cx, cy, big ? 11 : 8, 20));
      var Zb = side(bz0, bz1); B.add('bracket', 'alloy', plate(hull, holesB, Zb[0], Zb[1], 1.2, 0.5), F);
      /* caliper ears reach down over the bracket */
      [e1, e2].forEach(function (q, k) {
        var Ze = side(bz1 + 0.1, bz1 + 7.5), v = q[1] < 0 ? -1 : 1;
        B.add('body', 'powder', plate(convex(circ(q[0], q[1], 8.5, 18).concat([[u0 + 8, q[1] - 11 * 1], [u0 + 8, q[1] + 11], [u0 + 14, q[1] - v * 14]])), [circ(q[0], q[1], 3.2, 12)], Ze[0], Ze[1], 0.8), F);
        B.add('bolts', 'steel', hexBolt(6.4, 14), M(aim([q[0], q[1], sg * (bz1 + 7.5)], [0, 0, sg])));
      });
      anchors.forEach(function (q) {
        var len = max(1, half - bz1); B.add('bracket', 'alloy', latheZ([[3.4, sg * bz1], [8.5, sg * bz1], [8.5, sg * (bz1 + len)], [3.4, sg * (bz1 + len)]], 20), M(move(q[0], q[1], 0)));
        B.add('bolts', 'steel', hexBolt(6.4, 3), M(aim([q[0], q[1], sg * bz0], [0, 0, -sg])).multiply(new T.Matrix4().makeScale(1, 1, 0.42)));
      });
      B.into(g);
      g.userData.caliper = { slot: 2 * gap, discT: d.t, inboard: abs(d.z) - gap - tIn, outboard: abs(d.z) + gap + tOut };
      return g;
    });
  }
  function convex(P) {
    P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function half(Q) { var o = []; Q.forEach(function (p) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 1e-9) o.pop(); o.push(p); }); o.pop(); return o; }
    return half(P).concat(half(P.reverse()));
  }
  /* world point and direction of the hose fitting on a caliper */
  function banjo(ctx, e) {
    var o = other(ctx, e + 'Caliper'), c = caliperPlace(ctx, e, o.params), d = c.d, sg = d.z < 0 ? -1 : 1, R = d.d / 2, gap = d.t / 2 + (c.big ? 6 : 5), tO = c.big ? 19 : d.small ? 13 : 16;
    var u = R + (d.small ? 10 : 13), v = e === 'front' ? -c.len / 2 + 26 : -c.len / 2 + 26, ca = cos(c.ang), sa = sin(c.ang);
    return { p: [c.a[0] + u * ca - v * sa, c.a[1] + u * sa + v * ca, d.z + sg * (gap + tO * 0.55)], out: [ca, sa, 0], tan: [sa, -ca, 0], sg: sg };
  }

  /* ------------------------------------------------------------------ hoses */
  /* push a line of points out of the frame, swingarm, fork, clamps, lamp and rear tyre as geometry.json describes them, keeping it smooth. Both ends stay put. */
  function checkedSpar(ctx) { var t = ((ctx.geo || window.BIKE_GEO).frameTubes || []).filter(function (t) { return t.name === 'mainSpar'; })[0]; return !!t && t.pts.length >= 11 && hasArm(ctx); }
  function steerClear(ctx, L, side, front) {
    var G = ctx.geo || window.BIKE_GEO, P = G.points, S = G.sizes, O = [], N = L.length, i, k, it, c = new T.Vector3(), d = new T.Vector3(), u = new T.Vector3();
    function cap(a, b, R) { O.push({ a: v3(a), b: v3(b), r: R }); }
    function tube(t, flat) {
      var D = num(t.dia, 30), box = flat || D > 48 || /rect|flat|tall|box/i.test(t.section || ''), R = box ? num(t.width, flat ? 24 : 25) / 2 + 1 : D / 2, off = box ? max(0, D / 2 - R) : 0;
      (t.mirror && t.pts.some(function (q) { return abs(q[2]) > 1; }) ? [1, -1] : [1]).forEach(function (m) {
        for (var j = 0; j < t.pts.length - 1; j++) { var a = t.pts[j], b = t.pts[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
          (off ? [-off, 0, off] : [0]).forEach(function (o) { cap([a[0] + nx * o, a[1] + ny * o, a[2] * m], [b[0] + nx * o, b[1] + ny * o, b[2] * m], R); }); }
      });
    }
    if (!front) { (G.frameTubes || []).forEach(function (t) { tube(t, false); }); (G.subframeTubes || []).forEach(function (t) { tube(t, false); }); (G.swingarmTubes || []).forEach(function (t) { tube(t, !/pivot|bridge/i.test(t.name)); }); }
    var h = num(S.forkSpacing, 176) / 2, uc = P.forkUpperClamp || P.headTop, lc = P.forkLowerClamp, fr = num(S.forkTubeDia, 42) / 2, dx = uc[0] - lc[0], dy = uc[1] - lc[1];
    if (front) [1, -1].forEach(function (m) { cap([P.frontAxle[0], P.frontAxle[1] + 60, h * m], [lc[0], lc[1], h * m], fr + 3); cap(lc.slice(0, 2).concat(h * m), uc.slice(0, 2).concat(h * m), fr + 1); });
    else [1, -1].forEach(function (m) { cap([lc[0] - dx * 0.6, lc[1] - dy * 0.6, h * m], [uc[0] + dx * 0.3, uc[1] + dy * 0.3, h * m], fr + 4); });
    if (!front) [uc, lc].forEach(function (q) { cap([q[0], q[1], -h], [q[0], q[1], h], 32); cap([(q[0] + (q === uc ? P.headTop : P.headBottom)[0]) / 2, q[1], -20], [(q[0] + (q === uc ? P.headTop : P.headBottom)[0]) / 2, q[1], 20], 30); });
    if (P.headlightCentre && S.headlightBox && !lacks(ctx, 'headlight')) { var hb = S.headlightBox, hc = P.headlightCentre, hr = max(hb[0], hb[1]) / 2 + 6; cap([hc[0], hc[1], -max(0, hb[2] / 2 - hr / 2)], [hc[0], hc[1], max(0, hb[2] / 2 - hr / 2)], hr); }
    if (!front && P.shockTop && P.shockBottom && !lacks(ctx, 'shock')) cap(P.shockTop, P.shockBottom, num(S.shockCoilOD, 55) / 2 + 3);
    var e0 = front ? 'front' : 'rear', tr = tyreSpec(ctx, e0), ax = P[e0 + 'Axle'], f0 = Math.ceil(N * 0.045), f1 = N - Math.ceil(N * 0.04), clear = 5;
    function push(p) {
      for (var j = 0; j < O.length; j++) {
        var o = O[j]; u.copy(o.b).sub(o.a); var ll = u.lengthSq(), t = ll ? max(0, min(1, d.copy(p).sub(o.a).dot(u) / ll)) : 0; c.copy(o.a).addScaledVector(u, t); d.copy(p).sub(c); var D = d.length(), R = o.r + clear;
        if (D < R) { if (D < 0.5) d.set(0, 0.4, -side); else d.multiplyScalar(1 / D); p.addScaledVector(d.normalize(), min(R - D, 6)); }
      }
      var q = Math.hypot(p.x - ax[0], p.y - ax[1]); if (q < tr.R + 8 && q > tr.R * 0.55 && abs(p.z) < tr.W / 2 + 11) p.z += side * min(6, tr.W / 2 + 11 - abs(p.z));
    }
    for (it = 0; it < 90; it++) {
      for (i = f0; i < f1; i++) push(L[i]);
      if (it < 80) for (k = 0; k < 2; k++) for (i = f0; i < f1; i++) { c.copy(L[i - 1]).add(L[i + 1]).multiplyScalar(0.5); L[i].lerp(c, 0.3); }
    }
    return L;
  }
  /* keep a point only where the line has turned enough or run far enough to need one */
  function thin(f) { var o = [f[0]], a = 0, i, u, v; for (i = 1; i < f.length - 1; i++) { u = f[i].clone().sub(o[o.length - 1]); v = f[i + 1].clone().sub(f[i]); a = u.angleTo(v); if (a > (Q < 1 ? 0.17 : 0.1) || u.length() > 70) o.push(f[i]); } o.push(f[f.length - 1]); return o; }
  function hoseBuild(ctx, p) {
    var g = new T.Group(), P = pts(ctx), s = sizes(ctx), r = num(p.dia, 5.4) / 2, kind = p.kind || 'rubber';
    var bc = P.barClamp, ht = P.headTop, hb = P.headBottom, fl = P.forkLowerClamp, half = num(s.barWidth, 720) / 2, z0 = half - num(s.gripLen, 125) - 62, by = num(s.barHeight, bc[1] + 60);
    by = min(by, bc[1] + 90); var bx = bc[0] - 18;                                      // lever perch: bars sweep back slightly
    var ends = {};
    function fit(B, at, dir, side) {                                                     // banjo ring + bolt + crimp collar
      var m = aim(at, dir); B.add('fittings', 'steel', rod([[5.8, 0], [5.8, 0.9], [7, 1.2], [7, 5.6], [5.8, 5.9], [5.8, 6.4]], 18), m); B.add('fittings', 'steel', hexBolt(6.4, 0), aim([at[0] + dir[0] * 6.4, at[1] + dir[1] * 6.4, at[2] + dir[2] * 6.4], dir));
      var c = [at[0] + dir[0] * 3.4, at[1] + dir[1] * 3.4, at[2] + dir[2] * 3.4];
      B.add('fittings', 'steel', rod([[2.6, 3], [2.6, 10.6], [r + 1.7, 11.2], [r + 1.7, 15.4], [r + 1, 16.2], [r + 1, 17.4], [r + 1.7, 18.2], [r + 1.7, 23.6], [r + 0.4, 25.4]], 10), aim(c, side));
      return [c[0] + side[0] * 26, c[1] + side[1] * 26, c[2] + side[2] * 26];
    }
    function clip(B, at, dir) { B.add('fittings', 'black', latheZ([[r + 0.05, -3.4], [r + 1.1, -3.4], [r + 1.7, -2.7], [r + 1.7, 2.7], [r + 1.1, 3.4], [r + 0.05, 3.4]], 14), aim(at, dir)); }
    function line(B, list, zone) { var c = spline(list, 110); B.add(zone, kind, sweep(thin(c), r, 8)); return c; }

    var AN = null; try { AN = window.BikeFront && window.BikeFront.anchors ? window.BikeFront.anchors(ctx) : null; } catch (err) { AN = null; }
    /* hose end that screws into a master cylinder: collar only, the lever part draws the outlet */
    function screwIn(B, at, d, zone) { var q = v3(d).normalize(); B.add('fittings', 'steel', rod([[4.4, -1], [4.4, 4]], 10), aim(at, d)); B.add(zone, 'rubber', rod([[5.6, 3], [6, 3.8], [6, 7], [5, 7.8], [5, 9], [5.7, 9.8], [5.7, 12.4], [4.7, 13.2], [4.7, 14.4], [5.3, 15.2], [5.3, 17.6], [4.2, 18.6], [r + 0.8, 26], [r + 0.2, 27]], 12), aim(at, d)); return [at[0] + q.x * 20, at[1] + q.y * 20, at[2] + q.z * 20]; }
    /* front: right lever, forward of the clamps, down the left leg behind the guard, into the front caliper. Steers as one piece. */
    var F = new T.Group(); F.userData.steer = true; var B = new Bag(ctx), bj = banjo(ctx, 'front'), sg = bj.sg, legZ = sg * num(s.forkSpacing, 176) / 2, tubeR = num(s.forkTubeDia, 42) / 2;
    var s0 = AN ? AN.brakeR : [bx + 11, by - 7, z0], a0 = AN ? screwIn(B, s0, AN.brakeRDir || [0, 0, -1], 'front') : fit(B, [bx + 8, by - 6, z0], [1, 0, 0], [0, -0.25, -0.968]);
    var a1 = fit(B, bj.p, bj.out, [bj.tan[0] * 0.55 + bj.out[0] * 0.2, bj.tan[1] * 0.55 + bj.out[1] * 0.2 + 0.45, sg * 0.35]);
    var ax = P.frontAxle, dx = fl[0] - ax[0], dy = fl[1] - ax[1], dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
    /* rearward normal of the leg */
    var nx = -dy, ny = dx; if (nx > 0) { nx = -nx; ny = -ny; }
    function leg(t, off, z) { return [ax[0] + dx * t + nx * off, ax[1] + dy * t + ny * off, z]; }
    var zo = legZ + sg * (tubeR + 7), zin = legZ;
    var endF = [a1, bj.p.map(function (q, i) { return q + bj.out[i] * 3.4 + (a1[i] - q - bj.out[i] * 3.4) * 0.3; })], way, clips;
    if (AN && AN.frontHose && AN.frontHose.length > 2) {                    // the front end's own clear route, then round behind the leg to the caliper
      var fh = sg < 0 ? AN.frontHose : AN.frontHose.slice(3).map(function (w) { return [w[0], w[1], -w[2]]; }), Lz = fh[fh.length - 1]; way = [s0, a0].concat(fh, [[(Lz[0] * 0.55 + a1[0] * 0.45) - 10, Lz[1] * 0.55 + a1[1] * 0.45, Lz[2] * 0.7 + a1[2] * 0.3]], endF); clips = [fh[fh.length - 3]];
    } else {
      way = [s0, a0, [s0[0] + 34, s0[1] - 34, a0[2] * 0.62], [ht[0] + 84, ht[1] + 56, 18], [fl[0] + 40, fl[1] + 66, legZ * 0.62], leg(dl - 30, -6, zo), leg(dl * 0.8, tubeR * 0.75, zo - sg * 5), leg(dl * 0.66, tubeR + 5, zin), leg(dl * 0.47, tubeR + 5, zin), leg(dl * 0.36, tubeR + 10, zin + sg * 2)].concat(endF); clips = [leg(dl * 0.66, tubeR + 5, zin), leg(dl - 30, -6, zo)];
    }
    var f, G0 = ctx.geo || window.BIKE_GEO; if (checkedSpar(ctx)) f = line(B, way, 'front'); else { if (G0.hoseFront && G0.hoseFront.length > 1) way = [s0, a0].concat(G0.hoseFront, endF); f = G0.hoseFront ? spline(way, 130) : steerClear(ctx, spline(way, 130), sg, true); B.add('front', kind, sweep(thin(f), r, 8)); clips = clips.map(function (w) { var v = v3(w), b = f[0], m = 1e9; f.forEach(function (q) { var e = q.distanceToSquared(v); if (e < m) { m = e; b = q; } }); return [b.x, b.y, b.z]; }); }
    clips.forEach(function (c) { clip(B, c, [dx, dy, 0]); });
    if (dual(ctx) && way.length > 7) {                                      // second front disc: a branch over to the other leg
      var fc = Object.create(ctx); fc.flipDisc = true; var b2 = banjo(fc, 'front'), n0 = way.length - endF.length, j0 = max(3, n0 - 5), J = way[j0], mir = function (w) { return [w[0], w[1], -w[2]]; };
      var a2 = fit(B, b2.p, b2.out, [b2.tan[0] * 0.55 + b2.out[0] * 0.2, b2.tan[1] * 0.55 + b2.out[1] * 0.2 + 0.45, b2.sg * 0.35]);
      line(B, [J, [J[0] + 24, J[1] - 6, J[2] * 0.4], [J[0] + 24, J[1] - 6, -J[2] * 0.4]].concat(way.slice(j0 + 1, n0).map(mir), [a2, b2.p.map(function (q, i) { return q + b2.out[i] * 3.4 + (a2[i] - q - b2.out[i] * 3.4) * 0.3; })]), 'front'); clip(B, J, [dx, dy, 0]);
    }
    B.into(F); g.add(F); ends.front = [f[0], f[f.length - 1]];

    if (other(ctx, 'rearDisc').family === 'none' && lacks(ctx, 'rearDisc')) { g.userData.hoseEnds = ends; g.userData.hosePath = { front: f }; g.userData.banjo = { front: bj.p }; return g; }
    /* rear: left lever, past the head tube, inside the main spar, over the swingarm pivot, along the arm */
    var B2 = new Bag(ctx), bk = banjo(ctx, 'rear'), rs = bk.sg, sp = P.swingPivot, ra = P.rearAxle, L = legs(ctx, 'rear'), G = ctx.geo || window.BIKE_GEO;
    var s1 = AN ? AN.brakeL : [bx + 11, by - 7, -z0], b0 = AN ? screwIn(B2, s1, AN.brakeLDir || [0, 0, 1], 'rear') : fit(B2, [bx + 8, by - 6, -z0], [1, 0, 0], [0, -0.25, 0.968]);
    var b1 = fit(B2, bk.p, bk.out, checkedSpar(ctx) ? [0.93, 0.33, rs * 0.12] : [bk.tan[0] * 0.8 + bk.out[0] * 0.6, bk.tan[1] * 0.8 + bk.out[1] * 0.6, rs * 0.12]);
    /* inside the right spar, tucked under it past the battery, then down its inner face */
    var spar = (G.frameTubes || []).filter(function (t) { return t.name === 'mainSpar'; })[0], mid = [], spanX = ht[0] - sp[0], spanY = ht[1] - sp[1], hSp = num(s.frameTube, 35) / 2 + 5;
    function onSpar(x) { for (var i = 0; i < spar.pts.length - 1; i++) { var a = spar.pts[i], b = spar.pts[i + 1]; if (a[0] >= x && b[0] < x) { var t = (a[0] - x) / (a[0] - b[0]), l = Math.hypot(a[0] - b[0], a[1] - b[1]); return { x: x, y: a[1] + (b[1] - a[1]) * t, z: abs(a[2]) + (abs(b[2]) - abs(a[2])) * t, nx: (a[1] - b[1]) / l, ny: -(a[0] - b[0]) / l }; } } return null; }
    if (spar) {
      [[307 / 385, 24, -4], [247 / 385, 22, -2], [202 / 385, 0, 1], [152 / 385, 0, 1], [113 / 385, 5, 1]].forEach(function (w) { var q = onSpar(sp[0] + w[0] * spanX); if (q) mid.push([q.x + q.nx * hSp, q.y + q.ny * hSp + (w[2] < 0 ? 4 : 0), rs * (q.z - w[1])]); });
      spar.pts.forEach(function (q) { if (q[1] < sp[1] + spanY * 0.424 && q[1] > sp[1] + 40) mid.push([q[0] + 23, q[1], rs * (abs(q[2]) - 18.5)]); });
      var el = spar.pts.filter(function (q) { return q[1] < sp[1] + spanY * 0.5109 && q[1] > sp[1] + spanY * 0.4348; })[0], at_ = 0; if (el) { for (at_ = 0; at_ < mid.length && mid[at_][1] > el[1]; at_++); mid.splice(at_, 0, [el[0] + 25, el[1] - 4, rs * (abs(el[2]) - 17)]); }
    }
    /* the hand-checked run belongs to the 11-point spar; every other frame gets the general one, which steers itself clear */
    if (!checkedSpar(ctx) || Math.hypot(spar.pts[0][0] - ht[0], spar.pts[0][1] - ht[1]) > 160) { anyFrame(); return finish(); }
    if (mid.length < 3) mid = [[672, 690, rs * 48], [612, 655, rs * 56], [480, 582, rs * 78], [416, 500, rs * 60], [390, 400, rs * 60]];
    var armTop = num(s.swingarmHeight, 42) / 2 + 6, zA = rs * (L.inn + 6);
    function z1(x) { var q = armAt(ctx, x); return q ? q[2] : abs(zA); }
    function y1(x) { var q = armAt(ctx, x); return (q ? q[1] : sp[1]) + armTop + 20; }
    var list = [s1, b0, [s1[0] + 28, s1[1] - 34, b0[2] * 0.55], [ht[0] + 62, ht[1] + 34, -rs * 6], [ht[0] + 54, ht[1] - 24, rs * 36], [ht[0] + 8, ht[1] - 76, rs * 27]].concat(mid, [
      [sp[0] + 4, sp[1] + armTop + 12, rs * z1(sp[0] - 1)], [sp[0] * 0.74, y1(sp[0] * 0.74), rs * z1(sp[0] * 0.74)], [sp[0] * 0.58, y1(sp[0] * 0.58), rs * z1(sp[0] * 0.58)], [sp[0] * 0.44, y1(sp[0] * 0.44) + 4, rs * (z1(sp[0] * 0.44) - 2)], b1,
      bk.p.map(function (q, i) { return q + bk.out[i] * 3.4 + (b1[i] - q - bk.out[i] * 3.4) * 0.3; })]);
    var rr = line(B2, list, 'rear'); mid.filter(function (_, i) { return i % 2 === 0; }).forEach(function (m, i) { var q = min(mid.length - 1, i * 2 + 1), w = mid[q], v = mid[max(0, q - 2)]; clip(B2, m, [w[0] - v[0] || 1, w[1] - v[1], w[2] - v[2]]); });
    clip(B2, list[list.length - 4], [-1, -0.3, 0]);
    return finish();
    function finish() {
      B2.into(g); ends.rear = [rr[0], rr[rr.length - 1]]; g.userData.hoseEnds = ends; g.userData.hosePath = { front: f, rear: rr }; g.userData.banjo = { front: bj.p, rear: bk.p };
      return g;
    }
    /* any other frame: follow the frame tube that leads from the head toward the pivot (or the brake, on a rigid frame), just inside it */
    function anyFrame() {
      var goal = hasArm(ctx) ? sp : bk.p, best = null, cost = 1e9;
      (G.frameTubes || []).forEach(function (t) {
        if (t.name === 'headTube' || t.pts.length < 3) return;
        [t.pts, t.pts.slice().reverse()].forEach(function (q) {
          var a = Math.hypot(q[0][0] - hb[0], q[0][1] - hb[1]), m = 1e9, at = 0; q.forEach(function (w, i) { var d = Math.hypot(w[0] - goal[0], w[1] - goal[1]); if (d < m) { m = d; at = i; } });
          if (at < 1) return; var c = a * 1.2 + m; if (c < cost) { cost = c; best = { q: q.slice(0, at + 1), d: num(t.dia, 30), up: t.name }; }
        });
      });
      var path = [], pr = (best ? best.d : 30) / 2 + 5, last = null;
      if (best) best.q.forEach(function (w, i) { var b = best.q[min(i + 1, best.q.length - 1)], z = max(9, abs(w[2]) - pr - 2), P3 = [w[0], w[1], rs * z]; if (w[1] > ht[1] - 40 && i < 2) return; if (last && Math.hypot(last[0] - P3[0], last[1] - P3[1]) < 34) return; path.push(P3); last = P3; });
      if (path.length < 2) path = [[(ht[0] * 2 + goal[0]) / 3, (ht[1] * 2 + goal[1]) / 3, rs * 40], [(ht[0] + goal[0] * 2) / 3, (ht[1] + goal[1] * 2) / 3 + 20, rs * 46]];
      /* from the lever: past the front of the steering head, crossing over only when the brake is on the other side */
      var list2 = [s1, b0, [s1[0] + 28, s1[1] - 34, b0[2] * 0.55], [ht[0] + 60, ht[1] + 34, rs > 0 ? -6 : -34], [ht[0] + 52, ht[1] - 24, rs * 38]].concat(path);
      if (hasArm(ctx)) {
        var hh = function (x) { var u = min(1, max(0, x / sp[0])); return 17 + (min(70, num(s.swingarmHeight, 42)) / 2 - 17) * min(1, u * 1.6) + 7; };
        [0.8, 0.55, 0.36].forEach(function (u) { var x = sp[0] * u, q = armAt(ctx, x); if (q && x > b1[0] + 25) list2.push([x, q[1] + hh(x), rs * (q[2] - 4)]); });
      }
      list2.push(b1, bk.p.map(function (q, i) { return q + bk.out[i] * 3.4 + (b1[i] - q - bk.out[i] * 3.4) * 0.3; }));
      if (G.hoseRear && G.hoseRear.length > 1) { list2 = [s1, b0].concat(G.hoseRear, [b1, list2[list2.length - 1]]); path = G.hoseRear; }     // a bike can give its own way points
      var fine = G.hoseRear ? spline(list2, 130) : steerClear(ctx, spline(list2, 130), rs); rr = fine; B2.add('rear', kind, sweep(thin(fine), r, 8));
      path = path.map(function (w) { var v = v3(w), b = fine[0], d = 1e9; fine.forEach(function (f) { var e = f.distanceToSquared(v); if (e < d) { d = e; b = f; } }); return [b.x, b.y, b.z]; });
      path.forEach(function (m, i) { if (i % 2) return; var w = path[min(path.length - 1, i + 1)], v = path[max(0, i - 1)]; clip(B2, m, [w[0] - v[0] || 1, w[1] - v[1], w[2] - v[2]]); });
    }
  }

  /* ------------------------------------------------------------------ sprockets and chain */
  /* 420: 12.7 pitch, 7.77 roller, 6.35 inside. 428: 8.51 roller, 7.94 inside. 415: 7.77 roller, 4.76 inside. */
  var STD = {
    420: { p: 12.7, rd: 7.77, wi: 6.35, pt: 1.5, ph: 12.0 }, 428: { p: 12.7, rd: 8.51, wi: 7.94, pt: 1.6, ph: 11.8 }, 415: { p: 12.7, rd: 7.77, wi: 4.76, pt: 1.3, ph: 11.8 },
    520: { p: 15.875, rd: 10.16, wi: 6.35, pt: 2.0, ph: 15.0 }, 525: { p: 15.875, rd: 10.16, wi: 7.94, pt: 2.0, ph: 15.0 }, 530: { p: 15.875, rd: 10.16, wi: 9.53, pt: 2.0, ph: 15.0 },
    219: { p: 7.774, rd: 4.59, wi: 4.8, pt: 1.0, ph: 7.4 }, 35: { p: 9.525, rd: 5.08, wi: 4.77, pt: 1.25, ph: 9.0 }, 25: { p: 6.35, rd: 3.3, wi: 3.18, pt: 0.75, ph: 5.9 }, 410: { p: 12.7, rd: 7.75, wi: 3.3, pt: 1.1, ph: 9.9 }
  };
  /* the fitted chain's size, else the bike's chainSize text, else whatever matches the pitch */
  function chainStd(ctx) {
    var s = sizes(ctx), c = other(ctx, 'chain').params.std, m = /\d+/.exec(String(s.chainSize || '')), k; if (STD[c]) return STD[c]; if (m && STD[+m[0]]) return STD[+m[0]];
    for (k in { 420: 1, 520: 1, 219: 1, 35: 1, 25: 1 }) if (abs(STD[k].p - num(s.chainPitch, 12.7)) < 0.3) return STD[k];
    return STD[420];
  }
  /* sprocket bolts, bolt circle and bore. Default is the 93 mm four-bolt pattern scaled off the maker's part photo; small sprockets get a smaller one */
  function sprMount(ctx) {
    var s = sizes(ctx), t = teeth(ctx), root = t.std.p / (2 * sin(PI / t.rear)) - t.std.rd * 0.58, b = num(s.sprocketBCD, root < 80 ? Math.round(root * 1.05) : 93);
    if (root < 45 && !s.sprocketBCD) return { bolts: 0, pcd: root * 1.2, bore: root * 1.3, free: true };
    return { bolts: num(s.sprocketBolts, 4), pcd: b, bore: num(s.sprocketBore, b - 15) };
  }
  function teeth(ctx) {
    var s = sizes(ctx);
    return { rear: Math.round(num(other(ctx, 'rearSprocket').params.teeth, s.drivenTeeth)), drive: Math.round(num(other(ctx, 'driveSprocket').params.teeth, s.driveTeeth)), std: chainStd(ctx) };
  }
  /* Exact layout. One number t runs round the loop, one step per link. On the sprockets pins sit on the pitch circle one tooth apart;
     the two straight runs take what is left. The count is the nearest even number, so the runs carry a pitch error of at most about 1%:
     on the real bike the axle adjusters take that up, and that move is reported as axleMove. */
  function layout(ctx, over) {
    var P = pts(ctx), s = sizes(ctx), n = teeth(ctx), pitch = abs(n.std.p - num(s.chainPitch, 12.7)) < 0.3 ? num(s.chainPitch, 12.7) : n.std.p; if (over) { n.rear = over.rear || n.rear; n.drive = over.drive || n.drive; }
    var cz = chainZ(ctx), A = [P.rearSprocket[0], P.rearSprocket[1], cz], D = [P.driveSprocket[0], P.driveSprocket[1], cz], Rr = pitch / (2 * sin(PI / n.rear)), Rd = pitch / (2 * sin(PI / n.drive)), dx = D[0] - A[0], dy = D[1] - A[1], C = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
    var be = Math.asin((Rr - Rd) / C), run = sqrt(C * C - (Rr - Rd) * (Rr - Rd));
    /* loop, seen from the rider's right: up round the rear sprocket's back, top run forward, over the drive sprocket, bottom run back */
    var topA = th + PI / 2 - be, botA = th - PI / 2 + be, sr = TAU / n.rear, sd = TAU / n.drive;
    var wrapR = PI + 2 * be, wrapD = PI - 2 * be, kR = wrapR / sr, kD = wrapD / sd, exact = kR + kD + 2 * run / pitch;
    var N = Math.round(exact / 2) * 2, runP = 2 * run / (N - kR - kD), kT = run / runP;
    /* start at the bottom tangent of the rear sprocket and go clockwise (over the back, to the top) */
    function at(t) {
      t = ((t % N) + N) % N; var a, u;
      if (t < kR) { a = botA - t * sr; return [A[0] + Rr * cos(a), A[1] + Rr * sin(a)]; }
      t -= kR; if (t < kT) { u = t / kT; return [A[0] + Rr * cos(topA) + u * run * cos(th - be), A[1] + Rr * sin(topA) + u * run * sin(th - be)]; }
      t -= kT; if (t < kD) { a = topA - t * sd; return [D[0] + Rd * cos(a), D[1] + Rd * sin(a)]; }
      t -= kD; u = t / kT; return [D[0] + Rd * cos(botA) - u * run * cos(th + be), D[1] + Rd * sin(botA) - u * run * sin(th + be)];
    }
    return { at: at, links: N, exact: exact, pitch: pitch, runPitch: runP, axleMove: (N - exact) * pitch / 2, pitchError: runP / pitch - 1, Rr: Rr, Rd: Rd, n: n, C: C, A: A, D: D,
      rearPhase: botA, drivePhase: topA - (Math.ceil(kR + kT) - (kR + kT)) * sd, th: th, be: be };
  }
  BP.chainLayout = function (partParams, over, geo) { return layout({ geo: geo || window.BIKE_GEO, partParams: partParams }, over); };

  /* tooth outline with a pin gap centred on angle 0 */
  function toothOutline(z, pitch, rd) {
    var R = pitch / (2 * sin(PI / z)), rs = rd * 0.505 + 0.07, out = [], st = TAU / z, tip = pitch * (0.54 + 1 / Math.tan(PI / z)) / 2, k, i, half = 1.02 - 0.0, n = z > 30 ? 3 : 6; n = sc(n, 2);
    for (k = 0; k < z; k++) {
      var a = k * st, c = cos(a), s = sin(a);
      function P(x, y) { out.push([x * c - y * s, x * s + y * c]); }
      for (i = 0; i <= n; i++) { var b = PI + half - 2 * half * i / n; P(R + rs * cos(b), rs * sin(b) * -1 * -1); }
      /* that arc runs from -y to +y; then flank and flat tip toward the next gap */
    }
    /* insert tips */
    var o2 = [], m = n + 1;
    for (k = 0; k < z; k++) {
      var seg = out.slice(k * m, k * m + m); if (Math.atan2(seg[0][1], seg[0][0]) - Math.atan2(seg[m - 1][1], seg[m - 1][0]) > 0 && k * st < PI * 0.9) seg.reverse(); else if (cross(seg[0], seg[m - 1]) < 0) seg.reverse();
      seg.forEach(function (q) { o2.push(q); }); var mid = (k + 0.5) * st, w = 0.085 * pitch / tip, sh = 0.21 * pitch / R;
      o2.push([(R + 0.6) * cos(mid - sh), (R + 0.6) * sin(mid - sh)], [tip * cos(mid - w), tip * sin(mid - w)], [tip * cos(mid + w), tip * sin(mid + w)], [(R + 0.6) * cos(mid + sh), (R + 0.6) * sin(mid + sh)]);
    }
    return { c: o2, R: R, tip: tip, root: R - rs };
  }
  function cross(a, b) { return a[0] * b[1] - a[1] * b[0]; }
  function sprocketGroup(ctx, pt, ratio) {
    var g = new T.Group(), i = new T.Group(); i.position.set(pt[0], pt[1], 0); i.userData.spinAxis = { point: [pt[0], pt[1], 0], ratio: ratio }; g.add(i); g.inner = i; return g;
  }
  function rearSprocketBuild(ctx, p) {
    if (!hasChain(ctx)) return new T.Group();
    var SPK = sprMount(ctx), L = layout(ctx, { rear: num(p.teeth, 0) }), z = L.n.rear, pc = L.A, g = sprocketGroup(ctx, pc, 1), B = new Bag(ctx), t = L.n.std.wi * 0.92, zc = pc[2], sg = zc < 0 ? -1 : 1, O = toothOutline(z, L.pitch, L.n.std.rd), holes = [], i, style = p.style || 'arms', PC = SPK.pcd / 2, NB = SPK.bolts;
    var ph = L.rearPhase - Math.round(L.rearPhase / (TAU / z)) * (TAU / z), out = O.c.map(function (q) { var c = cos(ph), s = sin(ph); return [q[0] * c - q[1] * s, q[0] * s + q[1] * c]; });
    var r0 = PC + min(10.5, SPK.pcd * 0.13), r1 = O.root - min(6.5, L.pitch * 0.55), room = r1 - r0;
    if (room > 9) {
      if (style === 'drilled') { var rows = room > 30 ? 2 : 1; for (var w = 0; w < rows; w++) { var rad = r0 + room * (rows === 1 ? 0.5 : 0.24 + 0.5 * w), hr = min(9, room / rows * 0.36), nn = Math.floor(TAU * rad / (hr * 2 + 6) / 6) * 6; for (i = 0; i < nn; i++) holes.push(circ(rad * cos(TAU * (i + w * 0.5) / nn), rad * sin(TAU * (i + w * 0.5) / nn), hr, 16)); } }
      else { var na = style === 'solid' ? 0 : num(p.arms, room > 26 ? 5 : 10); for (i = 0; i < na; i++) { var w0 = 5.5 / r0, a0 = TAU * i / na; holes.push(window_(r0, r1, a0 + w0, a0 + TAU / na - w0, 5, 6)); } }
    }
    function ba(k) { return TAU * (k + 0.5) / NB; }
    for (i = 0; i < NB; i++) holes.push(circ(PC * cos(ba(i)), PC * sin(ba(i)), min(4.4, PC * 0.1), 14));
    holes.push(circ(0, 0, SPK.bore / 2, 56));
    B.add('sprocket', p.kind || 'steel', plate(out, holes, zc - t / 2, zc + t / 2, 1.0, 0.4));
    var M = []; for (i = 0; i < NB; i++) M.push(aim([PC * cos(ba(i)), PC * sin(ba(i)), zc + sg * t / 2], [0, 0, sg]));
    if (NB) instanced(ctx, g.inner, 'bolts', 'steel', hexBolt(PC < 40 ? 6 : 8, 11), M);
    B.into(g.inner); g.userData.teeth = z; g.userData.pitchRadius = L.Rr; return g;
  }
  function driveSprocketBuild(ctx, p) {
    if (!hasChain(ctx)) return new T.Group();
    var L = layout(ctx, { drive: num(p.teeth, 0) }), z = L.n.drive, pc = L.D, g = sprocketGroup(ctx, pc, L.n.rear / z), B = new Bag(ctx), t = L.n.std.wi * 0.92, zc = pc[2], sg = zc < 0 ? -1 : 1, O = toothOutline(z, L.pitch, L.n.std.rd), ph = L.drivePhase, i, bore = [], holes = [];
    var out = O.c.map(function (q) { var c = cos(ph), s = sin(ph); return [q[0] * c - q[1] * s, q[0] * s + q[1] * c]; });
    var rs = min(8.5, (O.root - 1) * 0.6), kw = rs * 2.5 / 8.5, ka = Math.asin(kw / rs); arc(0, 0, rs, PI / 2 + ka, PI / 2 + TAU - ka, 32).forEach(function (q) { bore.push(q); }); bore.push([kw, rs + min(2.2, rs * 0.26)], [-kw, rs + min(2.2, rs * 0.26)]);
    if (O.root > 25) for (i = 0; i < 6; i++) holes.push(circ((O.root + 13) / 2 * cos(TAU * (i + 0.5) / 6), (O.root + 13) / 2 * sin(TAU * (i + 0.5) / 6), min(3.4, (O.root - 15) * 0.32), 12));
    B.add('sprocket', 'steel', plate(out, [bore].concat(holes), zc - t / 2, zc + t / 2, 0.9, 0));
    var rb = max(min(14.5, O.root - 3), rs + 2.9); B.add('sprocket', 'steel', latheZ([[rs + 2.4, zc - sg * t / 2], [rb, zc - sg * t / 2], [rb, zc - sg * (t / 2 + 6)], [rs + 2.4, zc - sg * (t / 2 + 6)]], 32));
    /* keyed output shaft end with washer and nut */
    B.add('retainer', 'steel', rod([[rs - 0.1, zc - sg * 16], [rs - 0.1, zc + sg * t / 2]].sort(function (a, b) { return a[1] - b[1]; }), 28));
    B.add('retainer', 'steel', plate([[-kw + 0.1, rs - 2], [kw - 0.1, rs - 2], [kw - 0.1, rs + min(2, rs * 0.24)], [-kw + 0.1, rs + min(2, rs * 0.24)]], [], min(zc - sg * 10, zc + sg * (t / 2 - 0.4)), max(zc - sg * 10, zc + sg * (t / 2 - 0.4)), 0));
    B.add('retainer', 'steel', hexBolt(11 * rs / 8.5, 0, true), aim([0, 0, zc + sg * t / 2], [0, 0, sg]));
    B.into(g.inner); g.userData.teeth = z; g.userData.pitchRadius = L.Rd; return g;
  }
  function linkOutline(p, h) {
    var o = [], R = h / 2, w = 0.8, i, n = 5, a0 = 2.35;
    for (i = 0; i <= n; i++) { var a = -a0 / 1 + 2 * a0 * i / n; o.push([p / 2 + R * cos(a * 0.98) * 1, R * sin(a * 0.98)]); }
    o.push([0, R * w]);
    for (i = 0; i <= n; i++) { a = PI - a0 + 2 * a0 * i / n; o.push([-p / 2 + R * cos(a * 1), R * sin(a)]); }
    o.push([0, -R * w]);
    return convexish(o);
  }
  /* drop points that fold back near the waist */
  function convexish(o) { return o.filter(function (q, i) { return abs(q[0]) > 1.6 || i === o.length - 1 || abs(q[1]) > 0; }); }
  function chainBuild(ctx, p) {
    if (!hasChain(ctx)) return new T.Group();
    var L = layout(ctx), g = new T.Group(), S = STD[p.std] || STD[420], pitch = L.pitch, zc = L.A[2], N = L.links, r, i;
    var w1 = S.wi / 2, pt = S.pt, out = figure8(pitch, S.ph / 2, S.ph * 0.36, 4), inn = figure8(pitch, S.ph / 2 - 0.2, S.ph * 0.37, 4);
    function twin(o, z, bev) { var a = { p: [], n: [], i: [] }; [1, -1].forEach(function (s) { join(a, side_(o, s, z, z + pt, s === (zc < 0 ? -1 : 1) ? bev || 0 : 0)); }); return a; }
    /* one side plate: wall, a bevel on the face you see, both flats */
    function side_(o, s, za, zb, bev) {
      var g = { p: [], n: [], i: [] }, N = o.length, nx = [], ny = [], k, j, b; for (k = 0; k < N; k++) { var a_ = o[(k + N - 1) % N], c_ = o[(k + 1) % N], l = Math.hypot(c_[0] - a_[0], c_[1] - a_[1]); nx.push((c_[1] - a_[1]) / l); ny.push(-(c_[0] - a_[0]) / l); }
      function ringz(off, z, w, nz) { b = g.p.length / 3; o.forEach(function (q, k) { g.p.push(q[0] - nx[k] * off, q[1] - ny[k] * off, s * z); g.n.push(nx[k] * w, ny[k] * w, s * nz); }); return b; }
      function band(A, C) { for (k = 0; k < N; k++) { j = (k + 1) % N; if (s > 0) g.i.push(A + k, A + j, C + j, A + k, C + j, C + k); else g.i.push(A + k, C + j, A + j, A + k, C + k, C + j); } }
      band(ringz(0, za, 1, 0), ringz(0, zb - bev, 1, 0)); if (bev) band(ringz(0, zb - bev, 0.707, 0.707), ringz(bev, zb, 0.707, 0.707));
      [[bev, zb, 1], [0, za, -1]].forEach(function (f) { b = ringz(f[0], f[1], 0, f[2]); for (k = 1; k < N - 1; k++) if (s * f[2] > 0) g.i.push(b, b + k, b + k + 1); else g.i.push(b, b + k + 1, b + k); });
      return g;
    }
    var inner = twin(inn, w1), outer = twin(out, w1 + pt + 0.15, Q < 0.8 ? 0 : pt * 0.32), zP = w1 + 2 * pt + 0.15 + 0.7, roll = { p: [], n: [], i: [] }, pin = { p: [], n: [], i: [] };
    if (Q < 0.8) [-pitch / 2, pitch / 2].forEach(function (x) {           // phones: open rollers, and pin heads on the outer face only
      for (var k = 0; k < 6; k++) { var a0 = TAU * k / 6, a1 = TAU * (k + 1) / 6, o = roll.p.length / 3, R0 = S.rd / 2; [[a0, -w1], [a1, -w1], [a1, w1], [a0, w1]].forEach(function (q) { roll.p.push(x + R0 * cos(q[0]), R0 * sin(q[0]), q[1]); roll.n.push(cos(q[0]), sin(q[0]), 0); }); roll.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }
      var sf = zc < 0 ? -1 : 1, o1 = pin.p.length / 3, rp = S.rd * 0.26; for (k = 0; k < 6; k++) { pin.p.push(x + rp * cos(TAU * k / 6), rp * sin(TAU * k / 6), sf * zP); pin.n.push(0, 0, sf); } for (k = 1; k < 5; k++) if (sf > 0) pin.i.push(o1, o1 + k, o1 + k + 1); else pin.i.push(o1, o1 + k + 1, o1 + k);
    });
    else [-pitch / 2, pitch / 2].forEach(function (x) { tubeWall(roll, x, S.rd / 2, w1, 8);
      var sf = zc < 0 ? -1 : 1, pr_ = S.rd * 0.29, ze = w1 + 2 * pt + 0.15, k, o, n = 7;      // riveted pin ends: domed on the side you see, flat on the other
      [[pr_, ze - 0.1, 0.8, 0.6], [pr_ * 0.68, ze + 0.75, 0.3, 0.95]].forEach(function (r) { o = pin.p.length / 3; for (k = 0; k < n; k++) { var a = TAU * k / n; pin.p.push(x + r[0] * cos(a), r[0] * sin(a), sf * r[1]); pin.n.push(cos(a) * r[2], sin(a) * r[2], sf * r[3]); } });
      for (k = 0; k < n; k++) { var a_ = o - n + k, b_ = o - n + (k + 1) % n, c_ = o + (k + 1) % n, d_ = o + k; if (sf > 0) pin.i.push(a_, b_, c_, a_, c_, d_); else pin.i.push(a_, c_, b_, a_, d_, c_); if (k > 0 && k < n - 1) { if (sf > 0) pin.i.push(o, o + k, o + k + 1); else pin.i.push(o, o + k + 1, o + k); } }
      o = pin.p.length / 3; for (k = 0; k < 6; k++) { pin.p.push(x + pr_ * cos(TAU * k / 6), pr_ * sin(TAU * k / 6), -sf * (ze + 0.4)); pin.n.push(0, 0, -sf); } for (k = 1; k < 5; k++) if (sf < 0) pin.i.push(o, o + k, o + k + 1); else pin.i.push(o, o + k + 1, o + k);
    });
    function mats(off, odd) {
      var M = [], A, B_, X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(0, 0, 1);
      for (i = odd; i < N; i += 2) {
        A = L.at(i + off); B_ = L.at(i + 1 + off); X.set(B_[0] - A[0], B_[1] - A[1], 0); var l = X.length(); X.divideScalar(l); Y.set(-X.y, X.x, 0);
        M.push(new T.Matrix4().makeBasis(X.clone().multiplyScalar(l / pitch), Y, Z).setPosition((A[0] + B_[0]) / 2, (A[1] + B_[1]) / 2, zc));
      }
      return M;
    }
    var clip = { p: [], n: [], i: [] }, sg = zc < 0 ? -1 : 1, z3 = sg * (zP - 0.55);
    join(clip, plate(figure8(pitch, S.ph * 4.3 / 12, S.ph * 3.2 / 12), [], min(z3, z3 + sg * 0.9), max(z3, z3 + sg * 0.9), 0));
    var outerG = g; g = new T.Group(); outerG.add(g);
    var mi = mats(0, 0), mo = mats(0, 1), sets = [[instanced(ctx, g, 'inner', 'steel', inner, mi), 0], [instanced(ctx, g, 'rollers', 'steel', roll, mi), 0], [instanced(ctx, g, p.gold ? 'gold' : 'outer', 'steel', outer, mo), 1], [instanced(ctx, g, 'rollers', 'steel', pin, mo), 1]];
    var last = Math.floor((L.n.rear * 0.6 + 14) / 2), lk = instanced(ctx, g, 'rollers', 'steel', clip, [mo[last]]);
    /* mm = how far the chain has run; positive = rolling forward (top run moves forward) */
    g.userData.spin = false;
    g.userData.onSpin = function (mm) { var o = ((mm / pitch) % 2 + 2) % 2; var a = mats(o, 0), b = mats(o, 1); sets.forEach(function (s) { (s[1] ? b : a).forEach(function (m, k) { s[0].setMatrixAt(k, m); }); s[0].instanceMatrix.needsUpdate = true; }); lk.setMatrixAt(0, b[last]); lk.instanceMatrix.needsUpdate = true; };
    g = outerG; g.userData.chain = { links: N, linksExact: L.exact, runPitch: L.runPitch, pitchErrorPct: L.pitchError * 100, axleMoveMm: L.axleMove, published: num(sizes(ctx).chainLinks, null), rear: L.n.rear, drive: L.n.drive };
    return g;
  }
  /* open tube along Z at x, for rollers whose ends are covered */
  function tubeWall(g, x, r, w, n) { for (var k = 0, o = g.p.length / 3; k < n; k++) { var c = cos(TAU * k / n), s = sin(TAU * k / n), j = (k + 1) % n; g.p.push(x + r * c, r * s, -w, x + r * c, r * s, w); g.n.push(c, s, 0, c, s, 0); g.i.push(o + 2 * k, o + 2 * j, o + 2 * j + 1, o + 2 * k, o + 2 * j + 1, o + 2 * k + 1); } }
  /* two circles joined by a gentle waist */
  function figure8(p, R, w, m) {
    var o = [], n = sc(m || 5, 3), a = 2.05, i;
    for (i = 0; i <= n; i++) { var t = -a + 2 * a * i / n; o.push([p / 2 + R * cos(t), R * sin(t)]); }
    o.push([0, w]);
    for (i = 0; i <= n; i++) { t = PI - a + 2 * a * i / n; o.push([-p / 2 + R * cos(t), R * sin(t)]); }
    o.push([0, -w]); return o;
  }

  /* ------------------------------------------------------------------ chain guide and tensioner */
  function guideFrame(ctx) {
    var L = layout(ctx), a = L.th + L.be, bx = L.A[0] + L.Rr * cos(L.th - PI / 2 + L.be), by = L.A[1] + L.Rr * sin(L.th - PI / 2 + L.be);
    return { L: L, a: a, at: function (s, o) { return [bx + s * cos(a) - o * sin(a), by + s * sin(a) + o * cos(a)]; }, zc: L.A[2] };    // s along the lower run, o above it
  }
  function armAt(ctx, x) {
    var arm = hasArm(ctx) ? armTube(ctx) : null; if (!arm) return null;
    x = min(max(x, arm.pts[arm.pts.length - 1][0] + 0.01), arm.pts[0][0] - 0.01);
    for (var i = 0; i < arm.pts.length - 1; i++) { var a = arm.pts[i], b = arm.pts[i + 1]; if ((a[0] - x) * (b[0] - x) <= 0) { var t = (x - a[0]) / (b[0] - a[0]); return [x, a[1] + (b[1] - a[1]) * t, abs(a[2] + (b[2] - a[2]) * t)]; } }
    return null;
  }
  function guideBuild(ctx, p) {
    if (!hasChain(ctx)) return new T.Group();
    var f = guideFrame(ctx), S = f.L.n.std, g = new T.Group(), B = new Bag(ctx), len = num(p.length, 96), s0 = num(p.start, 34), M = new T.Matrix4().multiplyMatrices(move(f.at(s0, 0)[0], f.at(s0, 0)[1], f.zc), rotZ(f.a)), w = S.wi / 2 + 2 * S.pt + 2.4, sg = f.zc < 0 ? -1 : 1, h = S.ph / 2;
    /* two cheeks with windows, wear block under the chain, spacer tubes and bolts above and below it */
    var C = rounded([[0, -h - 13], [len, -h - 13], [len + 7, -h - 2], [len + 2, h + 7], [len * 0.72, h + 15], [len * 0.28, h + 15], [-2, h + 7], [-7, -h - 2]], 7, 4), win = rounded([[len * 0.2, -h + 2], [len * 0.8, -h + 2], [len * 0.76, h + 4], [len * 0.24, h + 4]], 4, 3);
    [-1, 1].forEach(function (s) { B.add('guide', p.kind || 'plastic', plate(C, [win], min(s * w, s * (w + 3.5)), max(s * w, s * (w + 3.5)), 0.8, 0.5), M); });
    B.add('block', 'plastic', plate(rounded([[1, -h - 11], [len - 1, -h - 11], [len + 4, -h - 3.6], [len - 6, -h - 0.9], [6, -h - 0.9], [-4, -h - 3.6]], 3, 3), [], -w, w, 0), M);
    [[len * 0.22, -h - 7.5], [len * 0.78, -h - 7.5], [len * 0.34, h + 10], [len * 0.66, h + 10]].forEach(function (q, k) {
      if (k > 1) B.add('bolts', 'steel', rod([[3.6, -w], [3.6, w]], 12), M.clone().multiply(move(q[0], q[1], 0)));
      B.add('bolts', 'steel', capBolt(5, 0), M.clone().multiply(aim([q[0], q[1], sg * (w + 3.5)], [0, 0, sg]))); B.add('bolts', 'steel', hexBolt(5, 0, true), M.clone().multiply(aim([q[0], q[1], -sg * (w + 3.5)], [0, 0, -sg])));
    });
    /* hanger up to the underside of the swingarm leg */
    var top = f.at(s0 + len * 0.5, h + 12), arm = armAt(ctx, top[0]);
    if (arm) {
      var yT = arm[1] - num(sizes(ctx).swingarmHeight, 42) / 2 * 0.8, zO = sg * (w + 3.5);
      B.add('guide', p.kind || 'plastic', plate(rounded([[top[0] - 17, top[1] - 3], [top[0] + 17, top[1] - 1], [top[0] + 11, yT + 2], [top[0] - 11, yT + 2]], 4, 3), [circ(top[0], (top[1] + yT) / 2, min(6, abs(yT - top[1]) * 0.22 + 1), 14)], min(f.zc + zO, f.zc + zO - sg * 3.5), max(f.zc + zO, f.zc + zO - sg * 3.5), 0.6));
      B.add('bolts', 'steel', plate(rounded([[top[0] - 13, f.zc], [top[0] + 13, f.zc], [top[0] + 13, sg * arm[2]], [top[0] - 13, sg * arm[2]]], 3, 2), [], -1.5, 1.5, 0.3), new T.Matrix4().makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, 0, 1), new T.Vector3(0, -1, 0)).setPosition(0, yT + 1, 0));
    }
    if (p.roller) rollerAdd(ctx, B, f, p);
    B.into(g); return g;
  }
  function rollerAdd(ctx, B, f, p) {
    var S = f.L.n.std, h = S.ph / 2, run = f.L.C, s = run * num(p.at, 0.5), r = num(p.rollerDia, 34) / 2, c = f.at(s, h + r + 0.4), w = S.wi / 2 + 2 * S.pt + 1.2, m = move(c[0], c[1], f.zc), sg = f.zc < 0 ? -1 : 1, arm = armAt(ctx, c[0]);
    B.add('roller', 'rubber', latheZ([[8, -w - 1], [r + 3, -w - 1], [r + 3, -w + 1.2], [r, -w + 2.6], [r, w - 2.6], [r + 3, w - 1.2], [r + 3, w + 1], [8, w + 1]], 36), m);
    B.add('bolts', 'steel', latheZ([[3.5, -w - 2], [8, -w - 2], [8, w + 2], [3.5, w + 2]], 24), m); B.add('bolts', 'steel', hexBolt(8, 2 * w + 8), m.clone().multiply(aim([0, 0, sg * (w + 6)], [0, 0, sg])));
    if (arm) { var y = arm[1] - 8, z = f.zc + sg * (w + 2.2); if (y - c[1] > 6) B.add('guide', 'alloy', plate(convex(circ(c[0], c[1], 10, 18).concat(circ(c[0] + 8, y, 9, 18))), [circ(c[0], c[1], 4.2, 12)], min(z, z + sg * 3.8), max(z, z + sg * 3.8), 0.6)); }
  }
  function rollerBuild(ctx, p) { if (!hasChain(ctx)) return new T.Group(); var f = guideFrame(ctx), g = new T.Group(), B = new Bag(ctx); rollerAdd(ctx, B, f, p); B.into(g); return g; }

  /* ------------------------------------------------------------------ registration */
  function reg(slot, fam, build) {
    BP.add(slot, fam, function (ctx, p) { var q = Q; Q = max(0.3, min(1, num(ctx.detail, ctx.light ? 0.6 : 1))); try { return build(ctx, p || {}); } finally { Q = q; } });
  }
  ['front', 'rear'].forEach(function (e) {
    reg(e + 'Tire', 'knobby', tyre(e)); reg(e + 'Tire', 'street', tyre(e));
    reg(e + 'Rim', 'dropCentre', rimBuild(e));
    reg(e + 'Spokes', 'laced', lacedSpokes(e));
    reg(e + 'Spokes', 'solid', solidCentre(e)); reg(e + 'Spokes', 'cast5', castSpokes('five')(e)); reg(e + 'Spokes', 'castTwin', castSpokes('twin')(e)); reg(e + 'Spokes', 'castTri', castSpokes('tri')(e)); reg(e + 'Spokes', 'castMesh', castSpokes('mesh')(e));
    reg(e + 'Rim', 'dish', function (ctx, p) { return rimBuild(e)(ctx, Object.assign({}, p, { dish: true })); });
    reg(e + 'Spokes', 'cast', function (ctx, p) { var n = Math.round(num(p.arms, 5)); return castSpokes(n <= 3 ? 'tri' : n >= 8 ? 'mesh' : p.split ? 'twin' : 'five')(e)(ctx, Object.assign({}, p, { arms: n })); });
    reg(e + 'Hub', 'hub', hubBuild(e)); reg(e + 'Axle', 'axle', axleBuild(e));
    reg(e + 'Disc', 'wave', discBuild('wave')(e)); reg(e + 'Disc', 'round', discBuild('round')(e)); reg(e + 'Disc', 'slotted', discBuild('slot')(e));
    reg(e + 'Caliper', 'caliper', caliperBuild(e));
  });
  reg('brakeHoses', 'hoses', hoseBuild);
  reg('rearSprocket', 'sprocket', rearSprocketBuild); reg('driveSprocket', 'sprocket', driveSprocketBuild);
  reg('chain', 'roller', chainBuild); reg('chainGuide', 'guide', guideBuild); reg('chainGuide', 'roller', rollerBuild);
  reg('rearHub', 'hubMotor', hubBuild('rear'));

  /* slot -> slots whose parameters it reads, so the viewer can rebuild the right parts */
  BP.wheelDeps = {
    frontTire: ['frontRim', 'frontSpokes'], rearTire: ['rearRim', 'rearSpokes'], frontRim: ['frontSpokes', 'frontTire', 'frontDisc', 'frontHub'], rearRim: ['rearSpokes', 'rearTire', 'rearDisc', 'rearHub'],
    frontSpokes: ['frontRim', 'frontDisc'], rearSpokes: ['rearRim', 'rearDisc'], frontHub: ['frontSpokes', 'frontDisc'], rearHub: ['rearSpokes', 'rearDisc'],
    frontAxle: ['frontDisc'], rearAxle: ['rearDisc'], frontCaliper: ['frontDisc'], rearCaliper: ['rearDisc'],
    brakeHoses: ['frontCaliper', 'rearCaliper', 'frontDisc', 'rearDisc'],
    rearSprocket: ['driveSprocket', 'chain'], driveSprocket: ['rearSprocket', 'chain'], chain: ['rearSprocket', 'driveSprocket'], chainGuide: ['rearSprocket', 'driveSprocket', 'chain']
  };
})();
