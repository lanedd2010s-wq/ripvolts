/* ============================================================================
   GENERIC BODY FAMILIES - work on any bike from ctx.geo
   ----------------------------------------------------------------------------
   "panels"  for slots sideShrouds sidePanels tail rearFender frontFender numberPlate motorCover batteryTray skidPlate chainGuard
     Draws every geo.bodyPanels entry of that slot as a moulded shell with wall, rolled edge, bevel and bolts. Entry fields read:
       name, sidePts [[x,y]...], zInner, zOuter
       zAt [[x,z]...]   optional: outer face by x (panel that tapers); default zOuter all along
       zone             optional colour zone; default "panel"
       side             optional 1 | -1 | "both". Without it: "RIGHT/LEFT ... only" in note, or negative zOuter, means one side
       as               optional "side" | "arch" | "sheet" | "window" | "inlay" | "skip". Without it:
         window = name has window or slot, or the note says open hole; inlay = name has inset, insert, pocket, step or raised
         sheet  = zInner below 0 and zOuter above 0 (mudflap); arch = zInner 0 in tail, fender, plate and tank panels (one piece across)
     Frame tubes: edges are pushed off tubes at the same depth, and a panel bulges over or dips under tubes that cross it.
     params: bolts per panel (3), bevel [width, depth], t wall, zones {panelName: zone}, only [names], skip [names], tip 0..1 (how
             narrow an arch gets at its ends), crown mm, ribs (arch: raised ribs), slats, kind "plastic"|"alloy"|"powder"
     zones: panel trim vent slats bolts, plus any you name
   seat "outline"
     Reads bodyPanels slot "seat" sidePts; points seatNose, seatTail; sizes seatWidth, seatWidthNose, seatWidthRear, seatWidthLowerEdge,
     seatStyle. Optional on the seat panel: widths [[x, fullWidth]...].
     params: style "flat" (motocross) | "dished" | "bobber" | "bench"; dish mm, edge mm radius, seam "stitch"|"piping"|"none",
             upright [x...] (seams across the seat), ribCount ribStart ribSpacing ribHeight ribWidth ribShape "straight"|"slant"|"v" ribAngle
             ribType "none" hides ribs. Same rib names as the seat builder, so a seatCfg can be passed as is.
     zones: top sides ribs thread pan
   taillight "bar"   points.taillight, or under tailTip. params w h d drop. zones: lens leds housing bracket lead bolts
   BikeBody.seatGroup(cfg, geo) picks this seat for any bike whose cushion is not the IN10's.
   ============================================================================ */
