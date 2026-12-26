// Haritanın durakları ve her durağın akışı (17 Aralık 2026: harita + ilk 3 durak; aynı gün kalan 6 durak;
// 20 Aralık 2026: Evimiz, Hasta ziyareti, Kütüphane, Kış bahçesi; hediyeleri bluz/gömlek/kazak + etek).
// 23 Aralık 2026: Fırın, Çiçek bahçesi, Çiftlik, Kermes, Tren garı. Haritadaki yerleri src/mahalle.ts'te.
// Cümleler data/konusma.json'da (kim, metin); sesleri public/konusma/<id>.mp3 (scripts/konusma-kes.py).
// Resimler: bina public/harita/<id>.webp, iç mekân public/ic/<id>.webp, edep resimleri public/edep/<a1..j12>.webp.
import konusma from '../data/konusma.json';

export type Kim = 'anne' | 'nine' | 'ogretmen' | 'hoca' | 'arkadas' | 'teyze' | 'satici' | 'gelin' | 'kutuphaneci' | 'firinci' | 'dede' | 'fistik';
export const KONUSMA = konusma as unknown as Record<string, [Kim, string]>;
export const KIM: Record<Kim, { ad: string; simge: string }> = {
  anne: { ad: 'Annem', simge: '👩' },
  nine: { ad: 'Ninem', simge: '👵' },
  ogretmen: { ad: 'Öğretmenim', simge: '👩‍🏫' },
  hoca: { ad: 'Hoca hanım', simge: '🧕' },
  arkadas: { ad: 'Zehra', simge: '👧' },
  teyze: { ad: 'Hatice teyze', simge: '🧕' },
  satici: { ad: 'Fatma teyze', simge: '👩‍🦳' },
  gelin: { ad: 'Esma abla', simge: '👰' },
  kutuphaneci: { ad: 'Rabia abla', simge: '📚' },
  firinci: { ad: 'Emine teyze', simge: '🧕' },
  dede: { ad: 'Dedem', simge: '👴' },
  fistik: { ad: 'Fıstık', simge: '👩‍🦰' },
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
    id: 'nine', ad: 'Nine evi', hazir: true, simge: '👵', kim: 'nine',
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
    id: 'okul', ad: 'Okul', hazir: true, simge: '🏫', kim: 'ogretmen',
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
    id: 'cami', ad: 'Cami', hazir: true, simge: '🕌', kim: 'hoca',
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
  {
    id: 'park', ad: 'Park', hazir: true, simge: '🌳', kim: 'arkadas',
    gorev: 'p_gorev', ipucu: 'Parkta Zehra ile oynayacaksın. Rahat ve güzel giyin.', dugme: '🌳 Parka git',
    odak: 40, meryem: 'sag', sahip: { x: 18, y: 45 }, karsilama: 'p_karsilama',
    anlar: [
      { tur: 'iki', soru: 'p_sira_soru', dogru: { r: 'c1', yazi: 'Sıranı bekle' }, yanlis: { r: 'c2', yazi: 'İtip öne geç' }, hata: 'p_sira_yanlis', aferin: 'p_sira_aferin', edep: 'Oyunda sıranı sabırla bekle.' },
      { tur: 'iki', soru: 'p_dus_soru', dogru: { r: 'c3', yazi: 'Kaldır, iyi misin de' }, yanlis: { r: 'c4', yazi: 'Gül' }, hata: 'p_dus_yanlis', aferin: 'p_dus_aferin', edep: 'Düşen arkadaşına yardım et, ona gülme.' },
      { tur: 'iki', soru: 'p_kedi_soru', dogru: { r: 'c5', yazi: 'Su ver' }, yanlis: { r: 'c6', yazi: 'Kuyruğunu çek' }, hata: 'p_kedi_yanlis', aferin: 'p_kedi_aferin', edep: 'Hayvanlara şefkatli davran.' },
      {
        tur: 'bul', soru: 'p_bul_soru', aferin: 'p_bul_aferin', edep: 'Çöpünü yere atma, çöp kutusuna at.', hedef: { x: 30, y: 62, e: '🗑️' },
        esyalar: [{ e: '🥤', x: 12, y: 76 }, { e: '🍌', x: 42, y: 79 }, { e: '📄', x: 62, y: 75 }],
      },
      { tur: 'soz', soru: 'p_soz_soru', soz: 'Maşallah, ne güzel olmuş!', cevap: 'p_soz_cevap', edep: 'Güzel bir şey görünce "Maşallah" de.' },
    ],
    kapanis: 'p_kapanis', hediyeSoz: 'p_hediye', defterSoz: 'p_defter',
    kelime: { ad: 'Nezaket', anlam: 'Herkese ve her canlıya kibar, yumuşak davranmak.' },
    istilah: { soz: 'Maşallah', anlam: 'Allah dilemiş, ne güzel yaratmış. Güzel bir şey görünce söylenir.' },
    hediyeler: ['elbise-seftali', 'bas-yesil', 'eldiven-yesil', 'kolye-kelebek', 'toka-papatya'],
  },
  {
    id: 'iftar', ad: 'İftar sofrası', hazir: true, simge: '🌙', kim: 'teyze',
    gorev: 'if_gorev', ipucu: 'Evimize iftara misafir geliyor. Misafirini güzel bir kıyafetle karşıla.', dugme: '🌙 Misafiri karşıla',
    kapi: { tur: 'iki', soru: 'if_kapi_soru', dogru: { r: 'd1', yazi: 'Güler yüzle karşıla' }, yanlis: { r: 'd2', yazi: 'Kaçıp git' }, hata: 'if_kapi_yanlis', aferin: 'if_kapi_aferin', edep: 'Misafirini güler yüzle karşıla, "Hoş geldiniz" de.' },
    odak: 35, meryem: 'sag', sahip: { x: 12, y: 40 }, karsilama: 'if_karsilama',
    anlar: [
      { tur: 'iki', soru: 'if_yer_soru', dogru: { r: 'd3', yazi: 'En güzel yeri ona ver' }, yanlis: { r: 'd4', yazi: 'En güzel yere sen otur' }, hata: 'if_yer_yanlis', aferin: 'if_yer_aferin', edep: 'Misafirine en güzel yeri ver.' },
      {
        tur: 'bul', soru: 'if_bul_soru', aferin: 'if_bul_aferin', edep: 'Sofrayı hazırlamaya yardım et.', hedef: { x: 26, y: 44 },
        esyalar: [{ e: '🍞', x: 10, y: 75 }, { e: '🫒', x: 38, y: 79 }, { e: '💧', x: 60, y: 76 }],
      },
      { tur: 'iki', soru: 'if_ezan_soru', dogru: { r: 'd5', yazi: 'Ezanı sabırla bekle' }, yanlis: { r: 'd6', yazi: 'Gizlice ye' }, hata: 'if_ezan_yanlis', aferin: 'if_ezan_aferin', edep: 'Ezanı sabırla bekle, Bismillah ile başla.' },
      { tur: 'soz', soru: 'if_soz_soru', soz: 'Elhamdülillah!', cevap: 'if_soz_cevap', edep: 'Yemekten sonra "Elhamdülillah" de, şükret.' },
    ],
    kapanis: 'if_kapanis', hediyeSoz: 'if_hediye', defterSoz: 'if_defter',
    kelime: { ad: 'Misafirperverlik', anlam: 'Misafiri sevinçle karşılamak ve ona güzelce ikram etmek.' },
    istilah: { soz: 'Elhamdülillah', anlam: "Her şey için Allah'a hamdolsun. Yemekten sonra ve sevinince söylenir." },
    hediyeler: ['elbise-gece', 'bas-lacivert', 'eldiven-altin', 'tac-hilal', 'canta-fener'],
  },
  {
    id: 'carsi', ad: 'Çarşı', hazir: true, simge: '🛍️', kim: 'satici',
    gorev: 'cr_gorev', ipucu: 'Annenle çarşıya gidiyorsun. Güzelce giyin.', dugme: '🛍️ Çarşıya git',
    odak: 62, meryem: 'sol', sahip: { x: 85, y: 38 }, karsilama: 'cr_karsilama',
    anlar: [
      {
        tur: 'bul', soru: 'cr_bul_soru', aferin: 'cr_bul_aferin', edep: 'Düşen eşyaları topla, sahibine ver.', hedef: { x: 85, y: 40 },
        esyalar: [{ e: '🧣', x: 36, y: 77 }, { e: '🎀', x: 57, y: 79 }, { e: '🧸', x: 78, y: 75 }],
      },
      { tur: 'iki', soru: 'cr_iste_soru', dogru: { r: 'c8', yazi: 'Elindekine razı ol' }, yanlis: { r: 'c7', yazi: 'Her şeyi iste, ağla' }, hata: 'cr_iste_yanlis', aferin: 'cr_iste_aferin', edep: 'Elindekine razı ol, teşekkür et.' },
      { tur: 'iki', soru: 'cr_para_soru', dogru: { r: 'c9', yazi: 'Fazlayı geri ver' }, yanlis: { r: 'c10', yazi: 'Cebine koy' }, hata: 'cr_para_yanlis', aferin: 'cr_para_aferin', edep: 'Başkasının hakkını alma, dürüst ol.' },
      { tur: 'soz', soru: 'cr_soz_soru', soz: 'Allah bereket versin!', cevap: 'cr_soz_cevap', edep: 'Alışverişte "Allah bereket versin" de.' },
      { tur: 'iki', soru: 'cr_yasli_soru', dogru: { r: 'c11', yazi: 'Poşetini taşı' }, yanlis: { r: 'c12', yazi: 'Görmezden gel' }, hata: 'cr_yasli_yanlis', aferin: 'cr_yasli_aferin', edep: 'Yaşlılara yardım et.' },
    ],
    kapanis: 'cr_kapanis', hediyeSoz: 'cr_hediye', defterSoz: 'cr_defter',
    kelime: { ad: 'Dürüstlük', anlam: 'Her zaman doğruyu söylemek, kimsenin hakkını almamak.' },
    istilah: { soz: 'Allah bereket versin', anlam: 'Allah kazancını bol ve hayırlı etsin. Cevabı: Cümlemize.' },
    hediyeler: ['canta-mor', 'ayakkabi-sari', 'eldiven-sari', 'kolye-boncuk', 'toka-cilek'],
  },
  {
    id: 'bayram', ad: 'Bayram yeri', hazir: true, simge: '🎈', kim: 'nine',
    gorev: 'b_gorev', ipucu: 'Bugün bayram! En güzel bayramlığını giy.', dugme: '🎈 Bayram yerine git',
    odak: 38, meryem: 'sag', sahip: { x: 22, y: 48 }, karsilama: 'b_karsilama',
    anlar: [
      { tur: 'soz', soru: 'b_soz_soru', soz: 'Bayramınız mübarek olsun!', cevap: 'b_soz_cevap', edep: 'Büyüklerinin bayramını kutla.' },
      { tur: 'iki', soru: 'b_el_soru', dogru: { r: 'd7', yazi: 'Elini öp' }, yanlis: { r: 'd8', yazi: 'Harçlık iste' }, hata: 'b_el_yanlis', aferin: 'b_el_aferin', edep: 'Bayramda büyüklerinin elini öp.' },
      { tur: 'iki', soru: 'b_baris_soru', dogru: { r: 'd9', yazi: 'Barış, sarıl' }, yanlis: { r: 'd10', yazi: 'Küs kal' }, hata: 'b_baris_yanlis', aferin: 'b_baris_aferin', edep: 'Küs olduğun arkadaşınla barış.' },
      {
        tur: 'bul', soru: 'b_bul_soru', aferin: 'b_bul_aferin', edep: 'Sevincini ve şekerini paylaş.', hedef: { x: 34, y: 54 },
        esyalar: [{ e: '🍬', x: 13, y: 76 }, { e: '🍭', x: 30, y: 79 }, { e: '🍫', x: 55, y: 75 }],
      },
      { tur: 'iki', soru: 'b_komsu_soru', dogru: { r: 'd11', yazi: 'Komşuyu ziyaret et' }, yanlis: { r: 'd12', yazi: 'Atlıkarıncaya koş' }, hata: 'b_komsu_yanlis', aferin: 'b_komsu_aferin', edep: 'Bayramda yalnız kalanları ziyaret et.' },
    ],
    kapanis: 'b_kapanis', hediyeSoz: 'b_hediye', defterSoz: 'b_defter',
    kelime: { ad: 'Kardeşlik', anlam: 'Birbirimizi sevmek, küsleri barıştırmak ve sevinci paylaşmak.' },
    istilah: { soz: 'Bayramınız mübarek olsun', anlam: 'Bayramınız kutlu ve bereketli olsun. Cevabı: Sizin de bayramınız mübarek olsun.' },
    hediyeler: ['elbise-fusya', 'bas-fusya', 'ayakkabi-kirmizi', 'tac-pembe', 'canta-kurdele'],
  },
  {
    id: 'kina', ad: 'Kına gecesi', hazir: true, simge: '🪔', kim: 'gelin',
    gorev: 'k_gorev', ipucu: 'Esma ablanın kına gecesine gidiyorsun. Süslü ve güzel giyin.', dugme: '🪔 Kına gecesine git',
    odak: 64, meryem: 'sol', sahip: { x: 74, y: 46 }, karsilama: 'k_karsilama',
    anlar: [
      { tur: 'soz', soru: 'k_soz_soru', soz: 'Allah mesut etsin!', cevap: 'k_soz_cevap', edep: 'Evlenecek olana "Allah mesut etsin" de.' },
      { tur: 'iki', soru: 'k_el_soru', dogru: { r: 'e1', yazi: 'Sen de el çırp' }, yanlis: { r: 'e2', yazi: 'Köşede telefona bak' }, hata: 'k_el_yanlis', aferin: 'k_el_aferin', edep: 'Sevinçli günde sevince ortak ol.' },
      {
        tur: 'bul', soru: 'k_bul_soru', aferin: 'k_bul_aferin', edep: 'Hazırlıklara yardım et.', hedef: { x: 87, y: 59 },
        esyalar: [{ e: '🕯️', x: 41, y: 77 }, { e: '🕯️', x: 56, y: 79 }, { e: '🕯️', x: 76, y: 75 }],
      },
      { tur: 'iki', soru: 'k_aglama_soru', dogru: { r: 'e3', yazi: 'Sarıl, teselli et' }, yanlis: { r: 'e4', yazi: 'Gül' }, hata: 'k_aglama_yanlis', aferin: 'k_aglama_aferin', edep: 'Üzülene sarıl, onu teselli et.' },
      { tur: 'iki', soru: 'k_ikram_soru', dogru: { r: 'e5', yazi: 'Önce büyüklere ikram et' }, yanlis: { r: 'e6', yazi: 'Önce sen al' }, hata: 'k_ikram_yanlis', aferin: 'k_ikram_aferin', edep: 'İkram ederken büyüklerden başla.' },
    ],
    kapanis: 'k_kapanis', hediyeSoz: 'k_hediye', defterSoz: 'k_defter',
    kelime: { ad: 'Muhabbet', anlam: 'Birbirimizi sevmek ve sevinçli günlerde bir arada olmak.' },
    istilah: { soz: 'Allah mesut etsin', anlam: 'Allah sizi mutlu etsin. Evlenecek olanlara söylenir. Cevabı: Amin.' },
    hediyeler: ['elbise-bindalli', 'bas-kirmizi', 'kolye-gerdan', 'eldiven-kirmizi'],
  },
  {
    id: 'dugun', ad: 'Düğün salonu', hazir: true, simge: '💐', kim: 'gelin',
    gorev: 'd_gorev', ipucu: 'Esma ablanın düğününde nedimesin. En güzel kıyafetini giy.', dugme: '💐 Düğüne git',
    odak: 40, meryem: 'sag', sahip: { x: 27, y: 42 }, karsilama: 'd_karsilama',
    anlar: [
      { tur: 'iki', soru: 'd_etek_soru', dogru: { r: 'e7', yazi: 'Eteği özenle tut' }, yanlis: { r: 'e8', yazi: 'Eteğe bas' }, hata: 'd_etek_yanlis', aferin: 'd_etek_aferin', edep: 'Gelinin eteğini özenle tut.' },
      {
        tur: 'bul', soru: 'd_bul_soru', aferin: 'd_bul_aferin', edep: 'Sevdiklerine yardım et.', hedef: { x: 27, y: 45 },
        esyalar: [{ e: '🌹', x: 14, y: 76 }, { e: '🌷', x: 33, y: 79 }, { e: '🌸', x: 58, y: 75 }],
      },
      { tur: 'iki', soru: 'd_sofra_soru', dogru: { r: 'e9', yazi: 'Ağzını kapatarak ye' }, yanlis: { r: 'e10', yazi: 'Ağzın doluyken konuş' }, hata: 'd_sofra_yanlis', aferin: 'd_sofra_aferin', edep: 'Sofrada edeplice ye.' },
      { tur: 'iki', soru: 'd_yalniz_soru', dogru: { r: 'e11', yazi: 'Elinden tut, aramıza al' }, yanlis: { r: 'e12', yazi: 'Sırtını dön' }, hata: 'd_yalniz_yanlis', aferin: 'd_yalniz_aferin', edep: 'Yalnız kalanı aranıza al.' },
      { tur: 'soz', soru: 'd_soz_soru', soz: 'Allah bir yastıkta kocatsın!', cevap: 'd_soz_cevap', edep: 'Yeni evlenenlere hayır dua et.' },
    ],
    kapanis: 'd_kapanis', hediyeSoz: 'd_hediye', defterSoz: 'd_defter',
    kelime: { ad: 'Vefa', anlam: 'Sevdiklerimizi unutmamak, mutlu günlerinde yanlarında olmak.' },
    istilah: { soz: 'Allah bir yastıkta kocatsın', anlam: 'Ömür boyu birlikte, mutlu yaşayın. Yeni evlenenlere söylenir. Cevabı: Amin.' },
    hediyeler: ['elbise-nedime', 'tac-gumus', 'ayakkabi-gumus', 'buket-beyaz', 'toka-inci'],
  },
  {
    id: 'ev', ad: 'Evimiz', hazir: true, simge: '🏡', kim: 'anne',
    gorev: 'ev_gorev', ipucu: 'Eve dönüyorsun. Evde rahat ve güzel giyin.', dugme: '🏡 Eve dön',
    kapi: {
      tur: 'sira', soru: 'ev_kapi_soru', hata: 'ev_kapi_yanlis', aferin: 'ev_kapi_aferin', edep: 'Eve girince selam ver, ayakkabılarını düzelt, ellerini yıka.',
      adimlar: [{ r: 'a2', yazi: 'Selam ver' }, { r: 'a3', yazi: 'Ayakkabılarını düzgünce çıkar' }, { r: 'f1', yazi: 'Ellerini yıka' }],
    },
    odak: 36, meryem: 'sag', sahip: { x: 15, y: 44 }, karsilama: 'ev_karsilama',
    anlar: [
      { tur: 'iki', soru: 'ev_cagir_soru', dogru: { r: 'f2', yazi: '"Efendim anneciğim" de' }, yanlis: { r: 'f3', yazi: 'Duymazdan gel' }, hata: 'ev_cagir_yanlis', aferin: 'ev_cagir_aferin', edep: 'Annen seslenince hemen "Efendim" de.' },
      { tur: 'iki', soru: 'ev_kardes_soru', dogru: { r: 'f4', yazi: 'Oyuncağını paylaş' }, yanlis: { r: 'f5', yazi: 'Elinden çek' }, hata: 'ev_kardes_yanlis', aferin: 'ev_kardes_aferin', edep: 'Kardeşine şefkat göster, paylaş.' },
      {
        tur: 'bul', soru: 'ev_bul_soru', aferin: 'ev_bul_aferin', edep: 'Oyuncaklarını topla, odanı düzenli tut.', hedef: { x: 6, y: 54 },
        esyalar: [{ e: '🪀', x: 16, y: 76 }, { e: '🧩', x: 36, y: 79 }, { e: '🚗', x: 57, y: 75 }],
      },
      { tur: 'iki', soru: 'ev_sofra_soru', dogru: { r: 'f6', yazi: 'Sofrayı kurmaya yardım et' }, yanlis: { r: 'f7', yazi: 'Tablete dal' }, hata: 'ev_sofra_yanlis', aferin: 'ev_sofra_aferin', edep: 'Evde annene babana yardım et.' },
      { tur: 'soz', soru: 'ev_soz_soru', soz: 'Allah razı olsun, anneciğim!', cevap: 'ev_soz_cevap', edep: 'İyilik görünce "Allah razı olsun" de.' },
    ],
    kapanis: 'ev_kapanis', hediyeSoz: 'ev_hediye', defterSoz: 'ev_defter',
    kelime: { ad: 'Yardımseverlik', anlam: 'Evde ve her yerde, kimse istemeden yardıma koşmak.' },
    istilah: { soz: 'Allah razı olsun', anlam: 'Allah senden hoşnut olsun. Bir iyilik görünce söylenir. Cevabı: Senden de razı olsun.' },
    hediyeler: ['bluz-lila', 'gomlek-nane', 'etek-mor', 'etek-gul'],
  },
  {
    id: 'hasta', ad: 'Hasta ziyareti', hazir: true, simge: '💐', kim: 'teyze',
    gorev: 'hs_gorev', ipucu: 'Hasta komşunu ziyarete gidiyorsun. Temiz ve sade bir kıyafet seç.', dugme: '💐 Ziyarete git',
    kapi: { tur: 'iki', soru: 'hs_kapi_soru', dogru: { r: 'a1', yazi: 'Kapıyı yavaşça çal' }, yanlis: { r: 'f8', yazi: 'Kapıyı yumrukla' }, hata: 'hs_kapi_yanlis', aferin: 'hs_kapi_aferin', edep: 'Hastanın kapısını yavaşça çal.' },
    odak: 32, meryem: 'sag', sahip: { x: 20, y: 40 }, karsilama: 'hs_karsilama',
    anlar: [
      { tur: 'soz', soru: 'hs_soz_soru', soz: 'Geçmiş olsun teyzeciğim, Allah şifa versin!', cevap: 'hs_soz_cevap', edep: 'Hastaya "Geçmiş olsun, Allah şifa versin" de.' },
      { tur: 'iki', soru: 'hs_ses_soru', dogru: { r: 'f9', yazi: 'Yavaşça konuş' }, yanlis: { r: 'f10', yazi: 'Gürültü yap' }, hata: 'hs_ses_yanlis', aferin: 'hs_ses_aferin', edep: 'Hastanın yanında yavaş konuş, onu yorma.' },
      {
        tur: 'bul', soru: 'hs_bul_soru', aferin: 'hs_bul_aferin', edep: 'Hastaya küçük bir hediye götür, gönlünü al.', hedef: { x: 22, y: 42 },
        esyalar: [{ e: '💐', x: 14, y: 76 }, { e: '🍊', x: 34, y: 79 }, { e: '💌', x: 54, y: 75 }],
      },
      { tur: 'iki', soru: 'hs_dua_soru', dogru: { r: 'f11', yazi: 'Dua et' }, yanlis: { r: 'f12', yazi: 'İlaçlarla oyna' }, hata: 'hs_dua_yanlis', aferin: 'hs_dua_aferin', edep: 'Hasta için dua et, ilaçlara dokunma.' },
    ],
    kapanis: 'hs_kapanis', hediyeSoz: 'hs_hediye', defterSoz: 'hs_defter',
    kelime: { ad: 'Şefkat', anlam: 'Hastaya, küçüğe ve zor durumda olana yumuşak ve sevgiyle davranmak.' },
    istilah: { soz: 'Geçmiş olsun, Allah şifa versin', anlam: 'Hastalığın geçsin, Allah sana sağlık versin. Hastaya söylenir. Cevabı: Amin, sağ ol.' },
    hediyeler: ['bluz-pembe', 'etek-tul', 'buket-papatya', 'toka-kalp'],
  },
  {
    id: 'kutuphane', ad: 'Kütüphane', hazir: true, simge: '📚', kim: 'kutuphaneci',
    gorev: 'kt_gorev', ipucu: 'Kütüphaneye kitap okumaya gidiyorsun. Düzgün ve güzel giyin.', dugme: '📚 Kütüphaneye git',
    odak: 62, meryem: 'sol', sahip: { x: 86, y: 46 }, karsilama: 'kt_karsilama',
    anlar: [
      { tur: 'iki', soru: 'kt_ses_soru', dogru: { r: 'g1', yazi: 'Fısıldayarak konuş' }, yanlis: { r: 'g2', yazi: 'Yüksek sesle konuş' }, hata: 'kt_ses_yanlis', aferin: 'kt_ses_aferin', edep: 'Kütüphanede sessiz ol, kimseyi rahatsız etme.' },
      { tur: 'iki', soru: 'kt_ayrac_soru', dogru: { r: 'g3', yazi: 'Ayraç koy' }, yanlis: { r: 'g4', yazi: 'Sayfayı kıvır' }, hata: 'kt_ayrac_yanlis', aferin: 'kt_ayrac_aferin', edep: 'Kitabı özenle tut, sayfasını kıvırma.' },
      {
        tur: 'bul', soru: 'kt_bul_soru', aferin: 'kt_bul_aferin', edep: 'Okuduğun kitabı yerine koy.', hedef: { x: 56, y: 53 },
        esyalar: [{ e: '📕', x: 36, y: 77 }, { e: '📗', x: 56, y: 79 }, { e: '📘', x: 78, y: 75 }],
      },
      { tur: 'iki', soru: 'kt_temiz_soru', dogru: { r: 'g5', yazi: 'Temiz elle oku' }, yanlis: { r: 'g6', yazi: 'Kitabın üstünde ye' }, hata: 'kt_temiz_yanlis', aferin: 'kt_temiz_aferin', edep: 'Kitabı temiz elle oku, üstünde bir şey yeme.' },
      { tur: 'soz', soru: 'kt_soz_soru', soz: 'Rabbi zidnî ilmâ!', cevap: 'kt_soz_cevap', edep: 'Okumaya başlarken "Rabbi zidnî ilmâ" de.' },
    ],
    kapanis: 'kt_kapanis', hediyeSoz: 'kt_hediye', defterSoz: 'kt_defter',
    kelime: { ad: 'İlim', anlam: 'Okuyarak, dinleyerek güzel ve faydalı şeyler öğrenmek.' },
    istilah: { soz: 'Rabbi zidnî ilmâ', anlam: "Rabbim, ilmimi artır. Kur'an'da geçen bir duadır; okumaya başlarken söylenir." },
    hediyeler: ['gomlek-mavi', 'bluz-sari', 'etek-ekose', 'canta-kitap'],
  },
  {
    id: 'kis', ad: 'Kış bahçesi', hazir: true, simge: '❄️', kim: 'arkadas',
    gorev: 'ks_gorev', ipucu: 'Dışarıda kar var! Sıcacık giyin, eldivenini unutma.', dugme: '❄️ Kış bahçesine git',
    odak: 36, meryem: 'sag', sahip: { x: 12, y: 40 }, karsilama: 'ks_karsilama',
    anlar: [
      { tur: 'soz', soru: 'ks_soz_soru', soz: 'Sübhanallah, ne güzel kar yağmış!', cevap: 'ks_soz_cevap', edep: 'Güzel bir şey görünce "Sübhanallah" de.' },
      {
        tur: 'bul', soru: 'ks_bul_soru', aferin: 'ks_bul_aferin', edep: 'Kışın kuşları unutma, onlara yem ver.', hedef: { x: 24, y: 22 },
        esyalar: [{ e: '🌾', x: 16, y: 76 }, { e: '🌻', x: 38, y: 79 }, { e: '🍞', x: 60, y: 75 }],
      },
      { tur: 'iki', soru: 'ks_oyun_soru', dogru: { r: 'g7', yazi: 'Birlikte kardan adam yap' }, yanlis: { r: 'g8', yazi: 'Yüzüne kartopu at' }, hata: 'ks_oyun_yanlis', aferin: 'ks_oyun_aferin', edep: 'Oyunda kimseyi incitme.' },
      { tur: 'iki', soru: 'ks_atki_soru', dogru: { r: 'g9', yazi: 'Atkını ver' }, yanlis: { r: 'g10', yazi: 'Gülüp geç' }, hata: 'ks_atki_yanlis', aferin: 'ks_atki_aferin', edep: 'Üşüyen arkadaşına kendi atkını ver.' },
      { tur: 'iki', soru: 'ks_kedi_soru', dogru: { r: 'g11', yazi: 'Sıcak bir yuva yap' }, yanlis: { r: 'g12', yazi: 'Kediyi kovala' }, hata: 'ks_kedi_yanlis', aferin: 'ks_kedi_aferin', edep: 'Soğukta kalan hayvanlara yardım et.' },
    ],
    kapanis: 'ks_kapanis', hediyeSoz: 'ks_hediye', defterSoz: 'ks_defter',
    kelime: { ad: 'Cömertlik', anlam: 'Elindekini, sevdiğin şeyi bile, gönülden paylaşmak.' },
    istilah: { soz: 'Sübhanallah', anlam: "Allah'ı her eksiklikten uzak tutarım. Allah'ın yarattığı güzellikleri görünce söylenir." },
    hediyeler: ['kazak-lila', 'kazak-turkuaz', 'etek-kadife', 'eldiven-yun'],
  },
  {
    id: 'firin', ad: 'Fırın', hazir: true, simge: '🥖', kim: 'firinci',
    gorev: 'fr_gorev', ipucu: 'Fırına gidiyorsun. Neşeli bir bluz ve etek seç!', dugme: '🥖 Fırına gir',
    odak: 36, meryem: 'sag', sahip: { x: 16, y: 32 }, karsilama: 'fr_karsilama',
    anlar: [
      { tur: 'soz', soru: 'fr_soz_soru', soz: 'Kolay gelsin, Emine teyze!', cevap: 'fr_soz_cevap', edep: 'Çalışan birini görünce "Kolay gelsin" de.' },
      { tur: 'iki', soru: 'fr_masa_soru', dogru: { r: 'h1', yazi: 'Maşayla al' }, yanlis: { r: 'h2', yazi: 'Hepsini elle' }, hata: 'fr_masa_yanlis', aferin: 'fr_masa_aferin', edep: 'Alacağın ekmeğe dokun, ötekileri elleme.' },
      { tur: 'iki', soru: 'fr_yer_soru', dogru: { r: 'h3', yazi: 'Alıp yükseğe koy' }, yanlis: { r: 'h4', yazi: 'Ayağınla vur' }, hata: 'fr_yer_yanlis', aferin: 'fr_yer_aferin', edep: 'Yerde ekmek görürsen alıp yükseğe koy.' },
      {
        tur: 'bul', soru: 'fr_bul_soru', aferin: 'fr_bul_aferin', edep: 'Çalışana yardım et.', hedef: { x: 10, y: 48, e: '🥣' },
        esyalar: [{ e: '🥚', x: 18, y: 77 }, { e: '🥛', x: 38, y: 79 }, { e: '🧈', x: 60, y: 75 }],
      },
      { tur: 'iki', soru: 'fr_bayat_soru', dogru: { r: 'h5', yazi: 'Kuşlarla paylaş' }, yanlis: { r: 'h6', yazi: 'Çöpe at' }, hata: 'fr_bayat_yanlis', aferin: 'fr_bayat_aferin', edep: 'Ekmeği israf etme, artanı kuşlara ver.' },
      { tur: 'iki', soru: 'fr_komsu_soru', dogru: { r: 'j11', yazi: 'Komşuna götür' }, yanlis: { r: 'j12', yazi: 'Hepsini kendin ye' }, hata: 'fr_komsu_yanlis', aferin: 'fr_komsu_aferin', edep: 'Güzel bir şey pişince komşunla paylaş.' },
    ],
    kapanis: 'fr_kapanis', hediyeSoz: 'fr_hediye', defterSoz: 'fr_defter',
    kelime: { ad: 'Nimet', anlam: "Allah'ın bize verdiği bütün güzel şeyler: ekmek, su, sağlık…" },
    istilah: { soz: 'Kolay gelsin', anlam: 'İşin kolay olsun. Çalışan birini görünce söylenir.' },
    hediyeler: ['bluz-cilek', 'etek-puan', 'canta-sepet', 'toka-kiraz'],
  },
  {
    id: 'bahce', ad: 'Çiçek bahçesi', hazir: true, simge: '🌷', kim: 'nine',
    gorev: 'bh_gorev', ipucu: 'Ninenle çiçek dikeceksin. Çiçekler gibi rengârenk giyin!', dugme: '🌷 Bahçeye gir',
    odak: 64, meryem: 'sol', sahip: { x: 77, y: 36 }, karsilama: 'bh_karsilama',
    anlar: [
      { tur: 'iki', soru: 'bh_sabir_soru', dogru: { r: 'h7', yazi: 'Sula ve bekle' }, yanlis: { r: 'h8', yazi: 'Toprağı kaz' }, hata: 'bh_sabir_yanlis', aferin: 'bh_sabir_aferin', edep: 'Acele etme, sabırla bekle.' },
      { tur: 'iki', soru: 'bh_gul_soru', dogru: { r: 'h9', yazi: 'Dalında kokla' }, yanlis: { r: 'h10', yazi: 'Koparıp at' }, hata: 'bh_gul_yanlis', aferin: 'bh_gul_aferin', edep: 'Çiçekleri koparma, dalında kokla.' },
      {
        tur: 'bul', soru: 'bh_bul_soru', aferin: 'bh_bul_aferin', edep: 'Büyüklerinin işini kolaylaştır.', hedef: { x: 88, y: 46 },
        esyalar: [{ e: '🪣', x: 39, y: 77 }, { e: '🌱', x: 58, y: 79 }, { e: '🧤', x: 78, y: 75 }],
      },
      { tur: 'iki', soru: 'bh_ari_soru', dogru: { r: 'h11', yazi: 'Sakince izle' }, yanlis: { r: 'h12', yazi: 'Sopayla kovala' }, hata: 'bh_ari_yanlis', aferin: 'bh_ari_aferin', edep: 'Arıyı, böceği incitme; uzaktan izle.' },
      { tur: 'soz', soru: 'bh_soz_soru', soz: 'Yarın yine gelirim inşallah!', cevap: 'bh_soz_cevap', edep: 'Yapacağın işi söylerken "inşallah" de.' },
    ],
    kapanis: 'bh_kapanis', hediyeSoz: 'bh_hediye', defterSoz: 'bh_defter',
    kelime: { ad: 'Sabır', anlam: 'Acele etmeden, sızlanmadan güzelce beklemek.' },
    istilah: { soz: 'İnşallah', anlam: 'Allah izin verirse. Yapacağımız işleri söylerken denir.' },
    hediyeler: ['elbise-lavanta', 'bas-lavanta', 'tac-lale', 'buket-lale'],
  },
  {
    id: 'ciftlik', ad: 'Çiftlik', hazir: true, simge: '🐑', kim: 'dede',
    gorev: 'cf_gorev', ipucu: 'Dedenin çiftliğine gidiyorsun. Rahat bir gömlek ve etek ne güzel olur!', dugme: '🐑 Çiftliğe git',
    kapi: { tur: 'iki', soru: 'cf_kapi_soru', dogru: { r: 'j7', yazi: 'Kapıyı kapat' }, yanlis: { r: 'j8', yazi: 'Açık bırak' }, hata: 'cf_kapi_yanlis', aferin: 'cf_kapi_aferin', edep: 'Girdiğin kapıyı güzelce kapat.' },
    odak: 36, meryem: 'sag', sahip: { x: 33, y: 42 }, karsilama: 'cf_karsilama',
    anlar: [
      { tur: 'iki', soru: 'cf_kuzu_soru', dogru: { r: 'i1', yazi: 'Usulca okşa' }, yanlis: { r: 'i2', yazi: 'Bağırıp kovala' }, hata: 'cf_kuzu_yanlis', aferin: 'cf_kuzu_aferin', edep: 'Hayvanları korkutma, yumuşakça sev.' },
      {
        tur: 'bul', soru: 'cf_bul_soru', aferin: 'cf_bul_aferin', edep: 'Hayvanların karnını doyur.', hedef: { x: 12, y: 50 },
        esyalar: [{ e: '🥕', x: 18, y: 77 }, { e: '🌽', x: 38, y: 79 }, { e: '🥬', x: 60, y: 75 }],
      },
      { tur: 'iki', soru: 'cf_su_soru', dogru: { r: 'i3', yazi: 'Musluğu kapat' }, yanlis: { r: 'i4', yazi: 'Açık bırak' }, hata: 'cf_su_yanlis', aferin: 'cf_su_aferin', edep: 'Suyu israf etme, musluğu kapat.' },
      { tur: 'iki', soru: 'cf_anne_soru', dogru: { r: 'i5', yazi: 'Annesine götür' }, yanlis: { r: 'i6', yazi: 'Kuzuyu sakla' }, hata: 'cf_anne_yanlis', aferin: 'cf_anne_aferin', edep: 'Yavruyu annesinden ayırma.' },
      { tur: 'soz', soru: 'cf_soz_soru', soz: 'Bârekallah, ne güzel kuzular!', cevap: 'cf_soz_cevap', edep: 'Bir şeyi beğenince "Bârekallah" de.' },
    ],
    kapanis: 'cf_kapanis', hediyeSoz: 'cf_hediye', defterSoz: 'cf_defter',
    kelime: { ad: 'Merhamet', anlam: 'İnsanlara ve hayvanlara acımak, yumuşak davranmak.' },
    istilah: { soz: 'Bârekallah', anlam: 'Allah bereketini artırsın. Güzel bir şeyi beğenince söylenir.' },
    hediyeler: ['gomlek-ekose', 'etek-kot', 'ayakkabi-cizme', 'canta-tavsan'],
  },
  {
    id: 'kermes', ad: 'Kermes', hazir: true, simge: '🧁', kim: 'ogretmen',
    gorev: 'km_gorev', ipucu: 'Okulun kermesine yardım edeceksin. Rengârenk giyin!', dugme: '🧁 Kermese git',
    odak: 64, meryem: 'sol', sahip: { x: 87, y: 34 }, karsilama: 'km_karsilama',
    anlar: [
      { tur: 'iki', soru: 'km_oyuncak_soru', dogru: { r: 'i7', yazi: 'Sağlam ayıcığı' }, yanlis: { r: 'i8', yazi: 'Kırık bebeği' }, hata: 'km_oyuncak_yanlis', aferin: 'km_oyuncak_aferin', edep: 'Verirken güzelini, sağlamını ver.' },
      {
        tur: 'bul', soru: 'km_bul_soru', aferin: 'km_bul_aferin', edep: 'Birlikte yapılan işe yardım et.', hedef: { x: 80, y: 53 },
        esyalar: [{ e: '🧁', x: 39, y: 77 }, { e: '🧶', x: 58, y: 79 }, { e: '🪆', x: 78, y: 75 }],
      },
      { tur: 'iki', soru: 'km_kutu_soru', dogru: { r: 'i9', yazi: 'Sessizce at' }, yanlis: { r: 'i10', yazi: 'Herkese göster' }, hata: 'km_kutu_yanlis', aferin: 'km_kutu_aferin', edep: 'İyiliğini gösteriş yapmadan yap.' },
      { tur: 'iki', soru: 'km_teyze_soru', dogru: { r: 'i11', yazi: 'Güler yüzle' }, yanlis: { r: 'i12', yazi: 'Asık suratla' }, hata: 'km_teyze_yanlis', aferin: 'km_teyze_aferin', edep: 'Herkesi güler yüzle karşıla.' },
      { tur: 'soz', soru: 'km_soz_soru', soz: 'Hakkını helal et, öğretmenim!', cevap: 'km_soz_cevap', edep: 'Emeği geçene "Hakkını helal et" de.' },
    ],
    kapanis: 'km_kapanis', hediyeSoz: 'km_hediye', defterSoz: 'km_defter',
    kelime: { ad: 'İyilik', anlam: 'Karşılık beklemeden birini sevindirmek.' },
    istilah: { soz: 'Hakkını helal et', anlam: 'Bizde emeği olan birinden gönül hoşluğu istemek. "Helal olsun" diye cevap verilir.' },
    hediyeler: ['elbise-gokkusagi', 'bas-seftali', 'kolye-kalp', 'eldiven-gokkusagi'],
  },
  {
    id: 'gar', ad: 'Tren garı', hazir: true, simge: '🚂', kim: 'gelin',
    gorev: 'gr_gorev', ipucu: 'Esma ablayı uğurlamaya gidiyorsun. Yolcular gibi şık giyin!', dugme: '🚂 Gara git',
    kapi: { tur: 'iki', soru: 'gr_kapi_soru', dogru: { r: 'j9', yazi: 'Vaktinde hazır ol' }, yanlis: { r: 'j10', yazi: 'Oyalan' }, hata: 'gr_kapi_yanlis', aferin: 'gr_kapi_aferin', edep: 'Vaktinde hazır ol, kimseyi bekletme.' },
    odak: 36, meryem: 'sag', sahip: { x: 25, y: 41 }, karsilama: 'gr_karsilama',
    anlar: [
      { tur: 'iki', soru: 'gr_cizgi_soru', dogru: { r: 'j1', yazi: 'Sarı çizginin arkasında' }, yanlis: { r: 'j2', yazi: 'Rayların kenarında' }, hata: 'gr_cizgi_yanlis', aferin: 'gr_cizgi_aferin', edep: 'Sarı çizgiyi geçme, büyüğünün elini tut.' },
      {
        tur: 'bul', soru: 'gr_bul_soru', aferin: 'gr_bul_aferin', edep: 'Eşyası düşene yardım et.', hedef: { x: 25, y: 46 },
        esyalar: [{ e: '🧣', x: 18, y: 77 }, { e: '👒', x: 38, y: 79 }, { e: '🎫', x: 60, y: 75 }],
      },
      { tur: 'iki', soru: 'gr_yer_soru', dogru: { r: 'j3', yazi: 'Yerini ver' }, yanlis: { r: 'j4', yazi: 'Oturmaya devam et' }, hata: 'gr_yer_yanlis', aferin: 'gr_yer_aferin', edep: 'Büyüklerine yerini ver.' },
      { tur: 'iki', soru: 'gr_emanet_soru', dogru: { r: 'j5', yazi: 'Her gün sula' }, yanlis: { r: 'j6', yazi: 'Unut gitsin' }, hata: 'gr_emanet_yanlis', aferin: 'gr_emanet_aferin', edep: 'Emanete kendi eşyan gibi iyi bak.' },
      { tur: 'soz', soru: 'gr_soz_soru', soz: "Allah'a emanet ol, Esma abla!", cevap: 'gr_soz_cevap', edep: "Vedalaşırken \"Allah'a emanet ol\" de." },
    ],
    kapanis: 'gr_kapanis', hediyeSoz: 'gr_hediye', defterSoz: 'gr_defter',
    kelime: { ad: 'Emanet', anlam: 'Korumamız, iyi bakmamız için bize bırakılan şey.' },
    istilah: { soz: "Allah'a emanet ol", anlam: 'Allah seni korusun. Vedalaşırken söylenir.' },
    hediyeler: ['elbise-yolcu', 'bas-erik', 'canta-valiz', 'ayakkabi-bot'],
  },
];

/** Son durak: hediyesi açılınca anne bütün mahalleyi bitirdiği için kutlar (g_son) */
export const SON = 'gar';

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
  if (d.id === SON) l.push('g_son');
  return l;
}

/** Durağın edep listesi (deftere yazılır) */
export const edepler = (d: Durak) => [...(d.kapi ? [d.kapi.edep] : []), ...(d.anlar || []).map((a) => a.edep)];
