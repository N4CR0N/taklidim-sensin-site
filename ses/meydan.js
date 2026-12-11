// Ses Doğruluğu "Meydan okuma" puanlaması: saf mantık (ses ve DOM yok). Oyuncu hedef yüzdeyi seçer, 3 denemesi vardır.
// Eşikler ve puanlar TEK YERDE: MEYDAN_HEDEFLER. Oyun testiyle ayarlanacak; yalnız bu diziyi değiştirmek yeter.

                              
                                                              
                
                                           
               
 

export const MEYDAN_HEDEFLER                         = [
  { yuzde: 60, puan: 1 },
  { yuzde: 70, puan: 2 },
  { yuzde: 80, puan: 3 },
];

/** Turda en çok kaç (puanlanan) deneme. */
export const MEYDAN_DENEME_MAX = 3;

                                             

/** Bozuk ya da eksik (eski kayıt) değer "standart" sayılır. */
export const temizPuanlama = (v         )           => (v === 'meydan' ? 'meydan' : 'standart');

export const hedefGecerli = (yuzde         )                  => MEYDAN_HEDEFLER.some((h) => h.yuzde === yuzde);

/** Hedef yüzdesinin puanı; geçersiz hedef 0. */
export const hedefPuani = (yuzde               )         => MEYDAN_HEDEFLER.find((h) => h.yuzde === yuzde)?.puan ?? 0;

/** Hedefi geçti mi (eşit sayılır). */
export const hedefGecildi = (yuzde               , deneme        )          => yuzde !== null && hedefGecerli(yuzde) && deneme >= yuzde;

export const enIyi = (yuzdeler                   )         => yuzdeler.reduce((a, b) => Math.max(a, b), 0);

                            
                                                      
               
                                                
                
                 
                                                                
                 
                            
                
 

/** Hedef ve şimdiye kadarki deneme yüzdelerinden tur durumu. Hedef geçilince tur erken biter; en iyi deneme sayılır. */
export function meydanDurum(hedef               , yuzdeler                   )            {
  const best = enIyi(yuzdeler);
  const gecti = hedefGecildi(hedef, best);
  const kalan = Math.max(0, MEYDAN_DENEME_MAX - yuzdeler.length);
  return { puan: gecti ? hedefPuani(hedef) : 0, enIyi: best, gecti, bitti: gecti || kalan === 0, kalan };
}
