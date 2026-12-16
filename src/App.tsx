// Hanım Hanımcık: giriş, giydirme (sol/sağ seçim + süs çekmecesi) ve sahne gösterisi.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { ANA, BOLUMLER, CEKMECE, SUSLER, type Bolum, type Esya, type Kiyafet, resim, onizleme, susDegistir, giy as parcaGiy, karistir, BOS } from './katalog';
import { Meryem, type Pof } from './Meryem';
import { Oda } from './Oda';
import { yukle, sakla, type Durum } from './durum';
import { ayarla, efekt, ilkDokunus } from './ses';

declare const __BUILD__: string;
type Ekran = 'giris' | 'giydir' | 'sahne';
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
  const giy = (k: Kiyafet) => setDurum((d) => ({ ...d, kiyafet: k }));
  const git = (e: Ekran) => {
    efekt('tik');
    // sahnede alkış bittiyse yeni giydirme baştan başlar: kıyafet sıfır, seçenekler yeniden karışır
    if (e === 'giydir' && durum.yeniTur) {
      setDurum((d) => ({ ...d, kiyafet: BOS, yeniTur: false }));
      setTur((t) => t + 1);
    }
    setEkran(e);
  };

  return (
    <div class={'uygulama ekran-' + ekran}>
      {ekran === 'giris' && <Giris kiyafet={durum.kiyafet} git={git} />}
      {ekran === 'giydir' && <Giydir key={tur} kiyafet={durum.yeniTur ? BOS : durum.kiyafet} giy={giy} git={git} />}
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
          <button class="kucuk-dugme" disabled>
            🗺️ Harita <small>yakında</small>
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

function Giydir({ kiyafet, giy, git }: { kiyafet: Kiyafet; giy: (k: Kiyafet) => void; git: (e: Ekran) => void }) {
  const [adim, setAdim] = useState<Adim>(kiyafet.elbise ? 'sus' : 'elbise');
  const [sira, setSira] = useState(() => Object.fromEntries(BOLUMLER.map((b) => [b, 0])) as Record<Bolum, number>);
  // her giydirme turunda seçenekler başka sırayla gelir
  const [liste] = useState(() => Object.fromEntries(BOLUMLER.map((b) => [b, karistir(ANA[b].esyalar)])) as Record<Bolum, Esya[]>);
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
      const i = BOLUMLER.indexOf(b);
      setAdim(i + 1 < BOLUMLER.length ? BOLUMLER[i + 1] : 'sus');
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

  return (
    <div class="giydir">
      <Parilti n={10} />
      <div class="ust">
        <button class="geri" aria-label="Ana sayfa" onClick={() => git('giris')}>
          🏠
        </button>
        <div class="adimlar">
          {BOLUMLER.map((b) => (
            <button key={b} class={'adim' + (adim === b ? ' secili' : '') + (kiyafet[b] ? ' tamam' : '')} onClick={() => adimGit(b)}>
              {ANA[b].simge}
              <span>{ANA[b].ad}</span>
            </button>
          ))}
          <button class={'adim' + (adim === 'sus' ? ' secili' : '')} data-test="adim-sus" onClick={() => adimGit('sus')}>
            ✨<span>Süsle</span>
          </button>
        </div>
      </div>

      <div class="sahne-alani">
        <Oda tepki={tepki} />
        <Meryem kiyafet={kiyafet} pof={pof} yeniId={yeniId} sinif="giydir-meryem" />
      </div>

      <div class="cekmece" data-test="cekmece">
        {CEKMECE.map((g) => (
          <div class="cekmece-grup" key={g.ad}>
            <div class="cekmece-baslik" title={g.ad}>
              {g.simge}
            </div>
            {SUSLER.filter((s) => g.turler.includes(s.tur)).map((s) => (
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
          <SolSag key={adim} bolum={adim} liste={liste[adim]} p={sira[adim]} secili={kiyafet[adim]} sec={(id) => sec(adim, id)}
            bos={ANA[adim].bos ? () => sec(adim, null) : undefined}
            baska={() => {
              efekt('tik');
              setSira((s) => ({ ...s, [adim]: s[adim] + 1 }));
            }}
          />
        ) : (
          <div class="sus-alt">
            <p class="ipucu">Yandaki süslere dokun, Meryem'i süsle!</p>
            <button class="buyuk-dugme sahneye" data-test="sahneye" disabled={!kiyafet.elbise} onClick={() => git('sahne')}>
              🌟 Sahneye çık!
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function SolSag({ bolum, liste: l, p, secili, sec, baska, bos }: {
  bolum: Bolum; liste: Esya[]; p: number; secili: string | null; sec: (id: string) => void; baska: () => void; bos?: () => void;
}) {
  const [a, b] = ikili(l.length, p);
  const ikisi = [l[a], l[b]];
  return (
    <div class="solsag" key={p}>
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
      <button class="baska" aria-label="Başka seçenekler" data-test="baska" onClick={baska}>
        🔄
      </button>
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
