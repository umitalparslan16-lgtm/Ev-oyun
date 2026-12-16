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
