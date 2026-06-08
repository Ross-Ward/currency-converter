import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const C = require('./core.js');
let fails = 0;
const ok = (n, c) => { if (!c) { fails++; console.error('  FAIL: ' + n); } };
const approx = (a, b) => Math.abs(a - b) < 1e-9;

const t={base:'USD',rates:{EUR:0.9,GBP:0.8,USD:1}};ok('usd->eur', approx(C.convert(100,'USD','EUR',t),90)); ok('list dedup', C.list(t).length===3);

if (fails) { console.error('text-productivity/currency-converter: ' + fails + ' failed'); process.exit(1); }
else console.log('text-productivity/currency-converter: ok');
