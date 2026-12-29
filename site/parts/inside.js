/* parts/inside.js - "Inside views": window.BikeInside      (CONTRACT3.md)
   ============================================================================
   BikeInside.has(slotId, ctx)      true when this slot has an inside view and the part is fitted
   BikeInside.build(slotId, ctx)    THREE.Group in bike millimetres, put together, sitting where the real part sits.
        Each child is one piece at position 0,0,0 with
          child.userData.piece = {id, name, does, order, dir:[x,y,z], dist}    order 1 comes off first
        Pull apart: child.position = dir * dist * amount (0 to 1), or BikeInside.spread(group, amount).
        group.userData.inside = {slot, title, label, warning|null, typical:true, triangles, box, openBox}
        box = {min:[x,y,z], max} put together, openBox = fully apart. Aim the camera with these: THREE.Box3 in r128
        does not see where instanced copies are.
        Show label with the view, and warning too when there is one (batteries).
   BikeInside.info(slotId, ctx)     {title, label, warning} without building anything
   BikeInside.slots                 slot ids that can have a view

   ctx is the normal builder ctx for that slot (BikeParts.makeCtx). The outside skins are cut from the part the
   bike really shows, so its shape, place and colours follow the chosen variant; what is inside is a typical layout,
   sized from the part. Some views borrow parts of other slots (wheel, hub, chain). Their colours come from
   ctx.matOf(slotId, zoneId, kind) if the core offers it, else from the catalog's factory colours.
   Limits: 40,000 triangles a view, 15,000 with ctx.light. Many pieces are instanced. Nothing is cached:
   dispose a view like any other part.
   ============================================================================ */
(function () {
"use strict";
var W = window, T = W.THREE, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, abs = Math.abs, sqrt = Math.sqrt;
var CAP = 40000, CAP_LIGHT = 15000;
var LABEL = "Typical inside view, not measured from this exact model. Your part may look different inside.";
var BATTERY = "Don't open a battery pack. It can shock or burn you.";

/* ================= small maths ================= */
function V(x, y, z) { return Array.isArray(x) ? new T.Vector3(x[0], x[1], x[2] || 0) : new T.Vector3(x, y, z || 0); }
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return max(a, min(b, v)); }
function num(a, b) { return typeof a === "number" && isFinite(a) ? a : b; }
function mv(x, y, z) { return new T.Matrix4().makeTranslation(x || 0, y || 0, z || 0); }
function rx(a) { return new T.Matrix4().makeRotationX(a); }
function ry(a) { return new T.Matrix4().makeRotationY(a); }
function rz(a) { return new T.Matrix4().makeRotationZ(a); }
function mul() { var m = new T.Matrix4(); for (var i = 0; i < arguments.length; i++) if (arguments[i]) m.multiply(arguments[i]); return m; }
function basis(x, y, z, o) { var m = new T.Matrix4().makeBasis(x, y, z); if (o) m.setPosition(o); return m; }
/* local +Z along dir */
function aim(p, dir) { var z = V(dir.x === undefined ? dir : [dir.x, dir.y, dir.z]).normalize(), h = abs(z.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0), x = new T.Vector3().crossVectors(h, z).normalize(); return basis(x, new T.Vector3().crossVectors(z, x), z, p.isVector3 ? p : V(p)); }

/* ================= shapes: a soup is {p:[..], n:[..]}, nine numbers a triangle ================= */
function soup() { return { p: [], n: [] }; }
function push(S, a, b, c, na, nb, nc) { S.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); S.n.push(na[0], na[1], na[2], nb[0], nb[1], nb[2], nc[0], nc[1], nc[2]); }
function flat(S, a, b, c) {
  var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = sqrt(x * x + y * y + z * z);
  if (l < 1e-9) return; var n = [x / l, y / l, z / l]; push(S, a, b, c, n, n, n);
}
function add(S, Q, m) {
  var i, k = S.p.length, L = Q.p.length; if (!m) { for (i = 0; i < L; i++) { S.p.push(Q.p[i]); S.n.push(Q.n[i]); } return S; }
  var e = m.elements, r = new T.Matrix3().getNormalMatrix(m).elements, f = m.determinant() < 0;
  for (i = 0; i < L; i += 3) {
    var x = Q.p[i], y = Q.p[i + 1], z = Q.p[i + 2]; S.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
    x = Q.n[i]; y = Q.n[i + 1]; z = Q.n[i + 2]; var a = r[0] * x + r[3] * y + r[6] * z, b = r[1] * x + r[4] * y + r[7] * z, c = r[2] * x + r[5] * y + r[8] * z, l = sqrt(a * a + b * b + c * c) || 1; S.n.push(a / l, b / l, c / l);
  }
  if (f) for (i = k; i < S.p.length; i += 9) for (var j = 0; j < 3; j++) { x = S.p[i + 3 + j]; S.p[i + 3 + j] = S.p[i + 6 + j]; S.p[i + 6 + j] = x; x = S.n[i + 3 + j]; S.n[i + 3 + j] = S.n[i + 6 + j]; S.n[i + 6 + j] = x; }
  return S;
}
function join() { var S = soup(); for (var i = 0; i < arguments.length; i++) if (arguments[i]) add(S, arguments[i]); return S; }
/* profile [[radius, z], ...] about Z; going up in z on the outer face. a0..a1 = part of a turn, with end faces */
function lathe(pr, seg, a0, a1) {
  var S = soup(), i, j, n = pr.length, loop = abs(pr[0][0] - pr[n - 1][0]) + abs(pr[0][1] - pr[n - 1][1]) < 1e-6; if (loop && area2(pr.slice(0, -1)) < 0) pr = pr.slice().reverse(); // rings always face outwards
  var N = [], full = a1 === undefined, st = full ? 0 : a0, sw = full ? TAU : a1 - a0;
  for (i = 0; i < n - 1; i++) { var dr = pr[i + 1][0] - pr[i][0], dz = pr[i + 1][1] - pr[i][1], l = sqrt(dr * dr + dz * dz) || 1; N.push([dz / l, -dr / l]); }
  function vn(k, o) { if (o < 0 || o >= n - 1) { if (!loop) return N[k]; o = (o + n - 1) % (n - 1); } var a = N[k], b = N[o]; if (a[0] * b[0] + a[1] * b[1] < 0.78) return a; var x = a[0] + b[0], y = a[1] + b[1], q = sqrt(x * x + y * y); return [x / q, y / q]; }
  for (i = 0; i < n - 1; i++) {
    var A = pr[i], B = pr[i + 1]; if (abs(A[0] - B[0]) + abs(A[1] - B[1]) < 1e-6) continue; var na = vn(i, i - 1), nb = vn(i, i + 1);
    for (j = 0; j < seg; j++) {
      var t0 = st + sw * j / seg, t1 = st + sw * (j + 1) / seg, c0 = cos(t0), s0 = sin(t0), c1 = cos(t1), s1 = sin(t1);
      var a = [A[0] * c0, A[0] * s0, A[1]], b = [A[0] * c1, A[0] * s1, A[1]], c = [B[0] * c1, B[0] * s1, B[1]], d = [B[0] * c0, B[0] * s0, B[1]];
      var n0 = [na[0] * c0, na[0] * s0, na[1]], n1 = [na[0] * c1, na[0] * s1, na[1]], n2 = [nb[0] * c1, nb[0] * s1, nb[1]], n3 = [nb[0] * c0, nb[0] * s0, nb[1]];
      if (A[0] > 1e-6) push(S, a, b, c, n0, n1, n2); if (B[0] > 1e-6) push(S, a, c, d, n0, n2, n3);
    }
  }
  if (!full && loop) [0, 1].forEach(function (e) {
    var q = pr.slice(0, -1).map(function (p) { return new T.Vector2(p[0], p[1]); }), c = cos(e ? a1 : a0), s = sin(e ? a1 : a0), nn = e ? [-s, c, 0] : [s, -c, 0];
    T.ShapeUtils.triangulateShape(q, []).forEach(function (f) { var P = f.map(function (k) { return [q[k].x * c, q[k].x * s, q[k].y]; }), w = soup(); flat(w, P[0], P[1], P[2]); if (!w.n.length) return; if (w.n[0] * nn[0] + w.n[1] * nn[1] < 0) flat(S, P[0], P[2], P[1]); else add(S, w); });
  });
  return S;
}
function ringP(ri, ro, z0, z1, c) { c = c || 0; return c ? [[ri, z1], [ri, z0], [ro - c, z0], [ro, z0 + c], [ro, z1 - c], [ro - c, z1], [ri, z1]] : [[ri, z1], [ri, z0], [ro, z0], [ro, z1], [ri, z1]]; }
function ring(ri, ro, z0, z1, seg, c) { return lathe(ringP(ri, ro, z0, z1, c), seg); }
function rod(r, z0, z1, seg, c) { c = c === undefined ? min(0.8, r * 0.2) : c; return lathe(c ? [[0, z0], [r - c, z0], [r, z0 + c], [r, z1 - c], [r - c, z1], [0, z1]] : [[0, z0], [r, z0], [r, z1], [0, z1]], seg); }
function area2(o) { var a = 0; for (var i = 0, n = o.length; i < n; i++) { var b = o[(i + 1) % n]; a += o[i][0] * b[1] - b[0] * o[i][1]; } return a / 2; }
function ccw(o) { return area2(o) < 0 ? o.slice().reverse() : o; }
function circ(x, y, r, n, a) { for (var o = [], i = 0; i < n; i++) o.push([x + r * cos((a || 0) + TAU * i / n), y + r * sin((a || 0) + TAU * i / n)]); return o; }
function rrect(w, h, r, k, x, y) { var o = [], c = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; r = min(r, w / 2 - 0.01, h / 2 - 0.01); k = k || 2; for (var q = 0; q < 4; q++) for (var j = 0; j <= k; j++) { var a = (q + j / k) * PI / 2; o.push([(x || 0) + c[q][0] * (w / 2 - r) + cos(a) * r, (y || 0) + c[q][1] * (h / 2 - r) + sin(a) * r]); } return o; }
/* outline [[x,y]..] with holes, from z0 to z1, small bevel on the outer edge */
function plate(out, holes, z0, z1, bv) {
  var S = soup(), O = ccw(out), H = (holes || []).map(function (h) { return ccw(h).slice().reverse(); }), n = O.length, i;
  function nrm(L) { var m = L.length; return L.map(function (p, i) { var a = L[(i + m - 1) % m], b = L[(i + 1) % m], x = p[1] - a[1], y = a[0] - p[0], u = b[1] - p[1], v = p[0] - b[0], l = sqrt(x * x + y * y) || 1, k = sqrt(u * u + v * v) || 1; return { a: [x / l, y / l], b: [u / k, v / k] }; }); }
  function wall(L, za, zb, La) {
    var N = nrm(L), m = L.length; for (var i = 0; i < m; i++) {
      var j = (i + 1) % m, e = N[i].b, f = function (q) { var d = q.a[0] * q.b[0] + q.a[1] * q.b[1]; if (d < 0.8) return e; var x = q.a[0] + q.b[0], y = q.a[1] + q.b[1], l = sqrt(x * x + y * y); return [x / l, y / l]; }, p = f(N[i]), q = f(N[j]), A = (La || L)[i], B = (La || L)[j], sl = La ? (zb > za ? -1 : 1) * 0.7 : 0, k = La ? 0.71 : 1;
      var pn = [p[0] * k, p[1] * k, La ? (za < zb ? -0.7 : 0.7) : 0], qn = [q[0] * k, q[1] * k, pn[2]], lo = za < zb;
      var a = [A[0], A[1], za], b = [B[0], B[1], za], c = [L[j][0], L[j][1], zb], d = [L[i][0], L[i][1], zb];
      if (lo) { push(S, a, b, c, pn, qn, qn); push(S, a, c, d, pn, qn, pn); } else { push(S, a, c, b, pn, qn, qn); push(S, a, d, c, pn, pn, qn); }
    }
  }
  var C = O; bv = min(bv || 0, (z1 - z0) * 0.45);
  if (bv > 0) { var N = nrm(O); C = O.map(function (p, i) { var x = N[i].a[0] + N[i].b[0], y = N[i].a[1] + N[i].b[1], d = max(0.5, (x * x + y * y) / 2), k = bv / d; return [p[0] - x * k, p[1] - y * k]; }); wall(O, z0 + bv, z1 - bv); wall(O, z0, z0 + bv, C); wall(O, z1, z1 - bv, C); } else wall(O, z0, z1);
  H.forEach(function (h) { wall(h, z0, z1); });
  var all = C.slice(); H.forEach(function (h) { all = all.concat(h); });
  T.ShapeUtils.triangulateShape(C.map(function (p) { return new T.Vector2(p[0], p[1]); }), H.map(function (h) { return h.map(function (p) { return new T.Vector2(p[0], p[1]); }); })).forEach(function (f) {
    var a = all[f[0]], b = all[f[1]], c = all[f[2]]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) { var t = b; b = c; c = t; }
    var u = [0, 0, 1], d = [0, 0, -1]; push(S, [a[0], a[1], z1], [b[0], b[1], z1], [c[0], c[1], z1], u, u, u); push(S, [a[0], a[1], z0], [c[0], c[1], z0], [b[0], b[1], z0], d, d, d);
  });
  return S;
}
/* plain block, 12 triangles; x y z are its centre */
function cube(w, h, d, x, y, z) { return plate([[(x || 0) - w / 2, (y || 0) - h / 2], [(x || 0) + w / 2, (y || 0) - h / 2], [(x || 0) + w / 2, (y || 0) + h / 2], [(x || 0) - w / 2, (y || 0) + h / 2]], null, (z || 0) - d / 2, (z || 0) + d / 2); }
function hexNut(r, z0, z1, bore, seg) { return plate(circ(0, 0, r * 1.12, 6), bore ? [circ(0, 0, bore, seg || 10)] : null, z0, z1, min(0.8, (z1 - z0) * 0.2)); }
/* screw head on z = 0 facing +Z, shank below */
function screw(d, len, seg, hex) { return join(hex ? hexNut(d * 0.85, 0, d * 0.7) : lathe([[d * 0.8, 0], [d * 0.8, d * 0.8], [d * 0.7, d * 0.95], [d * 0.45, d * 0.95], [d * 0.45, d * 0.4], [0, d * 0.4]], seg), len ? rod(d / 2, -len, 0.01, seg > 8 ? 8 : 6, 0) : null); }
function tube(P, r, seg, closed) {
  var S = soup(), n = P.length, i, j, R = [], pr = null;
  for (i = 0; i < n; i++) {
    var t = (closed ? P[(i + 1) % n] : P[min(n - 1, i + 1)]).clone().sub(closed ? P[(i + n - 1) % n] : P[max(0, i - 1)]).normalize();
    if (!pr) { pr = abs(t.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0); } pr.addScaledVector(t, -pr.dot(t)).normalize(); var b = new T.Vector3().crossVectors(t, pr), row = [], rr = typeof r === "function" ? r(i / (n - 1)) : r;
    for (j = 0; j < seg; j++) { var c = cos(TAU * j / seg), s = sin(TAU * j / seg), nn = [pr.x * c + b.x * s, pr.y * c + b.y * s, pr.z * c + b.z * s]; row.push([[P[i].x + nn[0] * rr, P[i].y + nn[1] * rr, P[i].z + nn[2] * rr], nn]); }
    row.c = P[i]; row.t = t; R.push(row);
  }
  for (i = 0; i < (closed ? n : n - 1); i++) for (j = 0; j < seg; j++) { var A = R[i], B = R[(i + 1) % n], k = (j + 1) % seg; push(S, A[j][0], A[k][0], B[k][0], A[j][1], A[k][1], B[k][1]); push(S, A[j][0], B[k][0], B[j][0], A[j][1], B[k][1], B[j][1]); }
  if (!closed) [0, n - 1].forEach(function (e) { var q = R[e], c = [q.c.x, q.c.y, q.c.z]; for (j = 0; j < seg; j++) { var k = (j + 1) % seg; if (e) flat(S, c, q[j][0], q[k][0]); else flat(S, c, q[k][0], q[j][0]); } });
  return S;
}
function wire(pts, r, seg, n) { return tube(new T.CatmullRomCurve3(pts.map(function (p) { return V(p); }), false, "centripetal").getPoints(n || 10), r, seg || 6); }
/* coil spring about Z from z0 to z1, close-wound at both ends */
function coil(R, w, z0, z1, turns, per, seg) {
  var P = [], n = Math.round(turns * per), i, dead = min(1, turns * 0.12); z0 += w; z1 -= w;
  for (i = 0; i <= n; i++) { var t = i / n * turns, h, L = z1 - z0, e = w * 2.02, m = (L - 2 * e * dead) / (turns - 2 * dead); h = t < dead ? t * e : t > turns - dead ? L - (turns - t) * e : dead * e + (t - dead) * m; P.push(V(cos(t * TAU) * R, sin(t * TAU) * R, z0 + h)); }
  return tube(P, w, seg);
}

