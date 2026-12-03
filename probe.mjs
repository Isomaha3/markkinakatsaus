const base = 'https://sdmx.oecd.org/public/rest/data/OECD.SDD.STES,DSD_STES@DF_CLI,/G20.M.LI...AA...H';
const uas = {
  skripti: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  chrome: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36',
  ei: null,
};
const starts = [process.argv[2], '2025-01'];
for (const [n, ua] of Object.entries(uas)) for (const s of starts) {
  for (const fmt of ['csv', 'csvfile']) {
    const url = `${base}?startPeriod=${s}&format=${fmt}`;
    const t = Date.now();
    const r = await fetch(url, { headers: ua ? { 'User-Agent': ua } : {}, signal: AbortSignal.timeout(60000) }).catch(e => ({ status: e.message, text: async () => '' }));
    const body = (await r.text()).replace(/\s+/g, ' ').slice(0, 160);
    console.log(`UA=${n} start=${s} format=${fmt}: HTTP ${r.status} ${Date.now() - t} ms | ${body}`);
  }
}
