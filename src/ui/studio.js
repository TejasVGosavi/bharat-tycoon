/* src/ui/studio.js — Print Studio (deeds, cards, currency, JV forms), Banker Desk (manual overrides) and Customizer */
(function (root) {
  const BT = (root.BT = root.BT || {}), A = BT.Art, CFG = BT.CONFIG, SP = BT.SPACES, R = BT.Rules, U = BT.util, fmt = U.fmt, esc = U.esc;
  const CKEY = 'bt.custom.v1';
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const $ = id => document.getElementById(id);
  const st = { deedFilter: 'all', deck: 'both', player: 0, note: null };
  const printable = sp => ['property', 'railway', 'airport', 'utility'].includes(sp.type);

  /* a throw-away state so deed cards can be drawn before any game exists */
  let _dummy = null;
  const state = () => (BT.UI && BT.UI.game && BT.UI.game.S) || _dummy || (_dummy = BT.Game.create({ seed: 7, players: [{ name: 'A' }, { name: 'B' }] }).S);

  /* ---------- customisation overrides (applied once at load, before any game is made) ---------- */
  const custom = () => store.get(CKEY) || { spaces: {}, groups: {}, defaults: {} };
  function applyOverrides(c) {
    c = c || custom();
    Object.keys(c.spaces || {}).forEach(id => { const sp = SP[+id], o = c.spaces[id]; if (!sp) return; ['name', 'short', 'price', 'baseRent'].forEach(k => { if (o[k] !== undefined && o[k] !== '') sp[k] = typeof sp[k] === 'number' ? +o[k] : o[k]; }); });
    Object.keys(c.groups || {}).forEach(g => { if (CFG.groups[g] && c.groups[g].buildCost) CFG.groups[g].buildCost = +c.groups[g].buildCost; });
    Object.assign(CFG.defaults, c.defaults || {});
  }
  applyOverrides();

  /* ---------- small view helpers ---------- */
  const head = (title, sub, extra) => '<div class="st-head no-print"><div><h2>' + title + '</h2><p>' + sub + '</p></div><div class="st-tools">' + (extra || '') + '<button class="btn gold" data-act="printView">🖨️ Print this sheet</button></div></div>';
  const chip = (act, val, cur, label) => '<button class="chip' + (cur === val ? ' on' : '') + '" data-act="' + act + '" data-id="' + val + '">' + label + '</button>';

  /* ---------- 1. Deeds ---------- */
  function deeds() {
    const S = state(), f = st.deedFilter;
    const list = SP.filter(sp => printable(sp) && (f === 'all' || (f === 'property' && sp.type === 'property') || (f === 'transit' && R.isTransit(sp)) || (f === 'utility' && sp.type === 'utility')));
    return head('Title Deeds', 'Cut along the dashed line. ' + list.length + ' deeds · rent ladder follows your current game setting.',
      chip('deedFilter', 'all', f, 'All 33') + chip('deedFilter', 'property', f, 'Properties') + chip('deedFilter', 'transit', f, 'Transit') + chip('deedFilter', 'utility', f, 'Utilities')) +
      '<div class="sheet deed-sheet">' + list.map(sp => '<div class="cut-card">' + BT.Dlg.deedCard(S, sp.id) + '</div>').join('') + '</div>';
  }

  /* ---------- 2. Cards ---------- */
  function cardFace(deck, c) {
    const d = BT.DECKS[deck];
    return '<div class="cut-card cfront ' + deck + '"><div class="cf-top">' + A.arch('#d4af37', '#78540d') + '<small>' + esc(d.name) + ' · ' + esc(d.sub) + '</small></div><div class="cf-ill">' + A.deckBack(deck).replace(/<svg /, '<svg preserveAspectRatio="xMidYMid slice" ') + '</div><h4>' + esc(c.title) + '</h4><p>' + esc(c.text) + '</p><div class="cf-code">' + esc(c.code) + (c.fx && c.fx.t === 'keep' ? ' · KEEPABLE' : '') + '</div></div>';
  }
  function cards() {
    const dk = st.deck, decks = dk === 'both' ? ['dalal', 'sarkar'] : [dk];
    return head('Chance & Policy Cards', '32 cards with matching ornate backs. Print double-sided, or print the backs page and glue.',
      chip('deckSel', 'both', dk, 'Both decks') + chip('deckSel', 'dalal', dk, 'Dalal Street') + chip('deckSel', 'sarkar', dk, 'Sarkar Policy')) +
      decks.map(d => '<h3 class="st-sub no-print">' + esc(BT.DECKS[d].name) + ' — fronts</h3><div class="sheet card-sheet">' + BT.DECKS[d].cards.map(c => cardFace(d, c)).join('') + '</div>').join('') +
      '<h3 class="st-sub">Card backs</h3><div class="sheet card-sheet">' + decks.map(d => '<div class="cut-card cback ' + d + '">' + A.deckBack(d) + '<b>' + esc(BT.DECKS[d].name) + '</b></div>').join('') + '</div>';
  }

  /* ---------- 3. Currency, Khoka envelope, JV forms ---------- */
  function noteHtml(n, i) {
    return '<div class="cut-card note" style="--bg:' + n.bg + ';--bd:' + n.border + ';--ac:' + n.accent + '"><div class="n-em">' + A.rbiEmblem() + '</div><div class="n-mid"><small>RESERVE BANK OF BHARAT</small><b>' + esc(n.label) + '</b><i>' + esc(n.sub) + '</i></div><div class="n-v">' + n.value + '</div><div class="n-sn">№ ' + String(100000 + i * 137).slice(-6) + 'BT</div></div>';
  }
  function currency() {
    let k = 0; const notes = CFG.notes.map(n => Array.from({ length: n.count }, () => noteHtml(n, k++)).join('')).join('');
    const total = CFG.notes.reduce((s, n) => s + n.value * n.count, 0);
    const jv = [1, 2, 3, 4].map(i => '<div class="cut-card jvform"><h4>🤝 50-50 JOINT VENTURE DEED</h4><p>Colour group: <u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u></p><p>Partner A: <u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u></p><p>Partner B: <u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u></p><small>Build cost &amp; rent split 50-50 · partners pay each other half rent · dissolves when either side sells or goes bankrupt.</small></div>').join('');
    const env = [1, 2, 3, 4, 5, 6].map(i => '<div class="cut-card khoka-env"><div class="ke-flap">' + A.paisleyTile() + '</div><b>KHOKA</b><small>₹ ' + CFG.defaults.khokaMax + 'L max · seized at ED Raid (+50% penalty)</small></div>').join('');
    return head('Currency, Khoka & Forms', 'RBI note bundle (' + fmt(total) + ' in ' + CFG.notes.reduce((s, n) => s + n.count, 0) + ' notes), hidden-cash envelopes and Joint Venture deeds.') +
      '<h3 class="st-sub">RBI notes</h3><div class="sheet note-sheet">' + notes + '</div><h3 class="st-sub">Khoka envelopes</h3><div class="sheet env-sheet">' + env + '</div><h3 class="st-sub">Joint Venture deeds</h3><div class="sheet jv-sheet">' + jv + '</div>';
  }

  /* ---------- 4. Banker Desk (manual overrides on the live game) ---------- */
  function desk() {
    const g = BT.UI && BT.UI.game;
    if (!g) return head('Banker Desk', 'Start a game first — the desk edits the live game.', '').replace('<button class="btn gold" data-act="printView">🖨️ Print this sheet</button>', '') + '<div class="st-empty">No game in progress. Use <b>New Game</b> in the top bar.</div>';
    const S = g.S; if (!S.players[st.player]) st.player = 0;
    const p = S.players[st.player];
    const amt = id => '<input type="number" class="in" id="' + id + '" value="10" min="1" step="1" aria-label="amount">';
    const row = (lbl, inner) => '<div class="dk-row"><span>' + lbl + '</span><div>' + inner + '</div></div>';
    const deedRows = SP.filter(printable).map(sp => {
      const d = S.deeds[sp.id], big = sp.type === 'property';
      return '<tr><td>#' + sp.id + ' ' + esc(sp.short || sp.name) + '</td><td><select class="in" data-desk="owner" data-id="' + sp.id + '"><option value="">— RBI —</option>' + S.players.map(q => '<option value="' + q.id + '"' + (d.owner === q.id ? ' selected' : '') + '>' + esc(q.name) + '</option>').join('') + '</select></td>' +
        '<td>' + (big ? '<select class="in" data-desk="level" data-id="' + sp.id + '">' + CFG.levelNames.map((n, i) => '<option value="' + i + '"' + (d.level === i ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select>' : '—') + '</td>' +
        '<td><label class="chk"><input type="checkbox" data-desk="mort" data-id="' + sp.id + '"' + (d.mortgaged ? ' checked' : '') + '> mortgaged</label></td></tr>';
    }).join('');
    return head('Banker Desk', 'Manual overrides for tabletop play, mistakes and house rules. Changes apply instantly to the live game.', '') +
      '<div class="desk"><div class="dk-card"><div class="dk-who">' + S.players.map(q => '<button class="chip' + (q.id === st.player ? ' on' : '') + '" data-act="deskPlayer" data-id="' + q.id + '"><span class="tk">' + A.token(q.token, q.color) + '</span>' + esc(q.name) + '</button>').join('') + '</div>' +
      '<div class="dk-stats"><b>' + fmt(p.upi) + '</b> UPI · <b>' + fmt(p.khoka) + '</b> Khoka · tile <b>#' + p.pos + '</b> ' + esc(SP[p.pos].name) + (p.bankrupt ? ' · <em>bankrupt</em>' : '') + '</div>' +
      row('UPI cash', amt('dk-cash') + '<button class="btn green sm" data-act="deskOp" data-op="cash" data-sign="1" data-from="dk-cash">+ Credit</button><button class="btn red sm" data-act="deskOp" data-op="cash" data-sign="-1" data-from="dk-cash">− Debit</button>') +
      row('Khoka', amt('dk-khoka') + '<button class="btn green sm" data-act="deskOp" data-op="khoka" data-sign="1" data-from="dk-khoka">+ Add</button><button class="btn red sm" data-act="deskOp" data-op="khoka" data-sign="-1" data-from="dk-khoka">− Remove</button>') +
      row('Move token', '<select class="in" id="dk-move">' + SP.map(s => '<option value="' + s.id + '"' + (s.id === p.pos ? ' selected' : '') + '>#' + s.id + ' ' + esc(s.name) + '</option>').join('') + '</select><button class="btn gold sm" data-act="deskOp" data-op="move">Teleport</button>') +
      row('Diwali Mela pot (' + fmt(S.pot) + ')', amt('dk-pot') + '<button class="btn green sm" data-act="deskOp" data-op="pot" data-sign="1" data-from="dk-pot">+</button><button class="btn red sm" data-act="deskOp" data-op="pot" data-sign="-1" data-from="dk-pot">−</button>') + '</div>' +
      '<div class="dk-card dk-deeds"><h3>Deeds — owner · level · mortgage</h3><div class="tbl-wrap"><table class="dk-tbl"><tbody>' + deedRows + '</tbody></table></div></div></div>';
  }

  /* ---------- 5. Customizer ---------- */
  function editor() {
    const c = custom(), cur = (id, k) => (c.spaces[id] && c.spaces[id][k] !== undefined) ? c.spaces[id][k] : SP[id][k];
    const rows = SP.filter(sp => sp.price || printable(sp)).map(sp => '<tr><td class="ed-id">#' + sp.id + '</td><td><input class="in" data-ed="name" data-id="' + sp.id + '" value="' + esc(cur(sp.id, 'name')) + '"></td>' +
      '<td><input class="in n" type="number" min="0" data-ed="price" data-id="' + sp.id + '" value="' + cur(sp.id, 'price') + '"></td>' +
      '<td>' + (sp.type === 'property' ? '<input class="in n" type="number" min="1" data-ed="baseRent" data-id="' + sp.id + '" value="' + cur(sp.id, 'baseRent') + '">' : '—') + '</td><td><small>' + esc(sp.group ? CFG.groups[sp.group].label : sp.type) + '</small></td></tr>').join('');
    const grp = CFG.groupOrder.map(g => '<label class="ed-g"><span style="background:' + CFG.groups[g].hex + '"></span>' + esc(CFG.groups[g].label) + '<input class="in n" type="number" min="1" data-ed-g="' + g + '" value="' + CFG.groups[g].buildCost + '"></label>').join('');
    return head('Customize', 'Rename spaces, retune prices, rents and build costs. Saved in this browser; applies to new games.',
      '<button class="btn ghost" data-act="edExport">⬇ Export JSON</button><button class="btn ghost" data-act="edImport">⬆ Import</button><button class="btn red" data-act="edReset">Reset to defaults</button>') +
      '<div class="editor"><div class="dk-card"><h3>Economy</h3><div class="ed-eco"><label>Starting cash (₹L)<input class="in n" type="number" data-ed-d="startCash" value="' + CFG.defaults.startCash + '"></label><label>Shubh Labh salary (₹L)<input class="in n" type="number" data-ed-d="salary" value="' + CFG.defaults.salary + '"></label><label>Jail bail (₹L)<input class="in n" type="number" data-ed-d="bail" value="' + CFG.defaults.bail + '"></label></div>' +
      '<h3>Build cost per level (₹L)</h3><div class="ed-grp">' + grp + '</div><p class="st-note">Changes to space names, prices and rents appear on the board after you press <b>Apply &amp; reload</b>.</p><button class="btn gold" data-act="edApply">Apply &amp; reload</button></div>' +
      '<div class="dk-card"><h3>Spaces</h3><div class="tbl-wrap tall"><table class="dk-tbl"><thead><tr><th></th><th>Name</th><th>Price</th><th>Base rent</th><th>Group</th></tr></thead><tbody>' + rows + '</tbody></table></div></div></div>';
  }

  const Studio = (BT.Studio = {
    applyOverrides,
    render(name) {
      const map = { deeds, cards, currency, desk, editor }, el = $('view-' + name); if (!el || !map[name]) return;
      st.view = name; el.innerHTML = map[name]();
    },
    refresh() { if (st.view) Studio.render(st.view); },
    /* data-act router (called from main.js for unknown actions) */
    act(a, el) {
      const UI = BT.UI, g = UI.game;
      switch (a) {
        case 'printView': document.body.dataset.print = st.view || ''; setTimeout(() => { window.print(); setTimeout(() => { delete document.body.dataset.print; }, 400); }, 60); return true;
        case 'deedFilter': st.deedFilter = el.dataset.id; Studio.refresh(); return true;
        case 'deckSel': st.deck = el.dataset.id; Studio.refresh(); return true;
        case 'deskPlayer': st.player = +el.dataset.id; Studio.refresh(); return true;
        case 'deskOp': {
          if (!g) return true; const op = el.dataset.op, v = id => Math.max(0, Math.floor(+($(id) || {}).value || 0)), sg = +el.dataset.sign || 1; let act = { type: 'desk', op, pid: st.player };
          if (op === 'cash' || op === 'khoka' || op === 'pot') act.delta = sg * v(el.dataset.from); else if (op === 'move') act.to = +$('dk-move').value;
          g.act(act); UI.render(); UI.toast('Banker desk: ' + op + ' updated'); BT.Board.update(g.S); g.drain().forEach(e => { if (e.t === 'teleport') BT.Board.place(e.p, e.to); }); Studio.refresh(); UI.save(); return true;
        }
        case 'edExport': { const b = new Blob([JSON.stringify(custom(), null, 2)], { type: 'application/json' }), u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = 'bharat-tycoon-custom.json'; l.click(); URL.revokeObjectURL(u); return true; }
        case 'edImport': { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = () => { const f = i.files[0]; if (f) f.text().then(t => { try { store.set(CKEY, JSON.parse(t)); location.reload(); } catch (e) { UI.toast('Invalid file', true); } }); }; i.click(); return true; }
        case 'edReset': if (confirm('Reset all customisations to the built-in defaults?')) { store.set(CKEY, null); location.reload(); } return true;
        case 'edApply': location.reload(); return true;
      }
      return false;
    },
    /* change router for the desk + editor inputs */
    change(t) {
      const g = BT.UI && BT.UI.game;
      if (t.dataset.desk && g) {
        const id = +t.dataset.id, k = t.dataset.desk;
        if (k === 'owner') g.act({ type: 'desk', op: 'owner', spaceId: id, owner: t.value === '' ? null : +t.value });
        if (k === 'level') g.act({ type: 'desk', op: 'level', spaceId: id, level: +t.value });
        if (k === 'mort') { if (g.S.deeds[id].mortgaged !== t.checked) g.act({ type: 'desk', op: 'mortgage', spaceId: id }); }
        g.drain(); BT.UI.render(); BT.Board.update(g.S); BT.UI.save(); Studio.refresh(); return true;
      }
      if (t.dataset.ed) { const c = custom(), id = t.dataset.id; (c.spaces[id] = c.spaces[id] || {})[t.dataset.ed] = t.value; store.set(CKEY, c); return true; }
      if (t.dataset.edG) { const c = custom(); (c.groups[t.dataset.edG] = c.groups[t.dataset.edG] || {}).buildCost = +t.value; store.set(CKEY, c); return true; }
      if (t.dataset.edD) { const c = custom(); c.defaults[t.dataset.edD] = +t.value; store.set(CKEY, c); return true; }
      return false;
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