/* ================= the real part: build it once, take its skin ================= */
function level(ctx) { return ctx.level || (ctx.light ? 1 : 0); }
var FIN = { gloss: [0, 0.35], satin: [0, 0.45], matte: [0, 0.8], metallic: [0.6, 0.4], candy: [0.8, 0.3], wrinkle: [0, 0.6], chrome: [1, 0.08], anodised: [0.85, 0.36], anodized: [0.85, 0.36], raw: [1, 0.38] };
var BARE = { steel: ["#b4b8bd", "raw"], alloy: ["#a9adb3", "raw"], rubber: ["#17181a", "matte"], black: ["#151618", "satin"], copper: ["#b8703f", "raw"], glass: ["#c9d6dd", "gloss"], lamp: ["#fff6e6", "gloss"], screen: ["#0a0e13", "gloss"], plastic: ["#1c1d20", "satin"], powder: ["#1b1c1f", "gloss"], vinyl: ["#1d1e21", "matte"] };
function ownMat(hex, metal, rough, o) { var c = new T.Color(hex); c.convertSRGBToLinear(); var m = new T.MeshStandardMaterial(Object.assign({ color: c, metalness: metal, roughness: rough, side: T.DoubleSide }, o || {})); m.userData.hex = hex; m.userData.metal = metal; return m; }
function sibling(ctx, slot, r) {
  var made = {}, cat = ctx.catalog && ctx.catalog.slots && ctx.catalog.slots[slot], pc = (r.params && r.params.colors) || {};
  function get(s, z, k) {
    if (ctx.matOf) { var m = ctx.matOf(slot, z, k); if (m) return m; } var q = z + "|" + k; if (made[q]) return made[q];
    var d = ((cat && cat.zones) || []).filter(function (x) { return x.id === z; })[0], b = BARE[k] || BARE.powder, c = pc[z] || (d ? { hex: d.color, finish: d.finish } : null) || { hex: b[0], finish: b[1] }, f = FIN[c.finish || b[1]] || FIN.satin;
    return (made[q] = ownMat(c.hex || c, k === "rubber" ? 0 : f[0], f[1]));
  }
  return W.BikeParts.makeCtx(slot, r.family, r.params, { geo: ctx.geo, catalog: ctx.catalog, level: level(ctx), other: function (id) { return ctx.partParams(id); }, bank: { get: get, twin: function (m) { return m; } } });
}
function chosen(ctx, slot) {
  var c = ctx.catalog && ctx.catalog.slots; if (c && !c[slot]) return null; var a = ctx.geo && ctx.geo.absent; if (Array.isArray(a) && a.indexOf(slot) >= 0 && !(c && c[slot])) return null;
  var r = null; try { r = ctx.partParams(slot); } catch (e) {} if (!r || r.none || !W.BikeParts.get(slot, r.family)) return null; return r;
}
/* items: [{g:soup, m:[Matrix4..], inst:bool, mat, zone, kind}] in bike coordinates */
function skin(ctx, slot, o) {
  o = o || {}; var r = chosen(ctx, slot), out = { items: [], ud: {} }; if (!r) return out;
  var c = slot === ctx.slot && !o.detail ? ctx : sibling(ctx, slot, r), at0 = c.markers.length; if (slot === ctx.slot && c !== ctx) c.mat = ctx.mat;
  if (o.detail) c.detail = c.segScale = o.detail;
  var g = W.BikeParts.get(slot, o.family || r.family)(c, r.params || {}), cache = new Map(); if (!g || !g.isObject3D) return out;
  out.ud = g.userData; var bolts = c.markers.splice(at0); bolts.forEach(function (m) { if (!m.parent) g.add(m); }); g.updateMatrixWorld(true);
  function geoSoup(q) {
    var s = cache.get(q); if (s) return s; s = soup(); var P = q.attributes.position, N = q.attributes.normal, I = q.index, n = I ? I.count : P.count;
    if (!N) { q.computeVertexNormals(); N = q.attributes.normal; }
    for (var i = 0; i < n; i++) { var k = I ? I.getX(i) : i; s.p.push(P.getX(k), P.getY(k), P.getZ(k)); s.n.push(N.getX(k), N.getY(k), N.getZ(k)); }
    cache.set(q, s); return s;
  }
  g.traverse(function (m) {
    for (var q = m; q; q = q.parent) if (q.visible === false) return;
    if (m.userData.bolt) { var b = m.userData.bolt; out.items.push({ g: geoSoup(c.geoOf.bolt(b.head)), m: [m.matrixWorld.clone().multiply(new T.Matrix4().makeScale(b.size, b.size, b.size))], mat: c.mat(b.zone, b.kind), zone: b.zone, kind: b.kind, bolt: true }); return; }
    if (!m.isMesh) return; var mat = Array.isArray(m.material) ? m.material[0] : m.material, L = [m.matrixWorld.clone()], I = new T.Matrix4();
    if (m.isInstancedMesh) { L = []; for (var i = 0; i < m.count; i++) { m.getMatrixAt(i, I); L.push(m.matrixWorld.clone().multiply(I)); } }
    var z = m.userData.zone, k = (/\|([a-z]+)(\|i)?$/.exec(mat.name || "") || [])[1] || (mat.userData && mat.userData.k) || ""; for (q = m; !z && q; q = q.parent) z = q.userData.zone;
    out.items.push({ g: geoSoup(m.geometry), m: L, inst: !!m.isInstancedMesh, mat: mat, zone: z || "", kind: k });
  });
  g.traverse(function (m) { if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose(); }); return out;
}
/* every triangle as {mat, p, n}, one entry per zone and material. re: zones wanted, not: zones left out */
function open(sk, re, not, noBolts) {
  var by = {}, L = []; sk.items.forEach(function (it) {
    if (re && !re.test(it.zone)) return; if (not && not.test(it.zone)) return; if (noBolts && it.bolt) return;
    var k = it.zone + "|" + it.kind + "|" + it.mat.uuid, o = by[k]; if (!o) { o = by[k] = { mat: it.mat, zone: it.zone, kind: it.kind, p: [], n: [] }; L.push(o); } it.m.forEach(function (m) { add(o, it.g, m); });
  });
  return L;
}
function pick(L, f) { // f(x, y, z, nx, ny, nz, entry) of the middle of each triangle
  return L.map(function (s) { var o = { mat: s.mat, zone: s.zone, kind: s.kind, p: [], n: [] }, p = s.p, n = s.n; for (var i = 0; i < p.length; i += 9) if (f((p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 1] + p[i + 4] + p[i + 7]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3, (n[i] + n[i + 3] + n[i + 6]) / 3, (n[i + 1] + n[i + 4] + n[i + 7]) / 3, (n[i + 2] + n[i + 5] + n[i + 8]) / 3, s, i)) for (var k = i; k < i + 9; k++) { o.p.push(p[k]); o.n.push(n[k]); } return o; }).filter(function (s) { return s.p.length; });
}
/* same, but whole loose bodies (a bolt, a ring, a lug) at a time: f(box, entry) */
function pickWhole(L, f) {
  return L.map(function (s) {
    var n = s.p.length / 9, map = new Map(), up = [], i, j, id = []; function root(a) { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }
    for (i = 0; i < n; i++) { var v = []; for (j = 0; j < 3; j++) { var q = i * 9 + j * 3, k = Math.round(s.p[q] * 10) + "," + Math.round(s.p[q + 1] * 10) + "," + Math.round(s.p[q + 2] * 10), t = map.get(k); if (t === undefined) { t = up.length; up.push(t); map.set(k, t); } v.push(root(t)); } up[v[1]] = v[0]; up[root(v[2])] = root(v[0]); id.push(v[0]); }
    var box = {}; for (i = 0; i < n; i++) { var r = id[i] = root(id[i]), b = box[r] || (box[r] = { a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9] }); for (j = 0; j < 9; j++) { b.a[j % 3] = min(b.a[j % 3], s.p[i * 9 + j]); b.b[j % 3] = max(b.b[j % 3], s.p[i * 9 + j]); } }
    Object.keys(box).forEach(function (r) { var b = box[r]; b.c = [0, 1, 2].map(function (q) { return (b.a[q] + b.b[q]) / 2; }); b.s = [0, 1, 2].map(function (q) { return b.b[q] - b.a[q]; }); b.keep = f(b, s); });
    var o = { mat: s.mat, zone: s.zone, kind: s.kind, p: [], n: [] }; for (i = 0; i < n; i++) if (box[id[i]].keep) for (j = i * 9; j < i * 9 + 9; j++) { o.p.push(s.p[j]); o.n.push(s.n[j]); } return o;
  }).filter(function (s) { return s.p.length; });
}
/* splits a skin into its biggest lump and the lumps that stand well away from it */
function lumps(L) {
  var B = [], g = [], i, j, k = 0; pickWhole(L, function (b) { B.push(b); g.push(B.length - 1); return false; }); function root(a) { while (g[a] !== a) a = g[a]; return a; }
  for (i = 0; i < B.length; i++) for (j = 0; j < i; j++) if ([0, 1, 2].every(function (q) { return B[i].a[q] < B[j].b[q] + 12 && B[j].a[q] < B[i].b[q] + 12; })) g[root(i)] = root(j);
  var vol = {}, best = -1; B.forEach(function (b, i) { var r = root(i); vol[r] = (vol[r] || 0) + (b.s[0] + 1) * (b.s[1] + 1) * (b.s[2] + 1); if (best < 0 || vol[r] > vol[best]) best = r; });
  function take(f) { k = 0; return pickWhole(L, function () { return f(root(k++)); }); } return { main: take(function (r) { return r === best; }), rest: take(function (r) { return r !== best; }) };
}
/* keep the side where nrm.p >= d, cutting triangles that cross */
function cut(L, nrm, d) {
  return L.map(function (s) {
    var o = { mat: s.mat, zone: s.zone, kind: s.kind, p: [], n: [] }, p = s.p, n = s.n;
    for (var i = 0; i < p.length; i += 9) {
      var h = [], c = 0, j; for (j = 0; j < 3; j++) { h.push(p[i + j * 3] * nrm.x + p[i + j * 3 + 1] * nrm.y + p[i + j * 3 + 2] * nrm.z - d); if (h[j] >= 0) c++; }
      if (!c) continue; if (c === 3) { for (j = i; j < i + 9; j++) { o.p.push(p[j]); o.n.push(n[j]); } continue; }
      var P = []; for (j = 0; j < 3; j++) { var a = i + j * 3, b = i + (j + 1) % 3 * 3, ha = h[j], hb = h[(j + 1) % 3]; if (ha >= 0) P.push([p[a], p[a + 1], p[a + 2], n[a], n[a + 1], n[a + 2]]); if ((ha >= 0) !== (hb >= 0)) { var t = ha / (ha - hb), q = []; for (var k = 0; k < 3; k++) q.push(lerp(p[a + k], p[b + k], t)); for (k = 0; k < 3; k++) q.push(lerp(n[a + k], n[b + k], t)); P.push(q); } }
      for (j = 1; j < P.length - 1; j++) [P[0], P[j], P[j + 1]].forEach(function (q) { o.p.push(q[0], q[1], q[2]); o.n.push(q[3], q[4], q[5]); });
    }
    return o;
  }).filter(function (s) { return s.p.length; });
}
function localise(L, inv) { return L.map(function (s) { var o = add({ p: [], n: [] }, s, inv); return { mat: s.mat, zone: s.zone, kind: s.kind, p: o.p, n: o.n }; }); }
function bounds(L) { var a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], c = 0; L.forEach(function (s) { for (var i = 0; i < s.p.length; i++) { var k = i % 3, v = s.p[i]; if (v < a[k]) a[k] = v; if (v > b[k]) b[k] = v; c++; } }); return c ? { a: a, b: b, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], s: [b[0] - a[0], b[1] - a[1], b[2] - a[2]] } : null; }
function mainMat(L) { var b = null, m = -1; L.forEach(function (s) { if (s.p.length > m) { m = s.p.length; b = s.mat; } }); return b; }

/* silhouette of a soup in its own x,y: outline(d) = the edge moved in by d mm */
function shadow(L) {
  var B = bounds(L), st = max(1.2, max(B.s[0], B.s[1]) / 130), nx = Math.ceil(B.s[0] / st) + 7, ny = Math.ceil(B.s[1] / st) + 7, x0 = B.a[0] - 3 * st, y0 = B.a[1] - 3 * st, M = new Uint8Array(nx * ny), i, j;
  L.forEach(function (s) {
    var p = s.p; for (var q = 0; q < p.length; q += 9) {
      var ax = (p[q] - x0) / st, ay = (p[q + 1] - y0) / st, bx = (p[q + 3] - x0) / st, by = (p[q + 4] - y0) / st, cx = (p[q + 6] - x0) / st, cy = (p[q + 7] - y0) / st, D = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      [[ax, ay, bx, by], [bx, by, cx, cy], [cx, cy, ax, ay]].forEach(function (e) { var n = Math.ceil(max(abs(e[2] - e[0]), abs(e[3] - e[1]))) + 1; for (var k = 0; k <= n; k++) M[Math.round(lerp(e[1], e[3], k / n)) * nx + Math.round(lerp(e[0], e[2], k / n))] = 1; });
      if (abs(D) < 1) continue; for (var y = Math.floor(min(ay, by, cy)); y <= max(ay, by, cy); y++) for (var x = Math.floor(min(ax, bx, cx)); x <= max(ax, bx, cx); x++) { var u = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / D, v = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / D; if (u >= 0 && v >= 0 && u + v <= 1) M[y * nx + x] = 1; }
    }
  });
  var out = new Uint8Array(nx * ny), Q = [0]; out[0] = 1; while (Q.length) { var k = Q.pop(), X = k % nx, Y = (k / nx) | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var a = X + d[0], b = Y + d[1], w = b * nx + a; if (a < 0 || b < 0 || a >= nx || b >= ny || out[w] || M[w]) return; out[w] = 1; Q.push(w); }); }
  var F = new Float32Array(nx * ny); for (i = 0; i < F.length; i++) F[i] = out[i] ? 0 : 1e6;
  function rel(a, b, c) { if (F[b] + c < F[a]) F[a] = F[b] + c; }
  for (j = 1; j < ny - 1; j++) for (i = 1; i < nx - 1; i++) { k = j * nx + i; rel(k, k - 1, 1); rel(k, k - nx, 1); rel(k, k - nx - 1, 1.41); rel(k, k - nx + 1, 1.41); }
  for (j = ny - 2; j > 0; j--) for (i = nx - 2; i > 0; i--) { k = j * nx + i; rel(k, k + 1, 1); rel(k, k + nx, 1); rel(k, k + nx + 1, 1.41); rel(k, k + nx - 1, 1.41); }
  function depth(x, y) { var a = (x - x0) / st, b = (y - y0) / st, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= nx - 1 || j >= ny - 1) return -1; a -= i; b -= j; k = j * nx + i; return (lerp(lerp(F[k], F[k + 1], a), lerp(F[k + nx], F[k + nx + 1], a), b) - 0.5) * st; }
  function outline(d) { // marching squares, longest loop
    var lv = max(0.02, d / st + 0.5), next = {}, from = {}, pts = {};
    function edge(i, j, h) { var a = j * nx + i, b = h ? a + 1 : a + nx, key = a * 2 + (h ? 0 : 1); if (!pts[key]) { var t = (lv - F[a]) / (F[b] - F[a]); pts[key] = h ? [x0 + (i + t) * st, y0 + j * st] : [x0 + i * st, y0 + (j + t) * st]; } return key; }
    for (var j = 0; j < ny - 1; j++) for (var i = 0; i < nx - 1; i++) {
      var a = j * nx + i, c = (F[a] >= lv ? 1 : 0) | (F[a + 1] >= lv ? 2 : 0) | (F[a + nx + 1] >= lv ? 4 : 0) | (F[a + nx] >= lv ? 8 : 0); if (!c || c === 15) continue;
      var E = [function () { return edge(i, j, 1); }, function () { return edge(i + 1, j, 0); }, function () { return edge(i, j + 1, 1); }, function () { return edge(i, j, 0); }];
      ({ 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[2, 0]], 10: [[0, 1], [2, 3]], 11: [[2, 1]], 12: [[1, 3]], 13: [[1, 0]], 14: [[0, 3]] })[c].forEach(function (s) { next[E[s[1]]()] = E[s[0]](); });
    }
    var best = null, seen = {}; Object.keys(next).forEach(function (s) { if (seen[s]) return; var L = [], k = s; while (k !== undefined && !seen[k]) { seen[k] = 1; L.push(pts[k]); k = next[k]; } if (L.length > 5 && (!best || abs(area2(L)) > abs(area2(best)))) best = L; });
    if (!best) return null;
    for (var q = 0; q < 2; q++) best = best.map(function (p, i) { var n = best.length, a = best[(i + n - 1) % n], b = best[(i + 1) % n]; return [(a[0] + b[0] + 2 * p[0]) / 4, (a[1] + b[1] + 2 * p[1]) / 4]; });
    return ccw(thinLine(best, 0.45 * st));
  }
  return { b: B, step: st, depth: depth, outline: outline };
}
function thinLine(L, tol) { // Douglas-Peucker on a loop
  var n = L.length, a = 0, b = 0, m = -1, i; for (i = 0; i < n; i++) { var d = Math.hypot(L[i][0] - L[0][0], L[i][1] - L[0][1]); if (d > m) { m = d; b = i; } }
  function go(P) { var s = P[0], e = P[P.length - 1], l = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, w = 0, k = 0; for (var i = 1; i < P.length - 1; i++) { var d = abs((e[0] - s[0]) * (P[i][1] - s[1]) - (e[1] - s[1]) * (P[i][0] - s[0])) / l; if (d > w) { w = d; k = i; } } return w > tol ? go(P.slice(0, k + 1)).slice(0, -1).concat(go(P.slice(k))) : [s, e]; }
  var o = go(L.slice(0, b + 1)).slice(0, -1).concat(go(L.slice(b).concat([L[0]])).slice(0, -1)); return o.length > 2 ? o : L;
}
/* long axis of a shape in its x,y: smallest box round the points -> {c:[x,y], a:[ux,uy] along the long side, L, H} */
function longBox(L) {
  var P = [], best = null; L.forEach(function (s) { for (var i = 0; i < s.p.length; i += 3) P.push([s.p[i], s.p[i + 1]]); });
  for (var d = 0; d < 90; d += 1) { var c = cos(d * PI / 180), s = sin(d * PI / 180), a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (var i = 0; i < P.length; i++) { var u = P[i][0] * c + P[i][1] * s, v = P[i][1] * c - P[i][0] * s; if (u < a) a = u; if (u > b) b = u; if (v < e) e = v; if (v > f) f = v; } var A = (b - a) * (f - e); if (!best || A < best.A - 1) best = { A: A, c: c, s: s, u: (a + b) / 2, v: (e + f) / 2, L: b - a, H: f - e }; }
  var o = { c: [best.u * best.c - best.v * best.s, best.u * best.s + best.v * best.c], a: [best.c, best.s], L: best.L, H: best.H }; if (o.H > o.L) { o.a = [-best.s, best.c]; o.L = best.H; o.H = best.L; } return o;
}

/* ================= fewer triangles: edge collapse, used only when a view is over its limit ================= */
function thin(S, target) {
  var P = S.p, nT = P.length / 9, map = new Map(), X = [], F = [], i, j, k, t;
  if (nT < 20 || target >= nT) return S;
  for (t = 0; t < nT; t++) { var f = []; for (j = 0; j < 3; j++) { i = t * 9 + j * 3; var key = Math.round(P[i] * 20) + "," + Math.round(P[i + 1] * 20) + "," + Math.round(P[i + 2] * 20), v = map.get(key); if (v === undefined) { v = X.length; map.set(key, v); X.push([P[i], P[i + 1], P[i + 2]]); } f.push(v); } if (f[0] !== f[1] && f[1] !== f[2] && f[0] !== f[2]) F.push(f); }
  function nor(a, b, c) { var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = sqrt(x * x + y * y + z * z); return l < 1e-10 ? null : [x / l, y / l, z / l, l / 2]; }
  var Q = X.map(function () { return new Float64Array(10); }), live = F.length, dead = new Uint8Array(X.length);
  function plane(q, n, d, w) { q[0] += w * n[0] * n[0]; q[1] += w * n[0] * n[1]; q[2] += w * n[0] * n[2]; q[3] += w * n[0] * d; q[4] += w * n[1] * n[1]; q[5] += w * n[1] * n[2]; q[6] += w * n[1] * d; q[7] += w * n[2] * n[2]; q[8] += w * n[2] * d; q[9] += w * d * d; }
  function err(a, b, x) { function s(i) { return a[i] + b[i]; } return s(0) * x[0] * x[0] + 2 * s(1) * x[0] * x[1] + 2 * s(2) * x[0] * x[2] + 2 * s(3) * x[0] + s(4) * x[1] * x[1] + 2 * s(5) * x[1] * x[2] + 2 * s(6) * x[1] + s(7) * x[2] * x[2] + 2 * s(8) * x[2] + s(9); }
  var ec = new Map(), ek = function (a, b) { return a < b ? a * 1e6 + b : b * 1e6 + a; };
  F.forEach(function (f) { for (var j = 0; j < 3; j++) { var e = ek(f[j], f[(j + 1) % 3]); ec.set(e, (ec.get(e) || 0) + 1); } });
  F.forEach(function (f) { var n = nor(X[f[0]], X[f[1]], X[f[2]]); if (!n) return; var d = -(n[0] * X[f[0]][0] + n[1] * X[f[0]][1] + n[2] * X[f[0]][2]); for (var j = 0; j < 3; j++) { plane(Q[f[j]], n, d, 1); var a = f[j], b = f[(j + 1) % 3]; if (ec.get(ek(a, b)) !== 2) { var e = [X[b][0] - X[a][0], X[b][1] - X[a][1], X[b][2] - X[a][2]], m = nor([0, 0, 0], e, [n[0], n[1], n[2]]); if (m) { var g = -(m[0] * X[a][0] + m[1] * X[a][1] + m[2] * X[a][2]); plane(Q[a], m, g, 30); plane(Q[b], m, g, 30); } } } });
  for (var pass = 0; pass < 60 && live > target; pass++) {
    var at = X.map(function () { return []; }); F.forEach(function (f, i) { if (f) for (var j = 0; j < 3; j++) at[f[j]].push(i); });
    var E = [], seen = new Set(); F.forEach(function (f) { if (!f) return; for (var j = 0; j < 3; j++) { var a = f[j], b = f[(j + 1) % 3], e = ek(a, b); if (seen.has(e)) continue; seen.add(e); var A = X[a], B = X[b], c = [A, B, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2]], m = 1e99, w = null; c.forEach(function (x) { var q = err(Q[a], Q[b], x); if (q < m) { m = q; w = x; } }); E.push([m + 1e-6 * Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]), a, b, w]); } });
    E.sort(function (a, b) { return a[0] - b[0]; }); var lock = new Uint8Array(X.length), did = 0, lim = max(20, E.length * 0.25);
    for (k = 0; k < E.length && k < lim && live > target; k++) {
      var a = E[k][1], b = E[k][2], x = E[k][3]; if (lock[a] || lock[b] || dead[a] || dead[b]) continue; var ok = true;
      [a, b].forEach(function (v) { at[v].forEach(function (i) { var f = F[i]; if (!f || !ok || (f.indexOf(a) >= 0 && f.indexOf(b) >= 0)) return; var o = nor(X[f[0]], X[f[1]], X[f[2]]), n = nor.apply(null, f.map(function (q) { return q === v ? x : X[q]; })); if (!o) return; if (!n || o[0] * n[0] + o[1] * n[1] + o[2] * n[2] < 0.3) ok = false; }); });
      if (!ok) continue; X[a] = x.slice(); for (j = 0; j < 10; j++) Q[a][j] += Q[b][j]; dead[b] = 1; did++;
      at[b].forEach(function (i) { var f = F[i]; if (!f) return; if (f.indexOf(a) >= 0) { F[i] = null; live--; } else f[f.indexOf(b)] = a; });
      at[a].concat(at[b]).forEach(function (i) { var f = F[i]; if (f) f.forEach(function (v) { lock[v] = 1; }); }); lock[a] = lock[b] = 1;
    }
    if (!did) break;
  }
  /* new smooth normals, sharp above 38 degrees */
  var N = X.map(function () { return []; }), G = F.filter(Boolean), o = soup(); G.forEach(function (f) { f.nn = nor(X[f[0]], X[f[1]], X[f[2]]); if (f.nn) f.forEach(function (v) { N[v].push(f.nn); }); });
  G.forEach(function (f) { if (!f.nn) return; for (var j = 0; j < 3; j++) { var x = 0, y = 0, z = 0; N[f[j]].forEach(function (n) { if (n[0] * f.nn[0] + n[1] * f.nn[1] + n[2] * f.nn[2] > 0.79) { x += n[0] * n[3]; y += n[1] * n[3]; z += n[2] * n[3]; } }); var l = sqrt(x * x + y * y + z * z) || 1; o.p.push(X[f[j]][0], X[f[j]][1], X[f[j]][2]); o.n.push(x / l, y / l, z / l); } });
  return o;
}

