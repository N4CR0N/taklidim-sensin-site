// Kurulum doğrulama uyarısı: ekranın altında sabit bildirim (toast). Bütün modların kurulumu bu tek bileşeni kullanır.
// Alttan kayarak gelir (<=180 ms), ~1,5 sn görünür kalır, kayarak kaybolur. Başla düğmesinin (altbilgi) üstünde durur,
// düğmeyi kapatmaz. aria-live bölgesi sayfa açılışında boş olarak vardır; metin sonradan yazılır, ekran okuyucu okur.
// hareket azaltma: kayma yok, yalnız görünür/kaybolur (style.css).

export const UYARI_MS = 1500;
/** 40 karakterden uzun mesaj okunsun diye ~3 sn kalır. Süre hesabı tek yerde. */
export const UYARI_UZUN_MS = 3000;
export const UYARI_UZUN_ESIK = 40;
export const uyariSuresi = (metin        )         => (metin.length > UYARI_UZUN_ESIK ? UYARI_UZUN_MS : UYARI_MS);
export const UYARI_ANIM_MS = 180;

/** Boş (yalnız boşluk) ilk alanın sırası; hepsi doluysa -1. Saf: odak hedefi seçimi için. */
export function ilkBosAlan(degerler                   )         {
  return degerler.findIndex((v) => v.trim() === '');
}

/** Odaklanabilecek ad kutuları (kurulum ekranlarındaki oyuncu adı alanları). */
const AD_KUTULARI = 'input[data-in="player"], input[data-in="sname"], input[data-in="qname"], input[data-in="tname"], input[data-in="mname"], input[data-in="ename"], input[data-in="sesname"]';

let el                     = null;
let gizleT = 0;
let kaldirT = 0;
let vurguT = 0;

/** Sayfa açılışında bir kez çağrılır: boş aria-live bölgesi. */
export function uyariKur()              {
  if (el && el.isConnected) return el;
  el = document.createElement('div');
  el.id = 'uyari';
  el.className = 'uyari';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.setAttribute('aria-atomic', 'true');
  document.body.append(el);
  return el;
}

/** `kok` içinde ilk boş ad kutusuna odaklanır ve kısaca vurgular. Boş kutu yoksa hiçbir şey yapmaz. */
export function bosAdaOdaklan(kok            )          {
  const kutular = Array.from(kok.querySelectorAll                  (AD_KUTULARI));
  const i = ilkBosAlan(kutular.map((k) => k.value));
  if (i < 0) return false;
  const k = kutular[i] ;
  try {
    k.focus({ preventScroll: false });
  } catch {
    k.focus();
  }
  k.scrollIntoView?.({ block: 'center' });
  k.classList.add('vurgu');
  window.clearTimeout(vurguT);
  vurguT = window.setTimeout(() => k.classList.remove('vurgu'), 1200);
  return true;
}

/** Uyarıyı gösterir. Altbilgi (Başla düğmesi) varsa onun hemen üstünde durur. */
export function uyariGoster(metin        , kok             = document)       {
  const e = uyariKur();
  window.clearTimeout(gizleT);
  window.clearTimeout(kaldirT);
  const foot = kok.querySelector             ('.foot');
  const h = foot ? foot.getBoundingClientRect().height : 0;
  e.style.bottom = `calc(${Math.round(h) + 12}px + env(safe-area-inset-bottom, 0px))`;
  e.textContent = metin;
  e.classList.remove('goster');
  void e.offsetWidth;
  e.classList.add('var', 'goster');
  gizleT = window.setTimeout(() => {
    e.classList.remove('goster');
    kaldirT = window.setTimeout(() => {
      e.classList.remove('var');
      e.textContent = '';
    }, UYARI_ANIM_MS + 20);
  }, uyariSuresi(metin));
}
