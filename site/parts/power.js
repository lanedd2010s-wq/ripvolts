/* ============================================================================
   GENERIC POWER FAMILIES - work on any bike from ctx.geo. Sides follow the sign of the geometry, never the IN10.
   ----------------------------------------------------------------------------
   motor "mid"        points.motorCentre, driveSprocket; sizes.motorDia, motorW; frameTubes, swingarmTubes (mounts)
                      params: type "inrunner" (finned can) | "outrunner" (flat spinning disc), fins "axial"|"ring"|"none",
                      cap "ribs"|"rings"|"flat", dia, w, mounts 0..4, on "frame"|"swingarm", box degrees (lead box), gearbox false
                      A gearbox case is added by itself when driveSprocket is more than 20 mm from motorCentre.
   motor "hub"        points.rearAxle or frontAxle; sizes.rearRimInnerDia, rearTireW, rearAxleHalfLen (front... for wheel:"front")
                      params: wheel "rear"|"front", dia, w, holes, side -1|1 (cable side)
   motorCover "panels"  every bodyPanels entry with slot "motorCover" (see body.js, "panels")
   motorCover "cap"   round end cap: points.motorCentre; sizes.motorDia, motorW. params: dia, side -1|1|0 (both), z, rings
   primaryDrive "output"  points.driveSprocket; shaft and lock plate on the sprocket side. params: dia
   primaryDrive "belt"    points.motorCentre, driveSprocket; two pulleys and a belt. params: z, teeth [small, large], cover
   battery "box"      bodyPanels slot "battery" (first outline = the pack, later ones = raised lids or windows), else
                      points.batteryCentre + sizes.batteryBox. zOuter = half width. params: w, groove "ribs"|"upright"|"frame"|"none",
                      handle true|false, plug true|false, inset mm (shrink the outline), fit false (don't trim to the frame)
   batteryTray "panels"  bodyPanels slot "batteryTray"      batteryTray "cradle"  straps and floor under the battery outline
   controller "finned"   points.controllerCentre; sizes.controllerBox; frameTubes (brackets). params: face "forward"|"up"|"down"|"side",
                      tilt degrees, long, thick, wide, fins, hood
   wiring "auto"      points.motorCentre, batteryCentre, controllerCentre, chargePort, taillight or tailTip, headTop, barClamp;
                      frameTubes, subframeTubes. Looms run along the inside of the tubes. params: side -1|1, tail true|false, sleeve,
                      orange true (all power leads in zone "power"), keep ["phase","power","loom","tail","charge"]
   chargePort "panel" points.chargePort (z 0 = on top, facing up and back). params: dir [x,y,z], style "square"|"round", open
   Zones: motor case caps bolts leads phaseU phaseV phaseW shaft | cover trim bolts | battery case ends handle plug latch cover bolts |
          tray pads | controller case ends bracket plugs lugs cover bolts | loom power ground signal charge phaseU-W plugs clips tracer bolts |
          port plate housing cap pins nut bolts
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
   power.js - motor, motorCover, primaryDrive, battery, batteryTray, controller, wiring, chargePort
   All positions are worked out from ctx.geo (geometry.json).
   ============================================================================ */
(function () {
"use strict";
const K = window.BikeKitPB, { Builder, T, RZ, RX, RY, mul, along, rbox, ext, poly, lathe, cyl, ring, cable, bolt, panel, near, lerp, smooth, tubeOf, panelOf, cuts } = K;
const PI = Math.PI;

// bikes with the IN10 layout but no mid rail: use the line between the battery panel and the cover below it
function lowRail(geo) { const b = panelOf(geo, "batteryLowerCover") || panelOf(geo, "batteryBox"), q = b.sidePts, l = q.reduce((a, c) => c[0] < a[0] ? c : a), r = q.reduce((a, c) => c[0] > a[0] ? c : a), z = Math.abs(b.zOuter) - 22; return { name: "midRail", dia: 8, pts: [[l[0] + 8, l[1], z], [r[0], r[1], z]], mirror: true }; }
/* ---------- shared layout, all derived from geometry.json ---------- */
function layout(geo) {
  const P = geo.points, S = geo.sizes, hw = (geo.sizes.frameSparDepth || 25) / 2, L = {};
  const spar = tubeOf(geo, "mainSpar"), down = tubeOf(geo, "downTube"), mid = tubeOf(geo, "midRail") || lowRail(geo), top = tubeOf(geo, "motorTopRail") || spar, xs = tubeOf(geo, "crossShock");
  L.spar = spar; L.down = down; L.mid = mid; L.top = top; L.hw = hw;
  L.zIn = Math.min(...spar.pts.filter(q => q[1] < 590).map(q => Math.abs(q[2]))) - hw;           // inner face of the frame rails
  // motor
  const m = P.motorCentre, R = S.motorDia / 2, zs = P.driveSprocket[2];
  L.m = { c: m, R, zL: zs + 18, zR: S.motorW / 2, zs };
  // battery: leans parallel to the mid rail, sits between motor and controller
  const a = mid.pts[0], b = mid.pts[mid.pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const ax = [Math.cos(ang), Math.sin(ang)], up = [-Math.sin(ang), Math.cos(ang)], c = P.batteryCentre;
  const U = (x, y) => (x - c[0]) * up[0] + (y - c[1]) * up[1], Ln = (x, y) => (x - c[0]) * ax[0] + (y - c[1]) * ax[1];
  const cb = S.controllerBox, cc = P.controllerCentre.slice();
  // controller: stands up between the down tubes, fins facing forward, tilted back like the tubes
  const d0 = near(down.pts, cc[0], cc[1] - 45), d1 = near(down.pts, cc[0], cc[1] + 45), ca = Math.atan2(d1.y - d0.y, d1.x - d0.x) + PI;
  // keep 9 mm clear of the tongue of the front fender, which hangs just ahead of the fins
  const tg = panelOf(geo, "frontFenderRear"), nx = -Math.sin(ca), ny = Math.cos(ca); if (tg) { const gap = Math.min(...tg.sidePts.map(q => (q[0] - cc[0]) * nx + (q[1] - cc[1]) * ny)) - Math.min(...cb.slice(0, 2)) / 2, s = Math.max(0, Math.min(14, 9 - gap)); cc[0] -= nx * s; cc[1] -= ny * s; }
  const cxy = (l, u) => [cc[0] + l * Math.cos(ca) - u * Math.sin(ca), cc[1] + l * Math.sin(ca) + u * Math.cos(ca)];
  const bl = S.batteryBox[0], bh = S.batteryBox[1], seatP = panelOf(geo, "seat").sidePts; let bt = bh / 2; const bxy = (l, u) => [c[0] + ax[0] * l + up[0] * u, c[1] + ax[1] * l + up[1] * u];
  while (bt > 30 && bxy(-bl / 2, bt)[1] > K.span(seatP, bxy(-bl / 2, bt)[0])[0] - 24) bt -= 1;
  L.b = { c, ang, ax, up, L: bl, bot: Math.max(-bh / 2, U(m[0], m[1]) + R + 9), top: bt, W: Math.min(S.batteryBox[2], 2 * (L.zIn - 3.5)), U, Ln, xy: bxy };
  L.b.M = mul(T(c[0], c[1], 0), RZ(ang));
  L.k = { c: cc, ang: ca, L: Math.max(...cb.slice(0, 2)), H: Math.min(...cb.slice(0, 2)), W: cb[2], xy: cxy, M: mul(T(cc[0], cc[1], 0), RZ(ca)) };
  // slot between battery and the shock cross tube, where the phase leads climb
  const xr = xs ? Ln(xs.pts[0][0], xs.pts[0][1]) + xs.dia / 2 : -bl / 2 - 18;
  L.gapL = (-bl / 2 - 3 + xr) / 2;
  // motor mounts on the frame rails: rear top, front top, bottom
  const onRail = (t, x) => { for (let i = 0; i < t.pts.length - 1; i++) { const p = t.pts[i], q = t.pts[i + 1]; if ((p[0] - x) * (q[0] - x) <= 0) { const k = (x - p[0]) / (q[0] - p[0] || 1); return [x, lerp(p[1], q[1], k)]; } } return [t.pts[0][0], t.pts[0][1]]; };
  L.mounts = [onRail(top, m[0] - R * .72), onRail(top, m[0] + R * .86), near(down.pts, m[0] - R * .1, m[1] - R * 1.3), near(down.pts, m[0] + R * 1.05, m[1] - R * .75)].map(q => Array.isArray(q) ? q : [q.x, q.y]);
  L.sparAt = x => { const t = spar.pts; for (let i = 0; i < t.length - 1; i++) if ((t[i][0] - x) * (t[i + 1][0] - x) <= 0 && t[i][1] > 560) { const k = (x - t[i][0]) / (t[i + 1][0] - t[i][0] || 1); return [x, lerp(t[i][1], t[i + 1][1], k), Math.abs(lerp(t[i][2], t[i + 1][2], k))]; } return [x, 640, 78]; };
  // charge port plate on the right side of the head plates
  const cp = P.chargePort || [737, 690, 0], sa = near(spar.pts, cp[0], cp[1]), da = near(down.pts, cp[0], cp[1]); { const hb = P.headBottom, x = cp[0] + 3, y = cp[1] + 12; L.port = [x, y, 34.5 + .47 * ((x - hb[0]) * -.902 + (y - hb[1]) * -.431) + 4.4]; } void sa; void da; // on the slanted head plate
  return L;
}
window.BikePower = { layout };

const BOX = .21; // the terminal box faces forward, below the controller
const mirrorM = new THREE.Matrix4().makeScale(1, 1, -1);

/* ================= motor ================= */
function motor(ctx, p) {
  const B = new Builder(ctx, "motor"), L = layout(ctx.geo), { c, R, zL, zR } = L.m, W = zR - zL, zc = (zR + zL) / 2;
  const M = mul(T(c[0], c[1], zc), RX(PI / 2)), cap = 15, half = W / 2 - cap, core = R - 9;
  // case drum with a stepped lip at each end
  B.add(lathe([[core - 4, -half], [core, -half + 1.5], [core, half - 1.5], [core - 4, half]], 56), "case", "alloy", M);
  // cooling fins, running across the motor, with gaps for the terminal box and the mounts
  const n = p.fins || 40, box = BOX, fin = new THREE.BoxGeometry(R - core + 3, 2 * half - 5, 2.4);
  for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; if (Math.abs(((a - box + 5 * PI) % (2 * PI)) - PI) < .3) continue; B.add(fin, "case", "alloy", mul(T(c[0], c[1], zc), RZ(a), T((R + core - 3) / 2, 0, 0), RX(PI / 2))); }
  // end caps: right (cooling side) and left (drive side)
  const rc = R - 1.5, capProf = [[core - 6, 0], [rc, 0], [rc + 1, 1.5], [rc + 1, 6], [rc - 3, 10], [rc - 14, 11.5], [rc - 19, 8], [34, 8], [30, 14], [22, 15], [0, 15]];
  B.add(lathe(capProf, 48), "caps", "alloy", mul(T(c[0], c[1], zc + half), RX(PI / 2)));
  B.add(lathe([[core - 6, 0], [rc, 0], [rc + 1, 1.5], [rc + 1, 6], [rc - 3, 10], [rc - 14, 11.5], [rc - 19, 8], [48, 8], [48, 13], [0, 13]], 44), "caps", "alloy", mul(T(c[0], c[1], zc - half), RX(-PI / 2)));
  // raised ribs on the caps
  const rl = rc - 19 - 33, rib = rbox(rl, 5, 5, 1.2, 1, 1);
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * 2 * PI; B.add(rib, "caps", "alloy", mul(T(c[0], c[1], zc + half + 9), RZ(a), T(33 + rl / 2, 0, 0))); }
  // bearing cover with three screws, blank rating plate
  B.add(cyl(17, 3, 1, 28), "caps", "alloy", mul(T(c[0], c[1], zR + .8), RX(PI / 2)));
  for (let i = 0; i < 3; i++) { const a = i / 3 * 2 * PI + .4; bolt(B, [c[0] + 11.5 * Math.cos(a), c[1] + 11.5 * Math.sin(a), zR + 2.2], [0, 0, 1], 3, "bolts", false); }
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI, x = c[0] + (rc - 8.5) * Math.cos(a), y = c[1] + (rc - 8.5) * Math.sin(a); bolt(B, [x, y, zc + half + 11], [0, 0, 1], 5.5, "bolts", false); bolt(B, [x, y, zc - half - 11], [0, 0, -1], 5.5, "bolts", false); }
  // mounting ears out to the frame rails
  L.mounts.forEach(q => { const dx = q[0] - c[0], dy = q[1] - c[1], d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), r0 = R - 17, w = 23, r1 = 13;
    const sh = new THREE.Shape(); sh.moveTo(r0, -w); sh.lineTo(d - 2, -r1); sh.absarc(d, 0, r1, -PI / 2, PI / 2, false); sh.lineTo(r0, w); sh.closePath(); const h = new THREE.Path(); h.absarc(r0 + (d - r0) * .42, 0, Math.min(9, (d - r0) * .2), 0, 2 * PI, true); sh.holes.push(h);
    [1, -1].forEach(s => { const z = s > 0 ? zR - 11 : zL + 9; B.add(ext(sh, 6, 1, 1), "caps", "alloy", mul(T(c[0], c[1], z), RZ(a)));
      const zi = L.zIn - .3, len = zi - Math.abs(z) - 3; if (len > 1) B.add(cyl(10, len, .8, 18), "bolts", "steel", mul(T(q[0], q[1], s * (Math.abs(z) + 3 + len / 2)), RX(PI / 2)));
      bolt(B, [q[0], q[1], z - s * 3], [0, 0, -s], 8, "bolts"); }); });
  // terminal box, glands and short phase leads
  const bm = mul(T(c[0], c[1], 6), RZ(box - PI / 2), T(0, R + 5, 0));
  B.add(rbox(50, 24, 56, 6, 2.5), "case", "alloy", bm); B.add(rbox(54, 5, 60, 6, 1.2, 1), "caps", "alloy", mul(bm, T(0, 13, 0)));
  [[-20, -23], [20, -23], [-20, 23], [20, 23]].forEach(q => { const v = new THREE.Vector3(q[0], 15.5, q[1]).applyMatrix4(bm), d = new THREE.Vector3(0, 1, 0).transformDirection(bm); bolt(B, v, d, 3.4, "bolts", false); });
  [-16, 0, 16].forEach((z, i) => { const g = mul(bm, T(-25, 0, z - 6), RZ(PI / 2)); B.add(lathe([[7.5, 0], [7.5, 6], [6, 8], [6, 12], [4.6, 13]], 10), "leads", "rubber", g);
    const a = new THREE.Vector3(-34, 0, z - 6).applyMatrix4(bm), b = new THREE.Vector3(-46, 3, z - 6).applyMatrix4(bm), e = new THREE.Vector3(-52, 12, z - 6).applyMatrix4(bm); B.add(cable([a.toArray(), b.toArray(), e.toArray()], 8.4, 8), "phase" + "UVW"[i], "rubber"); });
  return B.group();
}

