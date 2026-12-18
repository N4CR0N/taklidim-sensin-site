// "Ses doğruluğu" (Deneme) akışı: kart seç -> orijinali dinle -> 3-2-1 -> kayıt -> puan -> kendi kaydını dinle.
// Cihaz işleri (mikrofon, çalma) burada; HTML sesviews.ts'de; ölçüm src/ses/'de. Kayıtlar yalnız bellekte.
import { SES_EFEKT, SES_KARTLARI } from '../data/ses.js?v=e8c6bcf0';
import { cal, tepeler, yukle } from '../ses/cal.js?v=e8c6bcf0';
                                                  
import { ayarOzeti, izinIste, Kaydedici, kayitDestekli, sesBaglaminiAskiyaAl } from '../ses/kayit.js?v=e8c6bcf0';
import { analiz, gurultuTabani } from '../ses/oznitelik.js?v=e8c6bcf0';
                                              
import { etkinAralik, kirpilmis } from '../ses/kirp.js?v=e8c6bcf0';
                                             
import { karsilastir } from '../ses/puan.js?v=e8c6bcf0';
import { GERI_SAYIM_SN, KAYIT_SN, yeniSes } from './sesviews.js?v=e8c6bcf0';
import { bitti, hedefSec, kayitHakki, kayitSayildi, meydanMi, siradakiKart, sesKurulumHata, tekrarHakki, turuBitir, yeniSesOyun } from '../ses/oyun.js?v=e8c6bcf0';
import { rekorOku, rekorYaz } from '../ses/rekor.js?v=e8c6bcf0';
                                                 
import { atisSayaci, sayiGoster } from './geri.js?v=e8c6bcf0';
import { kameraAcikMi } from '../kamera/durum.js?v=e8c6bcf0';
                                                        
                                              

                              
                 
                    
               
                                                                                           
                                       
 

export const ses           = yeniSes();

/** Çok oyunculu oyun için bekleyen kurulum (main.ts doğrular, sonra `sesOyunBasla` işleyicisi başlatır). */
let bekleyen                    = null;
export function sesKurulumAyarla(k            )       {
  bekleyen = { names: [...k.names], rounds: k.rounds, scores: k.scores, puanlama: k.puanlama };
}

                               
         
                            
                    
                                                                                                           
 
const onbellek = new Map               ();
let calan               = null;
let rec                   = null;
let kendi                                                                  = null;
let calanKim                         = null; // sonuç ekranında imleç hangi dalgada ilerler
let zamanlar           = [];
let belirteç = 0; // her akışa yeni değer; eski akışın geri çağrıları etkisiz kalır
let animId = 0;
let atis = atisSayaci(); // geri sayımda her sayı için tek atış: aynı sayı yeniden çizilince ikinci atış olmaz

const temizZaman = ()       => {
  zamanlar.forEach((t) => window.clearTimeout(t));
  zamanlar = [];
};

const ARKA_PLAN = 'Uygulama arka plana geçtiği için kayıt durdu. Yeniden deneyin.';

/** Kullanıcının kaydını (PCM), puanını ve "kaydın var" durumunu bellekten bırakır. */
function kaydiBirak()       {
  kendi = null;
  kendiTepe.tepe = null;
  kendiTepe.kolon = 0;
  ses.kayitVar = false;
  ses.sonuc = null;
  ses.rekorYeni = null;
}

/** Sonuç ekranındaki oynat/durdur düğmeleri ve imleçler: ekran yeniden çizilmeden (puan sayacı ve efektler yeniden başlamasın) güncellenir. */
function calmaGorunumu()       {
  if (typeof document === 'undefined') return; // Node testleri
  const dugme = (id        , calar         )       => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('caliyor', calar);
    el.setAttribute('aria-label', (calar ? el.dataset.durdur : el.dataset.oynat) ?? '');
  };
  dugme('ses-cal-orj', ses.caliyor);
  dugme('ses-cal-kendi', ses.kendiCaliyor);
  if (!ses.caliyor) imlecGizle('ses-imlec');
  if (!ses.kendiCaliyor) imlecGizle('ses-imlec-kendi');
}

function imlecGizle(id        )       {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(id);
  if (el) el.style.opacity = '0';
}

function durdurCalan()       {
  calan?.durdur();
  calan = null;
  ses.caliyor = false;
  ses.kendiCaliyor = false;
  calanKim = null;
  cancelAnimationFrame(animId);
  calmaGorunumu();
}

