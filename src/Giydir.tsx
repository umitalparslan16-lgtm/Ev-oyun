// Giydirme ekranı: üstte adımlar, ortada oda ve Meryem, yanda süs çekmecesi, altta sol/sağ seçim.
// Serbest giydirmede, haritadaki duraklarda (gorev) ve yarışmada (yaris) aynı ekran kullanılır.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { ANA, BOLUMLER, PARCALAR, CEKMECE, giyinik, SUSLER, type Bolum, type Esya, type Kiyafet, resim, onizleme, susDegistir, giy as parcaGiy, karistir, acikMi } from './katalog';
import { type Durak } from './duraklar';
import { Altyazi } from './Durak';
import { Parilti } from './Efektler';
import { Meryem, type Pof } from './Meryem';
import { Oda } from './Oda';
import { efekt, konus } from './ses';

type Adim = Bolum | 'sus';

/** Bir bölümde sırayla gösterilecek ikililer (karışık listede): 4 eşya → (1,2) (3,4); 5 eşya → (1,2) (3,4) (5,1)… */
function ikili(n: number, p: number): [number, number] {
  const a = (p * 2) % n;
  return [a, (a + 1) % n];
}

type GorevAyar = { durak: Durak; bitir: () => void };
/** Yarışmada: üstte tema kartı, odada Fıstık'ın aynası; her seçimden sonra haber verilir */
type YarisAyar = { kart: ComponentChildren; ayna: ComponentChildren; dugme: string; bitir: () => void; secildi: (id: string) => void };

export function Giydir({ kiyafet, giy, git, acik, gorev, yaris }: {
  kiyafet: Kiyafet; giy: (k: Kiyafet) => void; git: (e: 'giris' | 'harita' | 'sahne') => void; acik: string[]; gorev?: GorevAyar; yaris?: YarisAyar;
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
    if (id) patlat(id), yaris?.secildi(id);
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
    if (tak) patlat(id), yaris?.secildi(id);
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
    <div class={'giydir' + (yaris ? ' yarista' : '')}>
      <Parilti n={10} />
      <div class="ust">
        <button class="geri" aria-label={gorev ? 'Haritaya dön' : yaris ? 'Salona dön' : 'Ana sayfa'} onClick={() => git(gorev ? 'harita' : 'giris')}>
          {gorev ? '🗺️' : yaris ? '🎭' : '🏠'}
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
      {yaris?.kart}
      {soz && (
        <div class="giydir-altyazi">
          <Altyazi id={soz} />
        </div>
      )}
      <div class="sahne-alani">
        <Oda tepki={tepki} />
        <Meryem kiyafet={kiyafet} pof={pof} yeniId={yeniId} sinif="giydir-meryem" />
        {yaris?.ayna}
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
            ) : yaris ? (
              <button class="buyuk-dugme sahneye" data-test="yaris-bitir" disabled={!giyinik(kiyafet)} onClick={() => (efekt('pof'), yaris.bitir())}>
                {yaris.dugme}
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
