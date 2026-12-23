// Bir durağın akışı (17 Aralık 2026): görev → (giydirme App'te) → kapı → içeri (ev sahibi karşılar, edep anları)
// → kapanış → Edep Defteri sayfası → hediye kutusu. Her bölümden sonra yer saklanır (ilerle).
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { type An, type Durak, type Kart, KIM, KONUSMA, edepler, SON } from './duraklar';
import { type Kiyafet, karistir, onizleme, esyaBul } from './katalog';
import { Meryem } from './Meryem';
import { type Asama } from './durum';
import { efekt, konus, sus } from './ses';

/** Konuşma + altyazı: hangi cümle söyleniyor */
function useKonus() {
  const [id, setId] = useState<string | null>(null);
  const canli = useRef(true);
  // cevabı beklenen soru: yanlış cevaptan sonra da altyazıya dokununca bu soru yeniden okunur
  const soru = useRef<string | null>(null);
  useEffect(() => () => ((canli.current = false), sus()), []);
  const soyle = (k: string) => {
    setId(k);
    if (/_soru$/.test(k)) soru.current = k;
    else if (/_(aferin|cevap)$/.test(k)) soru.current = null;
    return konus(k).then(() => {
      if (!canli.current) return Promise.reject(new Error('kapandı'));
    });
  };
  /** Altyazıya dokununca: soru varsa soru, yoksa yazan cümle yeniden okunur */
  const tekrar = () => {
    const k = soru.current ?? id;
    if (!k) return;
    setId(k);
    konus(k);
  };
  return { id, soyle, tekrar };
}

/** Konuşmanın yazısı. Dokununca cümle yeniden okunur (çocuk soruyu bir daha dinlemek isteyebilir). */
export function Altyazi({ id, tekrar }: { id: string | null; tekrar?: () => void }) {
  if (!id || !KONUSMA[id]) return null;
  const [kim, metin] = KONUSMA[id];
  const dokun = () => {
    efekt('tik');
    if (tekrar) tekrar();
    else konus(id);
  };
  return (
    <div class={'altyazi kim-' + kim} data-test="altyazi" data-soz={id} role="button" aria-label="Yeniden dinle" onClick={dokun}>
      <span class="altyazi-kim">{KIM[kim].simge}</span>
      <p>{metin}</p>
      <span class="altyazi-tekrar" aria-hidden="true">🔊</span>
    </div>
  );
}

type Ucan = { k: number; e: string; x: number; y: number };
/** Ev sahibinden uçan kalpler */
function useKalp() {
  const [l, setL] = useState<Ucan[]>([]);
  const n = useRef(0);
  const at = (x: number, y: number, adet = 6) => {
    for (let i = 0; i < adet; i++) {
      const k = ++n.current;
      window.setTimeout(() => {
        setL((o) => [...o.slice(-16), { k, e: ['💖', '🌸', '💜', '✨', '🌷'][k % 5], x: x + (Math.random() * 10 - 5), y }]);
        window.setTimeout(() => setL((o) => o.filter((u) => u.k !== k)), 2200);
      }, i * 140);
    }
  };
  const ciz = () => (
    <div class="kalpler" aria-hidden="true">
      {l.map((u) => (
        <span key={u.k} style={{ left: `${u.x}%`, top: `${u.y}%` }}>
          {u.e}
        </span>
      ))}
    </div>
  );
  return { at, ciz };
}

type Props = {
  durak: Durak;
  asama: Asama;
  an: number;
  kiyafet: Kiyafet;
  ilerle: (asama: Asama, an?: number) => void;
  hediyeAc: () => void;
  cik: () => void;
  giydir: () => void;
};

export function DurakEkran(p: Props) {
  const { durak, asama } = p;
  return (
    <div class={'durak durak-' + durak.id + ' asama-' + asama} data-test="durak" data-asama={asama}>
      {asama === 'gorev' && <Gorev {...p} />}
      {asama === 'kapi' && <Kapi {...p} />}
      {asama === 'ic' && <Ic {...p} />}
      {asama === 'kapanis' && <Kapanis {...p} />}
      {asama === 'defter' && <DefterAsama {...p} />}
      {asama === 'hediye' && <Hediye {...p} />}
      <button class="geri durak-geri" aria-label="Haritaya dön" data-test="durak-cik" onClick={() => (efekt('tik'), p.cik())}>
        🗺️
      </button>
    </div>
  );
}

