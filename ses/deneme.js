// Gizli "Deneme" anahtarı: Bilgi sayfasında sürüm satırına 5 kez art arda dokunmak (ya da ?deneme=1) deneme modlarını açar.
// Bayrak yalnız bu cihazda (localStorage); normal oyuncu görmez.

export const KEY_DENEME = 'ts-deneme';
export const DENEME_DOKUNUS = 5;
export const DOKUNUS_ARA_MS = 1500;

                
                                    
                                      
                              
 

export function denemeAcik(d                         )          {
  try {
    return d?.getItem(KEY_DENEME) === '1';
  } catch {
    return false;
  }
}

export function denemeYaz(d                         , acik         )       {
  try {
    if (acik) d?.setItem(KEY_DENEME, '1');
    else d?.removeItem(KEY_DENEME);
  } catch {
    /* depo yok: bu oturumda kalıcı olmaz */
  }
}

/** Bayrağı tersine çevirir; yeni durumu döner. */
export function denemeDegistir(d                         )          {
  const yeni = !denemeAcik(d);
  denemeYaz(d, yeni);
  return yeni;
}

/** Adres satırı: ?deneme=1 açar, ?deneme=0 kapatır, başka/boş değer dokunmaz (null). */
export function denemeUrl(search        )                 {
  const v = new URLSearchParams(search).get('deneme');
  return v === '1' ? true : v === '0' ? false : null;
}

                             
            
             
 

/** Art arda dokunuş sayacı: iki dokunuş arası > DOKUNUS_ARA_MS ise sayı baştan. `tetik`: beşinci dokunuş. */
export function dokunSay(s            , now        )                                    {
  const n = s.n > 0 && now - s.at <= DOKUNUS_ARA_MS ? s.n + 1 : 1;
  if (n >= DENEME_DOKUNUS) return { s: { n: 0, at: now }, tetik: true };
  return { s: { n, at: now }, tetik: false };
}
