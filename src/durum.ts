// Kalıcı durum (localStorage 'hanim-v1'): ayarlar ve Meryem'in son kıyafeti.
import { BOS, type Kiyafet, esyaBul, bolumu } from './katalog';

export type Durum = { v: 1; muzik: boolean; ses: boolean; kiyafet: Kiyafet };
const ANAHTAR = 'hanim-v1';

export function yukle(): Durum {
  const bos: Durum = { v: 1, muzik: true, ses: true, kiyafet: BOS };
  try {
    const d = JSON.parse(localStorage.getItem(ANAHTAR) || 'null');
    if (!d || d.v !== 1) return bos;
    const k = d.kiyafet || BOS;
    // artık olmayan bir eşya kalmışsa at
    const var_ = (id: unknown) => (typeof id === 'string' && esyaBul(id) ? id : null);
    const susler: string[] = Array.isArray(k.susler) ? k.susler.filter((x: unknown) => var_(x)) : [];
    // eskiden taç çekmecedeydi (süs); artık sol/sağ seçimle giyilen bir parça
    const tac = var_(k.tac) && bolumu(k.tac) === 'tac' ? k.tac : susler.find((x) => bolumu(x) === 'tac') || null;
    return {
      v: 1,
      muzik: d.muzik !== false,
      ses: d.ses !== false,
      kiyafet: {
        elbise: var_(k.elbise),
        ayakkabi: var_(k.ayakkabi),
        tac,
        susler: susler.filter((x) => !bolumu(x)),
      },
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
