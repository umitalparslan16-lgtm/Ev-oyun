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

test('giriş: başlık, Meryem beyaz iç elbisesiyle, Yarışma yakında', async () => {
  const p = await openApp(env);
  await p.waitForSelector('.baslik');
  assert.match(await p.textContent('.baslik'), /Hanım\s*Hanımcık/);
  assert.deepEqual(await katmanlar(p), ['govde', 'sac']);
  await p.waitForFunction(() => [...document.querySelectorAll('.meryem img')].every((i) => i.complete));
  assert.ok(await resimlerYuklendi(p), 'Meryem resimleri yüklenmedi');
  assert.equal(await p.locator('.yakinda-sira button:disabled').count(), 1); // yalnız Yarışma (Harita açıldı)
  // müzik ve efektler dokunmadan önce iner (ilk dokunuşta beklemeden çalsın; eskiden 3-5 sn gecikiyordu)
  await p.waitForFunction(
    () => ['muzik', 'pof', 'tik', 'alkis', 'miyav', 'cik'].every((s) => performance.getEntriesByType('resource').some((e) => e.name.endsWith(`/ses/${s}.mp3`))),
    null,
    { timeout: 5000 },
  );
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

const esyalar = (p) => p.$$eval('.balon', (l) => l.map((b) => b.dataset.esya));
const ikiliBekle = (p, ilk) => p.waitForFunction((i) => document.querySelector('.balon')?.dataset.esya === i, ilk, { timeout: 3000 });

test('sol/sağ: elbise, ayakkabı, eldiven, başörtüsü, taç sırayla seçilir; 🔄 başka ikili; "olmasın" düğmeleri', async () => {
  const p = await openApp(env);
  await p.click('[data-test=giydir]');
  assert.deepEqual(await esyalar(p), ['elbise-mor', 'elbise-turkuaz']);
  assert.equal(await p.locator('[data-test=bos]').count(), 0, 'elbisesiz olmaz');
  await p.click('[data-test=baska]');
  await ikiliBekle(p, 'elbise-sari');
  assert.deepEqual(await esyalar(p), ['elbise-sari', 'elbise-kina']);
  await p.click('.balon.sag');
  assert.ok((await katmanlar(p)).includes('elbise-kina'));
  assert.ok(await p.$('.patlama'), 'pof parıltısı çıkmadı');
  // ayakkabı
  await p.waitForSelector('.balon.ayakkabi', { timeout: 3000 });
  await p.click('.balon.sol');
  // eldiven
  await p.waitForSelector('.balon.eldiven', { timeout: 3000 });
  assert.deepEqual(await esyalar(p), ['eldiven-beyaz', 'eldiven-pembe']);
  assert.match(await p.textContent('[data-test=bos]'), /eldivensiz/);
  await p.click('.balon.sag');
  // başörtüsü
  await p.waitForSelector('.balon.bas', { timeout: 3000 });
  assert.deepEqual(await esyalar(p), ['bas-mor', 'bas-pembe']);
  assert.match(await p.textContent('[data-test=bos]'), /başörtüsüz/);
  await p.click('.balon.sol');
  assert.ok(!(await katmanlar(p)).includes('sac'), 'başörtüsü varken saçın taşan kısmı gizlenmeli');
  // taç
  await p.waitForSelector('.balon.tac', { timeout: 3000 });
  assert.deepEqual(await esyalar(p), ['tac', 'tac-altin']);
  await p.click('[data-test=baska]');
  await ikiliBekle(p, 'tac-cicek');
  assert.match(await p.textContent('[data-test=bos]'), /taçsız/);
  await p.click('.balon.sag');
  await p.waitForSelector('[data-test=sahneye]', { timeout: 3000 });
  const d = await getDurum(p);
  assert.deepEqual(d.kiyafet, {
    elbise: 'elbise-kina', ust: null, etek: null, ayakkabi: 'ayakkabi-pembe', eldiven: 'eldiven-pembe', bas: 'bas-mor', tac: 'tac-mor', canta: null, susler: [],
  });
  // katman sırası: gövde altta, ayakkabı elbisenin altında, eldiven elbisenin (kol ucunun) üstünde, taç başörtüsünün üstünde
  const k = await katmanlar(p);
  assert.equal(k[0], 'govde');
  assert.ok(k.indexOf('ayakkabi-pembe') < k.indexOf('elbise-kina'));
  assert.ok(k.indexOf('elbise-kina') < k.indexOf('eldiven-pembe'));
  assert.ok(k.indexOf('bas-mor') < k.indexOf('tac-mor'));
  assert.ok(await resimlerYuklendi(p));
  // eldivenin balon resmi (iki el yan yana) de yükleniyor
  await p.click('.adim:has-text("Eldiven")');
  await p.waitForSelector('.balon.eldiven');
  await p.waitForFunction(() => [...document.querySelectorAll('.balon img')].every((i) => i.complete && i.naturalWidth > 0));
  // olmasın düğmeleri: eldiven ve başörtüsü çıkar
  await p.click('[data-test=bos]');
  await p.click('.adim:has-text("Başörtüsü")');
  await p.click('[data-test=bos]');
  const k2 = await katmanlar(p);
  assert.ok(!k2.some((x) => x.startsWith('eldiven') || x.startsWith('bas-')));
  assert.ok(k2.includes('sac'));
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('hanim-v1')).kiyafet.bas === null);
  assert.equal((await getDurum(p)).kiyafet.eldiven, null);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('seçenekler her turda karışık gelir; 🔄 ile bütün elbiseler görülür', async () => {
  const p = await openApp(env, { karisik: true });
  await p.click('[data-test=giydir]');
  const gorulen = new Set();
  const ilkler = [];
  for (let i = 0; i < 4; i++) {
    const l = await esyalar(p);
    if (i === 0) ilkler.push(l.join());
    l.forEach((x) => gorulen.add(x));
    await p.click('[data-test=baska]');
    await p.waitForFunction((o) => [...document.querySelectorAll('.balon')].map((b) => b.dataset.esya).join() !== o, l.join());
  }
  assert.equal(gorulen.size, 8, `${[...gorulen]}`);
  // birkaç açılışta ilk ikili hep aynı değil
  for (let i = 0; i < 5; i++) {
    await p.reload();
    await p.click('[data-test=giydir]');
    await p.waitForSelector('.balon');
    ilkler.push((await esyalar(p)).join());
  }
  assert.ok(new Set(ilkler).size > 1, 'seçenekler karışmıyor');
  await p.context().close();
});

test('çekmece: çiçek ve toka; toka takılınca başörtüsü çıkar, başörtüsü seçilince toka çıkar', async () => {
  const p = await openApp(env, { durum: { v: 1, muzik: false, ses: false, kiyafet: { elbise: 'elbise-mor', susler: [] } } });
  await p.click('[data-test=giydir]');
  await p.waitForSelector('[data-test=sahneye]'); // elbise varsa doğrudan süsleme adımı
  assert.equal(await p.locator('.cekmece [data-sus^=bas], .cekmece [data-sus^=tac]').count(), 0);
  await p.click('[data-sus=toka-kelebek]');
  assert.ok((await katmanlar(p)).includes('toka-kelebek'));
  // başörtüsü adımında başörtüsü seçilince toka çıkar
  await p.click('.adim:has-text("Başörtüsü")');
  await p.click('.balon.sag');
  let k = await katmanlar(p);
  assert.ok(k.includes('bas-pembe') && !k.includes('toka-kelebek') && !k.includes('sac'));
  // toka takılınca başörtüsü çıkar, saç görünür
  await p.click('.adim:has-text("Süsle")');
  await p.click('[data-sus=toka-kelebek]');
  k = await katmanlar(p);
  assert.ok(k.includes('toka-kelebek') && !k.includes('bas-pembe') && k.includes('sac'));
  // çiçekler; yeniden dokununca çıkar
  await p.click('[data-sus=gul-yaka]');
  await p.click('[data-sus=buket]');
  await p.click('[data-sus=toka-kelebek]');
  k = await katmanlar(p);
  assert.ok(k.includes('gul-yaka') && k.includes('buket') && !k.includes('toka-kelebek'));
  assert.equal(await p.getAttribute('[data-sus=buket]', 'aria-pressed'), 'true');
  assert.equal(k[k.length - 1], 'buket', 'buket en üstte (elin içinde)');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('hanim-v1')).kiyafet.susler.length === 2);
  const d = await getDurum(p);
  assert.deepEqual(d.kiyafet.susler.sort(), ['buket', 'gul-yaka']);
  assert.equal(d.kiyafet.bas, null);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

const TAM = { elbise: 'elbise-sari', ayakkabi: 'ayakkabi-altin', eldiven: 'eldiven-beyaz', bas: 'bas-pembe', tac: 'tac', susler: ['buket'] };

async function alkislat(p) {
  for (let i = 0; i < 10; i++) await p.click('[data-test=kalp]', { force: true });
  await p.waitForSelector('[data-test=final]', { timeout: 3000 });
  await p.waitForSelector('[data-test=yeniden]', { timeout: 4000 });
}

test('alkış bitince "Yeniden giydir" baştan başlar: kıyafet sıfır, ilk adım elbise', async () => {
  const p = await openApp(env, { durum: { v: 1, muzik: false, ses: false, kiyafet: TAM } });
  await p.click('[data-test=giydir]');
  await p.click('[data-test=sahneye]');
  await alkislat(p);
  await p.click('[data-test=yeniden]');
  await p.waitForSelector('.balon.elbise');
  assert.deepEqual(await katmanlar(p), ['govde', 'sac']);
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('hanim-v1')).kiyafet.elbise === null);
  const d = await getDurum(p);
  assert.deepEqual(d.kiyafet, { elbise: null, ust: null, etek: null, ayakkabi: null, eldiven: null, bas: null, tac: null, canta: null, susler: [] });
  assert.equal(d.yeniTur, false);
  assert.equal(await p.locator('.adim.tamam').count(), 0);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('alkıştan sonra ana sayfadan Giydir de yeni tur başlatır; alkıştan önce geri dönünce kıyafet kalır', async () => {
  const p = await openApp(env, { durum: { v: 1, muzik: false, ses: false, kiyafet: TAM } });
  await p.click('[data-test=giydir]');
  await p.click('[data-test=sahneye]');
  // alkıştan önce geri: kıyafet yerinde
  await p.click('.sahne-geri');
  await p.waitForSelector('[data-test=sahneye]');
  assert.ok((await katmanlar(p)).includes('elbise-sari'));
  await p.click('[data-test=sahneye]');
  await alkislat(p);
  await p.click('[data-test=anasayfa]');
  await p.waitForSelector('.baslik');
  assert.ok((await katmanlar(p)).includes('elbise-sari'), 'ana sayfada Meryem son kıyafetiyle durur');
  // uygulama kapanıp açılsa da yeni tur bekler
  await p.reload();
  await p.click('[data-test=giydir]');
  await p.waitForSelector('.balon.elbise');
  assert.deepEqual(await katmanlar(p), ['govde', 'sac']);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('giydirme odası: kedi ve kuş; dokununca miyav/cik, yeni parça giyilince sevinirler; balonları kapatmazlar', async () => {
  const p = await openApp(env);
  await p.click('[data-test=giydir]');
  for (const sel of ['.oda-kemer', '.oda-zemin', '[data-test=kedi]', '[data-test=kus]']) assert.ok(await p.isVisible(sel), sel);
  const kutu = (sel) => p.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; });
  const ust = (a, b) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];
  const kedi = await kutu('[data-test=kedi]');
  for (const sel of ['.balon.sol', '.balon.sag', '[data-test=baska]']) assert.ok(!ust(kedi, await kutu(sel)), `kedi ${sel} üstünde`);
  await p.evaluate(() => (window.__sesler = []));
  await p.click('[data-test=kedi]');
  await p.waitForSelector('[data-test=kedi].sevin', { timeout: 2000 });
  assert.ok(await p.$('.oda-kalp'), 'kedinin kalbi çıkmadı');
  await p.click('[data-test=kus]');
  await p.waitForSelector('[data-test=kus].uc', { timeout: 2000 });
  assert.deepEqual((await p.evaluate(() => window.__sesler)).filter((s) => s !== 'muzik'), ['miyav', 'cik']);
  await p.waitForFunction(() => !document.querySelector('[data-test=kedi].sevin'), null, { timeout: 3000 });
  await p.click('.balon.sol');
  await p.waitForSelector('[data-test=kedi].sevin', { timeout: 2000 });
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('sahne: kalbe dokundukça ölçer dolar, dolunca Maşallah ve alkış', async () => {
  const p = await openApp(env, {
    durum: { v: 1, muzik: true, ses: true, kiyafet: { elbise: 'elbise-sari', ayakkabi: 'ayakkabi-altin', bas: 'bas-pembe', susler: [] } },
  });
  await p.click('[data-test=giydir]');
  await p.click('[data-test=sahneye]');
  await p.waitForSelector('.sahne .sahne-meryem');
  assert.ok((await katmanlar(p, '.sahne-meryem')).includes('bas-pembe'));
  assert.equal(await p.locator('[data-test=final]').count(), 0);
  for (let i = 0; i < 10; i++) await p.click('[data-test=kalp]', { force: true });
  await p.waitForSelector('[data-test=final]', { timeout: 3000 });
  assert.match(await p.textContent('[data-test=final]'), /Maşallah/);
  // ölçer dolduktan sonra kalbe basmaya devam etmek sahneden çıkarmaz (eskiden "Yeniden giydir" kalbin yerinde çıkıyordu)
  for (let i = 0; i < 6; i++) await p.click('[data-test=kalp]', { force: true });
  assert.equal(await p.locator('.sahne').count(), 1);
  assert.equal(await p.locator('[data-test=yeniden]').count(), 0, 'düğmeler hemen çıkmamalı');
  await p.waitForSelector('[data-test=yeniden]', { timeout: 4000 });
  const kutu = (sel) => p.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; });
  const k = await kutu('[data-test=kalp]');
  for (const sel of ['[data-test=yeniden]', '[data-test=anasayfa]']) {
    const d = await kutu(sel);
    assert.ok(d[1] + 10 < k[0] || d[0] > k[1] + 10, `${sel} kalbin yanında değil, üstünde`);
  }
  // kalbe basmak hâlâ sahnede tutar
  await p.click('[data-test=kalp]', { force: true });
  assert.equal(await p.locator('.sahne').count(), 1);
  const sesler = await p.evaluate(() => window.__sesler);
  assert.ok(sesler.includes('muzik'), 'müzik çalmalı');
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
  assert.deepEqual((await getDurum(p)).kiyafet, { elbise: null, ust: null, etek: null, ayakkabi: null, eldiven: null, bas: null, tac: null, canta: null, susler: [] });
  assert.deepEqual(await katmanlar(p), ['govde', 'sac']);
  await p.context().close();
});

test('bozuk ya da eski durum oyunu açılmaz hâle getirmez; süslerdeki eski taç ve başörtüsü adımlarına taşınır', async () => {
  const p = await openApp(env, {
    durum: { v: 1, kiyafet: { elbise: 'olmayan', ayakkabi: 3, susler: ['tac', 'yok', null, 'buket', 'bas-pembe', 'toka-kelebek'] } },
  });
  await p.waitForSelector('.baslik');
  assert.deepEqual(await katmanlar(p), ['govde', 'bas-pembe', 'tac', 'buket']);
  await p.click('[data-test=giydir]');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('hanim-v1') || '{}').kiyafet?.bas === 'bas-pembe');
  const d = await getDurum(p);
  assert.equal(d.kiyafet.tac, 'tac');
  assert.equal(d.kiyafet.elbise, null);
  assert.deepEqual(d.kiyafet.susler, ['buket']);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('bütün katman resimleri, sesler ve simgeler derlemede var', () => {
  const yer = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'giysi-yer.json'), 'utf8'));
  for (const id of Object.keys(yer)) assert.ok(fs.existsSync(path.join(SITE, 'giysi', `${id}.webp`)), id);
  for (const id of Object.keys(yer).filter((x) => x.startsWith('eldiven-')))
    assert.ok(fs.existsSync(path.join(SITE, 'giysi', 'onizle', `${id}.webp`)), `onizle/${id}`);
  for (const s of ['muzik', 'pof', 'tik', 'alkis', 'miyav', 'cik']) assert.ok(fs.existsSync(path.join(SITE, 'ses', `${s}.mp3`)), s);
  for (const s of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'manifest.webmanifest', 'sw.js'])
    assert.ok(fs.existsSync(path.join(SITE, s)), s);
  const sw = fs.readFileSync(path.join(SITE, 'sw.js'), 'utf8');
  assert.match(sw, /giysi\/govde\.webp/);
  assert.match(sw, /ses\/muzik\.mp3/);
});

