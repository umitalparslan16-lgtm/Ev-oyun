// Hanım Hanımcık: giriş, giydirme (sol/sağ seçim + süs çekmecesi), sahne gösterisi, harita ve duraklar.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { ANA, BOLUMLER, PARCALAR, CEKMECE, giyinik, SUSLER, type Bolum, type Esya, type Kiyafet, resim, onizleme, susDegistir, giy as parcaGiy, karistir, BOS, acikMi } from './katalog';
import { DURAKLAR, durakBul, durakSozleri, type Durak } from './duraklar';
import { DurakEkran, DefterSayfa, Altyazi } from './Durak';
import { Harita } from './Harita';
import { type Asama } from './durum';
import { Meryem, type Pof } from './Meryem';
import { Oda } from './Oda';
import { yukle, sakla, type Durum } from './durum';
import { ayarla, efekt, ilkDokunus, konus, konusmaHazirla, sus } from './ses';

declare const __BUILD__: string;
type Ekran = 'giris' | 'giydir' | 'sahne' | 'harita' | 'durak' | 'defter';
type Adim = Bolum | 'sus';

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

  return (
    <div class={'uygulama ekran-' + ekran}>
      {ekran === 'giris' && <Giris kiyafet={durum.kiyafet} git={git} />}
      {ekran === 'giydir' && <Giydir key={tur} kiyafet={durum.yeniTur ? BOS : durum.kiyafet} giy={giy} git={git} acik={durum.acik} />}
      {ekran === 'harita' && (
        <Harita bitti={durum.bitti} ilerleme={durum.ilerleme} ilkKez={!durum.haritaGordu} sec={durakBasla} git={git}
          gordu={() => setDurum((o) => ({ ...o, haritaGordu: true }))} />
      )}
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

function Parilti({ n = 14 }: { n?: number }) {
  const l = useMemo(
    () => Array.from({ length: n }, () => ({ x: Math.random() * 100, y: Math.random() * 100, d: Math.random() * 4, s: 0.6 + Math.random() * 0.9 })),
    [n]
  );
  return (
    <div class="parilti" aria-hidden="true">
      {l.map((p, i) => (
        <span key={i} style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${p.d}s`, fontSize: `${p.s}em` }}>
          ✦
        </span>
      ))}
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
          <button class="kucuk-dugme" disabled>
            🏆 Yarışma <small>yakında</small>
          </button>
        </div>
      </div>
    </div>
  );
}

/** Bir bölümde sırayla gösterilecek ikililer (karışık listede): 4 eşya → (1,2) (3,4); 5 eşya → (1,2) (3,4) (5,1)… */
function ikili(n: number, p: number): [number, number] {
  const a = (p * 2) % n;
  return [a, (a + 1) % n];
}

type GorevAyar = { durak: Durak; bitir: () => void };

function Giydir({ kiyafet, giy, git, acik, gorev }: {
  kiyafet: Kiyafet; giy: (k: Kiyafet) => void; git: (e: Ekran) => void; acik: string[]; gorev?: GorevAyar;
}) {
  const [adim, setAdim] = useState<Adim>(giyinik(kiyafet) ? 'sus' : 'elbise');
  // Elbise adımında elbise mi, bluz mu, etek mi seçiliyor (bluz/etek hediyeleri açılınca seçim çıkar)
  const [parca, setParca] = useState<'elbise' | 'ust' | 'etek'>(kiyafet.ust || kiyafet.etek ? 'ust' : 'elbise');
  const [sira, setSira] = useState(() => Object.fromEntries(PARCALAR.map((b) => [b, 0])) as Record<Bolum, number>);
  // her giydirme turunda seçenekler başka sırayla gelir
  // hediye eşyaları kutusu açılınca dolaba girer
  const [liste] = useState(
    () => Object.fromEntries(PARCALAR.map((b) => [b, karistir(ANA[b].esyalar.filter((e) => acikMi(e, acik)))])) as Record<Bolum, Esya[]>
  );
  const takimVar = liste.ust.length + liste.etek.length > 0;
  /** Üstteki adımlar: hiç eşyası açılmamış bölüm (ör. çanta, hepsi hediye) görünmez */
  const adimlar = BOLUMLER.filter((b) => liste[b].length);
  /** Elbise adımında gösterilen bölüm */
  const goster = (a: Bolum): Bolum => (a === 'elbise' && takimVar && liste[parca].length ? parca : a);
  const [uyari, setUyari] = useState<string | null>(null);
  const [soz, setSoz] = useState<string | null>(null);
  const [pof, setPof] = useState<Pof[]>([]);
  const [yeniId, setYeniId] = useState<string>();
  const [tepki, setTepki] = useState(0); // odadaki kedi ve kuş her yeni parçada sevinir
  const sayac = useRef(0);
  const ileri = useRef<number>();
  useEffect(() => () => clearTimeout(ileri.current), []);

  const patlat = (id: string) => {
    const anahtar = ++sayac.current;
    setPof((l) => [...l.slice(-3), { anahtar, id }]);
    setYeniId(id);
    setTepki((t) => t + 1);
    window.setTimeout(() => setPof((l) => l.filter((p) => p.anahtar !== anahtar)), 1300);
  };

  /** id null: bu parça olmasın (ör. taçsız) */
  const sec = (b: Bolum, id: string | null) => {
    efekt(id ? 'pof' : 'tik');
    giy(parcaGiy(kiyafet, b, id));
    if (id) patlat(id);
    clearTimeout(ileri.current);
    // seçince kısa bir bakış, sonra sıradaki adım
    ileri.current = window.setTimeout(() => {
      // bluzdan sonra etek (etek giyilmemişse), sonra ayakkabı
      if (b === 'ust' && id && liste.etek.length && !kiyafet.etek) return setParca('etek');
      const i = adimlar.indexOf(b === 'ust' || b === 'etek' ? 'elbise' : b);
      setAdim(i + 1 < adimlar.length ? adimlar[i + 1] : 'sus');
    }, 1100);
  };

  const susSec = (id: string) => {
    const tak = !kiyafet.susler.includes(id);
    efekt(tak ? 'pof' : 'tik');
    giy(susDegistir(kiyafet, id));
    if (tak) patlat(id);
  };

  const adimGit = (a: Adim) => {
    efekt('tik');
    clearTimeout(ileri.current);
    setAdim(a);
  };

  /** Durakta giydirme bitti: şart olan parça yoksa (camide başörtüsü) anne hatırlatır ve o adımı açar */
  const gorevBitir = () => {
    if (!gorev) return;
    const g = gorev.durak.gerek;
    if (g && !kiyafet[g.bolum]) {
      efekt('tik');
      clearTimeout(ileri.current);
      setAdim(g.bolum);
      setUyari(g.bolum);
      setSoz(g.soz);
      konus(g.soz).then(() => setSoz(null));
      return;
    }
    efekt('pof');
    gorev.bitir();
  };

  return (
    <div class="giydir">
      <Parilti n={10} />
      <div class="ust">
        <button class="geri" aria-label={gorev ? 'Haritaya dön' : 'Ana sayfa'} onClick={() => git(gorev ? 'harita' : 'giris')}>
          {gorev ? '🗺️' : '🏠'}
        </button>
        <div class={'adimlar' + (adimlar.length > 5 ? ' cok' : '')}>
          {adimlar.map((b) => (
            <button key={b} class={'adim' + (adim === b ? ' secili' : '') + ((b === 'elbise' ? giyinik(kiyafet) : kiyafet[b]) ? ' tamam' : '') + (uyari === b && !kiyafet[b] ? ' uyari' : '')}
              data-adim={b} onClick={() => adimGit(b)}>
              {ANA[b].simge}
              <span>{ANA[b].ad}</span>
            </button>
          ))}
          <button class={'adim' + (adim === 'sus' ? ' secili' : '')} data-test="adim-sus" onClick={() => adimGit('sus')}>
            ✨<span>Süsle</span>
          </button>
        </div>
      </div>

      {gorev && (
        <div class="gorev-kart" data-test="gorev-kart">
          <span>{gorev.durak.simge}</span>
          {gorev.durak.ipucu}
        </div>
      )}
      {soz && (
        <div class="giydir-altyazi">
          <Altyazi id={soz} />
        </div>
      )}
      <div class="sahne-alani">
        <Oda tepki={tepki} />
        <Meryem kiyafet={kiyafet} pof={pof} yeniId={yeniId} sinif="giydir-meryem" />
      </div>

      <div class="cekmece" data-test="cekmece">
        {/* henüz hiç eşyası açılmamış grup (ör. çanta, çarşı durağından önce) görünmez */}
        {CEKMECE.filter((g) => SUSLER.some((s) => g.turler.includes(s.tur) && acikMi(s, acik))).map((g) => (
          <div class="cekmece-grup" key={g.ad}>
            <div class="cekmece-baslik" title={g.ad}>
              {g.simge}
            </div>
            {SUSLER.filter((s) => g.turler.includes(s.tur) && acikMi(s, acik)).map((s) => (
              <button
                key={s.id}
                class={'sus' + (kiyafet.susler.includes(s.id) ? ' takili' : '')}
                data-sus={s.id}
                aria-label={s.ad}
                aria-pressed={kiyafet.susler.includes(s.id)}
                onClick={() => susSec(s.id)}
              >
                <img src={resim(s.id)} alt="" draggable={false} />
              </button>
            ))}
          </div>
        ))}
      </div>

      <div class="alt">
        {adim !== 'sus' ? (
          <>
            {adim === 'elbise' && takimVar && (
              <div class="parca-sec" data-test="parca-sec">
                {(['elbise', 'ust', 'etek'] as const).filter((b) => liste[b].length).map((b) => (
                  <button key={b} class={'parca' + (parca === b ? ' secili' : '') + (kiyafet[b] ? ' tamam' : '')} data-parca={b}
                    onClick={() => (efekt('tik'), clearTimeout(ileri.current), setParca(b))}>
                    {b === 'etek' ? <EtekSimge /> : ANA[b].simge} {ANA[b].ad}
                  </button>
                ))}
              </div>
            )}
            {(() => {
              const g = goster(adim);
              return (
                <SolSag key={g} bolum={g} liste={liste[g]} p={sira[g]} secili={kiyafet[g]} sec={(id) => sec(g, id)}
                  bos={ANA[g].bos ? () => sec(g, null) : undefined}
                  baska={() => {
                    efekt('tik');
                    setSira((s) => ({ ...s, [g]: s[g] + 1 }));
                  }}
                />
              );
            })()}
          </>
        ) : (
          <div class="sus-alt">
            <p class="ipucu">Yandaki süslere dokun, Meryem'i süsle!</p>
            {gorev ? (
              <button class="buyuk-dugme sahneye" data-test="gorev-bitir" disabled={!giyinik(kiyafet)} onClick={gorevBitir}>
                {gorev.durak.dugme}
              </button>
            ) : (
              <button class="buyuk-dugme sahneye" data-test="sahneye" disabled={!giyinik(kiyafet)} onClick={() => git('sahne')}>
                🌟 Sahneye çık!
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** Etek simgesi (emojisi yok) */
function EtekSimge() {
  return (
    <svg class="etek-simge" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M6 3h8l1 3H5z" fill="#8e44c9" />
      <path d="M5 6h10l3.5 11c-3 1.6-14 1.6-17 0z" fill="#c07ae8" />
      <path d="M8 6l-2 11M12 6l2 11M10 6v11.5" stroke="#8e44c9" stroke-width="0.8" fill="none" />
    </svg>
  );
}

function SolSag({ bolum, liste: l, p, secili, sec, baska, bos }: {
  bolum: Bolum; liste: Esya[]; p: number; secili: string | null; sec: (id: string) => void; baska: () => void; bos?: () => void;
}) {
  const [a, b] = ikili(l.length, p);
  // tek eşya varsa (ör. ilk etek) tek balon
  const ikisi = l.length > 1 ? [l[a], l[b]] : l.slice(0, 1);
  return (
    <div class={'solsag' + (ikisi.length < 2 ? ' tek' : '')} key={p}>
      {ikisi.map((e, i) => (
        <button
          key={e.id}
          class={'balon ' + (i === 0 ? 'sol' : 'sag') + (secili === e.id ? ' secili' : '') + ' ' + bolum}
          data-esya={e.id}
          onClick={() => sec(e.id)}
        >
          <img src={onizleme(e.id)} alt="" draggable={false} />
          <span class="ad">{e.ad}</span>
        </button>
      ))}
      {l.length > 2 && (
        <button class="baska" aria-label="Başka seçenekler" data-test="baska" onClick={baska}>
          🔄
        </button>
      )}
      {bos && (
        <button class="bos-dugme" aria-label={`${ANA[bolum].ad} olmasın`} data-test="bos" onClick={bos}>
          <span>🚫</span>
          <small>{ANA[bolum].bos}</small>
        </button>
      )}
    </div>
  );
}

// ---------------- Sahne ----------------

const SEYIRCI = ['🧕', '👧', '🧕🏻', '👩', '🧕🏽', '👧🏻', '🧕🏼', '👵', '🧕', '👧🏽', '🧕🏻', '👩🏻'];
const TEPKI = ['💖', '🌸', '⭐', '💐', '🌷', '💜', '✨'];
const KONFETI_RENK = ['#b06ad8', '#ff8fc7', '#ffd36b', '#8fd8ff', '#c8a2ff', '#ffffff', '#ff6fa8'];

function Konfeti({ n = 40, anahtar }: { n?: number; anahtar: number }) {
  const l = useMemo(
    () =>
      Array.from({ length: n }, () => ({
        x: Math.random() * 100,
        d: Math.random() * 0.8,
        t: 2.2 + Math.random() * 1.6,
        r: Math.random() * 360,
        c: KONFETI_RENK[Math.floor(Math.random() * KONFETI_RENK.length)],
        w: 6 + Math.random() * 6,
        k: Math.random() < 0.3,
      })),
    [anahtar]
  );
  return (
    <div class="konfeti" key={anahtar} aria-hidden="true">
      {l.map((p, i) => (
        <span
          key={i}
          class={p.k ? 'yuvarlak' : ''}
          style={{ left: `${p.x}%`, background: p.c, width: `${p.w}px`, height: `${p.k ? p.w : p.w * 1.6}px`,
            animationDelay: `${p.d}s`, animationDuration: `${p.t}s`, '--r': `${p.r}deg` }}
        />
      ))}
    </div>
  );
}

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