/* ================= a view: pieces, layout, meshes ================= */
function View(ctx, slot, M) { this.ctx = ctx; this.slot = slot; this.M = M || new T.Matrix4(); this.list = []; this.by = {}; this.own = {}; this.lite = level(ctx) > 0; }
View.prototype.seg = function (n) { return this.lite ? max(6, Math.round(n * 0.5)) : n; };
var OWN = { pcb: ["#1d7a48", 0, 0.45], cellA: ["#2f78c4", 0, 0.4], cellB: ["#1f4f8f", 0, 0.4], cap: ["#23272d", 0.1, 0.4], magN: ["#7d848c", 0.9, 0.3], magS: ["#4e545b", 0.9, 0.34], gold: ["#d9a63c", 0.9, 0.35], orange: ["#e8761c", 0, 0.5], red: ["#c62a20", 0, 0.45], blue: ["#2559b8", 0, 0.45], yellow: ["#e3bb2c", 0, 0.5], white: ["#e8eaed", 0, 0.5], grey: ["#8b9199", 0, 0.6], pad: ["#4a3f38", 0.1, 0.9], strip: ["#d3d7da", 1, 0.3], lam: ["#7b8188", 0.85, 0.48], chip: ["#17191c", 0, 0.4], paper: ["#d8cfae", 0, 0.8], glow: ["#f4f7fa", 0, 0.6], tubeR: ["#3c4046", 0, 0.75], brass: ["#c9a14a", 1, 0.32], enamel: ["#c4682c", 0.75, 0.34] };
View.prototype.mat = function (k) {
  if (k && k.isMaterial) return k; if (OWN[k]) { var o = OWN[k]; return this.own[k] || (this.own[k] = ownMat(o[0], o[1], o[2])); }
  return this.ctx.mat("inside_" + k, k); // steel, alloy, copper, rubber, plastic, black, glass, screen, lamp: the core's bare looks
};
function Piece(v, id, name, does) { this.v = v; this.id = id; this.name = name; this.does = does; this.b = []; this.inst = []; this.off = V(0, 0, 0); }
View.prototype.piece = function (id, name, does) { var p = new Piece(this, id, name, does); this.list.push(p); this.by[id] = p; return p; };
Piece.prototype.bin = function (mat, raw) { for (var i = 0; i < this.b.length; i++) if (this.b[i].mat === mat && this.b[i].raw === !!raw) return this.b[i]; var o = { mat: mat, raw: !!raw, p: [], n: [] }; this.b.push(o); return o; };
Piece.prototype.add = function (S, k, m) { add(this.bin(this.v.mat(k)), S, m ? mul(this.v.M, m) : this.v.M); return this; };
Piece.prototype.raw = function (L, k) { var me = this; L.forEach(function (s) { if (s.p.length) add(me.bin(k ? me.v.mat(k) : s.mat, true), s); }); return this; };
Piece.prototype.many = function (S, k, ms) { var M = this.v.M; if (ms.length) this.inst.push({ g: S, mat: this.v.mat(k), m: ms.map(function (m) { return mul(M, m); }) }); return this; };
Piece.prototype.rawInst = function (items) { var me = this; items.forEach(function (it) { if (it.inst) me.inst.push({ g: it.g, mat: it.mat, m: it.m, raw: true }); else it.m.forEach(function (m) { add(me.bin(it.mat, true), it.g, m); }); }); return this; };
Piece.prototype.empty = function () { return !this.inst.length && !this.b.some(function (s) { return s.p.length; }); };
Piece.prototype.move = function (dir, d) { this.off.addScaledVector(dir, d); return this; };
Piece.prototype.tris = function () { var n = 0; this.b.forEach(function (s) { n += s.p.length / 9; }); this.inst.forEach(function (s) { n += s.g.p.length / 9 * s.m.length; }); return n; };
Piece.prototype.ext = function (ax) {
  var a = 1e9, b = -1e9, i, h, o = this.off.dot(ax); this.b.forEach(function (s) { for (i = 0; i < s.p.length; i += 3) { h = s.p[i] * ax.x + s.p[i + 1] * ax.y + s.p[i + 2] * ax.z; if (h < a) a = h; if (h > b) b = h; } });
  this.inst.forEach(function (s) { var B = bounds([s.g]); s.m.forEach(function (m) { for (var q = 0; q < 8; q++) { h = V(q & 1 ? B.a[0] : B.b[0], q & 2 ? B.a[1] : B.b[1], q & 4 ? B.a[2] : B.b[2]).applyMatrix4(m).dot(ax); if (h < a) a = h; if (h > b) b = h; } }); }); return [a + o, b + o];
};
View.prototype.dir = function (x, y, z) { return V(x, y, z).transformDirection(this.M); };
/* sets of piece ids in order along ax. The anchor stays, the others move just far enough to stand clear, so nothing crosses on the way */
View.prototype.line = function (ax, sets, anchor, gap, wide) { // wide: {pieceId: its own gap}
  var me = this, L = sets.map(function (s) { return [].concat(s).map(function (id) { return me.by[id]; }).filter(function (p) { return p && !p.empty(); }); }), ai = 0;
  sets.forEach(function (s, i) { if ([].concat(s).indexOf(anchor) >= 0) ai = i; }); var g0 = gap === undefined ? 9 : gap; wide = wide || {};
  function ext(S) { var a = 1e9, b = -1e9; S.forEach(function (p) { var e = p.ext(ax); a = min(a, e[0]); b = max(b, e[1]); }); return [a, b]; }
  [1, -1].forEach(function (sg) { var e = ext(L[ai]), edge = sg > 0 ? e[1] : e[0]; for (var i = ai + sg; i >= 0 && i < L.length; i += sg) { if (!L[i].length) continue; var q = ext(L[i]), sh; gap = wide[[].concat(sets[i])[0]] || g0; sh = sg > 0 ? edge + gap - q[0] : q[1] - (edge - gap); sh = max(sh, gap * 0.7); L[i].forEach(function (p) { p.move(ax, sg * sh); }); edge = sg > 0 ? q[1] + sh : q[0] - sh; } });
};
View.prototype.done = function (title, label, warning) {
  var me = this, g = new T.Group(), cap = this.lite ? CAP_LIGHT : CAP, tot = 0, seen = 0, ctx = this.ctx; this.list = this.list.filter(function (p) { return !p.empty(); });
  this.list.forEach(function (p) { tot += p.tris(); });
  function sum() { tot = 0; me.list.forEach(function (p) { tot += p.tris(); }); }
  function skins() { // thin the big skins evenly
    var raw = 0, big = function (s) { return !s.keep && s.p.length / 9 > 150; }; me.list.forEach(function (p) { p.b.forEach(function (s) { if (big(s)) raw += s.p.length / 9; }); }); if (tot <= cap || !raw) return; var k = max(0.08, (raw - (tot - cap * 0.985)) / raw);
    me.list.forEach(function (p) { p.b.forEach(function (s) { if (big(s)) { var q = thin(s, Math.floor(s.p.length / 9 * k)); s.p = q.p; s.n = q.n; } }); }); sum();
  }
  function copies(least) { // thin the shape that is repeated many times
    var raw = 0, fat = function (s) { return s.g.p.length / 9 >= 24 && s.m.length > 12; }; me.list.forEach(function (p) { p.inst.forEach(function (s) { if (fat(s)) raw += s.g.p.length / 9 * s.m.length; }); }); if (tot <= cap || !raw) return; var k = max(least, (raw - (tot - cap * 0.985)) / raw);
    me.list.forEach(function (p) { p.inst.forEach(function (s) { if (fat(s)) s.g = thin(s.g, Math.floor(s.g.p.length / 9 * k)); }); }); sum();
  }
  if (this.copiesFirst) copies(0.27); skins(); copies(0.3);
  function geo(S) { var q = new T.BufferGeometry(); q.setAttribute("position", new T.BufferAttribute(new Float32Array(S.p), 3)); q.setAttribute("normal", new T.BufferAttribute(new Float32Array(S.n), 3)); q.computeBoundingSphere(); q.computeBoundingBox(); return q; }
  function box(t) { var a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; me.list.forEach(function (p) { [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)].forEach(function (x, i) { var e = p.ext(x), o = t ? 0 : p.off.dot(x); a[i] = min(a[i], e[0] - o); b[i] = max(b[i], e[1] - o); }); }); return { min: a, max: b }; }
  this.list.forEach(function (p) {
    var c = new T.Group(), d = p.off.length(), u = d > 1e-6 ? p.off.clone().divideScalar(d) : V(0, 1, 0); c.name = p.id;
    function dress(m) { m.userData.noMerge = true; m.userData.pieceId = p.id; var t = m.material.transparent; m.castShadow = !t; m.receiveShadow = !t; c.add(m); }
    p.b.forEach(function (s) { if (s.p.length) dress(new T.Mesh(geo(s), s.mat)); });
    p.inst.forEach(function (s) {
      [1, -1].forEach(function (sg) { // mirrored copies need a mesh of their own
        var L = s.m.filter(function (m) { return (m.determinant() < 0) === (sg < 0); }); if (!L.length) return; var q = s.g; if (sg < 0) { q = add(soup(), s.g, new T.Matrix4().makeScale(1, 1, -1)); L = L.map(function (m) { return m.clone().multiply(new T.Matrix4().makeScale(1, 1, -1)); }); }
        var mt = s.mat.userData && s.mat.userData.e && ctx.twin ? ctx.twin(s.mat) : s.mat, im = new T.InstancedMesh(geo(q), mt, L.length); L.forEach(function (m, i) { im.setMatrixAt(i, m); }); im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; dress(im);
      });
    });
    c.userData.piece = { id: p.id, name: p.name, does: p.does, order: ++seen, dir: [u.x, u.y, u.z], dist: Math.round(d * 10) / 10 }; g.add(c);
  });
  g.userData.inside = { slot: me.slot, title: title, label: label || LABEL, warning: warning || null, typical: true, triangles: Math.round(tot), box: box(0), openBox: box(1) }; g.name = "inside:" + me.slot; return g;
};

/* ================= pieces used in more than one view ================= */
function bearing(p, ri, ro, w, z, m) { // ball bearing centred on z
  var v = p.v, s = v.seg(28), h = ro - ri, rb = min(h * 0.3, w * 0.36), rm = (ri + ro) / 2, n = max(6, Math.min(11, Math.floor(TAU * rm / (rb * 2.7)))), L = [], M = m || mv();
  p.add(lathe([[ro - h * 0.24, w / 2], [ro - h * 0.24, -w / 2], [ro - 0.6, -w / 2], [ro, -w / 2 + 0.6], [ro, w / 2 - 0.6], [ro - 0.6, w / 2], [ro - h * 0.24, w / 2]], s), "steel", mul(M, mv(0, 0, z)));
  p.add(ring(ri, ri + h * 0.24, -w / 2, w / 2, s), "steel", mul(M, mv(0, 0, z)));
  p.add(ring(rm - rb * 0.45, rm + rb * 0.45, -w * 0.1, w * 0.1, s), "brass", mul(M, mv(0, 0, z)));
  for (var i = 0; i < n; i++) L.push(mul(M, mv(rm * cos(TAU * i / n), rm * sin(TAU * i / n), z))); p.many(ball(rb, v.lite ? 6 : 9), "steel", L); return p;
}
function ball(r, s) { var pr = [], k = max(4, s >> 1); for (var i = 0; i <= k; i++) { var a = -PI / 2 + PI * i / k; pr.push([i % k ? r * cos(a) : 0, r * sin(a)]); } return lathe(pr, s); }
function lipSeal(ri, ro, w, s) { return lathe([[ri + 1.6, w], [ri, w * 0.7], [ri + 0.8, w * 0.35], [ri + 0.4, 0], [ro - 0.5, 0], [ro, 0.5], [ro, w - 0.5], [ro - 0.5, w], [ri + 1.6, w]], s); }
/* board parts scattered in a tidy grid on z = 0 facing +Z, inside a shadow or a w x h box */
function boardBits(p, W0, H0, o) {
  var v = p.v; o = o || {}; var chips = [[-0.24, 0.12, 0.2, 0.2], [0.14, 0.22, 0.13, 0.1], [0.16, -0.12, 0.12, 0.16], [-0.3, -0.26, 0.12, 0.08], [0.32, 0.05, 0.08, 0.12]], s = min(W0, H0);
  chips.forEach(function (c) { var a = c[2] * s * 1.1, b = c[3] * s * 1.1, x = c[0] * W0, y = c[1] * H0; p.add(cube(a, b, 1.6, x, y, 1), "chip"); });
  var L = [], i, j; for (i = 0; i < 6; i++) for (j = 0; j < (v.lite ? 2 : 4); j++) { var x = (-0.42 + i * 0.165) * W0, y = (-0.42 + j * 0.28) * H0; if (chips.some(function (c) { return abs(x - c[0] * W0) < c[2] * s * 0.55 + 2.4 && abs(y - c[1] * H0) < c[3] * s * 0.55 + 2; })) continue; L.push(mv(x, y, 0.6)); } p.many(cube(2.6, 1.4, 1.1), "paper", L);
}

var BUILD = {};

