/* src/core/game.js — the Bharat Tycoon rules engine (pure state machine, no DOM).
   UI/AI call game.act({type,...}); game emits events via game.drain(). */
(function (root) {
  const BT = (root.BT = root.BT || {});
  const U = BT.util, R = BT.Rules, CFG = BT.CONFIG, SP = BT.SPACES, fmt = U.fmt;
  const fail = error => ({ ok: false, error });
  const MGMT = ['roll', 'end', 'jail'];

  class Game {
    constructor(S) { this.S = S; this.events = []; }

    /* ---------------- creation / persistence ---------------- */
    static create(opts) {
      const settings = Object.assign({}, CFG.defaults, opts.settings || {});
      const S = {
        v: 1, settings, rng: (opts.seed != null ? opts.seed : (Date.now() & 0x7fffffff)) | 0,
        players: opts.players.map((p, i) => ({
          id: i, name: p.name || CFG.defaultNames[i], token: p.token || CFG.tokens[i].id, color: p.color || CFG.tokens[i].color,
          ai: p.ai || null, upi: settings.startCash, khoka: 0, khokaDep: 0, pos: 0, inJail: false, jailTries: 0, bankrupt: false,
          cards: [], ipo: 0, taxImmune: false, rentImmune: false,
          stats: { rentPaid: 0, rentGot: 0, taxPaid: 0, built: 0, jailed: 0, cardsDrawn: 0, laps: 0 }
        })),
        deeds: {}, jvs: [], jvSeq: 1, pot: settings.potSeed, supply: Object.assign({}, CFG.supply),
        decks: {}, pending: null, obligations: [], log: [], history: [], winner: null,
        turn: { cur: 0, round: 1, doubles: 0, extra: false, season: null, dice: null, sentToJail: false, landCtx: null, ai: 0 }
      };
      SP.forEach(sp => { if (R.isDeed(sp)) S.deeds[sp.id] = { owner: null, level: 0, mortgaged: false }; });
      const g = new Game(S);
      ['dalal', 'sarkar'].forEach(k => { S.decks[k] = { draw: U.shuffle(BT.DECKS[k].cards.map(c => c.code), S), discard: [] }; });
      g.log('🪔', 'The game begins! Every tycoon starts with ' + fmt(settings.startCash) + '.');
      g._beginTurn(true);
      return g;
    }
    static load(json) { return new Game(typeof json === 'string' ? JSON.parse(json) : json); }
    toJSON() { return JSON.stringify(this.S); }

    /* ---------------- small helpers ---------------- */
    drain() { const e = this.events; this.events = []; return e; }
    ev(t, d) { this.events.push(Object.assign({ t }, d)); }
    get cur() { return this.S.players[this.S.turn.cur]; }
    P(id) { return this.S.players[id]; }
    active() { return this.S.players.filter(p => !p.bankrupt); }
    others(pid) { return this.active().filter(p => p.id !== pid); }
    tok(p) { return (CFG.tokens.find(t => t.id === p.token) || {}).emoji || '●'; }
    nm(id) { const p = this.S.players[id]; return this.tok(p) + ' ' + p.name; }
    log(icon, text) { this.S.log.push({ icon, text, r: this.S.turn.round }); if (this.S.log.length > 300) this.S.log.shift(); this.ev('log', { icon, text }); }
    die() { return 1 + Math.floor(U.rand(this.S) * 6); }
    nw(pid) { return R.netWorth(this.S, pid); }

    credit(p, amt, reason) { if (amt <= 0) return; p.upi += amt; this.ev('cash', { p: p.id, delta: amt, reason }); }
    transfer(fromId, to, amt, reason, meta = {}) {
      const S = this.S, from = fromId === 'bank' ? null : S.players[fromId];
      if (from) { from.upi -= amt; this.ev('cash', { p: from.id, delta: -amt, reason }); }
      if (to === 'pot') { if (S.settings.potJackpot) { S.pot += amt; this.ev('pot', { value: S.pot }); } }
      else if (to !== 'bank') { S.players[to].upi += amt; this.ev('cash', { p: to, delta: amt, reason }); }
      if (meta.rent && from) { from.stats.rentPaid += amt; if (to !== 'bank' && to !== 'pot') S.players[to].stats.rentGot += amt; }
      if (meta.tax && from) from.stats.taxPaid += amt;
    }
    owe(from, to, amount, reason, meta) { if (amount > 0) this.S.obligations.push(Object.assign({ from, to, amount, reason }, meta || {})); }

    /* ---------------- turn flow ---------------- */
    _snapshot() { this.S.history.push({ round: this.S.turn.round, nw: this.S.players.map(p => R.netWorth(this.S, p.id)) }); }
    _beginTurn(first) {
      const S = this.S, p = this.cur, t = S.turn;
      Object.assign(t, { doubles: 0, extra: false, season: null, dice: null, sentToJail: false, landCtx: null, ai: 0 });
      p.khokaDep = 0;
      if (p.rentImmune === 'next') p.rentImmune = 'active';
      if (first || t.snapRound !== t.round) { this._snapshot(); t.snapRound = t.round; }
      if (this._checkWinAtTurnStart()) return;
      this.ev('turn', { p: p.id, round: t.round });
      S.pending = p.inJail ? { kind: 'jail', player: p.id } : { kind: 'roll', player: p.id };
    }
    _nextTurn() {
      const S = this.S, t = S.turn, n = S.players.length;
      if (this.cur.rentImmune === 'active') this.cur.rentImmune = false;
      let i = t.cur, wrapped = false;
      do { i = (i + 1) % n; if (i === 0) wrapped = true; } while (S.players[i].bankrupt);
      t.cur = i;
      if (wrapped) { t.round++; }
      this._beginTurn(false);
    }
    _checkWinAtTurnStart() {
      const S = this.S, st = S.settings; if (S.winner) return true;
      if (st.winMode === 'target') { const best = this.active().sort((a, b) => this.nw(b.id) - this.nw(a.id))[0]; if (best && this.nw(best.id) >= st.winTarget) return this._win(best.id, 'reached a net worth of ' + fmt(st.winTarget)); }
      if (st.winMode === 'rounds' && S.turn.round > st.maxRounds) { const best = this.active().sort((a, b) => this.nw(b.id) - this.nw(a.id))[0]; return this._win(best.id, 'was richest after ' + st.maxRounds + ' rounds'); }
      return false;
    }
    _win(pid, why) {
      const S = this.S; if (S.winner) return true;
      this._snapshot();
      S.winner = { pid, reason: why }; S.pending = null; S.obligations = [];
      this.log('👑', this.nm(pid) + ' ' + why + ' and is the Bharat Tycoon!');
      this.ev('win', { p: pid }); return true;
    }

    /* progress the machine until it needs input */
    _settle() {
      const S = this.S;
      for (let guard = 0; guard < 400; guard++) {
        if (S.winner) return;
        if (S.pending) {
          if (S.pending.kind === 'debt' && this._debtCovered()) { S.pending = null; continue; }
          return;
        }
        if (S.obligations.length) { this._nextObligation(); continue; }
        const p = this.cur;
        if (p.bankrupt) { this._nextTurn(); continue; }
        if (S.turn.extra && !S.turn.sentToJail) S.pending = { kind: 'roll', player: p.id, extra: true };
        else S.pending = { kind: 'end', player: p.id };
        return;
      }
    }
    _debtCovered() { const d = this.S.pending, ob = this.S.obligations[0]; return !ob || this.P(d.player).upi >= ob.amount || this.P(d.player).bankrupt; }
    _nextObligation() {
      const S = this.S, ob = S.obligations[0], p = S.players[ob.from];
      if (!p || p.bankrupt) { S.obligations.shift(); return; }
      if (p.upi >= ob.amount) {
        S.obligations.shift();
        this.transfer(ob.from, ob.to, ob.amount, ob.reason, ob);
        if (ob.rent) {
          this.ev('rent', { from: ob.from, to: ob.to, amount: ob.amount, space: ob.space });
          if (S.turn.season === 5 && ob.from === S.turn.cur) { this.credit(p, 20, 'UPI cashback'); this.log('📱', this.nm(p.id) + ' gets ₹20L UPI cashback.'); }
        }
        return;
      }
      S.pending = { kind: 'debt', player: p.id, amount: ob.amount, to: ob.to, reason: ob.reason, short: ob.amount - p.upi };
      this.ev('debt', { p: p.id });
    }

    /* ---------------- dispatcher ---------------- */
    act(a) {
      const S = this.S; if (S.winner) return fail('The game is over.');
      const h = this['_a_' + a.type]; if (!h) return fail('Unknown action ' + a.type);
      const r = h.call(this, a, S.pending);
      if (r && r.ok === false) return r;
      this._settle();
      this.ev('sync', {});
      return { ok: true };
    }
    _actor(a, pend, kinds) {
      if (!pend || !kinds.includes(pend.kind)) return null;
      const pid = a.pid != null ? a.pid : pend.player; return pid === pend.player ? this.P(pid) : null;
    }

    /* ---------------- rolling & movement ---------------- */
    _a_roll(a, pend) {
      const p = this._actor(a, pend, ['roll']); if (!p) return fail('Not your roll.');
      this.S.pending = null; this._roll(p, false);
    }
    _roll(p, fromJail) {
      const S = this.S, t = S.turn, d1 = this.die(), d2 = this.die(), season = S.settings.season ? this.die() : 1, dbl = d1 === d2;
      t.dice = { d1, d2, season, total: d1 + d2 }; t.season = season;
      this.ev('roll', { p: p.id, d1, d2, season, double: dbl });
      if (fromJail) {
        if (dbl) { p.inJail = false; p.jailTries = 0; t.extra = false; this.log('🔓', this.nm(p.id) + ' rolled doubles and walks free of ED Custody!'); this._go(p, d1 + d2); return; }
        p.jailTries++;
        if (p.jailTries >= 3) { p.inJail = false; p.jailTries = 0; t.extra = false; this.log('⚖️', this.nm(p.id) + ' pays ' + fmt(S.settings.bail) + ' bail after 3 failed attempts.'); this.owe(p.id, 'bank', S.settings.bail, 'Bail'); this._go(p, d1 + d2); return; }
        this.log('🔒', this.nm(p.id) + ' failed to roll doubles (' + p.jailTries + '/3).'); t.sentToJail = true; return;
      }
      if (dbl) t.doubles++; else t.doubles = 0;
      if (dbl && t.doubles >= 3) { this.log('🚨', this.nm(p.id) + ' rolled three doubles — suspicious! Off to ED Custody.'); this._jail(p); return; }
      t.extra = dbl;
      this._go(p, d1 + d2);
    }
    _go(p, steps) {
      const S = this.S, t = S.turn;
      if (t.season === 6) { this.credit(p, 25, 'Sensex Bull Run'); this.log('🐂', this.nm(p.id) + ' collects ₹25L Sensex Bull Run dividend.'); }
      this._forward(p, steps); 
    }
    _forward(p, steps, noLand) {
      const from = p.pos, path = []; let passed = false;
      for (let i = 0; i < steps; i++) { p.pos = (p.pos + 1) % 48; path.push(p.pos); if (p.pos === 0) passed = true; }
      this.ev('move', { p: p.id, from, path });
      if (passed) this._passGo(p);
      if (!noLand) this._land(p);
    }
    _back(p, n) {
      const from = p.pos, path = [];
      for (let i = 0; i < n; i++) { p.pos = (p.pos + 47) % 48; path.push(p.pos); }
      this.ev('move', { p: p.id, from, path, back: true }); this._land(p);
    }
    _passGo(p) {
      const S = this.S; p.stats.laps++;
      this.credit(p, S.settings.salary, 'Shubh Labh salary');
      this.log('🪔', this.nm(p.id) + ' crosses Shubh Labh — collects ' + fmt(S.settings.salary) + '.');
      this.ev('passgo', { p: p.id });
      if (S.settings.khoka && p.khoka > 0 && S.settings.khokaYield > 0) {
        const y = Math.min(Math.floor(p.khoka * S.settings.khokaYield / 100), S.settings.khokaMax - p.khoka);
        if (y > 0) { p.khoka += y; this.log('🔒', this.nm(p.id) + "'s hidden Khoka quietly grows by " + fmt(y) + '.'); }
      }
      if (p.ipo) {
        const r = this.die(); const amt = r <= 2 ? 0 : r <= 4 ? p.ipo : p.ipo * 3; p.ipo = 0;
        this.ev('ipo', { p: p.id, roll: r, amt });
        if (amt > 0) this.credit(p, amt, 'IPO listing');
        this.log('🚀', this.nm(p.id) + ' IPO lists: ' + (r <= 2 ? 'FLOP — stake lost!' : r <= 4 ? 'flat listing, stake returned (' + fmt(amt) + ').' : 'BLOCKBUSTER! 3× = ' + fmt(amt) + '!'));
      }
    }
    _jail(p) {
      const S = this.S; p.pos = 12; p.inJail = true; p.jailTries = 0; p.stats.jailed++;
      S.turn.sentToJail = true; S.turn.extra = false; S.turn.landCtx = null;
      this.ev('teleport', { p: p.id, to: 12, jail: true }); this.log('🔒', this.nm(p.id) + ' is taken into ED Custody (#12).');
    }

    /* ---------------- jail actions ---------------- */
    _a_jailPay(a, pend) {
      const p = this._actor(a, pend, ['jail']); if (!p) return fail('Not in custody.');
      this.S.pending = null; p.inJail = false; p.jailTries = 0; this.S.turn.extra = true;
      this.owe(p.id, 'bank', this.S.settings.bail, 'Bail'); this.log('⚖️', this.nm(p.id) + ' posts ' + fmt(this.S.settings.bail) + ' bail.');
    }
    _a_jailCard(a, pend) {
      const p = this._actor(a, pend, ['jail']); if (!p) return fail('Not in custody.');
      const i = p.cards.findIndex(c => true); if (i < 0) return fail('You hold no get-out card.');
      const c = p.cards.splice(i, 1)[0]; this.S.decks[c.deck].discard.push(c.code);
      this.S.pending = null; p.inJail = false; p.jailTries = 0; this.S.turn.extra = true;
      this.log('📜', this.nm(p.id) + ' plays "' + this._card(c.deck, c.code).title + '" and leaves ED Custody.');
    }
    _a_jailRoll(a, pend) {
      const p = this._actor(a, pend, ['jail']); if (!p) return fail('Not in custody.');
      this.S.pending = null; this._roll(p, true);
    }

    /* ---------------- landing ---------------- */
    _land(p) {
      const S = this.S, sp = SP[p.pos]; this.ev('land', { p: p.id, pos: p.pos });
      switch (sp.type) {
        case 'property': case 'railway': case 'airport': case 'utility': return this._landDeed(p, sp);
        case 'dalal': case 'sarkar': return this._draw(p, sp.type);
        case 'tax': {
          let amt = sp.id === 4 ? Math.min(sp.price, Math.ceil(p.upi * 0.10)) : sp.price;
          if (p.taxImmune) { p.taxImmune = false; this.log('🛡️', this.nm(p.id) + ' is TAX IMMUNE — ' + sp.name + ' waived!'); return; }
          this.log('📜', this.nm(p.id) + ' pays ' + fmt(amt) + ' — ' + sp.name + (sp.id === 4 ? ' (10% of declared UPI cash, capped at ' + fmt(sp.price) + '; Khoka is exempt).' : '.'));
          this.owe(p.id, 'pot', amt, sp.name, { tax: true }); return;
        }
        case 'special':
          if (sp.id === 43) { const r = this.die(); this.ev('sebi', { p: p.id, roll: r });
            if (r >= 4) { this.credit(p, 120, 'Market Boom'); this.log('📈', 'SEBI Circuit Breaker lifts — BOOM! ' + this.nm(p.id) + ' gains ₹120L.'); }
            else { this.log('📉', 'Circuit Breaker trips — CRASH! ' + this.nm(p.id) + ' loses ₹80L.'); this.owe(p.id, 'pot', 80, 'Market Crash'); }
            return; }
          if (sp.id === 46) { if (!p.ipo && p.upi >= 100) S.pending = { kind: 'ipo', player: p.id }; else this.log('🚀', this.nm(p.id) + ' visits the IPO Launchpad' + (p.ipo ? ' (already invested).' : ' but cannot afford ₹100L.')); return; }
          return;
        case 'corner':
          if (sp.id === 24) {
            if (S.settings.potJackpot && S.pot > 0) { const j = S.pot; S.pot = S.settings.potSeed; this.credit(p, j, 'Diwali Mela jackpot'); this.ev('jackpot', { p: p.id, amt: j }); this.ev('pot', { value: S.pot }); this.log('🎆', this.nm(p.id) + ' wins the DIWALI MELA jackpot of ' + fmt(j) + '!'); }
            else this.log('🎆', this.nm(p.id) + ' enjoys the Diwali Mela.');
          } else if (sp.id === 36) this._raid(p);
          else if (sp.id === 12) this.log('👀', this.nm(p.id) + ' is just visiting ED Custody.');
          else this.log('🪔', this.nm(p.id) + ' lands on Shubh Labh.');
          return;
      }
    }
    _raid(p) {
      const S = this.S;
      if (S.settings.khoka && p.khoka > 0) {
        const seized = p.khoka, pen = Math.round(seized / 2); p.khoka = 0;
        this.ev('raid', { p: p.id, seized, pen });
        this.log('🚨', 'INCOME TAX / ED RAID! ' + this.nm(p.id) + "'s Khoka of " + fmt(seized) + ' is seized + ' + fmt(pen) + ' penalty!');
        this._jail(p); this.owe(p.id, 'pot', pen, 'ED penalty');
      } else { this.ev('raid', { p: p.id, seized: 0, pen: 0 }); this.credit(p, 50, 'Clean audit'); this.log('✅', 'Clean audit! ' + this.nm(p.id) + ' held no hidden cash and earns a ₹50L honesty bonus.'); }
    }
    _landDeed(p, sp) {
      const S = this.S, d = S.deeds[sp.id], ctx = S.turn.landCtx || {}; S.turn.landCtx = null;
      if (d.owner === null) { S.pending = { kind: 'buy', player: p.id, space: sp.id, price: sp.price }; return; }
      if (d.owner === p.id) { this.log('🏠', this.nm(p.id) + ' lands on their own ' + sp.name + '.'); return; }
      if (d.mortgaged) { this.log('🏦', sp.name + ' is mortgaged — no rent due.'); return; }
      if (p.rentImmune === 'active') { this.log('🛡️', this.nm(p.id) + ' is under CSR Rent Immunity — no rent!'); return; }
      const dice = ctx.dice || (S.turn.dice ? S.turn.dice.total : 7);
      let rent = R.rentFor(S, sp.id, { dice, season: S.turn.season, mult: ctx.mult, rollMult: ctx.rollMult });
      if (rent <= 0) { this.log('🌧️', 'No rent due at ' + sp.name + ' this roll.'); return; }
      const jv = sp.group ? R.jvOf(S, sp.group) : null, owner = d.owner;
      if (jv && R.inJv(jv, p.id) && R.inJv(jv, owner)) { rent = Math.round(rent / 2); this.log('🤝', 'JV partners pay half rent: ' + fmt(rent) + '.'); this.owe(p.id, owner, rent, 'Rent · ' + sp.name, { rent: true, space: sp.id }); }
      else if (jv && R.inJv(jv, owner)) {
        const half = Math.round(rent / 2), other = R.partnerOf(jv, owner);
        this.log('💸', this.nm(p.id) + ' owes ' + fmt(rent) + ' rent at ' + sp.name + ' (split between JV partners).');
        this.owe(p.id, owner, half, 'Rent · ' + sp.name, { rent: true, space: sp.id }); this.owe(p.id, other, rent - half, 'Rent · ' + sp.name, { rent: true, space: sp.id });
      } else { this.log('💸', this.nm(p.id) + ' owes ' + fmt(rent) + ' rent to ' + this.nm(owner) + ' at ' + sp.name + '.'); this.owe(p.id, owner, rent, 'Rent · ' + sp.name, { rent: true, space: sp.id }); }
    }

    /* ---------------- buying & auctions ---------------- */
    _a_buy(a, pend) {
      const p = this._actor(a, pend, ['buy']); if (!p) return fail('Nothing to buy.');
      if (p.upi < pend.price) return fail('Not enough UPI cash — raise funds first (Manage) or decline to auction.');
      this.S.pending = null; this._give(pend.space, p, pend.price, 'purchased');
    }
    _give(spaceId, p, price, how) {
      const sp = SP[spaceId]; this.S.deeds[spaceId].owner = p.id;
      if (price > 0) this.transfer(p.id, 'bank', price, 'Bought ' + sp.name);
      this.ev('buy', { p: p.id, space: spaceId, price }); this.log('🔑', this.nm(p.id) + ' ' + how + ' ' + sp.name + (price ? ' for ' + fmt(price) + '.' : '.'));
    }
    _a_decline(a, pend) {
      const p = this._actor(a, pend, ['buy']); if (!p) return fail('Nothing to decline.');
      const S = this.S; S.pending = null;
      if (!S.settings.auctions) { this.log('🙅', this.nm(p.id) + ' passes on ' + SP[pend.space].name + '.'); return; }
      const order = []; const n = S.players.length;
      for (let k = 1; k <= n; k++) { const q = S.players[(p.id + k) % n]; if (!q.bankrupt) order.push(q.id); }
      S.pending = { kind: 'auction', space: pend.space, player: order[0], order, out: [], bid: 0, high: null, price: pend.price };
      this.ev('auction', { space: pend.space }); this.log('🔨', 'AUCTION for ' + SP[pend.space].name + ' (listed ' + fmt(pend.price) + ')!');
    }
    _a_bid(a, pend) {
      if (!pend || pend.kind !== 'auction') return fail('No auction.');
      const p = this.P(pend.player); const amt = Math.floor(a.amount);
      if (!(amt > pend.bid) || amt < 10) return fail('Bid must be higher than ' + fmt(Math.max(pend.bid, 9)) + '.');
      if (amt > p.upi) return fail('You only have ' + fmt(p.upi) + ' in UPI cash.');
      pend.bid = amt; pend.high = p.id; this.ev('bid', { p: p.id, amt }); this.log('🔨', this.nm(p.id) + ' bids ' + fmt(amt) + '.');
      this._auctionNext(pend);
    }
    _a_passBid(a, pend) {
      if (!pend || pend.kind !== 'auction') return fail('No auction.');
      pend.out.push(pend.player); this.log('✋', this.nm(pend.player) + ' drops out.'); this._auctionNext(pend);
    }
    _auctionNext(A) {
      const S = this.S, alive = A.order.filter(id => !A.out.includes(id));
      if (A.high !== null && alive.length <= 1) { S.pending = null; const w = this.P(A.high); this._give(A.space, w, A.bid, 'won the auction for'); return; }
      if (alive.length === 0) { S.pending = null; this.log('🔨', 'No bids — ' + SP[A.space].name + ' stays with the RBI.'); return; }
      let i = A.order.indexOf(A.player);
      for (let k = 0; k < A.order.length; k++) { i = (i + 1) % A.order.length; const id = A.order[i]; if (!A.out.includes(id) && id !== A.high) { A.player = id; return; } }
      // only the high bidder remains
      S.pending = null; this._give(A.space, this.P(A.high), A.bid, 'won the auction for');
    }

    /* ---------------- cards ---------------- */
    _card(deck, code) { return BT.DECKS[deck].cards.find(c => c.code === code); }
    _draw(p, deck) {
      const S = this.S, dk = S.decks[deck];
      if (!dk.draw.length) { dk.draw = U.shuffle(dk.discard, S); dk.discard = []; }
      const code = dk.draw.shift(); p.stats.cardsDrawn++;
      S.pending = { kind: 'card', player: p.id, deck, code };
      this.ev('card', { p: p.id, deck, code }); this.log(deck === 'dalal' ? '🐂' : '🏛️', this.nm(p.id) + ' draws "' + this._card(deck, code).title + '".');
    }
    _a_ackCard(a, pend) {
      const p = this._actor(a, pend, ['card']); if (!p) return fail('No card.');
      const S = this.S, card = this._card(pend.deck, pend.code); S.pending = null;
      const kept = this._apply(p, pend.deck, card);
      if (!kept) S.decks[pend.deck].discard.push(card.code);
    }
    /* returns true if the card is kept by the player */
    _apply(p, deck, card) {
      const S = this.S, fx = card.fx, t = S.turn;
      switch (fx.t) {
        case 'gain': this.credit(p, fx.amt, card.title); break;
        case 'advance': {
          if (fx.taxImmune) p.taxImmune = true;
          const steps = ((fx.to - p.pos + 48) % 48) || 48;
          if (!fx.go) { p.pos = fx.to; this.ev('teleport', { p: p.id, to: fx.to }); this._land(p); }
          else this._forward(p, steps);
          break; }
        case 'nearest': {
          let k = 0, pos = p.pos; const ok = s => fx.kind === 'transit' ? R.isTransit(s) : s.type === 'utility';
          do { pos = (pos + 1) % 48; k++; } while (!ok(SP[pos]));
          t.landCtx = { mult: fx.mult, rollMult: fx.rollMult, dice: fx.rollMult ? this.die() + this.die() : undefined };
          this._forward(p, k); break; }
        case 'repairs': {
          const { shops, big } = R.stakes(S, p.id), amt = shops * fx.shop + big * fx.big;
          if (amt > 0) { this.log('🧾', this.nm(p.id) + ' owes ' + fmt(amt) + ' (' + shops + ' shops, ' + big + ' havelis/SEZ).'); this.owe(p.id, fx.to, amt, card.title); } else this.log('😌', 'No buildings — nothing to pay.');
          break; }
        case 'takeover': {
          const cands = SP.filter(s => s.type === 'property' && S.deeds[s.id].owner !== null && S.deeds[s.id].owner !== p.id && !S.deeds[s.id].mortgaged && S.deeds[s.id].level === 0 && R.tradeable(S, s.id) && !R.hasSet(S, s.group, S.deeds[s.id].owner)).map(s => s.id);
          if (cands.length && p.upi >= fx.price) S.pending = { kind: 'pickDeed', purpose: 'takeover', player: p.id, candidates: cands, price: fx.price, title: card.title };
          else this.log('🤷', 'No eligible property (or not enough cash) — the bid lapses.');
          break; }
        case 'jail': this._jail(p); break;
        case 'repo': {
          const mort = SP.filter(s => R.isDeed(s) && S.deeds[s.id].owner === p.id && S.deeds[s.id].mortgaged).map(s => s.id);
          if (mort.length) S.pending = { kind: 'choice', player: p.id, purpose: 'repo', title: card.title, options: [{ id: 'unmortgage', label: 'Unmortgage a property at 50% off' }, { id: 'cash', label: 'Collect ' + fmt(fx.alt) }], alt: fx.alt, cands: mort };
          else this.credit(p, fx.alt, card.title);
          break; }
        case 'back': this._back(p, fx.n); break;
        case 'payEach': this.others(p.id).forEach(q => this.owe(p.id, q.id, fx.amt, card.title)); break;
        case 'collectEach': this.others(p.id).forEach(q => this.owe(q.id, p.id, fx.amt, card.title)); break;
        case 'toPot': this.owe(p.id, 'pot', fx.amt, card.title); break;
        case 'fromPot': { const a = S.settings.potJackpot ? Math.min(S.pot, fx.amt) : fx.amt; if (S.settings.potJackpot) { S.pot -= a; this.ev('pot', { value: S.pot }); } this.credit(p, a, card.title); break; }
        case 'khokaCheck':
          if (S.settings.khoka && p.khoka > 0) { const lost = Math.floor(p.khoka * fx.forfeit); p.khoka -= lost; if (S.settings.potJackpot) S.pot += lost; this.log('🔍', this.nm(p.id) + ' forfeits ' + fmt(lost) + ' of Khoka to FEMA scrutiny!'); }
          else { this.credit(p, fx.bonus, 'Honesty bonus'); this.log('✅', this.nm(p.id) + ' has no Khoka — honesty bonus!'); }
          break;
        case 'keep': p.cards.push({ deck, code: card.code }); return true;
        case 'perDeed': { const n = R.ownedDeeds(S, p.id).length; this.owe(p.id, 'pot', n * fx.amt, card.title); break; }
        case 'perNetwork': { const n = R.ownedDeeds(S, p.id).filter(s => s.type !== 'property').length; this.credit(p, Math.max(fx.min, n * fx.amt), card.title); break; }
        case 'msme': {
          const cands = SP.filter(s => s.type === 'property' && R.canBuild(S, p.id, s.id, { free: true, maxLevel: 4 }).ok).map(s => s.id);
          const uniq = cands;
          if (uniq.length) S.pending = { kind: 'choice', player: p.id, purpose: 'msme', title: card.title, options: [{ id: 'free', label: 'Upgrade one Shop for FREE' }, { id: 'cash', label: 'Collect ' + fmt(fx.alt) }], alt: fx.alt, cands: uniq };
          else this.credit(p, fx.alt, card.title);
          break; }
        case 'csr': this.owe(p.id, 'pot', fx.amt, card.title); p.rentImmune = 'next'; this.log('🛡️', this.nm(p.id) + ' earns Rent Immunity for the next turn.'); break;
      }
      return false;
    }
    _a_choose(a, pend) {
      const p = this._actor(a, pend, ['choice']); if (!p) return fail('No choice pending.');
      const S = this.S; S.pending = null;
      if (a.id === 'cash') { this.credit(p, pend.alt, pend.title); return; }
      if (pend.purpose === 'repo') S.pending = { kind: 'pickDeed', purpose: 'repo', player: p.id, candidates: pend.cands, title: pend.title };
      else S.pending = { kind: 'pickDeed', purpose: 'msme', player: p.id, candidates: pend.cands, title: pend.title };
    }
    _a_pickDeed(a, pend) {
      const p = this._actor(a, pend, ['pickDeed']); if (!p) return fail('Nothing to pick.');
      const S = this.S;
      if (a.spaceId == null) { S.pending = null; if (pend.purpose === 'repo') this.credit(p, 50, pend.title); else if (pend.purpose === 'msme') this.credit(p, 75, pend.title); else this.log('🤷', this.nm(p.id) + ' declines the takeover.'); return; }
      if (!pend.candidates.includes(a.spaceId)) return fail('Not a valid choice.');
      const sp = SP[a.spaceId], d = S.deeds[a.spaceId]; S.pending = null;
      if (pend.purpose === 'takeover') {
        const owner = this.P(d.owner), si = owner.cards.findIndex(c => c.code === 'DS-16');
        if (si >= 0) { const c = owner.cards.splice(si, 1)[0]; S.decks[c.deck].discard.push(c.code); this.log('⚖️', this.nm(owner.id) + ' plays the Supreme Court Stay Order — takeover BLOCKED!'); return; }
        this.transfer(p.id, owner.id, pend.price, 'Hostile takeover'); d.owner = p.id; this.ev('buy', { p: p.id, space: sp.id, price: pend.price });
        this.log('🏴‍☠️', this.nm(p.id) + ' takes over ' + sp.name + ' from ' + this.nm(owner.id) + ' for ' + fmt(pend.price) + '!');
      } else if (pend.purpose === 'repo') {
        const cost = Math.round(R.unmortgageCost(sp) / 2); if (p.upi < cost) { this.credit(p, 50, pend.title); return; }
        this.transfer(p.id, 'bank', cost, 'Unmortgage'); d.mortgaged = false; this.log('🏦', this.nm(p.id) + ' unmortgages ' + sp.name + ' at half price (' + fmt(cost) + ').');
      } else { R.applySupply(S, d.level, d.level + 1); d.level++; this.ev('build', { p: p.id, space: sp.id, level: d.level }); this.log('🏗️', this.nm(p.id) + ' upgrades ' + sp.name + ' for free to ' + CFG.levelNames[d.level] + '.'); }
    }
    _a_ipo(a, pend) {
      const p = this._actor(a, pend, ['ipo']); if (!p) return fail('No IPO offer.');
      this.S.pending = null;
      if (a.invest && p.upi >= 100) { this.transfer(p.id, 'bank', 100, 'IPO stake'); p.ipo = 100; this.log('🚀', this.nm(p.id) + ' invests ₹100L in an IPO — it lists when they next cross Shubh Labh.'); }
      else this.log('🚀', this.nm(p.id) + ' skips the IPO.');
    }

    /* ---------------- ending the turn ---------------- */
    _a_endTurn(a, pend) {
      const p = this._actor(a, pend, ['end']); if (!p) return fail('You cannot end the turn yet.');
      this.S.pending = null; this._nextTurn();
    }

    /* ---------------- management (build / mortgage / khoka) ---------------- */
    _mg(a, pend, liquid) { return this._actor(a, pend, liquid ? MGMT.concat(['debt', 'buy']) : MGMT); }
    _a_build(a, pend) {
      const p = this._mg(a, pend); if (!p) return fail('You can only build on your own turn, between rolls.');
      const c = R.canBuild(this.S, p.id, a.spaceId); if (!c.ok) return fail(c.reason);
      const sp = SP[a.spaceId], d = this.S.deeds[a.spaceId];
      c.payers.forEach(py => { if (py.share > 0) this.transfer(py.pid, 'bank', py.share, 'Build ' + sp.name); });
      R.applySupply(this.S, d.level, d.level + 1); d.level++; p.stats.built++;
      this.ev('build', { p: p.id, space: sp.id, level: d.level }); this.log('🏗️', this.nm(p.id) + ' builds ' + CFG.levelNames[d.level] + ' at ' + sp.name + ' (' + fmt(c.cost) + (c.payers.length > 1 ? ', split 50-50' : '') + ').');
    }
    _a_sell(a, pend) {
      const p = this._mg(a, pend, true); if (!p) return fail('Not now.');
      const c = R.canSell(this.S, p.id, a.spaceId); if (!c.ok) return fail(c.reason);
      const sp = SP[a.spaceId], d = this.S.deeds[a.spaceId], jv = R.jvOf(this.S, sp.group);
      R.applySupply(this.S, d.level, d.level - 1); d.level--;
      if (jv) { this.credit(this.P(jv.a), c.refund / 2, 'Sold building'); this.credit(this.P(jv.b), c.refund / 2, 'Sold building'); } else this.credit(this.P(d.owner), c.refund, 'Sold building');
      this.ev('build', { p: p.id, space: sp.id, level: d.level, sold: true }); this.log('💱', this.nm(p.id) + ' sells a building at ' + sp.name + ' for ' + fmt(c.refund) + '.');
    }
    _a_mortgage(a, pend) {
      const p = this._mg(a, pend, true); if (!p) return fail('Not now.');
      const c = R.canMortgage(this.S, p.id, a.spaceId); if (!c.ok) return fail(c.reason);
      this.S.deeds[a.spaceId].mortgaged = true; this.credit(p, c.value, 'Mortgage'); this.log('🏦', this.nm(p.id) + ' mortgages ' + SP[a.spaceId].name + ' for ' + fmt(c.value) + '.');
    }
    _a_unmortgage(a, pend) {
      const p = this._mg(a, pend); if (!p) return fail('Not now.');
      const c = R.canUnmortgage(this.S, p.id, a.spaceId); if (!c.ok) return fail(c.reason);
      this.transfer(p.id, 'bank', c.cost, 'Unmortgage'); this.S.deeds[a.spaceId].mortgaged = false; this.log('🏦', this.nm(p.id) + ' redeems ' + SP[a.spaceId].name + ' for ' + fmt(c.cost) + '.');
    }
    _a_khokaDeposit(a, pend) {
      const S = this.S, p = this._mg(a, pend); if (!p) return fail('Not now.');
      if (!S.settings.khoka) return fail('Khoka is disabled.');
      const amt = Math.min(Math.floor(a.amount), p.upi, S.settings.khokaMax - p.khoka, S.settings.khokaPerTurn - p.khokaDep);
      if (amt <= 0) return fail(p.khokaDep >= S.settings.khokaPerTurn ? 'Deposit limit of ' + fmt(S.settings.khokaPerTurn) + ' per turn reached.' : p.khoka >= S.settings.khokaMax ? 'Khoka envelope is full.' : 'No UPI cash to hide.');
      p.upi -= amt; p.khoka += amt; p.khokaDep += amt; this.ev('khoka', { p: p.id, delta: amt }); this.log('🔒', this.nm(p.id) + ' tucks a hidden amount into Khoka.');
    }
    _a_khokaWithdraw(a, pend) {
      const p = this._mg(a, pend, true); if (!p) return fail('Not now.');
      const amt = Math.min(Math.floor(a.amount), p.khoka); if (amt <= 0) return fail('Khoka is empty.');
      p.khoka -= amt; p.upi += amt; this.ev('khoka', { p: p.id, delta: -amt }); this.log('🔓', this.nm(p.id) + ' brings ' + fmt(amt) + ' out of Khoka into UPI.');
    }

    /* ---------------- joint ventures ---------------- */
    _a_formJV(a, pend) {
      const S = this.S, p = this._mg(a, pend); if (!p) return fail('Not now.');
      const c = R.canFormJv(S, a.group, a.a, a.b); if (!c.ok) return fail(c.reason);
      S.jvs.push({ id: S.jvSeq++, group: a.group, a: a.a, b: a.b });
      this.ev('jv', { group: a.group }); this.log('🤝', this.nm(a.a) + ' & ' + this.nm(a.b) + ' form a 50-50 JOINT VENTURE on ' + CFG.groups[a.group].label + '!');
    }
    _a_dissolveJV(a, pend) {
      const S = this.S, p = this._mg(a, pend); if (!p) return fail('Not now.');
      const jv = S.jvs.find(j => j.id === a.id); if (!jv) return fail('No such JV.');
      if (!R.inJv(jv, p.id)) return fail('Only a JV partner can dissolve it.');
      if (R.groupSpaces(jv.group).some(s => S.deeds[s.id].level > 0)) return fail('Sell the buildings in the set first.');
      S.jvs = S.jvs.filter(j => j.id !== jv.id); this.log('🤝', 'The JV on ' + CFG.groups[jv.group].label + ' is dissolved.');
    }

    /* ---------------- trading ---------------- */
    validateTrade(o) {
      const S = this.S, A = this.P(o.from), B = this.P(o.to);
      if (!A || !B || A.bankrupt || B.bankrupt || A === B) return 'Pick another player.';
      for (const [giver, side] of [[A, o.give], [B, o.get]]) {
        if ((side.cash || 0) < 0 || (side.cash || 0) > giver.upi) return giver.name + ' cannot afford ' + fmt(side.cash) + '.';
        for (const id of side.deeds || []) { if (S.deeds[id].owner !== giver.id) return 'Ownership changed.'; if (!R.tradeable(S, id)) return SP[id].name + ' cannot be traded (buildings/JV in its set).'; }
        for (const code of side.cards || []) if (!giver.cards.some(c => c.code === code)) return 'Card not held.';
      }
      const n = x => (x.deeds || []).length + (x.cards || []).length + (x.cash ? 1 : 0);
      if (!n(o.give) && !n(o.get)) return 'Empty trade.';
      return null;
    }
    _a_trade(a, pend) {
      const S = this.S, p = this._mg(a, pend); if (!p) return fail('Trades happen on your turn between rolls.');
      const o = a.offer; if (o.from !== p.id && o.to !== p.id) return fail('You must be part of the trade.');
      const err = this.validateTrade(o); if (err) return fail(err);
      const A = this.P(o.from), B = this.P(o.to);
      const mv = (giver, taker, side) => {
        if (side.cash) this.transfer(giver.id, taker.id, side.cash, 'Trade');
        (side.deeds || []).forEach(id => { S.deeds[id].owner = taker.id; if (S.deeds[id].mortgaged) { const fee = Math.round(R.mortgageValue(SP[id]) * 0.1); this.owe(taker.id, 'bank', fee, 'Mortgage interest'); } });
        (side.cards || []).forEach(code => { const i = giver.cards.findIndex(c => c.code === code); taker.cards.push(giver.cards.splice(i, 1)[0]); });
      };
      mv(A, B, o.give); mv(B, A, o.get);
      this.ev('trade', { from: A.id, to: B.id });
      this.log('🤝', 'TRADE: ' + this.nm(A.id) + ' ⇄ ' + this.nm(B.id) + ' — ' + this.describeSide(o.give) + ' for ' + this.describeSide(o.get) + '.');
    }
    describeSide(s) { const b = []; if (s.cash) b.push(fmt(s.cash)); (s.deeds || []).forEach(id => b.push(SP[id].short || SP[id].name)); (s.cards || []).forEach(c => b.push('📜' + c)); return b.length ? b.join(' + ') : 'nothing'; }

    /* ---------------- bankruptcy ---------------- */
    _a_bankrupt(a, pend) {
      const p = this._mg(a, pend, true); if (!p) return fail('Not now.');
      if (pend.kind !== 'debt' && !a.resign) return fail('You are not in debt.');
      const creditor = pend.kind === 'debt' ? pend.to : 'bank';
      this._bankrupt(p, creditor);
    }
    _bankrupt(p, creditor) {
      const S = this.S; S.pending = null;
      // sell buildings back to the bank
      let cash = p.upi + p.khoka; p.upi = 0; p.khoka = 0;
      SP.forEach(sp => { if (sp.type === 'property' && S.deeds[sp.id].owner === p.id && S.deeds[sp.id].level > 0) { const d = S.deeds[sp.id]; cash += Math.floor(R.buildCost(sp) / 2) * d.level; R.applySupply(S, d.level, 0); d.level = 0; } });
      S.jvs = S.jvs.filter(j => !R.inJv(j, p.id));
      const heir = creditor !== 'bank' && creditor !== 'pot' ? this.P(creditor) : null;
      if (heir && !heir.bankrupt) {
        heir.upi += cash; this.ev('cash', { p: heir.id, delta: cash, reason: 'Inheritance' });
        R.ownedDeeds(S, p.id).forEach(sp => { S.deeds[sp.id].owner = heir.id; });
        heir.cards.push(...p.cards);
        this.log('💀', this.nm(p.id) + ' goes BANKRUPT! ' + this.nm(heir.id) + ' inherits everything.');
      } else {
        R.ownedDeeds(S, p.id).forEach(sp => { S.deeds[sp.id] = { owner: null, level: 0, mortgaged: false }; });
        p.cards.forEach(c => S.decks[c.deck].discard.push(c.code));
        this.log('💀', this.nm(p.id) + ' goes BANKRUPT! All holdings return to the RBI.');
      }
      p.cards = []; p.bankrupt = true; p.ipo = 0; p.inJail = false;
      S.obligations = S.obligations.filter(o => o.from !== p.id && o.to !== p.id);
      this.ev('bankrupt', { p: p.id });
      const alive = this.active();
      if (alive.length === 1) { this._win(alive[0].id, 'is the last tycoon standing'); return; }
      if (S.turn.cur === p.id) { S.turn.extra = false; this._nextTurn(); }
    }
    /* voluntary resignation on your own turn */
    _a_resign(a, pend) { const p = this._mg(a, pend, true); if (!p) return fail('Not now.'); this._bankrupt(p, 'bank'); }

    /* ---------------- manual "Banker Desk" overrides (tabletop companion mode) ---------------- */
    _a_desk(a) {
      const S = this.S, p = a.pid != null ? this.P(a.pid) : null;
      switch (a.op) {
        case 'cash': p.upi = Math.max(0, p.upi + a.delta); this.log('🖊️', 'Banker adjusts ' + this.nm(p.id) + ' by ' + (a.delta >= 0 ? '+' : '') + fmt(a.delta) + '.'); break;
        case 'khoka': p.khoka = U.clamp(p.khoka + a.delta, 0, S.settings.khokaMax); break;
        case 'move': p.pos = U.clamp(a.to, 0, 47); this.ev('teleport', { p: p.id, to: p.pos }); break;
        case 'owner': { const d = S.deeds[a.spaceId]; d.owner = a.owner; if (a.owner === null) { R.applySupply(S, d.level, 0); d.level = 0; d.mortgaged = false; } S.jvs = S.jvs.filter(j => R.groupSpaces(j.group).every(s => [j.a, j.b].includes(S.deeds[s.id].owner))); break; }
        case 'level': { const d = S.deeds[a.spaceId]; const L = U.clamp(a.level, 0, 6); R.applySupply(S, d.level, L); d.level = L; break; }
        case 'mortgage': S.deeds[a.spaceId].mortgaged = !S.deeds[a.spaceId].mortgaged; break;
        case 'pot': S.pot = Math.max(0, S.pot + a.delta); break;
      }
      this.ev('sync', {});
    }
  }
  BT.Game = Game;
})(typeof window !== 'undefined' ? window : globalThis);
