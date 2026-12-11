// Mikrofon kaydı: moddan bağımsız, yeniden kullanılabilir. Ham PCM (Float32Array) + örnekleme hızı döner,
// seviye geri çağrısı verir. Ses ayarları (yankı/gürültü/otomatik kazanç) KAPALI istenir; gerçekte ne uygulandığı
// `ayarlar` (track.getSettings()) ile dışarı verilir. AudioWorklet kullanılır, yoksa ScriptProcessor yedeği.

                                
                             
                             
                            
                      
                        
 

                             
                    
                     
                                                               
                                    
                                
 

                                     
const ctxCtor = ()                   => {
  const g = globalThis                                                                           ;
  return g.AudioContext ?? g.webkitAudioContext ?? null;
};

/** Bu cihazda ses kaydı yapılabilir mi? (Node ve eski WebView'da false; çökme yok.) */
export function kayitDestekli()          {
  try {
    return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && !!ctxCtor();
  } catch {
    return false;
  }
}

let ortak                      = null;
/** Uygulama boyunca tek AudioContext (doğal örnekleme hızı); çalma ve kayıt bunu paylaşır. */
export function sesBaglami()               {
  const C = ctxCtor();
  if (!C) throw new Error('AudioContext yok');
  if (!ortak || ortak.state === 'closed') ortak = new C();
  return ortak;
}

/** Ekrandan çıkınca ortak bağlamı askıya alır (pil); çalma ve kayıt gerektiğinde yeniden başlatır. */
export function sesBaglaminiAskiyaAl()       {
  if (ortak && ortak.state === 'running') void ortak.suspend().catch(() => {});
}

/** İzin açıklaması onaylandıktan sonra izni ister ve mikrofonu hemen bırakır (kayıt ayrıca açılır). */
export async function izinIste()                {
  const s = await navigator.mediaDevices.getUserMedia({ audio: true });
  s.getTracks().forEach((t) => t.stop());
}

const workletHazir = new WeakSet                  ();

export class Kaydedici {
           sampleRate        ;
           ayarlar                      ;
  /** Kayıt arka plana geçme gibi bir nedenle kendiliğinden kesilirse çağrılır. */
  onKesinti                      = null;

          parcalar                 = [];
          toplam = 0;
          isaretler                         = {};
          bitti = false;
          kapat            ;

          constructor(sampleRate        , ayarlar                      , kapat            , parcalar                ) {
    this.sampleRate = sampleRate;
    this.ayarlar = ayarlar;
    this.kapat = kapat;
    this.parcalar = parcalar;
  }

