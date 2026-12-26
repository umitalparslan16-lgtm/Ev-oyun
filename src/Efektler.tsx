// Ortak süs efektleri: arka plan parıltısı ve konfeti (hepsi transform/opacity).
import { useMemo } from 'preact/hooks';

export function Parilti({ n = 14 }: { n?: number }) {
  const l = useMemo(
    () => Array.from({ length: n }, () => ({ x: Math.random() * 100, y: Math.random() * 100, d: Math.random() * 4, s: 0.6 + Math.random() * 0.9 })),
    [n]
  );
  return (
    <div class="parilti" aria-hidden="true">
      {l.map((p, i) => (
        <span key={i} style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${p.d}s`, fontSize: `${p.s}em` }}>
          ✦
        </span>
      ))}
    </div>
  );
}

const KONFETI_RENK = ['#b06ad8', '#ff8fc7', '#ffd36b', '#8fd8ff', '#c8a2ff', '#ffffff', '#ff6fa8'];

export function Konfeti({ n = 40, anahtar }: { n?: number; anahtar: number }) {
  const l = useMemo(
    () =>
      Array.from({ length: n }, () => ({
        x: Math.random() * 100,
        d: Math.random() * 0.8,
        t: 2.2 + Math.random() * 1.6,
        r: Math.random() * 360,
        c: KONFETI_RENK[Math.floor(Math.random() * KONFETI_RENK.length)],
        w: 6 + Math.random() * 6,
        k: Math.random() < 0.3,
      })),
    [anahtar]
  );
  return (
    <div class="konfeti" key={anahtar} aria-hidden="true">
      {l.map((p, i) => (
        <span
          key={i}
          class={p.k ? 'yuvarlak' : ''}
          style={{ left: `${p.x}%`, background: p.c, width: `${p.w}px`, height: `${p.k ? p.w : p.w * 1.6}px`,
            animationDelay: `${p.d}s`, animationDuration: `${p.t}s`, '--r': `${p.r}deg` }}
        />
      ))}
    </div>
  );
}