/* ================= MOTOR ================= */
/* the round body of a motor: radius and ends, read from the skin round an axis along z */
function drumOf(L, cx, cy, R0) {
  var H = {}, best = null, k, W1 = 0, Z = [], lo = 1e9;
  pick(L, function (x, y, z, nx, ny, nz) { var dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy); if (abs(nz) > 0.4 || r < R0 * 0.55 || r > R0 * 1.3 || (nx * dx + ny * dy) / r < 0.8) return false; k = Math.round(r / 3); H[k] = H[k] || [0, 0]; return true; }).forEach(function (s) {
    for (var i = 0; i < s.p.length; i += 9) { var p = s.p, a = V(p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2]).cross(V(p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2])).length() / 2, r = Math.hypot((p[i] + p[i + 3] + p[i + 6]) / 3 - cx, (p[i + 1] + p[i + 4] + p[i + 7]) / 3 - cy); k = Math.round(r / 3); H[k][0] += a * (1 - 0.6 * min(1, abs(r - R0) / R0)); H[k][1] += r * a; Z.push([r, min(p[i + 2], p[i + 5], p[i + 8]), max(p[i + 2], p[i + 5], p[i + 8]), a]); }
  });
  for (k in H) { W1 += H[k][0]; if (!best || H[k][0] > H[best][0]) best = k; } if (!best || W1 < R0 * 40) return null; var R = best * 3, z = [], tot = 0;
  Z.forEach(function (q) { if (abs(q[0] - R) < R * 0.09) { z.push([q[1], q[3]], [q[2], q[3]]); tot += 2 * q[3]; lo = min(lo, q[0]); } }); z.sort(function (a, b) { return a[0] - b[0]; });
  var c = 0, z0 = null, z1 = null; z.forEach(function (q) { c += q[1]; if (z0 === null && c > tot * 0.03) z0 = q[0]; if (z1 === null && c > tot * 0.97) z1 = q[0]; }); return { R: R, lo: lo, z0: z0, z1: z1 };
}
/* stator, windings, magnets, rotor, shaft, bearings, sensor. s = +1 or -1: the side the shaft drives. o: ri bore of the housing, z0 z1 room inside, rb rs bearing and shaft radius */
function motorCore(v, o) {
  var s = o.s, Rs = o.ri - 0.4, zc = (o.z0 + o.z1) / 2, room = o.z1 - o.z0, end = clamp(room * 0.13, 7, 15), Ls = max(14, room - 2 * end - clamp(room * 0.08, 5, 9)), n = 18, st = TAU / n, i, out = o.outer, S = v.seg(44), A = [];
  zc += s * clamp(room * 0.03, 1, 3); // a little more room on the sensor side
  var rg = out ? Rs - 0 : Rs * 0.58, back = out ? Rs * 0.62 : Rs * 0.86, pt = [], sg = out ? -1 : 1, tw = Rs * (out ? 0.052 : 0.042), sh = st * 0.41;
  /* laminated steel ring with teeth; teeth point in (mid motor) or out (hub motor) */
  for (i = 0; i < n; i++) { var a = i * st; [[back, -tw / back], [rg + sg * 3.6, -tw / rg], [rg + sg * 2, -sh], [rg, -sh], [rg, 0], [rg, sh], [rg + sg * 2, sh], [rg + sg * 3.6, tw / rg], [back, tw / back]].forEach(function (q) { pt.push([q[0] * cos(a + q[1]), q[0] * sin(a + q[1])]); }); }
  var core = v.piece("stator", "Stator with copper windings", "The still part. Power in the copper coils turns it into a moving magnet."), lay = v.lite ? 1 : 3, h = Ls / lay;
  var ro = out ? null : circ(0, 0, Rs, S), hole = out ? circ(0, 0, Rs * 0.42, S >> 1) : pt;
  for (i = 0; i < lay; i++) core.add(plate(out ? pt : ro, [hole], zc - Ls / 2 + i * h + (i ? 0.6 : 0), zc - Ls / 2 + (i + 1) * h - 0.6), "lam");
  var ca = min(rg, back) + 4.4, cb = max(rg, back) - 1.4, turns = v.lite ? 2 : 3, w = (cb - ca) / turns / 2, c = soup(), mid = (ca + cb) / 2; w = min(w, mid * st / 2 - tw - 0.6);
  for (i = 0; i < turns; i++) { var P = [], q = v.lite ? 1 : 3, hw = tw + w * 0.9, hl = Ls / 2 + w * 0.9, r = ca + (cb - ca) * (i + 0.5) / turns; rrect(2 * hw, 2 * hl, hw * 0.9, q).forEach(function (k) { P.push(V(r, k[0], k[1])); }); add(c, tube(P, w, v.lite ? 4 : 6, true)); }
  for (i = 0; i < n; i++) A.push(mul(rz(i * st), mv(0, 0, zc))); core.many(c, "enamel", A);
  /* rotor side */
  var mags = v.piece("magnets", "Magnets", "Strong magnets. The coils pull and push them round."), nm = 16, mt = clamp(Rs * 0.06, 3, 6), rm = out ? Rs + 1 : rg - 0.9 - mt, B = [[], []], arc = lathe(ringP(rm, rm + mt, -Ls / 2 + 1, Ls / 2 - 1), v.lite ? 2 : 4, -TAU / nm * 0.46, TAU / nm * 0.46);
  for (i = 0; i < nm; i++) B[i % 2].push(mul(rz(i * TAU / nm), mv(0, 0, zc))); mags.many(arc, "magN", B[0]); mags.many(arc, "magS", B[1]);
  if (!out) {
    var rot = v.piece("rotor", "Rotor", "The steel core that carries the magnets and spins."), H = [circ(0, 0, o.rs, v.seg(20))]; for (i = 0; i < 6; i++) H.push(circ(rm * 0.66 * cos(i * PI / 3), rm * 0.66 * sin(i * PI / 3), rm * 0.15, v.seg(12)));
    rot.add(plate(circ(0, 0, rm - 0.1, S), H, zc - Ls / 2, zc + Ls / 2, 0.8), "steel");
    var sf = v.piece("shaft", "Shaft", "Carries the turning force out to the gears, belt or chain."), a0 = s > 0 ? o.z0 - o.cap + 2 : o.end, a1 = s > 0 ? o.end : o.z1 + o.cap - 2, ds = s > 0 ? a1 : a0, rs = o.rs, k = v.seg(24), sp = min(20, abs(ds - (s > 0 ? o.z1 : o.z0)) * 0.7 + 4), G = [];
    var zA = s > 0 ? a0 : a0 + sp, zB = s > 0 ? a1 - sp : a1; sf.add(lathe([[0, zA], [rs * 0.8, zA], [rs * 0.86, zA + 0.8], [rs * 0.86, o.z0 + 1], [rs, o.z0 + 1.6], [rs + 2.4, zc - Ls / 2 - 3], [rs + 2.4, zc - Ls / 2 - 0.4], [rs, zc - Ls / 2 - 0.3], [rs, o.z1 - 1.6], [rs * 0.86, o.z1 - 1], [rs * 0.86, zB - 0.8], [rs * 0.8, zB], [0, zB]], k), "steel");
    for (i = 0; i < 48; i++) { r = rs * (i % 4 < 2 ? 0.86 : 0.7); G.push([r * cos(TAU * i / 48), r * sin(TAU * i / 48)]); } sf.add(plate(G, null, min(ds, ds - s * sp), max(ds, ds - s * sp), 0.8), "steel");
    var ek = s > 0 ? zA : zB; sf.add(ring(rs * 0.3, rs * 0.72, min(ek, ek - s * 2.4), max(ek, ek - s * 2.4), k), "magS");
  }
  /* sensor board on the still side */
  var se = v.piece("sensor", "Position sensor board", "Tells the controller where the rotor is, so it fires the right coil."), zs = out ? zc - s * (Ls / 2 + end * 0.8) : (s > 0 ? o.z0 + 2.5 : o.z1 - 2.5), r0 = out ? Rs * 0.44 : max(o.rb + 1, rm * 0.45), r1 = out ? Rs * 0.8 : max(r0 + 10, rm + mt), m = mul(mv(0, 0, zs), s > 0 ? null : rx(PI));
  se.add(lathe(ringP(r0, r1, -0.8, 0.8), v.seg(30), 0.35, PI + 1), "pcb", m); [0.7, 1.4, 2.1].forEach(function (a) { se.add(cube(4, 5, 2.2, r1 - 4, 0, 1.6), "chip", mul(m, rz(a))); }); se.add(cube(6, 14, 5, (r0 + r1) / 2, 0, 3), "white", mul(m, rz(3.3)));
  ["red", "black", "yellow", "blue", "white"].forEach(function (c, i) { var y = -5 + i * 2.5, R1 = (r0 + r1) / 2, z = -2.2; se.add(wire([[R1 + 2, y, 3], [R1 + 6, y, 5], [R1 + 6, y - 7, 6 - i * 0.5], [R1 - 1, y - 15, 5]], 0.9, v.lite ? 4 : 5, v.lite ? 5 : 8), c === "white" ? "pcb" : c, mul(m, rz(3.3))); });
  /* three phase leads from the crown of the windings */
  var ld = v.piece("leads", "Phase leads", "Three heavy wires that bring power from the controller."), zl = out ? zc - s * (Ls / 2 + end * 0.45) : zc - s * (Ls / 2 + end * 0.62), rl = (ca + cb) / 2, ml = mul(mv(0, 0, zl), s > 0 ? rx(PI) : null);
  ld.add(ring(rl - 2.4, rl + 2.4, -1, 1.2, v.seg(40)), "copper", ml);
  [["blue", 0], ["yellow", 1], ["black", 2]].forEach(function (c) { var f = -0.32 + c[1] * 0.32, M = mul(ml, rz(f + 1.6)); ld.add(wire([[rl, 0, 0], [rl, 0, 3], [rl - 2, 5, 5], [rl - 7, 9, 5.4], [rl - 14, 10, 5.4]], 2.2, v.seg(8), v.lite ? 6 : 10), c[0], M); ld.add(join(cube(9, 5, 1.4, rl - 19, 10, 5.4)), "brass", M); });
  return { zc: zc, Ls: Ls };
}
function motorPlace(ctx) { var P = ctx.geo.points, S = ctx.geo.sizes; return { c: P.motorCentre, R: num(S.motorDia, 150) / 2, W: num(S.motorW, 120), s: P.driveSprocket && P.driveSprocket[2] < 0 ? -1 : 1 }; }
function innerRotor(ctx, sk) {
  var Q = motorPlace(ctx), all = open(sk), skins = open(sk, null, /lead|phase|terminal|boot|plug|shaft|gear|sticker/i), D = null, tries = [Q.c], b = bounds(open(sk, /case|caps|cover/i)); if (b) tries.push(b.c);
  tries.forEach(function (c) { if (!D) { D = drumOf(skins, c[0], c[1], Q.R); if (D) D.c = c; } }); D = D || { c: Q.c, R: Q.R, lo: Q.R, z0: -Q.W / 2, z1: Q.W / 2 };
  if (D.z1 - D.z0 < Q.W * 0.35) { var zm = (D.z0 + D.z1) / 2; D.z0 = zm - Q.W * 0.35; D.z1 = zm + Q.W * 0.35; }
  var v = new View(ctx, "motor", mv(D.c[0], D.c[1], 0)), cx = D.c[0], cy = D.c[1], s = Q.s, R = D.R, z0 = D.z0, z1 = D.z1, wall = clamp(R * 0.07, 4, 7), lip = min(D.lo, R) - 0.6, ri = lip - wall, cap = clamp((z1 - z0) * 0.08, 6, 10), rs = clamp(R * 0.12, 7, 11), rb = rs * 0.86 + clamp(R * 0.13, 8, 12), bw = clamp(cap * 1.4, 9, 13), k = v.seg(56), i, mat = mainMat(skins) || "alloy";
  var isEnd = function (z, nz, r) { return z > z1 - 1 || (nz > 0.5 && z > z1 - (z1 - z0) * 0.2 && r < R * 0.985) ? 1 : z < z0 + 1 || (nz < -0.5 && z < z0 + (z1 - z0) * 0.2 && r < R * 0.985) ? -1 : 0; };
  /* bolts, studs and lugs away from the middle stay whole: they go with the cap they reach past, else with the housing */
  var loose = function (b) { return Math.hypot(b.c[0] - cx, b.c[1] - cy) > R * 0.3; }, bodies = pickWhole(skins, function (b) { return !loose(b); }), bits = pickWhole(skins, function (b) { return loose(b); });
  var face = function (x, y, z, nx, ny, nz, e, i) { return isEnd(z, nz, max(Math.hypot(e.p[i] - cx, e.p[i + 1] - cy), Math.hypot(e.p[i + 3] - cx, e.p[i + 4] - cy), Math.hypot(e.p[i + 6] - cx, e.p[i + 7] - cy))) && abs(nz) > 0.93 && z < z1 - 1 && z > z0 + 1; }, faces = pick(bodies, face), rest = pick(bodies, function (x, y, z, nx, ny, nz, e, i) { return !face(x, y, z, nx, ny, nz, e, i); }), UZ = V(0, 0, 1), DZ = V(0, 0, -1);
  function side(q) {
    var L = q > 0 ? cut(rest, UZ, z1 - 1) : q < 0 ? cut(rest, DZ, -z0 - 1) : pick(cut(cut(rest, DZ, 1 - z1), UZ, z0 + 1), function (x, y, z) { return Math.hypot(x - cx, y - cy) > R * 0.72; });
    if (q) L = L.concat(pick(faces, function (x, y, z) { return (z > (z0 + z1) / 2 ? 1 : -1) === q; })); return L.concat(pickWhole(bits, function (b) { return (b.b[2] > z1 + 2 && b.c[2] > (z0 + z1) / 2 ? 1 : b.a[2] < z0 - 2 && b.c[2] < (z0 + z1) / 2 ? -1 : 0) === q; }));
  }
  function endCap(id, q, name, does) {
    var p = v.piece(id, name, does).raw(side(q)), zf = q > 0 ? z1 : z0, m = mul(mv(0, 0, zf), q > 0 ? null : rx(PI)); // local: outer face at 0, inside is -z
    p.add(lathe([[rb + 3.5, -cap - bw * 0.75], [rb, -cap - bw * 0.75], [rb, -cap + 1], [rs + 2, -cap + 1], [rs + 2, -1.2], [lip - 1, -1.2], [lip - 1, -cap * 0.45], [ri - 0.4, -cap * 0.45], [ri - 0.4, -cap], [rb + 5, -cap], [rb + 3.5, -cap - bw * 0.75]].reverse(), k), mat, m);
    var L = []; for (i = 0; i < 8; i++) L.push(mul(m, rz(i * PI / 4), mv((rb + ri) / 2 + 2, 0, -cap - 2.2))); p.many(cube(ri - rb - 8, 3, 5), mat, L); return p;
  }
  endCap(s > 0 ? "capL" : "capR", -s, "End cap", "Closes the motor and holds one bearing in line.");
  bearing(v.piece("bearing2", "Bearing, sensor side", "Steel balls that let the shaft spin freely."), rs * 0.86, rb, bw, s > 0 ? z0 + cap + bw * 0.25 : z1 - cap - bw * 0.25);
  var shaftE = bounds(open(sk, /shaft/i)), out = s > 0 ? z1 : z0; if (shaftE) out = s > 0 ? max(z1, shaftE.b[2]) : min(z0, shaftE.a[2]); out = s > 0 ? min(out, z1 + 60) : max(out, z0 - 60);
  motorCore(v, { s: s, ri: ri, z0: z0 + cap, z1: z1 - cap, rs: rs, rb: rb, cap: cap, end: out });
  var ho = v.piece("housing", "Housing", "The outer shell. It holds everything in line and carries heat away.").raw(side(0));
  ho.add(ring(ri, lip, z0 + cap * 0.45, z1 - cap * 0.45, k), mat); var lugs = open(sk, /lead|phase|terminal|boot|plug|sticker/i); ho.raw(lugs); v.by.shaft.raw(open(sk, /gear/i));
  bearing(v.piece("bearing1", "Bearing, drive side", "Takes the pull of the belt, gears or chain."), rs * 0.86, rb, bw, s > 0 ? z1 - cap - bw * 0.25 : z0 + cap + bw * 0.25);
  endCap(s > 0 ? "capR" : "capL", s, "Drive side cap", "The shaft comes out through this side.");
  v.line(V(0, 0, s), [s > 0 ? "capL" : "capR", "bearing2", "sensor", "leads", "housing", "stator", "magnets", "rotor", "shaft", "bearing1", s > 0 ? "capR" : "capL"], "stator", clamp(R * 0.13, 8, 14));
  v.debug = { R: R, R0: Q.R, z0: z0, z1: z1, W: Q.W, lo: D.lo };
  return v.done("Inside the motor");
}
function hubMotor(ctx, sk, slot) {
  var P = ctx.geo.points, e = /^front/.test(slot) ? "front" : "rear", c = P[e + "Axle"], h = sk.ud.hub, skins = open(sk, null, /carrier|seal/i), b = bounds(open(sk, /hub|case/i)) || bounds(open(sk)), R0 = h && h.fl ? h.fl.r : min(b.s[0], b.s[1]) / 2, D = drumOf(skins, c[0], c[1], R0) || { R: R0, lo: R0, z0: -(h ? h.mw / 2 : b.s[2] * 0.4), z1: h ? h.mw / 2 : b.s[2] * 0.4 };
  var w = h && h.mw ? h.mw / 2 : (D.z1 - D.z0) / 2, zc = h && h.mw ? 0 : (D.z0 + D.z1) / 2, z0 = zc - w, z1 = zc + w, v = new View(ctx, slot, mv(c[0], c[1], 0)), R = min(D.lo, D.R), k = v.seg(56), s = 1, mat = mainMat(skins) || "alloy", i, lip = R - 1.2, mt = clamp(R * 0.05, 3, 5), ri = lip - 5 - mt;
  function cover(id, q, name, does) {
    var p = v.piece(id, name, does).raw(cut(skins, V(0, 0, q), q > 0 ? z1 - 2.2 : -z0 - 2.2)), m = mul(mv(0, 0, q > 0 ? z1 : z0), q > 0 ? null : rx(PI));
    p.add(lathe([[21, -7], [17.2, -7], [17.2, 6], [21, 6], [R * 0.5, 3], [lip - 4, -3], [lip - 4, -5.5], [R * 0.5, -1], [21, 0], [21, -7]].reverse(), k), mat, m); return p;
  }
  cover("coverL", -1, "Left cover", "Bolts to the drum. Keeps water and dirt out.");
  bearing(v.piece("bearing2", "Left bearing", "Lets the hub spin around the still axle."), 7.5, 17, 11, z0 - 1);
  motorCore(v, { s: -1, ri: ri, z0: z0 + 4, z1: z1 - 4, rs: 8, rb: 17, cap: 4, outer: true, end: 0 });
  var ho = v.piece("housing", "Hub shell", "The outer drum. It spins with the wheel, and the spokes hook onto it.").raw(pick(cut(cut(skins, V(0, 0, -1), 2.2 - z1), V(0, 0, 1), z0 + 2.2), function (x, y) { return Math.hypot(x - c[0], y - c[1]) > R * 0.6; })); ho.add(ring(lip - 4, lip, z0 + 1, z1 - 1, k), mat);
  var ax = v.piece("axle", "Axle with cable", "Bolted to the frame and does not turn. The wires run out through it."), sk2 = open(skin(ctx, e + "Axle")), q = bounds(sk2), zz = q ? q.b[2] : z1 + 50, za = q ? q.a[2] : z0 - 50;
  ax.raw(sk2); if (!sk2.length) ax.add(rod(6, za, zz, v.seg(18)), "steel"); ax.add(lathe([[6, z0 + 6], [9, z0 + 6], [9, z0 + 14], [ri * 0.42, z0 + 16], [ri * 0.42, z1 - 16], [9, z1 - 14], [9, z1 - 6], [6, z1 - 6]], v.seg(28)), "alloy");
  ax.add(wire([[9, 2, z0 + 12], [10, 2, z0 - 2], [9.5, 0, z0 - 16], [16, -8, z0 - 30], [30, -22, z0 - 34]], 3.4, v.seg(8), 14), "rubber");
  bearing(v.piece("bearing1", "Right bearing", "Takes the weight of the bike as the wheel turns."), 7.5, 17, 11, z1 + 1);
  cover("coverR", 1, "Right cover", "Opens the drum on this side."); v.by.coverR.raw(open(sk, /carrier/i));
  v.line(V(0, 0, 1), ["coverL", "bearing2", "sensor", "leads", "axle", "stator", "magnets", "housing", "bearing1", "coverR"], "stator", clamp(R * 0.14, 8, 14));
  return v.done("Inside the hub motor");
}
BUILD.motor = function (ctx) { var sk = skin(ctx, "motor"), r = chosen(ctx, "motor"); if (r && (/hub/i.test(r.family) || r.params.wheel)) return hubMotor(ctx, sk, "motor"); return innerRotor(ctx, sk); };

/* ================= BOXES: two halves with a real wall, from the silhouette ================= */
/* F = basis matrix with x,y in the box face and z through it. returns the frame, silhouette and depth of the skins */
function boxOf(L, F) { var inv = F.clone().invert(), l = localise(L, inv), sh = shadow(l); return { F: F, l: l, sh: sh, z0: sh.b.a[2], z1: sh.b.b[2] }; }
function half(p, B, sign, at, wall, reach, mat, floor) { // half of the skin plus the wall you see once it is open
  var o = B.sh.outline(max(0.6, B.sh.step * 0.3)), h = B.sh.outline(wall), l = cut(B.l, V(0, 0, sign), sign * at); if (o && h) { var z = at + sign * reach, S = plate(o, [h], min(at, z), max(at, z)); add(p.bin(p.v.mat(mat)), S, B.F); if (floor) add(p.bin(p.v.mat(mat)), plate(h, null, min(z, z - sign * floor), max(z, z - sign * floor)), B.F); }
  l.forEach(function (s) { add(p.bin(s.mat), s, B.F); }); return p;
}

/* ================= BATTERY ================= */
BUILD.battery = function (ctx) {
  var sk = skin(ctx, "battery"), no = /handle|plug|latch|bolt|tab|gauge|ring|knob|clip|clamp/i, L = open(sk, null, no, true), v = new View(ctx, "battery"), g = ctx.geo, i, j;
  if (!L.length) { var c0 = g.points.batteryCentre, s0 = g.sizes.batteryBox || [250, 250, 130]; L = [Object.assign(add(soup(), plate(rrect(s0[0], s0[1], 12, 3), null, -s0[2] / 2, s0[2] / 2, 3), mv(c0[0], c0[1], c0[2])), { mat: v.mat("black"), zone: "case", kind: "plastic" })]; }
  var lp = lumps(L); L = lp.main; var B = boxOf(L, mv()), lb = longBox(L), mat = mainMat(L), a = lb.a, z0 = B.z0, z1 = B.z1, W0 = z1 - z0, wall = 4, zm = (z0 + z1) / 2, room = W0 - 2 * wall - 5;
  /* cells: 21 mm round, standing across the bike */
  var bms = 11, dia = 21.4, len = 70, use = room - bms - 4, rows = use >= 146 ? 2 : 1; len = rows === 2 ? 70 : min(70, use); if (rows === 1 && use < 46) { bms = 0; len = min(70, room - 4); }
  var zc = zm - (bms ? bms / 2 : 0), reachZ = rows === 2 ? len + 2 : len / 2, shR = shadow(cut(B.l, V(0, 0, 1), min(z1 - 3, zc + reachZ + 4))), shL = shadow(cut(B.l, V(0, 0, -1), min(-z0 - 3, reachZ + 4 - zc))), fits = function (x, y) { return min(B.sh.depth(x, y), shR.depth(x, y), shL.depth(x, y)); }, keep = wall + 3 + dia / 2, pit = dia + 0.8, best = [], M = mul(mv(lb.c[0], lb.c[1], 0), rz(Math.atan2(a[1], a[0]))), inv = M.clone().invert();
  for (var fx = 0; fx < 5; fx++) for (var fy = 0; fy < 5; fy++) { var C = []; for (i = -30; i <= 30; i++) for (j = -30; j <= 30; j++) { var u = (i + fx / 5) * pit, w = (j + fy / 5) * pit; if (abs(u) > lb.L / 2 || abs(w) > lb.H / 2) continue; var q = V(u, w, 0).applyMatrix4(M); if (fits(q.x, q.y) >= keep) C.push([u, w, i]); } if (C.length > best.length) best = C; }
  if (!best.length) return null;
  var one = v.lite && rows === 2, clen = one ? 2 * len + 3 : len, zs = one || rows === 1 ? [zc] : [zc - len / 2 - 1.5, zc + len / 2 + 1.5], total = best.length * zs.length, plain = v.lite || total > 230, f = clamp(Math.floor((v.lite ? 5600 : 15000) / total / (plain ? 4 : 12)), v.lite ? 5 : 6, 12), r = dia / 2 - 0.2, h = clen / 2;
  var body = lathe(plain ? [[r, -h], [r, h]] : [[r - 1.6, -h], [r, -h + 1], [r, h - 1], [r - 1.6, h]], f), ends = plain ? join(lathe([[r, h], [0, h]], f), lathe([[0, -h], [r, -h]], f)) : join(lathe([[r - 1.6, h - 0.4], [4, h - 0.4], [4, h + 0.6], [0, h + 0.6]], f), lathe([[0, -h + 0.1], [r - 1.6, -h + 0.1]], f));
  var zl = zs[0] - h, zr = zs[zs.length - 1] + h, us = best.map(function (q) { return q[2]; }), lo = min.apply(null, us), hi = max.apply(null, us), nb = hi - lo + 1 >= 9 ? 3 : 2;
  half(v.piece("caseR", "Case, right side", "The hard outer shell. It keeps out water, mud and knocks."), B, 1, zm, wall, W0 * 0.36, mat);
  var insul = function (id, n, z, sh) { var ins = sh.outline(wall + 2.5) || B.sh.outline(wall + 8); if (ins) v.piece(id, n, "A thin sheet that stops metal parts from touching the case.").add(plate(ins, null, z, z + 0.7), "paper"); };
  insul("sheetR", "Insulating sheet, right", zr + 2.4, shR);
  function bars(id, name, z, sg) { // joins the cells: one plate for every two columns
    var p = v.piece(id, name, "Thin metal strips that join the cells, so they work as one battery."), by = {}; best.forEach(function (q) { var k = Math.floor((q[2] - lo + (sg > 0 ? 0 : 1)) / 2); (by[k] = by[k] || []).push(q); });
    Object.keys(by).forEach(function (k) { var c = by[k], A = [1e9, 1e9], E = [-1e9, -1e9]; c.forEach(function (q) { A[0] = min(A[0], q[0]); A[1] = min(A[1], q[1]); E[0] = max(E[0], q[0]); E[1] = max(E[1], q[1]); }); var holes = !v.lite && total < 260 ? c.map(function (q) { return rrect(3, 9, 1.4, 1, q[0], q[1]); }) : null; p.add(plate(rrect(E[0] - A[0] + dia * 0.66, E[1] - A[1] + dia * 0.66, 3, 2, (A[0] + E[0]) / 2, (A[1] + E[1]) / 2), holes, z, z + 0.9), "strip", M); }); return p;
  }
  bars("barsR", "Bus bars, right", zr + 0.8, 1);
  for (var b = 0; b < nb; b++) {
    var p = v.piece("cells" + (b + 1), "Cell block " + (b + 1), "Many small cells in a group. This is where the energy is stored."), A = [[], []]; best.forEach(function (q) { if (min(nb - 1, Math.floor((q[2] - lo) / (hi - lo + 1) * nb)) !== b) return; zs.forEach(function (z) { A[(Math.floor((q[2] - lo) / 2)) % 2].push(mul(M, mv(q[0], q[1], z))); }); });
    p.many(body, "cellA", A[0]); p.many(body, "cellB", A[1]); p.many(ends, "strip", A[0].concat(A[1])); p.move(V(a[0], a[1], 0), (b - (nb - 1) / 2) * lb.L * 0.13);
  }
  bars("barsL", "Bus bars, left", zl - 1.7, -1); insul("sheetL", "Insulating sheet, left", zl - 3.2, shL);
  /* battery management board, on the right face of the cells */
  var cu = 0, cw = 0; best.forEach(function (q) { cu += q[0] / best.length; cw += q[1] / best.length; }); var bw = clamp(lb.L * 0.52, 60, 190), bh = clamp(lb.H * 0.62, 34, 96), mb = mul(M, mv(cu, cw, zr + 5)), P = v.piece("bms", "Battery management board", "The battery's brain. It keeps the cells even and shuts off if something is wrong.");
  P.add(plate(rrect(bw, bh, 3, 2), null, -0.8, 0.8), "pcb", mb);
  var F1 = []; for (i = 0; i < 10; i++) F1.push(mul(mb, mv((i - 4.5) * bw * 0.085, bh * 0.3, 2.2))); P.many(cube(bw * 0.06, 9, 3), "chip", F1); P.many(cube(bw * 0.06, 3.5, 1.4), "strip", F1.map(function (m) { return mul(m, mv(0, 6, -0.6)); }));
  P.add(cube(bw * 0.86, 5, 2.4, 0, bh * 0.44, 1.8), "copper", mb); [[-0.3, -0.05, 14, 14], [0.02, -0.1, 11, 11], [0.24, -0.02, 9, 12]].forEach(function (q) { P.add(cube(q[2], q[3], 2, q[0] * bw, q[1] * bh, 1.8), "chip", mb); }); P.add(cube(bw * 0.44, 6, 5, -bw * 0.1, -bh * 0.4, 3.2), "white", mb);
  for (i = 0; i < (v.lite ? 5 : 9); i++) P.add(wire([[bw * (-0.28 + i * (v.lite ? 0.09 : 0.045)), -bh * 0.4, 5], [bw * (-0.28 + i * 0.05), -bh * 0.4 - 5, 6], [bw * (-0.36 + i * 0.09), -bh * 0.5 - 5, 3]], 0.8, 4, 5), ["red", "yellow", "blue", "white", "black"][i % 5], mb);
  half(v.piece("caseL", "Case, left side", "The other half of the shell, with a seal between the two."), B, -1, zm, wall, W0 * 0.36, mat);
  /* outside bits: handle, plug, latch */
  var top = open(sk, no), H = v.piece("handle", "Handle", "For lifting the pack out of the bike.").raw(pick(top, function (x, y, z, a, b, c, s) { return /handle|ring|knob/i.test(s.zone); })), K = v.piece("connector", "Connector and power leads", "The plug that joins the battery to the bike. Red is plus, black is minus.");
  K.raw(pick(top, function (x, y, z, a, b, c, s) { return !/handle|ring|knob/i.test(s.zone); })); K.raw(open({ items: sk.items.filter(function (q) { return q.bolt; }) }));
  K.raw(lp.rest); var hiEnd = a[1] >= 0 ? 1 : -1, ue = hiEnd * (lb.L / 2 - 26), kq = V(ue, 0, 0).applyMatrix4(M); if (fits(kq.x, kq.y) > 9) { var mk = mul(M, mv(ue, 0, zr - 8), ry(hiEnd * PI / 2)); K.add(plate(rrect(16, 30, 3, 2), null, 0, 13, 1), "black", mk); [["red", 7], ["black", -7]].forEach(function (q) { K.add(ring(2.2, 4.6, 13, 17, v.seg(12)), "brass", mul(mk, mv(0, q[1], 0))); K.add(wire([[0, q[1], 1], [0, q[1], -14], [-4, q[1] * 1.6, -30], [-6, q[1] * 1.8, -44]], 3.2, v.seg(8), 8), q[0], mk); }); }
  v.line(V(0, 0, 1), ["caseL", "sheetL", "barsL", ["cells1", "cells2", "cells3"], "barsR", "sheetR", "bms", "caseR"], "cells1", 17, { caseR: 60, caseL: 30, bms: 26 });
  var Up = V(a[0] * hiEnd, a[1] * hiEnd, 0); if (Up.y < 0.6) Up = V(0, 1, 0); H.move(Up, 62); K.move(Up, 38);
  return v.done("Inside the battery", LABEL, BATTERY);
};

