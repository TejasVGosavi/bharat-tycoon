/* src/ui/board.js — builds & animates the board, court, dice and tokens */
(function (root) {
  const BT = (root.BT = root.BT || {}), A = BT.Art, CFG = BT.CONFIG, SP = BT.SPACES, R = BT.Rules, U = BT.util;
  const UNIT = 100 / 13.84, V = UNIT * 1.42;
  const TYPECOL = { dalal: '#991b1b', sarkar: '#1e3a8a', railway: '#1e293b', airport: '#1e293b', utility: '#0369a1', tax: '#78350f', special: '#6d28d9', corner: '#4a2113' };
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function coord(id) {
    if (id === 0) return { r: 1, c: 1, side: 'corner' };
    if (id <= 11) return { r: 1, c: 1 + id, side: 'top' };
    if (id === 12) return { r: 1, c: 13, side: 'corner' };
    if (id <= 23) return { r: 1 + (id - 12), c: 13, side: 'right' };
    if (id === 24) return { r: 13, c: 13, side: 'corner' };
    if (id <= 35) return { r: 13, c: 13 - (id - 24), side: 'bottom' };
    if (id === 36) return { r: 13, c: 1, side: 'corner' };
    return { r: 13 - (id - 36), c: 1, side: 'left' };
  }
  const centre = n => (n === 1 ? V / 2 : n === 13 ? V + 11 * UNIT + V / 2 : V + (n - 2 + 0.5) * UNIT);
  const pct = id => { const c = coord(id); return { x: centre(c.c), y: centre(c.r) }; };

  const pips = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const dieHTML = n => '<div class="die">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => '<i class="' + (pips[n].includes(i) ? 'on' : '') + '"></i>').join('') + '</div>';
  const sdieHTML = n => '<div class="sdie" title="' + CFG.seasons[n - 1].name + '"><span>' + CFG.seasons[n - 1].icon + '</span><small>' + n + '</small></div>';

  function tileHTML(sp) {
    const co = coord(sp.id), c = sp.group ? CFG.groups[sp.group] : null;
    const bg = c ? 'linear-gradient(90deg,' + c.hex + ',' + c.light + ')' : TYPECOL[sp.type] || '#333';
    const corner = sp.type === 'corner';
    const sub = sp.type === 'railway' || sp.type === 'airport' || sp.type === 'utility' || sp.type === 'dalal' || sp.type === 'sarkar' || sp.type === 'tax' || sp.type === 'special' || corner ? sp.subtext || '' : '';
    const price = R.isDeed(sp) ? '₹' + sp.price + 'L' : (sp.type === 'tax' ? '₹' + sp.price + 'L' : '');
    return '<div class="tile ' + (corner ? 'corner' : co.side) + ' t-' + sp.type + '" data-id="' + sp.id + '" style="grid-row:' + co.r + ';grid-column:' + co.c + '">' +
      '<div class="rot">' +
      (corner ? '' : '<div class="strip" style="background:' + bg + ';color:' + (c ? c.text : '#fff') + '"><i class="num">' + sp.id + '</i><span class="bld"></span></div>') +
      '<div class="body"><div class="art">' + A.tile(sp.art) + '</div><div class="nm">' + U.esc(corner ? sp.name : (sp.short || sp.name)) + '</div>' +
      (sub ? '<div class="sub">' + U.esc(sub) + '</div>' : '') + (price && !corner ? '<div class="pr">' + price + '</div>' : '') + '</div></div>' +
      '<div class="own"></div><div class="mort"><b>MORTGAGED</b></div><span class="jv">🤝</span></div>';
  }

  const Board = (BT.Board = {
    disp: {}, onTile: null, speed: 1,
    build(S) {
      const wrap = document.getElementById('board-wrap');
      document.documentElement.style.setProperty('--paisley', 'url("' + A.paisleyTile() + '")');
      wrap.innerHTML = '<div class="tapestry"><div class="garland"><div class="board' + (Board.tabletop ? ' tabletop' : '') + '" id="board">' +
        SP.map(tileHTML).join('') +
        '<div class="court"><div class="court-in" id="court">' +
        '<div class="mandala">' + A.mandala() + '</div>' +
        '<div class="deck d1" data-deck="dalal">' + A.deckBack('dalal') + '</div><div class="deck d2" data-deck="sarkar">' + A.deckBack('sarkar') + '</div>' +
        '<div class="deck d3" data-deck="sarkar">' + A.deckBack('sarkar') + '</div><div class="deck d4" data-deck="dalal">' + A.deckBack('dalal') + '</div>' +
        '<div class="status" id="court-status"></div>' +
        '<div class="plaque"><small>Shubh Labh · Est. Dalal Street</small><b>BHARAT</b><b>TYCOON</b></div>' +
        '<div class="potbowl" id="court-pot"></div>' +
        '<div class="dicetray" id="dicetray"></div>' +
        '<div class="ticker" id="ticker"></div>' +
        '</div></div>' +
        '<div class="token-layer" id="token-layer"></div></div></div></div>';
      Board.el = document.getElementById('board');
      Board.el.addEventListener('click', e => { const t = e.target.closest('.tile'); if (t && Board.onTile) Board.onTile(+t.dataset.id); });
      Board.disp = {}; S.players.forEach(p => (Board.disp[p.id] = p.pos));
      Board.tokenEls = {};
      const layer = document.getElementById('token-layer');
      S.players.forEach(p => {
        const d = document.createElement('div'); d.className = 'tok'; d.dataset.p = p.id;
        d.innerHTML = '<div class="in">' + A.token(p.token, p.color) + '</div>'; layer.appendChild(d); Board.tokenEls[p.id] = d;
      });
      Board.layoutTokens(); Board.setDice({ d1: 3, d2: 4, season: 1 }); Board.update(S);
    },
    setTabletop(on) { Board.tabletop = on; if (Board.el) Board.el.classList.toggle('tabletop', on); },
    /* update tile overlays (owners, buildings, mortgage, JV) + court */
    update(S, opts = {}) {
      SP.forEach(sp => {
        const el = Board.el.querySelector('.tile[data-id="' + sp.id + '"]'); if (!el) return;
        const d = S.deeds[sp.id];
        if (d) {
          const own = d.owner !== null ? S.players[d.owner].color : '';
          el.style.setProperty('--own', own || 'transparent');
          el.classList.toggle('mortgaged', !!d.mortgaged);
          el.classList.toggle('jvd', !!(sp.group && R.jvOf(S, sp.group)));
          const b = el.querySelector('.bld');
          if (b) b.innerHTML = d.level === 0 ? '' : d.level <= 4 ? Array(d.level).fill(A.building('shop')).join('') : A.building(d.level === 5 ? 'haveli' : 'sez');
        }
        el.classList.toggle('sel', sp.id === Board.selected);
        el.classList.toggle('here', S.pending && S.players[S.turn.cur] && S.players[S.turn.cur].pos === sp.id && !S.winner);
      });
      S.players.forEach(p => { const t = Board.tokenEls[p.id]; if (t) { t.classList.toggle('out', p.bankrupt); t.classList.toggle('jailed', p.inJail); t.classList.toggle('active', S.turn.cur === p.id && !S.winner); } });
      Board.updateCourt(S, opts);
    },
    updateCourt(S, opts = {}) {
      const p = S.players[S.turn.cur], se = S.turn.season ? CFG.seasons[S.turn.season - 1] : null;
      document.getElementById('court-status').innerHTML = '<span class="who"><span class="tk">' + A.token(p.token, p.color) + '</span>' + U.esc(p.name) + '</span><span>·</span><span>Round ' + S.turn.round + '</span>' + (se ? '<span>·</span><span class="sea">' + se.icon + ' ' + se.name + '</span>' : '');
      document.getElementById('court-pot').innerHTML = '<div>' + A.diya() + '</div><b>' + U.fmt(S.pot) + '</b><small>Diwali Mela Pot</small>';
      const tray = document.getElementById('dicetray'); tray.classList.toggle('can', !!opts.canRoll); tray.title = opts.canRoll ? 'Click to roll!' : '';
      if (opts.say !== undefined) { const tk = document.getElementById('ticker'); tk.textContent = opts.say; tk.style.display = opts.say ? '' : 'none'; }
    },
    select(id) { Board.selected = id; Board.el.querySelectorAll('.tile.sel').forEach(e => e.classList.remove('sel')); const e = Board.el.querySelector('.tile[data-id="' + id + '"]'); if (e) e.classList.add('sel'); },
    pulseDeck(kind) { Board.el.querySelectorAll('.deck[data-deck="' + kind + '"]').forEach(d => { d.classList.remove('pulse'); void d.offsetWidth; d.classList.add('pulse'); }); },

    /* ---- dice ---- */
    setDice(d) { document.getElementById('dicetray').innerHTML = dieHTML(d.d1) + dieHTML(d.d2) + (d.season ? sdieHTML(d.season) : ''); },
    async rollAnim(d, sound) {
      const tray = document.getElementById('dicetray'); tray.classList.add('rolling');
      const n = Math.round(9 / Math.max(.4, Board.speed)); for (let i = 0; i < n; i++) { Board.setDice({ d1: 1 + (Math.random() * 6 | 0), d2: 1 + (Math.random() * 6 | 0), season: 1 + (Math.random() * 6 | 0) }); if (sound) sound(); await sleep(75 * Board.speed); }
      tray.classList.remove('rolling'); Board.setDice(d);
    },

    /* ---- tokens ---- */
    layoutTokens() {
      const byPos = {}; Object.keys(Board.disp).forEach(pid => (byPos[Board.disp[pid]] = byPos[Board.disp[pid]] || []).push(+pid));
      Object.keys(byPos).forEach(pos => {
        const ids = byPos[pos], c = pct(+pos), n = ids.length;
        ids.forEach((pid, i) => {
          const cols = Math.min(n, 3), dx = (i % cols - (cols - 1) / 2) * UNIT * 0.3, dy = n > 3 ? (Math.floor(i / cols) - .5) * UNIT * 0.3 : 0;
          const t = Board.tokenEls[pid]; t.classList.toggle('crowd', n > 2); t.style.left = c.x + dx + '%'; t.style.top = c.y + dy + '%'; t.style.zIndex = 10 + i;
        });
      });
    },
    async moveToken(pid, path, sfx) {
      const t = Board.tokenEls[pid]; const step = Math.max(55, 150 * Board.speed);
      t.style.transitionDuration = step * 1.1 + 'ms';
      for (const pos of path) { Board.disp[pid] = pos; Board.layoutTokens(); t.classList.remove('hop'); void t.offsetWidth; t.classList.add('hop'); if (sfx) sfx(); await sleep(step); }
      t.style.transitionDuration = '';
    },
    place(pid, pos) { Board.disp[pid] = pos; Board.layoutTokens(); },

    /* ---- effects ---- */
    rectOf(pos) { const e = Board.el.querySelector('.tile[data-id="' + pos + '"]'); return e ? e.getBoundingClientRect() : null; },
    float(pos, text, kind) {
      const r = Board.rectOf(pos); if (!r) return;
      const d = document.createElement('div'); d.className = 'fx-float ' + (kind || 'info'); d.textContent = text;
      d.style.left = r.left + r.width / 2 + (Math.random() * 20 - 10) + 'px'; d.style.top = r.top + r.height * .2 + 'px';
      document.getElementById('fx').appendChild(d); setTimeout(() => d.remove(), 1600);
    },
    petals(n = 36) {
      const fx = document.getElementById('fx');
      for (let i = 0; i < n; i++) {
        const p = document.createElement('div'); p.className = 'petal'; p.innerHTML = A.petal();
        p.style.left = Math.random() * 100 + 'vw'; p.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px'); p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
        p.style.animationDuration = 2.4 + Math.random() * 2.4 + 's'; p.style.animationDelay = Math.random() * 0.9 + 's';
        fx.appendChild(p); setTimeout(() => p.remove(), 6500);
      }
    },
    pct, coord
  });
})(typeof window !== 'undefined' ? window : globalThis);
