// Yarışma salonu (26 Aralık 2026). Akış: salon (6 perde) → tanıtım → giydirme (aynada Fıstık da giyinir) → Fıstık'a yardım
// → gösteri (podyum, jüri, sonuç, hatıra fotoğrafı) → sürpriz. Kurallar ve puan src/yarismalar.ts.
// Testlerde window.__yarisHiz (beklemelerin çarpanı) ve window.__fistik ('komik' | 'guzel').
import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { BOS, type Bolum, esyaBul, giy as parcaGiy, type Kiyafet, onizleme } from './katalog';
import { KONUSMA } from './duraklar';
import { Altyazi } from './Durak';
import { Konfeti, Parilti } from './Efektler';
import { Giydir } from './Giydir';
import { Meryem } from './Meryem';
import { type Durum, type Foto } from './durum';
import { efekt, konus, konusmaHazirla, muzikHiz, sus } from './ses';
import {
  type FAdim, FISTIK_PUAN, FISTIK_TOKA, fistikAdimlari, fistikHali, fistikKiyafet, KAYIP, type Puan, puanla, temayaUyar, toplam,
  type Yarisma, yardimSecenek, yarismaAcik, YARISMALAR,
} from './yarismalar';

const hiz = () => (window as { __yarisHiz?: number }).__yarisHiz ?? 1;

/** Kendiliğinden ilerleyen anlatım: cümle + altyazı, beklemeler. Ekrandan çıkılınca hepsi durur. */
function useAkis() {
  const [id, setId] = useState<string | null>(null);
  const canli = useRef(true);
  const yeniden = useRef<Promise<void> | null>(null);
  useEffect(() => () => ((canli.current = false), sus()), []);
  const denetle = () => {
    if (!canli.current) throw new Error('kapandı');
  };
  const bekle = async (ms: number) => {
    await new Promise((r) => setTimeout(r, ms * hiz()));
    denetle();
  };
  const soyle = async (k: string) => {
    denetle();
    setId(k);
    const t = Date.now();
    await konus(k);
    // altyazıya dokunulup cümle yeniden dinleniyorsa akış onu bekler
    while (yeniden.current) {
      const y = yeniden.current;
      yeniden.current = null;
      await y;
    }
    denetle();
    // ses kapalıysa cümle okunacak kadar ekranda kalsın
    const gecen = Date.now() - t;
    await bekle(gecen < 500 ? 900 + KONUSMA[k][1].length * 55 : 200);
  };
  const tekrar = () => {
    if (id) yeniden.current = konus(id);
  };
  const basla = (f: () => Promise<void>) => void f().catch(() => {});
  return { id, soyle, bekle, tekrar, basla };
}

// ---------------- Salon ----------------

export function YarismaSalonu({ durum, kaydet, ac, cik }: {
  durum: Durum; kaydet: (id: string, kazandi: boolean, foto: Foto) => void; ac: (id: string) => void; cik: () => void;
}) {
  const [secili, setSecili] = useState<string | null>(null);
  const [tur, setTur] = useState(0);
  useEffect(() => {
    muzikHiz(1.07);
    return () => muzikHiz(1);
  }, []);
  const y = YARISMALAR.find((x) => x.id === secili);
  if (y)
    return (
      <Yarismak key={y.id + tur} y={y} durum={durum} kaydet={kaydet} ac={ac}
        salon={() => (efekt('tik'), sus(), setSecili(null))} yeniden={() => (efekt('tik'), sus(), setTur((t) => t + 1))} />
    );
  return <Salon durum={durum} cik={cik} sec={(id) => (efekt('pof'), sus(), setSecili(id))} />;
}

