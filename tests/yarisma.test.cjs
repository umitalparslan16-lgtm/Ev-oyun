// Yarışma salonu: perdelerin açılması, baştan sona yarışma, puan (Meryem çoğunlukla, bazen Fıstık kazanır), ödüller, fotoğraf.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { setup, openApp, getDurum, katmanlar, SITE } = require('./yardimci.cjs');

let env;
test.before(async () => (env = await setup()));
test.after(async () => env.close());

const IDLER = ['bahar', 'bayram', 'gece', 'gokkusagi', 'kis', 'dugun'];
const ODUL = { bahar: 'gul-mor', bayram: 'buket-lila', gece: 'tac-gece', gokkusagi: 'toka-gokkusagi', kis: 'eldiven-kar', dugun: 'elbise-yildiz' };
/** Temaya uyan, baştan dolapta olan elbise ve tam takım */
const UYGUN = {
  bahar: { elbise: 'elbise-pembe', ayakkabi: 'ayakkabi-pembe', eldiven: 'eldiven-pembe', bas: 'bas-pembe', tac: 'tac-cicek' },
  bayram: { elbise: 'elbise-pembe', ayakkabi: 'ayakkabi-altin', eldiven: 'eldiven-beyaz', bas: 'bas-beyaz', tac: 'tac-altin' },
  gece: { elbise: 'elbise-mavi', ayakkabi: 'ayakkabi-mavi', eldiven: 'eldiven-mor', bas: 'bas-mor', tac: 'tac-mor' },
  gokkusagi: { elbise: 'elbise-sari', ayakkabi: 'ayakkabi-mor', eldiven: 'eldiven-turkuaz', bas: 'bas-sari', tac: 'tac-cicek' },
  kis: { elbise: 'elbise-beyaz', ayakkabi: 'ayakkabi-inci', eldiven: 'eldiven-beyaz', bas: 'bas-beyaz', tac: 'tac' },
  dugun: { elbise: 'elbise-beyaz', ayakkabi: 'ayakkabi-inci', eldiven: 'eldiven-beyaz', bas: 'bas-beyaz', tac: 'tac-altin' },
};
const oynanmis = (...l) => Object.fromEntries(l.map((i) => [i, { oyna: 1, kazan: 1 }]));
const bos = { elbise: null, ust: null, etek: null, ayakkabi: null, eldiven: null, bas: null, tac: null, canta: null, susler: [] };
const durumYap = (ek = {}) => ({ v: 1, muzik: true, ses: true, kiyafet: bos, acik: [], bitti: [], ilerleme: {}, yarisma: {}, ...ek });
const SURE = { timeout: 25000 };

async function ac(durum, hal = 'komik', hiz = 0.03) {
  const p = await openApp(env, { durum: durumYap(durum), init: `window.__konusmaYok = true; window.__yarisHiz = ${hiz}; window.__fistik = '${hal}';` });
  // hep kıpırdayan düğmeler Playwright'a "durmuyor" görünmesin
  await p.addStyleTag({ content: '.buyuk-dugme, .hediye-kutu, .kalp-dugme, .soyle-balon, .perde-kart, .balon { animation: none !important; }' });
  await p.click('[data-test=yarisma-dugme]');
  await p.waitForSelector('[data-test=salon]');
  return p;
}

/** Bir adımda istenen eşya gelene kadar 🔄, sonra dokun */
async function sec(p, adim, id) {
  await p.click(`[data-adim=${adim}]`);
  for (let i = 0; i < 9 && !(await p.$(`[data-esya=${id}]`)); i++) await p.click('[data-test=baska]');
  await p.click(`[data-esya=${id}]`);
}

async function giydirVeCik(p, id, esyalar) {
  await p.click(`[data-yarisma=${id}]`);
  await p.click('[data-test=yaris-basla]');
  for (const [adim, e] of Object.entries(esyalar)) await sec(p, adim, e);
  await p.click('[data-test=adim-sus]');
  await p.click('[data-test=yaris-bitir]');
}

async function sahneyeKadar(p) {
  await p.click('[data-ver]:not(:disabled)', SURE);
  await p.click('[data-test=podyuma]:not(:disabled)', SURE);
  await p.waitForSelector('[data-test=gosteri]');
}

async function odule(p) {
  await p.click('[data-test=soyle-balon]', SURE);
  await p.click('[data-test=surprize]:not(:disabled)', SURE);
  await p.waitForSelector('[data-test=odul]');
}

