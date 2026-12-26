// Bütün giysiler ve süsler. Resimler public/giysi/<id>.webp (scripts/katman.py çıkarır), yerleri giysi-yer.json.
// Katman sırası (z): gövde 1, saç 2, ayakkabı 3, elbise/etek/bluz 4 (bluz eteğin üstünde, bkz. PARCALAR), eldiven 5, toka 6, başörtüsü 7, kolye 7.5, taç/saç gülü/yaka gülü/broş/göz kırpma 8, buket/çanta 9
// (buket sol elde, çanta sağ elde: ikisi birlikte olur).
import yerler from './giysi-yer.json';

export type Yer = { x: number; y: number; w: number; h: number };
export const YER = yerler as Record<string, Yer>;

/**
 * Sol/sağ seçimiyle giyilen ana parçalar. Bluz (ust) ve etek (20 Aralık 2026) ayrı adım değil: Elbise adımının içinde
 * "👗 Elbise · 👚 Bluz · Etek" seçimiyle gelir. Elbise giyilince bluz ve etek çıkar, bluz ya da etek giyilince elbise çıkar.
 */
export type Bolum = 'elbise' | 'ust' | 'etek' | 'ayakkabi' | 'eldiven' | 'bas' | 'tac' | 'canta';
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
  { id: 'elbise-seftali', ad: 'Şeftali papatya', z: 4, hediye: 'park' },
  { id: 'elbise-gece', ad: 'Yıldızlı gece', z: 4, hediye: 'iftar' },
  { id: 'elbise-fusya', ad: 'Bayramlık', z: 4, hediye: 'bayram' },
  { id: 'elbise-bindalli', ad: 'Bindallı', z: 4, hediye: 'kina' },
  { id: 'elbise-nedime', ad: 'Nedime', z: 4, hediye: 'dugun' },
  { id: 'elbise-lavanta', ad: 'Lavanta', z: 4, hediye: 'bahce' },
  { id: 'elbise-gokkusagi', ad: 'Gökkuşağı', z: 4, hediye: 'kermes' },
  { id: 'elbise-yolcu', ad: 'Yolculuk', z: 4, hediye: 'gar' },
  { id: 'elbise-yildiz', ad: 'Yıldız tozu', z: 4, hediye: 'yarisma' },
];

/** Bluz, gömlek, kazak: kalçaya kadar, eteğin belini örter (hepsi hediye; 20 Aralık 2026) */
export const UST: Esya[] = [
  { id: 'bluz-lila', ad: 'Lila çiçekli bluz', z: 4, hediye: 'ev' },
  { id: 'gomlek-nane', ad: 'Fırfır yakalı gömlek', z: 4, hediye: 'ev' },
  { id: 'bluz-pembe', ad: 'Dantel yakalı bluz', z: 4, hediye: 'hasta' },
  { id: 'gomlek-mavi', ad: 'Fiyonklu gömlek', z: 4, hediye: 'kutuphane' },
  { id: 'bluz-sari', ad: 'Papatyalı bluz', z: 4, hediye: 'kutuphane' },
  { id: 'kazak-lila', ad: 'Örgü kazak', z: 4, hediye: 'kis' },
  { id: 'kazak-turkuaz', ad: 'Kar taneli kazak', z: 4, hediye: 'kis' },
  { id: 'bluz-cilek', ad: 'Çilekli bluz', z: 4, hediye: 'firin' },
  { id: 'gomlek-ekose', ad: 'Lila ekose', z: 4, hediye: 'ciftlik' },
];

/** Uzun etekler: üstte kalıbın beyaz bluzu görünür, bluz giyilince onun altında kalır */
export const ETEK: Esya[] = [
  { id: 'etek-mor', ad: 'Mor pileli etek', z: 4, hediye: 'ev' },
  { id: 'etek-gul', ad: 'Güllü etek', z: 4, hediye: 'ev' },
  { id: 'etek-tul', ad: 'Yıldızlı tül etek', z: 4, hediye: 'hasta' },
  { id: 'etek-ekose', ad: 'Ekose etek', z: 4, hediye: 'kutuphane' },
  { id: 'etek-kadife', ad: 'Kadife etek', z: 4, hediye: 'kis' },
  { id: 'etek-puan', ad: 'Puantiyeli', z: 4, hediye: 'firin' },
  { id: 'etek-kot', ad: 'Papatyalı kot', z: 4, hediye: 'ciftlik' },
];

