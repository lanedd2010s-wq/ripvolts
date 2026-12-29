/* Gear and speed calculator: window.BikeGear
   calc({front, rear, stockFront, stockRear, tireOD, stockTireOD, stockTopMph})
     -> {ratio, stockRatio, pullPct, speedPct, estTopMph|null, chainLinksDelta, words}

   The math:  speed change = (stock ratio / new ratio) x (new tire size / stock tire size).   Pull is the inverse.
   ratio = rear teeth / front teeth. It assumes the motor still reaches the same top rpm.
   estTopMph is an upper guess, not a promise: the controller can hold the bike lower, whatever the gearing.

   Anything left out counts as "not changed". If only one sprocket count is known, the answer still works for that
   sprocket, because the other one cancels out. If a changed part has no known stock size, the answer is null, never a guess.

   Extra inputs, all optional:
     firstStage, stockFirstStage   ratio of a first belt or gearbox (2.2 means 2.2 to 1). Left alone, it cancels out.
     drive: "hub"                  the motor sits in the wheel. The chain is only for the pedals, so sprockets don't
                                   change motor speed. Only the tire does. The pedal change comes back as pedalPct.
     drive: "pedals"               no motor on the chain: words talk about pedaling, not top speed.
   Extra outputs: known (bool), missing [names], ratioTotal, chainLinksRaw, pedalPct, tirePct, limits [short notes].

   fromInfo(info, {front, rear, tireOD, firstStage}, version)  fills the stock numbers from bikes/<id>/info.js.
   stock(info, version)   that version's numbers. tireOD("80/100-19")   size in mm.   */
