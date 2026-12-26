// Yarışma salonu (26 Aralık 2026): 6 temalı gösteri, Fıstık'ın dolabı, jürinin puanı.
// Puan güzelliğe değil üç şeye bakar: yere uygunluk (nine), renk uyumu (öğretmen), tamamlık (Esma abla). Çiçekle verilir,
// en az 3 çiçek; kimseye "olmamış" denmez. Eşitlikte Meryem kazanır.
import { ANA, acikMi, BOS, type Bolum, bolumu, giy, type Kiyafet, PARCALAR, susBul, susDegistir } from './katalog';

type Tema = 'b' | 'y' | 'g' | 'r' | 'k' | 'd';
export type Yarisma = {
  id: string; ad: string; simge: string; tema: Tema;
  soz: string; fistikSoz: string;
  /** giydirme ekranındaki tema kartı ve temaya uyan parça seçilince çıkan yazı */
  ipucu: string; yakisti: string; renkler: string[];
  /** seyircilerin attığı */
  atilan: string[];
  odul: string;
};

export const YARISMALAR: Yarisma[] = [
  { id: 'bahar', ad: 'Bahar Şenliği', simge: '🌸', tema: 'b', soz: 'y_bahar', fistikSoz: 'y_f_bahar', ipucu: 'Çiçekli, cıvıl cıvıl',
    yakisti: 'Bahara çok yakıştı!', renkler: ['#ffb3d1', '#ffe27a', '#b9e6a8', '#cfa6f0'], atilan: ['🌸', '🌷', '🌼', '💜'], odul: 'gul-mor' },
  { id: 'bayram', ad: 'Bayram Sabahı', simge: '🍬', tema: 'y', soz: 'y_bayram', fistikSoz: 'y_f_bayram', ipucu: 'En güzel bayramlıklar',
    yakisti: 'Tam bayramlık!', renkler: ['#f0569a', '#d9303f', '#f2c14e', '#ffffff'], atilan: ['🍬', '🎈', '🍭', '💖'], odul: 'buket-lila' },
  { id: 'gece', ad: 'Yıldızlı Gece', simge: '🌙', tema: 'g', soz: 'y_gece', fistikSoz: 'y_f_gece', ipucu: 'Gece mavisi, ışıl ışıl',
    yakisti: 'Yıldız gibi parladı!', renkler: ['#2d3f8f', '#7d4cc4', '#f2c14e', '#cfd6ea'], atilan: ['⭐', '🌟', '✨', '💜'], odul: 'tac-gece' },
  { id: 'gokkusagi', ad: 'Gökkuşağı Partisi', simge: '🌈', tema: 'r', soz: 'y_gokkusagi', fistikSoz: 'y_f_gokkusagi', ipucu: 'Renkli mi renkli',
    yakisti: 'Rengârenk, harika!', renkler: ['#ff7d8a', '#ffb45e', '#ffe27a', '#8fdc9a', '#7cc3fa', '#b795ee'], atilan: ['🌈', '🎈', '🍭', '💛'], odul: 'toka-gokkusagi' },
  { id: 'kis', ad: 'Kış Masalı', simge: '❄️', tema: 'k', soz: 'y_kis', fistikSoz: 'y_f_kis', ipucu: 'Kar gibi beyaz, sıcacık',
    yakisti: 'Kar tanesi gibi!', renkler: ['#ffffff', '#bfe3fa', '#6cc7cf', '#c7b2ea'], atilan: ['❄️', '⛄', '🤍', '💙'], odul: 'eldiven-kar' },
  { id: 'dugun', ad: 'Düğün Şöleni', simge: '💍', tema: 'd', soz: 'y_dugun', fistikSoz: 'y_f_dugun', ipucu: 'İncili, zarif, çok şık',
    yakisti: 'Ne kadar zarif!', renkler: ['#fff6e3', '#d9c2f3', '#ffd3e0', '#d9dce6'], atilan: ['🤍', '💐', '🌹', '💖'], odul: 'elbise-yildiz' },
];

/** Kaybedince Fıstık'ın hediye ettiği tokalar (sırayla) */
export const FISTIK_TOKA = ['toka-fistik', 'toka-turuncu', 'toka-deniz'];