/* ================= motor cover ================= */
function coverGeo(ctx) {
  const geo = ctx.geo, L = layout(geo), pc = panelOf(geo, "motorCover"), w = panelOf(geo, "motorCoverWindow"), v = panelOf(geo, "motorCoverFrontVane") || panelOf(geo, "motorCoverRearVane");
  const cut = cuts(geo, ["mainSpar", "downTube", "motorTopRail"]).map((t, i) => i === 2 ? Object.assign(t, { r: 10.5 }) : t), m = L.m.c, zo = pc.zOuter, floor = Math.max(L.m.zR + 6, Math.abs(L.m.zs) + 11);
  // slightly domed over the motor, lower at the rim
  const z = (x, y) => zo - 2.2 * smooth(40, 125, Math.hypot(x - m[0] - 10, y - m[1])); return { L, pc, w, v, cut, m, zo, floor, z, geo };
}
function coverPair(ctx, p) {
  const B = new Builder(ctx, "motorCover"), G = coverGeo(ctx), { pc, w, v, cut, m, zo, floor, z } = G, kind = p.metal ? "alloy" : "plastic";
  panel(B, [[398, 441], [508, 441], [606, 397], [620, 382], [600, 298], [549, 246], [395, 246], [368, 270], [372, 330], [388, 390]], { z, t: 3, e: 2, bevel: [15, 6.5], retZ: floor, cut, gap: -1.5, r: 7, res: 26, step: 9, zone: "cover", kind });
  // raised bezel round the vent window, dark pocket and slats
  const W = K.fillet(K.ccw(w.sidePts), 5, 2), cx = W.reduce((s, q) => s + q[0], 0) / W.length, cy = W.reduce((s, q) => s + q[1], 0) / W.length;
  const grow = (d, P) => { const q = K.resample(K.ccw(P), 7), N = q.length; return q.map((a, i) => { const f = q[(i + N - 1) % N], g = q[(i + 1) % N], x = g[1] - f[1], y = -(g[0] - f[0]), l = Math.hypot(x, y) || 1; return [a[0] + x / l * d, a[1] + y / l * d]; }); };
  if (p.style !== "plain") {
    const zf = z(cx, cy);
    // outer raised field like the moulded C shape
    const field = [[439, 408], [526, 409], [573, 372], [559, 313], [527, 283], [441, 283], [472, 344]];
    const fz = (x, y) => z(x, y) + 2.2; panel(B, field, { z: fz, t: 1.4, e: 1.3, ret: 3, r: 5, res: 26, zone: "cover", kind });
    // vent: thin bezel, dark pocket, four level slats and the round motor end behind them
    const V0 = K.fillet(K.ccw([[466, 397], [515, 397], [547, 352], [521, 294], [473, 294], [483, 316], [483, 378]]), 4, 2);
    B.both(ext(poly(grow(3, V0), [K.resample(K.ccw(V0), 7).slice().reverse()]), 3.4, 1, 2), "cover", kind, T(0, 0, zf + 2.9));
    B.both(ext(poly(V0), 1, 0, 1), "vent", "black", T(0, 0, zf + 3));
    [24, 40].forEach(r => { const q = []; for (let i = 0; i <= 14; i++) { const a = lerp(-1.02, 1.02, i / 14), x = 463 + r * Math.cos(a), y = 345 + r * Math.sin(a); if (x > 485) q.push([x, y, zf + 3.8]); } if (q.length > 3) B.both(cable(q, 5, 14, 5), "trim", kind); });
    [381, 346, 313, 301].forEach((y, i) => { const q = K.clip(K.ccw(V0), [[300, y - 1.6], [700, y - 1.6], [700, y + 1.6], [300, y + 1.6]]); if (q.length > 2) B.both(ext(poly(q), 2.6, .6, 1), "trim", kind, T(0, 0, zf + 3.9)); void i; });
  } else for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r % 2; i++) { // metal plate: punched slots shown as dark insets with a rolled lip
    const x = m[0] - 42 + i * 28 + (r % 2) * 14, y = m[1] - 30 + r * 30; B.both(rbox(20, 9, 1.4, 4.4, .5, 1), "trim", kind, mul(T(x, y, z(x, y) + .3), RZ(-.4))); B.both(rbox(16, 5.4, 1.4, 2.6, .1, 1), "vent", "black", mul(T(x, y, z(x, y) + .7), RZ(-.4))); }
  // rear vane, a second moulding next to the frame rail
  const vz = (x, y) => z(x, y) + 3; if (p.style !== "plain") panel(B, v.sidePts, { z: vz, t: 2.4, e: 2.4, ret: 5, cut, gap: -1, r: 4, res: 24, zone: "cover", kind });
  const pts = [[pc.sidePts[1][0] - 14, pc.sidePts[1][1] - 13], [pc.sidePts[3][0] - 17, pc.sidePts[3][1] - 8], [pc.sidePts[5][0] - 4, pc.sidePts[5][1] + 38], [pc.sidePts[6][0] + 30, pc.sidePts[6][1] + 38]];
  if (p.style === "plain") pts.forEach(q => { [1, -1].forEach(s => { B.add(lathe([[10.5, -1], [7.6, .9], [6.2, .9], [5.4, .5], [0, .5]], 16), "cover", kind, mul(T(q[0], q[1], s * z(q[0], q[1])), RX(s * PI / 2))); bolt(B, [q[0], q[1], s * (z(q[0], q[1]) + .5)], [0, 0, s], 5, "bolts", false); }); });
  return B.group();
}
function coverGuard(ctx, p) { // stock covers plus one wrap-round guard bridging both sides in front of the motor
  const B = new Builder(ctx, "motorCoverGuard"), G = coverGeo(ctx), { L, m, z } = G, R = L.m.R, hw = L.zIn - 3, d = L.down;
  const arc = []; for (let i = 0; i <= 8; i++) { const a = lerp(-.95, -.14, i / 8); arc.push([m[0] + (R + 5) * Math.cos(a), m[1] + (R + 5) * Math.sin(a)]); }
  const inn = arc.slice().reverse().map(q => { const dx = q[0] - m[0], dy = q[1] - m[1], l = Math.hypot(dx, dy); return [m[0] + dx / l * (R + 2.2), m[1] + dy / l * (R + 2.2)]; });
  B.add(ext(poly(arc.concat(inn)), hw * 2, .8, 1), "guard", "plastic");
  for (let i = -2; i <= 2; i++) B.add(ext(poly(arc.map(q => { const dx = q[0] - m[0], dy = q[1] - m[1], l = Math.hypot(dx, dy); return [m[0] + dx / l * (R + 8), m[1] + dy / l * (R + 8)]; }).concat(inn)), 5, .8, 1), "guard", "plastic", T(0, 0, i * hw * .42));
  const g = B.group(); coverPair(ctx, p).children.slice().forEach(c => g.add(c)); return g;
}

/* ================= primary drive (sprocket carrier on the motor output) ================= */
function primary(ctx, p) {
  const B = new Builder(ctx, "primaryDrive"), L = layout(ctx.geo), { c, zL, zs } = L.m, at = z => mul(T(c[0], c[1], z), RX(-PI / 2));
  // fixed bearing housing bolted to the motor's left cap
  B.add(lathe([[46, 0], [46, 4], [44, 6], [34, 7], [31, 9.5], [21, 9.5], [21, 7], [0, 7]], 44), "housing", "alloy", at(zL + 1));
  B.add(ring(21, 14.5, 3, .6, 30), "seal", "rubber", at(zL - 8));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .26; bolt(B, [c[0] + 39 * Math.cos(a), c[1] + 39 * Math.sin(a), zL - 5], [0, 0, -1], 5, "bolts", false);
    B.add(rbox(4, 14, 5, 1, .8, 1), "housing", "alloy", mul(T(c[0], c[1], zL - 6), RZ(a + PI / 6), T(37, 0, 0), RZ(PI / 2))); }
  const g = B.group(), D = new Builder(ctx, "primaryDriveShaft"), z1 = zs - 8;
  // turning parts: splined shaft, carrier, lock plate, end bolt
  D.add(cyl(12, zL - 7 - z1, 1, 28), "shaft", "steel", at((zL - 7 + z1) / 2));
  for (let i = 0; i < 14; i++) D.add(rbox(3, 2.4, zL - 9 - z1, .5, .4, 1), "shaft", "steel", mul(T(c[0], c[1], (zL - 9 + z1) / 2), RZ(i / 14 * 2 * PI), T(12.6, 0, 0)));
  D.add(ring(18, 12.5, 4.4, .8, 32), "carrier", "alloy", at(zs + 6));
  if (p.drilled) { for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; D.add(cyl(2.2, 4.8, 0, 10), "seal", "rubber", mul(T(c[0] + 15.2 * Math.cos(a), c[1] + 15.2 * Math.sin(a), zs + 6), RX(PI / 2))); } }
  const lp = new THREE.Shape(); for (let i = 0; i <= 36; i++) { const a = i / 36 * 2 * PI, r = 15.5 + 2.4 * Math.cos(3 * a); i ? lp.lineTo(r * Math.cos(a), r * Math.sin(a)) : lp.moveTo(r, 0); }
  D.add(ext(lp, 2.4, .5, 1), "carrier", "alloy", T(c[0], c[1], zs - 5.4));
  D.add(cyl(11, 2, .5, 24), "bolts", "steel", at(zs - 7.6)); bolt(D, [c[0], c[1], zs - 8.6], [0, 0, -1], 7, "bolts", false);
  const d = D.group(); d.children.slice().forEach(q => { q.userData.spin = "drive"; g.add(q); }); return g;
}

