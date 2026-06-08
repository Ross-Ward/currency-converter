/* FOUNDRY-BUILT · Currency Converter — Foundry Tools (web). Uses CurrencyCore.
   Fetches free daily rates (exchangerate.host, no key), caches them in localStorage for
   offline use, and converts client-side. Honest about live-rate availability. */
(function () {
  "use strict";
  const { el, copy } = RW;
  const app = document.getElementById("app");
  const CACHE_KEY = "rw_fx_cache_v1";
  let table = null;

  function render() {
    app.replaceChildren(el("div.rw-card", null,
      el("div.rw-grid.cols-2", null,
        el("div.rw-field", { style: { margin: 0 } }, el("label.rw-label", null, "Amount"),
          el("input", { id: "amt", type: "number", value: "100", step: "any", oninput: calc })),
        el("div.rw-field", { style: { margin: 0 } }, el("label.rw-label", null, "From"), el("select", { id: "from", onchange: calc }))),
      el("div.rw-grid.cols-2", null,
        el("div.rw-field", { style: { margin: 0 } }, el("label.rw-label", null, "Result"),
          el("input", { id: "res", type: "text", readonly: "" })),
        el("div.rw-field", { style: { margin: 0 } }, el("label.rw-label", null, "To"), el("select", { id: "to", onchange: calc }))),
      el("div.rw-row", null,
        el("button.rw-btn.ghost", { onclick: swap }, "⇄ Swap"),
        el("button.rw-btn.ghost", { onclick: () => copy(document.getElementById("res").value) }, "Copy"),
        el("button.rw-btn.ghost", { onclick: () => fetchRates(true) }, "↻ Refresh rates")),
      el("p.rw-note", { id: "status" })));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    boot();
  }

  function fillSelects() {
    const codes = CurrencyCore.list(table);
    for (const id of ["from", "to"]) {
      const sel = document.getElementById(id); const cur = sel.value;
      sel.replaceChildren(...codes.map(c => el("option", { value: c, selected: c === cur ? "" : null }, c)));
    }
    document.getElementById("from").value = document.getElementById("from").value || "USD";
    document.getElementById("to").value = document.getElementById("to").value || "EUR";
  }

  async function boot() {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) { try { table = JSON.parse(cached); fillSelects(); document.getElementById("from").value = "USD"; document.getElementById("to").value = "EUR"; calc(); status("Using cached rates."); } catch {} }
    fetchRates(false);
  }

  async function fetchRates(force) {
    status("Fetching latest rates…");
    try {
      const r = await fetch("https://api.exchangerate.host/latest?base=USD");
      const j = await r.json();
      if (!j || !j.rates) throw new Error("bad response");
      table = { base: j.base || "USD", rates: j.rates, date: j.date };
      localStorage.setItem(CACHE_KEY, JSON.stringify(table));
      fillSelects(); if (!document.getElementById("from").value) document.getElementById("from").value = "USD";
      document.getElementById("to").value = document.getElementById("to").value || "EUR";
      calc(); status(`Live rates · base ${table.base}${table.date ? " · " + table.date : ""}.`);
    } catch (e) {
      if (table) status("Offline — using cached rates (" + (table.date || "saved") + ").");
      else status("Could not load rates (offline and no cache). Rates fetched from exchangerate.host when online.", true);
    }
  }
  function status(msg, err) { const s = document.getElementById("status"); s.innerHTML = `<span class="${err ? "rw-err" : "rw-note"}">${msg}</span>`; }

  function calc() {
    if (!table) return;
    const amt = parseFloat(document.getElementById("amt").value);
    if (isNaN(amt)) { document.getElementById("res").value = ""; return; }
    try { document.getElementById("res").value = CurrencyCore.convert(amt, document.getElementById("from").value, document.getElementById("to").value, table).toLocaleString(undefined, { maximumFractionDigits: 4 }); }
    catch (e) { document.getElementById("res").value = e.message; }
  }
  function swap() { const f = document.getElementById("from"), t = document.getElementById("to"); [f.value, t.value] = [t.value, f.value]; calc(); }
  render();
})();
