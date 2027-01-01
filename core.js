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
  // Turn a provider's reply into { base, date, rates }, or throw. Only real positive numbers
  // under three-letter codes get through, so a changed or broken reply never reaches the page.
  function parse(j) {
    if (!j || typeof j !== "object" || j.result === "error" || !j.rates || typeof j.rates !== "object") throw new Error("Unexpected reply");
    const base = j.base_code || j.base;
    if (!/^[A-Z]{3}$/.test(base || "")) throw new Error("Unexpected reply");
    const rates = {};
    for (const c of Object.keys(j.rates)) { const v = j.rates[c]; if (/^[A-Z]{3}$/.test(c) && typeof v === "number" && isFinite(v) && v > 0) rates[c] = v; }
    if (Object.keys(rates).length < 2) throw new Error("No rates in reply");
    const t = j.time_last_update_unix;
    const date = typeof t === "number" ? new Date(t * 1000).toISOString().slice(0, 10)
      : /^\d{4}-\d{2}-\d{2}$/.test(j.date || "") ? j.date : "";
    return { base, date, rates };
  }
  return { convert, list, parse };
});