/* moulded field: an outline cut into bevelled pads with even grooves between them, running along angle an. Returns nothing, adds to both sides */
function pads(B, pts, an, n, gap, z, h, zone, kind) {
  const c = Math.cos(an), s = Math.sin(an), v = pts.map(q => -q[0] * s + q[1] * c), v0 = Math.min(...v), v1 = Math.max(...v), w = (v1 - v0) / n, D = 4000, at = (t, d) => [t * c - d * s, t * s + d * c];
  for (let i = 0; i < n; i++) { const a = v0 + w * i + (i ? gap / 2 : -9), b = v0 + w * (i + 1) - (i < n - 1 ? gap / 2 : -9), q = clip2(K.ccw(pts), [at(-D, a), at(D, a), at(D, b), at(-D, b)]); if (!q || Math.abs(K.area(q)) < 260) continue;
    const e = q.filter((p, j) => { const r = q[(j + q.length - 1) % q.length]; return Math.hypot(p[0] - r[0], p[1] - r[1]) > 2.5; }); if (e.length < 3) continue; B.both(face(ext(poly(K.fillet(K.ccw(e), Math.min(6, w * .22), K.detail < 1 ? 1 : 2)), h * 2, Math.min(h * .95, 2.2), 2)), zone, kind, T(0, 0, z)); }
}
// only the half that shows of a piece lying on a surface
function face(g) { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position.array, n = g.attributes.normal.array, P = [], Q = []; for (let i = 0; i < p.length; i += 9) if (p[i + 2] > .01 || p[i + 5] > .01 || p[i + 8] > .01) for (let k = 0; k < 9; k++) { P.push(p[i + k]); Q.push(n[i + k]); } return K.raw(P, Q); }

/* ================= battery ================= */
function battery(ctx, p) {
  const B = new Builder(ctx, "battery"), b = layout(ctx.geo).b, M = b.M, H = b.top - b.bot, um = (b.top + b.bot) / 2, W = b.W, L = b.L, add = (g, z, k, m) => B.add(g, z, k, mul(M, m));
  const lid = 20, foot = 12;
  add(rbox(L - 4, H - lid - foot + 2, W - 3, 9, 4, 3), "case", "alloy", T(0, um + (foot - lid) / 2, 0));
  add(rbox(L, lid, W, 7, 4, 3), "ends", "plastic", T(0, b.top - lid / 2, 0)); add(rbox(L, foot, W, 5, 3, 2), "ends", "plastic", T(0, b.bot + foot / 2, 0));
  // pressed flutes along both sides and the ends
  const y0 = b.bot + foot + 8, y1 = b.top - lid - 8, n = 6;
  for (let i = 0; i < n; i++) { const y = lerp(y0, y1, i / (n - 1)); [1, -1].forEach(s => add(rbox(L - 26, 5, 2.4, 2.4, 1, 1), "case", "alloy", T(0, y, s * (W / 2 - 1)))); }
  // corner screws through the lid
  [1, -1].forEach(s => [-L / 2 + 13, 0, L / 2 - 13].forEach(l => { const q = b.xy(l, b.top - 9); bolt(B, [q[0], q[1], s * (W / 2 - .2)], [0, 0, s], 3.6, "bolts", false); }));
  // folding carry handle on two pivots
  const hz = 34, hl = 2; [1, -1].forEach(s => { add(rbox(26, 12, 7, 4, 1.4, 1), "handle", "plastic", T(hl, b.top + 4, s * hz)); const q = b.xy(hl, b.top + 6); bolt(B, [q[0], q[1], s * (hz + 3.4)], [0, 0, s], 4, "bolts", false); });
  add(cable([[hl, b.top + 6, -hz], [hl + 14, b.top + 12, -hz], [hl + 27, b.top + 17, -hz + 9], [hl + 29, b.top + 18, 0], [hl + 27, b.top + 17, hz - 9], [hl + 14, b.top + 12, hz], [hl, b.top + 6, hz]], 9, 40, 8), "handle", "rubber", T(0, 0, 0));
  add(cyl(8.2, 44, 1.6, 14), "handle", "rubber", mul(T(hl + 29, b.top + 18, 0), RX(PI / 2)));
  // discharge plug and gauge window at the front of the lid, key latch at the rear
  add(rbox(30, 9, 40, 3, 1.6, 1), "ends", "plastic", T(L / 2 - 26, b.top + 3.5, 12)); add(rbox(20, 12, 28, 2.5, 1.2, 1), "plug", "plastic", T(L / 2 - 26, b.top + 12, 12));
  add(rbox(22, 1.6, 22, 3, .5, 1), "gauge", "glass", T(L / 2 - 26, b.top + .9, -34)); 
  add(rbox(24, 6, 34, 3, 1.5, 1), "latch", "steel", T(-L / 2 + 2, b.top - 24, 0)); add(rbox(5, 30, 24, 2, 1, 1), "latch", "steel", T(-L / 2 - 1.2, b.top - 24, 0));
  return B.group();
}

/* ================= battery tray and covers ================= */
function tray(ctx, p) {
  const B = new Builder(ctx, "batteryTray"), geo = ctx.geo, La = layout(geo), b = La.b, M = b.M, add = (g, z, k, m) => B.add(g, z, k, mul(M, m)), L = b.L, W = b.W;
  // folded sheet cradle: floor with slots, rear and front stops, rubber pads
  const holes = []; for (let i = 0; i < 4; i++) { const x = -60 + i * 40; holes.push([[x - 12, -30], [x + 12, -30], [x + 12, 30], [x - 12, 30]].reverse()); }
  add(ext(poly([[-L / 2 - 3, -W / 2 + 1], [L / 2 + 3, -W / 2 + 1], [L / 2 + 3, W / 2 - 1], [-L / 2 - 3, W / 2 - 1]], holes), 2.5, .5, 1), "tray", "powder", mul(T(0, b.bot - 4, 0), RX(PI / 2)));
  add(rbox(2.2, 34, W - 16, 1, .5, 1), "tray", "powder", T(-L / 2 - 1.7, b.bot + 13, 0)); add(rbox(2.2, 44, W - 12, 1, .5, 1), "tray", "powder", T(L / 2 + 1.6, b.bot + 18, 0));
  [-1, 1].forEach(s => { add(rbox(L - 30, 2.4, 14, 1, .8, 1), "pads", "rubber", T(0, b.bot - 1.5, s * (W / 2 - 16))); });
  // hangers up to the mid rail, bolted through it
  const rail = La.mid, zr = Math.abs(rail.pts[0][2]) - rail.dia / 2; [.3, .72].forEach(k => { const a = rail.pts[0], c = rail.pts[1], x = lerp(a[0], c[0], k), y = lerp(a[1], c[1], k), l = b.Ln(x, y), u = b.U(x, y), h = u - b.bot + 14; [1, -1].forEach(s => { add(rbox(20, h, 2.6, 3, .7, 1), "tray", "powder", T(l, b.bot - 5 + h / 2, s * (W / 2 + 2.4))); B.add(cyl(6, Math.max(1, zr - W / 2 - 3.5), .4, 14), "bolts", "steel", mul(T(x, y, s * (zr + W / 2 + 3.5) / 2), RX(PI / 2))); }); });
  // side covers under the mid rail, as in the side photo
  const bc = panelOf(geo, "batteryLowerCover"), cut = cuts(geo, ["mainSpar", "downTube", "midRail", "motorTopRail"]).map((t, i) => i > 1 ? Object.assign(t, { r: i === 2 ? 6.8 : 10.5 }) : t); cut[2].away = [-b.up[0], -b.up[1]];
  const z = () => bc.zOuter - 1.6, zz = (x, y) => { const n = near(rail.pts, x, y).d; return z() + 1.6 * smooth(14, 26, n); };
  const xmax = rail.pts[1][0] - 46; panel(B, K.clip(K.ccw([[428, 514], [406, 453], [505, 453], [602, 408], [624, 417]]), [[0, 0], [xmax, 0], [xmax, 2000], [0, 2000]]), { z: zz, t: 2.4, e: 2.4, retZ: W / 2 + 4.6, cut, gap: -1, r: 6, res: 24, zone: "cover" });
  // flat side panel over the battery, between the mid rail and the shroud
  const bp = panelOf(geo, "batteryBox"); if (bp) { const bs = [[432, 520], [450, 562], [495, 584], [652, 540], [607, 432], [622, 420], [440, 512]]; const bz = () => bp.zOuter; panel(B, bs, { z: bz, t: 2, e: 2, retZ: W / 2 + 2.6, cut: cuts(geo, ["mainSpar", "midRail"]).map((t, i) => i === 1 ? Object.assign(t, { away: b.up }) : t), gap: -2, r: 7, res: 26, zone: "cover" }); }
  // upper cover: moulded lid with ribs over the front half of the pack
  if (p.lid !== false) { const l0 = L / 2 - 46, x = L / 2 + 4; [1, -1].forEach(s => add(rbox(L * .62, 26, 2.2, 5, .9, 1), "cover", "plastic", T(L * .19, b.top - 6, s * (W / 2 + 1.6))));
    add(rbox(2.4, 40, W - 6, 1, .8, 1), "cover", "plastic", T(L / 2 + 1.8, b.top - 12, 0)); for (let i = -2; i <= 2; i++) add(rbox(3, 32, 4, 1, .8, 1), "cover", "plastic", T(L / 2 + 3.6, b.top - 12, i * 22)); }
  return B.group();
}