/* Shared mini-kit for power.js and body.js: merges geometry into one mesh per colour zone + material kind. */
window.BikeKitPB = window.BikeKitPB || (function () {
  "use strict";
  const V3 = (a, b, c) => Array.isArray(a) ? new THREE.Vector3(a[0], a[1], a[2]) : (a && a.isVector3) ? a.clone() : new THREE.Vector3(a, b, c);
  const UP = new THREE.Vector3(0, 1, 0);

  // detail level: 1 normal, below 1 in light mode (phones). Set whenever a part starts to build.
  let DET = 1; const isLight = ctx => !!(ctx && (ctx.light || ctx.quality === "light" || (ctx.opts && ctx.opts.light)) || window.BIKE_LIGHT);
  const sg = (n, m) => DET === 1 ? n : Math.max(m || 6, Math.round(n * DET));
  class Builder {
    constructor(ctx, name) { DET = isLight(ctx) ? (ctx.detail > 0 && ctx.detail < 1 ? ctx.detail : .5) : 1; this.ctx = ctx; this.name = name || "part"; this.b = {}; }
    add(geo, zone, kind, m) {
      let g = geo.index ? geo.toNonIndexed() : geo;
      if (m) { if (g === geo) g = geo.clone(); g.applyMatrix4(m); if (m.determinant() < 0) flip(g); }
      if (!g.attributes.normal) g.computeVertexNormals();
      const k = zone + "|" + kind; (this.b[k] = this.b[k] || []).push(g); return this;
    }
    // same geometry on the other side of the bike
    both(geo, zone, kind, m) {
      this.add(geo, zone, kind, m);
      const r = new THREE.Matrix4().makeScale(1, 1, -1); if (m) r.multiply(m);
      return this.add(geo, zone, kind, r);
    }
    group() {
      const G = new THREE.Group(); G.name = this.name;
      for (const k in this.b) {
        const i = k.lastIndexOf("|"), zone = k.slice(0, i), kind = k.slice(i + 1), L = this.b[k];
        let n = 0; L.forEach(g => n += g.attributes.position.count);
        const p = new Float32Array(n * 3), q = new Float32Array(n * 3), u = new Float32Array(n * 2); let o = 0;
        L.forEach(g => { const c = g.attributes.position.count; p.set(g.attributes.position.array.subarray(0, c * 3), o * 3); q.set(g.attributes.normal.array.subarray(0, c * 3), o * 3); if (g.attributes.uv) u.set(g.attributes.uv.array.subarray(0, c * 2), o * 2); o += c; });
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(q, 3)); g.setAttribute("uv", new THREE.BufferAttribute(u, 2));
        const me = new THREE.Mesh(g, this.ctx.mat(zone, kind)); me.userData.zone = zone; me.name = this.name + ":" + zone; me.castShadow = me.receiveShadow = true; G.add(me);
      }
      return G;
    }
  }
  function flip(g) {
    for (const nm of ["position", "normal", "uv"]) { const a = g.attributes[nm]; if (!a) continue; const s = a.itemSize, r = a.array;
      for (let i = 0; i < a.count; i += 3) for (let j = 0; j < s; j++) { const x = r[(i + 1) * s + j]; r[(i + 1) * s + j] = r[(i + 2) * s + j]; r[(i + 2) * s + j] = x; } }
  }
  const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
  const RZ = a => new THREE.Matrix4().makeRotationZ(a), RX = a => new THREE.Matrix4().makeRotationX(a), RY = a => new THREE.Matrix4().makeRotationY(a);
  const mul = (...m) => m.filter(Boolean).reduce((a, b) => a.clone().multiply(b));
  // matrix putting local +Y along dir at pos
  function along(pos, dir) { const q = new THREE.Quaternion().setFromUnitVectors(UP, V3(dir).normalize()); return new THREE.Matrix4().compose(V3(pos), q, new THREE.Vector3(1, 1, 1)); }

  function rrect(l, h, r) { const s = new THREE.Shape(), x = l / 2, y = h / 2; r = Math.min(r, x - .01, y - .01);
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; }
  // extrusion centred on z=0, total thickness w, chamfered/rounded edges b
  function ext(shape, w, b, seg, curve) { b = b == null ? 1 : b; b = Math.min(b, w / 2 - .01);
    const g = new THREE.ExtrudeGeometry(shape, { depth: w - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: DET < 1 ? 1 : seg || 2, curveSegments: DET < 1 ? Math.max(1, (curve || 5) >> 1) : curve || 5 });
    g.translate(0, 0, -w / 2 + b); return g; }
  const rbox = (l, h, w, r, b, seg) => ext(rrect(l, h, r), w, b == null ? Math.min(r, 3) : b, seg, r < 2.2 ? 1 : r < 5 ? 2 : r < 9 ? 3 : 4);
  function poly(pts, holes) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); (holes || []).forEach(h => { const q = new THREE.Path(); if (h.r) q.absarc(h.x, h.y, h.r, 0, Math.PI * 2, true); else q.setFromPoints(h.map(p => new THREE.Vector2(p[0], p[1]))); s.holes.push(q); }); return s; }
  function raw(P, Q, U) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); if (Q) g.setAttribute("normal", new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U || new Array(P.length / 3 * 2).fill(0), 2)); if (!Q) g.computeVertexNormals(); return g; }
  // lathe about local Y from [[radius, y]...]; every segment keeps its own hard edge
  function lathe(prof, seg) { const N = seg === 6.0001 ? 6 : sg(seg || 28, 8), P = [], Q = [], U = [];
    for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; const dr = r1 - r0, dy = y1 - y0, L = Math.hypot(dr, dy); if (L < 1e-6) continue; const nr = dy / L, ny = -dr / L;
      for (let j = 0; j < N; j++) { const a = j / N * Math.PI * 2, b = (j + 1) / N * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
        const v = [[r0 * ca, y0, -r0 * sa, ca, sa], [r0 * cb, y0, -r0 * sb, cb, sb], [r1 * cb, y1, -r1 * sb, cb, sb], [r1 * ca, y1, -r1 * sa, ca, sa]];
        const tri = (A, B, C) => [A, B, C].forEach(k => { P.push(v[k][0], v[k][1], v[k][2]); Q.push(nr * v[k][3], ny, -nr * v[k][4]); U.push(0, 0); });
        if (r0 > 1e-6) tri(0, 1, 2); if (r1 > 1e-6) tri(0, 2, 3); } }
    return raw(P, Q, U); }
  // closed cylinder with chamfers, axis local Y, centred
  const cyl = (r, h, c, seg) => { c = c || 0; return lathe(c ? [[0, -h / 2], [r - c, -h / 2], [r, -h / 2 + c], [r, h / 2 - c], [r - c, h / 2], [0, h / 2]] : [[0, -h / 2], [r, -h / 2], [r, h / 2], [0, h / 2]], seg); };
  const ring = (ro, ri, h, c, seg) => { c = c || .01; return lathe([[ri, -h / 2], [ro - c, -h / 2], [ro, -h / 2 + c], [ro, h / 2 - c], [ro - c, h / 2], [ri, h / 2], [ri, -h / 2]], seg); };
  // smooth cable through points
  function cable(pts, d, seg, rad, closed) { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(p)), !!closed, "centripetal"); const L = c.getLength(); const n = sg(seg || Math.max(6, Math.min(60, Math.round(L / 14))), 4); return new THREE.TubeGeometry(c, n, d / 2, DET < 1 ? 5 : rad || 7, !!closed); }
  // low button-head bolt, 6-sided key recess, thin washer under it; pos on the surface, dir outwards. Heads are turned at random, as on a real bike
  function bolt(B, pos, dir, d, zone, washer) { zone = zone || "bolts"; const P = V3(pos), m = along(P, dir), wy = washer !== false ? d * .1 : 0, R = d * .84, h = wy + d * .46;
    if (DET < 1) { B.add(lathe([[R, 0], [R, h * .5], [R * .72, h], [0, h]], 12), zone, "steel", m); return; }
    m.multiply(RY((Math.abs(P.x * 7.3 + P.y * 3.1 + P.z) % 6) * .175));
    const n = d < 4 ? 7 : 10, prof = [[R, wy], [R, wy + d * .1], [R * .9, wy + d * .28], [R * .66, h], [d * .36, h]];
    if (wy) B.add(lathe([[d * 1.06, 0], [d * 1.06, wy], [R, wy]], 12), zone, "steel", m);
    B.add(lathe(prof, n), zone, "steel", m); B.add(lathe([[d * .36, h], [d * .34, h - d * .27], [0, h - d * .27]], 6.0001), zone, "steel", m); }

  /* ---------- thin shells ---------- */
  function area(p) { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; }
  const ccw = p => area(p) < 0 ? p.slice().reverse() : p.slice();
  function fillet(p, r, n) { const O = [], N = p.length; n = n || 4;
    for (let i = 0; i < N; i++) { const a = p[(i + N - 1) % N], b = p[i], c = p[(i + 1) % N]; let ax = a[0] - b[0], ay = a[1] - b[1], cx = c[0] - b[0], cy = c[1] - b[1]; const la = Math.hypot(ax, ay), lc = Math.hypot(cx, cy); if (la < 1e-6 || lc < 1e-6) continue; ax /= la; ay /= la; cx /= lc; cy /= lc;
      const d = Math.min((b[2] != null ? b[2] : r) * 1, la * .45, lc * .45); const A = [b[0] + ax * d, b[1] + ay * d], C = [b[0] + cx * d, b[1] + cy * d];
      if (ax * cx + ay * cy < -.995) { O.push([b[0], b[1]]); continue; }
      for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; O.push([u * u * A[0] + 2 * u * t * b[0] + t * t * C[0], u * u * A[1] + 2 * u * t * b[1] + t * t * C[1]]); } }
    return O; }
  function resample(p, step) { const N = p.length, S = [0]; for (let i = 0; i < N; i++) { const q = p[(i + 1) % N]; S.push(S[i] + Math.hypot(q[0] - p[i][0], q[1] - p[i][1])); } const L = S[N], n = Math.max(8, Math.round(L / step)), O = []; let j = 0;
    for (let k = 0; k < n; k++) { const s = L * k / n; while (S[j + 1] < s) j++; const a = p[j], b = p[(j + 1) % N], t = (s - S[j]) / (S[j + 1] - S[j] || 1); O.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } return O; }
  // nearest point on a poly-line in side view: {d, x, y, z}
  function near(pts, x, y) { let B = null; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)), X = a[0] + dx * t, Y = a[1] + dy * t, d = Math.hypot(x - X, y - Y); if (!B || d < B.d) B = { d, x: X, y: Y, z: Math.abs(a[2] + (b[2] - a[2]) * t) }; } return B; }
  // push an outline out of the side-view silhouette of tubes [{pts, r}]
  function avoid(p, tubes, gap) { let O = resample(p, 7); for (let it = 0; it < 3; it++) O = O.map(q => { let [x, y] = q; for (const t of tubes) { const n = near(t.pts, x, y), R = t.r + gap; if (n.d < R) { const s = t.side || 0; let ux = x - n.x, uy = y - n.y, l = Math.hypot(ux, uy); if (l < 1e-3) { ux = t.away ? t.away[0] : 0; uy = t.away ? t.away[1] : 1; l = Math.hypot(ux, uy); } if (t.away && ux * t.away[0] + uy * t.away[1] < 0) { ux = -ux; uy = -uy; } x = n.x + ux / l * R; y = n.y + uy / l * R; } } return [x, y]; }); return O; }
  function normals2(p) { const N = p.length; return p.map((q, i) => { const a = p[(i + N - 1) % N], b = p[(i + 1) % N]; let x = b[1] - a[1], y = -(b[0] - a[0]); const l = Math.hypot(x, y) || 1; return [x / l, y / l]; }); }
  function meshPoly(p, res) { // triangulate + conforming subdivision -> {v, t}
    const v = p.map(q => [q[0], q[1]]); let t = THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(q[0], q[1])), []);
    for (let it = 0; it < 7; it++) { const M = {}; let any = false; const mid = (a, b) => { const k = a < b ? a + "_" + b : b + "_" + a; if (k in M) return M[k]; const A = v[a], B = v[b]; const L = Math.hypot(A[0] - B[0], A[1] - B[1]); if (L <= res) return M[k] = -1; any = true; v.push([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]); return M[k] = v.length - 1; };
      const O = []; for (const [a, b, c] of t) { const x = mid(a, b), y = mid(b, c), z = mid(c, a), n = (x >= 0) + (y >= 0) + (z >= 0);
        if (n === 0) O.push([a, b, c]); else if (n === 3) O.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]);
        else if (n === 1) { if (x >= 0) O.push([a, x, c], [x, b, c]); else if (y >= 0) O.push([a, b, y], [a, y, c]); else O.push([a, b, z], [z, b, c]); }
        else { if (x < 0) O.push([a, b, y], [a, y, z], [z, y, c]); else if (y < 0) O.push([a, x, z], [x, b, c], [x, c, z]); else O.push([x, b, y], [a, x, y], [a, y, c]); } }
      t = O; if (!any) break; }
    relax(v, t, p.length); return { v, t }; }
  // swap edges until no triangle is a sliver, and even out the inner points: a painted panel then shades without streaks
  function relax(v, t, nb) {
    if (t.length < 3 || t.length > 6000) return; const nV = v.length, orient = (a, b, c) => (v[b][0] - v[a][0]) * (v[c][1] - v[a][1]) - (v[b][1] - v[a][1]) * (v[c][0] - v[a][0]);
    const ang = (o, a, b) => { const ax = v[a][0] - v[o][0], ay = v[a][1] - v[o][1], bx = v[b][0] - v[o][0], by = v[b][1] - v[o][1]; return Math.atan2(Math.abs(ax * by - ay * bx), ax * bx + ay * by); };
    let edge = null; const flips = () => { for (let pass = 0; pass < 8; pass++) { const E = new Map(); t.forEach((f, i) => { for (let k = 0; k < 3; k++) { const a = f[k], b = f[(k + 1) % 3], q = a < b ? a * nV + b : b * nV + a, e = E.get(q); if (e) e.push(i, k); else E.set(q, [i, k]); } }); edge = E; let n = 0; const used = new Uint8Array(t.length);
      E.forEach(e => { if (e.length !== 4 || used[e[0]] || used[e[2]]) return; const f = t[e[0]], g = t[e[2]], a = f[e[1]], b = f[(e[1] + 1) % 3], c = f[(e[1] + 2) % 3], d = g[(e[3] + 2) % 3]; if (ang(c, a, b) + ang(d, a, b) <= Math.PI + .001) return; const s = Math.sign(orient(a, b, c)) || 1; if (orient(c, a, d) * s <= 1e-3 || orient(d, b, c) * s <= 1e-3) return; t[e[0]] = [c, a, d]; t[e[2]] = [d, b, c]; used[e[0]] = used[e[2]] = 1; n++; }); if (!n) break; } };
    flips(); const fix = new Uint8Array(nV); for (let i = 0; i < nb; i++) fix[i] = 1; edge.forEach((e, q) => { if (e.length !== 4) { fix[q % nV] = 1; fix[Math.floor(q / nV)] = 1; } });
    for (let it = 0; it < 3; it++) { const S = new Float64Array(nV * 3), F = Array.from({ length: nV }, () => []); t.forEach((f, i) => f.forEach((a, k) => { const b = f[(k + 1) % 3]; S[a * 3] += v[b][0]; S[a * 3 + 1] += v[b][1]; S[a * 3 + 2]++; F[a].push(i); }));
      for (let i = 0; i < nV; i++) { if (fix[i] || !S[i * 3 + 2]) continue; const o = v[i], sg0 = F[i].map(k => Math.sign(orient(...t[k]))); v[i] = [lerp(o[0], S[i * 3] / S[i * 3 + 2], .8), lerp(o[1], S[i * 3 + 1] / S[i * 3 + 2], .8)]; if (F[i].some((k, j) => orient(...t[k]) * sg0[j] < 2)) v[i] = o; } flips(); } }
  const grad = (f, x, y) => { const h = 2.6, a = -(f(x + h, y) - f(x - h, y)) / (2 * h), b = -(f(x, y + h) - f(x, y - h)) / (2 * h), l = Math.hypot(a, b, 1); return [a / l, b / l, 1 / l]; };
  /* panel: a moulded thin shell. o.z(x,y) outer surface (positive = away from the bike), o.t wall, o.e edge roll radius, o.ret return depth.
     o.side "both" | 1 | -1, o.cut tubes to stay clear of, o.gap */
  function bevelWidth(p, n, w) { const N = p.length; let d = p.map((q, i) => { const a = p[(i + N - 1) % N], b = p[(i + 1) % N], t = Math.atan2((q[0] - a[0]) * (b[1] - q[1]) - (q[1] - a[1]) * (b[0] - q[0]), (q[0] - a[0]) * (b[0] - q[0]) + (q[1] - a[1]) * (b[1] - q[1])), s = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2; let v = w; if (t > .02) v = Math.min(v, s / t * .7);
      const dx = -n[i][0], dy = -n[i][1]; for (let j = 0; j < N; j++) { const f = p[j], g = p[(j + 1) % N], ex = g[0] - f[0], ey = g[1] - f[1], D = dx * ey - dy * ex; if (Math.abs(D) < 1e-6) continue; const r = ((f[0] - q[0]) * ey - (f[1] - q[1]) * ex) / D, u = ((f[0] - q[0]) * dy - (f[1] - q[1]) * dx) / D; if (r > 1 && u >= -.02 && u <= 1.02) v = Math.min(v, Math.max(.8, r * .36 - 3.6)); } return v; });
    d = d.map((v, i) => Math.min(v, d[(i + 1) % N], d[(i + N - 1) % N])); return d.map((v, i) => (v * 2 + d[(i + 1) % N] + d[(i + N - 1) % N]) / 4); }
  function panel(B, pts, o) {
    const e = o.e || 4, tw = o.t || 2.6, ret = Math.max(o.ret || 10, e + .5), res = (o.res || 18) * 1.5 / DET, z = o.z; let p = fillet(ccw(pts), o.r == null ? 9 : o.r); if (o.cut) p = avoid(p, o.cut, o.gap || 2.5); p = resample(p, (o.step || 13) / (DET < 1 ? .6 : 1)); p = ccw(p);
    const n = normals2(p), N = p.length, P = [], Q = [];
    const off = (d) => p.map((q, i) => [q[0] - n[i][0] * d, q[1] - n[i][1] * d]);
    const tri = (a, b, c) => { [a, b, c].forEach(k => { P.push(k[0], k[1], k[2]); Q.push(k[3], k[4], k[5]); }); };
    const strip = (A, C) => { for (let i = 0; i < N; i++) { const j = (i + 1) % N; tri(A[i], A[j], C[j]); tri(A[i], C[j], C[i]); } };
    // o.bevel [width, depth]: a sloping band inside the rolled edge, narrower where the panel is thin or the corner tight
    let top = off(e); const zFull = z, bev = o.bevel && o.bevel[1] ? bevelWidth(p, n, o.bevel[0]) : null, zEdge = (i) => zFull(top[i][0], top[i][1]) - (bev ? o.bevel[1] * Math.min(1, bev[i] / (o.bevel[0] * .5)) : 0);
    const K = 2, rings = [];
    const aM = Math.PI / 2 - (bev ? Math.atan2(o.bevel[1], o.bevel[0]) : 0); for (let k = 0; k <= K; k++) { const a = k / K * aM, d = e * (1 - Math.cos(a)), q = off(d); rings.push(q.map((w, i) => { const zz = zEdge(i) - e * (1 - Math.sin(a)), g = grad(z, top[i][0], top[i][1]), ca = Math.cos(a), sa = Math.sin(a); const N3 = [n[i][0] * ca + g[0] * sa, n[i][1] * ca + g[1] * sa, g[2] * sa], l = Math.hypot(...N3) || 1; return [w[0], w[1], zz, N3[0] / l, N3[1] / l, N3[2] / l]; })); }
    const rf = typeof o.retZ === "function" ? o.retZ : null, rz = rf ? null : o.retZ; // optional absolute floor, or one per edge point
    const base = rings[0].map((w, i) => [w[0], w[1], Math.min(w[2] - .5, rf ? rf(w[0], w[1], zEdge(i)) : rz != null ? rz : zEdge(i) - ret), n[i][0], n[i][1], 0]); const r0 = rings[0].map((w, i) => [w[0], w[1], w[2], n[i][0], n[i][1], 0]);
    strip(base, r0); for (let k = 0; k < K; k++) strip(rings[k], rings[k + 1]);
    const inb = off(tw).map((w, i) => [w[0], w[1], base[i][2]]), inn = off(tw).map((w, i) => [w[0], w[1], Math.max(base[i][2] + .1, zEdge(i) - tw - .5)]);
    strip(inb.map(w => [...w, 0, 0, -1]), base.map(w => [w[0], w[1], w[2], 0, 0, -1]));
    strip(inn.map((w, i) => [...w, -n[i][0], -n[i][1], 0]), inb.map((w, i) => [...w, -n[i][0], -n[i][1], 0]));
    if (bev) { const inr = p.map((q, i) => [q[0] - n[i][0] * (e + bev[i]), q[1] - n[i][1] * (e + bev[i])]), last = rings[K], sl = i => { const d = zFull(inr[i][0], inr[i][1]) - last[i][2], l = Math.hypot(d, bev[i]) || 1; return [n[i][0] * d / l, n[i][1] * d / l, bev[i] / l]; };
      strip(last.map((w, i) => [w[0], w[1], w[2], ...sl(i)]), inr.map((w, i) => [w[0], w[1], zFull(w[0], w[1]), ...sl(i)])); top = inr; }
    const m = meshPoly(top, res); m.t.forEach(f => tri(...f.map(i => { const [x, y] = m.v[i], g = grad(z, x, y); return [x, y, z(x, y), g[0], g[1], g[2]]; })));
    const mi = meshPoly(off(tw), res * 3); mi.t.forEach(f => tri(...[f[0], f[2], f[1]].map(i => { const [x, y] = mi.v[i], g = grad(z, x, y); return [x, y, z(x, y) - tw - .5, -g[0], -g[1], -g[2]]; })));
    const G = raw(P, Q); put(B, G, o); return p; }
  function put(B, G, o) { const s = o.side == null ? "both" : o.side; if (s === "both") B.both(G, o.zone, o.kind || "plastic"); else B.add(G, o.zone, o.kind || "plastic", s < 0 ? new THREE.Matrix4().makeScale(1, 1, -1) : null); }
  // thin flat skin lying on the same surface (stickers, inlays)
  function skin(B, pts, o) { const p = ccw(pts); if (p.length < 3 || Math.abs(area(p)) < 6) return; const m = meshPoly(p, o.res || 14), P = [], Q = [], U = [], L = o.lift || .5; m.t.forEach(f => f.forEach(i => { const [x, y] = m.v[i], g = grad(o.z, x, y); P.push(x, y, o.z(x, y) + L); Q.push(...g); U.push(x / 100, y / 100); })); put(B, raw(P, Q, U), o); }
  // clip a polygon by a convex polygon
  function clip(sub, con) { con = ccw(con); let O = sub; for (let i = 0; i < con.length && O.length; i++) { const a = con[i], b = con[(i + 1) % con.length], ins = q => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) >= 0, I = O; O = []; for (let k = 0; k < I.length; k++) { const p = I[k], q = I[(k + 1) % I.length], pi = ins(p), qi = ins(q); if (pi) O.push(p); if (pi !== qi) { const dx = q[0] - p[0], dy = q[1] - p[1], ex = b[0] - a[0], ey = b[1] - a[1], d = ex * dy - ey * dx, t = -(ex * (p[1] - a[1]) - ey * (p[0] - a[0])) / d; O.push([p[0] + dx * t, p[1] + dy * t]); } } } return O; }
  function inset(p, d) { const q = resample(ccw(fillet(p, 4, 2)), 7), n = normals2(q); return q.map((w, i) => [w[0] - n[i][0] * d, w[1] - n[i][1] * d]); }
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  // signed-free distance to a closed outline, and the frame tubes that share its depth
  const edgeDist = (p, x, y) => { let d = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), q = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); if (q < d) d = q; } return d; };
  const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const allTubes = (geo, arm) => (geo.frameTubes || []).concat(geo.subframeTubes || [], arm ? geo.swingarmTubes || [] : []);
  // half size of a tube in side view and in depth; "rect 44 tall x 25 wide" style sections are understood
  const tubeHalf = t => { const m = /(\d+(?:\.\d+)?)\s*(?:tall)?\s*x\s*(\d+(?:\.\d+)?)/.exec(t.section || ""); return m ? [m[1] / 2, m[2] / 2] : [t.dia / 2, t.dia / 2]; };
  // main direction of an outline: {c, u, v} with v pointing up or forward
  function axisOf(p) { let cx = 0, cy = 0; const q = resample(p, 12); q.forEach(a => { cx += a[0]; cy += a[1]; }); cx /= q.length; cy /= q.length; let xx = 0, yy = 0, xy = 0; q.forEach(a => { const x = a[0] - cx, y = a[1] - cy; xx += x * x; yy += y * y; xy += x * y; }); const a = .5 * Math.atan2(2 * xy, xx - yy); let u = [Math.cos(a), Math.sin(a)]; if (u[0] < 0) u = [-u[0], -u[1]]; let v = [-u[1], u[0]]; if (Math.abs(u[1]) > .8) { if (u[1] > 0) u = [-u[0], -u[1]]; v = [-u[1], u[0]]; } return { c: [cx, cy], u, v }; }
  // geometry look-ups
  const tubeOf = (geo, n) => (geo.frameTubes || []).concat(geo.subframeTubes || [], geo.swingarmTubes || []).find(t => t.name === n);
  const panelOf = (geo, n) => (geo.bodyPanels || []).find(t => t.name === n);
  const cuts = (geo, names, hw) => names.map(n => { const t = tubeOf(geo, n); return t && { pts: t.pts, r: t.dia / 2 }; }).filter(Boolean);
  // interpolate a hand-drawn table [[x, y], ...]
  const tab = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const t = (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0] || 1); return lerp(T[i - 1][1], T[i][1], t); } return T[T.length - 1][1]; };
  // where a horizontal scan of an outline crosses x -> [yLow, yHigh]
  const span = (p, x) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if ((a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) continue; const y = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; };
  return { isLight, sg, get detail() { return DET; }, edgeDist, inPoly, allTubes, tubeHalf, axisOf, put, area, ccw, fillet, resample, near, avoid, meshPoly, relax, panel, skin, clip, inset, smooth, lerp, tubeOf, panelOf, cuts, tab, span, V3, Builder, T, RZ, RX, RY, mul, along, rrect, ext, rbox, poly, lathe, raw, cyl, ring, cable, bolt };
})();
/* ============================================================================
   body.js - seat, sideShrouds, sidePanels, tail, rearFender, taillight, graphics
   Panel outlines come from ctx.geo.bodyPanels; tubes are kept clear by outline push-off.
   All graphics are generated here; no logos or factory artwork.
   ============================================================================ */
