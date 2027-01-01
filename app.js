/* FOUNDRY-BUILT · Currency Converter — Foundry Tools (web). Uses CurrencyCore.
   Fetches free daily rates (open.er-api.com, then frankfurter.dev; no key), caches them in localStorage for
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
        el("button.rw-btn.ghost", { onclick: () => fetchRates() }, "↻ Refresh rates")),
      el("p.rw-note", { id: "status" })));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    boot();
  }

  const NAMES = (() => { try { return new Intl.DisplayNames(["en"], { type: "currency" }); } catch { return null; } })();
  const nameOf = c => { try { const n = NAMES && NAMES.of(c); return n && n !== c ? c + " — " + n : c; } catch { return c; } };

  function fillSelects() {
    const codes = CurrencyCore.list(table);
    for (const [id, first] of [["from", "USD"], ["to", "EUR"]]) {
      const sel = document.getElementById(id), want = codes.includes(sel.value) ? sel.value : first;
      sel.replaceChildren(...codes.map(c => el("option", { value: c }, nameOf(c))));
      sel.value = want;
    }
  }

  // Two free sources, no key: the first lists about 160 currencies, the second (European
  // Central Bank rates) about 30 and is used only when the first does not answer.
  const SOURCES = [
    { name: "ExchangeRate-API", link: "https://www.exchangerate-api.com", url: "https://open.er-api.com/v6/latest/USD" },
    { name: "Frankfurter (European Central Bank)", link: "https://frankfurter.dev", url: "https://api.frankfurter.dev/v1/latest?base=USD" },
  ];
  const FRESH = 6 * 3600 * 1000; // rates change once a day, so a recent copy is used as it is

  function show(lead) {
    const src = SOURCES.find(s => s.name === table.source);
    const credit = src ? el("a", { href: src.link, target: "_blank", rel: "noopener" }, "Rates by " + src.name) : "";
    status([lead + (table.date ? " " + table.date : "") + ". ", credit]);
  }

  function boot() {
    try {
      const c = JSON.parse(localStorage.getItem(CACHE_KEY));
      if (c) { table = Object.assign(CurrencyCore.parse(c), { source: c.source, saved: c.saved }); fillSelects(); calc(); }
    } catch { table = null; }
    if (table && Date.now() - table.saved < FRESH) show("Daily rates from"); else fetchRates();
  }

  async function fetchRates() {
    status("Fetching latest rates…");
    for (const src of SOURCES) {
      try {
        const r = await fetch(src.url, { signal: AbortSignal.timeout(10000) });
        if (!r.ok) throw new Error("HTTP " + r.status);
        table = Object.assign(CurrencyCore.parse(await r.json()), { source: src.name, saved: Date.now() });
      } catch { continue; }
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(table)); } catch {}
      fillSelects(); calc(); show("Daily rates from");
      return;
    }
    if (table) show("Could not reach the rate services. Using saved rates from");
    else status("Could not load rates. Check your connection, then press Refresh rates.", true);
  }
  function status(msg, err) { const s = document.getElementById("status"); s.className = err ? "rw-err" : "rw-note"; s.replaceChildren(...[].concat(msg)); }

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
