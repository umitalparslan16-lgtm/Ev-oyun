// Testlerin ortak yardımcıları: derlenmiş oyunu (dist/ ya da SITE_DIR) küçük bir sunucuyla açar, Chromium'u
// telefon boyutunda (Redmi 12 Plus'a yakın) başlatır. Bu dosyalar oyuna girmez.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const SITE = path.resolve(process.env.SITE_DIR || path.join(__dirname, '..', 'dist'));
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function serve(degistir) {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(SITE, rel === '/' ? 'index.html' : rel);
    if (!file.startsWith(SITE)) file = path.join(SITE, 'index.html');
    fs.readFile(file, (err, buf) => {
      if (err) {
        res.writeHead(404);
        return res.end();
      }
      if (degistir[rel]) buf = degistir[rel](buf);
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(buf);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}/`, server })));
}

async function setup() {
  if (!fs.existsSync(path.join(SITE, 'index.html'))) throw new Error(`Derlenmiş oyun yok: ${SITE} (önce npm run build)`);
  const degistir = {};
  const { url, server } = await serve(degistir);
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  return {
    url,
    browser,
    degistir,
    async close() {
      await browser.close();
      server.close();
    },
  };
}

/** Oyunu açar. durum verilirse localStorage'a yazılıp sayfa yenilenir. */
/** karisik: seçenekler oyundaki gibi karışık gelsin (varsayılan kapalı: testler sırayı bilsin) */
async function openApp(env, { durum, sw = false, init, olcek = 1, karisik = false } = {}) {
  const ctx = await env.browser.newContext({
    viewport: { width: 393, height: 873 },
    deviceScaleFactor: olcek,
    isMobile: true,
    hasTouch: true,
    serviceWorkers: sw ? 'allow' : 'block',
  });
  if (!karisik) await ctx.addInitScript(() => (window.__karistirma = false));
  if (init) await ctx.addInitScript(init);
  // Durum oyun açılmadan önce yazılır (açıldıktan sonra yazmak oyunun kendi ilk kaydıyla yarışıyordu; 16 Aralık 2026
  // yalnız GitHub'da kırıldı). Yalnız ilk açılışta: testin içindeki yenilemelerde oyunun kaydettiği durum kalır.
  if (durum)
    await ctx.addInitScript((d) => {
      if (!sessionStorage.getItem('__durum')) {
        localStorage.setItem('hanim-v1', JSON.stringify(d));
        sessionStorage.setItem('__durum', '1');
      }
    }, durum);
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource|net::ERR_|NotSupportedError|play\(\)/.test(m.text())) page.errors.push(m.text());
  });
  await page.goto(env.url);
  return page;
}

/** Durum, oyun bir kare çizip sakladıktan sonra okunur (saklama çizimden hemen sonra olur) */
const getDurum = (page) =>
  page.evaluate(async () => {
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60)));
    return JSON.parse(localStorage.getItem('hanim-v1'));
  });

/** Meryem'in üstünde görünen katmanların kimlikleri (göz kırpma hariç) */
const katmanlar = (page, kap = '.meryem') =>
  page.$$eval(`${kap} .katman:not(.kirp)`, (l) => l.map((x) => x.dataset.id));

module.exports = { setup, openApp, getDurum, katmanlar, SITE };