function Salon({ durum, sec, cik }: { durum: Durum; sec: (id: string) => void; cik: () => void }) {
  const { id, soyle, tekrar, basla } = useAkis();
  const [foto, setFoto] = useState<string | null>(null);
  const [sallanan, setSallanan] = useState<string | null>(null);
  useEffect(() => {
    basla(() => soyle('y_lobi'));
  }, []);
  const f = foto ? YARISMALAR.find((x) => x.id === foto)! : null;
  return (
    <div class="salon" data-test="salon">
      <div class="salon-isik s1" />
      <div class="salon-isik s2" />
      <Parilti n={16} />
      <div class="salon-ust">
        <button class="geri" aria-label="Ana sayfa" data-test="salon-cik" onClick={cik}>
          🏠
        </button>
        <h2>🏆 Yarışma Salonu</h2>
        <span />
      </div>
      <Altyazi id={id} tekrar={tekrar} />
      <div class="perdeler">
        {YARISMALAR.map((y, i) => {
          const acik = yarismaAcik(i, durum.yarisma);
          const k = durum.yarisma[y.id];
          return (
            <div class={'perde-kart' + (acik ? '' : ' kilitli') + (acik && !k?.oyna ? ' yeni' : '') + (sallanan === y.id ? ' salla' : '')} key={y.id}>
              <button class="perde-ic" data-yarisma={y.id} aria-disabled={!acik} aria-label={y.ad}
                onClick={() => {
                  if (acik) return sec(y.id);
                  efekt('tik');
                  setSallanan(y.id);
                  window.setTimeout(() => setSallanan(null), 500);
                }}>
                <img src={`./yarisma/${y.id}.webp`} alt="" draggable={false} />
                <i class="kp sol" />
                <i class="kp sag" />
                <i class="kp-sacak" />
                <b>{acik ? y.simge : '🔒'}</b>
                <span>{y.ad}</span>
              </button>
              {k?.foto && (
                <button class="kart-foto" data-test={'foto-' + y.id} aria-label={`${y.ad} fotoğrafı`} onClick={() => (efekt('tik'), setFoto(y.id))}>
                  📸
                </button>
              )}
              {!!k?.kazan && <em class="kart-rozet" aria-label="Kazandın">🌷</em>}
            </div>
          );
        })}
      </div>
      {f && (
        <div class="foto-arka" data-test="foto-ac" onClick={() => setFoto(null)}>
          <Polaroid y={f} foto={durum.yarisma[f.id].foto!} />
          <button class="kucuk-dugme" onClick={() => setFoto(null)}>
            Kapat
          </button>
        </div>
      )}
    </div>
  );
}

/** Hatıra fotoğrafı: ikisi yan yana, arkada sahne */
function Polaroid({ y, foto }: { y: Yarisma; foto: Foto }) {
  return (
    <div class="polaroid" data-test="polaroid" onClick={(e) => e.stopPropagation()}>
      <div class="polaroid-resim">
        <img class="polaroid-arka" src={`./yarisma/${y.id}.webp`} alt="" />
        <Meryem kiyafet={foto.m} yuz="sevinc" sinif="pol-kiz sol" />
        <Meryem kiyafet={foto.f} kim="fistik" ek={foto.ek} sinif="pol-kiz sag" />
      </div>
      <p>
        {y.simge} {y.ad}
      </p>
      <small>
        Meryem ve Fıstık{foto.gun ? ` · ${foto.gun}` : ''}
      </small>
    </div>
  );
}

// ---------------- Bir yarışma ----------------

type Asama = 'tanitim' | 'giydir' | 'yardim' | 'gosteri' | 'odul';
type FHal = { k: Kiyafet; ek: string[] };

function Yarismak({ y, durum, kaydet, ac, salon, yeniden }: {
  y: Yarisma; durum: Durum; kaydet: (id: string, kazandi: boolean, foto: Foto) => void; ac: (id: string) => void; salon: () => void; yeniden: () => void;
}) {
  const sira = YARISMALAR.indexOf(y);
  const [asama, setAsama] = useState<Asama>('tanitim');
  const [kiyafet, setKiyafet] = useState<Kiyafet>(BOS);
  // yarışma başlarken belli olur; kayıt değişince (sonuçta) değişmesin
  const [hal] = useState(() => fistikHali(sira, !!durum.yarismaKayip));
  const [baslangicAcik] = useState(durum.acik);
  const adimlar = useMemo(() => fistikAdimlari(y, hal), [y, hal]);
  const [n, setN] = useState(0);
  const [verilen, setVerilen] = useState<string | null>(null);
  const [kazandi, setKazandi] = useState(false);
  const kayip = KAYIP[sira % KAYIP.length];
  const tam = useMemo(() => fistikKiyafet(adimlar, adimlar.length), [adimlar]);
  const fistik: FHal = useMemo(() => {
    const k = parcaGiy(tam.k, kayip, verilen);
    return { k, ek: tam.ek };
  }, [tam, verilen]);

  useEffect(() => {
    konusmaHazirla([
      y.soz, y.fistikSoz, ...adimlar.filter((a) => a.soz).map((a) => a.soz!), 'y_f_yardim_' + kayip, 'y_yardim', 'y_f_sagol', 'y_f_yuru1', 'y_f_yuru2',
      'y_yer_5', 'y_yer_4', 'y_yer_f', 'y_uyum_5', 'y_uyum_4', 'y_uyum_f', 'y_tamam_5', 'y_tamam_4', 'y_tamam_f',
      'y_kazan_m', 'y_kazan_f', 'y_f_tebrik', 'y_f_kazan', 'y_ders_m', 'y_ders_f', 'y_f_toka', 'y_f_foto', 'g_hediye',
    ]);
  }, []);

  if (asama === 'tanitim') return <Tanitim y={y} salon={salon} basla={() => (efekt('pof'), setAsama('giydir'))} />;
  if (asama === 'giydir')
    return (
      <YarisGiydir y={y} kiyafet={kiyafet} giy={setKiyafet} acik={baslangicAcik} adimlar={adimlar} n={n} ilerle={() => setN((x) => Math.min(x + 1, adimlar.length))}
        salon={salon} bitir={() => setAsama('yardim')} />
    );
  if (asama === 'yardim')
    return (
      <Yardim y={y} kayip={kayip} fistik={fistik} secenek={yardimSecenek(y, kayip, kiyafet, baslangicAcik)} verilen={verilen} ver={setVerilen}
        salon={salon} bitir={() => (efekt('pof'), setAsama('gosteri'))} />
    );
  if (asama === 'gosteri')
    return (
      <Gosteri y={y} sira={sira} meryem={kiyafet} fistik={fistik} mPuan={puanla(kiyafet, y)} fPuan={FISTIK_PUAN[hal]} salon={salon}
        sonuc={(k, foto) => (setKazandi(k), kaydet(y.id, k, foto))} bitir={() => (efekt('tik'), setAsama('odul'))} />
    );
  return <Odul y={y} kazandi={kazandi} acik={baslangicAcik} ac={ac} salon={salon} yeniden={yeniden} />;
}