(function () {
"use strict";
const K = window.BikeKitPB, { Builder, T, RZ, RX, RY, mul, along, rbox, ext, poly, lathe, cyl, ring, cable, bolt, panel, skin, clip, inset, near, lerp, smooth, tab, span, tubeOf, panelOf, cuts } = K;
const PI = Math.PI, NOP = { both() {}, add() {} };

/* ---------- surfaces shared by the panels and the graphics ---------- */
function surfaces(geo) {
  const S = {}, P = geo.points, half = 12.5, sub = tubeOf(geo, "subUpper"), down = tubeOf(geo, "downTube");
  const get = n => { const p = panelOf(geo, n); return p && p.sidePts; };
  // side shroud inside the frame triangle: lower and front edges bevelled
  const sh = panelOf(geo, "shroud"), sp = [[497, 577], [484, 592], [650, 687], [661, 672], [654, 637], [661, 611], [706, 589], [661, 536]];
  S.shroud = { pts: sp, o: { z: x => sh.zOuter - 8 * smooth(560, 655, x), bevel: [12, 4.6], t: 2.8, e: 1.6, ret: 13, r: 4, res: 14, step: 8, cut: cuts(geo, ["mainSpar"]), gap: -9 } };
  // cover over the down tube: follows the tube as it runs in to the head
  const dc = panelOf(geo, "downtubeCover"), dr = down.dia / 2;
  const dz = (x, y) => { const n = near(down.pts, x, y); return n.z + half + 6 + 3 * smooth(600, 650, y) - 6 * smooth(dr + 12, dr + 40, n.d); };
  S.downtube = { pts: [[764, 688], [776, 680], [758, 632], [765, 603], [740, 558], [713, 500], [664, 402], [647, 378], [633, 402], [642, 422], [674, 503], [661, 537], [706, 587], [733, 612]], o: { z: dz, bevel: [7, 2.4], t: 2.6, e: 1.6, r: 5, res: 18, step: 9, retZ: (x, y, z) => near(down.pts, x, y).d < dr + 2.6 ? z - 3.4 : z - 15 } };
  // tank cover flanks above the spar
  const tk = panelOf(geo, "tankCover"), spar = tubeOf(geo, "mainSpar").pts.slice(0, 6).reverse();
  const tankTop = [[363, 631], [599, 727], [635, 739], [672, 739]], tankZ = (x, y) => { const X = Math.max(441, Math.min(735, x)), c = tab(spar.map(p => [p[0], p[1]]), X) + 19, o = tab(spar.map(p => [p[0], Math.abs(p[2])]), X) + 10.4, t = tab(tankTop, x); return lerp(67, Math.max(68, o), Math.max(0, Math.min(1, (t - y - 3) / Math.max(12, t - c - 3)))); };
  S.tank = { pts: [[363, 631], [599, 727], [635, 739], [672, 739], [660, 722], [560, 668], [450, 604]], o: { z: tankZ, t: 2.6, e: 3.4, ret: 12, r: 7, res: 22, cut: cuts(geo, ["mainSpar"]), gap: -2 } };
  // rear side panel: tucks in towards the tail
  const sd = panelOf(geo, "sidePanel"), x0 = Math.min(...sd.sidePts.map(q => q[0])), ns = sub ? sub.dia / 2 : 10;
  const zs = (x, y) => lerp(67.5, sd.zOuter, smooth(x0, x0 + 125, x)); S.sideZ = zs;
  S.side = { pts: [[150, 666], [205, 654], [292, 629], [308, 635], [345, 636], [456, 608], [428, 584], [407, 545], [389, 462], [340, 486], [280, 540], [220, 590], [170, 635], [140, 660]], o: { z: zs, t: 2.6, e: 3.6, retZ: (x, y, z) => { let f = z - 11; ["subUpper", "subLower"].forEach(n => { const t = tubeOf(geo, n); if (!t) return; const q = near(t.pts, x, y); if (q.d < t.dia / 2 + 3) f = Math.max(f, Math.min(z - 4, q.z + t.dia / 2 + 1)); }); return f; }, r: 10, res: 24, cut: cuts(geo, ["mainSpar"]), gap: -2 } };
  const si = panelOf(geo, "sidePanelInset"); S.insetZ = si.zOuter;
  S.inset = { pts: si.sidePts, o: { z: (x, y) => zs(x, y) + (si.zOuter - sd.zOuter), t: 2, e: 1.8, ret: 2.6, r: 12, res: 9, step: 11, cut: cuts(geo, ["mainSpar"]), gap: 5 } };
  // tail: height comes from its outline, width from a taper that clears the subframe rails
  const tl = panelOf(geo, "tail").sidePts, tx = P.tailTip[0], xe = Math.max(...tl.map(q => q[0]));
  const wz = x => { let m = 0; if (sub) for (let i = 0; i < sub.pts.length - 1; i++) { const a = sub.pts[i], b = sub.pts[i + 1]; if ((a[0] - x) * (b[0] - x) <= 0) m = lerp(a[2], b[2], (x - a[0]) / (b[0] - a[0])) + ns + 3.6; } return m; };
  S.tailW = x => Math.max(tab([[tx, 13], [tx + 12, 21], [tx + 80, 41], [tx + 164, 54], [tx + 250, 62], [tx + 320, 66], [xe, 66]], x), wz(x));
  S.tailSpan = x => span(tl, Math.max(tx + .6, Math.min(xe - .6, x))); S.tailPts = tl; S.tx = tx; S.xe = xe;
  S.subY = x => { if (!sub) return 700; const p = sub.pts; for (let i = 0; i < p.length - 1; i++) if ((p[i][0] - x) * (p[i + 1][0] - x) <= 0) return lerp(p[i][1], p[i + 1][1], (x - p[i][0]) / (p[i + 1][0] - p[i][0])); return x < p[p.length - 1][0] ? p[p.length - 1][1] : p[0][1]; };
  S.underY = x => S.tailSpan(x)[0] + 1.5;
  S.lock = P.seatLock ? [P.seatLock[0], P.seatLock[1], si.zOuter] : [334, 570, si.zOuter];
  return S;
}
window.BikeBody = { surfaces, seatGroup: (cfg, geo) => { if (geo && !isIN10Seat(geo)) return seatFromCfg(cfg, geo); const g = window.SeatEngine.buildSeatGroup(cfg), W = new THREE.Group(); placeSeat(g, seatPlace(geo || window.BIKE_GEO)); lighten(g); const set = g.userData.set; g.userData.set = q => { set(q); lighten(g); }; W.add(g); W.userData.bikeCoords = true; return W; } };
const pan = (B, d, zone, kind, extra) => panel(B, d.pts, Object.assign({}, d.o, { zone, kind }, extra));
const screw = (B, x, y, z, d, zone) => [1, -1].forEach(s => { B.add(lathe([[d * 2, -1], [d * 1.45, .9], [d * 1.2, .9], [d * 1.05, .5], [0, .5]], 16), zone || "trim", "plastic", mul(T(x, y, s * z), RX(s * PI / 2))); bolt(B, [x, y, s * (z + .5)], [0, 0, s], d, "bolts", false); });

/* ================= seat ================= */
function seatPlace(geo) { const p = panelOf(geo, "seat").sidePts, a = geo.points.seatNose, b = geo.points.seatTail, m = (a[0] + b[0]) / 2; return { x: a[0], dip: span(p, m)[1] - .5, len: a[0] - b[0] }; }
function placeSeat(g, at) { g.rotation.y = PI; g.position.set(at.x, at.dip, 0); g.scale.set(at.len / 578, 1, 1); }
function seat(ctx, p) {
  const at = seatPlace(ctx.geo), cfg = Object.assign({}, p.seatCfg || p.cfg || {}), G = new THREE.Group(); G.name = "seat";
  if (!window.SeatEngine || !window.SeatEngine.buildSeatGroup) return seatPlain(ctx, p, at);
  const hex = z => { const c = ctx.mat(z, "vinyl").color.clone(); return "#" + c.getHexString(); };
  let g; try { g = window.SeatEngine.buildSeatGroup(cfg); } catch (e) { return seatPlain(ctx, p, at); }
  placeSeat(g, at);
  // the seat engine keeps its own fabric materials; colours still come from the catalog zones
  const zoneOf = { top: "top", sides: "sides", ribs: "ribs", thread: "thread", shoulders: "shoulders" };
  g.traverse(m => { if (!m.isMesh) return; m.userData.noMerge = true; const z = zoneOf[m.userData.zone]; if (!z) { if (m.userData.zone === "pan" && !m.material.map) m.material.side = THREE.DoubleSide; m.userData.zone = m.userData.zone === "foam" ? "top" : "pan"; return; }
    if (z === "shoulders" && !cfg.lane) { m.userData.zone = "top"; }
    const src = ctx.mat(m.userData.zone, "vinyl"), own = m.material; m.userData.zone = m.userData.zone; own.color.copy(src.color); m.onBeforeRender = function (r, s, c, geo, mat) { if (mat === own && !own.color.equals(src.color)) { own.color.copy(src.color); own.uniformsNeedUpdate = true; } }; });
  lighten(g); G.add(g); G.userData.disposeExtra = g.userData.dispose; return G;
}
// the seat engine is built for close-ups; on the whole bike its grids are thinned (same surface, fewer columns)
function lighten(g) {
  const lo = K.detail < 1 ? 2 : 1, stride = { top: 4 * lo, shoulders: 4 * lo, sides: 4 * lo, ribs: 3 * lo, pan: 6 * lo, foam: 6 * lo };
  g.traverse(m => { if (!m.isMesh) return;
    if (m.isInstancedMesh) { if (!m.geometry.userData.thin) { m.geometry = stitch(); m.geometry.userData.thin = 1; } return; }
    const s = stride[m.name], ge = m.geometry, ix = ge && ge.index; if (!s || !ix || ix.count < 60 || ge.userData.thin) return; ge.userData.thin = 1; const a = ix.array, R = Math.max(a[0], a[1], a[2]) - Math.min(a[0], a[1], a[2]); if (R < 6) return;
    const nV = ge.attributes.position.count, nC = Math.floor(nV / R), link = new Uint8Array(nC); for (let i = 0; i < ix.count; i += 3) { const c = [a[i], a[i + 1], a[i + 2]].map(v => Math.floor(v / R)), lo = Math.min(...c), hi = Math.max(...c); if (hi === lo + 1 && hi < nC) link[lo] = 1; }
    const map = new Int32Array(nC); for (let c = 0; c < nC;) { let e = c; while (e < nC - 1 && link[e]) e++; const n = e - c, k = Math.max(1, Math.round(n / s)); for (let q = c; q <= e; q++) map[q] = n ? c + Math.round(Math.round((q - c) / n * k) * n / k) : c; c = e + 1; }
    const mv = v => { const c = Math.floor(v / R); return c < nC ? map[c] * R + v % R : v; }, O = []; for (let i = 0; i < ix.count; i += 3) { const x = mv(a[i]), y = mv(a[i + 1]), z = mv(a[i + 2]); if (x !== y && y !== z && z !== x) O.push(x, y, z); } ge.setIndex(O); });
}
function stitch() { const h = 1.85, w = .5, t = .5, P = [], q = [[-h, -.5, 0], [-h * .55, t, 0], [h * .55, t, 0], [h, -.5, 0]], L = [[-h * .7, -.3, -w], [h * .7, -.3, -w]], Rr = [[-h * .7, -.3, w], [h * .7, -.3, w]]; const f = (...v) => v.forEach(p => P.push(...p)); f(q[1], Rr[0], Rr[1], q[1], Rr[1], q[2]); f(q[1], q[2], L[1], q[1], L[1], L[0]); f(q[0], Rr[0], q[1], q[0], q[1], L[0]); f(q[3], q[2], Rr[1], q[3], L[1], q[2]); return K.raw(P); }
const ST = [[0, 19, 8, 105], [25, 17, 18, 115], [50, 12, 24, 125], [100, 7, 39, 133], [150, 3, 54, 137], [200, 2, 72, 140], [235, 0, 82, 142], [300, 2, 68, 140], [350, 2, 55, 140], [400, 6, 44, 135], [450, 9, 34, 135], [500, 13, 25, 135], [550, 19, 18, 135], [578, 20, 10, 135]];
function seatPlain(ctx, p, at) { // simple own cushion, used only if the seat engine is missing
  const B = new Builder(ctx, "seat"), c = p.seatCfg || p.cfg || {}, k = at.len / 578, P = [], rows = ST.map(s => { const [x, t, d, w] = s, h = w / 2, X = at.x - x * k, Y = at.dip + t, q = []; [[-h - 11, -d], [-h - 4, -d * .4], [-h, -7], [-h + 9, 0], [-h * .4, 3], [0, 4], [h * .4, 3], [h - 9, 0], [h, -7], [h + 4, -d * .4], [h + 11, -d]].forEach(v => q.push([X, Y + v[1], v[0]])); return q; });
  const quad = (a, b, d, e) => [a, b, d, a, d, e].forEach(v => P.push(...v)); const zone = { top: [], sides: [] };
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < 10; j++) { const L = j >= 3 && j < 7 ? zone.top : zone.sides; [rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i][j], rows[i + 1][j + 1], rows[i + 1][j]].forEach(v => L.push(...v)); }
  [rows[0], rows[rows.length - 1].slice().reverse()].forEach(r => { for (let j = 1; j < 10; j++) [r[0], r[j + 1], r[j]].forEach(v => zone.sides.push(...v)); });
  B.add(K.raw(zone.top), "top", "vinyl"); B.add(K.raw(zone.sides), "sides", "vinyl");
  for (let i = 0; i < (c.ribCount == null ? 0 : c.ribCount); i++) { const x = (c.ribStart || 165) + i * (c.ribSpacing || 50); B.add(rbox(c.ribWidth || 3, 8, 118, 1.4, .9, 1), "ribs", "vinyl", T(at.x - x * k, at.dip + tab(ST.map(s => [s[0], s[1]]), x) + 4, 0)); }
  return B.group();
}