function Gorev({ durak, ilerle }: Props) {
  const { id, soyle, tekrar } = useKonus();
  useEffect(() => {
    soyle(durak.gorev!).catch(() => {});
  }, []);
  return (
    <div class="dis">
      <div class="dis-gok" />
      <img class="dis-bina" src={`./harita/${durak.id}.webp`} alt={durak.ad} />
      <h2 class="dis-ad">{durak.ad}</h2>
      <div class="dis-panel">
        <Altyazi id={id} tekrar={tekrar} />
        <button class="buyuk-dugme" data-test="hazirlan" onClick={() => (efekt('tik'), ilerle('giydir'))}>
          👗 Hazırlanalım
        </button>
      </div>
    </div>
  );
}

/** Kapının önü: sıralı edep (ör. kapıyı çal → selam ver → ayakkabı) */
function Kapi({ durak, kiyafet, ilerle }: Props) {
  const { id, soyle, tekrar } = useKonus();
  const [acilis, setAcilis] = useState(false);
  const bitti = () => {
    setAcilis(true);
    efekt('pof');
    window.setTimeout(() => ilerle('ic', 0), (window as { __kapiBekle?: number }).__kapiBekle ?? 1300);
  };
  return (
    <div class="dis kapi-onu">
      <div class="dis-gok" />
      <img class="dis-bina" src={`./harita/${durak.id}.webp`} alt={durak.ad} />
      <Meryem kiyafet={kiyafet} sinif="kapi-meryem" />
      <div class="dis-panel">
        <Altyazi id={id} tekrar={tekrar} />
        <AnPanel an={durak.kapi!} soyle={soyle} bitti={bitti} />
      </div>
      {acilis && <KapiAcilis />}
    </div>
  );
}

function KapiAcilis() {
  return (
    <div class="kapi-acilis" aria-hidden="true">
      <div class="kanat sol" />
      <div class="kanat sag" />
    </div>
  );
}

/** İç mekân: ev sahibi karşılar, sonra edep anları sırayla */
function Ic({ durak, kiyafet, an, ilerle }: Props) {
  const { id, soyle, tekrar } = useKonus();
  const kalp = useKalp();
  const [hazir, setHazir] = useState(false);
  const [zipla, setZipla] = useState(0);
  const [balon, setBalon] = useState<string | null>(null);
  const [kapi, setKapi] = useState(true);
  const [bulT, setBulT] = useState(0); // 0 aranıyor, 1 bulundu, 2 Devam çıktı
  const anlar = durak.anlar!;
  const simdiki: An | undefined = anlar[an];
  const sahip = durak.sahip!;

  useEffect(() => {
    const t = window.setTimeout(() => setKapi(false), 1100);
    window.setTimeout(() => kalp.at(sahip.x, sahip.y), 500);
    soyle(durak.karsilama!).then(() => setHazir(true), () => {});
    return () => clearTimeout(t);
  }, []);

  const sevin = () => {
    kalp.at(sahip.x, sahip.y);
    setZipla((z) => z + 1);
  };
  const sonraki = () => {
    efekt('tik');
    setBalon(null);
    setBulT(0);
    if (an + 1 < anlar.length) ilerle('ic', an + 1);
    else ilerle('kapanis');
  };

  return (
    <div class="ic">
      <div class="ic-resim" style={{ '--odak': `${durak.odak ?? 50}%` }}>
        <img src={`./ic/${durak.id}.webp`} alt="" draggable={false} />
        {hazir && simdiki?.tur === 'bul' && <Bul key={an} an={simdiki} soyle={soyle} sevin={sevin} durum={setBulT} />}
        {kalp.ciz()}
      </div>
      <div class={'ic-meryem-yer ' + (durak.meryem || 'sag')}>
        <Meryem key={zipla} kiyafet={kiyafet} sinif={'ic-meryem' + (zipla ? ' zipla' : '')} />
        {balon && (
          <div class="meryem-balon" data-test="meryem-balon">
            {balon}
          </div>
        )}
      </div>
      <div class="ic-panel">
        <Altyazi id={id} tekrar={tekrar} />
        {hazir && simdiki && simdiki.tur !== 'bul' && (
          <AnPanel key={an} an={simdiki} soyle={soyle} bitti={sonraki} sevin={sevin} soyledi={setBalon} />
        )}
        {hazir && simdiki?.tur === 'bul' &&
          (bulT ? <Tamam edep={simdiki.edep} devam={bulT === 2} bitti={sonraki} /> : <p class="ipucu acik">Resimdekilere dokun!</p>)}
      </div>
      <div class="an-sayac" aria-hidden="true">
        {anlar.map((_, i) => (
          <i key={i} class={i < an ? 'tamam' : i === an ? 'simdi' : ''} />
        ))}
      </div>
      {kapi && <KapiAcilis />}
    </div>
  );
}

