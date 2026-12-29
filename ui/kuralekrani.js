// Mod ilk açılışında kısa "Nasıl oynanır" ekranı. Saf mantık + HTML; depolama ve görünüm adı dışarıdan gelir (test edilebilir).
import { boldLine, esc, inkOn, primary, screen } from './common.js?v=ada3a6b2';
import { KILAVUZLAR, KURALLAR, ONLINE_KILAVUZLAR,                                                            } from '../data/kurallar.js?v=ada3a6b2';
import { upcoming } from '../engine/team.js?v=ada3a6b2';
import { toneActorId } from '../engine/tone.js?v=ada3a6b2';
                                                  

/** Yeni önek: eski yazılı kuralı (ts-kural-*) görmüş telefon da resimli kılavuzu bir kez görür. */
export const KURAL_ANAHTAR_ONEK = 'ts-kilavuz-';

/** Yalnız getItem/setItem gerekir (localStorage ya da test taklidi). */
                            
                                    
                                      
 

/** Modun kurulumuna giren ilk ekran: kural ekranı ilk kez burada çıkar. */
const GIRIS_EKRANI                           = {
  teamPlayers: 'team',
  soloPlayers: 'solo',
  quickSetup: 'quick',
  toneSetup: 'tone',
  memeSetup: 'meme',
  emojiSetup: 'emoji',
  sesSetup: 'ses',
  acilSetup: 'acil',
  meslekSetup: 'meslek',
  mimikSetup: 'mimik',
  tiyatroSetup: 'tiyatro',
  akimSetup: 'akim',
};

/** "Kurallar" bağlantısı olan kurulum ekranları: girişler + Sürpriz kurulumu (Acil Durum'un parçası). */
const BAGLANTI_EKRANI                           = { ...GIRIS_EKRANI, surprizSetup: 'acil' };

/** Online kılavuz ayrı anahtardadır: tek telefonda görmüş olan, kendi telefonuyla oynarken de bir kez görür. */
export const kuralAnahtari = (mod          , online = false)         => `${KURAL_ANAHTAR_ONEK}${online ? 'online-' : ''}${mod}`;

/** Yazamayan depoda (dolu, gizli sekme) görülenler oturum boyunca burada durur; yoksa "Anladım" aynı ekrana döner. */
const oturum = new WeakMap                        ();

export function kuralGorulduMu(depo           , mod          , online = false)          {
  const k = kuralAnahtari(mod, online);
  if (oturum.get(depo)?.has(k)) return true;
  try {
    return depo.getItem(k) === '1';
  } catch {
    return true; // depo okunamıyorsa her açılışta ekran çıkıp oyunu bekletmesin
  }
}

export function kuralGorulduYaz(depo                  , mod          , online = false)       {
  if (!depo) return;
  const k = kuralAnahtari(mod, online);
  try {
    depo.setItem(k, '1');
  } catch {
    // Uygulama yeniden açılınca kılavuz yine çıkar; bu oturumda çıkmaz.
    oturum.set(depo, (oturum.get(depo) ?? new Set()).add(k));
  }
}

/** Bu görünüm bir modun giriş ekranıysa ve kural henüz görülmediyse modu verir. Online odada ve devam eden oyunda (görünüm 'game') yok. */
export function kuralGerekli(depo                  , view        , online         )                  {
  if (online || !depo) return null; // depo yoksa ekran gösterilmez, oyun aksamaz
  const mod = GIRIS_EKRANI[view];
  return mod && !kuralGorulduMu(depo, mod) ? mod : null;
}

/** `localStorage`'a güvenli erişim: erişim SecurityError fırlatabilir (çerez/depo engelli); fırlatırsa ya da yoksa null. */
export function guvenliDepo(kok                                        = globalThis)                   {
  try {
    return kok.localStorage ?? null;
  } catch {
    return null;
  }
}

export const kuralModuOf = (view        )                  => BAGLANTI_EKRANI[view] ?? null;

/** Madde listesi (HTML): hem kural ekranında hem menüdeki sayfada aynı işaretleme. */
export const kuralMaddeleri = (mod          )         => `<ol class="steps">${KURALLAR[mod].maddeler.map((m) => `<li>${boldLine(m)}</li>`).join('')}</ol>`;

// ---------- Çizimler: satır içi SVG, dış dosya ve `id` yok (aynı sayfada 36 tanesi yan yana durabilir) ----------
// Dil her resimde aynı: mercan = sırası gelen (sen) ve takımı, turkuaz/sarı/mor = ötekiler, koyu çerçeve = telefon, sarı ışık = sahne.
// Parçalar CSS sınıfı istemez; ölçü birimi 120x84'lük resim alanıdır, `x, y` parçanın ortası (kişide ayak ucu).

const MERCAN = '#FF5A5F';
const TURKUAZ = '#17B8A6';
const SARI = '#FFC93C';
const MOR = '#7B4BC9';
const KOYU = '#23123F';
const LILA = '#EADFF8';
const CIZGI = '#3B1F6E';

                                                               
                              
              
                                       
             
                                                                                             
              
 

const yuzCizgisi = (agiz      , renk        )         => {
  const c = inkOn(renk) ? KOYU : '#fff';
  const kas = agiz === 'kizgin' ? `<path d="M-5.6-4.6l4 1.8M5.6-4.6l-4 1.8" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>` : '';
  const a = {
    gul: `<path d="M-4 2a4.2 4 0 0 0 8 0" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/>`,
    acik: `<ellipse cy="3.6" rx="3" ry="3.5" fill="${c}"/>`,
    duz: `<path d="M-3 3.6h6" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/>`,
    uzgun: `<path d="M-3.8 5.4a4 3.6 0 0 1 7.6 0" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/>`,
    kizgin: `<path d="M-3.8 5.4a4 3.6 0 0 1 7.6 0" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/>`,
  }[agiz];
  return `<circle cx="-3.4" cy="-1.6" r="1.4" fill="${c}"/><circle cx="3.4" cy="-1.6" r="1.4" fill="${c}"/>${kas}${a}`;
};