/* ================= controller ================= */
function controller(ctx, p, L0) { // L0: placement for other bikes (see "finned")
  const B = new Builder(ctx, "controller"), La = L0 || layout(ctx.geo), k = La.k, M = k.M, add = (g, z, kd, m) => B.add(g, z, kd, mul(M, m)), L = k.L, H = k.H, W = k.W, y0 = -H / 2 + 5, y1 = H / 2 - 16;
  add(rbox(L, y1 - y0, W, 5, 2.5, 2), "case", "alloy", T(0, (y0 + y1) / 2, 0));
  const nf = p.fins || 22; for (let i = 0; i < nf; i++) add(new THREE.BoxGeometry(2.6, 17, W - 4), "case", "alloy", T(lerp(-L / 2 + 6, L / 2 - 6, i / (nf - 1)), y1 + 7, 0));
  [1, -1].forEach(a => [1, -1].forEach(b => { add(rbox(13, 18, 13, 3, 1, 1), "case", "alloy", T(a * (L / 2 - 6), y1 + 7, b * (W / 2 - 6))); const v = new THREE.Vector3(a * (L / 2 - 6), y1 + 16, b * (W / 2 - 6)).applyMatrix4(M); bolt(B, v, [-Math.sin(k.ang), Math.cos(k.ang), 0], 4.5, "bolts", false); }));
  // side heat ribs, end plates with screws
  for (let i = 0; i < 4; i++) [1, -1].forEach(s => add(rbox(L - 10, 4, 3, 1.4, .8, 1), "case", "alloy", T(0, lerp(y0 + 8, y1 - 5, i / 3), s * (W / 2 + .8))));
  [1, -1].forEach(s => { add(rbox(5, y1 - y0 + 4, W - 1, 2, 1, 1), "ends", "alloy", T(s * (L / 2 + 1.5), (y0 + y1) / 2, 0)); [[y0 + 5, 1], [y0 + 5, -1], [y1 - 3, 1], [y1 - 3, -1]].forEach(q => { const v = new THREE.Vector3(s * (L / 2 + 4), q[0], q[1] * (W / 2 - 5)).applyMatrix4(M); bolt(B, v, [s * Math.cos(k.ang), s * Math.sin(k.ang), 0], 3.4, "bolts", false); }); });
  // three phase studs with copper lugs at the lower end, two signal plugs and the battery studs at the top
  [-22, 0, 22].forEach(z => { add(rbox(10, 10, 14, 2, 1, 1), "plugs", "plastic", T(L / 2 + 6, y0 + 10, z)); add(cyl(5, 9, .8, 12), "lugs", "copper", mul(T(L / 2 + 13, y0 + 10, z), RZ(PI / 2))); });
  [-34, -10].forEach(z => { add(rbox(16, 14, 20, 2.5, 1.2, 1), "plugs", "plastic", T(-L / 2 - 11, y0 + 10, z)); add(rbox(4, 16, 22, 3, 1, 1), "plugs", "plastic", T(-L / 2 - 14, y0 + 10, z)); });
  [16, 34].forEach(z => { add(cyl(5, 9, .8, 12), "lugs", "copper", mul(T(-L / 2 - 8, y0 + 10, z), RZ(PI / 2))); });
  // side brackets across to the down tubes
  if (La.down) [-L * .3, L * .3].forEach(l => { const q = k.xy(l, y0 + 9), s = near(La.down.pts, q[0], q[1]), zi = s.z - La.hw - 3.4, w = Math.max(3, zi - W / 2 - 1); [1, -1].forEach(sd => { add(rbox(24, 9, 3, 2, .8, 1), "bracket", "powder", T(l, y0 + 9, sd * (W / 2 + 2)));
      add(rbox(24, 3, w, 1, .8, 1), "bracket", "powder", T(l, y0 + 4.6, sd * (W / 2 + w / 2))); B.add(rbox(20, 26, 3, 4, .8, 1), "bracket", "powder", mul(T((s.x + q[0]) / 2, (s.y + q[1]) / 2, sd * (zi - 1.6)), RZ(k.ang)));
      const v = new THREE.Vector3(l, y0 + 9, sd * (W / 2 + 3.4)).applyMatrix4(M); bolt(B, v, [0, 0, sd], 5, "bolts", false); bolt(B, [s.x, s.y, sd * (zi - 3.2)], [0, 0, -sd], 5, "bolts"); }); });
  // moulded splash hood (sold separately): open-ended cover with a vent row
  if (p.hood) { add(rbox(L + 14, 3, W + 9, 4, 1.4, 1), "cover", "plastic", T(0, H / 2 + 3.4, 0)); [1, -1].forEach(s => add(rbox(L + 14, 22, 2.6, 6, 1.2, 1), "cover", "plastic", T(0, H / 2 - 6.6, s * (W / 2 + 4.4)))); for (let i = -3; i <= 3; i++) add(rbox(9, 62, 1.4, 4, .5, 1), "plugs", "black", mul(T(i * 21, H / 2 + 4.9, 0), RX(PI / 2))); }
  return B.group();
}

// way up past the head tube, relative to the top of the head tube
const LOOM_TOP = [[-32, -100, -14], [-42, -62, -24], [-38, -20, -33], [-8, -12, -45], [32, -12, -46], [54, 18, -43], [54, 50, -38], [44, 72, -34]];
/* ================= wiring ================= */
function wiring(ctx, p) {
  const B = new Builder(ctx, "wiring"), geo = ctx.geo, La = layout(geo), b = La.b, k = La.k, P = geo.points, Rm = La.m.R, m = La.m.c, kind = p.sleeve ? "vinyl" : "rubber", dP = p.powerDia || 8.4;
  const v = (M, x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(M).toArray(), bat = (l, u, z) => { const q = b.xy(l, u); return [q[0], q[1], z]; }, con = (l, u, z) => { const q = k.xy(l, u); return [q[0], q[1], z]; };
  const boot = (pts, d, zone) => { if (d < 8 || K.detail < 1) return; [[pts[0], pts[1]], [pts[pts.length - 1], pts[pts.length - 2]]].forEach(([a, c]) => { const l = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]); if (l > 9) B.add(lathe([[d * .5, -1], [d * .66, 0], [d * .66, 9], [d * .5, 13]], 10), zone, "rubber", along(a, [c[0] - a[0], c[1] - a[1], c[2] - a[2]])); }); };
  const run = (pts, d, zone, kd, step) => { boot(pts, d, zone); B.add(cable(pts, d, step), zone, kd || "rubber"); if (p.sleeve && d > 6) braid(pts, d, zone); };
  // braided sleeve: raised helical strands on the bigger runs
  const braid = (pts, d) => { const c = new THREE.CatmullRomCurve3(pts.map(q => K.V3(q)), false, "centripetal"), len = c.getLength(), n = Math.min(60, Math.round(len / 9)), F = c.computeFrenetFrames(n, false); [1, -1].forEach(s => { const q = []; for (let i = 0; i <= n; i++) { const a = s * i * .85, o = c.getPointAt(i / n).clone().addScaledVector(F.normals[i], Math.cos(a) * d * .5).addScaledVector(F.binormals[i], Math.sin(a) * d * .5); q.push(o.toArray()); } B.add(cable(q, 1.3, n * 2, 3), "tracer", "vinyl"); }); };
  const plug = (at, dir, l, w, h) => { const M0 = along(at, dir); B.add(rbox(w, l, h, 2, 1.2, 1), "plugs", "plastic", M0); B.add(rbox(w + 3, 3, h + 3, 2, .8, 1), "plugs", "plastic", mul(M0, T(0, l * .15, 0))); B.add(rbox(w - 3, l + 5, h - 3, 2, .6, 1), "tracer", "rubber", M0); };
  const tie = (at, dir, d) => { const M0 = along(at, dir); B.add(ring(d / 2 + 1.5, d / 2 - .3, 3.2, .4, 14), "clips", "plastic", M0); B.add(rbox(4.6, 4.4, 4.6, .8, .5, 1), "clips", "plastic", mul(M0, T(d / 2 + 2.2, 0, 0))); };
  // clip from a loom point to a tube point
  const clip = (at, dir, d, to) => { const M0 = along(at, dir); B.add(ring(d / 2 + 1.1, d / 2 - .2, 4.4, .5, 14), "clips", "steel", M0); const a = K.V3(at), t = K.V3(to), dv = t.clone().sub(a), l = dv.length(); if (l > 3) { const q = a.clone().add(t).multiplyScalar(.5); B.add(rbox(4.4, l, 1.6, .7, .4, 1), "clips", "steel", along(q.toArray(), dv.toArray())); const n = dv.clone().normalize(); bolt(B, t.clone().addScaledVector(n, -2.4).toArray(), n.clone().negate().toArray(), 4, "bolts", false); } };
  // motor phase leads: out of the terminal box, forward and up to the controller studs
  const bm = mul(T(m[0], m[1], 6), RZ(BOX - PI / 2), T(0, Rm + 5, 0)), y0 = -k.H / 2 + 5, kl = k.L / 2;
  [-16, 0, 16].forEach((z, i) => run([v(bm, -50, 8, z - 6), v(bm, -58, 26, z * 1.05 - 5), con(kl + 40, y0 - 6, z * 1.25), con(kl + 28, y0 + 8, z * 1.35), con(kl + 14, y0 + 10, z * 1.375)], Math.min(dP, 8.6), "phase" + "UVW"[i]));
  // hall sensor lead with its plug, beside the controller
  run([v(bm, -24, 6, 22), v(bm, -42, 14, 31), con(kl + 34, y0 - 14, 38), con(kl - 10, y0 - 13, 40), con(0, y0 - 13, 36), con(-kl + 6, y0 - 12, 10), con(-kl - 20, y0 - 6, -4), con(-kl - 30, y0 + 6, -9), con(-kl - 18, y0 + 10, -10)], 5, "signal"); plug(con(kl - 30, y0 - 13, 40), [Math.cos(k.ang), Math.sin(k.ang), 0], 20, 7, 13);
  // battery to controller: a red and black pair out of the plug on the lid
  const lx = b.L / 2 - 26; plug(bat(lx, b.top + 27, 12), [b.up[0], b.up[1], 0], 20, 20, 28);
  [[6, 16, "power"], [18, 34, "ground"]].forEach(q => run([bat(lx, b.top + 36, q[0]), bat(lx + 5, b.top + 48, q[0]), con(-kl - 22, y0 - 38, lerp(q[0], q[1], .6)), con(-kl - 30, y0 - 4, q[1]), con(-kl - 26, y0 + 8, q[1]), con(-kl - 13, y0 + 10, q[1])], dP, q[2]));
  // main loom: controller plug, up behind the steering head and out to the bars, clear of the key-switch plate
  const H = P.headTop, sx = La.sparAt(H[0] - 78), inz = s => -(s[2] - La.hw - 6);
  const loom = [con(-kl - 20, y0 + 10, -34), con(-kl - 34, y0 + 6, -26), ...(p.loomTop || LOOM_TOP).map(q => [H[0] + q[0], H[1] + q[1], q[2]])]; run(loom, 10.5, "loom", kind);
  const le = loom[loom.length - 1], lf = loom[loom.length - 2]; plug(le, [le[0] - lf[0], le[1] - lf[1], le[2] - lf[2]], 24, 13, 16); [4, 6].forEach(i => { const a = loom[i], c0 = loom[i - 1], d = loom[Math.min(loom.length - 1, i + 1)]; tie(a, [d[0] - c0[0], d[1] - c0[1], d[2] - c0[2]], 10.5); });
  // rear loom along the inside of the left subframe rail to the tail light
  const sub = tubeOf(geo, "subUpper"); const sp = sub ? sub.pts.map(q => q.slice()) : [[430, 582, 60], [40, 702, 42]], r = sub ? sub.dia / 2 : 10;
  const at = (x) => { const n = near(sp, x, 0); let best = null; for (let i = 0; i < sp.length - 1; i++) if ((sp[i][0] - x) * (sp[i + 1][0] - x) <= 0) { const t = (x - sp[i][0]) / (sp[i + 1][0] - sp[i][0]); best = [x, lerp(sp[i][1], sp[i + 1][1], t), lerp(sp[i][2], sp[i + 1][2], t)]; } return best || [n.x, n.y, n.z]; };
  const tl = panelOf(geo, "tail").sidePts, ins = x => { const q = at(x), k0 = smooth(210, 150, x); return [x, lerp(q[1] - r - 5, K.span(tl, x)[0] + (x < 90 ? 1.8 : 9), k0), -lerp(q[2] - r - 2, 24, k0)]; }, tip = P.tailTip, xs = [sp[0][0] - 14, 350, 300, 240, 180, 120, sp[sp.length - 1][0] + 24];
  const sa = [H[0] - 82, H[0] - 138, H[0] - 210, H[0] - 270].map(x => { const s = La.sparAt(x); return [x, s[1] - 2, inz(s)]; });
  const rl = [con(-kl - 32, y0 + 6, -30), con(-kl - 46, y0 - 22, -34), ...sa, [xs[0] + 36, La.sparAt(xs[0] + 40)[1] - 14, -45], ...xs.map(ins), [tip[0] + 170, K.span(tl, tip[0] + 170)[0] + 10, -12], [tip[0] + 74, K.span(tl, tip[0] + 74)[0] + 9, 0]]; run(rl, 6.5, "loom", kind);
  [xs[1], xs[3]].forEach(x => { const q = ins(x), a = at(x); clip(q, [-1, .3, .04], 6.5, [x, a[1] - r * .7, -(a[2] - r * .7)]); });
  [1, 3].forEach(i => { const q = sa[i], s = La.sparAt(q[0]); clip(q, [-1, -.6, 0], 6.5, [q[0] - 8, s[1] - 2, -(s[2] - La.hw - 2)]); });
  // charge lead from the port on the head plate back to the pack
  const c = La.port; run([[c[0], c[1], c[2] - 32], [c[0] - 14, c[1] - 8, 12], [c[0] - 34, c[1] - 34, 14], [c[0] - 64, c[1] - 50, 30], bat(lx - 22, b.top + 22, 40), bat(lx - 26, b.top + 4, 40)], 6, "charge");
  return B.group();
}

