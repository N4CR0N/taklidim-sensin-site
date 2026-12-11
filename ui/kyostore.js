// Yazılan KYO senaryolarını cihazda saklar (son 10). Hesap/sunucu yok; yalnız localStorage.
// Okunan veri güvenilmez sayılır: biçimi denetlenir, bozuk kayıt atılır, metinler yeniden temizlenir.
                                                     
import { cleanText, KYO_ROLE_MAX, KYO_SITUATION_MAX, KYO_TITLE_MAX } from '../engine/kyo.js?v=36969c72';

export const KEY_KYO = 'taklidim.v1.kyo';
export const KYO_SAVED_MAX = 10;

                           
                
                    
                         
 

                              
                                    
                                      
 

const defStore = ()                     => {
  try {
    return (globalThis                                  ).localStorage ?? null;
  } catch {
    return null;
  }
};

/** Bozuk/yabancı kaydı güvenli şekle çevirir; olmuyorsa null. */
export function cleanSaved(x         )                  {
  if (!x || typeof x !== 'object') return null;
  const o = x                           ;
  const title = cleanText(o.title, KYO_TITLE_MAX);
  const situation = cleanText(o.situation, KYO_SITUATION_MAX);
  if (!title || !situation) return null;
  let roles                  = null;
  if (Array.isArray(o.roles) && o.roles.length === 6) {
    const r = o.roles.map((v) => cleanText(v, KYO_ROLE_MAX));
    if (r.every(Boolean)) roles = r;
  }
  return { title, situation, roles };
}

/** Kayıtlı senaryolar, en yeni başta. */
export function readSaved(store                     = defStore())             {
  try {
    const raw = store?.getItem(KEY_KYO);
    const list          = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) return [];
    return list.map(cleanSaved).filter((x)                => !!x).slice(0, KYO_SAVED_MAX);
  } catch {
    return [];
  }
}

/** Yeni senaryoyu başa ekler (aynı başlık+olay varsa taşınır); en çok 10 kalır. Yeni listeyi döner. */
export function addSaved(card                                                   , store                     = defStore())             {
  const entry = cleanSaved({ title: card.title, situation: card.situation, roles: card.roles ?? null });
  const cur = readSaved(store);
  if (!entry) return cur;
  const next = [entry, ...cur.filter((x) => !(x.title === entry.title && x.situation === entry.situation))].slice(0, KYO_SAVED_MAX);
  try {
    store?.setItem(KEY_KYO, JSON.stringify(next));
  } catch {
    /* dolu / gizli sekme */
  }
  return next;
}
