// Sürpriz Sahne şablonları: 5 hazır şablon + boş "Serbest". Kart yeni Acil biçimindedir (SEN / KARŞINDA / DURUM / AMAÇ / İLK CÜMLE);
// `kart` kartta görünen yazıdır (normal Ani durum gibi okunur); `gercek` yalnız hazırlama ekranında öneri olarak görünür.
// [İSİM] gibi köşeli boşluklar organizatör tarafından doldurulur (normal kartlardaki gibi otomatik dolmaz); boşluk kalırsa kayıt reddedilir.
                                                                   

                                
                 
             
                                                                  
                 
                     
                 
 

export const SURPRIZ_ACIKLAMA = 'Bu bir oyun kartı değildi.';
/** Kart alanlarının en çok uzunlukları (karakter). */
export const SURPRIZ_ALAN_MAX = { sen: 60, karsinda: 100, durum: 200, amac: 100, ilkCumle: 100 }         ;
export const SURPRIZ_BASLIK_MAX = 30;
export const SURPRIZ_ACIKLAMA_MAX = 200;
/** Turun kart kimliği: normal desteden çıkmaz, kart tablosunda yoktur. */
export const SURPRIZ_KART_ID = 'sx';

export const SURPRIZ_SABLONLAR                  = [
  {
    id: 'evlilik',
    ad: 'Evlilik teklifi',
    baslik: 'Ciddi Mesele',
    kart: {
      sen: 'Önemli bir haber bekleyen kişisin.',
      karsinda: 'Karşında [İSİM] var, sana özel bir şey söyleyecek.',
      durum: 'İkiniz kalabalıktan biraz kenara çekildiniz. Çok önemli bir mesele konuşacak gibi duruyor ama henüz söylemiyor.',
      amac: 'Heyecanını belli etmeden konuyu açmasını sağla.',
      ilkCumle: 'Bakışlarından anladım, yine büyük bir şey geliyor, anlat bakalım.',
    },
    gercek: 'Gerçek an: [ORGANİZATÖR İSİM] diz çöküp [İSİM] için hazırladığı teklifi okur; yüzük [YER] içinde saklıdır.',
  },
  {
    id: 'dogumgunu',
    ad: 'Doğum günü hediyesi',
    baslik: 'Sürpriz Paket',
    kart: {
      sen: 'Gizemli bir paket alan kişisin.',
      karsinda: 'Karşında [İSİM] var, elinde paket tutan arkadaşın.',
      durum: 'Sana süslü bir paket uzattı ama içinde ne olduğunu söylemiyor. Açmadan önce tahmin etmeni istiyor.',
      amac: 'İçindekini tahmin etmeye çalış ve paketi neşeyle aç.',
      ilkCumle: 'Bu paketin şeklinden hiçbir şey anlamadım ama kesin ilginç bir şey.',
    },
    gercek: 'Gerçek an: [İSİM] için uzun süredir istediği [HEDİYE] verilir; [KİŞİ] ile ilgili kısa bir anı okunur.',
  },
  {
    id: 'acilma',
    ad: 'Açılma',
    baslik: 'İçimdeki Söz',
    kart: {
      sen: 'Uzun süredir bir şey saklayan kişisin.',
      karsinda: 'Karşında [İSİM] var, değer verdiğin arkadaşın.',
      durum: 'İçinde tuttuğun bir konuyu artık açmaya karar verdin. Söyleyeceğin sözün nasıl karşılanacağını merak ediyorsun.',
      amac: 'Duygularını dürüstçe ve telaşlanmadan anlat.',
      ilkCumle: 'Sana uzun zamandır söylemek istediğim önemli bir şey var.',
    },
    gercek: 'Gerçek an: [İSİM] gerçekten [KİŞİ] için hazırladığı kısa mektubu okur; [KİŞİ] mektubu daha önce görmemiştir.',
  },
  {
    id: 'mujde',
    ad: 'Müjde',
    baslik: 'Toplantı Sürprizi',
    kart: {
      sen: 'Toplantıda adı anons edilen kişisin.',
      karsinda: 'Karşında [İSİM] var, toplantıyı yöneten müdürün.',
      durum: 'Konuşma birden durdu ve herkesin önünde senin adın okundu. Neden çağrıldığını henüz bilmiyorsun.',
      amac: 'Şaşkınlığını gizle, ciddi bir çalışan gibi karşılık ver.',
      ilkCumle: 'Evet, buyurun, umarım yine çay ocağı sırası bana gelmemiştir.',
    },
    gercek: 'Gerçek an: [İSİM] için [İŞ/TERFİ] haberi grubun önünde açıklanır; [KİŞİ] kısa bir kutlama konuşması yapar.',
  },
  {
    id: 'yolculuk',
    ad: 'Sürpriz yolculuk',
    baslik: 'Hızlı Valiz',
    kart: {
      sen: 'Beş saniyede valiz hazırlayan kişisin.',
      karsinda: 'Karşında [İSİM] var, kapıda bekleyen yol arkadaşın.',
      durum: 'Hemen yola çıkmanız gerekiyor ama valizin bomboş. Nereye gideceğinizi tam bilmeden hazırlanmaya çalışıyorsun.',
      amac: 'Yanına alacağın en garip üç eşyayı say ve kapıya koş.',
      ilkCumle: 'Tamam hazırım, sadece kışlık mont mu mayo mu lazım onu söyle.',
    },
    gercek: 'Gerçek an: [TARİH] tarihinde [YER] yolculuğu gerçekten hazırlanmıştır; bilet zarfı [YER] saklıdır.',
  },
  {
    id: 'serbest',
    ad: 'Serbest',
    baslik: 'Beklenmedik An',
    kart: {
      sen: '',
      karsinda: '',
      durum: '',
      amac: '',
      ilkCumle: '',
    },
    gercek: 'Kartın görünen yazısını kendin yaz; normal bir Ani durum gibi okunmalı: kim olduğun, kime konuştuğun, durum ve amaç.',
  },
];

export const SURPRIZ_BY_ID                                    = Object.fromEntries(SURPRIZ_SABLONLAR.map((s) => [s.id, s]))                                     ;
export const SURPRIZ_TURLER               = SURPRIZ_SABLONLAR.map((s) => s.id);

/** Metinde dolmamış köşeli boşluklar ([İSİM] gibi). */
export const surprizBosluklari = (t        )           => Array.from(new Set(String(t ?? '').match(/\[[^\]\n]{1,40}\]/g) ?? []));
