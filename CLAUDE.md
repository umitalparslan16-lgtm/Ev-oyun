# Proje notları: Hanım Hanımcık (giydirme oyunu)

Bu dosya, projede çalışan Claude oturumlarının ortak hafızasıdır. Her oturumda önce burayı oku.
Yeni bir karar alınınca ya da iş bitince bu dosyayı güncelle.

## Kısaca proje

- Kullanıcının 6-7 yaşındaki kızı için telefonda oynanacak, elbise giydirme oyunu. Telefon: Redmi 12 Plus (Chrome).
  Hüdhüd ile Kur'an uygulamasından (`Ev-e-lence` deposu) ayrı bir oyun; doğrudan bağı yok.
- Örnek: kızın en sevdiği oyun "Left Or Right: Perfect Dress Up" (Metagame.Ltd). Sevdiği şeyler: elbise giydirmek ve
  karakterin çok güzel olduğunu görmek, sol/sağ seçimi, sahne, renkler, yarışma.
  Bu oyunun **kopyası yapılmaz**: tür ve "iki seçenekten biri" mekaniği alınır; isim, karakterler, çizimler bizim.
- Sorun (bu oyunun var olma sebebi): örnek oyun açık giyimli, yetişkin kadın vücutları, beğeni/izlenme/"LIVE" fenomen
  kültürü, reklam ve satın alma dolu. Bizimki hanım hanım, tesettürü özendiren, reklamsız, satın almasız olacak.

## Değişmez kurallar

1. Kullanıcıyla her zaman Türkçe konuş.
2. Kullanıcı "fikir tamam" demeden kod yazma; konuşulanları bu dosyaya not et.
3. Reklam, satın alma, beğeni/izlenme/takipçi sayısı, sıralama tablosu yok.
4. Bütün kıyafetler uzun kollu ve uzun etekli; karakterler çocuk/genç kız oranlarında (yetişkin model değil).
5. Telefon kasmamalı (Redmi 12 Plus).
6. Çocuğun en sevdiği renk mor.

## Alınan kararlar (16 Aralık 2026)

