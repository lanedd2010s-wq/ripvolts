/* Front end of the Yozma IN10 builder: everything that turns with the steering.
   Positions come from ctx.geo. Cross-slot fit (bar width, riser height, clamp size) comes from ctx.paramsOf. */
(function () {
'use strict';
var T = THREE, PI = Math.PI;
/* detail of the build in hand: 1 = full. ctx.segScale (0.35 to 1) lowers round sections for phones; ctx.light = true means 0.55 */
var K = 1;
function detail(ctx) { var k = ctx.segScale || ctx.detail || (ctx.light || ctx.lite ? 0.55 : 1); return Math.max(0.35, Math.min(1, +k || 1)); }
function sg(n, lo) { return K === 1 || n <= 8 ? n : Math.max(lo || 8, Math.round(n * K)); }
function V(x, y, z) { return new T.Vector3(x, y, z || 0); }
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function basis(x, y, z, o) { var m = new T.Matrix4().makeBasis(x, y, z); if (o) m.setPosition(o); return m; }
function at(x, y, z) { return new T.Matrix4().makeTranslation(x, y, z); }
function rot(ax, deg) {
  var m = new T.Matrix4(), a = deg * PI / 180;
  return ax === 'x' ? m.makeRotationX(a) : ax === 'y' ? m.makeRotationY(a) : m.makeRotationZ(a);
}
function mul() { var m = new T.Matrix4(); for (var i = 0; i < arguments.length; i++) m.multiply(arguments[i]); return m; }
/* matrix with +Y along dir */
function along(p, dir) {
  var y = dir.clone().normalize(), h = Math.abs(y.z) < 0.9 ? V(0, 0, 1) : V(1, 0, 0);
  var x = new T.Vector3().crossVectors(y, h).normalize(), z = new T.Vector3().crossVectors(x, y);
  return basis(x, y, z, p);
}
/* polyline [[x,y,z?,r]] -> filleted points. dim 2 uses [x,y,r]. */
function fillet(pts, closed, step) {
  var out = [], n = pts.length, i;
  step = (step || 14) / K;
  for (i = 0; i < n; i++) {
    var p = pts[i], r = p.r || 0;
    if (!r || (!closed && (i === 0 || i === n - 1))) { out.push(p.v.clone()); continue; }
    var a = pts[(i - 1 + n) % n].v, b = pts[(i + 1) % n].v;
    var d1 = a.clone().sub(p.v), d2 = b.clone().sub(p.v), l1 = d1.length(), l2 = d2.length();
    d1.normalize(); d2.normalize();
    var ang = Math.acos(clamp(d1.dot(d2), -1, 1));
    if (ang > PI - 0.01) { out.push(p.v.clone()); continue; }
    var tl = Math.min(r / Math.tan(ang / 2), l1 * 0.49, l2 * 0.49), rr = tl * Math.tan(ang / 2);
    var bis = d1.clone().add(d2).normalize(), c = p.v.clone().addScaledVector(bis, rr / Math.sin(ang / 2));
    var s = p.v.clone().addScaledVector(d1, tl).sub(c), e = p.v.clone().addScaledVector(d2, tl).sub(c);
    var sw = PI - ang, k = Math.max(2, Math.ceil(sw * 180 / PI / step));
    for (var j = 0; j <= k; j++) {
      var t = j / k, A = Math.sin((1 - t) * sw) / Math.sin(sw), C = Math.sin(t * sw) / Math.sin(sw);
      out.push(c.clone().addScaledVector(s, A).addScaledVector(e, C));
    }
  }
  return out;
}
function rp(list, step) { return fillet(list.map(function (p) { return { v: V(p[0], p[1], 0), r: p[2] || 0 }; }), true, step || 18); }
function rrect(w, h, r, step) { return rp([[-w / 2, -h / 2, r], [w / 2, -h / 2, r], [w / 2, h / 2, r], [-w / 2, h / 2, r]], step); }
function path3(list, step) { return fillet(list.map(function (p) { return { v: V(p[0], p[1], p[2]), r: p[3] || 0 }; }), false, step); }
function polyAt(pts, t) { /* pts [[a,b,..]] evenly by index */
  var f = clamp(t, 0, 1) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i;
  return pts[i].map(function (v, j) { return lerp(v, pts[i + 1][j], k); });
}
/* Catmull-Rom through control points, index parameter */
function crAt(pts, t) {
  var n = pts.length - 1, f = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
  var a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n, i + 2)];
  return b.map(function (_, j) {
    return 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k);
  });
}