  /**
   * Mikrofonu açar ve hemen kaydetmeye başlar. İzin/cihaz hatasında fırlatır (DOMException).
   * `iptalMi`: beklemelerden sonra true ise (kullanıcı vazgeçti, ekran değişti) akış hemen kapatılır ve
   * Error('iptal') fırlar. Sayfa gizliyken açılırsa akış kapatılır ve Error('arka-plan') fırlar.
   */
  static async ac(onSeviye                                      , iptalMi                )                     {
    if (!kayitDestekli()) throw new Error('desteklenmiyor');
    const ctx = sesBaglami();
    if (ctx.state === 'suspended') await ctx.resume();
    if (iptalMi?.()) throw new Error('iptal');
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        // eski Android WebView sürümleri için ek önlem (bilinmeyen kısıtlar yok sayılır)
        googEchoCancellation: false,
        googNoiseSuppression: false,
        googAutoGainControl: false,
      }                         ,
    });
    // Mikrofon açıldı: bundan sonra her çıkış yolunda (iptal, gizli sayfa, kurulum hatası) akış kapatılır.
    const gizli = ()          => typeof document !== 'undefined' && document.visibilityState === 'hidden';
    let tamam = false;
    let kay                   = null;
    let kaynak                                    = null;
    let sessiz                  = null;
    let dugum                   = null;
    let temizle             = () => {};
    const gorunurluk = ()       => {
      if (gizli() && kay && !kay.bitti) {
        kay.kes();
        kay.onKesinti?.();
      }
    };
    const kapat = ()       => {
      document.removeEventListener('visibilitychange', gorunurluk);
      try {
        temizle();
        kaynak?.disconnect();
        dugum?.disconnect();
        sessiz?.disconnect();
      } catch {
        /* zaten kopuk */
      }
      stream.getTracks().forEach((t) => t.stop());
    };
    try {
      if (iptalMi?.()) throw new Error('iptal');
      if (gizli()) throw new Error('arka-plan');
      const iz = stream.getAudioTracks()[0];
      const ayarlar = iz ? (iz.getSettings()                 ) : null;
      kaynak = ctx.createMediaStreamSource(stream);
      sessiz = ctx.createGain();
      sessiz.gain.value = 0;
      sessiz.connect(ctx.destination);
      const parcalar                 = [];
      const al = (c              )       => {
        if (!kay || kay.bitti) return;
        parcalar.push(c);
        kay.toplam += c.length;
        if (onSeviye) {
          let s = 0;
          let t = 0;
          for (let i = 0; i < c.length; i++) {
            const v = Math.abs(c[i] );
            s += v * v;
            if (v > t) t = v;
          }
          onSeviye(Math.sqrt(s / Math.max(1, c.length)), t);
        }
      };
      try {
        if (!ctx.audioWorklet || typeof AudioWorkletNode === 'undefined') throw new Error('worklet yok');
        if (!workletHazir.has(ctx)) {
          await ctx.audioWorklet.addModule(new URL('ses-isci.js', document.baseURI).href);
          workletHazir.add(ctx);
        }
        const w = new AudioWorkletNode(ctx, 'kayit-isci', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1 });
        w.port.onmessage = (e                            ) => al(e.data);
        kaynak.connect(w);
        w.connect(sessiz);
        dugum = w;
        temizle = () => {
          w.port.postMessage('dur'); // işçi process() içinden false döner ve serbest kalır
          w.port.onmessage = null;
        };
      } catch {
        // yedek: ScriptProcessor (eski WebView)
        const sp = ctx.createScriptProcessor(4096, 1, 1);
        sp.onaudioprocess = (e) => al(new Float32Array(e.inputBuffer.getChannelData(0)));
        kaynak.connect(sp);
        sp.connect(sessiz);
        dugum = sp;
        temizle = () => {
          sp.onaudioprocess = null;
        };
      }
      kay = new Kaydedici(ctx.sampleRate, ayarlar, kapat, parcalar);
      document.addEventListener('visibilitychange', gorunurluk);
      // addModule beklerken iptal edilmiş ya da sayfa gizlenmiş olabilir
      if (iptalMi?.()) throw new Error('iptal');
      if (gizli()) throw new Error('arka-plan');
      tamam = true;
      return kay;
    } finally {
      if (!tamam) {
        if (kay) kay.bitti = true;
        kapat();
      }
    }
  }

  /** Şu ana kadarki örnek sayısına ad koyar (ör. gürültü ölçümü başlangıcı). */
  isaretle(ad        )       {
    this.isaretler[ad] = this.toplam;
  }

  /** Kaydı keser ve mikrofonu (track.stop) bırakır; bir kez çalışır. */
          kes()       {
    if (this.bitti) return;
    this.bitti = true;
    this.kapat(); // mikrofon bırakılır (track.stop)
  }

  /** Kaydı bitirir, mikrofonu bırakır ve PCM'i döner. */
  durdur()             {
    this.kes();
    const pcm = new Float32Array(this.toplam);
    let o = 0;
    for (const p of this.parcalar) {
      pcm.set(p, o);
      o += p.length;
    }
    this.parcalar = [];
    return { pcm, sampleRate: this.sampleRate, isaretler: this.isaretler, ayarlar: this.ayarlar };
  }

  /** Kaydı atar (sonuç yok), mikrofonu bırakır. */
  iptal()       {
    this.kes();
    this.parcalar = [];
  }
}

/** Tanı satırı: istenen ayarlar gerçekten kapandı mı? */
export function ayarOzeti(a                      )         {
  if (!a) return 'Ses ayarları okunamadı.';
  const d = (v                     )         => (v === undefined ? '?' : v ? 'açık' : 'kapalı');
  return `Yankı ${d(a.echoCancellation)} · Gürültü bastırma ${d(a.noiseSuppression)} · Otomatik kazanç ${d(a.autoGainControl)}`;
}
