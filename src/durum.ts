// Kalıcı durum (localStorage 'hanim-v1'): ayarlar ve Meryem'in son kıyafeti.
import { BOS, PARCALAR, type Kiyafet, esyaBul, bolumu } from './katalog';

/** Bir durağın neresinde kalındı (her bölümden sonra saklanır; çıkılıp girilince oradan sürer) */
export type Asama = 'gorev' | 'giydir' | 'kapi' | 'ic' | 'kapanis' | 'defter' | 'hediye';
export type Ilerleme = { asama: Asama; an: number };

/** Yarışma hatıra fotoğrafı: ikisinin kıyafeti (ek: Fıstık'ın komik süsleri) */
export type Foto = { m: Kiyafet; f: Kiyafet; ek: string[]; gun: string };
export type YarismaKayit = { oyna: number; kazan: number; foto?: Foto };

/**
 * yarisma: yarışma başına kaç kez oynandı/kazanıldı ve son fotoğraf (26 Aralık 2026). yarismaKayip: son yarışmayı Fıstık
 * kazandı (hemen arkasından bir daha kazanmaz).
 * yeniTur: sahnede alkış bitti; bir sonraki giydirme baştan (boş kıyafetle) başlar.
 * acik: hediye kutusundan çıkmış eşyalar (dolapta görünür). bitti: bitirilen duraklar (sırayla).
 * ilerleme: yarım kalan durakların yeri. (17 Aralık 2026; sürüm değişmedi, eksikse boş başlar)
 */
export type Durum = {
  v: 1; muzik: boolean; ses: boolean; kiyafet: Kiyafet; yeniTur?: boolean;
  acik: string[]; bitti: string[]; ilerleme: Record<string, Ilerleme>; haritaGordu?: boolean;
  yarisma: Record<string, YarismaKayit>; yarismaKayip?: boolean;
};
const ANAHTAR = 'hanim-v1';

export function yukle(): Durum {
  const bos: Durum = { v: 1, muzik: true, ses: true, kiyafet: BOS, acik: [], bitti: [], ilerleme: {}, yarisma: {} };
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
    const yarisma: Record<string, YarismaKayit> = {};
    if (d.yarisma && typeof d.yarisma === 'object')
      for (const [k, v] of Object.entries(d.yarisma as Record<string, YarismaKayit>))
        if (v && typeof v === 'object') {
          const f = v.foto;
          const tamam = f && f.m && f.f && Array.isArray(f.m.susler) && Array.isArray(f.f.susler);
          yarisma[k] = { oyna: Number(v.oyna) || 0, kazan: Number(v.kazan) || 0, foto: tamam ? { ...f, ek: dizi(f.ek), gun: String(f.gun || '') } : undefined };
        }
    const acik = dizi(d.acik);
    // giyili kalmış ama henüz açılmamış hediye olmasın (eski kayıtta olamaz; yine de)
    for (const b of PARCALAR) if (kiyafet[b] && esyaBul(kiyafet[b]!)?.hediye && !acik.includes(kiyafet[b]!)) kiyafet[b] = null;
    kiyafet.susler = kiyafet.susler.filter((x) => !esyaBul(x)?.hediye || acik.includes(x));
    return {
      v: 1, muzik: d.muzik !== false, ses: d.ses !== false, kiyafet, yeniTur: d.yeniTur === true,
      acik, bitti: dizi(d.bitti), ilerleme, haritaGordu: d.haritaGordu === true, yarisma, yarismaKayip: d.yarismaKayip === true,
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
