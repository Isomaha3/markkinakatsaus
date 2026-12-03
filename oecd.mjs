// OECD-haun virheiden kuvaus Actions-lokiin (käytetään update_data.mjs:ssä).
// Erillisessä moduulissa, jotta sen voi testata ajamatta koko päivitystä.

// Palauttaa epäonnistuneesta vastauksesta palvelinotsakkeet ja rungon alun (max 300 merkkiä).
// Verkkovirheessä (ei Response-oliota) palauttaa tyhjän.
export async function oecdErrorDetail(r) {
  if (!r || typeof r.text !== 'function') return '';
  const h = ['server', 'cf-ray', 'x-cache', 'retry-after']
    .map(k => (r.headers?.get(k) ? `${k}=${r.headers.get(k)}` : null)).filter(Boolean).join(' ');
  const body = await r.text().then(t => t.replace(/\s+/g, ' ').trim().slice(0, 300)).catch(() => '');
  return (h ? ` [${h}]` : '') + (body ? ` – ${body}` : '');
}
