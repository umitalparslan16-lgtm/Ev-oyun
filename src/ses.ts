// Müzik ve ses efektleri (Web Audio). Bütün sesler oyun açılır açılmaz indirilip çözülür; çalınca hemen başlar.
// (Önceden müzik ilk dokunuşta yüklenmeye başlıyordu, telefonda 3-5 sn gecikiyordu; 16 Aralık 2026.)
// Tarayıcı dokunulmadan ses çaldırmayabilir: o zaman müzik ilk dokunuşta başlar. Ana ekrana eklenmiş uygulamada
// Chrome izin veriyorsa açılır açılmaz başlar.
const MUZIK_SES = 0.32;
const EFEKT = { pof: 0.8, tik: 0.7, alkis: 0.75, miyav: 0.7, cik: 0.6, trampet: 0.85, fanfar: 0.75, flas: 0.9 } as const;
export type Efekt = keyof typeof EFEKT;

/** Testler hangi sesin çaldığını görebilsin */
declare global {
  interface Window {
    __sesler?: string[];
    webkitAudioContext?: typeof AudioContext;
  }
}
const kaydet = (ad: string) => (window.__sesler ||= []).push(ad);

let muzikAcik = true;
let sesAcik = true;
let ctx: AudioContext | null = null;
let muzikKazanc: GainNode | null = null;
let muzikKaynak: AudioBufferSourceNode | null = null;
const tampon: Partial<Record<string, AudioBuffer>> = {};
const yukleniyor: Record<string, Promise<AudioBuffer | null>> = {};

function baglam(): AudioContext | null {
  if (ctx) return ctx;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  ctx = new C();
  muzikKazanc = ctx.createGain();
  muzikKazanc.gain.value = MUZIK_SES;
  muzikKazanc.connect(ctx.destination);
  // izin gelir gelmez (ya da sekme öne gelince) müzik kendiliğinden başlasın
  ctx.addEventListener('statechange', () => muzikBak());
  return ctx;
}

function yukle(ad: string): Promise<AudioBuffer | null> {
  if (tampon[ad]) return Promise.resolve(tampon[ad]!);
  const c = baglam();
  if (!c) return Promise.resolve(null);
  return (yukleniyor[ad] ||= fetch(`./ses/${ad}.mp3`)
    .then((r) => r.arrayBuffer())
    .then((b) => new Promise<AudioBuffer>((ok, hata) => c.decodeAudioData(b, ok, hata)))
    .then((t) => (tampon[ad] = t))
    .catch(() => null));
}

/** Oyun açılınca: sesleri indir, çöz; izin varsa müziği hemen başlat */
export function hazirla() {
  const c = baglam();
  if (!c) return;
  // efektler önce (küçük), sonra müzik
  Promise.all((Object.keys(EFEKT) as Efekt[]).map(yukle)).then(() => yukle('muzik').then(muzikBak));
  c.resume().catch(() => {});
}

function muzikBak() {
  if (!ctx || !muzikKazanc) return;
  const calmali = muzikAcik && !document.hidden;
  if (!calmali) {
    if (muzikKaynak) {
      muzikKaynak.stop();
      muzikKaynak = null;
    }
    return;
  }
  if (muzikKaynak || ctx.state !== 'running' || !tampon.muzik) return;
  const k = ctx.createBufferSource();
  k.buffer = tampon.muzik;
  k.loop = true;
  k.playbackRate.value = hiz;
  k.connect(muzikKazanc);
  // girişte hafifçe yüksel
  muzikKazanc.gain.setValueAtTime(0.001, ctx.currentTime);
  muzikKazanc.gain.exponentialRampToValueAtTime(MUZIK_SES, ctx.currentTime + 0.6);
  k.start();
  muzikKaynak = k;
  kaydet('muzik');
}

let hiz = 1;
/** Yarışmada müzik biraz daha hareketli (1 = olağan hız) */
export function muzikHiz(h: number) {
  hiz = h;
  if (muzikKaynak) muzikKaynak.playbackRate.value = h;
}

export function ayarla(m: boolean, s: boolean) {
  muzikAcik = m;
  sesAcik = s;
  if (m) baglam()?.resume().catch(() => {});
  muzikBak();
}

document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) {
    muzikBak();
    ctx.suspend().catch(() => {});
  } else ctx.resume().then(muzikBak, () => {});
});

