// Ses Doğruluğu çok oyunculu akış: saf mantık (tur sırası, kart destesi, puanın toplama eklenmesi, sıralama).
// Cihaz işleri (mikrofon, çalma) ui/sesctl.ts'de; burada ses ve DOM yok. Kayıt (PCM) bu duruma hiç girmez.
import { newSeed, shuffle } from '../engine/rng.js?v=ea45c196';
                                                       

export const SES_MIN_OYUNCU = 2;
export const SES_MAX_OYUNCU = 10;
export const SES_TUR_MAX = 3;

                                        

                             
                  
                           
                 
                  
 

export const varsayilanSesKurulum = ()             => ({ names: ['', ''], rounds: 2, scores: 'open' });

/** Kayıtlı taslaktan (bozuk olabilir) kurulum: geçersizse null. Adlar kırpılır, en çok SES_MAX_OYUNCU. */
export function temizSesKurulum(raw         )                    {
  const r = raw                                          ;
  if (!r || !Array.isArray(r.names) || r.names.length < SES_MIN_OYUNCU) return null;
  const rounds = Number(r.rounds);
  return {
    names: r.names.map((n) => String(n ?? '').slice(0, 16)).slice(0, SES_MAX_OYUNCU),
    rounds: Number.isInteger(rounds) && rounds >= 1 && rounds <= SES_TUR_MAX ? rounds : 2,
    scores: r.scores === 'hidden' ? 'hidden' : 'open',
  };
}

                         
                                           
               
                                        
                      
               
                                                             
                 
 

                          
                  
                 
                  
                                                                   
                   
                                                                   
                 
 

export const temizAdlar = (k            )           => k.names.map((n) => n.trim()).filter(Boolean);

/** Hata metni ya da null. `kartSayisi`: destede en az toplam tur kadar kart olmalı. */
export function sesKurulumHata(k            , kartSayisi        )                {
  const adlar = temizAdlar(k);
  if (adlar.length < SES_MIN_OYUNCU) return `En az ${SES_MIN_OYUNCU} oyuncu adı yazın.`;
  if (adlar.length > SES_MAX_OYUNCU) return `En çok ${SES_MAX_OYUNCU} oyuncu olabilir.`;
  if (new Set(adlar.map((a) => a.toLocaleLowerCase('tr'))).size !== adlar.length) return 'Oyuncu adları birbirinden farklı olmalı.';
  if (!Number.isInteger(k.rounds) || k.rounds < 1 || k.rounds > SES_TUR_MAX) return `Tur sayısı 1 ile ${SES_TUR_MAX} arasında olmalı.`;
  if (adlar.length * k.rounds > kartSayisi) return `Bu kadar tur için yeterli kart yok (en çok ${kartSayisi} tur).`;
  return null;
}

export function yeniSesOyun(k            , kartIdleri                   , seed         = newSeed())          {
  const names = temizAdlar(k);
  const toplam = names.length * k.rounds;
  const [karisik] = shuffle(Array.from(new Set(kartIdleri)), seed);
  if (karisik.length < toplam) throw new Error('kart-yetmiyor');
  return { names, rounds: k.rounds, scores: k.scores, deste: karisik.slice(0, toplam), turlar: [], deneme: 0 };
}

export const turSayisi = (o         )         => o.names.length * o.rounds;
/** Oynanan tur sayısı = sıradaki turun indeksi. */
export const turNo = (o         )         => o.turlar.length;
export const bitti = (o         )          => o.turlar.length >= turSayisi(o);
/** Oturma sırasıyla: 0,1,2,0,1,2 ... */
export const siradaki = (o         )         => o.turlar.length % o.names.length;
export const siradakiKart = (o         )                => (bitti(o) ? null : (o.deste[o.turlar.length] ?? null));
export const kacinciTur = (o         )         => Math.floor(o.turlar.length / o.names.length) + 1;

/** Bir kayıt sonucu geldi: kayıt sayısı artar. Sessiz ya da çok kısa kayıt sayılmaz (puanlanmadı). */
export function kayitSayildi(o         , s       )          {
  if (s.uyari === 'sessiz' || s.uyari === 'kisa') return o;
  return { ...o, deneme: o.deneme + 1 };
}

/** Turda yeni kayıt başlatılabilir mi: ilk kayıt her zaman; sonrası yalnız açık skorda ve turda bir kez. */
export const kayitHakki = (o         )          => o.deneme === 0 || (o.scores === 'open' && o.deneme < 2);

/** Sessiz ya da çok kısa kayıt puanlanmadı sayılır: hak yemez. Öbür sonuçlarda hak turda bir kez. */
export function tekrarHakki(o         , s       )          {
  if (s.uyari === 'sessiz' || s.uyari === 'kisa') return true;
  return kayitHakki(o);
}

/** Turu kapatır: yüzde, oyuncunun toplamına eklenir. Son tur sonrası `bitti` olur. */
export function turuBitir(o         , s       )          {
  if (bitti(o)) return o;
  const kart = siradakiKart(o);
  if (!kart) return o;
  const tur         = { oyuncu: siradaki(o), kart, puan: s.puan, alt: s.alt, uyari: s.uyari, deneme: Math.max(1, o.deneme) };
  return { ...o, turlar: [...o.turlar, tur], deneme: 0 };
}


                          
                 
             
                 
              
               
 

/** Toplam yüzde puanına göre sıralama (eşit puan aynı sırayı alır; kararlı: oturma sırası). */
export function siralama(o         )            {
  const rows = o.names.map((ad, oyuncu) => {
    const mine = o.turlar.filter((t) => t.oyuncu === oyuncu);
    return { oyuncu, ad, toplam: mine.reduce((a, t) => a + t.puan, 0), tur: mine.length, rank: 0 };
  });
  rows.sort((a, b) => b.toplam - a.toplam || a.oyuncu - b.oyuncu);
  rows.forEach((r, i) => (r.rank = rows.findIndex((x) => x.toplam === r.toplam) + 1));
  return rows;
}

