/* src/core/rules.js — PURE rent / set / build / worth rules. No DOM, no side effects. */
(function (root) {
  const BT = (root.BT = root.BT || {});
  const CFG = () => BT.CONFIG, SP = () => BT.SPACES;
  const R = (BT.Rules = {});

  R.isDeed = sp => sp && (sp.type === 'property' || sp.type === 'railway' || sp.type === 'airport' || sp.type === 'utility');
  R.isTransit = sp => sp && (sp.type === 'railway' || sp.type === 'airport');
  R.groupSpaces = g => SP().filter(s => s.group === g);
  R.ladder = S => CFG().ladders[S.settings.ladder] || CFG().ladders.original;
  R.jvOf = (S, group) => S.jvs.find(j => j.group === group) || null;
  R.inJv = (jv, pid) => !!jv && (jv.a === pid || jv.b === pid);
  R.partnerOf = (jv, pid) => (jv ? (jv.a === pid ? jv.b : jv.a) : null);

  /* Does pid control the full colour set (alone, or jointly via a 50-50 JV)? */
  R.hasSet = (S, group, pid) => {
    if (!group || pid === null || pid === undefined) return false;
    const gs = R.groupSpaces(group);
    if (gs.every(s => S.deeds[s.id].owner === pid)) return true;
    const jv = R.jvOf(S, group);
    if (jv && R.inJv(jv, pid)) return gs.every(s => S.deeds[s.id].owner === jv.a || S.deeds[s.id].owner === jv.b);
    return false;
  };
  R.networkCount = (S, owner, kind) => SP().filter(s => (kind === 'transit' ? R.isTransit(s) : s.type === kind) && S.deeds[s.id].owner === owner && !S.deeds[s.id].mortgaged).length;
  R.ownedDeeds = (S, pid) => SP().filter(s => R.isDeed(s) && S.deeds[s.id].owner === pid);

  /* Rent due for landing on spaceId. ctx: {dice, season, mult, rollMult} */
  R.rentFor = (S, id, ctx = {}) => {
    const sp = SP()[id], d = S.deeds[id];
    if (!sp || !d || d.owner === null || d.mortgaged) return 0;
    if (sp.type === 'property') {
      const m = R.ladder(S);
      let rent = sp.baseRent;
      if (d.level > 0) rent = sp.baseRent * m[d.level];
      else if (R.hasSet(S, sp.group, d.owner)) rent = sp.baseRent * m.set;
      if (ctx.season === 4 && d.level === 5) rent = Math.round(rent * 1.5);
      return rent;
    }
    if (R.isTransit(sp)) {
      if (ctx.season === 3) return 0;
      const n = R.networkCount(S, d.owner, 'transit');
      return CFG().transitRent[Math.min(n, 6)] * (ctx.mult || 1);
    }
    if (sp.type === 'utility') {
      const n = R.networkCount(S, d.owner, 'utility');
      return (ctx.dice || 7) * (ctx.rollMult || CFG().utilityMult[Math.min(n, 3)]);
    }
    return 0;
  };

  R.mortgageValue = sp => Math.round(sp.price / 2);
  R.unmortgageCost = sp => Math.round(R.mortgageValue(sp) * 1.1);
  R.buildCost = sp => (CFG().groups[sp.group] || {}).buildCost || 0;

  R.netWorth = (S, pid, withKhoka = true) => {
    const p = S.players[pid]; if (!p || p.bankrupt) return 0;
    let v = p.upi + (withKhoka ? p.khoka : 0);
    SP().forEach(sp => {
      if (!R.isDeed(sp)) return; const d = S.deeds[sp.id];
      if (d.owner !== pid) return;
      v += d.mortgaged ? R.mortgageValue(sp) : sp.price;
      if (sp.type === 'property') v += d.level * R.buildCost(sp);
    });
    return v;
  };
  /* Max cash a player could raise right now by liquidating everything (for debt checks) */
  R.liquidity = (S, pid) => {
    const p = S.players[pid]; let v = p.upi + p.khoka;
    SP().forEach(sp => {
      if (!R.isDeed(sp)) return; const d = S.deeds[sp.id];
      if (d.owner !== pid) return;
      if (sp.type === 'property') v += Math.floor(d.level * R.buildCost(sp) / 2);
      if (!d.mortgaged) v += R.mortgageValue(sp);
    });
    return v;
  };

  /* supply bookkeeping for a level change */
  const supplyDelta = (o, n) => ({
    shops: (n <= 4 ? n : 0) - (o <= 4 ? o : 0),
    havelis: (n === 5 ? 1 : 0) - (o === 5 ? 1 : 0),
    sez: (n === 6 ? 1 : 0) - (o === 6 ? 1 : 0)
  });
  R.supplyOk = (S, o, n) => {
    if (!S.settings.supply) return true;
    const d = supplyDelta(o, n);
    return S.supply.shops - d.shops >= 0 && S.supply.havelis - d.havelis >= 0 && S.supply.sez - d.sez >= 0;
  };
  R.applySupply = (S, o, n) => {
    const d = supplyDelta(o, n);
    S.supply.shops -= d.shops; S.supply.havelis -= d.havelis; S.supply.sez -= d.sez;
  };

  /* Can `pid` add one building level to space `id`? {ok, reason, cost, payers:[{pid,share}]} */
  R.canBuild = (S, pid, id, opts = {}) => {
    const sp = SP()[id], d = S.deeds[id];
    const no = reason => ({ ok: false, reason });
    if (!sp || sp.type !== 'property') return no('Only city properties can be built on.');
    if (d.owner === null) return no('Unowned.');
    if (!R.hasSet(S, sp.group, pid)) return no('You need the complete colour set (or a JV for it).');
    const gs = R.groupSpaces(sp.group);
    if (gs.some(s => S.deeds[s.id].mortgaged)) return no('Unmortgage the whole set first.');
    if (d.level >= (opts.maxLevel || 6)) return no('Already at the maximum level.');
    if (S.settings.evenBuild && d.level > Math.min(...gs.map(s => S.deeds[s.id].level))) return no('Build evenly: upgrade your lowest property in the set first.');
    if (!R.supplyOk(S, d.level, d.level + 1)) return no('The bank has no ' + (d.level + 1 <= 4 ? 'Shops' : d.level + 1 === 5 ? 'Havelis' : 'SEZ Towers') + ' left.');
    const cost = opts.free ? 0 : R.buildCost(sp);
    const jv = R.jvOf(S, sp.group);
    const payers = jv && R.inJv(jv, pid) && !gs.every(s => S.deeds[s.id].owner === pid)
      ? [{ pid: jv.a, share: cost / 2 }, { pid: jv.b, share: cost / 2 }] : [{ pid, share: cost }];
    for (const py of payers) if (S.players[py.pid].upi < py.share) return { ok: false, reason: (py.pid === pid ? 'You need ' : S.players[py.pid].name + ' needs ') + BT.util.fmt(py.share) + ' UPI cash.', cost, payers };
    return { ok: true, cost, payers };
  };
  R.canSell = (S, pid, id) => {
    const sp = SP()[id], d = S.deeds[id];
    const no = reason => ({ ok: false, reason });
    if (!sp || sp.type !== 'property') return no('Not a property.');
    if (d.owner === null || !R.hasSet(S, sp.group, pid) && d.owner !== pid) return no('Not yours.');
    if (d.level <= 0) return no('No buildings.');
    const gs = R.groupSpaces(sp.group);
    if (S.settings.evenBuild && d.level < Math.max(...gs.map(s => S.deeds[s.id].level))) return no('Sell evenly: downgrade your highest property first.');
    if (!R.supplyOk(S, d.level, d.level - 1)) return no('The bank lacks the Shops to replace this Haveli.');
    const refund = Math.floor(R.buildCost(sp) / 2);
    return { ok: true, refund };
  };
  R.canMortgage = (S, pid, id) => {
    const sp = SP()[id], d = S.deeds[id];
    if (!R.isDeed(sp) || d.owner !== pid) return { ok: false, reason: 'Not yours.' };
    if (d.mortgaged) return { ok: false, reason: 'Already mortgaged.' };
    if (sp.group && R.groupSpaces(sp.group).some(s => S.deeds[s.id].level > 0)) return { ok: false, reason: 'Sell the buildings in this set first.' };
    return { ok: true, value: R.mortgageValue(sp) };
  };
  R.canUnmortgage = (S, pid, id) => {
    const sp = SP()[id], d = S.deeds[id];
    if (!R.isDeed(sp) || d.owner !== pid || !d.mortgaged) return { ok: false, reason: 'Not mortgaged.' };
    const cost = R.unmortgageCost(sp);
    if (S.players[pid].upi < cost) return { ok: false, reason: 'Need ' + BT.util.fmt(cost) + '.', cost };
    return { ok: true, cost };
  };
  /* A deed may be traded/taken over only if its set has no buildings and no JV */
  R.tradeable = (S, id) => {
    const sp = SP()[id]; if (!R.isDeed(sp)) return false;
    if (sp.group) { if (R.jvOf(S, sp.group)) return false; if (R.groupSpaces(sp.group).some(s => S.deeds[s.id].level > 0)) return false; }
    return true;
  };
  /* JV legal? two players jointly own the whole set, nobody owns it alone */
  R.canFormJv = (S, group, a, b) => {
    if (!S.settings.jv) return { ok: false, reason: 'Joint ventures are disabled.' };
    if (a === b) return { ok: false, reason: 'Pick a partner.' };
    if (R.jvOf(S, group)) return { ok: false, reason: 'This set already has a JV.' };
    const gs = R.groupSpaces(group), own = gs.map(s => S.deeds[s.id].owner);
    if (own.some(o => o === null || (o !== a && o !== b))) return { ok: false, reason: 'You two must own every property of the set between you.' };
    if (!own.includes(a) || !own.includes(b)) return { ok: false, reason: 'Each partner must own at least one property.' };
    return { ok: true };
  };
  R.stakes = (S, pid) => { // shops & big buildings for repair-style cards
    let shops = 0, big = 0;
    SP().forEach(sp => { if (sp.type === 'property' && S.deeds[sp.id].owner === pid) { const l = S.deeds[sp.id].level; if (l >= 1 && l <= 4) shops += l; else if (l >= 5) big++; } });
    return { shops, big };
  };
})(typeof window !== 'undefined' ? window : globalThis);
