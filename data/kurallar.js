// Mod başına kısa kural metinleri. İki yerde aynen kullanılır: mod ilk açılışındaki "Nasıl oynanır" ekranı
// (ui/kuralekrani.ts) ve menüdeki "Nasıl oynanır?" sayfası (ui/setupviews.ts rulesView).
// Kural: mod başına en çok 5 madde, "sen" dili, ünlem ve emoji yok. `**...**` kalın yazılır (common.ts boldLine).

                                                                                                                                        

                             
                 
                     
                                                              
                   
 

export const KURAL_MAX_MADDE = 5;

/** Menüdeki sıra (rulesView) ve geçerli mod anahtarları. */
export const KURAL_SIRASI             = ['team', 'solo', 'tone', 'meme', 'emoji', 'ses', 'acil', 'meslek', 'mimik', 'tiyatro', 'akim', 'quick'];

export const KURALLAR                               = {
  team: {
    baslik: 'Takımlı',
    maddeler: [
      'Sıradaki oyuncu sahneye çıkar; takım arkadaşı kartı sesli okur.',
      'Çark sana bir **rol** verir. İstersen gizlice bir arkadaşını **taklit** edersin.',
      'Sahneyi oyna. Zor kartlarda süre yarılanınca **Dönüş** gelir.',
      'Telefon rakiplere gider: her biri 1-10 gizli puan verir ve taklit edilenin kim olduğunu tahmin eder.',
      'En çok puanı toplayan takım kazanır.',
    ],
  },
  solo: {
    baslik: 'Tek Tek',
    maddeler: [
      'Takım yok, herkes kendi adına oynar.',
      'Çark sana bir **rol** verir; istersen gizlice bir arkadaşını **taklit** edersin.',
      'Sahnedeki dışında herkes 1-10 gizli puan verir; iki kişiyseniz öbür oyuncu puanlar.',
      'Skorlar kurulumdaki ayara göre turlar arasında ya da oyun sonunda açılır.',
      'En çok puanı toplayan oyuncu kazanır.',
    ],
  },
  quick: {
    baslik: 'Hızlı Rol',
    maddeler: [
      'İki kişi oynarsınız. Kart olayı ve ikinize birer rol verir.',
      'İkiniz aynı anda, karşılıklı oynarsınız.',
      'Herkes rolünü karşısındakinin tarzıyla oynar.',
      'Sahneden sonra taklit edilen, taklit edeni 1-10 puanlar.',
      'Toplamı yüksek olan kazanır; eşitlikte Altın Sahne oynanır.',
    ],
  },
  tone: {
    baslik: 'Tek Cümle',
    maddeler: [
      'Her tur bir **cümle** ve 5 ya da 10 **ton** gelir.',
      'Cümleyi tonları sırayla değiştirerek söylersin; sıradaki ton ekranda büyük görünür.',
      'Cümleyi ya da tonları yeniden çekebilir, istersen kendin yazabilirsin.',
      'Diğerleri 1-10 gizli puan verir; tur puanı ortalamadır.',
      'En çok puan toplayan kazanır.',
    ],
  },
  meme: {
    baslik: 'Viral Videolar',
    maddeler: [
      'Kartta dizi, film ya da reklamdan bilinen bir **replik** ya da sahne çıkar.',
      'Sırası gelen taklit eder, bitince Bitti düğmesine basar; süre yok.',
      'Bazı kartlarda video vardır. Açılmazsa kartla oynarsın.',
      'Diğerleri 1-10 gizli puan verir.',
      'En çok puan toplayan kazanır.',
    ],
  },
  emoji: {
    baslik: 'Emoji',
    maddeler: [
      'Ekrana bir **emoji** çıkar; sırası gelen onu yüzü, bedeni ya da sesiyle taklit eder.',
      'Hakem, oturma sırasında senden sonraki oyuncudur; grubun kararına göre Yaptı ya da Yapamadı düğmesine basar.',
      'Her dokunuş yeni bir emoji getirir. Süre 30 ya da 60 saniyedir.',
      'Hakem yanlış basarsa o emojiye dokunup sonucu çevirebilir.',
      'En çok Yaptı toplayan kazanır.',
    ],
  },
  ses: {
    baslik: 'Ses Doğruluğu',
    maddeler: [
      'Sırası gelene rastgele bir **ses** çıkar (kedi, kapı zili gibi); aynı oyunda ses tekrar etmez.',
      'Önce orijinali dinlersin; 3-2-1 sonra sesi taklit edersin.',
      'Telefon kaydını orijinalle karşılaştırır ve benzerliği **yüzde** olarak puanlar. Oylama yoktur.',
      'Standart puanlamada, açık skorda turda bir kez tekrar kaydedebilirsin. Sessiz ya da çok kısa kayıt hak yemez.',
      'Meydan okumada hedefini seç: %60, %70 ya da %80. 3 denemede geçersen 1, 2 ya da 3 puan alırsın, geçemezsen 0. En çok puan toplayan kazanır.',
    ],
  },
  acil: {
    baslik: 'Acil Durum',
    maddeler: [
      'Telefon sana bir rol verir. **SEN** satırı kim olduğundur.',
      '**KARŞINDA** satırı kime konuştuğundur. “Hepiniz” yazıyorsa gruba bakıp konuş; bir ad yazıyorsa o oyuncuya.',
      '**İLK CÜMLEN**’i aynen söyle, sonrasını sen uydur.',
      '**AMACIN** için 30 saniye uğraş (İkilem’de A ya da B’yi seçip 60 saniye savun).',
      'Diğerleri 1-10 puan verir, en çok puan toplayan kazanır.',
    ],
    ornek: ['SEN: Bir gecede dev gibi uzayan kişisin.', 'KARŞINDA: Ev arkadaşın, hepiniz o.', 'İLK CÜMLEN: “Günaydın, bugün tavan sanki biraz aşağı inmiş.”'],
  },
  meslek: {
    baslik: 'Meslek Gibi Oku',
    maddeler: [
      'Telefon sana bir **meslek kartı** verir. **Doğaçlama**’da çarkı çevirir, görevi çıkan meslek ya da üslupla yaparsın.',
      '**Başla**’ya basınca ekranda 3’ten geri sayılır. **Ters Üslup**’ta çarktan çıkan üslupla kartın cümlesini söyle, **Puanla**’ya bas.',
      'Metin ekranda yukarı kayar. **Okuma çizgisine** gelen satırı yüksek sesle oku, mesleğin tonunu tut.',
      'Ekrana dokunursan metin durur, tekrar dokunursan sürer. Erken bitirmek için **Bitti**’ye bas.',
      'Diğerleri 1-10 puan verir, en çok puan toplayan kazanır. Doğaçlama’da çarkı **Kendi çarkım** ile kendin doldurabilirsin; seçim telefonda kalır.',
    ],
    ornek: ['MESLEK: Hostes, Kalkış Anonsu.', 'NASIL OKUNUR: Sakin, tatlı ve güler yüzlü.', 'METİN: “Sayın yolcularımız, uçuşumuza hoş geldiniz…”'],
  },
  mimik: {
    baslik: 'Ses Bende Mimik Sende',
    maddeler: [
      'Her turda iki oyuncu eşleşir: biri **mimikçi**, sıradaki oyuncu **sesçi** olur.',
      'Mimikçi karakteri ve ipucunu okur, telefonu sesçiye verir ve telefona bakmadan grubun önüne geçer.',
      'Sesçi **Başla**’ya basar, kayan metni karakterin sesiyle yüksek sesle okur.',
      'Mimikçi sesi kendi ağzından çıkıyormuş gibi dudak oynatır ve canlandırır.',
      'Diğerleri ikiliye 1-10 puan verir, puan iki oyuncuya da yazılır; iki kişiyseniz birbirinizi puanlarsınız. En çok toplayan kazanır.',
    ],
    ornek: ['KARAKTER: Damat Adayı, Kız İsteme Konuşması.', 'MİMİKÇİ: Terli avuçlarla, kaynanaya iyi görünmeye çalış.', 'SESÇİ: “Sayın büyüklerim, ben sizin kızınızı çok seviyorum…”'],
  },
  tiyatro: {
    baslik: 'Tiyatro',
    maddeler: [
      'Her sahnede roller oyunculara dağıtılır.',
      'Telefon elden ele geçer; herkes kendi dörtlüğünü okuyup abartarak canlandırır.',
      'Sahnede rolü olmayanlar, sahnedeki her oyuncuyu 1-10 puanlar.',
      'İzleyen yoksa sahnedekiler birbirini puanlar; kimse kendine puan vermez.',
      'Ortalama puanı en yüksek olan kazanır.',
    ],
  },
  akim: {
    baslik: 'Sosyal Medya Akımları',
    maddeler: [
      'Kurulumda bir **akım** seç ya da **Karışık** de: her tur başka bir akım gelir, art arda aynı akım çıkmaz.',
      '**20 Liran Var**: fiyat sorusuna herkes sesli tahmin eder, grup en yakını seçer, seçilene 1 puan. **Kör Sıralama**: gelen öğeyi bir sıraya koy, geri alınmaz; puan yok.',
      '**5 Saniyede 3 Şey**: 5 saniyede üç şey say. **Ritme Uy**: kelimeleri önce yavaş, sonra hızlı vuruşa uydurup söyle. Başarırsan 1 puan.',
      '**Hangimiz Daha**: 3-2-1 sonra hepiniz aynı anda birini gösterin; en çok gösterileni isteğe bağlı seç, puan yok.',
      '**İçimizdeki Sahtekar** (en az 3 oyuncu): telefon elden ele, herkes kelimeyi görür, sahtekar yalnız kategoriyi. İpuçlarından sonra oylayın; bulunursa diğerlerine 1, bulunamazsa sahtekara 2 puan.',
    ],
  },
};

