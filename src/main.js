/* src/main.js — controller: turn pump, animation, input handling, persistence */
(function (root) {
  const BT = (root.BT = root.BT || {}), A = BT.Art, CFG = BT.CONFIG, SP = BT.SPACES, R = BT.Rules, U = BT.util, fmt = U.fmt, esc = U.esc;
  const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms));
  const KEY = 'bt.save.v1', SKEY = 'bt.settings.v1', PKEY = 'bt.setup.v1';
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } } };

  const UI = (BT.UI = {
    game: null, busy: false, viewPid: 0, userView: null, draft: null, tradeAskResolve: null,
    settings: Object.assign({ sound: true, vol: 0.5, speed: 1, tabletop: false, autoEnd: false }, store.get(SKEY) || {}),

    /* ------------ boot ------------ */
    init() {
      UI.applySettings();
      $('brand-crest').innerHTML = '<div>₹</div>';
      UI.decor();
      $('main-tabs').addEventListener('click', e => { const t = e.target.closest('.tab'); if (t) UI.tab(t.dataset.tab); });
      document.addEventListener('click', UI.onClick);
      document.addEventListener('change', UI.onChange);
      document.addEventListener('input', e => { if (e.target.matches('[data-set="vol"]')) { UI.settings.vol = +e.target.value; UI.applySettings(); } });
      document.addEventListener('keydown', UI.onKey);
      BT.Board.onTile = id => { BT.Board.select(id); UI.openUser(BT.Dlg.deedView(UI.game.S, id)); };
      const saved = store.get(KEY);
      UI.showSetup(!!(saved && !saved.winner));
    },
    decor() {
      const d = $('table-decor'), put = (cls, html, css) => { const e = document.createElement('div'); e.className = 'd ' + cls; e.style.cssText = css; e.innerHTML = html; d.appendChild(e); };
      put('', A.diya(), 'left:1.5%;top:22%;width:74px;height:62px');
      put('', A.diya(), 'left:.5%;top:58%;width:60px;height:50px;opacity:.9');
      put('', A.marigold(), 'left:2%;top:40%;width:48px;height:48px;transform:rotate(20deg)');
      put('', A.marigold(), 'right:1%;top:12%;width:56px;height:56px;transform:rotate(-30deg)');
      put('', A.marigold(), 'right:2%;bottom:6%;width:44px;height:44px');
      put('', A.petal(), 'left:4%;top:74%;width:20px;height:30px;transform:rotate(40deg)');
      put('', A.petal(), 'right:5%;top:46%;width:18px;height:28px;transform:rotate(-20deg)');
    },
    applySettings() {
      const s = UI.settings; BT.Sfx.on = s.sound; BT.Sfx.vol = s.vol; BT.Board.speed = +s.speed; BT.Board.tabletop = s.tabletop;
      if (BT.Board.el) BT.Board.setTabletop(s.tabletop);
      $('btn-sound').textContent = s.sound ? '🔊' : '🔇'; store.set(SKEY, s);
    },
    toast(msg, bad) { const t = $('toast'); t.textContent = msg; t.classList.toggle('bad', !!bad); t.classList.add('on'); clearTimeout(UI._tt); UI._tt = setTimeout(() => t.classList.remove('on'), 3200); },
    tab(name) {
      document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === name));
      document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'view-' + name));
      if (name !== 'play' && BT.Studio) BT.Studio.render(name);
    },

    /* ------------ layers ------------ */
    openUser(html, view) { UI.userView = view || null; $('dlg-user').innerHTML = html; $('dlg-user').classList.add('open'); },
    closeUser() { UI.userView = null; UI.draft = null; $('dlg-user').classList.remove('open'); $('dlg-user').innerHTML = ''; },
    setLayer(id, html) { const l = $(id); if (!html) { if (l.classList.contains('open')) { l.classList.remove('open'); l.innerHTML = ''; l.dataset.sig = ''; } return; } if (l.dataset.sig !== html) { l.innerHTML = html; l.dataset.sig = html; } l.classList.add('open'); },
    confirm(html) { return new Promise(res => { UI._confirm = res; $('dlg-confirm').innerHTML = html; $('dlg-confirm').classList.add('open'); }); },
    resolveConfirm(v) { $('dlg-confirm').classList.remove('open'); $('dlg-confirm').innerHTML = ''; const r = UI._confirm; UI._confirm = null; if (r) r(v); },

    /* ------------ game lifecycle ------------ */
    showSetup(hasSave) {
      const prev = store.get(PKEY) || { n: 4, players: [], settings: Object.assign({}, CFG.defaults) };
      prev.settings = Object.assign({}, CFG.defaults, prev.settings); prev.hasGame = !!UI.game;
      UI.openUser(BT.Dlg.setup(prev, hasSave), { setup: true });
    },
    startFromSetup() {
      const root_ = $('dlg-user'), n = +root_.querySelector('#su-n').value, players = [], used = new Set(), st = {};
      root_.querySelectorAll('[data-s]').forEach(e => { st[e.dataset.s] = e.type === 'checkbox' ? e.checked : (e.type === 'number' ? +e.value : e.value); });
      root_.querySelectorAll('.su-row').forEach((row, i) => {
        if (i >= n) return; let tok = row.querySelector('.su-tok').value; if (used.has(tok)) tok = CFG.tokens.find(t => !used.has(t.id)).id; used.add(tok);
        players.push({ name: row.querySelector('.su-name').value.trim() || CFG.defaultNames[i], token: tok, color: CFG.tokens.find(t => t.id === tok).color, ai: row.querySelector('.su-ai').value || null });
      });
      store.set(PKEY, { n, players: Array.from(root_.querySelectorAll('.su-row')).map(row => ({ name: row.querySelector('.su-name').value, token: row.querySelector('.su-tok').value, ai: row.querySelector('.su-ai').value || null })), settings: st });
      UI.closeUser(); UI.newGame({ players, settings: st });
    },
    newGame(opts) {
      UI.setLayer('dlg-prompt', ''); UI.game = BT.Game.create(Object.assign({ seed: (Math.random() * 2e9) | 0 }, opts));
      UI.viewPid = UI.game.S.players.findIndex(p => !p.ai); if (UI.viewPid < 0) UI.viewPid = 0;
      BT.Board.build(UI.game.S); BT.Board.setTabletop(UI.settings.tabletop); UI.tab('play'); UI.render(); UI.pump();
    },
    loadGame() {
      const s = store.get(KEY); if (!s) return;
      UI.closeUser(); UI.game = BT.Game.load(s); UI.viewPid = Math.max(0, UI.game.S.players.findIndex(p => !p.ai));
      BT.Board.build(UI.game.S); BT.Board.setTabletop(UI.settings.tabletop); UI.render(); UI.pump();
    },
    save() { if (UI.game && !UI.game.S.winner) store.set(KEY, UI.game.S); },

    /* ------------ rendering ------------ */
    render(say) {
      const g = UI.game; if (!g) return; const S = g.S, pend = S.pending, actor = pend ? g.P(pend.player) : null;
      if (actor && !actor.ai) UI.viewPid = actor.id;
      BT.Board.update(S, { canRoll: !!(pend && pend.kind === 'roll' && !actor.ai), say });
      BT.Panels.render({ game: g, viewPid: UI.viewPid });
      if (UI.userView) UI.refreshUser();
      $('side-col').dataset.ready = 1;
    },
    refreshUser() {
      const v = UI.userView, S = UI.game.S; if (!v) return;
      if (v.manage) { const pend = S.pending; UI.openUser(BT.Dlg.manage(S, v.manage, !!(pend && pend.player === v.manage && ['roll', 'end', 'jail', 'debt', 'buy'].includes(pend.kind) && !UI.game.P(v.manage).ai), null), v); }
      if (v.portfolio !== undefined) UI.openUser(BT.Dlg.portfolio(S, v.portfolio), v);
    },
    renderPrompt() {
      const g = UI.game, S = g.S, pend = S.pending; let html = '';
      if (S.winner) html = BT.Dlg.gameOver(S);
      else if (pend) {
        const actor = g.P(pend.player), human = !actor.ai, D = BT.Dlg;
        switch (pend.kind) {
          case 'buy': if (human) html = D.buy(S, pend, actor.upi >= pend.price, actor); break;
          case 'card': html = D.card(S, pend, human); break;
          case 'auction': html = D.auction(S, pend, human); break;
          case 'ipo': if (human) html = D.ipo(S, pend); break;
          case 'choice': if (human) html = D.choice(S, pend); break;
          case 'pickDeed': if (human) html = D.pickDeed(S, pend); break;
          case 'debt': if (human) html = D.manage(S, actor.id, true, pend); break;
        }
      }
      UI.setLayer('dlg-prompt', html);
    },

    /* ------------ the pump: plays events, drives bots, waits for humans ------------ */
    async pump() {
      if (UI.busy) { UI._again = true; return; }
      UI.busy = true;
      try {
        for (let guard = 0; guard < 5000; guard++) {
          const g = UI.game; if (!g) break;
          const evs = g.drain(); await UI.play(evs); UI.render(); UI.save();
          const S = g.S; if (S.winner) { UI.setLayer('dlg-prompt', ''); await sleep(300); UI.renderPrompt(); BT.Sfx.play('win'); BT.Board.petals(60); store.set(KEY, null); break; }
          const pend = S.pending; if (!pend) break;
          UI.renderPrompt();
          const actor = g.P(pend.player);
          if (!actor.ai) {
            if (UI.settings.autoEnd && pend.kind === 'end' && !R.ownedDeeds(S, actor.id).length && !actor.khoka) { g.act({ type: 'endTurn' }); continue; }
            break;
          }
          await sleep(UI.delay(pend)); if (UI.game !== g) break;
          if (pend.kind === 'roll' && !pend.extra && !S.turn.tp) { S.turn.tp = 1; const o = BT.AI.proposal(g, actor); if (o) { await UI.aiTrade(g, o); continue; } }
          const a = BT.AI.decide(g); if (!a) break;
          const r = g.act(a);
          if (!r.ok) { console.warn('AI action failed', a, r.error); const fb = pend.kind === 'end' ? { type: 'endTurn' } : pend.kind === 'debt' ? { type: 'bankrupt' } : pend.kind === 'roll' ? { type: 'roll' } : pend.kind === 'buy' ? { type: 'decline' } : pend.kind === 'auction' ? { type: 'passBid' } : pend.kind === 'card' ? { type: 'ackCard' } : null; if (!fb || !g.act(fb).ok) break; }
        }
      } finally { UI.busy = false; }
      if (UI._again) { UI._again = false; UI.pump(); } else UI.renderPrompt();
    },
    delay(pend) { const s = BT.Board.speed; return Math.max(60, ({ card: 2100, roll: 650, end: 420, auction: 600, buy: 700, jail: 800 }[pend.kind] || 450) * s); },
    async aiTrade(g, o) {
      const t = g.P(o.to), summary = { give: g.describeSide(o.give), get: g.describeSide(o.get) }; let ok;
      if (t.ai) ok = BT.AI.evaluateTrade(g, o, t.id).accept;
      else { UI.render(); ok = await UI.confirm(BT.Dlg.tradeAsk(g.S, o, summary)); }
      if (ok) { const r = g.act({ type: 'trade', pid: o.from, offer: o }); if (r.ok) BT.Sfx.play('coin'); } else g.log('🙅', g.nm(o.to) + ' declines the offer from ' + g.nm(o.from) + '.');
    },
    async play(evs) {
      const B = BT.Board, S = UI.game && UI.game.S, sp = B.speed, sfx = BT.Sfx; if (!S) return;
      for (const e of evs) {
        switch (e.t) {
          case 'log': B.updateCourt(S, { say: e.icon + ' ' + e.text, canRoll: false }); break;
          case 'turn': if (!S.players[e.p].ai) sfx.play('turn'); break;
          case 'roll': B.updateCourt(S, { say: '' }); await B.rollAnim({ d1: e.d1, d2: e.d2, season: S.settings.season ? e.season : 0 }, () => sfx.play('dice')); await sleep(120 * sp); break;
          case 'move': await B.moveToken(e.p, e.path, () => sfx.play('step')); break;
          case 'teleport': B.place(e.p, e.to); if (e.jail) sfx.play('jail'); break;
          case 'cash': if (Math.abs(e.delta) >= 1) { B.float(B.disp[e.p], (e.delta > 0 ? '+' : '−') + fmt(Math.abs(e.delta)), e.delta > 0 ? 'pos' : 'neg'); sfx.play(e.delta > 0 ? 'coin' : 'pay'); await sleep(60 * sp); } break;
          case 'buy': sfx.play('buy'); B.update(S); B.float(e.space, 'SOLD!', 'info'); await sleep(200 * sp); break;
          case 'build': sfx.play('build'); B.update(S); await sleep(180 * sp); break;
          case 'card': B.pulseDeck(e.deck); sfx.play('card'); await sleep(250 * sp); break;
          case 'passgo': sfx.play('chime'); break;
          case 'jackpot': sfx.play('fire'); B.petals(40); break;
          case 'raid': sfx.play('raid'); B.float(B.disp[e.p], e.seized ? '🚨 RAID!' : '✅ Clean audit', 'info'); await sleep(500 * sp); break;
          case 'sebi': B.float(B.disp[e.p], e.roll >= 4 ? '📈 BOOM' : '📉 CRASH', 'info'); await sleep(300 * sp); break;
          case 'ipo': B.float(B.disp[e.p], '🚀 IPO lists', 'info'); break;
          case 'bankrupt': sfx.play('err'); B.float(B.disp[e.p], '💀 BANKRUPT', 'neg'); await sleep(500 * sp); break;
          case 'bid': sfx.play('bid'); break;
          case 'trade': sfx.play('coin'); break;
          case 'jv': sfx.play('chime'); break;
        }
      }
    },

    /* ------------ input ------------ */
    act(action) {
      const g = UI.game; if (!g) return false; if (UI.busy) { return false; }
      const r = g.act(action);
      if (!r.ok) { UI.toast(r.error, true); BT.Sfx.play('err'); UI.render(); return false; }
      UI.pump(); return true;
    },
    openManage(pid) { UI.game && UI.openUser(BT.Dlg.manage(UI.game.S, pid, true, null), { manage: pid }); UI.refreshUser(); },
    openTrade() {
      const g = UI.game, S = g.S, me = UI.viewPid, other = S.players.find(p => !p.bankrupt && p.id !== me);
      UI.draft = { from: me, to: other.id, give: { cash: 0, deeds: [], cards: [] }, get: { cash: 0, deeds: [], cards: [] } };
      UI.openUser(BT.Dlg.trade(S, UI.draft), { trade: true });
    },
    onClick(e) {
      const el = e.target.closest('[data-act]'); if (el) { UI.handle(el.dataset.act, el, e); return; }
      const ui = e.target.closest('[data-ui]'); if (ui) UI.handleUi(ui.dataset.ui);
      const tray = e.target.closest('#dicetray.can'); if (tray) UI.act({ type: 'roll' });
    },
    handleUi(k) {
      if (k === 'rules') UI.openUser(BT.Dlg.rules());
      else if (k === 'sound') { UI.settings.sound = !UI.settings.sound; UI.applySettings(); }
      else if (k === 'settings') UI.openUser(BT.Dlg.settings(UI.settings));
      else if (k === 'newgame') UI.showSetup(!!(store.get(KEY)));
    },
    async handle(a, el) {
      const g = UI.game, id = el.dataset.id, num = id === '' || id === undefined ? null : +id, val = sel => { const i = document.querySelector(sel); return i ? +i.value : 0; };
      switch (a) {
        case 'roll': case 'endTurn': case 'jailRoll': case 'jailPay': case 'jailCard': case 'buy': case 'decline': case 'ackCard': case 'passBid': return UI.act({ type: a });
        case 'bid': return UI.act({ type: 'bid', amount: +el.dataset.amt });
        case 'bidCustom': return UI.act({ type: 'bid', amount: val('#bid-amt') });
        case 'ipoYes': return UI.act({ type: 'ipo', invest: true });
        case 'ipoNo': return UI.act({ type: 'ipo', invest: false });
        case 'choose': return UI.act({ type: 'choose', id });
        case 'pick': return UI.act({ type: 'pickDeed', spaceId: num });
        case 'build': case 'sell': case 'mortgage': case 'unmortgage': return UI.act({ type: a, spaceId: num });
        case 'kdep': return UI.act({ type: 'khokaDeposit', amount: val('#khoka-amt') });
        case 'kwd': return UI.act({ type: 'khokaWithdraw', amount: val('#khoka-amt') });
        case 'dissolveJV': return UI.act({ type: 'dissolveJV', id: num });
        case 'formJV': {
          const q = g.P(+el.dataset.p), grp = el.dataset.g, me = UI.viewPid; let ok = true;
          if (!q.ai) ok = await UI.confirm(BT.Dlg.wrap('dlg-sm', '<h2 class="dlg-title">🤝 Joint Venture offer</h2><p class="dlg-p"><b>' + esc(g.P(me).name) + '</b> proposes a 50-50 JV with <b>' + esc(q.name) + '</b> on <b>' + CFG.groups[grp].label + '</b>: shared building costs, split rent, half rent between partners.</p><div class="dlg-foot"><button class="btn green" data-act="cYes">Accept</button><button class="btn red" data-act="cNo">Decline</button></div>', { light: true }));
          else ok = BT.AI.evaluateJV(g, grp, q.id);
          if (!ok) { UI.toast(q.name + ' declined the joint venture.', true); return; }
          return UI.act({ type: 'formJV', group: grp, a: me, b: q.id });
        }
        case 'cYes': return UI.resolveConfirm(true);
        case 'cNo': return UI.resolveConfirm(false);
        case 'tradeYes': return UI.resolveConfirm(true);
        case 'tradeNo': return UI.resolveConfirm(false);
        case 'bankrupt': if (confirm('Declare bankruptcy? You will leave the game and your assets go to your creditor.')) return UI.act({ type: 'bankrupt' }); return;
        case 'manage': case 'khoka': return UI.openManage(UI.viewPid);
        case 'trade': return UI.openTrade();
        case 'reprompt': return UI.renderPrompt();
        case 'viewBoard': return UI.setLayer('dlg-prompt', '');
        case 'deed': return UI.openUser(BT.Dlg.deedView(g.S, num));
        case 'portfolio': return UI.openUser(BT.Dlg.portfolio(g.S, +el.dataset.p), { portfolio: +el.dataset.p });
        case 'closeUser': if (UI.userView && UI.userView.setup && !UI.game) return; return UI.closeUser();
        case 'newgame': UI.setLayer('dlg-prompt', ''); return UI.showSetup(!!store.get(KEY));
        case 'startGame': return UI.startFromSetup();
        case 'continueGame': return UI.loadGame();
        case 'exportSave': { const b = new Blob([JSON.stringify(g.S)], { type: 'application/json' }), u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = 'bharat-tycoon-save.json'; l.click(); URL.revokeObjectURL(u); return; }
        case 'importSave': { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = () => { const f = i.files[0]; if (!f) return; f.text().then(t => { try { store.set(KEY, JSON.parse(t)); UI.loadGame(); } catch (er) { UI.toast('Invalid save file', true); } }); }; i.click(); return; }
        case 'sendTrade': return UI.sendTrade();
        default: if (BT.Studio && BT.Studio.act) BT.Studio.act(a, el);
      }
    },
    onChange(e) {
      const t = e.target; if (BT.Studio && BT.Studio.change(t)) return;
      if (t.matches('#su-n')) { document.querySelectorAll('.su-row').forEach((r, i) => r.classList.toggle('off', i >= +t.value)); return; }
      if (t.matches('.su-tok')) { const row = t.closest('.su-row'), tok = t.value; row.querySelector('.tk').innerHTML = A.token(tok, CFG.tokens.find(x => x.id === tok).color); return; }
      if (t.dataset.set) { const k = t.dataset.set; UI.settings[k] = t.type === 'checkbox' ? t.checked : (k === 'speed' || k === 'vol' ? +t.value : t.value); UI.applySettings(); return; }
      if (t.dataset.tr && UI.draft) {
        const d = UI.draft, k = t.dataset.tr;
        if (k === 'partner') { d.to = +t.value; d.get = { cash: 0, deeds: [], cards: [] }; }
        else { const [side, what] = k.split('-'), box = side === 'give' ? d.give : d.get; if (what === 'cash') box.cash = Math.max(0, Math.floor(+t.value || 0)); else { const list = what === 'deed' ? box.deeds : box.cards, v = what === 'deed' ? +t.value : t.value, i = list.indexOf(v); if (t.checked && i < 0) list.push(v); if (!t.checked && i >= 0) list.splice(i, 1); } }
        UI.openUser(BT.Dlg.trade(UI.game.S, d), { trade: true });
      }
    },
    async sendTrade() {
      const g = UI.game, d = UI.draft; if (!d) return; const offer = { from: d.from, to: d.to, give: d.give, get: d.get };
      const err = g.validateTrade(offer); if (err) { UI.toast(err, true); return; }
      const t = g.P(d.to); let ok;
      if (t.ai) { const r = BT.AI.evaluateTrade(g, offer, t.id); ok = r.accept; if (!ok) UI.toast(t.name + ' says no deal.' + (r.score > -100 ? ' (Close — sweeten the offer.)' : ''), true); }
      else ok = await UI.confirm(BT.Dlg.tradeAsk(g.S, offer, { give: g.describeSide(offer.give), get: g.describeSide(offer.get) }));
      if (ok) { UI.closeUser(); UI.act({ type: 'trade', offer }); UI.toast('Trade completed!'); }
    },
    onKey(e) {
      if (e.target.matches('input,select,textarea') || e.ctrlKey || e.metaKey) return; const g = UI.game; if (!g || UI.busy) return;
      const pend = g.S.pending; if (!pend || g.P(pend.player).ai || document.querySelector('.dlg-layer.open')) return;
      if (e.code === 'Space') { e.preventDefault(); if (pend.kind === 'roll') UI.act({ type: 'roll' }); else if (pend.kind === 'end') UI.act({ type: 'endTurn' }); else if (pend.kind === 'jail') UI.act({ type: 'jailRoll' }); }
      else if (e.key === 'm') UI.openManage(UI.viewPid); else if (e.key === 't' && ['roll', 'end', 'jail'].includes(pend.kind)) UI.openTrade();
    }
  });
  window.addEventListener('DOMContentLoaded', () => UI.init());
})(typeof window !== 'undefined' ? window : globalThis);
