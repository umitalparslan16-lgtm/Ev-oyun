// Mahalle haritası (23 Aralık 2026'da yeniden yapıldı): boyalı zemin üstünde sokaklı, derli toplu bir mahalle. Ekranın boyunu
// kaplar, sağa sola kaydırılır. Plan ve yerler src/mahalle.ts'te; binalar ve sokak eşyaları ayrı resimler.
// Açık durak sarı ve numaralı, biten durak mor ve tikli, kilitli durak gri ve kilitli. Meryem'in yüzü şimdiki durakta.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { DURAKLAR, acikDurak, type Durak } from './duraklar';
import { BOY, EN, ESYA, KARO, KOSE, arsa, disk, nokta, parcalar, yolCiz } from './mahalle';
import { efekt, konus, sus } from './ses';
import { useYakinlik } from './yakinlik';
import { Altyazi } from './Durak';

type Props = { bitti: string[]; ilerleme: Record<string, unknown>; ilkKez: boolean; gordu: () => void; sec: (id: string) => void; git: (e: 'giris' | 'defter') => void };

const x = (v: number) => `${((v / EN) * 100).toFixed(3)}%`;
const y = (v: number) => `${((v / BOY) * 100).toFixed(3)}%`;
const yer = (p: { x: number; y: number }) => ({ left: x(p.x), top: y(p.y) });
/** Binanın karosu arsaya oturur: karonun ön köşesi arsanın ortasından bu kadar aşağıda */
const ON = KARO / 4 + 12;
const PUS = 'rgba(222, 238, 205,';
const DIS_UST = { backgroundImage: `linear-gradient(to top, ${PUS} 0) 8%, ${PUS} 0.55) 60%, ${PUS} 1) 92%), url(./harita/cevre.webp)` };
const DIS_ALT = { backgroundImage: `linear-gradient(to bottom, ${PUS} 0) 8%, ${PUS} 0.55) 60%, ${PUS} 1) 92%), url(./harita/cevre.webp)` };

