// Kendi çarkım (Meslek Gibi Oku, Doğaçlama): oyuncunun katalogdan seçtiği roller ve yazdığı özel roller telefonda kalır.
// Hesap/sunucu yok; yalnız localStorage (anahtar taklidim.v1.cark). Okunan veri güvenilmez sayılır: biçim denetlenir, bilinmeyen
// kimlik atılır, adlar temizlenir ve kırpılır, bozuk kayıt boş varsayılana döner. Kyostore ile aynı kalıp.
import { cleanText } from '../engine/kyo.js?v=4ab5863e';
import { CARK_OZEL_AD_MAX, CARK_OZEL_MAX, meslekHavuz } from '../engine/meslek.js?v=4ab5863e';
                                                       
import { MESLEK_KARTLAR } from '../data/meslek.js?v=4ab5863e';
import { MESLEK_USLUPLAR } from '../data/uslup.js?v=4ab5863e';
                                                 

export const KEY_CARK = 'taklidim.v1.cark';

                           
             
             
                  
 
                            
       
                                                             
                   
                   
 

const defStore = ()                       => {
  try {
    return (globalThis                                  ).localStorage ?? null;
  } catch {
    return null;
  }
};

/** Katalog kimlikleri: önce meslekler, sonra üsluplar (ekranın bölüm sırası). */
export const carkMeslekIds = ()           => MESLEK_KARTLAR.map((c) => c.id);
export const carkUslupIds = ()           => MESLEK_USLUPLAR.map((u) => u.id);
export const carkKatalogIds = ()           => meslekHavuz().map((o) => o.id);

/** İlk açılış: tüm katalog seçili, özel rol yok. */
export const carkVarsayilan = ()            => ({ v: 1, secili: carkKatalogIds(), ozel: [] });

/** Ad karşılaştırması: büyük/küçük harf ve baş/son boşluk yok sayılır. */
export const carkAdAnahtar = (ad        )         => ad.trim().toLocaleLowerCase('tr');
/** Katalogdaki meslek ve üslup adları (özel rol bunlardan biriyle aynı olamaz). */
const katalogAdlari = ()              => new Set(meslekHavuz().map((o) => carkAdAnahtar(o.ad)));

/** Bozuk/yabancı kaydı güvenli şekle çevirir. Bozuksa ya da dizi/nesne değilse boş varsayılan. */
export function cleanCark(raw         )            {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return carkVarsayilan();
  const o = raw                           ;
  if (o.v !== 1 || !Array.isArray(o.secili)) return carkVarsayilan();
  const bilinen = new Set(carkKatalogIds());
  const secili = [...new Set(o.secili.map(String).filter((id) => bilinen.has(id)))];
  const ozel             = [];
  const adlar = katalogAdlari();
  const idler = new Set        ();
  if (Array.isArray(o.ozel)) {
    for (const x of o.ozel                                         ) {
      if (ozel.length >= CARK_OZEL_MAX) break;
      const id = typeof x?.id === 'string' && /^o\d{1,6}$/.test(x.id) ? x.id : '';
      const ad = cleanText(x?.ad, CARK_OZEL_AD_MAX);
      if (!id || !ad || idler.has(id) || adlar.has(carkAdAnahtar(ad))) continue;
      idler.add(id);
      adlar.add(carkAdAnahtar(ad));
      ozel.push({ id, ad, secili: x?.secili !== false });
    }
  }
  return { v: 1, secili, ozel };
}

export function readCark(store                     = defStore())            {
  try {
    const raw = store?.getItem(KEY_CARK);
    return raw ? cleanCark(JSON.parse(raw)) : carkVarsayilan();
  } catch {
    return carkVarsayilan();
  }
}

export function writeCark(c           , store                     = defStore())       {
  try {
    store?.setItem(KEY_CARK, JSON.stringify(cleanCark(c)));
  } catch {
    /* dolu / gizli sekme */
  }
}

/** Seçili rol sayısı (katalog + seçili özel). */
export const carkSayi = (c           )         => c.secili.length + c.ozel.filter((x) => x.secili).length;

/** Oyuna giden seçim: seçili katalog kimlikleri ve yalnız seçili özel roller. */
export const carkKendi = (c           )              => ({ secili: c.secili.slice(), ozel: c.ozel.filter((x) => x.secili).map(({ id, ad }) => ({ id, ad })) });

/** Katalog ya da özel rolün seçimini tersine çevirir (yeni seçim döner; kimlik bilinmiyorsa aynısı). */
export function carkToggle(c           , id        )            {
  if (c.ozel.some((x) => x.id === id)) return { ...c, ozel: c.ozel.map((x) => (x.id === id ? { ...x, secili: !x.secili } : x)) };
  if (!carkKatalogIds().includes(id)) return c;
  return { ...c, secili: c.secili.includes(id) ? c.secili.filter((x) => x !== id) : [...c.secili, id] };
}

/** Bir bölümün (meslek ya da üslup) hepsini seçer ya da temizler. */
export function carkBolum(c           , bolum                    , sec         )            {
  const ids = bolum === 'meslek' ? carkMeslekIds() : carkUslupIds();
  const digerleri = c.secili.filter((id) => !ids.includes(id));
  return { ...c, secili: sec ? [...digerleri, ...ids] : digerleri };
}

/** "Varsayılana dön": bütün katalog seçili, özel roller de seçili olarak kalır (silinmez). */
export const carkHepsiniSec = (c           )            => ({ ...c, secili: carkKatalogIds(), ozel: c.ozel.map((x) => ({ ...x, secili: true })) });

                            
               
                                                   
                      
 

/** Özel rol ekler (seçili gelir). Boş, yinelenen (katalog adı dahil), 21. rol eklenmez; ad temizlenip 24 karaktere kırpılır. */
export function carkOzelEkle(c           , ham        )            {
  const ad = cleanText(ham, CARK_OZEL_AD_MAX);
  if (!ad) return { c, hata: 'Rol adı boş olamaz.' };
  if (c.ozel.length >= CARK_OZEL_MAX) return { c, hata: `En çok ${CARK_OZEL_MAX} rol ekleyebilirsin.` };
  const k = carkAdAnahtar(ad);
  if (katalogAdlari().has(k) || c.ozel.some((x) => carkAdAnahtar(x.ad) === k)) return { c, hata: 'Bu rol zaten listede.' };
  const sonNo = c.ozel.reduce((m, x) => Math.max(m, Number(x.id.slice(1))), 0);
  return { c: { ...c, ozel: [...c.ozel, { id: `o${sonNo + 1}`, ad, secili: true }] }, hata: null };
}

                                
               
                                                                                        
             
                                                      
               
 

/** "Ekle" düğmesi ve Enter/Bitti aynı adımı kullanır: başarıda kutu boşalır, başarısızlıkta yazı kalır ve uyarı döner. */
export function carkEkleAdim(c           , ad        )                {
  const r = carkOzelEkle(c, ad);
  return r.hata ? { c: r.c, ad, hata: r.hata } : { c: r.c, ad: '', hata: '' };
}

/** Özel rol kutusunda Enter (telefon klavyesinde Bitti) rolü ekler; yazı derlemesi (IME) sürerken eklemez. */
export const carkEnterEkler = (key        , kind                    , yaziyor = false)          => key === 'Enter' && kind === 'carkad' && !yaziyor;

export const carkOzelSil = (c           , id        )            => ({ ...c, ozel: c.ozel.filter((x) => x.id !== id) });
