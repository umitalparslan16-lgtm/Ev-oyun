// Mahallenin planı (23 Aralık 2026: uzun dikey yol yerine enlemesine, sokaklı, derli toplu mahalle).
// Zemin tek boyalı resim (public/harita/zemin.webp; taslağı scripts/mahalle-zemin.py çizer), 1500×1000 birimlik düzlem.
// Arsalar çapraz (izometrik) bir kafeste: sütun c, sıra r (c + r çift); aralarında taş sokaklar geçer.
export const EN = 1500;
export const BOY = 1000;
export const DX = 232;
export const DY = 117;
const X0 = 170;
const Y0 = 200;
/** Bir binanın karosunun eni (birim) */
export const KARO = 236;

export const nokta = (c: number, r: number) => ({ x: X0 + c * DX, y: Y0 + r * DY });

/** Durakların arsası; sıra mahallede kıvrılarak soldan sağa ilerler, art arda gelen duraklar komşudur */
const ARSA: Record<string, [number, number]> = {
  nine: [0, 6], okul: [0, 4], cami: [0, 2], park: [0, 0], iftar: [1, 1], carsi: [1, 3], bayram: [1, 5], kina: [2, 6],
  dugun: [2, 2], ev: [2, 0], hasta: [3, 1], kutuphane: [3, 3], kis: [3, 5],
  firin: [4, 4], bahce: [4, 2], ciftlik: [4, 0], kermes: [5, 3], gar: [5, 5],
};
/** Durak olmayan güzel köşeler (dokununca kuş cıvıldar) */
export const KOSE: { id: string; ad: string; c: number; r: number }[] = [
  { id: 'meydan', ad: 'Meydan', c: 2, r: 4 },
  { id: 'golet', ad: 'Gölet', c: 4, r: 6 },
  { id: 'koru', ad: 'Koru', c: 5, r: 1 },
];

export const arsa = (id: string) => nokta(...(ARSA[id] || [0, 0]));

/** Durak düğmesi arsanın önündeki sokakta: sağ ön kenarın ortası (son sütunda sol ön kenar) */
const yon = (id: string) => (ARSA[id][0] === 5 ? -1 : 1);
export function disk(id: string) {
  const p = arsa(id);
  return { x: p.x + (yon(id) * DX) / 2, y: p.y + DY / 2 };
}

/** Sokak eşyası: arsaların boş köşelerinde küçük resimler (public/harita/e-<ad>.webp) */
export const ESYA: { e: string; x: number; y: number; w: number }[] = [
  { e: 'lamba', x: 322, y: 905, w: 26 },
  { e: 'bisiklet', x: 30, y: 922, w: 58 },
  { e: 'lamba', x: 20, y: 444, w: 26 },
  { e: 'cicek-araba', x: 548, y: 560, w: 58 },
  { e: 'lamba', x: 252, y: 327, w: 26 },
  { e: 'kedi', x: 772, y: 214, w: 34 },
  { e: 'lamba', x: 482, y: 678, w: 26 },
  { e: 'bank', x: 786, y: 684, w: 48 },
  { e: 'lamba', x: 1016, y: 562, w: 26 },
  { e: 'tarh', x: 1010, y: 330, w: 56 },
  { e: 'lamba', x: 946, y: 444, w: 26 },
  { e: 'bank', x: 1250, y: 916, w: 48 },
  { e: 'lamba', x: 1484, y: 562, w: 26 },
  { e: 'cicek-araba', x: 1182, y: 800, w: 56 },
  { e: 'bufe', x: 1462, y: 342, w: 52 },
];

/* ---- Sokaklardan yol ----
   Kavşaklar arsaların köşeleri (c + r tek), sokak parçaları kavşakları çapraz bağlar. Durak düğmesi bir sokak parçasının
   ortasında durduğu için yol: düğme → kavşaklar → sonraki düğme (en kısa, enine aramayla). */
type Kavsak = [number, number];
const anahtar = (k: Kavsak) => `${k[0]},${k[1]}`;

/** Düğmenin durduğu sokak parçasının iki ucu */
function uclar(id: string): [Kavsak, Kavsak] {
  const [c, r] = ARSA[id];
  return [[c, r + 1], [c + yon(id), r]];
}

export function kavsaklar(a: string, b: string): Kavsak[] {
  const son = new Set(uclar(b).map(anahtar));
  const gelinen = new Map<string, Kavsak | null>();
  let sira: Kavsak[] = [];
  for (const u of uclar(a)) {
    gelinen.set(anahtar(u), null);
    sira.push(u);
  }
  while (sira.length) {
    const yeni: Kavsak[] = [];
    for (const k of sira) {
      if (son.has(anahtar(k))) {
        const yol: Kavsak[] = [];
        for (let x: Kavsak | null | undefined = k; x; x = gelinen.get(anahtar(x))) yol.unshift(x);
        return yol;
      }
      for (const [dc, dr] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const n: Kavsak = [k[0] + dc, k[1] + dr];
        if (n[0] < 0 || n[0] > 5 || n[1] < 0 || n[1] > 7 || gelinen.has(anahtar(n))) continue;
        gelinen.set(anahtar(n), k);
        yeni.push(n);
      }
    }
    sira = yeni;
  }
  return [];
}

/** İki durak arasındaki yol (SVG path); köşeler yumuşak döner */
export function yolCiz(a: string, b: string): string {
  const p = [disk(a), ...kavsaklar(a, b).map(([c, r]) => nokta(c, r)), disk(b)];
  let d = `M ${p[0].x} ${p[0].y}`;
  for (let i = 1; i < p.length - 1; i++) {
    const o = p[i];
    const yakin = (q: { x: number; y: number }) => {
      const u = Math.hypot(q.x - o.x, q.y - o.y);
      const t = Math.min(0.5, 46 / u);
      return `${(o.x + (q.x - o.x) * t).toFixed(1)} ${(o.y + (q.y - o.y) * t).toFixed(1)}`;
    };
    d += ` L ${yakin(p[i - 1])} Q ${o.x} ${o.y} ${yakin(p[i + 1])}`;
  }
  const s = p[p.length - 1];
  return `${d} L ${s.x} ${s.y}`;
}

/** Yolun yarım sokak parçaları (kavşak → düğme hizası). Noktalı yol bunlarla çizilir: aynı sokaktan iki kez geçilse de noktalar üst üste binmez */
export function parcalar(a: string, b: string): string[] {
  const k = kavsaklar(a, b);
  const l: string[] = [];
  const ekle = (n: Kavsak, m: { x: number; y: number }) => {
    const p = nokta(...n);
    l.push(`M ${p.x} ${p.y} L ${m.x} ${m.y}`);
  };
  ekle(k[0], disk(a));
  for (let i = 1; i < k.length; i++) {
    const p = nokta(...k[i - 1]);
    const q = nokta(...k[i]);
    const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    ekle(k[i - 1], m);
    ekle(k[i], m);
  }
  ekle(k[k.length - 1], disk(b));
  return l;
}
