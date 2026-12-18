// Dalga karşılaştırması için baş ve sondaki sessizliği bulur. YALNIZ ekranda gösterim ve çalma içindir:
// puanlama (oznitelik.ts, puan.ts) bunu kullanmaz, puan sonucu değişmez.
// Eşikler puanlamadakilerle aynı sabitlerdir (AYAR.sessizRms, goreliEsik, gurultuKatsayi).
import { AYAR } from './ayar.js?v=e8c6bcf0';

                         
                                         
                                         
 

const CERCEVE_SN = 0.02;
const KENAR_SN = 0.03; // kırpılan kenarda kısa pay: ses "kesilmiş" görünmesin

/**
 * Etkin (sessizlik eşiğinin üstündeki) bölgenin örnek aralığı. Tamamen sessiz ya da çok kısa girişte null
 * (çağıran tam kaydı kullanır). `gurultu`: geri sayımda ölçülen RMS tabanı (yoksa 0).
 */
export function etkinAralik(pcm              , sr        , gurultu = 0)                {
  const cer = Math.max(8, Math.round(CERCEVE_SN * sr));
  if (!(sr > 0) || pcm.length < cer) return null;
  const nf = Math.floor(pcm.length / cer);
  const rms = new Float64Array(nf);
  let tepe = 0;
  for (let f = 0; f < nf; f++) {
    let s = 0;
    for (let i = f * cer; i < (f + 1) * cer; i++) s += pcm[i]  * pcm[i] ;
    rms[f] = Math.sqrt(s / cer);
    if (rms[f]  > tepe) tepe = rms[f] ;
  }
  const g = Math.min(gurultu, AYAR.gurultuTavan);
  if (tepe < AYAR.sessizRms || tepe < g * AYAR.sessizGurultuKat) return null;
  const esik = Math.max(AYAR.gurultuKatsayi * g, AYAR.goreliEsik * tepe, AYAR.sessizRms * 0.5);
  let i0 = -1;
  let i1 = -1;
  for (let f = 0; f < nf; f++) {
    if (rms[f]  > esik) {
      if (i0 < 0) i0 = f;
      i1 = f;
    }
  }
  if (i0 < 0) return null;
  const kenar = Math.round(KENAR_SN * sr);
  const bas = Math.max(0, i0 * cer - kenar);
  const son = Math.min(pcm.length, (i1 + 1) * cer + kenar);
  return son > bas ? { bas, son } : null;
}

/** Etkin bölgenin görünümü (kopya yok); etkin bölge bulunamazsa tam kayıt. */
export function kirpilmis(pcm              , a               )               {
  return a ? pcm.subarray(a.bas, a.son) : pcm;
}