/** Eşya → "renkler|temalar" (b bahar, y bayram, g gece, r gökkuşağı, k kış, d düğün) */
const BILGI: Record<string, string> = {
  'elbise-mor': 'mor pembe|y g r d', 'elbise-turkuaz': 'turkuaz|k g', 'elbise-sari': 'sari|b y r', 'elbise-kina': 'kirmizi altin|y',
  'elbise-beyaz': 'beyaz|k d', 'elbise-pembe': 'pembe|b y d', 'elbise-mavi': 'mavi|g k', 'elbise-nane': 'yesil pembe|b r',
  'elbise-lacivert': 'mavi|g', 'elbise-krem': 'krem altin|d k y', 'elbise-seftali': 'turuncu|b r', 'elbise-gece': 'mavi altin|g',
  'elbise-fusya': 'pembe|y r', 'elbise-bindalli': 'mor altin|y d g', 'elbise-nedime': 'mor|d b', 'elbise-lavanta': 'mor|b d',
  'elbise-gokkusagi': 'cok|r b y', 'elbise-yolcu': 'kirmizi|k', 'elbise-yildiz': 'mor mavi|g r d',
  'bluz-lila': 'mor|b', 'gomlek-nane': 'yesil|b r', 'bluz-pembe': 'pembe|y b d', 'gomlek-mavi': 'mavi|g k', 'bluz-sari': 'sari|b r',
  'kazak-lila': 'mor|k', 'kazak-turkuaz': 'turkuaz|k r', 'bluz-cilek': 'kirmizi krem|b y', 'gomlek-ekose': 'mor|r',
  'etek-mor': 'mor|g y', 'etek-gul': 'pembe|b d', 'etek-tul': 'mor|g d', 'etek-ekose': 'mavi kirmizi|k', 'etek-kadife': 'kirmizi|k y',
  'etek-puan': 'kirmizi|y r', 'etek-kot': 'mavi|b r',
  'ayakkabi-pembe': 'pembe|b y r', 'ayakkabi-mor': 'mor|b r g', 'ayakkabi-altin': 'altin|y g d', 'ayakkabi-inci': 'beyaz|d k y',
  'ayakkabi-lila': 'mor|g d r', 'ayakkabi-mavi': 'mavi|k g r', 'ayakkabi-krem': 'krem altin|d k y', 'ayakkabi-sari': 'sari|b r',
  'ayakkabi-kirmizi': 'kirmizi|y r', 'ayakkabi-gumus': 'gumus|g k d', 'ayakkabi-cizme': 'mor|b r k', 'ayakkabi-bot': 'kahve|k',
  'eldiven-beyaz': 'beyaz|k d y', 'eldiven-pembe': 'pembe|b y r', 'eldiven-mor': 'mor|g d b', 'eldiven-turkuaz': 'turkuaz|r k g',
  'eldiven-mavi': 'mavi|g k', 'eldiven-yesil': 'yesil|b r', 'eldiven-altin': 'altin|g d y', 'eldiven-sari': 'sari|b r',
  'eldiven-kirmizi': 'kirmizi|y', 'eldiven-yun': 'mor beyaz|k', 'eldiven-gokkusagi': 'cok|r', 'eldiven-kar': 'mavi beyaz|k g',
  'bas-mor': 'mor|b g d', 'bas-pembe': 'pembe|b y r', 'bas-turkuaz': 'turkuaz|g r k', 'bas-beyaz': 'beyaz|k d y', 'bas-sari': 'sari|b r',
  'bas-pudra': 'pembe|b d', 'bas-mavi': 'mavi|k r', 'bas-krem': 'krem altin|d y k', 'bas-yesil': 'yesil|b r', 'bas-lacivert': 'mavi|g',
  'bas-fusya': 'pembe|y r', 'bas-kirmizi': 'kirmizi|y', 'bas-lavanta': 'mor|b g', 'bas-seftali': 'turuncu|b r', 'bas-erik': 'mor|k g',
  tac: 'gumus pembe|b y d k', 'tac-altin': 'altin|y g d', 'tac-cicek': 'cok|b r', 'tac-mor': 'gumus mor|g k r', 'tac-hilal': 'altin|g y',
  'tac-pembe': 'altin pembe|y b r', 'tac-gumus': 'gumus|d k g', 'tac-lale': 'altin|b r', 'tac-gece': 'mavi mor|g k',
  'canta-mor': 'mor|y r d', 'canta-fener': 'mavi altin|g', 'canta-kurdele': 'pembe|y b', 'canta-kitap': 'mor|g r', 'canta-sepet': 'kahve|b r',
  'canta-tavsan': 'pembe|b y r', 'canta-valiz': 'kahve|k',
  'gul-sac': 'pembe|b y d', 'gul-yaka': 'kirmizi|b y d', buket: 'pembe|b d r', 'toka-kelebek': 'pembe mor|b r', 'toka-kurdele': 'mor pembe|y r b',
  'toka-yildiz': 'altin|g r', 'toka-papatya': 'beyaz|b', 'toka-cilek': 'kirmizi|r b', 'toka-inci': 'beyaz|d k', 'toka-kalp': 'mor|y r',
  'kolye-inci': 'beyaz|d k', 'kolye-hilal': 'altin|g y', 'kolye-kelebek': 'gumus|b k', 'kolye-boncuk': 'cok|r y', 'kolye-gerdan': 'altin|d y',
  'bros-gul': 'pembe|b d', 'buket-beyaz': 'beyaz|d k', 'buket-papatya': 'beyaz mor|b r', 'toka-kiraz': 'kirmizi|r y', 'kolye-kalp': 'altin pembe|y d',
  'buket-lale': 'cok|b r', 'gul-mor': 'mor|b d g', 'buket-lila': 'mor|d b g', 'toka-gokkusagi': 'cok|r b y', 'toka-fistik': 'yesil|b r',
  'toka-turuncu': 'turuncu altin|r g', 'toka-deniz': 'turkuaz|k r',
};
const bilgi = (id: string) => {
  const [r = '', t = ''] = (BILGI[id] || '').split('|');
  return { renk: r.split(' '), tema: t.split(' ') };
};
export const temayaUyar = (id: string, y: Yarisma) => bilgi(id).tema.includes(y.tema);

