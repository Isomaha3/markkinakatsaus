// S&P Globalin PMI-tiedotteiden apufunktiot. Erillään update_data.mjs:stä, jotta ne voi testata
// ilman verkkoa (ajo: node --test).
import zlib from 'node:zlib';

// Poimii tekstin PDF:n FlateDecode-pakatuista sisältövirroista (Tj- ja TJ-operaattorit).
// Iso negatiivinen siirtymä TJ-taulukossa tarkoittaa sanaväliä; ET (tekstilohkon loppu) rivinvaihtoa.
export function pdfText(buf) {
  const s = buf.toString('latin1');
  let txt = '';
  for (const m of s.matchAll(/stream\r?\n/g)) {
    const st = m.index + m[0].length, en = s.indexOf('endstream', st);
    let d;
    try { d = zlib.inflateSync(buf.subarray(st, en)).toString('latin1'); } catch { continue; }
    for (const p of d.matchAll(/\[([^\]]*)\]\s*TJ|\(((?:\\.|[^\\)])*)\)\s*Tj|(ET)/g)) {
      if (p[3]) { txt += '\n'; continue; }
      if (p[1] != null) {
        for (const q of p[1].matchAll(/\(((?:\\.|[^\\)])*)\)|(-?\d+\.?\d*)/g))
          txt += q[1] != null ? q[1] : (Number(q[2]) < -200 ? ' ' : '');
      } else txt += p[2];
    }
  }
  return txt.replace(/\\([()])/g, '$1').replace(/[ \t]+/g, ' ');
}

// Lisää tai päivittää kuukauden PMI-luvun historiassa hist[region] = [{month, value, flash}].
// Epäuskottavat arvot (alle 25 tai yli 75) ohitetaan. Lopullinen luku korvaa ennakon,
// mutta ennakko ei koskaan korvaa jo tallennettua lopullista lukua.
export function setPmi(hist, region, month, value, flash) {
  if (!(value >= 25 && value <= 75)) return;
  const arr = hist[region];
  const e = arr.find(p => p.month === month);
  if (!e) arr.push({ month, value, flash });
  else if (!flash || e.flash) { e.value = value; e.flash = flash; } // ennakko ei korvaa lopullista
}
