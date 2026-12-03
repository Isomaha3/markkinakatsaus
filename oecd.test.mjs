import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oecdErrorDetail } from './oecd.mjs';

test('HTTP 500 -vastauksesta näytetään otsakkeet ja rungon alku', async () => {
  const r = new Response('<html>\n  <body>Internal   Server Error</body></html>',
    { status: 500, headers: { server: 'Microsoft-IIS/10.0', 'retry-after': '60' } });
  assert.equal(await oecdErrorDetail(r),
    ' [server=Microsoft-IIS/10.0 retry-after=60] – <html> <body>Internal Server Error</body></html>');
});

test('pitkä runko katkaistaan 300 merkkiin', async () => {
  const r = new Response('x'.repeat(1000), { status: 500 });
  assert.equal((await oecdErrorDetail(r)).length, ' – '.length + 300);
});

test('verkkovirhe (ei Response-oliota) ei kaada hakua', async () => {
  assert.equal(await oecdErrorDetail({ ok: false, status: 'The operation was aborted' }), '');
  assert.equal(await oecdErrorDetail(undefined), '');
});