/* ---------- mesh builder: merges everything of one zone + material kind ---------- */
function Bld(ctx) { this.ctx = ctx; this.b = {}; this.m = new T.Matrix4(); }
Bld.prototype.at = function (m, fn) { var o = this.m; this.m = mul(o, m); fn(this); this.m = o; return this; };
Bld.prototype.tri = function (P, zone, kind, M, crease) { /* P flat positions, 9 per triangle */
  var m = M ? mul(this.m, M) : this.m, flip = m.determinant() < 0, n = P.length / 9, i, j, v = V(0, 0, 0);
  var pos = [], fn = [], a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0);
  for (i = 0; i < n; i++) {
    var q = [];
    for (j = 0; j < 3; j++) { v.set(P[i * 9 + j * 3], P[i * 9 + j * 3 + 1], P[i * 9 + j * 3 + 2]).applyMatrix4(m); q.push([v.x, v.y, v.z]); }
    if (flip) { var s = q[1]; q[1] = q[2]; q[2] = s; }
    a.fromArray(q[0]); b.fromArray(q[1]).sub(a); c.fromArray(q[2]).sub(a); b.cross(c);
    var L = b.length(); if (L < 1e-5) continue;
    pos.push(q[0], q[1], q[2]); fn.push([b.x / L, b.y / L, b.z / L, L]);
  }
  var map = new Map(), cs = Math.cos((crease === undefined ? 38 : crease) * PI / 180), key;
  for (i = 0; i < pos.length; i++) {
    key = Math.round(pos[i][0] * 50) + ',' + Math.round(pos[i][1] * 50) + ',' + Math.round(pos[i][2] * 50);
    pos[i].k = key; var l = map.get(key); if (!l) map.set(key, l = []); l.push((i / 3) | 0);
  }
  var k = zone + '|' + kind, o = this.b[k] || (this.b[k] = { p: [], n: [], zone: zone, kind: kind });
  for (i = 0; i < pos.length; i++) {
    var f = fn[(i / 3) | 0], x = 0, y = 0, z = 0; l = map.get(pos[i].k);
    for (j = 0; j < l.length; j++) { var g = fn[l[j]]; if (g[0] * f[0] + g[1] * f[1] + g[2] * f[2] >= cs) { x += g[0] * g[3]; y += g[1] * g[3]; z += g[2] * g[3]; } }
    var d = Math.hypot(x, y, z) || 1;
    o.p.push(pos[i][0], pos[i][1], pos[i][2]); o.n.push(x / d, y / d, z / d);
  }
  return this;
};
Bld.prototype.geom = function (g, zone, kind, M, crease) {
  var h = g.index ? g.toNonIndexed() : g; return this.tri(h.attributes.position.array, zone, kind, M, crease);
};
Bld.prototype.grid = function (G, zone, kind, M, crease) { /* G[i][j] Vector3 */
  var P = [], i, j;
  for (i = 0; i < G.length - 1; i++) for (j = 0; j < G[i].length - 1; j++) {
    var a = G[i][j], b = G[i + 1][j], c = G[i + 1][j + 1], d = G[i][j + 1];
    P.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z);
  }
  return this.tri(P, zone, kind, M, crease);
};
/* surface of revolution. prof [[radius, along]], p start, dir axis; hf optional radius offset (theta, along) */
Bld.prototype.rev = function (p, dir, prof, zone, kind, seg, crease, hf) {
  seg = seg || 24; if (!hf) seg = sg(seg); var G = [], i, j;
  for (i = 0; i < prof.length; i++) {
    var row = [];
    for (j = 0; j <= seg; j++) {
      var th = (j % seg) / seg * 2 * PI, r = prof[i][0] + (hf && prof[i][0] ? hf(j % seg, i, th) : 0);
      row.push(V(Math.cos(th) * r, prof[i][1], Math.sin(th) * r));
    }
    G.push(row);
  }
  /* outward faces when profile runs along +axis */
  return this.grid(G, zone, kind, along(p, dir), crease);
};
Bld.prototype.cyl = function (a, b, r, zone, kind, seg, ch) { /* capped, chamfered */
  var d = b.clone().sub(a), L = d.length(); ch = ch === undefined ? Math.min(1, r * 0.15) : ch;
  return this.rev(a, d, [[0, 0], [r - ch, 0], [r, ch], [r, L - ch], [r - ch, L], [0, L]], zone, kind, seg);
};
Bld.prototype.ring = function (a, dir, ri, ro, w, zone, kind, seg, ch) {
  ch = ch === undefined ? 0.8 : ch;
  return this.rev(a, dir, [[ri, w], [ri, 0], [ro - ch, 0], [ro, ch], [ro, w - ch], [ro - ch, w], [ri, w]], zone, kind, seg);
};
/* sweep along points; r number or fn(t)->r or [w,h]; up fixes the section */
Bld.prototype.tube = function (pts, r, zone, kind, seg, up, pw) {
  seg = sg(seg || 14, 6); var G = [], n = pts.length, i, j, len = [0], nrm = null;
  for (i = 1; i < n; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
  for (i = 0; i < n; i++) {
    var t = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
    if (up) nrm = up.clone().addScaledVector(t, -up.dot(t)).normalize();
    else if (!nrm) { nrm = Math.abs(t.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0); nrm.addScaledVector(t, -nrm.dot(t)).normalize(); }
    else nrm.addScaledVector(t, -nrm.dot(t)).normalize();
    var bi = new T.Vector3().crossVectors(t, nrm), q = typeof r === 'function' ? r(len[i] / len[n - 1]) : r;
    var w = q.length ? q[0] : q, h = q.length ? q[1] : q, row = [];
    for (j = 0; j <= seg; j++) {
      var th = (j % seg) / seg * 2 * PI, c = Math.cos(th), s = Math.sin(th), e = pw || 1;
      c = Math.sign(c) * Math.pow(Math.abs(c), e); s = Math.sign(s) * Math.pow(Math.abs(s), e);
      row.push(pts[i].clone().addScaledVector(nrm, c * h).addScaledVector(bi, s * w));
    }
    G.push(row);
  }
  function cap(row) { var c = V(0, 0, 0); for (var k = 0; k < seg; k++) c.add(row[k]); c.multiplyScalar(1 / seg); return row.map(function () { return c; }); }
  G.unshift(cap(G[0])); G.push(cap(G[G.length - 1]));
  /* orientation: rows advance along t, columns run nrm -> bi, so faces point outward when reversed */
  G.forEach(function (row) { row.reverse(); });
  return this.grid(G, zone, kind);
};
/* extruded outline (local XY), centred on local Z */
Bld.prototype.ext = function (outline, depth, bevel, zone, kind, M, holes, crease) {
  var sh = new T.Shape(outline.map(function (p) { return new T.Vector2(p.x, p.y); }));
  (holes || []).forEach(function (h) {
    var q = [];
    if (h.length === 3 && typeof h[0] === 'number') { var hn = sg(24, 10); for (var i = 0; i < hn; i++) q.push(new T.Vector2(h[0] + h[2] * Math.cos(-i / hn * 2 * PI), h[1] + h[2] * Math.sin(-i / hn * 2 * PI))); }
    else q = h.map(function (p) { return new T.Vector2(p.x, p.y); });
    sh.holes.push(new T.Path(q));
  });
  bevel = bevel || 0;
  var g = new T.ExtrudeGeometry(sh, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: bevel > 2.5 ? 2 : 1, curveSegments: 1, steps: 1 });
  g.translate(0, 0, -(depth - 2 * bevel) / 2);
  return this.geom(g, zone, kind, M, crease === undefined ? 32 : crease);
};
Bld.prototype.box = function (w, h, d, r, zone, kind, M, bevel) {
  return this.ext(rrect(w, h, Math.min(r, w / 2 - 0.01, h / 2 - 0.01), 22), d, bevel === undefined ? Math.min(1.5, d * 0.2) : bevel, zone, kind, M);
};
/* plain small block, 12 triangles: readout segments and moulded ribs */
Bld.prototype.cube = function (w, h, d, zone, kind, M) { return this.geom(new T.BoxGeometry(w, h, d), zone, kind, M, 20); };
/* socket or hex head, seated at p, head standing along dir */
Bld.prototype.bolt = function (p, dir, d, hex, zone) {
  zone = zone || 'hardware';
  if (hex) {
    this.rev(p, dir, [[d * 1.14, 0], [d * 1.14, d * 0.1], [d * 0.84, d * 0.26], [0, d * 0.26]], zone, 'steel', 14, 25);
    return this.rev(p.clone().addScaledVector(dir.clone().normalize(), d * 0.16), dir, [[d * 0.88, 0], [d * 0.88, d * 0.5], [d * 0.74, d * 0.62], [0, d * 0.62]], zone, 'steel', 6, 20);
  }
  var h = d * 0.6;
  this.rev(p, dir, [[d * 0.82, -0.3], [d * 0.82, h - d * 0.14], [d * 0.7, h], [d * 0.45, h]], zone, 'steel', 14, 25);
  return this.rev(p, dir, [[d * 0.47, h + 0.01], [d * 0.42, h * 0.98], [d * 0.42, d * 0.16], [0, d * 0.16]], zone, 'steel', 6, 20);
};
/* sheet with thickness. f(u,v)->Vector3 outer face, th mm, inward side chosen by sign */
Bld.prototype.shell = function (f, nu, nv, th, zone, kind, M, inner, cr) {
  if (K < 1) { nu = nu > 4 ? Math.max(4, Math.round(nu * K)) : nu; if (cr === 20) nv = nv === 24 && K < 0.75 ? 12 : nv; else nv = nv > 6 ? Math.max(6, 2 * Math.round(nv * K / 2)) : nv; }
  var O = [], I = [], i, j, e = 1e-3;
  for (i = 0; i <= nu; i++) {
    var ro = [], ri = [];
    for (j = 0; j <= nv; j++) {
      var u = i / nu, v = j / nv, p = f(u, v);
      var du = f(Math.min(1, u + e), v).sub(f(Math.max(0, u - e), v)), dv = f(u, Math.min(1, v + e)).sub(f(u, Math.max(0, v - e)));
      var n = du.cross(dv).normalize();
      ro.push(p); ri.push(p.clone().addScaledVector(n, -(typeof th === 'function' ? th(u) : th)));
    }
    O.push(ro); I.push(ri);
  }
  cr = cr || 50; this.grid(O, zone, kind, M, cr);
  this.grid(I.map(function (r) { return r.slice().reverse(); }), inner || zone, kind, M, cr);
  var self = this;
  function rim(a, b) { self.grid([a, b], zone, kind, M, 40); }
  rim(I[0], O[0]); rim(O[nu], I[nu]);
  rim(O.map(function (r) { return r[0]; }), I.map(function (r) { return r[0]; }));
  rim(I.map(function (r) { return r[nv]; }), O.map(function (r) { return r[nv]; }));
  return this;
};
Bld.prototype.done = function () {
  var g = new T.Group(), k, i;
  for (k in this.b) {
    var o = this.b[k], geo = new T.BufferGeometry(), uv = [];
    for (i = 0; i < o.p.length; i += 3) {
      var ax = Math.abs(o.n[i]), ay = Math.abs(o.n[i + 1]), az = Math.abs(o.n[i + 2]), s = 0.01;
      if (az >= ax && az >= ay) uv.push(o.p[i] * s, o.p[i + 1] * s); else if (ay >= ax) uv.push(o.p[i] * s, o.p[i + 2] * s); else uv.push(o.p[i + 2] * s, o.p[i + 1] * s);
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(o.p, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    var m = new T.Mesh(geo, this.ctx.mat(o.zone, o.kind));
    m.userData.zone = o.zone; m.castShadow = true; m.receiveShadow = true; m.name = o.zone + ':' + o.kind;
    g.add(m);
  }
  return g;
};
var MIRROR = new T.Matrix4().makeScale(1, 1, -1);
function both(b, fn) { fn(b, 1); b.at(MIRROR, function () { fn(b, -1); }); }

/* ---------- shared layout ---------- */
function frameOf(geo) {
  var p = geo.points, s = geo.sizes, H0 = V(p.headBottom[0], p.headBottom[1], 0), H1 = V(p.headTop[0], p.headTop[1], 0);
  var u = H1.clone().sub(H0), L = u.length(); u.normalize();
  var f = V(u.y, -u.x, 0), M = basis(f, u, V(0, 0, 1), H0);
  function loc(q) { var d = V(q[0], q[1], 0).sub(H0); return V(d.dot(f), d.dot(u), q[2] || 0); }
  var ax = loc(p.frontAxle), off = s.steerToForkOffset === undefined ? 36 : s.steerToForkOffset, R = (s.forkTubeDia || 42) / 2;
  var F = {
    H0: H0, u: u, f: f, L: L, M: M, loc: loc, axle: ax, off: off, half: (s.forkSpacing || 176) / 2, R: R,
    lowTop: -12, lowH: 26, upBot: L + 8, upH: 20, bar: loc(p.barClamp || [H1.x, H1.y + 75, 0]), disc: s.discFrontZ > 0 ? 1 : -1
  };
  F.upTop = F.upBot + F.upH;
  /* tubes always reach through the upper clamp; bars always clear it */
  F.top = Math.max(((s.forkTopY || (H1.y + 45)) - H0.y - off * f.y) / u.y, F.upTop + 2);
  var leg = F.lowTop - F.lowH - ax.y;
  F.outerBottom = s.forkOuterBottomY ? clamp((s.forkOuterBottomY - H0.y - off * f.y) / u.y, ax.y + 60, F.lowTop - F.lowH - 60) : ax.y + leg * 0.49;
  F.bar.y = Math.max(F.bar.y, F.upTop + 20);
  return F;
}
var STOCK = {
  handlebar: { width: 720, rise: 50, up: 6, pullIn: 21, pull: 46, clampDia: 22.2, dia: 22.2, crossbar: false, pad: false },
  risers: { extra: 0 }, grips: { len: 125 }, throttle: { type: 'twist' }, fork: { outerDia: 42, stanchionDia: 32 }, tripleClamps: {}
};
function P(ctx, slot) {
  var q = ctx.paramsOf ? ctx.paramsOf(slot) : null, o = {}, k, g = ctx.geo.sizes;
  for (k in STOCK[slot]) o[k] = STOCK[slot][k];
  if (slot === 'handlebar') {
    o.width = g.barWidth || o.width; o.clampDia = g.barDia || o.clampDia; o.dia = Math.min(o.clampDia, 22.2);
    var pt = ctx.geo.points; if (pt.gripInnerR && pt.gripTipR) { var F = frameOf(ctx.geo), a = F.loc(pt.gripInnerR), t = F.loc(pt.gripTipR); o.rise = a.y - F.bar.y; o.up = t.y - a.y; o.pullIn = F.bar.x - a.x; o.pull = F.bar.x - t.x; }
  }
  if (slot === 'grips') o.len = g.gripLen || o.len;
  if (slot === 'fork') { o.outerDia = g.forkTubeDia || o.outerDia; o.stanchionDia = g.forkStanchionDia || Math.round(o.outerDia * 0.76); }
  for (k in (q || {})) if (q[k] !== null && q[k] !== undefined) o[k] = q[k];
  return o;
}
function own(params, ctx, slot) { var o = P({ geo: ctx.geo }, slot), k; for (k in (params || {})) if (params[k] !== null && params[k] !== undefined) o[k] = params[k]; return o; }
/* the bar line, in fork-frame coordinates (x forward of steering axis, y up it, z right) */
function barLine(ctx, h) {
  var F = frameOf(ctx.geo); h = h || P(ctx, 'handlebar'); var r = P(ctx, 'risers');
  var y0 = F.bar.y + (r.extra || 0), x0 = F.bar.x + (r.forward || 0), W = h.width / 2;
  var z2 = 66 + Math.max(62, h.rise * 0.82);
  var zi = Math.max(z2 + 60, W - 118), pts = path3([[x0, y0, 0], [x0, y0, 62, 48], [x0 - h.pullIn * 0.35, y0 + h.rise * 0.94, z2, 62], [x0 - h.pullIn, y0 + h.rise, zi, 200], [x0 - h.pull, y0 + h.rise + h.up, W]], 7);
  function pos(z) {
    for (var i = 1; i < pts.length - 1; i++) if (pts[i].z >= z) break;
    var a = pts[i - 1], b = pts[i], k = (z - a.z) / ((b.z - a.z) || 1);
    return { p: a.clone().lerp(b, k), t: b.clone().sub(a).normalize() };
  }
  var gl = P(ctx, 'grips').len || 125, tw = 27;
  return { F: F, h: h, pts: pts, W: W, pos: pos, x0: x0, y0: y0, gripIn: W - gl - 1, gripLen: gl, thr: W - gl - 3 - tw / 2, lever: W - gl - 3 - tw - 12, r: h.dia / 2 };
}
/* local frame on the right-hand bar: x forward (nosed down by tilt), y up, z outward */
function barFrame(BL, z, tilt) {
  var q = BL.pos(z), F = BL.F, a = q.t, ang = (tilt || 0) * PI / 180;
  var d = V(Math.cos(ang), -Math.sin(ang), 0), e = V(d.dot(F.f), d.dot(F.u), 0);
  e.addScaledVector(a, -e.dot(a)).normalize();
  return basis(e, new T.Vector3().crossVectors(a, e), a, q.p);
}
/* how far the lever noses down, from the measured grip and lever tips */
function leverTilt(ctx) { var P0 = ctx.geo.points, g = P0.gripTipR, l = P0.leverTipR; return g && l ? clamp(Math.atan2(g[1] - l[1], l[0] - g[0]) * 180 / PI, 2, 24) : 10; }
var MCX = 35; /* master cylinder, ahead of the bar */
var FR = {}; /* families, filled below */
function add(slot, fam, fn) {
  FR[slot + '.' + fam] = fn;
  BikeParts.add(slot, fam, function (ctx, params) { K = detail(ctx); try { var b = new Bld(ctx); fn(b, ctx, params || {}); return b.done(); } finally { K = 1; } });
}
window.BikeFront = {
  frameOf: frameOf, barLine: barLine, families: FR,
  /* where hoses and wires can start, bike coordinates */
  anchors: function (ctx) {
    var BL = barLine(ctx), F = BL.F, m = mul(F.M, barFrame(BL, BL.lever, leverTilt(ctx))), q = V(MCX, 1, -58).applyMatrix4(m), d = V(0, 0, -1).transformDirection(m);
    /* way points for the front hose that clear the lamp bracket, the plate and both clamps: lever -> ahead of the bar -> outside the left leg */
    var hz = F.half, dR = F.R - 21, o = F.off, sd = F.disc, fh = sd < 0
      ? [[o + 26 + dR, F.bar.y - 8, hz + 8], [o + 40 + dR, F.upTop + 17, 52], [o + 41 + dR, F.upTop + 16, -48], [o + 38 + dR, F.upTop + 10, -(hz + 14 + dR)], [o + 22 + dR, F.upTop - 2, -(hz + 34 + dR)], [o + 6, F.upBot - 4, -(hz + 38 + dR)]]
      : [[o + 26 + dR, F.bar.y - 8, hz + 26 + dR], [o + 24 + dR, F.upTop - 2, hz + 34 + dR], [o + 6, F.upBot - 4, hz + 38 + dR]];
    fh = fh.concat([[o + 2, F.L * 0.5, sd * (hz + 33 + dR)], [o + 2, F.lowTop - 13, sd * (hz + 37 + dR)], [o + 7, F.lowTop - 80, sd * (hz + 28 + dR)], [o + 2, F.outerBottom - 14, sd * (hz + 35 + dR)]])
      .map(function (w) { var v = V(w[0], w[1], w[2]).applyMatrix4(F.M); return [v.x, v.y, v.z]; });
    return { frontHose: fh, brakeR: [q.x, q.y, q.z], brakeRDir: [d.x, d.y, d.z], brakeL: [q.x, q.y, -q.z], brakeLDir: [d.x, d.y, -d.z], forkSpacing: F.half * 2 };
  }
};
/* ================= FORK ================= */
function discDia(ctx) { var d = (ctx.paramsOf && ctx.paramsOf('frontDisc')) || {}; return d.dia || d.size || d.mm || (ctx.geo.sizes.discFront === undefined ? 180 : ctx.geo.sizes.discFront); }
function forkGuard(b, F, o, sp, side) { /* curved shield in front of and outside the stanchion */
  /* slim moulding: flat facets with clean creases, a slanted top edge and a cut-away heel that shows the casting */
  var top = F.outerBottom - 12, bot = F.axle.y + 32, R = Math.max(o.stanchionDia / 2 + 9.5, o.outerDia / 2 + 5.4);
  function sec(v) { var d = lerp(side === F.disc && o.disc ? -10 : -62, 80, clamp(v, 0, 1)), a = d * PI / 180, r = 1 + 0.05 * Math.cos(2 * (a - 0.9)) + 0.07 * Math.max(0, 1 - Math.abs(d - 11) / 40); return [Math.cos(a) * r, Math.sin(a) * r]; }
  function f(u, v, lift) {
    var y0 = bot + 34 * Math.pow(clamp((v - 0.72) / 0.28, 0, 1), 1.4) * 0.6 + 16 * Math.pow(clamp((0.3 - v) / 0.3, 0, 1), 1.4), y1 = top - 30 * Math.pow(clamp((0.55 - v) / 0.55, 0, 1), 1.3) - 9 * Math.pow(clamp((v - 0.75) / 0.25, 0, 1), 2);
    var y = lerp(y0, y1, u), t = (y - bot) / (top - bot), r = R * (1 + 0.10 * Math.pow(1 - t, 2.2)) + (lift || 0), q = sec(v);
    return V(q[0] * r + 1 + 3 * Math.pow(1 - t, 2), y, q[1] * r);
  }
  function va(d) { var a = side === F.disc && o.disc ? -10 : -62; return (d - a) / (80 - a); }
  b.at(at(F.off, 0, sp), function () {
    b.shell(function (u, v) { return f(u, v); }, 9, 12, 2.4, 'guard', 'plastic', null, null, 32);
    /* raised panel on the outer facet, and the fixing screws at the foot */
    b.shell(function (u, v) { return f(lerp(0.2, 0.84, u) + (v - 0.5) * 0.05, lerp(va(24), va(62), v), 0.9); }, 4, 3, 1.3, o.decal ? 'decal' : 'guardInsert', 'plastic', null, null, 32);
    [[va(48), 0.045], [va(48), 0.115], [va(8), 0.06]].forEach(function (q) {
      var p = f(q[1], q[0]), d = f(q[1], q[0], 1).sub(p).normalize(); d.y = 0; d.normalize();
      b.bolt(p.clone().addScaledVector(d, -0.2), d, 4.6);
      b.cyl(V(1, p.y, 0).addScaledVector(d, o.stanchionDia / 2 + 1), p.clone().addScaledVector(d, -2), 4.5, 'lower', 'alloy', 8);
    });
  });
}
function axleLug(b, F, o, r0, topY, disc) { /* r0 stanchion/slider radius, disc: carries the caliper */
  var y0 = F.axle.y, fx = F.axle.x - F.off, zw = 26;
  /* collar round the tube, then a forged foot running forward to the axle boss */
  var gp = Math.min(6, F.half - (b.ctx.geo.sizes.frontTireW || 60) / 2 - 3 - r0); gp = Math.max(1, gp); /* fat tyres leave little room */
  b.rev(V(0, y0 + 14, 0), V(0, 1, 0), [[0, 0], [r0 + Math.min(2, gp), 0], [r0 + gp, 5], [r0 + gp, topY - y0 - 26], [r0 + gp * 0.75, topY - y0 - 20], [r0 + gp * 0.75, topY - y0 - 16], [r0, topY - y0 - 14]], 'lower', 'alloy', 26);
  var foot = rp([[-r0 - 4, y0 + 40, 8], [-r0 - 3, y0 + 8, 14], [fx - 18, y0 - 19, 15], [fx + 19, y0 - 19, 16], [fx + 20, y0 + 12, 12], [r0 + 4, y0 + 40, 8]], 16);
  b.ext(foot, zw - 5, 2.2, 'lower', 'alloy', null, [[fx, y0, 8.2]]);
  /* thicker boss round the axle, blended into the foot by a web */
  b.ext(rp([[-r0 + 2, y0 + 30, 7], [fx - 15, y0 - 15, 13], [fx + 15.5, y0 - 15.5, 13], [fx + 16, y0 + 9, 10], [r0 - 4, y0 + 34, 7]], 16), zw, 1.4, 'lower', 'alloy', null, [[fx, y0, 8.2]]);
  b.ring(V(fx, y0, zw / 2 - 0.5), V(0, 0, 1), 8.2, 15, 4.5, 'lower', 'alloy', 24);
  b.ring(V(fx, y0, -zw / 2 + 0.5), V(0, 0, -1), 8.2, 14, 4.5, 'lower', 'alloy', 24);
  /* split line and pinch bolts under the boss */
  b.box(2, 15, zw + 0.5, 0.4, 'seals', 'black', at(fx, y0 - 13, 0), 0.1);
  [-5.6, 5.6].forEach(function (z) { b.cyl(V(fx + 10, y0 - 10.4, z), V(fx + 20.4, y0 - 10.4, z), 5.2, 'lower', 'alloy', 14, 0.7); b.bolt(V(fx + 20, y0 - 10.4, z), V(1, 0, 0), 4.6); });
  if (disc) { /* two bosses on the inner face: the caliper bracket bolts to them */
    var c = F.loc(b.ctx.geo.points.forkLowerClamp), dx = c.x - F.axle.x, dy = c.y - F.axle.y, dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
    /* cast web that ties both bosses to the tube */
    var qa = [fx + dx * 34, y0 + dy * 34], qb = [fx + dx * (disc / 2 + 12), y0 + dy * (disc / 2 + 12)], xl = r0 * 0.35;
    b.ext(rp([[xl, qa[1] - 4, 2], [qa[0] + 4, qa[1] - 11, 9], [qa[0] + 12, qa[1] + 4, 9], [(qa[0] + qb[0]) / 2 + 5, (qa[1] + qb[1]) / 2, 30], [qb[0] + 12, qb[1] - 6, 9], [qb[0] + 5, qb[1] + 11, 9], [xl, qb[1] + 26, 2]], 18), 11, 1.6, 'lower', 'alloy', at(0, 0, -7.6));
    [34, disc / 2 + 12].forEach(function (t) {
      var x = fx + dx * t, y = y0 + dy * t;
      b.rev(V(x, y, -17), V(0, 0, 1), [[3.4, 0], [8.6, 0], [9.4, 0.8], [9.8, 6]], 'lower', 'alloy', 22);
      b.rev(V(x, y, -17), V(0, 0, 1), [[0, 9], [3.4, 9], [3.4, 0]].reverse(), 'seals', 'black', 12);
    });
  }
}
function forkCap(b, F, o, adj) {
  var t = F.top, r = o.outerDia / 2;
  b.at(at(0, t, 0), function () {
    b.rev(V(0, 0, 0), V(0, 1, 0), [[r - 1.6, -2], [r - 1.6, 1.6], [r - 2.4, 2.4], [r - 3.6, 2.4], [r - 4, 1.8], [r - 5, 1.8]], 'caps', 'alloy', 28);
    b.rev(V(0, 0, 0), V(0, 1, 0), [[r - 5.4, 1.6], [r - 5.4, 6.6], [r - 6.6, 7.8], [r * 0.4, 7.8], [r * 0.4 - 0.8, 6.8], [0, 6.8]], 'caps', 'alloy', 6, 20);
    if (adj) {
      b.rev(V(0, 7.6, 0), V(0, 1, 0), [[7, 0], [7, 6], [6, 7], [0, 7]], 'adjusters', 'alloy', 40, 30, function (j) { return j % 2 ? -0.6 : 0; });
      b.box(9, 1.1, 1.6, 0.3, 'seals', 'black', mul(at(0, 14.4, 0), rot('x', 90)), 0.1);
    } else { b.rev(V(0, 6.8, 0), V(0, 1, 0), [[r * 0.3, 0], [r * 0.3, 1.4], [r * 0.24, 2], [0, 2]], 'adjusters', 'alloy', 18); b.box(r * 0.42, 1, 1.4, 0.2, 'seals', 'black', mul(at(0, 8.7, 0), rot('x', 90)), 0.05); }
  });
}
function usdLeg(b, F, o, side, mirrored) {
  var R = o.outerDia / 2, r = o.stanchionDia / 2, top = F.top, bot = F.outerBottom, lowClampBot = F.lowTop - F.lowH;
  b.at(at(F.off, 0, F.half), function () {
    /* outer tube: straight through the clamps, a step below the lower clamp, a flared seal head */
    b.rev(V(0, bot, 0), V(0, 1, 0), [[r + 1.5, 0], [R - 1, 0], [R + 2.4, 2.5], [R + 2.4, 24], [R + 1, 27], [R + 0.2, 34], [R - 0.8, 60], [R - 0.8, lowClampBot - bot - 26], [R, lowClampBot - bot - 16], [R, top - bot - 2], [R - 1.4, top - bot], [R - 5, top - bot]], 'outer', 'alloy', 28);
    if (o.rings) [36, 41, 46].forEach(function (y) { b.ring(V(0, bot + y, 0), V(0, 1, 0), R - 2, R + 0.9, 2, 'outer', 'alloy', 32, 0.4); });
    /* wiper seal */
    b.rev(V(0, bot - 7, 0), V(0, 1, 0), [[r, 0], [r + 1.2, 0], [r + 3.4, 2.4], [R - 1.8, 4], [R - 1.8, 7.5], [r, 7.5]], 'seals', 'rubber', 22);
    b.ring(V(0, bot - 5, 0), V(0, 1, 0), r + 1, r + 3.6, 1.4, 'hardware', 'steel', 24, 0.3);
    b.cyl(V(0, F.axle.y + 40, 0), V(0, bot + 10, 0), r, 'stanchion', 'steel', 26);
    forkCap(b, F, o, o.adjusters);
    axleLug(b, F, o, r, F.axle.y + (o.disc && side === F.disc ? o.disc / 2 + 50 : 84), side === F.disc ? o.disc : 0);
  });
}
add('fork', 'usd', function (b, ctx, q) {
  var F = frameOf(ctx.geo), o = own(q, ctx, 'fork'); if (o.guards === undefined) o.guards = 'both';
  o.disc = discDia(ctx);
  b.at(F.M, function () {
    both(b, function (b, s) {
      usdLeg(b, F, o, s);
      if (o.guards === 'both' || (o.guards === 'left' && s < 0) || (o.guards === 'right' && s > 0)) forkGuard(b, F, o, F.half, s);
    });
  });
});
add('fork', 'conventional', function (b, ctx, q) {
  var F = frameOf(ctx.geo), o = own(q, ctx, 'fork'), r = o.stanchionDia / 2, R = r + 6.5, top = F.top, clampBot = F.lowTop - F.lowH, sl = F.axle.y + (o.sliderLen || (clampBot - F.axle.y) * 0.524); o.disc = discDia(ctx);
  b.at(F.M, function () {
    both(b, function (b, s) {
      b.at(at(F.off, 0, F.half), function () {
        b.cyl(V(0, sl - 40, 0), V(0, top, 0), r, 'stanchion', 'steel', 30);
        /* sleeves fill the clamp bores */
        if (F.R > r + 0.6) [[clampBot, F.lowH], [F.upBot, F.upH]].forEach(function (c) { b.ring(V(0, c[0] + 0.4, 0), V(0, 1, 0), r, F.R - 0.1, c[1] - 0.8, 'lower', 'alloy', 28, 0.4); });
        b.rev(V(0, F.axle.y + 40, 0), V(0, 1, 0), [[r + 3, 0], [R - 1, 14], [R, 40], [R, sl - F.axle.y - 78], [R + 2.6, sl - F.axle.y - 72], [R + 2.6, sl - F.axle.y - 42], [R + 1.4, sl - F.axle.y - 40], [r + 1, sl - F.axle.y - 40]], 'lower', 'alloy', 30);
        b.rev(V(0, sl, 0), V(0, 1, 0), [[R, 0], [R + 1.4, 1], [R + 1.4, 5], [r + 3, 9], [r + 1.4, 13], [r, 13]], 'seals', 'rubber', 28);
        var cap = { outerDia: o.stanchionDia + 1 }; forkCap(b, F, cap, o.adjusters);
        axleLug(b, F, o, r + 2, F.axle.y + 74, s === F.disc ? o.disc : 0);
        if (o.boots) {
          var n = 11, y0 = sl + 8, y1 = clampBot - 6, pr = [[r + 1, 0], [R + 3, 0], [R + 3, 7]];
          for (var i = 0; i < n; i++) { var y = 7 + (y1 - y0 - 12) * i / n, h = (y1 - y0 - 12) / n; pr.push([R + 6 - i * 0.25, y + h * 0.35], [R + 6 - i * 0.25, y + h * 0.6], [r + 4, y + h]); }
          pr.push([r + 5, y1 - y0], [r, y1 - y0]);
          b.rev(V(0, y0, 0), V(0, 1, 0), pr, 'boots', 'rubber', 28, 30);
        }
      });
    });
    if (o.brace) { /* arch over the tyre, between the sliders */
      var ty = F.axle.y + (o.sliderLen || (clampBot - F.axle.y) * 0.524) - 62;
      b.tube(path3([[F.off + 18, ty - 20, -F.half + 4, 0], [F.off + 24, ty + 20, -F.half + 10, 34], [F.off + 24, ty + 20, F.half - 10, 34], [F.off + 18, ty - 20, F.half - 4, 0]]), [11, 6], 'lower', 'alloy', 12, V(1, 0, 0), 0.6);
    }
  });
});

/* plain tubes with no travel, and big round caps at the axle: drag and mini bikes */
add('fork', 'rigid', function (b, ctx, q) {
  var F = frameOf(ctx.geo), o = own(q, ctx, 'fork'), r = F.R; o.disc = discDia(ctx);
  b.at(F.M, function () { both(b, function (b, s) { b.at(at(F.off, 0, F.half), function () {
    var y0 = F.axle.y, fx = F.axle.x - F.off, cr = o.cap || 30, hasDisc = s === F.disc && o.disc;
    b.rev(V(0, y0 + 16, 0), V(0, 1, 0), [[0, 0], [r - 1, 0], [r, 1], [r, F.top - y0 - 17.5], [r - 1.5, F.top - y0 - 16], [0, F.top - y0 - 16]], 'outer', 'alloy', 30);
    b.rev(V(0, F.top - 0.5, 0), V(0, 1, 0), [[r + 0.6, 0], [r + 0.6, 3], [r - 1, 4.6], [0, 5]], 'caps', 'alloy', 28);
    axleLug(b, F, o, r, y0 + (hasDisc ? o.disc / 2 + 46 : 62), hasDisc ? o.disc : 0);
    b.rev(V(fx, y0, 12.5), V(0, 0, 1), [[8.2, 0], [cr, 0], [cr, 3], [cr - 1.6, 5], [cr * 0.62, 5.6], [cr * 0.56, 4], [8.2, 4]], 'caps', 'alloy', 36);
    for (var i = 0; i < 6; i++) { var a = (i + 0.5) * PI / 3; b.bolt(V(fx + Math.cos(a) * cr * 0.8, y0 + Math.sin(a) * cr * 0.8, 17.6), V(0, 0, 1), 3); }
  }); }); });
});
/* girder-style springer: fixed rear legs, moving front rods, rockers at the axle and coil springs ahead of the head */
add('fork', 'springer', function (b, ctx, q) {
  var F = frameOf(ctx.geo), o = own(q, ctx, 'fork'), r = Math.min(F.R, 17); o.disc = discDia(ctx);
  var ay = F.axle.y, ax = F.axle.x, pv = V(ax - 44, ay + 10, 0), fr = V(ax + 30, ay + 5, 0), cl = F.lowTop - F.lowH, xt = F.off + F.R + 24, yb = F.lowTop + 14, ys = yb + 16, ye = F.upBot + 2, coil = o.coilDia || 40, wire = o.wire || 6.5;
  b.at(F.M, function () { both(b, function (b, s) {
    b.at(at(0, 0, F.half), function () {
      b.cyl(V(F.off, cl - 60, 0), V(F.off, F.top, 0), r, 'outer', 'alloy', 28);
      [[cl, F.lowH], [F.upBot, F.upH]].forEach(function (c) { if (F.R > r + 0.6) b.ring(V(F.off, c[0] + 0.4, 0), V(0, 1, 0), r, F.R - 0.1, c[1] - 0.8, 'caps', 'alloy', 28, 0.4); });
      b.tube(path3([[F.off, cl - 58, 0, 0], [F.off, cl - 90, 0, 60], [pv.x, pv.y + 16, 0, 0]]), function (t) { return lerp(r, r * 0.8, t); }, 'outer', 'alloy', 24);
      b.rev(V(F.off, F.top - 0.5, 0), V(0, 1, 0), [[r + 1.5, 0], [r + 1.5, 4], [r - 1, 7], [0, 8]], 'caps', 'alloy', 24);
      b.rev(V(pv.x, pv.y, -13), V(0, 0, 1), [[0, 0], [15, 0], [16, 1], [16, 25], [15, 26], [0, 26]], 'outer', 'alloy', 24);
      /* rocker, outside the leg, carries the axle */
      b.ext(rp([[pv.x - 15, pv.y + 9, 11], [pv.x - 9, pv.y - 14, 12], [ax, ay - 20, 16], [fr.x + 13, fr.y - 13, 12], [fr.x + 13, fr.y + 12, 11], [ax, ay + 19, 16]], 16), 9, 1.4, 'lower', 'alloy', at(0, 0, 18), [[ax, ay, 8.2]]);
      b.ring(V(ax, ay, -17), V(0, 0, 1), 8.2, 15, 31, 'lower', 'alloy', 24);
      b.bolt(V(pv.x, pv.y, 22.4), V(0, 0, 1), 8, true); b.bolt(V(fr.x, fr.y, 22.4), V(0, 0, 1), 8, true);
      /* front rod up to the spring perch */
      b.rev(V(fr.x, fr.y, -8), V(0, 0, 1), [[0, 0], [12, 0], [13, 1], [13, 21], [0, 22]], 'stanchion', 'steel', 20);
      b.cyl(V(fr.x, fr.y + 8, 0), V(xt, yb + 4, 0), 9.5, 'stanchion', 'steel', 20);
      b.cyl(V(xt, yb, 0), V(xt, F.upTop + 14, 0), 7, 'stanchion', 'steel', 16);
      b.rev(V(xt, yb, 0), V(0, 1, 0), [[8, 0], [coil / 2 + 4, 0], [coil / 2 + 4, 5], [coil / 2 - 6, 8], [coil / 2 - 6, 14], [0, 14]], 'caps', 'alloy', 24);
      b.rev(V(xt, ye - 6, 0), V(0, 1, 0), [[7, -6], [coil / 2 - 6, -6], [coil / 2 - 6, 0], [coil / 2 + 4, 2], [coil / 2 + 4, 7], [7, 7]], 'caps', 'alloy', 24);
      var N = o.coils || 6, m = Math.max(24, Math.round(N * 16 * K)), P2 = []; for (var i = 0; i <= m; i++) { var a = i / m * N * 2 * PI; P2.push(V(xt + Math.cos(a) * (coil / 2 - wire / 2), lerp(ys - 8, ye - 6, i / m), Math.sin(a) * (coil / 2 - wire / 2))); }
      b.tube(P2, wire / 2, 'spring', 'steel', 8);
      /* upper perch arm to the top clamp */
      b.ext(rp([[F.off + F.R - 4, -13, 3], [xt, -15, 14], [xt + 15, 0, 14], [xt, 15, 14], [F.off + F.R - 4, 13, 3]], 18), 10, 1.4, 'caps', 'alloy', mul(at(0, F.upBot + 6, 0), rot('x', 90)), [[xt, 0, 7.3]]);
      b.bolt(V(xt, F.upBot + 11, 0), V(0, 1, 0), 9, true);
      if (s === F.disc && o.disc) { var c = F.loc(ctx.geo.points.forkLowerClamp), dx = c.x - ax, dy = c.y - ay, dl = Math.hypot(dx, dy); [34, o.disc / 2 + 12].forEach(function (t) { b.rev(V(ax + dx / dl * t, ay + dy / dl * t, -17), V(0, 0, 1), [[3.4, 0], [8.2, 0], [9, 1], [9, 12], [3.4, 12]], 'lower', 'alloy', 18); }); b.ext(rp([[ax + dx / dl * 22, ay + dy / dl * 22, 8], [ax + dx / dl * 34 + 12, ay + dy / dl * 34, 8], [ax + dx / dl * (o.disc / 2 + 24) + 6, ay + dy / dl * (o.disc / 2 + 24), 8], [ax + dx / dl * (o.disc / 2 + 24) - 14, ay + dy / dl * (o.disc / 2 + 20), 8], [ax + dx / dl * 30 - 14, ay + dy / dl * 30, 8]], 18), 7, 1, 'lower', 'alloy', at(0, 0, -3)); }
    });
  });
  b.cyl(V(xt, yb + 7, -F.half), V(xt, yb + 7, F.half), 7, 'stanchion', 'steel', 16);
  });
});

/* ================= TRIPLE CLAMPS ================= */
function clampPlate(b, F, y, h, billet, R, upper) {
  var hs = F.half, fo = F.off, e = R + 9, half = [[0, fo + (upper ? 13 : 17), 0], [30, fo + (upper ? 13 : 17), 14], [hs - 26, fo + e - 9, 18], [hs - 8, fo + e - 3, 14], [hs + e - 2, fo + e - 3, 22], [hs + e, fo - 7, 15], [hs + 22, fo - 21, 9], [hs + 11, fo - 24.5, 1.5], [hs + 11, fo - e - 3, 3], [hs - 12, fo - e - 3, 3], [hs - 12, fo - 24.5, 1.5], [hs - 22, fo - 20, 8], [52, 2, 18], [upper ? 27 : 19, upper ? -27 : -19, 16]];
  /* outline is drawn as [z, f]; the extrusion axis becomes the steering axis */
  var pts = half.concat(half.slice(1).reverse().map(function (p) { return [-p[0], p[1], p[2]]; }));
  var M = mul(at(0, y + h / 2, 0), basis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)));
  var holes = [[hs, fo, R + 0.05], [-hs, fo, R + 0.05]];
  var pocket = [[34, 14, 7], [52, 18, 8], [hs - R - 9, fo - 6, 8], [hs - R - 9, fo + 8, 8], [44, fo + 4, 7], [32, fo, 8]];
  if (!billet) pocket = [[36, 10, 6], [54, 15, 7], [hs - R - 11, fo - 4, 7], [hs - R - 11, fo + 6, 7], [46, fo + 1, 7], [35, fo - 3, 7]];
  [1, -1].forEach(function (s) { holes.push(rp(pocket.map(function (p) { return [p[0] * s, p[1], p[2]]; }), 20)); });
  b.ext(rp(pts, 17), h, billet ? 1.3 : 1.8, 'clamps', 'alloy', M, holes, 30);
  both(b, function (b) {
    b.ext(rp(pocket, 20), h * (billet ? 0.4 : 0.62), 0.1, 'clamps', 'alloy', mul(at(0, y + h * 0.5 , 0), basis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0))));
    b.rev(V(fo, upper ? y + h - 0.3 : y + 0.3, hs), V(0, upper ? 1 : -1, 0), [[R + 4.6, 0], [R + 3.9, 1.5], [R + 0.05, 1.5]], 'clamps', 'alloy', 26, 25);   // turned collar round the bore
  });
  both(b, function (b) { /* split and pinch bolts on the rear ears */
    b.box(2, h + 0.3, 17, 0.3, 'seals', 'black', mul(at(fo - e + 5.6, y + h / 2, hs), rot('y', 90)), 0.05);
    (billet || !upper ? [0.27, 0.73] : [0.5]).forEach(function (k) {
      b.rev(V(fo - e + 1.6, y + h * k, hs + 10.4), V(0, 0, 1), [[5.6, 0], [5.6, 1.3], [5, 1.9], [0, 1.9]], 'clamps', 'alloy', 14, 25); b.bolt(V(fo - e + 1.6, y + h * k, hs + 12.2), V(0, 0, 1), 4.6);
      b.cyl(V(fo - e + 1.6, y + h * k, hs - 12), V(fo - e + 1.6, y + h * k, hs - 15.5), 4.4, 'hardware', 'steel', 6, 0.5);
    });
  });
}
function clamps(b, ctx, q, billet) {
  var F = frameOf(ctx.geo), R = F.R;
  b.at(F.M, function () {
    clampPlate(b, F, F.lowTop - F.lowH, F.lowH, billet, R, false);
    clampPlate(b, F, F.upBot, F.upH, billet, R, true);
    /* steering stem, bearing covers and top nut */
    b.cyl(V(0, F.lowTop - F.lowH + 2, 0), V(0, F.upBot + F.upH + 6, 0), 12, 'stem', 'steel', 20);
    b.rev(V(0, F.lowTop - 0.5, 0), V(0, 1, 0), [[12, 0], [24, 0], [24, 4], [21, 11], [12, 11]], 'seals', 'rubber', 28);
    b.rev(V(0, F.L + 0.8, 0), V(0, 1, 0), [[12, 0], [23, 0], [23, 4.5], [21, 6.6], [12, 6.6]], 'hardware', 'steel', 28);
    var y = F.upBot + F.upH;
    b.rev(V(0, y, 0), V(0, 1, 0), [[25, 0], [25, 1.6], [24.2, 2.4], [21.6, 2.4], [18.4, 4.6], [14, 4.6]], 'stem', 'steel', 32, 25);
    b.rev(V(0, y + 2.5, 0), V(0, 1, 0), [[15, 0], [15, 6.4], [13.4, 8], [9.6, 8]], 'stem', 'steel', 6, 20);
    b.rev(V(0, y + 2.5, 0), V(0, 1, 0), [[10.6, 7.9], [10.6, 9.6], [9.8, 10.4], [7.6, 10.4], [7, 9.8], [7, 1], [0, 1]], 'stem', 'steel', 20, 25);
    b.rev(V(0, F.lowTop - F.lowH, 0), V(0, -1, 0), [[17, 0], [17, 3], [15, 5], [0, 5]], 'stem', 'steel', 24);
    /* steering stops */
    both(b, function (b) { b.box(8, F.lowH - 6, 8, 2.5, 'clamps', 'alloy', at(-15, F.lowTop - F.lowH / 2 - 1, 17)); });
  });
  if (q.barMount) riserSet(b, ctx, { extra: 0 }, false, { risers: 'clamps', caps: 'clamps' }); /* bars bolt straight to the clamp */
}
add('tripleClamps', 'cast', function (b, ctx, q) { clamps(b, ctx, q, false); });
/* flat plates, the upper one swept like a wing: rigid forks */
add('tripleClamps', 'flat', function (b, ctx, q) {
  var F = frameOf(ctx.geo), R = F.R, hs = F.half, fo = F.off, e = R + 9, t = q.thick || 12, sw = q.sweep === undefined ? 14 : q.sweep;
  function plate(y, wing) {
    var h = [[0, fo + (wing ? 16 : 12), 0], [hs * 0.45, fo + (wing ? 14 : 12), 40], [hs - 4, fo + e - (wing ? 2 : 4), 20], [hs + e + (wing ? 8 : 0), fo + (wing ? 8 - sw : 8), 14], [hs + e - 4, fo - e + 2 - (wing ? sw : 0), 14], [hs - 10, fo - e + 4, 12], [hs * 0.5, -6, 40], [22, -24, 18]];
    var pts = h.concat(h.slice(1).reverse().map(function (p) { return [-p[0], p[1], p[2]]; }));
    b.ext(rp(pts, 13), t, 1.4, 'clamps', 'alloy', mul(at(0, y + t / 2, 0), basis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0))), [[hs, fo, R + 0.05], [-hs, fo, R + 0.05]], 30);
  }
  b.at(F.M, function () {
    plate(F.lowTop - t, false); plate(F.upTop - t, true);
    both(b, function (b) {
      b.ring(V(fo, F.lowTop - F.lowH, hs), V(0, 1, 0), R, R + 5, F.lowH - t + 0.5, 'clamps', 'alloy', 30, 1.2);
      b.ring(V(fo, F.upBot, hs), V(0, 1, 0), R, R + 5, F.upH - t + 0.5, 'clamps', 'alloy', 30, 1.2);
      [F.lowTop - F.lowH + 6, F.upBot + 3.6].forEach(function (y) { b.bolt(V(fo - R - 4.6, y + 0.4, hs), V(-1, 0, 0), 4.5); });
    });
    b.cyl(V(0, F.lowTop - t - 3, 0), V(0, F.upTop + 4, 0), 12, 'stem', 'steel', 20);
    b.rev(V(0, F.lowTop - 0.5, 0), V(0, 1, 0), [[12, 0], [24, 0], [24, 4], [21, 11], [12, 11]], 'seals', 'rubber', 28);
    b.rev(V(0, F.L + 0.8, 0), V(0, 1, 0), [[12, 0], [23, 0], [23, 4.5], [18, 6.6], [18, 7 + F.upH - t], [12, 7 + F.upH - t]], 'hardware', 'steel', 28);
    b.rev(V(0, F.upTop, 0), V(0, 1, 0), [[19, 0], [19, 2], [18, 3], [14, 3]], 'stem', 'steel', 28);
    b.rev(V(0, F.upTop + 2.5, 0), V(0, 1, 0), [[14, 0], [14, 9], [12, 11], [0, 11]], 'stem', 'steel', 6, 20);
  });
  if (q.barMount) riserSet(b, ctx, { extra: 0 }, false, { risers: 'clamps', caps: 'clamps' });
});
add('tripleClamps', 'billet', function (b, ctx, q) { clamps(b, ctx, q, true); });

