// Ses doğruluğu: bütün ayarlanabilir sabitler TEK yerde.
// DİKKAT: bunlar "ayarlanmamış başlangıç değerleri"dir. Araştırma önerisinden ve sentetik sinyallerle
// (test/ses.test.ts) yapılan ilk ayardan gelir; gerçek taklitlerle telefonda dağılıma bakılıp ayarlanacak.

                                      // T tonal, G gürültülü, R ritmik

export const AYAR = {
  // --- örnekleme ve çerçeveleme
  analizHz: 16000,
  pencere: 1024, // 64 ms
  atlama: 256, // 16 ms
  yuksekGecirHz: 80,
  bantAltHz: 80, // centroid/flatness bandı
  bantUstHz: 6000,

  // --- sessizlik ve kırpma
  sessizRms: 0.012, // bunun altındaki en yüksek çerçeve: "sessiz"
  gurultuKatsayi: 2.5, // etkin eşik = gürültü tabanı x bu
  goreliEsik: 0.06, // etkin eşik >= tepe RMS x bu
  gurultuTavan: 0.05, // gürültü tabanı bundan yüksek ölçülürse (geri sayımda erken ses çıkarıldı) bu değere kısılır
  gurultuBlokSn: 0.05, // gürültü tabanı: bu uzunluktaki bloklardan en sessizi
  sessizGurultuKat: 1.5, // tepe RMS < gürültü x bu ise sessiz
  minAktifSn: 0.25,
  envDb: 40, // zarf: tepeye göre bu kadar dB aşağısı 0
  kirpmaEsik: 0.98,
  kirpmaOran: 0.02,
  kirpmaCeza: 0.8, // ham puan çarpanı

  // --- perde (YIN)
  perdeMinHz: 80,
  perdeMaxHz: 1000,
  yinEsik: 0.15,
  netlik: 0.75, // 1 - d' bundan küçükse çerçeve "perdesiz"
  tonalMin: 0.2, // etkin çerçevelerin bu kadarından azında perde varsa kart tonal sayılmaz (Ton alt puanı yok)
  perdeFarkSiniri: 12, // yarımton
  perdeUyumsuzCeza: 6, // biri perdeli öbürü perdesiz çerçeve çifti (yarımton gibi)

  // --- DTW
  bant: 0.25, // Sakoe-Chiba bandı (uzun dizinin oranı)

  // --- benzerlik: S = exp(-alfa x uzaklık)
  alfa: { zarf: 12, perde: 0.3, tini: 2.5 },
  tiniAgirlik: [1, 1, 2]                     , // centroid z, flux, flatness (maliyette göreli pay)
  onsetEsik: 0.45, // flux bu değeri aşan tepe = vuruş
  onsetAralikSn: 0.08,
  onsetPay: 0.3, // Ritim = (1-pay) zarf + pay vuruş sayısı benzerliği
  sureUs: 1.5, // süre benzerliği = oran ^ us

  // --- profil ağırlıkları (ritim, ton, tını, süre); ton yoksa kalanlara dağıtılır
  agirlik: {
    T: { ritim: 0.3, ton: 0.4, tini: 0.2, sure: 0.1 },
    G: { ritim: 0.35, ton: 0.1, tini: 0.45, sure: 0.1 },
    R: { ritim: 0.5, ton: 0.15, tini: 0.2, sure: 0.15 },
  }                                                                              ,

  // --- S eğrisi: ham benzerlik [0,1] -> [taban, 100]
  egri: { taban: 12, tavan: 100, dik: 8, orta: 0.52 },
};
