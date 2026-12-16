// Giydirme odası: Meryem'in arkasındaki dekor (kemerli pencere, perdeler, çelenk, zemin, halı) ve odadaki iki dost:
// kedi yavrusu ve muhabbet kuşu. Hepsi kodla çizilir (SVG + CSS), resim dosyası yok; hareketler yalnız transform.
// Yeni bir parça giyilince ikisi de sevinir; dokununca kedi miyavlar, kuş cıvıldayıp küçük bir tur atar.
import { useEffect, useRef, useState } from 'preact/hooks';
import { efekt } from './ses';

type Kalp = { anahtar: number; x: number };

/** Kısa bir sınıfı yeniden tetikler (aynı hareket art arda oynayabilsin) */
function useTetik(): [boolean, () => void] {
  const [acik, setAcik] = useState(false);
  const t = useRef<number>();
  const tetikle = () => {
    clearTimeout(t.current);
    setAcik(false);
    requestAnimationFrame(() => setAcik(true));
    t.current = window.setTimeout(() => setAcik(false), 1100);
  };
  useEffect(() => () => clearTimeout(t.current), []);
  return [acik, tetikle];
}

function Kedi({ tepki }: { tepki: number }) {
  const [hop, hopla] = useTetik();
  const [kalpler, setKalpler] = useState<Kalp[]>([]);
  const sayac = useRef(0);
  const kalp = () => {
    const anahtar = ++sayac.current;
    setKalpler((l) => [...l.slice(-4), { anahtar, x: 30 + Math.random() * 40 }]);
    window.setTimeout(() => setKalpler((l) => l.filter((k) => k.anahtar !== anahtar)), 1400);
  };
  const ilk = useRef(true);
  useEffect(() => {
    if (ilk.current) return void (ilk.current = false);
    hopla();
    kalp();
  }, [tepki]);
  const dokun = () => {
    efekt('miyav');
    hopla();
    kalp();
  };
  return (
    <button class={'oda-kedi' + (hop ? ' sevin' : '')} data-test="kedi" aria-label="Kedicik" onClick={dokun}>
      {kalpler.map((k) => (
        <span key={k.anahtar} class="oda-kalp" style={{ left: `${k.x}%` }}>
          💜
        </span>
      ))}
      <svg viewBox="0 0 120 118" aria-hidden="true">
        <g class="kedi-kuyruk">
          <path d="M84 96 C112 96 116 70 104 56 C98 49 92 54 97 60 C104 70 100 86 82 86" fill="#ffe9d2" stroke="#7a5566" stroke-width="2.4" />
          <path d="M103 57 C99 52 95 54 97 60" fill="#f2a65a" />
        </g>
        {/* gövde */}
        <ellipse cx="60" cy="86" rx="31" ry="27" fill="#fff4e8" stroke="#7a5566" stroke-width="2.4" />
        <path d="M40 72 C46 66 52 68 50 76" fill="#f2a65a" opacity="0.85" />
        <ellipse cx="60" cy="92" rx="15" ry="16" fill="#fffaf4" />
        {/* ön patiler */}
        <ellipse cx="48" cy="111" rx="9" ry="6" fill="#fff4e8" stroke="#7a5566" stroke-width="2.2" />
        <ellipse cx="72" cy="111" rx="9" ry="6" fill="#fff4e8" stroke="#7a5566" stroke-width="2.2" />
        {/* tasma ve çan (mor) */}
        <path d="M38 66 Q60 78 82 66" fill="none" stroke="#9b4fd1" stroke-width="5" stroke-linecap="round" />
        <circle cx="60" cy="74" r="4.5" fill="#ffd36b" stroke="#c99a2e" stroke-width="1.5" />
        <g class="kedi-bas">
          {/* kulaklar */}
          <path d="M33 34 L30 6 L54 22 Z" fill="#f2a65a" stroke="#7a5566" stroke-width="2.4" stroke-linejoin="round" />
          <path d="M37 29 L35 13 L48 22 Z" fill="#ffb3c8" />
          <path d="M87 34 L90 6 L66 22 Z" fill="#fff4e8" stroke="#7a5566" stroke-width="2.4" stroke-linejoin="round" />
          <path d="M83 29 L85 13 L72 22 Z" fill="#ffb3c8" />
          {/* baş */}
          <ellipse cx="60" cy="44" rx="34" ry="28" fill="#fff4e8" stroke="#7a5566" stroke-width="2.4" />
          <path d="M30 36 C36 22 50 18 58 19 C50 26 44 30 30 36" fill="#f2a65a" />
          {/* gözler */}
          <g class="kedi-goz">
            <ellipse cx="46" cy="45" rx="7" ry="8.5" fill="#3b2a3a" />
            <ellipse cx="74" cy="45" rx="7" ry="8.5" fill="#3b2a3a" />
            <circle cx="48.5" cy="41.5" r="3" fill="#fff" />
            <circle cx="76.5" cy="41.5" r="3" fill="#fff" />
            <circle cx="44" cy="49" r="1.4" fill="#fff" />
            <circle cx="72" cy="49" r="1.4" fill="#fff" />
          </g>
          {/* yanaklar, burun, ağız, bıyık */}
          <ellipse cx="36" cy="56" rx="6" ry="3.6" fill="#ff9fc0" opacity="0.6" />
          <ellipse cx="84" cy="56" rx="6" ry="3.6" fill="#ff9fc0" opacity="0.6" />
          <path d="M57 53 L63 53 L60 57 Z" fill="#ff7fa6" />
          <path d="M60 57 Q60 61 55 61 M60 57 Q60 61 65 61" fill="none" stroke="#7a5566" stroke-width="1.8" stroke-linecap="round" />
          <path d="M28 52 L41 54 M27 58 L40 57 M92 52 L79 54 M93 58 L80 57" stroke="#b08a9a" stroke-width="1.4" stroke-linecap="round" />
        </g>
      </svg>
    </button>
  );
}

