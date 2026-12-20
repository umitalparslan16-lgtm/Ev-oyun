// Kalıcı durum (localStorage 'hanim-v1'): ayarlar ve Meryem'in son kıyafeti.
import { BOS, PARCALAR, type Kiyafet, esyaBul, bolumu } from './katalog';

/** Bir durağın neresinde kalındı (her bölümden sonra saklanır; çıkılıp girilince oradan sürer) */
export type Asama = 'gorev' | 'giydir' | 'kapi' | 'ic' | 'kapanis' | 'defter' | 'hediye';
export type Ilerleme = { asama: Asama; an: number };

/**
 * yeniTur: sahnede alkış bitti; bir sonraki giydirme baştan (boş kıyafetle) başlar.
 * acik: hediye kutusundan çıkmış eşyalar (dolapta görünür). bitti: bitirilen duraklar (sırayla).
 * ilerleme: yarım kalan durakların yeri. (17 Aralık 2026; sürüm değişmedi, eksikse boş başlar)
 */
export type Durum = {
  v: 1; muzik: boolean; ses: boolean; kiyafet: Kiyafet; yeniTur?: boolean;
  acik: string[]; bitti: string[]; ilerleme: Record<string, Ilerleme>; haritaGordu?: boolean;
};
const ANAHTAR = 'hanim-v1';

export function yukle(): Durum {
  const bos: Durum = { v: 1, muzik: true, ses: true, kiyafet: BOS, acik: [], bitti: [], ilerleme: {} };
  try {
    const d = JSON.parse(localStorage.getItem(ANAHTAR) || 'null');
    if (!d || d.v !== 1) return bos;
    const k = d.kiyafet || BOS;
    // artık olmayan bir eşya kalmışsa at
    const var_ = (id: unknown): id is string => typeof id === 'string' && !!esyaBul(id);
    const susler: string[] = Array.isArray(k.susler) ? k.susler.filter(var_) : [];
    // eskiden taç ve başörtüsü çekmecedeydi (süs); artık sol/sağ seçimle giyilen parçalar: oraya taşınır
    const kiyafet = { ...BOS };
    for (const b of PARCALAR) kiyafet[b] = var_(k[b]) && bolumu(k[b]) === b ? k[b] : susler.find((x) => bolumu(x) === b) || null;
    kiyafet.susler = susler.filter((x) => !bolumu(x));
    if (kiyafet.elbise) kiyafet.ust = kiyafet.etek = null;
    if (kiyafet.bas) kiyafet.susler = kiyafet.susler.filter((x) => !x.startsWith('toka'));
    const dizi = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : []);
    const ilerleme: Record<string, Ilerleme> = {};
    if (d.ilerleme && typeof d.ilerleme === 'object')
      for (const [k, v] of Object.entries(d.ilerleme as Record<string, Ilerleme>))
        if (v && typeof v.asama === 'string') ilerleme[k] = { asama: v.asama, an: Number(v.an) || 0 };
    const acik = dizi(d.acik);
    // giyili kalmış ama henüz açılmamış hediye olmasın (eski kayıtta olamaz; yine de)
    for (const b of PARCALAR) if (kiyafet[b] && esyaBul(kiyafet[b]!)?.hediye && !acik.includes(kiyafet[b]!)) kiyafet[b] = null;
    kiyafet.susler = kiyafet.susler.filter((x) => !esyaBul(x)?.hediye || acik.includes(x));
    return {
      v: 1, muzik: d.muzik !== false, ses: d.ses !== false, kiyafet, yeniTur: d.yeniTur === true,
      acik, bitti: dizi(d.bitti), ilerleme, haritaGordu: d.haritaGordu === true,
    };
  } catch {
    return bos;
  }
}

export function sakla(d: Durum) {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(d));
  } catch {
    /* yer yoksa ilerleme yalnız bu açılışta kalır */
  }
}
