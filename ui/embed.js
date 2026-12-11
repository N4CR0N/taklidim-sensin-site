// Meme (deneme): video bağlantısı ayrıştırma ve platform gömme (embed) HTML'i.
// Platform ayrıntıları (adresler, parametreler, öznitelikler) YALNIZ burada; araştırma sonucu değişirse tek yer.
// Kullanıcı bağlantı yapıştırır => güvensiz girdi: `new URL` + tam ana makine eşleşmesi + sıkı kimlik kalıbı.
// iframe `src` ve "Uygulamada izle" adresi ASLA ham dizgiden değil, doğrulanmış platform + kimlikten yeniden üretilir.
                                                                 
import { MEME_ID_RE, MEME_SHORT_TIKTOK_RE, MEME_USER_RE } from '../engine/meme.js?v=f0a1dca0';
import { esc } from './common.js?v=f0a1dca0';

                             
                         
             
                    
                          
                      
                       
                
 

/** Bağlantı sınıflaması: gömülebilir, yalnız uygulamada açılır (kısa TikTok) ya da tanınmadı. */
                                                                                                                                       

const YT_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);
const TT_HOSTS = new Set(['tiktok.com', 'www.tiktok.com', 'm.tiktok.com']);
const TT_SHORT_HOSTS = new Set(['vm.tiktok.com', 'vt.tiktok.com']);
const IG_HOSTS = new Set(['instagram.com', 'www.instagram.com']);
const BARE = /^(?:www\.|m\.)?(?:youtube\.com|youtu\.be|tiktok\.com|instagram\.com|vm\.tiktok\.com|vt\.tiktok\.com)\//i;

function toUrl(raw        )             {
  let s = String(raw ?? '').trim();
  if (!s || s.length > 300 || /\s/.test(s)) return null;
  if (BARE.test(s)) s = `https://${s}`;
  let u     ;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  if (u.username || u.password) return null;
  if (u.port && u.port !== '443' && u.port !== '80') return null;
  return u;
}

/** {platform, id} (+ dikey/yol bilgisi) ya da null. Kısa TikTok bağlantısı için null döner; onun için `classifyLink`. */
export function parseMemeUrl(raw        )                    {
  const r = classifyLink(raw);
  return r.kind === 'embed' ? r.link : null;
}

export function classifyLink(raw        )             {
  const u = toUrl(raw);
  if (!u) return { kind: 'invalid' };
  const host = u.hostname.toLowerCase();
  const path = u.pathname;
  if (YT_HOSTS.has(host)) {
    if (path === '/watch') {
      const id = u.searchParams.get('v') ?? '';
      if (MEME_ID_RE.youtube.test(id)) return { kind: 'embed', link: { platform: 'youtube', id, vertical: false } };
    }
    const m = /^\/shorts\/([^/]+)\/?$/.exec(path);
    if (m && MEME_ID_RE.youtube.test(m[1])) return { kind: 'embed', link: { platform: 'youtube', id: m[1], vertical: true } };
    return { kind: 'invalid' };
  }
  if (host === 'youtu.be') {
    const m = /^\/([^/]+)\/?$/.exec(path);
    if (m && MEME_ID_RE.youtube.test(m[1])) return { kind: 'embed', link: { platform: 'youtube', id: m[1], vertical: false } };
    return { kind: 'invalid' };
  }
  if (TT_HOSTS.has(host)) {
    const m = /^\/@([^/]+)\/video\/([^/]+)\/?$/.exec(path);
    if (m && MEME_USER_RE.test(m[1]) && MEME_ID_RE.tiktok.test(m[2])) return { kind: 'embed', link: { platform: 'tiktok', id: m[2], vertical: true, user: m[1] } };
    return { kind: 'invalid' };
  }
  if (TT_SHORT_HOSTS.has(host)) {
    const m = /^\/([A-Za-z0-9]{5,20})\/?$/.exec(path);
    if (m) return { kind: 'open', platform: 'tiktok', url: `https://${host}/${m[1]}/` };
    return { kind: 'invalid' };
  }
  if (IG_HOSTS.has(host)) {
    const m = /^\/(?:[A-Za-z0-9._]{1,30}\/)?(reel|p)\/([^/]+)\/?$/.exec(path);
    if (m && MEME_ID_RE.instagram.test(m[2])) return { kind: 'embed', link: { platform: 'instagram', id: m[2], vertical: m[1] === 'reel', path: m[1]                 } };
    return { kind: 'invalid' };
  }
  return { kind: 'invalid' };
}

