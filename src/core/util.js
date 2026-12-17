/* src/core/util.js — seeded RNG + helpers (classic script, Node-safe) */
(function (root) {
  const BT = (root.BT = root.BT || {});
  const util = {
    rand(S) { // mulberry32 stepping S.rng
      let t = (S.rng = (S.rng + 0x6D2B79F5) | 0);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    shuffle(arr, S) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(util.rand(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    fmt(n) { return '₹' + Math.round(n).toLocaleString('en-IN') + 'L'; },
    clamp(v, a, b) { return Math.max(a, Math.min(b, v)); },
    clone(o) { return JSON.parse(JSON.stringify(o)); },
    esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  };
  BT.util = util;
})(typeof window !== 'undefined' ? window : globalThis);
