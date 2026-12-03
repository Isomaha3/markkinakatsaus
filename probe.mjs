import https from 'node:https';
const url = 'https://sdmx.oecd.org/public/rest/data/OECD.SDD.STES,DSD_STES@DF_CLI,/G20.M.LI...AA...H?startPeriod=2017-01&format=csv';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
const variants = {
  'perus': { 'User-Agent': UA },
  'accept-language en': { 'User-Agent': UA, 'Accept-Language': 'en' },
  'accept text/csv': { 'User-Agent': UA, Accept: 'text/csv' },
  'accept-language en + accept text/csv': { 'User-Agent': UA, 'Accept-Language': 'en', Accept: 'text/csv' },
  'accept-encoding identity': { 'User-Agent': UA, 'Accept-Encoding': 'identity' },
  'accept-language fi': { 'User-Agent': UA, 'Accept-Language': 'fi-FI,fi;q=0.9,en;q=0.8' },
};
for (const [n, h] of Object.entries(variants)) {
  const r = await fetch(url, { headers: h, signal: AbortSignal.timeout(60000) }).catch(e => ({ status: e.message, text: async () => '' }));
  const b = (await r.text()).replace(/\s+/g, ' ');
  console.log(`fetch ${n}: HTTP ${r.status} ${b.length} merkkiä | ${b.slice(0, 90)}`);
}
await new Promise(res => https.get(url, { headers: { 'User-Agent': UA } }, r => {
  let b = ''; r.on('data', c => b += c); r.on('end', () => { console.log(`https.get: HTTP ${r.statusCode} ${b.length} merkkiä | ${b.slice(0, 90)}`); res(); });
}).on('error', e => { console.log('https.get virhe', e.message); res(); }));