function KartGor({ k, sinif, onClick, no }: { k: Kart; sinif?: string; onClick?: () => void; no?: number }) {
  return (
    <button class={'kart ' + (sinif || '')} data-kart={k.r} onClick={onClick}>
      <img src={`./edep/${k.r}.webp`} alt="" draggable={false} />
      <span>{k.yazi}</span>
      {no !== undefined && <b class="kart-no">{no}</b>}
    </button>
  );
}

/** Doğru yapılınca: edep kartı + Devam (konuşma bitince çıkar) */
function Tamam({ edep, devam, bitti }: { edep: string; devam: boolean; bitti: () => void }) {
  return (
    <div class="an-tamam">
      <div class="edep-kart" data-test="edep">
        <span>🌸</span>
        {edep}
      </div>
      {devam && (
        <button class="buyuk-dugme devam" data-test="devam" onClick={bitti}>
          ▶ Devam
        </button>
      )}
    </div>
  );
}

function AnPanel({ an, soyle, bitti, sevin, soyledi }: {
  an: An; soyle: (id: string) => Promise<void>; bitti: () => void; sevin?: () => void; soyledi?: (s: string) => void;
}) {
  const [tamam, setTamam] = useState(false);
  const [devam, setDevam] = useState(false);
  const [yanlis, setYanlis] = useState<string[]>([]);
  const [sira, setSira] = useState<string[]>([]);
  const [salla, setSalla] = useState(0);
  const kartlar = useMemo(
    () => (an.tur === 'iki' ? karistir([an.dogru, an.yanlis]) : an.tur === 'sira' ? karistir(an.adimlar) : []),
    [an]
  );
  useEffect(() => {
    soyle(an.soru).catch(() => {});
  }, []);

  const basardi = (soz: string) => {
    setTamam(true);
    efekt('pof');
    sevin?.();
    soyle(soz).then(() => setDevam(true), () => {});
  };

  if (an.tur === 'iki') {
    const sec = (k: Kart) => {
      if (tamam) return;
      if (k.r === an.dogru.r) return basardi(an.aferin);
      efekt('tik');
      setYanlis((l) => [...l, k.r]);
      setSalla((s) => s + 1);
      soyle(an.hata).catch(() => {});
    };
    return (
      <div class="an an-iki">
        <div class="kartlar">
          {kartlar.map((k) => (
            <KartGor key={k.r + (yanlis.includes(k.r) ? salla : '')} k={k} onClick={() => sec(k)}
              sinif={(tamam && k.r === an.dogru.r ? 'dogru' : '') + (yanlis.includes(k.r) ? ' yanlis' : '') + (tamam && k.r !== an.dogru.r ? ' soluk' : '')} />
          ))}
        </div>
        {tamam && <Tamam edep={an.edep} devam={devam} bitti={bitti} />}
      </div>
    );
  }

  if (an.tur === 'sira') {
    const dokun = (k: Kart) => {
      if (tamam || sira.includes(k.r)) return;
      const beklenen = an.adimlar[sira.length].r;
      if (k.r !== beklenen) {
        efekt('tik');
        setSira([]);
        setSalla((s) => s + 1);
        soyle(an.hata).catch(() => {});
        return;
      }
      const y = [...sira, k.r];
      setSira(y);
      if (y.length === an.adimlar.length) basardi(an.aferin);
      else efekt('pof');
    };
    return (
      <div class={'an an-sira' + (salla ? ' salla-' + (salla % 2) : '')}>
        <div class="kartlar uc">
          {kartlar.map((k) => (
            <KartGor key={k.r} k={k} onClick={() => dokun(k)} sinif={sira.includes(k.r) ? 'dogru' : ''}
              no={sira.includes(k.r) ? sira.indexOf(k.r) + 1 : undefined} />
          ))}
        </div>
        {tamam && <Tamam edep={an.edep} devam={devam} bitti={bitti} />}
      </div>
    );
  }

  if (an.tur === 'soz') {
    const de = () => {
      if (tamam) return;
      soyledi?.(an.soz);
      basardi(an.cevap);
    };
    return (
      <div class="an an-soz">
        {!tamam && (
          <button class="soz-balon" data-test="soz" onClick={de}>
            💬 {an.soz}
          </button>
        )}
        {tamam && <Tamam edep={an.edep} devam={devam} bitti={bitti} />}
      </div>
    );
  }
  return null;
}

