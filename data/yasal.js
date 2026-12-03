// Telif ve kaldırma talebi (kullanıcı 30 Kasım: hak sahipleri için itiraz yolu).
// Videolar YouTube'un resmî gömülü oynatıcısıyla oynar; uygulama video indirmez, saklamaz.
// Bu dosya: iletişim adresi, sayfa metni, mailto üretimi ve uzak kara liste (`kaldirilan.json`) okuma/önbellek.
                                                     

/** Kaldırma taleplerinin gideceği e-posta adresi. Boşsa düğme pasiftir ("adres yakında eklenecek"). Sahibi adresi verince buraya yazılır. */
export const KALDIRMA_EPOSTA = '';

export const YASAL_BASLIK = 'Telif ve kaldırma talebi';
/** Sayfa metni: kısa paragraflar (düz metin; çizimde kaçışlanır). */
export const YASAL_METIN           = [
  'Videolar YouTube’un resmî gömülü oynatıcısıyla, YouTube’dan oynar. Uygulama video indirmez ve saklamaz. Yalnız sahibinin gömmeye izin verdiği videolar kullanılır.',
  'Hak sahibi, bir kartın kaldırılmasını şu bilgilerle isteyebilir: video bağlantısı, hak sahipliği açıklaması ve iletişim bilgisi.',
  'İstekler en geç 48 saat içinde işleme alınır.',
  'Sahibi YouTube’da gömmeyi kapatırsa video uygulamada kendiliğinden oynamaz.',
];
export const YASAL_ADRES_YOK = 'İletişim adresi yakında eklenecek';

const enc = encodeURIComponent;

/**
 * `mailto:` bağlantısı. Adres boşsa null. Genel talepte konu "Kaldırma talebi"; karttan ise "Kaldırma talebi: <kart id>".
 * Gövde: kart id ve videoId şablonu + istenen bilgiler (video bağlantısı, gerekçe, hak sahipliği, iletişim, iyi niyet beyanı).
 */
export function removalMailto(card                                    , to         = KALDIRMA_EPOSTA)                {
  if (!to) return null;
  const id = card?.id ?? '';
  const vid = card?.videoId ?? '';
  const subject = id ? `Kaldırma talebi: ${id}` : 'Kaldırma talebi';
  const body = [`Kart kimliği: ${id}`, `Video kimliği (videoId): ${vid}`, 'Video bağlantısı:', 'Talep gerekçesi (telif / kişilik hakkı / kişisel veri):', 'Hak sahipliği açıklaması:', 'İletişim (ad, soyad, e-posta):', 'Beyan: Bu talepteki bilgilerin doğru olduğunu ve hak sahibi ya da yetkili temsilcisi olduğumu beyan ederim.'].join('\n');
  return `mailto:${to}?subject=${enc(subject)}&body=${enc(body)}`;
}

// ---------- uzak kara liste ----------

/** Yayındaki sitenin kara liste dosyası (Android'de uygulama içi kopya eskir; oradan değil siteden okunur). */
export const KALDIRILAN_SITE = 'https://n4cr0n.github.io/taklidim-sensin-site/';
export const KALDIRILAN_DOSYA = 'kaldirilan.json';
export const KALDIRILAN_ANAHTAR = 'taklidim.kaldirilan';
export const KALDIRILAN_ZAMAN_ASIMI_MS = 4000;

export const NO_REMOVED              = { ids: [], videoIds: [] };

/** Dışarıdan gelen (dosya ya da önbellek) listeyi temizler: yalnız kısa metinler, en çok 500 kayıt. Bozuksa boş liste. */
export function cleanRemoved(raw         )              {
  const pick = (v         )           =>
    Array.isArray(v)
      ? [...new Set(v.filter((x)              => typeof x === 'string' && x.length > 0 && x.length <= 60).map((x) => x.trim()))].slice(0, 500)
      : [];
  const r = raw && typeof raw === 'object' ? (raw                           ) : {};
  return { ids: pick(r.ids), videoIds: pick(r.videoIds) };
}

/**
 * Dosyanın adresi. Web (siteyle aynı kökten yayınlanır): göreli. Android (Capacitor, https://localhost):
 * uygulama içi kopya eskir, bu yüzden site adresi. `site` boşsa sabit adres.
 */
export function removedUrl(loc                                           , site         )         {
  const abs = (site || KALDIRILAN_SITE).replace(/\/?$/, '/') + KALDIRILAN_DOSYA;
  if (!loc || !loc.protocol) return abs;
  const capacitor = loc.protocol === 'https:' && loc.hostname === 'localhost';
  const file = loc.protocol === 'file:' || loc.protocol === 'capacitor:' || loc.protocol === 'ionic:';
  return capacitor || file ? abs : KALDIRILAN_DOSYA;
}

                                                  

/** Önbellekteki son liste; yoksa/bozuksa boş. */
export function readRemovedCache(store                          )              {
  try {
    const raw = store?.getItem(KALDIRILAN_ANAHTAR);
    return raw ? cleanRemoved(JSON.parse(raw)) : NO_REMOVED;
  } catch {
    return NO_REMOVED;
  }
}

/**
 * Listeyi okur (en çok 4 sn), başarılıysa önbelleğe yazar. Sessizce başarısız olur: null döner, önbellek aynen kalır.
 * Açılışı bekletmez: çağıran `await` etmeden başlatır.
 */
export async function fetchRemoved(
  url        ,
  fetchFn                                                                                                                        ,
  store                          ,
  timeoutMs = KALDIRILAN_ZAMAN_ASIMI_MS,
)                              {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  let timer                                           ;
  try {
    const res = await Promise.race([
      fetchFn(url, { signal: ctl?.signal, cache: 'no-store' }),
      new Promise       ((_, rej) => {
        timer = setTimeout(() => {
          ctl?.abort();
          rej(new Error('zaman aşımı'));
        }, timeoutMs);
      }),
    ]);
    if (!res.ok) return null;
    const list = cleanRemoved(await res.json());
    try {
      store?.setItem(KALDIRILAN_ANAHTAR, JSON.stringify(list));
    } catch {
      // depolama yoksa önbellek yazılmaz; liste bu oturumda yine kullanılır
    }
    return list;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
