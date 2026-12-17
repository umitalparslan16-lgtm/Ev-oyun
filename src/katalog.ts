// Bütün giysiler ve süsler. Resimler public/giysi/<id>.webp (scripts/katman.py çıkarır), yerleri giysi-yer.json.
// Katman sırası (z): gövde 1, saç 2, ayakkabı 3, elbise 4, eldiven 5, toka/kolye 6, başörtüsü 7, taç/saç gülü/yaka gülü/broş/göz kırpma 8, buket 9.
import yerler from './giysi-yer.json';

export type Yer = { x: number; y: number; w: number; h: number };
export const YER = yerler as Record<string, Yer>;

/** Sol/sağ seçimiyle giyilen ana parçalar (sırası üstteki adımların sırası) */
export type Bolum = 'elbise' | 'ayakkabi' | 'eldiven' | 'bas' | 'tac';
/** Kenardaki çekmecede, dokununca takılıp çıkarılan süsler */
export type SusTur = 'toka' | 'cicek-sac' | 'cicek-yaka' | 'buket' | 'kolye' | 'bros';

/** hediye: bu eşya o durağın hediye kutusundan çıkar; o zamana kadar dolapta görünmez (17 Aralık 2026) */
export type Esya = { id: string; ad: string; z: number; hediye?: string };
export type Sus = Esya & { tur: SusTur };

export const ELBISE: Esya[] = [
  { id: 'elbise-mor', ad: 'Lila prenses', z: 4 },
  { id: 'elbise-turkuaz', ad: 'Tül masal', z: 4 },
  { id: 'elbise-sari', ad: 'Papatya', z: 4 },
  { id: 'elbise-kina', ad: 'Kadife', z: 4 },
  { id: 'elbise-beyaz', ad: 'İnci beyazı', z: 4 },
  { id: 'elbise-pembe', ad: 'Gül bahçesi', z: 4 },
  { id: 'elbise-mavi', ad: 'Gökyüzü', z: 4 },
  { id: 'elbise-nane', ad: 'Bahar dalı', z: 4 },
  { id: 'elbise-lacivert', ad: 'Okul yıldızı', z: 4, hediye: 'okul' },
  { id: 'elbise-krem', ad: 'Sedef', z: 4, hediye: 'cami' },
];

export const AYAKKABI: Esya[] = [
  { id: 'ayakkabi-pembe', ad: 'Pembe fiyonk', z: 3 },
  { id: 'ayakkabi-mor', ad: 'Mor babet', z: 3 },
  { id: 'ayakkabi-altin', ad: 'Altın ışıltı', z: 3 },
  { id: 'ayakkabi-inci', ad: 'İncili topuklu', z: 3 },
  { id: 'ayakkabi-lila', ad: 'Kalpli topuklu', z: 3 },
  { id: 'ayakkabi-mavi', ad: 'Mavi kurdele', z: 3 },
  { id: 'ayakkabi-krem', ad: 'Altın fiyonk', z: 3, hediye: 'cami' },
];

/** Eldivenler elbisenin kol ucunun üstünde, buketin altında */
export const ELDIVEN: Esya[] = [
  { id: 'eldiven-beyaz', ad: 'Dantel', z: 5 },
  { id: 'eldiven-pembe', ad: 'Pembe saten', z: 5 },
  { id: 'eldiven-mor', ad: 'Lila tül', z: 5 },
  { id: 'eldiven-turkuaz', ad: 'Turkuaz', z: 5 },
  { id: 'eldiven-mavi', ad: 'Bulut mavisi', z: 5, hediye: 'okul' },
];

/** Başörtüsü yüzü de içerir (çizim kalıbın başı yeniden çizilmiş hâli); takılınca saç ve toka görünmez */
export const BAS: Esya[] = [
  { id: 'bas-mor', ad: 'Lila', z: 7 },
  { id: 'bas-pembe', ad: 'Çiçekli', z: 7 },
  { id: 'bas-turkuaz', ad: 'Yıldızlı', z: 7 },
  { id: 'bas-beyaz', ad: 'İncili beyaz', z: 7 },
  { id: 'bas-sari', ad: 'Papatyalı', z: 7 },
  { id: 'bas-pudra', ad: 'Güllü pudra', z: 7, hediye: 'nine' },
  { id: 'bas-mavi', ad: 'Puantiyeli mavi', z: 7, hediye: 'okul' },
  { id: 'bas-krem', ad: 'Altın kenarlı', z: 7, hediye: 'cami' },
];

export const TAC: Esya[] = [
  { id: 'tac', ad: 'Kalpli taç', z: 8 },
  { id: 'tac-altin', ad: 'Altın taç', z: 8 },
  { id: 'tac-cicek', ad: 'Çiçek tacı', z: 8 },
  { id: 'tac-mor', ad: 'Yıldızlı taç', z: 8 },
];

/** bos: bu parça olmadan da olur; seçimde "olmasın" düğmesi çıkar (16 Aralık 2026, kullanıcı istedi) */
export const ANA: Record<Bolum, { ad: string; simge: string; esyalar: Esya[]; bos?: string }> = {
  elbise: { ad: 'Elbise', simge: '👗', esyalar: ELBISE },
  ayakkabi: { ad: 'Ayakkabı', simge: '👠', esyalar: AYAKKABI },
  eldiven: { ad: 'Eldiven', simge: '🧤', esyalar: ELDIVEN, bos: 'eldivensiz' },
  bas: { ad: 'Başörtüsü', simge: '🧕', esyalar: BAS, bos: 'başörtüsüz' },
  tac: { ad: 'Taç', simge: '👑', esyalar: TAC, bos: 'taçsız' },
};
export const BOLUMLER: Bolum[] = ['elbise', 'ayakkabi', 'eldiven', 'bas', 'tac'];

