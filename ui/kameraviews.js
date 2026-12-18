// Kamera katmanı görünümü: tam ekran, oyun ekranlarının üstünde; oyun evresi değişmez. Görev şeridi ve filigran
// videonun içine (canvas) çizilir; burada yalnız düğmeler ve metinler var. Tüm eylemler `data-kam` ile (oyunun data-act'ından ayrı).
import { esc } from './common.js?v=4ab5863e';
import { GERI_SAYIM_SN, MAKS_SN, sureMetni } from '../kamera/saf.js?v=4ab5863e';
                                                       

export const KAM_HALKA_R = 36;
export const KAM_HALKA_C = 2 * Math.PI * KAM_HALKA_R;

                                   
                 
                        
                                                            
                                               
 

export const KAM_GIZLILIK = 'Video yalnız bu telefonda kalır.';

const kapatBtn = ()         => `<button class="kam-kapat" data-kam="kapat" aria-label="Kapat"><span aria-hidden="true">×</span></button>`;

/** Sahne (canvas + sonuç videosu) sabittir; yalnız bu `ui` bölümü evreye göre yeniden çizilir. */
export function kameraKatman()         {
  return `<div class="kam" role="dialog" aria-modal="true" aria-label="Kendini kaydet">
    <div class="kam-sahne"><canvas id="kam-canvas" aria-hidden="true"></canvas><video id="kam-oynat" playsinline loop muted hidden></video></div>
    <div class="kam-ui" id="kam-ui"></div>
  </div>`;
}

export function kameraUi(d             , o                  )         {
  switch (d.evre) {
    case 'izin':
      return `<div class="kam-orta"><div class="kam-kart">
        <b>Kendini kaydet</b>
        <p>${o.dudak ? 'Kamera açılır, mikrofon açılmaz. Uygulama klibi çalar, siz ağzınızla taklit edersiniz; videoya klibin sesi girer.' : `Kamera ve mikrofon açılır. Kayıt en çok ${MAKS_SN} saniye sürer.`}</p>
        <p class="kam-gizli">${KAM_GIZLILIK}</p>
        <button class="btn primary" data-kam="devam">Devam</button>
        <button class="btn ghost" data-kam="kapat">Vazgeç</button>
      </div></div>`;
    case 'acik':
      return `<div class="kam-orta"><p class="kam-yazi" role="status">Kamera açılıyor</p></div>${kapatBtn()}`;
    case 'hazir':
      return `${kapatBtn()}
        ${d.hata ? `<p class="kam-not" role="alert">${esc(d.hata)}</p>` : ''}
        <div class="kam-alt">${o.dudak ? '<p class="kam-ipucu">Klip çalınır, siz ağzınızla taklit edin.</p>' : ''}
          <button class="kam-kayit" data-kam="baslat" aria-label="Kaydı başlat"><span class="kam-nokta"></span></button></div>`;
    case 'geri':
      return `<div class="kam-orta"><div class="kam-sayi" id="kam-sayi" role="status" aria-label="Geri sayım">${d.sayac || GERI_SAYIM_SN}</div></div>${kapatBtn()}`;
    case 'kayit':
      return `${kapatBtn()}
        <div class="kam-alt"><p class="kam-sure" id="kam-sure" role="timer">${sureMetni(d.gecenSn)} / ${sureMetni(d.sureSn)}</p>
          <button class="kam-kayit canli" data-kam="durdur" aria-label="Kaydı durdur">
            <svg class="kam-halka" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${KAM_HALKA_R}" class="iz"/><circle cx="40" cy="40" r="${KAM_HALKA_R}" class="ilerle" id="kam-halka" stroke-dasharray="${KAM_HALKA_C.toFixed(1)}" stroke-dashoffset="${(KAM_HALKA_C * (1 - Math.min(1, d.gecenSn / d.sureSn))).toFixed(1)}"/></svg>
            <span class="kam-kare"></span></button></div>`;
    case 'sonuc':
      return `${kapatBtn()}
        <div class="kam-alt kam-sonuc">
          <p class="kam-durum" id="kam-durum" role="status">${esc(o.mesaj)}</p>
          <div class="kam-dugmeler">
            <button class="btn primary" data-kam="galeri" ${o.mesgul ? 'disabled' : ''}>Galeriye kaydet</button>
            ${o.paylasGoster ? `<button class="btn outline" data-kam="paylas" ${o.mesgul ? 'disabled' : ''}>Paylaş</button>` : ''}
            <button class="btn outline" data-kam="tekrar" ${o.mesgul ? 'disabled' : ''}>Tekrar çek</button>
            <button class="btn ghost" data-kam="kapat">Kapat</button>
          </div></div>`;
    case 'hata':
      return `<div class="kam-orta"><div class="kam-kart"><b>Kamera kullanılamıyor</b><p role="alert">${esc(d.hata ?? 'Kamera açılamadı.')}</p>
        <button class="btn primary" data-kam="kapat">Kapat</button></div></div>`;
  }
}
