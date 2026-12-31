// External cross-check against OSH Park published stackups and predicted impedance.
// Design predictions only; not TDR measurements. Run: node tests/osh_external.cjs
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const src = ['iframe/impedance.js', 'iframe/field.js', 'iframe/section-model.js'].map((f) => fs.readFileSync(path.join(root, f), 'utf8'));
const { Section } = vm.runInNewContext(src.join('\n') + ';({Section})');
const samples = JSON.parse(fs.readFileSync(path.join(root, 'data/osh_samples.json'), 'utf8')).samples;
let errs = [], widths = [];
for (const r of samples) {
  const inner = r.layer > 1;
  const m = Section.create({ model: inner ? 'stripline' : 'microstrip', hMil: r.hMil, h1Mil: r.hMil, er: r.er, er1: r.er, h2Mil: r.h2Mil || 0, er2: r.er2 || 0, tMil: r.tMil });
  if (!m) throw new Error('no section for ' + JSON.stringify(r));
  const z = m.z(r.wMil, r.gapMil);
  if (!(z > 0)) throw new Error('no impedance for ' + JSON.stringify(r));
  const err = Math.abs(z / r.predZ - 1) * 100;
  errs.push(err);
  const inv = Section.inverse(m, r.predZ, r.gapMil, 0.01);
  if (inv) widths.push(Math.abs(inv.w - r.wMil));
  console.log(`${r.board}L L${r.layer} target ${r.target}: vendor ${r.predZ}, plugin ${z.toFixed(2)}, err ${err.toFixed(2)}%`);
}
const mean = errs.reduce((a, b) => a + b, 0) / errs.length;
const max = Math.max(...errs);
const wMean = widths.reduce((a, b) => a + b, 0) / widths.length;
const wMax = Math.max(...widths);
console.log(`mean ${mean.toFixed(2)}% max ${max.toFixed(2)}% inverse-width mean ${wMean.toFixed(3)} mil max ${wMax.toFixed(3)} mil`);
if (mean > 2.5 || max > 5 || wMax > 1.0) throw new Error('external tolerance exceeded');
if (errs[2] > 1.0) throw new Error('thin outer 85 ohm sample should use 2D model');
