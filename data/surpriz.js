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
    baslik: 'Özel Bir Haber',
    kart: {
      sen: 'Önemli bir haber bekleyen kişisin.',
      karsinda: 'Karşında [İSİM] var, sana özel bir şey söyleyecek.',
      durum: 'Seni kenara çekip çok önemli bir şey söylemek istiyor. Herkes gözlerini sana dikti.',
      amac: 'Sakin kal ve haberi merakla bekle.',
      ilkCumle: 'Bu kadar ciddi görünmen beni korkutuyor, söyle.',
    },
    gercek: 'Gerçek an: [ORGANİZATÖR İSİM] diz çöküp [İSİM] için hazırladığı teklifi okur; yüzük [YER] içinde saklıdır.',
  },
  {
    id: 'dogumgunu',
    ad: 'Doğum günü hediyesi',
    baslik: 'Hediye Paketi',
    kart: {
      sen: 'Hediye alan kişisin.',
      karsinda: 'Karşında [İSİM] var, hediyeyi veren arkadaşın.',
      durum: 'Sana süslü bir paket uzattı. İçinden ne çıkacağını bilmiyorsun ve herkes seni izliyor.',
      amac: 'Paketi açarken içtenlikle tepki ver.',
      ilkCumle: 'Bu kadar özenli paketlenmiş, içinde bir şey olmalı.',
    },
    gercek: 'Gerçek an: [İSİM] için uzun süredir istediği [HEDİYE] verilir; [KİŞİ] ile ilgili kısa bir anı okunur.',
  },
  {
    id: 'acilma',
    ad: 'Açılma',
    baslik: 'Söylenmemiş Söz',
    kart: {
      sen: 'Uzun zamandır bir şey saklayan kişisin.',
      karsinda: 'Karşında [İSİM] var, en yakın arkadaşın.',
      durum: 'İçinde tuttuğun bir sözü artık söylemek istiyorsun. Ne diyeceğini kendin seçeceksin.',
      amac: 'Sözünü içtenlikle ve kırmadan söyle.',
      ilkCumle: 'Uzun zamandır sana söylemek istediğim bir şey var.',
    },
    gercek: 'Gerçek an: [İSİM] gerçekten [KİŞİ] için hazırladığı kısa mektubu okur; [KİŞİ] mektubu daha önce görmemiştir.',
  },
  {
    id: 'mujde',
    ad: 'Müjde',
    baslik: 'Toplantı Anı',
    kart: {
      sen: 'Toplantıda adı okunan çalışansın.',
      karsinda: 'Karşında [İSİM] var, toplantıyı yöneten müdürün.',
      durum: 'Toplantının ortasında müdür adını okudu. Herkes sana bakıyor ama sebebini bilmiyorsun.',
      amac: 'Tek cümleyle tepki ver ve sakin kal.',
      ilkCumle: 'Evet, buyurun, ben buradayım.',
    },
    gercek: 'Gerçek an: [İSİM] için [İŞ/TERFİ] haberi grubun önünde açıklanır; [KİŞİ] kısa bir kutlama konuşması yapar.',
  },
  {
    id: 'yolculuk',
    ad: 'Sürpriz yolculuk',
    baslik: 'Beş Saniyelik Valiz',
    kart: {
      sen: 'Valizini hızla toplayan yolcusun.',
      karsinda: 'Karşında [İSİM] var, kapıda bekleyen arkadaşın.',
      durum: 'Gitmeniz gereken bir yer var ve valizini toplamak için yalnız beş saniyen kaldı.',
      amac: 'Neyi alacağını göstererek hızlıca topla.',
      ilkCumle: 'Beş saniye, tamam, önce telefon şarjı.',
    },
    gercek: 'Gerçek an: [TARİH] tarihinde [YER] yolculuğu gerçekten hazırlanmıştır; bilet zarfı [YER] saklıdır.',
  },
  {
    id: 'serbest',
    ad: 'Serbest',
    baslik: 'Ani Haber',
    kart: { sen: '', karsinda: '', durum: '', amac: '', ilkCumle: '' },
    gercek: 'Kartın görünen yazısını kendin yaz; normal bir Ani durum gibi okunmalı: kim olduğun, kime konuştuğun, durum ve amaç.',
  },
];

export const SURPRIZ_BY_ID                                    = Object.fromEntries(SURPRIZ_SABLONLAR.map((s) => [s.id, s]))                                     ;
export const SURPRIZ_TURLER               = SURPRIZ_SABLONLAR.map((s) => s.id);

/** Metinde dolmamış köşeli boşluklar ([İSİM] gibi). */
export const surprizBosluklari = (t        )           => Array.from(new Set(String(t ?? '').match(/\[[^\]\n]{1,40}\]/g) ?? []));