export const AYAKKABI: Esya[] = [
  { id: 'ayakkabi-pembe', ad: 'Pembe fiyonk', z: 3 },
  { id: 'ayakkabi-mor', ad: 'Mor babet', z: 3 },
  { id: 'ayakkabi-altin', ad: 'Altın ışıltı', z: 3 },
  { id: 'ayakkabi-inci', ad: 'İncili topuklu', z: 3 },
  { id: 'ayakkabi-lila', ad: 'Kalpli topuklu', z: 3 },
  { id: 'ayakkabi-mavi', ad: 'Mavi kurdele', z: 3 },
  { id: 'ayakkabi-krem', ad: 'Altın fiyonk', z: 3, hediye: 'cami' },
  { id: 'ayakkabi-sari', ad: 'Limon sarısı', z: 3, hediye: 'carsi' },
  { id: 'ayakkabi-kirmizi', ad: 'Kırmızı rugan', z: 3, hediye: 'bayram' },
  { id: 'ayakkabi-gumus', ad: 'Gümüş', z: 3, hediye: 'dugun' },
  { id: 'ayakkabi-cizme', ad: 'Çiçekli çizme', z: 3, hediye: 'ciftlik' },
  { id: 'ayakkabi-bot', ad: 'Yolcu botu', z: 3, hediye: 'gar' },
];

/** Eldivenler elbisenin kol ucunun üstünde, buketin altında */
export const ELDIVEN: Esya[] = [
  { id: 'eldiven-beyaz', ad: 'Dantel', z: 5 },
  { id: 'eldiven-pembe', ad: 'Pembe saten', z: 5 },
  { id: 'eldiven-mor', ad: 'Lila tül', z: 5 },
  { id: 'eldiven-turkuaz', ad: 'Turkuaz', z: 5 },
  { id: 'eldiven-mavi', ad: 'Bulut mavisi', z: 5, hediye: 'okul' },
  { id: 'eldiven-yesil', ad: 'Yaprak yeşili', z: 5, hediye: 'park' },
  { id: 'eldiven-altin', ad: 'Altın', z: 5, hediye: 'iftar' },
  { id: 'eldiven-sari', ad: 'Güneş sarısı', z: 5, hediye: 'carsi' },
  { id: 'eldiven-kirmizi', ad: 'Kırmızı saten', z: 5, hediye: 'kina' },
  { id: 'eldiven-yun', ad: 'Yün eldiven', z: 5, hediye: 'kis' },
  { id: 'eldiven-gokkusagi', ad: 'Gökkuşağı', z: 5, hediye: 'kermes' },
  { id: 'eldiven-kar', ad: 'Kar tanesi', z: 5, hediye: 'yarisma' },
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
  { id: 'bas-yesil', ad: 'Yeşil bahar', z: 7, hediye: 'park' },
  { id: 'bas-lacivert', ad: 'Gece mavisi', z: 7, hediye: 'iftar' },
  { id: 'bas-fusya', ad: 'Fuşya', z: 7, hediye: 'bayram' },
  { id: 'bas-kirmizi', ad: 'Kırmızı tül', z: 7, hediye: 'kina' },
  { id: 'bas-lavanta', ad: 'Lavanta', z: 7, hediye: 'bahce' },
  { id: 'bas-seftali', ad: 'Şeftali', z: 7, hediye: 'kermes' },
  { id: 'bas-erik', ad: 'Erik moru', z: 7, hediye: 'gar' },
];

export const TAC: Esya[] = [
  { id: 'tac', ad: 'Kalpli taç', z: 8 },
  { id: 'tac-altin', ad: 'Altın taç', z: 8 },
  { id: 'tac-cicek', ad: 'Çiçek tacı', z: 8 },
  { id: 'tac-mor', ad: 'Yıldızlı taç', z: 8 },
  { id: 'tac-hilal', ad: 'Hilalli taç', z: 8, hediye: 'iftar' },
  { id: 'tac-pembe', ad: 'Pembe taç', z: 8, hediye: 'bayram' },
  { id: 'tac-gumus', ad: 'Gümüş taç', z: 8, hediye: 'dugun' },
  { id: 'tac-lale', ad: 'Laleli taç', z: 8, hediye: 'bahce' },
  { id: 'tac-gece', ad: 'Gece tacı', z: 8, hediye: 'yarisma' },
];

/** Çanta sağ elde (buket sol elde). 20 Aralık 2026: çekmeceden sol/sağ seçime taşındı (kullanıcı istedi). */
export const CANTA: Esya[] = [
  { id: 'canta-mor', ad: 'Mor çanta', z: 9, hediye: 'carsi' },
  { id: 'canta-fener', ad: 'Fener çanta', z: 9, hediye: 'iftar' },
  { id: 'canta-kurdele', ad: 'Kurdeleli çanta', z: 9, hediye: 'bayram' },
  { id: 'canta-kitap', ad: 'Kitap çanta', z: 9, hediye: 'kutuphane' },
  { id: 'canta-sepet', ad: 'Hasır sepet', z: 9, hediye: 'firin' },
  { id: 'canta-tavsan', ad: 'Tavşan çanta', z: 9, hediye: 'ciftlik' },
  { id: 'canta-valiz', ad: 'Mini valiz', z: 9, hediye: 'gar' },
];

