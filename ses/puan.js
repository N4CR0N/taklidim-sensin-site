// Ses doğruluğu: kural tabanlı puan (Aşama 1). Saf fonksiyonlar; sabitler ayar.ts'deki AYAR'da.
// Orijinal ve taklit aynı `analiz` yolundan geçip buraya `Oz` olarak gelir.
import { AYAR } from './ayar.js?v=f0a1dca0';
                                        
import { analiz } from './oznitelik.js?v=f0a1dca0';
                                         

/** Sakoe-Chiba bantlı DTW; yol uzunluğuna bölünmüş ortalama maliyet döner. */
export function dtw(n        , m        , maliyet                                  , bant         = AYAR.bant)         {
  if (n === 0 || m === 0) return Infinity;
  const w = Math.max(Math.ceil(bant * Math.max(n, m)), Math.abs(n - m));
  const W = m + 1;
  const D = new Float64Array((n + 1) * W).fill(Infinity);
  const L = new Float64Array((n + 1) * W);
  D[0] = 0;
  for (let i = 1; i <= n; i++) {
    const merkez = (i * m) / n;
    const j0 = Math.max(1, Math.floor(merkez - w));
    const j1 = Math.min(m, Math.ceil(merkez + w));
    for (let j = j0; j <= j1; j++) {
      const a = D[(i - 1) * W + j - 1] ;
      const b = D[(i - 1) * W + j] ;
      const c = D[i * W + j - 1] ;
      let en = a;
      let from = (i - 1) * W + j - 1;
      if (b < en) {
        en = b;
        from = (i - 1) * W + j;
      }
      if (c < en) {
        en = c;
        from = i * W + j - 1;
      }
      if (en === Infinity) continue;
      D[i * W + j] = en + maliyet(i - 1, j - 1);
      L[i * W + j] = L[from]  + 1;
    }
  }
  const son = D[n * W + m] ;
  return son === Infinity ? Infinity : son / Math.max(1, L[n * W + m] );
}

                                                        

                          
                          
                                                    
               
               
 

                        
                                       
                      
               
                                                    
 

const yuzde = (s        )         => Math.round(Math.min(1, Math.max(0, s)) * 100);

export function egri(ham        )         {
  const e = AYAR.egri;
  return Math.round(e.taban + (e.tavan - e.taban) / (1 + Math.exp(-e.dik * (ham - e.orta))));
}

/** Oyuncunun taklidini (`kul`) orijinalle (`ref`) karşılaştırır. Her iki taraf `analiz`den gelir. */
export function karsilastir(ref    , kul    , profil        )        {
  if (kul.sessiz || kul.n === 0) return { puan: 0, alt: null, uyari: 'sessiz', ham: 0 };
  if (kul.aktifSn < AYAR.minAktifSn) return { puan: 0, alt: null, uyari: 'kisa', ham: 0 };
  if (ref.sessiz || ref.n === 0) return { puan: AYAR.egri.taban, alt: null, uyari: null, ham: 0 };

  // zarf (ritim)
  const dEnv = dtw(ref.n, kul.n, (i, j) => Math.abs(ref.env[i]  - kul.env[j] ));
  const sEnv = Math.exp(-AYAR.alfa.zarf * dEnv);
  const sVurus = (Math.min(ref.vurus, kul.vurus) + 1) / (Math.max(ref.vurus, kul.vurus) + 1);
  const ritim = (1 - AYAR.onsetPay) * sEnv + AYAR.onsetPay * sVurus;

  // perde: yalnız referans yeterince tonalse
  let ton                = null;
  if (ref.tonalOran >= AYAR.tonalMin) {
    const dP = dtw(ref.n, kul.n, (i, j) => {
      const a = ref.pitch[i] ;
      const b = kul.pitch[j] ;
      const an = Number.isNaN(a);
      const bn = Number.isNaN(b);
      if (an && bn) return 0;
      if (an || bn) return AYAR.perdeUyumsuzCeza;
      return Math.min(AYAR.perdeFarkSiniri, Math.abs(a - b));
    });
    ton = Math.exp(-AYAR.alfa.perde * dP);
  }

  // tını: centroid eğrisi + flux + flatness
  const dT = dtw(ref.n, kul.n, (i, j) => {
    let s = 0;
    for (let k = 0; k < 3; k++) s += AYAR.tiniAgirlik[k]  * Math.abs(ref.tini[i * 3 + k]  - kul.tini[j * 3 + k] );
    return s / 4;
  });
  const tini = Math.exp(-AYAR.alfa.tini * dT);

  // süre
  const oran = Math.min(ref.aktifSn, kul.aktifSn) / Math.max(ref.aktifSn, kul.aktifSn);
  const sure = Math.pow(oran, AYAR.sureUs);

  const w = AYAR.agirlik[profil];
  let top = w.ritim + w.tini + w.sure;
  let ham = w.ritim * ritim + w.tini * tini + w.sure * sure;
  if (ton !== null) {
    top += w.ton;
    ham += w.ton * ton;
  }
  ham /= top;
  let uyari        = null;
  if (kul.kirpma > AYAR.kirpmaOran) {
    ham *= AYAR.kirpmaCeza;
    uyari = 'kirpma';
  }
  return { puan: egri(ham), alt: { ritim: yuzde(ritim), ton: ton === null ? null : yuzde(ton), tini: yuzde(tini), sure: yuzde(sure) }, uyari, ham };
}

/** Kolaylık: ham PCM + gürültü tabanından doğrudan puan (orijinal `Oz` önceden hazırsa). */
export function puanla(ref    , pcm              , sr        , gurultu        , profil        )        {
  return karsilastir(ref, analiz(pcm, sr, gurultu), profil);
}
