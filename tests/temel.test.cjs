// Temel akış: giriş, sol/sağ seçimle giydirme, süs çekmecesi, sahne, ayarlar, kalıcı durum, simgeler.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { setup, openApp, getDurum, katmanlar, SITE } = require('./yardimci.cjs');

let env;
before(async () => (env = await setup()));
after(async () => env && (await env.close()));

const resimlerYuklendi = (page) =>
  page.$$eval('.meryem img', (l) => l.every((i) => i.complete && i.naturalWidth > 0));

test('giriş: başlık, Meryem beyaz iç elbisesiyle, yakında düğmeleri kapalı', async () => {
  const p = await openApp(env);
  await p.waitForSelector('.baslik');
  assert.match(await p.textContent('.baslik'), /Hanım\s*Hanımcık/);
  assert.deepEqual(await katmanlar(p), ['govde', 'sac']);
  await p.waitForFunction(() => [...document.querySelectorAll('.meryem img')].every((i) => i.complete));
  assert.ok(await resimlerYuklendi(p), 'Meryem resimleri yüklenmedi');
  assert.equal(await p.locator('.yakinda-sira button:disabled').count(), 2);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('sol/sağ: elbise seçilince giyilir, sonra ayakkabıya geçer; 🔄 başka ikiliyi getirir', async () => {
  const p = await openApp(env);
  await p.click('[data-test=giydir]');
  const ilk = await p.$$eval('.balon', (l) => l.map((b) => b.dataset.esya));
  assert.deepEqual(ilk, ['elbise-mor', 'elbise-turkuaz']);
  await p.click('[data-test=baska]');
  await p.waitForFunction(() => document.querySelector('.balon')?.dataset.esya === 'elbise-sari');
  assert.deepEqual(await p.$$eval('.balon', (l) => l.map((b) => b.dataset.esya)), ['elbise-sari', 'elbise-kina']);
  await p.click('.balon.sag');
  assert.ok((await katmanlar(p)).includes('elbise-kina'));
  assert.ok(await p.$('.patlama'), 'pof parıltısı çıkmadı');
  // kısa süre sonra ayakkabı ikilisi gelir
  await p.waitForSelector('.balon.ayakkabi', { timeout: 3000 });
  await p.click('.balon.sol');
  await p.waitForSelector('[data-test=sahneye]', { timeout: 3000 });
  const d = await getDurum(p);
  assert.equal(d.kiyafet.elbise, 'elbise-kina');
  assert.equal(d.kiyafet.ayakkabi, 'ayakkabi-pembe');
  // katman sırası: gövde altta, ayakkabı elbisenin altında
  const k = await katmanlar(p);
  assert.ok(k.indexOf('ayakkabi-pembe') < k.indexOf('elbise-kina'));
  assert.equal(k[0], 'govde');
  assert.ok(await resimlerYuklendi(p));
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('çekmece: dokununca takılır, yeniden dokununca çıkar; başörtüsü saçı örter, toka ile birlikte olmaz', async () => {
  const p = await openApp(env, { durum: { v: 1, muzik: false, ses: false, kiyafet: { elbise: 'elbise-mor', ayakkabi: null, susler: [] } } });
  await p.click('[data-test=giydir]');
  await p.waitForSelector('[data-test=sahneye]'); // elbise varsa doğrudan süsleme adımı
  await p.click('[data-sus=toka-kelebek]');
  assert.ok((await katmanlar(p)).includes('toka-kelebek'));
  await p.click('[data-sus=bas-mor]');
  let k = await katmanlar(p);
  assert.ok(k.includes('bas-mor'));
  assert.ok(!k.includes('toka-kelebek'), 'başörtüsü takılınca toka çıkmalı');
  assert.ok(!k.includes('sac'), 'başörtüsü varken saçın taşan kısmı gizlenmeli');
  // başka başörtüsü seçilince öncekinin yerine geçer
  await p.click('[data-sus=bas-turkuaz]');
  k = await katmanlar(p);
  assert.ok(k.includes('bas-turkuaz') && !k.includes('bas-mor'));
  // taç ve çiçekler başörtüsüyle birlikte olur
  await p.click('[data-sus=tac]');
  await p.click('[data-sus=gul-yaka]');
  await p.click('[data-sus=buket]');
  k = await katmanlar(p);
  for (const id of ['bas-turkuaz', 'tac', 'gul-yaka', 'buket']) assert.ok(k.includes(id), id);
  assert.equal(await p.getAttribute('[data-sus=tac]', 'aria-pressed'), 'true');
  // yeniden dokununca çıkar
  await p.click('[data-sus=bas-turkuaz]');
  k = await katmanlar(p);
  assert.ok(!k.includes('bas-turkuaz') && k.includes('sac'));
  const d = await getDurum(p);
  assert.deepEqual(d.kiyafet.susler.sort(), ['buket', 'gul-yaka', 'tac']);
  // buket en üstte (elin içinde)
  assert.equal(k[k.length - 1], 'buket');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('sahne: kalbe dokundukça ölçer dolar, dolunca Maşallah ve alkış', async () => {
  const p = await openApp(env, {
    durum: { v: 1, muzik: true, ses: true, kiyafet: { elbise: 'elbise-sari', ayakkabi: 'ayakkabi-altin', susler: ['bas-pembe'] } },
  });
  await p.click('[data-test=giydir]');
  await p.click('[data-test=sahneye]');
  await p.waitForSelector('.sahne .sahne-meryem');
  assert.ok((await katmanlar(p, '.sahne-meryem')).includes('bas-pembe'));
  assert.equal(await p.locator('[data-test=final]').count(), 0);
  for (let i = 0; i < 10; i++) await p.click('[data-test=kalp]', { force: true });
  await p.waitForSelector('[data-test=final]', { timeout: 3000 });
  assert.match(await p.textContent('[data-test=final]'), /Maşallah/);
  const sesler = await p.evaluate(() => window.__sesler);
  assert.ok(sesler.includes('muzik'), 'müzik ilk dokunuşta başlamalı');
  assert.ok(sesler.filter((s) => s === 'alkis').length >= 2, 'girişte ve sonda alkış');
  await p.click('[data-test=yeniden]');
  await p.waitForSelector('.giydir');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('ayarlar: müzik ve sesler kapanınca çalmaz, ayar kalıcı', async () => {
  const p = await openApp(env);
  await p.click('.ayar-dugme');
  await p.click('.anahtar:has([data-test=muzik])');
  await p.click('.anahtar:has([data-test=sesler])');
  await p.click('text=Tamam');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('hanim-v1')).ses === false);
  let d = await getDurum(p);
  assert.equal(d.muzik, false);
  assert.equal(d.ses, false);
  await p.evaluate(() => (window.__sesler = []));
  await p.click('[data-test=giydir]');
  await p.click('.balon.sol');
  assert.deepEqual(await p.evaluate(() => window.__sesler), []);
  await p.reload();
  d = await getDurum(p);
  assert.equal(d.muzik, false);
  // kıyafetleri çıkar
  await p.click('.ayar-dugme');
  await p.click('[data-test=cikar]');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('hanim-v1')).kiyafet.elbise === null);
  assert.deepEqual((await getDurum(p)).kiyafet, { elbise: null, ayakkabi: null, susler: [] });
  assert.deepEqual(await katmanlar(p), ['govde', 'sac']);
  await p.context().close();
});

test('bozuk ya da eski durum oyunu açılmaz hâle getirmez', async () => {
  const p = await openApp(env, { durum: { v: 1, kiyafet: { elbise: 'olmayan', ayakkabi: 3, susler: ['tac', 'yok', null] } } });
  await p.waitForSelector('.baslik');
  assert.deepEqual(await katmanlar(p), ['govde', 'sac', 'tac']);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('bütün katman resimleri, sesler ve simgeler derlemede var', () => {
  const yer = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'giysi-yer.json'), 'utf8'));
  for (const id of Object.keys(yer)) assert.ok(fs.existsSync(path.join(SITE, 'giysi', `${id}.webp`)), id);
  for (const s of ['muzik', 'pof', 'tik', 'alkis']) assert.ok(fs.existsSync(path.join(SITE, 'ses', `${s}.mp3`)), s);
  for (const s of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'manifest.webmanifest', 'sw.js'])
    assert.ok(fs.existsSync(path.join(SITE, s)), s);
  const sw = fs.readFileSync(path.join(SITE, 'sw.js'), 'utf8');
  assert.match(sw, /giysi\/govde\.webp/);
  assert.match(sw, /ses\/muzik\.mp3/);
});
