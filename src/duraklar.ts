// Haritanın durakları ve her durağın akışı (17 Aralık 2026: harita + ilk 3 durak).
// Cümleler data/konusma.json'da (kim, metin); sesleri public/konusma/<id>.mp3 (scripts/konusma-kes.py).
// Resimler: bina public/harita/<id>.webp, iç mekân public/ic/<id>.webp, edep resimleri public/edep/<a1..b12>.webp.
import konusma from '../data/konusma.json';

export type Kim = 'anne' | 'nine' | 'ogretmen' | 'hoca';
export const KONUSMA = konusma as unknown as Record<string, [Kim, string]>;
export const KIM: Record<Kim, { ad: string; simge: string }> = {
  anne: { ad: 'Annem', simge: '👩' },
  nine: { ad: 'Ninem', simge: '👵' },
  ogretmen: { ad: 'Öğretmenim', simge: '👩‍🏫' },
  hoca: { ad: 'Hoca hanım', simge: '🧕' },
};

/** Resimli seçenek: resim public/edep/<r>.webp */
export type Kart = { r: string; yazi: string };
/** Odada bulunacak eşya; yer iç mekân resminde % (x, y) */
export type BulEsya = { e: string; x: number; y: number };

/** edep: doğru yapınca büyük gösterilen ve deftere yazılan kısa cümle */
export type An =
  | { tur: 'iki'; soru: string; dogru: Kart; yanlis: Kart; hata: string; aferin: string; edep: string }
  | { tur: 'sira'; soru: string; adimlar: Kart[]; hata: string; aferin: string; edep: string }
  | { tur: 'soz'; soru: string; soz: string; cevap: string; edep: string }
  | { tur: 'bul'; soru: string; esyalar: BulEsya[]; hedef: { x: number; y: number; e?: string }; aferin: string; edep: string };

export type Durak = {
  id: string;
  ad: string;
  /** haritadaki yer: x % (genişlik), y sıra (0 en alt) */
  x: number;
  hazir: boolean;
  simge: string;
  kim?: Kim;
  gorev?: string;
  ipucu?: string;
  dugme?: string;
  /** giydirmede şart olan parça (camide başörtüsü) ve hatırlatma cümlesi */
  gerek?: { bolum: 'bas'; soz: string };
  kapi?: An;
  /** iç mekân: resmin hangi yatay noktası ortada dursun (%), Meryem ekranın hangi yanında */
  odak?: number;
  meryem?: 'sol' | 'sag';
  /** ev sahibinin resimdeki yeri (kalpler oradan uçar) */
  sahip?: { x: number; y: number };
  karsilama?: string;
  anlar?: An[];
  kapanis?: string;
  hediyeSoz?: string;
  defterSoz?: string;
  kelime?: { ad: string; anlam: string };
  istilah?: { soz: string; anlam: string };
  hediyeler?: string[];
};