export const cizim = {
  yazi: (x        , y        , s        , boy = 12, renk = KOYU)         =>
    `<text x="${x}" y="${y}" font-size="${boy}" font-weight="800" text-anchor="middle" fill="${renk}">${esc(s)}</text>`,
  /** Yalnız yüz (ton, emoji, düşünülen kişi). */
  yuz: (x        , y        , r        , renk        , agiz       = 'gul')         =>
    `<g transform="translate(${x} ${y}) scale(${r / 9.5})"><circle r="9.5" fill="${renk}"/>${yuzCizgisi(agiz, renk)}</g>`,
  /** Omuzdan yukarısı: bekleyen, okuyan, puanlayan. */
  kisi: (x        , y        , renk        , { agiz = 'gul', b = 1, ek = '' }              = {})         =>
    `<g transform="translate(${x} ${y}) scale(${b})"><path d="M-14 0v-5a14 12.5 0 0 1 28 0v5z" fill="${renk}" stroke="#fff" stroke-width="1.5"/><g transform="translate(0 -28)"><circle r="10.5" fill="${renk}" stroke="#fff" stroke-width="1.5"/>${yuzCizgisi(agiz, renk)}</g>${ek}</g>`,
  /** Boydan kişi: sahnedeki. Kollar yukarıda, oynuyor. */
  oyuncu: (x        , y        , renk        , { agiz = 'acik', b = 1, ek = '' }              = {})         =>
    `<g transform="translate(${x} ${y}) scale(${b})"><path d="M-7-32l-11-9M7-32l9 6 5-10M-4-16l-5 15M4-16l6 15" fill="none" stroke="${renk}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="-8.5" y="-36" width="17" height="23" rx="7" fill="${renk}"/><g transform="translate(0 -46)"><circle r="10" fill="${renk}" stroke="#fff" stroke-width="1.2"/>${yuzCizgisi(agiz, renk)}</g>${ek}</g>`,
  /** Sahne ışığı; önce bu, üstüne `oyuncu` çizilir. */
  isik: (x        , y        , en = 24)         =>
    `<path d="M${x - 7} 0h14L${x + en} ${y}h${-2 * en}z" fill="#FFF1BF"/><ellipse cx="${x}" cy="${y}" rx="${en}" ry="4" fill="${SARI}"/>`,
  telefon: (x        , y        , en = 22, boy = 36, ic = '')         =>
    `<g transform="translate(${x} ${y})"><rect x="${-en / 2}" y="${-boy / 2}" width="${en}" height="${boy}" rx="4.5" fill="${KOYU}" stroke="#fff" stroke-width="1.5"/><rect x="${-en / 2 + 2.5}" y="${-boy / 2 + 2.5}" width="${en - 5}" height="${boy - 5}" rx="2.5" fill="#fff"/>${ic}</g>`,
  /** Üstünde sayı yazan telefon: gizli puan. */
  puanTelefonu: (x        , y        , puan        )         => cizim.telefon(x, y, 23, 34, cizim.yazi(0, 5.5, String(puan), 16, '#B32A2F')),
  satirlar: (x        , y        , en        , n        , ara = 7, renk = '#B9A8D6')         =>
    Array.from({ length: n }, (_, i) => `<path d="M${x} ${y + i * ara}h${i === n - 1 && n > 1 ? en * 0.6 : en}" stroke="${renk}" stroke-width="3" stroke-linecap="round"/>`).join(''),
  /** Konuşma balonu: sol üst köşe, en, boy; `uc` = kuyruğun gösterdiği nokta. */
  balon: (x        , y        , en        , boy        , uc                  , ic = '', renk = LILA)         => {
    const kx = Math.min(x + en - 9, Math.max(x + 9, uc[0]));
    const alt = uc[1] > y + boy;
    const yan = uc[1] >= y && !alt;
    const kuyruk = yan
      ? `M${uc[0] < x ? x + 2 : x + en - 2} ${y + boy / 2 - 5}L${uc[0]} ${uc[1]}L${uc[0] < x ? x + 2 : x + en - 2} ${y + boy / 2 + 5}z`
      : `M${kx - 5} ${alt ? y + boy - 1 : y + 1}L${uc[0]} ${uc[1]}L${kx + 5} ${alt ? y + boy - 1 : y + 1}z`;
    return `<path d="${kuyruk}" fill="${renk}"/><rect x="${x}" y="${y}" width="${en}" height="${boy}" rx="7" fill="${renk}"/>${ic}`;
  },
  /** Düşünce balonu: içinde taklit edilen ya da soru işareti. `uc` = düşünenin başı. */
  dusunce: (x        , y        , r        , uc                  , ic        )         => {
    const [dx, dy] = [uc[0] - x, uc[1] - y];
    const u = Math.hypot(dx, dy);
    const nokta = (d        , k        )         => `<circle cx="${(x + (dx / u) * d).toFixed(1)}" cy="${(y + (dy / u) * d).toFixed(1)}" r="${k}" fill="${LILA}"/>`;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${LILA}"/>${nokta(r + 4, 3)}${nokta(r + 9.5, 1.9)}${ic}`;
  },
  cark: (x        , y        , r        )         => {
    const dilim = [MERCAN, SARI, TURKUAZ, MOR, SARI, TURKUAZ].map((c, i) => {
      const [a, b] = [i, i + 1].map((k) => ((k * 60 - 90) * Math.PI) / 180);
      return `<path d="M0 0L${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}A${r} ${r} 0 0 1 ${(r * Math.cos(b)).toFixed(1)} ${(r * Math.sin(b)).toFixed(1)}z" fill="${c}" stroke="#fff"/>`;
    });
    return `<g transform="translate(${x} ${y})">${dilim.join('')}<circle r="${r / 4}" fill="#fff"/><path d="M-4 ${-r - 4}h8L0 ${-r + 4}z" fill="${KOYU}"/></g>`;
  },
  /** Süre halkası: içinde saniye. */
  halka: (x        , y        , r        , metin        )         => {
    const c = 2 * Math.PI * r;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${LILA}" stroke-width="4.5"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${MERCAN}" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${(c * 0.7).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${x} ${y})"/>${cizim.yazi(x, y + r * 0.36, metin, r * (metin.length > 2 ? 0.78 : 1.02))}`;
  },
  /** Yaptı (tamam) / Yapamadı düğmesi. */
  karar: (x        , y        , tamam         , b = 1)         =>
    `<g transform="translate(${x} ${y}) scale(${b})"><rect x="-10" y="-9" width="20" height="18" rx="5" fill="${tamam ? '#0E7A6D' : '#D63A3F'}"/><path d="${tamam ? 'M-5 0l3.6 4L5-4' : 'M-4-4l8 8M4-4l-8 8'}" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  /** Ses dalgası; `yon` 1 sağa, -1 sola. */
  dalga: (x        , y        , yon         = 1, renk = CIZGI)         =>
    `<path transform="translate(${x} ${y}) scale(${yon} 1)" d="M0-4a6 6 0 0 1 0 8M5-8a12 12 0 0 1 0 16M10-12a18 18 0 0 1 0 24" fill="none" stroke="${renk}" stroke-width="2.6" stroke-linecap="round"/>`,
  /** Telefonun elden ele geçişi. */
  gecis: (x1        , y1        , x2        , y2        , tepe = 14)         => {
    const [cx, cy] = [(x1 + x2) / 2, Math.min(y1, y2) - tepe];
    const a = (Math.atan2(y2 - cy, x2 - cx) * 180) / Math.PI;
    return `<path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${CIZGI}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="4 4.5"/><path transform="translate(${x2} ${y2}) rotate(${a.toFixed(0)})" d="M-6-5.5L3 0l-9 5.5z" fill="${CIZGI}"/>`;
  },
  kupa: (x        , y        , b = 1)         =>
    `<g transform="translate(${x} ${y}) scale(${b})"><path d="M-7-6h-4c0 6 2 8 5 8M7-6h4c0 6-2 8-5 8" fill="none" stroke="#C98F00" stroke-width="2"/><path d="M-7-9H7v6a7 7 0 0 1-14 0zM-1.6 3h3.2v4h-3.2zM-5.5 7h11v3h-11z" fill="${SARI}" stroke="#C98F00" stroke-width="1"/></g>`,
};

const C = cizim;
const asci = '<path d="M-8-36v-7a5.5 5.5 0 0 1 1-10 7.5 7.5 0 0 1 14 0 5.5 5.5 0 0 1 1 10v7z" fill="#fff" stroke="#3B1F6E" stroke-width="1.8"/>'; // aşçı şapkası, `kisi` başına göre
const oynat = (x        , y        , b = 1)         => `<path transform="translate(${x} ${y}) scale(${b})" d="M-5-7L8 0-5 7z" fill="${MERCAN}"/>`;
const mikrofon = `<rect x="-4" y="-11" width="8" height="14" rx="4" fill="${MERCAN}"/><path d="M-7.5-2a7.5 7.5 0 0 0 15 0M0 5.5V10M-4 10h8" fill="none" stroke="${KOYU}" stroke-width="2" stroke-linecap="round"/>`;
const kedi = `<path d="M-9-10l5 4h8l5-4v11a9 8 0 0 1-18 0z" fill="${SARI}"/><circle cx="-3.6" cy="0" r="1.3" fill="${KOYU}"/><circle cx="3.6" cy="0" r="1.3" fill="${KOYU}"/><path d="M-2.6 4.4a2.6 2 0 0 0 2.6-1 2.6 2 0 0 0 2.6 1" fill="none" stroke="${KOYU}" stroke-width="1.3" stroke-linecap="round"/>`;
const nota = `<path d="M-3 6V-6l8-2V4" fill="none" stroke="${KOYU}" stroke-width="2"/><circle cx="-5" cy="6" r="2.8" fill="${KOYU}"/><circle cx="3" cy="4" r="2.8" fill="${KOYU}"/>`;
const tac = `<path d="M-9 5V-5l5 4 4-7 4 7 5-4V5z" fill="${SARI}" stroke="#C98F00" stroke-width="1"/>`;
const biyik = `<path d="M0-1c-3-4-8-2-10 3 4 1 8 1 10-1 2 2 6 2 10 1-2-5-7-7-10-3z" fill="${KOYU}"/>`;
const kasket = `<path d="M-9 3a9 9 0 0 1 17-2l5 2.500v2H-9z" fill="${TURKUAZ}"/>`;
const bekle = [-5, 0, 5].map((x) => `<circle cx="${x}" cy="0" r="1.7" fill="#9A89B8"/>`).join('');
/** Kişi satırları: küçük baş + çizgi ya da puan. */
const kisiSatirlari = (satir                    , y0        , ara        )         =>
  satir.map(([renk, s], i) => `<circle cx="-9" cy="${y0 + i * ara}" r="5" fill="${renk}"/>${s ? C.yazi(6, y0 + i * ara + 4.6, s, 13) : C.satirlar(0, y0 + i * ara, 14, 1)}`).join('');
/** Bir telefon sırayla dolaşır: ilk kişi puan verir, sonrakine geçer. */
const dolasan = (renkler                          )         =>
  `${renkler.map((r, i) => C.kisi(18 + i * 42, 82, r, { b: 0.95, agiz: i ? 'duz' : 'gul' })).join('')}${C.puanTelefonu(20, 28, 8)}${C.gecis(36, 26, 58, 38, 10)}${C.gecis(66, 38, 98, 38, 16)}`;
const herkesinki = (renkler          , puan          )         =>
  renkler.map((r, i) => C.kisi(18 + i * 42, 82, r, { b: 0.95 }) + C.puanTelefonu(20 + i * 42, 26 + (i % 2) * 2, puan[i])).join('');
const kare = (x        , y        , renk        , ic        )         => `<g transform="translate(${x} ${y})"><rect x="-11" y="-11" width="22" height="22" rx="6" fill="${renk}"/>${ic}</g>`;

const CIZIMLER                                 = {
  // Takımlı, Tek Tek
  kartOku: () => C.isik(92, 78) + C.oyuncu(92, 78, MERCAN, { agiz: 'gul' }) + C.balon(4, 4, 58, 23, [30, 36], C.satirlar(12, 12, 42, 2, 7, CIZGI)) + C.kisi(26, 82, MERCAN, { agiz: 'acik' }) + C.telefon(50, 62, 20, 32, C.satirlar(-5, -7, 10, 3, 6)),
  kartOkuTek: () => C.isik(92, 78) + C.oyuncu(92, 78, MERCAN, { agiz: 'gul' }) + C.balon(4, 4, 58, 23, [30, 36], C.satirlar(12, 12, 42, 2, 7, CIZGI)) + C.kisi(26, 82, SARI, { agiz: 'acik' }) + C.telefon(50, 62, 20, 32, C.satirlar(-5, -7, 10, 3, 6)),
  carkSahne: () => C.telefon(20, 46, 36, 60, C.cark(0, 2, 13)) + C.isik(67, 78) + C.oyuncu(67, 78, MERCAN) + C.dusunce(104, 18, 14, [80, 32], C.yuz(104, 18, 9, MOR)),
  rakipPuan: () => C.kisi(20, 82, TURKUAZ) + C.puanTelefonu(47, 60, 8) + C.gecis(52, 38, 80, 40, 14) + C.kisi(92, 82, TURKUAZ, { agiz: 'duz' }) + C.dusunce(20, 18, 14, [24, 46], C.yuz(20, 18, 9, MOR)) + C.yazi(42, 24, '?', 18, CIZGI),
  dolasanPuan: () => dolasan([TURKUAZ, SARI, MOR]),
  // Hızlı Rol
  ikiRol: () => C.kisi(18, 82, MERCAN) + C.kisi(102, 82, TURKUAZ) + C.telefon(60, 43, 40, 66, C.satirlar(-12, -20, 24, 2, 7) + kisiSatirlari([[MERCAN, ''], [TURKUAZ, '']], 2, 15)),
  tarzDegis: () => C.oyuncu(34, 80, MERCAN) + C.oyuncu(86, 80, TURKUAZ) + C.dusunce(12, 14, 12, [26, 28], C.yuz(12, 14, 8, TURKUAZ)) + C.dusunce(108, 14, 12, [94, 28], C.yuz(108, 14, 8, MERCAN)) + C.halka(60, 15, 11, '30'),
  karsilikliPuan: () => C.kisi(18, 82, MERCAN) + C.kisi(102, 82, TURKUAZ) + C.puanTelefonu(60, 60, 8) + C.gecis(74, 48, 88, 40, 6) + C.gecis(46, 48, 32, 40, 6) + C.halka(60, 19, 13, '5'),
  // Tek Cümle
  tonKarti: () => C.kisi(18, 82, MERCAN) + C.telefon(77, 42, 80, 72, C.balon(-32, -28, 64, 19, [-24, -2], C.satirlar(-24, -18.5, 48, 1, 7, CIZGI)) + [['gul', SARI], ['kizgin', MERCAN], ['uzgun', '#8FE0D5'], ['acik', '#B79BE6'], ['duz', '#FFB3B5']].map(([a, r], i) => C.yuz(-28 + i * 14, 14, 6.5, r, a        )).join('')),
  tonlar: () => C.isik(26, 78, 22) + C.oyuncu(26, 78, MERCAN) + ([['gul', SARI, '#FFF1BF'], ['kizgin', MERCAN, '#FFE1E2'], ['uzgun', TURKUAZ, '#D9F5F1']]                            ).map(([a, r, z], i) => C.balon(56, 3 + i * 27, 62, 23, [49, 14.5 + i * 27], C.satirlar(64, 14.5 + i * 27, 24, 1, 7, KOYU) + C.yuz(105, 14.5 + i * 27, 9, r, a), z)).join(''),
  // Viral Videolar
  video: () => C.telefon(60, 28, 84, 50, `<rect x="-39.5" y="-22.5" width="79" height="45" rx="2.5" fill="${LILA}"/>` + C.oyuncu(-18, 21, MOR, { b: 0.68 }) + oynat(18, 0, 1.4)) + [22, 60, 98].map((x, i) => C.kisi(x, 88, [MERCAN, TURKUAZ, SARI][i], { b: 0.72 })).join(''),
  videoTaklit: () => C.telefon(26, 38, 44, 62, `<rect x="-19.5" y="-28.5" width="39" height="57" rx="2.5" fill="${LILA}"/>` + C.oyuncu(-1, 25, MOR, { b: 0.86 })) + C.isik(87, 78, 28) + C.oyuncu(87, 78, MERCAN, { b: 1.05 }),
  // Emoji
  emojiYuz: () => C.telefon(27, 42, 44, 74, C.yuz(0, -4, 16, SARI, 'acik') + '<path d="M-9 20h18" stroke="#B9A8D6" stroke-width="3" stroke-linecap="round"/>') + C.kisi(88, 84, MERCAN, { agiz: 'acik', b: 1.65 }),
  hakem: () => C.kisi(22, 82, TURKUAZ) + C.telefon(78, 42, 62, 72, C.yuz(0, -14, 13, SARI, 'acik') + C.karar(-14, 18, true, 1.2) + C.karar(14, 18, false, 1.2)),
  emojiSure: () => C.halka(27, 42, 21, '30') + ([['acik', true], ['kizgin', false], ['gul', true]]                     ).map(([a, t], i) => C.yuz(68, 15 + i * 27, 11, SARI, a) + C.karar(100, 15 + i * 27, t)).join(''),
  // Ses Doğruluğu
  sesDinle: () => C.telefon(28, 42, 42, 72, `<g transform="translate(0 2) scale(1.5)">${kedi}</g>`) + C.dalga(56, 42) + C.kisi(96, 84, MERCAN, { b: 1.3 }),
  sesTaklit: () => C.kisi(28, 84, MERCAN, { b: 1.45, agiz: 'acik' }) + C.dalga(54, 44) + C.telefon(94, 42, 42, 72, `<g transform="translate(0 0) scale(1.5)">${mikrofon}</g>`),
  sesYuzde: () => C.telefon(60, 42, 62, 78, C.halka(0, -10, 19, '%78') + [5, 9, 14, 8, 12, 6, 10].map((h, i) => `<path d="M${-21 + i * 7} ${24 - h / 2}v${h}" stroke="${i % 2 ? TURKUAZ : MERCAN}" stroke-width="3.5" stroke-linecap="round"/>`).join('')) + C.kisi(14, 84, MERCAN, { b: 0.8 }) + C.kisi(106, 84, TURKUAZ, { b: 0.8 }),
  // Acil Durum
  rolKarti: () => C.kisi(20, 82, MERCAN) + C.telefon(78, 42, 62, 76, C.yuz(-17, -23, 8, MERCAN, 'acik') + C.satirlar(-4, -23, 24, 1) + C.yuz(-17, 0, 8, TURKUAZ) + C.satirlar(-4, 0, 24, 1) + `<g transform="translate(-17 23)"><circle r="8" fill="${MERCAN}"/><circle r="5" fill="#fff"/><circle r="2.4" fill="${MERCAN}"/></g>` + C.satirlar(-4, 23, 24, 1)),
  ilkCumle: () => C.isik(30, 78) + C.oyuncu(30, 78, MERCAN) + C.balon(58, 5, 58, 33, [49, 26], C.yazi(68, 27, '“', 24, CIZGI) + C.satirlar(78, 17, 30, 2, 9, CIZGI)) + C.halka(90, 60, 15, '30'),
  satirPuan: () => C.kisi(17, 82, TURKUAZ) + C.kisi(103, 82, SARI) + C.telefon(60, 42, 44, 78, kisiSatirlari([[TURKUAZ, '8'], [SARI, '6'], [MOR, '9']], -21, 21)),
  // Meslek Gibi Oku
  meslekKarti: () => C.kisi(20, 82, MERCAN) + C.telefon(66, 42, 48, 76, `<g transform="translate(0 38) scale(1.15)">${asci}</g>` + C.satirlar(-14, 8, 28, 3, 8)) + C.cark(105, 24, 13),
  kayanMetin: () => C.kisi(26, 84, MERCAN, { agiz: 'acik', b: 1.15, ek: asci }) + C.telefon(86, 42, 58, 78, C.satirlar(-20, -27, 40, 2, 10) + `<rect x="-25" y="-9" width="50" height="14" rx="3" fill="${SARI}"/>` + C.satirlar(-20, -2, 40, 1, 7, KOYU) + C.satirlar(-20, 13, 40, 2, 10)),
  // Ses Bende Mimik Sende
  mimikSes: () => C.kisi(22, 82, MERCAN) + C.kisi(98, 82, MOR, { agiz: 'acik' }) + C.telefon(60, 54, 22, 36, C.satirlar(-6, -8, 12, 3, 7)) + C.gecis(38, 32, 82, 32, 16) + C.dalga(104, 26, 1, MOR).replace('scale(1 1)', 'scale(.8 .8)'),
  dublaj: () => C.kisi(20, 82, MOR, { agiz: 'acik' }) + C.telefon(20, 24, 20, 32, C.satirlar(-5, -7, 10, 3, 6)) + C.dalga(42, 52, 1, MOR) + C.isik(90, 78) + C.oyuncu(90, 78, MERCAN),
  ikiliPuan: () => C.telefon(24, 42, 38, 74, C.yazi(0, 9, '8', 26, '#B32A2F')) + C.gecis(48, 26, 60, 34, 5) + C.kisi(72, 82, MERCAN) + C.kisi(102, 82, MOR) + C.yazi(74, 32, '+8', 15) + C.yazi(104, 32, '+8', 15),
  // Tiyatro
  roller: () => [tac, biyik, kasket].map((x, i) => `<g transform="translate(${20 + i * 40} 20) rotate(${(i - 1) * 5})"><rect x="-15" y="-17" width="30" height="34" rx="5" fill="#fff" stroke="${CIZGI}" stroke-width="2.2"/>${x}</g>`).join('') + [MERCAN, TURKUAZ, SARI].map((r, i) => C.kisi(20 + i * 40, 84, r)).join(''),
  perde: () => C.oyuncu(40, 78, MERCAN, { b: 0.95 }) + C.oyuncu(82, 78, TURKUAZ, { b: 0.95, agiz: 'gul' }) + `<path d="M0 0h120v9q-10 7-20 0-10 7-20 0-10 7-20 0-10 7-20 0-10 7-20 0-10 7-20 0z" fill="#C2386C"/><path d="M0 6h15q-1 40-9 74H0zM120 6h-15q1 40 9 74h6z" fill="#C2386C"/><path d="M4 81h112" stroke="${SARI}" stroke-width="5" stroke-linecap="round"/>`,
  // Sosyal Medya Akımları
  akimlar: () => C.kisi(20, 82, MERCAN) + C.telefon(78, 42, 62, 76, kare(-13, -14, SARI, C.yazi(0, 6, '₺', 17)) + kare(13, -14, '#8FE0D5', C.yazi(0, 6, '5', 17)) + kare(-13, 14, '#FFB3B5', nota) + kare(13, 14, '#B79BE6', C.yazi(0, 6, '?', 17))),
  ucSey: () => C.isik(30, 78) + C.oyuncu(30, 78, MERCAN) + C.balon(56, 4, 60, 32, [49, 26], [1, 2, 3].map((n) => C.yazi(54 + n * 16, 26, String(n), 17, CIZGI)).join('')) + C.halka(88, 60, 15, '5'),
  grupKarari: () => C.kisi(18, 82, TURKUAZ) + C.kisi(102, 82, SARI) + C.kisi(60, 84, MERCAN, { b: 1.2, agiz: 'acik' }) + C.yazi(60, 26, '+1', 22, '#0E7A6D') + C.karar(18, 24, true) + C.karar(102, 24, true),
  // Online: herkesin telefonu var
  ekipCeker: () => C.kisi(15, 82, MERCAN, { agiz: 'acik' }) + C.kisi(65, 82, MERCAN) + C.telefon(40, 27, 30, 48, C.satirlar(-8, -14, 16, 3, 7) + `<rect x="-9.5" y="9" width="19" height="9" rx="4.5" fill="#D63A3F"/>`) + '<path d="M58 34l5-4M59 26h6M57 18l5-4" stroke="#D63A3F" stroke-width="2.6" stroke-linecap="round"/>' + C.kisi(104, 82, TURKUAZ, { agiz: 'duz' }) + C.telefon(104, 24, 22, 34, bekle),
  rakiplerPuan: () => C.kisi(28, 82, TURKUAZ) + C.puanTelefonu(56, 62, 8) + C.kisi(84, 82, TURKUAZ) + C.puanTelefonu(107, 62, 6) + C.dusunce(56, 16, 14, [36, 42], C.yuz(56, 16, 9, MOR)) + C.yazi(78, 23, '?', 18, CIZGI),
  ikiEkran: () => [MERCAN, TURKUAZ].map((r, i) => C.kisi(i ? 104 : 16, 82, r, { b: 0.95 }) + C.telefon(i ? 78 : 42, 36, 30, 60, C.satirlar(-9, -20, 18, 2, 7) + `<circle cx="0" cy="3" r="7" fill="${r}"/>` + C.satirlar(-9, 19, 18, 1))).join(''),
  ikiPuan: () => C.kisi(18, 82, MERCAN) + C.kisi(102, 82, TURKUAZ) + C.puanTelefonu(44, 60, 8) + C.puanTelefonu(76, 60, 7) + C.halka(60, 19, 13, '5'),
  tonCek: () => C.kisi(16, 82, MERCAN) + C.telefon(56, 42, 46, 76, C.satirlar(-14, -25, 28, 1, 7, CIZGI) + ([['gul', SARI], ['kizgin', MERCAN], ['uzgun', '#8FE0D5'], ['acik', '#B79BE6']]                    ).map(([a, r], i) => C.yuz(-9 + (i % 2) * 18, -9 + Math.floor(i / 2) * 18, 7.5, r, a)).join('') + `<rect x="-14" y="22" width="28" height="9" rx="4.5" fill="#D63A3F"/>`) + C.kisi(102, 82, TURKUAZ, { agiz: 'duz' }) + C.telefon(102, 24, 22, 34, bekle),
  herkesPuan: () => herkesinki([TURKUAZ, SARI, MOR], [8, 6, 9]),
  // Yalnız oyun seçimi
  takimlar: () => C.kisi(18, 80, MERCAN, { b: 0.95 }) + C.kisi(42, 84, MERCAN, { agiz: 'acik' }) + C.kisi(102, 80, TURKUAZ, { b: 0.95 }) + C.kisi(78, 84, TURKUAZ) + C.kupa(60, 21, 1.7),
  tekTek: () => C.isik(60, 66, 30) + C.oyuncu(60, 66, MERCAN) + [16, 104].map((x, i) => C.kisi(x, 86, i ? SARI : TURKUAZ, { b: 0.95 })).join(''),
};

/** 120x84 oranlı resim; ölçüsünü saran kutu verir (`width`/`height` özniteliği yalnız yedektir). */
export const cizimSvg = (ad          )         => `<svg class="kl-cizim" viewBox="0 0 120 84" width="120" height="84" aria-hidden="true" focusable="false">${CIZIMLER[ad]()}</svg>`;

const MOD_SIMGE                             = {
  team: 'takimlar',
  solo: 'tekTek',
  quick: 'tarzDegis',
  tone: 'tonlar',
  meme: 'videoTaklit',
  emoji: 'emojiYuz',
  ses: 'sesTaklit',
  acil: 'ilkCumle',
  meslek: 'kayanMetin',
  mimik: 'dublaj',
  tiyatro: 'perde',
  akim: 'akimlar',
};
/** Oyunun tek resmi (oyun seçimi kartı): 120x84 oranlı SVG, CSS istemez. */
export const modSimgesi = (mod          )         => cizimSvg(MOD_SIMGE[mod]);

const onlineMod = (mod        )                   => (Object.hasOwn(ONLINE_KILAVUZLAR, mod) ? (mod             ) : null);

/** Üç adım ve kazanan şeridi. Kural ekranında, online katmanda ve menüdeki sayfada aynı. */
export function kilavuzAdimlari(k         )         {
  const adim = k.adimlar
    .map(
      (a, i) => `<div class="kl-adim"><span class="kl-no" aria-hidden="true">${i + 1}</span><div class="kl-resim">${cizimSvg(a.cizim)}</div><div class="kl-yazi"><h3>${esc(a.baslik)}</h3><p>${esc(a.cumle).replace('1-10', '<span class="kl-tek">1-10</span>')}</p>
        <span class="kl-tel"><svg viewBox="0 0 12 18" aria-hidden="true"><rect x="1" y="1" width="10" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>${esc(a.telefon)}</span></div></div>`,
    )
    .join('');
  return `<div class="kl-adimlar">${adim}<p class="kl-kazanan"><svg viewBox="-13 -11 26 23" width="26" height="23" aria-hidden="true">${cizim.kupa(0, 0)}</svg><span><b>Kazanan</b> ${esc(k.kazanan)}</span></p></div>`;
}

/**
 * Kılavuzun gövdesi. "Ayrıntı" resimlerin yerine yazılı maddeleri getirir. İkisi de HTML'de durur, biri gizlidir: durum `ui.fold.kilavuz`'dadır
 * (<details> olsaydı online'da her yeni durumda ekran yeniden çizilince kapanırdı).
 */
function kilavuzGovde(mod          , online         , ayrinti         )         {
  const om = online ? onlineMod(mod) : null;
  const k = om ? ONLINE_KILAVUZLAR[om] : KILAVUZLAR[mod];
  const maddeler = om ? `<ol class="steps">${ONLINE_KILAVUZLAR[om].maddeler.map((m) => `<li>${boldLine(m)}</li>`).join('')}</ol>` : kuralMaddeleri(mod);
  const satir = om ? undefined : KURALLAR[mod].ornek;
  const ornek = satir ? `<div class="kural-ornek"><b>Örnek</b>${satir.map((s) => `<span>${boldLine(s)}</span>`).join('')}</div>` : '';
  return `<div class="kl-bas"><div><h2 class="kural-baslik">Nasıl oynanır?</h2><p>${om ? 'Herkes kendi telefonunda' : 'Tek telefon, elden ele'}</p></div>
      <button class="kl-ayrinti" data-act="toggleFold" data-k="kilavuz" aria-expanded="${ayrinti}">${ayrinti ? 'Resimli' : 'Ayrıntı'}</button></div>
    <div${ayrinti ? ' hidden' : ''}>${kilavuzAdimlari(k)}</div>
    <div class="kl-maddeler"${ayrinti ? '' : ' hidden'}><div class="card kural-kart">${maddeler}</div>${ornek}</div>`;
}

/** Kılavuz, açık ekranın üstüne sabit katman olarak (lobi, oyun, oyun listesindeki soru işareti). `ust`: bağlantı şeridi. */
export function kilavuzKatmani(mod          , online         , ayrinti = false, ust = '')         {
  return `<div class="kilavuz-kat" role="dialog" aria-modal="true" aria-label="${esc(KURALLAR[mod].baslik)} nasıl oynanır">${ust}${screen({
    kind: 'KURULUM',
    title: KURALLAR[mod].baslik,
    cls: 'kural-screen',
    back: 'kilavuzKapat',
    body: kilavuzGovde(mod, online, ayrinti),
    footer: primary('Anladım', 'kilavuzKapat'),
  })}</div>`;
}

export const kuralModuMu = (x         )                => typeof x === 'string' && Object.hasOwn(KURALLAR, x);

/** Lobide seçili oyunun online kılavuzu bu telefonda görülmediyse modu verir. */
export function lobiKilavuzu(depo                  , mod        )                   {
  const m = onlineMod(mod);
  return depo && m && !kuralGorulduMu(depo, m, true) ? m : null;
}

/**
 * Bu telefonun şu an yapacağı bir iş var mı (kılavuz önünden çekilmeli mi). Cevap sunucunun izinleriyle aynıdır (room.ts
 * effectivePid, ownsOrRescues, teamAllowed, toneAllowed): kişiye ait işte kopuk oyuncunun yerine kuran geçer, takım işinde ancak
 * takımın hepsi kopunca. Başlayanı seçme ve Altın Tur seçimi herkese açık sayılır.
 */
export function onlineIsVar(v          )          {
  const me = v.you.pid;
  const kopuk = (pid        )          => !v.members.find((m) => m.id === v.seats[pid])?.online;
  const yapan = (pid        )          => pid === me || (v.you.privileged && kopuk(pid));
  const oyVar = (ids          )          => ids.some((id) => !v.voted.includes(id) && yapan(id));
  const g = v.game ?? v.tone;
  if (!g) return false;
  if (g.phase === 'final') return true;
  if (g.mode === 'quick') return g.phase !== 'card';
  if (g.phase === 'voteGate' || g.phase === 'voteInput') return oyVar(g.current?.voterIds ?? []);
  if (g.mode === 'tone') {
    const actor = g.phase === 'turnIntro' ? toneActorId(g) : g.phase === 'turnResult' ? g.turns[g.turns.length - 1]?.actorId : g.current?.actorId;
    if (g.phase === 'turnResult' && v.you.privileged) return true;
    return !!actor && yapan(actor);
  }
  if (g.phase === 'starter' || g.phase === 'goldenPick') return true;
  if (g.phase === 'confirmGate' || g.phase === 'confirmInput') return !!v.confirmFor || (!!me && g.current?.imitationTargetId === me);
  if (g.phase === 'turnResult' && v.you.privileged) return true;
  const actor = g.phase === 'turnIntro' ? upcoming(g).actorId : g.phase === 'turnResult' ? g.turns[g.turns.length - 1]?.actorId : g.current?.actorId;
  const takim = g.players.find((p) => p.id === actor)?.teamId;
  const ekip = g.players.filter((p) => p.teamId === takim);
  if (g.phase === 'role' && g.role.pickBy === 'rivals' && g.role.roleNumber === null) return g.players.some((p) => p.teamId !== takim && yapan(p.id));
  if (g.phase === 'role' || g.phase === 'secretGate' || g.phase === 'secret') return !!actor && yapan(actor);
  if (g.phase === 'kyoWrite') return ekip.some((p) => p.id !== actor && yapan(p.id));
  return ekip.some((p) => p.id === me) || (v.you.privileged && ekip.length > 0 && ekip.every((p) => kopuk(p.id)));
}

/** Oyun başlamış, bu telefon kılavuzu görmemiş ve şu an işi yok: sıra ekranında (Hızlı Rol'de kartta) açılır. */
export function gecKilavuz(depo                  , v          )                   {
  const g = v.game ?? v.tone;
  if (!g || g.phase !== (g.mode === 'quick' ? 'card' : 'turnIntro') || onlineIsVar(v)) return null;
  return lobiKilavuzu(depo, g.mode);
}

                            
               
              
 
export const kilavuzAni = (v          )            => ({ evre: (v.game ?? v.tone)?.phase ?? 'lobi', is: onlineIsVar(v) });
/** Açık kılavuz yalnız bu telefona yeni iş gelince kapanır: işi varken "?" ile açan okumayı bitirebilir. */
export const kilavuzKapanir = (once           , simdi           )          => simdi.is && (!once.is || once.evre !== simdi.evre);
/** Kendiliğinden kapanan kılavuz "oyun başına bir kez" hakkını harcar mı. Lobide açılıp oyun başlarken kapanan ve başlayanı seçme ekranı harcamaz: okunmadı, sıra başkasına geçince yeniden açılır. */
export const kilavuzHakkiBiter = (once           , simdi           )          => once.evre !== 'lobi' && simdi.evre !== 'starter';

/** Tek telefonda "Kılavuzu aç" çıkmayan evreler: süre ya da sayım işler, video ya da kayan metin oynar (kılavuz altında ilerlerdi). */
const KILAVUZSUZ_EVRE                                      = {
  team: ['kyoWrite', 'prep', 'scene'],
  solo: ['kyoWrite', 'prep', 'scene'],
  quick: ['prep', 'scene', 'voteInput'],
  tone: ['scene'],
  meme: ['watch', 'scene', 'dub'],
  emoji: ['play'],
  acil: ['play'],
  meslek: ['wheel', 'play'],
  mimik: ['play'],
  akim: ['timer', 'count'],
};

/** Oyundaki "?" yardımına, Sınır Listesi'nin üstüne "Kılavuzu aç" ekler (ekran dosyalarına dokunmadan). Yardımı olmayan ekranda html aynen döner. */
export function yardimaKilavuzEkle(html        , g                                                    , online         )         {
  const mod = g.mode === 'team' && (g.settings                                   )?.format === 'solo' ? 'solo' : g.mode;
  if (!kuralModuMu(mod)) return html;
  // Online'da süreyi sunucu tutar, izleyen okuyabilir; yalnız Hızlı Rol'ün 5 sn'lik oyunda düğme yok.
  if (online ? mod === 'quick' && (g.phase === 'voteGate' || g.phase === 'voteInput') : KILAVUZSUZ_EVRE[mod]?.includes(g.phase)) return html;
  const bas = html.indexOf('<div class="help" role="note">');
  const yer = bas < 0 ? -1 : html.indexOf('<details class="bounds">', bas);
  if (yer < 0) return html;
  return `${html.slice(0, yer)}<button class="btn outline small kl-yardim" data-act="kilavuzAc" data-id="${mod}">Kılavuzu aç</button>${html.slice(yer)}`;
}

/**
 * Kural ekranı. `ilk`: otomatik açılış (geri: format listesi); değilse "Kurallar" bağlantısından açılmıştır (geri: kurulum).
 * "Anladım" ikisinde de modu görüldü yazar.
 */
export function kuralView(mod          , ilk         , ayrinti = false)         {
  return screen({
    kind: 'KURULUM',
    title: KURALLAR[mod].baslik,
    cls: 'kural-screen',
    back: ilk ? 'kuralGeri' : 'kuralKapat',
    body: kilavuzGovde(mod, false, ayrinti),
    footer: primary('Anladım', 'kuralTamam'),
  });
}

/** Kurulum ekranının üst çubuğuna "Kurallar" düğmesi ekler (ekran dosyalarına dokunmadan). Başka ekranlarda html aynen döner. */
export function kuralBaglantisiEkle(html        , view        )         {
  const mod = BAGLANTI_EKRANI[view];
  if (!mod) return html;
  const dugme = `<button class="kural-link" data-act="kuralAc" aria-label="${esc(KURALLAR[mod].baslik)} kuralları">Kurallar</button>`;
  return html.replace('<div class="bar-right">', `<div class="bar-right">${dugme}`);
}
