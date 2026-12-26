// Hanım Hanımcık: giriş, giydirme (sol/sağ seçim + süs çekmecesi), sahne gösterisi, harita ve duraklar.
import { useEffect, useRef, useState } from 'preact/hooks';
import { type Kiyafet, BOS } from './katalog';
import { DURAKLAR, durakBul, durakSozleri } from './duraklar';
import { DurakEkran, DefterSayfa, Altyazi } from './Durak';
import { Harita } from './Harita';
import { type Asama } from './durum';
import { Meryem } from './Meryem';
import { Giydir } from './Giydir';
import { Parilti, Konfeti } from './Efektler';
import { YarismaSalonu } from './Yarisma';
import { yukle, sakla, type Durum, type Foto } from './durum';
import { ayarla, efekt, ilkDokunus, konus, konusmaHazirla, sus } from './ses';

declare const __BUILD__: string;
export type Ekran = 'giris' | 'giydir' | 'sahne' | 'harita' | 'durak' | 'defter' | 'yarisma';

export function App() {
  const [durum, setDurum] = useState<Durum>(yukle);
  const [ekran, setEkran] = useState<Ekran>('giris');
  const [ayarAcik, setAyarAcik] = useState(false);

  useEffect(() => {
    sakla(durum);
    ayarla(durum.muzik, durum.ses);
  }, [durum]);

  useEffect(() => {
    const f = () => ilkDokunus();
    window.addEventListener('pointerdown', f, { capture: true });
    return () => window.removeEventListener('pointerdown', f, { capture: true });
  }, []);

  const [tur, setTur] = useState(0);
  const [durakId, setDurakId] = useState<string | null>(null);
  const durak = durakId ? durakBul(durakId) : undefined;
  const ilerleme = durak ? durum.ilerleme[durak.id] || { asama: 'gorev' as Asama, an: 0 } : undefined;
  const giy = (k: Kiyafet) => setDurum((d) => ({ ...d, kiyafet: k }));
  const git = (e: Ekran) => {
    efekt('tik');
    sus();
    // sahnede alkış bittiyse yeni giydirme baştan başlar: kıyafet sıfır, seçenekler yeniden karışır
    if (e === 'giydir' && durum.yeniTur) {
      setDurum((d) => ({ ...d, kiyafet: BOS, yeniTur: false }));
      setTur((t) => t + 1);
    }
    setEkran(e);
  };

  /** Haritada bir durağa girince: yarım kaldıysa oradan, değilse baştan (temiz kıyafetle) */
  const durakBasla = (id: string) => {
    const d = durakBul(id)!;
    konusmaHazirla(['g_hediye', 'g_dolap', 'g_defter', ...durakSozleri(d)]);
    setDurakId(id);
    const il = durum.ilerleme[id];
    // hediyesi açılmış (an 1) durak yeniden oynanırsa baştan başlar
    if (!il || (il.asama === 'hediye' && il.an === 1)) {
      setDurum((o) => ({ ...o, kiyafet: BOS, yeniTur: false, ilerleme: { ...o.ilerleme, [id]: { asama: 'gorev', an: 0 } } }));
      setTur((t) => t + 1);
    }
    setEkran('durak');
  };
  const ilerle = (asama: Asama, an = 0) =>
    setDurum((o) => (durakId ? { ...o, ilerleme: { ...o.ilerleme, [durakId]: { asama, an } } } : o));
  /** Hediye kutusu açılınca: eşyalar dolaba, durak biter (bir sonraki açılır).
   *  İlerleme 'hediye' an 1 olarak kalır: ekran açık hediyeleri göstermeye devam eder. */
  const hediyeAc = () =>
    setDurum((o) =>
      !durak
        ? o
        : {
            ...o,
            acik: [...o.acik, ...durak.hediyeler!.filter((h) => !o.acik.includes(h))],
            bitti: o.bitti.includes(durak.id) ? o.bitti : [...o.bitti, durak.id],
            ilerleme: { ...o.ilerleme, [durak.id]: { asama: 'hediye', an: 1 } },
          }
    );

  /** Yarışma bitince: oynandı/kazandı ve hatıra fotoğrafı (kazanınca ya da ilk oynayışta yenilenir) */
  const yarismaKaydet = (id: string, kazandi: boolean, foto: Foto) =>
    setDurum((o) => {
      const e = o.yarisma[id] || { oyna: 0, kazan: 0 };
      return { ...o, yarismaKayip: !kazandi, yarisma: { ...o.yarisma, [id]: { oyna: e.oyna + 1, kazan: e.kazan + (kazandi ? 1 : 0), foto } } };
    });
  const ac = (id: string) => setDurum((o) => (o.acik.includes(id) ? o : { ...o, acik: [...o.acik, id] }));

  return (
    <div class={'uygulama ekran-' + ekran}>
      {ekran === 'giris' && <Giris kiyafet={durum.kiyafet} git={git} />}
      {ekran === 'giydir' && <Giydir key={tur} kiyafet={durum.yeniTur ? BOS : durum.kiyafet} giy={giy} git={git} acik={durum.acik} />}
      {ekran === 'harita' && (
        <Harita bitti={durum.bitti} ilerleme={durum.ilerleme} ilkKez={!durum.haritaGordu} sec={durakBasla} git={git}
          gordu={() => setDurum((o) => ({ ...o, haritaGordu: true }))} />
      )}
      {ekran === 'yarisma' && <YarismaSalonu durum={durum} kaydet={yarismaKaydet} ac={ac} cik={() => git('giris')} />}
      {ekran === 'defter' && <Defter bitti={durum.bitti} git={git} />}
      {ekran === 'durak' && durak && ilerleme && (ilerleme.asama === 'giydir' ? (
        <Giydir key={'d' + tur} kiyafet={durum.kiyafet} giy={giy} git={git} acik={durum.acik}
          gorev={{ durak, bitir: () => ilerle(durak.kapi ? 'kapi' : 'ic', 0) }} />
      ) : (
        <DurakEkran key={durak.id + ilerleme.asama} durak={durak} asama={ilerleme.asama} an={ilerleme.an} kiyafet={durum.kiyafet}
          ilerle={ilerle} hediyeAc={hediyeAc} cik={() => git('harita')}
          giydir={() => {
            setDurum((o) => ({ ...o, yeniTur: false }));
            setTur((t) => t + 1);
            git('giydir');
          }} />
      ))}
      {ekran === 'sahne' && <Sahne kiyafet={durum.kiyafet} git={git} bitir={() => setDurum((d) => ({ ...d, yeniTur: true }))} />}
      <button class="ayar-dugme" aria-label="Ayarlar" onClick={() => (efekt('tik'), setAyarAcik(true))}>
        ⚙️
      </button>
      {ayarAcik && (
        <Ayarlar
          durum={durum}
          degistir={(d) => setDurum((o) => ({ ...o, ...d }))}
          kapat={() => (efekt('tik'), setAyarAcik(false))}
        />
      )}
    </div>
  );
}