function Kus({ tepki }: { tepki: number }) {
  const [uc, ucur] = useTetik();
  const ilk = useRef(true);
  useEffect(() => {
    if (ilk.current) return void (ilk.current = false);
    ucur();
  }, [tepki]);
  return (
    <button
      class={'oda-kus' + (uc ? ' uc' : '')}
      data-test="kus"
      aria-label="Kuşçuk"
      onClick={() => {
        efekt('cik');
        ucur();
      }}
    >
      <svg viewBox="0 0 64 56" aria-hidden="true">
        <g class="kus-govde">
          <path d="M14 36 L2 46 L8 34 Z" fill="#7d5fd6" stroke="#4b3a6e" stroke-width="1.6" stroke-linejoin="round" />
          <ellipse cx="28" cy="32" rx="17" ry="13" fill="#a78bfa" stroke="#4b3a6e" stroke-width="2" />
          <ellipse cx="32" cy="36" rx="10" ry="8" fill="#f1e9ff" />
          <g class="kus-kanat">
            <path d="M14 28 C20 20 32 22 34 30 C28 34 20 36 14 28 Z" fill="#8b6cf0" stroke="#4b3a6e" stroke-width="1.6" />
          </g>
          <g class="kus-bas">
            <circle cx="42" cy="20" r="11" fill="#a78bfa" stroke="#4b3a6e" stroke-width="2" />
            <path d="M33 12 C36 6 41 6 42 9" fill="none" stroke="#4b3a6e" stroke-width="1.8" stroke-linecap="round" />
            <circle cx="45" cy="18" r="3" fill="#2d2240" />
            <circle cx="46" cy="17" r="1" fill="#fff" />
            <ellipse cx="44" cy="24" rx="3" ry="1.8" fill="#ff9fc0" opacity="0.7" />
            <path d="M52 19 L60 22 L52 25 Z" fill="#ffb347" stroke="#c97a1e" stroke-width="1.2" stroke-linejoin="round" />
          </g>
          <path d="M24 44 L23 50 M32 44 L33 50" stroke="#e08a3c" stroke-width="2" stroke-linecap="round" />
        </g>
      </svg>
    </button>
  );
}

const BAYRAK = ['#ff9fc0', '#c58cf2', '#ffd36b', '#8fd8ff', '#b6f0c2', '#ff9fc0', '#c58cf2', '#ffd36b', '#8fd8ff'];

/** Meryem'in arkasındaki dekor; `tepki` her yeni parça giyilişinde artar */
export function Oda({ tepki }: { tepki: number }) {
  return (
    <>
      <div class="oda-zemin" aria-hidden="true" />
      <div class="oda-kemer" aria-hidden="true">
        <div class="kemer-pencere">
          <span class="bulut b1" />
          <span class="bulut b2" />
          <span class="bulut b3" />
          <span class="kemer-cubuk dikey" />
          <span class="kemer-cubuk yatay" />
        </div>
        <div class="kemer-perde sol" />
        <div class="kemer-perde sag" />
        <svg class="kemer-celenk" viewBox="0 0 300 60" preserveAspectRatio="none">
          <path d="M4 8 Q150 50 296 8" fill="none" stroke="#b98bd6" stroke-width="2" />
          {BAYRAK.map((r, i) => {
            const t = (i + 0.5) / BAYRAK.length;
            const x = 4 + t * 292;
            const y = 8 + 84 * t * (1 - t); // çelengin ipi (eğri) üstünde
            return <path key={i} d={`M${x - 11} ${y - 1} L${x + 11} ${y - 1} L${x} ${y + 20} Z`} fill={r} stroke="#fff" stroke-width="1.5" />;
          })}
        </svg>
      </div>
      <svg class="oda-hali" viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true">
        <ellipse cx="100" cy="25" rx="98" ry="23" fill="#e7b8f2" />
        <ellipse cx="100" cy="25" rx="92" ry="19" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 5" />
        <ellipse cx="100" cy="25" rx="70" ry="13" fill="#f3d4fa" />
        <ellipse cx="100" cy="25" rx="40" ry="7" fill="none" stroke="#d79ae9" stroke-width="2" />
      </svg>
      <div class="oda-kus-yer">
        <Kus tepki={tepki} />
      </div>
      <Kedi tepki={tepki} />
    </>
  );
}
