/* parts/frame.js  -  chassis parts for every bike
   ============================================================================
   Slots: frame subframe swingarm shock skidPlate pegs kickstand chainGuard axleBlocks fasteners.
   Millimetres, bike coordinates (CONTRACT.md). Every position comes from ctx.geo.

   A new bike normally needs no code here: fill geometry.js, then pick families in catalog.js.
   Missing points get stand-ins so nothing stops while you measure. A builder that fails logs
   "frame.js slot/family: error" and leaves that one part empty.

   FAMILIES AND PARAMS                       (IN10-only families: frame cradle, subframe loop, swingarm box)
     frame       tubes      welded round or square tube, any layout, rigid rear included
                 perimeter  twin forged or cast spars: mirrored tubes of 34 mm and up get a milled pocket and ribs
                 trellis    same as tubes; add params.lattice for the zigzag webs
       params    weld bool, gusset mm|false (head plate length, 62), tabs bool, motorLugs bool,
                 strut bool (adds a guessed front strut when only one rail pair reaches the head),
                 lattice {top:"tubeName", bottom:"tubeName", n:6, dia:18, from:0.06, to:0.94}
     subframe    tubes      bolt-on rear loop; ends near a frame rail get a bolted lug
     swingarm    armBox | armForged | armTube     params: style "plate"|"cage" to force it, ext mm, slider bool, web bool, clips bool, round mm (tail corner)
     shock       coilover   any length and angle  params: coilOD wire coils shaft preload adjust sleeve
                            res "piggyback"|"remote", resSide "front"|"rear"|"left"|"right", resLen
     pegs        fold       type "saw"|"plat", depth, extra, drop, plat, rows, cols, pins, pinH, spike, square, round, skew
     kickstand   side       folded true|false (left out: as drawn in the geometry), dia, foot
     chainGuard  panel      th, lip bool, r, slots, slotFrom, slotTo, slotLen, slotUp bool
     axleBlocks  blocks     type "block"|"snail"|"sleeve", r, pocket       plates  welded axle plates, rigid rear, slot
     skidPlate   guard | alloy   follow the lowest rails under the motor; empty if there are none
     fasteners   set        head "hex"|"flange"|"socket", drill bool, zone

   ZONES to list in the catalog
     frame: frame bare      subframe: subframe plugs      swingarm: arm caps slider link bare
     shock: spring body collar shaft reservoir sleeve bare      skidPlate: plate vents weld bolts
     pegs: body pins mount bare      kickstand: stand spring bare      chainGuard: guard bracket bare
     axleBlocks: block sleeve bare      fasteners: bolts washer titanium

   GEOMETRY FIELDS READ
   points   headTop headBottom       head tube axis
            rearAxle frontAxle
            swingPivot               pivot bolt; sets pivot plate, arm root and bushes
            shockTop shockBottom     bolt centres. A shockBottom under the arm builds a rocker linkage
            rearSprocket driveSprocket   sign of z = chain side; used to keep tubes out of the chain
            pegPivotR pegTipR (pegR)     hinge and outer end; mirrored to the left
            kickstandPivot kickstandFoot sign of z = side; a foot level with the pivot means "folded"
            motorCentre              hangers are added if it lies ahead of the pivot
   sizes    chainPitch driveTeeth drivenTeeth rearTireOD rearTireW swingarmHeight motorDia
            shockCoilOD shockCoils axleBlock:[l,h,w] wheelbase
   absent   [slot,...]  "swingarm" = rigid rear, "shock", "pegs", "kickstand", ...
   frameTubes / subframeTubes / swingarmTubes  [{
            name, dia, pts:[[x,y,z],...], mirror:bool    mirrored tubes are given for +z
            type     "round" (default) | "rect" | "strip" | "forged" (rect with a milled pocket)
            section  {h, w, r, stations:[[x, h],...]}    h = height in the side view, w = width across the bike
                     or words: "rect 44 tall x 25 wide", "50 tall at x 425, 70 at x 300, 30 at the axle; about 25 wide"
            bend     corner radius for up to 6 points; 7 or more become a smooth curve. curve:"bends"|"spline" forces it
            }]
            Just end a tube near what it meets: it is run in and welded. Ends near the head tube join it.
            A cross tube is mirror:false from -z to +z. One within 85 mm of shockTop carries the shock,
            else a cross tube is added. swingarmTubes: "arm" (else the longest mirrored tube), "pivotTube", "bridge",
            anything else is a brace.
            No swingarmTubes at all = rigid rear.
   bodyPanels, by slot
            frame        side plates, zInner..zOuter each side; a tube wholly inside one is not drawn twice
                         Window/Slot/Hole in the name = cut out of the plate it lies in. zInner 0 = one solid piece
                         across the middle. note "taper" or tilt:true = thin sheet, wide at zOuter, narrow at the head
            swingarm     "swingarmSide" = the arm's real outline; with swingarmWindow... it is made as one cut plate.
                         "axlePlate" without a tube named "arm" = welded tube cage. Mount/Tower/Lug = metal,
                         anything else is a clip-on piece (side:1|-1 for one side only)
            chainGuard   signed z picks the side; names with Window/Slot/Hole are cut out. No panel = made over the top run
            axleBlocks   axle plate outline for rigid frames
   window.BikeFrame.layout(ctx) returns the worked-out positions (rail(x,y), outer(x,y), chainGap(x,y), armAt(x) ...).
   Test: node test_frame/bikes.js [id ...] lists triangles, errors and chain or tyre clashes.
   ============================================================================ */