export function Harita({ bitti, ilerleme, ilkKez, gordu, sec, git }: Props) {
  const kaydir = useRef<HTMLDivElement>(null);
  const alan = useRef<HTMLDivElement>(null);
  const [soz, setSoz] = useState<string | null>(null);
  const [salla, setSalla] = useState<string | null>(null);
  // kenar okları ve "beni bul": yalnız gerektiğinde görünür
  const [gor, setGor] = useState({ sol: false, sag: false, uzak: false });
  // şimdiki durak: açık ve bitmemiş ilk durak; hepsi bittiyse son biten
  const simdi = useMemo(() => {
    const i = DURAKLAR.findIndex((d, j) => acikDurak(j, bitti) && !bitti.includes(d.id));
    if (i >= 0) return i;
    const k = DURAKLAR.findIndex((d) => !bitti.includes(d.id));
    return k < 0 ? DURAKLAR.length - 1 : Math.max(0, k - 1);
  }, [bitti]);
  const simdiYer = disk(DURAKLAR[simdi].id);

  const ortala = (yumusak: boolean) => {
    const k = kaydir.current;
    if (!k) return;
    const s = { left: (simdiYer.x / EN) * k.scrollWidth - k.clientWidth / 2, top: (simdiYer.y / BOY) * k.scrollHeight - k.clientHeight * 0.55 };
    k.scrollTo({ ...s, behavior: yumusak ? 'smooth' : 'auto' });
  };
  const bak = () => {
    const k = kaydir.current;
    if (!k) return;
    const px = (simdiYer.x / EN) * k.scrollWidth - k.scrollLeft;
    const py = (simdiYer.y / BOY) * k.scrollHeight - k.scrollTop;
    const g = { sol: k.scrollLeft > 24, sag: k.scrollLeft < k.scrollWidth - k.clientWidth - 24, uzak: px < 10 || px > k.clientWidth - 10 || (k.scrollHeight > k.clientHeight + 1 && (py < 10 || py > k.clientHeight - 10)) };
    setGor((o) => (o.sol === g.sol && o.sag === g.sag && o.uzak === g.uzak ? o : g));
  };
  const git1 = (yon: 1 | -1) => {
    efekt('tik');
    const k = kaydir.current;
    k?.scrollBy({ left: yon * k.clientWidth * 0.75, behavior: 'smooth' });
  };

  // harita boyu burada ölçülür; ortalamadan önce çalışmalı (etkiler sırayla)
  const { basamak, uc } = useYakinlik(kaydir, alan, () => bak());

  useEffect(() => {
    ortala(false);
    bak();
    if (ilkKez) {
      gordu();
      setSoz('g_harita');
      konus('g_harita').catch(() => {});
    }
    return () => {
      sus();
    };
  }, []);

  const sars = (id: string) => {
    setSalla(id);
    window.setTimeout(() => setSalla(null), 600);
  };
  const dokun = (d: Durak, i: number) => {
    if (acikDurak(i, bitti)) {
      efekt('pof');
      sec(d.id);
      return;
    }
    efekt('tik');
    sars(d.id);
    const s = !d.hazir && (i === 0 || bitti.includes(DURAKLAR[i - 1].id)) ? 'g_yakinda' : 'g_kilit';
    setSoz(s);
    konus(s);
  };

  const yollar = useMemo(() => DURAKLAR.slice(1).map((d, i) => yolCiz(DURAKLAR[i].id, d.id)), []);
  const gidilen = yollar.slice(0, simdi).join(' ');
  // noktalar: gidilen yolda beyaz çizgi üstünde, kalan yolda sokağın üstünde; aynı sokak parçası bir kez çizilir
  const [noktaG, noktaK] = useMemo(() => {
    const g = new Set<string>();
    const k = new Set<string>();
    DURAKLAR.slice(1).forEach((d, i) => parcalar(DURAKLAR[i].id, d.id).forEach((p) => (i < simdi ? g.add(p) : g.has(p) || k.add(p))));
    return [[...g].join(' '), [...k].join(' ')];
  }, [simdi]);

  return (
    <div class="harita" data-test="harita">
      <div class="harita-ust">
        <button class="geri" aria-label="Ana sayfa" onClick={() => (efekt('tik'), git('giris'))}>
          🏠
        </button>
        <h2>
          Mahallemiz
          <small data-test="sayac">
            {bitti.length} / {DURAKLAR.length} durak
          </small>
        </h2>
        <button class="defter-dugme" data-test="defter" aria-label="Edep Defteri" onClick={() => (efekt('tik'), git('defter'))}>
          📖
        </button>
      </div>
      <div class="harita-pencere">
        <div class="harita-kaydir" ref={kaydir} onScroll={bak} data-test="kaydir">
          <div class="mahalle-alan" ref={alan} data-test="alan">
          {/* uzaktan bakınca mahallenin üstü ve altı: aynı sokaklar ağaçlıklarla, puslanarak devam eder */}
          <div class="mahalle-dis ust" style={DIS_UST} />
          <div class="mahalle-dis alt" style={DIS_ALT} />
          <div class="mahalle">
            <img class="mahalle-zemin" src="./harita/zemin.webp" alt="" draggable={false} />
            <svg class="harita-yol" viewBox={`0 0 ${EN} ${BOY}`} aria-hidden="true">
              {noktaK && <path d={noktaK} class="yol-kalan" />}
              {gidilen && <path d={gidilen} class="yol-kenar" />}
              {gidilen && <path d={gidilen} class="yol-ic" />}
              {noktaG && <path d={noktaG} class="yol-nokta" />}
            </svg>
            {ESYA.map((e, i) => (
              <img key={i} class="harita-esya" src={`./harita/e-${e.e}.webp`} alt="" draggable={false} style={{ ...yer(e), width: x(e.w), zIndex: e.y }} />
            ))}
            {KOSE.map((k) => {
              const p = nokta(k.c, k.r);
              return (
                <button
                  key={k.id}
                  class={'harita-bina kose' + (salla === k.id ? ' salla' : '')}
                  style={{ left: x(p.x), top: y(p.y + ON), width: x(KARO), zIndex: Math.round(p.y) }}
                  aria-label={k.ad}
                  data-kose={k.id}
                  onClick={() => (efekt('cik'), sars(k.id))}
                >
                  <img src={`./harita/${k.id}.webp`} alt="" draggable={false} />
                </button>
              );
            })}
            {DURAKLAR.map((d, i) => {
              const p = arsa(d.id);
              const q = disk(d.id);
              const acik = acikDurak(i, bitti);
              const tamam = bitti.includes(d.id);
              const kilit = acik ? '' : ' kilitli';
              return (
                <div key={d.id} class="durak-yer">
                  <button
                    class={'harita-bina' + kilit + (i === simdi && !tamam ? ' simdi' : '') + (salla === d.id ? ' salla' : '')}
                    style={{ left: x(p.x), top: y(p.y + ON), width: x(KARO), zIndex: Math.round(p.y) }}
                    aria-label={d.ad}
                    data-bina={d.id}
                    onClick={() => dokun(d, i)}
                  >
                    <img src={`./harita/${d.id}.webp`} alt="" draggable={false} />
                  </button>
                  <span class={'bina-ad' + kilit} style={{ left: x(p.x), top: y(p.y + ON - 14) }} aria-hidden="true">
                    {d.ad}
                  </span>
                  <button
                    class={'durak-disk' + (tamam ? ' tamam' : acik ? ' acik' : ' kilitli') + (salla === d.id ? ' salla' : '') + (ilerleme[d.id] && !tamam ? ' yarim' : '')}
                    style={yer(q)}
                    data-durak={d.id}
                    aria-label={`${i + 1}. durak: ${d.ad}`}
                    onClick={() => dokun(d, i)}
                  >
                    {tamam ? '✓' : acik ? i + 1 : '🔒'}
                  </button>
                </div>
              );
            })}
            <div class="harita-pin" style={yer(simdiYer)} data-test="pin" data-durakta={DURAKLAR[simdi].id} aria-hidden="true">
              <img src="./harita/yuz.webp" alt="" />
            </div>
            <Canlilik />
          </div>
          </div>
        </div>
        {gor.sol && (
          <button class="harita-ok sol" aria-label="Sola git" data-test="ok-sol" onClick={() => git1(-1)}>
            ◀
          </button>
        )}
        {gor.sag && (
          <button class="harita-ok sag" aria-label="Sağa git" data-test="ok-sag" onClick={() => git1(1)}>
            ▶
          </button>
        )}
        <div class="harita-zum">
          {([[1, 'Yakınlaş', 'yakin'], [-1, 'Uzaklaş', 'uzak']] as const).map(([yon, ad, t]) => (
            <button key={t} aria-label={ad} data-test={t} disabled={uc[t]} onClick={() => (efekt('tik'), basamak(yon, { u: simdiYer.x / EN, v: simdiYer.y / BOY }))}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={yon > 0 ? 'M12 5v14M5 12h14' : 'M5 12h14'} />
              </svg>
            </button>
          ))}
        </div>
        {gor.uzak && (
          <button class="harita-bul" aria-label="Meryem nerede?" data-test="beni-bul" onClick={() => (efekt('tik'), ortala(true))}>
            <img src="./harita/yuz.webp" alt="" />
          </button>
        )}
        {soz && (
          <div class="harita-altyazi">
            <Altyazi id={soz} />
          </div>
        )}
      </div>
    </div>
  );
}

/** Yukarıdan geçen bulutlar ve kelebekler: yalnız transform oynar (telefona yük değil), dokunmayı engellemez */
function Canlilik() {
  return (
    <div class="canlilik" aria-hidden="true">
      {[0, 1].map((i) => (
        <svg key={i} class={`bulut b${i}`} viewBox="0 0 120 50">
          <path d="M20 44c-11 0-17-7-17-14s6-13 14-13c2-9 11-15 21-15 9 0 16 4 20 11 3-2 7-3 11-3 9 0 16 6 17 14 9 0 15 5 15 11s-6 9-13 9z" fill="#fff" />
        </svg>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <span key={i} class={`kelebek l${i}`}>
          🦋
        </span>
      ))}
    </div>
  );
}
