// Kamera katmanı denetleyicisi: #app'in DIŞINDA, body'ye eklenen tam ekran katman. Oyun evresine, oyunun
// ekran çizimine ve ağa (net.ts) dokunmaz; kapatınca oyuncu aynı ekrana döner.
import { KAM_HALKA_C, kameraKatman, kameraUi } from '../ui/kameraviews.js?v=a854c24b';
import { isNative, keepAwake } from '../ui/platform.js?v=a854c24b';
import { kameraAcikAyarla, kameraAcikMi } from './durum.js?v=a854c24b';
import { KameraMotoru, kameraDestekli } from './motor.js?v=a854c24b';
import { KameraOturumu } from './oturum.js?v=a854c24b';
                                                           
import { sureMetni } from './saf.js?v=a854c24b';
import { galeriyeKaydet, paylasilabilir, paylas } from './yerel.js?v=a854c24b';

export { kameraAcikMi, kameraDestekli };

                                  
                                                                            
                
                                                                 
                            
                                                                            
                         
 

let kok                     = null;
let oturum                       = null;
let motor                      = null;
let secenek                         = null;
let mesaj = '';
let mesgul = false;
let sonEvre = '';

const ui = ()                     => kok?.querySelector             ('#kam-ui') ?? null;

function ciz()       {
  if (!kok || !oturum) return;
  const d              = oturum.durum;
  const el = ui();
  if (!el) return;
  // Geri sayım ve kayıtta saniye değişince düğmeler yerinde kalır (basış kaybolmasın); yalnız sayaçlar güncellenir.
  if (d.evre === sonEvre && (d.evre === 'kayit' || d.evre === 'geri')) {
    const sayi = kok.querySelector('#kam-sayi');
    if (sayi) sayi.textContent = String(d.sayac);
    const sure = kok.querySelector('#kam-sure');
    if (sure) sure.textContent = `${sureMetni(d.gecenSn)} / ${sureMetni(d.sureSn)}`;
    const halka = kok.querySelector                  ('#kam-halka');
    if (halka) halka.setAttribute('stroke-dashoffset', (KAM_HALKA_C * (1 - Math.min(1, d.gecenSn / d.sureSn))).toFixed(1));
    return;
  }
  sonEvre = d.evre;
  kok.dataset.evre = d.evre;
  const k = motor?.kayit ?? null;
  el.innerHTML = kameraUi(d, { dudak: !!oturum.giris.dudak, paylasGoster: paylasilabilir(k?.blob ?? null, k?.ad ?? ''), mesaj, mesgul });
  const tuval = kok.querySelector                   ('#kam-canvas');
  const vid = kok.querySelector                  ('#kam-oynat');
  const sonuc = d.evre === 'sonuc' && d.sonuc;
  if (tuval) tuval.hidden = !!sonuc;
  if (vid) {
    if (sonuc) {
      if (vid.src !== d.sonuc .url) vid.src = d.sonuc .url;
      vid.hidden = false;
      vid.muted = false;
      void vid.play().catch(() => {
        vid.muted = true;
        void vid.play().catch(() => {});
      });
    } else {
      vid.pause();
      vid.removeAttribute('src');
      vid.load();
      vid.hidden = true;
    }
  }
  if (d.evre === 'izin' || d.evre === 'hata' || d.evre === 'sonuc') el.querySelector             ('[data-kam]:not(.kam-kapat)')?.focus();
}

async function kaydetVeyaPaylas(tur                     )                {
  const k = motor?.kayit;
  if (!k || mesgul) return;
  mesgul = true;
  mesaj = tur === 'galeri' ? 'Kaydediliyor' : 'Paylaşım açılıyor';
  sonEvre = '';
  ciz();
  try {
    if (tur === 'galeri') {
      await galeriyeKaydet(k.blob, k.ad, k.mime);
      mesaj = isNative ? 'Galeriye kaydedildi: Movies/TaklidimSensin.' : 'Video indirildi.';
    } else {
      mesaj = (await paylas(k.blob, k.ad)) === 'iptal' ? '' : 'Paylaşıldı.';
    }
  } catch (e) {
    mesaj = String((e         )?.message ?? e) === 'izin-yok' ? 'Galeriye kaydetmek için depolama izni gerekiyor.' : tur === 'galeri' ? 'Galeriye kaydedilemedi. Yeniden deneyin.' : 'Paylaşılamadı. Yeniden deneyin.';
  }
  mesgul = false;
  sonEvre = '';
  ciz();
}

function tikla(e       )       {
  const t = (e.target               ).closest             ('[data-kam]');
  if (!t || (t                     ).disabled || !oturum) return;
  e.stopPropagation();
  switch (t.dataset.kam) {
    case 'devam':
      void oturum.ac();
      break;
    case 'baslat':
      oturum.baslat();
      break;
    case 'durdur':
      void oturum.durdur();
      break;
    case 'tekrar':
      mesaj = '';
      void oturum.tekrar();
      break;
    case 'galeri':
      void kaydetVeyaPaylas('galeri');
      break;
    case 'paylas':
      void kaydetVeyaPaylas('paylas');
      break;
    case 'kapat':
      kameraKapat();
      break;
  }
}

const tus = (e               )       => {
  if (e.key === 'Escape') kameraKapat();
};

/** Katmanı açar. Zaten açıksa bir şey yapmaz. Kamera yoksa false döner (çağıran düğmeyi göstermez). */
export function kameraAc(s                 )          {
  if (kok || !kameraDestekli()) return false;
  secenek = s;
  mesaj = '';
  mesgul = false;
  sonEvre = '';
  kok = document.createElement('div');
  kok.id = 'kamera-katman';
  kok.innerHTML = kameraKatman();
  document.body.appendChild(kok);
  kok.addEventListener('click', tikla);
  document.addEventListener('keydown', tus);
  motor = new KameraMotoru(kok.querySelector                   ('#kam-canvas') , s.gorev);
  oturum = new KameraOturumu(
    { gorev: s.gorev, dudak: s.dudak ?? null },
    motor,
    ciz,
    { kur: (f, ms) => window.setTimeout(f, ms), iptal: (id) => window.clearTimeout(id) },
  );
  kameraAcikAyarla(true);
  void keepAwake(true); // kayıt sırasında ekran kapanmasın
  ciz();
  return true;
}

/** Katmanı kapatır: kayıt atılır, blob adresi ve önbellek dosyası silinir, kamera/mikrofon bırakılır. */
export function kameraKapat()       {
  if (!kok) return;
  const o = oturum;
  const kapaninca = secenek?.kapaninca;
  document.removeEventListener('keydown', tus);
  kok.remove();
  kok = null;
  oturum = null;
  motor = null;
  secenek = null;
  kameraAcikAyarla(false);
  void o?.kapat().finally(() => kapaninca?.());
}

/** Uygulama arka plana geçti: kayıt/geri sayım durur ve atılır. */
export function kameraArkaPlan()       {
  oturum?.arkaPlan();
}