(function () {
  'use strict';
  var T = window.THREE, BP = window.BikeParts;
  var V = function (x, y, z) { return x && x.isVector3 ? x.clone() : Array.isArray(x) ? new T.Vector3(x[0], x[1], x[2]) : new T.Vector3(x, y, z); };
  var TAU = Math.PI * 2, Z = V(0, 0, 1);
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- mesh accumulator: one mesh per zone and material ---------- */
  function Bld(ctx) { this.ctx = ctx; this.m = {}; }
  Bld.prototype.buf = function (zone, kind) {
    var k = zone + '|' + kind;
    return this.m[k] || (this.m[k] = { zone: zone, kind: kind, p: [], n: [], u: [], i: [] });
  };
  /* p, n flat arrays, idx triangles. Each triangle is turned to agree with its vertex normals. */
  Bld.prototype.put = function (zone, kind, p, n, u, idx) {
    var b = this.buf(zone, kind), o = b.p.length / 3, i, a, c, d;
    for (i = 0; i < p.length; i++) { b.p.push(p[i]); b.n.push(n[i]); }
    for (i = 0; i < p.length / 3; i++) { b.u.push(u ? u[2 * i] : 0, u ? u[2 * i + 1] : 0); }
    for (i = 0; i < idx.length; i += 3) {
      a = idx[i] * 3; c = idx[i + 1] * 3; d = idx[i + 2] * 3;
      var ux = p[c] - p[a], uy = p[c + 1] - p[a + 1], uz = p[c + 2] - p[a + 2],
        vx = p[d] - p[a], vy = p[d + 1] - p[a + 1], vz = p[d + 2] - p[a + 2],
        cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
      if (cx * cx + cy * cy + cz * cz < 1e-10) continue;
      var s = cx * (n[a] + n[c] + n[d]) + cy * (n[a + 1] + n[c + 1] + n[d + 1]) + cz * (n[a + 2] + n[c + 2] + n[d + 2]);
      if (s >= 0) b.i.push(o + idx[i], o + idx[i + 1], o + idx[i + 2]);
      else b.i.push(o + idx[i], o + idx[i + 2], o + idx[i + 1]);
    }
  };
  Bld.prototype.geo = function (zone, kind, g, mtx) {
    if (mtx) g.applyMatrix4(mtx);
    var p = g.attributes.position.array, n = g.attributes.normal.array, ix = [], i;
    if (g.index) for (i = 0; i < g.index.count; i++) ix.push(g.index.array[i]);
    else for (i = 0; i < p.length / 3; i++) ix.push(i);
    var u = [];
    for (i = 0; i < p.length / 3; i++) u.push(p[3 * i] / 100, p[3 * i + 1] / 100);
    this.put(zone, kind, p, n, u, ix);
    g.dispose();
  };
  Bld.prototype.done = function (name) {
    var g = new T.Group(), k, b, bg, me;
    g.name = name;
    for (k in this.m) {
      b = this.m[k];
      if (!b.i.length) continue;
      bg = new T.BufferGeometry();
      bg.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
      bg.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
      bg.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
      bg.setIndex(b.i);
      me = new T.Mesh(bg, this.ctx.mat(b.zone, b.kind));
      me.castShadow = me.receiveShadow = true;
      me.userData.zone = b.zone;
      me.name = name + ':' + b.zone + ':' + b.kind;
      g.add(me);
    }
    return g;
  };

  /* ---------- paths ---------- */
  function fillet(pts, r, stepDeg) {
    var out = [pts[0].clone()], i, k;
    for (i = 1; i < pts.length - 1; i++) {
      var a = pts[i - 1], b = pts[i], c = pts[i + 1];
      var d1 = a.clone().sub(b), d2 = c.clone().sub(b), l1 = d1.length(), l2 = d2.length();
      d1.divideScalar(l1); d2.divideScalar(l2);
      var ang = Math.PI - d1.angleTo(d2);
      if (ang < 0.01) { out.push(b.clone()); continue; }
      var t = Math.min(r * Math.tan(ang / 2), 0.48 * l1, 0.48 * l2);
      var A = b.clone().addScaledVector(d1, t), C = b.clone().addScaledVector(d2, t);
      var n = Math.max(2, Math.ceil(ang * 57.3 / (stepDeg || 9)));
      for (k = 0; k <= n; k++) {
        var s = k / n, w = 1 - s;
        out.push(new T.Vector3().addScaledVector(A, w * w).addScaledVector(b, 2 * w * s).addScaledVector(C, s * s));
      }
    }
    out.push(pts[pts.length - 1].clone());
    return out.filter(function (p, j) { return !j || p.distanceTo(out[j - 1]) > 0.05; });
  }
  function mirrorPts(pts, side) { return pts.map(function (p) { return V(p.x, p.y, p.z * side); }); }
  function extendStart(pts, d) {
    var o = pts.map(function (p) { return p.clone(); });
    o[0].addScaledVector(o[0].clone().sub(o[1]).normalize(), d); return o;
  }
  /* point on a path where coordinate key first crosses val; the last leg can be chosen with from */
  function at(path, key, val, last) {
    var hit = null, i;
    for (i = 1; i < path.length; i++) {
      var a = path[i - 1][key], b = path[i][key];
      if ((a - val) * (b - val) <= 0 && a !== b) {
        hit = path[i - 1].clone().lerp(path[i], (val - a) / (b - a));
        hit.t = path[i].clone().sub(path[i - 1]).normalize();
        if (!last) return hit;
      }
    }
    if (hit) return hit;
    var e = Math.abs(path[0][key] - val) < Math.abs(path[path.length - 1][key] - val) ? 0 : path.length - 1;
    hit = path[e].clone(); hit.t = path[Math.max(1, e)].clone().sub(path[Math.max(1, e) - 1]).normalize();
    return hit;
  }

  /* ---------- sections: [a (height), b (width), na, nb] ---------- */
  function round(r, n) {
    var o = [], i;
    for (i = 0; i < n; i++) { var t = i / n * TAU; o.push([Math.cos(t) * r, Math.sin(t) * r, Math.cos(t), Math.sin(t)]); }
    return o;
  }
  function rrect(h, w, c, k) {
    k = k || 3; var o = [], q, i, sa = [1, -1, -1, 1], sb = [1, 1, -1, -1];
    for (q = 0; q < 4; q++) for (i = 0; i <= k; i++) {
      var t = q * Math.PI / 2 + i / k * Math.PI / 2, ca = Math.cos(t), cb = Math.sin(t);
      o.push([sa[q] * (h / 2 - c) + ca * c, sb[q] * (w / 2 - c) + cb * c, ca, cb]);
    }
    return o;
  }
  function frames(pts, ref, closed) {
    var f = [], i, n = pts.length, pB = null;
    for (i = 0; i < n; i++) {
      var a = closed ? pts[(i + n - 1) % n] : pts[Math.max(0, i - 1)], c = closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)];
      var t;
      if (!closed && i > 0 && i < n - 1) t = pts[i].clone().sub(a).normalize().add(c.clone().sub(pts[i]).normalize()).normalize();
      else t = c.clone().sub(a).normalize();
      var r = typeof ref === 'function' ? ref(i, t) : (ref || pB || (Math.abs(t.z) < 0.9 ? Z : V(0, 1, 0)));
      var B = r.clone().addScaledVector(t, -r.dot(t)).normalize();
      f.push({ t: t, B: B, A: new T.Vector3().crossVectors(B, t).normalize() });
      if (!ref) pB = B;
    }
    return f;
  }
  /* sweep a section (array or function(u 0..1, i)) along points */
  Bld.prototype.sweep = function (zone, kind, pts, sec, o) {
    o = o || {};
    var f = frames(pts, o.ref, o.closed), n = pts.length, p = [], nn = [], u = [], ix = [], i, j, L = [0];
    for (i = 1; i < n; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1]));
    var m = 0, S0, S1;
    for (i = 0; i < n; i++) {
      var s = typeof sec === 'function' ? sec(L[i] / L[n - 1], i) : sec; m = s.length;
      if (!i) S0 = s; S1 = s;
      for (j = 0; j <= m; j++) {
        var q = s[j % m], P = pts[i], A = f[i].A, B = f[i].B;
        p.push(P.x + A.x * q[0] + B.x * q[1], P.y + A.y * q[0] + B.y * q[1], P.z + A.z * q[0] + B.z * q[1]);
        nn.push(A.x * q[2] + B.x * q[3], A.y * q[2] + B.y * q[3], A.z * q[2] + B.z * q[3]);
        u.push(L[i] / 100, j / m);
      }
    }
    var rows = o.closed ? n : n - 1, w = m + 1;
    for (i = 0; i < rows; i++) for (j = 0; j < m; j++) {
      var a = i * w + j, b = ((i + 1) % n) * w + j;
      ix.push(a, b, a + 1, a + 1, b, b + 1);
    }
    this.put(zone, kind, p, nn, u, ix);
    if (!o.closed && o.cap !== false) { this.cap(zone, kind, pts[0], f[0], S0, -1); this.cap(zone, kind, pts[n - 1], f[n - 1], S1, 1); }
    return f;
  };
  Bld.prototype.cap = function (zone, kind, P, f, s, sg) {
    var p = [P.x, P.y, P.z], n = [f.t.x * sg, f.t.y * sg, f.t.z * sg], ix = [], j, m = s.length, q;
    for (j = 0; j < m; j++) {
      q = s[j];
      p.push(P.x + f.A.x * q[0] + f.B.x * q[1], P.y + f.A.y * q[0] + f.B.y * q[1], P.z + f.A.z * q[0] + f.B.z * q[1]);
      n.push(f.t.x * sg, f.t.y * sg, f.t.z * sg); ix.push(0, 1 + j, 1 + (j + 1) % m);
    }
    this.put(zone, kind, p, n, null, ix);
  };
  Bld.prototype.tube = function (zone, kind, pts, dia, o) {
    return this.sweep(zone, kind, pts, round(dia / 2, (o && o.seg) || 14), o);
  };
  /* revolve a profile [[s along dir, r], ...] about pos/dir; crisp profile edges */
  Bld.prototype.rev = function (zone, kind, pos, dir, prof, n, flat, turn) {
    turn = turn || 0;
    n = n || 20; dir = dir.clone().normalize();
    var A = (Math.abs(dir.z) < 0.9 ? Z.clone() : V(0, 1, 0)); A.addScaledVector(dir, -A.dot(dir)).normalize();
    var B = new T.Vector3().crossVectors(dir, A), p = [], nn = [], ix = [], i, j, k;
    for (i = 1; i < prof.length; i++) {
      var s0 = prof[i - 1][0], r0 = prof[i - 1][1], s1 = prof[i][0], r1 = prof[i][1];
      var ds = s1 - s0, dr = r1 - r0, l = Math.hypot(ds, dr); if (l < 1e-6) continue;
      var ns = -dr / l, nr = ds / l;
      for (j = 0; j < n; j++) {
        var o = p.length / 3;
        for (k = 0; k < 2; k++) {
          var t = turn + (j + k) / n * TAU, c = Math.cos(t), s = Math.sin(t), tf = flat ? turn + (j + 0.5) / n * TAU : t, cf = Math.cos(tf), sf = Math.sin(tf);
          [[s0, r0], [s1, r1]].forEach(function (q) {
            p.push(pos.x + dir.x * q[0] + (A.x * c + B.x * s) * q[1], pos.y + dir.y * q[0] + (A.y * c + B.y * s) * q[1], pos.z + dir.z * q[0] + (A.z * c + B.z * s) * q[1]);
            nn.push(dir.x * ns + (A.x * cf + B.x * sf) * nr, dir.y * ns + (A.y * cf + B.y * sf) * nr, dir.z * ns + (A.z * cf + B.z * sf) * nr);
          });
        }
        ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
      }
    }
    this.put(zone, kind, p, nn, null, ix);
  };
  /* solid or hollow cylinder with small chamfers between two points */
  Bld.prototype.cyl = function (zone, kind, a, b, r, ri, n, ch) {
    var d = b.clone().sub(a), l = d.length(); ch = ch === undefined ? Math.min(1, r * 0.12) : ch; ri = ri || 0;
    var pr = [[0, ri], [0, r - ch], [ch, r], [l - ch, r], [l, r - ch], [l, ri]];
    if (ri) pr.push([0, ri]);
    this.rev(zone, kind, a, d, pr, n || 20);
  };
  /* weld bead: rippled closed loop */
  Bld.prototype.bead = function (zone, kind, loop, r) {
    r = r || 2.6;
    var n = loop.length;
    this.sweep(zone, kind, loop, function (u, i) { return round(r * (i % 2 ? 1.14 : 0.84), 4); }, { closed: true });
    return n;
  };
  Bld.prototype.ringBead = function (zone, kind, c, dir, r, w, n) {
    var d = dir.clone().normalize(), A = Math.abs(d.z) < 0.9 ? Z.clone() : V(0, 1, 0), o = [], i;
    A.addScaledVector(d, -A.dot(d)).normalize(); var B = new T.Vector3().crossVectors(d, A); n = n || Math.max(16, 2 * Math.round(r * TAU / 6));
    for (i = 0; i < n; i++) { var t = i / n * TAU; o.push(c.clone().addScaledVector(A, Math.cos(t) * r).addScaledVector(B, Math.sin(t) * r)); }
    this.bead(zone, kind, o, w || 2.4);
  };
  /* bead where a swept tube end runs into a cylinder (axis point c, dir d, radius R) */
  Bld.prototype.weldTo = function (zone, kind, P, f, sec, c, d, R, w, len) {
    var o = [], i, k, D = d.clone().normalize(), dense = [];
    for (i = 0; i < sec.length; i++) {
      var a = sec[i], b = sec[(i + 1) % sec.length], l = Math.hypot(a[0] - b[0], a[1] - b[1]), m = Math.max(1, Math.round(l / 3));
      for (k = 0; k < m; k++) dense.push([lerp(a[0], b[0], k / m), lerp(a[1], b[1], k / m)]);
    }
    if (dense.length % 2) dense.pop();
    dense.forEach(function (q) {
      var p = P.clone().addScaledVector(f.A, q[0]).addScaledVector(f.B, q[1]).sub(c), t = f.t;
      var pp = p.clone().addScaledVector(D, -p.dot(D)), tt = t.clone().addScaledVector(D, -t.dot(D));
      var A = tt.dot(tt), B = 2 * pp.dot(tt), C = pp.dot(pp) - (R + 0.4) * (R + 0.4), H = B * B - 4 * A * C, s = H > 0 ? (-B - Math.sqrt(H)) / (2 * A) : -1;
      var ax = p.clone().addScaledVector(t, s).dot(D);
      o.push(H > 0 && s > -30 && s < 70 && (!len || (ax > 3 && ax < len - 3)) ? p.addScaledVector(t, s).add(c) : null);
    });
    if (o.every(Boolean)) { this.bead(zone, kind, o, w || 2.6); return; }
    var st = 0, n = o.length, run = [], me = this; for (i = 0; i < n; i++) if (o[i] && !o[(i + n - 1) % n]) { st = i; break; }
    var flush = function () { if (run.length > 4) me.sweep(zone, kind, run, function (u, q) { return round((w || 2.6) * (q % 2 ? 1.12 : 0.86) * (q === 0 || q === run.length - 1 ? 0.5 : 1), 4); }); run = []; };
    for (i = 0; i < n; i++) { var q2 = o[(st + i) % n]; if (q2 && (!run.length || run[run.length - 1].distanceTo(q2) < 9)) run.push(q2); else { flush(); if (q2) run.push(q2); } }
    flush();
  };
  /* bead round a section at a point */
  Bld.prototype.secBead = function (zone, kind, P, f, h, w, r) {
    var o = [], s = rrect(h + 1, w + 1, 6, 3), i, k;
    for (i = 0; i < s.length; i++) {
      var a = s[i], b = s[(i + 1) % s.length], m = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 3));
      for (k = 0; k < m; k++) o.push(P.clone().addScaledVector(f.A, lerp(a[0], b[0], k / m)).addScaledVector(f.B, lerp(a[1], b[1], k / m)));
    }
    if (o.length % 2) o.pop();
    this.bead(zone, kind, o, r || 2.4);
  };
  /* open weld run along points */
  Bld.prototype.run = function (zone, kind, a, b, r) {
    var n = Math.max(4, Math.round(a.distanceTo(b) / 3)), p = [], i;
    for (i = 0; i <= n; i++) p.push(a.clone().lerp(b, i / n));
    this.sweep(zone, kind, p, function (u, j) { return round((r || 2.2) * (j % 2 ? 1.12 : 0.86) * (j === 0 || j === n ? 0.6 : 1), 4); });
  };
  /* flat plate in XY: outline [[x,y]...], corner radius, holes [[x,y,r]] or slots {pts}, z0..z0+th */
  function roundPoly(pts, r) {
    var o = [], n = pts.length, i, k;
    for (i = 0; i < n; i++) {
      var b = pts[i], R = b[2] !== undefined ? b[2] : r, a = pts[(i + n - 1) % n], c = pts[(i + 1) % n];
      var d1 = [a[0] - b[0], a[1] - b[1]], d2 = [c[0] - b[0], c[1] - b[1]], l1 = Math.hypot(d1[0], d1[1]), l2 = Math.hypot(d2[0], d2[1]);
      var ang = Math.PI - Math.acos(clamp((d1[0] * d2[0] + d1[1] * d2[1]) / (l1 * l2), -1, 1));
      var t = Math.min(R * Math.tan(ang / 2), 0.48 * l1, 0.48 * l2);
      if (t < 0.2) { o.push([b[0], b[1]]); continue; }
      var A = [b[0] + d1[0] / l1 * t, b[1] + d1[1] / l1 * t], C = [b[0] + d2[0] / l2 * t, b[1] + d2[1] / l2 * t], m = Math.max(2, Math.ceil(ang * 57.3 / 16));
      for (k = 0; k <= m; k++) { var s = k / m, w = 1 - s; o.push([w * w * A[0] + 2 * w * s * b[0] + s * s * C[0], w * w * A[1] + 2 * w * s * b[1] + s * s * C[1]]); }
    }
    return o;
  }
  function slotPath(ax, ay, bx, by, r) {
    var a = Math.atan2(by - ay, bx - ax), o = [], k;
    for (k = 0; k <= 6; k++) o.push([bx + r * Math.cos(a - Math.PI / 2 + k / 6 * Math.PI), by + r * Math.sin(a - Math.PI / 2 + k / 6 * Math.PI)]);
    for (k = 0; k <= 6; k++) o.push([ax + r * Math.cos(a + Math.PI / 2 + k / 6 * Math.PI), ay + r * Math.sin(a + Math.PI / 2 + k / 6 * Math.PI)]);
    return o;
  }
  Bld.prototype.plate = function (zone, kind, outline, z0, th, holes, o) {
    o = o || {};
    var bv = o.bevel === undefined ? Math.min(0.8, th * 0.2) : o.bevel, P = roundPoly(outline, o.r === undefined ? 5 : o.r);
    var sh = new T.Shape(P.map(function (q) { return new T.Vector2(q[0], q[1]); }));
    (holes || []).forEach(function (h) {
      var pp = h.slot ? slotPath.apply(null, h.slot) : h.pts ? roundPoly(h.pts, h.r || 5) : null, k;
      if (!pp) { pp = []; var n = h[3] || 16; for (k = 0; k < n; k++) pp.push([h[0] + h[2] * Math.cos(k / n * TAU), h[1] + h[2] * Math.sin(k / n * TAU)]); }
      sh.holes.push(new T.Path(pp.map(function (q) { return new T.Vector2(q[0], q[1]); })));
    });
    var g = new T.ExtrudeGeometry(sh, { depth: th - 2 * bv, bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 1, curveSegments: 6 });
    g.translate(0, 0, z0 + bv);
    if (o.zf) { var pa = g.attributes.position; for (var zi = 0; zi < pa.count; zi++) pa.setZ(zi, pa.getZ(zi) + o.zf(pa.getX(zi))); }
    this.geo(zone, kind, g, o.m);
  };
  /* sheet of thickness th from fn(u,v) -> Vector3 (mid surface) */
  Bld.prototype.sheet = function (zone, kind, fn, nu, nv, th) {
    var P = [], N = [], i, j, e = 1e-3, me = this;
    for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) {
      var u = i / nu, v = j / nv, u0 = Math.max(0, u - e), u1 = Math.min(1, u + e), v0 = Math.max(0, v - e), v1 = Math.min(1, v + e);
      var du = fn(u1, v).clone().sub(fn(u0, v)), dv = fn(u, v1).clone().sub(fn(u, v0));
      P.push(fn(u, v).clone()); N.push(new T.Vector3().crossVectors(du, dv).normalize());
    }
    var w = nv + 1;
    [1, -1].forEach(function (s) {
      var p = [], n = [], ix = [], uv = [];
      P.forEach(function (q, k) { p.push(q.x + N[k].x * th / 2 * s, q.y + N[k].y * th / 2 * s, q.z + N[k].z * th / 2 * s); n.push(N[k].x * s, N[k].y * s, N[k].z * s); uv.push(q.x / 100, (q.y + q.z) / 100); });
      for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * w + j; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
      me.put(zone, kind, p, n, uv, ix);
    });
    var edge = function (idx, inward) {
      var p = [], n = [], ix = [];
      idx.forEach(function (k, q) {
        var o = P[k].clone().sub(P[inward[q]]).normalize();
        [1, -1].forEach(function (s) { p.push(P[k].x + N[k].x * th / 2 * s, P[k].y + N[k].y * th / 2 * s, P[k].z + N[k].z * th / 2 * s); n.push(o.x, o.y, o.z); });
        if (q) { var a = 2 * q; ix.push(a - 2, a - 1, a, a, a - 1, a + 1); }
      });
      me.put(zone, kind, p, n, null, ix);
    };
    var c0 = [], c0i = [], c1 = [], c1i = [], r0 = [], r0i = [], r1 = [], r1i = [];
    for (i = 0; i <= nu; i++) { c0.push(i * w); c0i.push(i * w + 1); c1.push(i * w + nv); c1i.push(i * w + nv - 1); }
    for (j = 0; j <= nv; j++) { r0.push(j); r0i.push(w + j); r1.push(nu * w + j); r1i.push((nu - 1) * w + j); }
    edge(c0, c0i); edge(c1, c1i); edge(r0, r0i); edge(r1, r1i);
  };
  /* helix spring between two points */
  Bld.prototype.spring = function (zone, kind, a, b, R, wire, turns, o) {
    o = o || {}; var d = b.clone().sub(a), l = d.length(), n = Math.round(turns * (o.seg || 18)), D = d.clone().divideScalar(l), pts = [], rad = [], i;
    var A = Math.abs(D.z) < 0.9 ? Z.clone() : V(0, 1, 0); A.addScaledVector(D, -A.dot(D)).normalize(); var B = new T.Vector3().crossVectors(D, A);
    var end = o.closed === false ? 0 : 0.75;   // closed, ground end coils
    for (i = 0; i <= n; i++) {
      var t = i / n * turns, k, w = wire / l;
      if (t < end) k = w * 0.5 + w * t * 0.6; else if (t > turns - end) k = 1 - w * 0.5 - w * (turns - t) * 0.6;
      else k = lerp(w * 0.5 + w * end * 0.6, 1 - w * 0.5 - w * end * 0.6, (t - end) / (turns - 2 * end));
      var r = A.clone().multiplyScalar(Math.cos(t * TAU)).addScaledVector(B, Math.sin(t * TAU));
      rad.push(r); pts.push(a.clone().addScaledVector(D, k * l).addScaledVector(r, R));
    }
    this.sweep(zone, kind, pts, round(wire / 2, o.sides || 8), { ref: function (i) { return rad[i]; } });
  };
  /* bolt head or nut standing on pos, pointing along dir (away from the joint) */
  Bld.prototype.bolt = function (zone, kind, pos, dir, d, o) {
    o = o || {}; var st = o.style || 'hex', D = dir.clone().normalize(), s = 0, turn = (Math.abs(pos.x * 7.3 + pos.y * 3.1 + pos.z) % 6) * 0.175;   // heads never line up on a real bike
    if (o.washer !== false) { this.rev(o.wz || zone, 'steel', pos, D, [[0, d * 1.04], [d * 0.1, d * 1.04], [d * 0.13, d * 1.01], [d * 0.13, d * 0.4]], 18); s = d * 0.13; }
    var P = pos.clone().addScaledVector(D, s), af = d * 0.85, h = d * 0.54;
    if (st === 'button') {   // plastics: low round head with a hex recess
      this.rev(zone, kind, P, D, [[0, d * 0.95], [d * 0.1, d * 0.95], [d * 0.28, d * 0.84], [d * 0.46, d * 0.58], [d * 0.48, d * 0.36]], 12);
      this.rev(zone, 'black', P, D, [[d * 0.48, d * 0.36], [d * 0.2, d * 0.34], [d * 0.2, 0]], 6, true, turn);
    } else if (st === 'socket') {
      this.rev(zone, kind, P, D, [[0, d * 0.8], [d * 0.56, d * 0.8], [d * 0.66, d * 0.7], [d * 0.66, d * 0.42]], 16);
      this.rev(zone, 'black', P, D, [[d * 0.66, d * 0.42], [d * 0.28, d * 0.42], [d * 0.28, 0]], 6, true, turn);
    } else {
      if (st === 'flange') this.rev(zone, kind, P, D, [[0, d * 1.02], [d * 0.1, d * 1.02], [d * 0.22, d * 0.86]], 18);
      this.rev(zone, kind, P, D, [[0, af], [h * 0.8, af], [h, af * 0.84], [h, st === 'nut' ? d * 0.5 : d * 0.52]], 6, true, turn);
      if (st === 'nut') this.rev(zone, kind, P, D, [[h * 0.5, d * 0.47], [h + d * 0.22, d * 0.47], [h + d * 0.3, d * 0.39], [h + d * 0.3, 0]], 12);
      else { this.rev(zone, kind, P, D, [[h, d * 0.56], [h - d * 0.07, d * 0.44], [h - d * 0.07, 0]], 12); }
      if (o.drill) this.rev(zone, 'black', P, D, [[h - d * 0.06, d * 0.4], [h - d * 0.06, 0]], 14);
    }
  };
  /* ---------- shared layout, all derived from ctx.geo ---------- */
  function nearest(path, p) {
    var best = null, bd = 1e9, i;
    for (i = 1; i < path.length; i++) {
      var a = path[i - 1], ab = path[i].clone().sub(a), t = clamp(p.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1), q = a.clone().addScaledVector(ab, t), d = q.distanceTo(p);
      if (d < bd) { bd = d; best = q; best.t = ab.normalize(); }
    }
    return best;
  }
  /* picks the IN10 layout or the generic one; accessories call this */
  function layout(ctx) { return isCradle(ctx) ? layoutC(ctx) : layoutG(ctx); }
  function layoutC(ctx) {
    var g = ctx.geo, P = {}, S = g.sizes, k, L = { S: S, P: P, f: {}, s: {} };
    for (k in g.points) P[k] = V(g.points[k]);
    (g.frameTubes || []).forEach(function (t) { L.f[t.name] = { dia: t.dia, pts: t.pts.map(function (p) { return V(p); }), sec: t.section }; });
    (g.subframeTubes || []).forEach(function (t) { L.f[t.name] = { dia: t.dia, pts: t.pts.map(function (p) { return V(p); }) }; });
    (g.swingarmTubes || []).forEach(function (t) { L.s[t.name] = { dia: t.dia, pts: t.pts.map(function (p) { return V(p); }) }; });
    L.railH = (S.frameTube || 35); L.railW = 25;
    /* the rails narrow and tuck in where they meet the head tube */
    var tuck = function (q, e) { q = extendStart(q, 6); q[0].z = 14.5; q = extendStart(q.reverse(), e).reverse(); return q; };
    L.spar = fillet(tuck(L.f.mainSpar.pts, 22), 45);
    L.down = fillet(tuck(L.f.downTube.pts, 20), 60);
    L.railZ = Math.abs(at(L.spar, 'y', P.swingPivot.y, true).z);
    L.zo = L.railZ + L.railW / 2; L.zi = L.railZ - L.railW / 2;
    L.plateT = 5; L.zp = L.zo + L.plateT;                    // outer face of the pivot plates
    L.headDir = P.headTop.clone().sub(P.headBottom).normalize(); L.headLen = P.headTop.distanceTo(P.headBottom);
    L.headR = (L.f.headTube ? L.f.headTube.dia : 52) / 2;
    /* swingarm: outside the biggest listed sprocket and tyre, whatever geometry.json says */
    L.chainZ = Math.abs(P.rearSprocket.z);
    var pitch = S.chainPitch || 12.7, teeth = Math.max(65, S.drivenTeeth || 0);
    L.sprR = pitch / (2 * Math.sin(Math.PI / teeth)) + 7;
    L.armW = 22;
    var arm = fillet(L.s.arm.pts, 60), need = function (x) {
      var d = x - P.rearAxle.x, a = L.chainZ + 8 + L.armW / 2, b = 57 + L.armW / 2, m = Math.max(a, b);
      if (d < L.sprR + 12) return m;
      return lerp(m, Math.min(b, m), smooth((d - L.sprR - 12) / 50)) * (d < 262 ? 1 : lerp(1, 0, smooth((d - 262) / 60)));
    };
    var px = P.swingPivot.x, xs = [px, px - 22, px - 62, px - 112, px - 165, px - 215, px - 265, 45, 10];
    L.arm = xs.map(function (x) { var q = at(arm, 'x', x); var z = Math.max(Math.abs(q.z), need(x)); if (x > px - 34) z = Math.min(z, L.zi - 3.5 - L.armW / 2); return V(x, q.y, z); });
    L.arm = new T.CatmullRomCurve3(L.arm, false, 'centripetal').getPoints(40);
    L.armAt = function (x) { return at(L.arm, 'x', x); };
    L.armH = function (x) { return lerp(32, S.swingarmHeight || 42, clamp((x - 20) / (px - 60), 0, 1)); };
    L.dropZ = L.arm[L.arm.length - 1].z;                      // centre of the dropouts
    var q1 = arm[arm.length - 1], q0 = at(arm, 'x', P.rearAxle.x + 30);
    L.tail = V(q1.x - q0.x, q1.y - q0.y, 0).normalize();      // backwards along the arm at the axle
    L.tailUp = V(L.tail.y, -L.tail.x, 0); if (L.tailUp.y < 0) L.tailUp.negate();
    L.ax = P.rearAxle.clone();
    L.tp = function (t, h) { return [L.ax.x + L.tail.x * t + L.tailUp.x * h, L.ax.y + L.tail.y * t + L.tailUp.y * h]; };
    var br = (L.s.bridge ? L.s.bridge.pts[0] : V(250, 322, 0)), minD = 262 + 17, bx = br.x;
    while (Math.hypot(bx - L.ax.x, at(arm, 'x', bx).y - L.ax.y) < minD && bx < px - 45) bx += 1;
    L.bridge = V(bx, Math.max(br.y, at(arm, 'x', bx).y), 0); L.bridgeR = 15;
    /* cross tubes kept clear of the chain (upper and lower run) */
    L.crossLow = nearest(L.down, V(P.swingPivot.x + 45, P.swingPivot.y - 87, L.railZ));
    L.crossUp = at(L.spar, 'y', P.swingPivot.y + 82, true);
    L.crossShock = L.f.crossShock ? at(L.spar, 'y', L.f.crossShock.pts[0].y) : at(L.spar, 'y', P.shockTop.y);
    /* bolt positions shared by frame and fasteners */
    var m = P.motorCentre, R = (S.motorDia || 170) / 2;
    L.motorR = R;
    var pw = null; try { pw = window.BikePower && window.BikePower.layout && window.BikePower.layout(g); } catch (e) { pw = null; }
    L.motorMounts = pw && pw.mounts ? pw.mounts : [at(L.f.motorTopRail.pts, 'x', m.x - R * 0.72), at(L.f.motorTopRail.pts, 'x', m.x + R * 0.86), nearest(L.f.downTube.pts, V(m.x - R * 0.1, m.y - R * 1.3, L.railZ)), nearest(L.f.downTube.pts, V(m.x + R * 1.05, m.y - R * 0.75, L.railZ))].map(function (q) { return [q.x, q.y]; });
    L.subA = nearest(L.spar, V(L.f.subUpper.pts[0].x, L.f.subUpper.pts[0].y, L.railZ));
    L.subB = nearest(L.spar, V(L.f.subLower.pts[0].x, L.f.subLower.pts[0].y, L.railZ));
    L.pegIn = L.zp;
    L.pegBolts = [[-14, 12], [14, 12], [0, -13]].map(function (q) { return [P.pegR.x + q[0], P.pegR.y + q[1]]; });
    L.kick = P.kickstandPivot.clone();
    return L;
  }

  /* ---------- frame ---------- */
  function frame(ctx, p) {
    if (!cradleReady(ctx.geo)) return frameG('tubes')(ctx, p);
    var b = new Bld(ctx), L = layoutC(ctx), P = L.P, S = L.S, F = 'frame', K = 'powder', d = L.headDir, H = L.headLen, r = L.headR;
    var hb = P.headBottom, ht = P.headTop, sides = [1, -1];
    /* head tube, thickened at both ends, bored for the steerer */
    b.rev(F, K, hb, d, [[0, r - 7], [0, r + 3], [13, r + 3], [17, r], [H - 17, r], [H - 13, r + 3], [H, r + 3], [H, r - 7], [0, r - 7]], 36);
    /* pressed bearing cups and dust seals */
    b.rev('bare', 'steel', hb, d, [[-6, r - 8], [-6, r + 0.5], [-4.5, r + 2.2], [0, r + 2.2], [0, r - 8]], 36);
    b.rev('bare', 'steel', ht, d, [[0, r - 8], [0, r + 2.2], [4.5, r + 2.2], [6, r + 0.5], [6, r - 8]], 36);
    /* steering stop on the back of the lower end, blank serial plate on the side */
    var back = V(-d.y, d.x, 0); if (back.x > 0) back.negate();
    var ss = hb.clone().addScaledVector(d, 7).addScaledVector(back, r + 1);
    b.cyl(F, K, ss.clone().add(V(0, 0, -9)), ss.clone().add(V(0, 0, 9)), 6, 0, 14, 1);
    var secR = rrect(L.railH, L.railW, 3.5, 2), sec0 = rrect(L.railH, 17, 3.5, 2);
    var secF = function (path) { var tot = 0, i; for (i = 1; i < path.length; i++) tot += path[i].distanceTo(path[i - 1]); return function (u) { return rrect(L.railH, lerp(17, L.railW, smooth(u * tot / 45)), 3.5, 2); }; };
    sides.forEach(function (sd) {
      var spar = mirrorPts(L.spar, sd), down = mirrorPts(L.down, sd), ref = Z, z = function (v) { return v * sd; };
      var f1 = b.sweep(F, K, spar, secF(spar), { ref: ref }), f2 = b.sweep(F, K, down, secF(down), { ref: ref });
      b.weldTo(F, K, spar[0].clone().addScaledVector(f1[0].t, 26), { t: f1[0].t.clone().negate(), A: f1[0].A, B: f1[0].B }, sec0, hb, d, r, 2.8, H);
      b.weldTo(F, K, down[0].clone().addScaledVector(f2[0].t, 26), { t: f2[0].t.clone().negate(), A: f2[0].A, B: f2[0].B }, sec0, hb, d, r, 2.8, H);
      /* pressed head gusset between spar and down tube, with its weld runs */
      var g0 = at(spar, 'x', ht.x - 18), g1 = at(spar, 'x', ht.x - 62), h0 = at(down, 'y', hb.y - 14), h1 = at(down, 'y', hb.y - 62), hh = L.railH / 2 - 2;
      var e = function (a, c, u, off) { var q = a.clone().lerp(c, u), t = c.clone().sub(a).normalize(), nn = V(-t.y, t.x, 0).normalize(); if (nn.y * off < 0) nn.negate(); return q.addScaledVector(nn, Math.abs(off)); };
      var hn = function (a, c, u) { var q = a.clone().lerp(c, u), t = c.clone().sub(a).normalize(), nn = V(-t.y, t.x, 0).normalize(); if (nn.x > 0) nn.negate(); return q.addScaledVector(nn, hh); };
      b.sheet(F, K, function (u, v) { var A = e(g0, g1, u, -hh), B = hn(h0, h1, u), q = A.lerp(B, v); q.z += sd * Math.sin(v * Math.PI) * 3; return q; }, 5, 5, 4);
      b.run(F, K, e(g0, g1, 0, -hh), e(g0, g1, 1, -hh)); b.run(F, K, hn(h0, h1, 0), hn(h0, h1, 1));
      /* round braces and rails: ends die inside the box rails */
      var rail = function (n, bend) {
        var t = L.f[n]; if (!t) return; var q = fillet(mirrorPts(t.pts, sd), bend || 30);
        b.tube(F, K, q, t.dia, { seg: 14 });
        [q[0], q[q.length - 1]].forEach(function (c, i) {
          var T1 = (i ? q[q.length - 2].clone() : q[1].clone()).sub(c).normalize(), hp = nearest(spar, c), hd = nearest(down, c), h = hp.distanceTo(c) < hd.distanceTo(c) ? hp : hd;
          var nn = c.clone().addScaledVector(T1, 60).sub(h), t2 = h.t; nn.addScaledVector(t2, -nn.dot(t2)); nn.z = 0; nn.normalize();
          var s = (L.railH / 2 - c.clone().sub(h).dot(nn)) / Math.max(0.35, T1.dot(nn));
          b.ringBead(F, K, c.clone().addScaledVector(T1, clamp(s, 0, 40)), nn.clone().lerp(T1, 0.5), t.dia / 2 + 1.2, 2.3);
        });
      };
      /* flat bars, as on the bike: bright diagonal under the battery panel, dark one over the motor cover */
      var flat = function (n, h, w, bend, zone, kind, dz) { var t = L.f[n]; if (!t) return; var q = fillet(mirrorPts(t.pts.map(function (v) { return V(v.x, v.y, v.z + (dz || 0)); }), sd), bend); b.sweep(zone, kind, q, rrect(h, w, 2, 2), { ref: Z }); };
      flat('midRail', 13.5, 11, 10, 'bare', 'alloy', 2); flat('motorTopRail', 21, 20, 16, F, K);
      /* black plate that boxes in the head: it runs out from the head tube over the ends of the spar and the down tube */
      var hz = function (x, y) { return 34.5 + 0.47 * ((x - hb.x) * -0.902 + (y - hb.y) * -0.431); };
      var HP = [[667, 698], [676, 722], [672, 741], [700, 757], [726, 769], [745, 760], [778, 690], [752, 642], [728, 601], [720, 604]], g2 = new T.Matrix4();
      /* plate in its own slanted plane; columns: x, y stay as they are in the side view */
      var slant = function (poly, z0, th, holes, o) { b.plate(o.zone || F, o.kind || K, poly, 0, th, holes, { r: o.r || 5, bevel: 0.8, m: g2.clone().set(1, 0, 0, 0, 0, 1, 0, 0, -0.424 * sd, -0.2026 * sd, sd, (34.5 + 0.47 * (hb.x * 0.902 + hb.y * 0.431) + z0) * sd, 0, 0, 0, 1) }); };
      slant(HP, 0, 4, null, { r: 6 });
      /* recessed panel behind the diagonal strip */
      b.plate(F, K, [[652, 688], [672, 694], [728, 604], [708, 584], [662, 606], [644, 628]], sd > 0 ? 55 : -58, 3, null, { r: 5 });
      /* the strip itself and the clamp that holds it to the spar */
      slant([[665, 690], [676, 695], [730, 608], [720, 601]], 4, 3.4, null, { zone: 'bare', kind: 'alloy', r: 1.5 });
      slant([[655, 700], [664, 717], [684, 706], [676, 689]], 4.2, 5, null, { zone: 'bare', kind: 'alloy', r: 2.5 });
      /* pivot plate: joins spar, lower rail, swingarm pivot, peg mount; the left one has the stand ear */
      var pv = P.swingPivot, pg = P.pegR, kx = L.kick.x, ky = L.kick.y, up = L.crossUp;
      var ol = [[up.x + 12, up.y + 4], [pv.x + 22, pv.y + 10], [pg.x + 6, pg.y + 32], [pg.x + 27, pg.y + 22], [pg.x + 27, pg.y - 18], [pg.x - 26, pg.y - 20]];
      if (sd < 0) ol.push([kx + 8, ky - 17], [kx - 15, ky - 12], [kx - 15, ky + 12]); else ol.push([pv.x - 6, pv.y - 72]);
      ol.push([pv.x - 23, pv.y - 14], [pv.x - 23, pv.y + 16], [up.x - 14, up.y + 6]);
      var holes = [[pv.x, pv.y, 7.5], [pv.x + 14, pv.y - 42, 7]].concat(L.pegBolts.map(function (q) { return [q[0], q[1], 4.2, 10]; }));
      if (sd < 0) holes.push([kx, ky, 5.2]);
      b.plate(F, K, ol, sd > 0 ? L.zo - 0.4 : -L.zp, L.plateT + 0.4, holes, { r: 10 });
      b.run(F, K, V(up.x - 13, up.y - 2, z(L.zo + 1)), V(pv.x - 21, pv.y + 20, z(L.zo + 1)));
      b.run(F, K, V(up.x + 13, up.y - 4, z(L.zo + 1)), V(pv.x + 24, pv.y + 14, z(L.zo + 1)));
      /* pivot boss through the rail */
      b.rev(F, K, V(pv.x, pv.y, z(L.zi - 0.2)), V(0, 0, sd), [[-1.2, 8], [-1.2, 17], [1, 18], [3, 18]], 24);
      if (p.extraGussets) {   // preview only: boxed plates over the main joints
        var a1 = at(L.spar, 'x', L.subA.x + 6), jx = L.f.motorTopRail.pts[0];
        b.plate(F, K, [[a1.x + 40, a1.y + 34], [a1.x + 34, a1.y + 2], [jx.x + 34, jx.y + 8], [jx.x + 24, jx.y - 12], [jx.x - 10, jx.y - 14], [a1.x - 24, a1.y - 28], [a1.x - 6, a1.y + 14]], sd > 0 ? L.zo - 0.4 : -L.zo - 3.6, 4, [[a1.x + 4, a1.y - 6, 9], [jx.x + 8, jx.y + 28, 8], [jx.x + 6, jx.y + 2, 6]], { r: 9 });
        var j2 = at(L.down, 'y', P.motorCentre.y + 45);
        b.plate(F, K, [[j2.x + 40, j2.y + 62], [j2.x + 18, j2.y + 66], [j2.x - 40, j2.y + 22], [j2.x - 34, j2.y + 2], [j2.x - 22, j2.y - 50], [j2.x - 4, j2.y - 46]], sd > 0 ? L.zo - 0.4 : -L.zo - 3.6, 4, [[j2.x + 2, j2.y + 16, 10], [j2.x - 12, j2.y - 20, 7]], { r: 8 });
      }
    });
    /* flat plates that box in the head: one between the spars, one between the down tubes */
    var web = function (path, xa, xb, k) {
      var pa = at(path, k, xa), pb = at(path, k, xb);
      b.sheet(F, K, function (u, v) { var q = pa.clone().lerp(pb, u); q.z = lerp(-1, 1, v) * (q.z - 4); return q; }, 4, 4, 4);
      sides.forEach(function (s) { var o = V(-(pb.y - pa.y), pb.x - pa.x, 0).normalize().multiplyScalar(2.4); b.run(F, K, pa.clone().add(o).setZ(s * (pa.z - 10.5)), pb.clone().add(o).setZ(s * (pb.z - 12)), 1.8); });
    };
    web(L.spar, P.headTop.x - 14, P.headTop.x - 58, 'x'); web(L.down, P.headBottom.y - 18, P.headBottom.y - 62, 'y');
    /* cross tubes, welded to the inner faces */
    var cross = function (c, dia) {
      b.cyl(F, K, V(c.x, c.y, -c.z + 10), V(c.x, c.y, c.z - 10), dia / 2, 0, 18, 0);
      sides.forEach(function (s) { b.ringBead(F, K, V(c.x, c.y, s * (c.z - L.railW / 2 - 0.4)), Z, dia / 2 + 1.2, 2.4); });
    };
    cross(L.crossLow, 25); cross(L.crossUp, 25); cross(L.crossShock, L.f.crossShock ? L.f.crossShock.dia : 22);
    var cd = at(L.down, 'y', P.motorCentre.y - 12); cross(cd, 22);
    cross(at(L.down, 'y', P.motorCentre.y + 95), 22);
    /* bar across the top of the spars that carries the tank cover */
    var ce = P.crossTubeEndR || V(660, 726, 77), cz = Math.abs(ce.z), sq = nearest(L.spar, V(ce.x, ce.y, cz));
    b.cyl(F, K, V(ce.x, ce.y, -cz), V(ce.x, ce.y, cz), 9, 5, 20, 0.8);
    sides.forEach(function (s) {
      var n2 = V(-sq.t.y, sq.t.x, 0).normalize(); if (n2.y < 0) n2.negate(); var o = [], u = V(ce.x - sq.x, ce.y - sq.y, 0), w = sq.clone().addScaledVector(n2, L.railH / 2 - 1.5);
      b.plate(F, K, [[ce.x - 8, ce.y + 2], [ce.x + 8, ce.y + 2], [w.x + 15, w.y + sq.t.y / sq.t.x * 15], [w.x - 15, w.y - sq.t.y / sq.t.x * 15]], s * sq.z - 3, 6, null, { r: 4 });
      b.ringBead(F, K, V(ce.x, ce.y, s * (sq.z - 3.6)), Z, 9.8, 1.8);
    });
    /* upper shock clevis on its cross tube */
    var st = P.shockTop, cs = L.crossShock, dx = cs.x - st.x;
    sides.forEach(function (s) {
      b.plate(F, K, [[st.x - 14, st.y - 13], [st.x + dx * 0.5, st.y - 14], [cs.x + 4, cs.y - 15], [cs.x + 14, cs.y + 2], [cs.x + 2, cs.y + 17], [st.x + dx * 0.4, st.y + 17], [st.x - 14, st.y + 13]], s > 0 ? 16.5 : -22.5, 6, [[st.x, st.y, 5.2], [st.x + dx * 0.52, st.y + 2, 5]], { r: 11 });
      b.ringBead(F, K, V(cs.x, cs.y, s * 23.2), Z, 12.6, 2.2);
      b.ringBead(F, K, V(cs.x, cs.y, s * 15.8), Z, 12.6, 2.2);
    });
    return b.done('frame');
  }

  /* ---------- subframe ---------- */
  function subframe(ctx, p) {
    if (!cradleReady(ctx.geo)) return subframeG(ctx, p);
    var b = new Bld(ctx), L = layoutC(ctx), F = 'subframe', K = 'powder', U = L.f.subUpper, W = L.f.subLower, sides = [1, -1];
    var cut = p.cut || 0;      // mm taken off the tail loop
    var tip = U.pts[U.pts.length - 1], zl = L.zi - 5, ends = [];
    sides.forEach(function (sd) {
      var up = U.pts.map(function (q) { return q.clone(); }), lo = W.pts.map(function (q) { return q.clone(); });
      up[0].set(L.subA.x - 6, L.subA.y + 2, zl - 2); lo[0].set(L.subB.x - 6, L.subB.y + 4, zl - 2);
      if (cut) { var e = at(up, 'x', tip.x + cut); up = up.filter(function (q) { return q.x > tip.x + cut + 5; }); up.push(V(e.x, e.y, e.z)); }
      var jo = nearest(up, lo[lo.length - 1]); lo[lo.length - 1].copy(jo);
      up = fillet(mirrorPts(up, sd), 90); lo = fillet(mirrorPts(lo, sd), 60);
      b.tube(F, K, up, U.dia, { seg: 16 }); b.tube(F, K, lo, W.dia, { seg: 14 });
      ends.push(up[up.length - 1]);
      var T1 = lo[lo.length - 2].clone().sub(lo[lo.length - 1]).normalize();
      b.ringBead(F, K, lo[lo.length - 1].clone().addScaledVector(T1, U.dia / 2 / Math.max(0.35, Math.sin(T1.angleTo(up[up.length - 2].clone().sub(up[up.length - 1]).normalize())))), T1, W.dia / 2 + 1.2, 2.2);
      /* flat bolt lugs against the inside of the spars */
      [[L.subA, up], [L.subB, lo]].forEach(function (q) {
        var c = q[0], t = q[1][3].clone().sub(q[1][0]).normalize(), n = V(-t.y, t.x, 0);
        var pt = function (a, h) { return [c.x + t.x * a + n.x * h, c.y + t.y * a + n.y * h]; };
        b.plate(F, K, [pt(-13, -13), pt(30, -9), pt(38, 0), pt(30, 9), pt(-13, 13)], sd > 0 ? L.zi - 6.5 : -L.zi, 6.5, [[c.x, c.y, 5.2]], { r: 11 });
      });
      if (p.brace) {     // preview: extra diagonal
        var m1 = nearest(up, V(up[0].x - 95, up[0].y, up[0].z)), m2 = nearest(lo, V(lo[0].x - 35, lo[0].y, lo[0].z));
        b.tube(F, K, [m2, m1], 14, { seg: 12 });
      }
      /* seat rail pads and tail/fender ears */
      [0.3, 0.62].forEach(function (u) {
        var c = nearest(up, up[0].clone().lerp(up[up.length - 1], u)), n = V(-c.t.y, c.t.x, 0).normalize(); if (n.y < 0) n.negate();
        var o = c.clone().addScaledVector(n, U.dia / 2 - 1.5), pt = function (a, h) { return [o.x + c.t.x * a + n.x * h, o.y + c.t.y * a + n.y * h]; };
        b.plate(F, K, [pt(-12, 0), pt(12, 0), pt(8, 13), pt(-8, 13)], c.z - 2, 4, [pt(0, 7).concat([3.2, 10])], { r: 5 });
      });
    });
    var xt = function (x, dia) {
      var c = nearest(U.pts, V(x, at(U.pts, 'x', x).y, at(U.pts, 'x', x).z));
      b.cyl(F, K, V(c.x, c.y, -c.z), V(c.x, c.y, c.z), dia / 2, 0, 16, 0);
      sides.forEach(function (s) { b.ringBead(F, K, V(c.x, c.y, s * (c.z - U.dia / 2 - 0.3)), Z, dia / 2 + 1.1, 2.1); });
      return c;
    };
    var mid = xt((L.f.subCrossMid || { pts: [V(300, 0, 0)] }).pts[0].x, 18), re = xt(Math.max((L.f.subCrossRear || { pts: [V(60, 0, 0)] }).pts[0].x, tip.x + cut + 18), 18);
    /* tail and rear fender plate between the ends */
    var c1 = V(re.x + 4, re.y - 1, 0), z1 = re.z - 6, sl = nearest(U.pts, re).t;
    var pl = function (u, v) { var x = lerp(-26, 30, u); return V(c1.x + sl.x * x, c1.y + sl.y * x - 9 + 0, lerp(-z1, z1, v)); };
    b.sheet(F, K, pl, 2, 2, 3);
    /* rubber end plugs */
    ends.forEach(function (e, i) { var t = V(-1, 0.3, 0); b.cyl('plugs', 'rubber', e, e.clone().addScaledVector(sl.x < 0 ? sl : sl.clone().negate(), 5), U.dia / 2 - 0.6, 0, 14, 1.5); });
    return b.done('subframe');
  }

  /* ---------- swingarm ---------- */
  function swingarm(ctx, p) {
    if (!cradleReady(ctx.geo)) return swingarmG('box')(ctx, p);
    var b = new Bld(ctx), L = layoutC(ctx), P = L.P, F = 'arm', K = 'powder', pv = P.swingPivot, sides = [1, -1], ext = p.ext || 0, w = L.armW;
    var joinX = L.ax.x + 52, body = L.arm.filter(function (q) { return q.x > joinX + 8; }); body.push(L.armAt(joinX));
    var belly = function (x) { return 15 * Math.exp(-Math.pow((x - 206) / 48, 2)); };      // the arm is deepest ahead of the tyre
    sides.forEach(function (sd) {
      var path = mirrorPts(body.map(function (q) { return V(q.x, q.y - belly(q.x) / 2, q.z); }), sd);
      var f = b.sweep(F, K, path, function (u, i) { return rrect(L.armH(path[i].x) + belly(path[i].x), w, 5, 3); }, { ref: Z, cap: false });
      /* rounded nose at the pivot */
      b.cyl(F, K, V(pv.x, pv.y, sd * (L.arm[0].z - w / 2)), V(pv.x, pv.y, sd * (L.arm[0].z + w / 2)), L.armH(pv.x) / 2, 0, 28, 2);
      /* slotted dropout, one piece with the arm end */
      var o = [L.tp(-58, 16), L.tp(20, 16), L.tp(47 + ext, 14.5), L.tp(47 + ext, -14.5), L.tp(20, -16), L.tp(-58, -16)];
      var a = L.tp(-21, 0), c = L.tp(21 + ext, 0);
      b.plate(F, K, o.map(function (q, i) { return i === 2 || i === 3 ? q.concat([5]) : q.concat([1]); }), sd > 0 ? L.dropZ - w / 2 : -L.dropZ - w / 2, w, [{ slot: [c[0], c[1], a[0], a[1], 8] }], { bevel: 1.6 });
      var je = nearest(path, V(joinX, L.armAt(joinX).y, sd * L.dropZ)), fr = f[f.length - 1];
      b.secBead(F, K, path[path.length - 1], fr, L.armH(joinX) + 0.4, w + 0.4, 1.9);
      /* bronze pivot bush and seal between arm and frame */
      var z0 = L.arm[0].z + w / 2;
      b.rev('bare', 'steel', V(pv.x, pv.y, sd * z0), V(0, 0, sd), [[0, 8], [0, 15.5], [L.zi - 1.4 - z0, 15.5], [L.zi - 1.4 - z0, 8]], 24);
      /* corner gussets at the bridge */
      var bx = L.bridge.x, by = L.bridge.y, zi = L.armAt(bx).z - w / 2;
      b.sheet(F, K, function (u, v) { return V(bx + 13 + u * 26, by - 2 + u * 2, sd * (zi + 1 - v * 26 * (1 - u * 0.94))); }, 4, 3, 4);
      b.ringBead(F, K, V(bx, by, sd * (zi - 0.4)), Z, L.bridgeR + 1.2, 2.4);
      b.ringBead(F, K, V(pv.x, pv.y, sd * (L.arm[0].z - w / 2 - 0.4)), Z, 19.4, 2.4);
      if (p.truss) {     // preview: tubular brace slung under the arm, outside the chain
        var q0 = L.armAt(bx + 24), q1 = L.armAt(L.ax.x + 78), qa = L.armAt(bx - 38), qb = L.armAt(L.ax.x + 128), yy = function (q) { return q.y - L.armH(q.x) / 2; }, hh = 30, zt = 4;
        var tp = fillet(mirrorPts([V(q0.x, yy(q0) + 4, q0.z + zt), V(qa.x, yy(qa) - hh, qa.z + zt), V(qb.x, yy(qb) - hh, qb.z + zt), V(q1.x, yy(q1) + 4, q1.z + zt)], sd), 40);
        b.tube(F, K, tp, 14, { seg: 14 });
        [0.3, 0.72].forEach(function (u) { var c2 = tp[Math.round(u * (tp.length - 1))], c3 = nearest(tp, mirrorPts([L.armAt(lerp(qa.x, qb.x, u))], sd)[0]), a3 = L.armAt(c3.x); b.tube(F, K, [c3.clone(), V(c3.x, yy(a3) + 3, c3.z)], 11, { seg: 12 }); b.ringBead(F, K, V(c3.x, yy(a3) - 0.4, c3.z), V(0, 1, 0), 6.4, 1.8); });
        [[tp[0], q0], [tp[tp.length - 1], q1]].forEach(function (e2, i2) { b.ringBead(F, K, V(e2[0].x + (i2 ? 5 : -6), yy(e2[1]) - (i2 ? 1 : 1), e2[0].z), V(0, 1, 0), 8.6, 2); });
      }
    });
    /* pivot tube and bridge */
    b.cyl(F, K, V(pv.x, pv.y, -L.arm[0].z), V(pv.x, pv.y, L.arm[0].z), 18, 0, 26, 0);
    var zb = L.armAt(L.bridge.x).z - 8;
    b.cyl(F, K, V(L.bridge.x, L.bridge.y, -zb), V(L.bridge.x, L.bridge.y, zb), L.bridgeR, 0, 24, 0);
    /* shear plate between pivot tube and bridge, drilled */
    var x0 = L.bridge.x + 6, x1 = pv.x - 8, yk = lerp(L.bridge.y, pv.y, 0.5) - 9, m = new T.Matrix4().makeRotationX(Math.PI / 2); m.setPosition(0, yk, 0);
    b.plate(F, K, [[x0, -34], [x1, -34], [x1, 34], [x0, 34]], -2, 4, [[(x0 + x1) / 2, -17, 9], [(x0 + x1) / 2, 17, 9]], { r: 2, m: m });
    [-34, 34].forEach(function (z) { b.run(F, K, V(x0 + 6, yk, z), V(x1 - 6, yk, z), 1.6); });
    /* lower shock clevis */
    var sb = P.shockBottom, br = L.bridge;
    sides.forEach(function (s) {
      b.plate(F, K, [[sb.x - 13, sb.y + 12], [sb.x + 13, sb.y + 12], [br.x + 17, br.y + 4], [br.x + 12, br.y - 11], [br.x - 13, br.y - 9], [br.x - 17, br.y + 4]], s > 0 ? 16.5 : -22.5, 6, [[sb.x, sb.y, 5.2]], { r: 10 });
      b.ringBead(F, K, V(br.x, br.y, s * 23.4), Z, L.bridgeR + 1.2, 2.1);
    });
    /* chain slider on the left arm, held by the pivot end */
    var sl = [], i, xa = pv.x + 6, xb = pv.x - 120;
    for (i = 0; i <= 12; i++) { var x = lerp(xa, xb, i / 12), q = L.armAt(Math.min(x, pv.x)); sl.push(V(x, (x > pv.x ? pv.y + Math.sqrt(Math.max(0, 441 - Math.pow(x - pv.x, 2))) : q.y + L.armH(x) / 2) + 1, -q.z)); }
    b.sweep('slider', 'rubber', sl, rrect(4, w - 1, 1.5, 2), { ref: Z });
    /* clip-on guards over the top of the arm, trimmed under the chain on the left */
    var cap = (ctx.geo.bodyPanels || []).filter(function (q) { return q.name === 'swingarmCap'; })[0];
    if (cap && !p.noCaps) {
      var rt = ctx.paramsOf ? ctx.paramsOf('rearSprocket') : null, dt = ctx.paramsOf ? ctx.paramsOf('driveSprocket') : null, pc = L.S.chainPitch || 12.7;
      var Rr = pc / 2 / Math.sin(Math.PI / ((rt && rt.teeth) || L.S.drivenTeeth)), Rd = pc / 2 / Math.sin(Math.PI / ((dt && dt.teeth) || L.S.driveTeeth));
      var A = P.rearSprocket, B2 = P.driveSprocket, run = function (x) { return lerp(A.y + Rr, B2.y + Rd, (x - A.x) / (B2.x - A.x)) - 9; };
      sides.forEach(function (sd) {
        var yTop = function (x) { return L.armAt(x).y + L.armH(x) / 2; };
        var x0 = Math.min.apply(null, cap.sidePts.map(function (q) { return q[0]; })), x1 = Math.max.apply(null, cap.sidePts.map(function (q) { return q[0]; }));
        var crest = [], i2, N = 14, prof = [0, 3, 4, 6, 7].map(function (k) { return cap.sidePts[k]; });
        var topY0 = function (x) { var k; for (k = 1; k < prof.length; k++) if (x <= prof[k][0]) return lerp(prof[k - 1][1], prof[k][1], clamp((x - prof[k - 1][0]) / Math.max(1, prof[k][0] - prof[k - 1][0]), 0, 1)); return prof[prof.length - 1][1]; }, topY = function (x) { var t = 0, k; for (k = -3; k <= 3; k++) t += topY0(clamp(x + k * 9, x0, x1)); t = 350; [[175, 318], [186, 332], [207, 337], [221, 344], [251, 349], [300, 351]].reduce(function (a, c) { if (x >= a[0] && x <= c[0]) t = lerp(a[1], c[1], (x - a[0]) / (c[0] - a[0])); return c; }); var gap = 0; [213, 258].forEach(function (c) { gap = Math.max(gap, 1 - smooth((Math.abs(x - c) - 4) / 3)); }); return lerp(t, yTop(x) + 5.5, gap); };
        b.sheet('caps', 'plastic', function (u, v) {
          var x = lerp(x0, x1 - 1, u), q = L.armAt(x), hw2 = w / 2 + 1.8, yt = yTop(x), y1 = Math.max(yt + 3, sd < 0 ? Math.min(topY(x), run(x)) : topY(x)), a = v * 6;
          var c2 = Math.cos(Math.PI * v), pw = function (t, e) { return (t < 0 ? -1 : 1) * Math.pow(Math.abs(t), e); }, up = Math.pow(Math.max(0, Math.sin(Math.PI * v)), 0.55);   /* superellipse: flat crown, tight shoulders */
          return V(x, lerp(yt - 9, y1, up), sd * (q.z - pw(c2, 0.5) * hw2));
        }, ctx.light ? 26 : 44, 10, 2.6);
      });
    }
    return b.done('swingarm');
  }

  /* ---------- axle blocks and adjusters ---------- */
  function axleBlocks(ctx, p) {
    var b = new Bld(ctx), L = layout(ctx); if (L.rigid) return axlePlates(ctx, p);
    var S = L.S.axleBlock || [36, 34, 14], F = 'block', arm = ctx.paramsOf ? ctx.paramsOf('swingarm') : null;
    var ext = (arm && arm.ext) || 0, w = L.generic ? Math.min(L.armW, 26) : L.armW, zf = L.dropZ + w / 2, th = S[2] * 0.3, type = p.type || 'block', hc = L.tailHalf || (L.generic ? L.dropH / 2 : 16), hx = S[0] / 2, hy = S[1] / 2;
    [1, -1].forEach(function (sd) {
      var D = L.tail, tq = function (t, h, zz) { var q = L.tp(t, h); return V(q[0], q[1], zz * sd); };
      var slab = function (t0, t1, h, z0, z1, hole, r, bevel) { b.plate(F, 'alloy', [L.tp(t0, h), L.tp(t1, h), L.tp(t1, -h), L.tp(t0, -h)], sd > 0 ? z0 : -z1, z1 - z0, hole ? [[L.ax.x, L.ax.y, 7.4, 20]] : null, { r: r, bevel: bevel }); };
      var te = L.tailLen || 47 + ext, i, k;
      if (type === 'snail') {
        var o = [], n = 28;
        for (i = 0; i < n; i++) { var a = i / n * TAU, r = lerp(14.5, 28, i / (n - 1)) - (i % 2 ? 1.8 : 0); o.push([L.ax.x + Math.cos(a) * r, L.ax.y + Math.sin(a) * r, 0.5]); }
        b.plate(F, 'alloy', o, sd > 0 ? zf + 0.1 : -zf - th, th - 0.1, [[L.ax.x, L.ax.y, 7.4, 20]], { r: 0.5, bevel: 0.5 });
        var pin = tq(26, 0, zf); pin.y -= 0;
        b.cyl('bare', 'steel', tq(27, 0, zf - 4), tq(27, 0, zf + th + 4), 4.2, 0, 16);
      } else {
        /* cheek on the outer face, tongue in the slot */
        slab(-hx, hx, hy, zf + 0.1, zf + th, true, p.r || 5, 1);
        slab(-13, 13, 7.6, L.dropZ - w / 2 + 0.5, zf + 0.5, true, 2, 0.4);
        if (p.pocket) [-1, 1].forEach(function (q) { [-1, 1].forEach(function (v) { var c = tq(q * (hx - 6), v * (hy - 6), zf + th + 0.1); b.rev('bare', 'black', c, V(0, 0, sd), [[0, 2.6], [0, 0]], 12); }); });
        b.sweep('bare', 'black', [tq(0, hy - 1, zf + th + 0.1), tq(0, hy - 6, zf + th + 0.1)], rrect(0.3, 1.1, 0.1, 1), { ref: D });
        for (k = 0; k < 6; k++) b.sweep('bare', 'black', [tq(-hx - 4 - k * 4, 15, zf + 0.1), tq(-hx - 4 - k * 4, k % 2 ? 11 : 8, zf + 0.1)], rrect(0.3, 0.8, 0.1, 1), { ref: D });
        /* end cap on the arm, adjuster bolt down the slot, lock nut */
        var m = new T.Matrix4().makeBasis(Z.clone(), L.tailUp.clone(), new T.Vector3().crossVectors(Z, L.tailUp)), e = L.tp(te + 2.2, 0), zc = L.dropZ;
        m.setPosition(e[0], e[1], 0);
        b.plate(F, 'alloy', [[sd * (zc - w / 2 - 1), -hc], [sd * (zc + w / 2 + 1), -hc], [sd * (zc + w / 2 + 1), hc], [sd * (zc - w / 2 - 1), hc]], -2.2, 4.4, null, { r: 4, m: m });
        b.cyl('bare', 'steel', tq(12, 0, zc), tq(te + 16, 0, zc), 4, 0, 14, 0.6);
        b.bolt('bare', 'steel', tq(te + 4.6, 0, zc), D, 8, { style: 'nut' });
        b.bolt('bare', 'steel', tq(te + 15, 0, zc), D, 8, { washer: false });
      }
      if (type === 'sleeve') {   // the maker's axle sleeve: a turned spacer on the inside of each arm
        b.rev('sleeve', 'alloy', V(L.ax.x, L.ax.y, sd * (L.dropZ - w / 2 - 0.1)), V(0, 0, -sd), [[0, 7.6], [0, 15], [1, 16], [3.4, 16], [4, 13.5], [7, 13.5], [7.6, 12.8], [7.6, 7.6], [0, 7.6]], 28);
      }
    });
    return b.done('axleBlocks');
  }

  /* ---------- shock ---------- */
  function shock(ctx, p) {
    var b = new Bld(ctx), L = layout(ctx); if (L.noShock) return b.done('shock');
    var S = L.S, a = L.P.shockTop.clone(), c = L.P.shockBottom.clone(), D = c.clone().sub(a), len = D.length(); D.divideScalar(len);
    var od = p.coilOD || S.shockCoilOD || 54, wire = Math.max(p.wire || 8.5, od * 0.165), room = len - 60, turns = clamp((p.coils || S.shockCoils || 7) + 1.5, room / (wire * 2.55) + 0.9, room / (wire * 1.55)), R = od / 2 - wire / 2,   /* coils = working coils; the two closed end coils come on top */
      at1 = function (s) { return a.clone().addScaledVector(D, s); };
    var side = V(-D.y, D.x, 0); if (side.x < 0) side.negate();          // towards the front of the bike
    var rsd = p.resSide === 'rear' ? side.clone().negate() : p.resSide === 'left' ? V(0, 0, -1) : p.resSide === 'right' ? V(0, 0, 1) : side;
    var s0 = 31, s1 = len - 27, body = Math.min(R - wire / 2 - 1.5, 17), pre = p.preload === undefined ? 4 : p.preload;
    var eye = function (q, r, z) {   // eyelet with rubber bush and steel sleeve
      b.rev('body', 'alloy', V(q.x, q.y, -z), Z, [[0, r - 4.5], [0, r - 1], [1, r], [2 * z - 1, r], [2 * z, r - 1], [2 * z, r - 4.5], [0, r - 4.5]], 30);
      b.rev('bare', 'rubber', V(q.x, q.y, -z + 0.7), Z, [[0, 7.4], [0, r - 4.4], [2 * z - 1.4, r - 4.4], [2 * z - 1.4, 7.4]], 26);
      b.rev('bare', 'steel', V(q.x, q.y, -16.3), Z, [[0, 5.2], [0, 7.5], [32.6, 7.5], [32.6, 5.2], [0, 5.2]], 22);
    };
    eye(a, 14, 12); eye(c, 14, 12);
    /* top cap, damper body with preload thread, collars */
    b.rev('body', 'alloy', at1(9), D, [[0, 9], [3, 13], [9, body + 3], [16, body + 3], [18, body + 1], [18, 0]], 32);
    var th = [[14, 0], [14, body]], i, thr = s0 + 20;
    for (i = 0; i < 11; i++) { var s = 16 + i * (thr - 16) / 11; th.push([s, body], [s + (thr - 16) / 22, body - 1]); }
    th.push([thr, body - 1], [len * 0.56, body - 1], [len * 0.56 + 2, body - 3], [len * 0.56 + 2, 0]);
    b.rev('body', 'alloy', a, D, th, 28);
    [[s0 - 4 + pre * 0, 6.5, od / 2 + 1.5, true], [s0 - 10.6, 5, od / 2 - 3.5, true]].forEach(function (q) {
      b.rev('collar', 'alloy', at1(q[0]), D, [[0, body], [0, q[2] - 1], [1, q[2]], [q[1] - 1, q[2]], [q[1], q[2] - 1], [q[1], body]], 36);
      for (var k = 0; k < 8; k++) { var t = k / 8 * TAU, rr = V(0, 0, 1).multiplyScalar(Math.cos(t)).addScaledVector(side, Math.sin(t)); b.cyl('collar', 'black', at1(q[0] + q[1] / 2).addScaledVector(rr, q[2] - 1.5), at1(q[0] + q[1] / 2).addScaledVector(rr, q[2] + 0.15), 1.9, 0, 8, 0); }
    });
    /* shaft, bump stop, lower spring seat and clevis */
    b.cyl('shaft', 'steel', at1(len * 0.5), at1(len - 12), p.shaft || 7, 0, 22, 0);
    b.rev('bare', 'rubber', at1(s1 - 27), D, [[0, 7], [0, 10], [3, 12.5], [8, 10.5], [13, 13], [20, 11], [22, 7]], 20);
    b.rev('body', 'alloy', at1(s1), D, [[-5, 7], [-5, R - wire], [0, R - wire], [0, od / 2 + 1], [1, od / 2 + 2], [4, od / 2 + 2], [6, od / 2 - 2], [9, 14], [15, 10], [15, 0]], 36);
    /* spring */
    var c0 = at1(s0 + 2.6), c1 = at1(s1);
    b.spring('spring', 'powder', c0, c1, R, wire, turns, { seg: turns > 7.5 ? 15 : 18, sides: 8 });
    if (p.sleeve) {     // neoprene sleeve closed with a hook and loop seam
      var r2 = od / 2 + 4, pr = [], n = 14; for (i = 0; i <= n; i++) pr.push([lerp(s0 + 1, s1 + 4, i / n), r2 + (i % 2 ? 0 : -1.1)]);
      b.rev('sleeve', 'rubber', a, D, [[s0 + 1, r2 - 4]].concat(pr, [[s1 + 4, r2 - 4]]), 36);
      b.sweep('sleeve', 'black', [at1(s0 + 4).addScaledVector(Z, r2 + 0.6), at1(s1 + 1).addScaledVector(Z, r2 + 0.6)], rrect(16, 2.4, 1, 2), { ref: Z });
    }
    if (p.res) {        // gas reservoir: "piggyback" on the cap or "remote" on a hose
      var rr0 = 17, off = od / 2 + rr0 + 3, rs, re, rd = D.clone();
      if (p.res === 'piggyback') { rs = at1(12).addScaledVector(rsd, off); }
      else if (L.generic) { rs = at1(p.resAt || 4).addScaledVector(side, off + 22).addScaledVector(Z, -(p.resLen || 78) / 2); rd = Z.clone(); }
      else { var cu = L.crossUp, cs = L.crossShock; rs = V(cs.x + 5, cs.y - 29, 0); rd = V(cu.x - cs.x, cu.y - cs.y, 0).normalize(); rd = V(0, 0, 1); rs.z = -42; }
      var rl = p.resLen || 78;
      b.rev('reservoir', 'alloy', rs, rd, [[0, 0], [0, rr0 - 4], [3, rr0 - 1], [8, rr0 - 1], [8.5, rr0], [rl - 9, rr0], [rl - 8.5, rr0 - 1], [rl - 4, rr0 - 1], [rl, rr0 - 5], [rl, 0]], 32);
      b.rev('collar', 'alloy', rs.clone().addScaledVector(rd, rl), rd, [[0, 9], [5, 9], [6, 8], [6, 0]], 20);   // adjuster knob
      b.rev('bare', 'steel', rs, rd.clone().negate(), [[0, 5], [6, 5], [7, 4], [7, 0]], 14);
      if (p.res === 'piggyback') {
        b.sweep('body', 'alloy', [at1(19), at1(19).addScaledVector(rsd, off)], function (u) { return rrect(lerp(20, 15, u), lerp(26, 20, u), 5, 3); }, { ref: Math.abs(rsd.z) > 0.5 ? side : Z });
      } else {
        var h0 = at1(18).addScaledVector(Z, -body - 2), h1 = rs.clone(); h1.z -= 9;
        var hp = new T.CatmullRomCurve3([h0, h0.clone().add(V(4, 6, -12)), h1.clone().add(V(-12, 12, -9)), h1.clone().add(V(0, 0, -8)), h1]).getPoints(26);
        b.tube('bare', 'rubber', hp, 8, { seg: 10 });
        b.cyl('bare', 'steel', at1(18).addScaledVector(Z, -body + 1), h0.clone().addScaledVector(Z, -5), 5.5, 0, 12);
      }
    }
    /* rebound screw at the lower eye when the shock has one */
    if (p.adjust) { var k0 = at1(len - 17).addScaledVector(side, 9); b.rev('collar', 'alloy', k0, side, [[0, 5.5], [4, 5.5], [5, 4.5], [5, 0]], 16); b.sweep('bare', 'black', [k0.clone().addScaledVector(side, 5.1).addScaledVector(Z, -3.5), k0.clone().addScaledVector(side, 5.1).addScaledVector(Z, 3.5)], rrect(0.4, 1.4, 0.1, 1), { ref: D }); }
    return b.done('shock');
  }

  /* ---------- motor guard and skid plate ---------- */
  function guardPath(L, off, x0, yTop) {      // offset of the lower rail, from its front leg back to x0
    var src = L.down, o = [], i;
    for (i = 1; i < src.length - 1; i++) {
      if (src[i].y > yTop || src[i].x < x0 || src[i].y > L.P.motorCentre.y + 40) continue;
      var t = src[i + 1].clone().sub(src[i - 1]); t.z = 0; t.normalize(); var n = V(t.y, -t.x, 0); if (n.x * (src[i].x - L.P.motorCentre.x) + n.y * (src[i].y - L.P.motorCentre.y) < 0) n.negate();
      o.push(V(src[i].x + n.x * off, src[i].y + n.y * off, 0));
    }
    var e = at(src, 'x', x0), q = o[0]; o.push(V(x0, e.y - off, 0));
    var top = at(src, 'y', yTop), t2 = top.t.clone(); t2.z = 0; t2.normalize(); var n2 = V(-t2.y, t2.x, 0); if (n2.x < 0) n2.negate();
    o.unshift(V(top.x + n2.x * off, top.y + n2.y * off, 0));
    return o.filter(function (p, j) { return !j || p.distanceTo(o[j - 1]) > 2; });
  }
  function skidRear(L) { return L.P.pegR.x + 40; }
  function skidBolts(L, p) {
    var yT = L.P.motorCentre.y + 20, f = at(L.down, 'y', yT - 14), r0 = at(L.down.slice().reverse(), 'x', skidRear(L) + 22), o = [];
    if (p.flat) { var x = [skidRear(L) + 14, L.generic ? Math.max(skidRear(L) + 50, L.P.motorCentre.x + 10) : L.f.downTube.pts[7].x - 12]; x.forEach(function (v) { var q = at(L.down.slice().reverse(), 'x', v); [1, -1].forEach(function (s) { o.push([V(v, q.y - L.railH / 2 - 0.5 - (p.th || 4), s * L.railZ), V(0, -1, 0)]); }); }); return o; }
    f = at(L.down, 'y', Math.min(338, yT - 14)); if (!L.generic) { f = V(606, 336, 0); r0 = V(482, 238, 0); }
    if (!L.generic) o.length = 0; [f, r0].forEach(function (q) { [1, -1].forEach(function (s) { o.push([V(q.x, q.y, s * (L.zo + 3.6)), V(0, 0, s)]); }); });
    return o;
  }
  function skidGuard(ctx, p) {
    var b = new Bld(ctx), L = layout(ctx); if (!L.down) return b.done('skidPlate');
    var F = 'plate', path = fillet(guardPath(L, L.railH / 2 + 2.6, skidRear(L), L.P.motorCentre.y + 20), 40, 12), n = path.length, i, Ls = [0]; if (n < 5) return b.done('skidPlate');
    for (i = 1; i < n; i++) Ls.push(Ls[i - 1] + path[i].distanceTo(path[i - 1]));
    var W = L.zo + 2, T1 = path.map(function (q, k) { return path[Math.min(n - 1, k + 1)].clone().sub(path[Math.max(0, k - 1)]).normalize(); });
    var nrm = T1.map(function (t) { var m = V(-t.y, t.x, 0); return m; });
    var c = L.P.motorCentre; nrm.forEach(function (m, k) { if (m.x * (c.x - path[k].x) + m.y * (c.y - path[k].y) < 0) m.negate(); });
    var depth = function (u) { return lerp(20, 43, smooth(u / 0.35)) - 6 * smooth((u - 0.85) / 0.15); };
    var prof = function (u) {            // [height above the path, z] from the left lip to the right lip
      var d = depth(u), o = [[d, -W], [d * 0.55, -W], [9, -W]], k, rib = 2.8 * smooth((u - 0.42) / 0.14);
      for (k = 1; k <= 3; k++) { var a = k / 3 * Math.PI / 2; o.push([9 - 9 * Math.sin(a), -W + 9 - 9 * Math.cos(a)]); }
      [-0.62, -0.56, -0.46, -0.4, -0.12, -0.06, 0.06, 0.12, 0.4, 0.46, 0.56, 0.62].forEach(function (z, k2) { o.push([(k2 % 4 === 1 || k2 % 4 === 2) ? -rib : 0, z * W]); });
      for (k = 2; k >= 0; k--) { a = k / 3 * Math.PI / 2; o.push([9 - 9 * Math.sin(a + Math.PI / 6 * 0), W - 9 + 9 * Math.cos(a)]); }
      o.push([d * 0.55, W], [d, W]); return o;
    };
    var nv = prof(0.5).length - 1;
    b.sheet(F, 'plastic', function (u, v) {
      var s = u * Ls[n - 1], k = 1; while (k < n - 1 && Ls[k] < s) k++;
      var f = (s - Ls[k - 1]) / (Ls[k] - Ls[k - 1]), q = path[k - 1].clone().lerp(path[k], f), m = nrm[k - 1].clone().lerp(nrm[k], f).normalize(), pr = prof(u), a = v * nv, j = Math.min(nv - 1, Math.floor(a + 1e-9)), g = a - j;
      var h = lerp(pr[j][0], pr[j + 1][0], g), z = lerp(pr[j][1], pr[j + 1][1], g); return q.addScaledVector(m, h).setZ(z);
    }, 34, nv, 3);
    /* recessed panel at the top of the front face, rows of X and slash holes under it */
    var spot = function (s, z, h) { var k = 1; while (k < n - 1 && Ls[k] < s) k++; var f = (s - Ls[k - 1]) / (Ls[k] - Ls[k - 1]); return path[k - 1].clone().lerp(path[k], f).addScaledVector(nrm[k - 1].clone().lerp(nrm[k], f).normalize(), h).setZ(z); };
    var ribAt = function () { return 0; };
    var slash = function (s, z, ds, dz) { var h = 1.62 + ribAt(z), t = path[1].clone().sub(path[0]).normalize(); b.sweep('vents', 'black', [spot(s - ds, z - dz, -h), spot(s, z, -h), spot(s + ds, z + dz, -h)], rrect(0.5, 3.4, 0.2, 1), { ref: function (i, tt) { return nrm[2].clone().cross(tt); } }); };
    for (i = 0; i < 4; i++) for (var j2 = -5; j2 <= 5; j2++) { var sv = 46 + i * 15, zv = j2 * 15.5; if (ribAt(zv - 5) !== ribAt(zv + 5) || ribAt(zv) !== ribAt(zv - 5)) continue; if ((i + j2) % 3 === 0) { slash(sv, zv, 4.5, 4.5); slash(sv, zv, 4.5, -4.5); } else slash(sv, zv, 4.5, (i % 2 ? 4.5 : -4.5)); }
    [[8, -W + 16, 8, W - 16], [34, -W + 24, 34, W - 24], [8, -W + 16, 34, -W + 24], [8, W - 16, 34, W - 24]].forEach(function (q) {
      var o = [], m2 = 24; for (var k5 = 0; k5 <= m2; k5++) { var zz = lerp(q[1], q[3], k5 / m2); o.push(spot(lerp(q[0], q[2], k5 / m2), zz, -1.6 - ribAt(zz) * 0.9)); }
      b.sweep(F, 'plastic', o, rrect(2.4, 3, 0.8, 1), { ref: function (i, tt) { return nrm[1].clone().cross(tt); } });
    });
    skidBolts(L, p).forEach(function (q) { b.bolt('bolts', 'steel', q[0], q[1], 6, { style: 'button', washer: false }); });
    return b.done('skidPlate');
  }
  function skidAlloy(ctx, p) {
    var b = new Bld(ctx), L = layout(ctx); if (!L.down || at(L.down, 'y', L.P.motorCentre.y + 16).y < Math.min.apply(null, L.down.map(function (q) { return q.y; })) + 30) return b.done('skidPlate');
    var F = 'plate', th = p.th || 4, off = L.railH / 2 + 0.5, src = L.f.downTube.pts, x0 = skidRear(L), W = L.railZ + 11, O = [], i, j;
    /* straight runs under the rail, mitred and welded at the bends */
    var K = [at(L.down, 'y', L.P.motorCentre.y + 16)]; src.forEach(function (q) { if (q.y < K[0].y - 14 && q.x > x0 + 20) K.push(q); }); K.push(at(L.down.slice().reverse(), 'x', x0));
    var N = [], D = []; for (i = 0; i < K.length - 1; i++) { var t = K[i + 1].clone().sub(K[i]).setZ(0).normalize(), n = V(-t.y, t.x, 0); if (n.x * (L.P.motorCentre.x - K[i].x) + n.y * (L.P.motorCentre.y - K[i].y) > 0) n.negate(); N.push(n); D.push(t); }
    for (i = 0; i < K.length; i++) { var n1 = N[Math.max(0, i - 1)], n2 = N[Math.min(N.length - 1, i)], m = n1.clone().add(n2).normalize(); O.push(V(K[i].x, K[i].y, 0).addScaledVector(m, (off + th / 2) / m.dot(n1))); }
    for (i = 0; i < O.length - 1; i++) {
      var l = O[i].distanceTo(O[i + 1]), Y = Z.clone(), Nn = new T.Vector3().crossVectors(D[i], Y), M = new T.Matrix4().makeBasis(D[i], Y, Nn).setPosition(O[i].x, O[i].y, 0), holes = [];
      var nose = i === 0 ? 4 : 0, cnt = Math.max(1, Math.floor(l / 30)); 
      if (p.holes !== 0 && l > 34) for (j = 0; j < cnt; j++) for (var z = -2; z <= 2; z++) if (!(i === 0 && Math.abs(z) === 2 && j === 0)) holes.push([l * (j + 0.5) / cnt, z * 27 + 0, 8.5, 12]);
      b.plate(F, 'alloy', [[0, -W + nose, i ? 0 : 8], [l, -W, i === O.length - 2 ? 8 : 0], [l, W, i === O.length - 2 ? 8 : 0], [0, W - nose, i ? 0 : 8]], -th / 2, th, holes, { r: 0, m: M, bevel: 0.6 });
      if (i) b.run('weld', 'alloy', V(O[i].x, O[i].y, -W + 2).addScaledVector(N[i], th / 2), V(O[i].x, O[i].y, W - 2).addScaledVector(N[i], th / 2), 1.8);
      /* folded side lips beside the rail */
      if (i) [1, -1].forEach(function (s) { b.plate(F, 'alloy', [[i === 1 ? 12 : 0, 0], [l, 0], [l, 13], [i === 1 ? 26 : 0, 13]].map(function (q) { return [O[i].x + D[i].x * q[0] - N[i].x * (q[1] - th / 2), O[i].y + D[i].y * q[0] - N[i].y * (q[1] - th / 2)]; }), s > 0 ? L.zo + 1 : -L.zo - 4.5, 3.5, null, { r: 1, bevel: 0.6 }); });
      if (i) [1, -1].forEach(function (s) { b.sweep(F, 'alloy', [V(O[i].x, O[i].y, s * (W + 0.5)), V(O[i + 1].x, O[i + 1].y, s * (W + 0.5))], rrect(th, 6, 1, 1), { ref: Z }); });
    }
    skidBolts(L, { flat: 1, th: th }).forEach(function (q) { b.bolt('bolts', 'steel', q[0], q[1], 8, { style: 'socket' }); });
    /* clamp tabs up the front leg */
    [1, -1].forEach(function (s) { var q = at(L.down, 'y', L.P.motorCentre.y - 2), c = nearest(O.slice(0, 2), V(q.x, q.y, 0)).clone().addScaledVector(N[0], th / 2 + 0.2).setZ(s * L.railZ); b.bolt('bolts', 'steel', c, N[0], 8, { style: 'socket' }); });
    return b.done('skidPlate');
  }

  /* ---------- foot pegs ---------- */
  function pegs(ctx, p) {
    var b = new Bld(ctx), L = layout(ctx), P = L.P, type = p.type || 'saw', drop = p.drop || 0, zb = L.zp, bt = 6, tip = Math.abs((P.pegTipR || V(375, 252, 208)).z) + (p.extra || 0);
    [1, -1].forEach(function (sd) {
      var c = L.generic ? L.peg : sd > 0 ? P.pegR : P.pegL, x = c.x, y = c.y - drop, zh = L.generic ? Math.max(zb + bt + 11, Math.min(L.peg.z, zb + bt + 45)) : zb + bt + 11, zi = zh + 10, d = p.depth || 44, x0 = x - 23, xc = x0 + d / 2;
      var W = function (X, Y2, Zz) { return V(X, Y2, sd * Zz); };
      /* base plate, bolted to the pivot plate; hangs down on the drop version */
      var o = [[x - 25, y - 22 + (drop ? 4 : 0)], [x + 25, y - 22 + (drop ? 4 : 0)], [x + 25, c.y + 21], [x - 25, c.y + 21]];
      b.plate('mount', 'powder', o, sd > 0 ? zb : -zb - bt, bt, L.pegBolts.map(function (q) { return [q[0], q[1], 4.3, 12]; }).slice(0, drop > 14 ? 3 : 3), { r: 7 });
      /* clevis ears with the hinge pin */
      var mx = new T.Matrix4().makeBasis(V(0, 0, sd), V(0, 1, 0), V(-sd, 0, 0));
      [-1, 1].forEach(function (s) {
        var m = mx.clone(); m.setPosition(x + s * 13.5, 0, 0);
        b.plate('mount', 'powder', [[zb + bt - 1, y - 14], [zh + 3, y - 10], [zh + 9, y], [zh + 3, y + 9], [zb + bt - 1, y + 12]], -2.75, 5.5, [[zh, y, 4.2, 12]], { r: 7, m: m });
        b.run('mount', 'powder', W(x + s * 17, y - 11, zb + bt + 0.5), W(x + s * 17, y + 9, zb + bt + 0.5), 1.7);
      });
      b.rev('bare', 'steel', W(x - 21.5, y, zh), V(1, 0, 0), [[0, 0], [0, 6.5], [3, 6.5], [3, 4], [40, 4], [40.5, 3.4], [41.5, 3.4], [41.5, 0]], 18);
      b.sweep('bare', 'steel', [W(x + 18.4, y + 8, zh), W(x + 18.4, y - 9, zh)], round(1, 6), {});          // cotter pin
      /* knuckle and neck */
      b.cyl('body', 'powder', W(x - 10.2, y, zh), W(x + 3, y, zh), 8, 0, 20, 0.8);
      b.spring('bare', 'steel', W(x + 3.6, y, zh), W(x + 10.4, y, zh), 6.6, 1.9, 3, { seg: 14, sides: 6, closed: false });
      b.sweep('bare', 'steel', [W(x + 4, y + 6.6, zh), W(x + 4, y + 7, zh - 9.5)], round(0.95, 6), {});
      b.sweep('bare', 'steel', [W(x + 10, y - 6.6, zh), W(x + 10, y - 7, zi + 6)], round(0.95, 6), {});
      var py = y + 2, hgt = p.height || 16, rl = tip - zi - 4;
      b.sweep('body', 'powder', [W(x - 3.5, y - 1, zh + 5), W(x - 2, y - 2, zi + 9)], function (u) { return rrect(lerp(13, 14, u), lerp(13, 26, u), 3, 2); }, { ref: V(1, 0, 0) });
      var bar = function (z0, z1, xx, th, teeth, h) {        // rail along z, sawtooth top
        var ot = [[z0, py - h / 2], [z1, py - h / 2]], n = Math.max(3, Math.round((z1 - z0) / 9)), k, st = (z1 - z0) / n;
        if (!teeth) ot.push([z1, py + h / 2 - 4], [z0, py + h / 2 - 4]);
        else { ot.push([z1, py + h / 2 - 5.5]); for (k = n; k > 0; k--) ot.push([z0 + (k - 0.12) * st, py + h / 2], [z0 + (k - 0.5) * st, py + h / 2], [z0 + (k - 0.72) * st, py + h / 2 - 5.5], [z0 + (k - 0.98) * st, py + h / 2 - 5.5]); ot.push([z0, py + h / 2 - 5.5]); }
        var m = mx.clone(); m.setPosition(xx, 0, 0); b.plate('body', 'powder', ot, -th / 2, th, null, { r: 0, m: m, bevel: 0.4 });
      };
      if (type === 'saw') {
        /* cast steel ring: toothed rails front and rear, round tip, cross webs */
        var z0 = zi + 4, zt = tip - d * 0.32, rr = d / 2 - 2.5;
        bar(z0, zt, x0 + 2.5, 5, true, hgt); bar(z0, zt, x0 + d - 2.5, 5, true, hgt);
        b.sweep('body', 'powder', [W(x0 + 2.5, py - 2.7, z0 + 2.4), W(x0 + d - 2.5, py - 2.7, z0 + 2.4)], rrect(hgt - 5.4, 5, 1, 2), { ref: V(0, 0, 1) });
        var tp = [], k, e = 12; for (k = 0; k <= e; k++) { var a = -Math.PI / 2 + k / e * Math.PI; tp.push(W(xc + Math.sin(a) * rr, py - 2.6, zt - 1.5 + Math.cos(a) * (tip - zt - 1.2))); }
        b.sweep('body', 'powder', tp, rrect(hgt - 5.2, 5, 1, 2), { ref: function (i, t) { return V(0, 1, 0).cross(t); } });
        for (k = 1; k < e; k += 2) { var q = tp[k]; b.rev('body', 'powder', q.clone().add(V(0, hgt / 2 - 3, 0)), V(0, 1, 0), [[0, 3.4], [5.4, 1.4], [5.4, 0]], 5, true); }
        [0.32, 0.66].forEach(function (u) { var zz = lerp(z0, zt, u); b.sweep('body', 'powder', [W(x0 + 4, py - 3.6, zz), W(x0 + d - 4, py - 3.6, zz)], rrect(hgt - 8, 4, 1, 1), { ref: V(0, 0, 1) }); });
        b.sweep('body', 'powder', [W(xc, py - 3.6, z0 + 3), W(xc, py - 3.6, tip - 5)], rrect(hgt - 8, 4, 1, 1), { ref: V(1, 0, 0) });
      } else {
        /* machined platform with windows and screw-in pins */
        var h = p.plat || 12, z2 = zi + 3, z3 = tip, my = new T.Matrix4().makeBasis(V(1, 0, 0), V(0, 0, sd), V(0, -sd, 0)); my.setPosition(0, py, 0);
        var ln = z3 - z2, ol = [[x0 + 7, z2], [x0 + d - 7, z2], [x0 + d, z2 + 14], [x0 + d, z3 - 14], [x0 + d - (p.square ? 6 : 16), z3], [x0 + (p.square ? 6 : 16), z3], [x0, z3 - 14], [x0, z2 + 14]], win = [], cols = p.cols || 2, rows = p.rows || 3, gw = (d - 9 - (cols + 1) * 0) / cols, k3, k4;
        for (k3 = 0; k3 < cols; k3++) for (k4 = 0; k4 < rows; k4++) {
          var wx0 = x0 + 7 + k3 * (d - 14 + 5) / cols, wx1 = wx0 + (d - 14 + 5) / cols - 5, L2 = (ln - 16 + 5) / rows, wz0 = z2 + 8 + k4 * L2, wz1 = wz0 + L2 - 5, sk = p.skew ? 5 : 0;
          win.push({ pts: [[wx0, wz0 + (k3 ? sk : 0)], [wx1, wz0 + (k3 ? 0 : sk)], [wx1, wz1 - (k3 ? 0 : 0)], [wx0, wz1]], r: p.round ? 9 : 4 });
        }
        b.plate('body', 'powder', ol, -h / 2, h, win, { r: 7, m: my, bevel: 1.2 });
        /* neck strut under the platform */
        b.sweep('body', 'powder', [W(x - 3, y - 5, zh + 6), W(xc - 2, py - h / 2 - 1.5, zi + 26)], rrect(8, 18, 2, 2), { ref: V(1, 0, 0) });
        var ph = p.pinH || 5, pins = [], nn = p.pins || 5; 
        for (k3 = 0; k3 < nn; k3++) { var zz2 = lerp(z2 + 12, z3 - 12, k3 / (nn - 1)); pins.push([x0 + 3.6, zz2], [x0 + d - 3.6, zz2]); }
        pins.push([x0 + d * 0.36, z3 - 4], [x0 + d * 0.64, z3 - 4], [x0 + d * 0.3, z2 + 4], [x0 + d * 0.7, z2 + 4]);
        for (k4 = 1; k4 < rows; k4++) pins.push([xc, z2 + 8 + k4 * ((ln - 16 + 5) / rows) - 2.5]);
        pins.forEach(function (q) { b.rev('pins', 'steel', W(q[0], py + h / 2 - 0.5, q[1]), V(0, 1, 0), p.spike ? [[0, 3.2], [1.4, 3.2], [ph + 1.5, 0.9], [ph + 1.5, 0]] : [[0, 2.4], [ph - 0.6, 2.4], [ph, 1.8], [ph, 0]], p.spike ? 8 : 10, !!p.spike); });
      }
    });
    return b.done('pegs');
  }

  /* ---------- kickstand ---------- */
  function kickstand(ctx, p) {
    if (layout(ctx).generic || p.generic) return kickstandG(ctx, p);
    var b = new Bld(ctx), L = layout(ctx), P = L.P, F = 'stand', K = 'powder', k = L.kick, z0 = -L.zp, f = V(P.kickstandFoot || V(349, 83, -215)), dia = p.dia || 20;
    var A = V(k.x, k.y, z0 - 5), foot = f.clone(), len = foot.distanceTo(A);
    if (p.folded) foot = A.clone().add(V(-len * 0.985, -len * 0.05, -16));
    var dir = foot.clone().sub(A).normalize();
    /* tongue on the pivot bolt, bent out to the leg */
    var d2 = p.folded ? V(-1, 0, 0) : V(0, -1, 0), n2 = V(-d2.y, d2.x, 0), pt = function (a, h) { return [k.x + d2.x * a + n2.x * h, k.y + d2.y * a + n2.y * h]; };
    b.plate(F, K, [pt(-14, -14), pt(8, -14), pt(30, -8), pt(30, 8), pt(8, 14), pt(-14, 14)], z0 - 9.5, 9, [[k.x, k.y, 5.3]], { r: 11, bevel: 1.2 });
    var s = V(pt(24, 0)[0], pt(24, 0)[1], z0 - 5), bend = p.folded ? s.clone().add(V(-24, 0, -4)) : s.clone().add(V(1, -8, -5));
    var leg = fillet([s, bend, foot], 30, 6);
    b.tube(F, K, leg, dia, { seg: 18 });
    b.ringBead(F, K, V(pt(30.5, 0)[0], pt(30.5, 0)[1], z0 - 6), bend.clone().sub(s), dia / 2 + 0.9, 1.8);
    /* foot pad, square to the ground once the bike leans on it */
    var up = p.folded ? V(0.12, 0.15, -1).normalize() : V(0, 1, Math.abs(f.y / f.z)).normalize(), X = p.folded ? V(0, 1, 0.15).normalize() : V(1, 0, 0), Y = new T.Vector3().crossVectors(up, X).normalize(), m = new T.Matrix4().makeBasis(X, Y, up);
    if (p.folded) { up = dir.clone(); X = V(0, 1, 0); X.addScaledVector(up, -X.dot(up)).normalize(); Y = new T.Vector3().crossVectors(up, X); m = new T.Matrix4().makeBasis(X, Y, up); }
    m.setPosition(foot.x, foot.y, foot.z); var fw = p.foot || 17;
    b.plate(F, K, [[-fw, -14], [fw, -14], [fw, 12], [-fw, 12]], -3, 6, null, { r: 9, m: m });
    b.ringBead(F, K, foot.clone().addScaledVector(dir, -5), dir, dia / 2 + 0.9, 1.9);
    /* return spring between a pin on the frame plate and a pin on the leg */
    var q0 = V(k.x + 22, k.y + 34, z0), on = A.clone().addScaledVector(dir, 66);
    on = nearest(leg, on); var out = V(1, 0, 0); if (p.folded) { q0 = V(k.x + 24, k.y - 6, z0); out = V(0, 1, 0); }
    b.cyl('bare', 'steel', q0.clone().setZ(z0 + 1), q0.clone().setZ(z0 - 17), 3.2, 0, 12); b.cyl('bare', 'steel', q0.clone().setZ(z0 - 16), q0.clone().setZ(z0 - 18.5), 5, 0, 12);
    var pin = on.clone().addScaledVector(out, dia / 2 + 6); b.cyl('bare', 'steel', on.clone(), pin, 3, 0, 12); b.cyl('bare', 'steel', pin, pin.clone().addScaledVector(out, 2), 4.6, 0, 12);
    var a0 = q0.clone().setZ(z0 - 13), a1 = on.clone().addScaledVector(out, dia / 2 + 3), sv = a1.clone().sub(a0).normalize();
    b.spring('spring', 'steel', a0.clone().addScaledVector(sv, 9), a1.clone().addScaledVector(sv, -9), 5, 1.6, Math.round(a0.distanceTo(a1) / 2.9), { seg: 8, sides: 4, closed: false });
    [[a0, 1], [a1, -1]].forEach(function (q) { b.sweep('bare', 'steel', [q[0].clone().addScaledVector(sv, -1 * q[1]), q[0].clone().addScaledVector(sv, 10 * q[1])], round(1.1, 6), {}); });
    return b.done('kickstand');
  }

  /* ---------- chain guard (left side, over the top run) ---------- */
  function chainGuard(ctx, p) {
    if (layout(ctx).generic) return chainGuardG(ctx, p);
    var b = new Bld(ctx), L = layout(ctx), F = 'guard', K = 'plastic', gp = (ctx.geo.bodyPanels || []).filter(function (q) { return q.name === 'chainGuard'; })[0], hood = p.type === 'hood';
    var out = gp ? gp.sidePts.map(function (q) { return q.slice(); }) : [[290, 390], [245, 388], [-50, 352], [-22, 290], [20, 288], [62, 274], [110, 300], [193, 333], [262, 352]];
    var z1 = Math.min(gp ? Math.min(gp.zInner, gp.zOuter) : -80, -L.chainZ - 13), th = 3.4, top = function (x) { var i; for (i = 1; i < 3; i++) if ((out[i - 1][0] - x) * (out[i][0] - x) <= 0) return lerp(out[i - 1][1], out[i][1], (x - out[i - 1][0]) / (out[i][0] - out[i - 1][0])); return out[1][1]; };
    if (hood) { var xc = p.at || 165, hl = (p.len || 180) / 2, hh = p.high || 130, ya = top(xc) + 6; out = [[xc + hl, ya + 6], [xc - hl, ya - 18], [xc - hl, ya - hh * 0.55], [xc - hl + 40, ya - hh * 0.62], [xc + hl - 30, ya - hh * 0.4], [xc + hl, ya - hh * 0.3]]; top = function (x) { return lerp(ya - 18, ya + 6, (x - xc + hl) / (2 * hl)); }; }
    var xs = out.map(function (q) { return q[0]; }), xa = Math.min.apply(null, xs), xb = Math.max.apply(null, xs), holes = [], i;
    var cx = function (u) { return lerp(xa, xb, u); };
    if (hood) for (i = 0; i < 4; i++) { var x2 = lerp(xa + 46, xb - 46, i / 3), y2 = top(x2) - 26; holes.push({ pts: [[x2 - 10, y2 - 12], [x2 + 4, y2 - 12], [x2 + 10, y2 + 12], [x2 - 4, y2 + 12]], r: 4 }); }
    b.plate(F, K, out, z1, th, holes, { r: hood ? 12 : 14, bevel: 0.8 });
    if (!hood) {   /* pressed stiffening rib that follows the outline, two dimples between the screws */
      var R0 = roundPoly(out, 14), ar = 0, k2; for (k2 = 0; k2 < R0.length; k2++) { var r1 = R0[(k2 + 1) % R0.length]; ar += R0[k2][0] * r1[1] - r1[0] * R0[k2][1]; }
      var off = function (d) { return R0.map(function (q, i) { var u = R0[(i + R0.length - 1) % R0.length], v = R0[(i + 1) % R0.length], x = v[0] - u[0], y = v[1] - u[1], l = Math.hypot(x, y) || 1, g = ar > 0 ? 1 : -1; return [q[0] - y / l * d * g, q[1] + x / l * d * g]; }); };
      b.plate(F, K, off(9), z1 - 1.5, 2.2, [{ pts: off(13.5), r: 0.1 }], { r: 0.1, bevel: 0.9 });
    }
    /* rolled lip along the top edge, over the chain */
    var lw = hood ? Math.min(34, L.chainZ + 80 - 47 - 60 + 30) : 12, pa = [], xe0 = xa + 16, xe1 = xb - 16;
    for (i = 0; i <= 8; i++) { var x = lerp(xe0, xe1, i / 8); pa.push(V(x, top(x) - 1.4, z1 + lw / 2 + 0.6)); }
    b.sweep(F, K, pa, rrect(3, lw, 1.3, 2), { ref: Z });
    if (hood) [0.25, 0.75].forEach(function (u) { var xx = lerp(xe0, xe1, u); b.sweep(F, K, [V(xx, top(xx) - 2.6, z1 + 3), V(xx, top(xx) - 6, z1 + lw - 4)], rrect(6, 3, 0.8, 1), { ref: V(1, 0, 0) }); });
    /* two legs down to the top of the arm */
    [hood ? xa + 17 : cx(0.36), hood ? xb - 17 : cx(0.78)].forEach(function (x) {
      var q = L.armAt(x), ya2 = q.y + L.armH(x) / 2, zt = z1 + th - 0.4, yb = top(x) - (hood ? 40 : 36), zin = -(q.z - 2), inn = Math.min(zin, zt + 3);
      b.plate('bracket', 'powder', [[x - 9, ya2], [x + 9, ya2], [x + 8, yb + 12], [x - 8, yb + 12]], zt, 3, [[x, yb + 4, 2.8, 10]], { r: 3 });
      var m = new T.Matrix4().makeRotationX(Math.PI / 2); m.setPosition(0, ya2 + 1.4, 0);
      b.plate('bracket', 'powder', [[x - 9, Math.min(zt, zin - 8)], [x + 9, Math.min(zt, zin - 8)], [x + 9, Math.max(zt + 3, zin + 7)], [x - 9, Math.max(zt + 3, zin + 7)]], -1.5, 3, null, { r: 3, m: m });
      b.bolt('bare', 'steel', V(x, yb + 4, z1), V(0, 0, -1), 5, { style: 'button', washer: false });
      b.bolt('bare', 'steel', V(x, ya2 + 2.9, zin + (zin > zt + 4 ? 0 : 0)), V(0, 1, 0), 5, { style: 'socket', washer: false });
    });
    return b.done('chainGuard');
  }

  /* ---------- fasteners: the bolts that hold the chassis together ---------- */
  function fasteners(ctx, p) {
    var L = layout(ctx); if (L.generic) return fastenersG(ctx, p, L);
    var b = new Bld(ctx), P = L.P, st = p.head || 'hex', has = function (s) { return !ctx.partParams || !ctx.partParams(s).none; }, o = { style: st, drill: p.drill }, N = { style: 'nut' };
    var put = function (pos, dir, d, nut) { b.bolt(zn, 'steel', pos, dir, d, Object.assign({ wz: 'washer' }, nut ? N : o)); };
    var pv = P.swingPivot, zn = p.zone || 'bolts', gd = ctx.partParams ? ctx.partParams('skidPlate') : null, guard = !!gd && !gd.none && gd.family !== 'alloy';
    var vis = p.head || p.drill;      // bolt kits show every head they replace
    if (vis) { put(V(pv.x, pv.y, L.zp), Z, 14); put(V(pv.x, pv.y, -L.zp), V(0, 0, -1), 14, true); }
    else [1, -1].forEach(function (s) { b.bolt(zn, 'steel', V(pv.x, pv.y, s * L.zp), V(0, 0, s), 9, { style: 'button', washer: false }); var c = P.crossTubeEndR; if (c) b.bolt(zn, 'steel', V(c.x, c.y, s * (Math.abs(c.z) - 0.4)), V(0, 0, s), 10, { style: 'button', washer: false }); });
    b.cyl(zn, 'steel', V(pv.x, pv.y, -L.zp), V(pv.x, pv.y, L.zp), 7, 0, 14, 0);
    [P.shockTop, P.shockBottom].forEach(function (q) { put(V(q.x, q.y, 22.6), Z, 10); put(V(q.x, q.y, -22.6), V(0, 0, -1), 10, true); b.cyl(zn, 'steel', V(q.x, q.y, -22.6), V(q.x, q.y, 22.6), 5, 0, 12, 0); });
    [1, -1].forEach(function (s) {
      var D = V(0, 0, s), at2 = function (q, z) { return V(q.x === undefined ? q[0] : q.x, q.y === undefined ? q[1] : q.y, s * z); };
      L.motorMounts.forEach(function (q, i) { if (vis && i < 2) put(at2(q, L.zo - 1.6), D, 8); else if (i > 1 && !guard) put(at2(q, L.zo), D, 8); });
      if (has('subframe')) [L.subA, L.subB].forEach(function (q) { if (vis) put(at2(q, L.zo), D, 9); put(at2(q, L.zi - 6.6), V(0, 0, -s), 9, !!vis); });
      if (has('pegs')) { var dr = (ctx.paramsOf && ctx.paramsOf('pegs')) || {}; L.pegBolts.forEach(function (q) { put(at2(q, L.zp + 6), D, 7); }); }
    });
    if (has('kickstand')) { put(V(L.kick.x, L.kick.y, -L.zp - 9.5), V(0, 0, -1), 10); put(V(L.kick.x, L.kick.y, -L.zo + 0.2), Z, 10, true); }
    return b.done('fasteners');
  }


  /* ==================================================================================
     GENERIC CHASSIS: any bike, straight from ctx.geo. Field list at the top of this file.
     ================================================================================== */
  function num(x, d) { return typeof x === 'number' && isFinite(x) ? x : d; }
  /* section of a tube: {round, h(x), w, r, forged}. Reads tube.type and tube.section (object or words) */
  function secOf(t, pivotX, axleX) {
    var s = t.section, ty = t.type || (s && s.type), o = { round: true, w: t.dia, r: 6, st: null, h0: t.dia }, m, st = [];
    if (s && typeof s === 'object') {
      o.h0 = num(s.h, t.dia); o.w = num(s.w, o.h0 * 0.55); o.r = num(s.r, 5); o.round = ty === 'round' || (!ty && s.h === undefined && s.w === undefined && !s.stations);
      st = (s.stations || []).map(function (q) { return [q[0], q[1]]; });
    } else if (typeof s === 'string' && !/round tube|^round/.test(s)) {
      o.round = false; var c = s.replace(/\(.*?\)/g, ''), re = /(\d+(?:\.\d+)?)(?: tall)?(?: wide)? (?:at|in) (?:x (\d+)|the (pivot|axle|middle))/g;
      while ((m = re.exec(c))) st.push([m[2] !== undefined ? +m[2] : m[3] === 'pivot' ? pivotX : m[3] === 'axle' ? axleX : (pivotX + axleX) / 2, +m[1]]);
      m = /(\d+(?:\.\d+)?) wide in the side/.exec(c) || /(\d+(?:\.\d+)?) tall/.exec(c) || /(\d+(?:\.\d+)?) x/.exec(c); o.h0 = m ? +m[1] : t.dia;
      m = /x (\d+(?:\.\d+)?)/.exec(c.replace(/ at x \d+| x \d+,/g, '')) || /(\d+(?:\.\d+)?) wide(?! in the side)/.exec(c); o.w = m ? +m[1] : clamp(o.h0 * 0.5, 14, 30);
      if (/thick/.test(c)) o.r = 2;
      if (st.length && !st.some(function (q) { return q[0] === pivotX; }) && /tall/.test(c)) st.push([pivotX, o.h0]);
    }
    if (ty === 'round') o.round = true; if (ty === 'rect' || ty === 'forged' || ty === 'strip') { o.round = false; if (!s) o.w = clamp(t.dia * 0.55, 12, 40); }
    o.forged = ty === 'forged';
    if (o.round) { o.h0 = o.w = t.dia; }
    st.sort(function (a, b) { return a[0] - b[0]; }); o.st = st.length > 1 ? st : null;
    o.h = function (x) { if (!o.st) return o.h0; var q = o.st, i; if (x <= q[0][0]) return q[0][1]; for (i = 1; i < q.length; i++) if (x <= q[i][0]) return lerp(q[i - 1][1], q[i][1], smooth((x - q[i - 1][0]) / (q[i][0] - q[i - 1][0]))); return q[q.length - 1][1]; };
    return o;
  }
  function pathOf(t, pts) {
    var P = pts || t.pts.map(function (q) { return V(q); });
    if (t.curve !== 'bends' && (t.curve === 'spline' || P.length > 6)) return new T.CatmullRomCurve3(P, false, 'centripetal').getPoints(Math.min(44, P.length * 2 + 6)).filter(function (p, j, A) { return !j || p.distanceTo(A[j - 1]) > 1; });
    return fillet(P, num(t.bend, Math.max(30, t.dia * 2.2)), 8);
  }
  function near3(path, p) { var q = nearest(path, p); q.d = q.distanceTo(p); return q; }
  function near2(path, x, y) {      // nearest in side view, keeps z
    var b = null, bd = 1e9, i; for (i = 1; i < path.length; i++) { var a = path[i - 1], c = path[i], dx = c.x - a.x, dy = c.y - a.y, l = dx * dx + dy * dy || 1, t = clamp(((x - a.x) * dx + (y - a.y) * dy) / l, 0, 1), d = Math.hypot(a.x + dx * t - x, a.y + dy * t - y); if (d < bd) { bd = d; b = a.clone().lerp(c, t); b.t = c.clone().sub(a).normalize(); } }
    b.d = bd; return b;
  }
  function inPoly(P, x, y) { var c = false, i, j; for (i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
  /* convex outline round a set of discs [[x,y,r],...] */
  function hull(D) {
    var p = [], k; D.forEach(function (d) { for (k = 0; k < 16; k++) p.push([d[0] + d[2] * Math.cos(k / 16 * TAU), d[1] + d[2] * Math.sin(k / 16 * TAU)]); });
    p.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, lo = [], up = [];
    p.forEach(function (q) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    p.reverse().forEach(function (q) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
    lo.pop(); up.pop(); return lo.concat(up);
  }
  function panels(g, slot) { return (g.bodyPanels || []).filter(function (q) { return q.slot === slot; }); }
  var cutName = /window|slot|hole|cut|recess/i;
  /* cut-outs that lie fully inside an outline, as hole lists for plate() */
  function cuts(poly, wins) { return wins.filter(function (q) { return !/recess/i.test(q.name) && q.sidePts.every(function (v) { return inPoly(poly, v[0], v[1]); }); }).map(function (q) { return { pts: q.sidePts, r: 6 }; }); }
  function lacks(g, slot) { return (g.absent || []).indexOf(slot) >= 0; }
  /* the IN10 builders need these exact tube names; every other bike goes to the generic ones */
  function cradleReady(g) {
    var n = {}; ['frameTubes', 'subframeTubes', 'swingarmTubes'].forEach(function (k) { (g[k] || []).forEach(function (t) { n[t.name] = (t.pts || []).length; }); });
    return n.mainSpar > 4 && n.downTube > 7 && n.motorTopRail > 1 && n.subUpper > 1 && n.subLower > 1 && n.arm > 3 && !lacks(g, 'swingarm');
  }
  function isCradle(ctx) {
    var g = ctx.geo, f = ctx.slot === 'frame' ? null : ctx.partParams && (ctx.partParams('frame') || {}).family;
    if (!cradleReady(g)) return false;
    return f && f !== 'none' && f !== 'x' ? f === 'cradle' : true;
  }

  /* stand-ins for points a bike's geometry leaves out, so nothing fails while it is being measured */
  function fillPoints(P, S) {
    var d = function (n, x, y, z) { if (!P[n]) P[n] = V(x, y, z || 0); }, rr = (S.rearTireOD || 480) / 2, wb = S.wheelbase || 1100;
    d('rearAxle', 0, rr); d('frontAxle', wb, (S.frontTireOD || 480) / 2); d('headTop', wb * 0.7, 800); d('headBottom', wb * 0.75, 680); d('swingPivot', wb * 0.34, rr + 95);
    d('motorCentre', P.swingPivot.x + 130, P.swingPivot.y); d('rearSprocket', 0, P.rearAxle.y, -60); d('driveSprocket', P.motorCentre.x, P.motorCentre.y, P.rearSprocket.z);
    d('shockTop', P.swingPivot.x, P.swingPivot.y + 180); d('shockBottom', P.swingPivot.x - 95, P.swingPivot.y + 25); d('pegR', P.swingPivot.x + 25, P.swingPivot.y - 75, 155); d('kickstandPivot', P.swingPivot.x - 15, P.swingPivot.y - 65, -90);
  }

  function layoutG(ctx) {
    var g = ctx.geo, P = {}, S = g.sizes, k, L = { S: S, P: P, f: {}, s: {}, generic: true, tubes: [], sub: [], armSet: [] };
    for (k in g.points) if (g.points[k]) P[k] = V(g.points[k]);
    fillPoints(P, S);
    L.rigid = lacks(g, 'swingarm') || !(g.swingarmTubes || []).length;
    L.noShock = lacks(g, 'shock') || L.rigid;
    var add = function (list, name, map) {
      (g[name] || []).forEach(function (t) {
        if (t.name === 'headTube') { L.f.headTube = { dia: t.dia }; return; }
        var o = { name: t.name, t: t, dia: t.dia, mirror: !!t.mirror, pts: t.pts.map(function (q) { return V(q); }), sec: secOf(t, P.swingPivot.x, P.rearAxle.x) };
        if (o.mirror && o.pts.reduce(function (s, q) { return s + q.z; }, 0) < 0) o.pts.forEach(function (q) { q.z = -q.z; });   // drawn on the left: same thing
        o.path = pathOf(t, o.pts.map(function (q) { return q.clone(); })); map[t.name] = o; list.push(o);
      });
    };
    add(L.tubes, 'frameTubes', L.f); add(L.sub, 'subframeTubes', L.f); add(L.armSet, 'swingarmTubes', L.s);
    L.headDir = P.headTop.clone().sub(P.headBottom).normalize(); L.headLen = P.headTop.distanceTo(P.headBottom); L.headR = (L.f.headTube ? L.f.headTube.dia : 50) / 2;
    /* chain line */
    L.side = P.rearSprocket.z < 0 ? -1 : 1; L.chainZ = Math.abs(P.rearSprocket.z);
    var rt = ctx.paramsOf ? ctx.paramsOf('rearSprocket') : null, dt = ctx.paramsOf ? ctx.paramsOf('driveSprocket') : null, pc = S.chainPitch || 12.7, pr = function (n) { return pc / 2 / Math.sin(Math.PI / n); };
    L.sprR = pr((rt && rt.teeth) || S.drivenTeeth || 48); L.drvR = pr((dt && dt.teeth) || S.driveTeeth || 13);
    var A = P.rearSprocket, B = P.driveSprocket, dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, th = Math.atan2(dy, dx), be = Math.asin(clamp((L.sprR - L.drvR) / d, -1, 1));
    L.runs = [1, -1].map(function (s) { var a = th + s * (Math.PI / 2 - be), c = Math.cos(a), n = Math.sin(a); return { a: V(A.x + c * L.sprR, A.y + n * L.sprR, 0), b: V(B.x + c * L.drvR, B.y + n * L.drvR, 0), n: V(c, n, 0) }; });
    if (L.runs[0].n.y < 0) L.runs.reverse();
    L.chainGap = function (x, y) { return Math.min.apply(null, L.runs.map(function (r) { return near2([r.a, r.b], x, y).d; }).concat([Math.abs(Math.hypot(x - A.x, y - A.y) - L.sprR), Math.abs(Math.hypot(x - B.x, y - B.y) - L.drvR)])); };
    L.runY = function (i, x) { var r = L.runs[i]; return lerp(r.a.y, r.b.y, clamp((x - r.a.x) / ((r.b.x - r.a.x) || 1), -0.1, 1.1)); };
    /* what is at (x,y) on the outside of the frame, and the nearest rail */
    var mir = L.tubes.filter(function (t) { return t.mirror; });
    L.mir = mir;
    L.half = function (t, q) { return t.sec.round ? t.dia / 2 : t.sec.h(q.x) / 2; };
    L.outZ = function (t, q) { return Math.abs(q.z) + t.sec.w / 2; };
    L.rail = function (x, y, list) { var b = null; (list || mir).forEach(function (t) { var q = near2(t.path, x, y); q.gap = q.d - L.half(t, q); q.tube = t; if (!b || q.gap < b.gap) b = q; }); return b; };
    L.fp = panels(g, 'frame').filter(function (q) { return !cutName.test(q.name); }); L.fwin = panels(g, 'frame').filter(function (q) { return cutName.test(q.name); });
    L.outer = function (x, y, r) {  // outermost frame surface under a disc of radius r
      var z = null; mir.forEach(function (t) { var q = near2(t.path, x, y); if (q.d < L.half(t, q) + (r || 0)) z = Math.max(z === null ? 0 : z, L.outZ(t, q)); });
      L.fp.forEach(function (p) { if (inPoly(p.sidePts, x, y)) z = Math.max(z === null ? 0 : z, Math.abs(p.zOuter)); });
      return z;
    };
    /* flat lugs the frame grows to carry pivot, pegs and stand: {poly, z, sides, holes, name} */
    L.lugs = []; var th0 = 6;
    var lug = function (name, x, y, r, side, hole, reach, more) {
      var z = L.outer(x, y, -2), q = L.rail(x, y); if (!q || q.gap > reach) return z !== null ? z : (q ? L.outZ(q.tube, q) : S.sparOuterZ || 90);
      if (z !== null && q.d < L.half(q.tube, q) * 0.55 && !more) return z;
      if (z !== null && L.fp.some(function (p) { return inPoly(p.sidePts, x, y); })) return z;
      var D = [[x, y, r]], hh = L.half(q.tube, q) * 0.8, tt = q.t.clone().setZ(0).normalize(), zt = L.outZ(q.tube, q);
      [-1, 0, 1].forEach(function (s) { var c = near2(q.tube.path, q.x + tt.x * s * r * 1.3, q.y + tt.y * s * r * 1.3); D.push([c.x, c.y, hh]); zt = Math.max(zt, L.outZ(q.tube, c)); });
      if (more) mir.forEach(function (t) { if (t === q.tube) return; var c = near2(t.path, x, y); if (c.d - L.half(t, c) < reach * 0.8) { D.push([c.x, c.y, L.half(t, c) * 0.8]); zt = Math.max(zt, L.outZ(t, c)); } });
      var z0 = q.tube.sec.round ? zt - Math.min(q.tube.dia * 0.3, 9) : zt - 0.5;
      L.lugs.push({ name: name, poly: hull(D), z: z0, th: th0, side: side, holes: hole ? [[x, y, hole]] : [], rail: q });
      return z0 + th0;
    };
    var pv = P.swingPivot, inFp = L.fp.some(function (p) { return inPoly(p.sidePts, pv.x, pv.y); });
    L.zpiv = L.rigid ? 0 : inFp ? L.outer(pv.x, pv.y) : lug('pivot', pv.x, pv.y, 25, 0, 7.5, 130, true);
    var pg = P.pegPivotR || P.pegR, pl = P.pegTipR || V(P.pegR.x, P.pegR.y, Math.abs(P.pegR.z) + 50);
    L.peg = V(pg.x, pg.y, Math.abs(P.pegPivotR ? pg.z : 0)); L.pegTip = Math.abs(pl.z);
    L.pegIn = L.zp = lacks(g, 'pegs') ? 100 : lug('peg', pg.x, pg.y, 24, 0, 0, 150);
    L.pegBolts = [[-14, 12], [14, 12], [0, -13]].map(function (q) { return [pg.x + q[0], pg.y + q[1]]; });
    L.kick = P.kickstandPivot ? P.kickstandPivot.clone() : null;
    if (L.kick) { L.ks = L.kick.z < 0 ? -1 : 1; L.kz = lacks(g, 'kickstand') ? 90 : lug('stand', L.kick.x, L.kick.y, 14, L.ks, 5.2, 170); }
    /* swingarm */
    if (!L.rigid) {
      var ar = L.s.arm || L.armSet.filter(function (t) { return t.mirror; }).sort(function (a, c) { var l = function (t) { return Math.abs(t.pts[0].x - t.pts[t.pts.length - 1].x) + t.dia; }; return l(c) - l(a); })[0], none = !ar, sp = panels(g, 'swingarm').filter(function (q) { return /arm.*(side|face)|^(side|face)/i.test(q.name); })[0], ap;
      if (none) { var az = Math.max(60, (S.rearTireW || 80) / 2 + 22), at0 = { name: 'arm', dia: S.swingarmHeight || 42, type: 'rect', pts: [[pv.x, pv.y, az], [P.rearAxle.x, P.rearAxle.y, az + 14]] }; ar = { name: 'arm', t: at0, dia: at0.dia, mirror: true, pts: at0.pts.map(function (q) { return V(q); }), sec: secOf(at0, pv.x, 0) }; ar.path = ar.pts.slice(); }
      L.armTube = ar; L.armW = ar.sec.round ? ar.dia : ar.sec.w;
      ap = ar.path.map(function (q) { return V(q.x, q.y, Math.abs(q.z)); }); if (ap[0].x < ap[ap.length - 1].x) ap.reverse();
      for (var mk = 1; mk < ap.length; mk++) if (ap[mk].x > ap[mk - 1].x + 1.5) { ap = ap.slice(0, mk); break; }   // looped arms: keep the run from pivot to axle
      if (Math.abs(ap[0].x - pv.x) > 2) { var z9 = ap[0].z; ap = ap.filter(function (q) { return q.x < pv.x - 6; }); ap.unshift(V(pv.x, pv.y, z9)); }
      var eA = ap[ap.length - 1]; if (Math.hypot(eA.x - P.rearAxle.x, eA.y - P.rearAxle.y) > 40 && eA.x > P.rearAxle.x + 8) ap.push(V(P.rearAxle.x - 4, P.rearAxle.y - 1, eA.z));
      var hf = ar.sec.h;
      if (sp && !ar.sec.round) {       // the drawn face gives the real depth all along the arm
        var sc = function (x) { var y = [], i, q = sp.sidePts, j; for (i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][0] - x) * (q[j][0] - x) <= 0 && q[i][0] !== q[j][0]) y.push(lerp(q[i][1], q[j][1], (x - q[i][0]) / (q[j][0] - q[i][0]))); return y.length > 1 ? [Math.min.apply(null, y), Math.max.apply(null, y)] : null; };
        var xs = [], n = 12, i, z8 = ap.map(function (q) { return q; }); for (i = 0; i <= n; i++) xs.push(lerp(pv.x - 22, P.rearAxle.x + 6, i / n));
        var face = xs.map(function (x) { var c = sc(x); return c ? [x, (c[0] + c[1]) / 2, c[1] - c[0]] : null; }).filter(Boolean);
        if (face.length > 6) { ap = [V(pv.x, pv.y, ap[0].z)].concat(face.map(function (f) { return V(f[0], f[1], at(z8, 'x', f[0]).z); })); ap = new T.CatmullRomCurve3(ap, false, 'centripetal').getPoints(36);
          hf = function (x) { var i2; if (x >= face[0][0]) return lerp(face[0][2], Math.max(40, face[0][2] * 0.92), clamp((x - face[0][0]) / 22, 0, 1)); for (i2 = 1; i2 < face.length; i2++) if (x >= face[i2][0]) return lerp(face[i2 - 1][2], face[i2][2], (x - face[i2 - 1][0]) / (face[i2][0] - face[i2 - 1][0])) * 0.97; return face[face.length - 1][2]; }; }
      }
      L.arm = ap; L.armAt = function (x) { return at(L.arm, 'x', x); };
      L.armH = function (x) { return ar.sec.round ? ar.dia : hf(x); };
      L.axp = panels(g, 'swingarm').filter(function (q) { return /axle/i.test(q.name); })[0]; L.side0 = sp; L.swin = panels(g, 'swingarm').filter(function (q) { return cutName.test(q.name); });
      L.dropZ = L.armAt(P.rearAxle.x + 4).z; if (L.axp) { L.dropZ = (Math.abs(L.axp.zInner) + Math.abs(L.axp.zOuter)) / 2; L.armW = Math.max(8, Math.abs(Math.abs(L.axp.zOuter) - Math.abs(L.axp.zInner))); } L.dropH = clamp(L.armH(P.rearAxle.x + 20), 28, 60);
      var br = L.s.bridge; L.bridgeR = br ? clamp(br.dia / 2, 12, 26) : 16;
      if (br) { var a0 = br.pts[0], b0 = br.pts[br.pts.length - 1]; L.bridge = V((a0.x + b0.x) / 2, (a0.y + b0.y) / 2, 0); }
      else { var bx = P.rearAxle.x + (S.rearTireOD || 460) / 2 + L.bridgeR + 18; while (bx > pv.x - 40) bx -= 2; L.bridge = V(bx, L.armAt(bx).y, 0); }
      while (Math.hypot(L.bridge.x - P.rearAxle.x, L.bridge.y - P.rearAxle.y) < (S.rearTireOD || 460) / 2 + L.bridgeR + 10 && L.bridge.x < pv.x - 45) L.bridge.x += 2;
      L.pivGap = Math.max(16, L.chainGap(pv.x, pv.y) - 7.5);
      L.pivR = L.s.pivotTube ? L.s.pivotTube.dia / 2 : clamp(L.armH(pv.x) / 2 - 2, 17, 24); L.pivR = Math.min(L.pivR, L.pivGap);
    } else { L.arm = null; L.armW = 0; }
    var q1 = P.rearAxle.clone(), tdir = V(-1, 0, 0);
    if (L.arm) { var e1 = L.armAt(P.rearAxle.x + 60), e2 = L.armAt(P.rearAxle.x + 4); tdir = V(e2.x - e1.x, e2.y - e1.y, 0); if (tdir.length() < 8) tdir = V(-1, 0, 0); tdir.normalize(); }
    L.tail = tdir; L.tailUp = V(tdir.y, -tdir.x, 0); if (L.tailUp.y < 0) L.tailUp.negate(); L.ax = q1;
    L.tp = function (t, h) { return [L.ax.x + L.tail.x * t + L.tailUp.x * h, L.ax.y + L.tail.y * t + L.tailUp.y * h]; };
    /* where a drawn arm end or axle plate stops behind the axle, for the adjusters */
    var endP = L.arm && (L.axp && !L.s.arm ? L.axp.sidePts : L.side0 && cuts(L.side0.sidePts, L.swin).length ? L.side0.sidePts : null);
    if (endP) { var te9 = 12, q9; while (te9 < 80 && inPoly(endP, (q9 = L.tp(te9 + 1, 0))[0], q9[1])) te9++; L.tailLen = te9; var h9 = 4; while (h9 < 22 && inPoly(endP, (q9 = L.tp(te9 - 4, h9 + 1))[0], q9[1]) && inPoly(endP, (q9 = L.tp(te9 - 4, -h9 - 1))[0], q9[1])) h9++; L.tailHalf = Math.max(9, h9); }
    /* a stand that hangs from the swingarm, not the frame */
    if (L.kick && L.arm) { var fr = L.rail(L.kick.x, L.kick.y), ab = null; L.armSet.forEach(function (t) { if (!t.mirror) return; var q = near2(t.path, L.kick.x, L.kick.y); q.gap = q.d - t.dia / 2; q.tube = t; if (!ab || q.gap < ab.gap) ab = q; }); if (ab && (!fr || (fr.gap > 30 && ab.gap < fr.gap - 15)) && ab.gap < 90) { L.lugs = L.lugs.filter(function (q) { return q.name !== 'stand'; }); L.kz = Math.abs(ab.z) + ab.tube.sec.w / 2 + 5; L.kickArm = ab; } }
    /* shock mounts */
    if (!L.noShock) {
      var st = P.shockTop, sb = P.shockBottom, ax = sb.clone().sub(st).setZ(0).normalize(), away = function (q, from, r) { var v = V(q.x - from.x, q.y - from.y, 0), al = v.dot(ax), pe = v.clone().addScaledVector(ax, -al), need = 27 + r; if (v.length() < need) { if (v.length() < 1) v = V(-ax.y, ax.x, 0); v.normalize(); return V(from.x + v.x * need, from.y + v.y * need, 0); } return V(q.x, q.y, 0); };
      var cr = L.tubes.concat(L.sub).filter(function (t) { return !t.mirror && Math.abs(t.pts[0].z - t.pts[t.pts.length - 1].z) > 60 && near2([V(t.pts[0].x - 0.1, t.pts[0].y, 0), t.pts[0].clone()], st.x, st.y).d < 85 && Math.hypot(t.pts[0].x - pv.x, t.pts[0].y - pv.y) > 25; })[0];
      if (cr) L.shTop = { x: cr.pts[0].x, y: cr.pts[0].y, r: cr.dia / 2, own: false };
      else { var rl = L.rail(st.x, st.y, mir.concat(L.sub.filter(function (t) { return t.mirror; }))), c1 = away(rl, st, 11); L.shTop = { x: c1.x, y: c1.y, r: 11, z: Math.abs(rl.z), own: true, rail: rl }; }
      var ay = L.armAt(clamp(sb.x, P.rearAxle.x + 60, pv.x)), lowBy = ay.y - L.armH(ay.x) / 2 - sb.y;
      L.linkage = lowBy > 14;
      if (L.linkage) {
        var F = null, cand = []; mir.forEach(function (t) { t.path.forEach(function (q) { if (q.y < pv.y - 20 && q.y > sb.y - 70 && q.x > sb.x + 25 && q.x < pv.x + 130 && L.chainGap(q.x, q.y) > 19) cand.push([Math.hypot(q.x - sb.x, (q.y - sb.y) * 1.6), q, t]); }); }); cand.sort(function (a, b) { return a[0] - b[0]; });
        if (cand.length) F = cand[0][1]; else { F = V(pv.x + 20, sb.y, 90); }
        var by = L.bridge.y - L.bridgeR - 10; L.link = { A: V(sb.x, sb.y, 0), B: V(Math.min(L.bridge.x + 6, sb.x - 40), by, 0), F: V(F.x, F.y, Math.abs(F.z)) };
        L.link.C = L.link.A.clone().lerp(L.link.B, 0.42).add(V(0, -Math.max(26, L.link.A.distanceTo(L.link.B) * 0.35), 0));
      }
    }
    /* motor hangers */
    var mo = P.motorCentre, R = (S.motorDia || 150) / 2; L.motorTabs = []; L.motorMounts = [];
    if (!L.rigid && mo.x > pv.x + R * 0.3) [[0.5, 2.7], [-0.6, 0.5], [-2.7, -0.6]].forEach(function (sec) {
      var b = null; mir.forEach(function (t) { t.path.forEach(function (q) { var a = Math.atan2(q.y - mo.y, q.x - mo.x), gp = Math.hypot(q.x - mo.x, q.y - mo.y) - R - L.half(t, q); if (a >= sec[0] && a < sec[1] && gp > -14 && gp < 75 && (!b || gp < b.gp)) b = { gp: gp, q: q, t: t, a: a }; }); });
      if (b) L.motorTabs.push({ q: b.q, x: mo.x + Math.cos(b.a) * (R - 8), y: mo.y + Math.sin(b.a) * (R - 8), z: Math.abs(b.q.z) - b.t.sec.w / 2, half: L.half(b.t, b.q) });
    });
    /* rear loop to frame joints */
    L.subBolts = []; L.sub.forEach(function (t) { if (!t.mirror) return; [0, t.pts.length - 1].forEach(function (i) { var e = t.pts[i], q = L.rail(e.x, e.y), z = q ? Math.abs(q.z) : 0; if (q && q.gap < 42 && Math.abs(z - Math.abs(e.z)) < 60) L.subBolts.push({ x: q.x, y: q.y, zi: z - q.tube.sec.w / 2, zo: z + q.tube.sec.w / 2, t: t, end: i, rail: q }); }); });
    /* lower front rails as one line, for belly guards */
    var env = [], a2; for (a2 = 0.35; a2 > -2.75; a2 -= 0.1) { var bb = null; mir.forEach(function (t) { t.path.forEach(function (q) { var a3 = Math.atan2(q.y - mo.y, q.x - mo.x), rr = Math.hypot(q.x - mo.x, q.y - mo.y); if (Math.abs(a3 - a2) < 0.09 && (!bb || rr > bb.r)) bb = { r: rr, q: q, t: t }; }); }); if (bb && (!env.length || env[env.length - 1].q.distanceTo(bb.q) > 12)) env.push(bb); }
    if (env.length > 3) { L.down = env.map(function (e) { return V(e.q.x, e.q.y, Math.abs(e.q.z)); }); L.railH = env[0].t.dia; L.railZ = L.down[env.length >> 1].z; L.zo = Math.max.apply(null, env.map(function (e) { return L.outZ(e.t, e.q); })); L.f.downTube = L.f.downTube || {}; L.f.downTube = { dia: L.railH, pts: L.down.filter(function (q, i) { return i % 3 === 0; }) }; }
    return L;
  }

  /* section polygon for one tube; forged rails get a machined pocket in the outer face */
  function secPoly(t, x, sd, pocket) {
    var s = t.sec, h = s.h(x), w = s.w, i, o;
    if (s.round) return round(t.dia / 2, t.dia < 20 ? 10 : 14);
    if (!pocket) return rrect(h, w, Math.min(s.r, w / 2 - 1, h / 2 - 1), 2);
    var d = pocket, c = Math.min(6, w * 0.25), hp = h / 2 - Math.max(7, h * 0.17), hb = hp - d * 0.8, W = w / 2; o = [];
    for (i = 0; i <= 2; i++) { var a = i / 2 * Math.PI / 2; o.push([h / 2 - c + Math.cos(a) * c, W - c + Math.sin(a) * c, Math.cos(a), Math.sin(a)]); }
    [[hp, W, 0, 1], [hp, W, -0.7, 0.7], [hb, W - d, -0.7, 0.7], [hb, W - d, 0, 1], [-hb, W - d, 0, 1], [-hb, W - d, 0.7, 0.7], [-hp, W, 0.7, 0.7], [-hp, W, 0, 1]].forEach(function (q) { o.push(q); });
    for (i = 0; i <= 2; i++) { a = Math.PI / 2 + i / 2 * Math.PI / 2; o.push([-h / 2 + c + Math.cos(a) * c, W - c + Math.sin(a) * c, Math.cos(a), Math.sin(a)]); }
    for (i = 0; i <= 2; i++) { a = Math.PI + i / 2 * Math.PI / 2; o.push([-h / 2 + c + Math.cos(a) * c, -W + c + Math.sin(a) * c, Math.cos(a), Math.sin(a)]); }
    for (i = 0; i <= 2; i++) { a = 1.5 * Math.PI + i / 2 * Math.PI / 2; o.push([h / 2 - c + Math.cos(a) * c, -W + c + Math.sin(a) * c, Math.cos(a), Math.sin(a)]); }
    return sd > 0 ? o : o.map(function (q) { return [q[0], -q[1], q[2], -q[3]]; }).reverse();
  }
  function headTubeAdd(b, F, K, L) {
    var hb = L.P.headBottom, ht = L.P.headTop, d = L.headDir, H = L.headLen, r = L.headR;
    b.rev(F, K, hb, d, [[0, r - 7], [0, r + 3], [13, r + 3], [17, r], [H - 17, r], [H - 13, r + 3], [H, r + 3], [H, r - 7], [0, r - 7]], 32);
    b.rev('bare', 'steel', hb, d, [[-6, r - 8], [-6, r + 0.5], [-4.5, r + 2.2], [0, r + 2.2], [0, r - 8]], 32);
    b.rev('bare', 'steel', ht, d, [[0, r - 8], [0, r + 2.2], [4.5, r + 2.2], [6, r + 0.5], [6, r - 8]], 32);
  }
  /* how far from the host's middle a tube leaving in direction dir comes out of its skin */
  function exitDist(host, q, dir) {
    var t = q.t, a = dir.clone().addScaledVector(t, -dir.dot(t)), l = a.length(); if (l < 0.15) return host.dia;
    if (host.sec.round) return host.dia / 2 / l;
    var az = Math.abs(a.z), ay = Math.hypot(a.x, a.y); return Math.min(az > 0.02 ? host.sec.w / 2 / az : 1e3, ay > 0.02 ? L2(host, q) / ay : 1e3);
    function L2(h, p) { return h.sec.h(p.x) / 2; }
  }
  /* draw a set of tubes, run every free end into what it meets and weld it there */
  function weldment(b, F, K, L, list, hosts, o) {
    o = o || {}; var free = [], done = {};
    var hostPaths = []; hosts.forEach(function (h) { hostPaths.push({ h: h, p: h.path, s: 1 }); if (h.mirror) hostPaths.push({ h: h, p: mirrorPts(h.path, -1), s: -1 }); });
    list.forEach(function (t) {
      (t.mirror ? [1, -1] : [0]).forEach(function (sd) {
        var pts = (sd < 0 ? mirrorPts(t.path, -1) : t.path).map(function (q) { return q.clone(); }), beads = [], head = [];
        [0, 1].forEach(function (e) {
          var E = e ? pts[pts.length - 1] : pts[0], I = e ? pts[pts.length - 2] : pts[1], push = function (q) { if (q.distanceTo(E) < 1) return; if (e) pts.push(q); else pts.unshift(q); };
          if (o.skipEnd && o.skipEnd(t, e)) return;
          /* head tube */
          var hq = near3([L.P.headBottom.clone().addScaledVector(L.headDir, 14), L.P.headTop.clone().addScaledVector(L.headDir, -14)], E);
          if (o.head !== false && hq.d < L.headR + t.dia / 2 + 26) { var tz = clamp(E.z, -L.headR * 0.5, L.headR * 0.5), toward = V(hq.x, hq.y, tz); push(E.clone().lerp(toward, 0.8)); head.push(e); return; }
          var best = null; hostPaths.forEach(function (H) {
            if (H.h === t && (H.s === sd || !t.mirror)) return; if (H.h === t && Math.abs(E.z) > t.dia) return;
            var q = near3(H.p, E), lim = L.half(H.h, q); if (H.h.sec.round === false) lim = Math.max(lim, H.h.sec.w / 2);
            q.gap = q.d - lim - t.dia / 2; q.H = H; if (q.gap < (o.reach || 24) && (!best || q.gap < best.gap - 4 || (Math.abs(q.gap - best.gap) <= 4 && H.h.dia > best.H.h.dia))) best = q;
          });
          if (!best) { free.push({ p: E.clone(), t: E.clone().sub(I).normalize(), tube: t, side: sd }); return; }
          var hp = best.H.p, atEnd = Math.min(best.distanceTo(hp[0]), best.distanceTo(hp[hp.length - 1])) < 0.6 * t.dia;
          if (atEnd && best.H.h !== t && Math.abs(best.t.dot(E.clone().sub(I).normalize())) > 0.55) {       // butt joint, end to end
            push(best.clone()); var key = Math.round(best.x) + ',' + Math.round(best.y) + ',' + Math.round(best.z); if (!done[key]) { done[key] = 1; beads.push({ c: best.clone(), d: E.clone().sub(I).normalize(), butt: true }); } return;
          }
          if (t.mirror || best.H.h.sec.round) push(best.clone());
          var dir = I.clone().sub(best).normalize(), sDist = exitDist(best.H.h, best, dir);
          beads.push({ c: best.clone().addScaledVector(dir, Math.min(sDist + 0.6, 60)), d: dir.clone().lerp(dir.clone().addScaledVector(best.t, -dir.dot(best.t)).normalize(), 0.5).normalize() });
        });
        var ref = t.sec.round ? undefined : (Math.abs(pts[0].z - pts[pts.length - 1].z) > Math.abs(pts[0].x - pts[pts.length - 1].x) + Math.abs(pts[0].y - pts[pts.length - 1].y) ? V(1, 0, 0) : Z);
        var dep = (t.sec.forged || (o.forge && !t.sec.round && t.mirror)) && !(t.sec.w < 18) ? Math.min(6, t.sec.w * 0.22) : 0, tot = 0, j; for (j = 1; j < pts.length; j++) tot += pts[j].distanceTo(pts[j - 1]);
        if (t.sec.round) { var sg = t.dia < 20 ? 10 : 14; b.sweep(F, K, pts, round(t.dia / 2, sg)); }
        else {
          if (dep) pts = dense(pts, 24);
          var fr = b.sweep(F, K, pts, function (u, i) { var pk = dep ? dep * smooth(Math.min(u, 1 - u) * tot / 26 - 0.6) : 0; return secPoly(t, pts[i].x, sd || 1, dep ? Math.max(0.05, pk) : 0); }, { ref: ref });
          if (dep) { var step = 74, nR = Math.floor((tot - 90) / step), r2; for (r2 = 1; r2 < nR + 1; r2++) { var ix = Math.round((0.1 + r2 / (nR + 1) * 0.8) * (pts.length - 1)), c = pts[ix], ff = fr[ix], hh = t.sec.h(c.x) * 0.31, dg = r2 % 2 ? 9 : -9, zc = (t.sec.w / 2 - dep * 0.55) * (sd || 1);
            b.sweep(F, K, [c.clone().addScaledVector(ff.A, -hh).addScaledVector(ff.B, zc).addScaledVector(ff.t, -dg), c.clone().addScaledVector(ff.A, hh).addScaledVector(ff.B, zc).addScaledVector(ff.t, dg)], rrect(3.4, dep * 0.9, 0.8, 1), { ref: ff.B }); } }
        }
        if (o.weld === false) return;
        beads.forEach(function (q) { if (t.sec.round) b.ringBead(F, K, q.c, q.d, t.dia / 2 + 0.9, clamp(t.dia * 0.09, 1.6, 2.5)); else { var A2 = V(-q.d.y, q.d.x, 0); if (A2.length() < 0.2) A2 = V(0, 1, 0); A2.normalize(); b.secBead(F, K, q.c, { A: A2, B: new T.Vector3().crossVectors(A2, q.d).normalize() }, t.sec.h(q.c.x) + 0.5, t.sec.w + 0.5, 2.1); } });
        head.forEach(function (e) { var E = e ? pts[pts.length - 1] : pts[0], I = e ? pts[pts.length - 2] : pts[1], d = E.clone().sub(I).normalize(), A3 = V(-d.y, d.x, 0).normalize(); b.weldTo(F, K, E.clone().addScaledVector(d, -30), { t: d, A: A3, B: new T.Vector3().crossVectors(A3, d).normalize() }, secPoly(t, E.x, sd || 1, 0), L.P.headBottom, L.headDir, L.headR, 2.4, L.headLen); });
      });
    });
    return free;
  }
  function dense(p, step) { var o = [p[0]], i, k; for (i = 1; i < p.length; i++) { var n = Math.max(1, Math.round(p[i].distanceTo(p[i - 1]) / step)); for (k = 1; k <= n; k++) o.push(p[i - 1].clone().lerp(p[i], k / n)); } return o; }
  /* pull panel corners that nearly touch a rail onto its middle so the plate really joins */
  function snapPoly(L, poly, tol) { return poly.map(function (q) { var r = L.rail(q[0], q[1]); return r && r.gap > -2 && r.gap < tol ? [r.x, r.y] : [q[0], q[1]]; }); }
  function plateBeads(b, F, K, L, poly, z) {      // weld where the plate edge crosses the middle of a rail
    L.mir.forEach(function (t) { var run = [], fl = function () { if (run.length > 3) [1, -1].forEach(function (s) { b.run(F, K, run[0].clone().setZ(s * z), run[run.length - 1].clone().setZ(s * z), 1.8); }); run = []; }; t.path.forEach(function (q) { if (inPoly(poly, q.x, q.y) && Math.abs(L.outZ(t, q) - z) < 14) run.push(q.clone()); else fl(); }); fl(); });
  }

  function frameG(style) {
    return function (ctx, p) {
      var b = new Bld(ctx), L = layoutG(ctx), F = 'frame', K = 'powder', P = L.P, S = L.S, sides = [1, -1], weld = p.weld === undefined ? style !== 'perimeter' : p.weld;
      headTubeAdd(b, F, K, L);
      var list = L.tubes.filter(function (t) {         // the swingarm brings its own pivot tube
        return t.mirror || L.rigid || Math.hypot(t.pts[0].x - P.swingPivot.x, t.pts[0].y - P.swingPivot.y) > 26 || Math.abs(t.pts[0].z - t.pts[t.pts.length - 1].z) < 60;
      });
      list.forEach(function (t) {       // a cross tube drawn in the chain's way slides along its rail
        var e = t.pts[0]; if (t.mirror || Math.abs(e.z - t.pts[t.pts.length - 1].z) < 60 || L.chainGap(e.x, e.y) > t.dia / 2 + 8 || Math.abs(e.z) < L.chainZ - 6) return;
        if (e.x < P.rearAxle.x + 40 || e.x > P.driveSprocket.x) return; var r = L.rail(e.x, e.y), best = null; if (!r || r.gap > 30) return;
        r.tube.path.forEach(function (q) { var d = Math.hypot(q.x - e.x, q.y - e.y); if (d < 75 && L.chainGap(q.x, q.y) > t.dia / 2 + 9 && (!best || d < best.d)) best = { d: d, q: q }; });
        if (best) { t.path = [V(best.q.x, best.q.y, e.z), V(best.q.x, best.q.y, t.pts[t.pts.length - 1].z)]; t.pts = t.path; }
      });
      var toHead = function (t) { return [t.path[0], t.path[t.path.length - 1]].filter(function (q) { return near3([P.headBottom, P.headTop], q).d < L.headR + t.dia / 2 + 26; }).length; };
      if (p.strut !== false && list.filter(function (t) { return t.mirror && toHead(t); }).length < 2) {   // only one rail pair reaches the head: tie the lower cage up to it (a guess, hidden on most bikes)
        var far = null; list.forEach(function (t) { if (!t.mirror || toHead(t)) return; t.path.forEach(function (q) { var d = q.distanceTo(V(P.headBottom.x, P.headBottom.y, 0)); if (!far || d < far.d) far = { d: d, q: q, t: t }; }); });
        if (far && far.d < 330) { var ts = { name: 'headStrut', dia: Math.min(32, Math.max(24, far.t.dia)), pts: [far.q.clone(), far.q.clone().lerp(P.headBottom, 0.6).setZ(Math.abs(far.q.z) * 0.55), P.headBottom.clone().addScaledVector(L.headDir, 22).setZ(12)] }; list.push({ name: ts.name, t: ts, dia: ts.dia, mirror: true, pts: ts.pts, sec: secOf(ts, 0, 0), path: fillet(ts.pts, 60, 8) }); }
      }
      if (style === 'perimeter') list.forEach(function (t) { if (t.mirror && t.dia >= 34 && t.sec.round && !t.t.type) { t.sec.round = false; t.sec.w = clamp(t.dia * 0.55, 18, 34); t.sec.r = 6; } });
      var lat = p.lattice;                               // {top, bottom, n, dia, from, to}: zigzag between two rails
      if (lat && L.f[lat.top] && L.f[lat.bottom]) {
        var n = lat.n || 6, nodes = [], i, pick = function (pa, u) { return pa[Math.round(clamp(u, 0, 1) * (pa.length - 1))].clone(); }, A = L.f[lat.top].path, B = L.f[lat.bottom].path, rev = A[0].distanceTo(B[0]) > A[0].distanceTo(B[B.length - 1]), f0 = num(lat.from, 0.06), f1 = num(lat.to, 0.94);
        for (i = 0; i <= n; i++) { var u = lerp(f0, f1, i / n); nodes.push(i % 2 ? pick(B, rev ? 1 - u : u) : pick(A, u)); }
        for (i = 0; i < n; i++) { var t9 = { name: 'web' + i, dia: lat.dia || 18, pts: [nodes[i], nodes[i + 1]] }; list.push({ name: t9.name, t: t9, dia: t9.dia, mirror: true, pts: t9.pts, sec: secOf(t9, 0, 0), path: t9.pts.map(function (q) { return q.clone(); }) }); }
      }
      /* a tube that lies wholly inside a drawn side piece is that piece: draw it once */
      var shown = list.filter(function (t) { return !t.mirror || !L.fp.some(function (q) { var z1 = Math.max(Math.abs(q.zInner), Math.abs(q.zOuter)), z0 = Math.min(Math.abs(q.zInner), Math.abs(q.zOuter)); return z1 - z0 > 16 && t.path.filter(function (v) { return inPoly(q.sidePts, v.x, v.y) && Math.abs(v.z) > z0 - 6 && Math.abs(v.z) < z1 + 6; }).length > t.path.length * 0.8; }); });
      var free = weldment(b, F, K, L, shown, list, { weld: weld, forge: style === 'perimeter' });
      free.forEach(function (e) { if (e.tube.mirror && Math.abs(e.p.z) > 30 || L.rigid) b.cyl('bare', 'rubber', e.p, e.p.clone().addScaledVector(e.t, 4), Math.min(e.tube.sec.w, e.tube.dia) / 2 - 1, 0, 14, 1.2); });
      /* plates drawn for this bike, then the lugs this file works out */
      L.fp.forEach(function (q) {
        var po = q.sidePts.length > 14 ? q.sidePts : snapPoly(L, q.sidePts, 16), z0 = Math.min(Math.abs(q.zInner), Math.abs(q.zOuter)), z1 = Math.max(Math.abs(q.zInner), Math.abs(q.zOuter)), big = z1 - z0 > 16 && (q.tilt || /taper|tilt/i.test(q.note || '')), holes = cuts(po, L.fwin).concat(inPoly(po, P.swingPivot.x, P.swingPivot.y) && !L.rigid ? [[P.swingPivot.x, P.swingPivot.y, 7.5]] : []);
        if (Math.abs(q.zInner) < 1 && z1 > 8) { b.plate(F, K, po, -z1, 2 * z1, holes, { r: num(q.r, 5), bevel: Math.min(4, z1 * 0.2) }); return; }    // spans the centre
        if (big) { var hz = near2([P.headBottom, P.headTop], 0, 0); sides.forEach(function (s) { var xs = po.map(function (v) { return v[0]; }), xa = Math.min.apply(null, xs), xb = Math.max.apply(null, xs), a = (z1 - z0) / (xb - xa), m = new T.Matrix4(); var hdF = P.headTop.x > xa ? -1 : 1, X = V(1, 0, s * hdF * a), l = X.length(); // tilted: wide at the back, narrow at the head
            m.set(1, 0, 0, 0, 0, 1, 0, 0, s * hdF * a, 0, 1, s * (hdF < 0 ? z1 + a * xa : z0 - a * xa), 0, 0, 0, 1); b.plate(F, K, po, s > 0 ? -4 : 0, 4, holes, { r: num(q.r, 6), m: m }); }); }
        else { sides.forEach(function (s) { b.plate(F, K, po, s > 0 ? z0 : -z1, z1 - z0, holes, { r: num(q.r, 7), bevel: z1 - z0 > 16 ? 3 : undefined }); }); if (weld) plateBeads(b, F, K, L, po, z1); }
      });
      L.lugs.forEach(function (q) {
        sides.forEach(function (s) { if (q.side && q.side !== s) return; b.plate(F, K, q.poly, s > 0 ? q.z : -q.z - q.th, q.th, q.holes.map(function (h) { return h.concat([14]); }), { r: 3 }); });
        if (weld) { var c = q.rail, tt = c.t.clone().setZ(0).normalize(), hh = L.half(c.tube, c), nn = V(-tt.y, tt.x, 0); sides.forEach(function (s) { if (q.side && q.side !== s) return; [1, -1].forEach(function (e) { var o = V(c.x, c.y, 0).addScaledVector(nn, e * (c.tube.sec.round ? hh * 0.72 : hh * 0.9)); if (!inPoly(q.poly, o.x, o.y)) return; b.run(F, K, o.clone().addScaledVector(tt, -16).setZ(s * (q.z + (c.tube.sec.round ? 0 : 0.8))), o.clone().addScaledVector(tt, 16).setZ(s * (q.z + (c.tube.sec.round ? 0 : 0.8))), 1.8); }); }); }
      });
      /* pivot bosses reach in from the plate to the arm */
      if (!L.rigid) { var in0 = L.arm[0].z + L.armW / 2 + 2.2; sides.forEach(function (s) { if (L.zpiv - 4 > in0) b.rev(F, K, V(P.swingPivot.x, P.swingPivot.y, s * in0), V(0, 0, s), [[0, 8], [0, 16], [1, 17], [L.zpiv - 3 - in0, 17]], 24); }); }
      /* head gusset between the upper and lower rail on each side */
      if (p.gusset !== false) {
        var hd = L.mir.filter(function (t) { return [t.path[0], t.path[t.path.length - 1]].some(function (e) { return near3([P.headBottom, P.headTop], e).d < L.headR + t.dia / 2 + 26; }); }).map(function (t) { var a = near3([P.headBottom, P.headTop], t.path[0]).d < near3([P.headBottom, P.headTop], t.path[t.path.length - 1]).d; return { t: t, p: a ? t.path : t.path.slice().reverse() }; }).sort(function (a, c) { return c.p[0].y - a.p[0].y; });
        if (hd.length > 1 && hd[0].p[0].y - hd[hd.length - 1].p[0].y > 30) {
          var along = function (pa, s) { var a = 0, i; for (i = 1; i < pa.length; i++) { var l = pa[i].distanceTo(pa[i - 1]); if (a + l >= s) return pa[i - 1].clone().lerp(pa[i], (s - a) / l); a += l; } return pa[pa.length - 1].clone(); }, len = num(p.gusset, 62), U = hd[0], W = hd[hd.length - 1];
          sides.forEach(function (s) { b.sheet(F, K, function (u, v) { var a = along(U.p, 14 + u * len), c = along(W.p, 10 + u * len * 0.8), q = a.lerp(c, lerp(0.06, 0.94, v)); q.z = q.z * s; return q; }, 5, 4, 3.6); });
        }
      }
      /* cross tubes this file adds: shock top, linkage foot */
      var tie = function (x, y, z, r) { b.cyl(F, K, V(x, y, -z), V(x, y, z), r, 0, 18, 0); sides.forEach(function (s) { b.ringBead(F, K, V(x, y, s * (z - 1)), Z, r + 1, 2); }); };
      if (!L.noShock) {
        var t = L.shTop, sTop = P.shockTop;
        if (t.own) { var ri = t.rail, zi = t.z - ri.tube.sec.w / 2; tie(t.x, t.y, zi + (ri.tube.sec.round ? ri.tube.dia * 0.3 : 2), t.r);
          if (Math.hypot(t.x - ri.x, t.y - ri.y) > L.half(ri.tube, ri) - 3) sides.forEach(function (s) { b.plate(F, K, hull([[t.x, t.y, t.r + 6], [ri.x, ri.y, Math.min(14, L.half(ri.tube, ri))]]), s > 0 ? zi - 5 : -zi - 1, 6, null, { r: 2 }); }); }
        sides.forEach(function (s) { b.plate(F, K, hull([[sTop.x, sTop.y, 15], [t.x, t.y, t.r + 5]]), s > 0 ? 16.5 : -22.5, 6, [[sTop.x, sTop.y, 5.2, 14]], { r: 2 }); if (weld) b.ringBead(F, K, V(t.x, t.y, s * 23.2), Z, t.r + 1.2, 2); });
        if (L.linkage) { var f = L.link.F, r9 = L.rail(f.x, f.y); tie(f.x, f.y, Math.abs(f.z) - (r9 ? r9.tube.sec.w / 2 : 12) + 2, 9.5); }
      }
      /* motor hangers: lug on the rail, spacer in to the motor */
      if (p.motorLugs !== false) L.motorTabs.forEach(function (m) { sides.forEach(function (s) { var z9 = m.z - 6; b.plate(F, K, hull([[m.q.x, m.q.y, Math.min(m.half, 16)], [m.x, m.y, 12]]), s > 0 ? z9 : -z9 - 7, 7, [[m.x, m.y, 4.4, 12]], { r: 2 }); }); });
      /* seat and panel tabs on the top rail */
      var hi = L.mir.slice().sort(function (a, c) { var my = function (t) { return t.path.reduce(function (s, q) { return s + q.y; }, 0) / t.path.length; }; return my(c) - my(a); })[0];
      if (hi && p.tabs !== false) [0.38, 0.66].forEach(function (u) { var c = near3(hi.path, hi.path[0].clone().lerp(hi.path[hi.path.length - 1], u)), tt = c.t.clone().setZ(0).normalize(), nn = V(-tt.y, tt.x, 0), h; if (nn.y < 0) nn.negate(); h = L.half(hi, c); var pt = function (a, v) { return [c.x + tt.x * a + nn.x * v, c.y + tt.y * a + nn.y * v]; }; sides.forEach(function (s) { b.plate(F, K, [pt(-11, h - 2), pt(11, h - 2), pt(8, h + 14), pt(-8, h + 14)], c.z * s - 2, 4, [pt(0, h + 7).concat([3.2, 10])], { r: 5 }); }); });
      return b.done('frame');
    };
  }

  /* ---------- bolt-on rear loop from subframeTubes ---------- */
  function subframeG(ctx, p) {
    var b = new Bld(ctx), L = layoutG(ctx), F = 'subframe', K = 'powder', sides = [1, -1];
    if (!L.sub.length) return b.done('subframe');
    L.subBolts.forEach(function (q) {          // move the end to a lug lying against the inside of the rail
      var e = q.t.pts[q.end], z = Math.min(Math.abs(e.z), q.zi - 4), pa = q.t.path, i = q.end ? pa.length - 1 : 0; q.z = q.zi; pa[i] = V(q.x, q.y, z); if (q.end) q.t.path = dense(pa, 30); else q.t.path = dense(pa, 30);
      sides.forEach(function (s) { var I = pa[q.end ? i - 1 : 1], tt = V(I.x - q.x, I.y - q.y, 0).normalize(), nn = V(-tt.y, tt.x, 0), pt = function (a, h) { return [q.x + tt.x * a + nn.x * h, q.y + tt.y * a + nn.y * h]; }, r = q.t.dia / 2 + 3; b.plate(F, K, [pt(-13, -r), pt(26, -r * 0.8), pt(36, 0), pt(26, r * 0.8), pt(-13, r)], s > 0 ? q.zi - 6.5 : -q.zi, 6.5, [[q.x, q.y, 5.2]], { r: 10 }); });
    });
    /* a lower stay that was drawn only as far as it could be seen is carried on up to the top rail */
    L.sub.forEach(function (t) {
      if (!t.mirror || L.sub.length < 2) return; [0, 1].forEach(function (e) {
        if (L.subBolts.some(function (q) { return q.t === t && (q.end ? 1 : 0) === e; })) return; var pa = t.path, E = e ? pa[pa.length - 1] : pa[0], I = e ? pa[pa.length - 2] : pa[1], dir = E.clone().sub(I).normalize(), best = null;
        if (L.sub.some(function (h) { return h !== t && near3(h.path, E).d < h.dia / 2 + t.dia / 2 + 20; })) return;
        L.sub.forEach(function (h) { if (h === t || !h.mirror) return; h.path.forEach(function (q) { var v = q.clone().sub(E), l = v.length(), c = v.dot(dir) / (l || 1); if (l < 190 && c > 0.35 && (!best || l * (2 - c) < best.k)) best = { k: l * (2 - c), q: q, l: l }; }); });
        if (!best) return; var mid = E.clone().addScaledVector(dir, best.l * 0.35), c3 = new T.QuadraticBezierCurve3(E.clone(), mid, best.q.clone()).getPoints(7).slice(1); t.path = e ? pa.concat(c3) : c3.slice().reverse().concat(pa);
      });
    });
    var free = weldment(b, F, K, L, L.sub, L.sub, { head: false, reach: 20, skipEnd: function (t, e) { return L.subBolts.some(function (q) { return q.t === t && (q.end ? 1 : 0) === e; }); } });
    free.forEach(function (e) { b.cyl('plugs', 'rubber', e.p, e.p.clone().addScaledVector(e.t, 5), e.tube.dia / 2 - 0.6, 0, 14, 1.4); });
    var m = L.sub.filter(function (t) { return t.mirror; }).sort(function (a, c) { return c.path.reduce(function (s, q) { return Math.max(s, q.y); }, 0) - a.path.reduce(function (s, q) { return Math.max(s, q.y); }, 0); })[0];
    if (m) {
      if (!L.sub.some(function (t) { return !t.mirror; })) [0.45, 0.93].forEach(function (u) { var c = m.path[Math.round((m.path[0].x > m.path[m.path.length - 1].x ? u : 1 - u) * (m.path.length - 1))]; b.cyl(F, K, V(c.x, c.y, -c.z), V(c.x, c.y, c.z), 8.5, 0, 16, 0); sides.forEach(function (s) { b.ringBead(F, K, V(c.x, c.y, s * (c.z - m.dia / 2 - 0.3)), Z, 9.4, 1.9); }); });
      sides.forEach(function (s) { [0.3, 0.7].forEach(function (u) { var c = nearest(m.path, m.path[0].clone().lerp(m.path[m.path.length - 1], u)), n = V(-c.t.y, c.t.x, 0).normalize(); if (n.y < 0) n.negate(); var h = m.dia / 2 - 1.5, tt = c.t, pt = function (a, v) { return [c.x + tt.x * a + n.x * (h + v), c.y + tt.y * a + n.y * (h + v)]; }; b.plate(F, K, [pt(-12, 0), pt(12, 0), pt(8, 13), pt(-8, 13)], c.z * s - 2, 4, [pt(0, 7).concat([3.2, 10])], { r: 5 }); }); });
    }
    return b.done('subframe');
  }

  /* ---------- swingarm from swingarmTubes: box, forged or round tube ---------- */
  function swingarmG(style) {
    return function (ctx, p) {
      var b = new Bld(ctx), L = layoutG(ctx), P = L.P, F = 'arm', K = 'powder', sides = [1, -1], pv = P.swingPivot, w = L.armW, ext = p.ext || 0;
      if (L.rigid) return b.done('swingarm');
      var forged = style === 'forged', cage = p.style ? p.style === 'cage' : !!L.axp && !L.s.arm, plateArm = !cage && (p.style ? p.style === 'plate' : !!L.side0 && cuts(L.side0.sidePts, L.swin).length > 0), tube = style === 'tube' || (style !== 'box' && !forged && L.armTube.sec.round), hd = tube ? 15 : L.dropH / 2, dw = tube ? 14 : Math.min(w, 26), xj = L.ax.x + 46, body = L.arm.filter(function (q) { return q.x > xj + 6; }); body.push(L.armAt(xj));
      var hA = function (x) { return L.armH(x); }, mainT = L.armTube;
      if (cage) {
        var all = L.armSet.filter(function (t) { return t !== L.s.pivotTube; });
        if (L.s.pivotTube) L.s.pivotTube.path = L.s.pivotTube.pts; weldment(b, F, K, L, all, L.armSet, { head: false, reach: 30 });
        sides.forEach(function (sd) { var a = L.tp(-14, 0), c = L.tp(14, 0), z0 = Math.min(Math.abs(L.axp ? L.axp.zInner : L.dropZ - 4), Math.abs(L.axp ? L.axp.zOuter : L.dropZ + 4)), th = L.armW; if (L.axp) b.plate(F, K, L.axp.sidePts, sd > 0 ? z0 : -z0 - th, th, inPoly(L.axp.sidePts, a[0], a[1]) && inPoly(L.axp.sidePts, c[0], c[1]) ? [{ slot: [Math.max(a[0], c[0]), a[1], Math.min(a[0], c[0]), a[1], 8] }] : [], { r: 5 });
          b.ringBead(F, K, V(pv.x, pv.y, sd * (L.arm[0].z - 14)), Z, L.pivR + 1, 1.4); });
      }
      if (plateArm) sides.forEach(function (sd) {      // one machined or fabricated side per arm, real outline and windows
        var side = L.side0.sidePts, wz = Math.min(w, 34), zc = function (x) { return sd * L.armAt(clamp(x, L.ax.x, pv.x)).z; }, a = L.tp(-18, 0), c = L.tp(18, 0), hs = cuts(side, L.swin), ok = [a, c].every(function (q) { return inPoly(side, q[0] + 9, q[1]) && inPoly(side, q[0] - 9, q[1]); });
        if (ok) hs.push({ slot: [Math.max(a[0], c[0]), a[0] > c[0] ? a[1] : c[1], Math.min(a[0], c[0]), a[0] > c[0] ? c[1] : a[1], 8] });
        b.plate(F, K, side, -wz / 2, wz, hs, { r: 7, bevel: 2.6, zf: zc });
        var zo2 = L.arm[0].z + w / 2; b.rev('bare', 'steel', V(pv.x, pv.y, sd * zo2), V(0, 0, sd), [[0, 8], [0, 14.5], [2, 14.5], [2, 8]], 22);
        b.cyl(F, K, V(pv.x, pv.y, sd * (L.arm[0].z - w / 2)), V(pv.x, pv.y, sd * (L.arm[0].z + w / 2)), Math.min(L.pivR + 3, L.pivGap + 2), 0, 28, 2);
      });
      if (!cage && !plateArm) sides.forEach(function (sd) {
        var path = mirrorPts(body, sd), fr, tot = path.length - 1;
        if (tube) fr = b.sweep(F, K, path, round(Math.min(L.armH(pv.x), L.armTube.dia) / 2, 16));
        else fr = b.sweep(F, K, path, function (u, i) { var s = { sec: { round: false, h: hA, w: w, r: forged ? 7 : 4 } }; return secPoly(s, path[i].x, sd, forged ? Math.max(0.05, Math.min(5.5, w * 0.22) * smooth(Math.min(u, 1 - u) * 7 - 0.5)) : 0); }, { ref: Z });
        if (forged) for (var k = 1; k < 6; k++) { var ix = Math.round(k / 6 * tot), c = path[ix], ff = fr[ix], hh = hA(c.x) * 0.31, dp = Math.min(5.5, w * 0.22), dg = k % 2 ? 11 : -11; b.sweep(F, K, [c.clone().addScaledVector(ff.A, -hh).addScaledVector(ff.B, sd * (w / 2 - dp * 0.55)).addScaledVector(ff.t, -dg), c.clone().addScaledVector(ff.A, hh).addScaledVector(ff.B, sd * (w / 2 - dp * 0.55)).addScaledVector(ff.t, dg)], rrect(3.6, dp * 0.9, 0.8, 1), { ref: ff.B }); }
        b.cyl(F, K, V(pv.x, pv.y, sd * (L.arm[0].z - w / 2)), V(pv.x, pv.y, sd * (L.arm[0].z + w / 2)), Math.max(Math.min(L.pivR + 2, L.pivGap), tube ? 0 : Math.min(hA(pv.x) / 2, Math.max(L.pivGap, 18))), 0, 28, 2);
        /* slotted dropout */
        var a = L.tp(-20, 0), c9 = L.tp(20 + ext, 0), te = 45 + ext, sl = L.armAt(L.ax.x + 60), off = 0;
        b.plate(F, K, [L.tp(-56, hd).concat([1]), L.tp(18, hd).concat([1]), L.tp(te, hd * 0.92).concat([num(p.round, 5)]), L.tp(te, -hd * 0.92).concat([num(p.round, 5)]), L.tp(18, -hd).concat([1]), L.tp(-56, -hd).concat([1])], sd > 0 ? L.dropZ - dw / 2 : -L.dropZ - dw / 2, dw, [{ slot: [c9[0], c9[1], a[0], a[1], 8] }], { bevel: 1.6 });
        if (!forged) { if (tube) b.ringBead(F, K, path[tot].clone(), fr[tot].t, L.armTube.dia / 2 + 1, 2); else b.secBead(F, K, path[tot], fr[tot], hA(xj) + 0.4, w + 0.4, 1.9); }
        /* bronze bush out to the frame plate */
        var zo = L.arm[0].z + w / 2; b.rev('bare', 'steel', V(pv.x, pv.y, sd * zo), V(0, 0, sd), [[0, 8], [0, 14.5], [2, 14.5], [2, 8]], 22);
        /* bridge joints */
        var zb = L.armAt(L.bridge.x).z - w / 2; if (!forged) { b.ringBead(F, K, V(L.bridge.x, L.bridge.y, sd * (zb - 0.4)), Z, L.bridgeR + 1.2, 2.3); b.ringBead(F, K, V(pv.x, pv.y, sd * (L.arm[0].z - w / 2 - 0.4)), Z, L.pivR + 1.2, 2.3); }
        if (Math.abs(L.bridge.y - L.armAt(L.bridge.x).y) > L.armH(L.bridge.x) / 2 - 4) b.plate(F, K, hull([[L.bridge.x, L.bridge.y, L.bridgeR + 4], [L.bridge.x, L.armAt(L.bridge.x).y, L.bridgeR]]), sd > 0 ? zb - 1 : -zb - 5, 6, null, { r: 2 });
      });
      /* extra tubes given for the arm: braces, second rails */
      var more = L.armSet.filter(function (t) { if (cage) return false; if (plateArm && t.mirror && t.path.filter(function (q) { return inPoly(L.side0.sidePts, q.x, q.y); }).length > t.path.length * 0.6) return false; return t !== L.armTube && t !== L.s.bridge && t !== L.s.pivotTube; });
      if (more.length) weldment(b, F, K, L, more, [Object.assign({}, L.armTube, { path: L.arm, mirror: true, sec: { round: tube, w: w, h: hA, r: 4 } })].concat(more), { head: false, weld: !forged, reach: 40 });
      b.cyl(F, K, V(pv.x, pv.y, -L.arm[0].z), V(pv.x, pv.y, L.arm[0].z), L.pivR, 0, 26, 0);
      var z2 = L.armAt(L.bridge.x).z - w / 2 + 4, clear = Math.hypot(L.bridge.x - L.ax.x, L.bridge.y - L.ax.y) > (L.S.rearTireOD || 460) / 2 + L.bridgeR + 4, crossT = L.armSet.filter(function (t) { return !t.mirror && t !== L.s.pivotTube && t !== L.s.bridge; }), useBr = !cage && (clear || !!L.s.bridge); if (useBr) b.cyl(F, K, V(L.bridge.x, L.bridge.y, -z2), V(L.bridge.x, L.bridge.y, z2), L.bridgeR, 0, 24, 0);
      var x0 = L.bridge.x + 4, x1 = pv.x - 6, gz = Math.min(L.arm[0].z - w / 2, z2 - 4) * 0.62;
      if (x1 - x0 > 20 && p.web !== false && useBr && clear) b.sheet(F, K, function (u, v) { return V(lerp(x0, x1, u), lerp(L.bridge.y, pv.y, u) - 9, lerp(-gz, gz, v)); }, 3, 2, 4);
      /* shock foot: straight on the arm, or through a rocker when the shock ends under it */
      if (!L.noShock) {
        var sb = P.shockBottom, br = L.bridge;
        if (!L.linkage) {
          var c0 = useBr ? br : null, r0 = L.bridgeR, bd = c0 ? Math.hypot(sb.x - br.x, sb.y - br.y) : 1e9, made = false;
          crossT.forEach(function (t) { var q = t.pts[0], d = Math.hypot(sb.x - q.x, sb.y - q.y); if (d < bd) { bd = d; c0 = V(q.x, q.y, 0); r0 = t.dia / 2; } });
          if (bd > 70) { var mt = null; L.armSet.forEach(function (t) { if (!t.mirror) return; var q = near2(t.path, sb.x, sb.y); if (!mt || q.d < mt.d) { mt = q; mt.tube = t; } }); if (mt && mt.d < bd - 25 && mt.d < 75) { bd = mt.d; r0 = 11; c0 = V(mt.x, mt.y, 0); var zt = Math.abs(mt.z); if (mt.d < 26) { var pu = V(mt.x - sb.x, mt.y - sb.y, 0); if (pu.length() < 1) pu.set(-0.4, -1, 0); pu.normalize(); c0 = V(sb.x, sb.y, 0).addScaledVector(pu, 27); } if (zt > 26) { b.cyl(F, K, V(c0.x, c0.y, -zt), V(c0.x, c0.y, zt), r0, 0, 18, 0); } made = true; } }
          if (bd > 95 && !made) { var q = L.armAt(clamp(sb.x, L.ax.x + 60, pv.x - 30)); c0 = V(q.x, q.y + 4, 0); r0 = 12; var zz = q.z - w / 2 + 4; b.cyl(F, K, V(c0.x, c0.y, -zz), V(c0.x, c0.y, zz), r0, 0, 20, 0); }
          sides.forEach(function (s) { b.plate(F, K, hull([[sb.x, sb.y, 14], [c0.x, c0.y, r0 + 5]]), s > 0 ? 16.5 : -22.5, 6, [[sb.x, sb.y, 5.2, 14]], { r: 2 }); if (!forged) b.ringBead(F, K, V(c0.x, c0.y, s * 23.4), Z, r0 + 1.2, 2); });
        } else {
          var K2 = L.link; sides.forEach(function (s) {
            b.plate(F, K, hull([[K2.B.x, K2.B.y, 13], [br.x, br.y, L.bridgeR + 3]]), s > 0 ? 23.4 : -29.4, 6, [[K2.B.x, K2.B.y, 5.2, 14]], { r: 2 });
            b.plate('link', 'alloy', hull([[K2.A.x, K2.A.y, 14], [K2.B.x, K2.B.y, 13], [K2.C.x, K2.C.y, 13]]), s > 0 ? 16.6 : -22.4, 5.8, [[K2.A.x, K2.A.y, 5.2, 14], [K2.B.x, K2.B.y, 5.2, 14], [K2.C.x, K2.C.y, 5.2, 14], [(K2.A.x + K2.B.x + K2.C.x) / 3, (K2.A.y + K2.B.y + K2.C.y) / 3, 8]], { r: 2, bevel: 1.2 });
            var dv = V(K2.F.x - K2.C.x, K2.F.y - K2.C.y, 0), l = dv.length(); dv.normalize(); var n = V(-dv.y, dv.x, 0), pt = function (a, h, r) { return [K2.C.x + dv.x * a + n.x * h, K2.C.y + dv.y * a + n.y * h, r]; };
            b.plate('link', 'alloy', [pt(-13, 13, 13), pt(20, 7, 14), pt(l - 20, 7, 14), pt(l + 14, 14, 13), pt(l + 14, -14, 13), pt(l - 20, -7, 14), pt(20, -7, 14), pt(-13, -13, 13)], s > 0 ? 23.5 : -29.5, 6, [[K2.C.x, K2.C.y, 5.2, 14], [K2.F.x, K2.F.y, 9.6, 16]], { r: 10, bevel: 1.2 });
            [K2.B, K2.C].forEach(function (q) { b.bolt('bare', 'steel', V(q.x, q.y, s * 29.6), V(0, 0, s), 10, s > 0 ? {} : { style: 'nut' }); });
          });
          [K2.B, K2.C].forEach(function (q) { b.cyl('bare', 'steel', V(q.x, q.y, -29), V(q.x, q.y, 29), 5, 0, 12, 0); b.cyl('link', 'alloy', V(q.x, q.y, -16.4), V(q.x, q.y, 16.4), 9, 0, 18); });
        }
      }
      /* chain slider where the top run passes over the arm */
      if (p.slider !== false) { var s9 = L.side, pa = [], i, xa = pv.x - 4, xb = Math.max(L.ax.x + L.sprR + 25, pv.x - 130), q9 = L.armAt((xa + xb) / 2); if (xa - xb > 40 && L.runY(0, q9.x) > q9.y + L.armH(q9.x) / 2 && Math.abs(q9.z - L.chainZ) < w / 2 + 14) { for (i = 0; i <= 10; i++) { var xx = lerp(xa, xb, i / 10), q = L.armAt(xx); pa.push(V(xx, q.y + L.armH(xx) / 2 + 1, s9 * q.z)); } b.sweep('slider', 'rubber', pa, rrect(4, Math.max(10, w - 1), 1.5, 2), { ref: Z }); } }
      /* small clip-on pieces drawn for the arm */
      panels(ctx.geo, 'swingarm').forEach(function (q) { if (/arm.*(side|face)|^(side|face)/i.test(q.name) || cutName.test(q.name) || q === L.axp || p.clips === false) return; var metal = /mount|tower|plate|lug|bracket|gusset/i.test(q.name); var one = q.side || (/RIGHT/.test(q.note || '') ? 1 : /LEFT/.test(q.note || '') ? -1 : 0), z0 = Math.min(Math.abs(q.zInner), Math.abs(q.zOuter)), z1 = Math.max(Math.abs(q.zInner), Math.abs(q.zOuter)); sides.forEach(function (s) { if (one && one !== s) return; b.plate(metal ? F : 'caps', metal ? K : 'plastic', q.sidePts, s > 0 ? z0 : -z1, z1 - z0, metal && !L.noShock && inPoly(q.sidePts, P.shockBottom.x, P.shockBottom.y) ? [[P.shockBottom.x, P.shockBottom.y, 5.2]] : null, { r: 4, bevel: 1.2 }); }); });
      return b.done('swingarm');
    };
  }

  /* ---------- axle plates for a rigid rear end ---------- */
  function axlePlates(ctx, p) {
    var b = new Bld(ctx), L = layoutG(ctx), F = 'block', ap = panels(ctx.geo, 'axleBlocks')[0], ax = L.ax, S = L.S.axleBlock || [30, 30, 8], r = L.rail(ax.x, ax.y) || { x: ax.x, y: ax.y, z: 90 };
    var z0 = ap ? Math.min(Math.abs(ap.zInner), Math.abs(ap.zOuter)) : Math.abs(r.z) - 8, z1 = ap ? Math.max(Math.abs(ap.zInner), Math.abs(ap.zOuter)) : z0 + 6, slot = num(p.slot, 16);
    var poly = ap ? snapPoly(L, ap.sidePts, 26) : hull([[ax.x, ax.y, 30], [r.x, r.y, 12]].concat(L.mir.map(function (t) { var q = near2(t.path, ax.x, ax.y - 60); return q.d < 80 ? [q.x, q.y, 10] : [ax.x, ax.y, 30]; })));
    [1, -1].forEach(function (s) {
      b.plate(F, 'powder', poly, s > 0 ? z0 : -z1, z1 - z0, [{ slot: [ax.x + slot, ax.y, ax.x - slot, ax.y, 8] }], { r: 5 });
      b.plate('bare', 'steel', [[ax.x - S[0] / 2, ax.y - S[1] / 2], [ax.x + S[0] / 2, ax.y - S[1] / 2], [ax.x + S[0] / 2, ax.y + S[1] / 2], [ax.x - S[0] / 2, ax.y + S[1] / 2]], s > 0 ? z1 : -z1 - 4, 4, [[ax.x, ax.y, 7.4, 20]], { r: 3 });
      /* chain adjuster: bolt pushing the block back */
      b.cyl('bare', 'steel', V(ax.x + S[0] / 2 - 1, ax.y, s * (z1 + 5)), V(ax.x + S[0] / 2 + 26, ax.y, s * (z1 + 5)), 3, 0, 12, 0.5);
      b.plate(F, 'powder', [[ax.x + S[0] / 2 + 12, ax.y - 9], [ax.x + S[0] / 2 + 17, ax.y - 9], [ax.x + S[0] / 2 + 17, ax.y + 9], [ax.x + S[0] / 2 + 12, ax.y + 9]], s > 0 ? z1 - 1 : -z1 - 11, 12, null, { r: 1 });
      b.bolt('bare', 'steel', V(ax.x + S[0] / 2 + 26, ax.y, s * (z1 + 5)), V(1, 0, 0), 6, { washer: false });
    });
    plateBeads(b, F, 'powder', L, poly, z1);
    return b.done('axleBlocks');
  }

  /* ---------- chain guard from bodyPanels, either side; without a panel one is laid over the top run ---------- */
  function chainGuardG(ctx, p) {
    var b = new Bld(ctx), L = layout(ctx), F = 'guard', K = 'plastic', ps = panels(ctx.geo, 'chainGuard'), P = L.P, s, z0, z1, poly, holes = [];
    if (L.runs === undefined) { var G = layoutG(ctx); L.runs = G.runs; L.runY = G.runY; L.side = G.side; }
    if (ps.length) {
      var win = ps.filter(function (q) { return /window|slot|hole|cut/i.test(q.name); }), m = ps.filter(function (q) { return win.indexOf(q) < 0; })[0]; s = (m.zInner + m.zOuter) < 0 ? -1 : 1; z0 = Math.min(Math.abs(m.zInner), Math.abs(m.zOuter)); z1 = Math.max(Math.abs(m.zInner), Math.abs(m.zOuter)); poly = m.sidePts;
      win.forEach(function (q) { var cx = 0, cy = 0; q.sidePts.forEach(function (v) { cx += v[0] / q.sidePts.length; cy += v[1] / q.sidePts.length; }); holes.push({ pts: q.sidePts.map(function (v) { return [cx + (v[0] - cx) * 0.96, cy + (v[1] - cy) * 0.94]; }), r: 3 }); });
    } else {
      s = L.side; z0 = L.chainZ + 12; z1 = z0 + 4; var r = L.runs[0], xa = L.ax.x - 20, xb = lerp(r.a.x, r.b.x, 0.62), up = 24, lo = -20; poly = [[xb, L.runY(0, xb) + up], [xa, L.runY(0, Math.max(xa, r.a.x)) + up + 4], [xa - 26, L.runY(0, r.a.x) - 24], [xa + 10, L.runY(0, r.a.x) + lo], [xb, L.runY(0, xb) + lo]];
    }
    var th = Math.min(num(p.th, 4), z1 - z0), env = function (x, hi) { var y = [], i, j; for (i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][0] - x) * (poly[j][0] - x) <= 0 && poly[i][0] !== poly[j][0]) y.push(lerp(poly[i][1], poly[j][1], (x - poly[i][0]) / (poly[j][0] - poly[i][0]))); return hi ? Math.max.apply(null, y) : Math.min.apply(null, y); };
    var xs = poly.map(function (q) { return q[0]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), i, n = num(p.slots, 0);
    for (i = 0; i < n; i++) { var x = lerp(x0, x1, lerp(num(p.slotFrom, 0.2), num(p.slotTo, 0.8), n > 1 ? i / (n - 1) : 0.5)), y = (env(x, 1) + env(x, 0)) / 2, a = num(p.slotLen, 14) / 2; holes.push({ slot: p.slotUp ? [x - a * 0.35, y - a, x + a * 0.35, y + a, 3.5] : [x - a, y - 1, x + a, y + 1, 3.5] }); }
    b.plate(F, K, poly, s > 0 ? z1 - th : -z1, th, holes, { r: num(p.r, 5), bevel: 0.8 });
    /* rolled edge along the top, brackets to the arm, or standoffs to the frame on a rigid bike */
    if (p.lip !== false && z1 - z0 > 5) { var pa = []; for (i = 0; i <= 14; i++) { x = lerp(x0 + 14, x1 - 14, i / 14); pa.push(V(x, env(x, 1) - 1.6, s * (z0 + z1) / 2)); } b.sweep(F, K, pa, rrect(3, z1 - z0, 1.2, 2), { ref: Z }); }
    [0.3, 0.74].forEach(function (u) {
      var x = lerp(x0, x1, u), yb = env(x, 0), yt = env(x, 1), D = V(0, 0, s), zi = z1 - th;
      if (L.arm && x > L.ax.x + 20 && x < L.P.swingPivot.x - 20) {
        var q = L.armAt(x), ya = q.y + L.armH(x) / 2; if (yb < ya + 4 && yb > ya - 200 && yt > ya) yb = ya + 4; var y9 = clamp(yb + 14, yb, yt - 7); if (yt < ya) return;
        if (L.chainGap && L.chainZ > Math.min(q.z, zi) - 9 && L.chainZ < Math.max(q.z, zi) + 9) { var xt, okx = null; for (xt = x0 + 14; xt < x1 - 14; xt += 6) { var qa = L.armAt(xt), yq = qa.y + L.armH(xt) / 2; if (xt < L.P.swingPivot.x - 25 && xt > L.ax.x + 20 && L.chainGap(xt, yq + 2) > 13 && env(xt, 1) > yq && (okx === null || Math.abs(xt - x) < Math.abs(okx - x))) okx = xt; } if (okx === null) return; x = okx; q = L.armAt(x); ya = q.y + L.armH(x) / 2; yb = env(x, 0); yt = env(x, 1); if (yb < ya + 4) yb = ya + 4; y9 = clamp(yb + 14, yb, yt - 7); }
        b.plate('bracket', 'powder', [[x - 9, ya - 2], [x + 9, ya - 2], [x + 8, y9 + 9], [x - 8, y9 + 9]], s > 0 ? zi - 3 : -zi, 3, null, { r: 3 });
        var za = Math.min(q.z, zi), zb = Math.max(q.z + 4, zi), m2 = new T.Matrix4().makeRotationX(Math.PI / 2); m2.setPosition(0, ya + 1.2, 0); b.plate('bracket', 'powder', [[x - 9, s * (za - 5)], [x + 9, s * (za - 5)], [x + 9, s * zb], [x - 9, s * zb]], -1.5, 3, null, { r: 2, m: m2 });
        b.bolt('bare', 'steel', V(x, y9, s * z1), D, 5, { style: 'button', washer: false });
      } else if (L.generic) {
        var best = null, k; for (k = 0; k <= 24; k++) { var xx = lerp(x0 + 6, x1 - 6, k / 24), hi = env(xx, 1) - 7, lo2 = env(xx, 0) + 7; L.mir.forEach(function (t) { var q2 = near2(t.path, xx, lo2), yy = clamp(q2.y, lo2, hi), d = Math.hypot(q2.x - xx, q2.y - yy) + Math.abs(xx - x) * 0.4; if (!best || d < best.d) best = { d: d, x: xx, y: yy, q: q2, t: t }; }); }
        if (!best) return; var zt = Math.abs(best.q.z); b.plate('bracket', 'powder', hull([[best.x, best.y, 8], [best.q.x, best.q.y, 8]]), s > 0 ? Math.min(zt, zi - 4) : -Math.min(zt, zi - 4) - 4, 4, null, { r: 2 }); b.cyl('bracket', 'powder', V(best.x, best.y, s * Math.min(zt, zi - 4)), V(best.x, best.y, s * zi), 6, 0, 14); b.bolt('bare', 'steel', V(best.x, best.y, s * z1), D, 5, { style: 'flange', washer: false });
      }
    });
    return b.done('chainGuard');
  }

  /* bolts for a generic chassis */
  function fastenersG(ctx, p, L) {
    var b = new Bld(ctx), P = L.P, zn = p.zone || 'bolts', has = function (s) { return !lacks(ctx.geo, s) && (!ctx.partParams || !ctx.partParams(s).none); }, o = { style: p.head || 'hex', drill: p.drill, wz: 'washer' }, N = { style: 'nut', wz: 'washer' };
    var thru = function (x, y, z, d) { b.bolt(zn, 'steel', V(x, y, z), Z, d, o); b.bolt(zn, 'steel', V(x, y, -z), V(0, 0, -1), d, N); b.cyl(zn, 'steel', V(x, y, -z), V(x, y, z), d / 2, 0, 12, 0); };
    if (!L.rigid) thru(P.swingPivot.x, P.swingPivot.y, Math.max(L.zpiv, L.arm[0].z + L.armW / 2 + 2) + 0.1, 14);
    if (!L.noShock) { thru(P.shockTop.x, P.shockTop.y, 22.6, 10); thru(P.shockBottom.x, P.shockBottom.y, 22.6, 10); }
    [1, -1].forEach(function (s) {
      var D = V(0, 0, s);
      L.motorTabs.forEach(function (m) { b.bolt(zn, 'steel', V(m.x, m.y, s * (m.z + 1.1)), D, 8, o); });
      if (has('subframe')) L.subBolts.forEach(function (q) { b.bolt(zn, 'steel', V(q.x, q.y, s * q.zo), D, 8, o); b.bolt(zn, 'steel', V(q.x, q.y, s * (q.zi - 6.6)), V(0, 0, -s), 8, N); });
      if (has('pegs')) L.pegBolts.forEach(function (q) { b.bolt(zn, 'steel', V(q[0], q[1], s * (L.zp + 6)), D, 7, o); });
    });
    if (has('kickstand') && L.kick) b.bolt(zn, 'steel', V(L.kick.x, L.kick.y, L.ks * (L.kz + 9.5)), V(0, 0, L.ks), 10, o);
    return b.done('fasteners');
  }

  /* ---------- side stand on either side, up or down, from kickstandPivot and kickstandFoot ---------- */
  function kickstandG(ctx, p) {
    var b = new Bld(ctx), L = layout(ctx), P = L.P, F = 'stand', K = 'powder', k = L.kick || V(L.P.swingPivot.x - 15, L.P.swingPivot.y - 70, -90), s = k.z < 0 ? -1 : 1, z0 = (L.generic ? L.kz : L.zp), dia = p.dia || 17, f = P.kickstandFoot || V(k.x + 12, 60, k.z * 2.2), sz = function (z) { return s * z; };
    var A = V(k.x, k.y, sz(z0 + 5)), len = Math.max(60, Math.hypot(f.x - k.x, f.y - k.y, Math.max(0, Math.abs(f.z) - z0))), isUp = Math.abs(f.x - k.x) > (k.y - f.y) * 1.2, up = p.folded === undefined ? isUp : !!p.folded, foot;
    if (up === isUp) foot = V(f.x, f.y, sz(Math.max(Math.abs(f.z), z0 + 8)));
    else if (up) foot = V(k.x - len * 0.985, k.y - len * 0.05, sz(z0 + 21));
    else { var dy = Math.min(len * 0.9, k.y - 28), dz = Math.sqrt(Math.max(400, len * len - dy * dy - 100)); foot = V(k.x + 10, k.y - dy, sz(Math.min(z0 + dz, z0 + dy * 0.75))); }
    var flat = V(foot.x - k.x, foot.y - k.y, 0).normalize(), n2 = V(-flat.y, flat.x, 0), pt = function (a, h) { return [k.x + flat.x * a + n2.x * h, k.y + flat.y * a + n2.y * h]; };
    if (L.kickArm) { var ka = L.kickArm; b.plate(F, K, hull([[k.x, k.y, 14], [ka.x + ka.t.x * 16, ka.y + ka.t.y * 16, 9], [ka.x - ka.t.x * 16, ka.y - ka.t.y * 16, 9]]), s > 0 ? z0 - 7 : -z0, 7, [[k.x, k.y, 5.3]], { r: 2 }); }
    b.plate(F, K, [pt(-14, -14), pt(8, -14), pt(30, -8), pt(30, 8), pt(8, 14), pt(-14, 14)], s > 0 ? z0 + 0.5 : -z0 - 9.5, 9, [[k.x, k.y, 5.3]], { r: 11, bevel: 1.2 });
    var s0 = V(pt(24, 0)[0], pt(24, 0)[1], sz(z0 + 5)), bend = s0.clone().addScaledVector(flat, 12).add(V(0, 0, sz(up ? 3 : 5))), leg = fillet([s0, bend, foot], 30, 6), dir = foot.clone().sub(bend).normalize();
    b.tube(F, K, leg, dia, { seg: 16 }); b.ringBead(F, K, V(pt(30.5, 0)[0], pt(30.5, 0)[1], sz(z0 + 6)), bend.clone().sub(s0), dia / 2 + 0.9, 1.8);
    /* foot pad: flat on the ground when down, end-on when up */
    var N, X, Y, m, fw = p.foot || 24; if (up) { N = dir.clone(); X = V(0, 0, 1); X.addScaledVector(N, -X.dot(N)).normalize(); } else { N = V(0, 1, foot.y > 8 ? clamp(foot.y / Math.abs(foot.z), 0, 0.5) * -s : 0).normalize(); X = V(1, 0, 0); }
    Y = new T.Vector3().crossVectors(N, X).normalize(); m = new T.Matrix4().makeBasis(X, Y, N); m.setPosition(foot.x, foot.y, foot.z);
    var fh = up ? Math.min(fw, 15) : fw; b.plate(F, K, [[-fh, -14], [fh, -14], [fh, 12], [-fh, 12]], -3, 6, null, { r: 9, m: m }); b.ringBead(F, K, foot.clone().addScaledVector(dir, -5), dir, dia / 2 + 0.9, 1.9);
    /* return spring: pin on the tongue's far side to a pin on the leg */
    var sideV = n2.clone(); if (up ? sideV.y < 0 : sideV.x < 0) sideV.negate(); var on = nearest(leg, V(pt(70, 0)[0], pt(70, 0)[1], leg[2].z)), a1 = on.clone().addScaledVector(sideV, dia / 2 + 3), q0 = V(k.x, k.y, 0).addScaledVector(flat, -8).addScaledVector(sideV, 20).setZ(sz(z0 + 13)), sv = a1.clone().sub(q0).normalize(), L0 = q0.distanceTo(a1);
    var root = L.rail ? L.rail(q0.x, q0.y) : null;
    b.plate('bare', 'steel', hull([[k.x, k.y, 9], [q0.x, q0.y, 6]]), s > 0 ? z0 + 9.6 : -z0 - 12.6, 3, null, { r: 1 });
    b.cyl('bare', 'steel', q0.clone().setZ(sz(z0 + 10)), q0.clone().setZ(sz(z0 + 16)), 3, 0, 12);
    b.cyl('bare', 'steel', on, on.clone().addScaledVector(sideV, dia / 2 + 7), 3, 0, 12);
    b.spring('spring', 'steel', q0.clone().addScaledVector(sv, 7), a1.clone().addScaledVector(sv, -7), 4.6, 1.5, Math.max(8, Math.round(L0 / 2.8)), { seg: 8, sides: 4, closed: false });
    [[q0, 1], [a1, -1]].forEach(function (q) { b.sweep('bare', 'steel', [q[0].clone(), q[0].clone().addScaledVector(sv, 8 * q[1])], round(1.1, 6), {}); });
    return b.done('kickstand');
  }
  /* one bad number must not take the whole bike down: report it and leave that part out */
  var add0 = BP.add, REGF = { add: function (slot, fam, fn) { return add0.call(BP, slot, fam, function (ctx, p) { try { return fn(ctx, p || {}); } catch (e) { if (window.console) console.error('frame.js ' + slot + '/' + fam + ': ' + (e && e.stack || e)); var g = new T.Group(); g.name = slot; g.userData.error = String(e); return g; } }); } };
  REGF.add('frame', 'cradle', frame);
  REGF.add('frame', 'tubes', frameG('tubes')); REGF.add('frame', 'perimeter', frameG('perimeter')); REGF.add('frame', 'trellis', frameG('trellis'));
  REGF.add('subframe', 'loop', subframe); REGF.add('subframe', 'tubes', subframeG);
  REGF.add('swingarm', 'box', swingarm); REGF.add('swingarm', 'armBox', swingarmG('box')); REGF.add('swingarm', 'armForged', swingarmG('forged')); REGF.add('swingarm', 'armTube', swingarmG('tube'));
  REGF.add('shock', 'coilover', shock);
  REGF.add('skidPlate', 'guard', skidGuard); REGF.add('skidPlate', 'alloy', skidAlloy);
  REGF.add('pegs', 'fold', pegs);
  REGF.add('kickstand', 'side', kickstand);
  REGF.add('chainGuard', 'plate', chainGuard); REGF.add('chainGuard', 'panel', chainGuardG);
  REGF.add('axleBlocks', 'blocks', axleBlocks); REGF.add('axleBlocks', 'plates', axlePlates);
  REGF.add('fasteners', 'set', fasteners);
  if (BP.deps) { BP.deps.fasteners = ['subframe', 'pegs', 'kickstand', 'skidPlate']; BP.deps.axleBlocks = ['swingarm']; BP.deps.swingarm = ['rearSprocket', 'driveSprocket']; }
  window.BikeFrame = { layout: layout };

})();