/* ================= side shrouds: triangle panel, tank cover, down tube cover ================= */
function shrouds(ctx, p) {
  const B = new Builder(ctx, "sideShrouds"), geo = ctx.geo, S = surfaces(geo);
  pan(B, S.shroud, "panel", "plastic"); pan(B, S.downtube, "downtube", "plastic"); pan(B, S.tank, "tank", "plastic");
  // raised character ribs along the bevel of the triangle panel
  const a = S.shroud.pts[0], b = S.shroud.pts[S.shroud.pts.length - 1], u = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...u);
  // dark inlay on the tank flank
  const tk = S.tank.pts; panel(B, [[526, 675], [563, 703], [609, 702], [552, 663], [530, 665]], { z: (x, y) => S.tank.o.z(x, y) + .9, t: 1.6, e: .8, ret: 2, r: 3, res: 26, cut: S.tank.o.cut, gap: 4, zone: "trim", kind: "plastic" });
  // dark inner panel between the battery and the down tube cover
  panel(B, [[649, 540], [668, 530], [680, 504], [646, 398], [592, 402], [588, 425], [607, 426]], { z: () => 82, t: 2.4, e: 1.6, ret: 8, r: 4, res: 26, zone: "trim", kind: "plastic" });
  // saddle that joins the two flanks ahead of the seat
  const x0 = geo.points.seatNose[0] - 14, x1 = Math.max(...tk.map(v => v[0])) - 1, hw = panelOf(geo, "tankCover").zOuter - 4.6, secs = [];
  for (let i = 0; i <= 7; i++) { const x = lerp(x0, x1, i / 7), yT = span(tk, Math.min(x, x1 - .5))[1] + .6 - (i === 7 ? 2.5 : 0), d = i > 4 ? 7 : 12; const h = [[yT - d, hw], [yT - 5, hw], [yT - 1.4, hw - 2.6], [yT + .6, hw - 9], [yT + 2.4, hw * .55], [yT + 3, 0]]; secs.push(h.map(v => [x, v[0], v[1]]).concat(h.slice(0, -1).reverse().map(v => [x, v[0], -v[1]]))); }
  B.add(shell(secs, 2.6), "tank", "plastic");
  // nose: dark strip with a blank plate in a thin frame, a recess either side
  { const xm = (x1 + geo.points.seatNose[0]) / 2 - 2, y = span(tk, xm)[1], sl = Math.atan2(span(tk, xm + 8)[1] - span(tk, xm - 8)[1], 16), on = (dx, dy, dz) => mul(T(xm, y + 2.2, 0), RZ(sl), T(dx, dy, dz));
    B.add(rbox(34, 1.6, 74, .7, .5, 1), "trim", "plastic", on(-1, 1.7, 0)); [[-10.5, 0, 1.6, 54], [10.5, 0, 1.6, 54], [0, 26.2, 21, 1.6], [0, -26.2, 21, 1.6]].forEach(q => B.add(rbox(q[2], 1, q[3], .4, .3, 1), "panel", "plastic", on(-1 + q[0], 2.6, q[1])));
    [1, -1].forEach(s => { const q = ext(poly([[-14, -9], [13, -11], [13, 7], [-14, 11]]), 1.6, .5, 1); B.add(q, "trim", "plastic", mul(on(-1, 1.1, s * 49), RX(s * -PI / 2))); }); }
  return B.group();
}
// open shell from cross-sections (outer face), with inner face and edges
function shell(secs, t, capEnds) {
  const n = secs.length, m = secs[0].length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nr = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
  const N = secs.map((s, i) => s.map((p, j) => { const du = sub(secs[Math.min(n - 1, i + 1)][j], secs[Math.max(0, i - 1)][j]), dv = sub(s[Math.min(m - 1, j + 1)], s[Math.max(0, j - 1)]); return nr(cr(dv, du)); }));
  // make sure normals face away from the inside
  const c = secs[n >> 1].reduce((a, p) => [a[0] + p[0] / m, a[1] + p[1] / m, a[2] + p[2] / m], [0, 0, 0]), mp = secs[n >> 1][m >> 1], mn = N[n >> 1][m >> 1], s = (mn[0] * (mp[0] - c[0]) + mn[1] * (mp[1] - c[1]) + mn[2] * (mp[2] - c[2])) < 0 ? -1 : 1;
  const O = secs, I = secs.map((r, i) => r.map((p, j) => p.map((v, k) => v - s * N[i][j][k] * t))), P = [], Q = [];
  const tri = (a, b, d, na, nb, nd) => { const g = cr(sub(b, a), sub(d, a)); if (g[0] * na[0] + g[1] * na[1] + g[2] * na[2] < 0) { [b, d] = [d, b]; [nb, nd] = [nd, nb]; } P.push(...a, ...b, ...d); Q.push(...na, ...nb, ...nd); };
  const NN = (i, j, f) => N[i][j].map(v => v * s * f);
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) [[O, 1], [I, -1]].forEach(([M, f]) => { tri(M[i][j], M[i][j + 1], M[i + 1][j + 1], NN(i, j, f), NN(i, j + 1, f), NN(i + 1, j + 1, f)); tri(M[i][j], M[i + 1][j + 1], M[i + 1][j], NN(i, j, f), NN(i + 1, j + 1, f), NN(i + 1, j, f)); });
  const edge = (a, b, c2, d, out) => { const g = nr(out); tri(a, b, c2, g, g, g); tri(a, c2, d, g, g, g); };
  for (let i = 0; i < n - 1; i++) [0, m - 1].forEach(j => edge(O[i][j], O[i + 1][j], I[i + 1][j], I[i][j], sub(O[i][j], O[i][j ? j - 1 : 1])));
  for (let j = 0; j < m - 1; j++) [0, n - 1].forEach(i => edge(O[i][j], O[i][j + 1], I[i][j + 1], I[i][j], sub(O[i][j], O[i ? i - 1 : 1][j])));
  if (capEnds) capEnds.forEach(i => { const r = O[i], g = nr(sub(r[m >> 1], O[i ? i - 1 : 1][m >> 1])); for (let j = 1; j < m - 1; j++) tri(r[0], r[j], r[j + 1], g, g, g); });
  return K.raw(P, Q);
}

