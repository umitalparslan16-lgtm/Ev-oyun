// Mahalle haritası (17 Aralık 2026): aşağıdan yukarı kıvrılan yol, yolda numaralı duraklar, yanlarında binalar.
// Açık durak sarı ve numaralı, biten durak yeşil ve tikli, kilitli durak gri ve kilitli. Meryem'in yüzü şimdiki durakta.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { DURAKLAR, acikDurak, type Durak } from './duraklar';
import { efekt, konus, sus } from './ses';
import { Altyazi } from './Durak';

const SATIR = 236; // iki durak arası (px)
const UST = 150;
const ALT = 190;

type Props = { bitti: string[]; ilerleme: Record<string, unknown>; ilkKez: boolean; gordu: () => void; sec: (id: string) => void; git: (e: 'giris' | 'defter') => void };

export function Harita({ bitti, ilerleme, ilkKez, gordu, sec, git }: Props) {
  const H = UST + (DURAKLAR.length - 1) * SATIR + ALT;
  const yer = (i: number) => ({ x: DURAKLAR[i].x, y: H - ALT - i * SATIR + 40 });
  const kaydir = useRef<HTMLDivElement>(null);
  const [soz, setSoz] = useState<string | null>(null);
  const [salla, setSalla] = useState<string | null>(null);
  // şimdiki durak: açık ve bitmemiş ilk durak; hepsi bittiyse son biten
  const simdi = useMemo(() => {
    const i = DURAKLAR.findIndex((d, j) => acikDurak(j, bitti) && !bitti.includes(d.id));
    if (i >= 0) return i;
    const k = DURAKLAR.findIndex((d) => !bitti.includes(d.id));
    return k < 0 ? DURAKLAR.length - 1 : Math.max(0, k - 1);
  }, [bitti]);

  useEffect(() => {
    const k = kaydir.current;
    if (k) k.scrollTop = yer(simdi).y - k.clientHeight * 0.6;
    if (ilkKez) {
      gordu();
      setSoz('g_harita');
      konus('g_harita').catch(() => {});
    }
    return () => sus();
  }, []);

  const dokun = (d: Durak, i: number) => {
    if (acikDurak(i, bitti)) {
      efekt('pof');
      sec(d.id);
      return;
    }
    efekt('tik');
    setSalla(d.id);
    window.setTimeout(() => setSalla(null), 600);
    const s = !d.hazir && (i === 0 || bitti.includes(DURAKLAR[i - 1].id)) ? 'g_yakinda' : 'g_kilit';
    setSoz(s);
    konus(s);
  };

  // yol: duraklardan geçen yumuşak eğri (viewBox: x 0-100, y px)
  const yol = useMemo(() => {
    const n = DURAKLAR.length;
    let d = `M ${yer(0).x} ${H}`;
    let p = { x: yer(0).x, y: H };
    for (let i = 0; i < n; i++) {
      const q = yer(i);
      d += ` C ${p.x} ${p.y - SATIR / 2}, ${q.x} ${q.y + SATIR / 2}, ${q.x} ${q.y}`;
      p = q;
    }
    d += ` C ${p.x} ${p.y - SATIR / 2}, 50 ${40 + SATIR / 3}, 50 0`;
    return d;
  }, []);

  // süs: ağaç, çiçek, çalı (sabit yerler, telefona yük değil)
  const susler = useMemo(() => {
    const l: { e: string; x: number; y: number; s: number }[] = [];
    let t = 7;
    const r = () => ((t = (t * 9301 + 49297) % 233280) / 233280);
    const E = ['🌳', '🌷', '🌼', '🌲', '🌸', '🌳', '🌻', '🍀'];
    for (let y = 30; y < H - 20; y += 46) {
      l.push({ e: E[Math.floor(r() * E.length)], x: r() < 0.5 ? 2 + r() * 8 : 88 + r() * 8, y, s: 0.8 + r() * 0.7 });
    }
    return l;
  }, []);

  return (
    <div class="harita" data-test="harita">
      <div class="harita-ust">
        <button class="geri" aria-label="Ana sayfa" onClick={() => (efekt('tik'), git('giris'))}>
          🏠
        </button>
        <h2>Mahallemiz</h2>
        <button class="defter-dugme" data-test="defter" aria-label="Edep Defteri" onClick={() => (efekt('tik'), git('defter'))}>
          📖
        </button>
      </div>
      <div class="harita-kaydir" ref={kaydir}>
        <div class="harita-ic" style={{ height: `${H}px` }}>
          <svg class="harita-yol" viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={yol} class="yol-kenar" vector-effect="non-scaling-stroke" />
            <path d={yol} class="yol-ic" vector-effect="non-scaling-stroke" />
            <path d={yol} class="yol-cizgi" vector-effect="non-scaling-stroke" />
          </svg>
          {susler.map((s, i) => (
            <span key={i} class="harita-sus" style={{ left: `${s.x}%`, top: `${s.y}px`, fontSize: `${s.s * 1.6}rem` }} aria-hidden="true">
              {s.e}
            </span>
          ))}
          {DURAKLAR.map((d, i) => {
            const { x, y } = yer(i);
            const acik = acikDurak(i, bitti);
            const tamam = bitti.includes(d.id);
            const sol = x < 50;
            return (
              <div key={d.id}>
                <button
                  class={'harita-bina' + (acik ? '' : ' kilitli') + (salla === d.id ? ' salla' : '')}
                  style={{ left: `${sol ? 70 : 30}%`, top: `${y}px` }}
                  aria-label={d.ad}
                  data-bina={d.id}
                  onClick={() => dokun(d, i)}
                >
                  <img src={`./harita/${d.id}.webp`} alt="" loading={Math.abs(i - simdi) > 2 ? 'lazy' : undefined} draggable={false} />
                  <span class="bina-ad">{d.ad}</span>
                </button>
                <button
                  class={'durak-disk' + (tamam ? ' tamam' : acik ? ' acik' : ' kilitli') + (salla === d.id ? ' salla' : '') + (ilerleme[d.id] && !tamam ? ' yarim' : '')}
                  style={{ left: `${x}%`, top: `${y}px` }}
                  data-durak={d.id}
                  aria-label={`${i + 1}. durak: ${d.ad}`}
                  onClick={() => dokun(d, i)}
                >
                  {tamam ? '✓' : acik ? i + 1 : '🔒'}
                </button>
                {i === simdi && (
                  <div class="harita-pin" style={{ left: `${x}%`, top: `${y}px` }} data-test="pin" aria-hidden="true">
                    <img src="./harita/yuz.webp" alt="" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {soz && (
        <div class="harita-altyazi">
          <Altyazi id={soz} />
        </div>
      )}
    </div>
  );
}
