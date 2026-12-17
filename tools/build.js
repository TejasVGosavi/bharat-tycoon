#!/usr/bin/env node
/* tools/build.js — inlines every local <link>/<script> of index.html into dist/bharat-tycoon.html
   and regenerates data/spaces.json + data/color-groups.json from the JS data files.
   Usage: node tools/build.js */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
let html = rd('index.html');
html = html.replace(/<link rel="stylesheet" href="(styles\/[^"]+)"\s*\/?>/g, (m, f) => '<style>/* ' + f + ' */\n' + rd(f) + '\n</style>');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => '<script>/* ' + f + ' */\n' + rd(f).replace(/<\/script/gi, '<\\/script') + '\n</script>');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/bharat-tycoon.html'), html);
console.log('dist/bharat-tycoon.html', (html.length / 1024).toFixed(0) + ' KB');

/* JSON exports (for other tools / print shops) */
const BT = require('./load.js');
fs.writeFileSync(path.join(root, 'data/spaces.json'), JSON.stringify(BT.SPACES, null, 2));
fs.writeFileSync(path.join(root, 'data/color-groups.json'), JSON.stringify(BT.CONFIG.groups, null, 2));
console.log('data/*.json regenerated');
