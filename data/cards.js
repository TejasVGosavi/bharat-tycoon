/* data/cards.js — 16 Dalal Street + 16 Sarkar Policy cards. `fx` is executed by the engine; text is for humans/print. */
(function (root) {
  const BT = (root.BT = root.BT || {});
  BT.DECKS = {
    dalal: { name: 'Dalal Street', sub: 'Market Chance', cards: [
      { code: 'DS-01', title: 'Unicorn Valuation Surge!',       text: 'Advance to Bengaluru Whitefield (#33). Collect ₹200L if you pass Shubh Labh.', fx: { t: 'advance', to: 33, go: true } },
      { code: 'DS-02', title: 'Bell Ringing at Nariman Point',  text: 'Advance directly to Mumbai Nariman Point (#47). Buy if unowned or pay normal rent.', fx: { t: 'advance', to: 47, go: true } },
      { code: 'DS-03', title: 'Sensex Hits All-Time High!',     text: 'FIIs pour into your conglomerate stock! Collect ₹150L capital gains dividend from RBI.', fx: { t: 'gain', amt: 150 } },
      { code: 'DS-04', title: 'Vande Bharat Flag-Off',          text: 'Advance to nearest Transit Hub. Pay DOUBLE (2×) transit fare if owned.', fx: { t: 'nearest', kind: 'transit', mult: 2 } },
      { code: 'DS-05', title: '5G Spectrum Winner',             text: 'Advance to nearest Utility Giant. If owned, pay 10× dice roll in ₹ Lakhs.', fx: { t: 'nearest', kind: 'utility', rollMult: 10 } },
      { code: 'DS-06', title: 'Share Pledge Margin Call',       text: 'Pay RBI ₹40L per Commercial Shop and ₹120L per Haveli/SEZ Tower you own.', fx: { t: 'repairs', shop: 40, big: 120, to: 'bank' } },
      { code: 'DS-07', title: 'Hostile Takeover Bid',           text: 'Pay ₹250L to forcibly purchase any 1 unimproved non-monopoly property from another player.', fx: { t: 'takeover', price: 250 } },
      { code: 'DS-08', title: 'Insider Trading Probe',          text: 'Go directly to ED Custody (#12). Do not pass Shubh Labh; do not collect ₹200L.', fx: { t: 'jail' } },
      { code: 'DS-09', title: 'RBI Repo Rate Cut',              text: 'Unmortgage any 1 property for 50% off right now, OR collect ₹50L from the RBI.', fx: { t: 'repo', alt: 50 } },
      { code: 'DS-10', title: 'Quick-Commerce Exit',            text: 'Your seed investment in an Indian delivery unicorn pays off! Collect ₹100L from RBI.', fx: { t: 'gain', amt: 100 } },
      { code: 'DS-11', title: 'SEBI Show-Cause Notice',         text: 'Move back 3 spaces immediately and resolve that space.', fx: { t: 'back', n: 3 } },
      { code: 'DS-12', title: 'GIFT City Tax Holiday',          text: 'Advance to Ahmedabad GIFT City (#23). Collect ₹200L if passing Shubh Labh + Tax immunity!', fx: { t: 'advance', to: 23, go: true, taxImmune: true } },
      { code: 'DS-13', title: 'Chamber Chairperson',            text: 'Elected President of FICCI/CII! Pay ₹25L to every other player as hospitality stipends.', fx: { t: 'payEach', amt: 25 } },
      { code: 'DS-14', title: 'Short-Seller Report!',           text: 'Pay ₹100L into the Diwali Mela Pot to support a stock buyback.', fx: { t: 'toPot', amt: 100 } },
      { code: 'DS-15', title: 'FEMA & Khoka Scrutiny',          text: 'Open your Khoka Envelope! If ₹0, collect ₹50L honesty bonus; if it holds cash, forfeit 50%!', fx: { t: 'khokaCheck', bonus: 50, forfeit: 0.5 } },
      { code: 'DS-16', title: 'Supreme Court Stay Order',       text: 'KEEP CARD: Cancel ED Custody OR block a Hostile Takeover Bid. Tradeable up to ₹100L.', fx: { t: 'keep' } }
    ] },
    sarkar: { name: 'Sarkar Policy', sub: 'Royal Gazette', cards: [
      { code: 'SP-01', title: 'PLI Scheme Approved!',           text: 'Production Linked Incentive subsidy approved! Collect ₹200L from the RBI.', fx: { t: 'gain', amt: 200 } },
      { code: 'SP-02', title: 'Advance to Shubh Labh',          text: 'Financial Year closing bonus! Advance to Space #0 and collect ₹200L.', fx: { t: 'advance', to: 0, go: true } },
      { code: 'SP-03', title: 'GST Input Credit Refund',        text: 'GSTR reconciliation complete! Collect ₹100L directly from the Diwali Mela Pot.', fx: { t: 'fromPot', amt: 100 } },
      { code: 'SP-04', title: 'Big Fat Udaipur Wedding',        text: 'Your family hosts a royal palace wedding. Pay ₹40L to every other player.', fx: { t: 'payEach', amt: 40 } },
      { code: 'SP-05', title: 'Municipal Tax Re-Assessment',    text: 'Pay ₹20L for every Title Deed you own into the Diwali Mela Pot.', fx: { t: 'perDeed', amt: 20 } },
      { code: 'SP-06', title: 'Anticipatory Bail Granted',      text: 'KEEP CARD: High Court order exits ED Custody (#12) for free. Tradeable up to ₹100L.', fx: { t: 'keep' } },
      { code: 'SP-07', title: 'Smart City Metro Tender',        text: 'Your infrastructure arm wins the metro rail contract! Collect ₹150L from RBI.', fx: { t: 'gain', amt: 150 } },
      { code: 'SP-08', title: 'Swachh Bharat Green Cess',       text: 'Solar upgrade: Pay ₹25L per Shop and ₹75L per Haveli/SEZ into the Diwali Mela Pot.', fx: { t: 'repairs', shop: 25, big: 75, to: 'pot' } },
      { code: 'SP-09', title: 'NHAI Land Compensation',         text: 'Expressway expansion acquires peripheral land. Collect ₹120L from RBI.', fx: { t: 'gain', amt: 120 } },
      { code: 'SP-10', title: 'Benami Property Attachment!',    text: 'Go directly to ED Custody (#12). Do not pass Shubh Labh; do not collect ₹200L.', fx: { t: 'jail' } },
      { code: 'SP-11', title: 'Diwali Bonus Brand Royalty',     text: 'Voted Best Employer of the Year! Collect ₹20L from every other player.', fx: { t: 'collectEach', amt: 20 } },
      { code: 'SP-12', title: 'MSME Credit Subsidy',            text: 'Upgrade 1 Commercial Shop for FREE on a completed set, OR collect ₹75L from RBI.', fx: { t: 'msme', alt: 75 } },
      { code: 'SP-13', title: 'Nhava Sheva Customs Fine',       text: 'Luxury machinery held at port. Pay ₹80L into the Diwali Mela Pot.', fx: { t: 'toPot', amt: 80 } },
      { code: 'SP-14', title: 'PM Gati Shakti Grant',           text: 'Collect ₹40L for every Transit Hub and Utility Giant you own (minimum ₹40L).', fx: { t: 'perNetwork', amt: 40, min: 40 } },
      { code: 'SP-15', title: 'Retrospective Tax Cancelled',    text: 'Appellate Tribunal rules in your favour! Collect ₹100L refund from RBI.', fx: { t: 'gain', amt: 100 } },
      { code: 'SP-16', title: 'CSR Philanthropy Shield',        text: 'Donate ₹50L to Diwali Mela Pot and gain Rent Immunity on your next turn!', fx: { t: 'csr', amt: 50 } }
    ] }
  };
})(typeof window !== 'undefined' ? window : globalThis);