/* ================= CONTROLLER ================= */
BUILD.controller = function (ctx) {
  var sk = skin(ctx, "controller"), no = /bracket|plug|lug|bolt|clamp/i, L = open(sk, null, no, true), v = new View(ctx, "controller"), g = ctx.geo, i;
  if (!L.length) { var c0 = g.points.controllerCentre, s0 = g.sizes.controllerBox || [180, 45, 110]; L = [Object.assign(add(soup(), plate(rrect(s0[0], s0[1], 3, 2), null, -s0[2] / 2, s0[2] / 2, 2), mv(c0[0], c0[1], c0[2])), { mat: v.mat("alloy"), zone: "case", kind: "alloy" })]; }
  var lp = lumps(L), lb, b0, mat; L = lp.main; /* a separate second box is left out */ lb = longBox(L); b0 = bounds(L); mat = mainMat(L); var A = V(lb.a[0], lb.a[1], 0), N = V(-lb.a[1], lb.a[0], 0), dep = lb.H, zw = b0.s[2];
  /* the finned side has far more skin than the plain one */
  var ar = [0, 0]; L.forEach(function (s) { for (var k = 0; k < s.p.length; k += 9) { var p = s.p, t = V(p[k + 3] - p[k], p[k + 4] - p[k + 1], p[k + 5] - p[k + 2]).cross(V(p[k + 6] - p[k], p[k + 7] - p[k + 1], p[k + 8] - p[k + 2])).length(), d = ((p[k] + p[k + 3] + p[k + 6]) / 3 - lb.c[0]) * N.x + ((p[k + 1] + p[k + 4] + p[k + 7]) / 3 - lb.c[1]) * N.y; ar[d > 0 ? 1 : 0] += t; } });
  if (ar[1] < ar[0] * 1.02 && (ar[0] > ar[1] * 1.02 || N.y > 0)) N.negate(); // +N = heat sink side
  var F = basis(A, new T.Vector3().crossVectors(N, A), N, V(lb.c[0], lb.c[1], b0.c[2])), B = boxOf(L, F), wall = 3, h = B.z1 - B.z0, sp = B.z0 + h * 0.42;
  v.M = F; var inn = B.sh.outline(wall + 3) || rrect(lb.L - 14, zw - 14, 3), ib = bounds([{ p: inn.reduce(function (o, q) { o.push(q[0], q[1], 0); return o; }, []) }]), LL = ib.s[0], WW = ib.s[1], ox = ib.c[0], oy = ib.c[1];
  var nearBox = function (L, d) { d = d || 40; return pickWhole(L, function (b) { return [0, 1, 2].every(function (q) { return b.c[q] > b0.a[q] - d && b.c[q] < b0.b[q] + d; }); }); }, plugs = nearBox(open(sk, /plug|lug|clamp/i)), pb = bounds(localise(plugs, F.clone().invert())), e = pb ? (pb.c[0] < ox ? -1 : 1) : (A.y > 0 ? -1 : 1), r0 = h * 0.34, r1 = h * 0.28, room = r0 + r1 - 3, k = min(1, room / 21), cr = clamp((room - 11.5 * k) / 2, 2.2, 8.6), zz = sp - r0 + 1.5 + 5.4 * k;
  half(v.piece("cover", "Cover", "Closes the box and keeps water off the boards."), B, -1, sp, wall, r0, mat, 1.2);
  var o1 = B.sh.outline(1.4), o2 = B.sh.outline(4.4); if (o1 && o2) v.piece("gasket", "Rubber seal", "Squeezed between the two halves to keep water out.").add(plate(o1, [o2], sp - 1, sp + 1), "orange");
  var cb = v.piece("control", "Control board", "The small computer. It reads the throttle and decides how much power to send."), sq = new T.Matrix4().makeScale(1, 1, k), mc = mul(mv(ox, oy, zz), rx(PI), sq), out = function (s) { return inn.map(function (q) { return [(q[0] - ox) * s, (q[1] - oy) * s]; }); };
  cb.add(plate(out(0.9), null, -0.8, 0.8), "pcb", mc); boardBits2(cb, LL * 0.8, WW * 0.8, mc); cb.add(cube(8, WW * 0.4, 6, -e * -LL * 0.36, 0, 3.6), "white", mc);
  var cp = v.piece("caps", "Capacitors", "Small energy stores that smooth out the battery's power."), n = clamp(Math.floor(WW * 0.9 / (2 * cr + 1.6)), 3, 8), cl = min(34, LL * 0.24), C = [], cx = ox - e * (LL * 0.5 - cl / 2 - 6);
  for (i = 0; i < n; i++) C.push(mul(mv(cx, oy + (i - (n - 1) / 2) * WW * 0.9 / n, zz + cr + 1), ry(e * -PI / 2))); cp.many(lathe([[0, -cl / 2], [cr - 0.8, -cl / 2], [cr, -cl / 2 + 1], [cr, cl / 2 - 3], [cr - 0.9, cl / 2 - 2.4], [cr - 0.9, cl / 2 - 1.8], [cr, cl / 2 - 1.2], [cr, cl / 2]], v.seg(16)), "cap", C); cp.many(lathe([[cr - 0.4, cl / 2 - 0.2], [0, cl / 2 - 0.2]], v.seg(16)), "strip", C);
  cp.add(cube(5, WW * 0.9, 1.2, cx + e * (cl / 2 + 2.5), oy, zz + cr + 1), "copper");
  /* power board: transistors in rows, copper bars, five studs */
  var pw = v.piece("power", "Power board with transistors", "Fast switches that turn battery power into pulses for the motor."), zp = zz + 2 * cr + 2.6, mp = mul(mv(ox, oy, zp), rx(PI), sq), Q = [], nr = max(4, Math.round(LL * 0.56 / 13)), sgn = e;
  pw.add(plate(out(0.94), null, -1, 1), "alloy", mp); for (i = 0; i < nr; i++) [-1, 1].forEach(function (s) { Q.push(mul(mp, mv(sgn * (LL * 0.06 + (i - (nr - 1) / 2) * 13 * min(1, LL * 0.56 / 13 / nr)), s * WW * 0.27, 2.9), rz(s > 0 ? 0 : PI))); });
  pw.many(cube(9.6, 13, 3.8), "chip", Q); pw.many(join(cube(8, 3.4, 1, 0, 8, -1.2), cube(1.2, 6, 0.8, -2.8, -9, 0.2), cube(1.2, 6, 0.8, 0, -9, 0.2), cube(1.2, 6, 0.8, 2.8, -9, 0.2)), "strip", Q);
  pw.add(cube(LL * 0.6, 5, 3, sgn * LL * 0.06, 0, 2.6), "copper", mp);
  var tp = v.piece("terminals", "Wire terminals", "Two for the battery and three for the motor. Big bolts, because a lot of power flows here."), S5 = []; for (i = 0; i < 5; i++) S5.push(mul(mv(ox + e * (LL * 0.5 - 7), oy + (i - 2) * WW * 0.185, zp - 1), rx(PI))); tp.many(rod(min(5.4, WW * 0.07), 0, max(8, 2 * cr), v.seg(12)), "copper", S5); tp.many(screw(min(5, WW * 0.06), 0, 6, true), "steel", S5.map(function (m) { return mul(m, mv(0, 0, max(8, 2 * cr))); }));
  v.piece("pad", "Thermal pad", "A soft sheet that passes heat from the board to the metal case.").add(plate(out(0.94), null, zp + 1.1, zp + 1.9), "grey", mv(ox, oy, 0));
  half(v.piece("sink", "Heat sink", "The finned metal side. Air takes the heat away here."), B, 1, sp, wall, r1, mat, 1.2);
  var cn = v.piece("plugs", "Connectors", "Where the bike's wires plug in.").raw(plugs); if (cn.empty()) { cn.add(plate(rrect(WW * 0.5, min(14, h * 0.4), 2), null, -11, 1, 1), "black", mul(mv(ox + e * (LL / 2 + wall + 3), oy, sp), ry(e * PI / 2), rz(PI / 2))); }
  var br = v.piece("bracket", "Mounting bracket", "Holds the controller on the frame.").raw(nearBox(open(sk, /bracket/i))); var bo = v.piece("screws", "Screws", "Hold the box shut and on its bracket.").raw(nearBox(open({ items: sk.items.filter(function (q) { return q.bolt || /bolt/i.test(q.zone); }) }), br.empty() ? 12 : 40));
  v.line(N, ["cover", "gasket", "control", "caps", "terminals", "power", "pad", "sink"], "caps", clamp(h * 0.42, 12, 24)); cn.move(A, e * 42); br.off.copy(v.by.cover.off).addScaledVector(N, -34); bo.off.copy(v.by.cover.off).addScaledVector(N, -62);
  return v.done("Inside the controller");
};
function boardBits2(p, w, h, m) { var q = new Piece(p.v, "x"), keep = p.v.M; p.v.M = mul(keep, m); try { boardBits(q, w, h); } finally { p.v.M = keep; } q.b.forEach(function (s) { add(p.bin(s.mat), s); }); p.inst = p.inst.concat(q.inst); }

/* ================= SHOCK ================= */
BUILD.shock = function (ctx) {
  var g = ctx.geo, P = g.points, sk = skin(ctx, "shock"), a = V(P.shockTop), c = V(P.shockBottom), D = c.clone().sub(a), len = D.length(); D.normalize();
  var sd = V(-D.y, D.x, 0); if (sd.x < 0) sd.negate(); var M = basis(sd, new T.Vector3().crossVectors(D, sd), D, a), inv = M.clone().invert(), all = localise(open(sk), inv), v = new View(ctx, "shock", M), k = v.seg(30), i;
  /* the skin may be a little longer or shorter than the two bolt points: s is mm down from the top bolt */
  function zone(re, not) { return all.filter(function (s) { return re.test(s.zone) && !(not && not.test(s.zone)); }); }
  var spring = zone(/spring/i), bod = zone(/^body|clevis|^cap$/i), res = zone(/reserv/i), rb = bounds(res), sh = bounds(zone(/shaft/i)), rs = 6; if (sh) rs = clamp(min(sh.s[0], sh.s[1]) / 2, 4, 9);
  var air = !spring.length, near = function (x, y) { return Math.hypot(x, y); };
  /* gap in the body skin: above it is the damper body, below it the lower mount */
  var iv = []; bod.forEach(function (s) { for (var q = 0; q < s.p.length; q += 9) { var p = s.p; if (near((p[q] + p[q + 3] + p[q + 6]) / 3, (p[q + 1] + p[q + 4] + p[q + 7]) / 3) < 34) iv.push([min(p[q + 2], p[q + 5], p[q + 8]), max(p[q + 2], p[q + 5], p[q + 8])]); } }); iv.sort(function (x, y) { return x[0] - y[0]; });
  var reach = -1e9, gp = 0, s0 = len * 0.56, s1 = len - 32; iv.forEach(function (q) { if (reach > -1e8 && q[0] - reach > gp && q[0] > len * 0.3) { gp = q[0] - reach; s0 = reach; s1 = q[0]; } reach = max(reach, q[1]); }); if (gp < 6) { s0 = len * 0.56; s1 = len - 32; }
  var part = (s0 + s1) / 2, R = 1e9; pick(bod, function (x, y, z, nx, ny) { var r = near(x, y); if (z > s0 - len * 0.18 && z < s0 - 1 && nx * x + ny * y > 0) R = min(R, r); return false; }); if (R > 60 || R < 9) R = 16; var bi = R - 2.6, topEnd = 14, m = mainMat(bod) || "alloy";
  function upper(z) { return z < part; }
  var lens = function (L, f) { return pick(L, function (x, y, z, nx, ny, nz, s) { return f(z, s, x, y); }); }, put = function (p, L) { L.forEach(function (s) { add(p.bin(s.mat), s, M); }); return p; };
  var bodyP = put(v.piece("body", air ? "Air can and top mount" : "Damper body and top mount", air ? "Holds the squeezed air that works as the spring, and bolts to the frame." : "A sealed tube of oil. It bolts to the frame at the top."), lens(bod, upper));
  bodyP.add(ring(bi, R - 0.5, topEnd + 6, s0 - 0.5, k), m);
  var col = zone(/collar/i), kind3 = function (b) { return rb && b.c[0] > rb.a[0] - 8 && b.c[0] < rb.b[0] + 8 && b.c[1] > rb.a[1] - 8 && b.c[1] < rb.b[1] + 8 && b.c[2] > rb.a[2] - 14 && b.c[2] < rb.b[2] + 14 && near(b.c[0], b.c[1]) > 12 ? 2 : near(b.c[0], b.c[1]) < 9 || b.c[2] < part ? (b.c[2] < part ? 0 : 1) : 1; };
  put(v.piece("collars", "Preload rings", "Turn these to set how hard the spring is squeezed."), pickWhole(col, function (b) { return kind3(b) === 0; }));
  put(v.piece("dials", "Damping adjusters", "Small dials that make the shock move slower or faster."), pickWhole(zone(/adjuster|rebound|dial|knob/i), function (b) { return b.c[2] < part; }));
  var bare = zone(/^bare|bump/i), bu = bounds(spring) || { s: [60, 60] };
  if (!air) { put(v.piece("spring", "Coil spring", "Holds the bike up and pushes the wheel back down after a bump."), spring); put(v.by.spring, zone(/sleeve/i)); }
  if (res.length) {
    put(v.piece("reservoir", "Reservoir", "Extra room for oil and gas, so the shock stays cool on long rides."), res);
    var L = rb.s.map(function (q, i) { return [q, i]; }).sort(function (x, y) { return y[0] - x[0]; })[0], ra = L[1], rr = min(rb.s[(ra + 1) % 3], rb.s[(ra + 2) % 3]) / 2 - 2.6, dirv = ra === 0 ? [1, 0, 0] : ra === 1 ? [0, 1, 0] : [0, 0, 1], tilt = rb.s[(ra + 1) % 3] > 70 || rb.s[(ra + 2) % 3] > 70 || rr < 8;
    if (!tilt) v.piece("floating", "Floating piston", "Slides in the reservoir. It keeps the gas apart from the oil.").add(join(lathe([[0, -6], [rr - 0.6, -6], [rr, -5.4], [rr, -2], [rr - 1.6, -2], [rr - 1.6, 1.4], [rr, 1.4], [rr, 5.4], [rr - 0.6, 6], [rr - 4, 6], [rr - 5, -1], [0, -1]], k)), "alloy", aim(rb.c, dirv)).add(ring(rr - 1.6, rr + 0.1, -1.9, 1.3, k, 0.5), "black", aim(rb.c, dirv));
  }
  /* what slides: piston and washers on the shaft, seal head, bump stop, lower mount */
  var pz = topEnd + (s0 - topEnd) * 0.42, end = min(len - 9, s1 + 14), pi = v.piece("piston", "Piston", "Pushes through the oil. Small holes slow it down, so the bike doesn't bounce."), H = [circ(0, 0, rs * 0.62, 12)];
  for (i = 0; i < 6; i++) H.push(circ(bi * 0.64 * cos(i * PI / 3), bi * 0.64 * sin(i * PI / 3), bi * 0.14, v.seg(12))); pi.add(plate(circ(0, 0, bi - 0.7, k), H, pz, pz + 9, 0.6), "brass"); pi.add(ring(bi - 0.8, bi - 0.05, pz + 2, pz + 7, k), "black"); pi.add(hexNut(rs * 0.95, pz - 10, pz - 4.6, rs * 0.6), "steel");
  var sm = v.piece("shims", "Shim washers", "Thin steel rings that bend to let oil past. They set how firm the shock feels."); for (i = 0; i < 5; i++) { var q = bi * (0.8 - i * 0.1); sm.add(ring(rs * 0.62, q, pz + 9.4 + i * 0.9, pz + 9.9 + i * 0.9, k), i % 2 ? "steel" : "strip"); sm.add(ring(rs * 0.62, q, pz - 1.2 - i * 0.7, pz - 0.8 - i * 0.7, k), i % 2 ? "steel" : "strip"); }
  v.piece("shaft", "Shaft", "A polished steel rod. It slides in and out as the wheel moves.").add(lathe([[0, pz - 9], [rs * 0.6, pz - 9], [rs * 0.6, pz + 14.4], [rs, pz + 14.6], [rs, end - 8], [rs * 0.8, end - 7.6], [rs * 0.8, end], [0, end]], k), "steel");
  var se = v.piece("sealhead", "Seal head", "Closes the body and keeps the oil in while the shaft slides."), z = s0 - 13; se.add(lathe([[rs + 0.2, z], [bi - 1, z], [bi - 0.3, z + 0.7], [bi - 0.3, z + 4], [bi - 2, z + 4], [bi - 2, z + 6.6], [bi - 0.3, z + 6.6], [bi - 0.3, z + 11.4], [bi - 1, z + 12], [rs + 3.4, z + 12], [rs + 0.2, z + 11], [rs + 0.2, z]], k), "alloy"); se.add(ring(bi - 2, bi - 0.1, z + 4.2, z + 6.4, k, 0.6), "black"); se.add(lathe([[rs + 0.1, z + 10], [rs + 3.2, z + 10], [rs + 3.2, z + 12.4], [rs + 1.4, z + 13.6], [rs + 0.1, z + 14], [rs + 0.1, z + 10]], k), "red");
  var bz = max(s0 + 4, s1 - 30), bh = min(26, max(10, s1 - bz - 2)); v.piece("bump", "Bump stop", "A soft block that cushions the last bit of travel.").add(lathe([[rs + 0.3, 0], [rs + 4, 0], [rs + 7, 0.16], [rs + 4.6, 0.36], [rs + 7.4, 0.56], [rs + 4.4, 0.8], [rs + 2.4, 1], [rs + 0.3, 1], [rs + 0.3, 0]].map(function (q) { return [q[0], bz + q[1] * bh]; }), k), "yellow");
  put(v.piece("lower", "Lower mount", air ? "Bolts to the swingarm." : "Bolts to the swingarm and holds the bottom of the spring."), lens(bod, function (z) { return !upper(z); })); put(v.by.lower, pickWhole(zone(/adjuster|rebound|dial|knob/i), function (b) { return b.c[2] >= part; })); put(v.by.lower, pickWhole(col, function (b) { return kind3(b) === 1; })); if (v.by.reservoir) put(v.by.reservoir, pickWhole(col, function (b) { return kind3(b) === 2; }));
  put(v.piece("bush", "Mount bushings", "Rubber and steel sleeves in both ends. They let the shock turn a little on its bolts."), lens(bare, function (z, s, x, y) { return (abs(z) < 18 || abs(z - len) < 18) && near(x, 0) < 20; })); if (v.by.bush.empty()) [0, len].forEach(function (q) { v.by.bush.add(ring(5, 7.4, -15, 15, k), "steel", mul(mv(0, 0, q), rx(PI / 2))); });
  put(v.by.body, lens(bare, function (z, s, x, y) { return upper(z) && !(abs(z) < 18 && near(x, 0) < 20); }));
  /* layout: things on the shaft in one lane, body in the middle, spring in its own lane */
  var fwd = rb && rb.c[0] > 12, lane = v.dir(fwd ? 1 : -1, 0, 0), sideRes = rb && abs(rb.c[1]) > abs(rb.c[0]);
  v.line(D, ["shims", "piston", "shaft"].reverse().reverse(), "shaft", 8); v.line(D, ["shaft", "sealhead", "bump", "lower"], "shaft", 9); v.line(D, ["body", "collars"], "body", 10); if (v.by.dials) v.by.dials.move(D, 4);
  if (v.by.floating && ra === 2) v.line(D, ["floating", "reservoir"], "reservoir", 9); else if (v.by.floating) v.line(v.dir(dirv[0], dirv[1], dirv[2]), ["reservoir", "floating"], "reservoir", 9);
  v.line(lane, [["shims", "piston", "shaft", "sealhead", "bump", "lower"], ["body", "collars", "dials"], ["reservoir", "floating"], ["spring"]], "body", 20); v.by.bush.move(V(0, 0, 1), 46); if (sideRes && v.by.reservoir) { var up = V(0, 0, rb.c[1] * v.dir(0, 1, 0).z > 0 ? 1 : -1); v.by.reservoir.move(up, 30); if (v.by.floating) v.by.floating.move(up, 30); }
  return v.done("Inside the rear shock");
};

