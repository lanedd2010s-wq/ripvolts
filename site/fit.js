/* Will it fit? window.BikeFit (see CONTRACT3.md)
   check({bikeId, catalog, geo, info, state}) -> [{level, slots, title, text, fix, source}], worst first, never more than six.
     stop  = these parts can't work together. fix is one tap when there is one.
     check = measure something or ask the seller. The text says what.
     tip   = good to know.
   badge(bikeId, slot, variantId, ctx) -> {level, text}: one short line for a part card. ctx takes the same fields as check().
   Everything comes from the bike's own parts list. When the list doesn't know, the text says so or asks for a measurement.
   Sizes we worked out ourselves are always written with "about" or "likely". */
(function () {
  'use strict';
  const MAX = 6;
  const own = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
  const uniq = a => [...new Set(a)];
  const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
  const nice = s => s.replace(/([A-Z])/g, ' $1').toLowerCase().trim();
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const num = x => { if (x && typeof x === 'object') x = x.value; const m = typeof x === 'number' ? [x] : /\d+(\.\d+)?/.exec(String(x ?? '')); return m && isFinite(+m[0]) ? +m[0] : null };
  const link = u => typeof u === 'string' && /^https?:\/\//.test(u) ? u : null;
  const near = (a, b, d) => Math.abs(a - b) <= d;

  /* ---- what each part belongs to ---- */
  const SYS = {
    brakes: ['frontDisc', 'rearDisc', 'frontCaliper', 'rearCaliper', 'brakeHoses', 'leverL', 'leverR'],
    steering: ['fork', 'tripleClamps', 'handlebar', 'risers', 'steeringDamper'],
    suspension: ['fork', 'shock', 'linkage', 'swingarm'],
    power: ['battery', 'motor', 'controller'],
    axles: ['frontAxle', 'rearAxle', 'axleBlocks']
  };
  const SAFE = {
    brakes: 'Brakes keep you safe: have a mechanic fit them, and test them slowly before you ride.',
    steering: 'Steering keeps you safe: have a mechanic fit it, then turn the bars all the way both ways. No hose or wire may pull tight.',
    suspension: 'Suspension holds you up: have a mechanic fit it and check every bolt.',
    power: 'A wrong match can start a fire. Have a mechanic do the wiring.',
    axles: 'The axle holds your wheel on: match its thickness and length to your old one, and have a mechanic tighten it.'
  };
  const safeOf = s => Object.keys(SYS).filter(k => SYS[k].includes(s));
  const GROUPS = [['power', 'Power parts', ['battery', 'motor', 'controller', 'wiring', 'chargePort', 'display', 'throttle', 'primaryDrive', 'batteryTray', 'motorCover']],
    ['brakes', 'Brakes', SYS.brakes], ['chain', 'Chain and sprockets', ['chain', 'rearSprocket', 'driveSprocket', 'chainGuide', 'chainGuard']],
    ['front', 'Steering and suspension', ['handlebar', 'risers', 'fork', 'tripleClamps', 'steeringDamper', 'shock', 'linkage', 'swingarm']],
    ['wheels', 'Wheels and tires', ['frontTire', 'frontRim', 'frontSpokes', 'frontHub', 'frontAxle', 'rearTire', 'rearRim', 'rearSpokes', 'rearHub', 'rearAxle', 'axleBlocks']]];
  const groupOf = i => i.key === 'power' ? 'power' : /^links/.test(i.key) ? 'chain' : (GROUPS.find(g => g[2].includes(i.slots[0])) || ['other'])[0];
  const FRONT = ['frontRim', 'frontSpokes', 'frontHub'], REAR = ['rearRim', 'rearSpokes', 'rearHub'], WHEEL = [...FRONT, ...REAR];
  /* parts of one product that only work together. Any other half-used set is just money, so it is a tip. */
  const ONE = [FRONT, REAR, ['fork', 'tripleClamps', 'risers', 'frontDisc', 'frontAxle'], ['battery', 'motor', 'controller', 'wiring', 'display', 'throttle'],
    ['shock', 'linkage'], ['frontCaliper', 'brakeHoses'], ['rearCaliper', 'brakeHoses'], ['rearAxle', 'axleBlocks']];
  /* the bike can't be ridden without these */
  const MUST = ['frame', 'swingarm', 'shock', 'linkage', 'fork', 'tripleClamps', 'handlebar', 'risers', 'grips', 'throttle', 'leverL', 'leverR', 'seat', 'axleBlocks', 'fasteners',
    'frontTire', 'frontRim', 'frontSpokes', 'frontHub', 'frontAxle', 'rearTire', 'rearRim', 'rearSpokes', 'rearHub', 'rearAxle', 'frontDisc', 'rearDisc', 'frontCaliper', 'rearCaliper', 'brakeHoses',
    'rearSprocket', 'driveSprocket', 'chain', 'primaryDrive', 'motor', 'battery', 'controller', 'wiring'];
  const NOUN = [[/linkage/, 'linkage'], [/shock/, 'shock'], [/controller/, 'controller'], [/stem|bar mount|risers?/, 'risers'], [/\bbars?\b|handlebar/, 'handlebar'], [/triple clamps?/, 'tripleClamps'],
    [/fork/, 'fork'], [/sprocket/, 'rearSprocket'], [/motor/, 'motor'], [/battery/, 'battery'], [/seat/, 'seat']];

  /* ---- reading a variant ---- */
  const COVER = /sleeve|not a new (shock|bar)|not a shock|decals?\b.*\bonly|bar pad|controller cover|a cover only/i;
  const base = v => v.name.replace(/\s*\(.*\)$/, '').replace(/\b(front|rear|left|right)\b/gi, '').replace(/\s+/g, ' ').trim();
  const text = v => (v?.name || '') + '. ' + (v?.note || '');
  const isCover = (s, v) => ['shock', 'handlebar', 'controller', 'fork'].includes(s) && COVER.test(text(v));
  const gone = v => /^\s*(sold out|out of stock)/i.test(v?.stock || '') || (typeof v?.price === 'string' && /sold out/i.test(v.price));
  const late = v => /^\s*(back.?order|pre-?order)/i.test(v?.stock || '');
  const shown = v => v.fit === 'stock' || v.fit === 'confirmed';
  const cut = new Map(), sentences = t => { let a = cut.get(t); if (!a) { if (cut.size > 4000) cut.clear(); cut.set(t, a = (t || '').split(/(?<=[.!?])\s+(?=[A-Z0-9'"$])/).map(x => x.trim()).filter(Boolean)) } return a };
  const drawnSize = v => /sizes?\b[^.]*\bnot (shown|stated|listed|published)|ask[^.]*\bsizes?\b|which size you get|exact size not published|\bdrawn (as|at) \d/i.test(v.note || '');
  const inches = v => {
    if (!v) return null; const n = v.name || '', p = v.params || {};
    if (num(p.rimIn) && !drawnSize(v)) return num(p.rimIn);
    const m = /\d+\/\d+-(\d{1,2})\b|\b\d\.\d+\s?(?:-|x)\s?(\d{2})\b|\b(\d{1,2}) x \d(?:\.\d+)? inch|(?<![.\d\/])(\d{1,2})[ -]inch|\b(\d\d)\/\5 inch/i.exec(n);
    const x = m ? +(m[1] || m[2] || m[3] || m[4] || m[5]) : null; return x >= 6 && x <= 23 ? x : null;
  };
  const tireWidth = v => {
    if (!v || /not published|drawn (as|at) \d|widths/i.test(v.note || '')) return null;
    const m = /(\d{2,3})\/\d{2,3}-\d/.exec(v.name || ''); return m ? +m[1] : num(v.params?.width);
  };
  const teethOf = v => {
    if (!v || /tooth count not stated|how many teeth|teeth[^.]*not stated|\d+ to \d+ teeth|tooth count on|sizes not stated/i.test(v.note || '')) return null;
    return num(v.params?.teeth) || num((/\b(\d{1,2})\s?T\b/.exec(v.name || '') || [])[1]);
  };
  const linksOf = v => num((/(\d{2,3})[ -]links?\b/i.exec(v?.name || '') || [])[1]);
  const clampOf = v => {
    if (!v) return null; if (num(v.params?.clampDia)) return num(v.params.clampDia);
    const m = /\b(31\.8|28\.6|22\.2|22)\s?mm/.exec(v.name || ''); return m ? +m[1] : null;
  };
  const discOf = v => v && !/drawn at|ask[^.]*size|pick your size/i.test(v.note || '') ? num(v.params?.dia) || num((/\b(\d{3})\s?mm/.exec(v.name || '') || [])[1]) : null;
  const voltsIn = t => [...String(t || '').matchAll(/(\d{2,3}(?:\.\d+)?)\s?V\b/g)].map(m => +m[1]);
  const rangeOf = v => { const m = /(\d{2,3})\s?(?:V )?to\s?(\d{2,3})\s?V\b/.exec(v?.note || ''); return m ? [+m[1], +m[2]] : null };
  const YEAR = /^for [^.]*20\d\d[^.]*bikes|^factory part for 20|^for the 20\d\d|bikes only\.?$|named for the 20/i;
  const SET = /^sold (as|in|only)\b|\bsold together\b/i;

  /* ---- one bike, read once ---- */
  const memo = new WeakMap();
  function book(inp) {
    const cat = inp.catalog && inp.catalog.slots ? inp.catalog : { slots: {}, pairs: [] };
    const old = memo.get(cat);
    if (old && old.geo === inp.geo && old.info === inp.info && old.np === (cat.pairs || []).length) return old;
    const B = { cat, geo: inp.geo, info: inp.info, np: (cat.pairs || []).length, by: {}, stock: {}, pairs: [], mates: {}, kits: {} };
    for (const s of Object.keys(cat.slots)) {
      B.by[s] = {}; for (const v of cat.slots[s].variants || []) B.by[s][v.id] ??= v;
      B.stock[s] = (cat.slots[s].variants || []).find(v => v.fit === 'stock')?.id || 'none';
    }
    const day = /^(\d{4})-(\d\d)-(\d\d)/.exec(cat.checked || ''), MONTHS = 'January February March April May June July August September October November December'.split(' ');
    B.when = day ? ` on ${MONTHS[day[2] - 1]} ${+day[3]}, ${day[1]}` : '';
    B.name = s => (cat.slots[s]?.name || nice(s)).replace(/^./, c => c.toLowerCase());
    /* one product can fill several slots: same kit id, or same shop page and price */
    B.short = a => {
      a = uniq(a); const out = [], eat = (ss, n) => { const have = ss.filter(s => own(B.by, s)); if (have.length > 1 && have.every(s => a.includes(s))) { a = a.filter(s => !ss.includes(s)); out.push(n) } };
      const f = FRONT.filter(s => own(B.by, s)), r = REAR.filter(s => own(B.by, s));
      if (f.length > 1 && r.length > 1 && [...f, ...r].every(s => a.includes(s))) eat(WHEEL, 'wheels'); else { eat(FRONT, 'front wheel'); eat(REAR, 'rear wheel') }
      eat(['frontTire', 'rearTire'], 'tires'); eat(['frontDisc', 'rearDisc'], 'brake discs'); eat(['frontCaliper', 'rearCaliper'], 'brake calipers'); eat(['leverL', 'leverR'], 'brake levers'); eat(['sideShrouds', 'sidePanels'], 'side panels');
      return [...out, ...a.map(B.name)];
    };
    /* same shop page and same name = one thing to ask about, even if the list has it in two rows */
    const buys = {}; B.buy = (s, id) => buys[s + '|' + id] ??= (v => !v || v.fit === 'stock' ? 0 : link(v.url) ? v.url + '|' + base(v) : B.pk(s, id))(B.by[s]?.[id]);
    const pks = {}; B.pk = (s, id) => pks[s + '|' + id] ??= (x => x === null ? 0 : x)(pkOf(s, id));
    const pkOf = (s, id) => {
      const v = B.by[s]?.[id]; if (!v || v.fit === 'stock') return null;
      if (v.kitId) return 'k:' + v.kitId + ((cat.slots[s].variants || []).filter(x => x.kitId === v.kitId).length > 1 ? '|' + id : '');
      return link(v.url) ? 'u:' + v.url + '|' + v.price + '|' + base(v) : 'i:' + s + '|' + id;
    };
    for (const s of Object.keys(B.by)) for (const id of Object.keys(B.by[s])) { const v = B.by[s][id]; if (v.kitId && v.fit !== 'stock') (B.kits[B.pk(s, id)] ??= {})[s] ??= id }
    for (const p of cat.pairs || []) {
      if (!p || !p.if || !p.needs) continue;
      const trig = Object.entries(p.if), needs = Object.entries(p.needs).filter(([s]) => own(B.by, s)).map(([s, w]) => [s, [].concat(w)]);
      if (!trig.every(([s]) => own(B.by, s))) continue;
      const set = SET.test(p.why || ''); B.pairs.push({ trig, needs, set, why: p.why || 'These parts need to match.' });
      if (set) for (const [s, w] of trig) for (const id of [].concat(w)) { const m = B.mates[s + '|' + id] ??= {}; for (const [t, ids] of needs) if (ids[0] && own(B.by[t], ids[0])) m[t] ??= ids[0] }
    }
    /* stock numbers, with how sure we are */
    const g = inp.geo?.sizes || {}, sure = k => (inp.geo?.confidence || {})['sizes.' + k] === 'published', gear = inp.info?.gearing || {}, st = s => B.by[s]?.[B.stock[s]];
    const said = (/stock chain has (\d+) links/i.exec((cat.slots.chain?.variants || []).map(v => v.note || '').join(' ')) || [])[1];
    B.links = linksOf(st('chain')) || num(gear.links) || num(said) || (sure('chainLinks') ? num(g.chainLinks) : null);
    B.linksVary = /some[^.]*links/i.test(st('chain')?.note || '');
    B.rear = teethOf(st('rearSprocket')) || (own(gear, 'rear') ? num(gear.rear) : sure('drivenTeeth') ? num(g.drivenTeeth) : null);
    B.front = teethOf(st('driveSprocket')) || (own(gear, 'front') ? num(gear.front) : sure('driveTeeth') ? num(g.driveTeeth) : null);
    B.std = num(st('chain')?.params?.std) || num((/\b(219|420|428|520)\b/.exec(String(gear.chain || '')) || [])[1]);
    B.stdSure = !!B.std && sure('chainPitch') && !/check|both/i.test(st('chain')?.note || '');
    B.rim = { front: inches(st('frontRim')) || (sure('frontRimIn') ? num(g.frontRimIn) : null), rear: inches(st('rearRim')) || (sure('rearRimIn') ? num(g.rearRimIn) : null) };
    B.tireW = { front: tireWidth(st('frontTire')) || (sure('frontTireW') ? num(g.frontTireW) : null), rear: tireWidth(st('rearTire')) || (sure('rearTireW') ? num(g.rearTireW) : null) };
    B.disc = { front: discOf(st('frontDisc')) || (sure('discFront') ? num(g.discFront) : null), rear: discOf(st('rearDisc')) || (sure('discRear') ? num(g.discRear) : null) };
    B.clamp = clampOf(st('risers')) || clampOf(st('handlebar')); B.clampSure = !!clampOf({ name: st('handlebar')?.name }) || !!clampOf({ name: st('risers')?.name });
    const nameV = voltsIn(st('battery')?.name), noteV = uniq(voltsIn(st('battery')?.note));
    B.volts = nameV[0] || num(inp.info?.volts) || (noteV.length === 1 ? noteV[0] : null);
    B.voltsVary = !nameV.length && noteV.length > 1 ? noteV : null; if (B.voltsVary) B.volts = null;
    B.otherVolts = B.volts ? Object.entries(inp.info?.byVersion || {}).filter(([, v]) => num(v.volts) && !near(num(v.volts), B.volts, .5)).map(([n, v]) => `${n} is ${v.volts} V`) : [];
    memo.set(cat, B); return B;
  }

  /* ---- the build: slot -> variant ---- */
  function read(B, state) {
    const want = state?.parts || {}, id = {}, lost = [];
    for (const s of Object.keys(B.by)) {
      let x = own(want, s) && want[s] != null ? want[s] : B.stock[s];
      if (x !== 'none' && !own(B.by[s], x)) { lost.push(s); x = B.stock[s] }
      id[s] = x;
    }
    return { id, lost };
  }
  const match = (w, id) => [].concat(w).some(x => x === id || (x === '*' && id !== 'none'));

  /* ---- every rule. Raw list, not grouped, no fixes yet. ---- */
  function rules(B, R, quick) { /* quick = only what a fix can change: off, pairs, sizes and sets */
    const { id } = R, out = [], V = s => own(id, s) && id[s] !== 'none' ? B.by[s][id[s]] || null : null;
    const isNew = s => !!V(s) && id[s] !== B.stock[s] && V(s).fit !== 'stock';
    const changed = Object.keys(id).filter(isNew), nm = B.name, names = a => list(B.short(a));
    const src = s => link(V(s)?.source) || link(V(s)?.url);
    const add = o => { out.push(Object.assign({ fwd: [], back: [], lines: [], source: null, badge: o.title }, o)); return out[out.length - 1] };
    const worse = m => Object.entries(m).some(([s, x]) => x !== B.stock[s] && gone(B.by[s][x])) ? 1 : 0;
    const onSlots = pk => changed.filter(s => B.pk(s, id[s]) === pk);

    /* parts taken off that the bike can't run without */
    const off = MUST.filter(s => own(id, s) && id[s] === 'none' && B.stock[s] !== 'none' && !B.cat.slots[s].optional);
    if (off.length) add({ key: 'off', level: 'stop', slots: off, title: off.length === 1 ? `The ${nm(off[0])} ${/s$/.test(nm(off[0])) ? 'are' : 'is'} off the bike` : `${off.length} needed parts are off the bike`,
      lines: [`You can't ride without ${off.length > 5 ? 'them' : off.length === 1 ? (/s$/.test(nm(off[0])) ? 'them' : 'it') : 'the ' + names(off)}.`], fwd: [Object.fromEntries(off.map(s => [s, B.stock[s]]))], badge: 'The bike needs this part' });

    /* parts this list doesn't know, or only knows as a picture */
    if (R.lost.length) add({ key: 'lost', level: 'check', slots: R.lost, title: 'A saved part is no longer on the list', lines: [`We show the stock ${names(R.lost)} instead. Pick a new part, or ask the shop about the old one.`],
      fwd: [Object.fromEntries(R.lost.map(s => [s, B.stock[s]]))], badge: 'Not on this list' });
    const look = changed.filter(s => V(s).fit === 'look');
    if (look.length) add({ key: 'look', level: 'check', slots: look, title: 'Look only: no shop part found', lines: [`The ${names(look)} you picked ${look.length > 1 ? 'show' : 'shows'} a color or shape. Ask a shop if it can be made before you count on it.`], badge: 'Look only, not a shop part' });

    /* catalog pairs */
    const sets = {}, hits = {};
    const famOf = (a, b) => { const x = [a, b], all = (...l) => x.every(s => l.includes(s));
      return all('handlebar', 'risers') ? 'clamp' : all('frontRim', 'frontTire') || all('rearRim', 'rearTire') ? 'tire' : all('chain', 'rearSprocket', 'driveSprocket') ? 'chain' : all('battery', 'controller') ? 'volt' : 'pair:' + x.sort().join('|') };
    for (const p of B.pairs) {
      if (!p.trig.every(([s, w]) => match(w, id[s]))) continue;
      for (const [t, w] of p.needs) {
        if (match(w, id[t])) continue;
        const a = p.trig[0][0], pk = B.pk(a, id[a]);
        if (p.set && pk && w.some(x => own(B.by[t], x) && B.pk(t, x) === pk)) { const e = sets[pk] ??= { miss: {}, on: new Set, why: p.why }; p.trig.forEach(([s]) => e.on.add(s)); e.miss[t] = w.find(x => own(B.by[t], x)) || null }
        else { const k = famOf(a, t), e = hits[k] ??= { slots: [], why: [], fwd: [], back: [], src: null };
          e.slots.push(...p.trig.map(x => x[0]), t); e.why.push(p.why); (e.end ??= []).push([p.why, /^front/.test(a) ? 'front' : 'rear']); e.src ??= src(a) || src(t); e.back.push(...p.trig.map(x => x[0]).filter(isNew)); if (isNew(t)) e.back2 = (e.back2 || []).concat(t);
          for (const x of w) if (own(B.by[t], x) && shown(B.by[t][x])) e.fwd.push({ [t]: x }) }
      }
    }
    for (const [pk, m] of Object.entries(B.kits)) { const on = Object.keys(m).filter(s => id[s] === m[s]), miss = Object.keys(m).filter(s => id[s] !== m[s]);
      if (on.length && miss.length) { const e = sets[pk] ??= { miss: {}, on: new Set, why: 'Sold as one set.' }; on.forEach(s => e.on.add(s)); miss.forEach(s => e.miss[s] ??= m[s]) } }
    const size = {};
    for (const [end, rim, tire] of [['front', 'frontRim', 'frontTire'], ['rear', 'rearRim', 'rearTire']]) {
      const r = V(rim), t = V(tire), one = r && t && isNew(rim) && B.buy(rim, id[rim]) === B.buy(tire, id[tire]);
      const ri = r && (isNew(rim) ? inches(r) : B.rim[end]), ti = t && (isNew(tire) ? inches(t) : inches(t) || B.rim[end]);
      size[end] = { ri, ti, one };
      if (ri && ti && ri !== ti && !one && !(hits.tire?.slots.includes(rim))) {
        const e = hits.tire ??= { slots: [], why: [], fwd: [], back: [], src: null }; e.slots.push(rim, tire); e.why.push(`This ${end} wheel is ${ri} inch and the tire is ${ti} inch.`);
        e.src ??= src(rim) || src(tire); e.back.push(...[tire, rim].filter(isNew));
        for (const v of B.cat.slots[tire].variants) if (shown(v) && (v.fit === 'stock' ? B.rim[end] : inches(v)) === ri) e.fwd.push({ [tire]: v.id });
      }
    }
    const bar = V('handlebar'), mount = V('risers'), bd = isNew('handlebar') ? clampOf(bar) : B.clamp, md = isNew('risers') ? clampOf(mount) : B.clamp;
    const clampNote = [];
    if (bar && mount && !hits.clamp && !isCover('handlebar', bar) && (isNew('handlebar') || isNew('risers')) && B.pk('handlebar', id.handlebar) !== (B.pk('risers', id.risers) || 0)) {
      const both = isNew('handlebar') && isNew('risers');
      if (bd && md && !near(bd, md, .6) && (both || B.clampSure)) hits.clamp = { slots: ['handlebar', 'risers'], why: [`The bar is ${bd} mm where it is clamped and the mount is made for ${md} mm.`], src: src('handlebar') || src('risers'), back: ['handlebar', 'risers'].filter(isNew),
        fwd: B.cat.slots.risers.variants.filter(v => shown(v) && near(clampOf(v) || 0, bd, .6)).map(v => ({ risers: v.id })) };
      else if (isNew('handlebar') && bd && !(md && near(bd, md, .6))) clampNote.push(['handlebar', `This bar needs a ${bd} mm mount. Measure your ${isNew('risers') ? 'new bar mount' : 'stock bar'} where it is clamped${md && !near(bd, md, .6) ? `: we have it down as ${md} mm` : ''}. If it isn't ${bd} mm, you need a new mount too.`]);
      else if (isNew('risers') && !isNew('handlebar') && md && !(bd && near(bd, md, .6))) clampNote.push(['risers', `This mount needs a ${md} mm bar. Measure your stock bar where it is clamped. If it isn't ${md} mm, you need a new bar too.`]);
      else if (isNew('handlebar') && !bd) clampNote.push(['handlebar', 'Ask how thick this bar is where it is clamped: 22.2, 28.6 or 31.8 mm. It must match your bar mount.']);
      else if (isNew('risers') && !md && !/stock (handle)?bar/i.test(mount.note || '')) clampNote.push(['risers', 'Ask which bar size this mount is made for: 22.2, 28.6 or 31.8 mm. It must match your bar.']);
    }
    const bat = V('battery'), con = V('controller'), bv = isNew('battery') ? voltsIn(bat.name)[0] || null : B.volts, cr = isNew('controller') ? rangeOf(con) : null, powerNote = [];
    if (bat && con && !hits.volt && B.pk('battery', id.battery) !== (B.pk('controller', id.controller) || 0)) {
      const okC = v => v.fit === 'stock' ? B.volts && near(bv, B.volts, B.volts * .05) : (r => r && bv >= r[0] && bv <= r[1])(rangeOf(v));
      if (bv && ((isNew('battery') && !isNew('controller') && B.volts && !okC(con)) || (cr && !okC(con)))) hits.volt = { slots: ['battery', 'controller'], src: src('battery') || src('controller'), back: ['battery', 'controller'].filter(isNew),
        why: [cr ? `This battery is ${bv} V and the controller takes ${cr[0]} to ${cr[1]} V.` : `This battery is ${bv} V and the stock controller is for ${B.volts} V.`], fwd: B.cat.slots.controller.variants.filter(v => shown(v) && okC(v)).map(v => ({ controller: v.id })) };
      else if (isNew('controller') && !cr && !/matching battery/i.test(con.note || '')) powerNote.push(bv ? `Ask if the controller takes your ${bv} V battery.` : 'Ask which battery voltage the controller takes.');
    }
    /* a different chain size (pitch) never runs on the old sprockets */
    const ch = V('chain'), cs = num(ch?.params?.std), chainNote = [];
    if (isNew('chain') && cs && B.std && cs !== B.std && (!isNew('rearSprocket') || !isNew('driveSprocket'))) {
      if (B.stdSure && !hits.chain) hits.chain = { slots: ['chain', isNew('rearSprocket') ? 'driveSprocket' : 'rearSprocket'], why: [`This is a ${cs} chain and your sprockets are for a ${B.std} chain.`], src: src('chain'), back: ['chain'], fwd: [] };
      else chainNote.push(`This is a ${cs} chain and we have your bike down as ${B.std}. Read the number stamped on your old chain.`);
    }
    /* notes that rule out the part you have now */
    for (const s of changed) for (const q of sentences(V(s).note)) {
      if (!/\bstock\b/i.test(q)) continue;
      const m = /(?:(?:does not|doesn't|will not|won't) (?:work with|fit)|only works with[^.]*\bnot) the stock ([^.]*)|the stock ([\w ]+?) (?:will not|won't|does not|doesn't) fit/i.exec(q), n = /only works with the stock ([^.]*)/i.exec(q);
      const t = (NOUN.find(x => x[0].test((m ? m[1] || m[2] : n ? n[1] : '').toLowerCase())) || [])[1];
      if (!t || t === s || !V(t) || (m ? isNew(t) : !isNew(t))) continue;
      const k = famOf(s, t); if (hits[k]) continue;
      const key = v => uniq((v.name + ' ' + (v.brand || '')).split(/[^\w-]+/).filter(x => /^[A-Z0-9][\w-]{2,}/.test(x) && !/^(rear|front|shock|linkage|fork|kit|heavy)$/i.test(x)));
      const mate = B.cat.slots[t].variants.filter(v => shown(v) && v.fit !== 'stock' && (key(v).some(x => (V(s).note || '').includes(x)) || (/only works with/i.test(v.note || '') && key(V(s)).some(x => (v.note || '').includes(x)))));
      hits[k] = { slots: [s, t], why: [q], src: src(s), back: [s], fwd: (m ? mate : [B.by[t][B.stock[t]]]).map(v => ({ [t]: v.id })) };
    }
    const TITLE = { clamp: 'Handlebar and bar mount don\'t match', chain: 'The chain doesn\'t match the sprockets', volt: 'The battery and controller don\'t match' };
    for (const [k, e] of Object.entries(hits)) {
      const sl = uniq(e.slots), f = sl.some(s => /^front/.test(s)), r = sl.some(s => /^rear/.test(s));
      const title = k === 'tire' ? (f && r ? 'The tires don\'t match the wheels' : `The ${f ? 'front' : 'rear'} tire doesn't match the wheel`) : k === 'chain' && e.why.every(w => /teeth/.test(w)) ? 'The chain is too short' : TITLE[k] || `${cap(names(sl.slice(0, 2)))} don't match`;
      const why = uniq(e.why); if (k === 'tire' && f && r && why.length > 1) why.forEach((w, i) => { const x = uniq((e.end || []).filter(y => y[0] === w).map(y => y[1])); if (x.length === 1) why[i] = w.replace(/^This (wheel|tire)/, `The ${x[0]} $1`) }); if (why.length > 1 && why.some(w => /buy one separately/.test(w))) for (let i = 0; i < why.length; i++) why[i] = why[i].replace(/ There is no match on this list, so buy one separately\.?/, '');
      add({ key: k, level: 'stop', slots: sl, title, lines: why.concat(why.length > 1 && uniq(e.why).some(w => /buy one separately/.test(w)) ? ['Not every match is on this list, so you may need to buy one separately.'] : []).slice(0, 3), fwd: e.fwd, back: uniq(e.back), back2: uniq(e.back2 || []), source: e.src, alone: !e.fwd.length,
        badge: k === 'tire' ? 'Needs a tire and wheel that match' : k === 'clamp' ? 'Bar and mount sizes must match' : k === 'chain' ? 'Needs a different chain' : k === 'volt' ? 'Needs a matching battery and controller' : (n => `Needs ${/s$/.test(n) ? '' : 'a '}different ${n}`)(nm(sl.find(s => !e.back.includes(s)) || sl[1])) });
    }
    /* sets that are only partly on */
    for (const [pk, e] of Object.entries(sets)) {
      const on = uniq([...e.on, ...onSlots(pk)]), miss = Object.keys(e.miss).filter(s => !on.includes(s)); if (!miss.length) continue;
      const split = ONE.some(c => on.some(s => c.includes(s)) && miss.some(s => c.includes(s))), n = (V(on[0])?.name || 'This part').replace(/\s*\((tire|hub|rotor|sprocket|\d+T sprocket|pair)\)$/, ''), fwd = Object.fromEntries(miss.filter(s => e.miss[s]).map(s => [s, e.miss[s]]));
      const kitPair = /not list which panels/.test(e.why) ? ['The shop does not say which panels are in the box, so ask first.'] : [];
      add({ key: 'set:' + pk.replace(/ /g, '_'), level: split ? 'stop' : 'tip', slots: [...on, ...miss], title: split ? 'Only part of a set is on the bike' : 'This part comes as a set', source: src(on[0]), fwd: Object.keys(fwd).length ? [fwd] : [], back: on,
        lines: [split ? `${n} comes as one set. Not on your bike yet: ${names(miss)}.` : `The shop sells ${n} as one set. You also pay for the ${names(miss)}.`, ...kitPair], badge: 'Sold as a set' });
    }

    const tag = (i, sl) => i.key + ' ' + sl.map(s => s + '=' + id[s]).join(' '); /* sub = exactly which parts clash, so a fix can't swap one clash for another */
    const finish = () => { for (const i of out) { i.fwd.sort((a, b) => worse(a) - worse(b));
      i.sub = i.key === 'tire' ? ['front', 'rear'].filter(e => i.slots.includes(e + 'Tire')).map(e => tag(i, [e + 'Rim', e + 'Tire'])) : i.key === 'off' ? i.slots.map(s => 'off ' + s) : /^set/.test(i.key) ? [i.key] : [tag(i, i.slots)] } return out };
    if (quick) return finish();

    /* power parts: volts, plug and amps are never fully published, so always ask */
    let powerLines = null; const power = changed.filter(s => !isCover(s, V(s)) && (SYS.power.includes(s) || (['wiring', 'chargePort'].includes(s) && /voltage|harness|loom|charger/i.test(text(V(s))))));
    if (power.length) {
      const L = [B.voltsVary ? `Shops disagree on your bike's voltage (${B.voltsVary.join(' or ')} V), so read the label on your battery.` : bv && isNew('battery') && B.volts ? (near(bv, B.volts, .5) ? `This battery is ${bv} V, the same as stock.` : `This battery is ${bv} V and stock is ${B.volts} V.`) : B.volts ? `Your bike is ${B.volts} V.` : 'Read the voltage on your battery label.'];
      L.push('Ask the seller for the volts, the plug type and the max amps. All three must match your other power parts.');
      if (isNew('motor') && !isNew('controller') && !out.some(i => i.level === 'stop' && i.slots.includes('motor'))) L.push('Ask if the motor works with your stock controller.');
      L.push(...powerNote); const all = power.map(s => V(s).note || '').join(' ');
      if (B.otherVolts.length) L.push(`Not every version is the same: ${list(B.otherVolts)}. Read your battery label first.`);
      if (/does not work with the stock[^.]*charger|\d+ V charger/i.test(all) || (isNew('battery') && bv && B.volts && !near(bv, B.volts, B.volts * .05))) L.push('Do not use your stock charger on it. Use only the charger made for this battery.');
      for (const s of power) for (const q of sentences(V(s).note)) if (/extra cable|stock charger is|matching battery|^comes with its own/i.test(q)) L.push(q); else if (YEAR.test(q)) L.push(`${cap(nm(s))}: ${q.replace(/^For/, 'for')} Check your bike's year.`); else if (/^pick the/i.test(q)) L.push(q);
      powerLines = L; add({ key: 'power', level: 'check', slots: power, title: power.length > 1 ? 'Make sure your power parts match' : `Ask the shop first: ${V(power[0]).name}`, lines: L, safe: ['power'], source: src(power[0]), badge: 'Ask about volts, plug and amps' });
    }

    /* chain length */
    const newTeeth = isNew('rearSprocket') || isNew('driveSprocket');
    if ((newTeeth || isNew('chain')) && ch && !hits.chain) {
      const r = isNew('rearSprocket') ? teethOf(V('rearSprocket')) : B.rear, f = isNew('driveSprocket') ? teethOf(V('driveSprocket')) : B.front;
      const d = (isNew('rearSprocket') ? (r && B.rear ? r - B.rear : NaN) : 0) + (isNew('driveSprocket') ? (f && B.front ? f - B.front : NaN) : 0), sl = ['rearSprocket', 'driveSprocket', 'chain'].filter(isNew);
      const have = isNew('chain') ? linksOf(ch) : B.links, L = [...chainNote]; let level = 'check', title = 'Check the chain length', fwd = [], bdg = 'Check the chain length';
      const needs = B.links && isFinite(d) ? (Math.abs(d) <= 2 ? B.links : B.links + 2 * Math.ceil((d / 2 - .4) / 2)) : null, slack = needs && have ? have - needs : null, count = B.linksVary ? ' Stock chains on this bike differ, so count the links on yours.' : '';
      const pull = isFinite(d) && d && r && f && B.rear && B.front ? (r / f > B.rear / B.front ? ' It pulls harder but the top speed drops.' : ' It pulls less but the top speed goes up.') : '';
      if (isNaN(d)) L.push(`We don't know how many teeth ${(isNew('rearSprocket') && !r) || (isNew('driveSprocket') && !f) ? 'the new sprocket has' : 'your stock sprocket has'}. Ask the shop, count your old one, and pick the chain length last.`);
      else if (slack == null) {
        if (isNew('chain') && B.links) L.push(`Get at least ${needs} links${Math.abs(d) > 2 ? ' (our estimate)' : ', like the stock chain'}, and count the links on your old chain first.`);
        else if (isNew('chain')) L.push('Count the links on your old chain, and get at least that many.');
        else if (Math.abs(d) > 2) L.push(d > 0 ? `You will likely need about ${Math.ceil(d / 2)} more links. Count the links on your chain and ask the shop.` : 'The chain will likely be too long. A shop can take links out.'), d < 0 && (level = 'tip', title = bdg = 'The chain needs to be shorter');
      } else if (slack <= -2) {
        L.push(`The chain is likely too short. You need about ${needs} links and ${isNew('chain') ? 'this one' : 'the stock one'} has ${have}. Count yours before you buy.`); title = 'You likely need a longer chain'; bdg = 'Likely needs a longer chain';
        fwd = B.cat.slots.chain.variants.filter(v => shown(v) && v.id !== id.chain && (!B.std || !v.params?.std || v.params.std === B.std) && (v.fit === 'stock' ? B.links : linksOf(v)) >= needs).map(v => ({ chain: v.id }));
      } else if (slack >= 2) { level = chainNote.length ? 'check' : 'tip'; title = 'The chain needs to be shorter'; bdg = 'The chain needs to be shortened'; L.push(`Take it down from ${have} to about ${needs} links. Count your old chain first, and let a shop cut it if you don't have the tool.`) }
      if (L.length && pull) L[L.length - 1] += pull; if (L.length && count) L.push(count.trim());
      if (!L.length && pull) { level = 'tip'; title = 'The bike will feel different'; bdg = 'Changes pull and top speed'; L.push(pull.trim()) }
      if (L.length) add({ key: 'links:' + (level === 'tip' ? 'cut' : fwd.length || slack <= -2 ? 'short' : 'ask'), level, title, slots: uniq([...sl, ...(level === 'check' || slack >= 2 ? ['chain'] : [])]), lines: L, fwd, source: src(sl[0]), badge: bdg });
    }

    /* what the seller's own notes ask you to check, one item per product */
    const seen = new Set;
    for (const s0 of changed) {
      const pk = B.buy(s0, id[s0]); if (seen.has(pk)) continue; seen.add(pk);
      const sl = changed.filter(s => B.buy(s, id[s]) === pk), v0 = V(s0), L = [], T = [], put = (a, q) => { if (!a.includes(q)) a.push(q) };
      if (v0.fit === 'look') continue;
      if (v0.fit === 'adapt') put(L, 'The seller does not name your bike. Ask if it fits before you buy.');
      for (const [s, q] of clampNote) if (sl.includes(s)) put(L, q);
      if (sl.includes('fork') && !isCover('fork', V('fork')) && !sl.includes('frontAxle') && !/bolts straight on|version of the stock fork|came with this fork/i.test(V('fork').note || '')) put(L, 'Ask if your front wheel, axle and brake caliper fit this fork.');
      for (const [end, tire, rim, disc, cal] of [['front', 'frontTire', 'frontRim', 'frontDisc', 'frontCaliper'], ['rear', 'rearTire', 'rearRim', 'rearDisc', 'rearCaliper']]) {
        if (sl.includes(tire) && !size[end].one) {
          const w = /sold fitted|come fitted/i.test(V(tire).note || '') ? null : tireWidth(V(tire)), st = B.tireW[end]; if (w && st && w - st >= 10) put(L, `The ${end} tire is ${w - st} mm wider than stock. Measure the gap on both sides of your old tire first.`);
          if (/read (it|the size) on your tire/i.test(B.by[tire][B.stock[tire]]?.note || '')) put(L, 'This bike came with more than one wheel size. Read the size on your old tire first.');
          if ((!size[end].ti || !size[end].ri) && !hits.tire?.slots.includes(tire)) put(L, `Ask which wheel size the ${end} tire is for.${B.rim[end] ? ` Your stock wheel is ${B.rim[end]} inch.` : ''}`);
        } else if (sl.includes(rim) && !size[end].one && !size[end].ri) put(L, `Ask which tire size the ${end} wheel takes.`);
        if (sl.includes(disc)) {
          const d = discOf(V(disc)), st = B.disc[end], has = /with adapter|and bracket|adapter (is|are) included|caliper adapter are included|bracket for the/i.test(text(V(disc)));
          if (d && st && Math.abs(d - st) >= 3) put(L, `The ${end} disc is ${d} mm and stock is ${st} mm. ${has ? 'Use the adapter it comes with to move the caliper.' : 'Ask for the caliper adapter that fits this size.'}`);
          else if (d && !st) put(L, `Measure across your old ${end} disc. This one is ${d} mm.`);
          else if (!d && !sl.includes(rim)) put(L, `Measure across your old ${end} disc and ask for the same size.`);
        }
        if (sl.includes(cal)) {
          const t = text(V(cal)), d = isNew(disc) ? discOf(V(disc)) : B.disc[end];
          if (/bracket only/i.test(t)) put(L, 'This is the bracket only. Check that your disc is the size it is made for.');
          else if (/pads only|brake pads/i.test(t)) put(L, 'These are pads only. Match the shape to your old pads.');
          else if (/uses your stock (rotor|disc)|with your stock brake disc/i.test(t)) put(L, /DOT/.test(t) ? 'It takes DOT 4 fluid. Never mix it with mineral oil.' : 'Ask which brake fluid it takes.');
          else put(L, `Ask if it works with ${d ? 'a ' + d + ' mm disc' : 'your brake disc'} and which brake fluid it takes. Never mix fluids.`);
        }
      }
      const all = uniq(sl.map(s => V(s).note || '')).join(' ');
      if (sl.some(s => s === 'frontRim' || s === 'rearRim') && !sl.some(s => /Disc$/.test(s)) && !/uses? your stock|reuses your|bolts? on\.|keeps your stock|keep yours|discs?[^.]*(are|is) included|both (brake discs|rotors)|two 190 mm rotors|comes with a \d+ mm brake disc|brake discs and a \d+-tooth/i.test(all)) put(L, `Ask if your stock brake disc${sl.includes('rearRim') ? ' and sprocket bolt' : ' bolts'} on.`);
      for (const q of [...L]) { const o = q.replace(/\bfront\b/g, 'rear'); if (o !== q && L.includes(o)) { L.splice(L.indexOf(o), 1); L[L.indexOf(q)] = q.replace(/\bfront (disc|tire|wheel)\b/g, '$1') } }
      for (const s of sl) for (let q of sentences(V(s).note)) {
        q = q.replace(/\s*\([^)]*https?:[^)]*\)/g, '').replace(/^The page contradicts itself on this, so ask the seller\.$/, 'Ask if brake discs and a sprocket are included.');
        if (/colou?rs?\b|did not fit/i.test(q) && (/colou?rs?\b/i.test(q) ? !/includes/.test(q) : L.some(x => /did not fit/i.test(x)))) continue;
        const taken = power.includes(s) || /voltage, (plug|connector)|wrong match|\bdrawn\b|evidence|^checked:|page (not )?opened|store listing|product page|safety:|\bprices?\b.*(from|listing|recheck)|recheck|listing card|pounds|canadian/i.test(q)
          || /needs? an? \d+ ?in(ch)?\b[^.]*(tire|rim|wheel)/i.test(q) || (['handlebar', 'risers'].includes(s) && /clamp|31\.8|28\.6|22\.2|7\/8/.test(q) && (hits.clamp || clampNote.length || (bd && md && near(bd, md, .6))))
          || (['rearSprocket', 'driveSprocket', 'chain'].includes(s) && /longer chain|shorten|\blinks?\b|chain length|how many teeth|tooth count/i.test(q)) || (/pads|brake fluid|DOT 4|stock (rotor|brake disc)/i.test(q) && /Caliper/.test(s))
          || (/not included|cost extra|are not\.$/i.test(q)) || (/only works with|(will|does) not (fit|work with) the stock/i.test(q)) || (/adapter|caliper spacer/i.test(q) && L.some(x => /adapter/.test(x)) && !/pick|sold separately/i.test(q)) || (/ask[^.]*\bsizes?\b/i.test(q) && L.some(x => /which (wheel|tire) size/.test(x)) && !/includ/i.test(q));
        if (taken || (powerLines && powerLines.includes(q))) continue;
        if (/after fitting|\btight\b|snap|still move|runs? freely|stays clear|glue cure/i.test(q) && !/holes match/i.test(q)) put(T, q);
        else if (YEAR.test(q)) put(L, q.replace(/^For /, 'It is for ').replace(/\.$/, '') + '. Check your bike\'s year.');
        else if (/\bVIN\b/.test(q)) put(L, q.replace(/\.$/, '') + (/^ask/i.test(q) ? '.' : '. Read the VIN on your frame.'));
        else if (/^(ask|check|measure|pick|match|make sure|count|confirm|tell|compare|choose|email|you choose)\b|have a mechanic check|says to check|asks for a photo/i.test(q) || /[,:;] (so |then |and )?(ask|check|measure|match|confirm|count|read)\b/i.test(q) || /^(it |the \S+( \S+)* )?(also )?needs? (a|an|the)\b|^you also need|did not fit|does not fit|sold separately|need(s)? an? [^.]*(adapter|spacer|bracket)|takes an? [^.]*axle|don't pair it|^meant for bikes|bikes may also need|fit the [^.]*, not the/i.test(q)) put(L, q);
      }
      if (!L.length && !T.length) continue;
      const first = L[0] || T[0], kind = !L.length ? 'After fitting' : L.some(q => /measure/i.test(q)) ? 'Measure first' : L.some(q => /year/.test(q)) ? 'Check your bike\'s year' : /^ask|ask /i.test(first) ? 'Ask the shop first' : 'Check first';
      add({ key: 'ask:' + pk, level: L.length ? 'check' : 'tip', slots: sl, title: `${kind}: ${v0.name.replace(/\s*\(.*\)$/, '')}`, lines: [...L, ...T].slice(0, 4).map(q => kind === 'Check your bike\'s year' ? q.replace(/ Check your bike's year\.$/, '') : q), source: src(s0), badge: kind });
    }

    /* smaller or bigger wheels change the ride */
    const grew = ['front', 'rear'].filter(e => isNew(e + 'Rim') && size[e].ri && B.rim[e] && size[e].ri !== B.rim[e]);
    if (grew.length) { const both = grew.map((e, i) => `${i ? 'the ' : ''}${e} wheel ${i ? '' : 'goes '}from ${B.rim[e]} to ${size[e].ri} inches`);
      add({ key: 'ride', level: 'tip', slots: grew.map(e => e + 'Rim'), title: 'New wheel size', lines: [`The ${list(both)}. The bike will sit and steer differently${grew.includes('rear') ? ', and the gearing changes' : ''}.`], source: src(grew[0] + 'Rim'), badge: 'Changes the wheel size' }) }

    /* stock at the shop */
    const wait = f => { const m = {}; for (const s of changed) if (V(s).fit !== 'look' && f(V(s))) m[B.buy(s, id[s])] ??= s; return Object.values(m) }, when = B.when;
    const g = wait(gone), l = wait(v => !gone(v) && late(v)), nms = a => list(uniq(a.map(s => V(s).name.replace(/\s*\(.*\)$/, ''))));
    if (g.length) add({ key: 'gone', level: 'check', slots: changed.filter(s => V(s).fit !== 'look' && gone(V(s))), title: g.length > 1 ? `${g.length} parts are sold out` : `Sold out: ${nms(g)}`, lines: [`Sold out when we looked${when}${g.length > 1 ? ': ' + nms(g) : ''}. ${g.length > 1 ? 'Ask the shops when they will be back, or pick other parts.' : 'Ask the shop when it will be back, or pick another part.'}`], source: src(g[0]), badge: 'Sold out when we looked' });
    if (l.length) add({ key: 'late', level: 'tip', slots: l, title: 'You will have to wait', lines: [`The shop will ship later: ${nms(l)}. Ask for a date.`], source: src(l[0]), badge: 'Ships later' });

    /* a safety line for every change to brakes, steering, suspension and power */
    const rest = {}, helpWith = a => (n => 'Get help with the ' + (n.length > 3 ? n.slice(0, 3).join(', ') + ' and more' : list(n)))(B.short(a));
    for (const s of changed) for (const k of isCover(s, V(s)) ? [] : safeOf(s)) {
      const h = out.find(i => i.level === 'check' && i.slots.includes(s) && (/^(power|ask:)/.test(i.key)));
      if (h) (h.safe ??= []).includes(k) || h.safe.push(k); else (rest[k] ??= []).push(s);
    }
    if (rest.steering && rest.suspension) rest.suspension = rest.suspension.filter(s => !rest.steering.includes(s) || s !== 'fork');
    const mech = changed.filter(s => /mechanic/i.test(V(s).note || '') && !safeOf(s).length && !out.some(i => i.slots.includes(s) && i.lines.some(q => /mechanic/i.test(q))));
    for (const k of Object.keys(rest)) if (rest[k].length) add({ key: 'safe:' + k, level: 'tip', slots: rest[k], safe: [k], title: helpWith(rest[k]), source: src(rest[k][0]), badge: 'Have a mechanic fit it' });
    if (mech.length) add({ key: 'mech', level: 'tip', slots: mech, title: helpWith(mech), lines: ['A loose part here can make you crash, so have a mechanic fit it.'], source: src(mech[0]), badge: 'Have a mechanic fit it' });
    return finish();
  }

  /* ---- one-tap fixes: try them on a copy, keep only the ones that work ---- */
  const stops = l => new Set(l.filter(i => i.level === 'stop').flatMap(i => i.sub));
  function mates(B, s, id) { /* the rest of the product that comes with this part */
    const r = { [s]: id }, todo = [[s, id]]; if (id === 'none' || id === B.stock[s]) return r;
    while (todo.length) { const [a, x] = todo.pop(), pk = B.pk(a, x); for (const [t, y] of Object.entries({ ...(B.mates[a + '|' + x] || {}), ...(B.kits[pk] || {}) })) if (!own(r, t) && B.pk(t, y) === pk) { r[t] = y; todo.push([t, y]) } }
    return r;
  }
  function settle(B, id, change, was, quick) { /* put the change on, then whatever it needs */
    let now = { ...id }; const pin = {};
    const put = m => { for (const [s, x] of Object.entries(m)) for (const [t, y] of Object.entries(mates(B, s, x))) if (t === s || !own(pin, t)) { now[t] = y; pin[t] = 1 } };
    put(change);
    for (let n = 0; n < 8; n++) {
      const l = rules(B, { id: now, lost: [] }, quick), bad = l.find(i => i.level === 'stop' && i.sub.some(k => !was.has(k))) || l.find(i => i.level === 'stop' && i.slots.some(s => own(change, s)));
      if (!bad) return { now, left: l };
      const f = bad.fwd.find(m => Object.keys(m).every(s => !own(pin, s)));
      if (f) { put(f); continue }
      const b = [...bad.back, ...(bad.back2 || [])].filter(s => !own(pin, s)); if (!b.length) return { now, left: l };
      put(Object.fromEntries(b.map(s => [s, B.stock[s]])));
    }
    return { now, left: rules(B, { id: now, lost: [] }, quick) };
  }
  function fixFor(B, R, keys, items, all) {
    const { id } = R, was = stops(all), others = new Set([...was].filter(k => !keys.includes(k.split(' ')[0])));
    const back = sl => Object.fromEntries(sl.flatMap(s => { const pk = B.pk(s, id[s]); return Object.keys(id).filter(t => t === s || (pk && B.pk(t, id[t]) === pk)) }).map(s => [s, B.stock[s]]));
    const tries = [];
    if (items.length > 1) { const m = {}; for (const i of items) Object.assign(m, i.fwd[0] || back(i.back)); tries.push([0, m]) }
    else { for (const f of items[0].fwd.slice(0, 6)) tries.push([0, f]) }
    const ix = items.flatMap(i => i.back), ax = items.flatMap(i => i.slots).filter(s => id[s] !== B.stock[s]);
    if (ix.length && items.some(i => i.level === 'stop')) tries.push([1, back(ix)]);
    if (ax.length && items.some(i => i.level === 'stop')) tries.push([1, back(ax)], [2, Object.fromEntries(Object.keys(id).filter(s => id[s] !== B.stock[s] && !(B.stock[s] === 'none')).map(s => [s, B.stock[s]]))]);
    let best = null;
    for (const [rank, m] of tries) {
      if (!Object.keys(m).length) continue;
      const { now, left } = settle(B, id, m, others, !keys.some(x => /^links/.test(x))), k = new Set(left.map(i => i.key)), d = Object.keys(now).filter(s => now[s] !== id[s]);
      if (items.every(i => /^set/.test(i.key) && i.level === 'tip') && d.some(s => !items.some(i => i.slots.includes(s)))) continue;
      if (!d.length || keys.some(x => k.has(x)) || [...stops(left)].some(x => !was.has(x))) continue;
      const out = d.filter(s => now[s] !== B.stock[s] && gone(B.by[s][now[s]]) && B.pk(s, now[s]) && !Object.keys(id).some(t => B.pk(t, id[t]) === B.pk(s, now[s]))).length;
      const score = (out ? 100 : 0) + rank * 30 + (d.some(s => now[s] !== B.stock[s]) && !d.every(s => m[s] === now[s]) ? 1 : 0) + d.length / 100;
      if (!best || score < best.score) best = { score, d, fix: Object.fromEntries(d.map(s => [s, now[s]])) };
    }
    return best && best.fix;
  }
  function fixText(B, fix, alone) {
    const d = Object.keys(fix), st = d.filter(s => fix[s] === B.stock[s]), nw = d.filter(s => fix[s] !== B.stock[s] && fix[s] !== 'none'), nm = a => (n => n.length > 5 ? 'parts' : list(n))(B.short(a));
    const what = [nw.length ? 'put on the ' + list(uniq(nw.map(s => B.by[s][fix[s]].name.replace(/\s*\(.*\)$/, ''))).slice(0, 3)) : '', st.length ? 'go back to the stock ' + nm(st) : ''].filter(Boolean).join(' and ');
    return what ? (alone ? 'Or ' : 'Quick fix: ') + what + '.' : '';
  }

  /* ---- shorten long lists ---- */
  const RANK = { stop: 0, check: 1, tip: 2 };
  const LOUD = k => k === 'off' ? 0 : k === 'volt' ? 1 : k === 'power' ? 2 : /^(tire|clamp|pair)/.test(k) ? 3 : /^(chain|links)/.test(k) ? 5 : /^ask/.test(k) ? 4 : k === 'gone' ? 8 : 6;
  const order = l => l.map((x, i) => [x, i]).sort((a, b) => RANK[a[0].level] - RANK[b[0].level] || LOUD(a[0].key) - LOUD(b[0].key) || a[1] - b[1]).map(x => x[0]);
  function squash(l, pick, title) {
    const a = l.filter(pick); if (a.length < 2) return l;
    const lines = a.map(i => (/^(ask:|safe|mech|links|pair|set)/.test(i.key) && i.lines[0] ? `${i.key.startsWith('ask:') ? i.title.replace(/^[^:]*: /, '') : i.title}: ` : '') + i.lines.slice(0, 2).join(' ')).filter(x => x.trim());
    const one = { key: 'group:' + title, parts: a.flatMap(i => i.parts || [i]), level: a.reduce((m, i) => RANK[i.level] < RANK[m] ? i.level : m, 'tip'), slots: uniq(a.flatMap(i => i.slots)), title, lines, safe: uniq(a.flatMap(i => i.safe || [])), fwd: [], back: [], source: a.map(i => i.source).find(Boolean) || null };
    const at = l.indexOf(a[0]); return l.flatMap((i, n) => n === at ? [one] : pick(i) ? [] : [i]);
  }
  function group(l) {
    const tip = i => i.level === 'tip', chk = i => i.level === 'check', stop = i => i.level === 'stop', count = f => l.filter(f).length;
    const steps = [() => squash(l, i => tip(i) && /^(safe|mech)/.test(i.key), 'Have a mechanic do these'), () => squash(l, i => tip(i) && /^set/.test(i.key), 'Some parts come as sets'),
      () => squash(l, tip, 'Good to know'), ...GROUPS.map(g => () => squash(l, i => chk(i) && i.key !== 'gone' && groupOf(i) === g[0], g[1] + ': check before you buy')),
      () => squash(l, i => chk(i) && !/^(gone|power)/.test(i.key) && !/^group:Power/.test(i.key) && ['other', 'chain', 'wheels'].includes(groupOf(i)), 'More things to check before you buy'),
      () => squash(l, stop, `${count(stop)} things don't match yet`), () => squash(l, i => chk(i) && i.key !== 'power' && !/^group:Power/.test(i.key), 'Check these before you buy'), () => squash(l, chk, 'Check these before you buy')];
    for (const f of steps) { if (l.length <= MAX) break; l = f() }
    return l;
  }

  function input(a) {
    const D = (typeof window !== 'undefined' && window.BIKE_DATA && window.BIKE_DATA[a?.bikeId]) || {};
    return { catalog: a?.catalog || D.catalog, geo: a?.geo || D.geo, info: a?.info || D.info, state: a?.state };
  }
  const same = (a, b) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(s => a[s] === b[s]) };
  function check(a) {
    const inp = input(a), B = book(inp), R = read(B, inp.state), raw = rules(B, R);
    const done = [];
    for (const i of order(raw)) {
      if ((i.level !== 'check' || i.fwd.length) && (i.fwd.length || i.back.length)) i.fix = i.key === 'lost' ? i.fwd[0] : fixFor(B, R, [i.key], [i], raw);
      const j = i.fix && done.find(x => x.fix && same(x.fix, i.fix));
      if (j) { j.with.push(i); j.slots = uniq([...j.slots, ...i.slots]); j.lines = [...j.lines, i.lines[0]]; j.alone &&= i.alone } else { i.with = [i]; done.push(i) }
    }
    return order(group(done)).map(i => {
      const items = (i.parts || [i]).flatMap(x => x.with), fixable = items.filter(x => x.fwd.length || (x.level === 'stop' && x.back.length)), all = fixable.length === items.length;
      const fix = !i.parts ? i.fix : all && fixable.length ? fixFor(B, R, items.map(x => x.key), items, raw) : null;
      const none = fix && items.some(x => x.level === 'stop' && x.fwd.length && x.fwd.every(m => Object.entries(m).some(([s, v]) => v !== B.stock[s] && gone(B.by[s][v]))) && x.fwd.every(m => !Object.entries(m).some(([s, v]) => fix[s] === v)));
      const say = (none ? 'The matching part on this list was sold out when we looked. ' : '') + (fix ? fixText(B, fix, !i.parts && i.alone && /buy one separately/.test(i.lines.join(' '))) : '');
      return { level: i.level, slots: uniq(i.slots), title: i.title, text: [...uniq(i.lines), say, ...(i.safe || []).map(k => SAFE[k])].filter(Boolean).join(' '), fix: fix || null, source: i.source || null };
    });
  }

  function badge(bikeId, slot, variantId, ctx) {
    const inp = input({ ...ctx, bikeId }), B = book(inp), v = B.by[slot]?.[variantId];
    if (!v) return { level: 'tip', text: variantId === 'none' ? 'Taken off' : 'Not on this list' };
    if (v.fit === 'stock') return { level: 'tip', text: 'Comes on your bike' };
    const id = { ...read(B, inp.state).id }, m = mates(B, slot, variantId); Object.assign(id, m);
    const l = order(rules(B, { id, lost: [] }).filter(i => i.slots.includes(slot))), hit = l.find(i => i.level === 'stop') || l.find(i => i.key === 'gone') || l[0], n = Object.keys(m).length;
    if (hit && hit.level !== 'tip') return { level: hit.level, text: hit.badge };
    if (n > 1) return { level: 'tip', text: `Set: covers ${n} parts` };
    return hit ? { level: 'tip', text: hit.badge } : { level: 'tip', text: 'The seller lists it for this bike' };
  }

  window.BikeFit = { check, badge };
})();
