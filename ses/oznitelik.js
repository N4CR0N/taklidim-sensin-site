// Ses doğruluğu: öznitelik çıkarma. Saf fonksiyonlar (DOM yok, Float32Array girer).
// Hem orijinal ses hem oyuncunun taklidi AYNI `analiz` yolundan geçer.
import { AYAR } from './ayar.js?v=f0a1dca0';

/** Çerçeve dizisi özeti; puan.ts yalnız bunu görür. */
                     
                                            
                                        
                  
                                                        
                                                                            
                                                                                  
                                                                
                                
                                                                    
                  
                  
 

// ---------- yeniden örnekleme ----------

/** Pencereli sinc ile alçak geçirip `hedef` Hz'e düşürür (yukarı örnekleme de aynı yoldan). */
export function indir(x              , sr        , hedef         = AYAR.analizHz)               {
  if (Math.abs(sr - hedef) < 1) return x;
  const oran = sr / hedef;
  const fc = oran > 1 ? 0.45 / oran : 0.45; // girdi örneği başına döngü
  const yarim = Math.ceil(4 * Math.max(1, oran));
  const n = Math.floor(x.length / oran);
  const y = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = i * oran;
    const c = Math.floor(p);
    let s = 0;
    let w = 0;
    for (let k = c - yarim + 1; k <= c + yarim; k++) {
      if (k < 0 || k >= x.length) continue;
      const t = k - p;
      const arg = 2 * Math.PI * fc * t;
      const sinc = Math.abs(t) < 1e-9 ? 2 * fc : Math.sin(arg) / (Math.PI * t);
      const hann = 0.5 + 0.5 * Math.cos((Math.PI * t) / yarim);
      const h = sinc * hann;
      s += x[k]  * h;
      w += h;
    }
    y[i] = w > 1e-6 ? s / w : 0;
  }
  return y;
}

/** DC kaldır + tek kutuplu yüksek geçiren. */
function onIsle(x              , sr        )               {
  const y = new Float32Array(x.length);
  let ort = 0;
  for (let i = 0; i < x.length; i++) ort += x[i] ;
  ort /= Math.max(1, x.length);
  const a = Math.exp((-2 * Math.PI * AYAR.yuksekGecirHz) / sr);
  let py = 0;
  let px = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i]  - ort;
    py = a * (py + v - px);
    px = v;
    y[i] = py;
  }
  return y;
}

// ---------- FFT (radix-2, yerinde) ----------

const cosTab = new Map                                              ();
function twiddle(n        )                                       {
  let t = cosTab.get(n);
  if (!t) {
    const c = new Float64Array(n / 2);
    const s = new Float64Array(n / 2);
    for (let i = 0; i < n / 2; i++) {
      c[i] = Math.cos((2 * Math.PI * i) / n);
      s[i] = -Math.sin((2 * Math.PI * i) / n);
    }
    t = { c, s };
    cosTab.set(n, t);
  }
  return t;
}

export function fft(re              , im              )       {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const tr = re[i] ;
      re[i] = re[j] ;
      re[j] = tr;
      const ti = im[i] ;
      im[i] = im[j] ;
      im[j] = ti;
    }
  }
  const { c, s } = twiddle(n);
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const step = n / len;
    for (let i = 0; i < n; i += len) {
      for (let k = 0; k < half; k++) {
        const wr = c[k * step] ;
        const wi = s[k * step] ;
        const a = i + k;
        const b = a + half;
        const tr = re[b]  * wr - im[b]  * wi;
        const ti = re[b]  * wi + im[b]  * wr;
        re[b] = re[a]  - tr;
        im[b] = im[a]  - ti;
        re[a] = re[a]  + tr;
        im[a] = im[a]  + ti;
      }
    }
  }
}

// ---------- perde (YIN) ----------