export const SUSLER: Sus[] = [
  { id: 'gul-sac', ad: 'Gül', tur: 'cicek-sac', z: 8 },
  { id: 'gul-yaka', ad: 'Yaka çiçeği', tur: 'cicek-yaka', z: 8 },
  { id: 'buket', ad: 'Buket', tur: 'buket', z: 9 },
  { id: 'toka-kelebek', ad: 'Kelebek toka', tur: 'toka', z: 6 },
  { id: 'toka-kurdele', ad: 'Kurdele toka', tur: 'toka', z: 6, hediye: 'nine' },
  { id: 'toka-yildiz', ad: 'Yıldız toka', tur: 'toka', z: 6, hediye: 'okul' },
  // kolye başörtüsünün altında kalır (başörtüsü göğsü örter); broş başörtüsünün de üstüne iğnelenir
  { id: 'kolye-inci', ad: 'İnci kolye', tur: 'kolye', z: 6, hediye: 'nine' },
  { id: 'kolye-hilal', ad: 'Hilal kolye', tur: 'kolye', z: 6, hediye: 'cami' },
  { id: 'bros-gul', ad: 'Gül broş', tur: 'bros', z: 8, hediye: 'nine' },
];

/** Çekmecedeki gruplar (başlık simgesi ve içindekiler) */
export const CEKMECE: { ad: string; simge: string; turler: SusTur[] }[] = [
  { ad: 'Çiçek', simge: '🌹', turler: ['cicek-sac', 'cicek-yaka', 'buket'] },
  { ad: 'Toka', simge: '🎀', turler: ['toka'] },
  { ad: 'Takı', simge: '💎', turler: ['kolye', 'bros'] },
];

export type Kiyafet = Record<Bolum, string | null> & { susler: string[] };
export const BOS: Kiyafet = { elbise: null, ayakkabi: null, eldiven: null, bas: null, tac: null, susler: [] };

export const susBul = (id: string) => SUSLER.find((s) => s.id === id);
export const esyaBul = (id: string): Esya | undefined => [...ELBISE, ...AYAKKABI, ...ELDIVEN, ...BAS, ...TAC, ...SUSLER].find((e) => e.id === id);
export const bolumu = (id: string): Bolum | undefined => (Object.keys(ANA) as Bolum[]).find((b) => ANA[b].esyalar.some((e) => e.id === id));
export const resim = (id: string) => `./giysi/${id}.webp`;
/** Dolapta görünür mü: hediye eşyası yalnız kutusu açıldıktan sonra */
export const acikMi = (e: Esya, acik: string[]) => !e.hediye || acik.includes(e.id);
export const HEPSI: Esya[] = [...ELBISE, ...AYAKKABI, ...ELDIVEN, ...BAS, ...TAC, ...SUSLER];
/** Seçim balonundaki resim: eldivenlerin katmanı iki eli ayrı ayrı içerdiği için ayrıca yan yana kesilmiş küçük resmi var */
export const onizleme = (id: string) => (id.startsWith('eldiven-') ? `./giysi/onizle/${id}.webp` : resim(id));

/**
 * Bir süse dokununca: takılıysa çıkar, değilse tak. Aynı türden yalnız bir tane.
 * Toka saçta durur, başörtüsü saçı örter: toka takılınca başörtüsü çıkar (başörtüsü seçilince de toka, bkz. `giy`).
 */
export function susDegistir(k: Kiyafet, id: string): Kiyafet {
  const s = susBul(id);
  if (!s) return k;
  if (k.susler.includes(id)) return { ...k, susler: k.susler.filter((x) => x !== id) };
  const kalan = k.susler.filter((x) => susBul(x)!.tur !== s.tur);
  return { ...k, bas: s.tur === 'toka' ? null : k.bas, susler: [...kalan, id] };
}

/** Ana parçayı giy (id null: o parça olmasın). Başörtüsü takılınca toka çıkar. */
export function giy(k: Kiyafet, b: Bolum, id: string | null): Kiyafet {
  const susler = b === 'bas' && id ? k.susler.filter((x) => susBul(x)?.tur !== 'toka') : k.susler;
  return { ...k, [b]: id, susler };
}

/** Meryem'in üstünde çizilecek katmanlar, alttan üste */
export function katmanlar(k: Kiyafet): { id: string; z: number }[] {
  const l: { id: string; z: number }[] = [{ id: 'govde', z: 1 }];
  if (!k.bas) l.push({ id: 'sac', z: 2 });
  for (const id of [...BOLUMLER.map((b) => k[b]), ...k.susler]) {
    const e = id && esyaBul(id);
    if (e) l.push({ id: e.id, z: e.z });
  }
  return l.sort((a, b) => a.z - b.z);
}

/** Karıştırılmış sıra (her giydirme turunda seçenekler farklı gelsin). Testler window.__karistirma = false ile kapatır. */
export function karistir<T>(l: T[]): T[] {
  const k = [...l];
  if ((window as { __karistirma?: boolean }).__karistirma === false) return k;
  for (let i = k.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [k[i], k[j]] = [k[j], k[i]];
  }
  return k;
}
