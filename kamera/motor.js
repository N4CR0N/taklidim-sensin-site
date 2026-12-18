// Kamera kaydı motoru (tarayıcı/WebView): ön kamera -> canvas (aynalı kare + görev şeridi + filigran) -> captureStream ->
// MediaRecorder. Ses: normal kayıtta mikrofon; dudak senkronunda mikrofon AÇILMAZ, klip ortak AudioContext üzerinden
// hem hoparlöre hem MediaStreamAudioDestinationNode'a gider. Ortak AudioContext kapatılmaz.
import { cal } from '../ses/cal.js?v=4ab5863e';
                                           
import { sesBaglami } from '../ses/kayit.js?v=4ab5863e';
                                                                  
import { onbellekSil } from './yerel.js?v=4ab5863e';
import { dosyaAdi, filigranYerlesim, gorevKirp, kareKirp, mimeSec, mimeTemel, PROFIL_YUKSEK, profilSec, satirlaraBol, seritYerlesim, uzantiOf } from './saf.js?v=4ab5863e';
                                       

/** Bu cihazda kamerayla kayıt yapılabilir mi? (Node ve eski WebView'da false.) */
export function kameraDestekli()          {
  try {
    return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement !== 'undefined' && 'captureStream' in HTMLCanvasElement.prototype;
  } catch {
    return false;
  }
}

export class KameraMotoru                  {
          akis                     = null;
          video                          = null;
          ctx2d                          ;
          profil         = PROFIL_YUKSEK;
          raf = 0;
          cizim = false;
          kareler           = [];
          satirlar           = [];
          kaydedici                       = null;
          parcalar         = [];
          hedef                                         = null;
          calar               = null;
          blob              = null;
          url                = null;
          mime = '';
  /** Dosya adı kayıt bitince bir kez üretilir: Galeriye kaydet ve Paylaş aynı önbellek dosyasını kullanır, Kapat/Tekrar çek onu siler. */
          ad = '';
                   gorev        ;

          canvas                   ;

  constructor(canvas                   , gorev        ) {
    this.canvas = canvas;
    const c = canvas.getContext('2d');
    if (!c) throw new Error('canvas yok');
    this.ctx2d = c;
    this.gorev = gorevKirp(gorev);
    this.boyutla(PROFIL_YUKSEK);
  }

  /** Dışarıdan (sonuç ekranı) kaydın blob'u: Galeriye kaydet / Paylaş için. */
  get kayit()                                                  {
    if (!this.blob) return null;
    return { blob: this.blob, ad: this.ad, mime: mimeTemel(this.mime || this.blob.type) };
  }

