// Ses dosyası çözme, çalma ve dalga formu tepeleri (tarayıcı/WebView; Node'da çağrılmaz).
import { sesBaglami } from './kayit.js?v=a854c24b';

                        
                            
             
 

/** Ses dosyasını çözer (cihazın kendi kod çözücüsü), kanalları tek kanala indirir. */
export async function yukle(url        )                 {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`ses dosyası açılamadı (${r.status})`);
  const ham = await r.arrayBuffer();
  const ctx = sesBaglami();
  const buf = await ctx.decodeAudioData(ham);
  const mono = new Float32Array(buf.length);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const ch = buf.getChannelData(c);
    for (let i = 0; i < ch.length; i++) mono[i] = mono[i]  + ch[i]  / buf.numberOfChannels;
  }
  return { pcm: mono, sr: buf.sampleRate };
}

                        
                 
                           
                  
               
 

/** Mono PCM'i çalar; bitince `bitti` çağrılır (durdur() ile kesilince de). */
export function cal(pcm              , sr        , bitti            , ek            )        {
  const ctx = sesBaglami();
  if (ctx.state === 'suspended') void ctx.resume();
  const buf = ctx.createBuffer(1, pcm.length, sr);
  buf.copyToChannel(pcm                             , 0);
  const kaynak = ctx.createBufferSource();
  kaynak.buffer = buf;
  kaynak.connect(ctx.destination);
  if (ek) kaynak.connect(ek); // kamera kaydı: klip hem hoparlöre hem kayda gider
  const t0 = ctx.currentTime;
  let son = false;
  const bit = ()       => {
    if (son) return;
    son = true;
    bitti();
  };
  kaynak.onended = bit;
  kaynak.start();
  return {
    sure: pcm.length / sr,
    konum: () => (son ? pcm.length / sr : Math.min(pcm.length / sr, ctx.currentTime - t0)),
    durdur: () => {
      try {
        kaynak.onended = null;
        kaynak.stop();
        kaynak.disconnect();
      } catch {
        /* zaten durmuş */
      }
      bit();
    },
  };
}

/** Dalga formu: her sütun için [en düşük, en yüksek] (2 * kolon uzunluğunda). */
export function tepeler(pcm              , kolon        )               {
  const o = new Float32Array(kolon * 2);
  const adim = pcm.length / kolon;
  for (let k = 0; k < kolon; k++) {
    let mn = 0;
    let mx = 0;
    const a = Math.floor(k * adim);
    const b = Math.min(pcm.length, Math.max(a + 1, Math.floor((k + 1) * adim)));
    for (let i = a; i < b; i++) {
      const v = pcm[i] ;
      if (v < mn) mn = v;
      if (v > mx) mx = v;
    }
    o[k * 2] = mn;
    o[k * 2 + 1] = mx;
  }
  return o;
}