/* ================= charge port ================= */
function port(ctx, p, M0) {
  const B = new Builder(ctx, "chargePort"), M = M0 || along(layout(ctx.geo).port, [.424, .2026, 1]); // local +Y points out of the right side
  const add = (g, z, k, m) => B.add(g, z, k, m ? mul(M, m) : M);
  if (p.style === "round") add(lathe([[0, -1], [22, -1], [22, 1], [20.5, 2.2], [0, 2.2]], 32), "plate", "plastic"); else add(rbox(42, 42, 2.4, 5, .8, 1), "plate", "plastic", mul(T(0, .2, 0), RX(PI / 2))); if (p.style !== "round") [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(q => { const v = new THREE.Vector3(q[0] * 16, 1.4, q[1] * 16).applyMatrix4(M); bolt(B, v, new THREE.Vector3(0, 1, 0).transformDirection(M), 3.4, "bolts", false); });
  add(lathe([[12, -28], [12, 0], [16.5, 1], [16.5, 2.8], [15.6, 3.6], [13.2, 3.6], [12.6, 5], [10.6, 5], [10.4, -8], [0, -8]], 32), "housing", "plastic");
  add(ring(15.5, 11.8, 4, .5, 6), "nut", "alloy", T(0, -8, 0));
  add(cyl(8, 8, 1, 18), "housing", "plastic", T(0, -33, 0));
  [0, 1, 2].forEach(i => { const a = i / 3 * 2 * PI + .5; add(cyl(1.7, 9, .5, 10), "pins", "copper", T(5 * Math.cos(a), -4, 5 * Math.sin(a))); }); add(rbox(4, 5, 3, .5, .4, 1), "housing", "plastic", T(9.6, 0, 0));
  // rubber cap on a strap, shut or hanging open
  const cap = lathe([[0, -3], [10, -3], [10, 0], [14.6, 0], [15.4, 1], [15.4, 5.2], [13.5, 7], [0, 7]], 32), hinge = T(0, 5.2, 17.5);
  const C = p.open ? mul(hinge, RX(2.5), T(0, 0, -17.5)) : T(0, 5.2, 0); add(cap, "cap", "rubber", C); add(rbox(13, 3, 8, 1.6, .8, 1), "cap", "rubber", mul(C, T(0, 4, -18)));
  for (let i = -2; i <= 2; i++) add(rbox(1.6, 1.6, 17, .6, .4, 1), "cap", "rubber", mul(C, T(i * 4, 7, 0)));
  add(cable(p.open ? [[0, 3, 15], [0, 9, 18], [0, 8, 22]] : [[0, 9, 13], [0, 9.4, 18.6], [0, 3, 19.5]], 4.4, 8), "cap", "rubber"); 
  return B.group();
}

const gen = {};
const sgn = v => v < 0 ? -1 : 1;
const axisM = (c, z, dir) => mul(T(c[0], c[1], z), RX(dir > 0 ? PI / 2 : -PI / 2)); // local +Y = out of the bike on that side
// nearest points of the frame to a centre, spread round it: [{x, y, z, r, a}]
function frameSpots(geo, c, rMin, rMax, n, arm) {
  const L = []; (arm ? geo.swingarmTubes || [] : K.allTubes(geo)).forEach(t => { if (/^cross|bridge|pivotTube|headTube/i.test(t.name) || Math.abs(t.pts[0][2]) < 20) return; const h = K.tubeHalf(t); for (let i = 0; i < t.pts.length - 1; i++) for (let k = 0; k <= 8; k++) { const p = t.pts[i], q = t.pts[i + 1], x = lerp(p[0], q[0], k / 8), y = lerp(p[1], q[1], k / 8), z = Math.abs(lerp(p[2], q[2], k / 8)), d = Math.hypot(x - c[0], y - c[1]); if (d >= rMin && d <= rMax) L.push({ x, y, z, zi: z - h[1], d, a: Math.atan2(y - c[1], x - c[0]) }); } });
  L.sort((a, b) => a.d - b.d); const O = []; for (const s of L) { if (O.length >= n) break; if (O.every(o => Math.abs(Math.atan2(Math.sin(o.a - s.a), Math.cos(o.a - s.a))) > 1.05)) O.push(s); } return O;
}
gen.motor = function (ctx, p) {
  const B = new Builder(ctx, "motor"), geo = ctx.geo, S = geo.sizes, c = geo.points.motorCentre, ds = geo.points.driveSprocket || [c[0], c[1], -60], out = sgn(ds[2]), R = (p.dia || S.motorDia || 150) / 2, off = Math.hypot(ds[0] - c[0], ds[1] - c[1]), gb = p.gearbox == null ? off > 20 : p.gearbox;
  const W = p.w || S.motorW || 110, faceOut = Math.min(W / 2, Math.abs(ds[2]) - (gb ? 24 : 13)), zA = -W / 2, zB = faceOut, w = zB - zA, zc = out * (zA + zB) / 2, half = w / 2, M = mul(T(c[0], c[1], zc), RX(PI / 2)), rib = K.sg(p.finCount || 38, 18);
  const spin = new Builder(ctx, "motorSpin"); let ears = half - 9;
  if (p.type === "outrunner") { // flat can that turns, fixed stator plate on the output side
    const st = mul(T(c[0], c[1], 0), RX(out * PI / 2)), y1 = (zB) , y0 = zA; ears = Math.abs(zB) - 5;
    B.add(lathe([[0, y1 - 12], [R * .96, y1 - 12], [R, y1 - 10], [R, y1 - 1.5], [R * .97, y1], [R * .4, y1], [R * .34, y1 + 3], [0, y1 + 3]], 48), "caps", "alloy", st);
    spin.add(lathe([[0, y0], [R * .3, y0], [R * .34, y0 + 4], [R * .82, y0 + 4], [R * .95, y0 + 10], [R * .97, y0 + 14], [R * .97, y1 - 15], [R * .9, y1 - 15]], 48), "case", "alloy", st);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; spin.add(rbox(R * .3, 13, 3.4, 5, 1, 1), "vent", "black", mul(st, RY(a), T(R * .58, y0 + 3.2, 0), RX(PI / 2))); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; bolt(spin, new THREE.Vector3(R * .22 * Math.cos(a), y0, R * .22 * Math.sin(a)).applyMatrix4(st), [0, 0, -out], 4, "bolts", false); }
  } else {
    const cap = Math.min(14, w * .16), core = R - (p.fins === "none" ? 1.5 : R * .1), h2 = half - cap;
    B.add(lathe([[core - 4, -h2], [core, -h2 + 1.5], [core, h2 - 1.5], [core - 4, h2]], 48), "case", "alloy", M);
    if (p.fins === "ring") { const n = Math.max(4, Math.round(h2 * 2 / 8)); for (let i = 0; i < n; i++) B.add(lathe([[core - 2, -1.3], [R, -1], [R, 1], [core - 2, 1.3]], 48), "case", "alloy", mul(M, T(0, lerp(-h2 + 5, h2 - 5, i / (n - 1)), 0))); }
    else if (p.fins !== "none") { const fin = new THREE.BoxGeometry(R - core + 3, 2 * h2 - 4, 2.5); for (let i = 0; i < rib; i++) B.add(fin, "case", "alloy", mul(T(c[0], c[1], zc), RZ(i / rib * 2 * PI), T((R + core - 3) / 2, 0, 0), RX(PI / 2))); }
    [1, -1].forEach(s => { const o = s * out > 0, m = mul(T(c[0], c[1], zc + s * h2), RX(s * PI / 2)), hub = o ? R * .5 : R * .36;
      const rings = p.cap === "rings" ? [[R * .84, cap - 3], [R * .8, cap - 5], [R * .62, cap - 5], [R * .58, cap - 2.5], [R * .5, cap - 2.5], [R * .46, cap - 5]] : [[R * .86, cap - 3], [R * .78, cap - 6]];
      B.add(lathe([[core - 6, 0], [R - .6, 0], [R, 1.5], [R, cap * .5], [R - 4, cap - 3], ...rings, [hub, cap - 6], [hub - 2, cap], [0, cap]], 48), "caps", "alloy", m);
      if (!p.cap || p.cap === "ribs") for (let i = 0; i < 10; i++) B.add(rbox(R * .8 - hub, 5, 4.5, 1.2, 1, 1), "caps", "alloy", mul(m, RY((i + .5) / 10 * 2 * PI), T((R * .8 + hub) / 2, cap - 5, 0), RX(PI / 2)));
      for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI; bolt(B, [c[0] + R * .9 * Math.cos(a), c[1] + R * .9 * Math.sin(a), zc + s * (h2 + cap - 3.4)], [0, 0, s], 5.5, "bolts"); } });
  }
  if (gb) { // case that carries the drive from the motor to the output sprocket
    const r2 = p.gearR || Math.max(26, R * .42), r1 = R * .82, a = Math.atan2(ds[1] - c[1], ds[0] - c[0]), k = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / off))), sh = new THREE.Shape(); sh.absarc(0, 0, r1, k, 2 * PI - k, false); sh.absarc(off, 0, r2, -k, k, false); sh.closePath();
    const z0 = zB - 3, z1 = Math.abs(ds[2]) - 11, th = Math.max(8, z1 - z0), mm = mul(T(c[0], c[1], out * (z0 + th / 2)), RZ(a)); B.add(ext(sh, th, 3, 2, 14), "caps", "alloy", mm);
    const pl = (n, f) => { for (let i = 0; i < n; i++) f(i / n); }; pl(7, t => { const q = k + t * (2 * PI - 2 * k) + .2, x = (r1 - 7) * Math.cos(q), y = (r1 - 7) * Math.sin(q), v = new THREE.Vector3(x, y, out * th / 2).applyMatrix4(mm); bolt(B, v, [0, 0, out], 5, "bolts", false); }); pl(3, t => { const q = -k + t * 2 * k + .3, v = new THREE.Vector3(off + (r2 - 6) * Math.cos(q), (r2 - 6) * Math.sin(q), out * th / 2).applyMatrix4(mm); bolt(B, v, [0, 0, out], 5, "bolts", false); });
    B.add(ring(r2 * .62, r2 * .4, 4, 1, 24), "caps", "alloy", axisM(ds, out * (z0 + th + 1), out)); }
  // mounting ears to the nearest rails
  const spots = p.mounts === 0 ? [] : frameSpots(geo, c, R + 6, R * (p.reach || 2.1), p.mounts || 3, p.on === "swingarm"); (spots.length || p.mounts === 0 || p.on ? spots : frameSpots(geo, c, R * .3, R * 2.1, 2, true)).forEach(s => {
    const d = s.d, r0 = Math.min(d - 14, R * .8), w0 = Math.min(24, R * .3), r1 = 12, sh = new THREE.Shape(); if (d < R * .9) return; sh.moveTo(r0, -w0); sh.lineTo(d - 2, -r1); sh.absarc(d, 0, r1, -PI / 2, PI / 2, false); sh.lineTo(r0, w0); sh.closePath();
    [1, -1].forEach(q => { const zb = q * out > 0 ? zB : -zA, z = Math.min(zb - 9, s.zi - 5); if (z < 12) return; B.add(ext(sh, 6, 1, 1), "caps", "alloy", mul(T(c[0], c[1], q * z), RZ(s.a))); const len = s.zi - z - 3; if (len > 1) B.add(cyl(9.5, len, .8, 16), "bolts", "steel", mul(T(s.x, s.y, q * (z + 3 + len / 2)), RX(PI / 2))); bolt(B, [s.x, s.y, q * (z - 3)], [0, 0, -q], 8, "bolts"); }); });
  // lead box with three glands
  const bx = (p.box == null ? bestBox(geo, c, R) : p.box * PI / 180), bm = mul(T(c[0], c[1], zc), RZ(bx - PI / 2), T(0, R + 3, 0)), bw = Math.min(50, half * 1.5); B.add(rbox(46, 22, bw, 5, 2.2), "case", "alloy", bm); B.add(rbox(49, 4, bw + 3, 5, 1.1, 1), "caps", "alloy", mul(bm, T(0, 12, 0)));
  [-1, 0, 1].forEach((i, n) => { const v = (x, y) => new THREE.Vector3(x, y, i * bw * .3).applyMatrix4(bm).toArray(); B.add(lathe([[7, 0], [7, 6], [5.6, 8], [5.6, 11], [4.4, 12]], 10), "leads", "rubber", mul(bm, T(-23, 0, i * bw * .3), RZ(PI / 2))); B.add(cable([v(-32, 0), v(-42, 3), v(-48, 12)], 8, 6), "phase" + "UVW"[n], "rubber"); });
  const g = B.group(); if (p.type === "outrunner") spin.group().children.slice().forEach(q => { q.userData.spinAxis = { point: c, ratio: 0 }; g.add(q); }); return g;
};
// side of the motor with most room for the lead box, preferring towards the controller
function bestBox(geo, c, R) { const k = geo.points.controllerCentre || geo.points.batteryCentre || [c[0], c[1] + 100, 0], pref = Math.atan2(k[1] - c[1], k[0] - c[0]); let best = pref, sc = -1e9; for (let i = 0; i < 24; i++) { const a = pref + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * PI / 12, x = c[0] + (R + 16) * Math.cos(a), y = c[1] + (R + 16) * Math.sin(a); let room = 60; K.allTubes(geo).forEach(t => { if (Math.abs(t.pts[0][2]) < 60 || /^cross/i.test(t.name)) room = Math.min(room, near(t.pts, x, y).d - t.dia / 2); }); (geo.bodyPanels || []).forEach(b => { if (b.slot === "battery" && K.inPoly(b.sidePts, x, y)) room = -20; }); const s = Math.min(room, 34) - Math.ceil(i / 2) * 1.6; if (s > sc) { sc = s; best = a; } } return best; }