// 20 Aralık 2026: bluz/gömlek/kazak + etek hediyeleri. Açılınca Elbise adımında "Elbise · Bluz · Etek" seçimi çıkar.
test('bluz ve etek: hediyeler açılmadan seçim yok; bluzdan sonra etek gelir; elbise ikisini, bluz elbiseyi çıkarır', async () => {
  let p = await openApp(env);
  await p.click('[data-test=giydir]');
  await p.waitForSelector('.balon.elbise');
  assert.equal(await p.$('[data-test=parca-sec]'), null, 'hediye açılmadan bluz/etek seçimi görünmez');
  await p.context().close();

  p = await openApp(env, { durum: { v: 1, muzik: false, ses: false, kiyafet: { susler: [] }, acik: ['bluz-lila', 'gomlek-nane', 'etek-mor', 'etek-gul'], bitti: [], ilerleme: {} } });
  await p.click('[data-test=giydir]');
  await p.waitForSelector('[data-test=parca-sec]');
  assert.deepEqual(await p.$$eval('[data-parca]', (l) => l.map((x) => x.dataset.parca)), ['elbise', 'ust', 'etek']);
  await p.click('[data-test=adim-sus]');
  assert.ok(await p.$('[data-test=sahneye]:disabled'), 'hiçbir şey giyilmeden sahneye çıkılmaz');
  await p.click('.adim[data-adim=elbise]');
  await p.click('[data-parca=ust]');
  await p.waitForSelector('.balon.ust');
  assert.deepEqual(await esyalar(p), ['bluz-lila', 'gomlek-nane']);
  assert.equal(await p.locator('[data-test=baska]').count(), 0, 'iki seçenek varken 🔄 yok');
  await p.click('.balon.sol');
  // bluzdan sonra etek sırası gelir
  await p.waitForSelector('.balon.etek', { timeout: 3000 });
  assert.ok(await p.$('[data-parca=etek].secili'));
  assert.ok(await p.$('[data-parca=ust].tamam'));
  await p.click('.balon.sag');
  await p.waitForSelector('.balon.ayakkabi', { timeout: 3000 });
  await p.click('[data-test=adim-sus]');
  assert.ok(await p.$('[data-test=sahneye]:not(:disabled)'), 'bluz ve etekle sahneye çıkılır');
  let d = await getDurum(p);
  assert.equal(d.kiyafet.ust, 'bluz-lila');
  assert.equal(d.kiyafet.etek, 'etek-gul');
  assert.equal(d.kiyafet.elbise, null);
  let k = await katmanlar(p);
  assert.ok(k.indexOf('etek-gul') < k.indexOf('bluz-lila'), 'etek bluzun altında: ' + k);
  assert.ok(await resimlerYuklendi(p));
  // elbise seçilince bluz ve etek çıkar
  await p.click('.adim[data-adim=elbise]');
  await p.click('[data-parca=elbise]');
  await p.waitForSelector('.balon.elbise');
  await p.click('.balon.sol');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('hanim-v1')).kiyafet.elbise !== null);
  d = await getDurum(p);
  assert.equal(d.kiyafet.ust, null);
  assert.equal(d.kiyafet.etek, null);
  // bluz seçilince elbise çıkar
  await p.click('.adim[data-adim=elbise]');
  await p.click('[data-parca=ust]');
  await p.click('.balon.sag');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('hanim-v1')).kiyafet.ust === 'gomlek-nane');
  d = await getDurum(p);
  assert.equal(d.kiyafet.elbise, null);
  k = await katmanlar(p);
  assert.ok(k.includes('gomlek-nane') && !k.some((x) => x.startsWith('elbise-')), k.join());
  // sayfa yenilenince bluz/etek seçimi kaldığı yerden
  await p.reload();
  await p.click('[data-test=giydir]');
  assert.deepEqual((await katmanlar(p)).filter((x) => x.startsWith('gomlek')), ['gomlek-nane']);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