/** Ekrandan çıkınca: çalma durur, mikrofon bırakılır, kayıt belleği atılır. */
export function sesBirak()       {
  belirteç++;
  temizZaman();
  durdurCalan();
  rec?.iptal();
  rec = null;
  kaydiBirak();
  onbellek.clear(); // çözülmüş orijinal sesler (kart başına en çok ~1 MB)
  sesBaglaminiAskiyaAl(); // her girişte yeni bağlam açılmaz; çıkınca askıya alınır
  Object.assign(ses, yeniSes(), { izinGoruldu: ses.izinGoruldu });
}

const hataMetni = (e         )         => {
  const ad = (e                     )?.name ?? '';
  if (ad === 'NotAllowedError' || ad === 'SecurityError') return 'Mikrofon izni verilmedi. Cihazın uygulama ayarlarından izin verip yeniden deneyebilirsiniz.';
  if (ad === 'NotFoundError' || ad === 'OverconstrainedError') return 'Bu cihazda mikrofon bulunamadı.';
  if (ad === 'NotReadableError') return 'Mikrofon başka bir uygulama tarafından kullanılıyor olabilir. Diğer uygulamayı kapatıp yeniden deneyin.';
  if ((e         )?.message === 'desteklenmiyor') return 'Bu cihazda ses kaydı desteklenmiyor.';
  if ((e         )?.message === 'arka-plan') return ARKA_PLAN;
  return `Kayıt başlatılamadı${ad ? ` (${ad})` : ''}. Yeniden deneyin.`;
};