function Giris({ kiyafet, git }: { kiyafet: Kiyafet; git: (e: Ekran) => void }) {
  return (
    <div class="giris">
      <Parilti n={18} />
      <h1 class="baslik">
        <span>Hanım</span>
        <span>Hanımcık</span>
      </h1>
      <Meryem kiyafet={kiyafet} sinif="giris-meryem" />
      <div class="giris-dugmeler">
        <button class="buyuk-dugme" data-test="giydir" onClick={() => git('giydir')}>
          👗 Giydir
        </button>
        <div class="yakinda-sira">
          <button class="kucuk-dugme" data-test="harita-dugme" onClick={() => git('harita')}>
            🗺️ Harita
          </button>
          <button class="kucuk-dugme" data-test="yarisma-dugme" onClick={() => git('yarisma')}>
            🏆 Yarışma
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------- Sahne ----------------

const SEYIRCI = ['🧕', '👧', '🧕🏻', '👩', '🧕🏽', '👧🏻', '🧕🏼', '👵', '🧕', '👧🏽', '🧕🏻', '👩🏻'];
const TEPKI = ['💖', '🌸', '⭐', '💐', '🌷', '💜', '✨'];
type Ucan = { anahtar: number; e: string; x: number; buyuk?: boolean };

function Sahne({ kiyafet, git, bitir }: { kiyafet: Kiyafet; git: (e: Ekran) => void; bitir: () => void }) {
  const [destek, setDestek] = useState(0); // 0-100
  const [ucan, setUcan] = useState<Ucan[]>([]);
  const [konfeti, setKonfeti] = useState(1);
  const [bitti, setBitti] = useState(false);
  const sayac = useRef(0);

  const ucur = (e: string, x: number, buyuk = false) => {
    const anahtar = ++sayac.current;
    setUcan((l) => [...l.slice(-24), { anahtar, e, x, buyuk }]);
    window.setTimeout(() => setUcan((l) => l.filter((u) => u.anahtar !== anahtar)), 2600);
  };

  useEffect(() => {
    efekt('alkis');
    // seyirciler kendiliğinden kalp ve çiçek atar
    const t = window.setInterval(() => ucur(TEPKI[Math.floor(Math.random() * TEPKI.length)], 8 + Math.random() * 84), 650);
    return () => clearInterval(t);
  }, []);

  // ölçer dolunca kalp yerinde kalır (çocuk kalp atmaya devam edebilir); düğmeler kalbin yerinde değil, yanlarda ve
  // biraz bekleyip çıkar: art arda dokunurken yanlışlıkla "Yeniden giydir"e basılıp başa dönülüyordu (16 Aralık 2026)
  const [dugmeler, setDugmeler] = useState(false);
  useEffect(() => {
    if (!bitti) return;
    const t = window.setTimeout(() => setDugmeler(true), (window as { __dugmeBekle?: number }).__dugmeBekle ?? 2000);
    return () => clearTimeout(t);
  }, [bitti]);

  const kalp = () => {
    efekt('tik');
    ucur('💖', 42 + Math.random() * 16, true);
    if (bitti) return;
    setDestek((d) => {
      const y = Math.min(100, d + 10);
      if (y >= 100 && d < 100) {
        window.setTimeout(() => {
          setBitti(true);
          bitir();
          setKonfeti((k) => k + 1);
          efekt('alkis');
        }, 250);
      }
      return y;
    });
  };

  return (
    <div class={'sahne' + (bitti ? ' bitti' : '')}>
      <div class="perde sol" />
      <div class="perde sag" />
      <div class="sacak" />
      <div class="isik i1" />
      <div class="isik i2" />
      <div class="isik i3" />
      <div class="zemin-isik" />
      <Meryem kiyafet={kiyafet} sinif="sahne-meryem" />
      <Konfeti anahtar={konfeti} n={bitti ? 70 : 40} />
      <div class="ucanlar" aria-hidden="true">
        {ucan.map((u) => (
          <span key={u.anahtar} class={'ucan' + (u.buyuk ? ' buyuk' : '')} style={{ left: `${u.x}%` }}>
            {u.e}
          </span>
        ))}
      </div>
      <div class="seyirci" aria-hidden="true">
        {[SEYIRCI.slice(0, 6), SEYIRCI.slice(6)].map((yan, j) => (
          <div class="seyirci-yan" key={j}>
            {yan.map((s, i) => (
              <span key={i} style={{ animationDelay: `${((i + j * 3) * 0.17) % 1}s` }}>
                {s}
              </span>
            ))}
          </div>
        ))}
      </div>
      {!bitti ? (
        <div class="destek-ust">
          <div class="olcer" data-test="olcer">
            <div class="dolu" style={{ width: `${destek}%` }} />
          </div>
          <p class="ipucu acik">Kalbe dokun, Meryem'i alkışlat!</p>
        </div>
      ) : (
        <div class="final" data-test="final">
          <div class="pankart">
            <b>Maşallah!</b>
            <span>Meryem çok güzel olmuş 🌸</span>
          </div>
        </div>
      )}
      <button class="kalp-dugme" data-test="kalp" aria-label="Kalp gönder" onClick={kalp}>
        💖
      </button>
      {dugmeler && (
        <>
          <button class="final-dugme sol" data-test="yeniden" onClick={() => git('giydir')}>
            <span>👗</span>
            Yeniden giydir
          </button>
          <button class="final-dugme sag" data-test="anasayfa" onClick={() => git('giris')}>
            <span>🏠</span>
            Ana sayfa
          </button>
        </>
      )}
      <button class="geri sahne-geri" aria-label="Geri" onClick={() => git('giydir')}>
        ⬅️
      </button>
    </div>
  );
}

// ---------------- Edep Defteri ----------------

function Defter({ bitti, git }: { bitti: string[]; git: (e: Ekran) => void }) {
  const [soz, setSoz] = useState<string | null>(null);
  const sayfalar = DURAKLAR.filter((d) => bitti.includes(d.id) && d.kelime);
  useEffect(() => () => sus(), []);
  return (
    <div class="defter" data-test="defter-ekran">
      <div class="harita-ust">
        <button class="geri" aria-label="Haritaya dön" onClick={() => git('harita')}>
          🗺️
        </button>
        <h2>📖 Edep Defterim</h2>
        <span />
      </div>
      <div class="defter-liste">
        {sayfalar.length === 0 && <p class="defter-bos">Durakları bitirdikçe defterin dolacak. 🌸</p>}
        {sayfalar.map((d) => (
          <DefterSayfa key={d.id} durak={d} onClick={() => (setSoz(d.defterSoz!), konus(d.defterSoz!))} />
        ))}
      </div>
      {soz && (
        <div class="harita-altyazi">
          <Altyazi id={soz} />
        </div>
      )}
    </div>
  );
}

// ---------------- Ayarlar ----------------

function Ayarlar({ durum, degistir, kapat }: { durum: Durum; degistir: (d: Partial<Durum>) => void; kapat: () => void }) {
  return (
    <div class="perde-arka" onClick={kapat}>
      <div class="pencere" onClick={(e) => e.stopPropagation()}>
        <h2>Ayarlar</h2>
        <label class="anahtar">
          <span>🎵 Müzik</span>
          <input type="checkbox" data-test="muzik" checked={durum.muzik} onChange={(e) => degistir({ muzik: e.currentTarget.checked })} />
          <i />
        </label>
        <label class="anahtar">
          <span>🔔 Sesler</span>
          <input type="checkbox" data-test="sesler" checked={durum.ses} onChange={(e) => degistir({ ses: e.currentTarget.checked })} />
          <i />
        </label>
        <button class="kucuk-dugme" data-test="cikar" onClick={() => (degistir({ kiyafet: BOS }), kapat())}>
          🤍 Kıyafetleri çıkar
        </button>
        <button class="buyuk-dugme" onClick={kapat}>
          Tamam
        </button>
        <p class="surum">Sürüm: {__BUILD__}</p>
      </div>
    </div>
  );
}
