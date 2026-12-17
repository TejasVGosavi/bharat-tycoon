/* src/ui/panels.js — right-hand side: turn card, banker dashboard (dials), ledger, pegboard, tray, log */
(function (root) {
  const BT = (root.BT = root.BT || {}), A = BT.Art, CFG = BT.CONFIG, SP = BT.SPACES, R = BT.Rules, U = BT.util, fmt = U.fmt, esc = U.esc;

  function dial(label, val, max, color, sub) {
    const f = U.clamp(val / max, 0, 1), ang = -135 + 270 * f;
    const arc = (a0, a1) => { const p = a => [40 + 25 * Math.cos((a - 90) * Math.PI / 180), 38 + 25 * Math.sin((a - 90) * Math.PI / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A25 25 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1); };
    return '<div class="dial"><svg viewBox="0 0 80 66"><circle cx="40" cy="38" r="30" fill="#fffdf7" stroke="#d4af37" stroke-width="2.5"/><circle cx="40" cy="38" r="27" fill="none" stroke="#cbb27a" stroke-width="1"/>' +
      '<path d="' + arc(-135, 135) + '" stroke="#e5d6b0" stroke-width="5" fill="none" stroke-linecap="round"/>' + (f > 0.01 ? '<path d="' + arc(-135, ang) + '" stroke="' + color + '" stroke-width="5" fill="none" stroke-linecap="round"/>' : '') +
      '<g transform="translate(40,38) rotate(' + ang + ')"><path d="M-2.4 0L0 -22L2.4 0Z" fill="#3a1910"/><circle r="5.5" fill="' + color + '" stroke="#fff" stroke-width="1.5"/></g></svg>' +
      '<b>' + val + '<small>L</small></b><span>' + label + '</span><em>' + sub + '</em></div>';
  }

  const Panels = (BT.Panels = {
    render(ctx) {
      const g = ctx.game, S = g.S, el = document.getElementById('side-col'); if (!el) return;
      el.innerHTML = Panels.turn(ctx) + Panels.dashboard(ctx) + Panels.pegboard(ctx) + Panels.tray(g) + Panels.log(g);
    },
    turn(ctx) {
      const g = ctx.game, S = g.S, p = g.cur, pend = S.pending, actor = pend ? g.P(pend.player) : null, human = actor && !actor.ai && !S.winner;
      let msg = '', btns = '';
      if (S.winner) { msg = '👑 ' + esc(g.P(S.winner.pid).name) + ' wins!'; btns = '<button class="btn gold block" data-act="newgame">Play again</button>'; }
      else if (!pend) msg = '…';
      else if (!human) msg = '<span class="think">🤖 ' + esc(actor.name) + ' is thinking</span>';
      else {
        const k = pend.kind;
        if (k === 'roll') { msg = pend.extra ? '🎯 Doubles! Roll again.' : 'Your move, ' + esc(actor.name) + '.'; btns = '<button class="btn gold lg block" data-act="roll">🎲 Roll Dice</button>'; }
        else if (k === 'end') { msg = 'Turn resolved. Manage assets, then end your turn.'; btns = '<button class="btn green lg block" data-act="endTurn">✅ End Turn</button>'; }
        else if (k === 'jail') { msg = '🔒 In ED Custody (attempt ' + (actor.jailTries + 1) + '/3).'; btns = '<button class="btn gold block" data-act="jailRoll">🎲 Roll for doubles</button><button class="btn block" data-act="jailPay">Pay ' + fmt(S.settings.bail) + ' bail</button>' + (actor.cards.length ? '<button class="btn blue block" data-act="jailCard">📜 Use release card</button>' : ''); }
        else { msg = 'A decision is waiting for you…'; btns = '<button class="btn gold block" data-act="reprompt">Open decision</button>'; }
      }
      const mg = human && ['roll', 'end', 'jail'].includes(pend.kind);
      const tools = '<div class="turn-tools"><button class="btn sm" data-act="manage"' + (human ? '' : ' disabled') + '>🏗️ Manage</button><button class="btn sm" data-act="trade"' + (mg ? '' : ' disabled') + '>🤝 Trade</button><button class="btn sm" data-act="khoka"' + (human && S.settings.khoka ? '' : ' disabled') + '>🔒 Khoka</button></div>';
      const se = S.turn.season ? CFG.seasons[S.turn.season - 1] : null;
      return '<section class="card turn"><div class="turn-head"><span class="tk">' + A.token(p.token, p.color) + '</span><div><b>' + esc(p.name) + '</b><small>' + (p.ai ? '🤖 ' + p.ai + ' bot' : '🧑 human') + ' · Round ' + S.turn.round + '</small></div></div>' +
        '<p class="turn-msg">' + msg + '</p>' + (se ? '<p class="season">' + se.icon + ' <b>' + se.name + '</b> — ' + se.effect + '</p>' : '') + '<div class="turn-btns">' + btns + '</div>' + tools + '</section>';
    },
    dashboard(ctx) {
      const g = ctx.game, S = g.S, v = S.players[ctx.viewPid], nw = R.netWorth(S, v.id);
      const hideK = p => !(p.id === ctx.viewPid && !p.ai);
      const rows = S.players.map(p => {
        const n = R.ownedDeeds(S, p.id).length, w = R.netWorth(S, p.id, !hideK(p));
        return '<div class="lrow' + (p.id === S.turn.cur ? ' cur' : '') + (p.bankrupt ? ' dead' : '') + '" data-act="portfolio" data-p="' + p.id + '"><span class="tk">' + A.token(p.token, p.color) + '</span><span class="ln">' + esc(p.name) + (p.ai ? ' <i class="ai">' + p.ai + '</i>' : '') + (p.inJail ? ' 🔒' : '') + (p.cards.length ? ' 📜' + p.cards.length : '') + (p.rentImmune ? ' 🛡️' : '') + '</span>' +
          '<span class="lv">' + (p.bankrupt ? '💀' : fmt(p.upi)) + '</span><span class="lk">' + (S.settings.khoka && !p.bankrupt ? (hideK(p) ? '🔒 ???' : '🔒' + fmt(p.khoka)) : '') + '</span><span class="ld">' + n + '📜</span><span class="lw">' + (p.bankrupt ? '' : fmt(w)) + '</span></div>';
      }).join('');
      return '<section class="card jharokha"><div class="arch-head">' + A.arch() + '<div class="arch-title"><small>🪔 Royal Munimji Desk</small><h3>Banker &amp; Khoka Tracker</h3></div></div>' +
        '<div class="dials">' + dial('UPI Balance', v.upi, 3000, '#ef4444', 'Taxable') + dial('Khoka (hidden)', v.khoka, S.settings.khokaMax, '#f59e0b', 'Max ' + S.settings.khokaMax) + dial('Net Worth', nw, S.settings.winMode === 'target' ? S.settings.winTarget : 5000, '#22c55e', 'Target ' + (S.settings.winMode === 'target' ? S.settings.winTarget : 5000)) + '</div>' +
        '<div class="viewing">Viewing <b>' + esc(v.name) + '</b>' + (S.players.some(p => !p.ai) && S.players.filter(p => !p.ai).length > 1 ? ' · Khoka is private to whoever is playing' : '') + '</div>' +
        '<div class="ledger"><div class="lhead"><span></span><span>Conglomerate</span><span>UPI</span><span>Khoka</span><span>Deeds</span><span>Worth</span></div>' + rows + '</div>' +
        '<div class="cash-row"><div class="bundle pink"><i></i><b>' + fmt(v.upi) + '</b><span>UPI wallet</span></div><div class="bundle blue"><i></i><b>' + fmt(S.pot) + '</b><span>Diwali Mela pot</span></div></div></section>';
    },
    pegboard(ctx) {
      const g = ctx.game, S = g.S;
      const cell = sp => {
        const d = S.deeds[sp.id], o = d.owner !== null ? S.players[d.owner] : null, c = sp.group ? CFG.groups[sp.group] : null;
        const pips = sp.type === 'property' && d.level ? (d.level <= 4 ? '<i class="pg s">' + d.level + '</i>' : '<i class="pg ' + (d.level === 5 ? 'h' : 'z') + '">' + (d.level === 5 ? 'H' : 'S') + '</i>') : '';
        return '<button class="peg' + (d.mortgaged ? ' mort' : '') + '" data-act="deed" data-id="' + sp.id + '" title="' + esc(sp.name) + (o ? ' — ' + esc(o.name) : ' — unowned') + '"><span class="pgc" style="--c:' + (o ? o.color : 'transparent') + '"></span>' + pips + '</button>';
      };
      const blocks = CFG.groupOrder.map(gk => '<div class="pgrp"><div class="pgh" style="background:' + CFG.groups[gk].hex + '" title="' + CFG.groups[gk].label + '"></div><div class="pgcells">' + R.groupSpaces(gk).map(cell).join('') + '</div></div>').join('') +
        '<div class="pgrp wide"><div class="pgh" style="background:#1e293b" title="Transit Hubs">🚆</div><div class="pgcells">' + SP.filter(R.isTransit).map(cell).join('') + '</div></div>' +
        '<div class="pgrp"><div class="pgh" style="background:#0369a1" title="Utilities">⚡</div><div class="pgcells">' + SP.filter(s => s.type === 'utility').map(cell).join('') + '</div></div>';
      const legend = S.players.map(p => '<span><i style="background:' + p.color + '"></i>' + esc(p.name.split(/[- ]/)[0]) + '</span>').join('');
      return '<section class="card pegcard"><div class="peg-title"><i class="p1"></i><i class="p2"></i><i class="p3"></i><h3>Pegboard Property Tracker</h3></div><div class="pegs">' + blocks + '</div><div class="legend">' + legend + '</div>' +
        '<div class="legend small"><span><i class="pg s">2</i>shops</span><span><i class="pg h">H</i>haveli</span><span><i class="pg z">S</i>SEZ</span><span>hatched = mortgaged</span></div></section>';
    },
    tray(g) {
      const S = g.S, sup = S.supply, on = S.settings.supply;
      const card = (cls, kind, label, n, max, sub) => '<div class="tray-card ' + cls + '"><div class="ta">' + A.arch('rgba(255,255,255,.28)', 'rgba(0,0,0,.35)') + '</div><div class="tb">' + A.building(kind) + '</div><b>' + (on ? n + '<small>/' + max + '</small>' : '∞') + '</b><span>' + label + '</span><em>' + sub + '</em></div>';
      return '<section class="card tray"><div class="tray-title">🏛️ Bank Supply · Shops, Havelis &amp; SEZ Towers</div><div class="tray-grid">' + card('brown', 'shop', 'Commercial Shops', sup.shops, CFG.supply.shops, '5× → 50× rent') + card('crim', 'haveli', 'Havelis / Hotels', sup.havelis, CFG.supply.havelis, '70× rent') + card('gold', 'sez', 'SEZ Towers', sup.sez, CFG.supply.sez, '100× rent') + '</div></section>';
    },
    log(g) {
      const items = g.S.log.slice(-60).reverse().map(l => '<li><span>' + l.icon + '</span>' + esc(l.text) + '</li>').join('');
      return '<section class="card log"><div class="peg-title"><h3>📜 Royal Gazette</h3></div><ul>' + items + '</ul></section>';
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