gen.hub = function (ctx, p) {
  const geo = ctx.geo, S = geo.sizes, F = p.wheel === "front", c = F ? geo.points.frontAxle : geo.points.rearAxle, rim = (F ? S.frontRimInnerDia : S.rearRimInnerDia) || 300, half = (F ? S.frontAxleHalfLen : S.rearAxleHalfLen) || 100, tw = (F ? S.frontTireW : S.rearTireW) || 80, R = (p.dia || S.hubMotorDia || Math.min(rim * .72, 260)) / 2, W = p.w || S.hubMotorW || Math.min(tw * .9, half * 1.1), side = p.side || 1;
  const B = new Builder(ctx, "motorHub"), D = new Builder(ctx, "motorHubFixed"), m = mul(T(c[0], c[1], 0), RX(PI / 2)), h = W / 2;
  B.add(lathe([[R - 6, -h + 4], [R - 2, -h + 5], [R - 2, -h + 10], [R, -h + 11], [R, h - 11], [R - 2, h - 10], [R - 2, h - 5], [R - 6, h - 4]], 64), "case", "alloy", m);
  [1, -1].forEach(s => { const M = mul(T(c[0], c[1], s * h), RX(s * PI / 2)); B.add(lathe([[R + 9, -9.6], [R + 9, -6.4], [R - 1, -6]], 64), "case", "alloy", M); B.add(lathe([[R - 1, -9.8], [R + 9, -9.6]], 64), "case", "alloy", M); // spoke flange
    B.add(lathe([[R - 2, -6], [R - 5, -2.6], [R * .8, -.6], [R * .42, 1.6], [R * .36, 6], [R * .22, 7], [R * .2, 9], [0, 9]], 56), "caps", "alloy", M);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; bolt(B, [c[0] + R * .9 * Math.cos(a), c[1] + R * .9 * Math.sin(a), s * (h - 1.4)], [0, 0, s], 5, "bolts", false); }
    const nh = K.sg(p.holes || 18, 9); for (let i = 0; i < nh; i++) { const a = (i + .25 + (s > 0 ? .5 : 0)) / nh * 2 * PI; B.add(cyl(1.9, 3.8, 0, 6), "vent", "black", mul(T(c[0] + (R + 5) * Math.cos(a), c[1] + (R + 5) * Math.sin(a), s * (h - 8)), RX(PI / 2))); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; B.add(rbox(R * .3, 4, 3, 1, .8, 1), "caps", "alloy", mul(M, RY(a), T(R * .62, .8, 0), RX(PI / 2))); }
    D.add(cyl(8, half - h - 6, .8, 16), "shaft", "steel", mul(T(c[0], c[1], s * (h + 8 + (half - h - 6) / 2)), RX(PI / 2))); });
  D.add(cable([[c[0], c[1] + 2, side * (half - 10)], [c[0] + 8, c[1] + 6, side * (half + 8)], [c[0] + 34, c[1] + 12, side * (half + 8)], [c[0] + 70, c[1] + 22, side * (half - 2)]], 9, 20), "leads", "rubber");
  const g = B.group(); g.children.forEach(q => { q.userData.spin = F ? "front" : "rear"; }); D.group().children.slice().forEach(q => { q.userData.spin = false; g.add(q); }); return g;
};
gen.cap = function (ctx, p) {
  const B = new Builder(ctx, "motorCover"), S = ctx.geo.sizes, c = p.at || ctx.geo.points.motorCentre, R = (p.dia || (S.motorDia || 150) * 1.02) / 2, z = p.z || (S.motorW || 110) / 2 + 3, d = p.depth || 16;
  (p.side === 0 ? [1, -1] : [p.side || -sgn((ctx.geo.points.driveSprocket || [0, 0, -1])[2])]).forEach(s => { const M = axisM(c, s * z, s), pr = [[R - 3, -d * .8], [R, -d * .8], [R, d * .35], [R - 3, d * .62]]; const n = p.rings == null ? 3 : p.rings; for (let i = 0; i < n; i++) { const r = lerp(R * .84, R * .4, i / n); pr.push([r, d * .7], [r - 2, d * .5], [r - R * .08, d * .5], [r - R * .1, d * .7]); } pr.push([R * .26, d * .78], [R * .22, d], [0, d]);
    B.add(lathe(pr, 56), "cover", p.kind || "alloy", M); for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * 2 * PI; bolt(B, [c[0] + R * .92 * Math.cos(a), c[1] + R * .92 * Math.sin(a), s * (z + d * .55)], [0, 0, s], 5, "bolts", false); } });
  return B.group();
};
gen.output = function (ctx, p) {
  const B = new Builder(ctx, "primaryDrive"), d = ctx.geo.points.driveSprocket, s = sgn(d[2]), z = Math.abs(d[2]), r = (p.dia || 24) / 2;
  B.add(cyl(r, 20, 1, 24), "shaft", "steel", axisM(d, s * (z - 1), s)); for (let i = 0; i < 12; i++) B.add(new THREE.BoxGeometry(2.6, 18, 2.4), "shaft", "steel", mul(axisM(d, s * (z - 1), s), RY(i / 12 * 2 * PI), T(r + .4, 0, 0)));
  B.add(ring(r + 6, r + .4, 4, .8, 28), "carrier", "alloy", axisM(d, s * (z - 7), s)); const lp = new THREE.Shape(); for (let i = 0; i <= 30; i++) { const a = i / 30 * 2 * PI, q = r + 3.5 + 2 * Math.cos(3 * a); i ? lp.lineTo(q * Math.cos(a), q * Math.sin(a)) : lp.moveTo(q, 0); } B.add(ext(lp, 2.4, .5, 1), "carrier", "alloy", T(d[0], d[1], s * (z + 5))); bolt(B, [d[0], d[1], s * (z + 6)], [0, 0, s], 7, "bolts");
  const g = B.group(); g.children.forEach(q => { q.userData.spin = "drive"; }); return g;
};
gen.belt = function (ctx, p) {
  const B = new Builder(ctx, "primaryDrive"), P = ctx.geo.points, a = p.from || P.motorCentre, b = p.to || P.driveSprocket, s = p.z ? sgn(p.z) : -sgn(b[2]), z = Math.abs(p.z || ctx.geo.sizes.primaryZ || (ctx.geo.sizes.motorW || 110) / 2 + 14), t = p.teeth || [20, 48], pit = p.pitch || 8, w = p.w || 18, r1 = t[0] * pit / 2 / PI, r2 = t[1] * pit / 2 / PI, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, an = Math.atan2(dy, dx);
  [[a, r1, t[0]], [b, r2, t[1]]].forEach(([c, r, n]) => { const M = axisM(c, s * z, s); B.add(lathe([[r * .55, -w / 2 + 3], [r - 5, -w / 2 + 1], [r - 1.6, -w / 2], [r - 1.6, w / 2], [r - 5, w / 2 - 1], [r * .55, w / 2 - 3], [r * .4, w / 2], [0, w / 2]], 40), "carrier", "alloy", M); B.add(lathe([[r - 7, w / 2 - .6], [r + 4.4, w / 2 - .4], [r + 4.4, w / 2 + 1.8], [r - 7, w / 2 + 1.8]], 40), "carrier", "alloy", M); const q = K.sg(n, 10); for (let i = 0; i < q; i++) B.add(new THREE.BoxGeometry(2.4, w, Math.min(4, pit * .45)), "carrier", "alloy", mul(M, RY(i / q * 2 * PI), T(r - 1, 0, 0))); bolt(B, [c[0], c[1], s * (z + w / 2)], [0, 0, s], 8, "bolts"); });
  const k = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / L))), O = new THREE.Shape(), rr = 1.2; O.absarc(0, 0, r1 + 3.2, k, 2 * PI - k, false); O.absarc(L, 0, r2 + 3.2, -k, k, false); O.closePath(); const I = new THREE.Path(); I.absarc(0, 0, r1 + rr, k, 2 * PI - k, false); I.absarc(L, 0, r2 + rr, -k, k, false); I.closePath(); O.holes.push(I); B.add(ext(O, w - 3, .3, 1, 20), "belt", "rubber", mul(T(a[0], a[1], s * z), RZ(an)));
  if (p.cover) { const C = new THREE.Shape(); C.absarc(0, 0, r1 + 11, k, 2 * PI - k, false); C.absarc(L, 0, r2 + 11, -k, k, false); C.closePath(); B.add(ext(C, 5, 2, 2, 18), "cover", "plastic", mul(T(a[0], a[1], s * (z + w / 2 + 14)), RZ(an))); }
  return B.group();
};

