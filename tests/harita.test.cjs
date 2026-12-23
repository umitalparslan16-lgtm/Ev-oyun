// Harita ve duraklar: açılma kuralları, bir durağın baştan sona akışı (görev, giydirme, kapı, edep anları, kapanış,
// defter, hediye), camide başörtüsü şartı, yarıda kalan durak, Edep Defteri, dosyaların hepsinin yayında olması.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { setup, openApp, getDurum, SITE } = require('./yardimci.cjs');

let env;
before(async () => (env = await setup()));
after(async () => env && (await env.close()));

const KOK = path.join(__dirname, '..');
const KONUSMA = JSON.parse(fs.readFileSync(path.join(KOK, 'data/konusma.json'), 'utf8'));
const DURAK_TS = fs.readFileSync(path.join(KOK, 'src/duraklar.ts'), 'utf8');

const bos = (o = {}) => ({ v: 1, muzik: false, ses: false, kiyafet: { susler: [] }, acik: [], bitti: [], ilerleme: {}, haritaGordu: true, ...o });

/** Konuşmalar beklenmez (sesleri hemen "biter"), kapı animasyonu kısa; sonsuz zıplayan düğmeler durur ki tıklanabilsin */
async function ac(durum, init) {
  const p = await openApp(env, {
    durum,
    init: () => {
      window.__konusmaYok = true;
      window.__kapiBekle = 30;
      document.addEventListener('DOMContentLoaded', () => {
        const st = document.createElement('style');
        st.textContent = '.durak-disk,.soz-balon,.bul-esya:not(.bulundu),.hediye-kutu,.harita-pin{animation:none!important}';
        document.head.append(st);
      });
    },
  });
  if (init) await p.evaluate(init);
  return p;
}
const sesler = (p) => p.evaluate(() => window.__sesler || []);
const konustu = (p, id) => p.waitForFunction((k) => (window.__sesler || []).includes('k:' + k), id, { timeout: 4000 });
const asama = (p) => p.getAttribute('[data-test=durak]', 'data-asama');
const asamaBekle = (p, a) => p.waitForFunction((x) => document.querySelector('[data-test=durak]')?.dataset.asama === x, a, { timeout: 5000 });
const haritayaGit = async (p) => {
  await p.click('[data-test=harita-dugme]');
  await p.waitForSelector('[data-test=harita]');
};
const cekmece = (p) => p.$$eval('[data-test=cekmece] [data-sus]', (l) => l.map((x) => x.dataset.sus));