// ---------------- Sahne parçaları ----------------

/** Işıklı sahne: temanın arka planı, mor perde, podyum. acik: perde açık mı */
function SahneYeri({ y, acik, sinif = '', children }: { y: Yarisma; acik: boolean; sinif?: string; children: ComponentChildren }) {
  return (
    <div class={'ysahne ' + sinif + (acik ? ' acik' : '')}>
      <img class="ysahne-arka" src={`./yarisma/${y.id}.webp`} alt="" draggable={false} />
      <svg class="podyum" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="pod" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#e9ccff" />
            <stop offset="1" stop-color="#a463d8" />
          </linearGradient>
        </defs>
        <path d="M150 0H250L372 300H28Z" fill="#6f2fa5" />
        <path d="M156 0H244L352 300H48Z" fill="url(#pod)" />
        <path d="M193 0H207L236 300H164Z" fill="#fff" opacity=".28" />
      </svg>
      <div class="podyum-isiklar" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => {
          const t = Math.floor(i / 2) / 5; // 0 arkada, 1 önde
          const sol = i % 2 === 0;
          const x = sol ? 38.2 - 28 * t : 61.8 + 28 * t;
          return <i key={i} style={{ left: `${x}%`, top: `${4 + 88 * t}%`, scale: `${0.55 + 0.7 * t}`, animationDelay: `${-t * 1.4}s` }} />;
        })}
      </div>
      <div class="isik i2" />
      <div class="isik i3" />
      {children}
      <div class="yperde sol" />
      <div class="yperde sag" />
      <div class="ysacak" />
    </div>
  );
}