/** bos: bu parça olmadan da olur; seçimde "olmasın" düğmesi çıkar (16 Aralık 2026, kullanıcı istedi) */
export const ANA: Record<Bolum, { ad: string; simge: string; esyalar: Esya[]; bos?: string }> = {
  elbise: { ad: 'Elbise', simge: '👗', esyalar: ELBISE },
  ust: { ad: 'Bluz', simge: '👚', esyalar: UST },
  etek: { ad: 'Etek', simge: '👗', esyalar: ETEK },
  ayakkabi: { ad: 'Ayakkabı', simge: '👠', esyalar: AYAKKABI },
  eldiven: { ad: 'Eldiven', simge: '🧤', esyalar: ELDIVEN, bos: 'eldivensiz' },
  bas: { ad: 'Başörtüsü', simge: '🧕', esyalar: BAS, bos: 'başörtüsüz' },
  tac: { ad: 'Taç', simge: '👑', esyalar: TAC, bos: 'taçsız' },
  canta: { ad: 'Çanta', simge: '👜', esyalar: CANTA, bos: 'çantasız' },
};
/** Üstteki adımlar (bluz ve etek Elbise adımının içinde; çanta adımı ilk çanta hediyesi açılınca görünür) */
export const BOLUMLER: Bolum[] = ['elbise', 'ayakkabi', 'eldiven', 'bas', 'tac', 'canta'];
/** Bütün ana parçalar; katman sırası da bu: aynı z'de etek bluzun altında kalır */
export const PARCALAR: Bolum[] = ['elbise', 'etek', 'ust', 'ayakkabi', 'eldiven', 'bas', 'tac', 'canta'];

export const SUSLER: Sus[] = [
  { id: 'gul-sac', ad: 'Gül', tur: 'cicek-sac', z: 8 },
  { id: 'gul-yaka', ad: 'Yaka çiçeği', tur: 'cicek-yaka', z: 8 },
  { id: 'buket', ad: 'Buket', tur: 'buket', z: 9 },
  { id: 'toka-kelebek', ad: 'Kelebek toka', tur: 'toka', z: 6 },
  { id: 'toka-kurdele', ad: 'Kurdele toka', tur: 'toka', z: 6, hediye: 'nine' },
  { id: 'toka-yildiz', ad: 'Yıldız toka', tur: 'toka', z: 6, hediye: 'okul' },
  { id: 'toka-papatya', ad: 'Papatya toka', tur: 'toka', z: 6, hediye: 'park' },
  { id: 'toka-cilek', ad: 'Çilek toka', tur: 'toka', z: 6, hediye: 'carsi' },
  { id: 'toka-inci', ad: 'İnci toka', tur: 'toka', z: 6, hediye: 'dugun' },
  { id: 'toka-kalp', ad: 'Kalp toka', tur: 'toka', z: 6, hediye: 'hasta' },
  // kolye ve broş başörtüsünün üstünde (20 Aralık 2026: kolye başörtüsünün altında kalıp görünmüyordu)
  { id: 'kolye-inci', ad: 'İnci kolye', tur: 'kolye', z: 7.5, hediye: 'nine' },
  { id: 'kolye-hilal', ad: 'Hilal kolye', tur: 'kolye', z: 7.5, hediye: 'cami' },
  { id: 'kolye-kelebek', ad: 'Kelebek kolye', tur: 'kolye', z: 7.5, hediye: 'park' },
  { id: 'kolye-boncuk', ad: 'Boncuk kolye', tur: 'kolye', z: 7.5, hediye: 'carsi' },
  { id: 'kolye-gerdan', ad: 'Altın gerdanlık', tur: 'kolye', z: 7.5, hediye: 'kina' },
  { id: 'bros-gul', ad: 'Gül broş', tur: 'bros', z: 8, hediye: 'nine' },
  { id: 'buket-beyaz', ad: 'Beyaz gül buketi', tur: 'buket', z: 9, hediye: 'dugun' },
  { id: 'buket-papatya', ad: 'Papatya demeti', tur: 'buket', z: 9, hediye: 'hasta' },
  { id: 'toka-kiraz', ad: 'Kiraz toka', tur: 'toka', z: 6, hediye: 'firin' },
  { id: 'kolye-kalp', ad: 'Kalp kolye', tur: 'kolye', z: 7.5, hediye: 'kermes' },
  { id: 'buket-lale', ad: 'Lale buketi', tur: 'buket', z: 9, hediye: 'bahce' },
  // yarışma ödülleri (26 Aralık 2026; var olan çizimlerin başka renkleri: scripts/fistik-katman.py)
  { id: 'gul-mor', ad: 'Mor gül', tur: 'cicek-sac', z: 8, hediye: 'yarisma' },
  { id: 'buket-lila', ad: 'Lila buket', tur: 'buket', z: 9, hediye: 'yarisma' },
  { id: 'toka-gokkusagi', ad: 'Gökkuşağı toka', tur: 'toka', z: 6, hediye: 'yarisma' },
  // Fıstık'ın verdiği tokalar
  { id: 'toka-fistik', ad: 'Fıstık yeşili', tur: 'toka', z: 6, hediye: 'fistik' },
  { id: 'toka-turuncu', ad: 'Turuncu yıldız', tur: 'toka', z: 6, hediye: 'fistik' },
  { id: 'toka-deniz', ad: 'Deniz kalbi', tur: 'toka', z: 6, hediye: 'fistik' },
];

