/* Seat builder 3D engine. Plain script: needs global THREE (r128) and THREE.OrbitControls.
 * window.SeatEngine.create(container, cfg, opts) -> viewer      (see CONTRACT.md)
 * window.SeatEngine.buildSeatGroup(cfg) -> THREE.Group          (seat alone, mm, nose at origin, x back, y up)
 * All shapes, patterns and textures are generated here. Sizes in mm, from spec.json (photo estimates). */
(function (global) {
  'use strict';

  // ------------------------------------------------------------------ settings
  var DEFAULTS = {
    top: '#1B1C1E', sides: '#1B1C1E', ribs: '#B9BDC1', thread: '#B9BDC1', body: '#2A2C30',
    shoulders: '#12A89D', lane: false,
    ribType: 'fin', ribShape: 'straight', ribCount: 6, ribSpacing: 50, ribStart: 165,
    ribHeight: 6, ribWidth: 3, ribAngle: 25,
    finish: 'gripper', print: 'none', printInk: '#5B4630',
    step: 0, text: '', textColor: '#F2F2F0'
  };
  var COLOR_KEYS = ['top', 'sides', 'ribs', 'thread', 'body', 'shoulders', 'printInk', 'textColor'];
  var ENUMS = {
    ribType: ['fin', 'strip', 'cord', 'none'], ribShape: ['straight', 'slant', 'v', 'wave'],
    finish: ['gripper', 'smooth', 'carbon', 'suede'],
    print: ['none', 'contour', 'camo', 'stripes', 'checker', 'hex']
  };
  var RANGES = {
    ribCount: [0, 14], ribSpacing: [25, 60], ribStart: [60, 300], ribHeight: [2, 10],
    ribWidth: [3, 24], ribAngle: [0, 45], step: [0, 45]
  };
  var STATIONS = [ // x, top, drop, width
    [0, 19, 8, 105], [25, 17, 18, 115], [50, 12, 24, 125], [100, 7, 39, 133], [150, 3, 54, 137],
    [200, 2, 72, 140], [235, 0, 82, 142], [300, 2, 68, 140], [350, 2, 55, 140], [400, 6, 44, 135],
    [450, 9, 34, 135], [500, 13, 25, 135], [550, 19, 18, 135], [578, 20, 10, 135]
  ];
  var LEN = 578, STEP_X = 420, STEP_TAN = Math.tan(50 * Math.PI / 180);
  var R = 12, CROWN = 4.6, FLARE = 14, LANE = 40, END_X = 540;
  var LAP = 26;                       // nearest a rib may come to the nose edge
  var PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function now() { return (global.performance || Date).now(); }

  function normalise(base, part) {
    var c = {}, k;
    for (k in DEFAULTS) c[k] = base && base[k] !== undefined ? base[k] : DEFAULTS[k];
    if (!part) return c;
    COLOR_KEYS.forEach(function (k) {
      var v = part[k];
      if (typeof v === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim())) c[k] = v.trim();
    });
    for (k in ENUMS) if (ENUMS[k].indexOf(part[k]) >= 0) c[k] = part[k];
    for (k in RANGES) {
      if (part[k] === undefined || part[k] === null || part[k] === '') continue;
      var n = Number(part[k]);
      if (isFinite(n)) c[k] = clamp(n, RANGES[k][0], RANGES[k][1]);
    }
    c.ribCount = Math.round(c.ribCount);
    if (part.lane !== undefined) c.lane = !!part.lane;
    if (part.text !== undefined && part.text !== null) c.text = Array.from(String(part.text)).slice(0, 12).join('');
    return c;
  }

  // ------------------------------------------------------------------ rib layout (no THREE needed)
  var WAVE_AMP = 7;
  function ribPlan(c) {
    var out = { ribs: [], warnings: [], width: c.ribWidth, back: 0 };
    var end = c.lane ? LANE - 1 : 70, a = c.ribAngle * PI / 180, tan = Math.tan(a);
    var angled = c.ribShape === 'slant' || c.ribShape === 'v';
    var sec = angled ? 1 / cos(a) : c.ribShape === 'wave' ? 1.2 : 1;
    if (c.ribType === 'none' || c.ribCount < 1) return out;
    var most = c.ribSpacing - (c.ribType === 'strip' ? 4 : 6);
    if (c.ribWidth * sec > most) {
      out.width = max(3, most / sec);
      out.warnings.push('Ribs this wide would touch, so they are drawn ' + Math.round(out.width) + ' mm wide. Use more spacing or narrower ribs.');
    }
    var fwd = c.ribShape === 'slant' ? tan * end : c.ribShape === 'wave' ? WAVE_AMP : 0;
    var back = angled ? tan * end : c.ribShape === 'wave' ? WAVE_AMP : 0;
    var limit = c.step > 0 ? STEP_X - 8 : END_X, half = out.width * sec / 2, late = 0, early = 0;
    for (var i = 0; i < c.ribCount; i++) {
      var x = c.ribStart + i * c.ribSpacing;
      if (x + back + (c.step > 0 ? half : 0) > limit) late++;
      else if (x - fwd - half < LAP) early++;
      else out.ribs.push(x);
    }
    function n(k) { return k === 1 ? '1 rib is' : k + ' ribs are'; }
    if (late) out.warnings.push(n(late) + ' left off because ' + (late === 1 ? 'it' : 'they') + ' would run ' +
      (c.step > 0 ? 'into the rear step.' : 'past the back of the seat.'));
    if (early) out.warnings.push(n(early) + ' left off because ' + (early === 1 ? 'it' : 'they') + ' would run off the nose. Start the ribs further back or use less angle.');
    out.back = back + half;
    return out;
  }
  function textBox(c, plan) {      // where the lettering goes, or null
    if (!c.text.trim()) return null;
    var x0, x1 = 556;
    if (c.step > 0) x0 = STEP_X + c.step / STEP_TAN + 14;
    else x0 = max(436, plan.ribs.length ? plan.ribs[plan.ribs.length - 1] + plan.back + 12 : 0);
    return x1 - x0 < 13 ? null : { x0: x0, x1: x1 };
  }
  function fits(cfg, base) {
    var c = normalise(base, cfg), p = ribPlan(c), w = p.warnings.slice();
    if (c.text.trim() && !textBox(c, p)) w.push('There is no room for the text behind the last rib. Use fewer ribs or less spacing.');
    return { ribsShown: p.ribs.length, lastRib: p.ribs.length ? Math.round(p.ribs[p.ribs.length - 1]) : 0, warnings: w };
  }

  // ------------------------------------------------------------------ lines along the seat (1 mm tables)
  var X0 = -30, XN = 641;           // table covers x = -30 .. 610
  function pchip(col) {
    var n = STATIONS.length, x = [], y = [], d = [], m = [], i, t = new Float64Array(XN);
    for (i = 0; i < n; i++) { x.push(STATIONS[i][0]); y.push(STATIONS[i][col]); }
    for (i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    for (var k = 0; k < XN; k++) {
      var X = k + X0;
      if (X <= 0) { t[k] = y[0] + m[0] * X * 0.4; continue; }
      if (X >= LEN) { t[k] = y[n - 1] + m[n - 1] * (X - LEN) * 0.4; continue; }
      i = 0; while (X > x[i + 1]) i++;
      var h = x[i + 1] - x[i], s = (X - x[i]) / h, s2 = s * s, s3 = s2 * s;
      t[k] = y[i] * (2 * s3 - 3 * s2 + 1) + h * m[i] * (s3 - 2 * s2 + s) + y[i + 1] * (3 * s2 - 2 * s3) + h * m[i + 1] * (s3 - s2);
    }
    return t;
  }
  function blur(t, sig) {
    var r = Math.ceil(sig * 3), k = [], sum = 0, i, j, o = new Float64Array(t.length);
    for (i = -r; i <= r; i++) { k.push(Math.exp(-i * i / (2 * sig * sig))); sum += k[i + r]; }
    for (i = 0; i < t.length; i++) { var a = 0; for (j = -r; j <= r; j++) a += k[j + r] * t[clamp(i + j, 0, t.length - 1)]; o[i] = a / sum; }
    return o;
  }
  function at(t, x) { x = clamp(x - X0, 0, XN - 1.001); var i = x | 0; return t[i] + (t[i + 1] - t[i]) * (x - i); }

  var base = null;   // shape data that never changes
  function getBase() {
    if (base) return base;
    var T0 = blur(pchip(1), 11), drop = blur(pchip(2), 7), W = blur(pchip(3), 12), low = new Float64Array(XN), flare = new Float64Array(XN), hw = new Float64Array(XN), i, k;
    for (i = 0; i < XN; i++) {
      hw[i] = W[i] / 2;
      var d = drop[i], e = 21;                       // the ends keep a little edge to sew and staple
      d = d > e + 8 ? d : e + (d - e > -8 ? (d - e + 8) * (d - e + 8) / 32 : 0);
      low[i] = T0[i] - d;
      flare[i] = FLARE * Math.pow(clamp(d / 82, 0, 1), 1.15);
    }
    // plan outline: blunt nose and tail with rounded corners
    var fine = [], rn = 36, rt = 31, pn = 2.5, pt = 2.7, x, a, g;
    for (i = 0; i <= 260; i++) { a = i / 260 * PI / 2; x = rn * (1 - Math.pow(cos(a), 2 / pn)); g = Math.pow(sin(a), 2 / pn); fine.push([x, at(hw, x) * g]); }
    for (x = rn + 1; x < LEN - rt; x += 1) fine.push([x, at(hw, x)]);
    for (i = 260; i >= 0; i--) { a = i / 260 * PI / 2; x = LEN - rt * (1 - Math.pow(cos(a), 2 / pt)); g = Math.pow(sin(a), 2 / pt); fine.push([x, at(hw, x) * g]); }
    var s = [0];
    for (i = 1; i < fine.length; i++) s.push(s[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
    var pts = [], total = s[s.length - 1], p = 0; k = 0;
    function P(d) { while (k < s.length - 2 && s[k + 1] < d) k++; var f = clamp((d - s[k]) / ((s[k + 1] - s[k]) || 1), 0, 1); return [mix(fine[k][0], fine[k + 1][0], f), mix(fine[k][1], fine[k + 1][1], f), d]; }
    while (p < total) { var q = P(p); pts.push(q); p += (q[0] < 58 || q[0] > 526) ? 2.3 : (q[0] > 408 && q[0] < 480) ? 2.6 : 5.2; }
    if (total - pts[pts.length - 1][2] < 1) pts.pop();
    pts.push(P(total));
    var ring = pts.slice(); // +z side nose to tail, then mirrored back
    for (i = pts.length - 2; i > 0; i--) ring.push([pts[i][0], -pts[i][1], 2 * total - pts[i][2]]);
    var n = ring.length, C = { n: n, half: pts.length, per: 2 * total };
    ['Px', 'Pz', 'nx', 'nz', 'Ax', 'Az', 'r', 's', 'low', 'flare', 'corner', 'sp'].forEach(function (k) { C[k] = new Float64Array(n); });
    for (i = 0; i < n; i++) {
      var A = ring[(i + n - 1) % n], B = ring[(i + 1) % n], tx = B[0] - A[0], tz = B[1] - A[1], l = Math.hypot(tx, tz);
      C.Px[i] = ring[i][0]; C.Pz[i] = ring[i][1]; C.s[i] = ring[i][2];
      C.nx[i] = -tz / l; C.nz[i] = tx / l;
    }
    for (k = 0; k < 2; k++) { // soften the corner normals
      var ox = C.nx.slice(), oz = C.nz.slice();
      for (i = 0; i < n; i++) {
        var u = (i + n - 1) % n, v = (i + 1) % n, X = ox[u] + 2 * ox[i] + ox[v], Z = oz[u] + 2 * oz[i] + oz[v], L = Math.hypot(X, Z);
        C.nx[i] = X / L; C.nz[i] = Z / L;
      }
    }
    for (i = 0; i < n; i++) {
      C.low[i] = at(low, C.Px[i]); C.flare[i] = at(flare, C.Px[i]);
      C.r[i] = min(R, 0.5 * (at(T0, C.Px[i]) - CROWN - C.low[i]));
      var inset = C.r[i] * 0.87;
      C.Ax[i] = C.Px[i] - C.nx[i] * inset; C.Az[i] = C.Pz[i] - C.nz[i] * inset;
      C.corner[i] = smooth((Math.acos(clamp(abs(C.nz[i]), 0, 1)) * 180 / PI - 14) / 44);
      C.sp[i] = clamp(C.Ax[i], 48, LEN - 48);
    }
    for (k = 0; k < 14; k++) { var oc = C.corner.slice(); for (i = 0; i < n; i++) if (C.Px[i] < 70 || C.Px[i] > LEN - 66) C.corner[i] = (oc[(i + n - 1) % n] + 2 * oc[i] + oc[(i + 1) % n]) / 4; }
    // for each x: fractional column on the +z and -z side
    var col = [new Float64Array(XN), new Float64Array(XN)];
    for (var side = 0; side < 2; side++) {
      var j = 1;
      for (i = 0; i < XN; i++) {
        x = i + X0;
        while (j < C.half - 2 && C.Ax[j] < x) j++;
        var f = clamp((x - C.Ax[j - 1]) / ((C.Ax[j] - C.Ax[j - 1]) || 1), 0, 1), id = j - 1 + f;
        col[side][i] = side ? n - id : id;
      }
    }
    base = { T0: T0, low: low, flare: flare, hw: hw, C: C, col: col };
    return base;
  }

  // ------------------------------------------------------------------ the padded surface for one step height
  function Surface(step) {
    var B = getBase(), C = B.C, n = C.n, i, T = B.T0;
    if (step > 0) {
      var f = new Float64Array(XN), run = step / STEP_TAN;
      for (i = 0; i < XN; i++) f[i] = step * clamp((i + X0 - STEP_X) / run, 0, 1);
      f = blur(f, 3.6); T = new Float64Array(XN);
      for (i = 0; i < XN; i++) T[i] = B.T0[i] + f[i];
    }
    this.step = step; this.T = T; this.B = B; this.C = C;
    var self = this;
    ['yA', 't0', 't1', 'o1', 'y1', 'o2', 'y2', 'L1', 'L2', 'L3', 'bul', 'qs'].forEach(function (k) { self[k] = new Float64Array(n); });
    for (i = 0; i < n; i++) {
      var ax = C.Ax[i], az = C.Az[i], nx = C.nx[i], nz = C.nz[i], r = C.r[i], y = this.H(ax, az), e = 1.5;
      var g = (this.H(ax + nx * e, az + nz * e) - this.H(ax - nx * e, az - nz * e)) / (2 * e);
      var t0 = clamp(Math.atan(-g), -0.25, 0.5), t1 = 1.4, tr = 3.4, o1, y1, o2 = r * 0.87 + C.flare[i], y2;
      for (var k = 0; k < 5; k++) {
        o1 = r * (sin(t1) - sin(t0)); y1 = y - r * (cos(t0) - cos(t1)); y2 = C.low[i] + tr * (1 + cos(t1));
        t1 = clamp(Math.atan2(max(y1 - y2, 0.5), o2 - o1), 0.9, 1.75);
      }
      this.yA[i] = y; this.t0[i] = t0; this.t1[i] = t1; this.o1[i] = o1; this.y1[i] = y1; this.o2[i] = o2; this.y2[i] = y2;
      this.L1[i] = r * (t1 - t0); this.L2[i] = max(0.5, Math.hypot(o2 - o1, y1 - y2)); this.L3[i] = tr * (PI - t1) + 8;
      this.bul[i] = 2.6 * min(1, this.L2[i] / 60) + 0.35 * sin(C.s[i] * 0.045) * min(1, this.L2[i] / 40);
      var tot = this.L1[i] + this.L2[i] + this.L3[i];
      this.qs[i] = this.shift(i, 0, mix(0.55 * this.L1[i], tot, C.corner[i]));
    }
  }
  var SP = Surface.prototype;
  SP.H = function (x, z) {
    var q = abs(z) / at(this.B.hw, x);
    return at(this.T, x) - CROWN * Math.pow(q, 2.3) + 0.22 * sin(x * 0.043 + 1) * cos(z * 0.055 + 0.4) + 0.12 * sin(x * 0.091 + z * 0.06);
  };
  SP.gradN = function (x, z, o, k) {
    var e = 1.4, gx = (this.H(x + e, z) - this.H(x - e, z)) / (2 * e), gz = (this.H(x, z + e) - this.H(x, z - e)) / (2 * e), l = Math.sqrt(1 + gx * gx + gz * gz);
    o[k] = -gx / l; o[k + 1] = 1 / l; o[k + 2] = -gz / l;
  };
  SP.toL = function (i, q) { return q <= 1 ? q * this.L1[i] : q <= 2 ? this.L1[i] + (q - 1) * this.L2[i] : this.L1[i] + this.L2[i] + (q - 2) * this.L3[i]; };
  SP.shift = function (i, q, d) {     // move d mm along the skirt from q
    var l = this.toL(i, q) + d, a = this.L1[i], b = this.L2[i], c = this.L3[i];
    return l <= 0 ? 0 : l <= a ? l / a : l <= a + b ? 1 + (l - a) / b : min(3, 2 + (l - a - b) / c);
  };
  SP.ev = function (i, q, o, k) {     // point on the edge skirt: q 0..1 shoulder, 1..2 side, 2..3 tuck under
    var C = this.C, r = C.r[i], t0 = this.t0[i], t1 = this.t1[i], th, d, y, f, tr = 3.4;
    if (q <= 1) { th = t0 + (t1 - t0) * q; d = r * (sin(th) - sin(t0)); y = this.yA[i] - r * (cos(t0) - cos(th)); }
    else if (q <= 2) {
      f = q - 1; var b = sin(PI * f); b = b * b * this.bul[i];
      d = mix(this.o1[i], this.o2[i], f) + b * sin(t1); y = mix(this.y1[i], this.y2[i], f) + b * cos(t1);
    } else {
      f = (q - 2) / 0.6; th = t1 + (PI - t1) * min(1, f);
      d = this.o2[i] + tr * (sin(th) - sin(t1)); y = this.y2[i] - tr * (cos(t1) - cos(th));
      if (f > 1) d -= 8 * (f - 1) / 0.6667;
    }
    o[k] = C.Ax[i] + C.nx[i] * d; o[k + 1] = y; o[k + 2] = C.Az[i] + C.nz[i] * d;
  };
  var ta = [0, 0, 0], tb = [0, 0, 0], tc = [0, 0, 0], td = [0, 0, 0];
  SP.evN = function (i, q, o, k) {    // outward normal there
    var n = this.C.n, e = 0.03, q0 = max(0, q - e), q1 = min(3, q + e);
    this.ev(i, q0, ta, 0); this.ev(i, q1, tb, 0); this.ev((i + n - 1) % n, q, tc, 0); this.ev((i + 1) % n, q, td, 0);
    var ax = tb[0] - ta[0], ay = tb[1] - ta[1], az = tb[2] - ta[2], bx = td[0] - tc[0], by = td[1] - tc[1], bz = td[2] - tc[2];
    var x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.sqrt(x * x + y * y + z * z) || 1;
    o[k] = x / l; o[k + 1] = y / l; o[k + 2] = z / l;
  };
  var ep = [0, 0, 0], eq = [0, 0, 0];
  SP.za = function (x, side) { var c = at(this.B.col[side], x), n = this.C.n, i = Math.floor(c), f = c - i; return abs(mix(this.C.Az[i % n], this.C.Az[(i + 1) % n], f)); };
  SP.vEnd = function (x, side) {      // distance over the top from the centre line to the side seam
    var n = this.C.n, i = Math.round(at(this.B.col[side], x)) % n;
    return this.za(x, side) + min(this.qs[i], 1) * this.L1[i];
  };
  SP.S = function (x, v, p, m) {      // surface point and normal at x, v mm across the cover from the centre
    var side = v < 0 ? 1 : 0, av = abs(v), za = this.za(x, side), j;
    if (av <= za) { p[0] = x; p[1] = this.H(x, v); p[2] = v; this.gradN(x, v, m, 0); return; }
    var n = this.C.n, c = at(this.B.col[side], x), i = Math.floor(c), f = c - i, a = i % n, b = (i + 1) % n, q = (av - za) / this.L1[a];
    this.ev(a, q, ep, 0); this.ev(b, q, eq, 0); for (j = 0; j < 3; j++) p[j] = mix(ep[j], eq[j], f);
    this.evN(a, q, ep, 0); this.evN(b, q, eq, 0); for (j = 0; j < 3; j++) m[j] = mix(ep[j], eq[j], f);
  };

  // ------------------------------------------------------------------ cover panels
  var NEAR = [0.35, 0.8, 1.4, 2.2, 3.2, 4.8];
  function groove(d) { return -1.25 * Math.exp(-d * d / 1.9) + 0.45 * Math.exp(-(d - 5) * (d - 5) / 9); }
  function grooveD(d) { return 1.25 * 2 * d / 1.9 * Math.exp(-d * d / 1.9) - 0.45 * 2 * (d - 5) / 9 * Math.exp(-(d - 5) * (d - 5) / 9); }

  function gridGeo(rows, n, wrap, fill, flip) {
    var N = rows * n, g = { pos: new Float32Array(N * 3), nor: new Float32Array(N * 3), uv: new Float32Array(N * 2), col: new Float32Array(N * 3), idx: [] };
    fill(g);
    var P = g.pos, nn = wrap ? n : n - 1;
    function tri(a, b, c) {
      a *= 3; b *= 3; c *= 3;
      var ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      var x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      if (x * x + y * y + z * z > 1e-9) g.idx.push(a / 3, b / 3, c / 3);
    }
    for (var i = 0; i < nn; i++) {
      var i2 = (i + 1) % n;
      for (var j = 0; j < rows - 1; j++) {
        var a = i * rows + j, b = a + 1, c = i2 * rows + j, d = c + 1;
        if (flip) { tri(a, c, b); tri(b, c, d); } else { tri(a, b, c); tri(b, d, c); }
      }
    }
    return g;
  }
  function buf(g, idx) {
    var b = new THREE.BufferGeometry();
    b.setAttribute('position', new THREE.BufferAttribute(g.pos, 3));
    b.setAttribute('normal', new THREE.BufferAttribute(g.nor, 3));
    b.setAttribute('uv', new THREE.BufferAttribute(g.uv, 2));
    b.setAttribute('color', new THREE.BufferAttribute(g.col, 3));
    idx = idx || g.idx;
    b.setIndex(new THREE.BufferAttribute(g.pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
    b.boundingSphere = new THREE.Sphere(new THREE.Vector3(LEN / 2, 0, 0), 420);
    return b;
  }

  var INNER = 10, TQ = [0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1, 1.25, 1.5, 1.75, 2, 2.2, 2.4, 2.6];
  var SQ = [0.7, 0.85, 1, 1.12, 1.25, 1.4, 1.6, 1.75, 1.88, 2, 2.15, 2.3, 2.45, 2.6, 3];
  function edgeVertex(S, i, q, d, g, v, planar) {   // d = mm from the seam, positive both ways
    var P = g.pos, N = g.nor, k = v * 3, C = S.C;
    S.ev(i, q, P, k); S.evN(i, q, N, k);
    var l = S.toL(i, q), sh = 1;
    if (d < 14) {
      var h = groove(d), s = grooveD(d) * (planar ? 1 : -1);   // tilt the normal across the seam
      var tx = tb[0] - ta[0], ty = tb[1] - ta[1], tz = tb[2] - ta[2], tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
      var nx = N[k], ny = N[k + 1], nz = N[k + 2];
      P[k] += nx * h; P[k + 1] += ny * h; P[k + 2] += nz * h;
      nx += tx / tl * s; ny += ty / tl * s; nz += tz / tl * s;
      var L = Math.sqrt(nx * nx + ny * ny + nz * nz); N[k] = nx / L; N[k + 1] = ny / L; N[k + 2] = nz / L;
      sh = 1 - 0.75 * Math.exp(-d * d / 0.7);
    }
    if (q > 2) sh *= mix(1, 0.35, min(1, (q - 2) * 2));
    g.col[k] = g.col[k + 1] = g.col[k + 2] = sh;
    if (planar) { g.uv[v * 2] = C.Ax[i] + C.nx[i] * l; g.uv[v * 2 + 1] = C.Az[i] + C.nz[i] * l; }
    else { g.uv[v * 2] = C.s[i]; g.uv[v * 2 + 1] = l; }
  }
  function buildCover(S, lane) {
    var C = S.C, n = C.n, rowsT = INNER + TQ.length + NEAR.length + 1;
    var top = gridGeo(rowsT, n, true, function (g) {
      for (var i = 0; i < n; i++) {
        var v = i * rowsT, j, q, near0 = S.shift(i, S.qs[i], -7), Lq = S.toL(i, S.qs[i]);
        for (j = 0; j < INNER; j++, v++) {
          var t = j / (INNER - 1), x = mix(C.sp[i], C.Ax[i], t), z = C.Az[i] * t, k = v * 3;
          g.pos[k] = x; g.pos[k + 1] = S.H(x, z); g.pos[k + 2] = z; S.gradN(x, z, g.nor, k);
          g.uv[v * 2] = x; g.uv[v * 2 + 1] = z; shade(g, k, 1);
        }
        for (j = 0; j < TQ.length; j++, v++) { q = min(TQ[j], near0); edgeVertex(S, i, q, Lq - S.toL(i, q), g, v, true); }
        for (j = NEAR.length - 1; j >= -1; j--, v++) { var d = j < 0 ? 0 : NEAR[j]; q = S.shift(i, S.qs[i], -d); edgeVertex(S, i, q, min(d, Lq), g, v, true); }
      }
    }, false);
    // side panels: the columns where the seam has not yet run under the edge
    var sides = blank(), rowsS = 1 + NEAR.length + SQ.length;
    [0, 1].forEach(function (half) {
      var list = [], i;
      for (i = half ? C.half : 0; half ? i < n : i < C.half; i++) if (C.corner[i] < 0.985) list.push(i);
      append(sides, gridGeo(rowsS, list.length, false, function (g) {
        list.forEach(function (i, c) {
          var v = c * rowsS, j, q, near0 = S.shift(i, S.qs[i], 7), Lq = S.toL(i, S.qs[i]);
          for (j = -1; j < NEAR.length; j++, v++) { var d = j < 0 ? 0 : NEAR[j]; q = S.shift(i, S.qs[i], d); edgeVertex(S, i, q, d, g, v, false); }
          for (j = 0; j < SQ.length; j++, v++) { q = max(SQ[j], near0); edgeVertex(S, i, q, S.toL(i, q) - Lq, g, v, false); }
        });
      }, false));
    });
    var out = { sides: buf(finishArrays(sides)) };
    if (!lane) { out.top = buf(top); return out; }
    var cut = splitLane(top);
    out.top = buf(cut.g, cut.a); out.shoulders = buf(cut.g, cut.b);
    return out;
  }
  function blank() { return { parts: [], count: 0, idx: [] }; }
  function append(to, g) {
    var o = to.count; to.parts.push(g); to.count += g.pos.length / 3;
    for (var i = 0; i < g.idx.length; i++) to.idx.push(g.idx[i] + o);
  }
  function finishArrays(b) {
    var o = { idx: b.idx };
    [['pos', 3], ['nor', 3], ['uv', 2], ['col', 3]].forEach(function (k) { var a = o[k[0]] = new Float32Array(b.count * k[1]), at = 0; b.parts.forEach(function (p) { a.set(p[k[0]], at); at += p[k[0]].length; }); });
    return o;
  }
  function splitLane(g) {   // cut the top panel exactly along z = +40 and -40
    var P = Array.from(g.pos), N = Array.from(g.nor), U = Array.from(g.uv), K = Array.from(g.col), a = [], b = [], seen = {};
    function cut(i, j) {
      var key = i < j ? i * 1e5 + j : j * 1e5 + i; if (seen[key] !== undefined) return seen[key];
      var zi = P[i * 3 + 2], zj = P[j * 3 + 2], w = abs(zi) > abs(zj) ? (zi < 0 ? -LANE : LANE) : (zj < 0 ? -LANE : LANE), f = (w - zi) / (zj - zi), id = P.length / 3, k;
      for (k = 0; k < 3; k++) { P.push(mix(P[i * 3 + k], P[j * 3 + k], f)); N.push(mix(N[i * 3 + k], N[j * 3 + k], f)); K.push(mix(K[i * 3 + k], K[j * 3 + k], f)); }
      for (k = 0; k < 2; k++) U.push(mix(U[i * 2 + k], U[j * 2 + k], f));
      return (seen[key] = id);
    }
    for (var t = 0; t < g.idx.length; t += 3) {
      var v = [g.idx[t], g.idx[t + 1], g.idx[t + 2]], o = v.map(function (i) { return abs(P[i * 3 + 2]) > LANE; }), c = o[0] + o[1] + o[2];
      if (c === 0) { a.push(v[0], v[1], v[2]); continue; }
      if (c === 3) { b.push(v[0], v[1], v[2]); continue; }
      var odd = c === 1 ? o.indexOf(true) : o.indexOf(false), A = v[odd], B = v[(odd + 1) % 3], D = v[(odd + 2) % 3], ab = cut(A, B), ad = cut(A, D);
      (c === 1 ? b : a).push(A, ab, ad); (c === 1 ? a : b).push(ab, B, D, ab, D, ad);
    }
    return { g: { pos: new Float32Array(P), nor: new Float32Array(N), uv: new Float32Array(U), col: new Float32Array(K) }, a: a, b: b };
  }

  // ------------------------------------------------------------------ ribs
  function ribShape(c) {
    var ang = c.ribAngle * PI / 180, t = Math.tan(ang), end = c.lane ? LANE : 70, s = 1 / cos(ang);
    if (c.ribShape === 'slant') return { f: function (v) { return -t * v; }, sec: function () { return s; } }; // rider's left (+z) nearer the nose
    if (c.ribShape === 'v') return { f: function (v) { return t * (Math.sqrt(v * v + 2.2) - 1.48); }, sec: function () { return s; } };
    if (c.ribShape === 'wave') {
      var w = 2 * PI / (end * 1.15);
      return { f: function (v) { return WAVE_AMP * sin(v * w); }, sec: function (v) { var d = WAVE_AMP * w * cos(v * w); return Math.sqrt(1 + d * d); } };
    }
    return { f: function () { return 0; }, sec: function () { return 1; } };
  }
  function ribProfile(type, w, h) {   // list of [across, up]
    var p = [], i, a, r;
    if (type === 'cord') {
      for (i = 0; i <= 16; i++) { a = (-52 + 284 * i / 16) * PI / 180; p.push([-cos(a) * w / 2, h / 2 + sin(a) * h / 2]); }
    } else if (type === 'strip') {
      r = min(1.3, h * 0.45, w * 0.3);
      p.push([-w / 2 - 0.5, -0.6], [-w / 2, 0.15], [-w / 2, (h - r) * 0.6]);
      for (i = 0; i <= 4; i++) { a = i / 4 * PI / 2; p.push([-w / 2 + r - r * cos(a), h - r + r * sin(a)]); }
      p.push([-w * 0.25, h + 0.25], [0, h + 0.35]);
      for (i = p.length - 2; i >= 0; i--) p.push([-p[i][0], p[i][1]]);
    } else {
      r = min(w / 2, h * 0.6);
      p.push([-w / 2 - 1.5, -0.45], [-w / 2 - 0.55, 0.12], [-w / 2 - 0.12, 0.6], [-w / 2, max(1, (h - r) * 0.7)]);
      for (i = 0; i <= 5; i++) { a = i / 5 * PI / 2; p.push([-w / 2 + r - r * cos(a), max(h - r + r * sin(a), 1.02 + i * 0.02)]); }
      if (w / 2 - r > 0.4) p.push([0, h + 0.15]);
      for (i = p.length - 2; i >= 0; i--) p.push([-p[i][0], p[i][1]]);
    }
    return p;
  }
  function buildRibs(S, c, plan, stitches) {
    var out = blank(), sh = ribShape(c), w = plan.width, h = c.ribHeight;
    var prof = ribProfile(c.ribType, w, h), M = prof.length, J = c.ribShape === 'v' || c.ribShape === 'wave' ? 65 : 49, taper = c.lane ? 5 : 13;
    var ul = [], j, m;
    for (j = 0; j < J; j++) { var u = -1 + 2 * j / (J - 1); ul.push(0.8 * u + 0.2 * sin(u * PI / 2)); }
    function endOf(x, side) { return c.lane ? LANE - 0.6 : S.vEnd(x, side); }
    function xv(x0, u) { var side = u < 0 ? 1 : 0, x = x0, v = 0; for (var k = 0; k < 3; k++) { v = u * endOf(x, side); x = x0 + sh.f(v); } return [x, v, endOf(x, side)]; }
    plan.ribs.forEach(function (x0) {
      append(out, gridGeo(M, J, false, function (g) {
        var p = [0, 0, 0], n = [0, 0, 0], arc = 0, last = null;
        for (j = 0; j < J; j++) {
          var q = xv(x0, ul[j]), e = Math.sqrt(smooth((q[2] - abs(q[1])) / taper + 0.02)), sec = sh.sec(q[1]), run = 0;
          if (last) arc += Math.hypot(q[0] - last[0], q[1] - last[1]); last = q;
          for (m = 0; m < M; m++) {
            var k = j * M + m, a = prof[m][0], b = prof[m][1];
            if (m) run += Math.hypot(a - prof[m - 1][0], b - prof[m - 1][1]);
            S.S(q[0] + a * sec, q[1], p, n);
            b = b > 0 ? b * e : b; if (e < 0.35) b -= (0.35 - e) * 2;
            g.pos[k * 3] = p[0] + n[0] * b; g.pos[k * 3 + 1] = p[1] + n[1] * b; g.pos[k * 3 + 2] = p[2] + n[2] * b;
            g.uv[k * 2] = arc; g.uv[k * 2 + 1] = run;
            shade(g, k * 3, mix(0.5, 1, smooth(b / min(3, h * 0.7))));
          }
        }
        gridNormals(g, M, J);
      }, true));
      // stitches: along both feet, or on top of both edges of a strip
      if (stitches) [-1, 1].forEach(function (sd) {
        var path = [], p = [0, 0, 0], n = [0, 0, 0], strip = c.ribType === 'strip', off = strip ? max(w / 2 - 2.1, w * 0.25) : c.ribType === 'cord' ? w / 2 + 1.5 : w / 2 + 2.4;
        for (j = 0; j < J; j++) {
          var q = xv(x0, ul[j]); if (q[2] - abs(q[1]) < (strip ? 7 : c.lane ? 2.5 : 3.5)) continue;
          S.S(q[0] + sd * off * sh.sec(q[1]), q[1], p, n);
          var b = strip ? h * Math.sqrt(smooth((q[2] - abs(q[1])) / taper + 0.02)) + 0.16 : 0.12;
          path.push([p[0] + n[0] * b, p[1] + n[1] * b, p[2] + n[2] * b, n[0], n[1], n[2]]);
        }
        stitches.run(path);
      });
    });
    return finishArrays(out);
  }
  function gridNormals(g, M, J) {
    var P = g.pos;
    for (var j = 0; j < J; j++) for (var m = 0; m < M; m++) {
      var a = (max(0, j - 1) * M + m) * 3, b = (min(J - 1, j + 1) * M + m) * 3, c = (j * M + max(0, m - 1)) * 3, d = (j * M + min(M - 1, m + 1)) * 3, k = (j * M + m) * 3;
      var ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2];
      var x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z) || 1;
      g.nor[k] = x / l; g.nor[k + 1] = y / l; g.nor[k + 2] = z / l;
    }
  }

  // ------------------------------------------------------------------ stitches
  var PITCH = 4.7, SLEN = 3.7, SDIA = 1.05;
  function Stitches() { this.a = []; }
  Stitches.prototype.run = function (path) {
    if (path.length < 2) return;
    var L = [0], i; for (i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2]));
    var total = L[L.length - 1], cnt = Math.floor(total / PITCH); if (cnt < 1) return;
    var pitch = total / cnt, k = 0;
    function P(d) { while (k > 0 && L[k] > d) k--; while (k < L.length - 2 && L[k + 1] < d) k++; var f = clamp((d - L[k]) / ((L[k + 1] - L[k]) || 1), 0, 1), a = path[k], b = path[k + 1], o = []; for (var j = 0; j < 6; j++) o.push(mix(a[j], b[j], f)); return o; }
    for (i = 0; i < cnt; i++) {
      var d = (i + 0.5) * pitch, a = P(d - SLEN / 2), b = P(d + SLEN / 2), c = P(d);
      var x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(x[0], x[1], x[2]) || 1; x[0] /= l; x[1] /= l; x[2] /= l;
      var n = [c[3], c[4], c[5]], dt = n[0] * x[0] + n[1] * x[1] + n[2] * x[2], y = [n[0] - dt * x[0], n[1] - dt * x[1], n[2] - dt * x[2]], m = Math.hypot(y[0], y[1], y[2]) || 1;
      y[0] /= m; y[1] /= m; y[2] /= m;
      var z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
      this.a.push(x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, c[0], c[1], c[2], 1);
    }
  };
  function seamStitches(S, st, c) {
    var C = S.C, n = C.n;
    [0, 1].forEach(function (half) {
      [-3.9, 3.9].forEach(function (off) {
        var path = [], p = [0, 0, 0], m = [0, 0, 0];
        for (var i = half ? C.half : 0; half ? i < n : i < C.half; i++) {
          var q = S.shift(i, S.qs[i], off); if (C.corner[i] > 0.97 || q > 2.25) continue;
          S.ev(i, q, p, 0); S.evN(i, q, m, 0); var h = groove(3.9) + 0.14;
          path.push([p[0] + m[0] * h, p[1] + m[1] * h, p[2] + m[2] * h, m[0], m[1], m[2]]);
        }
        st.run(path);
      });
    });
    if (c.lane) [-1, 1].forEach(function (sg) { [-3.5, 3.5].forEach(function (d) { st.run(alongZ(S, sg * (LANE + d))); }); });
    if (c.step > 0) {
      var path = [], p = [0, 0, 0], m = [0, 0, 0], x = STEP_X - 5.5;
      for (var u = -1; u <= 1.0001; u += 0.05) { S.S(x, u * (S.vEnd(x, u < 0 ? 1 : 0) - 4), p, m); path.push([p[0] + m[0] * 0.12, p[1] + m[1] * 0.12, p[2] + m[2] * 0.12, m[0], m[1], m[2]]); }
      st.run(path);
    }
  }
  function alongZ(S, z) {           // a line over the seat at constant z, wrapping down nose and tail
    var C = S.C, path = [], p = [0, 0, 0], m = [0, 0, 0], q = [0, 0, 0], m2 = [0, 0, 0], side = z < 0, n = C.n, hf = C.half, az = abs(z);
    function col(k, rear) { var i = rear ? hf - 1 - k : k; return side ? (n - i) % n : i; }
    function edge(qv, rear) {
      for (var k = 0; k < 70; k++) {
        S.ev(col(k + 1, rear), qv, q, 0);
        if (abs(q[2]) >= az) {
          S.ev(col(k, rear), qv, p, 0); var f = clamp((az - abs(p[2])) / ((abs(q[2]) - abs(p[2])) || 1), 0, 1), o = [], j;
          S.evN(col(k, rear), qv, m, 0); S.evN(col(k + 1, rear), qv, m2, 0);
          for (j = 0; j < 3; j++) o[j + 3] = mix(m[j], m2[j], f); for (j = 0; j < 3; j++) o[j] = mix(p[j], q[j], f) + o[j + 3] * 0.12;
          return o;
        }
      }
      return null;
    }
    var t, o; for (t = 2.1; t > 0.05; t -= 0.15) { o = edge(t, false); if (o) path.push(o); }
    var a = edge(0, false), e = edge(0, true); if (a) path.push(a);
    for (var x = (a ? a[0] : 40) + 4; x < (e ? e[0] : 530) - 3; x += 4) { S.gradN(x, z, m, 0); path.push([x, S.H(x, z) + 0.12, z, m[0], m[1], m[2]]); }
    if (e) path.push(e); for (t = 0.15; t < 2.2; t += 0.15) { o = edge(t, true); if (o) path.push(o); }
    return path;
  }
  function stitchGeometry() {
    var g = new THREE.SphereGeometry(1, 8, 8), p = g.attributes.position;   // poles along x, blunt ends
    for (var i = 0; i < p.count; i++) {
      var y = p.getY(i), x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z) || 1, k = Math.pow(max(0, 1 - Math.pow(abs(y), 3.2)), 0.42);
      p.setXYZ(i, y * SLEN / 2, -(x / r) * k * SDIA / 2 - y * y * 0.34, (z / r) * k * SDIA / 2);
    }
    g.computeVertexNormals(); return g;
  }

  // ------------------------------------------------------------------ foam and pan (seen when the seat is pulled apart)
  function shade(g, k, v) { g.col[k] = g.col[k + 1] = g.col[k + 2] = v; }
  function buildFoam(S) {
    var C = S.C, n = C.n, Q = [0, 0.2, 0.4, 0.6, 0.8, 1, 1.25, 1.5, 1.75, 2, 2.3, 2.6, 3], rows = INNER + Q.length + 1;
    return buf(gridGeo(rows, n, true, function (g) {
      for (var i = 0; i < n; i++) {
        var v = i * rows, j, k;
        for (j = 0; j < INNER; j++, v++) {
          var t = j / INNER, x = mix(C.sp[i], C.Ax[i], t), z = C.Az[i] * t; k = v * 3;
          g.pos[k] = x; g.pos[k + 1] = S.H(x, z); g.pos[k + 2] = z; S.gradN(x, z, g.nor, k); g.uv[v * 2] = x; g.uv[v * 2 + 1] = z; shade(g, k, 1);
        }
        for (j = 0; j < Q.length; j++, v++) { k = v * 3; S.ev(i, Q[j], g.pos, k); S.evN(i, Q[j], g.nor, k); var l = S.toL(i, Q[j]); g.uv[v * 2] = C.Ax[i] + C.nx[i] * l; g.uv[v * 2 + 1] = C.Az[i] + C.nz[i] * l; shade(g, k, Q[j] > 2 ? 0.6 : 1); }
        k = v * 3; g.pos[k] = C.sp[i]; g.pos[k + 1] = at(S.B.low, C.sp[i]); g.pos[k + 2] = 0; g.nor[k + 1] = -1; shade(g, k, 0.6);
      }
      for (i = 0; i < g.pos.length; i++) g.pos[i] -= g.nor[i] * 2;
    }, false));
  }
  function buildPan(S) {          // thin tray following the lower edge
    var C = S.C, n = C.n, rows = 13;
    return buf(gridGeo(rows, n, true, function (g) {
      var i, j, k, P = g.pos;
      for (i = 0; i < n; i++) {
        var o = S.o2[i] - 4.5, x = C.Ax[i] + C.nx[i] * o, z = C.Az[i] + C.nz[i] * o, y = C.low[i];
        var prof = [[0, 1.5, 0], [0.5, 1.5, 0], [0.96, 1.5, 0], [1, 1.2, 0], [1.0, 1.0, 1.2], [1, 0, 2], [1, -2.2, 2], [1, -3.6, 1.2], [1, -4, 0], [0.93, -4, 0], [0.9, -1.5, 0], [0.5, -1.5, 0], [0, -1.5, 0]];
        for (j = 0; j < rows; j++) {
          k = (i * rows + j) * 3; var f = prof[j][0], px = mix(C.sp[i], x, f) + C.nx[i] * prof[j][2], pz = z * f + C.nz[i] * prof[j][2];
          P[k] = px; P[k + 1] = (f === 1 ? y : at(S.B.low, px)) + prof[j][1]; P[k + 2] = pz; shade(g, k, 1); g.uv[(i * rows + j) * 2] = px; g.uv[(i * rows + j) * 2 + 1] = pz;
        }
      }
      for (i = 0; i < n; i++) for (j = 0; j < rows; j++) {
        var a = ((i + n - 1) % n * rows + j) * 3, b = ((i + 1) % n * rows + j) * 3, c = (i * rows + max(0, j - 1)) * 3, d = (i * rows + min(rows - 1, j + 1)) * 3; k = (i * rows + j) * 3;
        var bx = P[b] - P[a], by = P[b + 1] - P[a + 1], bz = P[b + 2] - P[a + 2], ax = P[d] - P[c], ay = P[d + 1] - P[c + 1], az = P[d + 2] - P[c + 2];
        var X = ay * bz - az * by, Y = az * bx - ax * bz, Z = ax * by - ay * bx, L = Math.hypot(X, Y, Z);
        if (L < 1e-6) { X = 0; Y = j < 6 ? 1 : -1; Z = 0; L = 1; } g.nor[k] = X / L; g.nor[k + 1] = Y / L; g.nor[k + 2] = Z / L;
      }
    }, false));
  }

  // ------------------------------------------------------------------ textures
  var TEX = {};
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  function dataTex(d, w, h) {
    var t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  }
  function normalTex(h, n, k) {     // tileable height field -> normal map
    var d = new Uint8Array(n * n * 4), x, y;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      var dx = (h[y * n + (x + n - 1) % n] - h[y * n + (x + 1) % n]) * k, dy = (h[((y + n - 1) % n) * n + x] - h[((y + 1) % n) * n + x]) * k, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), i = (y * n + x) * 4;
      d[i] = 127.5 + 127.5 * dx * l; d[i + 1] = 127.5 + 127.5 * dy * l; d[i + 2] = 127.5 + 127.5 * l; d[i + 3] = 255;
    }
    return dataTex(d, n, n);
  }
  function greyTex(f, n) { var d = new Uint8Array(n * n * 4); for (var i = 0; i < n * n; i++) { var v = clamp(f(i) * 255, 0, 255); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; } return dataTex(d, n, n); }
  function noiseTile(n, cells, seed) {   // tileable value noise 0..1
    var r = rng(seed), g = new Float32Array(cells * cells), o = new Float32Array(n * n), i, x, y; for (i = 0; i < g.length; i++) g[i] = r();
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      var fx = x / n * cells, fy = y / n * cells, ix = fx | 0, iy = fy | 0, a = smooth(fx - ix), b = smooth(fy - iy), jx = (ix + 1) % cells, jy = (iy + 1) % cells;
      o[y * n + x] = mix(mix(g[iy * cells + ix], g[iy * cells + jx], a), mix(g[jy * cells + ix], g[jy * cells + jx], a), b);
    }
    return o;
  }
  function cellTile(n, cells, seed) {    // tileable leather-like cells: height 0..1, creases between
    var r = rng(seed), px = [], py = [], i, x, y, o = new Float32Array(n * n); for (i = 0; i < cells * cells; i++) { px.push(r()); py.push(r()); }
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      var fx = x / n * cells, fy = y / n * cells, ix = fx | 0, iy = fy | 0, a = 9, b = 9;
      for (var v = -1; v < 2; v++) for (var u = -1; u < 2; u++) {
        var c = ((iy + v + cells) % cells) * cells + (ix + u + cells) % cells, dx = ix + u + px[c] - fx, dy = iy + v + py[c] - fy, d = dx * dx + dy * dy;
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
      o[y * n + x] = smooth((Math.sqrt(b) - Math.sqrt(a)) * 2.6);
    }
    return o;
  }
  // each finish: tile size in mm, then normal, roughness and tone maps
  function finishMaps(name) {
    if (TEX[name]) return TEX[name];
    var n = 512, i, h = new Float32Array(n * n), m = {}, a, b;
    if (name === 'smooth') {                 // fine marine-vinyl grain
      a = cellTile(n, 30, 7); b = noiseTile(n, 9, 3);
      for (i = 0; i < h.length; i++) h[i] = a[i] * 0.8 + b[i] * 1.6;
      m = { tile: 34, normal: normalTex(h, n, 1.5), rough: greyTex(function (k) { return 0.86 + 0.14 * (1 - a[k]) + 0.06 * (b[k] - 0.5); }, n), tone: white(), scale: 0.42, roughness: 0.6, shine: 0.05 };
    } else if (name === 'gripper') {         // small raised pebbles
      var r = rng(11), cols = 16, rows = 18, k, cx, cy, X, Y, w = n / cols, hh = n / rows; b = noiseTile(n, 60, 5);
      for (var gy = 0; gy < rows; gy++) for (var gx = 0; gx < cols; gx++) {
        cx = (gx + (gy % 2) * 0.5 + 0.5) * w + (r() - 0.5) * 9; cy = (gy + 0.5) * hh + (r() - 0.5) * 9; var rad = w * (0.33 + r() * 0.09), R0 = Math.ceil(rad) + 1;
        for (Y = -R0; Y <= R0; Y++) for (X = -R0; X <= R0; X++) { var d = Math.sqrt(X * X + Y * Y) / rad; if (d < 1) { k = ((Math.round(cy) + Y + n) % n) * n + (Math.round(cx) + X + n) % n; h[k] = max(h[k], Math.pow(1 - d * d, 0.6)); } }
      }
      a = h.slice(); for (i = 0; i < h.length; i++) h[i] += b[i] * 0.1;
      m = { tile: 30, normal: normalTex(h, n, 2.6), rough: greyTex(function (k) { return 1 - 0.2 * a[k]; }, n), tone: greyTex(function (k) { return 0.86 + 0.14 * a[k]; }, n), scale: 0.62, roughness: 0.72 };
    } else if (name === 'carbon') {          // 2x2 twill
      var s = n / 8, tone = new Float32Array(n * n);
      for (i = 0; i < n * n; i++) {
        var u = (i % n) / s, v = ((i / n) | 0) / s, iu = u | 0, iv = v | 0, fu = u - iu, fv = v - iv, ph = (iu + iv) % 4, warp = ph < 2, along = warp ? fv : fu, acr = warp ? fu : fv;
        var arch = (ph % 2 === 0 ? along : 1 + along) / 2;     // each float spans two cells
        h[i] = 9 * Math.sqrt(max(0, 1 - Math.pow(2 * acr - 1, 2) * 0.86)) + 7 * sin(PI * arch) + 0.5 * sin(acr * PI * 14);
        tone[i] = (warp ? 1 : 0.5) * (0.72 + 0.28 * sin(PI * acr)) * (0.93 + 0.07 * sin(acr * PI * 14));
      }
      m = { tile: 26, normal: normalTex(h, n, 0.16), rough: greyTex(function (k) { return 0.8 + 0.2 * (1 - tone[k]); }, n), tone: greyTex(function (k) { return 0.25 + 0.75 * tone[k]; }, n), scale: 0.9, roughness: 0.42, coat: 1, reflect: 0.3, shine: 0.09 };
    } else if (name === 'suede') {
      a = noiseTile(n, 170, 21); b = noiseTile(n, 90, 22); var bl = noiseTile(n, 5, 23), b2 = noiseTile(n, 11, 24);
      for (i = 0; i < h.length; i++) h[i] = a[i] * 0.8 + b[i] * 0.7;
      m = { tile: 60, normal: normalTex(h, n, 1.6), rough: white(), tone: greyTex(function (k) { return 0.62 + 0.2 * bl[k] + 0.1 * b2[k] + 0.14 * a[k]; }, n), scale: 0.55, roughness: 1, fuzz: 0.55 };
    } else if (name === 'foam') {
      a = cellTile(n, 34, 31); b = noiseTile(n, 60, 32); for (i = 0; i < h.length; i++) h[i] = -a[i] + b[i];
      m = { tile: 40, normal: normalTex(h, n, 1.5), rough: white(), tone: greyTex(function (k) { return 1 - 0.22 * a[k]; }, n), scale: 0.6, roughness: 1 };
    } else {                                 // moulded plastic
      a = noiseTile(n, 128, 41); m = { tile: 40, normal: normalTex(a, n, 1.1), rough: white(), tone: white(), scale: 0.3, roughness: 0.5 };
    }
    return (TEX[name] = m);
  }
  function white() { if (!TEX.white) { var d = new Uint8Array(16); d.fill(255); TEX.white = dataTex(d, 2, 2); } return TEX.white; }
  function sized(t, tile) { var c = t.clone(); c.repeat.set(1 / tile, 1 / tile); c.needsUpdate = true; return c; }

  // masks drawn on canvas over the flattened top panel: x -50..630, z -85..85
  var MX = -50, MZ = -85, MW = 680, MH = 170;
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function canvasTex(c) { var t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; }
  function plotSpace(c) { var g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.scale(c.width / MW, c.height / MH); g.translate(-MX, -MZ); g.fillStyle = g.strokeStyle = '#fff'; return g; }
  function field(seed, k) {
    var r = rng(seed), w = []; for (var i = 0; i < k; i++) w.push([r() * 7 + 2, (r() * 6 - 3), r() * 6.3, 0.4 + r()]);
    return function (x, z) { var a = 0, u = x / 170 + 0.35 * sin(z / 47 + 1.3), v = z / 60 + 0.4 * sin(x / 83); for (var i = 0; i < w.length; i++) a += w[i][3] * sin(u * w[i][0] * 0.8 + v * w[i][1] * 0.8 + w[i][2]); return a / Math.sqrt(k); };
  }
  function printTex(name) {
    if (TEX['p_' + name]) return TEX['p_' + name];
    var c = canvas(2048, 512), g = plotSpace(c), x, z, i, j;
    if (name === 'stripes') {
      g.fillRect(MX, -23, MW, 18); g.fillRect(MX, 5, MW, 18); g.fillRect(MX, -29, MW, 2.4); g.fillRect(MX, 26.6, MW, 2.4);
    } else if (name === 'checker') {
      var s = 17; for (i = 0; i < 41; i++) for (j = -5; j < 5; j++) if ((i + j) & 1) g.fillRect(MX + i * s, j * s, s, s);
    } else if (name === 'hex') {
      var a = 10.5, w = a * Math.sqrt(3); g.lineWidth = 2; g.lineJoin = 'round';
      for (j = -7; j < 8; j++) for (i = -1; i < 40; i++) {
        var cx = MX + i * w + (j & 1 ? w / 2 : 0), cy = j * a * 1.5; g.beginPath();
        for (var k = 0; k < 6; k++) { var t = PI / 6 + k * PI / 3; g[k ? 'lineTo' : 'moveTo'](cx + (a - 1.7) * cos(t), cy + (a - 1.7) * sin(t)); } g.closePath();
        if ((i * 7 + j * 13 + 700) % 9 === 0) g.fill(); else g.stroke();
      }
    } else if (name === 'contour') {
      var f = field(77, 6), d = 2.5, nx = MW / d | 0, nz = MH / d | 0, v = new Float32Array((nx + 1) * (nz + 1));
      for (j = 0; j <= nz; j++) for (i = 0; i <= nx; i++) v[j * (nx + 1) + i] = f(MX + i * d, MZ + j * d);
      g.lineCap = 'round';
      for (var lv = -14; lv <= 14; lv++) {
        var L = lv * 0.2 + 0.03; g.lineWidth = lv % 4 === 0 ? 1.9 : 0.95; g.beginPath();
        for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) {
          var A = v[j * (nx + 1) + i] - L, B = v[j * (nx + 1) + i + 1] - L, D = v[(j + 1) * (nx + 1) + i] - L, E = v[(j + 1) * (nx + 1) + i + 1] - L, p = [];
          x = MX + i * d; z = MZ + j * d;
          if (A * B < 0) p.push([x + d * A / (A - B), z]); if (B * E < 0) p.push([x + d, z + d * B / (B - E)]);
          if (D * E < 0) p.push([x + d * D / (D - E), z + d]); if (A * D < 0) p.push([x, z + d * A / (A - D)]);
          for (var q = 0; q + 1 < p.length; q += 2) { g.moveTo(p[q][0], p[q][1]); g.lineTo(p[q + 1][0], p[q + 1][1]); }
        }
        g.stroke();
      }
    } else if (name === 'camo') {
      var f1 = field(5, 6), f2 = field(19, 6), W = 1024, H = 256, sm = canvas(W, H), sg = sm.getContext('2d'), im = sg.createImageData(W, H);
      for (i = 0; i < W * H; i++) {
        x = MX + (i % W) / W * MW; z = MZ + ((i / W) | 0) / H * MH; var a1 = f1(x * 1.5, z * 1.35), a2 = f2(x * 1.6 + 90, z * 1.5), o = 0;
        o = mix(o, 0.32, clamp((a1 - 0.12) * 14, 0, 1)); o = mix(o, 0.62, clamp((a2 - 0.38) * 14, 0, 1)); o = mix(o, 1, clamp((a1 * 0.7 - a2 * 0.8 - 0.62) * 14, 0, 1));
        im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = o * 255; im.data[i * 4 + 3] = 255;
      }
      sg.putImageData(im, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sm, 0, 0, 2048, 512);
    }
    return (TEX['p_' + name] = canvasTex(c));
  }

  // ------------------------------------------------------------------ materials
  function lin(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }
  // ACES tone mapping greys out strong colours. The viewer runs the picked colour through the inverse first,
  // so a fully lit panel shows the colour that was chosen.
  // (a slightly negative channel is on purpose: strong lime or blue cannot be reached through ACES without it)
  function invAces(c, exposure) {
    var r = min(c.r, 0.93), g = min(c.g, 0.93), b = min(c.b, 0.93), O = INV_OUT, I = INV_IN;
    function f(y) { y = clamp(y, 0, 0.985); var A = 1 - 0.983729 * y, B = 0.0245786 - 0.432951 * y, C = -(0.000090537 + 0.238081 * y); return (-B + Math.sqrt(max(0, B * B - 4 * A * C))) / (2 * A); }
    var x = f(O[0] * r + O[1] * g + O[2] * b), y = f(O[3] * r + O[4] * g + O[5] * b), z = f(O[6] * r + O[7] * g + O[8] * b), k = 0.6 / (exposure * 1.2);   // 1.2 = light on a panel facing up in this studio
    return new THREE.Color(clamp((I[0] * x + I[1] * y + I[2] * z) * k, -0.35, 1.15), clamp((I[3] * x + I[4] * y + I[5] * z) * k, -0.35, 1.15), clamp((I[6] * x + I[7] * y + I[8] * z) * k, -0.35, 1.15));
  }
  function inv3(m) {
    var a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5], g = m[6], h = m[7], i = m[8], D = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
    return [(e * i - f * h) / D, (c * h - b * i) / D, (b * f - c * e) / D, (f * g - d * i) / D, (a * i - c * g) / D, (c * d - a * f) / D, (d * h - e * g) / D, (b * g - a * h) / D, (a * e - b * d) / D];
  }
  var INV_IN = inv3([0.59719, 0.35458, 0.04823, 0.076, 0.90834, 0.01566, 0.0284, 0.13383, 0.83777]);
  var INV_OUT = inv3([1.60475, -0.53108, -0.07367, -0.10208, 1.10813, -0.00605, -0.00327, -0.07276, 1.07602]);
  var EXPOSURE = 1.45;
  function aces(hex) { return invAces(lin(hex), EXPOSURE); }
  function coverMaterial(u) {
    var m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, vertexColors: true, metalness: 0 });
    m.onBeforeCompile = function (s) {
      for (var k in u) s.uniforms[k] = u[k];
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlan; varying vec3 vLoc; varying vec3 vAxX; varying vec3 vAxZ; varying float vUp;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlan = uv; vLoc = position; vUp = normal.y; vAxX = normalMatrix * vec3(1.,0.,0.); vAxZ = normalMatrix * vec3(0.,0.,1.);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlan; varying vec3 vLoc; varying vec3 vAxX; varying vec3 vAxZ; varying float vUp;' +
        'uniform sampler2D uPrint; uniform sampler2D uText; uniform sampler2D uAO; uniform vec3 uInk; uniform vec3 uTextCol; uniform float uPrintOn; uniform float uTextOn; uniform float uPlanar; uniform float uLane; uniform float uStep; uniform float uFuzz; uniform float uShine;')
        .replace('#include <map_fragment>', THREE.ShaderChunk.map_fragment.replace('texture2D( map, vUv )', 'texture2D( map, vUv, 0.6 )') + '\n' +
          'vec2 mUv = (vPlan - vec2(' + MX + '., ' + MZ + '.)) / vec2(' + MW + '., ' + MH + '.);' +
          'vec2 tUv = vec2((75. - vPlan.y) / 150., (vPlan.x - 420.) / 150.);' +
          'vec2 txS = texture2D(uText, tUv).rb * (uTextOn * uPlanar * step(0., tUv.x) * step(tUv.x, 1.) * step(0., tUv.y) * step(tUv.y, 1.)); float txA = txS.x;' +
          'float inkA = texture2D(uPrint, mUv).r * uPrintOn * uPlanar * (1. - txS.y);' +
          'diffuseColor.rgb = mix(diffuseColor.rgb, uInk * (0.55 + 0.45 * texelColor.rgb), inkA);' +
          'diffuseColor.rgb = mix(diffuseColor.rgb, uTextCol, txA);' +
          'float coverAO = mix(1., texture2D(uAO, mUv).r, uPlanar);' +
          'float laneD = abs(vLoc.z) - uLane; float stepD = vLoc.x - ' + (STEP_X - 1.5).toFixed(1) + ';' +
          'float laneS = uLane > 0. ? 1. : 0.;' +
          'diffuseColor.rgb *= 1. - 0.7 * laneS * exp(-laneD * laneD / 0.6) - 0.6 * uStep * exp(-stepD * stepD / 0.6);' +
          'if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.09, 0.088, 0.082);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = gl_FrontFacing ? mix(roughnessFactor, 0.42, txA * 0.8) : 0.95;')
        .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vUv )', 'texture2D( normalMap, vUv, 0.9 )') + '\n' +
          'float lG = laneS * 1.5 * laneD * exp(-laneD * laneD / 1.9); float sG = uStep * 1.5 * stepD * exp(-stepD * stepD / 1.9);' +
          'normal = normalize(normal - faceDirection * (lG * sign(vLoc.z) * normalize(vAxZ) + sG * normalize(vAxX)));')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' +
          'float edgeB = smoothstep(.97, .82, vUp) * smoothstep(.12, .5, vUp); float shine = mix(uShine, 1.5, edgeB); shine = mix(shine, 0.3, pow(1. - saturate(dot(normal, normalize(vViewPosition))), 5.)); if (!gl_FrontFacing) shine = .1;' +
          'reflectedLight.indirectDiffuse *= coverAO; reflectedLight.indirectSpecular *= coverAO * coverAO * shine; reflectedLight.directSpecular *= shine; reflectedLight.directDiffuse *= 0.35 + 0.65 * coverAO;' +
          'float rimF = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.2); reflectedLight.indirectDiffuse += (diffuseColor.rgb * 0.9 + 0.012) * rimF * uFuzz;');
    };
    m.userData.u = u; return m;
  }
  function dull(m, k) {     // same trimming of broad shine for the plain materials
    m.onBeforeCompile = function (s) {
      s.uniforms.uShine = { value: k };
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uShine;')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nfloat dShine = uShine * (1. - .8 * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.)); reflectedLight.indirectSpecular *= dShine; reflectedLight.directSpecular *= dShine;');
    };
    return m;
  }
  function setFinish(m, name) {
    if (m.userData.finish === name) return;
    var f = finishMaps(name), had = m.userData.coat || 0; m.userData.finish = name;
    ['map', 'normalMap', 'roughnessMap'].forEach(function (k) { if (m[k]) m[k].dispose(); });
    m.map = sized(f.tone, f.tile); m.normalMap = sized(f.normal, f.tile); m.roughnessMap = sized(f.rough, f.tile);
    m.normalScale.set(f.scale, f.scale); m.roughness = f.roughness; m.reflectivity = f.reflect || 0.24;   // low head-on shine, so dark covers stay dark and only edges catch light
    m.clearcoat = (f.coat || 0) * 0.07; m.clearcoatRoughness = 0.22; m.userData.coat = f.coat || 0;
    if (m.userData.u) { m.userData.u.uFuzz.value = f.fuzz || 0; m.userData.u.uShine.value = m.userData.shine || f.shine || 0.2; }
    if (m.userData.coat !== had || !m.userData.once) { m.needsUpdate = true; m.userData.once = true; }
  }
  function uniforms(planar) {
    return { uPrint: { value: white() }, uText: { value: white() }, uAO: { value: white() }, uInk: { value: new THREE.Color() }, uTextCol: { value: new THREE.Color() },
      uPrintOn: { value: 0 }, uTextOn: { value: 0 }, uPlanar: { value: planar }, uLane: { value: 0 }, uStep: { value: 0 }, uFuzz: { value: 0 }, uShine: { value: 0.3 } };
  }

  // ------------------------------------------------------------------ the seat as one reusable model
  var SHELL_KEYS = ['step', 'lane'], RIB_KEYS = ['ribType', 'ribShape', 'ribCount', 'ribSpacing', 'ribStart', 'ribHeight', 'ribWidth', 'ribAngle'];
  function SeatModel(cfg, tone) {
    var self = this; this.tone = tone || lin; this.cfg = normalise(null, cfg); this.times = { shell: 0, ribs: 0, total: 0 };
    this.group = new THREE.Group(); this.group.name = 'seat';
    this.cover = new THREE.Group(); this.cover.name = 'cover'; this.group.add(this.cover);
    var M = this.mat = {
      top: coverMaterial(uniforms(1)), shoulders: coverMaterial(uniforms(1)), sides: coverMaterial(uniforms(0)),
      ribs: dull(new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.45), thread: dull(new THREE.MeshStandardMaterial({ roughness: 0.6 }), 0.45),
      foam: new THREE.MeshPhysicalMaterial({ vertexColors: true }), pan: new THREE.MeshPhysicalMaterial({ color: lin('#141517'), side: THREE.DoubleSide })
    };
    M.sides.userData.shine = 0.42;
    setFinish(M.sides, 'smooth'); setFinish(M.shoulders, 'smooth'); setFinish(M.ribs, 'smooth'); setFinish(M.pan, 'plastic');
    M.ribs.roughness = 0.5; M.foam.color = lin('#D8C48E');
    this.mesh = {};
    ['top', 'shoulders', 'sides', 'ribs', 'foam', 'pan'].forEach(function (z) {
      var m = new THREE.Mesh(new THREE.BufferGeometry(), M[z]); m.name = z; m.userData.zone = z; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; self.mesh[z] = m;
      (z === 'foam' || z === 'pan' ? self.group : self.cover).add(m);
    });
    this.mesh.foam.visible = false;
    this.stitchGeo = stitchGeometry(); this.aoCanvas = canvas(1024, 256); this.aoTex = canvasTex(this.aoCanvas); this.textCanvas = null;
    M.top.userData.u.uAO.value = M.shoulders.userData.u.uAO.value = this.aoTex;
    this.colours(); this.surface(); this.rebuild(true, true);
  }
  var MP = SeatModel.prototype;
  MP.colours = function () {
    var c = this.cfg, M = this.mat, t = this.tone; ['top', 'sides', 'shoulders', 'ribs', 'thread'].forEach(function (k) { M[k].color.copy(t(c[k])); });
    var u = M.top.userData.u; u.uInk.value.copy(t(c.printInk)); u.uTextCol.value.copy(t(c.textColor)); M.shoulders.userData.u.uTextCol.value.copy(t(c.textColor));
  };
  MP.surface = function () {
    var c = this.cfg, u = this.mat.top.userData.u; setFinish(this.mat.top, c.finish);
    u.uPrintOn.value = c.print === 'none' ? 0 : 1; u.uPrint.value = c.print === 'none' ? white() : printTex(c.print);
  };
  MP.rebuild = function (shell, ribs) {
    var t = now(), c = this.cfg, m = this.mesh, self = this, g;
    if (shell) {
      this.S = new Surface(c.step); g = buildCover(this.S, c.lane);
      swap(m.top, g.top); swap(m.sides, g.sides); m.shoulders.visible = !!g.shoulders; swap(m.shoulders, g.shoulders || new THREE.BufferGeometry());
      if (m.foam.visible) this.needFoam(true);
      if (!this.panDone) { swap(m.pan, buildPan(this.S)); this.panDone = true; }
      ['top', 'shoulders'].forEach(function (k) { var u = self.mat[k].userData.u; u.uLane.value = c.lane ? LANE : 0; u.uStep.value = c.step > 0 ? 1 : 0; });
      this.seamSt = new Stitches(); seamStitches(this.S, this.seamSt, c);
      this.times.shell = now() - t;
    }
    var t1 = now();
    this.plan = ribPlan(c); var st = new Stitches();
    m.ribs.visible = this.plan.ribs.length > 0;
    swap(m.ribs, m.ribs.visible ? buf(buildRibs(this.S, c, this.plan, st)) : new THREE.BufferGeometry());
    this.setStitches(this.seamSt.a, st.a); this.drawAO(); this.drawText();
    this.times.ribs = now() - t1; this.times.total = now() - t;
  };
  MP.setStitches = function (a, b) {
    var n = (a.length + b.length) / 16, o = this.mesh.thread;
    if (!o || o.userData.cap < n) {
      if (o) { this.cover.remove(o); o.dispose(); }
      var cap = Math.ceil(n * 1.4) + 200; o = new THREE.InstancedMesh(this.stitchGeo, this.mat.thread, cap);
      o.name = 'thread'; o.userData.zone = 'thread'; o.userData.cap = cap; o.frustumCulled = false; o.receiveShadow = true; this.mesh.thread = o; this.cover.add(o);
    }
    o.instanceMatrix.array.set(a, 0); o.instanceMatrix.array.set(b, a.length); o.instanceMatrix.needsUpdate = true; o.count = n;
  };
  MP.drawAO = function () {      // soft darkening where ribs meet the cover
    var cv = this.aoCanvas, g = cv.getContext('2d'), c = this.cfg, sh = ribShape(c), w = this.plan.width;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.scale(cv.width / MW, cv.height / MH); g.translate(-MX, -MZ); g.lineJoin = 'round';
    var spread = min(c.ribHeight, 7), hgt = min(1, c.ribHeight / 5);
    [[2.4, 0.10], [1.9, 0.12], [1.4, 0.14], [0.95, 0.17], [0.5, 0.2], [0.12, 0.25]].forEach(function (k) {
      g.strokeStyle = 'rgba(0,0,0,' + k[1] * hgt + ')';
      this.plan.ribs.forEach(function (x0) {
        var e = c.lane ? LANE - 2 : 66; g.lineWidth = w + k[0] * spread; g.beginPath();
        for (var v = -e; v <= e; v += 2) g[v === -e ? 'moveTo' : 'lineTo'](x0 + sh.f(v), v); g.stroke();
      });
    }, this);
    if (c.step > 0) for (var i = 0; i < 8; i++) { g.strokeStyle = 'rgba(0,0,0,.05)'; g.lineWidth = 3 + i * 3 * min(1, c.step / 20); g.beginPath(); g.moveTo(STEP_X, -85); g.lineTo(STEP_X, 85); g.stroke(); }
    this.aoTex.needsUpdate = true;
  };
  MP.drawText = function () {
    var c = this.cfg, box = textBox(c, this.plan), on = box ? 1 : 0, self = this;
    ['top', 'shoulders'].forEach(function (k) { self.mat[k].userData.u.uTextOn.value = on; }); this.textBox = box;
    if (!on) return;
    var key = [c.text, box.x0, box.x1, c.lane].join('|'); if (key === this.textKey) return; this.textKey = key;
    if (!this.textCanvas) { this.textCanvas = canvas(1024, 1024); this.textTex = canvasTex(this.textCanvas); this.mat.top.userData.u.uText.value = this.mat.shoulders.userData.u.uText.value = this.textTex; }
    var g = this.textCanvas.getContext('2d'), s = 1024 / 150, W = (c.lane ? 68 : 112) * s, tall = min((box.x1 - box.x0) * 0.8, 40) * s, mid = ((box.x0 + box.x1) / 2 - 420) * s;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    function font(px) { return 'italic 900 ' + px + 'px "Arial Black", "Helvetica Neue", "Segoe UI Black", Roboto, Arial, sans-serif'; }
    g.font = font(200); var t = c.text.trim(), mt = g.measureText(t), asc = mt.actualBoundingBoxAscent || 145, des = mt.actualBoundingBoxDescent || 0, wd = max(mt.width, (mt.actualBoundingBoxLeft || 0) + (mt.actualBoundingBoxRight || 0));
    var k = min(W / wd, tall / (asc + des)), sx = min(1.25, W / (wd * k)), sy = min(1.35, tall / ((asc + des) * k));
    g.translate(512, mid); g.scale(sx, sy); g.font = font(200 * k); g.lineJoin = 'round'; g.lineWidth = 4.4 * s; g.strokeStyle = '#00f'; g.strokeText(t, 0, (asc - des) * k / 2); g.fillStyle = '#f0f'; g.fillText(t, 0, (asc - des) * k / 2); this.textTex.needsUpdate = true;
  };
  MP.needFoam = function (on) {
    this.mesh.foam.visible = !!on; if (!on) return;
    setFinish(this.mat.foam, 'foam');
    if (this.foamStep !== this.cfg.step) { swap(this.mesh.foam, buildFoam(this.S)); this.foamStep = this.cfg.step; }
  };
  MP.merge = function (part) {   // colours apply at once; the result says which geometry is out of date
    var old = this.cfg, c = this.cfg = normalise(old, part), d = function (k) { return old[k] !== c[k]; };
    this.colours(); if (d('finish') || d('print')) this.surface();
    return { shell: SHELL_KEYS.some(d), ribs: RIB_KEYS.some(d), text: d('text'), any: Object.keys(c).some(d) };
  };
  MP.set = function (part) { var d = this.merge(part); if (d.shell || d.ribs) this.rebuild(d.shell, d.ribs); else if (d.text) this.drawText(); };
  MP.dispose = function () {
    var k; for (k in this.mesh) { this.mesh[k].geometry.dispose(); if (this.mesh[k].dispose) this.mesh[k].dispose(); }
    for (k in this.mat) { var m = this.mat[k];['map', 'normalMap', 'roughnessMap'].forEach(function (t) { if (m[t]) m[t].dispose(); }); m.dispose(); }
    this.aoTex.dispose(); if (this.textTex) this.textTex.dispose(); this.stitchGeo.dispose();
  };
  function swap(mesh, geo) { mesh.geometry.dispose(); mesh.geometry = geo; }

  function buildSeatGroup(cfg, opts) {     // opts.aces: colours prepared for a renderer that uses ACES at SeatEngine.exposure
    needThree(); var m = new SeatModel(cfg, opts && opts.aces ? aces : null), g = m.group;
    g.userData.set = function (p) { m.set(p); }; g.userData.dispose = function () { m.dispose(); };
    return g;
  }

  // ------------------------------------------------------------------ plain bike tail and frame rail
  function buildBody() {
    var B = getBase(), g = new THREE.Group(), xa = -24, xb = 668, n = 121, i, j, k;
    var low = function (x) { return x < 0 ? at(B.low, 0) + x * 0.15 : x > LEN ? at(B.low, LEN) + smooth((x - LEN) / 90) * 16 : at(B.low, x); };
    var half = function (x) { var h = at(B.hw, x) + at(B.flare, x) - 3; if (x < 30) h = mix(h, 41, smooth((30 - x) / 60)); if (x > 520) h = mix(h, 40, smooth((x - 520) / 170)); return h; };
    // side profile: width factor, depth factor, extra inset in mm
    var prof = [[0, 0, 0], [0.6, 0, 0], [0.94, 0, 0], [0.985, 0.012, 0], [1, 0.05, 0], [1.005, 0.14, 0], [0.995, 0.3, 0], [0.975, 0.42, 0], [0.965, 0.455, 0.4], [0.955, 0.47, 2.4], [0.95, 0.5, 3.2], [0.92, 0.6, 3.2], [0.84, 0.78, 3.2], [0.74, 0.92, 3], [0.62, 0.985, 2], [0.45, 1, 0], [0, 1, 0]];
    var m = prof.length, full = 2 * m - 1;
    var geo = buf(gridGeo(full, n, false, function (o) {
      for (i = 0; i < n; i++) {
        var x = xa + (xb - xa) * (0.5 - 0.5 * cos(PI * i / (n - 1))), e = min(x - xa, xb - x), cap = Math.pow(clamp(1 - Math.pow(1 - clamp(e / 34, 0, 1), 2.6), 0, 1), 1 / 2.6);
        var yT = low(x) - 5, dep = (38 + 18 * smooth((x + 20) / 160)) * mix(1, 0.4, smooth((x - 330) / 330)), h = half(x) * cap, yc = yT - dep * 0.4;
        for (j = 0; j < full; j++) {
          var q = j < m ? prof[m - 1 - j] : prof[j - m + 1], sg = j < m ? 1 : -1; k = (i * full + j) * 3;
          o.pos[k] = x; o.pos[k + 1] = yc + (yT - q[1] * dep - yc) * mix(0.02, 1, cap); o.pos[k + 2] = sg * max(0, h * q[0] - q[2] * cap); shade(o, k, 1); o.uv[k / 3 * 2] = x; o.uv[k / 3 * 2 + 1] = sg * (q[0] * h + q[1] * dep);
        }
      }
      gridNormals(o, full, n);
      for (j = 0; j < full; j++) { o.nor[j * 3] = -1; k = ((n - 1) * full + j) * 3; o.nor[k] = 1; o.nor[j * 3 + 1] = o.nor[j * 3 + 2] = o.nor[k + 1] = o.nor[k + 2] = 0; }
    }, true));
    var mat = dull(new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.4); setFinish(mat, 'plastic'); mat.roughness = 0.4; mat.normalScale.set(0.12, 0.12);
    var rail = dull(new THREE.MeshPhysicalMaterial({}), 0.45); setFinish(rail, 'plastic'); rail.roughness = 0.42; rail.normalScale.set(0.05, 0.05);
    function add(geo, m) { var o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; o.userData.zone = 'body'; o.name = 'body'; g.add(o); }
    function tube(pts, r, closed) { var c = new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }), !!closed, 'centripetal'); add(new THREE.TubeGeometry(c, closed ? 220 : 110, r, 14, !!closed), rail); }
    add(geo, mat);
    [-1, 1].forEach(function (s) { tube([[44, -36, 28 * s], [78, -92, 33 * s], [112, -141, 37 * s], [128, -154, 38 * s], [150, -160, 38 * s], [230, -160, 39 * s], [320, -160, 39 * s], [396, -160, 38 * s], [418, -154, 38 * s], [434, -141, 37 * s], [470, -88, 34 * s], [502, -34, 30 * s]], 9.5); });
    tube([[160, -160, -38], [160, -160, 38]], 7.5); tube([[384, -160, -38], [384, -160, 38]], 7.5);
    g.userData.mats = [mat, rail]; return g;
  }

  // ------------------------------------------------------------------ studio
  function studioEnv(renderer) {
    var s = new THREE.Scene(), junk = [];
    function box(w, h, x, y, z, v, tint) {
      var g = new THREE.PlaneGeometry(w, h), m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); m.color.setRGB(v, v * (tint ? 0.98 : 1), v * (tint || 1)); var o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); junk.push(g, m);
    }
    var g = new THREE.SphereGeometry(20, 24, 16), p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (var i = 0; i < p.count; i++) { var y = p.getY(i) / 20, v = y > 0 ? mix(0.34, 0.3, y) : mix(0.34, 0.16, min(1, -y * 2)); c[i * 3] = v; c[i * 3 + 1] = v; c[i * 3 + 2] = v * 1.02; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); var m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }); s.add(new THREE.Mesh(g, m)); junk.push(g, m);
    box(11, 3.2, -1, 10, 1, 2.6, 0.97); box(11, 3, 2, 4, 12, 4.4); box(11, 2.6, 0, 4.5, -12, 4.6); box(3, 7, -13, 4, 3, 3.4); box(3, 7, 13, 4.5, -2, 3.2, 0.97);
    var gen = new THREE.PMREMGenerator(renderer), rt = gen.fromScene(s, 0.025, 0.1, 100); gen.dispose(); junk.forEach(function (j) { j.dispose(); });
    return rt;
  }
  function floorShadow() {
    var c = canvas(512, 256), g = c.getContext('2d');
    function blob(x, y, rx, ry, a) { g.save(); g.translate(x, y); g.scale(rx, ry); var k = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (var i = 0; i <= 8; i++) { var t = i / 8; k.addColorStop(t, 'rgba(0,0,0,' + (a * Math.pow(1 - smooth(t), 1.3)).toFixed(4) + ')'); } g.fillStyle = k; g.fillRect(-1, -1, 2, 2); g.restore(); }
    blob(256, 128, 250, 120, 0.4); blob(230, 128, 160, 62, 0.34); blob(226, 105, 100, 13, 0.42); blob(226, 151, 100, 13, 0.42);
    var m = new THREE.Mesh(new THREE.PlaneGeometry(1000, 420), new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, depthWrite: false, toneMapped: false }));
    m.rotation.x = -PI / 2; m.position.set(320, -170, 0); m.renderOrder = -1; return m;
  }

  // ------------------------------------------------------------------ viewer
  var NOLOAD = 'The 3D viewer could not load. Check your connection and reload the page.';
  function needThree() { if (!global.THREE || !THREE.WebGLRenderer) throw new Error(NOLOAD); }
  var VIEWS = { three: [0.62, 0.62, 0.86], side: [0.0, 0.1, 1], top: [0, 1, 0.012], nose: [-1, 0.42, 0.16], rear: [1, 0.6, 0.12], seam: [0.42, 0.62, 0.9] };

  function create(container, cfg, opts) {
    opts = opts || {}; needThree();
    if (!container || !container.appendChild) throw new Error('The 3D viewer needs a place on the page to draw in.');
    if (!THREE.OrbitControls) throw new Error(NOLOAD);
    var el = document.createElement('canvas'), want = { alpha: true, antialias: true, premultipliedAlpha: true, stencil: false, powerPreference: 'high-performance' }, gl = null, NOGL = 'This browser cannot show 3D. Turn on hardware acceleration or try another browser.';
    try { gl = el.getContext('webgl2', want) || el.getContext('webgl', want) || el.getContext('experimental-webgl', want); } catch (e) { gl = null; }
    if (!gl) throw new Error(NOGL);
    var renderer; try { renderer = new THREE.WebGLRenderer({ canvas: el, context: gl, alpha: true, antialias: true }); } catch (e) { throw new Error(NOGL); }
    renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = EXPOSURE;
    renderer.setClearColor(0x000000, 0); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;

    var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 20, 6000), env = studioEnv(renderer);
    scene.environment = env.texture;
    var model = new SeatModel(cfg, aces), body = buildBody(), floor = floorShadow(), sun = new THREE.DirectionalLight(0xffffff, 0.62), rim = new THREE.DirectionalLight(0xffffff, 0.22);
    scene.add(model.group, body, floor, sun, sun.target, rim);
    sun.position.set(90, 640, 330); sun.target.position.set(300, -30, 0); rim.position.set(500, 300, -600); sun.castShadow = true;
    var sc = sun.shadow.camera; sc.left = -390; sc.right = 390; sc.top = 260; sc.bottom = -260; sc.near = 100; sc.far = 1300; sun.shadow.mapSize.set(2048, 1024); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 1.1; sun.shadow.radius = 2.2;

    el.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent';
    el.tabIndex = 0; el.setAttribute('role', 'img'); el.setAttribute('aria-label', opts.label || '3D view of the seat. Arrow keys turn it, plus and minus zoom.');
    container.appendChild(el);

    var ctl = new THREE.OrbitControls(cam, el);
    ctl.enableDamping = true; ctl.dampingFactor = 0.09; ctl.rotateSpeed = 0.75; ctl.zoomSpeed = 0.9; ctl.panSpeed = 0.9; ctl.screenSpacePanning = true;
    ctl.minDistance = 170; ctl.maxDistance = 2600; ctl.minPolarAngle = 0.012; ctl.maxPolarAngle = PI * 0.56;

    var dead = false, raf = 0, dirty = true, still = 0, anim = null, spinning = false, lastT = 0, touched = false, curView = 'three', pend = { shell: false, ribs: false, text: false }, lastBuild = 0, ex = 0, pickCb = null, W = 0, H = 0, frames = 0, frameMs = 0, visible = true;
    var reduce = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

    function invalidate() { dirty = true; if (!raf && !dead) raf = requestAnimationFrame(tick); }
    function flush() {
      if (!(pend.shell || pend.ribs || pend.text)) return;
      if (pend.shell || pend.ribs) { model.rebuild(pend.shell, pend.ribs); renderer.shadowMap.needsUpdate = true; } else model.drawText();
      pend.shell = pend.ribs = pend.text = false; lastBuild = now(); dirty = true;
    }
    function tick(t) {
      raf = 0; if (dead) return;
      var dt = min(0.06, lastT ? (t - lastT) / 1000 : 0.016), more = false; lastT = t;
      if (pend.shell || pend.ribs || pend.text) { if (now() - lastBuild >= max(30, model.times.total * 1.5)) flush(); else more = true; }
      if (anim) { stepAnim(t); more = true; dirty = true; }
      else {
        if (spinning && visible) { var o = cam.position.clone().sub(ctl.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.42); cam.position.copy(ctl.target).add(o); more = true; dirty = true; }
        if (ctl.update()) { dirty = true; still = 0; } else still++;
        keepTarget();
      }
      if (dirty) { draw(); dirty = false; }
      if (more || still < 6) { if (!raf) raf = requestAnimationFrame(tick); } else lastT = 0;
    }
    function draw() { if (!W || !H) return; var t = now(); renderer.render(scene, cam); frames++; frameMs = now() - t; }
    function keepTarget() {
      var t = ctl.target, x = clamp(t.x, -40, 680), y = clamp(t.y, -160, 70 + ex * 200), z = clamp(t.z, -130, 130);
      if (x !== t.x || y !== t.y || z !== t.z) { cam.position.x += x - t.x; cam.position.y += y - t.y; cam.position.z += z - t.z; t.set(x, y, z); dirty = true; }
    }

    // ---- framing
    function hull() {
      var a = [], up = ex * 150, st = model.cfg.step;
      [-1, 1].forEach(function (z) { a.push([-22, 0, 45 * z], [0, 22 + up, 50 * z], [235, up, 82 * z], [235, -96, 84 * z], [80, -168, 48 * z], [560, -168, 44 * z], [575, 24 + st + up, 62 * z], [662, 6, 32 * z]); });
      return a.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); });
    }
    function frame(name) {
      var asp = W && H ? W / H : 1.4, d = VIEWS[name] || VIEWS.three, dir = new THREE.Vector3(d[0], d[1], d[2]), tall = clamp((1.25 - asp) / 0.65, 0, 1), c = new THREE.Vector3(300, -45 + ex * 60, 0), dist = 900, i, k;
      if (name === 'three') dir.set(mix(d[0], 0.86, tall), mix(d[1], 0.86, tall), mix(d[2], 0.52, tall));
      if (name === 'top' && asp < 0.95) dir.set(0.012, 1, 0);        // nose up on a tall screen
      dir.normalize();
      if (name === 'seam') { var p = [0, 0, 0], n = [0, 0, 0]; model.S.S(300, 66, p, n); return { t: new THREE.Vector3(p[0], p[1] + ex * 150, p[2]), dir: dir, dist: 330 * max(1, 0.9 / asp) }; }
      var h = hull(), tv = Math.tan(cam.fov * PI / 360), th = tv * asp, r = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(), u = new THREE.Vector3().crossVectors(dir, r), v = new THREE.Vector3(), pad = opts.padding || 1.07;
      for (k = 0; k < 6; k++) {
        var x0 = 9, x1 = -9, y0 = 9, y1 = -9; dist = 0;
        for (i = 0; i < h.length; i++) { v.copy(h[i]).sub(c); var f = v.dot(dir); dist = max(dist, abs(v.dot(r)) / th + f, abs(v.dot(u)) / tv + f); }
        dist *= pad;
        for (i = 0; i < h.length; i++) { v.copy(h[i]).sub(c); var w = dist - v.dot(dir), a = v.dot(r) / w, b = v.dot(u) / w; x0 = min(x0, a); x1 = max(x1, a); y0 = min(y0, b); y1 = max(y1, b); }
        c.addScaledVector(r, (x0 + x1) / 2 * dist).addScaledVector(u, (y0 + y1) / 2 * dist);
      }
      return { t: c, dir: dir, dist: dist };
    }
    function place(f) { ctl.target.copy(f.t); cam.position.copy(f.t).addScaledVector(f.dir, f.dist); cam.lookAt(f.t); ctl.update(); }
    function sph() { return new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)); }
    function view(name) {
      if (!VIEWS[name]) name = 'three'; curView = name; setSpin(false); touched = false;
      var f = frame(name); ctl.enableDamping = false; ctl.update(); ctl.enableDamping = true;   // drop any leftover spin
      if (reduce.matches || !W) { anim = null; place(f); invalidate(); return; }
      var a = sph(), b = new THREE.Spherical().setFromVector3(f.dir.clone().multiplyScalar(f.dist)), d = b.theta - a.theta;
      while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI;
      anim = { a: a, b: b, d: d, t0: ctl.target.clone(), t1: f.t, s: 0, ms: 750 }; invalidate();
    }
    function stepAnim(t) {
      if (!anim.s) anim.s = t; var k = clamp((t - anim.s) / anim.ms, 0, 1), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, s = new THREE.Spherical(Math.exp(mix(Math.log(anim.a.radius), Math.log(anim.b.radius), e)), mix(anim.a.phi, anim.b.phi, e), anim.a.theta + anim.d * e);
      ctl.target.lerpVectors(anim.t0, anim.t1, e); cam.position.setFromSpherical(s).add(ctl.target); cam.lookAt(ctl.target);
      if (k >= 1) { anim = null; still = 0; }
    }
    function setSpin(on) { on = !!on; if (on === spinning) return; spinning = on; if (on) { anim = null; touched = true; } if (opts.onSpin) opts.onSpin(on); invalidate(); }
    ctl.addEventListener('change', invalidate);
    ctl.addEventListener('start', function () { anim = null; touched = true; setSpin(false); el.style.cursor = 'grabbing'; invalidate(); });
    ctl.addEventListener('end', function () { el.style.cursor = 'grab'; still = 0; invalidate(); });

    // ---- keys
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var th = 0, ph = 0, z = 1, k = e.key;
      if (k === 'ArrowLeft') th = -0.14; else if (k === 'ArrowRight') th = 0.14; else if (k === 'ArrowUp') ph = -0.1; else if (k === 'ArrowDown') ph = 0.1; else if (k === '+' || k === '=') z = 0.88; else if (k === '-' || k === '_') z = 1.136; else return;
      e.preventDefault(); anim = null; touched = true; setSpin(false);
      var s = sph(); s.theta += th; s.phi = clamp(s.phi + ph, ctl.minPolarAngle, ctl.maxPolarAngle); s.radius = clamp(s.radius * z, ctl.minDistance, ctl.maxDistance);
      cam.position.setFromSpherical(s).add(ctl.target); cam.lookAt(ctl.target); still = 0; invalidate();
    }
    el.addEventListener('keydown', onKey);

    // ---- tap to pick
    var down = null, fingers = {}, ray = new THREE.Raycaster();
    function onDown(e) { fingers[e.pointerId] = 1; down = Object.keys(fingers).length === 1 && !e.button ? { x: e.clientX, y: e.clientY, t: now(), id: e.pointerId, ok: true } : null; }
    function onMove(e) { if (down && e.pointerId === down.id && Math.hypot(e.clientX - down.x, e.clientY - down.y) > (e.pointerType === 'touch' ? 9 : 5)) down.ok = false; }
    function onUp(e) {
      delete fingers[e.pointerId]; var d = down; if (!d || d.id !== e.pointerId) return; down = null;
      if (e.type !== 'pointerup' || !d.ok || now() - d.t > 600 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 9) return;
      var z = zoneAt(e.clientX, e.clientY); if (z && pickCb) pickCb(z);
    }
    function zoneAt(cx, cy) {
      var r = el.getBoundingClientRect(), m = model.mesh, list = [m.top, m.sides, m.ribs, m.thread, m.shoulders, m.foam, m.pan].filter(function (o) { return o && o.visible; }).concat(body.children);
      scene.updateMatrixWorld(); cam.updateMatrixWorld(); ray.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), cam);
      var hit = ray.intersectObjects(list, false)[0]; if (!hit) return null; var z = hit.object.userData.zone; return z === 'foam' || z === 'pan' ? null : z;
    }
    el.addEventListener('pointerdown', onDown); global.addEventListener('pointermove', onMove, { passive: true }); global.addEventListener('pointerup', onUp); global.addEventListener('pointercancel', onUp);

    // ---- size
    function resize() {
      var w = Math.round(container.clientWidth), h = Math.round(container.clientHeight), dpr = min(global.devicePixelRatio || 1, 2);
      if (dead || !w || !h || (w === W && h === H && renderer.getPixelRatio() === dpr)) return;
      var first = !W, old = cam.aspect; W = w; H = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      if (first || !touched) { anim = null; place(frame(curView)); }
      else if (cam.aspect < old) { var s = sph(); s.radius = clamp(s.radius * min(1.6, old / cam.aspect), ctl.minDistance, ctl.maxDistance); cam.position.setFromSpherical(s).add(ctl.target); }
      draw(); invalidate();
    }
    var ro = global.ResizeObserver ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(container); global.addEventListener('resize', resize);
    var io = global.IntersectionObserver ? new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; if (visible) invalidate(); }) : null; if (io) io.observe(el);
    function lost(e) { e.preventDefault(); }
    function back() { env = studioEnv(renderer); scene.environment = env.texture; renderer.shadowMap.needsUpdate = true; invalidate(); }
    el.addEventListener('webglcontextlost', lost); el.addEventListener('webglcontextrestored', back);

    function bodyColour() { var c = aces(model.cfg.body), m = body.userData.mats; m[0].color.copy(c).multiplyScalar(1.18); m[1].color.copy(c).multiplyScalar(0.74); }
    bodyColour(); renderer.shadowMap.needsUpdate = true; resize(); invalidate();

    function explode(v) {
      v = clamp(Number(v) || 0, 0, 1); if (v === ex) return; var d = v - ex; ex = v; flush();
      model.cover.position.y = 150 * v; model.mesh.foam.position.y = 62 * v; model.mesh.pan.position.y = 8 * v; model.needFoam(v > 0);
      if (!touched && !anim) place(frame(curView)); else { ctl.target.y += d * 55; cam.position.y += d * 55; if (anim) { anim.t0.y += d * 55; anim.t1.y += d * 55; } }
      renderer.shadowMap.needsUpdate = true; invalidate();
    }
    function snapshot(w, h) {
      w = clamp(Math.round(w || 1200), 16, 4096); h = clamp(Math.round(h || w * 0.75), 16, 4096); flush();
      var pr = renderer.getPixelRatio(), asp = cam.aspect, out = canvas(w, h), g = out.getContext('2d'), k = min(1, renderer.capabilities.maxTextureSize / max(w, h));
      renderer.setPixelRatio(1); renderer.setSize(Math.round(w * k), Math.round(h * k), false); cam.aspect = w / h; cam.zoom = min(1, (w / h) / asp); cam.updateProjectionMatrix(); renderer.render(scene, cam);
      if (opts.background) g.fillStyle = opts.background; else { var q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#F4F5F6'); q.addColorStop(1, '#D9DCDF'); g.fillStyle = q; }
      g.fillRect(0, 0, w, h); g.drawImage(el, 0, 0, w, h); var url = out.toDataURL('image/jpeg', 0.92);
      cam.aspect = asp; cam.zoom = 1; cam.updateProjectionMatrix(); renderer.setPixelRatio(pr); if (W) { renderer.setSize(W, H, false); draw(); } return url;
    }

    return {
      canvas: el,
      set: function (part) {
        if (dead || !part) return; var d = model.merge(part); if (!d.any) return;
        pend.shell = pend.shell || d.shell; pend.ribs = pend.ribs || d.ribs; pend.text = pend.text || d.text; bodyColour(); invalidate();
      },
      get: function () { return normalise(model.cfg); },
      view: function (n) { if (!dead) view(n); },
      spin: function (on) { if (!dead) setSpin(on); },
      explode: function (v) { if (!dead) explode(v); },
      snapshot: snapshot,
      pick: function (cb) { pickCb = typeof cb === 'function' ? cb : null; },
      zoneAt: zoneAt,
      fits: function (c) { return fits(c, model.cfg); },
      stats: function () { return { build: Object.assign({}, model.times), frames: frames, frameMs: frameMs, triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, stitches: model.mesh.thread.count, ribs: model.plan.ribs.slice(), spinning: spinning }; },
      _: { scene: scene, camera: cam, controls: ctl, model: model, renderer: renderer, flush: flush, draw: draw, body: body },
      dispose: function () {
        if (dead) return; dead = true; if (raf) cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect(); global.removeEventListener('resize', resize);
        global.removeEventListener('pointermove', onMove); global.removeEventListener('pointerup', onUp); global.removeEventListener('pointercancel', onUp); el.removeEventListener('webglcontextlost', lost); el.removeEventListener('webglcontextrestored', back);
        ctl.dispose(); model.dispose(); body.children.forEach(function (o) { o.geometry.dispose(); o.material.dispose(); }); floor.geometry.dispose(); floor.material.map.dispose(); floor.material.dispose(); env.dispose(); renderer.dispose();
        if (el.parentNode) el.parentNode.removeChild(el);
      }
    };
  }

  global.SeatEngine = { create: create, buildSeatGroup: buildSeatGroup, fits: function (cfg) { return fits(cfg); }, defaults: normalise(null), exposure: EXPOSURE, version: '1.0' };
})(window);