const ORTU = ['#c79af0', '#ffc2da', '#8fd6d2', '#f6e3a4', '#b7a0ee', '#f3a9c4', '#a9c8f5', '#e6c7f7'];
/** Seyirciler (hep hanımlar ve kızlar), arkadan: başörtülü teyzeler, iki yandan bağlı saçlı kızlar */
function Seyirciler() {
  return (
    <svg class="yseyirci" viewBox="0 0 400 78" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {ORTU.map((r, i) => {
        const x = 24 + i * 50.5;
        const kiz = i === 1 || i === 6;
        return (
          <g key={i} class="sy" style={{ animationDelay: `${((i * 0.37) % 1.3).toFixed(2)}s` }}>
            {kiz ? (
              <>
                <path d={`M${x - 24} 90q2-26 24-27q22 1 24 27z`} fill={r} />
                <circle cx={x - 21} cy="48" r="8" fill="#6b4230" />
                <circle cx={x + 21} cy="48" r="8" fill="#6b4230" />
                <circle cx={x} cy="42" r="19" fill="#7d4f3a" />
                <path d={`M${x} 24V58`} stroke="#c79a7c" stroke-width="1.4" />
                <circle cx={x - 17} cy="42" r="3.4" fill="#ff8fc7" />
                <circle cx={x + 17} cy="42" r="3.4" fill="#ff8fc7" />
              </>
            ) : (
              <>
                <path d={`M${x - 29} 90q0-22 14-26h30q14 4 14 26z`} fill={r} />
                <path d={`M${x - 21} 42q0-23 21-23t21 23q0 17-8 25h-26q-8-8-8-25z`} fill={r} />
                <path d={`M${x - 21} 42q0-23 21-23t21 23q0 17-8 25h-26q-8-8-8-25z`} fill="#4b1c74" opacity=".10" />
                <path d={`M${x - 12} 30q12-9 24 0M${x - 15} 52q15 9 30 0M${x} 60v20`} stroke="#4b1c74" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".3" />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

type Ucan = { anahtar: number; e: string; x: number; buyuk: boolean };
function useUcan() {
  const [l, setL] = useState<Ucan[]>([]);
  const n = useRef(0);
  const at = (e: string, x: number, buyuk = false) => {
    const anahtar = ++n.current;
    setL((o) => [...o.slice(-20), { anahtar, e, x, buyuk }]);
    window.setTimeout(() => setL((o) => o.filter((u) => u.anahtar !== anahtar)), 2600);
  };
  const ciz = (
    <div class="ucanlar" aria-hidden="true">
      {l.map((u) => (
        <span key={u.anahtar} class={'ucan' + (u.buyuk ? ' buyuk' : '')} style={{ left: `${u.x}%` }}>
          {u.e}
        </span>
      ))}
    </div>
  );
  return { at, ciz };
}

const CikDugme = ({ salon }: { salon: () => void }) => (
  <button class="geri sahne-geri" aria-label="Salona dön" data-test="yaris-cik" onClick={salon}>
    🎭
  </button>
);

// ---------------- Tanıtım ----------------

function Tanitim({ y, basla: devam, salon }: { y: Yarisma; basla: () => void; salon: () => void }) {
  const { id, soyle, bekle, tekrar, basla } = useAkis();
  const [acik, setAcik] = useState(false);
  const [konusan, setKonusan] = useState(false);
  useEffect(() => {
    basla(async () => {
      await bekle(350);
      setAcik(true);
      await soyle(y.soz);
      setKonusan(true);
      await soyle(y.fistikSoz);
      setKonusan(false);
    });
  }, []);
  return (
    <div class="yaris tanitim" data-test="tanitim">
      <SahneYeri y={y} acik={acik}>
        <div class="ykiz p-sol">
          <Meryem kiyafet={BOS} />
        </div>
        <div class={'ykiz p-sag' + (konusan ? ' zipla' : '')}>
          <Meryem kiyafet={BOS} kim="fistik" />
        </div>
      </SahneYeri>
      <div class="tanitim-ad">
        <b>{y.simge}</b>
        <span>{y.ad}</span>
      </div>
      <div class="yaris-alt">
        <Altyazi id={id} tekrar={tekrar} />
        <button class="buyuk-dugme sahneye" data-test="yaris-basla" onClick={devam}>
          👗 Hazırlanalım!
        </button>
      </div>
      <CikDugme salon={salon} />
    </div>
  );
}

// ---------------- Giydirme ----------------

function YarisGiydir({ y, kiyafet, giy, acik, adimlar, n, ilerle, salon, bitir }: {
  y: Yarisma; kiyafet: Kiyafet; giy: (k: Kiyafet) => void; acik: string[]; adimlar: FAdim[]; n: number; ilerle: () => void; salon: () => void; bitir: () => void;
}) {
  const f = fistikKiyafet(adimlar, n);
  const [soz, setSoz] = useState<string | null>(null);
  const [yakisti, setYakisti] = useState(0);
  const sayac = useRef<number[]>([]);
  const canli = useRef(true);
  useEffect(() => () => ((canli.current = false), sayac.current.forEach(clearTimeout), sus()), []);
  const sonra = (is: () => void, ms: number) => sayac.current.push(window.setTimeout(is, ms * hiz()));
  /** Meryem bir parça giyince: temaya uyduysa söylenir; biraz sonra Fıstık da aynada bir parça giyer */
  const secildi = (id: string) => {
    if (temayaUyar(id, y)) setYakisti((x) => x + 1);
    const a = adimlar[n];
    if (!a) return;
    ilerle();
    if (!a.soz) return;
    sonra(() => {
      setSoz(a.soz!);
      const t = Date.now();
      konus(a.soz!).then(() => canli.current && sonra(() => setSoz((s) => (s === a.soz ? null : s)), Date.now() - t < 500 ? 2600 : 500));
    }, 550);
  };
  return (
    <Giydir kiyafet={kiyafet} giy={giy} git={salon} acik={acik}
      yaris={{
        dugme: '🌟 Hazırım!',
        bitir,
        secildi,
        kart: (
          <div class="gorev-kart tema-kart" data-test="tema-kart">
            <span>{y.simge}</span>
            <div>
              {y.ipucu}
              <i class="tema-renkler">
                {y.renkler.map((r) => (
                  <i key={r} style={{ background: r }} />
                ))}
              </i>
            </div>
          </div>
        ),
        ayna: (
          <>
            <div class="ayna" data-test="ayna" data-n={n}>
              <Meryem kiyafet={f.k} kim="fistik" ek={f.ek} />
              <small>Fıstık</small>
            </div>
            {soz && (
              <div class="ayna-soz" data-test="ayna-soz" data-soz={soz}>
                {KONUSMA[soz][1]}
              </div>
            )}
            {yakisti > 0 && (
              <div class="yakisti" key={yakisti} data-test="yakisti">
                {y.simge} {y.yakisti}
              </div>
            )}
          </>
        ),
      }}
    />
  );
}

// ---------------- Fıstık'a yardım ----------------

function Yardim({ y, kayip, fistik, secenek, verilen, ver, salon, bitir }: {
  y: Yarisma; kayip: Bolum; fistik: FHal; secenek: [string, string]; verilen: string | null; ver: (id: string) => void; salon: () => void; bitir: () => void;
}) {
  const { id, soyle, bekle, tekrar, basla } = useAkis();
  const [ikili] = useState(secenek);
  const [secim, setSecim] = useState(false);
  const [bitti, setBitti] = useState(false);
  const ucan = useUcan();
  useEffect(() => {
    basla(async () => {
      await soyle('y_f_yardim_' + kayip);
      setSecim(true);
      await soyle('y_yardim');
    });
  }, []);
  const sec = (e: string) => {
    if (verilen) return;
    efekt('pof');
    ver(e);
    for (let i = 0; i < 6; i++) window.setTimeout(() => ucan.at(['💜', '💖', '🌷'][i % 3], 25 + Math.random() * 50, true), i * 130);
    basla(async () => {
      await soyle('y_f_sagol');
      await bekle(300);
      setBitti(true);
    });
  };
  return (
    <div class="yaris yardim" data-test="yardim">
      <Parilti n={12} />
      <div class="yardim-isik" />
      <div class={'yardim-kiz' + (verilen ? ' sevindi' : '')}>
        <Meryem kiyafet={fistik.k} kim="fistik" ek={fistik.ek} yuz={verilen ? undefined : 'mahcup'} yeniId={verilen || undefined}
          pof={verilen ? [{ anahtar: 1, id: verilen }] : []} />
      </div>
      {ucan.ciz}
      {verilen && (
        <div class="gonul" data-test="gonul">
          <b>💜</b> Gönül çiçeği kazandın!
        </div>
      )}
      <div class="yaris-alt">
        <Altyazi id={id} tekrar={tekrar} />
        {!verilen ? (
          <div class={'yardim-ikili' + (secim ? ' hazir' : '')}>
            {ikili.map((e) => (
              <button key={e} class={'balon ' + kayip} data-ver={e} disabled={!secim} onClick={() => sec(e)}>
                <img src={onizleme(e)} alt="" draggable={false} />
                <span class="ad">{esyaBul(e)?.ad}</span>
              </button>
            ))}
          </div>
        ) : (
          <button class={'buyuk-dugme' + (bitti ? ' sahneye' : '')} data-test="podyuma" disabled={!bitti} onClick={bitir}>
            🌟 Sahneye!
          </button>
        )}
      </div>
      <CikDugme salon={salon} />
    </div>
  );
}

// ---------------- Gösteri: podyum, jüri, sonuç, fotoğraf ----------------

const JURI = [
  { id: 'nine', ad: 'Ninem', olcu: 'Yerine uygun', alan: 'yer' },
  { id: 'ogretmen', ad: 'Öğretmenim', olcu: 'Renk uyumu', alan: 'uyum' },
  { id: 'gelin', ad: 'Esma abla', olcu: 'Özen', alan: 'tamam' },
] as const;
type Yer = 'arka' | 'on' | 'sol' | 'sag' | 'yakin-sol' | 'yakin-sag';

function Gosteri({ y, sira, meryem, fistik, mPuan, fPuan, sonuc, bitir, salon }: {
  y: Yarisma; sira: number; meryem: Kiyafet; fistik: FHal; mPuan: Puan; fPuan: Puan;
  sonuc: (kazandi: boolean, foto: Foto) => void; bitir: () => void; salon: () => void;
}) {
  const { id, soyle, bekle, tekrar, basla } = useAkis();
  const [bolum, setBolum] = useState<'podyum' | 'juri' | 'sonuc' | 'foto'>('podyum');
  const [acik, setAcik] = useState(false);
  const [mYer, setMYer] = useState<Yer>('arka');
  const [fYer, setFYer] = useState<Yer>('arka');
  const [yuruyen, setYuruyen] = useState<'m' | 'f' | null>(null);
  const [cikan, setCikan] = useState<'m' | 'f' | null>(null); // şimdi sahnede olan (altındaki yazı)
  const dolu = useRef(0);
  const [olcer, setOlcer] = useState(0);
  const olcerAcik = useRef(false);
  const [masallah, setMasallah] = useState(false);
  const [konfeti, setKonfeti] = useState(0);
  const [juri, setJuri] = useState(-1);
  const [cicek, setCicek] = useState({ m: 0, f: 0 });
  const [gonul, setGonul] = useState(false);
  const [kazanan, setKazanan] = useState<'m' | 'f' | null>(null);
  const [davul, setDavul] = useState(false);
  const [soruldu, setSoruldu] = useState(false); // "Teşekkür ederim" / "Tebrik ederim" balonu
  const [dedi, setDedi] = useState(false);
  const cevap = useRef<() => void>();
  const [flas, setFlas] = useState(false);
  const [foto, setFoto] = useState<Foto | null>(null);
  const [devam, setDevam] = useState(false);
  const ucan = useUcan();
  const kazandi = toplam(mPuan) + 1 >= toplam(fPuan); // +1: Fıstık'a yardım (gönül çiçeği); eşitlikte Meryem

  // seyirciler kendiliğinden çiçek, kalp, yıldız atar
  const atan = useRef(false);
  atan.current = acik && bolum !== 'foto';
  useEffect(() => {
    const t = window.setInterval(() => atan.current && ucan.at(y.atilan[Math.floor(Math.random() * y.atilan.length)], 6 + Math.random() * 88), 750);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    basla(async () => {
      // --- podyum: önce Fıstık, sonra Meryem
      await bekle(500);
      setAcik(true);
      efekt('alkis');
      await bekle(900);
      setCikan('f');
      setFYer('on');
      setYuruyen('f');
      await bekle(2300);
      setYuruyen(null);
      await soyle(sira % 2 ? 'y_f_yuru2' : 'y_f_yuru1');
      await bekle(500);
      setFYer('sag');
      await bekle(700);
      setCikan('m');
      setMYer('on');
      setYuruyen('m');
      olcerAcik.current = true;
      await bekle(2300);
      setYuruyen(null);
      // alkış ölçeri: dokundukça dolar; hiç dokunulmasa da seyirciler doldurur
      while (dolu.current < 100) {
        await bekle(300);
        dolu.current = Math.min(100, dolu.current + 2);
        setOlcer(dolu.current);
      }
      setMasallah(true);
      setKonfeti((k) => k + 1);
      efekt('alkis');
      await bekle(2600);
      // --- jüri
      setMasallah(false);
      setCikan(null);
      setMYer('sol');
      setBolum('juri');
      await bekle(900);
      const ver = async (kim: 'm' | 'f', kac: number) => {
        for (let i = 0; i < kac; i++) {
          setCicek((c) => ({ ...c, [kim]: c[kim] + 1 }));
          efekt('tik');
          await bekle(170);
        }
      };
      // Fıstık'a her yarışmada bir jüri üyesi seslenir (güzel giyindiyse öğretmen)
      const fSoz = toplam(fPuan) > 12 ? 1 : sira % 3;
      for (let i = 0; i < JURI.length; i++) {
        const a = JURI[i].alan;
        setJuri(i);
        await bekle(350);
        await ver('m', mPuan[a]);
        await soyle(`y_${a}_${mPuan[a] === 5 ? 5 : 4}`);
        await ver('f', fPuan[a]);
        if (i === fSoz) await soyle(`y_${a}_f`);
        else await bekle(500);
      }
      setJuri(-1);
      setGonul(true);
      setCicek((c) => ({ ...c, m: c.m + 1 }));
      efekt('pof');
      await bekle(2400);
      setGonul(false);
      // --- sonuç
      setBolum('sonuc');
      setDavul(true);
      efekt('trampet');
      await bekle(2300);
      await soyle(kazandi ? 'y_kazan_m' : 'y_kazan_f');
      setDavul(false);
      setKazanan(kazandi ? 'm' : 'f');
      setKonfeti((k) => k + 1);
      efekt('fanfar');
      const f: Foto = { m: meryem, f: fistik.k, ek: fistik.ek, gun: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) };
      sonuc(kazandi, f);
      await bekle(2400);
      if (!kazandi) await soyle('y_f_kazan');
      // kazanan teşekkür eder, kaybeden tebrik eder: sözü çocuk söyletir
      setSoruldu(true);
      await new Promise<void>((r) => (cevap.current = r));
      setDedi(true);
      efekt('pof');
      await bekle(1500);
      if (kazandi) await soyle('y_f_tebrik');
      await soyle(kazandi ? 'y_ders_m' : 'y_ders_f');
      setSoruldu(false);
      // --- hatıra fotoğrafı
      setMYer('yakin-sol');
      setFYer('yakin-sag');
      setBolum('foto');
      await soyle('y_f_foto');
      efekt('flas');
      setFlas(true);
      setFoto(f);
      await bekle(1900);
      setDevam(true);
    });
  }, []);

  /** Kalp hep aynı yerde kalır, hiçbir düğme onun yerine gelmez (art arda dokunurken yanlışlıkla başka yere basılmasın) */
  const kalp = () => {
    efekt('tik');
    ucan.at(Math.random() < 0.6 ? '💖' : y.atilan[0], 40 + Math.random() * 20, true);
    if (!olcerAcik.current || dolu.current >= 100) return;
    dolu.current = Math.min(100, dolu.current + 8);
    setOlcer(dolu.current);
  };

  const kizlar = [
    { kim: 'fistik' as const, yer: fYer, harf: 'f' as const },
    { kim: 'meryem' as const, yer: mYer, harf: 'm' as const },
  ];
  return (
    <div class={'yaris gosteri b-' + bolum + (davul ? ' davul' : '')} data-test="gosteri" data-bolum={bolum} data-kazanan={kazanan || ''}>
      <SahneYeri y={y} acik={acik} sinif={davul ? 'karanlik' : ''}>
        {kizlar.map(({ kim, yer, harf }) => (
          <div key={kim} class={`ykiz p-${yer}` + (yuruyen === harf ? ' yuru' : '') + (kazanan === harf ? ' kazandi' : '')} data-kiz={kim}>
            <div class="ykiz-isik" />
            {kim === 'meryem' ? (
              <Meryem kiyafet={meryem} yuz={masallah || kazanan ? 'sevinc' : undefined} />
            ) : (
              <Meryem kiyafet={fistik.k} kim="fistik" ek={fistik.ek} yuz={davul ? 'mahcup' : undefined} />
            )}
            {kazanan === harf && <div class="kupa">🏆</div>}
          </div>
        ))}
      </SahneYeri>
      {konfeti > 0 && <Konfeti anahtar={konfeti} n={60} />}
      <Seyirciler />
      {ucan.ciz}

      <div class="gosteri-ust">
        {bolum === 'podyum' && !masallah && cikan && (
          <div class="cikan" key={cikan} data-test="cikan">
            {cikan === 'f' ? '🥜 Fıstık sahnede!' : `${y.simge} Meryem sahnede!`}
            <small>{cikan === 'f' ? "Onu da alkışla!" : 'Kalbe dokun, alkışlat!'}</small>
          </div>
        )}
        {bolum === 'podyum' && !masallah && cikan === 'm' && (
          <div class="olcer" data-test="yaris-olcer">
            <div class="dolu" style={{ width: `${olcer}%` }} />
          </div>
        )}
        {masallah && (
          <div class="pankart" data-test="yaris-masallah">
            <b>Maşallah!</b>
            <span>Meryem çok güzel olmuş {y.simge}</span>
          </div>
        )}
        {(bolum !== 'podyum' || cikan === 'f') && !foto && <Altyazi id={id} tekrar={tekrar} />}
      </div>

      {(bolum === 'juri' || bolum === 'sonuc') && (
        <div class="cicekler" data-test="cicekler">
          <div data-cicek-m={cicek.m}>
            <b>Meryem</b>
            <Cicekler n={cicek.m} e="🌸" gonul={cicek.m > toplam(mPuan)} />
          </div>
          <div data-cicek-f={cicek.f}>
            <b>Fıstık</b>
            <Cicekler n={cicek.f} e="🌼" />
          </div>
        </div>
      )}
      {bolum === 'juri' && (
        <div class="juri">
          {JURI.map((j, i) => (
            <div key={j.id} class={'juri-uye' + (juri === i ? ' secili' : '')} data-juri={j.id}>
              <img src={`./yarisma/juri-${j.id}.webp`} alt={j.ad} />
              <span>{j.olcu}</span>
            </div>
          ))}
        </div>
      )}
      {gonul && (
        <div class="gonul orta" data-test="gonul-cicegi">
          <b>💜</b> Fıstık'a yardım ettin: bir gönül çiçeği daha!
        </div>
      )}
      {soruldu && (
        <button class={'soyle-balon' + (dedi ? ' dedi' : '')} data-test="soyle-balon" disabled={dedi} onClick={() => cevap.current?.()}>
          {kazandi ? 'Teşekkür ederim! 💜' : 'Tebrik ederim Fıstık! 💐'}
          {!dedi && <small>👆 Meryem söylesin</small>}
        </button>
      )}
      {bolum !== 'foto' && (
        <button class="kalp-dugme" data-test="yaris-kalp" aria-label="Kalp gönder" onClick={kalp}>
          💖
        </button>
      )}
      {flas && <div class="flas" />}
      {foto && (
        <div class="foto-an">
          <Polaroid y={y} foto={foto} />
          <button class={'buyuk-dugme' + (devam ? ' sahneye' : ' gizli')} data-test="surprize" disabled={!devam} onClick={bitir}>
            🎁 Sürprize bak
          </button>
        </div>
      )}
      <CikDugme salon={salon} />
    </div>
  );
}

function Cicekler({ n, e, gonul }: { n: number; e: string; gonul?: boolean }) {
  return (
    <span class="cicek-sira">
      {Array.from({ length: n }, (_, i) => (
        <i key={i}>{gonul && i === n - 1 ? '💜' : e}</i>
      ))}
    </span>
  );
}

// ---------------- Sürpriz ----------------

function Odul({ y, kazandi, acik, ac, salon, yeniden }: {
  y: Yarisma; kazandi: boolean; acik: string[]; ac: (id: string) => void; salon: () => void; yeniden: () => void;
}) {
  const { id, soyle, bekle, tekrar, basla } = useAkis();
  // kazanınca yarışmanın hediyesi, kaybedince Fıstık'ın bir tokası; hepsi varsa kutu yok
  const esya = kazandi ? (acik.includes(y.odul) ? null : y.odul) : FISTIK_TOKA.find((t) => !acik.includes(t)) || null;
  const [acildi, setAcildi] = useState(!esya);
  const [dugme, setDugme] = useState(!esya);
  const al = () => {
    if (acildi || !esya) return;
    setAcildi(true);
    ac(esya);
    efekt('pof');
    efekt('fanfar');
    basla(async () => {
      await bekle(1500);
      setDugme(true);
    });
  };
  useEffect(() => {
    if (!esya) return;
    basla(() => soyle(kazandi ? 'g_hediye' : 'y_f_toka'));
  }, []);
  return (
    <div class="hediye yaris-odul" data-test="odul" data-esya={esya || ''}>
      <div class="hediye-isik" />
      <Parilti n={14} />
      {!acildi ? (
        <button class="hediye-kutu" data-test="odul-kutu" aria-label="Hediye kutusu" onClick={al}>
          {kazandi ? '🎁' : '🎀'}
        </button>
      ) : esya ? (
        <div class={'odul-esya' + (esya.startsWith('elbise') ? ' elbise' : '')} data-test="odul-esya">
          <div class="odul-halka" />
          <img src={onizleme(esya)} alt="" />
          <b>{esyaBul(esya)?.ad}</b>
          <span>{kazandi ? 'Artık dolabında!' : "Fıstık'ın hediyesi 💚"}</span>
        </div>
      ) : (
        <div class="odul-esya">
          <div class="odul-halka" />
          <i>💐</i>
          <b>Ne güzel bir yarışmaydı!</b>
          <span>{kazandi ? 'Bu perdenin hediyesi zaten dolabında' : 'Fıstık seninle yarışmayı çok seviyor'}</span>
        </div>
      )}
      {acildi && <Konfeti anahtar={1} n={50} />}
      <div class="ic-panel">
        {!acildi && <Altyazi id={id} tekrar={tekrar} />}
        {dugme && (
          <div class="hediye-dugmeler">
            <button class="buyuk-dugme" data-test="salona" onClick={salon}>
              🎭 Salona dön
            </button>
            <button class="kucuk-dugme" data-test="bir-daha" onClick={yeniden}>
              🔁 Bir daha yarış
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