/* ================= RISERS ================= */
function riserSet(b, ctx, q, bridge, zn) {
  zn = zn || { risers: 'risers', caps: 'caps' };
  var F = frameOf(ctx.geo), h = P(ctx, 'handlebar'), o = own(q, ctx, 'risers'), rb = h.clampDia / 2;
  var x = F.bar.x + (o.forward || 0), yb = F.bar.y + (o.extra || 0), y0 = F.upBot + F.upH, H = yb - y0, w = rb + 12.5, bx = F.bar.x, zc = 40, wd = 30, low = H < rb + 17;
  function arc(a0, a1, r) { var A = [], i; for (i = 0; i <= 14; i++) { var a = lerp(a0, a1, i / 14) * PI / 180; A.push(V(x + Math.cos(a) * r, yb + Math.sin(a) * r, 0)); } return A; }
  b.at(F.M, function () {
    var lower = rp([[bx - 15, y0, 1], [bx + 15, y0, 1], [bx + 14, y0 + H * 0.35, 8], [x + w, yb - rb - 5, 6], [x + w, yb - 0.8, 1]], 20).concat(arc(-3.5, -176.5, rb + 0.05)).concat(rp([[x - w, yb - 0.8, 1], [x - w, yb - rb - 5, 6], [bx - 14, y0 + H * 0.35, 8]], 20));
    /* rp closes each run on itself, so drop into one simple outline by hand */
    lower = [V(bx - 15, y0), V(bx + 15, y0), V(bx + 14, y0 + H * 0.3), V(bx + 14.6, y0 + H * 0.42)].concat([V(x + w - 3, yb - rb - 6), V(x + w, yb - rb - 2), V(x + w, yb - 0.8), V(x + rb + 0.2, yb - 0.8)], arc(-4, -176, rb + 0.05), [V(x - rb - 0.2, yb - 0.8), V(x - w, yb - 0.8), V(x - w, yb - rb - 2), V(x - w + 3, yb - rb - 6), V(bx - 14.6, y0 + H * 0.42), V(bx - 14, y0 + H * 0.3)]);
    if (low) lower = [V(bx - 15, y0), V(bx + 15, y0), V(x + w, Math.max(y0 + 2, yb - rb - 1)), V(x + w, yb - 0.8), V(x + rb + 0.2, yb - 0.8)].concat(arc(-4, -176, rb + 0.05), [V(x - rb - 0.2, yb - 0.8), V(x - w, yb - 0.8), V(x - w, Math.max(y0 + 2, yb - rb - 1))]); /* clamp sits right on the plate */
    var cap = [V(x + w, yb + 0.8), V(x + w, yb + rb * 0.55), V(x + w - 3, yb + rb * 0.55 + 3)].concat(arc(48, 132, rb + 6), [V(x - w + 3, yb + rb * 0.55 + 3), V(x - w, yb + rb * 0.55), V(x - w, yb + 0.8), V(x - rb - 0.2, yb + 0.8)], arc(176, 4, rb + 0.05), [V(x + rb + 0.2, yb + 0.8)]);
    both(b, function (b) {
      var wy0 = y0 + 9, wy1 = yb - rb - 9, win = wy1 - wy0 > 13 && Math.abs(x - bx) < 6 ? [rp([[bx - 7.5, wy0, 3], [bx + 7.5, wy0, 3], [bx + 8, wy1, 3], [bx - 8, wy1, 3]], 30).reverse()] : null;
      b.ext(lower, wd, 1.1, zn.risers, 'alloy', at(0, 0, zc), win); if (win) b.box(17, wy1 - wy0 + 1, wd * 0.45, 0.5, zn.risers, 'alloy', at(bx, (wy0 + wy1) / 2, zc), 0.05);
      if (!bridge) b.ext(cap, wd, 1.1, zn.caps, 'alloy', at(0, 0, zc));
      [-1, 1].forEach(function (s) { [-8, 8].forEach(function (z) { b.bolt(V(x + s * (rb + 7), yb + rb * 0.55 + 2.8, zc + z), V(0, 1, 0), 5.2); }); });
      b.ring(V(bx, y0 - 0.3, zc), V(0, 1, 0), 10, 18, 2.2, zn.risers, 'alloy', 24);
    });
    if (bridge) b.ext(cap, 2 * zc + wd, 1.1, zn.caps, 'alloy');
  });
}
add('risers', 'block', function (b, ctx, q) { riserSet(b, ctx, q, false); });
add('risers', 'bridge', function (b, ctx, q) { riserSet(b, ctx, q, true); });