/** Bir durağın iç mekândaki bütün anlarını doğru cevaplarla geçer */
async function anlariGec(p, n) {
  for (let i = 0; i < n; i++) {
    await p.waitForFunction((i) => document.querySelectorAll('.an-sayac i')[i]?.classList.contains('simdi'), i);
    await p.waitForSelector('[data-test=bul-esya], [data-test=soz], .an-iki .kart');
    if (await p.$('[data-test=bul-esya]')) {
      for (const b of await p.$$('[data-test=bul-esya]')) await b.click();
    } else if (await p.$('[data-test=soz]')) {
      await p.click('[data-test=soz]');
      await p.waitForSelector('[data-test=meryem-balon]');
    } else {
      // önce yanlış kart (varsa), sonra doğru: yanlışta edep kartı çıkmaz, nazik açıklama gelir
      const kartlar = await p.$$eval('.an-iki .kart', (l) => l.map((k) => k.dataset.kart));
      const dogru = kartlar.find((k) => DOGRU[k]);
      const yanlis = kartlar.find((k) => k !== dogru);
      await p.click(`.kart[data-kart=${yanlis}]`);
      assert.equal(await p.$('[data-test=edep]'), null, 'yanlış kartta edep kartı çıkmamalı');
      await p.click(`.kart[data-kart=${dogru}]`);
    }
    await p.waitForSelector('[data-test=edep]');
    await p.click('[data-test=devam]');
  }
}
// iki seçenekli anların doğru kartları (duraklar.ts'den: "dogru: { r: 'a4'")
const SIRA = ['nine', 'okul', 'cami', 'park', 'iftar', 'carsi', 'bayram', 'kina', 'dugun', 'ev', 'hasta', 'kutuphane', 'kis', 'firin', 'bahce', 'ciftlik', 'kermes', 'gar'];
const DOGRU = Object.fromEntries([...DURAK_TS.matchAll(/dogru: \{ r: '(\w+)'/g)].map((m) => [m[1], true]));

test('harita: ilk durak açık, sonrakiler kilitli; kilide dokununca anne söyler; ilk açılışta tanıtım bir kez', async () => {
  const p = await ac(bos({ haritaGordu: false }));
  await haritayaGit(p);
  await konustu(p, 'g_harita');
  assert.ok(await p.$('.durak-disk.acik[data-durak=nine]'));
  assert.ok(await p.$('.durak-disk.kilitli[data-durak=okul]'));
  assert.equal(await p.locator('.durak-disk.kilitli').count(), SIRA.length - 1);
  // iğne şimdiki durakta (nine)
  const pin = await p.$eval('[data-test=pin]', (e) => e.style.top);
  assert.equal(pin, await p.$eval('[data-durak=nine]', (e) => e.style.top));
  await p.click('[data-durak=okul]');
  await konustu(p, 'g_kilit');
  assert.equal(await p.$('[data-test=durak]'), null, 'kilitli durağa girilmez');
  assert.equal((await getDurum(p)).haritaGordu, true);
  // ikinci gelişte tanıtım yok
  await p.click('.harita-ust .geri');
  await p.evaluate(() => (window.__sesler = []));
  await haritayaGit(p);
  await p.waitForTimeout(300);
  assert.ok(!(await sesler(p)).includes('k:g_harita'));
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('harita: üç durak bitince park açılır, iftar kilitli; iğne sıradaki durakta; binaya dokunmak da girer', async () => {
  const p = await ac(bos({ bitti: ['nine', 'okul', 'cami'] }));
  await haritayaGit(p);
  assert.equal(await p.locator('.durak-disk.tamam').count(), 3);
  assert.ok(await p.$('.durak-disk.acik[data-durak=park]'));
  assert.equal(await p.$eval('[data-test=pin]', (e) => e.style.top), await p.$eval('[data-durak=park]', (e) => e.style.top));
  await p.click('[data-durak=iftar]');
  await konustu(p, 'g_kilit');
  await p.click('[data-bina=okul]');
  await asamaBekle(p, 'gorev');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('nine evi baştan sona: görev, giydirme, kapı sırası, 5 edep anı, kapanış, defter, 4 hediye', async () => {
  const p = await ac(bos({ kiyafet: { elbise: 'elbise-mor', susler: [] } }));
  await haritayaGit(p);
  await p.click('[data-durak=nine]');
  await asamaBekle(p, 'gorev');
  await konustu(p, 'n_gorev');
  // durağa girince kıyafet sıfırlanır (temiz başlangıç)
  assert.ok(!(await getDurum(p)).kiyafet.elbise);
  await p.click('[data-test=hazirlan]');

  // giydirme: görev kartı, hediyeler henüz dolapta yok
  await p.waitForSelector('[data-test=gorev-kart]');
  assert.match(await p.textContent('[data-test=gorev-kart]'), /Nineni/);
  await p.click('.balon.sol');
  await p.click('[data-test=adim-sus]');
  const once = await cekmece(p);
  assert.ok(!once.includes('kolye-inci') && !once.includes('bros-gul') && !once.includes('toka-kurdele'), 'hediye eşyalar baştan görünmemeli');
  await p.click('[data-test=gorev-bitir]');

  // kapı: yanlış sırada baştan alınır, doğru sırada edep kartı
  await asamaBekle(p, 'kapi');
  await p.waitForSelector('.an-sira .kart');
  await p.click('.kart[data-kart=a2]');
  await konustu(p, 'n_kapi_yanlis');
  assert.equal(await p.$('[data-test=edep]'), null);
  for (const k of ['a1', 'a2', 'a3']) await p.click(`.kart[data-kart=${k}]`);
  await p.waitForSelector('[data-test=edep]');
  assert.match(await p.textContent('[data-test=edep]'), /selam ver/);
  await p.click('[data-test=devam]');

  // iç mekân: nine karşılar, sonra anlar
  await asamaBekle(p, 'ic');
  await konustu(p, 'n_karsilama');
  assert.equal(await p.locator('.an-sayac i').count(), 5);
  await anlariGec(p, 5);
  for (const k of ['n_soz_cevap', 'n_el_yanlis', 'n_el_aferin', 'n_otur_aferin', 'n_dinle_aferin', 'n_bul_aferin']) assert.ok((await sesler(p)).includes('k:' + k), k);

  // kapanış: öğrenilenler listesi
  await asamaBekle(p, 'kapanis');
  await p.waitForSelector('[data-test=deftere]');
  assert.equal(await p.locator('.kapanis-kart li').count(), 6);
  await p.waitForFunction(() => getComputedStyle(document.querySelector('.kapanis-kart li:last-child')).opacity === '1', null, { timeout: 4000 });
  await p.click('[data-test=deftere]');

  // defter sayfası: kelime, ıstılah, edepler
  await asamaBekle(p, 'defter');
  assert.match(await p.textContent('[data-test=defter-sayfa]'), /Saygı/);
  assert.match(await p.textContent('[data-test=defter-sayfa]'), /Esselâmü aleyküm/);
  await p.click('[data-test=hediyeye]');

  // hediye kutusu
  await asamaBekle(p, 'hediye');
  await p.click('[data-test=hediye-kutu]');
  await p.waitForSelector('[data-test=hemen-giydir]', { timeout: 6000 });
  assert.deepEqual(await p.$$eval('[data-hediye]', (l) => l.map((x) => x.dataset.hediye)), ['bas-pudra', 'kolye-inci', 'bros-gul', 'toka-kurdele']);
  assert.ok(await p.$$eval('.hediye-esya img', (l) => l.every((i) => i.complete && i.naturalWidth > 0)), 'hediye resimleri yüklenmedi');
  const d = await getDurum(p);
  assert.deepEqual(d.bitti, ['nine']);
  for (const h of ['bas-pudra', 'kolye-inci', 'bros-gul', 'toka-kurdele']) assert.ok(d.acik.includes(h), h);
  assert.equal(await asama(p), 'hediye', 'kutu açılınca ekran hediyelerde kalmalı');

  // hemen giydir: yeni eşyalar dolapta
  await p.click('[data-test=hemen-giydir]');
  await p.waitForSelector('[data-test=cekmece]'); // kıyafet giyili: doğrudan Süsle adımında açılır
  const sonra = await cekmece(p);
  assert.ok(sonra.includes('kolye-inci') && sonra.includes('bros-gul') && sonra.includes('toka-kurdele'));

  // haritada okul açıldı, nine tamam
  await p.reload();
  await haritayaGit(p);
  assert.ok(await p.$('.durak-disk.tamam[data-durak=nine]'));
  assert.ok(await p.$('.durak-disk.acik[data-durak=okul]'));
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('okul: eşyaları çantaya topla, Bismillah de, iki seçenekli anlar; hediyeler dolaba', async () => {
  const p = await ac(bos({ bitti: ['nine'], acik: ['bas-pudra'], ilerleme: { okul: { asama: 'ic', an: 0 } } }));
  await haritayaGit(p);
  await p.click('[data-durak=okul]');
  await asamaBekle(p, 'ic');
  await anlariGec(p, 5);
  await asamaBekle(p, 'kapanis');
  await p.click('[data-test=deftere]');
  await p.click('[data-test=hediyeye]');
  await p.click('[data-test=hediye-kutu]');
  await p.waitForSelector('[data-test=hemen-giydir]', { timeout: 6000 });
  const d = await getDurum(p);
  assert.deepEqual(d.bitti, ['nine', 'okul']);
  for (const h of ['bas-pudra', 'elbise-lacivert', 'bas-mavi', 'eldiven-mavi', 'toka-yildiz']) assert.ok(d.acik.includes(h), h);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('cami: başörtüsü takmadan girilmez; anne hatırlatır ve başörtüsü adımını açar', async () => {
  const p = await ac(bos({ bitti: ['nine', 'okul'], kiyafet: { elbise: 'elbise-mor', susler: [] }, ilerleme: { cami: { asama: 'giydir', an: 0 } } }));
  await haritayaGit(p);
  await p.click('[data-durak=cami]');
  await p.waitForSelector('[data-test=gorev-kart]');
  await p.click('[data-test=adim-sus]');
  await p.click('[data-test=gorev-bitir]');
  await konustu(p, 'c_gerek');
  await p.waitForSelector('.adim.uyari[data-adim=bas]');
  assert.ok(await p.$('.adim.secili[data-adim=bas]'));
  assert.equal(await p.$('[data-test=durak]'), null, 'başörtüsüz camiye girilmez');
  await p.click('.balon.sol');
  await p.click('[data-test=adim-sus]');
  await p.click('[data-test=gorev-bitir]');
  await asamaBekle(p, 'kapi');
  // kapıda sağ ayakla girme sırası
  for (const k of ['b4', 'b5', 'b6']) await p.click(`.kart[data-kart=${k}]`);
  await p.waitForSelector('[data-test=edep]');
  await p.click('[data-test=devam]');
  await asamaBekle(p, 'ic');
  await anlariGec(p, 5);
  await asamaBekle(p, 'kapanis');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('yarıda kalan durak kaldığı yerden sürer; bitmiş durak yeniden oynanınca baştan başlar', async () => {
  const p = await ac(bos({ bitti: ['nine'], ilerleme: { nine: { asama: 'hediye', an: 1 }, okul: { asama: 'ic', an: 3 } } }));
  await haritayaGit(p);
  assert.ok(await p.$('.durak-disk.yarim[data-durak=okul]'));
  await p.click('[data-durak=okul]');
  await asamaBekle(p, 'ic');
  await p.waitForFunction(() => document.querySelectorAll('.an-sayac i')[3]?.classList.contains('simdi'));
  assert.equal(await p.locator('.an-sayac i.tamam').count(), 3);
  // sayfa yenilense de aynı yer
  await p.reload();
  await haritayaGit(p);
  await p.click('[data-durak=okul]');
  await p.waitForFunction(() => document.querySelectorAll('.an-sayac i')[3]?.classList.contains('simdi'));
  // bitmiş nine evi: görevden başlar
  await p.click('[data-test=durak-cik]');
  await p.click('[data-durak=nine]');
  await asamaBekle(p, 'gorev');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('altyazıya dokununca soru yeniden okunur (yanlış cevaptan sonra da soru gelir)', async () => {
  const p = await ac(bos({ ilerleme: { nine: { asama: 'ic', an: 1 } } }));
  await haritayaGit(p);
  await p.click('[data-durak=nine]');
  await asamaBekle(p, 'ic');
  await p.waitForSelector('[data-test=altyazi][data-soz=n_el_soru]');
  await p.click('.kart[data-kart=a5]'); // yanlış
  await p.waitForSelector('[data-test=altyazi][data-soz=n_el_yanlis]');
  await p.evaluate(() => (window.__sesler = []));
  await p.click('[data-test=altyazi]');
  await p.waitForSelector('[data-test=altyazi][data-soz=n_el_soru]');
  assert.ok((await sesler(p)).includes('k:n_el_soru'));
  // doğru cevaptan sonra dokunmak o an yazan cümleyi (aferin) okur
  await p.click('.kart[data-kart=a4]');
  await p.waitForSelector('[data-test=altyazi][data-soz=n_el_aferin]');
  await p.evaluate(() => (window.__sesler = []));
  await p.click('[data-test=altyazi]');
  await konustu(p, 'n_el_aferin');
  // haritadaki yazı da dokununca yeniden okunur
  await p.click('[data-test=durak-cik]');
  await p.click('[data-durak=okul]');
  await konustu(p, 'g_kilit');
  await p.evaluate(() => (window.__sesler = []));
  await p.click('.harita-altyazi [data-test=altyazi]');
  await konustu(p, 'g_kilit');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('Edep Defteri: biten durakların sayfaları; sayfaya dokununca anne okur', async () => {
  const p = await ac(bos({ bitti: ['nine', 'okul'] }));
  await haritayaGit(p);
  await p.click('[data-test=defter]');
  await p.waitForSelector('[data-test=defter-ekran]');
  assert.deepEqual(await p.$$eval('[data-test=defter-sayfa]', (l) => l.map((x) => x.dataset.durak)), ['nine', 'okul']);
  await p.click('[data-test=defter-sayfa][data-durak=okul]');
  await konustu(p, 'o_defter');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('dosyalar: binalar, iç mekânlar, edep resimleri, bütün konuşmalar ve hediyeler yayında', () => {
  const var_ = (f) => assert.ok(fs.existsSync(path.join(SITE, f)) && fs.statSync(path.join(SITE, f)).size > 500, f);
  for (const id of SIRA) var_(`harita/${id}.webp`);
  var_('harita/yuz.webp');
  for (const id of SIRA) var_(`ic/${id}.webp`);
  for (const r of new Set([...DURAK_TS.matchAll(/\{ r: '(\w+)'/g)].map((m) => m[1]))) var_(`edep/${r}.webp`);
  for (const id of Object.keys(KONUSMA)) var_(`konusma/${id}.mp3`);
  // duraklar.ts'de geçen her konuşma kimliği konusma.json'da var
  for (const m of DURAK_TS.matchAll(/'((?:[nocgpbkd]|if|cr|ev|hs|kt|ks|fr|bh|cf|km|gr)_[a-z_]+)'/g)) assert.ok(KONUSMA[m[1]], 'konuşma yok: ' + m[1]);
  for (const m of DURAK_TS.matchAll(/hediyeler: \[([^\]]*)\]/g))
    for (const h of [...m[1].matchAll(/'([\w-]+)'/g)].map((x) => x[1])) var_(`giysi/${h}.webp`);
  // service worker hepsini saklar (telefonda çevrimdışı da açılsın)
  const sw = fs.readFileSync(path.join(SITE, 'sw.js'), 'utf8');
  for (const f of ['harita/nine.webp', 'ic/cami.webp', 'edep/b12.webp', 'edep/j12.webp', 'harita/zemin.webp', 'harita/cevre.webp', 'ic/gar.webp', 'konusma/n_gorev.mp3']) assert.ok(sw.includes(f), 'sw: ' + f);
});

// 17 Aralık 2026: kalan 6 durak; 20 Aralık 2026: Evimiz, Hasta ziyareti, Kütüphane, Kış bahçesi;
// 23 Aralık 2026: Fırın, Çiçek bahçesi, Çiftlik, Kermes, Tren garı.
// Her biri iç mekândan sona kadar oynanır; hediyeleri dolaba girer, sonraki durak açılır.
const HEDIYE = {
  park: ['elbise-seftali', 'bas-yesil', 'eldiven-yesil', 'kolye-kelebek', 'toka-papatya'],
  iftar: ['elbise-gece', 'bas-lacivert', 'eldiven-altin', 'tac-hilal', 'canta-fener'],
  carsi: ['canta-mor', 'ayakkabi-sari', 'eldiven-sari', 'kolye-boncuk', 'toka-cilek'],
  bayram: ['elbise-fusya', 'bas-fusya', 'ayakkabi-kirmizi', 'tac-pembe', 'canta-kurdele'],
  kina: ['elbise-bindalli', 'bas-kirmizi', 'kolye-gerdan', 'eldiven-kirmizi'],
  dugun: ['elbise-nedime', 'tac-gumus', 'ayakkabi-gumus', 'buket-beyaz', 'toka-inci'],
  ev: ['bluz-lila', 'gomlek-nane', 'etek-mor', 'etek-gul'],
  hasta: ['bluz-pembe', 'etek-tul', 'buket-papatya', 'toka-kalp'],
  kutuphane: ['gomlek-mavi', 'bluz-sari', 'etek-ekose', 'canta-kitap'],
  kis: ['kazak-lila', 'kazak-turkuaz', 'etek-kadife', 'eldiven-yun'],
  firin: ['bluz-cilek', 'etek-puan', 'canta-sepet', 'toka-kiraz'],
  bahce: ['elbise-lavanta', 'bas-lavanta', 'tac-lale', 'buket-lale'],
  ciftlik: ['gomlek-ekose', 'etek-kot', 'ayakkabi-cizme', 'canta-tavsan'],
  kermes: ['elbise-gokkusagi', 'bas-seftali', 'kolye-kalp', 'eldiven-gokkusagi'],
  gar: ['elbise-yolcu', 'bas-erik', 'canta-valiz', 'ayakkabi-bot'],
};
for (const id of Object.keys(HEDIYE)) {
  test(`${id}: iç mekândaki anlar, kapanış, defter, hediyeler; sonraki durak açılır`, async () => {
    const bitti = SIRA.slice(0, SIRA.indexOf(id));
    const p = await ac(bos({ bitti, ilerleme: { [id]: { asama: 'ic', an: 0 } } }));
    await haritayaGit(p);
    await p.click(`[data-durak=${id}]`, { force: true });
    await asamaBekle(p, 'ic');
    const n = await p.locator('.an-sayac i').count();
    assert.ok(n >= 4, 'en az 4 edep anı');
    await anlariGec(p, n);
    await asamaBekle(p, 'kapanis');
    await p.click('[data-test=deftere]');
    await asamaBekle(p, 'defter');
    await p.click('[data-test=hediyeye]');
    await p.click('[data-test=hediye-kutu]');
    await p.waitForSelector('[data-test=hemen-giydir]', { timeout: 8000 });
    assert.deepEqual(await p.$$eval('[data-hediye]', (l) => l.map((x) => x.dataset.hediye)), HEDIYE[id]);
    assert.ok(await p.$$eval('.hediye-esya img', (l) => l.every((i) => i.complete && i.naturalWidth > 0)), 'hediye resimleri yüklenmedi');
    const d = await getDurum(p);
    assert.deepEqual(d.bitti, [...bitti, id]);
    for (const h of HEDIYE[id]) assert.ok(d.acik.includes(h), h);
    if (id === 'gar') await konustu(p, 'g_son'); // son durak: anne bütün mahalleyi kutlar
    else assert.ok(!(await sesler(p)).includes('k:g_son'));
    await p.reload();
    await haritayaGit(p);
    assert.ok(await p.$(`.durak-disk.tamam[data-durak=${id}]`));
    const sonraki = SIRA[SIRA.indexOf(id) + 1];
    if (sonraki) assert.ok(await p.$(`.durak-disk.acik[data-durak=${sonraki}]`), sonraki + ' açılmalı');
    else assert.equal(await p.locator('.durak-disk.tamam').count(), SIRA.length);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  });
}

test('iftar: kapıda misafiri karşılama (iki seçenek), yanlışta nazik açıklama', async () => {
  const p = await ac(bos({ bitti: SIRA.slice(0, 4), kiyafet: { elbise: 'elbise-mor', susler: [] }, ilerleme: { iftar: { asama: 'giydir', an: 0 } } }));
  await haritayaGit(p);
  await p.click('[data-durak=iftar]', { force: true });
  await p.waitForSelector('[data-test=gorev-kart]');
  assert.match(await p.textContent('[data-test=gorev-bitir]'), /Misafiri karşıla/);
  await p.click('[data-test=adim-sus]');
  await p.click('[data-test=gorev-bitir]');
  await asamaBekle(p, 'kapi');
  await p.waitForSelector('.an-iki .kart');
  await p.click('.kart[data-kart=d2]');
  await konustu(p, 'if_kapi_yanlis');
  assert.equal(await p.$('[data-test=edep]'), null);
  await p.click('.kart[data-kart=d1]');
  await p.waitForSelector('[data-test=edep]');
  await p.click('[data-test=devam]');
  await asamaBekle(p, 'ic');
  await konustu(p, 'if_karsilama');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

// 20 Aralık 2026: çanta çekmeceden üstteki sol/sağ adımlara taşındı (kullanıcı istedi); kolye başörtüsünün üstünde.
test('çanta: ilk çanta açılmadan adımı yok; açılınca üstte 👜 Çanta adımı, çantasız seçilir, buketle birlikte takılır', async () => {
  let p = await ac(bos({ kiyafet: { elbise: 'elbise-mor', susler: [] } }));
  await p.click('[data-test=giydir]');
  assert.equal(await p.$('.adim[data-adim=canta]'), null);
  await p.click('[data-test=adim-sus]');
  assert.ok(!(await p.textContent('[data-test=cekmece]')).includes('👜'));
  await p.context().close();

  p = await ac(bos({ kiyafet: { susler: [] }, acik: ['canta-mor', 'canta-fener'] }));
  await p.click('[data-test=giydir]');
  // taçtan sonra çanta adımı gelir
  await p.click('.adim[data-adim=tac]');
  await p.click('.balon.sol');
  await p.waitForSelector('.balon.canta', { timeout: 3000 });
  assert.ok(await p.$('.adim[data-adim=canta].secili'));
  assert.deepEqual(await p.$$eval('.balon', (l) => l.map((b) => b.dataset.esya)), ['canta-mor', 'canta-fener']);
  // 7 adım (çanta + süsle dahil) ekrana sığar, ayar düğmesinin altına girmez
  const sig = await p.evaluate(() => {
    const a = document.querySelector('.adimlar');
    const son = a.lastElementChild.getBoundingClientRect().right;
    return a.scrollWidth <= a.clientWidth + 1 && son <= document.querySelector('.ayar-dugme').getBoundingClientRect().left;
  });
  assert.ok(sig, 'üstteki adımlar taşıyor');
  assert.match(await p.textContent('[data-test=bos]'), /çantasız/);
  await p.click('.balon.sag');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('hanim-v1')).kiyafet.canta === 'canta-fener');
  await p.waitForSelector('[data-test=cekmece]', { timeout: 3000 }); // çantadan sonra süsle adımı
  assert.ok(!(await p.textContent('[data-test=cekmece]')).includes('👜'), 'çekmecede çanta yok');
  await p.click('[data-sus=buket]');
  const d = await getDurum(p);
  assert.equal(d.kiyafet.canta, 'canta-fener');
  assert.ok(d.kiyafet.susler.includes('buket'));
  const k = await p.$$eval('.meryem .katman:not(.kirp)', (l) => l.map((x) => x.dataset.id));
  assert.ok(k.includes('canta-fener') && k.includes('buket'), k.join());
  // çantasız
  await p.click('.adim[data-adim=canta]');
  await p.click('[data-test=bos]');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('hanim-v1')).kiyafet.canta === null);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('eski kayıt: çekmeceden takılmış çanta üstteki çanta adımına taşınır; kolye başörtüsünün üstünde', async () => {
  const p = await ac(bos({ kiyafet: { elbise: 'elbise-mor', bas: 'bas-mor', susler: ['canta-mor', 'kolye-inci', 'buket'] }, acik: ['canta-mor', 'kolye-inci'] }));
  await p.click('[data-test=giydir]');
  await p.waitForSelector('[data-test=cekmece]');
  const d = await getDurum(p);
  assert.equal(d.kiyafet.canta, 'canta-mor');
  assert.deepEqual(d.kiyafet.susler.sort(), ['buket', 'kolye-inci']);
  const k = await p.$$eval('.meryem .katman:not(.kirp)', (l) => l.map((x) => x.dataset.id));
  assert.ok(k.indexOf('bas-mor') < k.indexOf('kolye-inci'), 'kolye başörtüsünün altında kalmamalı: ' + k);
  assert.ok(k.includes('canta-mor'));
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('evimiz: bluz ve etekle giyinip eve dönülür; kapıda selam, ayakkabı, el yıkama sırası', async () => {
  const p = await ac(bos({ bitti: SIRA.slice(0, 9), acik: ['bluz-lila', 'etek-mor'], ilerleme: { ev: { asama: 'giydir', an: 0 } } }));
  await haritayaGit(p);
  await p.click('[data-durak=ev]', { force: true });
  await p.waitForSelector('[data-test=gorev-kart]');
  await p.click('[data-parca=ust]');
  await p.click('.balon.ust');
  await p.waitForSelector('.balon.etek', { timeout: 3000 });
  await p.click('.balon.etek');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('hanim-v1')).kiyafet.etek === 'etek-mor');
  await p.click('[data-test=adim-sus]');
  assert.match(await p.textContent('[data-test=gorev-bitir]'), /Eve dön/);
  await p.click('[data-test=gorev-bitir]');
  await asamaBekle(p, 'kapi');
  await p.waitForSelector('.an-sira .kart');
  // sırayı bozunca nazik açıklama
  await p.click('.kart[data-kart=f1]');
  await konustu(p, 'ev_kapi_yanlis');
  for (const k of ['a2', 'a3', 'f1']) await p.click(`.kart[data-kart=${k}]`);
  await p.waitForSelector('[data-test=edep]');
  await p.click('[data-test=devam]');
  await asamaBekle(p, 'ic');
  await konustu(p, 'ev_karsilama');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('hasta ziyareti: kapı yavaşça çalınır (iki seçenek)', async () => {
  const p = await ac(bos({ bitti: SIRA.slice(0, 10), kiyafet: { elbise: 'elbise-mor', susler: [] }, ilerleme: { hasta: { asama: 'kapi', an: 0 } } }));
  await haritayaGit(p);
  await p.click('[data-durak=hasta]', { force: true });
  await asamaBekle(p, 'kapi');
  await p.waitForSelector('.an-iki .kart');
  await p.click('.kart[data-kart=f8]');
  await konustu(p, 'hs_kapi_yanlis');
  await p.click('.kart[data-kart=a1]');
  await p.waitForSelector('[data-test=edep]');
  await p.click('[data-test=devam]');
  await asamaBekle(p, 'ic');
  await konustu(p, 'hs_karsilama');
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

// 23 Aralık 2026: harita enlemesine, derli toplu bir mahalle oldu.
test('mahalle: ekranın boyunu kaplar, yalnız sağa sola kayar; şimdiki durak ekranda açılır, oklar ve "Meryem nerede" çalışır', async () => {
  const p = await ac(bos({ bitti: SIRA.slice(0, 13) }));
  await haritayaGit(p);
  await p.waitForFunction(() => document.querySelector('.mahalle-zemin').complete && document.querySelector('.mahalle-zemin').naturalWidth > 0);
  const o = await p.$eval('[data-test=kaydir]', (k) => ({ en: k.scrollWidth / k.clientWidth, boy: k.scrollHeight - k.clientHeight }));
  assert.ok(o.en > 2 && o.en < 4, 'en: ' + o.en);
  assert.ok(o.boy <= 1, 'dikeyde kaymamalı: ' + o.boy);
  const ekranda = (s) => p.$eval(s, (e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; });
  assert.ok(await ekranda('[data-durak=firin]'), 'şimdiki durak ekranda açılmalı');
  assert.equal(await p.$('[data-test=beni-bul]'), null);
  // sola gidince Meryem ekrandan çıkar, düğmesi onu geri getirir
  await p.click('[data-test=ok-sol]');
  await p.waitForSelector('[data-test=beni-bul]');
  await p.click('[data-test=beni-bul]');
  await p.waitForSelector('[data-test=beni-bul]', { state: 'detached' });
  await p.waitForFunction(() => { const r = document.querySelector('[data-durak=firin]').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; });
  // en sağa kaydırınca sağ ok kaybolur
  await p.$eval('[data-test=kaydir]', (k) => k.scrollTo({ left: 99999, behavior: 'instant' }));
  await p.waitForSelector('[data-test=ok-sag]', { state: 'detached' });
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('mahalle: durak düğmeleri birbirine ve binaların adlarına binmez, hiçbir resim eksik değil', async () => {
  const p = await ac(bos({ bitti: SIRA.slice(0, 4) }));
  await haritayaGit(p);
  await p.waitForFunction(() => [...document.querySelectorAll('.mahalle img')].every((i) => i.complete));
  const h = await p.evaluate(() => {
    const kotu = [...document.querySelectorAll('.mahalle img')].filter((i) => !i.naturalWidth).map((i) => i.src);
    const kutu = (s) => [...document.querySelectorAll(s)].map((e) => [e.dataset.durak || e.textContent, e.getBoundingClientRect()]);
    const hepsi = [...kutu('.durak-disk'), ...kutu('.bina-ad')];
    for (let i = 0; i < hepsi.length; i++)
      for (let j = i + 1; j < hepsi.length; j++) {
        const [a, x] = hepsi[i];
        const [b, y] = hepsi[j];
        if (x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom) kotu.push(a + ' × ' + b);
      }
    return kotu;
  });
  assert.deepEqual(h, []);
  assert.equal(await p.locator('.harita-bina[data-bina]').count(), SIRA.length);
  assert.equal(await p.locator('.harita-bina[data-kose]').count(), 3);
  // süs köşeye dokununca bir şey açılmaz, yalnız kıpırdar
  await p.click('[data-kose=meydan]', { force: true });
  await p.waitForSelector('[data-kose=meydan].salla');
  assert.ok(await p.$('[data-test=harita]'));
  // binanın kendisine dokununca da durak açılır
  await p.click('[data-bina=iftar] img', { force: true });
  await p.waitForSelector('[data-test=harita]', { state: 'detached' });
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

// 23 Aralık 2026: bulutta yazı tipi geniş olunca soru uzadı, panel bulunacak eşyanın üstüne gelip dokunmayı engelledi.
test('bulmaca: soru yazısı uzasa da eşyalar konuşma panelinin üstünde kalır, hepsine dokunulur', async () => {
  for (const [id, an] of [['firin', 3], ['bahce', 2], ['gar', 1]]) {
    const p = await ac(bos({ bitti: SIRA.slice(0, SIRA.indexOf(id)), ilerleme: { [id]: { asama: 'ic', an } } }));
    await p.addStyleTag({ content: '.altyazi{font-size:1.45rem!important}' });
    await haritayaGit(p);
    await p.click(`[data-durak=${id}]`, { force: true });
    await p.waitForSelector('[data-test=bul-esya]');
    await p.waitForFunction(() => {
      const t = document.querySelector('.ic-panel').getBoundingClientRect().top;
      return document.querySelector('.ic-panel .altyazi') && [...document.querySelectorAll('[data-test=bul-esya]')].every((e) => e.getBoundingClientRect().bottom <= t);
    });
    for (const b of await p.$$('[data-test=bul-esya]')) await b.click({ timeout: 5000 });
    await p.waitForSelector('[data-test=edep]');
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});

// 23 Aralık 2026 (kullanıcı): yakınlaşıp uzaklaşma, mahallenin bütününü görme.
const zum = (p) => p.$eval('[data-test=alan]', (e) => (e.style.transform ? null : +e.dataset.z));
const zumBekle = (p, kosul) => p.waitForFunction(`(() => { const e = document.querySelector('[data-test=alan]'); const z = +e.dataset.z; return !e.style.transform && !e.classList.contains('oynuyor') && (${kosul}); })()`);
const kutusu = (p, s) => p.$eval(s, (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width }; });

test('yakınlaşma düğmeleri: en uzakta bütün duraklar ekranda ve dokunulur; yakınlaşınca Meryem ekranda kalır', async () => {
  const p = await ac(bos({ bitti: SIRA.slice(0, 6) }));
  await haritayaGit(p);
  assert.equal(await zum(p), 1);
  await p.click('[data-test=uzak]');
  await zumBekle(p, 'z < 0.7 && z > 0.5');
  await p.click('[data-test=uzak]');
  await zumBekle(p, 'z < 0.4');
  assert.ok(await p.$('[data-test=uzak]:disabled'), 'en uzakta düğme kapanır');
  const o = await p.$eval('[data-test=kaydir]', (k) => [k.scrollWidth - k.clientWidth, k.scrollHeight - k.clientHeight]);
  assert.ok(o[0] <= 1 && o[1] <= 1, 'bütünü sığmalı: ' + o);
  const disari = await p.$$eval('.durak-disk', (l) => l.filter((e) => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight || r.width < 18; }).length);
  assert.equal(disari, 0);
  assert.equal(await p.$('[data-test=ok-sol]'), null);
  assert.equal(await p.$('[data-test=ok-sag]'), null);
  for (const z of ['z === 0.6', 'z === 1', 'z === 1.5', 'z === 2']) {
    await p.click('[data-test=yakin]');
    await zumBekle(p, z);
    const m = await kutusu(p, '[data-durak=bayram]');
    assert.ok(m.x > 0 && m.x < 393 && m.y > 60 && m.y < 873, z + ' Meryem ekranda: ' + JSON.stringify(m));
  }
  assert.ok(await p.$('[data-test=yakin]:disabled'));
  // uzaktan da durağa girilir
  for (let i = 0; i < 4; i++) {
    const once = await zum(p);
    await p.click('[data-test=uzak]');
    await zumBekle(p, 'z < ' + (once - 0.05));
  }
  await p.click('[data-durak=bayram]', { force: true });
  await p.waitForSelector('[data-test=harita]', { state: 'detached' });
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

test('iki parmak: açınca yakınlaşır, kapatınca uzaklaşır; parmakların arasındaki yer kaymaz, durak açılmaz', async () => {
  const p = await ac(bos({ bitti: SIRA.slice(0, 6) }));
  await haritayaGit(p);
  const c = await p.context().newCDPSession(p);
  const dokunus = (type, l) => c.send('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) });
  const cimdik = async (bas, son, mx, my) => {
    await dokunus('touchStart', [[mx, my - bas]]);
    await dokunus('touchStart', [[mx, my - bas], [mx, my + bas]]);
    for (let i = 1; i <= 8; i++) {
      const d = bas + ((son - bas) * i) / 8;
      await dokunus('touchMove', [[mx, my - d], [mx, my + d]]);
    }
    await dokunus('touchEnd', [[mx, my + son]]);
    await dokunus('touchEnd', []);
  };
  const a = await kutusu(p, '[data-bina=carsi]');
  await cimdik(60, 100, a.x, a.y);
  await zumBekle(p, 'z > 1.5 && z < 1.8');
  const b = await kutusu(p, '[data-bina=carsi]');
  assert.ok(Math.abs(a.x - b.x) < 6 && Math.abs(a.y - b.y) < 6, 'parmakların altındaki bina kaymamalı: ' + JSON.stringify([a, b]));
  assert.ok(b.w / a.w > 1.5);
  await cimdik(200, 40, 196, 450);
  await zumBekle(p, 'z < 0.4');
  assert.ok(await p.$('[data-test=harita]'), 'iki parmak durağı açmamalı');
  // sayfanın kendisi büyümez
  assert.equal(await p.evaluate(() => visualViewport.scale), 1);
  assert.deepEqual(p.errors, []);
  await p.context().close();
});