/* ================= rear side panels ================= */
function sides(ctx, p) {
  const B = new Builder(ctx, "sidePanels"), geo = ctx.geo, S = surfaces(geo), s = S.side.pts, zs = S.side.o.z;
  pan(B, S.side, "side", "plastic"); pan(B, S.inset, "inset", "plastic");
  // round key lock on the right side only, as on the bike
  const c = S.lock, M = mul(T(c[0], c[1], c[2] - .4), RX(PI / 2));
  B.add(lathe([[14, 0], [14, 2.6], [12.6, 4], [10.4, 4], [10, 3], [0, 3]], 32), "lock", "steel", M); B.add(cyl(8.6, 2, .6, 24), "lock", "steel", mul(M, T(0, 3.4, 0))); B.add(rbox(2.4, 9.6, .8, .5, .1, 1), "trim", "black", mul(M, T(0, 4.45, 0), RX(-PI / 2), RZ(.5)));
  B.add(cyl(9.5, 26, .5, 16), "lock", "steel", mul(M, T(0, -15, 0)));
  return B.group();
}

/* ================= tail ================= */
function tail(ctx, p) {
  const B = new Builder(ctx, "tail"), S = surfaces(ctx.geo), secs = [], n = 19;
  for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(S.tx + 1, S.xe - 2, Math.pow(k, 1.12)), [yb, yt0] = S.tailSpan(x), seat = smooth(ctx.geo.points.seatTail[0] - 6, ctx.geo.points.seatTail[0] + 26, x), yt = yt0 + 4.5 * seat, h = Math.max(2.6, yt - yb), w = S.tailW(x), r = Math.min(9, h * .45, w * .4), cr = lerp(1.6, 0, seat) * Math.min(1, h / 14);
    const v = [[yb, w - 1.6], [yb + h * .3, w - .4], [yt - r, w], [yt - r * .3, w - r * .3], [yt, w - r], [yt + cr * .55, w * .45], [yt + cr, 0]]; secs.push(v.map(q => [x, q[0], q[1]]).concat(v.slice(0, -1).reverse().map(q => [x, q[0], -q[1]]))); }
  B.add(shell(secs, 2.4, [0]), "tail", "plastic");
  const ti = panelOf(ctx.geo, "tailInsert"); panel(B, ti.sidePts, { z: () => ti.zOuter + .4, t: 1.8, e: 1.8, ret: 3.4, r: 6, res: 26, zone: "insert", kind: "plastic" });
  return B.group();
}

/* ================= rear fender (under-tail liner and inner splash guard) ================= */
function fender(ctx, p) {
  const B = new Builder(ctx, "rearFender"), geo = ctx.geo, S = surfaces(geo), e = p.ext || 0, tip = S.tx, secs = [], tyre = geo.sizes.rearTireW || 80;
  // centre line from the tip, along under the tail, then down in front of the wheel behind the side panels
  const sp = panelOf(geo, "sidePanel").sidePts, line = []; if (e) for (let i = 0; i < 6; i++) { const k = i / 6; line.push([tip - e + e * k + 14 * k, S.underY(tip + 14) - e * .30 * Math.pow(1 - k, 1.5), lerp(22, 30, Math.sqrt(k)) + (p.wide || 0)]); }
  for (let x = tip + 14; x < 160; x += 22) line.push([x, S.underY(x), Math.max(7, Math.min(S.tailW(x) - 6.5, x > 30 ? 33 : 99)) + (e && x < tip + 60 ? (p.wide || 0) * .5 : 0)]);
  line.forEach((q, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty), nx = ty / l, ny = -tx / l, w = q[2], at = (d, z) => [q[0] - nx * d, q[1] - ny * d, z]; // nx,ny points down and forward; d>0 = up into the bike
    const v = [at(-2.5, w), at(-1, w), at(1, w - 2.4), at(2, w - 8), at(2.4, w * .5), at(3.6, 6), at(3.8, 0)]; secs.push(v.concat(v.slice(0, -1).reverse().map(z => [z[0], z[1], -z[2]]))); });
  B.add(shell(secs, 2.4), "fender", "plastic");
  // thin mudflap hanging between the shock and the tyre
  const mf = panelOf(geo, "rearMudflap"); if (mf) { const z0 = mf.zInner, z1 = mf.zOuter, sp2 = mf.sidePts, side = sp2.slice(1, 5), back = [sp2[0], sp2[7], sp2[6], sp2[5]], cl = side.map((q, i) => [(q[0] + back[i][0]) / 2, (q[1] + back[i][1]) / 2]), cur = new THREE.CatmullRomCurve3(cl.map(q => new THREE.Vector3(q[0], q[1], 0))), rows = []; for (let i = 0; i <= 12; i++) { const c = cur.getPointAt(i / 12), cut = i === 12 ? 10 : i === 11 ? 3 : 0, r = []; for (let j = 0; j <= 8; j++) { const k = j / 8, z = lerp(z0 + cut, z1 - cut, k), b0 = 4 * (1 - Math.pow(2 * k - 1, 2)); r.push([c.x + b0 - 5, c.y, z]); } rows.push(r); }
    B.add(shell(rows, 2.6), "flap", "plastic"); [-26, 26].forEach(z => { B.add(rbox(16, 12, 3, 1.5, .8, 1), "bolts", "steel", mul(T(cl[0][0] - 3.8, cl[0][1] - 12, z), RY(PI / 2))); bolt(B, [cl[0][0] - 6.6, cl[0][1] - 12, z], [-1, 0, 0], 5, "bolts", false); }); [-1, 0, 1].forEach(s => B.add(cable([.12, .4, .7, .94].map(t => { const c = cur.getPointAt(t); return [c.x - 3, c.y, 1 + s * 22]; }), 4, 14, 5), "flap", "plastic")); }
  // stiffening beads
  const bead = (z, i0, i1) => B.add(cable(line.slice(i0, i1).map((q, i) => { const a = line[Math.max(0, i + i0 - 1)], b = line[Math.min(line.length - 1, i + i0 + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] + (b[1] - a[1]) / l * 1, q[1] - (b[0] - a[0]) / l * 1, z * q[2]]; }), 3.6, null, 5), "fender", "plastic"); if (e) { bead(.55, 0, 7); bead(-.55, 0, 7); }
  // fixings up into the tail and the subframe
  [tip + 58, tip + 150].forEach(x => [1, -1].forEach(s => bolt(B, [x, S.underY(x) - 2.6, s * (S.tailW(x) - 16)], [0, -1, 0], 5, "bolts", false)));
  if (p.flap) { const q = line[0]; B.add(ext(poly([[-26, 0], [26, 0], [32, -58], [24, -70], [-24, -70], [-32, -58]]), 3, 1, 1), "flap", "rubber", mul(T(q[0] + 7, q[1] - 2, 0), RY(PI / 2), RX(-.12))); [-14, 14].forEach(z => bolt(B, [q[0] + 4.6, q[1] - 9, z], [-1, 0, 0], 4.5, "bolts")); }
  return B.group();
}

/* ================= tail light ================= */
function light(ctx, p, at) { // at: centre for other bikes, with a flat mount above it
  const B = new Builder(ctx, "taillight"), S = at ? { tx: at[0] - 42, underY: () => at[1] + 13 + (p.h || (p.pro ? 17 : 24)) / 2 } : surfaces(ctx.geo), pro = !!p.pro, slim = !pro && !at && !p.h, W = p.w || (pro ? 104 : 66), H = p.h || (pro ? 17 : 24) * (slim ? .5 : 1), D = p.d || (slim ? 12 : 17), x = S.tx + (slim ? 62 : 42), y0 = S.underY(x) + (slim ? 5 : -4), y = y0 - 9 - H / 2, M = mul(T(x, y, 0), RZ(-.16)), add = (g, z, k, m) => B.add(g, z, k, mul(M, m));
  add(rbox(D, H, W, 4, 2.4, 2), "housing", "plastic", T(0, 0, 0)); // lens faces backwards
  add(rbox(5, H - 5, W - 6, 2, 1.4, 1), "lens", "lamp", T(-D / 2 - .6, 0, 0));
  add(rbox(3, H + 1, W + 1.4, 1.2, .8, 1), "housing", "plastic", T(-D / 2 + 3, 0, 0));
  const n = pro ? 11 : 6; for (let i = 0; i < n; i++) add(cyl(2.4, 1.2, .4, 10), "leds", "glass", mul(T(-D / 2 - 3.4, 0, lerp(-W / 2 + 9, W / 2 - 9, i / (n - 1))), RZ(PI / 2)));
  // bracket up to the tail with two bolts, and the pigtail
  B.add(rbox(26, 2.6, 34, 1.2, .9, 1), "bracket", "steel", T(x + 5, y0 - 2, 0)); [1, -1].forEach(s => { B.add(rbox(14, 16, 2.6, 1.4, .8, 1), "bracket", "steel", T(x + 6, y0 - 9, s * 15)); bolt(B, [x + 11, y0 - 3.4, s * 9], [0, -1, 0], 4.5, "bolts"); });
  if (!slim) B.add(cable([[x + 8, y + 1, 0], [x + 20, y + 4, 2], [x + 30, y0 - 3, 1], [x + 34, S.underY(x + 34) + 9, 0]], 5, 14), "lead", "rubber"); if (!slim) B.add(ring(6.4, 2.6, 5, 1, 14), "lead", "rubber", T(x + 32, S.underY(x + 32) - .6, 0));
  if (pro) [1, -1].forEach(s => add(rbox(D - 3, H - 4, 8, 3, 1.6, 1), "reflector", "glass", T(1, 0, s * (W / 2 + 2))));
  return B.group();
}

// outer face of the swingarm that is fitted now, measured once per family by casting rays at it
const FACE = {};
const lineY = (p, x) => { for (let i = 0; i < p.length - 1; i++) if ((p[i][0] - x) * (p[i + 1][0] - x) <= 0) return lerp(p[i][1], p[i + 1][1], (x - p[i][0]) / (p[i + 1][0] - p[i][0])); return p[0][1]; };
function armFace(ctx, t) {
  const o = ctx.partParams ? ctx.partParams("swingarm") : { family: "stock" }; if (o.none) return null; const key = o.family + JSON.stringify(o.params || {}); if (FACE[key]) return FACE[key];
  const F = { 1: [], "-1": [] }, xs = []; for (let x = t.pts[3][0] - 44; x <= t.pts[2][0]; x += 6) xs.push(x);
  try { const g = window.BikeParts.preview("swingarm", o.family, o.params), rc = new THREE.Raycaster(), m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); g.updateMatrixWorld(true); g.traverse(q => { if (q.isMesh) q.material = m; });
    [1, -1].forEach(s => xs.forEach(x => { let z = 0; [-9, 0, 9].forEach(d => { rc.set(new THREE.Vector3(x, lineY(t.pts, x) + d, 300 * s), new THREE.Vector3(0, 0, -s)); const h = rc.intersectObject(g, true)[0]; if (h) z = Math.max(z, h.point.z * s); }); if (z > 40) F[s].push([x, z]); })); g.traverse(q => { if (q.geometry && !q.geometry.userData.keep) q.geometry.dispose(); }); } catch (e) { /* falls through to the tube size */ }
  [1, -1].forEach(s => { if (F[s].length < 2) F[s] = xs.map(x => [x, near(t.pts, x, lineY(t.pts, x)).z + 13]); }); return FACE[key] = F;
}