/** Tek pencerede temel frekans. `s` çerçeve başı; pencere W=512, tau en çok sr/minHz. */
export function yin(x              , s        , sr        )                                 {
  const tauMin = Math.max(2, Math.floor(sr / AYAR.perdeMaxHz));
  const tauMax = Math.floor(sr / AYAR.perdeMinHz);
  const W = Math.min(512, x.length - s - tauMax);
  if (W < 128) return { f0: 0, netlik: 0 };
  const d = new Float64Array(tauMax + 1);
  for (let tau = 1; tau <= tauMax; tau++) {
    let sum = 0;
    for (let j = 0; j < W; j++) {
      const df = x[s + j]  - x[s + j + tau] ;
      sum += df * df;
    }
    d[tau] = sum;
  }
  const cm = new Float64Array(tauMax + 1);
  cm[0] = 1;
  let run = 0;
  for (let tau = 1; tau <= tauMax; tau++) {
    run += d[tau] ;
    cm[tau] = run > 0 ? (d[tau]  * tau) / run : 1;
  }
  let best = -1;
  for (let tau = tauMin; tau < tauMax; tau++) {
    if (cm[tau]  < AYAR.yinEsik) {
      while (tau + 1 < tauMax && cm[tau + 1]  < cm[tau] ) tau++;
      best = tau;
      break;
    }
  }
  if (best < 0) {
    let mn = Infinity;
    for (let tau = tauMin; tau < tauMax; tau++) {
      if (cm[tau]  < mn) {
        mn = cm[tau] ;
        best = tau;
      }
    }
  }
  if (best < 0) return { f0: 0, netlik: 0 };
  let tp = best;
  if (best > 1 && best < tauMax) {
    const a = cm[best - 1] ;
    const b = cm[best] ;
    const c = cm[best + 1] ;
    const den = a - 2 * b + c;
    if (Math.abs(den) > 1e-12) tp = best + (a - c) / (2 * den);
  }
  return { f0: sr / tp, netlik: Math.max(0, 1 - cm[best] ) };
}

// ---------- ana çözümleme ----------

const medyan = (v          )         => {
  if (!v.length) return 0;
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]  : (s[m - 1]  + s[m] ) / 2;
};

/** Geri sayımın son ~400 ms'sinden gürültü tabanı: 50 ms'lik blokların en sessizinin RMS'i (erken çıkan ses tabanı şişirmesin). */
export function gurultuTabani(pcm              , sr        )         {
  const blok = Math.max(8, Math.round(AYAR.gurultuBlokSn * sr));
  if (pcm.length < blok) return 0;
  let en = Infinity;
  for (let a = 0; a + blok <= pcm.length; a += blok) {
    let s = 0;
    for (let i = a; i < a + blok; i++) s += pcm[i]  * pcm[i] ;
    en = Math.min(en, Math.sqrt(s / blok));
  }
  return Math.min(en, AYAR.gurultuTavan);
}

