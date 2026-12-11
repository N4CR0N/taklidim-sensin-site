// Ses başına kişisel rekor (en iyi benzerlik yüzdesi): cihazda localStorage. Depo yoksa ya da erişim hata verirse çökmez.
// Yalnız ses kimliği ve bir sayı saklanır; kayıt (PCM) hiçbir zaman buraya girmez.

export const KEY_SES_REKOR = 'taklidim.v1.sesrekor';

                
                                    
                                      
 

function oku(d                         )                         {
  try {
    const ham = d?.getItem(KEY_SES_REKOR);
    const o = ham ? (JSON.parse(ham)           ) : null;
    if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
    const t                         = {};
    for (const [k, v] of Object.entries(o                           )) if (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100) t[k] = Math.round(v);
    return t;
  } catch {
    return {};
  }
}

/** Sesin kayıtlı rekoru (yüzde) ya da null. */
export const rekorOku = (d                         , id        )                => oku(d)[id] ?? null;

                             
                                                
                        
                                                                                  
                   
                                 
               
 

/** Denemeyi rekorla karşılaştırır, daha iyiyse yazar. Yazma hatası sessizce geçilir (rekor yalnız bu oturumda kalmaz). */
export function rekorYaz(d                         , id        , yuzde        )             {
  const v = Math.max(0, Math.min(100, Math.round(yuzde)));
  const tum = oku(d);
  const onceki = tum[id] ?? null;
  if (onceki !== null && v <= onceki) return { onceki, kirildi: false, yeni: onceki };
  try {
    d?.setItem(KEY_SES_REKOR, JSON.stringify({ ...tum, [id]: v }));
  } catch {
    /* depo dolu ya da kapalı: rekor kaydedilemedi */
  }
  return { onceki, kirildi: onceki !== null, yeni: v };
}