/* ================= HANDLEBAR ================= */
function barMesh(b, ctx, q) {
  var h = own(q, ctx, 'handlebar'), BL = barLine(ctx, h), F = BL.F, pts = BL.pts, rc = h.clampDia / 2, rg = h.dia / 2;
  var L = pts.slice(1).reverse().map(function (p) { return V(p.x, p.y, -p.z); }), full = L.concat(pts);
  /* add stations so a tapered bar necks down smoothly */
  var dense = [], i; for (i = 0; i < full.length - 1; i++) { var n = Math.max(1, Math.round(full[i].distanceTo(full[i + 1]) / 26)); for (var j = 0; j < n; j++) dense.push(full[i].clone().lerp(full[i + 1], j / n)); } dense.push(full[full.length - 1]);
  var tot = 0, acc = [0]; for (i = 1; i < dense.length; i++) acc.push(tot += dense[i].distanceTo(dense[i - 1]));
  b.at(F.M, function () {
    b.tube(dense, function (t) { var d = Math.abs(t - 0.5) * tot; return lerp(rc, rg, smooth((d - 72) / 95)); }, 'bar', 'alloy', 20);
    if (h.crossbar) {
      var yc = h.crossY || (h.rise > 120 ? 0.66 : 0.44), zc = 0, k; for (k = 62; k < BL.W; k++) { if (BL.pos(k).p.y - BL.y0 >= h.rise * yc) { zc = k; break; } }
      var e = BL.pos(zc), p = e.p, r = 6.4;
      b.cyl(V(p.x, p.y, -zc + 7), V(p.x, p.y, zc - 7), r, 'crossbar', 'alloy', 16);
      both(b, function (b) { /* saddle clamps */
        b.rev(p.clone().addScaledVector(e.t, -9), e.t, [[rg, 0], [rg + 3.6, 0.8], [rg + 3.6, 17.2], [rg, 18]], 'crossbar', 'alloy', 22);
        b.cyl(V(p.x, p.y, zc - 24), V(p.x, p.y, zc - 8), r + 2.6, 'crossbar', 'alloy', 16);
        b.bolt(V(p.x - r - 2, p.y, zc - 17), V(-1, 0, 0), 4);
      });
      if (h.pad) {
        var pw = Math.min(210, zc * 2 - 56);
        b.box(38, 34, pw, 13, 'pad', 'vinyl', at(p.x, p.y, 0), 5);
        [-pw / 2 + 24, pw / 2 - 24].forEach(function (z) { b.box(39.4, 35.4, 16, 13, 'padStrap', 'rubber', at(p.x, p.y, z), 1); });
      }
    } else if (h.pad) {
      if (h.pad === 'hex') { /* six-sided pad over the clamp, seen in the top view */
        var pc = ctx.geo.points.barPadCentre ? F.loc(ctx.geo.points.barPadCentre) : V(BL.x0 + 4, BL.y0 + 36, 0), hw = ((ctx.geo.sizes.barPadBox || [90, 30, 130])[2]) / 2, y = Math.max(pc.y - F.bar.y, 38) + BL.y0, up = basis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0));
        var hf = ((ctx.geo.sizes.barPadBox || [90, 30, 130])[0]) / 2 - 15, xc = BL.x0 + 1, hexo = function (d, r) { return rp([[0, xc + hf - d * 1.1, r + 3], [hw - d, xc + 13 - d * 0.3, r], [hw - d, xc - 13 + d * 0.3, r], [0, xc - hf + d * 1.1, r + 3], [-hw + d, xc - 13 + d * 0.3, r], [-hw + d, xc + 13 - d * 0.3, r]].reverse(), 16); };
        b.ext(hexo(0, 5), 25, 3, 'pad', 'vinyl', mul(at(0, y, 0), up));
        b.ext(hexo(5, 4), 2.6, 0.9, 'pad', 'vinyl', mul(at(0, y + 13, 0), up));
        [-1, 1].forEach(function (s) { var z = s * hw * 0.52, l = hf * 2 - 16; b.box(l, 1.2, 1.6, 0.3, 'padStrap', 'rubber', at(xc, y + 13.9, z), 0.1); });
        both(b, function (b) { b.ring(V(BL.x0, BL.y0, 14), V(0, 0, 1), rc, rc + 2, 9, 'padStrap', 'rubber', 22, 0.5); b.box(16, y - BL.y0 - rc - 10, 9, 2, 'padStrap', 'rubber', at(BL.x0 - 2, (y - 13 + BL.y0 + rc) / 2, 18.5), 0.6); });
      } else {
        b.box(40, 34, 118, 13, 'pad', 'vinyl', at(BL.x0 - 2, BL.y0 + rc + 26, 0), 6);
        both(b, function (b) { b.box(41.5, 35.5, 13, 13, 'padStrap', 'rubber', at(BL.x0 - 2, BL.y0 + rc + 26, 40), 1); b.ring(V(BL.x0, BL.y0, 8), V(0, 0, 1), rc, rc + 2, 11, 'padStrap', 'rubber', 22, 0.5); });
      }
    }
    both(b, function (b) { var e2 = BL.pos(BL.W - 0.5); b.rev(e2.p, e2.t, [[rg - 2.5, -1], [rg - 2.5, 0.5], [0, 0.5]], 'seals', 'black', 16); });
  });
}
add('handlebar', 'mx', barMesh);
add('handlebar', 'taper', function (b, ctx, q) { var o = {}, k; for (k in q) o[k] = q[k]; if (o.crossbar === undefined) o.crossbar = false; if (!o.clampDia) o.clampDia = 28.6; barMesh(b, ctx, o); });

/* ================= GRIPS ================= */
function plainStyle(s) { return s === 'ribs' || s === 'soft'; }
function gripPair(b, ctx, q, style) {
  var BL = barLine(ctx), o = own(q, ctx, 'grips'), len = BL.gripLen, rb = BL.r, R0 = (ctx.geo.sizes.gripDia || 34) / 2;
  b.at(BL.F.M, function () {
    both(b, function (b) {
      b.at(barFrame(BL, BL.gripIn + 0.5, 0), function () {
        var z0 = 7, z1 = len - 7, pr = [], tag = [], n, i, c, pitch, r = R0 - 1.4;
        /* flange, then the body, then the closed end */
        b.rev(V(0, 0, 0), V(0, 0, 1), style === 'lockon' ? [[rb, 0], [R0 + 3.4, 0], [R0 + 4.2, 0.8], [R0 + 4.2, 2.6], [r + 1, 4.6], [r, 7]] : [[rb, 0], [R0 + 5.4, 0], [R0 + 6.2, 0.7], [R0 + 6.2, 1.7], [R0 + 5, 2.5], [r + 3, 3.6], [r + 0.8, 5], [r + (plainStyle(style) ? 0.5 : 0), 7]], 'grip', 'rubber', 26);
        var seg = plainStyle(style) ? 24 : 32, plain = style === 'ribs' || style === 'soft';
        pitch = plain ? 7 : K < 0.75 ? 12 : 7.8; n = Math.round((z1 - z0) / pitch); pitch = (z1 - z0) / n;
        for (i = 0; i < n; i++) { var y = z0 + i * pitch; if (plain) { pr.push([r, y], [r, y + pitch * 0.2], [r, y + pitch * 0.82]); tag.push(0, 1, 1); continue; } pr.push([r, y], [r, y + pitch * 0.3], [r, y + pitch * 0.42], [r, y + pitch * 0.88]); tag.push(0, 0, 1, 1); }
        pr.push([r, z1]); tag.push(0);
        if (plain) {
          b.rev(V(0, 0, 0), V(0, 0, 1), pr.map(function (p) { return [p[0] + (style === 'soft' ? 1.6 * Math.sin((p[1] - z0) / (z1 - z0) * PI) : 0.5), p[1]]; }), 'grip', 'rubber', seg, 25, function (j, k) { return tag[k] ? (j % 3 ? 0.75 : 0) : 0; });
          for (i = 0; i < 5; i++) b.ext([V(-2.3, -0.8), V(2.3, -0.8), V(1.8, 0.8), V(-1.8, 0.8)], 8, 0.4, 'grip', 'rubber', mul(at(r + 1.5, 1.5, lerp(z0 + 12, z1 - 12, i / 4)), rot('z', -90)));
        } else {
          b.rev(V(0, 0, 0), V(0, 0, 1), pr, 'grip', 'rubber', seg, 40, function (j, k) {
            if (!tag[k]) return 0;
            if (style === 'half' && (j < seg / 2)) return 1.4; /* plain ribs on the palm side */
            return (j % 4) < 2 ? 1.6 : 0;
          });
        }
        b.rev(V(0, 0, z1), V(0, 0, 1), [[r, -0.2], [R0 + 0.6, 0.6], [R0 + 0.9, 1.4], [R0 + 0.9, 4.6], [R0 - 0.6, 6.4], [R0 - 4, 7.4], [R0 * 0.42, 7.4], [R0 * 0.36, 6.6], [0, 6.6]], 'grip', 'rubber', 22);
        if (style === 'lockon') [5, len - 13].forEach(function (z) {
          b.ring(V(0, 0, z), V(0, 0, 1), rb, R0 + 3, 9, 'rings', 'alloy', 30, 1); b.bolt(V(4, -R0 - 1, z + 4.5), V(0, -1, 0), 3.5);
        });
        if (o.donut) b.rev(V(0, 0, -4.2), V(0, 0, 1), [[rb, 0], [R0 + 9, 0], [R0 + 10.5, 1.8], [R0 + 9, 3.6], [rb, 3.6]], 'rings', 'rubber', 28);
      });
    });
  });
}
add('grips', 'halfWaffle', function (b, c, q) { gripPair(b, c, q, 'half'); });
add('grips', 'fullWaffle', function (b, c, q) { gripPair(b, c, q, 'full'); });
add('grips', 'ribs', function (b, c, q) { gripPair(b, c, q, 'ribs'); });
add('grips', 'pillow', function (b, c, q) { gripPair(b, c, q, 'soft'); });
add('grips', 'lockon', function (b, c, q) { gripPair(b, c, q, 'lockon'); });

