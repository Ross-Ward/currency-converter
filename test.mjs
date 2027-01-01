import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const C = require('./core.js');
let fails = 0;
const ok = (n, c) => { if (!c) { fails++; console.error('  FAIL: ' + n); } };
const approx = (a, b) => Math.abs(a - b) < 1e-9;

const t={base:'USD',rates:{EUR:0.9,GBP:0.8,USD:1}};ok('usd->eur', approx(C.convert(100,'USD','EUR',t),90)); ok('list dedup', C.list(t).length===3);

const throws = (n, f) => { let t = false; try { f(); } catch { t = true; } ok(n, t); };
const er = C.parse({ result: 'success', time_last_update_unix: 1798761751, base_code: 'USD', rates: { USD: 1, EUR: 0.94, XXX: 'bad', GBP: 0, JPY: 162 } });
ok('er-api shape', er.base === 'USD' && er.date === '2027-01-01' && er.rates.EUR === 0.94);
ok('bad rates dropped', !('XXX' in er.rates) && !('GBP' in er.rates));
const fr = C.parse({ amount: 1, base: 'USD', date: '2026-12-31', rates: { EUR: 0.9, GBP: 0.8 } });
ok('frankfurter shape', fr.date === '2026-12-31' && approx(C.convert(90, 'EUR', 'GBP', fr), 80));
throws('error reply', () => C.parse({ result: 'error', 'error-type': 'x' }));
throws('html or empty reply', () => C.parse(null)); throws('no rates', () => C.parse({ base: 'USD', rates: {} }));

if (fails) { console.error('text-productivity/currency-converter: ' + fails + ' failed'); process.exit(1); }
else console.log('text-productivity/currency-converter: ok');
