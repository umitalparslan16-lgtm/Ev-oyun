// Bütün giysiler ve süsler. Resimler public/giysi/<id>.webp (scripts/katman.py çıkarır), yerleri giysi-yer.json.
// Katman sırası (z): gövde, saç, ayakkabı, elbise, toka, başörtüsü, taç/saç gülü/yaka gülü/göz kırpma, buket.
import yerler from './giysi-yer.json';

export type Yer = { x: number; y: number; w: number; h: number };
export const YER = yerler as Record<string, Yer>;

/** Sol/sağ seçimiyle giyilen ana parçalar */
export type Bolum = 'elbise' | 'ayakkabi' | 'tac';
/** Kenardaki çekmecede, dokununca takılıp çıkarılan süsler */
export type SusTur = 'bas' | 'toka' | 'cicek-sac' | 'cicek-yaka' | 'buket';

export type Esya = { id: string; ad: string; z: number };
export type Sus = Esya & { tur: SusTur };

export const ELBISE: Esya[] = [
  { id: 'elbise-mor', ad: 'Lila prenses', z: 4 },
  { id: 'elbise-turkuaz', ad: 'Tül masal', z: 4 },
  { id: 'elbise-sari', ad: 'Papatya', z: 4 },
  { id: 'elbise-kina', ad: 'Kadife', z: 4 },
];

export const AYAKKABI: Esya[] = [
  { id: 'ayakkabi-pembe', ad: 'Pembe fiyonk', z: 3 },
  { id: 'ayakkabi-mor', ad: 'Mor babet', z: 3 },
  { id: 'ayakkabi-altin', ad: 'Altın ışıltı', z: 3 },
];

/** Taç da sol/sağ seçimle (16 Aralık 2026, kullanıcı istedi); takmak zorunlu değil ("taçsız" düğmesi) */
export const TAC: Esya[] = [
  { id: 'tac', ad: 'Kalpli taç', z: 8 },
  { id: 'tac-altin', ad: 'Altın taç', z: 8 },
  { id: 'tac-cicek', ad: 'Çiçek tacı', z: 8 },
  { id: 'tac-mor', ad: 'Yıldızlı taç', z: 8 },
];

/** bos: bu parça olmadan da olur (seçimde "olmasın" düğmesi çıkar) */
export const ANA: Record<Bolum, { ad: string; simge: string; esyalar: Esya[]; bos?: boolean }> = {
  elbise: { ad: 'Elbise', simge: '👗', esyalar: ELBISE },
  ayakkabi: { ad: 'Ayakkabı', simge: '👠', esyalar: AYAKKABI },
  tac: { ad: 'Taç', simge: '👑', esyalar: TAC, bos: true },
};
export const BOLUMLER: Bolum[] = ['elbise', 'ayakkabi', 'tac'];

export const SUSLER: Sus[] = [
  { id: 'bas-mor', ad: 'Lila başörtüsü', tur: 'bas', z: 7 },
  { id: 'bas-pembe', ad: 'Çiçekli başörtüsü', tur: 'bas', z: 7 },
  { id: 'bas-turkuaz', ad: 'Yıldızlı başörtüsü', tur: 'bas', z: 7 },
  { id: 'gul-sac', ad: 'Gül', tur: 'cicek-sac', z: 8 },
  { id: 'gul-yaka', ad: 'Yaka çiçeği', tur: 'cicek-yaka', z: 8 },
  { id: 'buket', ad: 'Buket', tur: 'buket', z: 9 },
  { id: 'toka-kelebek', ad: 'Kelebek toka', tur: 'toka', z: 6 },
];

/** Çekmecedeki gruplar (başlık simgesi ve içindekiler) */
export const CEKMECE: { ad: string; simge: string; turler: SusTur[] }[] = [
  { ad: 'Başörtüsü', simge: '🧕', turler: ['bas'] },
  { ad: 'Çiçek', simge: '🌹', turler: ['cicek-sac', 'cicek-yaka', 'buket'] },
  { ad: 'Toka', simge: '🎀', turler: ['toka'] },
];

export type Kiyafet = { elbise: string | null; ayakkabi: string | null; tac: string | null; susler: string[] };
export const BOS: Kiyafet = { elbise: null, ayakkabi: null, tac: null, susler: [] };

export const susBul = (id: string) => SUSLER.find((s) => s.id === id);
export const esyaBul = (id: string): Esya | undefined => [...ELBISE, ...AYAKKABI, ...TAC, ...SUSLER].find((e) => e.id === id);
export const bolumu = (id: string): Bolum | undefined => (Object.keys(ANA) as Bolum[]).find((b) => ANA[b].esyalar.some((e) => e.id === id));
export const resim = (id: string) => `./giysi/${id}.webp`;

/**
 * Bir süse dokununca: takılıysa çıkar, değilse tak. Aynı türden yalnız bir tane (iki başörtüsü olmaz).
 * Başörtüsü ile toka birlikte olmaz (toka saçta, başörtüsü saçı örter): biri takılınca öbürü çıkar.
 */
export function susDegistir(k: Kiyafet, id: string): Kiyafet {
  const s = susBul(id);
  if (!s) return k;
  if (k.susler.includes(id)) return { ...k, susler: k.susler.filter((x) => x !== id) };
  const cakisan = (t: SusTur) => t === s.tur || (s.tur === 'bas' && t === 'toka') || (s.tur === 'toka' && t === 'bas');
  const kalan = k.susler.filter((x) => !cakisan(susBul(x)!.tur));
  return { ...k, susler: [...kalan, id] };
}

/** Meryem'in üstünde çizilecek katmanlar, alttan üste */
export function katmanlar(k: Kiyafet): { id: string; z: number }[] {
  const ortulu = k.susler.some((id) => susBul(id)?.tur === 'bas');
  const l: { id: string; z: number }[] = [{ id: 'govde', z: 1 }];
  if (!ortulu) l.push({ id: 'sac', z: 2 });
  for (const id of [k.ayakkabi, k.elbise, k.tac, ...k.susler]) {
    const e = id && esyaBul(id);
    if (e) l.push({ id: e.id, z: e.z });
  }
  return l.sort((a, b) => a.z - b.z);
}
