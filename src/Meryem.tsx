// Meryem (ve yarışmada Fıstık, `kim`): kalıbın üstüne üst üste konmuş resim katmanları. Canlılık CSS ile (nefes, hafif salınma, göz kırpma,
// yeni giyilen parçada "pof" parıltısı). WebGL yok; telefonu yormaz.
import { useEffect, useState } from 'preact/hooks';
import { katmanlar, resim, YER, type Kim, type Kiyafet } from './katalog';

export type Pof = { anahtar: number; id: string };

const yuzde = (n: number) => `${(n * 100).toFixed(3)}%`;

function Katman({ id, z, yeni }: { id: string; z: number; yeni?: boolean }) {
  const y = YER[id];
  if (!y) return null;
  return (
    <img
      class={'katman' + (yeni ? ' yeni' : '')}
      data-id={id}
      src={resim(id)}
      alt=""
      draggable={false}
      style={{ left: yuzde(y.x), top: yuzde(y.y), width: yuzde(y.w), height: yuzde(y.h), zIndex: Math.round(z * 10) /* z kesirli olabilir (kolye 7.5) */ }}
    />
  );
}

/** Parıltı patlaması: eşyanın ortasından dağılan küçük yıldızlar */
function Patlama({ id }: { id: string }) {
  const y = YER[id];
  if (!y) return null;
  const n = 12;
  return (
    <div class="patlama" style={{ left: yuzde(y.x + y.w / 2), top: yuzde(y.y + y.h / 2) }}>
      <span class="halka" />
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
        const r = 60 + Math.random() * 70;
        return (
          <span
            key={i}
            class={'kivilcim' + (i % 3 === 0 ? ' kalp' : '')}
            style={{ '--dx': `${Math.cos(a) * r}px`, '--dy': `${Math.sin(a) * r}px`, animationDelay: `${Math.random() * 80}ms` }}
          >
            {i % 3 === 0 ? '✦' : '✧'}
          </span>
        );
      })}
    </div>
  );
}

/** Fıstık'ın komik süsleri: emoji, kalıbın yüzdesiyle yerleşir (x, y orta nokta; boy genişliğin yüzdesi) */
export const KOMIK: Record<string, { e: string; x: number; y: number; boy: number; don: number }> = {
  ordek: { e: '🦆', x: 50, y: 4, boy: 17, don: 0 },
  corap: { e: '🧦', x: 24, y: 53.5, boy: 13, don: 150 },
  caydanlik: { e: '🫖', x: 78, y: 57.5, boy: 18, don: 0 },
  muz: { e: '🍌', x: 61, y: 13, boy: 14, don: -20 },
  supurge: { e: '🧹', x: 21, y: 50, boy: 32, don: 10 },
};

type Props = { kiyafet: Kiyafet; pof?: Pof[]; yeniId?: string; sinif?: string; kim?: Kim; yuz?: 'sevinc' | 'mahcup'; ek?: string[] };

export function Meryem({ kiyafet, pof, yeniId, sinif = '', kim = 'meryem', yuz, ek }: Props) {
  const [kirp, setKirp] = useState(false);
  // 2-5 sn'de bir göz kırpar (bazen iki kez)
  useEffect(() => {
    let t: number;
    const sira = () => {
      t = window.setTimeout(() => {
        setKirp(true);
        window.setTimeout(() => setKirp(false), 130);
        if (Math.random() < 0.25) {
          window.setTimeout(() => setKirp(true), 260);
          window.setTimeout(() => setKirp(false), 390);
        }
        sira();
      }, 2000 + Math.random() * 3000);
    };
    sira();
    return () => clearTimeout(t);
  }, []);

  const l = katmanlar(kiyafet, kim);
  const kirpId = kim === 'fistik' ? 'f-kirp' : 'goz-kirp';
  const kirpY = YER[kirpId];
  // Fıstık hep güler (mahcup: kapalı gülümseme), Meryem hafif gülümser (sevinç: ağzı açık güler)
  const agiz = kim === 'fistik' ? (yuz === 'mahcup' ? 'f-mahcup' : null) : yuz === 'sevinc' ? 'm-sevinc' : null;
  return (
    <div class={'meryem ' + sinif} data-kim={kim}>
      <div class="nefes">
        {l.map((k) => (
          <Katman key={k.id} id={k.id} z={k.z} yeni={k.id === yeniId} />
        ))}
        {agiz && <Katman id={agiz} z={7.9} />}
        {ek?.map((e) => {
          const k = KOMIK[e];
          return (
            k && (
              <svg key={e} class="komik" data-komik={e} viewBox="0 0 100 100" aria-hidden="true"
                style={{ left: `${k.x - k.boy / 2}%`, top: `${k.y - (k.boy / 2) * (2 / 3)}%`, width: `${k.boy}%` }}>
                <text x="50" y="50" font-size="82" text-anchor="middle" dominant-baseline="central" transform={`rotate(${k.don} 50 50)`}>
                  {k.e}
                </text>
              </svg>
            )
          );
        })}
        {kirpY && (
          <img
            class="katman kirp"
            src={resim(kirpId)}
            alt=""
            draggable={false}
            style={{
              left: yuzde(kirpY.x),
              top: yuzde(kirpY.y),
              width: yuzde(kirpY.w),
              height: yuzde(kirpY.h),
              zIndex: 80, // başörtüsünün (yüzü de içinde) üstünde; yalnız göz bölgesi (katmanlar z × 10)
              opacity: kirp ? 1 : 0,
            }}
          />
        )}
      </div>
      {pof?.map((p) => <Patlama key={p.anahtar} id={p.id} />)}
    </div>
  );
}