/** Rekor deposu: erişim hatasında (gizli mod, kapalı depo) null; rekor.ts null ile de çökmez. */
function depo()                 {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const kartOf = ()                                       => SES_KARTLARI.find((k) => k.id === ses.kart) ?? null;

/** Tepe değerlerinden dalga çizer (orijinal ve oyuncu kaydı aynı işlevi kullanır). */
function dalgaCiz(c                   , pcm              , renk        , onb                                              )       {
  const oran = window.devicePixelRatio || 1;
  const w = Math.max(40, Math.floor(c.clientWidth * oran));
  const yuk = Math.max(40, Math.floor(c.clientHeight * oran));
  c.width = w;
  c.height = yuk;
  if (!onb.tepe || onb.kolon !== w) {
    onb.tepe = tepeler(pcm, w);
    onb.kolon = w;
  }
  const tepe = onb.tepe;
  let en = 0.05;
  for (let i = 0; i < tepe.length; i++) en = Math.max(en, Math.abs(tepe[i] ));
  const g = c.getContext('2d');
  if (!g) return;
  g.clearRect(0, 0, w, yuk);
  g.fillStyle = renk;
  const orta = yuk / 2;
  for (let x = 0; x < w; x++) {
    const mn = (tepe[x * 2]  / en) * orta;
    const mx = (tepe[x * 2 + 1]  / en) * orta;
    g.fillRect(x, orta - mx, 1, Math.max(1, mx - mn));
  }
}

const kendiTepe                                               = { tepe: null, kolon: 0 };

function cizDalga()       {
  const c = document.querySelector                   ('canvas[data-dalga]');
  const h = ses.kart ? onbellek.get(ses.kart) : null;
  if (c && h) {
    if (c.hasAttribute('data-kirp')) {
      // sonuç ekranı: sessizlik kırpılmış bölüm kutunun tamamına yayılır (kart ekranı tam sesi gösterir)
      dalgaCiz(c, kirpilmis(h.pcm, h.aralik), '#7B4BC9', { tepe: null, kolon: 0 });
    } else {
      const onb = { tepe: h.tepe, kolon: h.tepeKolon };
      dalgaCiz(c, h.pcm, '#7B4BC9', onb);
      h.tepe = onb.tepe;
      h.tepeKolon = onb.kolon;
    }
  }
  // Oyuncunun kaydı (varsa): orijinalin altında, ayırt edici renkte. Kayıt yoksa çizilmez, hata vermez.
  const ck = document.querySelector                   ('canvas[data-dalga-kendi]');
  if (ck && kendi) dalgaCiz(ck, kirpilmis(kendi.pcm, kendi.aralik), '#0E7A6D', kendiTepe);
}

function imlecDongusu()       {
  cancelAnimationFrame(animId);
  const adim = ()       => {
    // Sonuç ekranında iki dalga var: imleç yalnız çalan dalgada; kart ekranında tek imleç (ses-imlec).
    const kendiMi = calanKim === 'kendi';
    const el = document.getElementById(kendiMi ? 'ses-imlec-kendi' : 'ses-imlec');
    if (calan && (kendiMi ? ses.kendiCaliyor : ses.caliyor) && el) {
      const o = calan.sure > 0 ? calan.konum() / calan.sure : 0;
      el.style.left = `${Math.min(100, o * 100)}%`;
      el.style.opacity = '1';
      animId = requestAnimationFrame(adim);
    } else {
      imlecGizle('ses-imlec');
      imlecGizle('ses-imlec-kendi');
    }
  };
  animId = requestAnimationFrame(adim);
}

/** main.ts her çizimden sonra çağırır: kanvas ve sayaç animasyonları DOM'a bağlanır. */
export function sesSonrasi()       {
  cizDalga();
  const sayiEl = document.getElementById('ses-sayi');
  if (sayiEl && ses.evre === 'geri' && atis.gir(ses.sayac)) sayiEl.classList.add('atis'); // yeni sayı: bir atış; yeniden çizimde tekrarlanmaz
  if (ses.caliyor || ses.kendiCaliyor) imlecDongusu();
  const p = document.getElementById('ses-puan');
  if (p && p.dataset.hedef && !p.dataset.say) {
    p.dataset.say = '1';
    const hedef = Number(p.dataset.hedef);
    const t0 = performance.now();
    const sure = 600;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const adim = (t        )       => {
      const o = reduce ? 1 : Math.min(1, (t - t0) / sure);
      const el = document.getElementById('ses-puan');
      if (!el) return;
      el.textContent = String(Math.round(hedef * (1 - Math.pow(1 - o, 3))));
      if (o < 1) requestAnimationFrame(adim);
    };
    p.textContent = '0';
    requestAnimationFrame(adim);
  }
}

/** Alkış: oynatıcı `calan`da saklanır; durdurCalan ile kesilebilir. Beklerken akış değiştiyse çalmaz. */
async function efektCal(tok        )                {
  if (!SES_EFEKT.alkis) return;
  try {
    const y = await yukle(`sesler/${SES_EFEKT.alkis}`);
    if (tok !== belirteç) return;
    durdurCalan();
    const c = cal(y.pcm, y.sr, () => {
      if (calan === c) calan = null;
    });
    calan = c;
  } catch {
    /* efekt isteğe bağlı */
  }
}

export function sesHandlers(b             )                                            {
  const hata = (m        )       => {
    sesBirakKayit();
    durdurCalan();
    kaydiBirak();
    ses.hata = m;
    ses.evre = 'hata';
    b.render();
  };
  function sesBirakKayit()       {
    belirteç++;
    temizZaman();
    rec?.iptal();
    rec = null;
  }

  /** Oyunda sıradaki oyuncunun kartını hazırlar (orijinal ses çözülür); önceki kayıt zaten atılmıştır. */
  async function sonrakiKart()                {
    const id = ses.oyun ? siradakiKart(ses.oyun) : null;
    ses.sonuc = null;
    ses.evre = 'kart';
    ses.cikis = false;
    if (!id) return b.render();
    await hazirla(id);
  }

  async function hazirla(id        )                {
    const k = SES_KARTLARI.find((x) => x.id === id);
    if (!k) return;
    const tok = belirteç;
    ses.kart = id;
    ses.rekor = ses.oyun && meydanMi(ses.oyun) ? rekorOku(depo(), id) : null;
    if (onbellek.has(id)) {
      ses.hazir = true;
      ses.yukleniyor = false;
      b.render();
      return;
    }
    ses.hazir = false;
    ses.yukleniyor = true;
    b.render();
    try {
      const y = await yukle(`sesler/${k.dosya}`);
      // Aynı kod yolu: orijinal de `analiz`den geçer (kayıttaki gibi cihazda).
      const oz = analiz(y.pcm, y.sr, 0);
      if (tok !== belirteç) return; // ekrandan çıkıldıysa çözülmüş ses önbelleğe girmez
      onbellek.set(id, { ...y, oz, tepe: null, tepeKolon: 0, aralik: etkinAralik(y.pcm, y.sr) });
      if (ses.kart !== id) return;
      ses.hazir = true;
      ses.yukleniyor = false;
      b.render();
    } catch {
      if (tok !== belirteç) return;
      ses.yukleniyor = false;
      ses.hata = 'Bu ses dosyası açılamadı.';
      ses.evre = 'hata';
      b.render();
    }
  }

  async function geriSayim()                {
    if (kameraAcikMi()) return; // iki kayıt aynı anda mikrofon istemez
    durdurCalan(); // çalarken mikrofon açılmaz
    sesBirakKayit();
    kaydiBirak();
    const tok = ++belirteç;
    atis = atisSayaci();
    ses.evre = 'geri';
    ses.sayac = GERI_SAYIM_SN;
    ses.tani = '';
    b.render();
    let r           ;
    try {
      r = await Kaydedici.ac((rms) => {
        const el = document.getElementById('ses-seviye');
        if (el) el.style.width = `${Math.round(Math.min(1, Math.max(0, (20 * Math.log10(Math.max(rms, 1e-6)) + 50) / 45)) * 100)}%`;
      }, () => tok !== belirteç);
    } catch (e) {
      if (tok === belirteç) hata(hataMetni(e));
      return;
    }
    if (tok !== belirteç) {
      r.iptal();
      return;
    }
    rec = r;
    ses.tani = `${ayarOzeti(r.ayarlar)} · ${r.sampleRate} Hz`;
    r.onKesinti = () => {
      if (tok === belirteç) hata(ARKA_PLAN);
    };
    const sayi = (n        )       => {
      ses.sayac = n;
      const el = document.getElementById('ses-sayi');
      atis.gir(n); // bu sayının atışı yapıldı sayılır: sonraki yeniden çizim ikinci atış başlatmaz
      if (el) sayiGoster(el, n); // sayı değişince tek atış
    };
    const t = (ms        , f            )       => {
      zamanlar.push(window.setTimeout(() => tok === belirteç && f(), ms));
    };
    const BIR = 1000;
    t(BIR, () => sayi(2));
    t(2 * BIR, () => sayi(1));
    // geri sayımın son ~400 ms'si: gürültü tabanı
    t(GERI_SAYIM_SN * BIR - 400, () => {
      durdurCalan(); // gürültü tabanı ölçülürken hiçbir oynatma sürmez
      r.isaretle('gurultu');
    });
    t(GERI_SAYIM_SN * BIR, () => {
      r.isaretle('konus');
      ses.evre = 'kayit';
      b.render();
      const t0 = performance.now();
      const kalan = ()       => {
        const el = document.getElementById('ses-kalan');
        const sn = Math.max(0, KAYIT_SN - (performance.now() - t0) / 1000);
        if (el) el.textContent = `${sn.toFixed(1).replace('.', ',')} sn`;
        if (tok === belirteç && ses.evre === 'kayit') requestAnimationFrame(kalan);
      };
      requestAnimationFrame(kalan);
    });
    t((GERI_SAYIM_SN + KAYIT_SN) * BIR, () => bitir(r));
  }

  function bitir(r           )       {
    const k = kartOf();
    const h = k ? onbellek.get(k.id) : null;
    const s = r.durdur();
    rec = null;
    ses.evre = 'analiz';
    b.render();
    const tok = belirteç;
    window.setTimeout(() => {
      if (tok !== belirteç || !k || !h) return;
      const bas = s.isaretler.konus ?? 0;
      const gb = s.isaretler.gurultu ?? 0;
      const konus = s.pcm.subarray(bas);
      const gur = s.pcm.subarray(gb, Math.max(gb, bas));
      const gr = gurultuTabani(gur, s.sampleRate);
      ses.sonuc = karsilastir(h.oz, analiz(konus, s.sampleRate, gr), k.profil);
      if (ses.oyun) {
        const once = ses.oyun;
        ses.oyun = kayitSayildi(once, ses.sonuc);
        // Meydan okuma: puanlanan her deneme ses rekoruyla karşılaştırılır (sessiz/kısa kayıt sayılmaz).
        if (meydanMi(ses.oyun) && ses.oyun.deneme > once.deneme) {
          const r = rekorYaz(depo(), k.id, ses.sonuc.puan);
          ses.rekor = r.yeni;
          ses.rekorYeni = r.kirildi && r.onceki !== null ? { onceki: r.onceki, yeni: r.yeni } : null;
        }
      }
      kendi = { pcm: new Float32Array(konus), sr: s.sampleRate, aralik: etkinAralik(konus, s.sampleRate, gr) };
      kendiTepe.tepe = null;
      ses.kayitVar = true;
      ses.evre = 'sonuc';
      b.render();
      // Gizli skorda alkış/efekt puanı ele vermesin.
      if (ses.sonuc.puan >= 75 && (!ses.oyun || ses.oyun.scores === 'open')) void efektCal(tok);
    }, 30);
  }

  const handlers                                            = {
    /** Uygulama arka plana geçti (Android appStateChange): kayıt ve çalma durur. */
    sesArka: () => {
      // Geri sayım ya da kayıt: mikrofon açılmış ya da açılmayı bekliyor olabilir (rec henüz null); her durumda iptal.
      if (ses.evre === 'geri' || ses.evre === 'kayit' || rec) hata(ARKA_PLAN);
      else {
        belirteç++; // bekleyen alkış/izin geri çağrıları etkisiz kalır
        const caliyordu = ses.caliyor || ses.kendiCaliyor || calan !== null;
        durdurCalan();
        sesBaglaminiAskiyaAl();
        // Oyunda kart sesi yüklenirken iptal edildiyse oyun takılmasın: yeniden yükle.
        if (ses.oyun && ses.evre === 'kart' && ses.yukleniyor && ses.kart) void hazirla(ses.kart);
        else if (caliyordu) b.render();
      }
    },
    sesAc: () => {
      sesBirak();
      b.render();
    },
    sesGeri: () => {
      if (ses.oyun && ses.cikis) return handlers.sesCikisVazgec({}); // onay açıkken geri tuşu onayı kapatır, yeniden açmaz
      if (ses.oyun && ses.evre === 'sonuc') {
        // Sonuç ekranından kayıt atılıp kart ekranına dönülmez: tur kapanmadan yeni kayıt tekrar hakkını deler.
        ses.cikis = true;
        b.render();
        return;
      }
      if (ses.evre === 'kart') {
        if (ses.oyun) {
          ses.cikis = true; // oyundan çıkış onayı
          b.render();
          return;
        }
        sesBirak();
        b.menu();
        return;
      }
      sesBirakKayit(); // izin beklerken geri dönülürse belirteç artar, gelen izin akışı kapatılır
      durdurCalan();
      kaydiBirak();
      ses.evre = 'kart';
      ses.hata = null;
      if (ses.oyun && !ses.hazir && ses.kart) void hazirla(ses.kart); // kart sesi açılamadıysa yeniden dene
      else b.render();
    },
    sesKart: (d) => {
      sesBirakKayit(); // bekleyen alkış ve izin geri çağrılarını geçersiz kılar
      durdurCalan();
      kaydiBirak(); // başka karta geçince önceki kaydın izi kalmaz
      void hazirla(String(d.id ?? ''));
    },
    sesDinle: () => {
      if (ses.evre !== 'kart' && ses.evre !== 'sonuc') return; // kayıt ölçümü sırasında oynatma yok
      const h = ses.kart ? onbellek.get(ses.kart) : null;
      if (!h) return;
      if (ses.caliyor) {
        durdurCalan();
        if (ses.evre === 'kart') b.render();
        return;
      }
      durdurCalan();
      const sonuc = ses.evre === 'sonuc';
      ses.caliyor = true;
      calanKim = 'orj';
      // sonuç ekranında kırpılmış bölüm çalar (dalgayla ve imleçle aynı aralık)
      const c = cal(sonuc ? kirpilmis(h.pcm, h.aralik) : h.pcm, h.sr, () => {
        if (calan !== c) return; // yerini başka ses aldıysa durum ona ait
        ses.caliyor = false;
        calan = null;
        calanKim = null;
        if (ses.evre === 'kart') b.render();
        else calmaGorunumu();
      });
      calan = c;
      if (sonuc) {
        calmaGorunumu();
        imlecDongusu();
      } else b.render();
    },
    /** Meydan okuma: hedef yüzdeyi seçer (ilk denemeden önce). */
    sesHedef: (d) => {
      if (!ses.oyun || ses.evre !== 'kart') return;
      ses.oyun = hedefSec(ses.oyun, Number(d.v));
      b.render();
    },
    /** Dudak senkronu: klip hoparlörden çalınır ve kameraya kaydedilir; mikrofon açılmaz. */
    dudakCek: () => {
      if (ses.evre !== 'kart' || kameraAcikMi()) return;
      const h = ses.kart ? onbellek.get(ses.kart) : null;
      const k = SES_KARTLARI.find((x) => x.id === ses.kart);
      if (!h || !k) return;
      durdurCalan();
      sesBirakKayit();
      b.kamera?.({ gorev: `Dudak senkronu: ${k.ad}`, dudak: { pcm: h.pcm, sr: h.sr, sure: h.pcm.length / h.sr } });
    },
    sesTaklit: () => {
      if (kameraAcikMi()) return; // kamera katmanı açıkken mikrofon kaydı başlamaz
      if (ses.oyun && !kayitHakki(ses.oyun)) return; // turda tekrar hakkı bittiyse yeni kayıt başlamaz
      if (!kayitDestekli()) return hata('Bu cihazda ses kaydı desteklenmiyor.');
      durdurCalan();
      if (!ses.izinGoruldu) {
        ses.evre = 'aciklama';
        b.render();
      } else void geriSayim();
    },
    sesIzin: async () => {
      const tok = belirteç;
      try {
        await izinIste();
      } catch (e) {
        if (tok !== belirteç || ses.evre !== 'aciklama') return; // vazgeçilmiş akışta hata ekranı açılmaz
        return hata(hataMetni(e));
      }
      // İzin beklenirken vazgeçildi, geri dönüldü, ekran ya da kart değişti: kayıt başlamaz (izinIste akışı zaten kapattı).
      if (tok !== belirteç || ses.evre !== 'aciklama') return;
      ses.izinGoruldu = true;
      void geriSayim();
    },
    sesVazgec: () => {
      sesBirakKayit();
      durdurCalan();
      kaydiBirak();
      ses.evre = 'kart';
      b.render();
    },
    sesTekrar: () => {
      if (ses.oyun && !(ses.sonuc && tekrarHakki(ses.oyun, ses.sonuc))) return; // turda tek tekrar hakkı
      durdurCalan();
      kaydiBirak();
      void geriSayim();
    },
    sesBaska: () => {
      sesBirakKayit();
      durdurCalan();
      kaydiBirak();
      ses.kart = null;
      ses.hazir = false;
      ses.evre = 'kart';
      b.render();
    },
    /** Çok oyunculu: kurulumdan oyunu başlatır (ilk oyuncunun kartı). */
    sesOyunBasla: () => {
      const k = bekleyen;
      if (!k) return;
      sesBirak();
      if (sesKurulumHata(k, SES_KARTLARI.length)) return b.menu();
      ses.oyun = yeniSesOyun(k, SES_KARTLARI.map((x) => x.id));
      void sonrakiKart();
    },
    /** Puan oyuncunun toplamına eklenir (oylama yok); kayıt bellekten atılır; sıradaki oyuncu ya da sonuç. */
    sesSonraki: () => {
      if (!ses.oyun || ses.evre !== 'sonuc' || !ses.sonuc) return;
      const s = ses.sonuc;
      sesBirakKayit();
      durdurCalan();
      kaydiBirak(); // önceki oyuncunun kaydı sıradakine geçmeden silinir
      ses.oyun = turuBitir(ses.oyun, s);
      if (bitti(ses.oyun)) {
        ses.evre = 'final';
        b.render();
        return;
      }
      void sonrakiKart();
    },
    sesCikisVazgec: () => {
      ses.cikis = false;
      b.render();
    },
    sesCikisTamam: () => {
      sesBirak();
      b.menu();
    },
    sesMenu: () => {
      sesBirak();
      b.menu();
    },
    sesYeniden: () => {
      const o = ses.oyun;
      if (!o) return;
      bekleyen = { names: [...o.names], rounds: o.rounds, scores: o.scores, puanlama: o.puanlama };
      sesBirak();
      ses.oyun = yeniSesOyun(bekleyen, SES_KARTLARI.map((x) => x.id));
      void sonrakiKart();
    },
    sesKendi: () => {
      if (!kendi || ses.evre !== 'sonuc') return;
      if (ses.kendiCaliyor) {
        durdurCalan(); // düğme ve imleç yerinde güncellenir
        return;
      }
      durdurCalan();
      ses.kendiCaliyor = true;
      calanKim = 'kendi';
      const c = cal(kirpilmis(kendi.pcm, kendi.aralik), kendi.sr, () => {
        if (calan !== c) return;
        ses.kendiCaliyor = false;
        calan = null;
        calanKim = null;
        calmaGorunumu();
      });
      calan = c;
      calmaGorunumu();
      imlecDongusu();
    },
  };
  return handlers;
}