export const DURAKLAR: Durak[] = [
  {
    id: 'nine', ad: 'Nine evi', x: 30, hazir: true, simge: '👵', kim: 'nine',
    gorev: 'n_gorev', ipucu: 'Nineni ziyarete gidiyorsun. Temiz ve güzel giyin.', dugme: '🚪 Nineme git',
    kapi: {
      tur: 'sira', soru: 'n_kapi_soru', hata: 'n_kapi_yanlis', aferin: 'n_kapi_aferin', edep: 'Kapıyı nazikçe çal, selam ver, ayakkabılarını düzgünce çıkar.',
      adimlar: [{ r: 'a1', yazi: 'Kapıyı nazikçe çal' }, { r: 'a2', yazi: 'Selam ver' }, { r: 'a3', yazi: 'Ayakkabılarını düzgünce çıkar' }],
    },
    odak: 38, meryem: 'sag', sahip: { x: 24, y: 46 }, karsilama: 'n_karsilama',
    anlar: [
      { tur: 'soz', soru: 'n_soz_soru', soz: 'Esselâmü aleyküm, ninecim!', cevap: 'n_soz_cevap', edep: 'Büyüğünü görünce selam ver.' },
      { tur: 'iki', soru: 'n_el_soru', dogru: { r: 'a4', yazi: 'Elini öp' }, yanlis: { r: 'a5', yazi: 'Tablete dal' }, hata: 'n_el_yanlis', aferin: 'n_el_aferin', edep: 'Büyüklerinin elini öp, hâlini hatırını sor.' },
      { tur: 'iki', soru: 'n_otur_soru', dogru: { r: 'a6', yazi: 'Edeplice otur' }, yanlis: { r: 'a7', yazi: 'Koltuğa uzan' }, hata: 'n_otur_yanlis', aferin: 'n_otur_aferin', edep: 'Edeplice otur, ayaklarını uzatma.' },
      { tur: 'iki', soru: 'n_dinle_soru', dogru: { r: 'a8', yazi: 'Güzelce dinle' }, yanlis: { r: 'a9', yazi: 'Bağır, sözünü kes' }, hata: 'n_dinle_yanlis', aferin: 'n_dinle_aferin', edep: 'Büyükler konuşurken sessizce dinle.' },
      { tur: 'bul', soru: 'n_bul_soru', esyalar: [{ e: '👓', x: 42, y: 77 }, { e: '🧶', x: 12, y: 63 }], hedef: { x: 24, y: 46 }, aferin: 'n_bul_aferin', edep: 'Büyüklerine yardım et.' },
    ],
    kapanis: 'n_kapanis', hediyeSoz: 'n_hediye', defterSoz: 'n_defter',
    kelime: { ad: 'Saygı', anlam: 'Büyüklerimizi sevmek, onları dinlemek ve incitmemek.' },
    istilah: { soz: 'Esselâmü aleyküm', anlam: "Allah'ın selamı üzerinize olsun. Cevabı: Ve aleyküm selâm." },
    hediyeler: ['bas-pudra', 'kolye-inci', 'bros-gul', 'toka-kurdele'],
  },
  {
    id: 'okul', ad: 'Okul', x: 70, hazir: true, simge: '🏫', kim: 'ogretmen',
    gorev: 'o_gorev', ipucu: 'Okula gidiyorsun. Düzgün ve temiz giyin.', dugme: '🎒 Okula git',
    odak: 62, meryem: 'sol', sahip: { x: 88, y: 36 }, karsilama: 'o_karsilama',
    anlar: [
      {
        tur: 'bul', soru: 'o_bul_soru', aferin: 'o_bul_aferin', edep: 'Eşyalarını düzenli tut.', hedef: { x: 84, y: 62, e: '🎒' },
        esyalar: [{ e: '✏️', x: 40, y: 76 }, { e: '📒', x: 60, y: 79 }, { e: '🖍️', x: 79, y: 75 }, { e: '📏', x: 78, y: 45 }],
      },
      { tur: 'soz', soru: 'o_soz_soru', soz: 'Bismillahirrahmanirrahim!', cevap: 'o_soz_cevap', edep: 'Her işe Bismillah ile başla.' },
      { tur: 'iki', soru: 'o_dinle_soru', dogru: { r: 'a12', yazi: 'Dikkatle dinle' }, yanlis: { r: 'b1', yazi: 'Arkadaşınla fısıldaş' }, hata: 'o_dinle_yanlis', aferin: 'o_dinle_aferin', edep: 'Öğretmenini dikkatle dinle.' },
      { tur: 'iki', soru: 'o_parmak_soru', dogru: { r: 'a10', yazi: 'Parmak kaldır' }, yanlis: { r: 'a11', yazi: 'Bağırarak sor' }, hata: 'o_parmak_yanlis', aferin: 'o_parmak_aferin', edep: 'Parmak kaldır, sıranı bekle.' },
      { tur: 'iki', soru: 'o_kalem_soru', dogru: { r: 'b2', yazi: 'Kalemini ver' }, yanlis: { r: 'b3', yazi: 'Sırtını dön' }, hata: 'o_kalem_yanlis', aferin: 'o_kalem_aferin', edep: 'Arkadaşına yardım et, paylaş.' },
    ],
    kapanis: 'o_kapanis', hediyeSoz: 'o_hediye', defterSoz: 'o_defter',
    kelime: { ad: 'Düzen', anlam: 'Her şeyin yerli yerinde olması; işini sırayla, güzelce yapmak.' },
    istilah: { soz: 'Bismillahirrahmanirrahim', anlam: "Rahman ve Rahim olan Allah'ın adıyla." },
    hediyeler: ['elbise-lacivert', 'bas-mavi', 'eldiven-mavi', 'toka-yildiz'],
  },
  {
    id: 'cami', ad: 'Cami', x: 32, hazir: true, simge: '🕌', kim: 'hoca',
    gorev: 'c_gorev', ipucu: 'Camiye gidiyorsun. Başörtünü takmayı unutma.', dugme: '🕌 Camiye git',
    gerek: { bolum: 'bas', soz: 'c_gerek' },
    kapi: {
      tur: 'sira', soru: 'c_kapi_soru', hata: 'c_kapi_yanlis', aferin: 'c_kapi_aferin', edep: 'Ayakkabılarını ayakkabılığa koy, sağ ayağınla gir.',
      adimlar: [{ r: 'b4', yazi: 'Ayakkabılarını çıkar' }, { r: 'b5', yazi: 'Ayakkabılığa koy' }, { r: 'b6', yazi: 'Sağ ayakla gir' }],
    },
    odak: 30, meryem: 'sag', sahip: { x: 10, y: 60 }, karsilama: 'c_karsilama',
    anlar: [
      { tur: 'iki', soru: 'c_ses_soru', dogru: { r: 'b7', yazi: 'Yavaşça konuş' }, yanlis: { r: 'b8', yazi: 'Bağır' }, hata: 'c_ses_yanlis', aferin: 'c_ses_aferin', edep: 'Camide yavaşça konuş.' },
      { tur: 'iki', soru: 'c_yuru_soru', dogru: { r: 'b9', yazi: 'Sakince yürü' }, yanlis: { r: 'b10', yazi: 'Koş' }, hata: 'c_yuru_yanlis', aferin: 'c_yuru_aferin', edep: 'Camide koşma, sakince yürü.' },
      { tur: 'iki', soru: 'c_gec_soru', dogru: { r: 'b11', yazi: 'Arkasından geç' }, yanlis: { r: 'b12', yazi: 'Önünden geç' }, hata: 'c_gec_yanlis', aferin: 'c_gec_aferin', edep: 'Namaz kılanın önünden geçme.' },
      { tur: 'bul', soru: 'c_bul_soru', esyalar: [{ e: '📿', x: 30, y: 77 }, { e: '📖', x: 52, y: 79 }], hedef: { x: 21, y: 64 }, aferin: 'c_bul_aferin', edep: "Kur'an-ı Kerim'i yerde bırakma, yüksek bir yere koy." },
      { tur: 'soz', soru: 'c_soz_soru', soz: 'Allah kabul etsin!', cevap: 'c_soz_cevap', edep: "Namaz kılana \"Allah kabul etsin\" de." },
    ],
    kapanis: 'c_kapanis', hediyeSoz: 'c_hediye', defterSoz: 'c_defter',
    kelime: { ad: 'Edep', anlam: 'Her yerde, her işte güzel davranmak.' },
    istilah: { soz: 'Allah kabul etsin', anlam: 'Namaz kılana, ibadet edene söylenir. Cevabı: Cümlemizden.' },
    hediyeler: ['elbise-krem', 'bas-krem', 'kolye-hilal', 'ayakkabi-krem'],
  },
  { id: 'park', ad: 'Park', x: 68, hazir: false, simge: '🌳' },
  { id: 'iftar', ad: 'İftar sofrası', x: 30, hazir: false, simge: '🌙' },
  { id: 'carsi', ad: 'Çarşı', x: 70, hazir: false, simge: '🛍️' },
  { id: 'bayram', ad: 'Bayram yeri', x: 32, hazir: false, simge: '🎈' },
  { id: 'kina', ad: 'Kına gecesi', x: 68, hazir: false, simge: '🪔' },
  { id: 'dugun', ad: 'Düğün salonu', x: 50, hazir: false, simge: '💐' },
];

export const durakBul = (id: string) => DURAKLAR.find((d) => d.id === id);

/** Bir durağın açık olup olmadığı: ilki hep açık, sonrakiler bir önceki bitince */
export function acikDurak(i: number, bitti: string[]) {
  const d = DURAKLAR[i];
  if (!d?.hazir) return false;
  return i === 0 || bitti.includes(DURAKLAR[i - 1].id);
}

/** Bir durağın bütün cümleleri (sesleri önceden indirmek için) */
export function durakSozleri(d: Durak): string[] {
  const l: string[] = [];
  const an = (a: An) => {
    l.push(a.soru);
    if (a.tur === 'soz') l.push(a.cevap);
    else {
      if ('hata' in a) l.push(a.hata);
      l.push(a.aferin);
    }
  };
  for (const k of [d.gorev, d.gerek?.soz, d.karsilama, d.kapanis, d.hediyeSoz, d.defterSoz]) if (k) l.push(k);
  if (d.kapi) an(d.kapi);
  d.anlar?.forEach(an);
  return l;
}

/** Durağın edep listesi (deftere yazılır) */
export const edepler = (d: Durak) => [...(d.kapi ? [d.kapi.edep] : []), ...(d.anlar || []).map((a) => a.edep)];