(function () {
  "use strict";

  function num(v) {
    if (typeof v === "string") { var m = v.trim().match(/^\d+(\.\d+)?/); v = m ? parseFloat(m[0]) : NaN; }
    return typeof v === "number" && isFinite(v) && v > 0 ? v : null;
  }
  function given(v) { return v !== undefined && v !== null && v !== ""; }
  function round(v, places) { var k = Math.pow(10, places || 0), r = Math.round(v * k) / k; return r === 0 ? 0 : r; }
  function pct(factor) { return round((factor - 1) * 100, 1); }
  function near(p) { return Math.abs(p) < 0.5; }

  /* One changed part against stock. Returns the factor new/stock: 1 = same, null = can't tell. */
  function change(now, stock, name, missing) {
    if (!given(now)) return 1;
    var n = num(now), s = num(stock);
    if (n === null) { missing.push(name); return null; }
    if (s === null) { missing.push("stock " + name); return null; }
    return n / s;
  }

  /* Links to add (+) or take out (-). A chain wraps half of each sprocket, so 2 more teeth need about 1 more link.
     Chains are cut in pairs of links. Rounds up, so a chain is never called long enough when it is not. */
  function linksFor(raw) {
    if (Math.abs(raw) <= 0.5) return 0;
    var v = Math.ceil((raw - 0.4) / 2) * 2;
    return v === 0 ? 0 : v;
  }

  function calc(o) {
    o = o || {};
    var hub = o.drive === "hub", pedals = o.drive === "pedals", missing = [], limits = [];
    var sf = num(o.stockFront), sr = num(o.stockRear);
    var f = given(o.front) ? num(o.front) : sf, r = given(o.rear) ? num(o.rear) : sr;

    var gearMissing = [];
    var kf = change(o.front, o.stockFront, "front tooth count", gearMissing);
    var kr = change(o.rear, o.stockRear, "rear tooth count", gearMissing);
    var ks = change(o.firstStage, o.stockFirstStage, "belt or gearbox ratio", gearMissing);
    var kt = change(o.tireOD, o.stockTireOD, "tire size", missing);
    /* how much shorter the gearing got: 1.1 = 10% shorter */
    var gear = kf === null || kr === null || ks === null ? null : kr * ks / kf;
    var gearUsed = hub ? 1 : gear;
    if (!hub) missing = gearMissing.concat(missing);

    var known = gearUsed !== null && kt !== null;
    var speed = known ? kt / gearUsed : null;
    var top = num(o.stockTopMph);
    var ratio = f && r ? r / f : null, stockRatio = sf && sr ? sr / sf : null;
    var stage = num(o.firstStage) || num(o.stockFirstStage);

    var raw = null;
    if ((!given(o.front) || (f && sf)) && (!given(o.rear) || (r && sr))) {
      raw = ((given(o.rear) ? r - sr : 0) + (given(o.front) ? f - sf : 0)) / 2;
    }

    var out = {
      ratio: ratio === null ? null : round(ratio, 2),
      stockRatio: stockRatio === null ? null : round(stockRatio, 2),
      ratioTotal: ratio !== null && stage ? round(ratio * stage, 2) : null,
      pullPct: known ? pct(1 / speed) : null,
      speedPct: known ? pct(speed) : null,
      tirePct: kt === null ? null : pct(kt),
      pedalPct: hub && gear !== null && kt !== null ? pct(kt / gear) : null,
      estTopMph: known && top !== null && !pedals ? Math.round(top * speed) : null,
      chainLinksDelta: raw === null ? null : linksFor(raw),
      chainLinksRaw: raw === null ? null : round(raw, 1),
      known: known,
      missing: missing,
      limits: limits
    };

    if (known && out.speedPct > 0 && !pedals) limits.push("The motor needs enough power to reach the higher speed, so the real gain can be smaller.");
    if (out.estTopMph !== null) limits.push("Top speed is an estimate worked out from the published number. Rider weight, hills and battery charge change it. The bike can't go faster than its controller allows.");
    if (given(o.tireOD) && kt !== null && !near(out.tirePct)) limits.push("Check that the new tire clears the frame, fork and fender.");
    out.words = words(o, out, { f: f, r: r, sf: sf, sr: sr, hub: hub, pedals: pedals });
    return out;
  }

  function side(p, more, less) { return "about " + Math.max(1, Math.round(Math.abs(p))) + "% " + (p > 0 ? more : less); }

  function words(o, out, t) {
    var bits = [], parts = [];
    if (given(o.rear) && t.r && t.r !== t.sr) parts.push(t.sr ? t.r + " teeth in back instead of " + t.sr : t.r + " teeth in back");
    if (given(o.front) && t.f && t.f !== t.sf) parts.push(t.sf ? t.f + " teeth in front instead of " + t.sf : t.f + " teeth in front");
    if (out.tirePct && !near(out.tirePct)) parts.push(out.tirePct > 0 ? "a taller tire" : "a shorter tire");

    if (!out.known) {
      var stockGap = out.missing.filter(function (m) { return m.indexOf("stock ") === 0; }).map(function (m) { return m.slice(6); });
      if (stockGap.length) return "We can't work this out yet. The stock " + stockGap.join(" and ") + (stockGap.length > 1 ? " are" : " is") + " not published. Check your bike and type it in.";
      return "We can't work this out. Check the " + (out.missing.join(" and ") || "numbers") + " you typed in.";
    }
    var lead = parts.length ? parts.join(" and ") + ": " : "";
    lead = lead.charAt(0).toUpperCase() + lead.slice(1);

    if (t.hub) {
      bits.push(near(out.speedPct) ? lead + "no change to motor speed." : lead + side(out.speedPct, "more", "less") + " top speed and " + side(out.pullPct, "more", "less") + " pull.");
      if (out.pedalPct !== null && !near(out.pedalPct) && !near(out.pedalPct - out.speedPct)) bits.push(out.pedalPct > 0 ? "Pedaling gets harder but goes farther each turn." : "Pedaling gets easier but goes less far each turn.");
      bits.push("The motor is in the wheel, so sprockets only change the pedals.");
    } else if (t.pedals) {
      bits.push(near(out.speedPct) ? lead + "pedaling feels the same." : lead + (out.speedPct > 0 ? "pedaling gets harder, and each turn goes " + side(out.speedPct, "farther", "less far") + "." : "pedaling gets easier, and each turn goes " + side(out.speedPct, "farther", "less far") + "."));
    } else if (near(out.speedPct)) {
      bits.push(parts.length ? lead + "almost no change in speed or pull." : "Same gearing as stock.");
    } else {
      bits.push(lead + side(out.speedPct, "more", "less") + " top speed and " + side(out.pullPct, "more", "less") + " pull.");
    }
    bits[0] = bits[0].charAt(0).toUpperCase() + bits[0].slice(1);
    if (out.estTopMph !== null && !near(out.speedPct)) bits.push(out.speedPct > 0
      ? "Estimated top speed: " + out.estTopMph + " mph at the very most. The controller can hold it lower, and new gearing does not change that."
      : "Estimated top speed: about " + out.estTopMph + " mph.");
    if (out.chainLinksDelta) bits.push("Chain: about " + Math.abs(out.chainLinksDelta) + " links " + (out.chainLinksDelta > 0 ? "longer" : "shorter") + " than stock.");
    return bits.join(" ");
  }

  /* Outside size of a tire in mm, worked out from the size printed on it.
     80/100-19 is exact by the size rule. Inch sizes like 3.0-18 or 12 x 3 are close, not exact. */
  function tireOD(size) {
    var s = String(size || "").replace(/[×x*]/gi, "x").replace(/\s+/g, "");
    var m = s.match(/^(\d{2,3})\/(\d{2,3})-?[A-Z]*-?(\d{1,2}(?:\.\d)?)/i);
    if (m) return Math.round(m[3] * 25.4 + 2 * m[1] * m[2] / 100);
    m = s.match(/^(\d(?:\.\d+)?)-(\d{1,2})/);                 /* 3.0-18: width, rim */
    if (m) return Math.round(m[2] * 25.4 + 2 * m[1] * 25.4);
    return null;
  }

  /* Numbers for one version of a bike: the main ones, with info.byVersion[version] on top. */
  function stock(info, version) {
    info = info || {};
    var v = (version && info.byVersion && info.byVersion[version]) || {};
    var out = {};
    ["volts", "peakW", "topSpeedMph", "weightLb", "seatIn", "wheelbaseIn", "tireOD"].forEach(function (k) { out[k] = v[k] !== undefined ? v[k] : (info[k] === undefined ? null : info[k]); });
    out.gearing = Object.assign({}, info.gearing || {}, v.gearing || {});
    return out;
  }

  function fromInfo(info, now, version) {
    var s = stock(info, version), g = s.gearing; now = now || {};
    var out = calc({
      front: now.front, rear: now.rear, tireOD: now.tireOD, firstStage: now.firstStage,
      stockFront: given(now.stockFront) ? now.stockFront : g.front,
      stockRear: given(now.stockRear) ? now.stockRear : g.rear,
      stockTireOD: given(now.stockTireOD) ? now.stockTireOD : s.tireOD && s.tireOD.rear_mm,
      stockFirstStage: g.firstStage && g.firstStage.ratio,
      stockTopMph: s.topSpeedMph && s.topSpeedMph.value,
      drive: g.drive
    });
    /* a stock count that is only a guess makes the whole answer a guess, so say so */
    [["front", g.frontConfidence, now.stockFront], ["rear", g.rearConfidence, now.stockRear]].forEach(function (x) {
      if (!out.known || g.drive === "hub" || !given(now[x[0]]) || given(x[2]) || !g[x[0]] || (x[1] !== "guess" && x[1] !== "photo")) return;
      var t = "The stock " + x[0] + " count of " + g[x[0]] + " teeth is " + (x[1] === "guess" ? "our guess" : "counted from a photo") + ", so count yours.";
      out.limits.push(t); out.words += " " + t;
    });
    return out;
  }

  window.BikeGear = { calc: calc, fromInfo: fromInfo, stock: stock, tireOD: tireOD };
})();