/* ================= graphics: generated decals ================= */
function graphics(ctx, p) {
  const B = new Builder(ctx, "graphics"), geo = ctx.geo, S = surfaces(geo), st = p.style || "bars", where = p.on || ["tail"];
  const on = s => !ctx.partParams || !ctx.partParams(s).none, sh0 = on("sideShrouds"), sp0 = on("sidePanels"), fitted = { shroud: sh0, downtube: sh0, tank: sh0, side: sp0, inset: sp0, tail: on("tail") };
  const kind = p.kind || "plastic", rng = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(p.seed || 11);
  // outlines actually built, pulled in from the edge
  const area = {}; const from = (k, m) => { const d = S[k]; area[k] = { p: inset(panel(NOP, d.pts, Object.assign({}, d.o, { zone: "x" })), m), z: d.o.z }; };
  from("shroud", 6.5); from("side", 7); from("inset", 5); from("downtube", 6.5); from("tank", 7);
  const tl = []; for (let i = 0; i <= 12; i++) { const x = lerp(S.tx + 34, S.tx + 240, i / 12), [a, b] = S.tailSpan(x); tl.push([x, a + Math.max(2.4, (b - a) * .16), b - Math.max(3.4, (b - a) * .42)]); }
  const tailBand = tl.filter(q => q[2] - q[1] > 1).map(q => [q[0], q[1]]).concat(tl.filter(q => q[2] - q[1] > 1).slice().reverse().map(q => [q[0], q[2]])), tailZ = (x, y) => S.tailW(x) + .2; area.tail = { p: tailBand, z: tailZ };
  // zones do not overlap: the side panel is drawn around its inset
  const put = (a, q, zone, lift) => { if (q.length > 2 && fitted[a]) skin(B, q, { z: area[a].z, zone, kind, lift: (lift || (p.wrap ? 1.8 : 1.3)) + (zone === "mark2" ? .35 : 0), res: 17, side: "both" }); };
  const inside = (a, poly0, zone, lift) => put(a, clip(area[a].p, poly0), zone, lift);
  const bar = (x, y, w, h, s) => [[x, y], [x + w, y], [x + w + h * s, y + h], [x + h * s, y + h]];
  const box = a => { const X = area[a].p.map(q => q[0]), Y = area[a].p.map(q => q[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
  // tail: long stripe that breaks into slanted hash marks
  const tb = xs => { inside("tail", [[S.tx, 400], [S.tx + 176, 400], [S.tx + 194, 900], [S.tx, 900]], "mark"); for (let i = 0; i < 4; i++) inside("tail", bar(S.tx + 190 + i * 13, 640, 7, 130, .55).map(q => [q[0] - 30, q[1]]), "mark"); };
  // swingarm: hash marks on the outer face of the arm
  const arm = () => { const t = tubeOf(geo, "arm"); if (!t || p.noArm) return; const Z = armFace(ctx, t); if (!Z) return;
    for (const [x, w] of [[42, 3], [51, 5], [62, 8], [76, 72]]) { const y = lineY(t.pts, x + w / 2) - 1, h = 8, q = (lineY(t.pts, x + w) - lineY(t.pts, x)) / 2; [1, -1].forEach(s => skin(B, [[x - 5, y - h - q], [x - 5 + w, y - h + q], [x + 5 + w, y + h + q], [x + 5, y + h - q]], { z: X => tab(Z[s], X), zone: "mark", kind, lift: .6, side: s, res: 9 })); } };
  if (st === "bars") { tb(); arm(); if (where.includes("shroud")) { const b = box("shroud"); for (let i = 0; i < 6; i++) inside("shroud", bar(b[2] - 74 - i * 21, b[1], 13 - i * 1.6, 160, .5).map(q => [q[0] - 20, q[1]]), i % 2 ? "mark2" : "mark"); } }
  else if (st === "shards") { tb(); arm();
    ["shroud", "inset", "downtube", "tank"].forEach(a => { const b = box(a), n = a === "downtube" ? 7 : 5; for (let i = 0; i < n; i++) { const t = (i + .2) / n, x = a === "downtube" ? lerp(b[0] - 40, b[2], .5) : lerp(b[0], b[2], t), y = a === "downtube" ? lerp(b[1], b[3], t) : b[1] - 10, w = 14 + rng() * 26, h = b[3] - b[1] + 40, s = .45 + rng() * .5;
      inside(a, a === "downtube" ? [[b[0] - 20, y], [b[2] + 20, y + 40], [b[2] + 20, y + 40 + w * .5], [b[0] - 20, y + w]] : [[x, y], [x + w, y], [x + w * .35 + h * s, y + h], [x + h * s, y + h]], i % 2 ? "mark" : "mark2"); } }); }
  else if (st === "hex") { tb(); const r = 11, dx = r * 1.76, dy = r * 1.52; ["shroud", "inset"].forEach(a => { const b = box(a); let row = 0; for (let y = b[1]; y < b[3] + r; y += dy, row++) for (let x = b[0] + (row % 2) * dx / 2; x < b[2] + r; x += dx) { const f = (x - b[0]) / (b[2] - b[0]), k = r * (a === "shroud" ? lerp(.92, .25, f) : lerp(.25, .92, f)); if (k < 3) continue; const h = []; for (let i = 0; i < 6; i++) h.push([x + k * Math.sin(i * PI / 3), y + k * Math.cos(i * PI / 3)]); const c = clip(area[a].p, h); if (Math.abs(K.area(c.length > 2 ? c : [[0, 0], [0, 0], [0, 0]])) > 14) put(a, c, (row * 7 + Math.round(x)) % 5 ? "mark" : "mark2"); } }); }
  else if (st === "topo") { tb(); // contour lines from a smooth random height field, marched into thin ribbons
    const hs = []; for (let i = 0; i < 7; i++) hs.push([rng() * 560 + 160, rng() * 240 + 460, 30 + rng() * 60, rng() > .4 ? 1 : -.8]); const H = (x, y) => hs.reduce((s, h) => s + h[3] * Math.exp(-((x - h[0]) ** 2 + (y - h[1]) ** 2) / (2 * h[2] * h[2])), 0) + x * .0016 + y * .0012;
    ["shroud", "inset", "downtube"].forEach(a => { const b = box(a), g = 9, inP = (x, y) => { let c = false; const P = area[a].p; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
      const V = [], Q = []; for (let x = b[0]; x < b[2]; x += g) for (let y = b[1]; y < b[3]; y += g) { const c = [[x, y], [x + g, y], [x + g, y + g], [x, y + g]]; if (!c.every(q => inP(q[0], q[1]))) continue; const v = c.map(q => H(q[0], q[1]) * 9); [[0, 1, 2], [0, 2, 3]].forEach(t => { const lo = Math.min(...t.map(i => v[i])), hi = Math.max(...t.map(i => v[i])); for (let L = Math.ceil(lo); L <= hi; L++) { const e = []; for (let k = 0; k < 3; k++) { const i = t[k], j = t[(k + 1) % 3]; if ((v[i] < L) !== (v[j] < L)) { const f = (L - v[i]) / (v[j] - v[i]); e.push([lerp(c[i][0], c[j][0], f), lerp(c[i][1], c[j][1], f)]); } } if (e.length < 2) continue; const w = L % 4 ? .8 : 1.5, dx = e[1][0] - e[0][0], dy = e[1][1] - e[0][1], l = Math.hypot(dx, dy); if (l < .05) continue; const nx = -dy / l * w, ny = dx / l * w, ex = dx / l * .5, ey = dy / l * .5, q = [[e[0][0] - ex - nx, e[0][1] - ey - ny], [e[1][0] + ex - nx, e[1][1] + ey - ny], [e[1][0] + ex + nx, e[1][1] + ey + ny], [e[0][0] - ex + nx, e[0][1] - ey + ny]].map(q => [q[0], q[1], area[a].z(q[0], q[1]) + 1.1]); [0, 1, 2, 0, 2, 3].forEach(i => { V.push(...q[i]); Q.push(0, 0, 1); }); } }); }
      if (V.length && fitted[a]) B.both(K.raw(V, Q), "mark", kind); }); }
  else if (st === "camo") { tb(); ["shroud", "inset", "downtube"].forEach(a => { const b = box(a); for (let i = 0; i < 12; i++) { const x = lerp(b[0], b[2], rng()), y = lerp(b[1], b[3], rng()), r = 12 + rng() * 17, h = [], n = 7, o = rng() * 6; for (let k = 0; k < n; k++) { const w = o + k / n * 2 * PI; h.push([x + r * 1.5 * Math.cos(w), y + r * .75 * Math.sin(w)]); } inside(a, h, i % 2 ? "mark" : "mark2", .8 + i * .06); } }); }
  if (p.wrap) ["shroud", "inset"].forEach(a => put(a, area[a].p, "base", .95));
  return B.group();
}

const GP = () => window.BikePower.parts, ONE = /(right|left)\b[^.;]*\bonly|\bonly\b[^.;]*(right|left)/i;
function classify(b, slot) {
  if (b.as) return b.as; const n = b.name || "", t = b.note || "";
  if (/open hole|cut-?out in/i.test(t) || /window|slot$/i.test(n)) return "window"; if (b.zInner < 0 && b.zOuter > 0) return "sheet"; if (/inset|insert|pocket|step$|raised|inlay/i.test(n)) return "inlay";
  if (Math.abs(b.zInner) < 2 && (/tail|Fender|numberPlate/.test(slot) || /tank|cover$/i.test(n) && slot === "sideShrouds")) return "arch"; return "side";
}
const sideOf = b => b.side === "right" ? 1 : b.side === "left" ? -1 : b.side != null ? b.side : b.mirror === false && b.zOuter > 0 && b.zInner > 0 ? 1 : ONE.test(b.note || "") ? (/right/i.test((b.note.match(ONE) || [""])[0]) ? 1 : -1) : b.zOuter <= 0 ? -1 : "both";
// outer face of a flank panel, bulging over or dipping under the tubes that cross it
function faceOf(geo, b, p, extra) {
  const pts = K.ccw(b.sidePts), zo = Math.max(Math.abs(b.zOuter), Math.abs(b.zInner)), bw = (p.bevel || [12, 3.4])[0], bd = (p.bevel || [12, 3.4])[1], cut = [], ride = [], size = Math.sqrt(Math.abs(K.area(pts))), base = x => b.zAt ? tab(b.zAt, x) : zo;
  const c0 = pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]);
  K.allTubes(geo).forEach(t => { const h = K.tubeHalf(t); if (/^cross|headTube/i.test(t.name) && t.pts.every(q => t.pts.every(r => Math.hypot(q[0] - r[0], q[1] - r[1]) < 6))) return; // a cross tube is seen end on
    let inside = 0, all = 0, clash = false, over = 0, under = 1e9; for (let i = 0; i < t.pts.length - 1; i++) for (let k = 0; k <= 6; k++) { const x = lerp(t.pts[i][0], t.pts[i + 1][0], k / 6), y = lerp(t.pts[i][1], t.pts[i + 1][1], k / 6), z = Math.abs(lerp(t.pts[i][2], t.pts[i + 1][2], k / 6)), d = K.edgeDist(pts, x, y), inn = K.inPoly(pts, x, y); if (!inn && d > h[0] + 3) continue; if (z + h[1] < base(x) - 13 || z - h[1] > base(x) + 2) continue; clash = true; all++; if (inn && d > h[0] * .9) { inside++; over = Math.max(over, z + h[1] + 3.4 - base(x)); under = Math.min(under, z - h[1] - 2.5 - base(x)); } }
    if (!clash) return; if (inside >= 2 && all && inside / all > .3) ride.push({ pts: t.pts, r: h[0], hz: h[1], up: over <= -under || over < 13 }); else cut.push({ pts: t.pts, r: h[0] }); });
  const bevel = [bw, bd];
  const z = (x, y) => { let v = base(x) + (extra || 0); ride.forEach(t => { const n = near(t.pts, x, y); if (n.d > t.r + 32) return; const w = 1 - smooth(t.r + 2, t.r + 32, n.d), lift = t.up ? Math.max(0, n.z + t.hz + 3.4 + (extra || 0) - v) : Math.min(0, n.z - t.hz - 2.5 - v); v += lift * w; }); return v; };
  return { z, cut, ride, pts, size, base, bevel };
}
/* one-piece shell across the bike: ribs of an outline along its main direction, folded down at both sides */
function archSecs(b, p, geo) {
  const pts = K.resample(K.fillet(K.ccw(b.sidePts), 5, 2), 6), A = K.axisOf(pts), loc = pts.map(q => [(q[0] - A.c[0]) * A.u[0] + (q[1] - A.c[1]) * A.u[1], (q[0] - A.c[0]) * A.v[0] + (q[1] - A.c[1]) * A.v[1]]), u0 = Math.min(...loc.map(q => q[0])), u1 = Math.max(...loc.map(q => q[0])), L = u1 - u0, W = b.zOuter, tip = p.tip == null ? .4 : p.tip, n = K.sg(p.stations || Math.max(12, Math.min(26, Math.round(L / 24))), 9), sub = (geo.subframeTubes || []).filter(t => Math.abs(t.pts[0][2]) > 25);
  const secs = [], w0 = p.ends || (b.slot === "tail" ? [tip * .6, 1] : b.slot === "frontFender" ? [.75, tip] : [.9, .9]);
  for (let i = 0; i <= n; i++) { const k = .5 - .5 * Math.cos(Math.PI * i / n), u = lerp(u0 + .6, u1 - .6, k), [lo, hi] = span(loc, u), h = Math.max(2.4, hi - lo), at = (v, z) => [A.c[0] + A.u[0] * u + A.v[0] * v, A.c[1] + A.u[1] * u + A.v[1] * v, z]; const m = at(hi, 0); let w = b.zAt ? tab(b.zAt, m[0]) : W * Math.min(lerp(w0[0], 1, Math.min(1, k / .38)), lerp(w0[1], 1, Math.min(1, (1 - k) / .38)));
    sub.forEach(t => { const q = near(t.pts, m[0], m[1]); if (b.slot === "tail" && q.d < 40) w = Math.max(w, Math.min(W * 1.15, q.z + t.dia / 2 + 3.5)); });
    const r = Math.min(11, h * .5, w * .3), cr = (p.crown == null ? 5 : p.crown) * Math.min(1, h / 12), v = [[lo, w - 1.4], [lerp(lo, hi, .35), w - .3], [hi - r, w], [hi - r * .3, w - r * .3], [hi, w - r], [hi + cr * .55, w * .5], [hi + cr, p.spine ? 5 : 0]].concat(p.spine ? [[hi + cr + p.spine, 1.5]] : []); const R = v.map(q => at(q[0], q[1])); secs.push(R.concat(v.slice(0, p.spine ? undefined : -1).reverse().map(q => at(q[0], -q[1])))); }
  const W0 = secs.map(s => [(s[0][0] - A.c[0]) * A.u[0] + (s[0][1] - A.c[1]) * A.u[1], Math.abs(s[1][2])]).sort((a, c) => a[0] - c[0]); return { secs, A, u0, u1, loc, z: (x, y) => tab(W0, (x - A.c[0]) * A.u[0] + (y - A.c[1]) * A.u[1]) };
}
function flat(B, b, p, zone, kind) { // sheet hung across the bike between two z values
  const A = K.axisOf(b.sidePts), loc = K.ccw(b.sidePts).map(q => [(q[0] - A.c[0]) * A.u[0] + (q[1] - A.c[1]) * A.u[1], (q[0] - A.c[0]) * A.v[0] + (q[1] - A.c[1]) * A.v[1]]), us = loc.map(q => q[0]), u0 = Math.min(...us), u1 = Math.max(...us), rows = [], n = 12; let thick = 0; for (let i = 0; i <= n; i++) { const u = lerp(u0 + 1, u1 - 1, i / n), [lo, hi] = span(loc, u); thick = Math.max(thick, hi - lo); const v = (lo + hi) / 2, c = i === 0 || i === n ? 9 : i === 1 || i === n - 1 ? 2.5 : 0, r = []; for (let j = 0; j <= 8; j++) { const k = j / 8, bow = 4 * (1 - Math.pow(2 * k - 1, 2)); r.push([A.c[0] + A.u[0] * u + A.v[0] * (v + bow), A.c[1] + A.u[1] * u + A.v[1] * (v + bow), lerp(b.zInner + c, b.zOuter - c, k)]); } rows.push(r); }
  if (thick > 26) { B.add(shell(archSecs(Object.assign({}, b, { zInner: 0 }), Object.assign({ ends: [1, 1] }, p), p.geo).secs, p.t || 2.6), zone, kind); return; }
  B.add(shell(rows, 2.6), zone, kind); const e = rows[n - 2], e2 = rows[1], top = e[4][1] > e2[4][1] ? e : e2; [1, 7].forEach(j => bolt(B, top[j], [A.v[0], A.v[1], 0], 5, "bolts", false));
}
function panelSet(ctx, p) {
  const geo = ctx.geo, B = new Builder(ctx, ctx.slot), D = GP().DETAIL, list = (geo.bodyPanels || []).filter(b => b.slot === ctx.slot && !(p.only && !p.only.includes(b.name)) && !(p.skip || []).includes(b.name)); let host = null;
  list.forEach(b => { const how = classify(b, ctx.slot), zone = (p.zones && p.zones[b.name]) || b.zone, kind = b.kind || p.kind || "plastic", side = sideOf(b); if (how === "skip") return;
    if (how === "sheet") return flat(B, b, Object.assign({ geo }, p), zone || "panel", kind);
    if (how === "arch") { const a = archSecs(b, p, geo); B.add(shell(a.secs, p.t || 2.6, p.closed === false ? null : [0, a.secs.length - 1]), zone || "panel", kind); if (p.ribs) for (let r = 0; r < p.ribs; r++) { const f = p.ribs === 1 ? 0 : lerp(-.5, .5, r / (p.ribs - 1)); B.add(cable(a.secs.slice(2, -2).map(s => { const m = s[s.length >> 1], e = f < 0 ? s[s.length - 3] : s[2], k = Math.abs(f); return [lerp(m[0], e[0], k), lerp(m[1], e[1], k) + .6, lerp(m[2], e[2], k)]; }), 4, null, 5), zone || "panel", kind); }
      const nb = p.bolts == null ? 1 : p.bolts; for (let i = 0; i < nb; i++) { const s = a.secs[Math.round(lerp(a.secs.length * .55, a.secs.length * .8, nb > 1 ? i / (nb - 1) : .5))]; [[1, 1], [s.length - 2, -1]].forEach(([j, q]) => bolt(B, s[j], [0, 0, q], 5, "bolts", false)); } host = { z: a.z, cut: [], ride: [], side: "both", arch: true }; return; }
    if (how === "window") { // recess in the panel drawn before it
      const z = host ? host.z : () => Math.abs(b.zOuter), W = K.resample(K.fillet(K.ccw(b.sidePts), 5, 2), D(8)), c = W.reduce((s, q) => [s[0] + q[0] / W.length, s[1] + q[1] / W.length], [0, 0]); const sd = host && b.side == null && !ONE.test(b.note || "") ? host.side : side, zv = W.map(q => z(q[0], q[1])), zc = Math.max(...zv), slope = zc - Math.min(...zv);
      if (host && !host.arch && Math.abs(b.zOuter) < z(c[0], c[1]) - 8) { panel(B, b.sidePts, { z: () => Math.abs(b.zOuter), t: 2, e: 1.6, ret: 5, r: 6, res: 26, zone: zone || "vent", kind: "black", side: sd }); return; }
      if (p.slats === 0 || slope > 5 || (host && /chainGuard|skidPlate/.test(ctx.slot))) skin(B, W, { z, lift: 1, zone: zone || "vent", kind: "black", side: sd }); else { const N = new Builder(ctx, "w"); GP().windowOn(N, b, zc - 1, p); for (const k in N.b) { const i = k.lastIndexOf("|"); N.b[k].forEach((q, j) => { const back = j % 2; if (sd === "both" || (sd > 0) === !back) B.add(q, k.slice(0, i), k.slice(i + 1)); }); } } return; }
    if (how === "inlay") { const f = host ? host : faceOf(geo, b, p), z = (x, y) => Math.max(f.z(x, y), host ? -1e9 : 0) + (/raised|step/i.test(b.name) ? 3.2 : 1.8); panel(B, b.sidePts, { z, t: 2, e: 1.8, ret: 2.6, r: 7, res: D(12), step: D(11), cut: host ? host.cut : f.cut, gap: 8, zone: zone || "trim", kind, side: host && b.side == null && side === "both" ? host.side : side }); return; }
    const f = faceOf(geo, b, p); f.side = side; host = f; const thin = Math.abs(Math.abs(b.zOuter) - Math.abs(b.zInner)) < 9; if (thin && /chainGuard/.test(ctx.slot)) f.ride.length = 0; const depth = thin ? Math.max(3.6, Math.abs(Math.abs(b.zOuter) - Math.abs(b.zInner))) : 11;
    const retZ = (x, y, z) => { let q = z - depth; f.ride.forEach(t => { const n = near(t.pts, x, y); if (n.d < t.r + 3) q = t.up ? Math.max(q, Math.min(z - 3.2, n.z + t.hz + .4)) : q; }); return q; };
    panel(B, b.sidePts, { z: f.z, t: Math.min(p.t || 2.6, depth - .8), e: thin ? 1.6 : 3.6, retZ, r: b.r || Math.min(10, f.size * .09), bevel: thin ? null : f.bevel, res: f.ride.length ? D(11) : D(Math.min(26, Math.max(12, f.size / 9))), step: D(Math.min(13, Math.max(6, f.size / 14))), cut: f.cut, gap: 3, zone: zone || "panel", kind, side });
    GP().corners(b.sidePts, p.bolts == null ? 3 : p.bolts, 13).forEach(q => { if (f.cut.some(t => near(t.pts, q[0], q[1]).d < t.r + 9)) return; const z = f.z(q[0], q[1]); (side === "both" ? [1, -1] : [side]).forEach(s => { B.add(lathe([[10, -1], [7.2, .9], [6, .9], [5.2, .5], [0, .5]], 14), zone || "panel", kind, mul(T(q[0], q[1], s * z), RX(s * PI / 2))); bolt(B, [q[0], q[1], s * (z + .5)], [0, 0, s], 5, "bolts", false); }); }); });
  return B.group();
}

/* ---------- seat from an outline ---------- */
const STYLE = { flat: { dish: -2.5, edge: 9, flare: .10, low: 1 }, dished: { dish: 7, edge: 13, flare: .06, low: 1 }, bobber: { dish: 9, edge: 16, flare: -.05, low: .8 }, bench: { dish: -1, edge: 14, flare: 0, low: .96 } };
let lastSeat = {};
function seatOutline(ctx, p) {
  const geo = ctx.geo, S = geo.sizes, P = geo.points, b = (geo.bodyPanels || []).find(q => q.slot === "seat"), nose = P.seatNose, tail = P.seatTail, st = p.style || S.seatStyle || "flat", Y = STYLE[st] || STYLE.flat; if (!p.fromCfg) lastSeat = { geo, p };
  const pts = K.resample(K.ccw(b ? b.sidePts : [[nose[0], nose[1]], [tail[0], tail[1]], [tail[0] + 10, tail[1] - 40], [(nose[0] + tail[0]) / 2, nose[1] - 70], [nose[0], nose[1] - 20]]), 5), xs = pts.map(q => q[0]), x0 = Math.min(...xs) + .4, x1 = Math.max(...xs) - .4, L = x1 - x0, B = new Builder(ctx, "seat");
  const wM = S.seatWidth || 140, wN = S.seatWidthNose || wM * (st === "bench" ? .92 : st === "bobber" ? .42 : .74), wR = S.seatWidthRear || wM * (st === "bobber" ? 1 : st === "bench" ? 1 : .94), wL = (S.seatWidthLowerEdge || wM * (1 + Y.flare)) / wM;
  // full width by distance from the tail (0) to the nose (1)
  const plan = b && b.widths ? x => tab(b.widths, x) : x => { const k = (x - x0) / L; return st === "bobber" ? lerp(wR, wN, smooth(.35, .92, k)) : k < .3 ? lerp(wR, wM, smooth(0, .3, k)) : k > .55 ? lerp(wM, wN, smooth(.55, 1, k)) : wM; };
  const rN = st === "bobber" ? wN * .45 : Math.min(26, wN * .24), rT = st === "bobber" ? wR * .38 : Math.min(30, wR * .24), round = x => { const a = x1 - x, c = x - x0; let f = 0; if (a < rN) f = Math.max(f, rN - Math.sqrt(Math.max(0, rN * rN - (rN - a) ** 2))); if (c < rT) f = Math.max(f, rT - Math.sqrt(Math.max(0, rT * rT - (rT - c) ** 2))); return f; };
  const Hf = x => { const e = Math.min(x1 - x, x - x0), [lo, hi] = span(pts, x); return { lo, hi: Math.max(hi, lo + 3), hw: Math.max(3, plan(x) / 2 - round(x)), e }; };
  const NX = K.sg(p.columns || 46, 26), half = K.sg(9, 6), eN = K.sg(5, 3), sN = K.sg(5, 3), X = []; for (let i = 0; i <= NX; i++) X.push(lerp(x0, x1, .5 - .5 * Math.cos(PI * i / NX) * (1 - .0) ));
  // one cross-section, right half from the centre: q 0..1 top, 1..2 edge radius, 2..3 side
  const sec = (x, q) => { const s = Hf(x), h = s.hi - s.lo, r = Math.min(Y0(p.edge, Y.edge), h * .48, s.hw * .5), dish = Y0(p.dish, Y.dish) * Math.min(1, s.e / 60) * Math.min(1, h / 40), wt = s.hw - r, lowW = s.hw * wL * Y.low + (s.hw * wL * Y.low < s.hw && Y.low === 1 ? 0 : 0);
    if (q <= 1) { const z = wt * q; return [x, s.hi - dish * (1 - q * q) + (dish < 0 ? 0 : 0), z]; } if (q <= 2) { const a = (q - 1) * PI / 2; return [x, s.hi - r + r * Math.cos(a), wt + r * Math.sin(a)]; }
    const k = q - 2, y = lerp(s.hi - r, s.lo, k), bul = Math.sin(PI * Math.min(1, k)) * Math.min(3.4, h * .06); return [x, y, lerp(s.hw, Math.max(4, lowW), k * k) + bul]; };
  const nrm = (x, q) => { const h = .8, d = .02, a = sec(Math.min(x1, x + h), q), c = sec(Math.max(x0, x - h), q), e = sec(x, Math.min(3, q + d)), f = sec(x, Math.max(0, q - d)), u = [a[0] - c[0], a[1] - c[1], a[2] - c[2]], v = [e[0] - f[0], e[1] - f[1], e[2] - f[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(t => t / l); return n[1] < 0 && q < 1.6 || n[2] < 0 && q >= 1.6 ? n.map(t => -t) : n; };
  const seamQ = p.seamAt || 1.35, QT = [], QS = []; for (let i = 0; i <= half; i++) QT.push(i / half); for (let i = 1; i <= eN; i++) QT.push(1 + (seamQ - 1) * i / eN); for (let i = 0; i <= 3; i++) QS.push(lerp(seamQ, 2, i / 3)); for (let i = 1; i <= sN + 1; i++) QS.push(2 + i / (sN + 1));
  const V = (x, q, s, d) => { const a = sec(x, q), n = nrm(x, q); if (q < 1e-6) n[2] = 0; const k = Math.abs(q - seamQ) < 1e-6 && !d ? -1.1 : d || 0; return [a[0] + n[0] * k, a[1] + n[1] * k, s * (a[2] + n[2] * k), n[0], n[1], s * n[2]]; };
  const grid = (Q0, zone) => { const Po = [], No = []; [1, -1].forEach(s => { const R = X.map(x => Q0.map(q => V(x, q, s))); for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Q0.length - 1; j++) { const t = [R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j]], f = s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; f.forEach(k => { Po.push(t[k][0], t[k][1], t[k][2]); No.push(t[k][3], t[k][4], t[k][5]); }); } }); B.add(fix(Po, No), zone, "vinyl"); };
  grid(QT, "top"); grid(QS, "sides");
  // closed ends and the base
  [[x0, -1], [x1, 1]].forEach(([x, d]) => { const Q0 = QT.concat(QS.slice(1)), r = Q0.map(q => V(x, q, 1)), l = Q0.map(q => V(x, q, -1)), Po = [], No = []; for (let j = 0; j < Q0.length - 1; j++) [r[j], r[j + 1], l[j + 1], r[j], l[j + 1], l[j]].forEach(v => { Po.push(v[0], v[1], v[2]); No.push(d, 0, 0); }); B.add(fix(Po, No), "sides", "vinyl"); });
  { const Po = [], No = [], pan = X.filter((x, i) => i % 2 === 0 || i === X.length - 1).map(x => { const a = sec(x, 3), w = Math.max(2, a[2] - 5); return [x, a[1] + 1.5, w]; }); for (let i = 0; i < pan.length - 1; i++) { const a = pan[i], c = pan[i + 1]; [[a[0], a[1], a[2]], [a[0], a[1], -a[2]], [c[0], c[1], -c[2]], [a[0], a[1], a[2]], [c[0], c[1], -c[2]], [c[0], c[1], c[2]]].forEach(v => { Po.push(...v); No.push(0, -1, 0); }); [1, -1].forEach(s => [[a[0], a[1], s * a[2]], [c[0], c[1], s * c[2]], [c[0], c[1] - 5, s * c[2]], [a[0], a[1], s * a[2]], [c[0], c[1] - 5, s * c[2]], [a[0], a[1] - 5, s * a[2]]].forEach(v => { Po.push(...v); No.push(0, 0, s); })); } B.add(fix(Po, No), "pan", "plastic"); }
  // seam along the edge: twin stitch rows or piping
  const along1 = (q, s, lift) => X.slice(1, -1).map(x => V(x, q, s, lift)), seam = p.seam || "stitch";
  if (seam === "piping") [1, -1].forEach(s => B.add(cable(along1(seamQ, s, .8).map(v => v.slice(0, 3)), 4.6, 60, 6), "thread", "vinyl")); else if (seam !== "none") [1, -1].forEach(s => [seamQ - .12, seamQ + .14].forEach(q => stitches(B, along1(q, s, .25))));
  (p.upright || []).forEach(x => { [1, -1].forEach(s => { const q = []; for (let i = 0; i <= 18; i++) q.push(V(x, 2.92 * i / 18, s, .25)); if (seam === "piping") B.add(cable(q.map(v => v.slice(0, 3)), 4, 24, 6), "thread", "vinyl"); else stitches(B, q); }); });
  // ribs follow the surface
  const n = p.ribType === "none" ? 0 : p.ribCount || 0, h = p.ribHeight || 5, w = p.ribWidth || 5, sp = p.ribSpacing || 50, r0 = p.ribStart == null ? L * .28 : p.ribStart, ta = Math.tan((p.ribAngle || 0) * PI / 180), endQ = p.ribEnd || Math.min(seamQ - .08, 1.3);
  for (let i = 0; i < n; i++) { const xc = x1 - r0 - i * sp; if (xc < x0 + 26 || xc > x1 - 16) continue; const rows = [], m = K.sg(20, 12); for (let j = 0; j <= m; j++) { const u = -1 + 2 * j / m, s = u < 0 ? -1 : 1, q = Math.abs(u) * endQ, base = sec(xc, q), x = xc + (p.ribShape === "slant" ? ta * s * base[2] : p.ribShape === "v" ? -ta * base[2] + ta * 30 : 0), f = Math.sqrt(smooth(0, .14, 1 - Math.abs(u))), row = []; [[-w / 2 - .8, -1], [-w / 2, h * .55], [-w * .28, h * .95], [w * .28, h * .95], [w / 2, h * .55], [w / 2 + .8, -1]].forEach(([dx, up]) => { const X1 = Math.max(x0 + 2, Math.min(x1 - 2, x + dx)); const v = V(X1, q, s, up > 0 ? up * f + .001 : up); row.push(v.slice(0, 3)); }); rows.push(row); } const Po = []; for (let j = 0; j < m; j++) for (let k = 0; k < 5; k++) { const a = rows[j][k], c = rows[j][k + 1], d = rows[j + 1][k + 1], e = rows[j + 1][k]; Po.push(...a, ...d, ...c, ...a, ...e, ...d); } const ge = K.raw(Po); up1(ge); B.add(ge, "ribs", "vinyl"); }
  return B.group();
}
const Y0 = (v, d) => v == null ? d : v;
function fix(Po, No) { for (let i = 0; i < Po.length; i += 9) { const ax = Po[i + 3] - Po[i], ay = Po[i + 4] - Po[i + 1], az = Po[i + 5] - Po[i + 2], bx = Po[i + 6] - Po[i], by = Po[i + 7] - Po[i + 1], bz = Po[i + 8] - Po[i + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const s = nx * (No[i] + No[i + 3] + No[i + 6]) + ny * (No[i + 1] + No[i + 4] + No[i + 7]) + nz * (No[i + 2] + No[i + 5] + No[i + 8]); if (s < 0) for (let k = 0; k < 3; k++) { let t = Po[i + 3 + k]; Po[i + 3 + k] = Po[i + 6 + k]; Po[i + 6 + k] = t; t = No[i + 3 + k]; No[i + 3 + k] = No[i + 6 + k]; No[i + 6 + k] = t; } } return K.raw(Po, No); }
// rib faces should look up and outwards
function up1(g) { const P = g.attributes.position.array, N = g.attributes.normal.array; for (let i = 0; i < P.length; i += 9) if (N[i + 1] < -.25) { for (let k = 0; k < 3; k++) { const t = P[i + 3 + k]; P[i + 3 + k] = P[i + 6 + k]; P[i + 6 + k] = t; } for (let k = 0; k < 9; k++) N[i + k] = -N[i + k]; } }
function stitches(B, path) { const step = K.detail < 1 ? 12 : 6, len = step * .74, Po = []; let d = 0, next = step / 2; for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (!l) continue; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l]; while (next <= d + l) { const f = (next - d) / l, c = [0, 1, 2].map(k => lerp(a[k], b[k], f)), n = [3, 4, 5].map(k => lerp(a[k], b[k], f)), s = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]], pt = (x, y, z) => [0, 1, 2].map(k => c[k] + u[k] * x + s[k] * y + n[k] * z), A = pt(-len / 2, .6, 0), C = pt(len / 2, .6, 0), D = pt(len / 2, -.6, 0), E = pt(-len / 2, -.6, 0), M = pt(0, 0, .7); Po.push(...A, ...C, ...M, ...C, ...D, ...M, ...D, ...E, ...M, ...E, ...A, ...M); next += step; } d += l; } if (Po.length) { const g = K.raw(Po), N = g.attributes.normal.array; B.add(g, "thread", "vinyl"); void N; } }
/* seat for a cfg from the seat builder on a bike that is not the IN10: own plain materials, colours from cfg */
function seatFromCfg(cfg, geo) {
  const G = new THREE.Group(), M = {}, hex = { top: "top", sides: "sides", ribs: "ribs", thread: "thread", pan: null }; let cur = Object.assign({}, cfg);
  const ctx = { geo, slot: "seat", mat: z => M[z] || (M[z] = new THREE.MeshStandardMaterial({ roughness: z === "pan" ? .7 : .62, side: THREE.DoubleSide })) };
  const paint = () => { for (const z in hex) { const c = (hex[z] && cur[hex[z]]) || "#17181a"; ctx.mat(z).color.set(c).convertSRGBToLinear(); } };
  const build = () => { while (G.children.length) { G.children[0].geometry.dispose(); G.remove(G.children[0]); } const base = lastSeat.geo === geo || (lastSeat.geo && lastSeat.geo.bodyPanels === geo.bodyPanels) ? lastSeat.p : {}; seatOutline(ctx, Object.assign({}, base, cur, { fromCfg: true })).children.slice().forEach(m => { m.userData.noMerge = true; G.add(m); }); };
  paint(); build(); const shape = c => ["ribType", "ribShape", "ribCount", "ribSpacing", "ribStart", "ribHeight", "ribWidth", "ribAngle"].map(k => c[k]).join();
  G.userData.set = q => { const a = shape(cur); cur = Object.assign({}, cur, q); paint(); if (shape(cur) !== a) build(); }; G.userData.dispose = () => { G.children.forEach(m => m.geometry.dispose()); for (const z in M) M[z].dispose(); }; G.userData.keepWhole = true; return G;
}
// the IN10 cushion is what the seat engine was drawn from; every other bike gets its own outline
const isIN10Seat = geo => { const b = panelOf(geo, "seat"); return !!(b && geo.points && Math.abs(geo.points.seatNose[0] - 600) < 1 && Math.abs(geo.points.seatTail[0] - 22) < 1 && Math.abs((geo.sizes.wheelbase || 0) - 1060) < 1); };