/** Kılavuz ve oyun seçimi resimleri. */
                      
             
                
               
               
                 
            
               
                    
              
            
           
                 
              
           
               
              
               
              
              
              
               
                 
                
              
            
               
            
           
             
           
                
               
                  
              
             
            
                
              
             

/** Resimli kılavuz: üç adım ve kazanma koşulu. `telefon`: o adımda telefon kimde (online'da düğmeye kim basar). */
                              
                                                          
                  
                 
                
                  
 
                          
                                                   
                  
 
                                                  

/** Tek telefon, elden ele. */
export const KILAVUZLAR                            = {
  team: {
    adimlar: [
      { cizim: 'kartOku', baslik: 'Arkadaşın kartı okur', cumle: 'Sırası gelen sahneye çıkar.', telefon: 'Takım arkadaşında' },
      { cizim: 'carkSahne', baslik: 'Çark rol verir, oynarsın', cumle: 'İstersen gizlice birini taklit et.', telefon: 'Önce sende, sonra ortada' },
      { cizim: 'rakipPuan', baslik: 'Rakipler puanlar', cumle: 'Gizlice 1-10 verip taklidi tahmin ederler.', telefon: 'Rakipleri dolaşır' },
    ],
    kazanan: 'En çok puan toplayan takım',
  },
  solo: {
    adimlar: [
      { cizim: 'kartOkuTek', baslik: 'Önceki oyuncu kartı okur', cumle: 'Sırası gelen sahneye çıkar.', telefon: 'Okuyanda' },
      { cizim: 'carkSahne', baslik: 'Çark rol verir, oynarsın', cumle: 'İstersen gizlice birini taklit et.', telefon: 'Önce sende, sonra ortada' },
      { cizim: 'dolasanPuan', baslik: 'Herkes seni puanlar', cumle: 'Gizlice 1-10 verirler.', telefon: 'Elden ele dolaşır' },
    ],
    kazanan: 'En çok puan toplayan oyuncu',
  },
  quick: {
    adimlar: [
      { cizim: 'ikiRol', baslik: 'Kart ikinize rol verir', cumle: 'Olayı okuyun; ikiniz de oynarsınız.', telefon: 'İkinizin önünde' },
      { cizim: 'tarzDegis', baslik: 'Karşındaki gibi oyna', cumle: 'Rolünü onun tarzıyla canlandır.', telefon: 'Ortada, süre işler' },
      { cizim: 'karsilikliPuan', baslik: 'Birbirinizi puanlayın', cumle: '5 saniyede 1-10; basmazsan 10 gider.', telefon: 'Sırayla ikinizde' },
    ],
    kazanan: '5 sahnede en çok puan alan',
  },
  tone: {
    adimlar: [
      { cizim: 'tonKarti', baslik: 'Bir cümle, 5 ya da 10 ton', cumle: 'Sırası gelene çıkar.', telefon: 'Sırası gelende' },
      { cizim: 'tonlar', baslik: 'Cümleyi her tonda söyle', cumle: 'Sıradaki ton ekranda büyük yazar.', telefon: 'Herkesin göreceği yerde' },
      { cizim: 'dolasanPuan', baslik: 'Diğerleri puanlar', cumle: 'Gizlice 1-10 verir, ortalaması alınır.', telefon: 'Elden ele dolaşır' },
    ],
    kazanan: 'En çok puan toplayan',
  },
  meme: {
    adimlar: [
      { cizim: 'video', baslik: 'Bir sahne ya da replik çıkar', cumle: 'Videosu varsa birlikte izleyin.', telefon: 'Ortada' },
      { cizim: 'videoTaklit', baslik: 'Sırası gelen taklit eder', cumle: 'Süre yok; bitince Bitti’ye basar.', telefon: 'Sırası gelende' },
      { cizim: 'dolasanPuan', baslik: 'Diğerleri puanlar', cumle: 'Herkes 1-10 puan verir.', telefon: 'Elden ele dolaşır' },
    ],
    kazanan: 'En çok puan toplayan',
  },
  emoji: {
    adimlar: [
      { cizim: 'emojiYuz', baslik: 'Ekrana bir emoji çıkar', cumle: 'Yüzünle, bedeninle, sesinle taklit et.', telefon: 'Ortada ya da hakemde' },
      { cizim: 'hakem', baslik: 'Hakem karar verir', cumle: 'Hakem, senden sonraki oyuncudur.', telefon: 'Hakemde' },
      { cizim: 'emojiSure', baslik: 'Süre bitene kadar sürer', cumle: 'Her dokunuşta yeni emoji gelir.', telefon: 'Hakemde' },
    ],
    kazanan: 'En çok Yaptı toplayan',
  },
  ses: {
    adimlar: [
      { cizim: 'sesDinle', baslik: 'Önce sesi dinle', cumle: 'Kedi, kapı zili gibi bir ses çıkar.', telefon: 'Sırası gelende' },
      { cizim: 'sesTaklit', baslik: 'Sonra taklit et', cumle: '3-2-1 sayılır, aynı sesi çıkar.', telefon: 'Sende, kaydeder' },
      { cizim: 'sesYuzde', baslik: 'Puanı telefon verir', cumle: 'Ne kadar benzediğini yüzdeyle ölçer.', telefon: 'Sonra sıradakine geçer' },
    ],
    kazanan: 'En çok puan toplayan',
  },
  acil: {
    adimlar: [
      { cizim: 'rolKarti', baslik: 'Kart sana bir rol verir', cumle: 'Kimsin, kime konuşuyorsun, amacın ne.', telefon: 'Sırası gelende' },
      { cizim: 'ilkCumle', baslik: 'İlk cümleni aynen söyle', cumle: 'Gerisini uydur: 30 saniye, İkilem’de 60.', telefon: 'Sende, süre işler' },
      { cizim: 'satirPuan', baslik: 'Diğerleri puanlar', cumle: 'Herkes kendi satırından 1-10 seçer.', telefon: 'Diğerlerinde' },
    ],
    kazanan: 'En çok puan toplayan',
  },
  meslek: {
    adimlar: [
      { cizim: 'meslekKarti', baslik: 'Bir meslek kartı çıkar', cumle: 'Bazı türlerde önce çark çevirirsin.', telefon: 'Sırası gelende' },
      { cizim: 'kayanMetin', baslik: 'Metni o meslek gibi oku', cumle: 'Çizgiye gelen satırı yüksek sesle oku.', telefon: 'Sende, metin kayar' },
      { cizim: 'satirPuan', baslik: 'Diğerleri puanlar', cumle: 'Herkes kendi satırından 1-10 seçer.', telefon: 'Diğerlerinde' },
    ],
    kazanan: 'En çok puan toplayan',
  },
  mimik: {
    adimlar: [
      { cizim: 'mimikSes', baslik: 'Biri mimikçi, biri sesçi', cumle: 'Mimikçi karakteri okur, telefonu verir.', telefon: 'Mimikçiden sesçiye' },
      { cizim: 'dublaj', baslik: 'Sesçi okur, mimikçi oynar', cumle: 'Ses ondan çıkıyormuş gibi dudak oynatır.', telefon: 'Sesçide' },
      { cizim: 'ikiliPuan', baslik: 'Diğerleri ikiliyi puanlar', cumle: 'Aynı puan ikisine de yazılır.', telefon: 'Diğerlerinde' },
    ],
    kazanan: 'En çok puan toplayan',
  },
  tiyatro: {
    adimlar: [
      { cizim: 'roller', baslik: 'Roller dağıtılır', cumle: 'Kim hangi rolde, ekranda yazar.', telefon: 'Ortada' },
      { cizim: 'perde', baslik: 'Herkes dörtlüğünü oynar', cumle: 'Oku, abartarak canlandır, sıradakine ver.', telefon: 'Elden ele geçer' },
      { cizim: 'dolasanPuan', baslik: 'İzleyenler puanlar', cumle: 'İzleyen yoksa birbirinizi puanlarsınız.', telefon: 'İzleyenlerde' },
    ],
    kazanan: 'En yüksek ortalamayı alan',
  },
  akim: {
    adimlar: [
      { cizim: 'akimlar', baslik: 'Akım seç ya da Karışık de', cumle: 'Karışık’ta her tur başka akım gelir.', telefon: 'Sırası gelende' },
      { cizim: 'ucSey', baslik: 'Kartın dediğini yap', cumle: 'Üç şey say, fiyat tahmin et, ritme uy.', telefon: 'Akıma göre değişir' },
      { cizim: 'grupKarari', baslik: 'Grup karar verir', cumle: 'Başarana puan; bazı akımlar puansız.', telefon: 'Ortada' },
    ],
    kazanan: 'En çok puan toplayan',
  },
};