/** Yapıştırılan bağlantıdan oyun öğesi; tanınmazsa null. Standart bağlantı (`url`) kimlikten üretilir. */
export function itemFromLink(raw        , tarif        )                  {
  const r = classifyLink(raw);
  if (r.kind === 'invalid') return null;
  const base = { id: 'own', tarif, custom: true, title: 'Kendi bağlantın' };
  if (r.kind === 'open') return { ...base, platform: 'tiktok', videoId: '', url: r.url, vertical: true };
  const l = r.link;
  const item           = { ...base, platform: l.platform, videoId: l.id, url: '', vertical: l.vertical };
  if (l.path) item.path = l.path;
  if (l.user) item.user = l.user;
  item.url = watchUrl(item) ?? '';
  return item.url ? item : null;
}

const valid = (platform                    , id        )          => (platform === 'youtube' || platform === 'tiktok' || platform === 'instagram') && MEME_ID_RE[platform].test(id);

/** Çalışma anındaki site kökeni (uygulamada https://localhost); http(s) değilse (test, file:) parametre eklenmez. */
function originParam()         {
  const o = (globalThis                                      ).location?.origin;
  return typeof o === 'string' && /^https?:\/\//.test(o) ? `&origin=${encodeURIComponent(o)}` : '';
}

/** Başlangıç saniyesi: yalnız pozitif tamsayı (kayıt bozuksa yok sayılır). */
function startParam(s                    , key        )         {
  return typeof s === 'number' && Number.isInteger(s) && s > 0 && s <= 36000 ? `${key}${s}` : '';
}

/** iframe `src`: yalnız doğrulanmış platform + kimlikten. Gömülemezse (kısa TikTok, Instagram: resmî iframe yolu yok, bozuk kayıt) null. */
export function embedSrc(item                                                                   )                {
  if (!valid(item.platform, item.videoId)) return null;
  const id = encodeURIComponent(item.videoId);
  switch (item.platform) {
    case 'youtube':
      return `https://www.youtube.com/embed/${id}?playsinline=1&rel=0${startParam(item.start, '&start=')}${startParam(item.end, '&end=')}${originParam()}`;
    case 'tiktok':
      return `https://www.tiktok.com/player/v1/${id}?autoplay=0&music_info=0&description=0&rel=0`;
    default:
      return null;
  }
}

/** "Uygulamada izle" adresi: kimlikten yeniden üretilir; üretilemezse null (bağlantı gösterilmez). */
export function watchUrl(item                                                                                         )                {
  if (item.videoId === '') return item.platform === 'tiktok' && MEME_SHORT_TIKTOK_RE.test(item.url) ? item.url : null;
  if (!valid(item.platform, item.videoId)) return null;
  const id = encodeURIComponent(item.videoId);
  switch (item.platform) {
    case 'youtube':
      return item.vertical ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}${startParam(item.start, '&t=')}`;
    case 'tiktok':
      return item.user && MEME_USER_RE.test(item.user) ? `https://www.tiktok.com/@${item.user}/video/${id}` : `https://www.tiktok.com/embed/v2/${id}`;
    case 'instagram':
      return `https://www.instagram.com/${item.path === 'p' ? 'p' : 'reel'}/${id}/`;
    default:
      return null;
  }
}

export const PLATFORM_LABEL                               = { youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram' };

/**
 * Gömülü oynatıcı. Dikey (Shorts/TikTok/Reels) 9:16, yatay 16:9. Gömülemezse boş dizi.
 * Kırık/yüklenmeyen iframe JS ile güvenilir yakalanamaz; bu yüzden "Uygulamada izle" düğmesi ayrıca, her zaman görünür.
 */
export function embedHtml(item          )         {
  const src = embedSrc(item);
  if (!src || !item.platform) return '';
  return `<div class="meme-frame ${item.vertical ? 'tall' : 'wide'}"><iframe src="${esc(src)}" title="${esc(`${PLATFORM_LABEL[item.platform]} videosu: ${item.title}`)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" loading="lazy"></iframe></div>`;
}

/** "Uygulamada izle" bağlantısı: düz <a> (data-act yok; render iframe'i yeniden yüklemesin). Adres üretilemezse boş. */
export function watchLinkHtml(item          , cls = 'btn outline')         {
  const url = watchUrl(item);
  if (!url) return '';
  const label = item.platform === 'instagram' ? "Instagram'da aç" : 'Uygulamada izle';
  return `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}

/**
 * Arka plana geçişte gömülü oynatıcıları durdur (YouTube kuralı: arka planda oynatma yok; Google Play arka plan sesi reddi).
 * Gizlenince her iframe'in adresi saklanıp `about:blank` yapılır; öne gelince geri konur (otomatik oynatma yok, oyuncu yeniden başlatır).
 */
export function holdEmbeds(frames                                                                        , hidden         )       {
  for (const f of frames) {
    if (hidden) {
      if (!f.dataset.held && f.src && f.src !== 'about:blank') {
        f.dataset.held = f.src;
        f.src = 'about:blank';
      }
    } else if (f.dataset.held) {
      f.src = f.dataset.held;
      delete f.dataset.held;
    }
  }
}
