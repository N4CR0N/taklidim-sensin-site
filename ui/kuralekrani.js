// Mod ilk açılışında kısa "Nasıl oynanır" ekranı. Saf mantık + HTML; depolama ve görünüm adı dışarıdan gelir (test edilebilir).
import { boldLine, esc, primary, screen } from './common.js?v=4ab5863e';
import { KURALLAR,               } from '../data/kurallar.js?v=4ab5863e';

export const KURAL_ANAHTAR_ONEK = 'ts-kural-';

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

export const kuralAnahtari = (mod          )         => KURAL_ANAHTAR_ONEK + mod;

export function kuralGorulduMu(depo           , mod          )          {
  try {
    return depo.getItem(kuralAnahtari(mod)) === '1';
  } catch {
    return true; // depo okunamıyorsa her açılışta ekran çıkıp oyunu bekletmesin
  }
}

export function kuralGorulduYaz(depo                  , mod          )       {
  try {
    depo?.setItem(kuralAnahtari(mod), '1');
  } catch {
    /* depo yazılamazsa ekran bir sonraki açılışta yine çıkar; oyun etkilenmez */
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

/**
 * Kural ekranı. `ilk`: otomatik açılış (geri: format listesi); değilse "Kurallar" bağlantısından açılmıştır (geri: kurulum).
 * "Anladım" ikisinde de modu görüldü yazar.
 */
export function kuralView(mod          , ilk         )         {
  const k = KURALLAR[mod];
  const ornek = k.ornek ? `<div class="kural-ornek"><b>Örnek</b>${k.ornek.map((s) => `<span>${boldLine(s)}</span>`).join('')}</div>` : '';
  return screen({
    kind: 'KURULUM',
    title: k.baslik,
    cls: 'kural-screen',
    back: ilk ? 'kuralGeri' : 'kuralKapat',
    body: `<h2 class="kural-baslik">Nasıl oynanır?</h2><div class="card kural-kart">${kuralMaddeleri(mod)}</div>${ornek}`,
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