/** Herkes kendi telefonunda. KURALLAR'a katılmaz: menüdeki sayfa tek telefonu anlatır. */
export const ONLINE_KILAVUZLAR                                                      = {
  team: {
    adimlar: [
      { cizim: 'ekipCeker', baslik: 'Kartı sahnedeki takım çeker', cumle: 'Arkadaşı okur, oyuncu rolünü alır.', telefon: 'Düğmeye o takım basar' },
      { cizim: 'carkSahne', baslik: 'Oyuncu sahnede', cumle: 'İsterse gizlice birini taklit eder.', telefon: 'Perde’yi o takım kapatır' },
      { cizim: 'rakiplerPuan', baslik: 'Rakipler yalnız puanlar', cumle: 'Gizlice 1-10 ver, taklidi tahmin et.', telefon: 'Rakiplerin telefonunda' },
    ],
    kazanan: 'En çok puan toplayan takım',
    maddeler: [
      'Herkes kendi telefonundan çarkı çevirir; en yüksek sayı başlar.',
      'Kartı sahnedeki oyuncunun **takımı** çeker, takım arkadaşı sesli okur; oyuncu **rolünü** alır, isterse gizlice bir arkadaşını **taklit** eder.',
      'Sahne bitince **Perde** düğmesine o takım basar. Rahatsız olan herkes **Kırmızı Kart** ile durdurabilir.',
      'Rakipler yalnız puanlar: kendi telefonunda gizlice 1-10 verir, taklit edileni tahmin eder.',
      'En çok puanı toplayan takım kazanır.',
    ],
  },
  quick: {
    adimlar: [
      { cizim: 'ikiEkran', baslik: 'Kart ikinize de gelir', cumle: 'Olayı ve rolünü oku.', telefon: 'Hazırız’a biriniz basar' },
      { cizim: 'tarzDegis', baslik: 'Karşındaki gibi oyna', cumle: 'Rolünü onun tarzıyla canlandır.', telefon: 'İki ekranda da süre işler' },
      { cizim: 'ikiPuan', baslik: 'Birbirinizi puanlayın', cumle: '5 saniyede 1-10; basmazsan 10 gider.', telefon: 'Herkes kendi telefonunda' },
    ],
    kazanan: '5 sahnede en çok puan alan',
    maddeler: [
      'Kart iki ekrana birden gelir; olayı ve ikinizin rolünü yazar.',
      '**Hazırız** ve **Başlat** düğmesine biriniz basar, öbür ekran da ilerler.',
      'İkiniz aynı anda, karşılıklı oynarsınız; herkes rolünü karşısındakinin tarzıyla oynar.',
      'Sahneden sonra ikiniz de aynı anda kendi telefonunda 1-10 puanlarsınız; süre 5 saniyedir.',
      'Toplamı yüksek olan kazanır; eşitlikte Altın Sahne oynanır.',
    ],
  },
  tone: {
    adimlar: [
      { cizim: 'tonCek', baslik: 'Oyuncu cümleyi çeker', cumle: 'Tonlar yalnız onun ekranına gelir.', telefon: 'Düğmeye o basar' },
      { cizim: 'tonlar', baslik: 'Cümleyi her tonda söyler', cumle: 'Sıradaki ton herkesin ekranında yazar.', telefon: 'Sonraki ton’a o basar' },
      { cizim: 'herkesPuan', baslik: 'Diğerleri puanlar', cumle: 'Gizlice 1-10 verir, ortalaması alınır.', telefon: 'Herkes kendi telefonunda' },
    ],
    kazanan: 'En çok puan toplayan',
    maddeler: [
      'Sırası gelen **Cümleyi çek** düğmesine basar; cümle ve tonlar yalnız onun ekranına gelir.',
      'Oda ayarı izin veriyorsa cümleyi ya da tonları değiştirir, sonra **Hazırım** der.',
      'Aynı cümleyi sıradaki tonla söyler; ton herkesin ekranında büyük yazar. Sonraki tona kendisi geçer.',
      'Diğerleri kendi telefonunda gizlice 1-10 verir; tur puanı ortalamadır.',
      'En çok puan toplayan kazanır.',
    ],
  },
};
