// Ajo: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { pdfText, setPmi } from './spg.mjs';

// Rakentaa minimaalisen PDF:n, jossa yksi pakattu sisältövirta.
function pdf(content) {
  const z = zlib.deflateSync(Buffer.from(content, 'latin1'));
  return Buffer.concat([
    Buffer.from('%PDF-1.4\n1 0 obj\n<< /Filter /FlateDecode >>\nstream\n', 'latin1'),
    z,
    Buffer.from('\nendstream\nendobj\n%%EOF\n', 'latin1'),
  ]);
}

test('pdfText lukee Tj- ja TJ-tekstin ja sanavälit', () => {
  const buf = pdf('BT (Flash Eurozone ) Tj [(Manufacturing)-250(PMI:)-300(52.9)] TJ ET\n'
    + 'BT [(\\(October: 52.7\\))] TJ ET');
  const txt = pdfText(buf);
  assert.match(txt, /Flash Eurozone Manufacturing PMI: 52\.9/);
  assert.match(txt, /\n\(October: 52\.7\)/);
});

test('pdfText: pieni TJ-siirtymä ei lisää väliä', () => {
  const txt = pdfText(pdf('BT [(PM)-20(I)] TJ ET'));
  assert.equal(txt.trim(), 'PMI');
});

test('pdfText ohittaa pakkaamattoman tai rikkinäisen virran', () => {
  const buf = Buffer.from('%PDF-1.4\nstream\nei pakattua dataa\nendstream\n', 'latin1');
  assert.equal(pdfText(buf), '');
});

test('pdfText-tulos täsmää update_data.mjs:n flash-hakuun', () => {
  const txt = pdfText(pdf('BT [(HCOB Flash Eurozone Manufacturing PMI)-300(Output Index:)-300(52.9)] TJ ET\n'
    + 'BT [(\\(October: 52.7\\))] TJ ET'));
  const reg = 'Eurozone';
  const f = txt.match(new RegExp(`Flash ${reg} Manufacturing PMI[^:\\n]*: ?(\\d\\d\\.\\d) ?\\n? ?\\(\\w+: ?(\\d\\d\\.\\d)\\)`));
  assert.ok(f, txt);
  assert.deepEqual([f[1], f[2]], ['52.9', '52.7']);
});

test('setPmi lisää uuden kuukauden', () => {
  const h = { ez: [], us: [] };
  setPmi(h, 'ez', '2026-11', 49.8, true);
  assert.deepEqual(h.ez, [{ month: '2026-11', value: 49.8, flash: true }]);
});

test('lopullinen luku korvaa ennakon', () => {
  const h = { ez: [{ month: '2026-11', value: 49.8, flash: true }] };
  setPmi(h, 'ez', '2026-11', 49.6, false);
  assert.deepEqual(h.ez, [{ month: '2026-11', value: 49.6, flash: false }]);
});

test('ennakko ei korvaa lopullista lukua', () => {
  const h = { us: [{ month: '2026-10', value: 52.5, flash: false }] };
  setPmi(h, 'us', '2026-10', 52.0, true);
  assert.deepEqual(h.us, [{ month: '2026-10', value: 52.5, flash: false }]);
});

test('uudempi ennakko korvaa vanhemman ennakon', () => {
  const h = { us: [{ month: '2026-11', value: 51.0, flash: true }] };
  setPmi(h, 'us', '2026-11', 51.4, true);
  assert.equal(h.us[0].value, 51.4);
});

test('epäuskottava arvo ohitetaan', () => {
  const h = { ez: [] };
  setPmi(h, 'ez', '2026-11', 5.2, false);
  setPmi(h, 'ez', '2026-11', 80, false);
  setPmi(h, 'ez', '2026-11', NaN, false);
  assert.deepEqual(h.ez, []);
});