/* ================= LEVERS ================= */
function leverAsm(b, ctx, q, side) {
  var BL = barLine(ctx), rb = BL.r, o = q, fold = !!o.folding, tipP = ctx.geo.points.leverTipR, len = o.length || (tipP ? clamp(tipP[2] - BL.lever - 20 - ((ctx.geo.sizes.barWidth || 720) / 2 - BL.W), 110, 160) : 140);
  b.at(BL.F.M, function () { b.at(side < 0 ? MIRROR : new T.Matrix4(), function () { b.at(barFrame(BL, BL.lever, leverTilt(ctx)), function () {
    /* bar clamp: front half is part of the body, rear cap held by two bolts */
    var A = [], B2 = [], i, a; for (i = 0; i <= 12; i++) { a = (i / 12 * 180 - 90) * PI / 180; A.push(V(Math.cos(a) * (rb + 0.05), Math.sin(a) * (rb + 0.05))); }
    var ro = rb + 8.5;
    b.ext([V(0.5, -ro - 1), V(16, -ro + 2), V(20, -7), V(20, 7), V(16, ro - 2), V(0.5, ro + 1)].concat([V(0.5, rb)], A.slice().reverse().map(function (p) { return V(p.x + 0.5, p.y); }), [V(0.5, -rb)]), 20, 1.4, 'body', 'alloy');
    b.ext([V(-0.5, ro + 1), V(-6, ro), V(-rb - 3, 9), V(-rb - 4.5, 0), V(-rb - 3, -9), V(-6, -ro), V(-0.5, -ro - 1), V(-0.5, -rb)].concat(A.map(function (p) { return V(-p.x - 0.5, p.y); }), [V(-0.5, rb)]), 18, 1, 'body', 'alloy');
    [1, -1].forEach(function (s) { b.rev(V(-8.4, s * (rb + 4.4), 0), V(-1, 0, 0), [[5.2, -3], [5.2, 0], [4.7, 0.5], [0, 0.5]], 'body', 'alloy', 14, 25); b.bolt(V(-8.7, s * (rb + 4.4), 0), V(-1, 0, 0), 4.5); });
    /* master cylinder, bore cap and hose fitting (points inboard) */
    b.rev(V(MCX, 1, -44), V(0, 0, 1), [[0, 0], [7.5, 0], [8.6, 1.2], [8.6, 9], [9.8, 12], [9.8, 44], [11, 47], [11, 58], [9.5, 60], [0, 60]], 'body', 'alloy', 24);
    b.rev(V(MCX, 1, -44), V(0, 0, -1), [[7.2, 0], [7.2, 6], [6.4, 7], [0, 7]], 'hardware', 'steel', 6, 20);
    b.rev(V(MCX, 1, -51), V(0, 0, -1), [[4.2, 0], [4.2, 7], [0, 7]], 'hardware', 'steel', 16);
    /* reservoir with screwed lid */
    b.box(18, 20, 18, 3, 'body', 'alloy', at(26, 0, 1), 1);
    var RO = function (d) { return rp([[-15 + d, -12 + d * 0.4, 2], [-6 + d * 0.4, -23 + d, 2], [15 - d, -23 + d, 3], [15 - d, 11 - d * 0.4, 2], [6 - d * 0.4, 23 - d, 2], [-15 + d, 23 - d, 3]], 24); }, rx = MCX + 2, RM = function (y) { return mul(at(rx, y, -14), basis(V(1, 0, 0), V(0, 0, 1), V(0, -1, 0))); };
    b.ext(RO(0.8), 16, 1.2, 'body', 'alloy', RM(15.6)); b.ext(RO(0), 4.2, 0.9, 'lid', 'alloy', RM(25.6)); b.ext(RO(6), 1, 0.35, 'lid', 'alloy', RM(28));
    b.ring(V(rx - 14.4, 14.6, -5), V(-1, 0, 0), 3.8, 5.8, 1.4, 'body', 'alloy', 18, 0.5); b.rev(V(rx - 14.2, 14.6, -5), V(-1, 0, 0), [[4, 0.5], [0, 0.5]], 'seals', 'black', 14);   // sight glass
    [[rx + 11.4, -33.4], [rx - 11.4, 5.4]].forEach(function (s) { b.bolt(V(s[0], 27.2, s[1]), V(0, 1, 0), 3.2); });
    /* pivot fork */
    var pv = V(45, 0, 20);
    [9, -9].forEach(function (y) { b.ext(rp([[14, -4, 4], [26, -26, 8], [55, -31, 9], [55, -9, 9], [34, 8, 8], [14, 8, 3]], 20), 4.5, 0.8, 'body', 'alloy', mul(at(0, y, 0), basis(V(1, 0, 0), V(0, 0, -1), V(0, 1, 0)))); });
    b.bolt(V(pv.x, 11, pv.z), V(0, 1, 0), 6); b.cyl(V(pv.x, -11, pv.z), V(pv.x, -14.5, pv.z), 5, 'hardware', 'steel', 6, 0.4);
    /* blade */
    var tip = 28 + len;
    b.rev(V(pv.x, -6.4, pv.z), V(0, 1, 0), [[0, 0], [8, 0], [9, 1], [9, 11.8], [8, 12.8], [0, 12.8]], 'lever', 'alloy', 22);
    /* blade: plan outline (forward, outward) extruded to its thickness with rolled edges, then set level with the pivot */
    var LM = mul(at(0, -1.2, 0), basis(V(1, 0, 0), V(0, 0, 1), V(0, -1, 0)));
    function blade(list, th, zone, end, M, holes) { /* list: [z, front x, back x]; end: radius of the ball, 0 = square */
      var o2 = [], i2, m = Math.max(8, Math.round((list.length - 1) * 4 * (K < 1 ? 0.6 : 1))), L = list[list.length - 1]; function pt(k) { return crAt(list, k / m); }
      for (i2 = 0; i2 <= m; i2++) { var q = pt(i2); o2.push(V(q[1], q[0], 0)); }
      if (end) { var cx = (L[1] + L[2]) / 2 + 0.4, na = K < 1 ? 6 : 10; for (i2 = 0; i2 <= na; i2++) { var aa = lerp(48, 360 - 228, i2 / na), A2 = lerp(-42, 222, i2 / na) * PI / 180; o2.push(V(cx + Math.cos(A2) * end, L[0] + end * 0.72 + Math.sin(A2) * end, 0)); } }
      for (i2 = m; i2 >= 0; i2--) { q = pt(i2); o2.push(V(q[2], q[0], 0)); }
      b.ext(o2, th, th * 0.27, zone, 'alloy', M || LM, holes, 40);
    }
    var ze = tip - 13, tx = clamp(tipP ? Math.hypot(tipP[0] - ctx.geo.points.gripTipR[0], tipP[1] - ctx.geo.points.gripTipR[1]) - 14 : 54, 48, 58), t1 = 54 + (ze - 54) * 0.32, t2 = 54 + (ze - 54) * 0.68;
    /* leaves the pivot outward, dips toward the grip where the fingers sit, and turns away again at the tip */
    if (!fold) {
      blade([[12, 48.5, 39], [24, 55.4, 39.5], [38, 57.6, 42], [54, 53.6, 41.2], [t1, 47.6, 38], [t2, 47.4, 39.2], [ze - 10, tx - 0.4, tx - 7.4], [ze, tx + 1.8, tx - 4.8]], 9.4, 'lever', 6.6);
    } else {
      blade([[12, 48.5, 39], [24, 54.6, 39.5], [38, 57.4, 43], [52, 56.4, 43.6], [66, 55, 43]], 11, 'lever', 0, null, [[49, 32, 2.3], [50.2, 41.5, 2.6], [50, 51, 2.6]]);
      b.rev(V(49.2, -8.2, 66), V(0, 1, 0), [[0, 0], [7.4, 0], [8.4, 1], [8.4, 13], [7.4, 14], [0, 14]], 'lever', 'alloy', 20);
      b.bolt(V(49.2, 5.8, 66), V(0, 1, 0), 4.5);
      blade([[72, 53.4, 44.4], [84, 52, 43], [104, 51, 42.6], [ze - 12, tx - 1.4, tx - 8.6], [ze, tx + 1.4, tx - 5.8]], 8.6, 'lever', 6.2);
      for (var g = 0; g < 4; g++) b.cyl(V(42.4, -5.2, 90 + g * 6), V(42.4, 2.8, 90 + g * 6), 1, 'hardware', 'black', 6);
    }
    /* reach adjuster */
    if (o.adjuster) b.rev(V(50, -5, 4), V(0, 1, 0), [[0, 0], [7, 0], [7, 10], [0, 10]], 'adjuster', 'alloy', 24, 20, function (j) { return j % 4 < 2 ? 0.7 : 0; });
    else b.rev(V(52, 0, 8), V(1, 0, 0), [[0, 0], [2.6, 0], [2.6, 6], [0, 6]], 'hardware', 'steel', 10);
    /* brake cut-off switch lead */
    b.cyl(V(19, -14, 6), V(33, -14, 6), 4, 'seals', 'rubber', 12);
  }); }); });
}
['leverL', 'leverR'].forEach(function (s) {
  add(s, 'hydraulic', function (b, ctx, q) { leverAsm(b, ctx, q, s === 'leverL' ? -1 : 1); });
  add(s, 'folding', function (b, ctx, q) { var o = { folding: true, adjuster: true }, k; for (k in q) o[k] = q[k]; leverAsm(b, ctx, o, s === 'leverL' ? -1 : 1); });
});

/* ================= THROTTLE ================= */
add('throttle', 'twist', function (b, ctx, q) {
  var BL = barLine(ctx), rb = BL.r;
  b.at(BL.F.M, function () { b.at(barFrame(BL, BL.thr, 10), function () {
    b.rev(V(0, 0, -15), V(0, 0, 1), [[rb, 0], [19.5, 0], [21, 1.5], [21, 14.2], [20.2, 14.9], [21, 15.6], [21, 25], [19, 27], [rb, 27]], 'housing', 'plastic', 32);
    b.rev(V(0, 0, 12), V(0, 0, 1), [[rb, 0], [17.5, 0], [17.5, 3.6], [rb, 3.6]], 'sleeve', 'plastic', 28);
    b.ext(rp([[8, -24, 7], [26, -24, 7], [26, -6, 7], [14, 6, 5], [6, 6, 3]], 20), 25, 1.6, 'housing', 'plastic', at(0, 0, -1.5));
    b.box(9, 7, 27.4, 2, 'housing', 'plastic', at(-19, 0, -1.5), 1);
    b.bolt(V(4, -21, -8), V(0, -1, 0), 4); b.bolt(V(4, -21, 6), V(0, -1, 0), 4);
    b.rev(V(20, -16, -14), V(0, 0, -1), [[5, 0], [5, 2.4], [4.3, 3], [4.3, 4], [4.6, 4.6], [4, 5.6], [4, 6.6], [4.2, 7.2], [3.2, 10], [0, 10]], 'seals', 'rubber', 12);
    b.tube(path3([[20, -16, -20, 0], [20, -16, -46, 18], [8, -22, -70, 20], [2, -19, -92, 0]]), 2.6, 'seals', 'rubber', 8);
    if (q.button) b.rev(V(-6, 19, -8), V(-0.3, 1, 0), [[5, 0], [5, 4], [4, 5], [0, 5]], 'button', 'plastic', 18);
  }); });
});
add('throttle', 'thumb', function (b, ctx, q) {
  var BL = barLine(ctx), rb = BL.r;
  b.at(BL.F.M, function () { b.at(barFrame(BL, BL.thr, 10), function () {
    b.rev(V(0, 0, -15), V(0, 0, 1), [[rb, 0], [18, 0], [19.4, 1.4], [19.4, 11.6], [18, 13], [rb, 13]], 'housing', 'plastic', 30);
    b.box(13, 11, 13, 3, 'housing', 'plastic', at(17, -12, -8.5), 1.4); b.bolt(V(17, -17.4, -8.5), V(0, -1, 0), 4);
    b.rev(V(0, 0, -1), V(0, 0, 1), [[rb + 0.4, 0], [16.6, 0], [17.4, 0.8], [17.4, 9.2], [16.6, 10], [rb + 0.4, 10]], 'paddle', 'plastic', 30);
    /* paddle: leaves the ring at the rear, runs out under the grip */
    b.tube(path3([[-8, -14, 4, 0], [-17, -27, 6, 8], [-24, -34, 18, 10], [-26, -36, 36, 0]]), function (t) { return [lerp(5, 9, t), lerp(5.5, 3, t)]; }, 'paddle', 'plastic', 14, V(-0.6, 0.8, 0), 0.6);
    b.rev(V(4, -18, -14), V(0, -0.2, -1), [[4.4, 0], [4.4, 4], [2.8, 10], [0, 10]], 'seals', 'rubber', 14);
    b.tube(path3([[4, -20, -22, 0], [4, -22, -50, 20], [2, -18, -76, 0]]), 2.4, 'seals', 'rubber', 8);
  }); });
});

/* ================= DISPLAY ================= */
var SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' };
function digits(b, txt, x, y, h, zone, z) { /* lower-left at x,y in the face plane */
  var w = h * 0.52, t = h * 0.13, s = { a: [w / 2, h, 1], b: [w, h * 0.75, 0], c: [w, h * 0.25, 0], d: [w / 2, 0, 1], e: [0, h * 0.25, 0], f: [0, h * 0.75, 0], g: [w / 2, h / 2, 1] };
  String(txt).split('').forEach(function (ch, i) {
    (SEG[ch] || '').split('').forEach(function (k) { var q = s[k], L = q[2] ? w - t * 0.7 : h / 2 - t * 0.7; b.cube(q[2] ? L : t, q[2] ? t : L, 0.5, zone, 'lamp', at(x + i * w * 1.55 + q[0], y + q[1], z)); });
  });
}
function displayFrame(ctx) { /* over the left bar, just inboard of the grip, face turned up and back to the rider */
  var BL = barLine(ctx), F = BL.F, z = Math.min(Math.abs(ctx.geo.points.displayCentre[2]) || 168, BL.lever - 34), q = BL.pos(z), a = 40 * PI / 180;
  var up = V(Math.cos(a), Math.sin(a), 0), n = V(-Math.sin(a), Math.cos(a), 0), x = V(0, 0, 1), wup = V(0.77, 0.64, 0), wn = V(-0.64, 0.77, 0);
  up.set(wup.dot(F.f), wup.dot(F.u), 0); n.set(wn.dot(F.f), wn.dot(F.u), 0);
  var c = q.p.clone(); c.z = -q.p.z;
  /* the case follows the bar where it is clamped, so it lies level with the grip */
  var gt = BL.pos(BL.gripIn + 10).t; x.set(-gt.x, -gt.y, gt.z).normalize(); n.addScaledVector(x, -n.dot(x)).normalize(); up.crossVectors(n, x);
  c.addScaledVector(n, 34).addScaledVector(up, 11);
  return { BL: BL, c: c, bar: V(q.p.x, q.p.y, -q.p.z), t: V(q.t.x, q.t.y, -q.t.z), n: n, up: up, M: basis(x, up, n, c) };
}
function displayMount(b, D) { /* one band round the bar and a short neck to the case */
  var rb = D.BL.r, z = -26, k = z / D.t.z * -1, p = D.BL.pos(Math.abs(D.bar.z) + z).p, q = V(p.x, p.y, -p.z), foot = D.c.clone().addScaledVector(D.n, -9.5); foot.z = q.z;
  b.rev(q.clone().addScaledVector(D.t, -6), D.t, [[rb, 0], [rb + 3.6, 0], [rb + 4.4, 0.8], [rb + 4.4, 11.2], [rb + 3.6, 12], [rb, 12]], 'mount', 'plastic', 26);
  b.tube([q.clone().addScaledVector(D.n, rb), foot], [8, 5], 'mount', 'plastic', 14, V(0, 0, 1), 0.5);
  b.bolt(q.clone().addScaledVector(D.n, -rb - 4).addScaledVector(D.t, 0), D.n.clone().negate(), 4);
}
/* in the middle, on two arms from the bar beside the risers */
function centreFrame(ctx) {
  var BL = barLine(ctx), F = BL.F, h = P(ctx, 'handlebar'), r = P(ctx, 'risers'), p = F.loc(ctx.geo.points.displayCentre || ctx.geo.points.barClamp), rb = BL.h.clampDia / 2;
  var c = V(Math.max(p.x + (r.forward || 0), BL.x0 + (h.pad ? 44 : 14)), Math.max(p.y + (r.extra || 0), BL.y0 + rb + (h.crossbar ? BL.h.rise * (h.crossY || (BL.h.rise > 120 ? 0.66 : 0.44)) + 30 : 34)), 0);
  var up = V(0, 0, 0), n = V(0, 0, 0), wup = V(0.77, 0.64, 0), wn = V(-0.64, 0.77, 0); up.set(wup.dot(F.f), wup.dot(F.u), 0); n.set(wn.dot(F.f), wn.dot(F.u), 0);
  return { BL: BL, c: c, n: n, up: up, centre: true, M: basis(V(0, 0, 1), up, n, c) };
}
function anyDisplay(ctx, q) { var z = (ctx.geo.points.displayCentre || [0, 0, -168])[2] || 0; return (q.mount || (Math.abs(z) < 60 ? 'centre' : 'bar')) === 'centre' ? centreFrame(ctx) : displayFrame(ctx); }
function centreMount(b, D) {
  var BL = D.BL, rb = BL.h.clampDia / 2;
  both(b, function (b) {
    var e = D.c.clone().addScaledVector(D.n, -8), m = V((BL.x0 + e.x) / 2 + 8, (BL.y0 + rb + e.y) / 2 - 2, 0);
    b.ring(V(BL.x0, BL.y0, 11), V(0, 0, 1), rb, rb + 3.6, 9, 'mount', 'plastic', 24, 0.6);
    b.tube(path3([[BL.x0 + rb * 0.6, BL.y0 + rb * 0.75, 15.5, 0], [m.x, m.y, 15.5, 14], [e.x, e.y, 15.5, 0]]), [4.2, 3], 'mount', 'plastic', 12, V(1, 0, 0), 0.6);
  });
}
function mountOf(b, D) { if (D.centre) centreMount(b, D); else displayMount(b, D); }
function dash(b, w, h, z) { /* wide screen: speed, small figures, ring gauge, status row and trip row */
  var dh = Math.min(h * 0.46, w * 0.27), R = h * 0.25, i, a;
  digits(b, '20', -w * 0.40, -h * 0.22, dh, 'readout', z); digits(b, '50', -w * 0.40 + dh * 1.5, -h * 0.22 + dh * 0.52, dh * 0.46, 'readout', z);
  for (i = 0; i < 14; i++) { a = (225 - i * 20.8) * PI / 180; b.cube(1.3, h * 0.09, 0.5, i < 8 ? 'readout' : 'icons', i < 8 ? 'lamp' : 'plastic', mul(at(w * 0.33 + Math.cos(a) * R, Math.sin(a) * R, z), rot('z', a * 180 / PI - 90))); }
  digits(b, '9', w * 0.33 - h * 0.05, -h * 0.09, h * 0.19, 'readout', z);
  for (i = 0; i < 5; i++) b.cube(w * 0.045, h * 0.07, 0.5, i < 4 ? 'readout' : 'icons', i < 4 ? 'lamp' : 'plastic', at(-w * 0.44 + i * w * 0.058, h * 0.42, z));
  for (i = 0; i < 3; i++) b.cube(w * 0.05, h * 0.055, 0.5, 'icons', 'plastic', at(w * 0.02 + i * w * 0.08, h * 0.42, z));
  b.cube(w * 0.16, h * 0.10, 0.5, 'icons', 'plastic', at(-w * 0.37, -h * 0.40, z)); for (i = 0; i < 6; i++) b.cube(w * 0.028, h * 0.085, 0.5, 'readout', 'lamp', at(-w * 0.24 + i * w * 0.046, -h * 0.40, z));
}
function readout(b, w, h, z, round) {
  round = round || h > w; var dh = Math.min(h * 0.46, w * (round ? 0.5 : 0.36)), dk = round ? h * 0.2 : Math.min(h * 0.2, w * 0.15); if (round && dh < h * 0.4) dk = Math.min(dk, w * 0.24);   // figures always stay inside the screen
  digits(b, '20', round ? -dh * 0.66 : -w * 0.22, -h * 0.24, dh, 'readout', z);
  digits(b, '50', round ? -dk * 0.66 : w * 0.27, round ? (dh < h * 0.4 ? -h * 0.24 - dk * 1.35 : -h * 0.56) : -h * 0.24, dk, 'readout', z);
  for (var i = 0; i < 5; i++) b.cube(w * 0.05, h * 0.1, 0.5, i < 4 ? 'readout' : 'icons', i < 4 ? 'lamp' : 'plastic', at(-w * 0.42 + i * w * 0.065, h * 0.39, z));
  b.cube(w * 0.36, h * 0.17, 0.35, 'icons', 'plastic', at(-w * 0.31 + w * 0.065, h * 0.39, z - 0.16));
  for (i = 0; i < 3; i++) b.cube(w * 0.07, h * 0.035, 0.5, i === 1 ? 'readout' : 'icons', 'plastic', at(-w * 0.4 + i * w * 0.09, -h * 0.42, z));
}
add('display', 'lcd', function (b, ctx, q) {
  var D = anyDisplay(ctx, q), box = ctx.geo.sizes.displayBox || [85, 18, 50], w = q.w || box[0], h = q.h || (box[0] === 85 && box[2] === 50 ? 43 : box[2]), th = box[1], wide = w >= 70 && w > h * 1.3, bw = wide ? 20 : 24;   // 85 x 43 on the bar in the photo from above
  b.at(D.BL.F.M, function () {
    mountOf(b, D);
    b.at(D.M, function () {
      b.ext(rrect(w, h, 6, 18), th, 2.4, 'case', 'plastic');
      b.ext(rrect(w - 5, h - 5, 5, 18), 1.8, 0.6, 'bezel', 'plastic', at(0, 0, th / 2 + 0.5));
      b.ext(rrect(w - bw, h - (wide ? 7 : 11), 2, 24), 1, 0.2, 'screen', 'screen', at(wide ? 7.4 : 7, 0, th / 2 + 1.2));
      b.at(at(wide ? 7.4 : 7, 0, th / 2 + 1.75), function () { if (wide) dash(b, w - bw - 3, h - 9, 0); else readout(b, w - 26, h - 13, 0, w < 70); });
      var bp = Math.min(13, h * 0.27), bx = -w / 2 + 7.4;
      [bp, 0, -bp].forEach(function (y, i) { b.ext(rrect(7, bp * 0.72, 1.8, 24), 2, 0.6, 'buttons', 'rubber', at(bx, y, th / 2 + 1.7)); if (i !== 1) b.cube(3, 0.7, 0.4, 'readout', 'plastic', at(bx, y, th / 2 + 2.75)); if (i === 0) b.cube(0.7, 3, 0.4, 'readout', 'plastic', at(bx, y, th / 2 + 2.75)); });
      b.cube(wide ? 5 : 3, 1.6, 0.5, 'button', 'plastic', at(wide ? 2 : -w / 2 + 14.4, h / 2 - (wide ? 6.4 : 4), th / 2 + 1.8));   // status light
      b.rev(V(w / 4, -h / 2 + 1, -2), V(0, -1, -0.3), [[4.4, 0], [4.4, 4], [2.6, 11], [0, 11]], 'seals', 'rubber', 12);
    });
  });
});
add('display', 'round', function (b, ctx, q) {
  var D = anyDisplay(ctx, q), R = q.r || 30;
  b.at(D.BL.F.M, function () {
    mountOf(b, D);
    b.at(D.M, function () {
      b.rev(V(0, 0, -9), V(0, 0, 1), [[0, 0], [R - 7, 0], [R - 2, 4], [R, 8], [R, 17], [R - 1.4, 19], [R - 5, 19], [R - 5.6, 17.4]], 'case', 'plastic', 40);
      b.rev(V(0, 0, 8.2), V(0, 0, 1), [[R - 5, 0.2], [0, 0.2]], 'screen', 'screen', 40);
      b.at(at(0, 0, 8.8), function () { readout(b, R * 1.2, R * 0.94, 0, true); });
      for (var i = 0; i < 22; i++) { var a = (225 - i * 12.8) * PI / 180; b.cube(1.2, i % 3 ? 3 : 5, 0.5, i < 9 ? 'readout' : 'icons', i < 9 ? 'lamp' : 'plastic', mul(at(Math.cos(a) * (R - 8.4), Math.sin(a) * (R - 8.4), 8.8), rot('z', a * 180 / PI - 90))); }
    });
  });
});