/** Her dokunuşta: tarayıcı sesi bekletiyorsa şimdi aç (ilk dokunuş müziği başlatır) */
export function ilkDokunus() {
  const c = baglam();
  if (!c) return;
  if (c.state !== 'running') c.resume().then(muzikBak, () => {});
  else muzikBak();
}

export function efekt(ad: Efekt) {
  if (!sesAcik) return;
  const c = baglam();
  const t = tampon[ad];
  if (!c || !t) {
    yukle(ad);
    return;
  }
  kaydet(ad);
  if (c.state !== 'running') c.resume().catch(() => {});
  const k = c.createBufferSource();
  k.buffer = t;
  const g = c.createGain();
  g.gain.value = EFEKT[ad];
  k.connect(g).connect(c.destination);
  k.start();
}

// ---------------- Konuşma (anne, nine, öğretmen, hoca hanım) ----------------
// public/konusma/<id>.mp3. Konuşurken müzik kısılır. Yeni konuşma eskisini susturur.
// Testlerde window.__konusmaYok: ses çalınmaz, hemen biter (yalnız kaydedilir).
const KISIK = 0.1;
let konusan: { kaynak: AudioBufferSourceNode; bitir: () => void } | null = null;

declare global {
  interface Window {
    __konusmaYok?: boolean;
  }
}

/** Konuşma seslerini önceden indir (durağa girerken) */
export function konusmaHazirla(idler: string[]) {
  if (window.__konusmaYok) return;
  for (const id of idler) yukleYol('k:' + id, `./konusma/${id}.mp3`);
}

function yukleYol(ad: string, yol: string): Promise<AudioBuffer | null> {
  if (tampon[ad]) return Promise.resolve(tampon[ad]!);
  const c = baglam();
  if (!c) return Promise.resolve(null);
  return (yukleniyor[ad] ||= fetch(yol)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((b) => new Promise<AudioBuffer>((ok, hata) => c.decodeAudioData(b, ok, hata)))
    .then((t) => (tampon[ad] = t))
    .catch(() => {
      delete yukleniyor[ad];
      return null;
    }));
}

function muzikSes(hedef: number) {
  if (!ctx || !muzikKazanc) return;
  const g = muzikKazanc.gain;
  g.cancelScheduledValues(ctx.currentTime);
  g.setValueAtTime(Math.max(0.001, g.value), ctx.currentTime);
  g.linearRampToValueAtTime(hedef, ctx.currentTime + 0.35);
}

/** Konuşmayı sustur (ekrandan çıkarken, yeni konuşmadan önce) */
export function sus() {
  if (!konusan) return;
  const k = konusan;
  konusan = null;
  try {
    k.kaynak.onended = null;
    k.kaynak.stop();
  } catch {
    /* zaten bitmiş */
  }
  k.bitir();
}

/** Bir cümleyi söyle; bitince (ya da susturulunca, ses kapalıysa hemen) çözülür */
export function konus(id: string): Promise<void> {
  sus();
  kaydet('k:' + id);
  if (window.__konusmaYok || !sesAcik) return Promise.resolve();
  const c = baglam();
  if (!c) return Promise.resolve();
  if (c.state !== 'running') c.resume().catch(() => {});
  return new Promise<void>((coz) => {
    let bitti = false;
    const bitir = () => {
      if (bitti) return;
      bitti = true;
      muzikSes(MUZIK_SES);
      coz();
    };
    const gecerli = { kaynak: null as unknown as AudioBufferSourceNode, bitir };
    yukleYol('k:' + id, `./konusma/${id}.mp3`).then((t) => {
      if (bitti) return;
      if (!t || (konusan && konusan !== gecerli) || (!konusan && gecerli.kaynak)) return bitir();
      const k = c.createBufferSource();
      k.buffer = t;
      const g = c.createGain();
      g.gain.value = 1;
      k.connect(g).connect(c.destination);
      k.onended = () => {
        if (konusan === gecerli) konusan = null;
        bitir();
      };
      gecerli.kaynak = k;
      konusan = gecerli;
      muzikSes(KISIK);
      k.start();
    });
    // indirme sürerken yeni bir konuşma gelirse bu iptal olsun
    konusan = gecerli;
  });
}