- **Ana karakter: abla, adı Meryem** (~11 yaş görünümlü; çocuklar biraz büyüklerine özenir).
- **Rakip: Fıstık** (acemi, komik, sevimli; küçümsenmez).
- **Tarz: anime** (kullanıcı dört örnekten 1'i seçti). Örnek: Canva media `MAHd66a6PXg`. Diğer denenenler: chibi
  `MAHd622yGRI`, masal kitabı `MAHd68GSwLk`, 3B film `MAHd6ysuz_c`.
- **Başlangıç kıyafeti:** karakter düz beyaz, uzun bir iç kıyafetle başlar; çocuk onun üstüne giydirir.
  ("Dağınık misafiri düzeltme" fikri kullanıcının isteğiyle bırakıldı.)
- **Kıyafetler:** çoğunlukla rengarenk, süslü, kabarık, fırfırlı, taşlı çocuk elbiseleri (olgun/sade değil); tokalar,
  taçlar, ayakkabılar, çantalar; **düğün kıyafetleri** de olacak.
  - **Başörtüsü** ayrı bir bölüm, çok seçenekli (desenli, tokalı, çiçekli, broşlu); çocuk istediği yerde takar ya da hiç takmaz.
    Başörtüsüz olunca saç ve tokalar görünür.
  - **Çiçekler (gül vb.):** saça, başörtüsüne ya da elbiseye takmak için ve elde tutmak için (buket, tek gül).
- **Yarışma:** çocuğun çok hoşuna gidiyor. Karşısında **acemi, komik, sevimli bir rakip** kendi karakterini giydirir;
  seçimleri bazen komik biçimde uyumsuz çıkar. İkisi ışıklı sahneye çıkar, konfeti, seyirciler (aile/arkadaşlar)
  kalp/çiçek/yıldız atar, çocuk kalbe dokunarak destekler. Puan güzelliğe değil yere uygunluk, renk uyumu, tamamlığa
  bakar. Çoğunlukla çocuk kazanır, bazen rakip; kaybeden kutlar, kimse küçük düşürülmez.
- **Oyun düzeni:** harita (mahalle: ev, okul, park, nine evi, çarşı, düğün salonu, kına gecesi, bayram yeri, iftar,
  kış bahçesi) asıl yol, oyun oraya yönlendirir; ama **haritaya gitmek şart değil**: ana ekrandan doğrudan serbest
  giydirmeye geçip keyfine göre giydirebilir.
- **Eğitim (ayrıntısı konuşulacak):** her durakta bir ahlak/adap ve bir kelime: saygı, misafirperverlik, cömertlik,
  düzen, yardımseverlik, sevinci paylaşmak… Bölümün hikâyesi o kelimeyi yaşatır, sonunda kelime kartı albüme girer.
- **Çizim yolu (plan):** seçilen tarzda sabit bir vücut kalıbı (hep aynı duruş/boy) Canva'da çizilir; her kıyafet bu
  kalıbın üstüne ayrı çizdirilir, arka planı silinir, betikle hizalanır (Hüdhüd karelerindeki yol). Canlılık kodla:
  ışıltı, konfeti, ışık hüzmeleri, uçuşan kalpler, nefes/sallanma, göz kırpma, seçimde "pof". Önce küçük deneme:
  1 kalıp + 3 elbise + 3 başörtüsü, Redmi'de bakılır.

## Kararlar (16 Aralık 2026, ikinci tur)

- **Ses:** her yerde konuşma yok. Arkada **hareketli bir müzik**. Anlatılması gereken yerlerde (görev, adap, kelime)
  ElevenLabs ile seslendirme; anlatıcı **Meryem değil, başka biri** (Meryem'e anlatır). **Fıstık'ın kendi komik sesi ve
  replikleri** olacak.
- **Seyirciler:** hanımlar (kızlar, anneler, teyzeler).
- **Görünüş:** Meryem kahverengi uzun saçlı, sakin, zarif; Fıstık kızıl kıvırcık saçlı, çilli, telaşlı.
- **Oyunun adı: Hanım Hanımcık.**
- **Ebeveyn köşesi yok.** Ses/müzik aç-kapa ayarlar düğmesinde. Süre sınırı yok, Drive yedeği yok.
- **Eğitim:** haritadaki her durakta bir **adap**, bir **kelime** ve bir **ıstılah** öğrenilir.
- **Kıyafetlerin açılması: hediye yolu** ("yıldızla aç" kullanıcıya mantıklı gelmedi). Yıldız, para, dükkân yok.
  Her durağın hikâyesi ona uygun bir hediye kutusuyla biter (nine evi → çiçekli başörtüsü + gül broş, misafir → taç,
  çarşı → ayakkabı/çanta, kış → mont/atkı, kına → kına kıyafetleri, düğün → nedime/düğün kıyafetleri). Başta dolap dolu
  (ör. 8-10 elbise, 8 başörtüsü, tokalar, çiçekler, ayakkabılar); hediyeler eklenir. Yarışma kazanılınca küçük sürpriz
  (gül, toka); kaybedince Fıstık kendi tokalarından birini hediye eder.
- **Giydirme ekranı:** ana parçalar (elbise, ayakkabı, saç/toka…) **sol/sağ seçimiyle**; **isteğe bağlı süsler**
  (başörtüsü, gül ve çiçekler, taç, broş, çanta) ekranın kenarındaki çekmecede, dokununca eklenir, yeniden dokununca
  çıkar. Çiçeklerin yeri sabit seçenekler (saça/başörtüsüne, yakaya/elbiseye, ele buket); sürükle-bırak yok.
- **Tanıtım resimleri onaylandı:** Meryem `MAHd7Hbjcpc` (beyaz iç elbiseli başlangıç hâli), Fıstık `MAHd7AbPuH8`.

## Açık sorular

- Eğitim bölümünün ayrıntısı.

## İlk deneme (16 Aralık 2026, kullanıcı "ilk denemeye başla" dedi)

- Adres (GitHub Pages, `claude/sharp-davinci-vwuwgb` dalından `.github/workflows/pages.yml` ile yayınlanır):
  https://umitalparslan16-lgtm.github.io/Ev-oyun/ . Yayın: build → test → deploy; test geçmezse yayın olmaz.
- Teknoloji (Hüdhüd ile aynı): Vite 6, Preact 10, TypeScript, PWA (service worker `scripts/gen-sw.mjs`, `src/sw.ts`;
  yeni sürümde sayfa kendini bir kez yeniler). Durum `localStorage` anahtarı `hanim-v1` (müzik, ses, son kıyafet).
- Ekranlar `src/App.tsx`: giriş (Giydir; Harita/Yarışma "yakında"), giydir (üstte 👗 Elbise · 👠 Ayakkabı · ✨ Süsle adımları,
  altta sol/sağ iki balon + 🔄 başka ikili, sağda süs çekmecesi), sahne (perde, ışıklar, konfeti, seyirci hanımlar ve kızlar
  emojiyle, uçuşan kalp/çiçek/yıldız, 💖 düğmesi + ölçer, dolunca "Maşallah!" + alkış), ⚙️ ayarlar (müzik, sesler,
  kıyafetleri çıkar, sürüm). Fıstık ve yarışma bu denemede yok.
- Kurallar `src/katalog.ts`: aynı türden tek süs; başörtüsü ile toka birlikte olmaz (biri takılınca öbürü çıkar); başörtüsü
  takılınca `sac` katmanı (başörtüsünden taşan topuz ucu) gizlenir. Katman sırası (z): gövde 1, saç 2, ayakkabı 3,
  elbise 4, toka 6, başörtüsü 7, kolye 7.5 (20 Aralık 2026'dan beri), taç/saç gülü/yaka gülü/göz kırpma 8, buket 9. Göz kırpma başörtüsünün üstünde olmalı
  (başörtüsü katmanı yüzü de içeriyor).
- Canlılık (`src/Meryem.tsx`, `src/stil.css`): nefes + hafif salınma, 2-5 sn'de göz kırpma, yeni parçada "belir" ve parıltı
  patlaması. Hepsi transform/opacity; büyük öğede animasyonlu `filter` ve `mix-blend-mode` kullanma (telefonda pahalı).
- Testler `tests/temel.test.cjs` (`npm run build && npm test`, ~12 sn). Bulutta Playwright hazır.
- **Kullanıcı Redmi'de denedi (16 Aralık 2026):** "Kasma yok. Elbise, başörtüler gayet düzgün. Sesler de güzel." İki istek:
  1. Ses açılışta 3-5 sn geç başlıyordu (müzik `Audio` öğesiyle ilk dokunuşta yüklenmeye başlıyordu). Çözüm: `src/ses.ts`
     Web Audio'ya geçti; `hazirla()` (main.tsx) oyun açılır açılmaz efektleri ve müziği indirip çözer, ilk dokunuşta
     `ilkDokunus()` bağlamı açar ve müzik beklemeden başlar (döngü `AudioBufferSourceNode`, 0.6 sn yumuşak giriş; sekme
     gizlenince durur). Test: giriş ekranında dokunmadan dört ses dosyasının da indiğini denetler.
  2. Sol/sağ seçime bir başlık daha: **👑 Taç** (çekmeceden sol/sağa taşındı; 4 taç: kalpli `tac`, altın, çiçek tacı, yıldızlı).
- **İkinci tur (16 Aralık 2026, kullanıcı):**
  - Üstteki adımlar (sol/sağ seçim): **👗 Elbise › 👠 Ayakkabı › 🧤 Eldiven › 🧕 Başörtüsü › 👑 Taç › ✨ Süsle.** Eldiven,
    başörtüsü ve taç zorunlu değil; ikililerin üstünde "🚫 eldivensiz / başörtüsüz / taçsız" düğmesi (`ANA[b].bos`).
    Başörtüsü de sol/sağa taşındı; çekmecede yalnız çiçekler (saç gülü, yaka çiçeği, buket) ve toka kaldı. Başörtüsü seçilince
    toka çıkar, toka takılınca başörtüsü çıkar (`giy`, `susDegistir`, katalog.ts).
  - **Seçenekler her turda karışık** (`karistir`; testler `window.__karistirma = false` ile kapatır, `openApp(env, { karisik: true })`
    açar). 🔄 sıradaki ikiliyi getirir; tur bitince baştan.
  - **Yeni tur:** sahnede alkış bitince `durum.yeniTur = true`; sonra "Yeniden giydir" ya da ana sayfadan Giydir kıyafeti
    sıfırlar, seçenekleri yeniden karıştırır, Elbise adımından başlar. Alkıştan önce sahneden geri dönülürse kıyafet kalır.
    Ana sayfada Meryem son kıyafetiyle durur.
  - Eşyalar: elbise 8 (yeni: İnci beyazı `elbise-beyaz`, Gül bahçesi `-pembe`, Gökyüzü `-mavi`, Bahar dalı `-nane`), ayakkabı 6
    (yeni: İncili topuklu `ayakkabi-inci` ve Kalpli topuklu `-lila` alçak topuklu, Mavi kurdele `-mavi`), eldiven 4 (`eldiven-beyaz`
    dantel, `-pembe`, `-mor`, `-turkuaz`; z 5: elbisenin kol ucunun üstünde, buketin altında), başörtüsü 5 (yeni: İncili beyaz
    `bas-beyaz`, Papatyalı `bas-sari`), taç 4.
  - Durumda `kiyafet = { elbise, ayakkabi, eldiven, bas, tac, susler }` (sürüm değişmedi; eski kayıtta süslerdeki taç ve
    başörtüsü `durum.ts` › `yukle` ile kendi adımlarına taşınır).
  - Üstteki 6 adım 393 px'e sığıyor (yazılar 0.56rem). Çekmecenin boyu içindekiler kadar.
- **Üçüncü tur (16 Aralık 2026, kullanıcı):** ana sayfada Giydir biraz yukarıda, Harita/Yarışma düğmeleri büyük; 🔄 (58 px)
  ve "olmasın" düğmesi büyüdü. **Sahnede kalp dolunca "Yeniden giydir" kalbin yerinde çıkıyor, çocuk kalbe basmaya devam
  edince yanlışlıkla başa dönüyordu.** Şimdi: kalp yerinde kalır ve basıldıkça kalp uçurur; "Maşallah!" pankartı üstte;
  "Yeniden giydir" ve "Ana sayfa" kalbin iki yanında, 2 sn sonra çıkar (testte `window.__dugmeBekle`). Test kalbe basmaya
  devam etmenin sahneden çıkarmadığını ve düğmelerin kalbin üstüne gelmediğini denetler.

- **Giydirme odası (16 Aralık 2026, kullanıcı: "arka plan çok sade, yanında küçük bir hayvan olsun, kredi harcamamak için
  kodla yap"):** `src/Oda.tsx` + `stil.css` (`.oda-*`, `.kemer-*`, `.kedi-*`, `.kus-*`). Hepsi SVG/CSS, resim dosyası yok:
  lila çizgili-benekli duvar kâğıdı, Meryem'in arkasında altın çerçeveli kemerli pencere (gökyüzü, bulutlar), pembe perdeler,
  renkli bayrak çelengi, tahta zemin, halı. Odada **kedi yavrusu** (sol altta; mor tasma, altın çan; kuyruk sallar, göz
  kırpar, dokununca miyavlar, zıplar, 💜 çıkar) ve **mor muhabbet kuşu** (kemerin sol omzunda; dokununca cıvıldar, küçük
  tur atar). Yeni parça giyilince ikisi de sevinir (`tepki`). Sesler `public/ses/miyav.mp3`, `cik.mp3` (ElevenLabs ses
  efekti, 4 aday ×8 kredi; kaynaklar `model-kaynak/ses/miyav-a/b`, `cik-a/b`, seçilen miyav-a ve cik-b; -18 LUFS).
  Test: `temel` › "giydirme odası" (kedi balonların üstüne binmez).

## Harita (16 Aralık 2026: kullanıcı "haritaya geçelim" dedi; 17 Aralık: "fikir tamam, harita ve ilk 3 durakla başla")

- Öneri: mahalle haritası (tek boyalı resim, aşağıdan yukarı kıvrılan yol), 10 durak sırayla açılır: Ev, Okul, Park,
  Nine evi, Çarşı, İftar sofrası, Bayram yeri, Kış bahçesi, Kına gecesi, Düğün salonu.
- **Kullanıcının kararları (16 Aralık 2026, akşam):**
  - Görünüş: **örnek oyunun harita sayfası gibi** (kullanıcının gönderdiği ekran görüntüsü, 17 Aralık 2026'da düzeltti;
    "eski oyun" = örnek oyun, Hüdhüd değil): yeşil çimenli, renkli, yukarıdan çapraz (izometrik) bakılan bir mahalle;
    aşağıdan yukarı kıvrılan pembe-bej yol, yolun iki yanında büyük, ayrıntılı binalar (bahçe, çeşme, ağaç, bank, fener),
    yolda yuvarlak durak düğmeleri (kilitli gri + kilit, açık sarı + numara), şu anki durakta karakterin yüzlü konum iğnesi.
    Kopyalanmaz: binalar, renkler, yerleşim bizim.
  - **Cami** eklenir. Sıra: Nine evi, Okul, Cami, Park, İftar sofrası, Çarşı, Bayram, Kına gecesi, Düğün salonu (kullanıcı
    "…" ile bitirdi; Ev ve Kış bahçesi listede yok, sonrası belki eklenecek).
  - **Anlatıcı: anne sesi** (17 Aralık 2026: ElevenLabs'ten bir kadın sesi seçilecek).
  - **Hediyeler çok az:** her durakta **en az 3 parça** (yer yer 4-5): bir ana parça + yanında başka parçalar (ayakkabı,
    toka, çiçek, eldiven, kolye…). Dolaptaki eksik renkler (taç, eldiven, başörtüsü) bu hediyelerle tamamlanır. Yeni
    türler gerekir: kolye, çanta, broş, daha çok toka. **Hediye tablosu kullanıcıya "şimdilik güzel" geldi (17 Aralık):**
    Nine evi: pudra güllü başörtüsü + inci kolye, gül broş, kurdeleli toka · Okul: lacivert-beyaz yakalı elbise + mavi
    başörtüsü, mavi eldiven, yıldız toka · Cami: krem sedef işlemeli elbise + altın kenarlı krem başörtüsü, hilal kolye,
    krem babet · Park: şeftali papatyalı elbise + yeşil başörtüsü, yeşil eldiven, kelebek kolye, papatya toka · İftar: gece
    mavisi yıldızlı elbise + lacivert başörtüsü, altın eldiven, hilalli taç, fener çanta · Çarşı: mor çanta + sarı ayakkabı,
    sarı eldiven, boncuk kolye, çilek toka · Bayram: fuşya bayramlık + fuşya başörtüsü, kırmızı rugan ayakkabı, pembe taç,
    kurdeleli çanta · Kına: mor kadife bindallı + kırmızı tül başörtüsü, altın gerdanlık, kırmızı eldiven · Düğün: lila tül
    nedime elbisesi + gümüş taç, gümüş ayakkabı, beyaz gül buketi, inci toka.
  - **Ev ve Kış bahçesi** sonlara doğru eklenir (17 Aralık).
  - **Akış (17 Aralık, kullanıcı):** öneri 1-3 (hikâye, giydirme, gösteri) güzel. Gösteri mekânın önünde ya da **içinde**:
    giydirme bitince Meryem binanın kapısından **içeri girer** (camiye, ninenin evine) ve gösteri içeride olur.
    **Adap anı genişletilmeli:** her durakta 3-5 edep, birçok örnekle (ör. nine evinde: görünce ilk ne yapılır, nasıl
    oturulur, nasıl konuşulur, gürültü yapmamak; camide cami edebi; bir yerde misafirperverlik çok örnekle). Yeni plan
    önerildi (aşağıdaki "Durak planı (taslak 2)"), "fikir tamam" bekleniyor. Kod yok.
- Durak akışı (~3-5 dk): kısa resimli hikâye + anlatıcı sesi (görev: "nineni ziyarete gidiyoruz") → giydirme (aynı ekran,
  görevle ilgili nazik ipucu; puan yok) → o mekânın önünde gösteri (sahne yerine; oradakiler kalp atar) → adap anı (iki
  resimli seçenek; yanlışta ceza yok, nazik açıklama ve yeniden seçme) → kelime kartı + ıstılah albüme → hediye kutusu.
- Durak başına adap / kelime / ıstılah taslağı sunuldu (aşağıdaki sohbette); kullanıcının düzeltmesi bekleniyor.
- Sorular: ıstılahtan kastı (önerim: o durumda söylenen dinî söz: Bismillah, Selâmün aleyküm, Maşallah…), anlatıcı kim,
  önce kaç durakla başlanacağı (önerim 3 durak + harita, Redmi'de deneme).

### Durak planı (taslak 2, 17 Aralık 2026; kullanıcı onayladı, ilk 3 durak yapıldı: aşağıda "Harita ve ilk 3 durak")

- Akış (~6-8 dk, her bölümden sonra kaldığı yer saklanır): 1) Haritada bina büyür, anne sesiyle görev ("Bugün ninemizi
  ziyarete gidiyoruz"). 2) Giydirme: üstte görev kartı; bazı yerlerde edep giydirmenin içinde (camiye başörtüsüz
  gidilmez: anne nazikçe başörtüsü adımını açar). Düğme "Sahneye çık" yerine "Camiye gir" vb. 3) **İçeri giriş:** binanın
  kapısına yaklaşma (resim büyür), kapı açılır, içeri geçiş; iç mekân resmi (ninenin oturma odası, caminin içi), içerideki
  kişiler kalp/çiçek atar. 4) **Edep yolculuğu:** 4-5 küçük an; her an farklı oyun: iki resimden doğruyu seçme, sırayla
  dokunma (ayakkabıyı çıkar → sağ ayakla gir), odada bulup dokunma (ninenin düşen gözlüğü), sessiz/gürültülü seçme,
  sözü söyleme (Meryem "Esselâmü aleyküm" der, nine cevap verir). Yanlışta ceza yok: anne açıklar, yeniden dener. Doğruda
  Meryem o işi yapar, içerideki kişi sevinir. 5) Kapanış: anne bir cümleyle toparlar, **Edep defteri** sayfası (kelime,
  ıstılah, öğrenilen edeplerin resimleri; dokununca anne sesi) albüme girer, hediye kutusu tek tek açılır.
- Görsel maliyet planı: her durağa bina dışı + iç mekân (2 resim) + edep resimleri tek "ikon sayfası"nda (bir resimde
  ~12 küçük resim, betikle kesilir): 9 durak × 3 = 27 resim (~12 bin kredi) + 38 hediye (~17 bin) + anne sesi.
- Durak başına edep taslağı (kullanıcıya sunuldu): Nine evi (Saygı; "Esselâmü aleyküm"), Okul (Düzen/öğrenmek;
  "Bismillah"), Cami (cami edebi; "Allah kabul etsin"), Park (paylaşmak, sıra; "Maşallah"), İftar sofrası
  (misafirperverlik, şükür; "Bismillah / Elhamdülillah"), Çarşı (dürüstlük, kanaat; "Bereket versin"), Bayram (sevinci
  paylaşmak, barışmak; "Bayramınız mübarek olsun"), Kına gecesi (muhabbet; "Allah mesut etsin"), Düğün (tebrik, hayır dua;
  "Hayırlı olsun, Allah mesut etsin").
- İlk aşama önerisi: harita + ilk 3 durak (Nine evi, Okul, Cami) tam; Redmi'de denenir; sonra kalanlar.

## Harita ve ilk 3 durak (17 Aralık 2026, yapıldı)

- Ekranlar: giriş › 🗺️ Harita (`src/Harita.tsx`) › durak (`src/Durak.tsx`, `DurakEkran`) ve 📖 Edep Defteri (`Defter`, App.tsx).
  Durak verisi tek yerde: `src/duraklar.ts` (`DURAKLAR`; sıra Nine evi, Okul, Cami, Park, İftar, Çarşı, Bayram, Kına,
  Düğün; `hazir: false` olanlar "yakında"). Bir durak bitince (hediye kutusu açılınca) sonraki açılır (`acikDurak`).
- (Harita görünüşü 23 Aralık 2026'da değişti, aşağıda "Enlemesine mahalle".) Harita: kaydırılan dikey mahalle, pembe yol (SVG), binalar yolun karşı yanında, yuvarlak durak düğmeleri (kilitli gri 🔒,
  açık sarı numara, biten mor ✓, yarım kalan halkalı), şimdiki durakta Meryem'in yüzlü iğnesi. İlk gelişte anne tanıtır
  (`haritaGordu`). Kilitliye dokununca `g_kilit`, hazır olmayan sıradaki durakta `g_yakinda`.
- Durak aşamaları (`Asama`, her biri durumda saklanır, sayfa yenilense de kaldığı yerden): `gorev` (bina + anne görevi) ›
  `giydir` (aynı giydirme ekranı, üstte görev kartı, düğme "🚪 Nineme git" vb.; `gerek` varsa, camide başörtüsü, anne
  hatırlatır ve o adımı açar) › `kapi` (sıralı kartlar: kapıyı çal/selam/ayakkabı; camide ayakkabı-sağ ayak) › kapı açılır ›
  `ic` (iç mekân resmi, ev sahibi karşılar, 5 edep anı) › `kapanis` (öğrenilenler listesi) › `defter` (Edep Defteri sayfası:
  kelime, güzel söz, edepler) › `hediye` (kutu; açılınca eşyalar `acik`'e, durak `bitti`'ye, ilerleme `hediye` an 1 kalır;
  biten durak yeniden oynanınca baştan başlar, kıyafet sıfırlanır).
- Edep anı türleri (`An`): `iki` (iki resimli kart, doğru/yanlış), `sira` (kartlara sırayla dokun; yanlışta baştan),
  `soz` (Meryem'in söyleyeceği söz balonu; dokununca söyler, karşıdaki cevap verir), `bul` (resimde parlayan eşyaları bul,
  hedefe uçar: ev sahibi, çanta 🎒, rahle). Yanlışta ceza yok: anne açıklar, yeniden seçilir. Doğruda edep kartı + ▶ Devam
  (konuşma bitince çıkar), ev sahibi kalp atar, Meryem zıplar.
- İç mekân resmi 2:3, ekran yüksekliğince; `odak` resmin hangi yüzdesinin ortada duracağı. Koordinatlar (sahip, eşya, hedef)
  resmin yüzdesi. Meryem sağda/solda (`meryem`), ekranın %30-72 yüksekliğinde: bulunacak eşyalar onun altına gelmesin
  (görünür bant: Meryem'in yanı ya da resmin %74-80'i; altta konuşma paneli var).
- Hediyeler (`katalog.ts` › `hediye: '<durak>'`; o zamana kadar dolapta görünmez, `acikMi`): Nine evi: güllü pudra başörtüsü,
  inci kolye, gül broş, kurdele toka · Okul: lacivert yakalı elbise, mavi başörtüsü, mavi eldiven, yıldız toka · Cami: krem
  sedef elbise, krem başörtüsü, hilal kolye, krem babet. Yeni süs türleri `kolye` (z6) ve `bros` (z8), çekmecede 💎 Takı.
- Durum (`hanim-v1`, sürüm değişmedi): `acik` (açılan hediyeler), `bitti`, `ilerleme: { [durak]: { asama, an } }`,
  `haritaGordu`. Eski kayıtta giyili ama açılmamış hediye eşyası `yukle()` ile çıkarılır.
- Konuşmalar: `data/konusma.json` (ilk 3 durakta 67 cümle, `{ id: [kim, metin] }`; `g_` genel, `n_` nine, `o_` okul, `c_` cami).
  Sesler (ElevenLabs, `eleven_multilingual_v2`): **anne Gülsu Çağıran** `bGmbiluBMaeupKCFxoOk` (17 Aralık 2026'dan beri; önceki Perihan `EVZ9Mv5NEajeG0B2GSD5` beğenilmedi), nine Ayla `5Sv4oz4UmgctrUXTqWne`,
  öğretmen Nazlı `o9DOmAyPjfFu8AfoFAnM`, caminin teyzesi Zeynep `NWc9YnQGIYYS3jEBQKN5`. Aynı sesin cümleleri tek seferde
  `<break time="2.5s" />` ile üretildi (`model-kaynak/konusma/*.mp3`, hangi parçada hangi cümleler: `parti.json`), sonra
  `python3 scripts/konusma-kes.py` sessizliklerden böler (sayı tutmazsa durur), -17 LUFS → `public/konusma/<id>.mp3` (~2 MB).
  Cümle değişirse yalnız o sesin partisi yeniden üretilir. Oyunda `konus(id)` (ses.ts): müzik kısılır, altyazı görünür.
- Resimler: binalar `model-kaynak/harita/bina-*.jpg` (1:1, izometrik, gri zemin; 9 durağın hepsi hazır), iç mekânlar `ic-*.jpg`
  (2:3), edep resimleri iki "ikon sayfası" (`ikon-1`, `ikon-2`, her birinde lila çerçeveli 12 resim). `python3
  scripts/harita-resim.py` → `public/harita/<id>.webp` (480 px), `public/ic/<id>.webp`, `public/edep/a1..a12, b1..b12.webp`.
  Meryem'in iğnedeki yüzü `public/harita/yuz.webp` (kalıptan kesildi).
- `katman.py`: `taki` bölgesi (kolye/broş; kolyenin içi doldurulmaz), `--bacaksiz` (kısa etekli elbisede bacak tenini atar,
  altından beyaz iç elbise görünür: lacivert okul elbisesi).
- Test kancaları: `window.__konusmaYok` (konuşmalar beklenmez), `window.__kapiBekle` (kapı açılışı ms). Testler
  `tests/harita.test.cjs` (açılma kuralları, nine evi baştan sona, okul, camide başörtüsü şartı, kaldığı yerden sürme,
  defter, bütün dosyaların yayında olması). Sonsuz zıplayan düğmeler (durak yuvarlağı, söz balonu, bulunacak eşya, kutu)
  Playwright'ta "stabil değil" diye tıklanamıyor: test bunların animasyonunu kapatan bir stil ekler.
- Harcama (ElevenLabs): 9 bina ×~305, 12 hediye ×458, 3 iç mekân + 2 ikon sayfası ×458, konuşmalar ~2.740 kredi.
- **Kullanıcı Redmi'de denedi (17 Aralık 2026): "Hepsi gayet güzel."** İki istek:
  1. **Anlatıcı (Perihan) beğenilmedi:** "boğuk, yavaş, yaşlı". İstenen: genç, dinamik, enerjik, canlı, tatlı, çocuklara
     göre. Aynı cümleyle 4 aday gönderildi (`model-kaynak/ses-aday/`): 1 Aylin `hlUWkpYImm6GeTddXpJF`, 2 Duygu C
     `Rnbz9MZgX4nkmTzXgezp`, 3 Miren `Nrelr6S9zIOMdQDRRk7Z`, 4 Gülsu Çağıran `bGmbiluBMaeupKCFxoOk` (her biri ~59 kredi).
     ✅ **Kullanıcı Gülsu'yu seçti** ("Gülsu sesi güzel"). 48 anne cümlesi (`anne1-3` partileri) Gülsu ile yeniden üretilip
     kesildi (~2.160 kredi; Gülsu saniyede ~16 harf okuyor, Perihan'dan hızlı).
  2. ✅ **Altyazıya dokununca yeniden okunur** (🔊 simgesi). Durakta cevabı beklenen bir soru varsa (`*_soru`) yanlış
     cevaptan sonra da soru okunur; doğru cevaptan (`*_aferin`, `*_cevap`) sonra o an yazan cümle (`useKonus` › `tekrar`).
     Haritada ve giydirmede yazan cümle okunur. Test: `harita` › "altyazıya dokununca soru yeniden okunur".
- (Ev ve Kış bahçesi 20 Aralık 2026'da, yarışma 26 Aralık 2026'da eklendi.)

## Kalan 6 durak (17 Aralık 2026, kullanıcı: "Şimdi diğer durakları da aç"; 9 durağın hepsi oynanır)

- Park (ev sahibi arkadaş Zehra; Nezaket, Maşallah), İftar sofrası (misafir Hatice teyze; kapıda iki seçenekli karşılama;
  Misafirperverlik, Elhamdülillah), Çarşı (dükkâncı Fatma teyze; Dürüstlük, Allah bereket versin), Bayram yeri (nine;
  Kardeşlik, Bayramınız mübarek olsun), Kına gecesi (gelin Esma abla; Muhabbet, Allah mesut etsin), Düğün salonu (Esma abla;
  Vefa, Allah bir yastıkta kocatsın). Her birinde 4-5 edep anı (`duraklar.ts`). Kapısı olmayan durak giydirmeden doğrudan
  içeri geçer. Son durağın hediyesi açılınca anne bütün mahalleyi kutlar (`g_son`, `SON`). Bütün duraklar bitince harita
  iğnesi son durakta durur.
- Konuşma önekleri: `p_` park, `if_` iftar, `cr_` çarşı, `b_` bayram, `k_` kına, `d_` düğün (176 cümle). Yeni sesler:
  Zehra Miren `Nrelr6S9zIOMdQDRRk7Z`, Hatice teyze Ayse `3TVN4XRI2DCgooGeRXCC`, Fatma teyze Gizem `9qwBNIvACdPAhDJU7Ig6`,
  Esma abla Aylin `hlUWkpYImm6GeTddXpJF`, bayramda nine Ayla. Partiler `anne4-9`, `arkadas`, `teyze`, `satici`, `nine2`,
  `gelin1-2`. `konusma-kes.py` › `SUSTUR`: sessizliğine uğultu karışmış partide o aralık bölmeden önce susturulur (satıcı).
- Edep resimleri üç ikon sayfası daha: `ikon-3..5` → `public/edep/c1-c12, d1-d12, e1-e12` (`harita-resim.py`; çerçeve rengi
  bulunamazsa beyaz olmayan alanlardan kutu bulur). İç mekânlar `ic-park, iftar, carsi, bayram, kina, dugun`.
- Hediyeler (29 eşya, hepsi `hediye: '<durak>'`): Park elbise-seftali, bas-yesil, eldiven-yesil, kolye-kelebek, toka-papatya ·
  İftar elbise-gece, bas-lacivert, eldiven-altin, tac-hilal, canta-fener · Çarşı canta-mor, ayakkabi-sari, eldiven-sari,
  kolye-boncuk, toka-cilek · Bayram elbise-fusya, bas-fusya, ayakkabi-kirmizi, tac-pembe, canta-kurdele · Kına
  elbise-bindalli, bas-kirmizi, kolye-gerdan, eldiven-kirmizi · Düğün elbise-nedime, tac-gumus, ayakkabi-gumus,
  buket-beyaz, toka-inci.
- Yeni süs türü **çanta** (`canta`, z 9, sağ elde; buket sol elde, ikisi birlikte takılır), çekmecede 👜 Çanta. Henüz hiç
  eşyası açılmamış çekmece grubu görünmez. `katman.py` › `elde` bölgesi: el bölgesi ama kalıbın el teni katmana girmez
  (çanta ve buket eldivenin üstüne binince eldiveni örtmesin).
- Test: `harita` › her yeni durak iç mekândan sona, iftarın kapısı, çanta çekmecesi.
- Harcama: 29 hediye + 6 iç mekân + 3 ikon sayfası ×458 ≈ 17.400 kredi, konuşmalar ~4.840 kredi.

## Dört yeni durak ve bluz/etek (20 Aralık 2026, kullanıcı: "Yeni duraklar aç bütün ayrıntılarıyla hazırla. Hediyeleri gömlek/buluz gibi uzun kollu şeyler altına etek giyilcek şekilde hediyeler olsun.")

- Düğün salonundan sonra 4 durak (13 durak; `SON = 'kis'`, `g_son` artık kış bahçesinde):
  - **Evimiz** (`ev`, ev sahibi anne; kapı: selam › ayakkabı › el yıkama; anlar: "Efendim anneciğim", kardeşle paylaşmak,
    oyuncakları kutuya toplamak, sofrayı kurmak, "Allah razı olsun"; Yardımseverlik).
  - **Hasta ziyareti** (`hasta`, Hatice teyze; kapı: yavaşça çal / yumrukla; "Geçmiş olsun, Allah şifa versin", yavaş
    konuşmak, çiçek-portakal-mektup götürmek, dua etmek / ilaçlarla oynamamak; Şefkat).
  - **Kütüphane** (`kutuphane`, yeni kişi **Rabia abla** `kutuphaneci`, ses Duygu C `Rnbz9MZgX4nkmTzXgezp`; fısıldamak,
    ayraç, kitapları rafa koymak, temiz elle okumak, "Rabbi zidnî ilmâ"; İlim).
  - **Kış bahçesi** (`kis`, Zehra; "Sübhanallah", kuş yemliğine yem, birlikte kardan adam, atkıyı paylaşmak, kediciğe yuva;
    Cömertlik).
- Konuşma önekleri `ev_`, `hs_`, `kt_`, `ks_` (75 cümle); partiler `anne10-14`, `teyze2`, `kutuphaneci`, `arkadas2`.
- Edep resimleri `ikon-6`, `ikon-7` → `public/edep/f1-f12`, `g1-g12`.
- **Bluz/etek düzeni:** yeni bölümler `ust` (bluz, gömlek, kazak) ve `etek` (`katalog.ts` › `UST`, `ETEK`, z 4; katman
  sırası `PARCALAR`: elbise, etek, ust…, etek bluzun altında). Elbise ile bluz/etek birlikte olmaz (`giy`). Üstteki
  adımlar değişmedi; bluz/etek hediyesi açılınca Elbise adımında "👗 Elbise · 👚 Bluz · Etek" seçimi çıkar (`parca-sec`);
  bluz seçilince sıra eteğe geçer. Sahneye/göreve çıkmak için elbise ya da bluz/etek gerekir (`giyinik`). Tek seçenekli
  bölümde tek balon, iki seçenekte 🔄 yok.
- Hediyeler (16): Evimiz bluz-lila, gomlek-nane, etek-mor, etek-gul · Hasta bluz-pembe, etek-tul, buket-papatya, toka-kalp
  · Kütüphane gomlek-mavi, bluz-sari, etek-ekose, canta-kitap · Kış kazak-lila, kazak-turkuaz, etek-kadife, eldiven-yun.
- `katman.py`: `ust` bölgesi (kalıbın beyaz eteği her sütunda alttan yukarı taranıp atılır, bluzun eteği temiz kalır) ve
  `etek` bölgesi (etek satır satır doldurulur). Birleşik önizleme için bluzu bir eteğin üstünde dene.
- Testler: `temel` › "bluz ve etek", `harita` › yeni 4 durak baştan sona, "evimiz" (bluz+etekle giyinip kapı sırası),
  "hasta ziyareti" (kapı). 35 test.
- Harcama: 16 hediye + 4 iç mekân + 2 ikon sayfası (×458) + 4 bina (×305) ≈ 11.300, konuşmalar ≈ 3.500 kredi.

## Çanta üste, kolye görünür (20 Aralık 2026, kullanıcı: "Çantayı da yukarıya al. kolyeler başörtüsünün altında kalıyor")

- **Çanta** çekmeceden üstteki sol/sağ adımlara taşındı: `ANA.canta` (`CANTA`, z 9, "🚫 çantasız"), adımlar Elbise ›
  Ayakkabı › Eldiven › Başörtüsü › Taç › **Çanta** › Süsle. Çantaların hepsi hediye olduğu için adım ilk çanta açılınca
  görünür (`adimlar` = eşyası açık bölümler). 7 adımda `.adimlar.cok` yazıları küçültür (393 px'e sığar; test denetler).
  Eski kayıtta süslerdeki çanta `yukle()` ile `kiyafet.canta`'ya taşınır. Çekmecede Çiçek, Toka, Takı kaldı.
- **Kolye** z 7.5: başörtüsünün (7) üstünde, taç/broş (8) altında. Katmanların CSS `zIndex`'i z × 10 (göz kırpma 80,
  parıltı patlaması 200).

## Enlemesine mahalle ve 5 yeni durak (23 Aralık 2026, kullanıcı: "haritada yeni duraklar aç… daha kaliteli hale getir… enlemesine haritayı genişlet, derli toplu bir mahalleye dönüştür")

- **Harita baştan yapıldı:** uzun dikey yol yerine sokaklı, derli toplu bir mahalle. Ekranın boyunu kaplar (3:2 düzlem, en az
  620 px boy), telefonda ~3 ekran eninde; yalnız sağa sola kayar, şimdiki durak ortada açılır. Kenarda ◀ ▶, Meryem ekrandan
  çıkınca sağ altta yüzlü düğme (onu geri bulur). Üstte "n / 18 durak".
  - Plan tek yerde: `src/mahalle.ts` (1500×1000 birim; arsalar çapraz kafeste sütun c, sıra r, c + r çift; `ARSA`, `KOSE`, `ESYA`).
    Durak düğmesi arsanın sağ ön kenarındaki sokakta (son sütunda sol ön). Yol sokaklardan geçer (`kavsaklar`, en kısa yol):
    gidilen kısım mor şerit, kalan beyaz noktalar; aynı sokak iki kez geçilirse nokta bir kez çizilir (`parcalar`).
  - Zemin tek boyalı resim: `scripts/mahalle-zemin.py` taslağı (sokaklar ve boş arsalar) → ElevenLabs'te bina tarzında boyatıldı
    (`model-kaynak/harita/zemin.jpg`, 3:2 4K) → `harita-resim.py` › `zemin()` → `public/harita/zemin.webp` (2400×1600, ~580 KB).
    Arsa planı değişirse taslak ve resim de yenilenmeli.
  - Süs köşeleri (durak değil; dokununca cıvıltı ve kıpırdama): meydan, gölet, koru. Sokak eşyaları `e-*.webp` (`esyalar()`:
    tek sayfadan bağlı parçalara ayrılır; `delik()` dalların arasındaki gri zemini siler).
  - Binaların altındaki toprak kesiti `clip-path` ile gizlenir (`cqw` birimi: `.mahalle` container). Kilitli bina soluk
    (saydam değil: yol altından görünmesin). Bulutlar yalnız üst kenardan geçer; kuşlar çatıların üstünde kötü durduğu için yok.
  - Anne altyazısı haritada artık üstte (aşağıdaki durakları örtmesin).
- **5 durak daha (18 durak; `SON = 'gar'`):** kış bahçesinden sonra
  - **Fırın** (`firin`, Emine teyze `firinci`, ses Birgül `5NSKPdyhYtKjejoW8FWP`; Nimet, "Kolay gelsin"),
  - **Çiçek bahçesi** (`bahce`, nine; Sabır, "İnşallah"),
  - **Çiftlik** (`ciftlik`, Dedem `dede`, ses Dede Hasan `V6jwrhELTameIoMZ1qOx`; Merhamet, "Bârekallah"),
  - **Kermes** (`kermes`, öğretmen; İyilik, "Hakkını helal et"),
  - **Tren garı** (`gar`, Esma abla; Emanet, "Allah'a emanet ol").
- Konuşma önekleri `fr_ bh_ cf_ km_ gr_` (99 cümle); partiler `anne15-19, firinci, nine3, dede, ogretmen2, gelin3`. Edep
  resimleri `ikon-8..10` → `public/edep/h1-h12, i1-i12, j1-j12`.
- Hediyeler (20): Fırın bluz-cilek, etek-puan, canta-sepet, toka-kiraz · Bahçe elbise-lavanta, bas-lavanta, tac-lale, buket-lale ·
  Çiftlik gomlek-ekose, etek-kot, ayakkabi-cizme, canta-tavsan · Kermes elbise-gokkusagi, bas-seftali, kolye-kalp,
  eldiven-gokkusagi · Gar elbise-yolcu, bas-erik, canta-valiz, ayakkabi-bot.
- Testler: `harita` › 5 durak baştan sona; "mahalle" (yalnız yana kayar, oklar, Meryem'i bul; düğmeler ve adlar birbirine binmez).
- Bulmacada eşyalar konuşma panelinin üst kenarına göre yukarı alınır (`Bul`, `ResizeObserver`): yazı uzayınca panel eşyayı
  örtüyordu (yalnız bulutta, geniş yazı tipiyle yakalandı).
- Harcama: görseller ≈ 16.600 kredi (28 × 458, 9 × ~305, zemin 1.031), konuşmalar ≈ 4.460. Kullanıcı gördü: "Gayet güzel".

### Yakınlaşıp uzaklaşma (23 Aralık 2026, kullanıcı: "yakınlaşıp uzaklaşma özelliği de ekle, mahalleyi geniş görebilelim")

- `src/yakinlik.ts` (`useYakinlik`): iki parmak ve sol altta ＋ / － (basamaklar: bütünü sığan ~0.33, 0.6, 1, 1.5, 2; açılış hep 1).
  Hareket sürerken yalnız `.mahalle-alan`'ın `transform`'u oynar, bitince `--h` (boy) yazılır ve kaydırma aynı noktada kalır.
  ＋ ile Meryem ekrandaysa ekranda kalır. Harita kenardan kopmaz.
- Düğme, iğne ve adların ölçeği `--o` (haritadan az küçülür; `scale`), 0.62'den uzakta adlar gizlenir (`.adsiz`).
- Uzaktan bakınca üstte ve altta `public/harita/cevre.webp` (`harita-resim.py` › `cevre()`: aynı zemin + elimizdeki ağaçlar,
  kredi harcanmadı) puslanarak devam eder; 936 birim kaydırılınca sokaklar birleşir. `zemin.webp`'nin üst/alt kenarı saydamlaşır.
- Testler: `harita` › "yakınlaşma düğmeleri", "iki parmak" (CDP ile gerçek dokunuş). Telefonda akıcılığı henüz denenmedi.

## Yarışma salonu (26 Aralık 2026, kullanıcı: "daha derin, daha renkli ve güzel düşünerek… direkt uygula")

- **ElevenLabs çok tasarruflu kullanılır** (kullanıcı, aynı gün: "kesinlikle çok tasarruflu kullan, gerekirse yarışmayı ocağa bile
  erteleyebiliriz"). Yarışmada yalnız 44 cümle üretildi (~1.340 kredi); bütün resimler ve sesler elimizdekilerden betikle
  yapıldı. Yeni üretimden önce kullanıcıya sor.
- Ana sayfada 🏆 Yarışma (`src/Yarisma.tsx`, veri ve puan `src/yarismalar.ts`). Mor tiyatro salonunda 6 perde, sırayla açılır
  (biri oynanınca, kazanılsa da kazanılmasa da, sıradaki açılır): Bahar Şenliği, Bayram Sabahı, Yıldızlı Gece, Gökkuşağı
  Partisi, Kış Masalı, Düğün Şöleni.
- **Akış:** tanıtım (perde açılır, ikisi beyaz içinde) › giydirme (aynı ekran `src/Giydir.tsx`, App.tsx'ten ayrıldı; tema kartı,
  solda **Fıstık'ın aynası**: Meryem her parça giyince o da bir parça giyer ve konuşur; temaya uyan parçada "yakıştı" yazısı) ›
  **Fıstık'a yardım** (bir eşyası kayıp, iki seçenekten biri verilir; 💜 gönül çiçeği) › podyum (önce Fıstık, sonra Meryem;
  kalbe dokununca ölçer dolar, dokunulmasa da yavaşça dolar) › jüri (nine, öğretmen, Esma abla çiçek verir) › sonuç (trampet,
  fanfar, konfeti; çocuk "Teşekkür ederim" ya da "Tebrik ederim Fıstık" balonuna dokunur) › hatıra fotoğrafı (salonda 📸) › sürpriz.
- **Puan** (`puanla`): yere uygunluk, renk uyumu, tamamlık; her biri 3-5 çiçek, kimseye "olmamış" denmez. Yardım +1. Eşitlikte
  Meryem kazanır. Gökkuşağında 4+ renk tam uyum sayılır. Eşyaların rengi ve teması `BILGI` tablosunda: **yeni eşya eklenince
  oraya da yaz.** Fıstık çoğunlukla `komik` (10 çiçek), bazen `guzel` (14); çocuk kaybettiyse sonraki yarışmada hep `komik`.
- Ödül: kazanınca perdenin hediyesi (mor gül, lila buket, gece tacı, gökkuşağı toka, kar eldiveni, yıldızlı elbise), kaybedince
  Fıstık'ın tokası (3 tane). Hepsi varsa kutu çıkmaz.
- Durum: `yarisma: { [id]: { oyna, kazan, foto } }`, `yarismaKayip` (sürüm değişmedi). Yarışma kendi kıyafetiyle başlar, serbest
  giydirmedeki kıyafet değişmez. Yarıda çıkınca o tur kaydedilmez.
- **Fıstık:** `<Meryem kim="fistik">` (`katmanlar(k, kim)`); aynı giysi katmanları oturur, başörtülerine kendi yüzü gelir
  (`f-yuz`). Yüzler `f-kirp`, `f-mahcup`, Meryem'e `m-sevinc`. `kazak-turkuaz` Fıstık'a giydirilmez (katmanında Meryem'in yüzünden
  parça var). Komik süsler emoji (`KOMIK`). Sesi Gamze `Hr3W7yWIljG9YBJn39oK`.
- Betikler (kredi harcamaz): `scripts/fistik-katman.py` (Fıstık'ın yüzleri, renk değiştirilmiş ödüller, karışık ayakkabılar),
  `scripts/yarisma-resim.py` (6 sahne arka planı ve jüri yüzleri, eldeki iç mekân resimlerinden), `scripts/efekt-yap.py`
  (trampet, fanfar, flaş).
- Kalp düğmesi gösteri boyunca yerinde kalır; hiçbir düğme onun yerine gelmez. Bütün akış `useAkis` ile yürür (ses kapalıysa
  cümleler okunacak kadar bekler, altyazıya dokununca akış yeniden dinlemeyi bekler).
- Test: `tests/yarisma.test.cjs` (13 test). Kancalar `window.__yarisHiz`, `window.__fistik` (`komik` / `guzel`). Hızlandırılmış
  anlar 100 ms'den kısa sürebilir: testte kısa süren yazıyı beklemek yerine gözlemciyle kaydet.
- Redmi'de henüz denenmedi.

## Çizim yolu (çalışan yöntem, 16 Aralık 2026)

- Canva tam boy dosyayı buradan indirtmiyor; **çizimler ElevenLabs'te** (Claude'un ElevenLabs bağlantısı, `elevenlabsusercontent.com`
  bulut ortamından açık). Akış (flow) `Bij4hDnoUy6CfGF29vnn` ("Hanım Hanımcık - giydirme oyunu"); kalıp düğümü `r8JtYq2op6srWGYS2Xea`
  (kalıp üretimi `rWkTZPsNhEdhjRtzFvFL`, 1664x2496).
- Model `gemini-nano-banana-3`, `model_parameters` mutlaka `{"aspect_ratio":"2:3","resolution":"2K","background":"opaque",
  "thinking_level":"high"}` (verilmezse 16:9 1K çıkıyor; ilk denemede ~1.600 kredi boşa gitti). Görsel başına ~458 kredi,
  müzik (75 sn) ~562, ses efekti ~8.
- Her eşya kalıbın düzenlenmesi: "Edit the provided image … Change: only X … Keep exactly the same … flat uniform light grey
  (#D9D9D9) background … line up pixel-for-pixel". Hizalama çok iyi çıkıyor (ECC kayması ~1 px).
- İndirme: `creative_get_flow_run_status` → `download_url` **tam hâliyle** (`response-content-disposition` dahil; kısaltılınca
  HTML döner); bağlantılar ~2 saat geçerli. Kaynaklar `model-kaynak/uretim/<ad>.jpg`.
- Katman: `python3 scripts/katman.py govde`, `fark <ad> <bolge>` (elbise: govde, ayakkabı: ayak, başörtüsü/toka/taç/saç gülü/
  göz kırpma: bas, yaka gülü: govde, buket: el), en son `sac bas-mor bas-pembe bas-turkuaz`. Çıktı `public/giysi/<ad>.webp`
  (yarı boy), yerler `src/giysi-yer.json`. Elbiselerde tül etek saydam kalmasın diye etek satır satır doldurulur (eller ve
  kol-etek arası gri boşluk hariç; yalnız büyük gri alanlar boşluk sayılır, beyaz tülün griye yakın gölgesi delik olmasın).
  Eldiven: `fark <ad> el`; kalıptaki elin teni de katmana girer (pembe eldiven tene yakın olduğu için parmaklar soluk
  çıkıyordu). Eldivenin balon resmi iki eli yan yana koyar: `python3 scripts/onizle.py eldiven-...` → `public/giysi/onizle/`.
  Yeni başörtüsünden sonra `sac` hepsiyle yeniden çalıştırılır (`sac bas-mor bas-pembe bas-turkuaz bas-beyaz bas-sari`).
  Her yeni eşyadan sonra mor zeminde birleşik önizlemeye bak.
- Sesler `model-kaynak/ses/` (iki aday; seçilenler `-a`), oyundakiler `public/ses/`: `muzik.mp3` (-19 LUFS, döngü), `pof.mp3`,
  `alkis.mp3`, `tik.mp3`. Uygulama simgesi `scripts/simge.py` (lila başörtülü, taçlı Meryem).
- Harcama: ilk deneme ~10.400 ElevenLabs kredisi; taçlar (3 görsel) +1.374; Fıstık kalıbı +458; ikinci tur (13 görsel) +5.956.

## Sıradaki

- Yarışmanın Redmi'de denenmesi; kullanıcının isteklerine göre düzeltme.
- Fıstık'ın kalıbı `model-kaynak/uretim/fistik-kalip.jpg` (Meryem'in kalıbının yalnız başı değişti; çenenin altı piksel piksel
  aynı, bu yüzden giysi katmanları ona da oturur).