/* ================= KEY SWITCH ================= */
/* The lock and its plate are bolted to the frame head, so they do not steer. The button box is on the left bar and does. */
function fixed(slot, fam, bar, body) {
  FR[slot + '.' + fam] = body;
  BikeParts.add(slot, fam, function (ctx, params) {
    K = detail(ctx); var g = new T.Group(), a = new Bld(ctx), c = new Bld(ctx);
    try { if ((params || {}).box !== false) bar(a, ctx, params || {}); body(c, ctx, params || {}); } finally { K = 1; }
    a.done().children.slice().forEach(function (m) { m.userData.steer = true; g.add(m); });
    c.done().children.slice().forEach(function (m) { m.userData.steer = false; g.add(m); });
    return g;
  });
}
function switchBox(b, ctx, q) { /* lamp and horn box just inboard of the left grip, hanging under the bar */
  var BL = barLine(ctx), rb = BL.r;
  b.at(BL.F.M, function () { b.at(MIRROR, function () { b.at(barFrame(BL, BL.thr, -20), function () {
    b.rev(V(0, 0, -11), V(0, 0, 1), [[rb, 0], [rb + 4, 0], [rb + 5, 1], [rb + 5, 10.4], [rb + 4.4, 11], [rb + 5, 11.6], [rb + 5, 21], [rb + 4, 22], [rb, 22]], 'pod', 'plastic', 28);
    b.ext(rp([[-23, -28, 5], [1, -30, 6], [9, -14, 7], [-6, -4, 4], [-23, -8, 5]], 16), 11.6, 1.4, 'pod', 'plastic', at(0, 0, -5.9)); b.ext(rp([[-23, -28, 5], [1, -30, 6], [9, -14, 7], [-6, -4, 4], [-23, -8, 5]], 16), 11.6, 1.4, 'pod', 'plastic', at(0, 0, 5.9));   // two halves with a parting line
    b.ext(rrect(11.4, 12.4, 2.6, 24), 2, 0.5, 'pod', 'plastic', mul(at(-23.2, -18.4, -5.4), rot('y', 90)), [rrect(8.8, 9.8, 1.8, 24).reverse()]);
    b.bolt(V(2, rb + 4.2, -5), V(0, 1, 0), 3.5); 
    b.ext(rrect(8.4, 9.4, 1.8, 24), 4, 0.9, 'button', 'plastic', mul(at(-24, -18.4, -5.4), rot('y', 90))); 
    b.box(1.6, 13.4, 7.4, 0.6, 'pod', 'plastic', at(-23.4, -18.4, 5.9), 0.4); [1, -1].forEach(function (s) { b.box(3, 5.6, 5, 0.8, 'rocker', 'plastic', mul(at(-24.2, -18.4 + s * 2.8, 5.9), rot('z', s * 11)), 0.6); });
    b.rev(V(-8, -20, -11.5), V(0, 0, -1), [[3.8, 0], [3.8, 4], [2.4, 10], [0, 10]], 'seals', 'rubber', 12);
  }); }); });
}
function lockFrame(ctx, tilt) { /* local: x across, y down the slope to the seat, z out of the plate */
  var p = ctx.geo.points.keySwitch || [ctx.geo.points.headTop[0] - 48, ctx.geo.points.headTop[1] - 33, 0], a = (tilt === undefined ? 32 : tilt) * PI / 180, n = V(-Math.sin(a), Math.cos(a), 0), d = V(-Math.cos(a), -Math.sin(a), 0);
  return basis(new T.Vector3().crossVectors(d, n), d, n, V(p[0], p[1], p[2]));
}
function lockPlate(b, ctx, q) {
  var tri = [[-19, -27, 6], [19, -27, 6], [52, 14, 7], [46, 20, 5], [-46, 20, 5], [-52, 14, 7]];
  b.at(lockFrame(ctx, q.tilt), function () {
    if (q.plate === false) { /* a plain round bezel, for bikes with the lock set into a cover */
      b.rev(V(0, 0, -4), V(0, 0, 1), [[12, 0], [17, 0], [17, 4.6], [15.6, 6], [12.6, 6]], 'pod', 'plastic', 30);
    } else b.ext(rp(tri, 16), 4, 1.2, 'pod', 'plastic', at(0, 0, -2));
    /* fine cross ribs give the moulded grain */
    if (q.plate !== false) for (var i = -3; i <= 3; i++) { var y = i * 5.4 - 1.5, w = lerp(19, 47, clamp((y + 23) / 37, 0, 1)) - 6; if (w > 15) [-1, 1].forEach(function (s) { b.cube(w - 14, 1.5, 0.9, 'pod', 'plastic', at(s * (w + 14) / 2, y, 0.25)); }); }
    b.cyl(V(0, 0, -34), V(0, 0, -3), 12, 'barrel', 'steel', 24);
    if (q.plate !== false && !q.cover) b.rev(V(0, 0, -0.4), V(0, 0, 1), [[20.4, 0], [20.4, 3.4], [19.6, 4.6], [18.2, 4.6], [15.4, 2.2], [12.8, 2.2]], 'pod', 'plastic', 34, 25);   // stepped collar
    if (q.cover) b.ext(rp([[-21, -25, 7], [21, -25, 7], [53, 14, 8], [46, 22.5, 6], [-46, 22.5, 6], [-53, 14, 8]], 12), 4.6, 1.6, 'cover', 'steel', at(0, 0, 2.6), [[0, 0, 13]]);
    var z = q.cover ? 4.9 : 0.2;
    if (q.plate !== false) (q.cover ? [[0, -18.5], [35, 13], [-35, 13]] : [[0, -25], [38, 14], [-38, 14]]).forEach(function (s) { b.bolt(V(s[0], s[1], z), V(0, 0, 1), 3.4); });
    if (q.push) b.rev(V(0, 0, z - 2), V(0, 0, 1), [[12.6, 0], [12.6, 4], [11, 5.4], [9.4, 5.4], [9.2, 4], [8, 4.6], [0, 5]], 'barrel', 'steel', 32);
    else {
      b.rev(V(0, 0, 0), V(0, 0, 1), [[12.4, 0], [12.4, z + 3], [11.2, z + 4], [8.6, z + 4], [8.2, z + 3], [0, z + 3]], 'barrel', 'steel', 32);
      b.box(1.9, 8.4, 0.7, 0.2, 'seals', 'black', at(0, 0, z + 3.1), 0.05);
      if (!q.noKey) { var K = mul(at(0, 0, z + 2), rot('x', 90)); b.box(8, 12, 1.8, 0.5, 'key', 'steel', mul(K, rot('y', 90), at(0, 6, 0)), 0.2); b.ext(rp([[-10, 11, 4], [10, 11, 4], [11, 27, 8], [-11, 27, 8]], 16), 5, 1.4, 'keyHead', 'plastic', mul(K, rot('y', 90)), [[0, 21.5, 2.4]]); }
    }
  });
}
fixed('keySwitch', 'keyed', switchBox, lockPlate);
fixed('keySwitch', 'button', switchBox, function (b, ctx, q) { lockPlate(b, ctx, { push: true, cover: q.cover, tilt: q.tilt, plate: q.plate }); });

/* ================= HEADLIGHT ================= */
function lampFrame(ctx) { /* local: x across (z of the bike), y up, z out of the lens; origin at the lamp centre */
  var F = frameOf(ctx.geo), p = ctx.geo.points.headlightCentre, c = V(p[0], p[1], p[2] || 0), d = 3 * PI / 180;
  return { F: F, c: c, M: mul(at(c.x, c.y, c.z), basis(V(0, 0, -1), V(Math.sin(d), Math.cos(d), 0), V(Math.cos(d), -Math.sin(d), 0))) };
}
function lampLens(b, x, y, z, R, led) { /* reflector bowl, lamp, clear lens */
  b.rev(V(x, y, z), V(0, 0, -1), [[R, 0], [R * 0.93, 3], [R * 0.72, R * 0.3], [R * 0.36, R * 0.5], [0, R * 0.52]].map(function (p) { return [p[0], p[1]]; }), 'reflector', 'steel', 28);
  b.rev(V(x, y, z), V(0, 0, -1), [[R * 1.0, -1.4], [R * 1.0, 0]], 'reflector', 'steel', 28);
  if (led) b.box(R * 0.55, R * 0.55, 2, 1, 'lamp', 'lamp', at(x, y, z - R * 0.44)); else b.rev(V(x, y, z - R * 0.5), V(0, 0, 1), [[R * 0.2, 0], [R * 0.2, R * 0.16], [R * 0.14, R * 0.26], [0, R * 0.29]], 'lamp', 'lamp', 16);
}
function bowlLens(b, x, y, z, R, dome) { b.rev(V(x, y, z), V(0, 0, 1), [[R, 0], [R * 0.8, dome * 0.45], [R * 0.45, dome * 0.84], [0, dome]], 'lens', 'glass', 28); }
function lampBracket(b, ctx, L, w, back, down) { /* arms from the upper clamp, up behind the plate, to the lamp */
  var F = L.F, m = mul(new T.Matrix4().copy(F.M).invert(), L.M), e = V(w, down || -6, -back).applyMatrix4(m);
  b.at(F.M, function () { both(b, function (b) {
    var y0 = F.upBot + F.upH;
    b.tube(path3([[F.off - 2, y0 + 2.2, w, 0], [F.off + 19, y0 + 2.6, w, 8], [Math.min(F.off + 27, e.x - 4), (y0 + e.y) / 2, w, 14], [e.x, e.y, w, 0]]), [7, 1.9], 'bracket', 'steel', 12, V(0.7, 0.7, 0), 0.4);
    b.bolt(V(F.off + 4, y0 + 4, w), V(0, 1, 0), 4.5);
  }); });
}
add('headlight', 'dual', function (b, ctx, q) {
  var L = lampFrame(ctx), w = q.w || 122, h = q.h || 66, d = 46, R = Math.min(h / 2 - 9, w / 4 - 7), s = w / 4 - 2;
  b.at(L.M, function () {
    b.ext(rp([[-w / 2, -h / 2 + 4, 16], [w / 2, -h / 2 + 4, 16], [w / 2, h / 2, 18], [-w / 2, h / 2, 18]], 14), 26, 3, 'housing', 'plastic', at(0, 0, 0), [[-s, 1, R + 1], [s, 1, R + 1]]);
    b.ext(rrect(w - 14, h - 14, 14, 14), 20, 4, 'housing', 'plastic', at(0, 2, -20));
    for (var i = -3; i <= 3; i++) b.box(2.4, h - 26, 9, 0.8, 'housing', 'plastic', at(i * 13, 2, -33), 0.6);
    [-s, s].forEach(function (x) { b.ring(V(x, 1, 11.6), V(0, 0, 1), R - 0.6, R + 3.6, 3, 'trim', 'plastic', 32); lampLens(b, x, 1, 11, R, true); bowlLens(b, x, 1, 12, R - 0.4, 4); });
    b.box(w * 0.5, 4.5, 2.4, 1.6, 'lamp', 'lamp', at(0, -h / 2 + 8.4, 12.6), 0.4);
  });
  lampBracket(b, ctx, L, 26, 26);
});
add('headlight', 'box', function (b, ctx, q) { /* finned LED box, one clear lens, two beams behind it */
  var L = lampFrame(ctx), S = ctx.geo.sizes.headlightBox || [58, 62, 106], D = S[0], H = S[1], W = S[2], c = 11;
  function oct(w, h, k) { return [[-w / 2 + k, -h / 2], [w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2, h / 2 - k], [w / 2 - k, h / 2], [-w / 2 + k, h / 2], [-w / 2, h / 2 - k], [-w / 2, -h / 2 + k]].map(function (p) { return V(p[0], p[1], 0); }); }
  b.at(L.M, function () {
    var z1 = D / 2;
    b.ext(oct(W, H, c), 14, 1.4, 'housing', 'alloy', at(0, 0, z1 - 7), [oct(W - 13, H - 13, c - 3).reverse()]);
    b.ext(oct(W - 18, H - 21, c - 2), D - 16, 1, 'housing', 'alloy', at(0, 0, -7));
    var fl = D - 17, fz = z1 - 13 - fl / 2; for (var i = 0; i < 7; i++) b.ext([[-fl / 2, -H / 2 + 20], [-fl / 2 + 16, -H / 2 + 1.6], [fl / 2, -H / 2 + 1.6], [fl / 2, H / 2 - 1.6], [-fl / 2 + 9, H / 2 - 1.6], [-fl / 2, H / 2 - 9]].map(function (p) { return V(p[0], p[1], 0); }), 3, 0.5, 'housing', 'alloy', mul(at((i - 3) * (W - 25) / 6, 0, fz), rot('y', -90)));
    [-1, 1].forEach(function (s) { for (var i = -1; i <= 1; i++) b.ext([V(-2.5, -1.7), V(2.5, -1.7), V(2.5, 1.7), V(-2.5, 1.7)], fl - 2, 0.6, 'housing', 'alloy', at(s * (W / 2 - 8.6), i * (H - 26) / 2.6, fz)); });
    b.ext(oct(W - 13.4, H - 13.4, c - 3), 1.6, 0.4, 'lens', 'glass', at(0, 0, z1 - 1.6));
    [-1, 1].forEach(function (s) { lampLens(b, s * (W / 4 - 3.6), 0, z1 - 4.2, Math.min(H / 2 - 9.5, W / 4 - 4.9), true); [-1, 1].forEach(function (t) { b.bolt(V(s * (W / 2 - 6.4), t * (H / 2 - 13), z1 - 0.2), V(0, 0, 1), 2.6); }); });
    b.box(2.4, H - 16, 5, 0.6, 'housing', 'alloy', at(0, 0, z1 - 6), 0.4);
    /* yoke: saddle under the box, pivot bolts at the sides */
    both2(b, function (b, s) { b.ext(rp([[-8, -H / 2 - 7, 3], [8, -H / 2 - 7, 3], [8, 5, 7], [-8, 5, 7]], 18), 3, 0.7, 'bracket', 'steel', mul(at(s * (W / 2 + 1.2), 0, -10), rot('y', 90))); b.bolt(V(s * (W / 2 + 2.7), -2.5, -10), V(s, 0, 0), 5); });
    b.box(W + 5.4, 3, 16, 1, 'bracket', 'steel', at(0, -H / 2 - 5.5, -10), 0.7);
  });
  lampBracket(b, ctx, L, 24, 10, -H / 2 - 5);
});
function both2(b, fn) { fn(b, 1); fn(b, -1); }
add('headlight', 'baja', function (b, ctx, q) { /* square four-reflector LED pod */
  var L = lampFrame(ctx), S = q.size || 84, r = S * 0.2, o = S * 0.215;
  b.at(L.M, function () {
    b.ext(rrect(S, S, 9, 18), 14, 2, 'housing', 'alloy', at(0, 0, 6), [[-o, -o, r + 0.5], [o, -o, r + 0.5], [-o, o, r + 0.5], [o, o, r + 0.5]]);
    b.ext(rrect(S - 6, S - 6, 8, 18), 14, 2, 'housing', 'alloy', at(0, 0, -7));
    for (var i = -4; i <= 4; i++) b.box(S - 14, 2.6, 13, 0.8, 'housing', 'alloy', at(0, i * 7.6, -20), 0.6);
    [-1, 1].forEach(function (x) { [-1, 1].forEach(function (y) { lampLens(b, x * o, y * o, 11.6, r, true); b.bolt(V(x * (S / 2 - 6), y * (S / 2 - 6), 12.8), V(0, 0, 1), 3); }); });
    b.bolt(V(0, 0, 12.8), V(0, 0, 1), 3.4);
    b.ext(rrect(S - 11, S - 11, 7, 18), 1.6, 0.4, 'lens', 'glass', at(0, 0, 14.2));
    if (q.battery) b.ext(rrect(S - 10, 34, 5, 18), 26, 2, 'battery', 'plastic', at(0, -S / 2 - 6, -20));
  });
  lampBracket(b, ctx, L, 24, 14);
});
add('headlight', 'round', function (b, ctx, q) {
  var L = lampFrame(ctx), R = q.r || (ctx.geo.sizes.headlightBox && !q.stockSize ? clamp(ctx.geo.sizes.headlightBox[1] > 84 ? ctx.geo.sizes.headlightBox[1] / 2 : 42, 35, 90) : 42);
  b.at(L.M, function () {
    b.rev(V(0, 0, -40), V(0, 0, 1), [[0, 0], [R * 0.4, 1], [R * 0.75, 9], [R * 0.95, 24], [R, 40], [R, 50]], 'housing', 'plastic', 40);
    b.rev(V(0, 0, 8), V(0, 0, 1), [[R - 2, 0], [R + 3, 0], [R + 3.6, 1], [R + 3.6, 7], [R + 1.6, 9.4], [R - 2.4, 9.4], [R - 2.4, 0]], 'trim', 'steel', 40);
    if (q.halo) b.rev(V(0, 0, 13.4), V(0, 0, 1), [[R - 9, 0], [R - 8.4, 1.6], [R - 4.6, 1.6], [R - 4, 0]], 'lamp', 'lamp', 40);
    lampLens(b, 0, 0, 13, R - 2.4, !!q.led); bowlLens(b, 0, 0, 14, R - 2.4, 9);
  });
  lampBracket(b, ctx, L, 22, 26);
});
add('headlight', 'bar', function (b, ctx, q) { /* wide LED bar */
  var L = lampFrame(ctx), S = ctx.geo.sizes.headlightBox || [], W = q.w || Math.max(120, S[2] || 0), H = q.h || 38, D = 34, n = q.leds || Math.max(3, Math.round((W - 14) / (H - 8))), st = (W - 14) / n, r = Math.min(st, H - 10) / 2 - 1;
  b.at(L.M, function () {
    b.ext(rrect(W, H, 7, 18), 16, 1.6, 'housing', 'alloy', at(0, 0, 4), [rrect(W - 9, H - 9, 4, 20).reverse()]);
    b.ext(rrect(W - 3, H - 4, 6, 18), 8, 1, 'housing', 'alloy', at(0, 0, -6));
    for (var i = 0, m = Math.round(W / 11); i <= m; i++) b.cube(2.4, H - 8, D - 16, 'housing', 'alloy', at(-W / 2 + 7 + i * (W - 14) / m, 0, -16));
    for (i = 0; i < n; i++) lampLens(b, -W / 2 + 7 + st * (i + 0.5), 0, 9.2, r, true);
    b.ext(rrect(W - 9.4, H - 9.4, 4, 20), 1.4, 0.3, 'lens', 'glass', at(0, 0, 10.6));
    both2(b, function (b, s) { b.box(3, 24, 20, 1.2, 'bracket', 'steel', at(s * (W / 2 + 1.6), -4, -6), 0.5); b.bolt(V(s * (W / 2 + 3.1), 0, -6), V(s, 0, 0), 5); });
    b.box(W + 6, 3, 18, 1, 'bracket', 'steel', at(0, -H / 2 - 3.6, -6), 0.5);
  });
  lampBracket(b, ctx, L, 24, 6, -H / 2 - 3);
});
add('headlight', 'mask', function (b, ctx, q) { /* lamp set into an angular surround; scale sizes the lot */
  var L = lampFrame(ctx), z = q.scale || 1; if (z !== 1) L.M = mul(L.M, new T.Matrix4().makeScale(z, z, z));
  b.at(L.M, function () {
    var ctl = [[-70, 26, -14], [-60, 50, -12], [-46, 62, -10], [-20, 72, -8], [16, 74, -9], [40, 60, -16], [52, 34, -24]]; /* y, half width, z */
    function f(u, v) { var c = crAt(ctl, u), k = v * 2 - 1; return V(c[1] * k, c[0], c[2] + 16 - 30 * Math.pow(Math.abs(k), 2.4) * (0.5 + 0.5 * c[1] / 74)); }
    /* frame above, below and beside the lamp window */
    function part(u0, u1, v0, v1, nu, nv) { b.shell(function (u, v) { return f(lerp(u0, u1, u), lerp(1 - v1, 1 - v0, 1 - v)); }, nu, nv, 3, 'mask', 'plastic', at(0, 0, 0)); }
    function P2(u, v) { return f(u, v); }
    b.shell(function (u, v) { return P2(lerp(1, 0.70, u), v); }, 7, 16, 3, 'mask', 'plastic');
    b.shell(function (u, v) { return P2(lerp(0.40, 0, u), v); }, 7, 16, 3, 'mask', 'plastic');
    b.shell(function (u, v) { return P2(lerp(0.70, 0.40, u), v * 0.22); }, 5, 5, 3, 'mask', 'plastic');
    b.shell(function (u, v) { return P2(lerp(0.70, 0.40, u), 0.78 + v * 0.22); }, 5, 5, 3, 'mask', 'plastic');
    b.ext(rrect(84, 42, 8, 18), 24, 2, 'housing', 'plastic', at(0, 2, -9), [[-20, 0, 16.5], [20, 0, 16.5]]);
    b.ext(rrect(76, 36, 8, 18), 10, 2, 'housing', 'plastic', at(0, 2, -25));
    [-20, 20].forEach(function (x) { lampLens(b, x, 2, 1.6, 16, true); });
    b.ext(rrect(80, 38, 7, 18), 1.4, 0.3, 'lens', 'glass', at(0, 2, 4));
  });
  lampBracket(b, ctx, L, 24, 18);
});

