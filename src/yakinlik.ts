// Haritada yakınlaşma/uzaklaşma (23 Aralık 2026, kullanıcı: "mahalleyi geniş görebilelim").
// Parmakla açıp kapatırken ve düğmeyle geçişte yalnız `transform` oynar (telefon yeniden yerleşim yapmaz); hareket bitince
// yeni boy yerleşime yazılır, kaydırma aynı noktada kalır. z = 1: mahalle ekranın boyunda; en uzakta bütünü ekrana sığar.
import type { RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { BOY, EN } from './mahalle';

const ORAN = EN / BOY;
const EN_YAKIN = 2;
/** Bundan uzakta durak adları okunmaz, gizlenir */
const ADSIZ = 0.62;
/** Düğme, iğne ve adlar haritayla birebir küçülmez: uzakta da görünür ve dokunulur kalırlar */
const isaret = (z: number) => (z < 1 ? Math.pow(z, 0.6) : Math.sqrt(z));

type Nokta = { u: number; v: number };

export function useYakinlik(kaydir: RefObject<HTMLDivElement>, alan: RefObject<HTMLDivElement>, degisti: () => void) {
  const z = useRef(1);
  const sinir = useRef({ enUzak: 0.3, boy: 0 });
  const zaman = useRef(0);
  const [uc, setUc] = useState({ yakin: false, uzak: false });

  /** Haritanın şu anki hâli (yerleşimdeki boyu ve ekrandaki yeri; kenar boşluğu dahil) */
  const hal = () => {
    const k = kaydir.current!;
    const h = sinir.current.boy * z.current;
    const bos = Math.max(0, (k.clientHeight - h) / 2);
    return { k, h, w: h * ORAN, bos, sol: -k.scrollLeft, ust: bos - k.scrollTop };
  };
  /** Ekrandaki noktanın haritadaki yeri (0-1) */
  const nerede = (x: number, y: number): Nokta => {
    const o = hal();
    return { u: (x - o.sol) / o.w, v: (y - o.ust) / o.h };
  };
  /** n noktası ekranda (x, y)'ye gelsin: yeni boyda haritanın yeri; harita ekrandan kopmaz */
  const hedef = (yeni: number, n: Nokta, x: number, y: number) => {
    const k = kaydir.current!;
    const h = sinir.current.boy * yeni;
    const w = h * ORAN;
    const sol = Math.min(0, Math.max(k.clientWidth - w, x - n.u * w));
    const ust = h <= k.clientHeight ? (k.clientHeight - h) / 2 : Math.min(0, Math.max(k.clientHeight - h, y - n.v * h));
    return { sol, ust };
  };
  const kis = (v: number) => Math.min(EN_YAKIN, Math.max(sinir.current.enUzak, v));

  const yaz = (yeni: number) => {
    const a = alan.current!;
    z.current = yeni;
    a.classList.remove('oynuyor', 'yumusak');
    a.style.transform = '';
    a.style.setProperty('--h', `${sinir.current.boy * yeni}px`);
    a.style.setProperty('--o', isaret(yeni).toFixed(3));
    a.classList.toggle('adsiz', yeni < ADSIZ);
    a.dataset.z = yeni.toFixed(2);
    const e = { yakin: yeni >= EN_YAKIN - 0.01, uzak: yeni <= sinir.current.enUzak + 0.01 };
    setUc((o) => (o.yakin === e.yakin && o.uzak === e.uzak ? o : e));
  };
  const oynat = (yeni: number, t: { sol: number; ust: number }) => {
    const a = alan.current!;
    const o = hal();
    const s = yeni / z.current;
    a.style.transform = `translate(${t.sol - o.sol}px, ${t.ust + o.k.scrollTop - s * o.bos}px) scale(${s})`;
    a.style.setProperty('--o', (isaret(yeni) / s).toFixed(3));
    a.classList.toggle('adsiz', yeni < ADSIZ);
  };
  const bitir = (yeni: number, t: { sol: number; ust: number }) => {
    const k = kaydir.current;
    if (!k || !alan.current) return;
    yaz(yeni);
    k.scrollTo({ left: -t.sol, top: Math.max(0, -t.ust), behavior: 'instant' });
    degisti();
  };

  /** Düğme: bir basamak yakına/uzağa. Yakınlaşırken Meryem ekranda kalır. */
  const basamak = (yon: 1 | -1, meryem: Nokta) => {
    if (zaman.current) return;
    const { enUzak } = sinir.current;
    const l = [enUzak, 0.6, 1, 1.5, EN_YAKIN].filter((v) => v >= enUzak);
    const yeni = yon > 0 ? l.find((v) => v > z.current + 0.05) : [...l].reverse().find((v) => v < z.current - 0.05);
    const k = kaydir.current;
    if (!yeni || !k) return;
    // yakınlaşırken Meryem ekrandaysa onun çevresi büyür (ekrandan çıkmasın), değilse ekranın ortası
    const o = hal();
    const mx = o.sol + meryem.u * o.w;
    const my = o.ust + meryem.v * o.h;
    const gorunur = mx > 0 && mx < k.clientWidth && my > 0 && my < k.clientHeight;
    let x = k.clientWidth / 2;
    let y = k.clientHeight / 2;
    let n = nerede(x, y);
    if (yon > 0 && gorunur) {
      n = meryem;
      x = Math.min(k.clientWidth * 0.75, Math.max(k.clientWidth * 0.25, mx));
      y = Math.min(k.clientHeight * 0.7, Math.max(k.clientHeight * 0.3, my));
    }
    const t = hedef(yeni, n, x, y);
    const a = alan.current!;
    a.classList.add('oynuyor', 'yumusak');
    void a.offsetWidth;
    oynat(yeni, t);
    zaman.current = window.setTimeout(() => {
      zaman.current = 0;
      bitir(yeni, t);
    }, 280);
  };

  useEffect(() => {
    const k = kaydir.current!;
    // ekran boyu değişince (döndürme, adres çubuğu) sınırlar yeniden ölçülür
    const olc = () => {
      const boy = Math.max(k.clientHeight, 620, k.clientWidth / ORAN);
      if (boy === sinir.current.boy && k.clientWidth / (boy * ORAN) === sinir.current.enUzak) return;
      sinir.current = { boy, enUzak: Math.min(1, k.clientWidth / (boy * ORAN)) };
      yaz(kis(z.current));
      degisti();
    };
    olc();
    const g = new ResizeObserver(olc);
    g.observe(k);

    // iki parmak
    let ilk: { ara: number; n: Nokta; z: number } | null = null;
    let son: { z: number; t: { sol: number; ust: number } } | null = null;
    let kare = 0;
    const orta = (e: TouchEvent) => {
      const [a, b] = [e.touches[0], e.touches[1]];
      const r = k.getBoundingClientRect();
      return { ara: Math.max(20, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)), x: (a.clientX + b.clientX) / 2 - r.left, y: (a.clientY + b.clientY) / 2 - r.top };
    };
    const basla = (e: TouchEvent) => {
      if (e.touches.length !== 2 || zaman.current) return;
      if (e.cancelable) e.preventDefault();
      const o = orta(e);
      ilk = { ara: o.ara, n: nerede(o.x, o.y), z: z.current };
      son = null;
      alan.current!.classList.add('oynuyor');
    };
    const surdur = (e: TouchEvent) => {
      if (!ilk || e.touches.length < 2) return;
      if (e.cancelable) e.preventDefault();
      const o = orta(e);
      const yeni = kis((ilk.z * o.ara) / ilk.ara);
      son = { z: yeni, t: hedef(yeni, ilk.n, o.x, o.y) };
      if (!kare)
        kare = requestAnimationFrame(() => {
          kare = 0;
          if (son) oynat(son.z, son.t);
        });
    };
    const bit = (e: TouchEvent) => {
      if (!ilk || e.touches.length >= 2) return;
      ilk = null;
      cancelAnimationFrame(kare);
      kare = 0;
      if (son) bitir(son.z, son.t);
      else alan.current!.classList.remove('oynuyor');
      son = null;
    };
    k.addEventListener('touchstart', basla, { passive: false });
    k.addEventListener('touchmove', surdur, { passive: false });
    k.addEventListener('touchend', bit);
    k.addEventListener('touchcancel', bit);
    return () => {
      g.disconnect();
      window.clearTimeout(zaman.current);
      cancelAnimationFrame(kare);
      k.removeEventListener('touchstart', basla);
      k.removeEventListener('touchmove', surdur);
      k.removeEventListener('touchend', bit);
      k.removeEventListener('touchcancel', bit);
    };
  }, []);

  return { basamak, uc };
}
