// Kalıcı durum (localStorage 'hanim-v1'): ayarlar ve Meryem'in son kıyafeti.
import { BOS, BOLUMLER, type Kiyafet, esyaBul, bolumu } from './katalog';

/** yeniTur: sahnede alkış bitti; bir sonraki giydirme baştan (boş kıyafetle) başlar */
export type Durum = { v: 1; muzik: boolean; ses: boolean; kiyafet: Kiyafet; yeniTur?: boolean };
const ANAHTAR = 'hanim-v1';

export function yukle(): Durum {
  const bos: Durum = { v: 1, muzik: true, ses: true, kiyafet: BOS };
  try {
    const d = JSON.parse(localStorage.getItem(ANAHTAR) || 'null');
    if (!d || d.v !== 1) return bos;
    const k = d.kiyafet || BOS;
    // artık olmayan bir eşya kalmışsa at
    const var_ = (id: unknown): id is string => typeof id === 'string' && !!esyaBul(id);
    const susler: string[] = Array.isArray(k.susler) ? k.susler.filter(var_) : [];
    // eskiden taç ve başörtüsü çekmecedeydi (süs); artık sol/sağ seçimle giyilen parçalar: oraya taşınır
    const kiyafet = { ...BOS };
    for (const b of BOLUMLER) kiyafet[b] = var_(k[b]) && bolumu(k[b]) === b ? k[b] : susler.find((x) => bolumu(x) === b) || null;
    kiyafet.susler = susler.filter((x) => !bolumu(x));
    if (kiyafet.bas) kiyafet.susler = kiyafet.susler.filter((x) => !x.startsWith('toka'));
    return { v: 1, muzik: d.muzik !== false, ses: d.ses !== false, kiyafet, yeniTur: d.yeniTur === true };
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
