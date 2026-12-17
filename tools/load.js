// loads the engine in Node (classic scripts) — used by sim.js and tests
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
globalThis.window = undefined;
['data/config.js', 'data/spaces.js', 'data/cards.js', 'src/core/util.js', 'src/core/rules.js', 'src/core/game.js', 'src/core/ai.js'].forEach(f => {
  const p = path.join(root, f); if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: f });
});
module.exports = globalThis.BT;