/* ---------- battery ---------- */
function batteryOutline(geo, p) {
  const L = (geo.bodyPanels || []).filter(b => b.slot === "battery" && !(p.skip || []).includes(b.name)), S = geo.sizes; let o = L[0], pts, hw;
  if (o) { pts = K.ccw(o.sidePts); hw = o.zOuter; } else { const c = geo.points.batteryCentre, b = S.batteryBox || [250, 250, 130], a = (p.tilt || 0) * PI / 180; pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(q => { const x = q[0] * b[0] / 2, y = q[1] * b[1] / 2; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; }); hw = b[2] / 2; }
  hw = (p.w || 2 * hw) / 2; if (p.inset) pts = K.inset(pts, p.inset);
  if (p.fit !== false) { // keep clear of the rails: narrower where they pass outside, trimmed where they would cut in
    const cut = []; let room = 1e9; K.allTubes(geo).forEach(t => { const h = K.tubeHalf(t); const hits = t.pts.some((q, i) => i < t.pts.length - 1 && [0, .25, .5, .75, 1].some(k => K.inPoly(pts, lerp(q[0], t.pts[i + 1][0], k), lerp(q[1], t.pts[i + 1][1], k)))); if (!hits) return; const zi = Math.min(...t.pts.filter(q => K.inPoly(pts, q[0], q[1]) || K.edgeDist(pts, q[0], q[1]) < 60).map(q => Math.abs(q[2]))) - h[1]; if (/^cross/i.test(t.name) || zi < 20) cut.push({ pts: t.pts, r: h[0] }); else if (isFinite(zi)) room = Math.min(room, zi - 3); }); hw = Math.min(hw, Math.max(30, room)); if (cut.length) pts = K.avoid(pts, cut, 3); }
  // longest edge that faces up
  let best = null; const q = K.ccw(L[0] ? L[0].sidePts : pts); for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ny = -(b[0] - a[0]) / l; if (ny > .55 && (!best || l > best.l)) best = { a: b, b: a, l }; }
  return { pts, hw, top: best, extra: L.slice(1), raw: q };
}
window.BikePower.batteryOutline = batteryOutline;
gen.battery = function (ctx, p) {
  const B = new Builder(ctx, "battery"), O = batteryOutline(ctx.geo, p), W = O.hw * 2, pts = K.resample(K.fillet(O.pts, 12, 3), DETAIL(9)), kind = p.kind || "plastic", g = p.groove || "ribs";
  B.add(ext(poly(pts), W, 5, 3), "case", kind);
  const f = K.inset(O.pts, 16), xs = f.map(q => q[0]), ys = f.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), t = O.top, a = t ? Math.atan2(t.b[1] - t.a[1], t.b[0] - t.a[0]) : 0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, D = Math.hypot(x1 - x0, y1 - y0);
  if (g === "frame") { const inn = K.inset(O.pts, 24); B.both(ext(poly(f, [inn.slice().reverse()]), 4, 1.2, 1), "ends", kind, T(0, 0, O.hw - .4)); }
  if (g === "ribs" || g === "upright" || g === "frame") { const an = g === "upright" ? a + PI / 2 : a, box = g === "frame" ? K.inset(O.pts, 31) : f, u = box.map(q => -q[0] * Math.sin(an) + q[1] * Math.cos(an)); pads(B, box, an, p.grooves || (g === "frame" ? 4 : Math.max(3, Math.min(7, Math.round((Math.max(...u) - Math.min(...u)) / 34)))), 6, O.hw, 2, "case", kind); }
  // corner screws
  corners(O.raw, p.bolts == null ? 5 : p.bolts, 12).forEach(q => [1, -1].forEach(s => bolt(B, [q[0], q[1], s * (O.hw - .2)], [0, 0, s], 4.5, "bolts", false)));
  O.extra.forEach(b => { const hz = Math.max(b.zOuter, O.hw + 1.2), win = /window|pocket/i.test(b.name); if (b.zInner <= 1 && !win) B.add(ext(poly(K.resample(K.fillet(K.ccw(b.sidePts), 7, 3), DETAIL(9))), hz * 2, 3.5, 2), "ends", kind); else windowOn(B, b, hz - 1, p); });
  if (t && t.l > 50) { const M = mul(T((t.a[0] + t.b[0]) / 2, (t.a[1] + t.b[1]) / 2, 0), RZ(a)), lid = O.extra.some(b => b.zInner <= 1 && !/window|pocket/i.test(b.name)) ? 6 : 0, hl = Math.min(t.l * .3, 60), up = 24; const add = (q, z, k, m) => B.add(q, z, k, mul(M, m));
    if (p.handle !== false) { const hz = 0; [1, -1].forEach(s => add(rbox(16, 13, 26, 4, 1.6, 1), "handle", "plastic", T(s * hl, lid + 4, hz))); add(cable([[-hl, lid + 7, hz], [-hl * .84, lid + up - 4, hz], [-hl * .5, lid + up, hz], [hl * .5, lid + up, hz], [hl * .84, lid + up - 4, hz], [hl, lid + 7, hz]], 10, 30, 8), "handle", "rubber"); add(cyl(8.4, hl * 1.1, 1.6, 14), "handle", "rubber", mul(T(0, lid + up, hz), RZ(PI / 2))); }
    if (p.plug !== false) { const x = t.l / 2 - 26; add(rbox(26, 10, 34, 3, 1.4, 1), "ends", "plastic", T(x, lid + 4, Math.min(16, O.hw - 22))); add(rbox(18, 12, 24, 2.5, 1.2, 1), "plug", "plastic", T(x, lid + 12, Math.min(16, O.hw - 22))); } }
  return B.group();
};
const DETAIL = v => v / Math.min(1, Math.max(.5, K.detail));
function clip2(sub, con) { const q = clip(sub, con); return q.length > 2 && Math.abs(K.area(q)) > 20 ? q : null; }
const clip = K.clip;
// n well-spread corners of an outline, pulled in by d
function corners(p, n, d) { const q = K.inset(p, d), O = []; if (!n) return O; const cx = q.reduce((s, a) => s + a[0], 0) / q.length, cy = q.reduce((s, a) => s + a[1], 0) / q.length; const far = (a, L) => Math.min(...L.map(b => Math.hypot(a[0] - b[0], a[1] - b[1]))); let L = [[cx, cy]]; for (let i = 0; i < n; i++) { let b = null, bd = 0; q.forEach(a => { if (!K.inPoly(p, a[0], a[1]) || K.edgeDist(p, a[0], a[1]) < d * .8) return; const e = far(a, L); if (e > bd) { bd = e; b = a; } }); if (!b || bd < 28) break; O.push(b); L = i ? L.concat([b]) : [b]; } return O; }
// dark window with a raised rim and slats
function windowOn(B, b, z, p) { const W = K.resample(K.fillet(K.ccw(b.sidePts), 6, 2), DETAIL(8)), out = K.inset(b.sidePts, -4), s = poly(out, [W.slice().reverse()]); B.both(ext(s, 5, 1, 1), "trim", "plastic", T(0, 0, z + 2)); B.both(ext(poly(W), 1.2, 0, 1), "vent", "black", T(0, 0, z + 1)); const y0 = Math.min(...W.map(q => q[1])), y1 = Math.max(...W.map(q => q[1])), n = p.slats == null ? 4 : p.slats; for (let i = 0; i < n; i++) { const y = lerp(y0, y1, (i + .8) / (n + .6)), m = W.reduce((t, q) => t + q[0], 0) / W.length, q = clip2(W, [[m - 400, y - 3 + 200], [m + 400, y - 3 - 200], [m + 400, y + 4 - 200], [m - 400, y + 4 + 200]]); if (q) B.both(ext(poly(q), 2.6, .5, 1), "slats", "plastic", T(0, 0, z + 3)); } }
window.BikePower.parts = { corners, windowOn, clip2, DETAIL };
gen.cradle = function (ctx, p) {
  const B = new Builder(ctx, "batteryTray"), O = batteryOutline(ctx.geo, p), q = O.raw; let bot = null; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ny = -(b[0] - a[0]) / l; if (ny < -.55 && (!bot || l > bot.l)) bot = { a, b, l }; }
  if (bot) { const M = mul(T((bot.a[0] + bot.b[0]) / 2, (bot.a[1] + bot.b[1]) / 2, 0), RZ(Math.atan2(bot.b[1] - bot.a[1], bot.b[0] - bot.a[0]))); B.add(rbox(bot.l * .92, 3, O.hw * 2 - 4, 1.2, .8, 1), "tray", "powder", mul(M, T(0, -3, 0))); [1, -1].forEach(s => { B.add(rbox(bot.l * .8, 16, 2.6, 2, .7, 1), "tray", "powder", mul(M, T(0, 4, s * (O.hw + 1.8)))); B.add(rbox(bot.l * .7, 2, 12, .8, .6, 1), "pads", "rubber", mul(M, T(0, -.6, s * (O.hw - 14)))); [-.3, .3].forEach(k => { const v = new THREE.Vector3(k * bot.l, 5, s * (O.hw + 3)).applyMatrix4(M); bolt(B, v, [0, 0, s], 5, "bolts"); }); }); }
  return B.group();
};

/* ---------- controller ---------- */
function pose(geo, p) {
  const S = geo.sizes, c = geo.points.controllerCentre, b = S.controllerBox || [150, 60, 90], long = p.long || Math.max(b[0], b[1]), thick = p.thick || Math.min(b[0], b[1]);
  const T0 = K.allTubes(geo).filter(t => !/^cross/i.test(t.name) && (Math.abs(t.pts[0][2]) > 25 || Math.abs(t.pts[t.pts.length - 1][2]) > 25)).map(t => ({ t, n: near(t.pts, c[0], c[1]) })).filter(q => q.n.z > 20).sort((a, d) => a.n.d - d.n.d)[0];
  let slope = null; if (T0) { const a = near(T0.t.pts, c[0], c[1] - 40), d = near(T0.t.pts, c[0], c[1] + 40); if (Math.abs(d.y - a.y) > 25) slope = Math.atan2(d.y - a.y, d.x - a.x); }
  const face = p.face || (b[1] > b[0] * 1.3 || (T0 && T0.n.d < 26 && slope && slope > .9) ? "forward" : "up"); // tall box, or one that sits between two steep tubes
  let ang = p.tilt != null ? p.tilt * PI / 180 : face === "forward" && slope != null && T0.n.d < 90 ? slope - PI / 2 : 0; if (Math.abs(ang) > 1) ang = 0;
  const rot = face === "forward" ? ang - PI / 2 : face === "down" ? ang + PI : ang, k = { c, ang: rot, L: long, H: thick, W: p.wide || b[2] || 90, face, T0 };
  k.xy = (l, u) => [c[0] + l * Math.cos(rot) - u * Math.sin(rot), c[1] + l * Math.sin(rot) + u * Math.cos(rot)]; k.M = mul(T(c[0], c[1], 0), RZ(rot)); if (face === "side") k.M = mul(k.M, RX(PI / 2)); return k;
}
gen.controller = function (ctx, p) {
  const k = pose(ctx.geo, p), T0 = k.T0;
  const free = T0 && T0.n.d < 110 && T0.n.z - K.tubeHalf(T0.t)[1] > k.W / 2 + 4 ? T0.t : null;
  return controller(ctx, p, { k, hw: free ? K.tubeHalf(free)[1] : 0, down: free });
};

