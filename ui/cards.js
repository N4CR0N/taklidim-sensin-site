// Turun kartını ekran için çözer: klasik kart (cardId) ya da KYO senaryosu (Turn.custom). DOM'a bağlı değil (test edilebilir).
                                                      
import { CLASSIC } from '../data/classic.js?v=ea45c196';

const BY_ID = Object.fromEntries(CLASSIC.map((c) => [c.id, c]));

/** Ekranın okuduğu ortak kart şekli. `roles` null ise kart rolsüz (yalnız KYO'da olur). */
                            
               
               
                
                    
                         
                      
                 
 

/**
 * Turun kartı. KYO turunda (cardId 'kyo') senaryo `custom`'dan gelir; henüz yazılmadıysa (custom null) ya da
 * kart bilinmiyorsa null döner: çağıran yer boş ekran/çökme yerine güvenli davranmalı.
 */
export function cardOfTurn(t                         )                   {
  if (!t) return null;
  if (t.custom) {
    return { kyo: true, level: t.level, title: t.custom.title, situation: t.custom.situation, roles: t.custom.roles ? [...t.custom.roles] : null, durationMin: t.custom.durationMin };
  }
  if (t.cardId === 'kyo') return null;
  const c = BY_ID[t.cardId];
  if (!c) return null;
  return { kyo: false, level: c.level, title: c.title, situation: c.situation, roles: [...c.roles], durationMin: c.durationMin, twist: c.twist };
}

/** n. rolün metni (1-6). Rolsüz KYO'da (roleNumber 0) ve bilinmeyen kartta boş. */
export function roleOf(t                         , n               )         {
  if (!t || !n) return '';
  return cardOfTurn(t)?.roles?.[n - 1] ?? '';
}

/** Kısa etiket: "ROL 3" ya da rolsüz KYO'da "SENARYO". */
export const roleTag = (t      )         => (t.roleNumber ? `ROL ${t.roleNumber}` : 'SENARYO');

/** Hazırlık/sahne satırı: "ROL 3 · metin" ya da rolsüz KYO'da senaryo başlığı. */
export function roleLine(t      )         {
  if (t.roleNumber) return `ROL ${t.roleNumber} · ${roleOf(t, t.roleNumber)}`;
  return cardOfTurn(t)?.title ?? '';
}
