// Headless bot soak test:  node tools/sim.js [games=200] [players=4] [ladder=original] [mode=classic]
const BT = require('./load.js');
const N = +process.argv[2] || 200, NP = +process.argv[3] || 4, ladder = process.argv[4] || 'original', winMode = process.argv[5] || 'classic';
const lv = ['shark', 'normal', 'easy', 'shark', 'normal', 'shark'];
let stalls = 0, errs = 0, lens = [], rounds = [], wins = {}, ended = 0, byLevel = { easy: 0, normal: 0, shark: 0 };
const kinds = {};
for (let gi = 0; gi < N; gi++) {
  const g = BT.Game.create({ seed: 1000 + gi, settings: { ladder, winMode, maxRounds: 60 }, players: Array.from({ length: NP }, (_, i) => ({ ai: lv[i] })) });
  let steps = 0;
  while (!g.S.winner && steps < 20000) {
    steps++;
    const pend = g.S.pending; if (!pend) { stalls++; console.log('no pending!', gi); break; }
    kinds[pend.kind] = (kinds[pend.kind] || 0) + 1;
    const p = g.P(pend.player);
    if (pend.kind === 'roll' || pend.kind === 'end') { // bots occasionally propose trades
      if (!g.S.turn.tp && pend.kind === 'roll') { g.S.turn.tp = 1; const o = BT.AI.proposal(g, p); if (o && g.P(o.to).ai && BT.AI.evaluateTrade(g, o, o.to).accept) { const r = g.act({ type: 'trade', pid: p.id, offer: o }); if (!r.ok) { errs++; console.log('trade err', r.error); } } }
    }
    const a = BT.AI.decide(g); const r = g.act(a);
    if (!r.ok) { errs++; if (errs < 10) console.log('ERR', gi, JSON.stringify(a), r.error, JSON.stringify(pend)); if (errs > 40) process.exit(1); g.act({ type: pend.kind === 'end' ? 'endTurn' : 'bankrupt' }); }
    g.drain();
    // invariants
    for (const q of g.S.players) if (q.upi < 0 || q.khoka < 0 || q.khoka > 300 || q.pos < 0 || q.pos > 47) { console.log('INVARIANT', gi, q); process.exit(1); }
  }
  if (g.S.winner) { ended++; const w = g.P(g.S.winner.pid); wins[w.ai] = (wins[w.ai] || 0) + 1; rounds.push(g.S.turn.round); } else { stalls++; }
  lens.push(steps);
}
rounds.sort((a, b) => a - b);
console.log({ games: N, ended, stalls, errs, medianRounds: rounds[rounds.length >> 1], p10: rounds[Math.floor(rounds.length * .1)], p90: rounds[Math.floor(rounds.length * .9)], winsByLevel: wins });