/* ---------- tail light bar ---------- */
function lightBar(ctx, p) { const P = ctx.geo.points, t = P.taillight; let at; if (t) at = [t[0], t[1]]; else { const b = (ctx.geo.bodyPanels || []).find(q => q.slot === "tail"), x = P.tailTip[0] + (p.back || 42), y = b ? span(b.sidePts, Math.max(x, Math.min(...b.sidePts.map(q => q[0])) + 2))[0] : P.tailTip[1] - 20; at = [x, y - (p.drop || 22)]; } return light(ctx, Object.assign({ pro: true }, p), at); }
window.BikeParts.deps.graphics = ["swingarm", "tail", "sideShrouds", "sidePanels"];
const add = (s, f, b) => window.BikeParts.add(s, f, b), w = (f, d) => (c, p) => f(c, Object.assign({}, d, p));
add("seat", "engine", seat);
add("sideShrouds", "stock", shrouds);
add("sidePanels", "stock", sides);
add("tail", "stock", tail);
add("rearFender", "stock", fender); add("rearFender", "extended", w(fender, { ext: 105, wide: 6 })); add("rearFender", "kit", w(fender, { ext: 70, wide: 8, flap: true }));
add("taillight", "stock", light); add("taillight", "pro", w(light, { pro: true }));
["bars", "shards", "hex", "topo", "camo"].forEach(s => add("graphics", s, w(graphics, { style: s })));
add("graphics", "kit", w(graphics, { style: "shards", wrap: true, seed: 23 }));
// generic families for every bike
"sideShrouds sidePanels tail rearFender frontFender numberPlate motorCover batteryTray skidPlate chainGuard".split(" ").forEach(s => add(s, "panels", panelSet));
add("seat", "outline", seatOutline); ["flat", "dished", "bobber", "bench"].forEach(s => add("seat", s, w(seatOutline, { style: s }))); add("taillight", "bar", lightBar);
})();