/** Ham PCM'den (herhangi bir örnekleme hızı) öznitelik dizileri. `gurultu`: geri sayımda ölçülen RMS tabanı. */
export function analiz(ham              , sr        , gurultuHam = 0)     {
  const gurultu = Math.min(gurultuHam, AYAR.gurultuTavan);
  const bos = (sessiz         , tepe = 0)     => ({
    hop: AYAR.atlama / AYAR.analizHz,
    n: 0,
    aktifSn: 0,
    env: new Float32Array(0),
    pitch: new Float32Array(0),
    tini: new Float32Array(0),
    tonalOran: 0,
    vurus: 0,
    kirpma: 0,
    tepeRms: tepe,
    sessiz,
  });
  const fs = AYAR.analizHz;
  const x = onIsle(indir(ham, sr, fs), fs);
  const P = AYAR.pencere;
  const H = AYAR.atlama;
  const hop = H / fs;
  if (x.length < P) return bos(true);
  const nf = Math.floor((x.length - P) / H) + 1;
  const rms = new Float64Array(nf);
  let tepe = 0;
  for (let f = 0; f < nf; f++) {
    let s = 0;
    for (let i = f * H; i < f * H + P; i++) s += x[i]  * x[i] ;
    rms[f] = Math.sqrt(s / P);
    if (rms[f]  > tepe) tepe = rms[f] ;
  }
  if (tepe < AYAR.sessizRms || tepe < gurultu * AYAR.sessizGurultuKat) return bos(true, tepe);
  const esik = Math.max(AYAR.gurultuKatsayi * gurultu, AYAR.goreliEsik * tepe, AYAR.sessizRms * 0.5);
  let i0 = -1;
  let i1 = -1;
  for (let f = 0; f < nf; f++) {
    if (rms[f]  > esik) {
      if (i0 < 0) i0 = f;
      i1 = f;
    }
  }
  if (i0 < 0) return bos(true, tepe);
  const n = i1 - i0 + 1;
  const aktifSn = (n - 1) * hop + P / fs;

  // kırpma oranı: etkin bölgenin ham (düşürülmemiş) örneklerinde
  const rA = Math.floor(((i0 * H) / fs) * sr);
  const rB = Math.min(ham.length, Math.ceil(((i1 * H + P) / fs) * sr));
  let kirpik = 0;
  for (let i = rA; i < rB; i++) if (Math.abs(ham[i] ) >= AYAR.kirpmaEsik) kirpik++;
  const kirpma = rB > rA ? kirpik / (rB - rA) : 0;

  const env = new Float32Array(n);
  const pitch = new Float32Array(n).fill(NaN);
  const tini = new Float32Array(n * 3);
  const flux = new Float32Array(n);
  const cent = new Float64Array(n);
  const re = new Float64Array(P);
  const im = new Float64Array(P);
  const han = new Float64Array(P);
  for (let i = 0; i < P; i++) han[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (P - 1));
  const kA = Math.max(1, Math.floor((AYAR.bantAltHz * P) / fs));
  const kB = Math.min(P / 2 - 1, Math.ceil((AYAR.bantUstHz * P) / fs));
  let onceki                      = null;
  const sesli           = [];
  let etkin = 0;
  for (let k = 0; k < n; k++) {
    const f = i0 + k;
    const r = rms[f] ;
    const db = 20 * Math.log10(Math.max(r, 1e-9) / tepe);
    env[k] = Math.min(1, Math.max(0, (db + AYAR.envDb) / AYAR.envDb));
    const aktif = r > esik;
    for (let i = 0; i < P; i++) {
      re[i] = x[f * H + i]  * han[i] ;
      im[i] = 0;
    }
    fft(re, im);
    const mag = new Float64Array(kB + 1);
    let top = 0;
    let agir = 0;
    let logTop = 0;
    for (let b = kA; b <= kB; b++) {
      const m = Math.hypot(re[b] , im[b] );
      mag[b] = m;
      top += m;
      agir += m * ((b * fs) / P);
      logTop += Math.log(m + 1e-9);
    }
    const ort = top / (kB - kA + 1);
    tini[k * 3 + 2] = aktif && ort > 0 ? Math.exp(logTop / (kB - kA + 1)) / (ort + 1e-12) : 0; // flatness
    cent[k] = aktif && top > 0 ? Math.log2(agir / top) : NaN;
    let fl = 0;
    if (onceki && top > 0) {
      for (let b = kA; b <= kB; b++) fl += Math.max(0, mag[b]  - onceki[b] );
      fl /= top;
    }
    flux[k] = aktif ? Math.min(1, fl) : 0;
    onceki = mag;
    if (aktif) {
      etkin++;
      const y = yin(x, f * H, fs);
      if (y.netlik >= AYAR.netlik && y.f0 > 0) {
        pitch[k] = 12 * Math.log2(y.f0 / 440);
        sesli.push(pitch[k] );
      }
    }
  }
  const med = medyan(sesli);
  for (let k = 0; k < n; k++) if (!Number.isNaN(pitch[k] )) pitch[k] = pitch[k]  - med;
  // centroid z-skoru (yalnız etkin çerçeveler)
  const cv = Array.from(cent).filter((v) => !Number.isNaN(v));
  const cm = cv.length ? cv.reduce((a, b) => a + b, 0) / cv.length : 0;
  const cs = Math.max(0.15, Math.sqrt(cv.reduce((a, b) => a + (b - cm) ** 2, 0) / Math.max(1, cv.length)));
  for (let k = 0; k < n; k++) {
    tini[k * 3] = Number.isNaN(cent[k] ) ? 0 : (cent[k]  - cm) / cs / 2;
    tini[k * 3 + 1] = flux[k] ;
  }
  // vuruş sayısı: flux yerel tepeleri
  let vurus = 0;
  let son = -1e9;
  const ara = Math.max(1, Math.round(AYAR.onsetAralikSn / hop));
  for (let k = 1; k < n - 1; k++) {
    if (flux[k]  >= AYAR.onsetEsik && flux[k]  >= flux[k - 1]  && flux[k]  >= flux[k + 1]  && k - son >= ara) {
      vurus++;
      son = k;
    }
  }
  return { hop, n, aktifSn, env, pitch, tini, tonalOran: etkin ? sesli.length / etkin : 0, vurus, kirpma, tepeRms: tepe, sessiz: false };
}
