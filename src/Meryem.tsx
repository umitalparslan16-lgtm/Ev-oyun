// Meryem: kalıbın üstüne üst üste konmuş resim katmanları. Canlılık CSS ile (nefes, hafif salınma, göz kırpma,
// yeni giyilen parçada "pof" parıltısı). WebGL yok; telefonu yormaz.
import { useEffect, useState } from 'preact/hooks';
import { katmanlar, resim, YER, type Kiyafet } from './katalog';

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

export function Meryem({ kiyafet, pof, yeniId, sinif = '' }: { kiyafet: Kiyafet; pof?: Pof[]; yeniId?: string; sinif?: string }) {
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

  const l = katmanlar(kiyafet);
  const kirpY = YER['goz-kirp'];
  return (
    <div class={'meryem ' + sinif}>
      <div class="nefes">
        {l.map((k) => (
          <Katman key={k.id} id={k.id} z={k.z} yeni={k.id === yeniId} />
        ))}
        {kirpY && (
          <img
            class="katman kirp"
            src={resim('goz-kirp')}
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