/* ---------- wiring along the frame ---------- */
function tubeGraph(geo, side) {
  const N = [], E = [], link = (a, b) => { const d = Math.hypot(N[a].x - N[b].x, N[a].y - N[b].y, N[a].z - N[b].z); E[a].push([b, d]); E[b].push([a, d]); };
  K.allTubes(geo).forEach((t, ti) => { if (/^cross|headTube|brace|bridge|gusset/i.test(t.name)) return; const h = K.tubeHalf(t); let prev = -1; const s = t.mirror === false && t.pts.some(q => q[2] < 0) && t.pts.some(q => q[2] > 0) ? 0 : 1; if (!s) return;
    for (let i = 0; i < t.pts.length - 1; i++) { const a = t.pts[i], b = t.pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 45)); for (let k = i ? 1 : 0; k <= n; k++) { const f = k / n, z = Math.abs(lerp(a[2], b[2], f)), zz = z - h[1] - 6, low = zz < 8; N.push({ x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f) - (low ? h[0] + 6 : 0), z: side * (low ? Math.max(0, Math.min(12, z)) : zz), tz: side * z, ti, r: h[1] }); E.push([]); if (prev >= 0) link(prev, N.length - 1); prev = N.length - 1; } } });
  for (let i = 0; i < N.length; i++) { const c = []; for (let j = 0; j < N.length; j++) if (N[j].ti !== N[i].ti) { const d = Math.hypot(N[i].x - N[j].x, N[i].y - N[j].y, N[i].z - N[j].z); if (d < 75) c.push([d, j]); } c.sort((a, b) => a[0] - b[0]); c.slice(0, 2).forEach(q => link(i, q[1])); }
  const nearest = p => { let b = 0, bd = 1e9; N.forEach((n, i) => { const d = Math.hypot(n.x - p[0], n.y - p[1], (n.z - p[2]) * .3); if (d < bd) { bd = d; b = i; } }); return b; };
  return { N, path(p, q) { if (!N.length) return []; const s = nearest(p), e = nearest(q), D = N.map(() => 1e9), P = [], open = new Set([s]); D[s] = 0; while (open.size) { let u = -1; open.forEach(i => { if (u < 0 || D[i] < D[u]) u = i; }); open.delete(u); if (u === e) break; E[u].forEach(([v, d]) => { if (D[u] + d < D[v]) { D[v] = D[u] + d; P[v] = u; open.add(v); } }); } if (D[e] > 1e8) return []; const O = []; for (let u = e; u != null; u = P[u]) { O.unshift(N[u]); if (u === s) break; } return O; } };
}
gen.wiring = function (ctx, p) {
  const B = new Builder(ctx, "wiring"), geo = ctx.geo, P = geo.points, S = geo.sizes, side = p.side || -1, keep = p.keep || ["phase", "power", "loom", "tail", "charge"], G = tubeGraph(geo, side), mc = P.motorCentre, R = (S.motorDia || 150) / 2, cc = P.controllerCentre, bO = batteryOutline(geo, {}), kind = p.sleeve ? "vinyl" : "rubber", col = z => p.orange && /phase|power|ground/.test(z) ? "power" : z;
  const simplify = L => L.filter((n, i) => i === 0 || i === L.length - 1 || i % 2 === 0).map(n => [n.x, n.y, n.z]);
  const run = (pts, d, zone) => { const O = [pts[0]]; pts.slice(1).forEach((q, i) => { if (i === pts.length - 2 || Math.hypot(q[0] - O[O.length - 1][0], q[1] - O[O.length - 1][1], q[2] - O[O.length - 1][2]) > 14) O.push(q); }); if (O.length > 1) B.add(cable(O, d), col(zone), kind); };
  const clips = (L, d, step) => { for (let i = step >> 1; i < L.length; i += step) { const n = L[i], a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], M = along([n.x, n.y, n.z], [b.x - a.x || 1, b.y - a.y, b.z - a.z]); B.add(ring(d / 2 + 1.1, d / 2 - .3, 4, .5, 12), "clips", "steel", M); const dz = n.tz - n.z; if (Math.abs(dz) > n.r + 3) B.add(rbox(4, 1.8, Math.max(2, Math.abs(dz) - n.r - d / 2), .7, .4, 1), "clips", "steel", T(n.x, n.y, (n.z + n.tz - side * n.r) / 2)); } };
  const plug = (at, dir, s) => { const M = along(at, dir); B.add(rbox(s, s * 1.3, s * .8, 2, 1.1, 1), "plugs", "plastic", M); B.add(rbox(s + 3, 3, s * .8 + 3, 2, .8, 1), "plugs", "plastic", M); };
  // where leads meet the controller and the motor box
  const bx = p.box == null ? bestBox(geo, mc, R) : p.box * PI / 180, mz = 0, mp = (r, t) => [mc[0] + r * Math.cos(bx) - t * Math.sin(bx), mc[1] + r * Math.sin(bx) + t * Math.cos(bx), mz], ko = pose(geo, (ctx.partParams && ctx.partParams("controller").params) || {});
  // on the finned box: +long end = phase studs, other end = battery studs and plugs. "bend" points go straight out of each end
  const yk = -ko.H / 2 + 15, ends = [1, -1].map(s => ({ s, at: ko.xy(s * (ko.L / 2 + 13), yk), out: ko.xy(s * (ko.L / 2 + 34), yk) })), eA = ends[0], eB = ends[1], cIn = eA.at, cOut = eB.at;
  const isHub = p.hub || (ctx.partParams && ctx.partParams("motor").family === "hub");
  if (keep.includes("phase") && !isHub) { const a = mp(R + 4, 30), b = mp(R + 12, 50), f = eA.out, mid = [.25, .5, .75].some(t => K.inPoly(bO.raw, lerp(b[0], f[0], t), lerp(b[1], f[1], t))), way = mid ? simplify(G.path(b, f)).filter(q => Math.hypot(q[0] - f[0], q[1] - f[1]) > 26 && Math.hypot(q[0] - b[0], q[1] - b[1]) > 20) : [];
    [-1, 0, 1].forEach((i, n) => { const z = i * 15; run([[a[0], a[1], z], [b[0], b[1], z], ...way.map((q, k) => [q[0], q[1] + i * 8.6, q[2]]), [f[0], f[1], i * 20], [cIn[0], cIn[1], i * 22]], 8, "phase" + "UVW"[n]); }); if (way.length > 2) { const q = way[way.length >> 1], q1 = way[(way.length >> 1) - 1]; B.add(rbox(6, 29, 12, 3, 1, 1), "clips", "plastic", mul(T(...q), RZ(Math.atan2(q[1] - q1[1], q[0] - q1[0])))); } }
  const tp = bO.top, bp = tp ? [lerp(tp.a[0], tp.b[0], .9), lerp(tp.a[1], tp.b[1], .9)] : [P.batteryCentre[0], P.batteryCentre[1] + 60];
  if (keep.includes("power")) [["power", 6, 16], ["ground", 18, 34]].forEach(([z, o, zc]) => { const q = Math.min(o, bO.hw - 10), up = Math.max(bp[1] + 36, Math.min(eB.out[1], bp[1] + 90)); run([[bp[0], bp[1] + 14, q], [bp[0] + 4, bp[1] + 34, q], [lerp(bp[0], eB.out[0], .55), lerp(up, eB.out[1], .4) + 10, q + 4], [eB.out[0], eB.out[1], zc], [cOut[0], cOut[1], zc]], 8.4, z); });
  // main loom to the bars
  const H = P.headTop, hb = P.headBottom, C = P.barClamp || [H[0], H[1] + 60, 0];
  if (keep.includes("loom")) { const L = G.path(cOut, [H[0] - 30, H[1] - 60, side * 20]); const hr = 34, back = [H[0] - hr, H[1] - 26, side * 10]; run([[cOut[0], cOut[1], -10], [eB.out[0], eB.out[1], -12], ...simplify(L.filter(n => (n.x < H[0] - 44 || n.y < H[1] - 100) && Math.hypot(n.x - eB.out[0], n.y - eB.out[1]) > 30)), back, [H[0] - hr, H[1] + 20, side * 13], [C[0] - 24, C[1] - 20, side * 15]], 10, "loom"); clips(L.filter(n => n.x < H[0] - 40), 10, 5); plug([C[0] - 23, C[1] - 12, side * 15], [.2, 1, 0], 15); }
  // rear loom to the tail light or tail
  if (keep.includes("tail") && p.tail !== false) { const e2 = P.taillight ? [P.taillight[0] + 20, P.taillight[1] + 14, 0] : [P.tailTip[0] + 90, P.tailTip[1] - 18, 0], L = G.path(cOut, e2); if (L.length > 2) { run([[cOut[0], cOut[1], -34], [eB.out[0], eB.out[1], -36], ...simplify(L.filter(n => Math.hypot(n.x - eB.out[0], n.y - eB.out[1]) > 30)), e2], 6.4, "loom"); clips(L, 6.4, 6); } }
  // sensor lead beside the phase leads
  if (keep.includes("phase") && !isHub) { const L = G.path(mp(R + 20, 30), eA.out); if (L.length > 1) run([mp(R + 2, 24).map((v, i) => i === 2 ? side * 20 : v), ...simplify(L.filter(n => Math.hypot(n.x - eA.out[0], n.y - eA.out[1]) > 30)), [eA.out[0], eA.out[1], side * 40], [cIn[0], cIn[1], side * 38]], 5, "signal"); }
  if (keep.includes("charge") && P.chargePort) { const c = P.chargePort, n = Math.abs(c[2]) > 20; run([[c[0], c[1] - (n ? 0 : 26), n ? c[2] - sgn(c[2]) * 30 : 0], [lerp(c[0], bp[0], .4), lerp(c[1], bp[1], .4) - 6, n ? c[2] * .4 : 0], [bp[0] - 26, bp[1] + 26, -14], [bp[0] - 30, bp[1] + 6, -14]], 6, "charge"); }
  return B.group();
};
gen.port = function (ctx, p) {
  const c = ctx.geo.points.chargePort; const d = p.dir || (Math.abs(c[2]) > 20 ? [0, 0, sgn(c[2])] : [-.35, 1, 0]); return port(ctx, p, along(c, d));
};
const add = (s, f, b) => window.BikeParts.add(s, f, b);
add("motor", "stock", motor);
add("motorCover", "stock", coverPair); add("motorCover", "guard", coverGuard); add("motorCover", "metal", (c, p) => coverPair(c, Object.assign({ metal: true, style: "plain" }, p)));
add("primaryDrive", "stock", primary); add("primaryDrive", "drilled", (c, p) => primary(c, Object.assign({ drilled: true }, p)));
add("battery", "stock", battery);
add("batteryTray", "stock", tray);
add("controller", "stock", controller); add("controller", "hood", (c, p) => controller(c, Object.assign({ hood: true }, p)));
add("wiring", "stock", wiring); add("wiring", "power", (c, p) => wiring(c, Object.assign({ powerDia: 10 }, p))); add("wiring", "sleeved", (c, p) => wiring(c, Object.assign({ sleeve: true }, p)));
add("chargePort", "stock", port); add("chargePort", "open", (c, p) => port(c, Object.assign({ open: true }, p)));
// generic families for every bike
add("motor", "mid", gen.motor); add("motor", "hub", gen.hub); add("motorCover", "cap", gen.cap); add("primaryDrive", "output", gen.output); add("primaryDrive", "belt", gen.belt);
add("battery", "box", gen.battery); add("batteryTray", "cradle", gen.cradle); add("controller", "finned", gen.controller); add("wiring", "auto", gen.wiring); add("chargePort", "panel", gen.port);
})();
