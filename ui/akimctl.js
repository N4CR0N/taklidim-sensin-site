// Ritme Uy çalışma zamanı: vuruş sesi (paylaşılan AudioContext) ve kelime vurgusu. Plan saf (engine/akim.ts ritimPlani); burada yalnız zamanlayıcılar.
// Ayrı AudioContext açılmaz ve paylaşılan bağlam kapatılmaz. Ses kullanılamazsa yalnız görsel çalışır.
import { AKIM_SAHTEKAR_MIN, ritimPlani, ritimSureMs } from '../engine/akim.js?v=e8c6bcf0';
import { sesBaglami } from '../ses/kayit.js?v=e8c6bcf0';

let zamanlayicilar           = [];

/** Çalışan ritim var mı. */
export const ritimCaliyor = ()          => zamanlayicilar.length > 0;

/** Kısa osilatör tıkı. Bağlam yoksa ya da hata verirse sessizce atlanır (görsel devam eder). */
function tik(vurgu         )       {
  try {
    const ctx = sesBaglami();
    if (ctx.state === 'suspended') void ctx.resume();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const kazanc = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = vurgu ? 1320 : 880;
    kazanc.gain.setValueAtTime(0.0001, t);
    kazanc.gain.exponentialRampToValueAtTime(0.25, t + 0.005);
    kazanc.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    osc.connect(kazanc);
    kazanc.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.08);
  } catch {
    /* ses yok: yalnız görsel */
  }
}

/** Planı oynatır: her vuruşta tık + kelime vurgusu; bitince `bitti`. `root` içindeki `[data-ritim] .ak-cell` hücreleri ve `[data-clock="rbpm"]` güncellenir. */
export function ritimBaslat(root             , bitti            )       {
  ritimDurdur();
  try {
    const ctx = sesBaglami();
    if (ctx.state === 'suspended') void ctx.resume(); // "Başla" dokunuşunun içinde: ilk vuruş sesi kilitli kalmasın
  } catch {
    /* ses yok */
  }
  const plan = ritimPlani();
  const t0 = Date.now();
  plan.forEach((v, i) => {
    const bekle = Math.max(0, v.t - (Date.now() - t0));
    zamanlayicilar.push(
      window.setTimeout(() => {
        tik(v.kelime === 0);
        root.querySelectorAll('[data-ritim] .ak-cell').forEach((h) => h.classList.toggle('on', Number((h               ).dataset.i) === v.kelime));
        const bpm = root.querySelector             ('[data-clock="rbpm"]');
        if (bpm) bpm.textContent = v.kelime === null ? `Hazırlık ${i + 1} / 4` : `${v.bpm} BPM`;
      }, bekle),
    );
  });
  zamanlayicilar.push(
    window.setTimeout(() => {
      zamanlayicilar = [];
      bitti();
    }, Math.max(0, ritimSureMs() - (Date.now() - t0))),
  );
}

/** Kurulumda ad yazılırken İçimizdeki Sahtekar düğmesi yerinde güncellenir (yeniden çizim odağı bozar): en az 3 oyuncu yoksa pasif. */
export function sahtekarDugmesiniGuncelle(root             , oyuncu        )       {
  const b = root.querySelector                   ('.ak-opt[data-ak="sahtekar"]');
  if (!b) return;
  const pasif = oyuncu < AKIM_SAHTEKAR_MIN;
  b.disabled = pasif;
  const k = b.querySelector('small');
  if (pasif && !k) {
    const s = document.createElement('small');
    s.textContent = `en az ${AKIM_SAHTEKAR_MIN} oyuncu`;
    b.appendChild(s);
  } else if (!pasif && k) k.remove();
}

/** Bütün ritim zamanlayıcılarını temizler (ekran kapanınca, duraklatınca, kamera açılınca). */
export function ritimDurdur()       {
  for (const id of zamanlayicilar) window.clearTimeout(id);
  zamanlayicilar = [];
}
