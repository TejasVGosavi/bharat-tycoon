/* src/ui/dialogs.js — HTML builders for every dialog (actions are wired in main.js via data-act) */
(function (root) {
  const BT = (root.BT = root.BT || {}), A = BT.Art, CFG = BT.CONFIG, SP = BT.SPACES, R = BT.Rules, U = BT.util, fmt = U.fmt, esc = U.esc;
  const tk = p => '<span class="tk">' + A.token(p.token, p.color) + '</span>';
  const wrap = (cls, inner, opts = {}) => '<div class="dlg-back' + (opts.light ? ' light' : '') + '"><div class="dlg ' + cls + '" role="dialog" aria-modal="true">' + (opts.close ? '<button class="dlg-x" data-act="closeUser" aria-label="Close">✕</button>' : '') + inner + '</div></div>';

  const Dlg = (BT.Dlg = {
    wrap,
    /* ---------- deed card (also printed in Studio) ---------- */
    deedCard(S, id, o = {}) {
      const sp = SP[id], c = sp.group ? CFG.groups[sp.group] : { label: sp.subtext || sp.type, hex: '#1e293b', light: '#475569', text: '#fff' };
      const d = S.deeds[id], m = R.ladder(S), owner = d && d.owner !== null ? S.players[d.owner] : null; let rows = '';
      if (sp.type === 'property') {
        const cur = d ? d.level : -1;
        const row = (lbl, val, hi) => '<div class="rr' + (hi ? ' hi' : '') + '"><span>' + lbl + '</span><b>' + fmt(val) + '</b></div>';
        rows = row('Base rent', sp.baseRent, cur === 0 && !(owner && R.hasSet(S, sp.group, owner.id))) + row('Colour set (' + m.set + '×)', sp.baseRent * m.set, cur === 0 && owner && R.hasSet(S, sp.group, owner.id)) +
          [1, 2, 3, 4].map(k => row(k + ' Shop' + (k > 1 ? 's' : '') + ' (' + m[k] + '×)', sp.baseRent * m[k], cur === k)).join('') + row('5-Star Haveli (' + m[5] + '×)', sp.baseRent * m[5], cur === 5) + row('SEZ Skyscraper (' + m[6] + '×)', sp.baseRent * m[6], cur === 6);
      } else if (R.isTransit(sp)) rows = CFG.transitRent.slice(1).map((r, i) => '<div class="rr"><span>' + (i + 1) + ' Transit Hub' + (i ? 's' : '') + '</span><b>' + fmt(r) + '</b></div>').join('');
      else if (sp.type === 'utility') rows = [1, 2, 3].map(n => '<div class="rr"><span>' + n + ' Utilit' + (n > 1 ? 'ies' : 'y') + '</span><b>' + CFG.utilityMult[n] + '× dice roll</b></div>').join('');
      const foot = sp.type === 'property' ? 'Build ' + fmt(R.buildCost(sp)) + ' per level · Mortgage ' + fmt(R.mortgageValue(sp)) : 'Mortgage ' + fmt(R.mortgageValue(sp));
      return '<div class="deedcard" style="--g:' + c.hex + ';--gl:' + c.light + '"><div class="dc-head">' + A.arch('#d4af37', '#78540d') + '<div class="dc-sub">SPACE #' + sp.id + ' · ' + esc(c.label) + '</div><div class="dc-name">' + esc(sp.name) + '</div><div class="dc-art">' + A.tile(sp.art) + '</div></div>' +
        '<div class="dc-price">Purchase value ' + fmt(sp.price) + '</div><div class="dc-rows">' + rows + '</div><div class="dc-foot">' + foot + '</div>' +
        (o.status && d ? '<div class="dc-own">' + (owner ? tk(owner) + 'Owned by <b>' + esc(owner.name) + '</b>' + (d.mortgaged ? ' · <em>MORTGAGED</em>' : '') + (sp.group && R.jvOf(S, sp.group) ? ' · 🤝 JV' : '') + (d.level ? ' · ' + CFG.levelNames[d.level] : '') : 'Unowned — available from the RBI') + '</div>' : '') + '</div>';
    },
    deedView(S, id) { return wrap('dlg-sm', Dlg.deedCard(S, id, { status: true }) + '<div class="dlg-foot"><button class="btn gold" data-act="closeUser">Close</button></div>', { close: true }); },

    buy(S, pend, canAfford, actor) {
      const sp = SP[pend.space], short = pend.price - actor.upi;
      return wrap('dlg-sm', '<h2 class="dlg-title">🔑 ' + esc(actor.name) + ' — buy ' + esc(sp.short || sp.name) + '?</h2>' + Dlg.deedCard(S, sp.id) +
        '<div class="dlg-foot"><button class="btn green" data-act="buy"' + (canAfford ? '' : ' disabled') + '>Buy for ' + fmt(pend.price) + '</button>' +
        (canAfford ? '' : '<button class="btn" data-act="manage">Raise ' + fmt(short) + '</button>') +
        '<button class="btn red" data-act="decline">' + (S.settings.auctions ? 'Decline → Auction' : 'Pass') + '</button></div><p class="dlg-note">You have ' + fmt(actor.upi) + ' in UPI cash' + (actor.khoka ? ' (+ ' + fmt(actor.khoka) + ' hidden in Khoka)' : '') + '.</p>', { light: true });
    },
    card(S, pend, human) {
      const card = BT.DECKS[pend.deck].cards.find(c => c.code === pend.code), dk = BT.DECKS[pend.deck], p = S.players[pend.player];
      return wrap('dlg-sm', '<div class="pcard ' + pend.deck + '"><div class="pc-back">' + A.deckBack(pend.deck) + '</div><div class="pc-face"><div class="pc-top"><span>' + pend.code + '</span><b>' + (pend.deck === 'dalal' ? '🐂 ' : '🏛️ ') + dk.name + '</b></div><div class="pc-ic">' + (pend.deck === 'dalal' ? '🐂' : '🏛️') + '</div><h3>' + esc(card.title) + '</h3><p>' + esc(card.text) + '</p><div class="pc-who">' + tk(p) + esc(p.name) + '</div></div></div>' +
        '<div class="dlg-foot">' + (human ? '<button class="btn gold lg" data-act="ackCard">Resolve card</button>' : '<span class="dlg-note">Reading…</span>') + '</div>', { light: true });
    },
    auction(S, pend, human, viewer) {
      const sp = SP[pend.space], bidder = S.players[pend.player], hi = pend.high !== null ? S.players[pend.high] : null;
      const b = pend.bid;
      const quick = [10, 50, 100].map(n => '<button class="btn sm" data-act="bid" data-amt="' + (b + n) + '"' + (b + n > bidder.upi ? ' disabled' : '') + '>+' + n + '</button>').join('');
      return wrap('dlg-md', '<h2 class="dlg-title">🔨 Auction — ' + esc(sp.name) + '</h2><div class="auc"><div>' + Dlg.deedCard(S, sp.id) + '</div><div class="auc-side">' +
        '<div class="auc-bid"><small>Current bid</small><b>' + (hi ? fmt(b) : '—') + '</b><span>' + (hi ? tk(hi) + esc(hi.name) : 'No bids yet') + '</span></div>' +
        '<div class="auc-turn">' + tk(bidder) + '<div><small>' + (human ? 'Your bid, ' : 'Waiting for ') + '</small><b>' + esc(bidder.name) + '</b><small>UPI ' + fmt(bidder.upi) + '</small></div></div>' +
        (human ? '<div class="auc-ctl"><div class="row">' + quick + '</div><div class="row"><input id="bid-amt" type="number" min="' + (b + 1) + '" step="10" value="' + (b === 0 ? Math.max(10, Math.floor(sp.price * .4 / 10) * 10) : b + 10) + '"/><button class="btn gold" data-act="bidCustom">Bid</button></div><button class="btn red block" data-act="passBid">Drop out</button></div>' : '<p class="dlg-note think">Bots are bidding</p>') +
        '<div class="auc-list">' + pend.order.map(id => { const q = S.players[id]; return '<span class="' + (pend.out.includes(id) ? 'out' : '') + '">' + tk(q) + '</span>'; }).join('') + '</div></div></div>', { light: true });
    },
    ipo(S, pend) { const p = S.players[pend.player]; return wrap('dlg-sm', '<h2 class="dlg-title">🚀 IPO Launchpad</h2><div class="ipo-art">' + A.tile('ipo') + '</div><p class="dlg-p">Invest <b>₹100L</b> in a hot IPO. It lists when you next cross Shubh Labh: roll 1–2 <b>flop</b> (lose it), 3–4 <b>flat</b> (money back), 5–6 <b>blockbuster</b> (3× = ₹300L).</p><div class="dlg-foot"><button class="btn green" data-act="ipoYes">Invest ₹100L</button><button class="btn" data-act="ipoNo">Skip</button></div>', { light: true }); },
    choice(S, pend) { return wrap('dlg-sm', '<h2 class="dlg-title">' + esc(pend.title) + '</h2><div class="choice">' + pend.options.map(o => '<button class="btn gold block" data-act="choose" data-id="' + o.id + '">' + esc(o.label) + '</button>').join('') + '</div>', { light: true }); },
    pickDeed(S, pend) {
      const p = S.players[pend.player];
      return wrap('dlg-lg', '<h2 class="dlg-title">' + esc(pend.title) + ' — choose a property' + (pend.price ? ' (pay ' + fmt(pend.price) + ')' : '') + '</h2><div class="pick-grid">' + pend.candidates.map(id => {
        const sp = SP[id], c = CFG.groups[sp.group], o = S.deeds[id].owner;
        return '<button class="pick" data-act="pick" data-id="' + id + '" style="--g:' + c.hex + '"><i></i><b>' + esc(sp.short || sp.name) + '</b><small>' + fmt(sp.price) + (o !== null && o !== p.id ? ' · ' + esc(S.players[o].name.split(' ')[0]) : '') + '</small></button>';
      }).join('') + '</div><div class="dlg-foot"><button class="btn" data-act="pick" data-id="">Cancel</button></div>', { light: true });
    },

    /* ---------- manage assets (also used for debt mode) ---------- */
    manage(S, pid, actorOk, debt) {
      const p = S.players[pid], B = [];
      if (debt) B.push('<div class="debt"><b>💸 You owe ' + fmt(debt.amount) + '</b> — ' + esc(debt.reason) + (debt.to !== 'bank' && debt.to !== 'pot' ? ' to ' + esc(S.players[debt.to].name) : '') + '. You have ' + fmt(p.upi) + '. <b>Raise ' + fmt(Math.max(0, debt.amount - p.upi)) + ' more</b> (mortgage, sell buildings, bring Khoka out, or trade) — or declare bankruptcy.<div class="dlg-foot"><button class="btn red" data-act="bankrupt">💀 Declare bankruptcy</button></div></div>');
      B.push('<div class="mg-top"><span>' + tk(p) + '<b>' + esc(p.name) + '</b></span><span>UPI <b>' + fmt(p.upi) + '</b></span>' + (S.settings.khoka ? '<span>Khoka <b>' + fmt(p.khoka) + '</b></span>' : '') + '<span>Net worth <b>' + fmt(R.netWorth(S, pid)) + '</b></span></div>');
      if (S.settings.khoka) {
        const room = Math.min(p.upi, S.settings.khokaMax - p.khoka, S.settings.khokaPerTurn - p.khokaDep);
        B.push('<div class="mg-khoka"><div><b>🔒 Khoka envelope</b><small>Hidden from rivals · max ' + fmt(S.settings.khokaMax) + ' · deposit ≤ ' + fmt(S.settings.khokaPerTurn) + '/turn · +' + S.settings.khokaYield + '% each FY · seized (+50% penalty) at the ED Raid space!</small></div>' +
          '<input id="khoka-amt" type="number" min="1" step="10" value="' + Math.max(10, Math.min(50, room || 50)) + '"/><button class="btn sm" data-act="kdep"' + (actorOk && !debt && room > 0 ? '' : ' disabled') + '>Hide ➜</button><button class="btn sm" data-act="kwd"' + (actorOk && p.khoka > 0 ? '' : ' disabled') + '>➜ Bring out</button></div>');
      }
      if (p.cards.length) B.push('<div class="mg-cards">📜 ' + p.cards.map(c => '<span class="chip">' + esc(BT.DECKS[c.deck].cards.find(x => x.code === c.code).title) + '</span>').join('') + '</div>');
      const mine = R.ownedDeeds(S, pid); if (!mine.length) B.push('<p class="dlg-p">You own no properties yet.</p>');
      CFG.groupOrder.concat(['transit', 'utility']).forEach(gk => {
        const list = mine.filter(s => gk === 'transit' ? R.isTransit(s) : gk === 'utility' ? s.type === 'utility' : s.group === gk); if (!list.length) return;
        const c = CFG.groups[gk], jv = CFG.groups[gk] ? R.jvOf(S, gk) : null;
        let jvHtml = '';
        if (c) {
          if (jv) jvHtml = '<span class="jvtag">🤝 JV with ' + esc(S.players[R.partnerOf(jv, pid)].name.split(' ')[0]) + (R.inJv(jv, pid) && actorOk ? ' <button class="btn sm" data-act="dissolveJV" data-id="' + jv.id + '">Dissolve</button>' : '') + '</span>';
          else if (actorOk && S.settings.jv) S.players.filter(q => !q.bankrupt && q.id !== pid).forEach(q => { if (R.canFormJv(S, gk, pid, q.id).ok) jvHtml += '<button class="btn sm blue" data-act="formJV" data-g="' + gk + '" data-p="' + q.id + '">🤝 JV with ' + esc(q.name.split(' ')[0]) + '</button>'; });
        }
        B.push('<div class="mg-group"><div class="mg-gh" style="background:' + (c ? c.hex : gk === 'utility' ? '#0369a1' : '#1e293b') + ';color:' + (c ? c.text : '#fff') + '"><b>' + (c ? c.label : gk === 'utility' ? 'Utility Giants' : 'Transit Hubs') + '</b>' + (c && R.hasSet(S, gk, pid) ? ' <span>★ complete set</span>' : '') + '<span class="sp"></span>' + jvHtml + '</div>' +
          list.map(sp => {
            const d = S.deeds[sp.id], bc = R.canBuild(S, pid, sp.id), sc = R.canSell(S, pid, sp.id), mc = R.canMortgage(S, pid, sp.id), uc = R.canUnmortgage(S, pid, sp.id);
            const btn = (act, label, c, cls) => '<button class="btn sm ' + (cls || '') + '" data-act="' + act + '" data-id="' + sp.id + '"' + (actorOk && c.ok && !(debt && act === 'build') ? '' : ' disabled title="' + esc(c.reason || (actorOk ? '' : 'Not your turn')) + '"') + '>' + label + '</button>';
            return '<div class="mg-row' + (d.mortgaged ? ' mort' : '') + '"><div class="mg-n"><b>' + esc(sp.short || sp.name) + '</b><small>' + (sp.type === 'property' ? CFG.levelNames[d.level] : sp.subtext) + ' · rent ' + fmt(d.mortgaged ? 0 : R.rentFor(S, sp.id, { dice: 7 })) + '</small></div><div class="mg-b">' +
              (sp.type === 'property' ? btn('build', '＋ ' + fmt(R.buildCost(sp)), bc, 'green') + btn('sell', '－', sc) : '') + (d.mortgaged ? btn('unmortgage', 'Redeem ' + fmt(R.unmortgageCost(sp)), uc, 'gold') : btn('mortgage', 'Mortgage +' + fmt(R.mortgageValue(sp)), mc)) + '</div></div>';
          }).join('') + '</div>');
      });
      return wrap('dlg-lg mg', '<h2 class="dlg-title">🏗️ ' + (debt ? 'Raise funds' : 'Manage assets') + '</h2><div class="mg-body">' + B.join('') + '</div>' + (debt ? '' : '<div class="dlg-foot"><button class="btn gold" data-act="closeUser">Done</button></div>'), { close: !debt });
    },

    /* ---------- trading ---------- */
    trade(S, draft) {
      const me = S.players[draft.from], others = S.players.filter(q => !q.bankrupt && q.id !== me.id), tp = S.players[draft.to];
      const side = (p, sel, key) => {
        const deeds = R.ownedDeeds(S, p.id).filter(s => R.tradeable(S, s.id)), cards = p.cards;
        return '<div class="tr-side"><h4>' + tk(p) + esc(p.name) + (key === 'give' ? ' gives' : ' gives') + '</h4><label class="tr-cash">Cash ₹<input type="number" min="0" max="' + p.upi + '" step="10" data-tr="' + key + '-cash" value="' + (sel.cash || 0) + '"/>L <small>(of ' + fmt(p.upi) + ')</small></label>' +
          (deeds.length ? deeds.map(s => '<label class="tr-i"><input type="checkbox" data-tr="' + key + '-deed" value="' + s.id + '"' + ((sel.deeds || []).includes(s.id) ? ' checked' : '') + '/><i style="background:' + (s.group ? CFG.groups[s.group].hex : '#334155') + '"></i>' + esc(s.short || s.name) + ' <small>' + fmt(s.price) + (S.deeds[s.id].mortgaged ? ' · mortgaged' : '') + '</small></label>').join('') : '<p class="dlg-note">No tradeable properties</p>') +
          cards.map(c => '<label class="tr-i"><input type="checkbox" data-tr="' + key + '-card" value="' + c.code + '"' + ((sel.cards || []).includes(c.code) ? ' checked' : '') + '/>📜 ' + esc(BT.DECKS[c.deck].cards.find(x => x.code === c.code).title) + '</label>').join('') + '</div>';
      };
      return wrap('dlg-xl', '<h2 class="dlg-title">🤝 Propose a trade</h2><div class="tr-pick">Trade with <select data-tr="partner">' + others.map(q => '<option value="' + q.id + '"' + (q.id === draft.to ? ' selected' : '') + '>' + esc(q.name) + (q.ai ? ' 🤖' : '') + '</option>').join('') + '</select></div>' +
        '<div class="tr-grid">' + side(me, draft.give, 'give') + side(tp, draft.get, 'get') + '</div><p class="dlg-note">Properties in a set with buildings or a JV cannot be traded. Mortgaged deeds cost the receiver 10% interest.</p>' +
        '<div class="dlg-foot"><button class="btn" data-act="closeUser">Cancel</button><button class="btn gold" data-act="sendTrade">Send offer</button></div>', { close: true });
    },
    tradeAsk(S, offer, summary) {
      const A1 = S.players[offer.from], B1 = S.players[offer.to];
      return wrap('dlg-sm', '<h2 class="dlg-title">🤝 Trade offer for ' + esc(B1.name) + '</h2><p class="dlg-p">' + tk(A1) + '<b>' + esc(A1.name) + '</b> offers <b>' + esc(summary.give) + '</b> in exchange for <b>' + esc(summary.get) + '</b>.</p><div class="dlg-foot"><button class="btn green" data-act="tradeYes">Accept</button><button class="btn red" data-act="tradeNo">Decline</button></div>', { light: true });
    },
    portfolio(S, pid) {
      const p = S.players[pid], list = R.ownedDeeds(S, pid);
      return wrap('dlg-lg', '<h2 class="dlg-title">' + tk(p) + esc(p.name) + (p.ai ? ' 🤖 ' + p.ai : '') + '</h2><div class="mg-top"><span>UPI <b>' + fmt(p.upi) + '</b></span><span>Worth <b>' + fmt(R.netWorth(S, pid, false)) + '</b> <small>(excl. hidden Khoka)</small></span><span>Deeds <b>' + list.length + '</b></span><span>Rent paid <b>' + fmt(p.stats.rentPaid) + '</b></span><span>Rent earned <b>' + fmt(p.stats.rentGot) + '</b></span></div>' +
        '<div class="pick-grid">' + (list.length ? list.map(sp => '<button class="pick" data-act="deed" data-id="' + sp.id + '" style="--g:' + (sp.group ? CFG.groups[sp.group].hex : '#334155') + '"><i></i><b>' + esc(sp.short || sp.name) + '</b><small>' + (sp.type === 'property' ? CFG.levelNames[S.deeds[sp.id].level] : sp.subtext) + (S.deeds[sp.id].mortgaged ? ' · mortgaged' : '') + '</small></button>').join('') : '<p class="dlg-p">No properties yet.</p>') + '</div><div class="dlg-foot"><button class="btn gold" data-act="closeUser">Close</button></div>', { close: true });
    },

    /* ---------- setup / settings / rules / game over ---------- */
    setup(prev, hasSave) {
      const n = prev.n || 4, rows = [0, 1, 2, 3, 4, 5].map(i => {
        const pl = prev.players[i] || {}, ai = pl.ai === undefined ? (i === 0 ? null : 'normal') : pl.ai;
        return '<div class="su-row' + (i >= n ? ' off' : '') + '" data-row="' + i + '"><span class="tk" data-prev="' + i + '">' + A.token(pl.token || CFG.tokens[i].id, CFG.tokens[i].color) + '</span><input class="su-name" value="' + esc(pl.name || CFG.defaultNames[i]) + '" maxlength="24"/>' +
          '<select class="su-tok">' + CFG.tokens.map(t => '<option value="' + t.id + '"' + ((pl.token || CFG.tokens[i].id) === t.id ? ' selected' : '') + '>' + t.emoji + ' ' + t.name + '</option>').join('') + '</select>' +
          '<select class="su-ai"><option value=""' + (!ai ? ' selected' : '') + '>🧑 Human</option>' + ['easy', 'normal', 'shark'].map(l => '<option value="' + l + '"' + (ai === l ? ' selected' : '') + '>🤖 ' + l[0].toUpperCase() + l.slice(1) + '</option>').join('') + '</select></div>';
      }).join('');
      const s = prev.settings, chk = (k, label, tip) => '<label class="su-chk" title="' + tip + '"><input type="checkbox" data-s="' + k + '"' + (s[k] ? ' checked' : '') + '/> ' + label + '</label>';
      return wrap('dlg-xl setup', '<h2 class="dlg-title royal">🪔 New Game — Bharat Tycoon</h2><div class="su-grid"><div><h4>Players</h4><label class="su-n">How many tycoons? <select id="su-n">' + [2, 3, 4, 5, 6].map(k => '<option' + (k === n ? ' selected' : '') + '>' + k + '</option>').join('') + '</select></label>' + rows + '<p class="dlg-note">Pick any mix of humans (hot-seat) and bots. Khoka is shown only to whoever is playing.</p></div>' +
        '<div><h4>Game mode</h4><select id="su-mode" data-s="winMode"><option value="classic"' + (s.winMode === 'classic' ? ' selected' : '') + '>Classic — last tycoon standing</option><option value="target"' + (s.winMode === 'target' ? ' selected' : '') + '>Sprint — first to a net-worth target</option><option value="rounds"' + (s.winMode === 'rounds' ? ' selected' : '') + '>Timed — richest after N rounds</option></select>' +
        '<div class="su-two"><label>Sprint target (₹L)<input type="number" data-s="winTarget" value="' + s.winTarget + '" step="500" min="2000"/></label><label>Timed rounds <input type="number" data-s="maxRounds" value="' + s.maxRounds + '" min="10" max="200"/></label></div>' +
        '<div class="su-two"><label>Starting cash (₹L)<input type="number" data-s="startCash" value="' + s.startCash + '" step="100" min="500"/></label><label>Rent ladder <select data-s="ladder"><option value="original"' + (s.ladder === 'original' ? ' selected' : '') + '>Original (5×…100×)</option><option value="balanced"' + (s.ladder === 'balanced' ? ' selected' : '') + '>Balanced (gentler)</option></select></label></div>' +
        '<h4>House rules</h4><div class="su-chks">' + chk('khoka', '🔒 Khoka hidden cash & ED raids', 'Hide cash from rivals — risky!') + chk('season', '🎲 Saffron Season die', 'Monsoon, weddings, UPI cashback, bull run') + chk('auctions', '🔨 Auctions on declined deeds', '') + chk('evenBuild', '🏗️ Even-build rule', 'Build evenly across a colour set') + chk('jv', '🤝 50-50 Joint Ventures', 'Two players can co-own a colour set') + chk('potJackpot', '🪔 Diwali Mela jackpot pot', 'Taxes & fines feed a jackpot') + chk('supply', '📦 Limited building supply', 'Only 32 shops / 12 havelis / 6 SEZ') + '</div></div></div>' +
        '<div class="dlg-foot">' + (hasSave ? '<button class="btn" data-act="continueGame">Continue saved game</button>' : '') + '<button class="btn" data-act="closeUser" data-needs-game' + (prev.hasGame ? '' : ' hidden') + '>Cancel</button><button class="btn gold lg" data-act="startGame">Start Game 🎲</button></div>', {});
    },
    settings(st) {
      return wrap('dlg-sm', '<h2 class="dlg-title">⚙️ Settings</h2><div class="set-list"><label><input type="checkbox" data-set="sound"' + (st.sound ? ' checked' : '') + '/> Sound effects</label><label>Volume <input type="range" min="0" max="1" step="0.05" data-set="vol" value="' + st.vol + '"/></label>' +
        '<label>Animation speed <select data-set="speed"><option value="1.6"' + (st.speed == 1.6 ? ' selected' : '') + '>Relaxed</option><option value="1"' + (st.speed == 1 ? ' selected' : '') + '>Normal</option><option value="0.5"' + (st.speed == 0.5 ? ' selected' : '') + '>Fast</option><option value="0.15"' + (st.speed == 0.15 ? ' selected' : '') + '>Turbo</option></select></label>' +
        '<label><input type="checkbox" data-set="tabletop"' + (st.tabletop ? ' checked' : '') + '/> Tabletop orientation (tile text faces each side, like the physical board)</label>' +
        '<label><input type="checkbox" data-set="autoEnd"' + (st.autoEnd ? ' checked' : '') + '/> Auto-end my turn when nothing is left to do</label></div>' +
        '<div class="dlg-foot"><button class="btn sm" data-act="exportSave">⬇ Export save</button><button class="btn sm" data-act="importSave">⬆ Import save</button><button class="btn gold" data-act="closeUser">Done</button></div>', { close: true });
    },
    rules() {
      return wrap('dlg-lg rules', '<h2 class="dlg-title">📖 How to play Bharat Tycoon</h2><div class="rules-body">' +
        '<h4>Goal</h4><p>Buy the 33 deeds of Bharat, collect rent, build Shops → Havelis → SEZ Towers and outlast your rivals. Win modes: <b>Classic</b> (last tycoon standing), <b>Sprint</b> (first to the net-worth target), <b>Timed</b> (richest after N rounds). All money is in ₹ Lakhs (₹L).</p>' +
        '<h4>Your turn</h4><p>Roll two ivory dice (doubles = roll again; three doubles = ED Custody) <b>plus the saffron Season die</b>: 3 🌧️ monsoon (no transit rent), 4 🪔 wedding boom (+50% Haveli rent), 5 📱 UPI cashback (₹20L back on rent you pay), 6 🐂 bull run (+₹25L). Pass or land on <b>Shubh Labh</b> for ₹200L.</p>' +
        '<h4>Properties</h4><p>Land on an unowned deed to buy it — or decline and it goes to <b>auction</b>. Own a full colour set for 2× base rent and the right to build (evenly). Level 1–4 = Commercial Shops (5×/15×/35×/50× rent), 5 = 5-Star Haveli (70×), 6 = SEZ Skyscraper (100×). Transit Hubs pay 25→450L by how many you own; Utilities pay a multiple of the dice. Mortgage for 50% of price (redeem at +10%).</p>' +
        '<h4>🤝 Joint Ventures</h4><p>If two players between them hold every deed of a colour set, they can form a <b>50-50 JV</b>: both may build there (costs split), outside rent is split 50-50, and partners pay each other half rent.</p>' +
        '<h4>🔒 Khoka &amp; ED raids</h4><p>Hide up to ₹300L (≤₹100L per turn) in your Khoka envelope — rivals can\'t see it, it\'s exempt from the 10% GST slab and it grows 10% each time you cross Shubh Labh. But land on <b>Income Tax / ED Raid</b> holding Khoka and it\'s <b>seized plus a 50% penalty</b>, and you go to ED Custody. A clean audit earns ₹50L. Smart players bring it out before the raid square!</p>' +
        '<h4>Cards</h4><p><b>Dalal Street</b> (market chance) and <b>Sarkar Policy</b> (gazette) each have 16 cards. Keep-cards (Stay Order, Anticipatory Bail) free you from ED Custody and can be traded.</p>' +
        '<h4>Special squares</h4><p>🎆 <b>Diwali Mela</b> pays the whole pot (fed by taxes, fines, penalties). 📈 <b>SEBI Circuit Breaker</b>: roll 4-6 boom +₹120L, 1-3 crash −₹80L. 🚀 <b>IPO Launchpad</b>: invest ₹100L, it lists when you next cross Shubh Labh (flop / flat / 3×). GST and Luxury squares are taxes into the pot.</p>' +
        '<h4>Debt</h4><p>If you can\'t pay, raise cash by selling buildings, mortgaging, bringing Khoka out or trading. If you can\'t cover it, you\'re bankrupt and your assets go to your creditor (or back to the RBI).</p><h4>Shortcuts</h4><p><kbd>Space</kbd> roll / end turn · <kbd>M</kbd> manage · <kbd>T</kbd> trade</p></div><div class="dlg-foot"><button class="btn gold" data-act="closeUser">Let\'s play</button></div>', { close: true });
    },
    gameOver(S) {
      const w = S.players[S.winner.pid], ranks = S.players.map(p => ({ p, nw: p.bankrupt ? 0 : R.netWorth(S, p.id) })).sort((a, b) => b.nw - a.nw);
      const W = 520, H = 190, hist = S.history, maxNW = Math.max(1000, ...hist.flatMap(h => h.nw)), n = Math.max(1, hist.length - 1);
      const lines = S.players.map(p => '<polyline fill="none" stroke="' + p.color + '" stroke-width="2.2" points="' + hist.map((h, i) => (10 + i / n * (W - 20)).toFixed(1) + ',' + (H - 14 - h.nw[p.id] / maxNW * (H - 28)).toFixed(1)).join(' ') + '"/>').join('');
      return wrap('dlg-lg gameover', '<div class="go-crown">👑</div><h2 class="dlg-title royal">' + esc(w.name) + ' is the Bharat Tycoon!</h2><p class="go-why">' + esc(S.winner.reason) + ' · Round ' + S.turn.round + '</p>' +
        '<table class="go-t"><tr><th></th><th>Conglomerate</th><th>Net worth</th><th>Deeds</th><th>Rent paid</th><th>Rent earned</th><th>Built</th></tr>' + ranks.map((r, i) => '<tr class="' + (i === 0 ? 'win' : '') + '"><td>' + tk(r.p) + '</td><td>' + (i + 1) + '. ' + esc(r.p.name) + (r.p.bankrupt ? ' 💀' : '') + '</td><td>' + fmt(r.nw) + '</td><td>' + R.ownedDeeds(S, r.p.id).length + '</td><td>' + fmt(r.p.stats.rentPaid) + '</td><td>' + fmt(r.p.stats.rentGot) + '</td><td>' + r.p.stats.built + '</td></tr>').join('') + '</table>' +
        '<svg class="go-chart" viewBox="0 0 ' + W + ' ' + H + '"><rect width="' + W + '" height="' + H + '" rx="10" fill="#1e0c07"/>' + [0.25, 0.5, 0.75].map(f => '<line x1="10" x2="' + (W - 10) + '" y1="' + (H - 14 - f * (H - 28)) + '" y2="' + (H - 14 - f * (H - 28)) + '" stroke="#522518" stroke-dasharray="3 4"/>').join('') + lines + '<text x="14" y="16" fill="#f3d58a" font-size="10" font-family="monospace">Net worth by round (max ' + fmt(maxNW) + ')</text></svg>' +
        '<div class="dlg-foot"><button class="btn" data-act="viewBoard">View board</button><button class="btn gold lg" data-act="newgame">Play again</button></div>', { light: true });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