/** Her renkle giden renkler ve birbirine yakışan çiftler */
const NOTR = ['beyaz', 'krem', 'altin', 'gumus', 'kahve', 'cok'];
const YAKISIR = ['pembe mor', 'mor mavi', 'mavi turkuaz', 'turkuaz yesil', 'yesil sari', 'sari turuncu', 'yesil pembe', 'turuncu yesil', 'pembe kirmizi', 'mor turkuaz'];
const uyar = (a: string, b: string) => a === b || NOTR.includes(a) || NOTR.includes(b) || YAKISIR.includes(`${a} ${b}`) || YAKISIR.includes(`${b} ${a}`);

export type Puan = { yer: number; uyum: number; tamam: number };
export const toplam = (p: Puan) => p.yer + p.uyum + p.tamam;

/** Çocuğun kıyafetine jürinin verdiği çiçekler (her biri 3-5) */
export function puanla(k: Kiyafet, y: Yarisma): Puan {
  const l: [string, number][] = k.susler.map((s) => [s, 0.5]);
  for (const b of PARCALAR) {
    const id = k[b];
    if (id) l.push([id, b === 'elbise' ? 3 : b === 'ust' || b === 'etek' ? 1.5 : 1]);
  }
  const top = l.reduce((a, [, w]) => a + w, 0) || 1;
  const oran = l.reduce((a, [id, w]) => a + (temayaUyar(id, y) ? w : 0), 0) / top;
  const ana = [k.elbise, k.ust, k.etek].filter((x): x is string => !!x).flatMap((x) => bilgi(x).renk);
  const kalan = l.map(([id]) => id).filter((id) => !['elbise', 'ust', 'etek'].includes(bolumu(id) || ''));
  const uyan = kalan.length ? kalan.filter((id) => bilgi(id).renk.some((r) => ana.some((a) => uyar(a, r)))).length / kalan.length : 0.5;
  // gökkuşağı partisinde ölçü renk çokluğu: rengârenk giyinen tam çiçek alır
  const renkli = y.tema === 'r' && new Set(l.flatMap(([id]) => bilgi(id).renk)).size >= 4;
  const tur = (t: string) => k.susler.some((s) => susBul(s)!.tur === t);
  const dolu = [k.ayakkabi, k.eldiven, k.bas || tur('toka') || tur('cicek-sac'), k.tac, k.canta || ['cicek-yaka', 'kolye', 'bros', 'buket'].some(tur)].filter(Boolean).length;
  return {
    yer: oran >= 0.6 ? 5 : oran >= 0.35 ? 4 : 3,
    uyum: renkli || uyan >= 0.75 ? 5 : uyan >= 0.45 ? 4 : 3,
    tamam: dolu >= 5 ? 5 : dolu >= 3 ? 4 : 3,
  };
}

// ---------------- Fıstık ----------------

/** Fıstık'ın giyinme adımı: parça ya da süs (id), komik emoji süsü (ek), o an söylediği cümle (soz) */
export type FAdim = { id?: string; ek?: string; soz?: string };
export type Hal = 'komik' | 'guzel';
const p = (id: string, soz?: string): FAdim => ({ id, soz });
const e = (ek: string): FAdim => ({ ek, soz: 'y_f_' + ek });

