/* FOUNDRY-BUILT · Currency — shared core engine (pure, zero dependencies).
   Conversion math over a base-relative rate table (any base → any target via the base).
   The app fetches free daily rates and caches them in localStorage; this core is the math.
   UMD: window.CurrencyCore / require. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CurrencyCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  // rates: { BASE, rates:{ CUR: rateRelativeToBase } } where amount_in_cur = amount_in_base * rate
  function convert(amount, from, to, table) {
    if (!table || !table.rates) throw new Error("No rate table");
    const base = table.base, r = table.rates;
    const rateFrom = from === base ? 1 : r[from];
    const rateTo = to === base ? 1 : r[to];
    if (rateFrom == null) throw new Error("Unknown currency: " + from);
    if (rateTo == null) throw new Error("Unknown currency: " + to);
    // to base, then to target
    const inBase = amount / rateFrom;
    return inBase * rateTo;
  }
  function list(table) { return table && table.rates ? [...new Set([table.base].concat(Object.keys(table.rates)))].sort() : []; }
  return { convert, list };
});