/* ================= NUMBER PLATE ================= */
function panelOf(ctx, name) { return (ctx.geo.bodyPanels || []).filter(function (p) { return p.name === name; })[0]; }
function plateData(ctx) {
  /* front edge and trailing side edge, both read from the measured side outline */
  var bp = panelOf(ctx, 'numberPlate'), s = bp ? bp.sidePts : null, hw = bp ? Math.max(Math.abs(bp.zOuter), Math.abs(bp.zInner || 0)) : 90, F, K2;
  if (s && s.length === 7) {
    F = [s[1], [lerp(s[1][0], s[2][0], 0.33), lerp(s[1][1], s[2][1], 0.33)], [lerp(s[1][0], s[2][0], 0.66), lerp(s[1][1], s[2][1], 0.66)], s[2], s[3]];
    K2 = [[s[0][0] - 2, s[0][1]], [s[6][0] + 1, s[6][1]], [lerp(s[6][0], s[5][0], 0.55) + 2, lerp(s[6][1], s[5][1], 0.55)], [s[5][0] + 4, s[5][1]], [s[4][0] + 5, s[4][1]]];
  } else {
    /* any other outline: slice it across the fork line, front face and back edge at five heights, held off the tubes and clamps */
    var fr = frameOf(ctx.geo), ps = (s || [[-14, 30], [0, 34], [54, -150], [52, -190], [30, -196], [2, -30]].map(function (o) { var c = ctx.geo.points.forkUpperClamp || ctx.geo.points.headTop; return [c[0] + 46 + o[0], c[1] + 30 + o[1]]; })).map(function (q) { var v = fr.loc(q); return [v.x, v.y]; });
    var ya = Math.min.apply(null, ps.map(function (q) { return q[1]; })), yb = Math.max.apply(null, ps.map(function (q) { return q[1]; })); F = []; K2 = [];
    [0.985, 0.76, 0.5, 0.24, 0.015].forEach(function (t) {
      var y = lerp(ya, yb, t), xs = []; ps.forEach(function (q, i) { var w = ps[(i + 1) % ps.length]; if ((q[1] - y) * (w[1] - y) <= 0 && q[1] !== w[1]) xs.push(lerp(q[0], w[0], (y - q[1]) / (w[1] - q[1]))); });
      var near = fr.off + fr.R + 5, inClamp = (y > fr.upBot - 6 && y < fr.upTop + 14) || (y > fr.lowTop - fr.lowH - 6 && y < fr.lowTop + 6), k = Math.max(Math.min.apply(null, xs), inClamp ? near + 10 : near), x = Math.max(Math.max.apply(null, xs), k + 12);
      [[F, x], [K2, k]].forEach(function (c) { var v = V(c[1], y, 0).applyMatrix4(fr.M); c[0].push([v.x, v.y]); });
    });
  }
  return { F: F, K: K2, hw: hw };
}
/* flat centre, a sharp crease each side, wings folded back past the fork tubes; the foot is cut in an arch over the fender */
function plateFace(D, wid, arch, crown) {
  return function (u, v, lift) {
    var c = v * 2 - 1, A = Math.abs(c), uu = u * (1 - (arch === undefined ? 0.15 : arch) * Math.pow(1 - A * A, 0.8));
    if (crown) uu = 0.0 + uu + (1 - u) * crown * Math.pow(A, 6);
    var a = crAt(D.F, uu), k = crAt(D.K, uu), w = polyAt(wid, uu)[0] * D.hw - 13 * (1 - Math.sqrt(1 - Math.pow(1 - clamp(Math.min(u, 1 - u) / 0.07, 0, 1), 2))), cr = 2 / 3, e = A < cr ? 0.10 * Math.pow(A / cr, 2) : lerp(0.10, 1, (A - cr) / (1 - cr));
    return V(lerp(a[0], k[0], e) + (lift || 0), lerp(a[1], k[1], e) + (lift || 0) * 0.45, -c * w);
  };
}
var PW = [[0.80], [0.868], [0.85], [0.82], [0.83], [0.90], [1]];
function plateBolts(b, f) {
  b.bolt(f(0.80, 0.5, 0.2), V(1, 0.45, 0), 5);
  [0.3, 0.7].forEach(function (v) { b.bolt(f(0.1, v, 0.2), V(1, 0.45, 0), 4.5); });
}
add('numberPlate', 'shield', function (b, ctx, q) {
  var D = plateData(ctx), f = plateFace(D, q.wide ? [[0.84], [0.96], [0.98], [0.95], [0.92], [0.95], [1]] : PW, 0.15, 0.05);
  /* 24 columns put a mesh line on each crease */
  b.shell(function (u, v) { return f(u + 0.0338 * Math.sin(-2 * PI * u) * 3.6, v); }, 20, 24, 3, 'plate', 'plastic', null, null, 20);
  if (q.field !== false) b.shell(function (u, v) { return f(lerp(0.2, 0.7, u), lerp(0.215, 0.785, v), 1.1 * smooth(Math.min(u, 1 - u, v, 1 - v) * 14)); }, 10, 12, 1.2, 'field', 'plastic');
  plateBolts(b, f);
});
/* flat shield plate that fills the gap between the fork legs */
add('numberPlate', 'legs', function (b, ctx, q) {
  var F = frameOf(ctx.geo), hw = F.half - F.R - 3, y0 = F.lowTop + 4, y1 = F.upBot - 4, x = F.off + (q.forward || 6), M = mul(at(x, 0, 0), basis(V(0, 0, -1), V(0, 1, 0), V(1, 0, 0)));
  x = Math.max(x, 32); M = mul(at(x, 0, 0), basis(V(0, 0, -1), V(0, 1, 0), V(1, 0, 0)));
  b.at(F.M, function () {
    b.ext(rp([[-hw, y0, 5], [hw, y0, 5], [hw, y1 - 10, 5], [hw - 12, y1, 6], [-hw + 12, y1, 6], [-hw, y1 - 10, 5]], 16), 4, 1, 'plate', 'plastic', M);
    b.ext(rp([[-hw + 12, y0 + 12, 6], [hw - 12, y0 + 12, 6], [hw - 12, y1 - 18, 6], [-hw + 12, y1 - 18, 6]], 16), 2, 0.8, 'field', 'plastic', mul(at(2.2, 0, 0), M));
    [[y0 + 7, 1], [y1 - 8, 0.8]].forEach(function (r) { [-1, 1].forEach(function (s) { b.bolt(V(x + 2, r[0], s * (hw - 8) * r[1]), V(1, 0, 0), 4); }); });
  });
});
add('numberPlate', 'vented', function (b, ctx, q) {
  var D = plateData(ctx), f = plateFace(D, [[0.8], [0.92], [0.94], [0.92], [0.88], [0.9], [0.94]], 0.15, 0.05);
  /* built from panels and blades so the louvres are real openings */
  function pan(u0, u1, v0, v1, nu, nv) { b.shell(function (u, v) { return f(lerp(u0, u1, u), lerp(v0, v1, v)); }, nu, nv, 3, 'plate', 'plastic', null, null, 20); }
  var g = 1 / 6; pan(0, 0.17, 0, 1, 4, 24); pan(0.61, 1, 0, 1, 8, 24); pan(0.17, 0.61, 0.38, 0.62, 8, 4); pan(0.17, 0.61, 0, g, 8, 3); pan(0.17, 0.61, 1 - g, 1, 8, 3);
  for (var i = 0; i < 4; i++) { var u0 = 0.205 + i * 0.105; [[g - 0.004, 0.385], [0.615, 1.004 - g]].forEach(function (s) { b.shell(function (u, v) { var p = f(lerp(u0, u0 + 0.06, u), lerp(s[0], s[1], v)); p.x -= (1 - u) * 6; return p; }, 2, 4, 2.2, 'louvres', 'plastic'); }); }
  plateBolts(b, f);
});

