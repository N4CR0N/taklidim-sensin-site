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