/** Odada eşya bulma: dokununca hedefe (ev sahibi ya da çanta) uçar */
function Bul({ an, soyle, sevin, durum }: { an: Extract<An, { tur: 'bul' }>; soyle: (id: string) => Promise<void>; sevin: () => void; durum: (n: number) => void }) {
  const [bulunan, setBulunan] = useState<number[]>([]);
  // alttaki konuşma panelinin üst kenarı: uzun yazıda (ya da geniş yazı tipinde) panel büyür, eşyalar onun altında kalmasın
  const [panel, setPanel] = useState(0);
  const yer = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const p = yer.current?.closest('.ic')?.querySelector<HTMLElement>('.ic-panel');
    if (!p) return;
    const olc = () => setPanel(p.offsetTop);
    const g = new ResizeObserver(olc);
    g.observe(p);
    olc();
    return () => g.disconnect();
  }, []);
  useEffect(() => {
    soyle(an.soru).catch(() => {});
  }, []);
  const bul = (i: number) => {
    if (bulunan.includes(i)) return;
    efekt('pof');
    const y = [...bulunan, i];
    setBulunan(y);
    if (y.length === an.esyalar.length) {
      window.setTimeout(sevin, 500);
      durum(1);
      soyle(an.aferin).then(() => durum(2), () => {});
    }
  };
  return (
    <>
      <span ref={yer} hidden />
      {an.hedef.e && (
        <span class="bul-hedef" style={{ left: `${an.hedef.x}%`, top: `${an.hedef.y}%` }} aria-hidden="true">
          {an.hedef.e}
        </span>
      )}
      {an.esyalar.map((e, i) => (
        <button key={i} class={'bul-esya' + (bulunan.includes(i) ? ' bulundu' : '')} data-test="bul-esya"
          style={bulunan.includes(i) ? { left: `${an.hedef.x}%`, top: `${an.hedef.y}%` } : { left: `${e.x}%`, top: panel ? `min(${e.y}%, ${panel - 34}px)` : `${e.y}%`, animationDelay: `${i * 0.3}s` }}
          onClick={() => bul(i)} aria-label="Bul">
          {e.e}
        </button>
      ))}
    </>
  );
}

function Kapanis({ durak, ilerle }: Props) {
  const { id, soyle, tekrar } = useKonus();
  const [devam, setDevam] = useState(false);
  const l = edepler(durak);
  useEffect(() => {
    soyle(durak.kapanis!).then(() => setDevam(true), () => {});
  }, []);
  return (
    <div class="ic kapanis">
      <div class="ic-resim soluk" style={{ '--odak': `${durak.odak ?? 50}%` }}>
        <img src={`./ic/${durak.id}.webp`} alt="" draggable={false} />
      </div>
      <div class="kapanis-kart">
        <h2>Bugün öğrendiklerim</h2>
        <ul>
          {l.map((e, i) => (
            <li key={i} style={{ animationDelay: `${0.3 + i * 0.35}s` }}>
              ✅ {e}
            </li>
          ))}
        </ul>
      </div>
      <div class="ic-panel">
        <Altyazi id={id} tekrar={tekrar} />
        {devam && (
          <button class="buyuk-dugme" data-test="deftere" onClick={() => (efekt('tik'), ilerle('defter'))}>
            📖 Deftere yaz
          </button>
        )}
      </div>
    </div>
  );
}

