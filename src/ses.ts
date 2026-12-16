// Müzik ve ses efektleri. Ayarlar (müzik / sesler açık-kapalı) durumda saklanır.
// Tarayıcı, dokunulmadan ses çaldırmaz: müzik ilk dokunuşta başlar.
const muzikSes = 0.32;
let muzik: HTMLAudioElement | null = null;
let muzikAcik = true;
let sesAcik = true;
let dokunuldu = false;

const EFEKT = { pof: 0.8, tik: 0.7, alkis: 0.75 } as const;
export type Efekt = keyof typeof EFEKT;
const havuz: Partial<Record<Efekt, HTMLAudioElement[]>> = {};

/** Testler hangi sesin çaldığını görebilsin */
declare global {
  interface Window {
    __sesler?: string[];
  }
}

function kaydet(ad: string) {
  (window.__sesler ||= []).push(ad);
}

export function ayarla(m: boolean, s: boolean) {
  muzikAcik = m;
  sesAcik = s;
  if (!muzikAcik) muzik?.pause();
  else if (dokunuldu) muzikBaslat();
}

function muzikBaslat() {
  if (!muzikAcik) return;
  if (!muzik) {
    muzik = new Audio('./ses/muzik.mp3');
    muzik.loop = true;
    muzik.volume = muzikSes;
  }
  if (muzik.paused) {
    kaydet('muzik');
    muzik.play().catch(() => {});
  }
}

/** Uygulama arka plana gidince müzik sussun (telefon kilitlenince çalmaya devam etmesin) */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) muzik?.pause();
  else if (dokunuldu) muzikBaslat();
});

export function ilkDokunus() {
  if (dokunuldu) return;
  dokunuldu = true;
  muzikBaslat();
}

export function efekt(ad: Efekt) {
  if (!sesAcik) return;
  kaydet(ad);
  const l = (havuz[ad] ||= []);
  let a = l.find((x) => x.paused || x.ended);
  if (!a) {
    if (l.length >= 4) return;
    a = new Audio(`./ses/${ad}.mp3`);
    a.volume = EFEKT[ad];
    l.push(a);
  }
  a.currentTime = 0;
  a.play().catch(() => {});
}
