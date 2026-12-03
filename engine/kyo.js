// Kendin Yaz Oynat (KYO, s.14): takım arkadaşlarının yazdığı senaryo. Saf metin temizliği ve doğrulama.
// Hesap/sunucuda saklama yok; yazılan senaryo yalnız o turun kaydında (Turn.custom) durur.
// Online'da bu metin başka telefonlara gider: uzunluk sınırı ve kırpma burada, HTML kaçışı ekranın işi.
                                                    

export const KYO_TITLE_MAX = 60;
export const KYO_SITUATION_MAX = 280;
export const KYO_ROLE_MAX = 60;
export const KYO_TITLE_MIN = 2;
export const KYO_SITUATION_MIN = 10;

/** Seviyeye göre sahne süresi (dk): kart aralıklarının (s.6) ortasına yakın. */
export const KYO_DURATION_MIN                        = { basit: 2, orta: 3, hayal: 4 };

/**
 * Oyuncunun yazdığı serbest metni temizler: kontrol karakterleri ve < > atılır, boşluklar tek boşluğa iner,
 * baştaki/sondaki boşluk kırpılır, `max` karakterde (emoji gibi çift kodlu karakter bölünmeden) kesilir.
 * Dışarıdan gelen değer her türde olabilir; String'e çevrilir.
 */
export function cleanText(s         , max        )         {
  const flat = String(s ?? '')
    .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return Array.from(flat).slice(0, max).join('').trim();
}

                           
                
                    
                                                                
                   
 

/** Hata metni (kullanıcıya gösterilebilir) ya da null. Metinler temizlendikten sonra denetlenir. */
export function validateKyo(input          )                {
  const title = cleanText(input?.title, KYO_TITLE_MAX);
  const situation = cleanText(input?.situation, KYO_SITUATION_MAX);
  if (Array.from(title).length < KYO_TITLE_MIN) return 'Senaryoya bir başlık yaz.';
  if (Array.from(situation).length < KYO_SITUATION_MIN) return 'Olayı biraz daha açıkla (en az 10 karakter).';
  const roles = cleanRoles(input?.roles);
  if (roles === 'bad') return 'Roller ya hiç yazılmaz ya da 6 rolün hepsi yazılır.';
  return null;
}

function cleanRoles(r         )                                          {
  if (r === undefined || r === null) return undefined;
  if (!Array.isArray(r)) return 'bad';
  const list = r.slice(0, 6).map((x) => cleanText(x, KYO_ROLE_MAX));
  if (r.length > 6 && r.slice(6).some((x) => cleanText(x, KYO_ROLE_MAX))) return 'bad';
  if (list.every((x) => !x)) return undefined;
  if (list.length !== 6 || list.some((x) => !x)) return 'bad';
  return list                       ;
}

/** Temizlenmiş KYO kartı; geçersizse null. Süre seviyeden gelir. */
export function cleanKyo(input          , level       )                    {
  if (!input || validateKyo(input)) return null;
  const card             = {
    title: cleanText(input.title, KYO_TITLE_MAX),
    situation: cleanText(input.situation, KYO_SITUATION_MAX),
    durationMin: KYO_DURATION_MIN[level],
  };
  const roles = cleanRoles(input.roles);
  if (roles && roles !== 'bad') card.roles = roles;
  return card;
}