/* ================= FORK ================= */
function headFrame(geo) { var p = geo.points, a = V(p.headBottom[0], p.headBottom[1], 0), u = V(p.headTop[0], p.headTop[1], 0).sub(a), L = u.length(); u.normalize(); return { M: basis(V(u.y, -u.x, 0), V(0, 0, 1).negate(), u, a), L: L, u: u }; } // local x forward, z up the steerer, y to the left
BUILD.fork = function (ctx) {
  var H = headFrame(ctx.geo), inv = H.M.clone().invert(), sk = skin(ctx, "fork"), all = localise(open(sk), inv), v = new View(ctx, "fork", H.M), k = v.seg(28), i;
  function zone(re) { return all.filter(function (s) { return re.test(s.zone); }); }
  function right(L) { return cut(L, V(0, -1, 0), 0); } function put(p, L) { L.forEach(function (s) { add(p.bin(s.mat), s, H.M); }); return p; }
  var st = right(zone(/^stanchion/i)), ou = right(zone(/^outer/i)), lo = right(zone(/^lower/i)), base = st.length ? st : ou, ref = bounds(pick(base, function (x, y, z, nx, ny, nz) { return abs(nz) < 0.3; })) || bounds(base) || { c: [36, -90, -200], s: [40, 40, 500], a: [0, 0, -450], b: [0, 0, 50] };
  var x0 = ref.c[0], y0 = ref.c[1], rs = min(ref.s[0], ref.s[1]) / 2, C = mv(x0, y0, 0), tb = bounds(ou.length ? ou : st), top = tb.b[2], lb = bounds(lo) || { a: [0, 0, ref.a[2] - 40], b: [0, 0, ref.a[2] + 60] }, seals = right(zone(/seal|hardware|cap|adjust|ring/i)), isTop = function (L) { return pick(L, function (x, y, z) { return z > top - 6; }); };
  var fwd = v.dir(1, 0, 0), up = H.u, ol = put(v.piece("otherLeg", "Left leg", "The same outside. Many forks put the spring in one leg and the damper in the other."), cut(all, V(0, 1, 0), 0));
  put(v.piece("guard", "Fork guard", "A plastic shield that keeps stones off the shiny tube."), right(zone(/guard|flash|decal/i)));
  var cap = put(v.piece("cap", "Top cap", "Screws into the top. Some have a dial for adjusting the ride."), isTop(seals)), cz = min(top - 4, (bounds(isTop(seals)) || { a: [0, 0, top] }).a[2] + 1);
  var side = pick(lo.concat(right(zone(/hardware|seal/i))), function (x, y, z) { return z <= top - 6 && z < lb.b[2] + 4; });
  if (!st.length) { // plain tubes
    v.by.otherLeg.does = "The same plain tube on the other side."; cap.name = "Tube cap"; cap.does = "Closes the top of the tube.";
    put(v.piece("outer", "Fork tube", "A plain strong tube. This fork has no spring or damper inside."), ou).add(ring(rs - 4, rs - 0.6, tb.a[2] + 2, top - 3, k), mainMat(ou) || "alloy", C); put(v.piece("lug", "Axle clamp", "Holds the front axle and the brake."), side);
    cap.add(ring(rs - 6, rs - 4.2, top - 22, top - 2, k), "alloy", C); v.line(up, ["lug", "outer", "cap"], "outer", 22); v.by.otherLeg.move(V(0, 0, -1), 60); return v.done("Inside the fork", "Typical view of a fork without suspension, not measured from this exact model.");
  }
  var usd = ou.length > 0, sb = bounds(st), ri = rs - 2.2, axz = lb.a[2] + 19, inner0 = usd ? max(lb.a[2] + 44, sb.a[2] - 4) : sb.a[2], innerTop = usd ? min(top - 46, sb.b[2] + (top - sb.b[2]) * 0.62) : top - 4;
  /* tubes */
  if (usd) {
    var ro = 1e9; pick(ou, function (x, y, z, nx, ny) { var r = Math.hypot(x - x0, y - y0); if (r > rs && nx * (x - x0) + ny * (y - y0) > 0) ro = min(ro, r); return false; }); if (ro > 90) ro = rs + 5; var ob = bounds(ou), bore = min(ro - 1.6, rs + 1.7);
    put(v.piece("outer", "Outer tube", "The big top tube. The clamps hold it, and the inner tube slides inside it."), ou).add(ring(bore, ro - 0.4, ob.a[2] + 12, ob.b[2] - 2, k), mainMat(ou), C);
    put(v.by.outer, pick(right(zone(/hardware|ring/i)), function (x, y, z) { return z > ob.a[2] + 30 && z <= top - 6; }));
    v.piece("stanchion", "Inner tube", "The shiny tube, also called the stanchion. It slides up and down with the wheel.").add(ring(ri, rs, inner0, innerTop, k, 0.7), mainMat(st), C);
    var z = ob.a[2], rO = min(ro - 0.4, bore + 3);
    v.piece("wiper", "Dust wiper", "Scrapes mud off the inner tube before it reaches the oil seal.").add(lathe([[rs, -7], [rs + 1.4, -7], [rs + 3.2, -4.6], [ro - 1.4, -3], [ro - 1.4, 0.8], [rs + 2.2, 0.8], [rs + 2.2, -2.4], [rs, -3.4], [rs, -7]], k), "rubber", mul(C, mv(0, 0, z)));
    v.piece("clip", "Snap ring", "A spring clip that stops the oil seal from popping out.").add(lathe(ringP(rO - 2.6, rO + 0.6, 2, 3.5, 0.4), k, 0.25, TAU - 0.25), "steel", mul(C, mv(0, 0, z)));
    v.piece("seal", "Oil seal", "Keeps the oil in. When it wears out you see oil on the shiny tube.").add(lipSeal(rs, rO, 8, k), "black", mul(C, mv(0, 0, z + 4.2))).add(ring(rs + 0.9, rs + 2.2, 7, 8.4, k, 0.4), "gold", mul(C, mv(0, 0, z + 4.2)));
    v.piece("washer", "Backup washer", "Sits behind the seal and keeps it flat.").add(ring(rs + 0.1, rO - 0.2, 0, 1.6, k), "steel", mul(C, mv(0, 0, z + 13)));
    v.piece("bush1", "Lower bushing", "A slippery sleeve. It lets the two tubes slide without rubbing.").add(lathe(ringP(rs + 0.1, bore - 0.1, 0, 15), k, 0.05, TAU - 0.05), "brass", mul(C, mv(0, 0, z + 15.4)));
    v.piece("bush2", "Upper bushing", "The second sleeve. It keeps the inner tube straight.").add(lathe(ringP(rs + 0.1, bore - 0.1, 0, 14), k, 0.05, TAU - 0.05), "brass", mul(C, mv(0, 0, innerTop - 24)));
  } else {
    put(v.piece("lowerLeg", "Lower leg", "The bottom part. It slides up over the inner tube and carries the axle."), side); v.piece("stanchion", "Inner tube", "The shiny tube. The clamps hold it still while the lower leg slides.").add(ring(ri, rs, inner0, innerTop, k, 0.7), mainMat(st), C);
    var sz = lb.b[2]; v.piece("wiper", "Dust wiper", "Keeps mud out of the oil seal.").raw([]); put(v.by.wiper, pick(right(zone(/seal/i)), function (x, y, z) { return z > sz - 12 && z < top - 6; })); if (v.by.wiper.empty()) v.by.wiper.add(lathe([[rs, 12], [rs, 2], [rs + 6, 0], [rs + 6, 5], [rs + 2, 11], [rs, 12]], k), "rubber", mul(C, mv(0, 0, sz)));
    v.piece("seal", "Oil seal", "Keeps the oil in the lower leg.").add(lipSeal(rs, rs + 5, 8, k), "black", mul(C, mv(0, 0, sz - 12))); v.piece("bush1", "Bushing", "A slippery sleeve. It lets the two tubes slide without rubbing.").add(lathe(ringP(rs + 0.1, rs + 1.7, 0, 15), k, 0.05, TAU - 0.05), "brass", mul(C, mv(0, 0, sz - 32)));
  }
  /* spring stack and damper cartridge */
  var w = clamp(rs * 0.125, 1.9, 2.8), sR = ri - w - 0.7, sTop = top - 34, sBot = max(inner0 + 26, sTop - (sTop - inner0) * 0.62), dr = max(5, sR - w - 1.4), n = Math.round((sTop - 40 - sBot) / (w * 2) * 0.42); n = clamp(n, 12, v.lite ? 20 : 40);
  v.piece("spacer", "Preload spacer", "A short tube that presses on the spring from the top.").add(ring(sR - 2.4, sR + 0.6, sTop - 40, sTop, k, 0.4), "white", C);
  v.piece("spring", "Fork spring", "A long coil spring. It holds the front of the bike up.").add(coil(sR, w, sBot, sTop - 40.6, n, v.lite ? 9 : 14, v.lite ? 4 : 6), "steel", C);
  var cb = inner0 + 6, ct = cb + (sTop - cb) * 0.56, dc = v.piece("cartridge", "Damper tube", "Holds oil. The piston moves in here to slow the fork down.").add(join(ring(dr - 1.5, dr, cb + 8, ct, k), lathe([[0, cb], [dr - 1, cb], [dr + 0.6, cb + 1], [dr + 0.6, cb + 9], [dr - 1.6, cb + 9]], k), ring(3.6, dr + 0.7, ct - 9, ct + 2, k, 0.6)), "alloy", C);
  var rz0 = cb + (ct - cb) * 0.36, rod0 = v.piece("rod", "Damper rod and piston", "The rod pushes the piston through the oil, so the front doesn't bounce.").add(join(rod(3.4, rz0 + 8, top - 6, v.seg(16), 0.6)), "steel", C); var hol = []; for (i = 0; i < 4; i++) hol.push(circ((dr - 1.6) * 0.62 * cos(i * PI / 2), (dr - 1.6) * 0.62 * sin(i * PI / 2), dr * 0.13, 8));
  rod0.add(plate(circ(0, 0, dr - 1.8, k), hol, rz0, rz0 + 8, 0.6), "brass", C).add(ring(3.4, dr * 0.66, rz0 + 8.2, rz0 + 9, k), "strip", C).add(ring(3.4, dr * 0.5, rz0 + 9.3, rz0 + 10, k), "steel", C).add(hexNut(4.6, rz0 - 5, rz0, 2), "steel", C).add(hexNut(5, top - 26, top - 20, 3), "steel", C);
  if (usd) put(v.piece("lug", "Axle lug", "The metal foot. It clamps the front axle and carries the brake."), side);
  v.piece("bolt", "Bottom bolt and washer", "Holds the damper to the foot of the fork.").add(screw(8, 20, v.seg(18)), "steel", mul(C, mv(0, 0, inner0 - 6), rx(PI))).add(ring(4.2, 8, -0.2, 1.4, v.seg(18)), "copper", mul(C, mv(0, 0, inner0 - 6)));
  cap.add(lathe([[4, cz - 16], [ri * 0.9, cz - 16], [ri * 0.9, cz], [4, cz], [4, cz - 16]], k), "alloy", C);
  if (usd) v.line(up, ["bolt", "lug", "stanchion", "bush2", "bush1", "washer", "seal", "clip", "wiper"], "stanchion", 11); else { v.line(up, ["bolt", "lowerLeg", "bush1", "seal", "wiper"], "lowerLeg", 11); }
  v.line(up, [usd ? "outer" : "stanchion", "cap"], usd ? "outer" : "stanchion", 14); v.line(up, ["spring", "spacer"], "spring", 11);
  var low = usd ? ["bolt", "lug", "stanchion", "bush2", "bush1", "washer", "seal", "clip", "wiper"] : ["bolt", "lowerLeg", "bush1", "seal", "wiper"], hi = [usd ? "outer" : "stanchion", "cap"];
  v.line(fwd, [["otherLeg"], low, hi, ["spring", "spacer"], ["cartridge"], ["rod"], ["guard"]], hi[0], 20);
  return v.done("Inside the fork");
};

/* ================= HEADSET AND TRIPLE CLAMPS ================= */
BUILD.tripleClamps = function (ctx) {
  var H = headFrame(ctx.geo), inv = H.M.clone().invert(), L = H.L, all = localise(open(skin(ctx, "tripleClamps")), inv), v = new View(ctx, "tripleClamps", H.M), k = v.seg(36), i;
  var col = function (x, y) { return Math.hypot(x, y) < 27; }, cl = all.filter(function (s) { return /clamp|caps/i.test(s.zone); }), ot = pick(all.filter(function (s) { return !/clamp|stem|caps/i.test(s.zone); }), function (x, y, z) { return !col(x, y); });
  function put(p, f) { cl.concat(ot).length && pick(cl.concat(ot), function (x, y, z) { return f(z); }).forEach(function (s) { add(p.bin(s.mat), s, H.M); }); return p; }
  var upB = bounds(pick(cl, function (x, y, z) { return z > L / 2; })) || { a: [0, 0, L + 8], b: [0, 0, L + 28] }, loB = bounds(pick(cl, function (x, y, z) { return z <= L / 2; })) || { a: [0, 0, -38], b: [0, 0, -12] };
  /* flat top of the upper plate near the stem, not the bar mounts */
  var ut = upB.a[2]; pick(cl, function (x, y, z, nx, ny, nz) { if (z > L / 2 && nz > 0.9 && Math.hypot(x, y) < 44 && z < upB.a[2] + 40) ut = max(ut, z); return false; }); if (ut - upB.a[2] < 5) ut = upB.a[2] + 14;
  var R = 24.5, rs = 12.5, bw = 11, dep = min(15, L * 0.16), seat = loB.b[2];
  v.piece("nut", "Stem nut", "Holds the top clamp down on the stem.").add(join(hexNut(15, ut + 2.6, ut + 12, 8, v.seg(20)), ring(8, 17, ut + 2.4, ut + 4, k)), "steel"); v.piece("washer", "Stem washer", "Spreads the load of the nut.").add(ring(rs, 20, ut + 0.3, ut + 2.4, k, 0.5), "steel");
  put(v.piece("upper", "Upper clamp", "Grips the top of both fork tubes. The handlebar sits above it."), function (z) { return z > L / 2; });
  v.piece("lock", "Bearing adjuster nut", "Sets how tight the steering bearings are.").add(function () { var o = []; for (var j = 0; j < 32; j++) { var r = (j % 8 < 6) ? 21.5 : 18.6; o.push([r * cos(TAU * j / 32), r * sin(TAU * j / 32)]); } return plate(o, [circ(0, 0, rs, v.seg(20))], L + 1.2, max(L + 4, min(L + 7, upB.a[2] - 0.6)), 0.6); }(), "steel");
  function race(id, id2, id3, sg, z, nm) { // sg +1 = top end of the head tube
    var m = mul(mv(0, 0, z), sg > 0 ? null : rx(PI)); // local +z points out of the head tube
    v.piece(id, nm + " dust seal", "A rubber lip that keeps water and dirt off the bearing.").add(lathe([[rs + 0.4, -1], [R - 1, -1], [R + 0.6, -2.4], [R + 1.6, -2], [R, 1], [rs + 6, 1.4], [rs + 0.4, 1], [rs + 0.4, -1]], k), "rubber", m);
    var p = v.piece(id2, nm + " bearing", "Rolls so the bars turn smoothly. Two of them carry the front of the bike."), r0 = 15.6, r1 = 19.2, L1 = [], n = v.lite ? 12 : 18, tl = Math.atan2(2.4, bw);
    p.add(lathe([[rs, -1.4 - bw], [r0 - 2.4, -1.4 - bw], [r0 + 0.8, -2.4], [r0 + 1.6, -2.4], [r0 + 1.6, -1.4], [rs, -1.4], [rs, -1.4 - bw]], k), "steel", m); p.add(lathe([[r1 - 3.4, -bw - 2], [r1 - 2.6, -bw - 2], [r1 + 0.2, -2], [r1 - 0.6, -2], [r1 - 3.4, -bw - 2]], k), "brass", m);
    for (i = 0; i < n; i++) L1.push(mul(m, rz(TAU * i / n), mv((r0 + r1) / 2 - 0.4, 0, -1.6 - bw / 2), ry(tl))); p.many(rod(1.9, -bw * 0.42, bw * 0.42, v.lite ? 6 : 9, 0.3), "steel", L1);
    v.piece(id3, nm + " cup", "Pressed into the frame. The bearing runs inside it.").add(lathe([[r1 - 1.6, -bw - 3], [R - 1.2, -bw - 3], [R, -bw - 1.8], [R, -1.6], [r1 + 2, -1.6], [r1 - 1.6, -bw - 3]], k), "steel", m);
  }
  race("sealT", "bearT", "cupT", 1, L, "Upper");
  v.piece("head", "Head tube", "Part of the frame. The steering stem turns inside it.").add(ring(R + 0.2, R + 5, 0.4, L - 0.4, k, 0.8), "black");
  race("sealB", "bearB", "cupB", -1, 0, "Lower");
  v.piece("stem", "Steering stem", "The steel shaft that everything turns on. It's pressed into the lower clamp.").add(lathe([[7.5, loB.a[2] + 1], [rs + 3, loB.a[2] + 1], [rs + 3, seat - 0.4], [rs + 2, seat], [rs, seat + 0.6], [rs, L - 22], [rs, ut + 1], [rs - 1, ut + 2.4], [rs - 3.4, ut + 2.6], [rs - 3.4, ut + 13], [rs - 4.2, ut + 14], [7.5, ut + 14], [7.5, loB.a[2] + 1]], v.seg(26)), "steel");
  put(v.piece("lower", "Lower clamp", "Holds both fork tubes from below. It takes the big hits."), function (z) { return z <= L / 2; });
  v.line(H.u, ["lower", "sealB", "bearB", "cupB", "head", "cupT", "bearT", "sealT", "lock", "upper", "washer", "nut"], "head", 13); v.by.stem.move(v.dir(-1, 0, 0), 105);
  return v.done("Inside the steering head");
};