/* ================= FRONT FENDER ================= */
/* centre line of the crown, back tip to front tip, read from the measured outlines and held clear of the lower clamp */
function fenderSpineIn10(ctx) {
  var F = frameOf(ctx.geo), bp = ctx.geo.bodyPanels || [], g = function (n) { return (bp.filter(function (p) { return p.name === n; })[0] || {}).sidePts; };
  var fr = g('frontFenderFront') || [[868, 672], [888, 684], [960, 693], [1035, 696], [1110, 675], [1200, 651], [1212, 636]];
  var re = g('frontFenderRear') || [[795, 647], [830, 652], [868, 640], [848, 602], [785, 543], [738, 531], [806, 622]];
  /* underside of the lower clamp */
  var a = V(4, F.lowTop - F.lowH - 7, 0).applyMatrix4(F.M), c = V(F.off + 16, F.lowTop - F.lowH - 7, 0).applyMatrix4(F.M);
  var S = [[re[5][0], re[5][1]], [lerp(re[5][0], re[6][0], 0.5) + 3, lerp(re[5][1], re[6][1], 0.5)], [re[6][0] - 3, re[6][1] - 10], [a.x, a.y - 1], [c.x, c.y], [fr[1][0] + 14, fr[1][1] - 1], fr[2], fr[3], fr[4], [lerp(fr[4][0], fr[5][0], 0.6), lerp(fr[4][1], fr[5][1], 0.6)], [fr[5][0], fr[5][1]], [fr[6][0] + 3, fr[6][1] + 7]];
  return { S: S, F: F, i0: 3, i1: 0, scale: 1, legs: 1 };
}
/* the same thing for any outline: crown line = top edge of the side view, tongue = its back edge */
function envelope(P, x) { var lo = 1e9, hi = -1e9; P.forEach(function (q, i) { var w = P[(i + 1) % P.length]; if ((q[0] - x) * (w[0] - x) <= 0 && q[0] !== w[0]) { var y = lerp(q[1], w[1], (x - q[0]) / (w[0] - q[0])); lo = Math.min(lo, y); hi = Math.max(hi, y); } }); return [lo, hi]; }
function fenderSpine(ctx) {
  var fp = panelOf(ctx, 'frontFenderFront') || panelOf(ctx, 'frontFender'), rp2 = panelOf(ctx, 'frontFenderRear');
  if (fp && rp2 && fp.sidePts.length === 14 && rp2.sidePts.length === 7) return fenderSpineIn10(ctx);
  var F = frameOf(ctx.geo), g = ctx.geo, A = g.points.frontAxle, y0 = F.lowTop - F.lowH - 7, a = V(4, y0, 0).applyMatrix4(F.M), c = V(F.off + 16, y0, 0).applyMatrix4(F.M);
  var P = fp ? fp.sidePts : [[0, 0], [90, 14], [170, 10], [260, -14], [350, -48], [365, -64], [340, -60], [250, -40], [150, -20], [60, -24], [0, -30]].map(function (o) { return [c.x + 16 + o[0], c.y + 2 + o[1]]; });
  var xs = P.map(function (q) { return q[0]; }), xe = Math.max.apply(null, xs), xb = Math.max(Math.min.apply(null, xs) + 4, c.x + 32), S = [], drop = 0, i, e;
  /* tongue behind the fork: lowest point up to the clamp */
  if (rp2) {
    var Q = rp2.sidePts, n = Q.length, lo = 0, hi = 0; Q.forEach(function (q, k) { if (q[1] < Q[lo][1] - 0.01 || (Math.abs(q[1] - Q[lo][1]) < 0.02 && q[0] < Q[lo][0])) lo = k; if (q[1] > Q[hi][1]) hi = k; });
    var ch = [1, -1].map(function (d) { var R = [], k = lo; for (;;) { R.push(Q[k]); if (k === hi) break; k = (k + d + n) % n; } return R; }).sort(function (m, w) { return m.reduce(function (t, q) { return t + q[0]; }, 0) / m.length - w.reduce(function (t, q) { return t + q[0]; }, 0) / w.length; })[0];
    var lim = a.y - 16; ch = ch.filter(function (q) { return q[1] < lim && q[0] < a.x - 6; }); if (ch.length < 2) ch = [Q[lo], [lerp(Q[lo][0], a.x, 0.6), lerp(Q[lo][1], a.y, 0.6)]];
    S = [polyAt(ch, 0), polyAt(ch, 0.5), polyAt(ch, 1)];
  } else S = [[a.x - 60, a.y - 34], [a.x - 34, a.y - 18], [a.x - 16, a.y - 9]];
  S.push([a.x, a.y - 1], [c.x, c.y]);
  for (i = 0; i < 7; i++) { var x = lerp(xb, xe - 3, i / 6); e = envelope(P, x); var pv = S[S.length - 1], pp = S[S.length - 2]; S.push([x, i === 6 ? Math.max(e[1], pv[1] + 1.3 * Math.min(0, pv[1] - pp[1]) - 2) : i < 2 ? Math.min(e[1], pv[1] + 0.62 * (x - pv[0])) : e[1]]); if (i > 0 && i < 5) drop = Math.max(drop, e[1] - e[0]); }
  return { S: S, F: F, i0: 3, noTongue: !rp2, scale: clamp(drop / 31, 0.7, 1.35), legs: Math.min(1.12, (F.half - F.R - 5) / 57) };
}
function sheet(b, S, W, D, o, ctx) { /* one moulding along spine S: half width W, side drop D */
  var A = ctx.geo.points.frontAxle, minR = ctx.geo.sizes.frontTireOD / 2 + 25, th = o.th || 3.2;
  function f(u, v) {
    var p = crAt(S, u), e = 0.002, a = crAt(S, Math.max(0, u - e)), c = crAt(S, Math.min(1, u + e)), tx = c[0] - a[0], ty = c[1] - a[1], L = Math.hypot(tx, ty) || 1, nx = -ty / L, ny = tx / L;
    var k = 1 - v * 2, w = crAt(W, u)[0], d = crAt(D, u)[0], ab = Math.abs(k);
    if (o.round1) w *= 0.30 + 0.70 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - clamp((1 - u) / o.round1, 0, 1), 2)));
    if (o.round0) w *= 0.3 + 0.7 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - clamp(u / o.round0, 0, 1), 2)));
    var drop = d * Math.pow(ab, o.pow || 2.8), fade = smooth(u * 7) * smooth((1 - u) * 3.2 - 0.12);
    if (o.rib) drop += o.rib * fade * smooth((ab - 0.2) / 0.1);               /* raised centre rib */
    if (o.ridge) drop -= o.ridge * fade * Math.exp(-Math.pow((ab - o.ridgeAt) / 0.1, 2));
    var x = p[0] - nx * drop, y = p[1] - ny * drop, r = Math.hypot(x - A[0], y - A[1]);
    if (r < minR + th) { x = A[0] + (x - A[0]) * (minR + th) / r; y = A[1] + (y - A[1]) * (minR + th) / r; }
    return V(x, y, k * w);
  }
  /* rows bunch up at both ends so the rounded tips stay smooth */
  b.shell(function (u, v) { return f(lerp(u, (1 - Math.cos(u * PI)) / 2, 0.8), v); }, o.nu || 34, 20, function (u) { return th * (0.4 + 0.6 * smooth(Math.min(u, 1 - u) * 9)); }, 'fender', 'plastic');
  return f;
}
function fender(b, ctx, q, o) {
  var K0 = fenderSpine(ctx), S = K0.S, F = K0.F, n = S.length - 1, th = 3.2;
  function cut(i0, i1, m) { var R = []; for (var i = 0; i <= m; i++) R.push(crAt(S, lerp(i0, i1, i / m) / n)); return R; }
  /* front beak: starts under the lower clamp */
  var B = cut(3.0, n, 12); if (o.tip) { var xa = B[4][0], xb = B[12][0], sc = (xb + o.tip - xa) / (xb - xa); B = B.map(function (p, i) { return i < 5 ? p : [xa + (p[0] - xa) * sc, p[1] + (o.lift || 0) * (p[0] - xa) / (xb - xa)]; }); }
  var hw = ctx.geo.sizes.frontFenderWidth / 2 || 68, leg = F.half - F.R - 5, dw = q.wedges === undefined ? o.wedges && !K0.noTongue : q.wedges, f = sheet(b, B, o.w.map(function (w, i) { return [i < 3 && K0.scale !== 1 ? Math.min(w * hw, leg) : w * hw]; }), o.d.map(function (d) { return [d[0] * K0.scale]; }), { round1: o.round || 0.22, rib: q.rib !== undefined ? q.rib : o.rib === undefined ? 3 : o.rib, ridge: o.ridge, ridgeAt: o.ridgeAt, pow: o.pow }, ctx);
  if (dw) [1, -1].forEach(function (s) { /* two stick-on wedges beside the rib */
    b.shell(function (u, v) { var c = lerp(0.36, lerp(0.80, 0.5, u), v), p = f(lerp(0.42, 0.74, u), s > 0 ? 0.5 + c / 2 : 0.5 - c / 2), d = 0.7 + (1 - K) * 4; p.y += d; return p; }, 8, 5, s > 0 ? 0.6 : -0.6, 'wedge', 'plastic');
  });
  [0.34, 0.66].forEach(function (v) { b.shell(function (u, k) { var p = f(lerp(0.3, 0.86, u), v); p.y -= th - 0.4 + k * 6 * Math.sin(u * PI); return p; }, 14, 1, 1.6, 'fender', 'plastic'); });
  /* tongue: a separate moulding down behind the fork, ending in a point */
  if (!K0.noTongue) {
    var R = cut(0, 3.05, 8).map(function (p, i) { return [p[0] - 1.5, p[1] - 3.6 * smooth((i - 4) / 4)]; });
    sheet(b, R, [12, 27, 38, 46, 52, 56, 57, 57, 57].map(function (w) { return [w * K0.legs]; }), [[1.5], [13], [25], [32], [34], [32], [26], [18], [13]], { round0: 0.10, ridge: 2.4, ridgeAt: 0.55, nu: 24 }, ctx);
  }
  /* four bolts up into the lower clamp, with sleeves */
  var yb = F.lowTop - F.lowH;
  b.at(F.M, function () { both(b, function (b) { [9, F.off + 2].forEach(function (x) { b.cyl(V(x, yb + 0.5, 24), V(x, yb - 9, 24), 7, 'spacers', 'alloy', 18); b.bolt(V(x, yb - 14, 24), V(0, -1, 0), 5); }); }); });
}
var FD = [[12], [14], [22], [28], [32], [33], [32], [29], [25], [20], [15], [9], [3]];
add('frontFender', 'mx', function (b, ctx, q) { fender(b, ctx, q, { w: [0.82, 0.82, 0.86, 0.94, 1, 1, 0.97, 0.92, 0.85, 0.77, 0.68, 0.58, 0.46], d: FD, wedges: true }); });
add('frontFender', 'beak', function (b, ctx, q) { fender(b, ctx, q, { w: [0.82, 0.82, 0.88, 1, 1.08, 1.08, 1.02, 0.93, 0.82, 0.7, 0.58, 0.46, 0.34], d: [[12], [14], [22], [26], [28], [28], [27], [25], [22], [18], [14], [9], [3]], tip: 30, lift: 12, rib: 0, ridge: 5, ridgeAt: 0.36, pow: 2.2 }); });
add('frontFender', 'short', function (b, ctx, q) { fender(b, ctx, q, { w: [0.82, 0.82, 0.86, 0.92, 0.95, 0.94, 0.9, 0.85, 0.8, 0.74, 0.68, 0.6, 0.5], d: FD, tip: -80, lift: 14, rib: 0, ridge: 3, ridgeAt: 0.5, round: 0.34 }); });

/* short guard that hugs the tyre and is held by stays from the fork legs: street and fat-tyre bikes */
add('frontFender', 'hugger', function (b, ctx, q) {
  var F = frameOf(ctx.geo), g = ctx.geo, A = F.axle, R = g.sizes.frontTireOD / 2 + (q.gap || 30), hw = Math.min((g.sizes.frontTireW || 80) / 2 + 12, F.half - F.R - 4), a0 = (q.from === undefined ? 40 : q.from), a1 = (q.to === undefined ? 178 : q.to), d = q.drop || 16;
  b.at(F.M, function () {
    b.shell(function (u, v) { var t = lerp(a1, a0, u) * PI / 180, k = 1 - v * 2, e = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(1 - clamp(Math.min(u, 1 - u) / 0.06, 0, 1), 2))) * 0.5 + 0.5), r = R + 3 + d * (1 - Math.pow(Math.abs(k), 3)); return V(A.x + Math.cos(t) * r, A.y + Math.sin(t) * r, k * hw * e); }, 30, 14, 3, 'fender', 'plastic');
    both(b, function (b) { [118, 78].forEach(function (t, i) { var c = Math.cos(t * PI / 180), s = Math.sin(t * PI / 180), p = V(A.x + c * (R + 5), A.y + s * (R + 5), hw - 1); if (i === 0) { var y = Math.min(p.y, F.outerBottom + 60), l = V(F.off, y, F.half - F.R + 1); b.tube([l, V(lerp(l.x, p.x, 0.5), lerp(l.y, p.y, 0.5), lerp(l.z, p.z, 0.5)), p], [6, 2.4], 'spacers', 'alloy', 10, V(0, 0, 1), 0.6); } else b.tube([V(F.off + 6, A.y + 74, F.half - 4), p], 3.2, 'spacers', 'alloy', 10); b.bolt(p.clone().add(V(0, 0, 2)), V(0, 0, 1), 4); }); });
  });
});

/* ================= FOOT BRAKE (bikes with a pedal instead of a left hand lever; does not steer) ================= */
FR['footBrake.pedal'] = 1;
BikeParts.add('footBrake', 'pedal', function (ctx, q) {
  q = q || {}; K = detail(ctx); var b = new Bld(ctx), P0 = ctx.geo.points, pg = P0.brakePedalPivot || P0.pegPivotR || P0.pegR || [380, 260, 110], pt = P0.pegTipR || [pg[0], pg[1], pg[2] + 90], L = q.length || 150, z = q.z || (pg[2] + 16), zt = Math.min(pt[2] - 12, z + 46);
  try {
    b.at(at(pg[0] + (P0.brakePedalPivot ? 0 : 22), pg[1] - (P0.brakePedalPivot ? 0 : 18), 0), function () {
      b.cyl(V(0, 0, z - 16), V(0, 0, z + 9), 11, 'pedal', 'alloy', 22); b.bolt(V(0, 0, z + 9), V(0, 0, 1), 8, true);
      b.tube(path3([[0, 0, z, 0], [L * 0.45, -8, z + 2, 50], [L * 0.82, 10, z + 6, 26], [L, 16, zt - 12, 0]]), function (t) { return [lerp(5, 4.4, t), lerp(9, 6, t)]; }, 'pedal', 'alloy', 14, V(0, 1, 0), 0.7);
      b.box(26, 9, 40, 3, 'pedal', 'alloy', at(L + 1, 17, zt), 1.4);
      for (var i = -2; i <= 2; i++) b.cube(22, 3, 2.4, 'tread', 'steel', at(L + 1, 22.6, zt + i * 7.6));
      /* arm to the master cylinder behind the pivot */
      b.tube([V(0, 0, z - 8), V(-14, 30, z - 8)], [4, 8], 'pedal', 'alloy', 12, V(1, 0, 0), 0.7);
      b.cyl(V(-14, 26, z - 8), V(-22, 62, z - 8), 3.4, 'hardware', 'steel', 12);
      b.rev(V(-20, 54, z - 8), V(-0.2, 1, 0), [[0, 0], [9, 0], [10.5, 2], [10.5, 40], [8, 44], [5, 44], [5, 50], [0, 50]], 'master', 'alloy', 22);
      b.box(22, 26, 20, 5, 'master', 'plastic', at(-50, 86, z - 8), 2); b.cyl(V(-42, 78, z - 8), V(-26, 74, z - 8), 4, 'hardware', 'rubber', 10);
      b.ring(V(0, 0, z - 14), V(0, 0, 1), 11, 14, 5, 'hardware', 'steel', 20);
    });
    var g = b.done(); g.children.forEach(function (m) { m.userData.steer = false; }); return g;
  } finally { K = 1; }
});

/* ================= HANDGUARDS ================= */
function guardShield(b, z0, len, h, x0, sweep, insert) { /* in the lever frame */
  function f(u, v, lift) {
    var z = z0 + u * len, y = (v - 0.5) * h * (0.62 + 0.38 * Math.sin(clamp(u * 1.15 + 0.12, 0, 1) * PI)) + 4 - u * 4, k = v * 2 - 1;
    return V(x0 + 9 * (1 - k * k) - sweep * Math.pow(u, 3.2) - 10 * Math.pow(1 - u, 4) + (lift || 0), y, z);
  }
  b.shell(function (u, v) { return f(u, v); }, 18, 10, 3, 'guard', 'plastic');
  if (insert) b.shell(function (u, v) { var c = lerp(0.30, 0.14, u); return f(lerp(0.16, 0.84, u), lerp(0.5 - c, 0.5 + c, v), 2.7); }, 12, 5, 1.4, 'insert', 'plastic');
}
add('handguards', 'open', function (b, ctx, q) {
  var BL = barLine(ctx), rb = BL.r, len = q.length || 220, h = q.height || 100;
  b.at(BL.F.M, function () { both(b, function (b) { b.at(barFrame(BL, BL.lever, 14), function () {
    guardShield(b, -30, len, h, 74, 26, true);
    /* clamp inboard of the lever, arm forward to the shield */
    b.ring(V(0, 0, -86), V(0, 0, 1), rb, rb + 6, 16, 'mount', 'alloy', 26); b.bolt(V(-rb - 4, -4, -78), V(-1, 0, 0), 5);
    b.tube(path3([[rb + 2, 0, -78, 0], [52, 2, -78, 20], [70, 3, -38, 14], [72, 3, 4, 0]]), [9, 4], 'mount', 'alloy', 14, V(1, 0, 0), 0.6);
    [-14, 0].forEach(function (z) { b.bolt(V(81.5, 4, z), V(1, 0, 0), 5); });
  }); }); });
});
add('handguards', 'wrap', function (b, ctx, q) {
  var BL = barLine(ctx), rb = BL.r;
  b.at(BL.F.M, function () { both(b, function (b) { b.at(barFrame(BL, BL.lever, 8), function () {
    var ze = BL.W - BL.lever;
    b.tube(path3([[0, 0, ze + 9, 0], [38, 0, ze + 9, 24], [74, 0, ze - 46, 40], [82, 1, 40, 60], [66, 2, -56, 40], [rb + 4, 0, -80, 0]], 9), [9, 4], 'bar', 'alloy', 14, V(0, 0, 1).clone().add(V(1, 0, 0.0)), 0.55);
    b.cyl(V(0, 0, ze + 1), V(0, 0, ze + 14), 11, 'bar', 'alloy', 24, 1.4); b.bolt(V(0, 0, ze + 14), V(0, 0, 1), 7);
    b.ring(V(0, 0, -88), V(0, 0, 1), rb, rb + 6, 16, 'bar', 'alloy', 26); b.bolt(V(-rb - 4, -4, -80), V(-1, 0, 0), 5);
    guardShield(b, -20, 176, 92, 88, 14);
    [20, 104].forEach(function (z) { b.bolt(V(97, 3, z), V(1, 0, 0), 5); });
  }); }); });
});

/* ================= MIRRORS ================= */
function mirrorPair(b, ctx, q, shape) {
  var BL = barLine(ctx), rb = BL.r;
  b.at(BL.F.M, function () { both(b, function (b) { b.at(barFrame(BL, BL.lever - 62, 0), function () {
    b.ring(V(0, 0, -8), V(0, 0, 1), rb, rb + 6, 16, 'arm', 'alloy', 26); b.bolt(V(-6, -rb - 4, 0), V(0, -1, 0), 5);
    b.cyl(V(6, rb + 2, 0), V(6, rb + 14, 0), 8, 'arm', 'alloy', 20); b.rev(V(6, rb + 14, 0), V(0, 1, 0), [[8.4, 0], [8.4, 5], [4.6, 8], [0, 8]], 'hardware', 'steel', 6, 20);
    b.tube(path3([[6, rb + 16, 0, 0], [8, 80, 14, 40], [20, 128, 76, 36], [18, 146, 96, 0]]), 4.6, 'arm', 'steel', 14);
  });
  /* head faces straight back whatever the bar sweep */
  var m = mul(barFrame(BL, BL.lever - 62, 0)), c = V(17, 156, 104).applyMatrix4(m), F = BL.F, back = V(-F.f.x, -F.u.x, 0).normalize(), up = V(F.f.y, F.u.y, 0).normalize();
  b.at(basis(new T.Vector3().crossVectors(up, back), up, back, c), function () {
    if (shape === 'round') {
      b.rev(V(0, 0, -16), V(0, 0, 1), [[0, 0], [20, 1], [36, 6], [44, 14], [46, 22], [46, 25], [44.6, 26], [43.6, 25]], 'shell', 'plastic', 40);
      b.rev(V(0, 0, 8.4), V(0, 0, 1), [[43.8, 0], [0, 0]], 'glass', 'steel', 40);
    } else {
      b.ext(rp([[-56, -26, 16], [48, -32, 16], [58, 24, 18], [-50, 32, 22]], 12), 24, 8, 'shell', 'plastic', at(0, 0, -4));
      b.ext(rp([[-50, -21, 13], [43, -26, 13], [52, 19, 15], [-45, 26, 18]], 12), 2, 0.4, 'glass', 'steel', at(0, 0, 7.6));
    }
    b.cyl(V(0, -4, -22), V(0, -4, -10), 8, 'arm', 'plastic', 18);
  }); }); });
}
add('mirrors', 'round', function (b, c, q) { mirrorPair(b, c, q, 'round'); });
add('mirrors', 'oblong', function (b, c, q) { mirrorPair(b, c, q, 'oblong'); });
})();