const DOLAP: Record<string, Record<Hal, FAdim[]>> = {
  bahar: {
    komik: [p('elbise-kina'), p('ayakkabi-karisik-1', 'y_f_ayakkabi'), p('eldiven-yun'), e('muz'), p('tac-cicek'), p('gul-yaka')],
    guzel: [p('elbise-seftali', 'y_f_dikkat'), p('ayakkabi-pembe'), p('eldiven-yesil'), p('bas-yesil'), p('tac-cicek'), p('gul-yaka')],
  },
  bayram: {
    komik: [p('elbise-nane'), e('corap'), p('ayakkabi-cizme'), p('bas-sari'), e('caydanlik'), p('kolye-boncuk')],
    guzel: [p('elbise-fusya', 'y_f_dikkat'), p('ayakkabi-altin'), p('eldiven-beyaz'), p('bas-fusya'), p('tac-pembe'), p('kolye-kalp')],
  },
  gece: {
    komik: [p('elbise-sari'), p('ayakkabi-karisik-2', 'y_f_ayakkabi'), p('kolye-boncuk'), e('ordek'), p('canta-sepet')],
    guzel: [p('elbise-gece', 'y_f_dikkat'), p('ayakkabi-gumus'), p('eldiven-altin'), p('bas-lacivert'), p('tac-hilal'), p('canta-fener')],
  },
  gokkusagi: {
    komik: [p('elbise-yolcu'), e('supurge'), p('ayakkabi-altin'), e('muz'), p('eldiven-yesil'), p('kolye-inci')],
    guzel: [p('elbise-gokkusagi', 'y_f_dikkat'), p('ayakkabi-mor'), p('eldiven-gokkusagi'), p('toka-papatya'), p('tac-cicek'), p('kolye-boncuk')],
  },
  kis: {
    komik: [p('elbise-seftali'), e('corap'), p('ayakkabi-karisik-3'), e('ordek'), p('canta-sepet'), p('kolye-boncuk')],
    guzel: [p('elbise-turkuaz', 'y_f_dikkat'), p('ayakkabi-gumus'), p('eldiven-yun'), p('bas-beyaz'), p('tac-gumus'), p('kolye-inci')],
  },
  dugun: {
    komik: [p('kazak-lila'), p('etek-puan'), p('ayakkabi-bot'), e('caydanlik'), p('bas-mavi'), e('supurge'), p('tac-altin')],
    guzel: [p('elbise-nedime', 'y_f_dikkat'), p('ayakkabi-gumus'), p('eldiven-beyaz'), p('bas-krem'), p('tac-gumus'), p('buket-beyaz')],
  },
};
export const fistikAdimlari = (y: Yarisma, hal: Hal) => DOLAP[y.id][hal];
export const FISTIK_PUAN: Record<Hal, Puan> = { komik: { yer: 3, uyum: 3, tamam: 4 }, guzel: { yer: 5, uyum: 4, tamam: 5 } };

/** İlk n adımdan sonra Fıstık'ın üstündekiler */
export function fistikKiyafet(adimlar: FAdim[], n: number): { k: Kiyafet; ek: string[] } {
  let k = BOS;
  const ek: string[] = [];
  for (const a of adimlar.slice(0, n)) {
    if (a.ek) ek.push(a.ek);
    if (!a.id) continue;
    const b: Bolum | undefined = a.id.startsWith('ayakkabi-') ? 'ayakkabi' : bolumu(a.id);
    k = b ? giy(k, b, a.id) : susDegistir(k, a.id);
  }
  return { k, ek };
}

/** Çoğu zaman komik giyinir; arada bir çok özenir (ilk yarışmada ve kazandığının hemen ardından değil) */
export function fistikHali(sira: number, kayip: boolean): Hal {
  const zorla = (window as { __fistik?: Hal }).__fistik;
  if (zorla) return zorla;
  return sira > 0 && !kayip && Math.random() < 0.35 ? 'guzel' : 'komik';
}

/** Yarışmadan önce Fıstık'ın kaybettiği parça ve Meryem'in dolabından verebileceği iki tane */
export const KAYIP: ('ayakkabi' | 'tac' | 'eldiven')[] = ['ayakkabi', 'tac', 'eldiven'];
export function yardimSecenek(y: Yarisma, b: Bolum, k: Kiyafet, acik: string[]): [string, string] {
  const l = ANA[b].esyalar.filter((x) => acikMi(x, acik) && x.id !== k[b]).map((x) => x.id);
  const uygun = l.filter((x) => temayaUyar(x, y));
  const a = uygun[0] || l[0];
  return [a, l.find((x) => x !== a)!];
}

/** Yarışma açık mı: ilki hep, sonrakiler bir önceki oynanınca (kazanmak şart değil) */
export const yarismaAcik = (i: number, oynanan: Record<string, { oyna: number }>) => i === 0 || !!oynanan[YARISMALAR[i - 1].id]?.oyna;