/* ================= BRAKE CALIPER ================= */
function caliper(ctx, slot) {
  var e = /^front/.test(slot) ? "front" : "rear", P = ctx.geo.points, c = P[e + "Axle"], sk = skin(ctx, slot), pads = open(sk, /^pads?$/i), zS = e === "front" ? ctx.geo.sizes.discFrontZ : ctx.geo.sizes.discRearZ, b = bounds(pads); if (!b) return null;
  var both = b.a[2] < 0 && b.b[2] > 0, sg = both ? (zS > 0 ? 1 : -1) : b.c[2] < 0 ? -1 : 1, mine = function (L) { return both ? pick(L, function (x, y, z) { return z * sg > 0; }) : L; }; pads = mine(pads); b = bounds(pads);
  var zd = b.c[2], sx = 0, sy = 0, n = 0; pads.forEach(function (s) { for (var i = 0; i < s.p.length; i += 3) { sx += s.p[i]; sy += s.p[i + 1]; n++; } }); var an = Math.atan2(sy / n - c[1], sx / n - c[0]), M = basis(V(cos(an), sin(an), 0), V(-sin(an) * sg, cos(an) * sg, 0), V(0, 0, sg), V(c[0], c[1], zd)), inv = M.clone().invert();
  var pb = bounds(localise(pads, inv)), R = pb.b[0] + 2, pl = pb.s[1] / 2, body = localise(mine(open(sk, /body/i)), inv), v = new View(ctx, slot, M), k = v.seg(26), big = pl > 23, small = pl < 18, mat = mainMat(body), y0 = big ? [-19, 19] : [0], Rp = big ? 14 : small ? 10 : 13, xp = R - 14, gap = [1e9, 1e9], deep = [0, 0], i;
  pick(body, function (x, y, z, nx, ny, nz) { if (abs(nz) > 0.9 && abs(y) < pl && x < R - 4 && x > R - 30) { var q = z > 0 ? 1 : 0; gap[q] = min(gap[q], abs(z)); deep[q] = max(deep[q], abs(z)); } return false; }); gap = gap.map(function (g) { return g > 40 ? 7 : max(4, g); }); deep = deep.map(function (d, i) { return clamp(d - gap[i], 7, 26); });
  var dt = max(2.4, ((ctx.paramsOf(e + "Disc") || {}).thick) || 3), extra = localise(mine(open(sk, /bolt|seal/i)), inv);
  function halfBody(id, q, name, does) {
    var p = v.piece(id, name, does), L = cut(body, V(0, 0, q), 0).concat(pickWhole(extra, function (b) { return b.c[2] * q > gap[q > 0 ? 1 : 0] + 0.5; })); L.forEach(function (s) { add(p.bin(s.mat), s, M); });
    y0.forEach(function (y) { var m = mul(mv(xp, y, q * gap[q > 0 ? 1 : 0]), q > 0 ? rx(PI) : null); p.add(lathe([[Rp + 0.5, 0.25], [0, 0.25]], k), "black", m); p.add(ring(Rp + 0.4, Rp + 1.8, 0, 0.5, k), "alloy", m); }); return p;
  }
  function guts(q, tag, word) {
    var j = q > 0 ? 1 : 0, L = min(deep[j] - 1.5, 15), m = function (y, z) { return mul(mv(xp, y, q * z), q > 0 ? null : rx(PI)); }, g0 = gap[j];
    var pi = v.piece("piston" + tag, (y0.length > 1 ? "Pistons, " : "Piston, ") + word, "Brake fluid pushes this out. It squeezes the pad on the disc."), se = v.piece("seal" + tag, (y0.length > 1 ? "Piston seals, " : "Piston seals, ") + word, "One ring holds the fluid in. The other keeps dirt out.");
    y0.forEach(function (y) { pi.add(lathe([[0, 0], [0, 0], [Rp - 3, 0], [Rp - 3, -0.01], [Rp - 3, 0]], 6), "steel", m(y, g0)); pi.b.pop(); pi.add(lathe([[0, g0 + L], [Rp - 1, g0 + L], [Rp, g0 + L - 1], [Rp, g0 - 1.6], [Rp - 0.6, g0 - 2.2], [Rp - 3, g0 - 2.2], [Rp - 3, g0 + L - 3], [0, g0 + L - 3]].reverse(), k), "strip", m(y, 0)); [[3, 2.4], [7, 1.8]].forEach(function (s, i) { if (s[0] + s[1] < L) se.add(ring(Rp, Rp + 2.2, g0 + s[0], g0 + s[0] + s[1], k, 0.3), i ? "red" : "black", m(y, 0)); }); });
  }
  function pad(id, q, word) { var j = q > 0 ? 1 : 0, bk = 3, z1 = gap[j] - 2.4, z0 = dt / 2 + 0.6, zb = max(z0 + 1.6, z1 - bk), p = v.piece(id, "Brake pad, " + word, "Presses on the disc to stop the wheel. It wears thin and needs changing."), a = q * z0, b2 = q * zb, c2 = q * max(z1, zb + 1.4); p.add(plate(rrect(23, 2 * pl - 2, 3.5, 2, R - 13.5, 0), null, min(a, b2), max(a, b2), 0.4), "pad"); p.add(cube(24, 1.4, 0.6, R - 13.5, 0, q * (z0 - 0.1)), "black"); p.add(plate([[R - 26, -pl], [R - 2, -pl - 1], [R + 5, -pl], [R + 9, -6], [R + 9, 6], [R + 5, pl], [R - 2, pl + 1], [R - 26, pl]], [circ(R + 5.5, 0, 2.3, v.seg(12))], min(b2, c2), max(b2, c2), 0.3), "copper"); }
  halfBody("outer", 1, "Body, outer half", "A strong metal block that holds the pistons and the fluid."); guts(1, "Out", "outer side"); pad("padOut", 1, "outer side");
  var ds = v.piece("disc", "Brake disc, part shown", "Spins with the wheel. Squeezing it slows the bike."), arc = (pl + 30) / R; ds.add(lathe(ringP(max(R - 29, 20), R, -dt / 2, dt / 2, 0.3), v.seg(30), -arc, arc), "steel"); for (i = -3; i <= 3; i++) [0, 1].forEach(function (q) { [-1, 1].forEach(function (s) { ds.add(lathe([[2.5, 0], [0, 0]], v.seg(10)), "black", mul(rz((i + q * 0.5) * arc / 3.6), mv(R - 9 - q * 11, 0, s * (dt / 2 + 0.08)), s > 0 ? null : rx(PI))); }); });
  pad("padIn", -1, "wheel side"); guts(-1, "In", "wheel side"); halfBody("inner", -1, "Body, wheel side half", "The other half of the block. Two bolts pull them together.");
  var pn = v.piece("pin", "Pad pin and spring", "The pin holds both pads in place. The spring stops them from rattling."); pn.add(rod(2, -gap[0] - deep[0] * 0.8, gap[1] + deep[1] * 0.8, v.seg(12)), "steel", mv(R + 5.5, 0, 0)); pn.add(plate([[-3, -pl * 0.7], [3, -pl * 0.7], [3, pl * 0.7], [-3, pl * 0.7]], null, 0, 0.7), "strip", mul(mv(R + 9.5, 0, 0), ry(PI / 2))); [-1, 1].forEach(function (s) { pn.add(plate(rrect(5, 10, 1, 1), null, 0, 0.7), "strip", mul(mv(R + 7, s * pl * 0.78, 0), rx(-s * 0.5), ry(PI / 2))); });
  var br = localise(mine(open(sk, /bracket/i)), inv); if (br.length) { var bp = v.piece("bracket", "Mounting bracket", e === "front" ? "Bolts the caliper to the fork." : "Bolts the caliper to the swingarm."); br.forEach(function (s) { add(bp.bin(s.mat), s, M); }); }
  v.line(V(0, 0, sg), ["inner", "sealIn", "pistonIn", "padIn", "disc", "padOut", "pistonOut", "sealOut", "outer"], "disc", small ? 9 : 12); if (v.by.bracket) { var xd = v.dir(1, 0, 0); v.by.bracket.off.copy(v.by.outer.off).multiplyScalar(0.3); v.by.bracket.move(xd, min(-30, v.by.padOut.ext(xd)[0] - 10 - v.by.bracket.ext(xd)[1])); } pn.move(v.dir(1, 0, 0), 34);
  return v.done(e === "front" ? "Inside the front brake caliper" : "Inside the rear brake caliper");
}
BUILD.frontCaliper = BUILD.rearCaliper = caliper;

/* ================= HUB ================= */
function hub(ctx, slot) {
  var e = /^front/.test(slot) ? "front" : "rear", sl = e + "Hub", sk = skin(ctx, sl), r = chosen(ctx, sl), P = ctx.geo.points, c = P[e + "Axle"]; if (r.family === "hubMotor" || (sk.ud.hub && sk.ud.hub.motor)) return hubMotor(ctx, sk, slot);
  var h = sk.ud.hub; if (!h) { var s2 = skin(ctx, sl, { family: "hub" }); h = s2.ud.hub; }
  var v = new View(ctx, slot, mv(c[0], c[1], 0)), k = v.seg(36), L = open(sk, /hub|ring|flange/i, /carrier/i), b = bounds(L), i, mat = mainMat(L), zs = h ? [h.zd, h.zo].sort(function (a, b) { return a - b; }) : [-30, 30], a0 = zs[0] - 9, a1 = zs[1] + 9, ro = 16.5, ax = open(skin(ctx, e + "Axle")), ds = h ? h.side : 0, zc = h && h.disc && !h.disc.none ? ds * (abs(h.zd) + h.t / 2 + 0.8) : null;
  var ab = bounds(ax.filter(function (s) { return /axle/i.test(s.zone); })) || { a: [0, 0, -100], b: [0, 0, 100], s: [12, 12, 200] }, ar = clamp(min(ab.s[0], ab.s[1]) / 2, 5, 7.4), dual = zc !== null && e === "front" && h && abs(h.zo + h.zd) < 0.01 && ctx.geo.sizes.frontDiscs > 1;
  function side(re, q) { return pick(ax.filter(function (s) { return re.test(s.zone); }), function (x, y, z) { return z * q > 0; }); }
  function end(q) {
    var w = q > 0 ? "right" : "left", z = q > 0 ? a1 : a0; v.piece("nut" + q, q > 0 ? "Axle head" : "Axle nut", "Holds the wheel on the bike.").raw(side(/nut/i, q)); v.piece("spacer" + q, "Side spacer, " + w, "Keeps the wheel in the middle.").raw(side(/spacer/i, q));
    v.piece("seal" + q, "Dust seal, " + w, "Keeps water and dirt out of the bearing.").add(lipSeal(9.4, ro - 0.2, 3, k), "red", mul(mv(0, 0, z - q * 3.2), q > 0 ? null : rx(PI)));
    bearing(v.piece("bearing" + q, "Bearing, " + w, "Steel balls that let the wheel spin freely."), ar + 0.6, ro - 0.2, 10, z - q * 9);
  }
  end(-1); var notDisc = L, discL = [], ZZ = V(0, 0, ds || 1); if (zc !== null) { discL = cut(L, ZZ, abs(zc)); notDisc = cut(L, ZZ.clone().negate(), -abs(zc)); if (dual) { discL = discL.concat(cut(L, ZZ.clone().negate(), abs(zc))); notDisc = cut(notDisc, ZZ, -abs(zc)); } }
  var shell = v.piece("shell", "Hub shell", "The middle of the wheel. The spokes hook onto its two rims.").raw(notDisc), z2 = [a0 + 14.4, a1 - 14.4]; shell.add(lathe([[ro, a0 + 1], [ro + 4, a0 + 1], [ro + 4, a1 - 1], [ro, a1 - 1], [ro, z2[1]], [ro - 2.2, z2[1]], [ro - 2.2, z2[0]], [ro, z2[0]], [ro, a0 + 1]], k), mat);
  v.piece("tube", "Inner spacer tube", "Sits between the bearings, so tightening the axle doesn't crush them.").add(ring(ar + 0.4, ar + 3.6, z2[0], z2[1], v.seg(24), 0.5), "alloy");
  v.piece("discCarrier", "Disc carrier", "The brake disc bolts to this face.").raw(discL);
  var ca = open(sk, /carrier/i), cq = bounds(ca), qz = cq && cq.c[2] < 0 ? -1 : 1; if (ca.length) { v.piece("sprocketCarrier", "Sprocket carrier", "The rear sprocket bolts to this, so the chain can turn the wheel.").raw(ca); }
  end(1); v.piece("axle", "Axle", "The steel rod the wheel spins on. It doesn't turn.").raw(ax.filter(function (s) { return /axle/i.test(s.zone); })); if (v.by.axle.empty()) v.by.axle.add(rod(ar, ab.a[2], ab.b[2], v.seg(20)), "steel");
  function row(q) { var o = []; if (zc !== null && (ds === q || dual)) o.push("discCarrier"); if (ca.length && qz === q) o.push("sprocketCarrier"); o.push("bearing" + q, "seal" + q, "spacer" + q, "nut" + q); return o; }
  v.line(V(0, 0, 1), row(-1).reverse().concat(["shell"], ["tube"], row(1)), "shell", 11); v.by.axle.move(V(0, -1, 0), max(b.s[1] / 2, 40) + 26);
  return v.done(e === "front" ? "Inside the front hub" : "Inside the rear hub");
}
BUILD.frontHub = BUILD.rearHub = BUILD.frontAxle = BUILD.rearAxle = hub;

/* ================= WHEEL ================= */
function wheel(ctx, slot) {
  var e = /^front/.test(slot) ? "front" : "rear", c = ctx.geo.points[e + "Axle"], low = level(ctx) > 0, o = low ? { detail: 0.32 } : { detail: 0.8 }, tk = skin(ctx, e + "Tire", o), rk = skin(ctx, e + "Rim", o), sp = skin(ctx, e + "Spokes", o), v = new View(ctx, slot, mv(c[0], c[1], 0)), k = v.lite ? 30 : 56;
  if (!tk.items.length || !rk.items.length) return null; v.copiesFirst = true; var car = open(tk, /carcass/i), rm = open(rk, null, null), B = bounds(open(tk, null, /valve/i)), rb = bounds(rm), Rt = B.s[0] / 2, W2 = B.s[2] / 2, lip = rb.s[0] / 2, wr = rb.s[2] / 2, zc = B.c[2], inr = 1e9, well = 1e9;
  pick(open({ items: rk.items.filter(function (q) { return !q.inst && !q.bolt; }) }, /rim/i), function (x, y, z, nx, ny) { var X = x - c[0], Y = y - c[1], r = Math.hypot(X, Y); if (abs(z - zc) < wr * 0.3 && (nx * X + ny * Y) / r > 0.7) well = min(well, r); inr = min(inr, r); return false; }); if (well > lip) well = lip - 26;
  v.piece("tire", "Tire", "Grips the ground. The knobs dig into dirt.").rawInst(tk.items.filter(function (q) { return !/valve/i.test(q.zone); })); if (tk.ud.tyre && /street|semi/.test(tk.ud.tyre.pattern)) v.by.tire.does = "Grips the ground. A smoother tread like this suits the street.";
  var r0 = lip - 1, r1 = Rt - (tk.ud.tyre ? tk.ud.tyre.knob : 11) - 8, rc = (r0 + r1) / 2, hh = (r1 - r0) / 2, ww = W2 * 0.8, pr = [], i, n = v.lite ? 10 : 16; for (i = 0; i <= n; i++) { var a = TAU * i / n; pr.push([rc + hh * cos(a), ww * sin(a)]); }
  v.piece("tube", "Inner tube", "Holds the air. Some riders fit a solid foam ring instead, called a mousse, so it can't go flat.").add(lathe(pr, k), "tubeR", mv(0, 0, zc)); v.by.tube.b[0].keep = true; v.by.tube.raw(open(tk, /valve/i));
  var laced = sp.items.some(function (q) { return /spoke/i.test(q.zone) && q.inst; }), nuts = rk.items.filter(function (q) { return /nut|bolt/i.test(q.zone) || q.bolt; });
  if (laced) v.piece("strip", "Rim strip", "A rubber band that covers the spoke ends so they can't poke the tube.").add(ring(well + (v.lite ? 2.4 : 0.3), well + (v.lite ? 3.6 : 1.7), -min(9, wr * 0.4), min(9, wr * 0.4), k), "orange", mv(0, 0, zc));
  if (laced || !nuts.length) v.piece("rim", "Rim", laced ? "The metal hoop. The tire sits on it and the spokes pull on it." : "The metal part the tire sits on.").rawInst(rk.items);
  else { // two pressed halves bolted together
    var body = open({ items: rk.items.filter(function (q) { return nuts.indexOf(q) < 0; }) }); v.piece("rimR", "Rim, right half", "One of two rim halves. They trap the tire between them.").raw(cut(body, V(0, 0, 1), zc)); v.piece("rimL", "Rim, left half", "The other rim half.").raw(cut(body, V(0, 0, -1), -zc)); v.piece("nuts", "Rim bolts", "Hold the two rim halves together.").rawInst(nuts);
  }
  if (laced) { v.piece("nipples", "Spoke nipples", "Small nuts on the spoke ends. Turning them pulls the wheel straight.").rawInst(sp.items.filter(function (q) { return /nipple/i.test(q.zone); })); v.piece("spokes", "Spokes", "Thin steel rods that hold the hub in the middle of the rim.").rawInst(sp.items.filter(function (q) { return !/nipple/i.test(q.zone); })); }
  else if (sp.items.length) v.piece("spokes", "Wheel center", "Joins the hub to the rim.").rawInst(sp.items);
  if (laced || !nuts.length) v.line(V(0, 0, 1), ["spokes", "nipples", "rim", "strip", "tube", "tire"], "rim", 40); else v.line(V(0, 0, 1), ["nuts", "rimL", "spokes", "tube", "tire", "rimR"], "tube", 34);
  return v.done(e === "front" ? "Inside the front wheel" : "Inside the rear wheel");
}
["frontTire", "frontRim", "frontSpokes", "rearTire", "rearRim", "rearSpokes"].forEach(function (s) { BUILD[s] = wheel; });

