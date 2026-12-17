/* src/core/ai.js — bot players (easy / normal / shark). Pure: reads a Game, returns an action. */
(function (root) {
  const BT = (root.BT = root.BT || {});
  const R = BT.Rules, SP = BT.SPACES, CFG = BT.CONFIG, U = BT.util;
  const LV = {
    easy:   { reserve: 40,  build: 150, bid: 0.8,  trade: -60, khoka: false },
    normal: { reserve: 150, build: 250, bid: 0.95, trade: 20,  khoka: true },
    shark:  { reserve: 110, build: 200, bid: 1.1,  trade: 70,  khoka: true }
  };
  const lv = p => LV[p.ai] || LV.normal;

  const AI = (BT.AI = {
    LV,
    danger(g, p) {
      let m = 0;
      for (let k = 1; k <= 12; k++) { const id = (p.pos + k) % 48, d = g.S.deeds[id]; if (d && d.owner !== null && d.owner !== p.id && !d.mortgaged) m = Math.max(m, R.rentFor(g.S, id, { dice: 7 })); }
      return Math.min(m, 600);
    },
    reserve(g, p) { return lv(p).reserve + 0.5 * AI.danger(g, p); },
    value(g, p, id) {
      const S = g.S, sp = SP[id]; let v = sp.price;
      if (sp.type === 'property') {
        const gs = R.groupSpaces(sp.group), mine = gs.filter(s => S.deeds[s.id].owner === p.id).length;
        if (mine === gs.length - 1) v *= 2.1; else if (mine > 0) v *= 1 + 0.25 * mine;
        const blocker = S.players.some(q => q.id !== p.id && !q.bankrupt && gs.filter(s => S.deeds[s.id].owner === q.id).length === gs.length - 1);
        if (blocker) v *= 1.4;
      } else if (R.isTransit(sp)) v *= 1 + 0.3 * R.networkCount(S, p.id, 'transit');
      else v *= 0.9 + 0.15 * R.networkCount(S, p.id, 'utility');
      return v;
    },
    /* optional management step before rolling / ending: returns an action or null */
    manage(g, p) {
      const S = g.S, c = lv(p), t = S.turn; if (t.ai > 14) return null;
      const pend = S.pending, res = AI.reserve(g, p), tick = a => { t.ai++; return a; };
      if (S.settings.khoka && c.khoka) {
        const toRaid = (36 - p.pos + 48) % 48;
        if (p.khoka > 0 && toRaid <= 12 && pend.kind !== 'end') return tick({ type: 'khokaWithdraw', amount: p.khoka });
        if (pend.kind === 'end' && toRaid > 14 && p.upi > 650 && p.khokaDep < S.settings.khokaPerTurn && p.khoka < S.settings.khokaMax) return tick({ type: 'khokaDeposit', amount: Math.min(100, p.upi - 600) });
      }
      // redeem
      const mort = SP.filter(s => R.isDeed(s) && R.canUnmortgage(S, p.id, s.id).ok && p.upi - R.unmortgageCost(s) >= res + 150).sort((a, b) => b.price - a.price)[0];
      if (mort) return tick({ type: 'unmortgage', spaceId: mort.id });
      // build
      const m = R.ladder(S);
      const cands = SP.filter(s => s.type === 'property' && R.canBuild(S, p.id, s.id).ok).map(s => {
        const cb = R.canBuild(S, p.id, s.id), mine = cb.payers.find(x => x.pid === p.id), share = mine ? mine.share : 0, lvl = S.deeds[s.id].level;
        return { s, share, score: s.baseRent * (m[lvl + 1] - (lvl ? m[lvl] : m.set)) / Math.max(1, cb.cost) };
      }).filter(x => p.upi - x.share >= c.build + 0.5 * AI.danger(g, p)).sort((a, b) => b.score - a.score);
      if (cands.length) return tick({ type: 'build', spaceId: cands[0].s.id });
      return null;
    },
    /* a trade the bot would like to propose (or null) — driver decides who answers */
    proposal(g, p) {
      if (p.ai === 'easy' || g.S.turn.round < 3) return null;
      const S = g.S, res = AI.reserve(g, p);
      for (const grp of CFG.groupOrder) {
        const gs = R.groupSpaces(grp), mine = gs.filter(s => S.deeds[s.id].owner === p.id);
        if (mine.length !== gs.length - 1) continue;
        const miss = gs.find(s => S.deeds[s.id].owner !== p.id); const o = S.deeds[miss.id].owner;
        if (o === null || o === p.id || !R.tradeable(S, miss.id) || R.jvOf(S, grp)) continue;
        const cash = Math.round(miss.price * 1.8 / 10) * 10;
        if (p.upi - cash < res) continue;
        const offer = { from: p.id, to: o, give: { cash }, get: { deeds: [miss.id] } };
        if (!g.validateTrade(offer)) return offer;
      }
      return null;
    },
    /* does bot `aid` accept `offer` (offer.from gives .give, offer.to gives .get)? */
    evaluateTrade(g, offer, aid) {
      const S = g.S, me = g.P(aid), other = offer.from === aid ? offer.to : offer.from;
      const mineGives = offer.from === aid ? offer.give : offer.get, mineGets = offer.from === aid ? offer.get : offer.give;
      let score = (mineGets.cash || 0) - (mineGives.cash || 0);
      (mineGets.deeds || []).forEach(id => score += AI.value(g, me, id) - SP[id].price * 0.0);
      (mineGets.cards || []).forEach(() => score += 60);
      (mineGives.cards || []).forEach(() => score -= 60);
      (mineGives.deeds || []).forEach(id => {
        const sp = SP[id]; let v = sp.price;
        if (sp.type === 'property') {
          const gs = R.groupSpaces(sp.group), his = gs.filter(s => S.deeds[s.id].owner === other).length + (mineGives.deeds || []).filter(x => SP[x].group === sp.group).length;
          if (his >= gs.length - 0 && his === gs.length) v *= 2.4; else if (his === gs.length - 1) v *= 1.3;
          if (gs.filter(s => S.deeds[s.id].owner === aid).length === gs.length) v *= 1.8; // breaking my own set
        }
        score -= v;
      });
      return { accept: score >= lv(me).trade, score };
    },
    evaluateJV(g, group, aid) { return aid != null; },

    decide(g) {
      const S = g.S, pend = S.pending; if (!pend) return null;
      const p = g.P(pend.player), c = lv(p), res = AI.reserve(g, p);
      switch (pend.kind) {
        case 'roll': case 'end': {
          const m = AI.manage(g, p); if (m) return m;
          return { type: pend.kind === 'roll' ? 'roll' : 'endTurn' }; }
        case 'jail': {
          if (p.cards.length) return { type: 'jailCard' };
          const free = SP.filter(s => R.isDeed(s) && S.deeds[s.id].owner === null).length;
          if (p.upi - S.settings.bail >= res + 200 && free > 8) return { type: 'jailPay' };
          const m = AI.manage(g, p); if (m) return m;
          return { type: 'jailRoll' }; }
        case 'buy': {
          const sp = SP[pend.space]; 
          if (p.upi < pend.price && p.khoka >= pend.price - p.upi && p.ai !== 'easy') return { type: 'khokaWithdraw', amount: pend.price - p.upi };
          if (p.upi < pend.price) return { type: 'decline' };
          const after = p.upi - pend.price, syn = AI.value(g, p, pend.space) / pend.price;
          if (p.ai === 'easy') return after >= 0 && U.rand(S) < 0.85 ? { type: 'buy' } : { type: 'decline' };
          if (after >= res || (syn >= 1.35 && after >= res / 3)) return { type: 'buy' };
          return { type: 'decline' }; }
        case 'auction': {
          const sp = SP[pend.space], val = AI.value(g, p, pend.space) * c.bid;
          const cap = Math.min(val, p.upi - res / 2), step = pend.bid === 0 ? Math.max(10, Math.floor(sp.price * 0.4 / 10) * 10) : 10;
          const next = pend.bid + step;
          if (next <= cap && next <= p.upi) return { type: 'bid', amount: next };
          return { type: 'passBid' }; }
        case 'card': return { type: 'ackCard' };
        case 'ipo': return { type: 'ipo', invest: p.ai !== 'easy' ? p.upi - 100 >= res * 1.5 : U.rand(S) < 0.5 };
        case 'choice': return { type: 'choose', id: pend.options[0].id };
        case 'pickDeed': {
          if (pend.purpose === 'takeover') {
            if (p.upi - pend.price < res) return { type: 'pickDeed', spaceId: null };
            const best = pend.candidates.map(id => ({ id, v: AI.value(g, p, id) })).sort((a, b) => b.v - a.v)[0];
            return { type: 'pickDeed', spaceId: best.id }; }
          const best = pend.candidates.map(id => ({ id, v: SP[id].price })).sort((a, b) => b.v - a.v)[0];
          return { type: 'pickDeed', spaceId: best.id }; }
        case 'debt': return AI.raise(g, p, pend);
      }
      return null;
    },
    raise(g, p, pend) {
      const S = g.S, need = pend.short;
      if (p.khoka > 0) return { type: 'khokaWithdraw', amount: Math.min(p.khoka, need) };
      const inSet = s => s.group && R.hasSet(S, s.group, p.id);
      const mort = SP.filter(s => R.isDeed(s) && R.canMortgage(S, p.id, s.id).ok).sort((a, b) => (inSet(a) - inSet(b)) || (a.price - b.price));
      const free = mort.filter(s => !inSet(s))[0]; if (free) return { type: 'mortgage', spaceId: free.id };
      const sells = SP.filter(s => s.type === 'property' && R.canSell(S, p.id, s.id).ok).sort((a, b) => a.baseRent - b.baseRent);
      if (sells.length) return { type: 'sell', spaceId: sells[0].id };
      if (mort.length) return { type: 'mortgage', spaceId: mort[0].id };
      return { type: 'bankrupt' };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
