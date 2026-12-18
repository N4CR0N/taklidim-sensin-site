// Kayıt dosyası işleri: Android'de Filesystem (önbellek), Share ve yerel GaleriKaydet eklentileri; sitede (Capacitor yok)
// indir / navigator.share yedeği. Eklentiler `registerPlugin` ile adıyla çağrılır: sitede import edilecek paket yoktur,
// çağrılar `isNative` kontrolüyle atlanır. Hiçbir şey ağa gönderilmez.
import { registerPlugin } from '@capacitor/core';
import { isNative } from '../ui/platform.js?v=a854c24b';
import { dilimle, KAYIT_ON_EK } from './saf.js?v=a854c24b';

                          
                                                                                                                 
                                                                                  
                                                                    
                                                                                                     
 
                           
                                                                                        
 
                           
                                                                                 
 

const Filesystem = registerPlugin                ('Filesystem');
const Share = registerPlugin                 ('Share');
const Galeri = registerPlugin                 ('GaleriKaydet');
const CACHE = 'CACHE';

/** Şu an önbellekte yazılı kayıt dosyası (en çok bir tane). */
let yazili                                     = null;

/** Blob'u önbelleğe yazar (3'ün katı dilimlerle; bellek patlamasın). Aynı dosya zaten yazılıysa yeniden yazmaz. */
async function onbellegeYaz(blob      , ad        )                  {
  if (yazili && yazili.ad === ad) return yazili.uri;
  const baytlar = new Uint8Array(await blob.arrayBuffer());
  const yol = `${KAYIT_ON_EK}${ad}`;
  const parcalar = dilimle(baytlar);
  const r = await Filesystem.writeFile({ path: yol, data: parcalar[0] , directory: CACHE });
  yazili = { ad, uri: r.uri };
  try {
    for (let i = 1; i < parcalar.length; i++) await Filesystem.appendFile({ path: yol, data: parcalar[i] , directory: CACHE });
  } catch (e) {
    await onbellekSil();
    throw e;
  }
  return r.uri;
}

/** Yazılı önbellek dosyasını siler (yoksa sessizce geçer). */
export async function onbellekSil()                {
  const y = yazili;
  yazili = null;
  if (!y || !isNative) return;
  try {
    await Filesystem.deleteFile({ path: `${KAYIT_ON_EK}${y.ad}`, directory: CACHE });
  } catch {
    /* zaten yok */
  }
}

/** Açılışta: önceki oturumdan kalmış kayıt dosyalarını siler (uygulama kayıt varken kapatıldıysa). */
export async function eskiKayitlariSil()                {
  if (!isNative) return;
  try {
    const l = await Filesystem.readdir({ path: '', directory: CACHE });
    for (const f of l.files) {
      const ad = typeof f === 'string' ? f : f.name;
      if (ad.startsWith(KAYIT_ON_EK)) await Filesystem.deleteFile({ path: ad, directory: CACHE }).catch(() => {});
    }
  } catch {
    /* önbellek okunamadı: sonraki açılışta yeniden denenir */
  }
}

/** Sitede (Capacitor yok) Paylaş yalnız tarayıcı dosya paylaşımını destekliyorsa görünür; Android'de her zaman. */
export function paylasilabilir(blob             , ad        )          {
  if (isNative) return true;
  try {
    if (!blob || typeof navigator === 'undefined' || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
    return navigator.canShare({ files: [new File([blob], ad, { type: blob.type })] });
  } catch {
    return false;
  }
}

/** Android: önbellek dosyası + Share eklentisi. Site: navigator.share({files}). İptal edilen paylaşım hata sayılmaz. */
export async function paylas(blob      , ad        )                             {
  try {
    if (isNative) {
      const uri = await onbellegeYaz(blob, ad);
      await Share.share({ files: [uri], dialogTitle: 'Taklidim Sensin' });
    } else {
      await navigator.share({ files: [new File([blob], ad, { type: blob.type })] });
    }
    return 'tamam';
  } catch (e) {
    const m = `${(e                     )?.name ?? ''} ${(e         )?.message ?? ''}`;
    if (/abort|cancel/i.test(m)) return 'iptal'; // kullanıcı paylaşım penceresini kapattı
    throw e;
  }
}

/** Android: GaleriKaydet (MediaStore, Movies/TaklidimSensin). Site: <a download> ile indirir. */
export async function galeriyeKaydet(blob      , ad        , mime        )                {
  if (isNative) {
    const uri = await onbellegeYaz(blob, ad);
    await Galeri.kaydet({ uri, mime, ad });
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = ad;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