          boyutla(p        )       {
    this.profil = p;
    this.canvas.width = p.w;
    this.canvas.height = p.h;
    const s = seritYerlesim(p.w, p.h);
    this.ctx2d.font = `600 ${s.boyPx}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    this.satirlar = satirlaraBol(this.gorev, (t) => this.ctx2d.measureText(t).width, p.w - 2 * s.yanBosluk, s.maksSatir);
  }

  async onizlemeAc(o                       )                {
    this.kapat();
    this.akis = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: o.mikrofon, // dudak senkronunda false: mikrofon hiç istenmez
    });
    const v = document.createElement('video');
    v.muted = true; // önizleme sesi hoparlöre gitmesin (yankı)
    v.playsInline = true;
    v.srcObject = this.akis;
    this.video = v;
    await v.play();
    this.cizim = true;
    this.kareler = [];
    this.dongu();
  }

          dongu = ()       => {
    if (!this.cizim) return;
    this.ciz();
    this.raf = requestAnimationFrame(this.dongu);
  };

          ciz()       {
    const v = this.video;
    if (!v || v.readyState < 2) return;
    const { w, h } = this.profil;
    const c = this.ctx2d;
    const k = kareKirp(v.videoWidth, v.videoHeight, w, h);
    c.save();
    c.translate(w, 0);
    c.scale(-1, 1); // videoda da aynalı (selfie alışkanlığı)
    c.drawImage(v, k.sx, k.sy, k.sw, k.sh, 0, 0, w, h);
    c.restore();
    const s = seritYerlesim(w, h);
    if (this.satirlar.length) {
      c.fillStyle = s.arka;
      const sh = Math.round(s.boyPx * 1.35 * this.satirlar.length + s.boyPx * 0.9);
      c.fillRect(0, s.y, w, Math.min(sh, s.h * 2));
      c.fillStyle = '#fff';
      c.font = `600 ${s.boyPx}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
      c.textAlign = 'left';
      c.textBaseline = 'top';
      this.satirlar.forEach((t, i) => c.fillText(t, s.yanBosluk, s.y + s.boyPx * 0.45 + i * s.boyPx * 1.35));
    }
    const f = filigranYerlesim(w, h);
    c.save();
    c.globalAlpha = f.opaklik;
    c.font = `600 ${f.boyPx}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    c.textAlign = 'right';
    c.textBaseline = 'alphabetic';
    c.shadowColor = f.golge.renk;
    c.shadowBlur = f.golge.blur;
    c.shadowOffsetX = f.golge.dx;
    c.shadowOffsetY = f.golge.dy;
    c.fillStyle = '#fff';
    c.fillText(f.metin, w - f.sagKenar, h - f.altKenar);
    c.restore();
    const t = performance.now();
    this.kareler.push(t);
    while (this.kareler.length && t - this.kareler[0]  > 2000) this.kareler.shift();
  }

  /** Son 2 sn'deki çizim hızı; 2 sn dolmadıysa null. */
          olculenFps()                {
    const k = this.kareler;
    if (k.length < 2) return null;
    const sure = k[k.length - 1]  - k[0] ;
    return sure >= 1500 ? ((k.length - 1) * 1000) / sure : null;
  }

  async kayitBasla(o                                             )                {
    if (!this.akis) throw new Error('kamera açık değil');
    // Düşük kare hızında 480x854'e düş (kayıt başlamadan önce).
    const yeni = profilSec(this.profil, this.olculenFps(), false);
    if (yeni !== this.profil) this.boyutla(yeni);
    try {
      this.kaydediciKur(o.dudak);
    } catch (e) {
      if (this.profil.ad === 'dusuk') throw e;
      this.boyutla(profilSec(this.profil, null, true)); // yüksek profil kurulamadı: düşüğe dön ve bir kez daha dene
      this.kaydediciKur(o.dudak);
    }
    this.parcalar = [];
    this.kaydedici .start(1000);
    if (o.dudak && this.hedef) {
      // Klip, kayıt başladıktan sonra çalınır: hoparlöre ve kayda. Bitince kayıt süresi sınırı (klip + 0,5 sn) durdurur.
      const ctx = sesBaglami();
      if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
      this.calar = cal(o.dudak.pcm, o.dudak.sr, () => {}, this.hedef);
    }
  }

          kaydediciKur(dudak                   )       {
    this.sesiBirak(); // yeniden kurulumda önceki hedef düğümü kalmasın
    const cs = this.canvas.captureStream(this.profil.fps);
    if (dudak) {
      const ctx = sesBaglami();
      this.hedef = ctx.createMediaStreamDestination();
      this.hedef.stream.getAudioTracks().forEach((t) => cs.addTrack(t));
    } else {
      this.akis .getAudioTracks().forEach((t) => cs.addTrack(t));
    }
    this.mime = mimeSec((m) => MediaRecorder.isTypeSupported(m));
    const opt                       = { videoBitsPerSecond: this.profil.ad === 'yuksek' ? 2_500_000 : 1_200_000 };
    if (this.mime) opt.mimeType = this.mime;
    this.kaydedici = new MediaRecorder(cs, opt);
    if (!this.mime) this.mime = this.kaydedici.mimeType || 'video/webm';
    this.kaydedici.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) this.parcalar.push(e.data);
    };
  }

          sesiBirak()       {
    this.calar?.durdur();
    this.calar = null;
    if (this.hedef) {
      this.hedef.stream.getTracks().forEach((t) => t.stop());
      try {
        this.hedef.disconnect();
      } catch {
        /* zaten bağlı değil */
      }
      this.hedef = null;
    }
  }

          durdurKaydedici()                {
    const r = this.kaydedici;
    this.kaydedici = null;
    if (!r || r.state === 'inactive') return Promise.resolve();
    return new Promise((ok) => {
      r.onstop = () => ok();
      try {
        r.stop();
      } catch {
        ok();
      }
    });
  }

  async kayitDur()                       {
    await this.durdurKaydedici();
    this.sesiBirak();
    const blob = new Blob(this.parcalar, { type: mimeTemel(this.mime) });
    this.parcalar = [];
    if (blob.size === 0) throw new Error('kayit-bos');
    this.blob = blob;
    this.ad = dosyaAdi(uzantiOf(this.mime));
    this.url = URL.createObjectURL(blob);
    return { url: this.url, uzanti: uzantiOf(this.mime), mime: mimeTemel(this.mime), bayt: blob.size };
  }

  kayitAt()       {
    this.parcalar = [];
    const r = this.kaydedici;
    this.kaydedici = null;
    if (r && r.state !== 'inactive') {
      r.ondataavailable = null;
      try {
        r.stop();
      } catch {
        /* zaten durmuş */
      }
    }
    this.sesiBirak();
  }

  async sonucuSil()                {
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = null;
    this.blob = null;
    this.ad = '';
    await onbellekSil();
  }

  kapat()       {
    this.cizim = false;
    cancelAnimationFrame(this.raf);
    this.kayitAt();
    this.akis?.getTracks().forEach((t) => t.stop());
    this.akis = null;
    if (this.video) this.video.srcObject = null;
    this.video = null;
    // Ortak AudioContext'e (sesBaglami) dokunulmaz: başka ekranlar da kullanıyor.
  }
}