test('yarışma salonu: 6 perde, yalnız ilki açık; kilitliye dokununca girilmez', async () => {
  const p = await ac({});
  assert.deepEqual(await p.$$eval('[data-yarisma]', (l) => l.map((x) => x.dataset.yarisma)), IDLER);
  assert.equal(await p.locator('[data-yarisma][aria-disabled=true]').count(), 5);
  await p.click('[data-yarisma=gece]', { force: true });
  assert.ok(await p.$('[data-test=salon]'), 'kilitli perde açılmaz');
  // perdeler ekrana sığar, birbirine binmez
  const k = await p.$$eval('[data-yarisma]', (l) => l.map((x) => x.getBoundingClientRect().toJSON()));
  for (const r of k) assert.ok(r.left >= 0 && r.right <= 393 && r.bottom <= 873 && r.height > 120, JSON.stringify(r));
  await p.click('[data-test=salon-cik]');
  assert.ok(await p.$('[data-test=giydir]'));
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('yarışma baştan sona: Fıstık aynada giyinir, yardım, jüri, Meryem kazanır, fotoğraf ve ödül', async () => {
  const benim = { ...bos, elbise: 'elbise-mor' };
  const p = await ac({ kiyafet: benim });
  await p.click('[data-yarisma=bahar]');
  await p.waitForSelector('[data-test=tanitim]');
  await p.waitForFunction(() => window.__sesler.includes('k:y_f_bahar'));
  await p.click('[data-test=yaris-basla]');
  assert.deepEqual(await katmanlar(p, '.giydir-meryem'), ['govde', 'sac'], 'yarışmaya boş kıyafetle başlanır');
  assert.ok((await p.textContent('[data-test=tema-kart]')).includes('Çiçekli'));
  await p.click('[data-test=adim-sus]');
  assert.ok(await p.$('[data-test=yaris-bitir]:disabled'), 'giyinmeden sahneye çıkılmaz');
  let n = 0;
  for (const [adim, e] of Object.entries(UYGUN.bahar)) {
    await sec(p, adim, e);
    await p.waitForSelector(`[data-test=ayna][data-n="${++n}"]`);
    assert.ok(await p.$('[data-test=yakisti]'), e + ' temaya yakışır');
  }
  const f = await katmanlar(p, '[data-test=ayna]');
  assert.ok(f.includes('f-govde') && f.includes('elbise-kina') && f.includes('ayakkabi-karisik-1'), f.join());
  assert.ok(await p.$('[data-test=ayna] [data-komik=muz]'));
  await p.click('[data-test=adim-sus]');
  await p.click('[data-sus=gul-yaka]');
  await p.click('[data-test=yaris-bitir]');

  // yardım: Fıstık'ın ayakkabısı kayıp, verilen ayakkabı ayağına geçer
  await p.waitForSelector('[data-test=yardim]');
  assert.ok(!(await katmanlar(p, '.yardim-kiz')).some((x) => x.startsWith('ayakkabi')));
  await p.waitForSelector('[data-ver]:not(:disabled)', SURE);
  const verilen = await p.$$eval('[data-ver]', (l) => l.map((x) => x.dataset.ver));
  assert.equal(new Set(verilen).size, 2);
  await p.click(`[data-ver=${verilen[0]}]`);
  await p.waitForSelector('[data-test=gonul]');
  assert.ok((await katmanlar(p, '.yardim-kiz')).includes(verilen[0]));
  await p.evaluate(() => {
    const g = (window.__gorulen = []);
    new MutationObserver(() => {
      const t = document.querySelector('[data-test=gosteri]')?.textContent || '';
      for (const s of ['Fıstık sahnede', 'Meryem sahnede', 'Maşallah', 'gönül çiçeği']) if (t.includes(s) && !g.includes(s)) g.push(s);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  await p.click('[data-test=podyuma]:not(:disabled)', SURE);

  // podyum: önce Fıstık, sonra Meryem; hiç dokunulmasa da ölçer dolar (hızlandırılmış anlar kısa: görünenler kaydedilir)
  await p.waitForSelector('[data-kazanan=m]', SURE);
  assert.deepEqual(await p.evaluate(() => window.__gorulen), ['Fıstık sahnede', 'Meryem sahnede', 'Maşallah', 'gönül çiçeği']);
  assert.ok(await p.$('[data-cicek-m="16"]'), 'yer 5 + uyum 5 + özen 5 + gönül çiçeği');
  assert.ok(await p.$('[data-cicek-f="10"]'), 'komik Fıstık da en az 3er çiçek alır');
  let d = await getDurum(p);
  assert.equal(d.yarisma.bahar.kazan, 1);
  assert.equal(d.yarismaKayip, false);
  assert.ok(!d.acik.includes('gul-mor'), 'ödül kutu açılınca gelir');
  assert.ok((await p.textContent('[data-test=soyle-balon]', SURE)).includes('Teşekkür'));
  await odule(p);
  await p.click('[data-test=odul-kutu]');
  await p.waitForSelector('[data-test=odul-esya]');
  d = await getDurum(p);
  assert.ok(d.acik.includes('gul-mor'));
  assert.deepEqual(d.kiyafet, benim, 'serbest giydirmedeki kıyafet değişmez');
  assert.equal(d.yarisma.bahar.foto.m.elbise, 'elbise-pembe');
  assert.equal(d.yarisma.bahar.foto.f.ayakkabi, verilen[0]);
  const sesler = await p.evaluate(() => window.__sesler);
  for (const s of ['k:y_bahar', 'k:y_f_bahar', 'k:y_f_ayakkabi', 'k:y_f_yardim_ayakkabi', 'k:y_f_sagol', 'k:y_yer_5', 'k:y_uyum_5', 'k:y_tamam_5', 'k:y_kazan_m', 'k:y_f_tebrik', 'k:y_ders_m', 'k:y_f_foto'])
    assert.ok(sesler.includes(s), s);

  // salonda ikinci perde açılır, fotoğraf saklanır; yenilenince de durur
  await p.click('[data-test=salona]');
  assert.equal(await p.getAttribute('[data-yarisma=bayram]', 'aria-disabled'), 'false');
  await p.reload();
  await p.click('[data-test=yarisma-dugme]');
  await p.click('[data-test=foto-bahar]');
  assert.ok((await katmanlar(p, '[data-test=polaroid] .sol')).includes('elbise-pembe'));
  assert.ok((await katmanlar(p, '[data-test=polaroid] .sag')).includes('f-govde'));
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('özenli Fıstık özensiz giyinen Meryemi geçer: tebrik edilir, tokasını hediye eder, hemen ardından yine kazanmaz', async () => {
  const p = await ac({ yarisma: oynanmis('bahar') }, 'guzel');
  await giydirVeCik(p, 'bayram', { elbise: 'elbise-nane' });
  await sahneyeKadar(p);
  await p.waitForSelector('[data-kazanan=f]', SURE);
  assert.ok((await p.textContent('[data-test=soyle-balon]', SURE)).includes('Tebrik'));
  await odule(p);
  await p.click('[data-test=odul-kutu]');
  const d = await getDurum(p);
  assert.ok(d.acik.includes('toka-fistik'));
  assert.ok(!d.acik.includes('buket-lila'), 'perdenin ödülü kazanınca');
  assert.equal(d.yarisma.bayram.kazan, 0);
  assert.equal(d.yarismaKayip, true);
  const sesler = await p.evaluate(() => window.__sesler);
  for (const s of ['k:y_kazan_f', 'k:y_f_kazan', 'k:y_ders_f', 'k:y_f_toka']) assert.ok(sesler.includes(s), s);
  // kaybedince de sıradaki perde açılır; aynı perde yeniden oynanabilir
  await p.click('[data-test=salona]');
  assert.equal(await p.getAttribute('[data-yarisma=gece]', 'aria-disabled'), 'false');
  // kancasız: kaybın ardından Fıstık hep komik giyinir
  await p.evaluate(() => (delete window.__fistik, (Math.random = () => 0)));
  await p.click('[data-yarisma=gece]');
  await p.click('[data-test=yaris-basla]');
  await p.click('[data-adim=elbise]');
  await p.locator('[data-esya]').first().click();
  await p.waitForSelector('[data-test=ayna] [data-id=elbise-sari]');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

for (const id of IDLER)
  test(`${id}: temaya uygun tam takımla özenli Fıstık bile geçilir, perdenin ödülü dolaba girer`, async () => {
    const p = await ac({ yarisma: oynanmis(...IDLER.slice(0, IDLER.indexOf(id))) }, 'guzel');
    await giydirVeCik(p, id, UYGUN[id]);
    await sahneyeKadar(p);
    await p.waitForSelector('[data-kazanan=m]', SURE);
    // yer 5 + uyum 5 + özen 4 (yakasında, elinde süs yok) + gönül çiçeği
    assert.ok(await p.$('[data-cicek-m="15"]'), await p.innerHTML('[data-test=cicekler]'));
    assert.ok(await p.$('[data-cicek-f="14"]'));
    await odule(p);
    assert.equal(await p.getAttribute('[data-test=odul]', 'data-esya'), ODUL[id]);
    await p.click('[data-test=odul-kutu]');
    assert.ok((await getDurum(p)).acik.includes(ODUL[id]));
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });

test('ödül zaten dolaptaysa kutu çıkmaz; ödüller giydirmede takılır', async () => {
  const acik = [...Object.values(ODUL), 'toka-fistik', 'toka-turuncu', 'toka-deniz'];
  const p = await ac({ acik });
  await giydirVeCik(p, 'bahar', UYGUN.bahar);
  await sahneyeKadar(p);
  await odule(p);
  assert.ok(!(await p.$('[data-test=odul-kutu]')));
  await p.click('[data-test=salona]');
  await p.click('[data-test=salon-cik]');
  await p.click('[data-test=giydir]');
  await sec(p, 'elbise', 'elbise-yildiz');
  await p.click('[data-test=adim-sus]');
  for (const s of ['gul-mor', 'buket-lila', 'toka-deniz']) await p.click(`[data-sus=${s}]`);
  const k = await katmanlar(p);
  for (const s of ['elbise-yildiz', 'gul-mor', 'buket-lila', 'toka-deniz']) assert.ok(k.includes(s), s);
  await p.context().close();
});

test('gösteride kalbe art arda dokunmak hiçbir düğmeye basmaz; sahnedekiler ekrana sığar', async () => {
  const p = await ac({}, 'komik', 0.06);
  await giydirVeCik(p, 'bahar', UYGUN.bahar);
  await sahneyeKadar(p);
  const kalp = await p.locator('[data-test=yaris-kalp]').boundingBox();
  const x = kalp.x + kalp.width / 2;
  const y = kalp.y + kalp.height / 2;
  for (let i = 0; i < 400 && !(await p.$('[data-test=soyle-balon]')); i++) {
    await p.mouse.click(x, y);
    await p.waitForTimeout(15);
  }
  await p.waitForSelector('[data-test=soyle-balon]', SURE);
  for (let i = 0; i < 10; i++) await p.mouse.click(x, y);
  assert.ok(await p.$('[data-test=gosteri][data-bolum=sonuc]'), 'kalpten başka bir şeye basılmadı');
  const balon = await p.locator('[data-test=soyle-balon]').boundingBox();
  const cicek = await p.locator('[data-test=cicekler]').boundingBox();
  assert.ok(balon.y + balon.height <= kalp.y, 'balon kalbin üstünde');
  assert.ok(cicek.y + cicek.height <= balon.y, 'çiçekler balonun üstünde');
  assert.ok(balon.x >= 0 && balon.x + balon.width <= 393);
  await p.click('[data-test=soyle-balon]');
  await p.waitForSelector('[data-test=surprize]:not(:disabled)', SURE);
  const kutu = await p.locator('[data-test=surprize]').boundingBox();
  assert.ok(kutu.y + kutu.height <= kalp.y, 'sürpriz düğmesi kalbin yerinde değil');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('yarışmadan çıkınca sesler ve akış durur, yarım yarışma kaydedilmez', async () => {
  const p = await ac({});
  await giydirVeCik(p, 'bahar', { elbise: 'elbise-pembe' });
  await sahneyeKadar(p);
  await p.click('[data-test=yaris-cik]');
  await p.waitForSelector('[data-test=salon]');
  await p.waitForTimeout(700);
  assert.deepEqual((await getDurum(p)).yarisma, {});
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('yarışmanın bütün resimleri ve sesleri yayında', () => {
  const konusma = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'konusma.json'), 'utf8'));
  const y = Object.keys(konusma).filter((k) => k.startsWith('y_'));
  assert.equal(y.length, 44);
  const l = [
    ...y.map((k) => `konusma/${k}.mp3`),
    ...IDLER.map((i) => `yarisma/${i}.webp`),
    ...['nine', 'ogretmen', 'gelin'].map((j) => `yarisma/juri-${j}.webp`),
    ...['trampet', 'fanfar', 'flas'].map((s) => `ses/${s}.mp3`),
    ...['f-govde', 'f-govde-bas', 'f-yuz', 'f-kirp', 'f-mahcup', 'm-sevinc', 'ayakkabi-karisik-1', 'ayakkabi-karisik-2', 'ayakkabi-karisik-3',
      ...Object.values(ODUL), 'toka-fistik', 'toka-turuncu', 'toka-deniz', 'onizle/eldiven-kar'].map((g) => `giysi/${g}.webp`),
  ];
  for (const f of l) assert.ok(fs.existsSync(path.join(SITE, f)), f);
});
