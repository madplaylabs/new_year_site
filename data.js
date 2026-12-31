/**
 * =====================================================================
 *  1. YILIMIZ & 2027 YENİ YIL HEDİYESİ — TÜM İÇERİK DOSYASI (data.js)
 * =====================================================================
 *  Sitedeki isimleri, tarihleri, fotoğrafları, şarkıları, notları ve
 *  mektubu güncellemek için SADECE bu dosyayı düzenlemen yeterli!
 *
 *  • Fotoğraflar `assets/photos/` klasöründe uygun yön & ölçekle hazırlandı.
 *  • Şarkıları (.mp3 veya .wav) `assets/music/` klasörüne koyup yaz.
 *  • Çift tırnak ("") içindeki yazıları istediğin gibi değiştir.
 *  • `index.html` dosyasını çift tıklayarak tarayıcıda açabilirsin.
 */

window.SITE_DATA = {
  // ── 1. TEMEL BİLGİLER & TARİHLER ────────────────────────────────────
  meta: {
    pageTitle: "1. Yılımız & Yeni Yılımız Kutlu Olsun ✨",
    girlfriendName: "Sevgilim",          // Kız arkadaşının adı veya hitabın
    yourName: "Senin Adın",              // Senin adın
    // İlişkinizin başlangıç tarihi (YYYY-AA-GGTSa:Dk:Sn)
    relationshipStartDate: "2025-12-10T00:00:00",
    // Geri sayım hedefi (2027 Yılbaşı gecesi)
    newYearTargetDate: "2027-01-01T00:00:00",
    newYearLabel: "2027",
  },

  // ── 1B. ADIM ADIM YILBAŞI ZAMAN KİLİDİ (23 Aralık -> 1 Ocak 2027) ────
  // Müziklerimiz her zaman açık; fotoğraflar her gün adım adım açılır;
  // 6 sürpriz not kartı 31 Aralık'ta tek seferde, mektup ise en son 1 Ocak 2027'de açılır.
  lockConfig: {
    enabled: false,
    // Gizli önizleme kodu: 3 kez hızlıca Enter tuşuna basıp bu kodu girerek tüm kilitleri test edebilirsin.
    secretCode: "araba",
    notesUnlockAt: "2026-12-31T00:00:00",
    notesUnlockLabel: "31 Aralık 2026 · 00:00",
    letterUnlockAt: "2027-01-01T00:00:00",
    letterUnlockLabel: "1 Ocak 2027 · 00:00",
    entranceLockedSubtitle:
      "Şarkılarımız şimdiden açık! Fotoğraflarımız her gün adım adım, 6 sürpriz not 31 Aralık'ta ve mektubum 1 Ocak 2027 · 00:00'da açılacak...",
    toastUnlockedAllMessage: "Tüm sürprizler açıldı! Hoş Geldin 2027 ✨",
    sections: {
      notesTitle: "Sana Özel 6 Sürpriz Not",
      notesDesc: "Tüm fotoğraflar tamamlandıktan sonra 6 notun hepsi tek seferde açılacak.",
      letterHint: "Bu mektubun mührü en son, 1 Ocak 2027 · 00:00'da kırılacak.",
      letterSectionLockedDesc: "Bu zarf en son, 1 Ocak 2027 · 00:00'da açılacak.",
      letterSectionUnlockedDesc: "Kapağın üzerindeki altın mühre dokun ve zarfı aç.",
    },
  },

  // ── 2. AÇILIŞ PERDESİ (İlk ekranda görünen sürpriz kapak) ───────────
  entrance: {
    kicker: "2026'nın En Güzel Hediyesine",
    title: "Sana Küçük Bir Sürprizim Var",
    subtitle: "İlk yılımızın en güzel anıları, şarkılarımız ve yeni yıla dair küçük bir mektup...",
    openButton: "Sürprizi Aç & Müziği Başlat",
    silentButton: "Sessiz Devam Et",
    sealMonogram: "1. Yıl",
  },

  // ── 3. KARŞILAMA ALANI (Hero) ───────────────────────────────────────
  hero: {
    title: "Seninle Geçen İlk Yıl,\nHayatımın En Güzel Yılıydı.",
    image: "assets/photos/photo-01-yanyana.jpg",
    objectPosition: "50% 25%",
    photoDate: "İlk Buluşmamız",
    photoCaption: "İlk buluşmamız — her şeyin başlangıcı",
    countdownLabel: "2027'ye kalan süre",
    countdownDoneText: "Hoş Geldin 2027! Yeni Yılımız Kutlu Olsun ✨",
  },

  // ── 4. İLK YILIMIZIN HİKÂYESİ (Tatlı Notlar — 7 Anı, Her Gün 1 Anı) ─
  // aspect: "landscape" (4:3), "wide" (16:9), "portrait" (3:4)
  timeline: [
    {
      title: "İlk Buluşmamız",
      note: "O gün yan yana durduğumuz andan beri hayatım çok daha güzel. Gülüşün, sesin, varlığın bana dünyadaki en güzel huzuru veriyor; seninle olmak gerçekten çok güzel.",
      image: "assets/photos/photo-01-yanyana.jpg",
      aspect: "landscape",
      objectPosition: "50% 25%",
      caption: "İlk buluşmamız ✨",
      unlockAt: "2026-12-23T00:00:00",
      unlockLabel: "23 Aralık · 00:00",
    },
    {
      title: "Seninle Zaman Duruyor",
      note: "Karşımda oturduğunda saatin nasıl geçtiğini hiç anlamıyorum. Bir bakışın, bir gülümsemen bile en yorgun günümü dünyanın en mutlu gününe çeviriyor.",
      image: "assets/photos/photo-03-kafe-sohbeti.jpg",
      aspect: "landscape",
      objectPosition: "50% 35%",
      caption: "En güzel gülüş",
      unlockAt: "2026-12-24T00:00:00",
      unlockLabel: "24 Aralık · 00:00",
    },
    {
      title: "Uzakta Bile İçimi Isıtıyorsun",
      note: "Aynı odada olmasak bile ekranda yüzünü görmek bütün yorgunluğumu alıyor. Her hâlin o kadar tatlı ki sana baktıkça yüzümde istemsiz bir tebessüm beliriyor.",
      image: "assets/photos/photo-04-film-gecesi.jpg",
      aspect: "portrait",
      objectPosition: "55% 32%",
      caption: "Her hâlinle çok tatlısın",
      unlockAt: "2026-12-25T00:00:00",
      unlockLabel: "25 Aralık · 00:00",
    },
    {
      title: "En Güzel Manzaramsın",
      note: "Güneş ne kadar parlak olursa olsun, benim gözüm hep sende. Gözlerinin içi güldüğünde kendimi dünyanın en şanslı insanı gibi hissediyorum.",
      image: "assets/photos/photo-08-park-yakin.jpg",
      aspect: "wide",
      objectPosition: "52% 32%",
      caption: "Yanında hep mutluyum",
      unlockAt: "2026-12-26T00:00:00",
      unlockLabel: "26 Aralık · 00:00",
    },
    {
      title: "Seninle Çok Yakışıyoruz",
      note: "Yan yana durduğumuz her kareye bayılıyorum. Zarafetin, tatlılığın ve benim hayatıma kattığın o güzel enerji için sana her gün yeniden hayran oluyorum.",
      image: "assets/photos/photo-05-sommario-ayna.jpg",
      aspect: "portrait",
      objectPosition: "55% 50%",
      caption: "İyi ki benimlesin",
      unlockAt: "2026-12-27T00:00:00",
      unlockLabel: "27 Aralık · 00:00",
    },
    {
      title: "Kışı Bile Isıtan Gülüşün",
      note: "Dışarıda hava ne kadar soğuk olursa olsun, senin yanındayken içim hep sıcacık. En sıradan anı bile unutulmaz bir mutluluğa dönüştüren tek kişisin.",
      image: "assets/photos/photo-14-asansor-kis.jpg",
      aspect: "portrait",
      objectPosition: "55% 48%",
      caption: "En sıcak anım sensin",
      unlockAt: "2026-12-28T00:00:00",
      unlockLabel: "28 Aralık · 00:00",
    },
    {
      title: "Kalbim Hep Seninle",
      note: "Bana kendini bu kadar özel ve mutlu hissettirdiğin için teşekkür ederim. Seninle geçirdiğim her an bir öncekinden daha güzel; iyi ki hayatımdasın sevgilim.",
      image: "assets/photos/photo-13-karda-ibo.jpg",
      aspect: "portrait",
      objectPosition: "55% 58%",
      caption: "İyi ki varsın sevgilim",
      unlockAt: "2026-12-29T00:00:00",
      unlockLabel: "29 Aralık · 00:00",
    },
  ],

  // ── 5. ANILAR GALERİSİ (15 FOTOĞRAF — 23–30 Aralık Adım Adım) ───────
  // category: "Favoriler", "Birlikte" veya "Anlar"
  // aspect: "landscape" (4:3), "wide" (16:9), "portrait" (3:4), "tall" (9:16)
  galleryCategories: ["Tümü", "Favoriler", "Birlikte", "Anlar"],
  gallery: [
    {
      id: "g1",
      title: "İlk Buluşmamız",
      category: "Favoriler",
      aspect: "landscape",
      objectPosition: "50% 25%",
      note: "Her şeyin başladığı, yan yana durduğumuz o ilk güzel gün...",
      image: "assets/photos/photo-01-yanyana.jpg",
      unlockAt: "2026-12-23T00:00:00",
      unlockLabel: "23 Aralık · 00:00",
    },
    {
      id: "g2",
      title: "Kalpli Ayna",
      category: "Anlar",
      aspect: "tall",
      objectPosition: "50% 42%",
      note: "Çerçevedeki kalpler kadar tatlı, baktıkça gülümseten bir kare.",
      image: "assets/photos/photo-02-kalpli-ayna.jpg",
      unlockAt: "2026-12-24T00:00:00",
      unlockLabel: "24 Aralık · 00:00",
    },
    {
      id: "g3",
      title: "Kafede Uzun Sohbetler",
      category: "Birlikte",
      aspect: "landscape",
      objectPosition: "50% 35%",
      note: "Kahvemiz bitse de sohbetimiz hiç bitmesin istediğim akşamlardan biri.",
      image: "assets/photos/photo-03-kafe-sohbeti.jpg",
      unlockAt: "2026-12-24T00:00:00",
      unlockLabel: "24 Aralık · 00:00",
    },
    {
      id: "g4",
      title: "Aynı Ekranda Film Gecesi",
      category: "Anlar",
      aspect: "portrait",
      objectPosition: "55% 32%",
      note: "Ayrı yerlerde olsak da aynı sahnede aynı anda gülümseyebilmek çok güzel.",
      image: "assets/photos/photo-04-film-gecesi.jpg",
      unlockAt: "2026-12-25T00:00:00",
      unlockLabel: "25 Aralık · 00:00",
    },
    {
      id: "g5",
      title: "Ayna Karşısında Biz",
      category: "Birlikte",
      aspect: "portrait",
      objectPosition: "55% 50%",
      note: "Valla balım ne yazabilirim bilemedim AI da saçma bişi yazmış :))) Kontrol ediyom düzeltiyom bill yaniii",
      image: "assets/photos/photo-05-sommario-ayna.jpg",
      unlockAt: "2026-12-25T00:00:00",
      unlockLabel: "25 Aralık · 00:00",
    },
    {
      id: "g6",
      title: "Tatlı Bir Mola",
      category: "Anlar",
      aspect: "portrait",
      objectPosition: "50% 55%",
      note: "İki pembe içecek ve bol kahkahalı bir öğleden sonra hatırası.",
      image: "assets/photos/photo-06-pembe-icecek.jpg",
      unlockAt: "2026-12-26T00:00:00",
      unlockLabel: "26 Aralık · 00:00",
    },
    {
      id: "g7",
      title: "Kol Kola",
      category: "Anlar",
      aspect: "wide",
      objectPosition: "50% 55%",
      note: "Koluma girip yürüdüğün her yol bana daha kısa ve daha güzel geliyor.",
      image: "assets/photos/photo-07-kol-kola.jpg",
      unlockAt: "2026-12-26T00:00:00",
      unlockLabel: "26 Aralık · 00:00",
    },
    {
      id: "g8",
      title: "Güneşli Park Günü",
      category: "Favoriler",
      aspect: "wide",
      objectPosition: "52% 32%",
      note: "Ağaçların altında yüzümüzde güneş, en huzurlu anlarımızdan biri.",
      image: "assets/photos/photo-08-park-yakin.jpg",
      unlockAt: "2026-12-27T00:00:00",
      unlockLabel: "27 Aralık · 00:00",
    },
    {
      id: "g9",
      title: "Gökyüzü Altında",
      category: "Birlikte",
      aspect: "tall",
      objectPosition: "50% 45%",
      note: "Mavi gökyüzü, ağaç dalları ve yanımda sen — başka ne isteyebilirim ki?",
      image: "assets/photos/photo-09-yaz-gokyuzu.jpg",
      unlockAt: "2026-12-27T00:00:00",
      unlockLabel: "27 Aralık · 00:00",
    },
    {
      id: "g10",
      title: "El Ele Yürürken",
      category: "Anlar",
      aspect: "portrait",
      objectPosition: "45% 68%",
      note: "Elini tuttuğum an bütün dünya biraz daha yavaşlıyor gibi.",
      image: "assets/photos/photo-10-el-ele.jpg",
      unlockAt: "2026-12-28T00:00:00",
      unlockLabel: "28 Aralık · 00:00",
    },
    {
      id: "g11",
      title: "17:48 Hatırası",
      category: "Birlikte",
      aspect: "wide",
      objectPosition: "50% 48%",
      note: "Saate baksam hep o güzel ikindi ışığını hatırlayacağım küçük bir an.",
      image: "assets/photos/photo-11-gun-batimi-an.jpg",
      unlockAt: "2026-12-28T00:00:00",
      unlockLabel: "28 Aralık · 00:00",
    },
    {
      id: "g12",
      title: "Yolculuk Selfie'si",
      category: "Birlikte",
      aspect: "wide",
      objectPosition: "50% 42%",
      note: "Sıradan bir yolculuğu bile seninle en eğlenceli anıya çevirebiliyoruz.",
      image: "assets/photos/photo-12-yolculuk.jpg",
      unlockAt: "2026-12-29T00:00:00",
      unlockLabel: "29 Aralık · 00:00",
    },
    {
      id: "g13",
      title: "Karda Kalp",
      category: "Favoriler",
      aspect: "portrait",
      objectPosition: "55% 58%",
      note: "Karın üzerine yazılan en güzel isim ve en sıcak kalp işareti.",
      image: "assets/photos/photo-13-karda-ibo.jpg",
      unlockAt: "2026-12-29T00:00:00",
      unlockLabel: "29 Aralık · 00:00",
    },
    {
      id: "g14",
      title: "Kış Asansör Selfiesi",
      category: "Favoriler",
      aspect: "portrait",
      objectPosition: "55% 48%",
      note: "Kışlıklar, kulaklıklar ve ikimizin de yüzündeki o içten gülümseme.",
      image: "assets/photos/photo-14-asansor-kis.jpg",
      unlockAt: "2026-12-30T00:00:00",
      unlockLabel: "30 Aralık · 00:00",
    },
    {
      id: "g15",
      title: "Sıcak Kafe Akşamı",
      category: "Favoriler",
      aspect: "landscape",
      objectPosition: "50% 30%",
      note: "Masamızda sessiz bir gülümseme, gözlerde aynı sıcaklık.",
      image: "assets/photos/photo-15-sicak-kafe.jpg",
      unlockAt: "2026-12-30T00:00:00",
      unlockLabel: "30 Aralık · 00:00",
    },
  ],

  // ── 6. BİZİM ŞARKILARIMIZ (Plak Çalar — 5 Gerçek Şarkı) ────────────
  // Gerçek .mp3 dosyalarını `assets/music/` içine ekleyip `src` alanını değiştirmen yeterli.
  playlist: [
    {
      id: "t1",
      title: "Dilerim Ki",
      artist: "Dolu Kadehi Ters Tut",
      album: "Bizim Şarkılarımız",
      cover: "assets/photos/photo-01-yanyana.jpg",
      src: "assets/music/01-dilerim-ki.mp3",
      memoryNote: "2027'ye girerken en güzel dileğim hep seninle yan yana olmak...",
      externalUrl: "",
    },
    {
      id: "t2",
      title: "Haydi Gel Benimle Ol",
      artist: "Sezen Aksu",
      album: "Bizim Şarkılarımız",
      cover: "assets/photos/photo-08-park-yakin.jpg",
      src: "assets/music/02-haydi-gel-benimle-ol.mp3",
      memoryNote: "Hangi yol olursa olsun, el ele yürüdüğümüzde hep güzel oluyor...",
      externalUrl: "",
    },
    {
      id: "t3",
      title: "Endamın Yeter",
      artist: "Kıraç",
      album: "Bizim Şarkılarımız",
      cover: "assets/photos/photo-15-sicak-kafe.jpg",
      src: "assets/music/03-endamin-yeter.mp3",
      memoryNote: "Sadece gülüşün bile bütün günü aydınlatmaya yetiyor...",
      externalUrl: "",
    },
    {
      id: "t4",
      title: "Eteği Belinde",
      artist: "Manuş Baba",
      album: "Bizim Şarkılarımız",
      cover: "assets/photos/photo-14-asansor-kis.jpg",
      src: "assets/music/04-etegi-belinde.mp3",
      memoryNote: "Aklıma her geldiğinde içimi ısıtan o tatlı melodilerden...",
      externalUrl: "",
    },
    {
      id: "t5",
      title: "Maşallah",
      artist: "Mustafa Ceceli",
      album: "Bizim Şarkılarımız",
      cover: "assets/photos/photo-13-karda-ibo.jpg",
      src: "assets/music/05-masallah.mp3",
      memoryNote: "Birinci yılımıza ve nice güzel yıllarımıza nazar değmesin...",
      externalUrl: "",
    },
  ],

  // ── 7. SANA ÖZEL NOTLAR (Çevrilebilir 3D Kartlar) ────────────────────
  loveCards: [
    {
      number: "01",
      frontTitle: "Gülüşünün Sıcaklığı",
      hint: "Notu görmek için dokun",
      backText: "En yorucu günümde bile bir tebessümünle bütün ağırlık gidiyor. İyi ki varsın ve iyi ki o gülüş benim en sevdiğim manzara.",
    },
    {
      number: "02",
      frontTitle: "En Küçük Detayları Hatırlaman",
      hint: "Notu görmek için dokun",
      backText: "Bir cümlemin arasında söylediğim ufacık bir şeyi bile unutmaman, beni ne kadar içten dinlediğini her seferinde yeniden hissettiriyor.",
    },
    {
      number: "03",
      frontTitle: "Yanındaki Huzur",
      hint: "Notu görmek için dokun",
      backText: "Senin yanında kendim olabilmek hayatımın en güzel şansı.",
    },
    {
      number: "04",
      frontTitle: "Merakın ve Neşen",
      hint: "Notu görmek için dokun",
      backText: "Küçük şeylere bile kocaman sevinmeni izlemek, sıradan bir günü benim için unutulmaz bir anıya çeviriyor.",
    },
    {
      number: "05",
      frontTitle: "Her Mevsim Birlikte",
      hint: "Notu görmek için dokun",
      backText: "Kışın soğuğu da, baharın yağmuru da, yazın güneşi de bu yıl seninle apayrı güzeldi. İlk yılımız hep böyle aklımda kalacak.",
    },
    {
      number: "06",
      frontTitle: "Yeni Yıla Dair Sözüm",
      hint: "Notu görmek için dokun",
      backText: "2027'de de zor günlerinde omzun, güzel günlerinde en yüksek sesli alkışın ve her anında yanında yürüyen yol arkadaşın olmaya devam edeceğim.",
    },
  ],

  // ── 8. YENİ YIL MEKTUBU (Mühürlü Zarf) ──────────────────────────────
  letter: {
    envelopeLabel: "Sadece Senin İçin",
    envelopeHint: "Mührü açmak için zarfa tıkla",
    sealText: "Aç",
    dateLabel: "Aralık 2026 — 1. Yılımızın Ardından",
    salutation: "Canım Sevgilim,",
    paragraphs: [
      "Kocaman bir 1 yıl! ❤️",
      "Gerçekten o kadar hızlı geçti ki geriye dönüp baktığımda ne kadar da güzel anılarımız olmuş, ne kadar da eğlendiğimiz günler olmuş. Ama biz hep üzüldüğümüz, kırıldığımız zamanları hatırlamışız. İkimiz de böyle hissettiğimiz zamanlarda buraya gelip bu güzel anlarımıza bakacağız ki her şeyin kötü olmadığını, güzel şeylerin de olduğunu hatırlayalım sevgilim. 🤍",
      "Çok seviyorum seni bir tanem; ellerini, yüzünü, BURNUNU, saçını, gözlerini çooook seviyorum. İyi ki girdin hayatıma, iyi ki benimlesin. Hep benimle kal, olur mu? 🩷 Her yaşadığımız olaydan sonra ne kadar şanslı olduğumu anlıyorum. Olaylara verdiğin tepkiler, birbirimizi kırmaktan korkmamız, birbirimizle yarışmak yerine destek olmaya çalışmamız o kadar kıymetli ki bizim için... Her şey için teşekkür ederim. 💜 İnşallah bu yeni yılda da mutluluğumuz devam eder, hatta daha ileri aşamalara taşınır ki ben bundan eminim bebeğim. Bir tanecik sevgilim benim, seviyorum seni! 💖",
      "Hem biraz heyecanlı olsun diye hem de her gün merakla aç diye hepsini bir anda değil de gün gün açılmasını istedim. (Pazarlama stratejisi 😁💛)",
      "01010010 01101011 01111000 01000010 01010010 00110011 01110100 01101001 01100100 01010111 00110101 00110001 01011000 00110010 01001110 01110110 01100101 01101101 01010010 00110001 01100101 01011000 01001110 01101100 01100010 01101100 00111001 01111010 01011010 01010111 00110101 01110000 01011000 00110010 01001110 01110110 01100001 00110001 00111001 01111010 01011010 01011000 01011010 01110000 01100101 01010111 00111001 01111001 01100100 01010111 00110001 00111001",
    ],
    closing: "Nice güzel yıllara, hep el ele...",
    signature: "— Minnoşşşunnnnn",
  },
};
