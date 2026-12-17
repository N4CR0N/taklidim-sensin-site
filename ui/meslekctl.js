// Meslek Gibi Oku teleprompter denetleyicisi: metni requestAnimationFrame ile zamana orantılı kaydırır (fps'ten bağımsız).
// Doğaçlama türünde aynı denetleyici süre sayacı olarak çalışır: ekranda `.mp-inner` yok, `[data-sn]` (kalan saniye) ve süre çubuğu var;
// duraklatma, 1 sn bekleme, tek seferlik onEnd, sızıntısızlık ve hareket azaltma kuralları aynıdır.
// Ekran her çizildiğinde main.ts önce `meslekDetach()` çağırır (animasyon iptal, sızıntı yok), sonra oyun evresi `play` ise
// `meslekAttach()` ile yeniden bağlar. Geçen süre burada tutulur; yeniden çizim (menü, duraklatma sayfası) kaymayı baştan başlatmaz.
// Saf hesaplar engine/meslek.ts'tedir (süre, ilerleme, kayma, sayfa).
import { MESLEK_SON_BEKLEME_MS, meslekIlerleme, meslekKayma, meslekSayfaNo } from '../engine/meslek.js?v=b26a2ab3';

                                     
                                                     
              
                                         
                  
                                                  
                
                                                                 
                   
                                                                                     
                    
 

                 
              
                  
                      
                 
              
               
 

const st        = { key: '', elapsed: 0, userPaused: false, ended: false, raf: 0, last: 0 };

/** Hareket azaltma tercihi açık mı? (matchMedia yoksa kapalı.) */
export const meslekHareketAzalt = ()          => {
  try {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

/** Animasyonu iptal eder; geçen süre ve duraklatma durumu korunur. Her çizimden önce çağrılır. */
export function meslekDetach()       {
  if (st.raf) cancelAnimationFrame(st.raf);
  st.raf = 0;
  st.last = 0;
}

/** Yeni oyun ya da çıkış: tutulan süreyi sıfırlar. */
export function meslekReset()       {
  meslekDetach();
  st.key = '';
  st.elapsed = 0;
  st.userPaused = false;
  st.ended = false;
}

/** Test ve ölçüm için anlık durum (kopya). */
export const meslekDurum = ()                                                                                          => ({ key: st.key, elapsed: st.elapsed, userPaused: st.userPaused, ended: st.ended, running: st.raf !== 0 });

function setPausedUi(view             , paused         )       {
  view.classList.toggle('mp-paused', paused);
  view.setAttribute('aria-pressed', paused ? 'true' : 'false');
  const tip = view.querySelector             ('.mp-pause');
  if (tip) tip.hidden = !paused;
}

/** Ekrana dokunma: duraklat / sürdür (yeniden çizim yok). */
export function meslekToggle(root            )       {
  const view = root.querySelector             ('.mp-view');
  if (!view || st.ended) return;
  st.userPaused = !st.userPaused;
  setPausedUi(view, st.userPaused);
}

/** Çizilmiş teleprompter ekranına bağlanır ve kaymayı sürdürür. Ekranda `.mp-view` yoksa bir şey yapmaz. */
export function meslekAttach(root            , o                    )       {
  meslekDetach();
  const view = root.querySelector             ('.mp-view');
  const inner = view?.querySelector             ('.mp-inner') ?? null;
  const txt = view?.querySelector             ('.mp-txt') ?? null;
  const sn = view?.querySelector             ('[data-sn]') ?? null; // Doğaçlama: kalan saniye
  if (!view || (!(inner && txt) && !sn)) return;
  if (st.key !== o.key) {
    st.key = o.key;
    st.elapsed = 0;
    st.userPaused = false;
    st.ended = false;
  }
  const bar = view.parentElement?.querySelector             ('.mp-bar i') ?? null;
  const pages = Array.from(view.querySelectorAll             ('.mp-pg'));
  view.classList.toggle('mp-rm', o.reduced);
  let viewH = -1;
  let txtH = 0;
  let page = -1;
  let left = -1;

  const paint = ()       => {
    const p = meslekIlerleme(st.elapsed, o.totalMs);
    if (sn) {
      // Sayaç: çubuk zamanla orantılı; hareket azaltmada saniye adımıyla ilerler (akıcı animasyon yok).
      const pb = o.reduced ? meslekIlerleme(Math.floor(st.elapsed / 1000) * 1000, o.totalMs) : p;
      if (bar) bar.style.width = `${(pb * 100).toFixed(2)}%`;
      const kalan = Math.max(0, Math.ceil((o.totalMs - st.elapsed) / 1000));
      if (kalan !== left) {
        left = kalan;
        sn.textContent = String(kalan);
        view.classList.toggle('dg-bitti', kalan === 0);
      }
      return;
    }
    if (bar) bar.style.width = `${(p * 100).toFixed(2)}%`;
    if (o.reduced && inner && txt) {
      const n = meslekSayfaNo(p, pages.length);
      if (n !== page) {
        page = n;
        pages.forEach((el, i) => (el.hidden = i !== n));
      }
      inner.style.transform = 'none';
      return;
    }
    if (!inner || !txt) return;
    if (view.clientHeight !== viewH) {
      // Okuma çizgisi ekranın ortasında: ilk satır çizgide başlar, son satır çizgide biter.
      viewH = view.clientHeight;
      inner.style.paddingTop = inner.style.paddingBottom = `${Math.round(viewH / 2)}px`;
      txtH = txt.offsetHeight;
    }
    inner.style.transform = `translate3d(0, ${(-meslekKayma(st.elapsed, o.totalMs, txtH)).toFixed(1)}px, 0)`;
  };

  setPausedUi(view, st.userPaused || o.held);
  paint();
  if (st.ended) return;
  const frame = (ts        )       => {
    const paused = st.userPaused || o.held;
    // Sekme arka plandayken büyük atlama olmasın: bir karede en çok 250 ms ilerler.
    if (st.last && !paused) st.elapsed += Math.min(250, Math.max(0, ts - st.last));
    st.last = ts;
    setPausedUi(view, paused);
    paint();
    if (st.elapsed >= o.totalMs + MESLEK_SON_BEKLEME_MS) {
      st.ended = true;
      st.raf = 0;
      o.onEnd();
      return;
    }
    st.raf = requestAnimationFrame(frame);
  };
  st.raf = requestAnimationFrame(frame);
}