/* ================= CHAIN AND SPROCKETS ================= */
var CH = { 420: [7.77, 6.35, 1.5, 12, 3.96], 428: [8.51, 7.94, 1.6, 11.8, 4.45], 415: [7.77, 4.76, 1.3, 11.8, 3.96], 520: [10.16, 6.35, 2, 15, 5.08], 525: [10.16, 7.94, 2, 15, 5.08], 530: [10.16, 9.53, 2, 15, 5.08], 219: [4.59, 4.8, 1, 7.4, 3.2], 35: [5.08, 4.77, 1.25, 9, 3.6], 25: [3.3, 3.18, 0.75, 5.9, 2.3], 410: [7.75, 3.3, 1.1, 9.9, 3.6] }; // roller, inner width, plate, plate height, pin
function chainSpec(ctx, lay) { var p = (ctx.paramsOf("chain") || {}).std, m = /\d+/.exec(String(ctx.geo.sizes.chainSize || "")), q = lay.pitch; var d = CH[p] || (m && CH[+m[0]]) || (q > 14 ? CH[520] : q > 11 ? CH[420] : q > 9 ? CH[35] : q > 7 ? CH[219] : CH[25]); return { rd: d[0] / 2, wi: d[1], pt: d[2], ph: d[3] / 2, pin: d[4] / 2, p: q }; }
function links(ctx, v, lay, t0, n, z, one) { // n pitches from t0; one = a single piece instead of plates, rollers and pins apart
  var c = chainSpec(ctx, lay), k = v.seg(16), P = [], i, F = [], q = v.lite ? 5 : 8, wO = c.wi / 2 + c.pt * 1.5 + 0.35, wI = c.wi / 2 + c.pt / 2; for (i = 0; i <= n; i++) { var a = lay.at(t0 + i); P.push(V(a[0], a[1], z)); }
  function shape(r) { var o = [], i, h = c.p / 2; for (i = 0; i <= q; i++) { var a = -PI / 2 + 0.35 + (PI - 0.7) * i / q; o.push([h + r * cos(a), r * sin(a)]); } o.push([0, r * 0.72]); for (i = 0; i <= q; i++) { a = PI / 2 + 0.35 + (PI - 0.7) * i / q; o.push([-h + r * cos(a), r * sin(a)]); } o.push([0, -r * 0.72]); return o; }
  for (i = 0; i < n; i++) { var x = P[i + 1].clone().sub(P[i]); F.push(basis(x.clone().normalize(), V(-x.y, x.x, 0).normalize(), V(0, 0, 1), P[i].clone().add(P[i + 1]).multiplyScalar(0.5))); }
  var out = plate(shape(c.ph * 0.96), null, -c.pt / 2, c.pt / 2, v.lite ? 0 : 0.25), inn = plate(shape(c.ph), [circ(c.p / 2, 0, c.pin + 0.8, q + 2), circ(-c.p / 2, 0, c.pin + 0.8, q + 2)], -c.pt / 2, c.pt / 2, 0), roll = ring(c.pin + 0.95, c.rd, -c.wi / 2 + 0.2, c.wi / 2 - 0.2, k, 0.4), bush = ring(c.pin + 0.1, c.pin + 0.8, -c.wi / 2 - c.pt, c.wi / 2 + c.pt, k), pin = rod(c.pin, -wO - c.pt / 2 - 0.6, wO + c.pt / 2 + 0.6, k, 0.4);
  var A = F.filter(function (f, i) { return i % 2 === 0; }), I = F.filter(function (f, i) { return i % 2; }), at = P.map(function (p) { return mv(p.x, p.y, p.z); }), sh = function (L, d) { return L.map(function (m) { return mul(m, mv(0, 0, d)); }); }, gold = (ctx.paramsOf("chain") || {}).gold, sk = null, om = gold ? "gold" : "steel";
  if (one) { var p = v.piece("chain", "Chain, part shown", "Pulls the rear sprocket round. Each roller sits in a gap between two teeth."); p.many(out, om, sh(A, wO).concat(sh(A, -wO))); p.many(inn, "lam", sh(I, wI).concat(sh(I, -wI))); p.many(roll, "strip", at); p.many(pin, "steel", at); return; }
  v.piece("plateR", "Outer plates, right", "The outside links. They carry the pull.").many(out, om, sh(A, wO)); v.piece("innerR", "Inner plates, right", "Every second link. The bushings are pressed into these.").many(inn, "lam", sh(I, wI));
  v.piece("bushings", "Bushings", "Thin tubes the pins turn inside. Wear here makes a chain get longer.").many(bush, "brass", at); v.piece("rollers", "Rollers", "Roll onto the sprocket teeth so they don't scrape.").many(roll, "strip", at);
  v.piece("innerL", "Inner plates, left", "The matching inside links on the other side.").many(inn, "lam", sh(I, -wI)); v.piece("plateL", "Outer plates, left", "The matching outside links on the other side.").many(out, om, sh(A, -wO)); v.piece("pins", "Pins", "Steel pins that hold the links together and let them bend.").many(pin, "steel", at);
}
function layoutOf(ctx) { try { return W.BikeParts.chainLayout(function (id) { return ctx.partParams(id); }, null, ctx.geo); } catch (e) { return null; } }
function sprocketPieces(ctx, v, slot, name, does) { var sk = skin(ctx, slot, { detail: v.lite ? 0.5 : 0.8 }), L = open(sk, /sprocket|ring|teeth|cassette/i); if (!L.length) L = open(sk, null, /bolt|retain|carrier/i); v.piece("sprocket", name, does).raw(L); v.piece("bolts", slot === "driveSprocket" && open(sk, /retain/i).length ? "Lock plate and bolts" : "Sprocket bolts", "Stop the sprocket from coming off.").raw(open(sk, /bolt|retain|nut/i)); return bounds(L); }
BUILD.chain = BUILD.driveSprocket = function (ctx, slot) {
  var lay = layoutOf(ctx); if (!lay) return null; var small = lay.Rd <= lay.Rr, wrap = small ? [lay.D, lay.Rd] : [lay.A, lay.Rr], v = new View(ctx, slot), z = lay.D[2], i, hit = [];
  if (slot === "driveSprocket") { small = true; wrap = [lay.D, lay.Rd]; }
  for (i = 0; i < lay.links; i++) { var p = lay.at(i); if (abs(Math.hypot(p[0] - wrap[0][0], p[1] - wrap[0][1]) - wrap[1]) < 0.6 && Math.hypot(p[0] - wrap[0][0], p[1] - wrap[0][1]) < wrap[1] + 0.6) hit.push(i); }
  if (!hit.length) hit = [0]; var gapAt = -1; for (i = 1; i < hit.length; i++) if (hit[i] - hit[i - 1] > 1) gapAt = i; if (gapAt > 0) hit = hit.slice(gapAt).concat(hit.slice(0, gapAt).map(function (q) { return q + lay.links; }));
  var more = max(4, Math.round(9 - hit.length / 4)), n = hit[hit.length - 1] - hit[0] + 2 * more; n -= n % 2; links(ctx, v, lay, hit[0] - more, n, z);
  sprocketPieces(ctx, v, small ? "driveSprocket" : "rearSprocket", small ? "Front sprocket" : "Rear sprocket", small ? ((chosen(ctx, "rearHub") || {}).family === "hubMotor" ? "Turned by the pedals. Its teeth pull the chain." : "Turned by the motor. Its teeth pull the chain.") : "Turned by the chain. It turns the wheel.");
  var s = z < 0 ? -1 : 1, c = chainSpec(ctx, lay), L = ["pins", "plateR", "innerR", "rollers", "bushings", "innerL", "plateL"]; v.line(V(0, 0, 1), s > 0 ? ["plateL", "innerL", "bushings", "sprocket", "rollers", "innerR", "plateR", "pins", "bolts"] : ["bolts", "pins", "plateL", "innerL", "rollers", "sprocket", "bushings", "innerR", "plateR"], "sprocket", clamp(c.p * 0.95, 9, 15));
  return v.done(slot === "chain" ? "Inside the chain" : "Front sprocket and chain", "Typical inside view, not measured from this exact model. Only a short piece of the chain is shown.");
};
BUILD.rearSprocket = function (ctx, slot) {
  var lay = layoutOf(ctx); if (!lay) return null; var v = new View(ctx, slot), z = lay.A[2], s = z < 0 ? -1 : 1, i, hit = 0; for (i = 0; i < lay.links; i++) { var p = lay.at(i); if (Math.hypot(p[0] - lay.A[0], p[1] - lay.A[1]) < lay.Rr + 0.6) hit++; }
  sprocketPieces(ctx, v, "rearSprocket", "Rear sprocket", "The chain turns it and it turns the wheel. More teeth means more pull but less speed."); var n = hit + 5, t0 = -3; if (v.lite && n > 16) { n = 16; t0 = Math.max(-3, hit - 12); } n += n % 2; links(ctx, v, lay, t0, n, z, true);
  var ck = skin(ctx, "rearHub"), ca = open(ck, /carrier/i); v.piece("carrier", "Sprocket carrier", "Part of the rear hub. The sprocket bolts to it.").raw(ca);
  v.line(V(0, 0, s), ["carrier", "sprocket", "chain", "bolts"], "sprocket", 34); return v.done("Rear sprocket and chain", "Typical view, not measured from this exact model. Only part of the chain is shown.");
};

/* ================= THROTTLE ================= */
BUILD.throttle = function (ctx) {
  var sk = skin(ctx, "throttle"), BF = W.BikeFront; if (!BF || !BF.barLine) return null; var BL = BF.barLine(ctx), q = BL.pos(BL.thr), F = BL.F, tl = 10 * PI / 180, d = V(cos(tl), -sin(tl), 0), ex = V(d.dot(F.f), d.dot(F.u), 0); ex.addScaledVector(q.t, -ex.dot(q.t)).normalize();
  var M = mul(F.M, basis(ex, new T.Vector3().crossVectors(q.t, ex), q.t, q.p)), inv = M.clone().invert(), v = new View(ctx, "throttle", M), k = v.seg(32), rb = BL.r || 11.1, all = localise(open(sk), inv), thumb = all.some(function (s) { return /paddle/i.test(s.zone); }), i, m;
  function zone(re) { return all.filter(function (s) { return re.test(s.zone); }); } function put(p, L) { L.forEach(function (s) { add(p.bin(s.mat), s, M); }); return p; }
  var ho = zone(/housing/i), hb = bounds(ho), mat = mainMat(ho), z0 = hb.a[2], z1 = min(hb.b[2], 13), hw = zone(/hardware|bolt/i), ri = 18.4;
  put(v.piece("top", "Housing, top half", "The plastic shell that clamps on the bar."), cut(ho, V(0, 1, 0), 0)).add(lathe([[ri, z0 + 2], [20.4, z0 + 2], [20.4, z1 - 2], [ri, z1 - 2], [ri, z0 + 2]], v.seg(20), 0.02, PI - 0.02), mat);
  put(v.piece("bottom", "Housing, bottom half", "The other half of the shell. The cable comes in here."), cut(ho, V(0, -1, 0), 0)).add(lathe([[ri, z0 + 2], [20.4, z0 + 2], [20.4, z1 - 2], [ri, z1 - 2], [ri, z0 + 2]], v.seg(20), PI + 0.02, TAU - 0.02), mat);
  put(v.piece("screws", "Screws", "Hold the two halves together."), hw);
  var sp = v.piece("spring", "Return spring", "Snaps the throttle back to zero when you let go."), a0 = z0 + 3; sp.add(coil(rb + 3.4, 0.8, a0, a0 + 7, 3.3, v.lite ? 12 : 20, v.lite ? 4 : 6), "steel"); sp.add(rod(0.8, 0, 6, 6, 0), "steel", mul(mv(rb + 3.4, 0, a0 + 0.8), ry(PI / 2)));
  var se = v.piece("sensor", "Hall sensor board", "Feels the magnet move and tells the controller how much power you want."); m = mul(rz(-0.7), mv(thumb ? 15 : 16.7, 0, a0 + (thumb ? 9 : 12))); se.add(cube(1.4, thumb ? 8 : 12, thumb ? 8 : 11), "pcb", m); se.add(cube(1.8, 4, 3.4, -1.5, 0, 0), "chip", m); [-3, 0, 3].forEach(function (y, i) { se.add(wire([[1, y, -4], [2, y, -7], [1.4, y * 0.6 - 4, -9], [0.6, y * 0.6 - 9, -9.5]], 0.7, 5, 6), ["red", "black", "white"][i], m); });
  var len = thumb ? 0 : BL.gripLen || 120, tz = a0 + 8, mg = v.piece("magnet", "Magnet ring", "Turns with the throttle. The sensor reads where it is."); mg.add(lathe(ringP(rb + 2.8, rb + 4.4, a0 + 9, a0 + 15), v.seg(14), -1.2, 0.5), "magN"); mg.add(lathe(ringP(rb + 2.8, rb + 4.4, a0 + 9, a0 + 15), v.seg(14), 0.52, 2.1), "red");
  if (thumb) put(v.piece("lever", "Thumb lever", "Push it with your thumb to go."), zone(/paddle/i)).add(ring(rb + 0.5, rb + 2.7, tz, max(tz + 8, z1 + 2), k), "plastic");
  else { var tt = put(v.piece("tube", "Twist tube", "Turns when you twist the grip. The rubber grip slides over it."), zone(/sleeve/i)); tt.add(lathe([[rb + 0.4, tz], [rb + 2.7, tz], [rb + 2.7, z1 - 1], [rb + 2.2, z1], [rb + 2.2, z1 + len - 4], [rb + 0.4, z1 + len - 4], [rb + 0.4, tz]], k), "white"); var R0 = []; for (i = 0; i < 10; i++) R0.push(mul(rz(TAU * i / 10), mv(rb + 2.4, 0, z1 + len / 2 + 4))); tt.many(cube(1, 2, len * 0.8), "white", R0); }
  put(v.piece("cable", "Cable", "Three thin wires run back to the controller."), zone(/seal/i)); if (v.by.cable.empty()) v.by.cable.add(wire([[14, -18, z0], [14, -20, z0 - 30], [4, -18, z0 - 70]], 2.6, 8, 10), "rubber"); if (zone(/button/i).length) put(v.piece("button", "Button", "A switch on the housing."), zone(/button/i));
  v.piece("bar", "Handlebar, part shown", "The throttle clamps on here.").add(ring(rb - 2.4, rb, z0 - 34, z1 + (thumb ? 40 : len + 6), k, 0.6), "alloy");
  var ax = v.dir(0, 0, 1), up = v.dir(0, 1, 0); v.line(ax, ["bar", "spring", "sensor", "magnet", thumb ? "lever" : "tube"], "bar", 13); // off the open end of the bar, in the order they come
  var bm = v.by.bar, mid = []; ["spring", "sensor", "magnet"].forEach(function (id) { mid.push(v.by[id]); });
  v.by.top.move(up, 40); if (v.by.button) v.by.button.move(up, 58); v.by.bottom.move(up, -40); v.by.screws.move(up, -66); v.by.cable.move(up, -30);
  /* small parts come off sideways so the view stays short */
  mid.forEach(function (p, i) { p.off.set(0, 0, 0); p.move(v.dir(1, 0, 0), 52 + i * 34).move(ax, [-4, 0, 4][i]); }); (v.by.tube || v.by.lever).off.set(0, 0, 0); (v.by.tube || v.by.lever).move(v.dir(-1, 0, 0), 58);
  return v.done("Inside the throttle");
};

/* ================= DISPLAY ================= */
BUILD.display = function (ctx) {
  var sk = skin(ctx, "display"), sc = open(sk, /screen/i), cs = open(sk, /case|bezel|frame/i, null, true), i; if (!cs.length) cs = open(sk, null, /mount|hard|seal/i); if (!sc.length) sc = cs; if (!sc.length) return null;
  /* the way the screen faces: the biggest flat face that looks up or back */
  var bins = {}, best = null; sc.forEach(function (s) { for (var k = 0; k < s.p.length; k += 9) { var p = s.p, t = V(p[k + 3] - p[k], p[k + 4] - p[k + 1], p[k + 5] - p[k + 2]).cross(V(p[k + 6] - p[k], p[k + 7] - p[k + 1], p[k + 8] - p[k + 2])), n = V(s.n[k], s.n[k + 1], s.n[k + 2]), w = t.length() * (n.y * 0.8 - n.x * 0.6 > 0.2 ? 1 : 0.02), q = [n.x, n.y, n.z].map(function (x) { return Math.round(x * 8); }).join(); bins[q] = bins[q] || [0, V(0, 0, 0)]; bins[q][0] += w; bins[q][1].addScaledVector(n, w); if (!best || bins[q][0] > bins[best][0]) best = q; } });
  var N = bins[best][1].clone().normalize(), X = V(0, 0, 1).addScaledVector(N, -N.z).normalize(), Y = new T.Vector3().crossVectors(N, X), F = basis(X, Y, N, V(bounds(sc).c)), B = boxOf(cs, F), inv = F.clone().invert(), s2 = localise(sc, inv), sb = bounds(s2), v = new View(ctx, "display", F), mat = mainMat(cs), h = B.z1 - B.z0, top = min(sb.b[2], B.z1 + 0.4), wall = 2, zf = top - min(4.5, h * 0.3);
  function put(p, L) { L.forEach(function (s) { add(p.bin(s.mat), s, F); }); return p; } var o0 = B.sh.outline(max(0.5, B.sh.step * 0.3)) || rrect(80, 50, 5), o1 = B.sh.outline(wall + 0.8) || rrect(74, 44, 4), cx = sb.c[0], cy = sb.c[1], sw = min(sb.s[0], B.sh.b.s[0] - 6), shh = min(sb.s[1], B.sh.b.s[1] - 6);
  var hole = rrect(sw - 3, shh - 3, 2, 2, cx, cy).filter(function (q) { return B.sh.depth(q[0], q[1]) > 1.4; }); if (hole.length < 6) hole = o1.map(function (q) { return [lerp(cx, q[0], 0.8), lerp(cy, q[1], 0.8)]; });
  var face = localise(open(sk, /readout|icon|dial/i), inv), fb = bounds(face), lift = max(0, (fb ? fb.b[2] : top) - top) + 0.5;
  v.piece("lens", "Clear cover", "Protects the screen from rain and stones.").add(plate(rrect(sw, shh, 2.5, 2, cx, cy), null, top + lift, top + lift + 1), "glass");
  var fr = v.piece("front", "Front frame", "Holds the screen in the case.").add(plate(o0, [hole], zf, top - 0.1, 0.8), mat); put(fr, localise(open(sk, /button/i), inv));
  var lcd = put(v.piece("screen", "Screen", "Shows speed, battery level and warnings."), s2.concat(face)); lcd.add(plate(rrect(sw - 1, shh - 1, 1, 1, cx, cy), null, top - 2.2, top - 1), "chip"); lcd.add(plate(rrect(min(18, sw * 0.4), 5, 1, 1, cx, cy - shh / 2 + 4), null, top - 2.6, top - 2.2), "orange");
  v.piece("light", "Backlight", "A thin glowing sheet behind the screen, so you can read it at night.").add(plate(rrect(sw - 2, shh - 2, 1, 1, cx, cy), null, top - 3.6, top - 2.7), "glow");
  var bd = v.piece("board", "Circuit board", "Reads messages from the controller and draws them on the screen."), bz = max(B.z0 + 4, zf - 3), bo = o1.map(function (q) { return [q[0] * 0.96 + B.sh.b.c[0] * 0.04, q[1] * 0.96 + B.sh.b.c[1] * 0.04]; }); bd.add(plate(bo, null, bz - 1.4, bz), "pcb"); boardBits2(bd, B.sh.b.s[0] * 0.72, B.sh.b.s[1] * 0.66, mul(mv(B.sh.b.c[0], B.sh.b.c[1], bz - 1.4), rx(PI))); bd.add(cube(min(14, sw * 0.3), 5, 4, B.sh.b.c[0], B.sh.b.a[1] + 9, bz - 3.2), "white");
  var g2 = B.sh.outline(wall + 0.4); if (g2) v.piece("gasket", "Rubber seal", "Keeps water out of the case.").add(plate(o1.length > 5 ? B.sh.outline(1.2) || o0 : o0, [g2], zf - 1, zf - 0.1), "orange");
  half(v.piece("back", "Back case", "The bottom shell that holds everything."), B, -1, zf - 1, wall, max(1, (zf - 1 - B.z0) * 0.75), mat);
  put(v.piece("mount", "Mount", "Clamps the display to the bar."), localise(open(sk, /mount|hard|bolt/i), inv)); put(v.piece("cable", "Cable", "Carries power and speed data from the controller."), localise(open(sk, /seal/i), inv)); if (v.by.cable.empty()) { var by = B.sh.b.a[1] + 6; v.by.cable.add(wire([[B.sh.b.c[0] + 8, by, B.z0 + 1], [B.sh.b.c[0] + 8, by - 4, B.z0 - 8], [B.sh.b.c[0] + 12, by - 16, B.z0 - 14]], 2.4, v.seg(8), 8), "rubber"); }
  v.line(N, ["mount", "back", "gasket", "board", "light", "screen", "front", "lens"], "board", clamp(max(sw, shh) * 0.24, 13, 22)); v.by.cable.off.copy(v.by.back.off); v.by.cable.move(V(Y.x, Y.y, Y.z), -16);
  return v.done("Inside the display");
};

/* ================= API ================= */
var TITLES = { motor: "Inside the motor", battery: "Inside the battery", controller: "Inside the controller", shock: "Inside the rear shock", fork: "Inside the fork", tripleClamps: "Inside the steering head", throttle: "Inside the throttle", display: "Inside the display", chain: "Inside the chain", driveSprocket: "Front sprocket and chain", rearSprocket: "Rear sprocket and chain" };
function has(slot, ctx) {
  if (!BUILD[slot] || !ctx || !chosen(ctx, slot)) return false; var m = /^(front|rear)(Tire|Rim|Spokes|Axle|Caliper)$/.exec(slot);
  if (m && /Tire|Rim|Spokes/.test(m[2])) return !!(chosen(ctx, m[1] + "Tire") && chosen(ctx, m[1] + "Rim")); if (m && m[2] === "Axle") return !!chosen(ctx, m[1] + "Hub");
  if (/^chain$|Sprocket$/.test(slot)) return !!(chosen(ctx, "driveSprocket") && chosen(ctx, "rearSprocket") && chosen(ctx, "chain")); return true;
}
W.BikeInside = {
  slots: Object.keys(BUILD), label: LABEL, batteryWarning: BATTERY, has: has,
  build: function (slot, ctx) {
    if (!has(slot, ctx)) return null; var c = ctx.slot === slot ? ctx : sibling(ctx, slot, chosen(ctx, slot)), g = null;
    try { g = BUILD[slot](c, slot); } catch (e) { if (W.console) console.warn("inside.js " + slot + ": " + (e && e.stack || e)); } return g && g.children.length ? g : null;
  },
  info: function (slot) { var m = /^(front|rear)(.*)$/.exec(slot); return { title: TITLES[slot] || (m ? "Inside the " + m[1] + (/Hub|Axle/.test(m[2]) ? " hub" : /Caliper/.test(m[2]) ? " brake caliper" : " wheel") : "Inside view"), label: LABEL, warning: slot === "battery" ? BATTERY : null }; },
  spread: function (group, t) { group.children.forEach(function (c) { var p = c.userData.piece; if (p) c.position.set(p.dir[0], p.dir[1], p.dir[2]).multiplyScalar(p.dist * t); }); return group; }
};
})();
