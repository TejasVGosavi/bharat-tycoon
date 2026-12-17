/* data/config.js — Bharat Tycoon configuration (classic script; works from file://) */
(function (root) {
  const BT = (root.BT = root.BT || {});
  BT.CONFIG = {
    title: 'Bharat Tycoon: Dalal Street to Dilli',
    groups: {
      brown:     { label: 'Tier-2 Rising',    hex: '#6D3B1A', light: '#A66338', text: '#FFFFFF', buildCost: 50 },
      lightblue: { label: 'Royal Heritage',   hex: '#0284C7', light: '#38BDF8', text: '#FFFFFF', buildCost: 50 },
      pink:      { label: 'Coastal Pearl',    hex: '#DB2777', light: '#F472B6', text: '#FFFFFF', buildCost: 100 },
      orange:    { label: 'Heartland Bazaar', hex: '#EA580C', light: '#FB923C', text: '#FFFFFF', buildCost: 100 },
      red:       { label: 'Industrial Gem',   hex: '#DC2626', light: '#F87171', text: '#FFFFFF', buildCost: 150 },
      yellow:    { label: 'Auto & Cyber',     hex: '#EAB308', light: '#FACC15', text: '#1C0D06', buildCost: 150 },
      green:     { label: 'Silicon Hub',      hex: '#15803D', light: '#4ADE80', text: '#FFFFFF', buildCost: 200 },
      purple:    { label: 'Dilli Durbar',     hex: '#7E22CE', light: '#C084FC', text: '#FFFFFF', buildCost: 200 },
      darkblue:  { label: 'Maximum Mumbai',   hex: '#1E3A8A', light: '#60A5FA', text: '#FFFFFF', buildCost: 250 }
    },
    groupOrder: ['brown', 'lightblue', 'pink', 'orange', 'red', 'yellow', 'green', 'purple', 'darkblue'],
    /* Rent multipliers of a property's base rent. key: base | set | 1..6 (1-4 shops, 5 haveli, 6 SEZ) */
    ladders: {
      original: { base: 1, set: 2, 1: 5, 2: 15, 3: 35, 4: 50, 5: 70, 6: 100 },
      balanced: { base: 1, set: 2, 1: 5, 2: 14, 3: 30, 4: 40, 5: 52, 6: 70 }
    },
    transitRent: [0, 25, 50, 100, 200, 300, 450],
    utilityMult: [0, 4, 10, 20],
    levelNames: ['Unimproved', '1 Commercial Shop', '2 Commercial Shops', '3 Commercial Shops', '4 Commercial Shops', '5-Star Haveli', 'SEZ Skyscraper'],
    seasons: [
      { face: 1, icon: '☀️', name: 'Normal Market Day',          effect: 'Standard rent & transit fares apply.' },
      { face: 2, icon: '☀️', name: 'Normal Market Day',          effect: 'Standard rent & transit fares apply.' },
      { face: 3, icon: '🌧️', name: 'Heavy Monsoon',              effect: 'Railways & Airports flooded! ₹0 transit rent this roll.' },
      { face: 4, icon: '🪔', name: 'Wedding & Festive Boom',     effect: '5-Star Havelis charge +50% bonus rent this roll!' },
      { face: 5, icon: '📱', name: 'Digital India UPI Cashback', effect: 'RBI refunds ₹20L whenever you pay rent this roll.' },
      { face: 6, icon: '🐂', name: 'Sensex Bull Run',            effect: 'Collect ₹25L market dividend before moving!' }
    ],
    tokens: [
      { id: 'chai',       name: 'Masala Chai',    emoji: '☕', color: '#ef4444' },
      { id: 'ambassador', name: 'Ambassador Car', emoji: '🚕', color: '#eab308' },
      { id: 'rickshaw',   name: 'Auto-Rickshaw',  emoji: '🛺', color: '#22c55e' },
      { id: 'bull',       name: 'Dalal Bull',     emoji: '🐂', color: '#3b82f6' },
      { id: 'vande',      name: 'Vande Bharat',   emoji: '🚄', color: '#a855f7' },
      { id: 'kalash',     name: 'Golden Kalash',  emoji: '🏺', color: '#f97316' }
    ],
    defaultNames: ['Tata-Birla Guild', 'Reliance-Adani Corp', 'Infosys-Wipro Tech', 'Mahindra-Bajaj Auto', 'Zomato-Swiggy Fleet', 'L&T-Godrej Estates'],
    defaults: {
      startCash: 1500, salary: 200, bail: 50, potSeed: 100,
      khoka: true, khokaMax: 300, khokaPerTurn: 100, khokaYield: 10,
      season: true, auctions: true, evenBuild: true, jv: true, potJackpot: true, supply: true,
      ladder: 'original', winMode: 'classic', winTarget: 5000, maxRounds: 40
    },
    supply: { shops: 32, havelis: 12, sez: 6 },
    notes: [
      { value: 500, label: '₹500 LAKHS', sub: 'FIVE CRORE RUPEES',  count: 2, bg: 'linear-gradient(120deg,#fde68a,#fef3c7,#fdba74)', border: '#9a3412', accent: '#7c2d12' },
      { value: 100, label: '₹100 LAKHS', sub: 'ONE CRORE RUPEES',   count: 2, bg: 'linear-gradient(120deg,#e9d5ff,#fae8ff,#c7d2fe)', border: '#6b21a8', accent: '#581c87' },
      { value: 50,  label: '₹50 LAKHS',  sub: 'FIFTY LAKH RUPEES',  count: 2, bg: 'linear-gradient(120deg,#a5f3fc,#e0f2fe,#bfdbfe)', border: '#0369a1', accent: '#0c4a6e' },
      { value: 20,  label: '₹20 LAKHS',  sub: 'TWENTY LAKH RUPEES', count: 6, bg: 'linear-gradient(120deg,#d9f99d,#d1fae5,#bbf7d0)', border: '#15803d', accent: '#14532d' },
      { value: 10,  label: '₹10 LAKHS',  sub: 'TEN LAKH RUPEES',    count: 5, bg: 'linear-gradient(120deg,#fed7aa,#fef3c7,#fef08a)', border: '#b45309', accent: '#78350f' },
      { value: 5,   label: '₹5 LAKHS',   sub: 'FIVE LAKH RUPEES',   count: 5, bg: 'linear-gradient(120deg,#99f6e4,#d1fae5,#a5f3fc)', border: '#0f766e', accent: '#134e4a' },
      { value: 1,   label: '₹1 LAKH',    sub: 'ONE LAKH RUPEES',    count: 5, bg: 'linear-gradient(120deg,#fecdd3,#fce7f3,#fef3c7)', border: '#be123c', accent: '#881337' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