/** Edep Defteri'nin bir sayfası (durakta ve defter ekranında) */
export function DefterSayfa({ durak, onClick }: { durak: Durak; onClick?: () => void }) {
  return (
    <div class="defter-sayfa" data-test="defter-sayfa" data-durak={durak.id} onClick={onClick}>
      <div class="defter-ust">
        <span class="defter-simge">{durak.simge}</span>
        <b>{durak.ad}</b>
      </div>
      <div class="defter-kelime">
        <small>Kelime</small>
        <b>{durak.kelime!.ad}</b>
        <p>{durak.kelime!.anlam}</p>
      </div>
      <div class="defter-kelime istilah">
        <small>Güzel söz</small>
        <b>{durak.istilah!.soz}</b>
        <p>{durak.istilah!.anlam}</p>
      </div>
      <ul>
        {edepler(durak).map((e, i) => (
          <li key={i}>🌸 {e}</li>
        ))}
      </ul>
    </div>
  );
}

function DefterAsama({ durak, ilerle }: Props) {
  const { id, soyle, tekrar } = useKonus();
  const [devam, setDevam] = useState(false);
  useEffect(() => {
    soyle(durak.defterSoz!)
      .then(() => soyle('g_defter'))
      .then(() => setDevam(true), () => {});
  }, []);
  return (
    <div class="defter-asama">
      <DefterSayfa durak={durak} />
      <div class="ic-panel">
        <Altyazi id={id} tekrar={tekrar} />
        {devam && (
          <button class="buyuk-dugme" data-test="hediyeye" onClick={() => (efekt('tik'), ilerle('hediye'))}>
            🎁 Hediyemi al
          </button>
        )}
      </div>
    </div>
  );
}

function Hediye({ durak, an, hediyeAc, cik, giydir }: Props) {
  const { id, soyle, tekrar } = useKonus();
  const l = durak.hediyeler!;
  const onceden = an === 1; // kutu daha önce açılmış (sayfa yenilendi)
  const [acik, setAcik] = useState(onceden);
  const [gorunen, setGorunen] = useState(onceden ? l.length : 0);
  const [dugme, setDugme] = useState(onceden);
  useEffect(() => {
    if (!onceden) soyle(durak.hediyeSoz!).then(() => soyle('g_hediye'), () => {}).catch(() => {});
  }, []);
  const ac = () => {
    if (acik) return;
    setAcik(true);
    hediyeAc();
    efekt('alkis');
    l.forEach((_, i) =>
      window.setTimeout(() => {
        setGorunen(i + 1);
        efekt('pof');
      }, 500 + i * 550)
    );
    window.setTimeout(() => {
      soyle('g_dolap')
        .then(() => (durak.id === SON ? soyle('g_son') : undefined))
        .then(() => setDugme(true), () => {});
    }, 500 + l.length * 550);
  };
  return (
    <div class="hediye">
      <div class="hediye-isik" />
      {!acik ? (
        <button class="hediye-kutu" data-test="hediye-kutu" aria-label="Hediye kutusu" onClick={ac}>
          🎁
        </button>
      ) : (
        <div class="hediyeler" data-test="hediyeler">
          {l.slice(0, gorunen).map((h) => (
            <div class="hediye-esya" key={h} data-hediye={h}>
              <img src={onizleme(h)} alt="" />
              <span>{esyaBul(h)?.ad}</span>
            </div>
          ))}
        </div>
      )}
      <div class="ic-panel">
        <Altyazi id={id} tekrar={tekrar} />
        {dugme && (
          <div class="hediye-dugmeler">
            <button class="buyuk-dugme" data-test="hemen-giydir" onClick={() => (efekt('tik'), giydir())}>
              👗 Hemen giydir
            </button>
            <button class="kucuk-dugme" data-test="haritaya" onClick={() => (efekt('tik'), cik())}>
              🗺️ Haritaya dön
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