/** Fıstık'ın teki tekine uymayan ayakkabıları: dolapta yok, yalnız yarışmada onun ayağında */
const FISTIK_OZEL: Esya[] = [1, 2, 3].map((n) => ({ id: `ayakkabi-karisik-${n}`, ad: 'Karışık', z: 3 }));

/** Çekmecedeki gruplar (başlık simgesi ve içindekiler) */
export const CEKMECE: { ad: string; simge: string; turler: SusTur[] }[] = [
  { ad: 'Çiçek', simge: '🌹', turler: ['cicek-sac', 'cicek-yaka', 'buket'] },
  { ad: 'Toka', simge: '🎀', turler: ['toka'] },
  { ad: 'Takı', simge: '💎', turler: ['kolye', 'bros'] },
];

export type Kiyafet = Record<Bolum, string | null> & { susler: string[] };
export const BOS: Kiyafet = { elbise: null, ust: null, etek: null, ayakkabi: null, eldiven: null, bas: null, tac: null, canta: null, susler: [] };
/** Giyinik mi: elbise ya da bluz/etek (sahneye çıkmak için) */
export const giyinik = (k: Kiyafet) => !!(k.elbise || k.ust || k.etek);

export const susBul = (id: string) => SUSLER.find((s) => s.id === id);
export const esyaBul = (id: string): Esya | undefined => [...ELBISE, ...UST, ...ETEK, ...AYAKKABI, ...ELDIVEN, ...BAS, ...TAC, ...CANTA, ...SUSLER, ...FISTIK_OZEL].find((e) => e.id === id);
export const bolumu = (id: string): Bolum | undefined => (Object.keys(ANA) as Bolum[]).find((b) => ANA[b].esyalar.some((e) => e.id === id));
export const resim = (id: string) => `./giysi/${id}.webp`;
/** Dolapta görünür mü: hediye eşyası yalnız kutusu açıldıktan sonra */
export const acikMi = (e: Esya, acik: string[]) => !e.hediye || acik.includes(e.id);
export const HEPSI: Esya[] = [...ELBISE, ...UST, ...ETEK, ...AYAKKABI, ...ELDIVEN, ...BAS, ...TAC, ...CANTA, ...SUSLER];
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

/** Ana parçayı giy (id null: o parça olmasın). Başörtüsü takılınca toka çıkar; elbise ile bluz/etek birlikte olmaz. */
export function giy(k: Kiyafet, b: Bolum, id: string | null): Kiyafet {
  const susler = b === 'bas' && id ? k.susler.filter((x) => susBul(x)?.tur !== 'toka') : k.susler;
  const yeni = { ...k, [b]: id, susler };
  if (id && b === 'elbise') Object.assign(yeni, { ust: null, etek: null });
  if (id && (b === 'ust' || b === 'etek')) yeni.elbise = null;
  return yeni;
}

export type Kim = 'meryem' | 'fistik';

/**
 * Üst üste çizilecek katmanlar, alttan üste. Fıstık Meryem'in kalıbında durur, bütün giysiler ona da oturur; başörtüsü
 * çizimleri Meryem'in yüzünü içerdiği için Fıstık'ta üstüne kendi yüzü (f-yuz) konur.
 */
export function katmanlar(k: Kiyafet, kim: Kim = 'meryem'): { id: string; z: number }[] {
  const l: { id: string; z: number }[] = [];
  if (kim === 'fistik') {
    l.push({ id: k.bas ? 'f-govde-bas' : 'f-govde', z: 1 });
    if (k.bas) l.push({ id: 'f-yuz', z: 7.2 });
  } else {
    l.push({ id: 'govde', z: 1 });
    if (!k.bas) l.push({ id: 'sac', z: 2 });
  }
  for (const id of [...PARCALAR.map((b) => k[b]), ...k.susler]) {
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
