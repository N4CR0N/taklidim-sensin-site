// Kamera kaydı oturumu: durum makinesi (izin -> hazır -> geri sayım -> kayıt -> sonuç -> sil). Cihaz işleri `Cihaz`
// arayüzünün arkasında (motor.ts gerçek, testlerde sahte); zamanlayıcı da dışarıdan verilir. Oyun evresine dokunmaz.
import { GERI_SAYIM_SN, kayitPlani } from './saf.js?v=a854c24b';

                                                                                   

                             
                    
             
                     
 

                              
                                          
                         
               
               
 

                        
                                                                                                  
                                                      
                                                                        
                                                                            
                                     
                                   
                                                           
                  
                                                         
                             
                                                                                       
                
 

                        
                                         
                          
 

                        
                
                           
 

                              
             
                                       
                                  
                                     
                      
                            
                    
 

export const IZIN_RED = 'Kamera izni verilmedi. Cihazın uygulama ayarlarından kameraya izin verip yeniden deneyebilirsiniz.';

export function hataMetni(e         )         {
  const ad = (e                     )?.name ?? '';
  if (ad === 'NotAllowedError' || ad === 'SecurityError') return IZIN_RED;
  if (ad === 'NotFoundError' || ad === 'OverconstrainedError') return 'Bu cihazda kamera bulunamadı.';
  if (ad === 'NotReadableError') return 'Kamera başka bir uygulama tarafından kullanılıyor olabilir. Diğer uygulamayı kapatıp yeniden deneyin.';
  return 'Kamera açılamadı.';
}

export class KameraOturumu {
  durum             ;
           giris       ;
          cihaz       ;
          degisti            ;
          zaman       ;
          belirteç = 0;
          zamanlar           = [];
          kapali = false;

  constructor(giris       , cihaz       , degisti            , zaman       ) {
    this.giris = giris;
    this.cihaz = cihaz;
    this.degisti = degisti;
    this.zaman = zaman;
    const plan = kayitPlani(giris.dudak ? giris.dudak.sure : null);
    this.durum = { evre: 'izin', sayac: GERI_SAYIM_SN, gecenSn: 0, sureSn: plan.sureSn, hata: null, sonuc: null, izinMetni: '' };
  }

  get plan()                                        {
    return kayitPlani(this.giris.dudak ? this.giris.dudak.sure : null);
  }

          yay()       {
    if (!this.kapali) this.degisti();
  }
          zamanKur(f            , ms        )       {
    this.zamanlar.push(this.zaman.kur(f, ms));
  }
          zamanTemizle()       {
    this.zamanlar.forEach((z) => this.zaman.iptal(z));
    this.zamanlar = [];
  }

  /** İzin açıklamasından sonra: kamerayı açar. Dudak senkronunda mikrofon istenmez. */
  async ac()                {
    if (this.durum.evre !== 'izin' && this.durum.evre !== 'hata') return;
    const tok = ++this.belirteç;
    this.durum = { ...this.durum, evre: 'acik', hata: null };
    this.yay();
    try {
      await this.cihaz.onizlemeAc({ mikrofon: this.plan.mikrofon });
    } catch (e) {
      if (tok !== this.belirteç) return;
      this.durum = { ...this.durum, evre: 'hata', hata: hataMetni(e) };
      this.yay();
      return;
    }
    if (tok !== this.belirteç) {
      this.cihaz.kapat(); // beklerken kapatıldı: akış açık kalmasın
      return;
    }
    this.durum = { ...this.durum, evre: 'hazir' };
    this.yay();
  }

  /** Kaydet düğmesi: 3-2-1, sonra kayıt. */
  baslat()       {
    if (this.durum.evre !== 'hazir') return;
    const tok = ++this.belirteç;
    this.durum = { ...this.durum, evre: 'geri', sayac: GERI_SAYIM_SN, gecenSn: 0 };
    this.yay();
    for (let n = GERI_SAYIM_SN - 1; n >= 1; n--) {
      this.zamanKur(() => {
        if (tok !== this.belirteç) return;
        this.durum = { ...this.durum, sayac: n };
        this.yay();
      }, (GERI_SAYIM_SN - n) * 1000);
    }
    this.zamanKur(() => void this.kayda(tok), GERI_SAYIM_SN * 1000);
  }

          async kayda(tok        )                {
    if (tok !== this.belirteç) return;
    try {
      await this.cihaz.kayitBasla({ gorev: this.giris.gorev, dudak: this.giris.dudak });
    } catch (e) {
      if (tok !== this.belirteç) return;
      this.hataya('Kayıt başlatılamadı. Yeniden deneyin.', e);
      return;
    }
    if (tok !== this.belirteç) {
      this.cihaz.kayitAt();
      return;
    }
    this.durum = { ...this.durum, evre: 'kayit', gecenSn: 0 };
    this.yay();
    // saniye sayacı; üst sınırda (30 sn ya da klip + 0,5 sn) kendiliğinden durur
    const son = this.durum.sureSn;
    for (let sn = 1; sn < Math.ceil(son); sn++) {
      this.zamanKur(() => {
        if (tok !== this.belirteç) return;
        this.durum = { ...this.durum, gecenSn: Math.min(sn, son) };
        this.yay();
      }, sn * 1000);
    }
    this.zamanKur(() => void this.durdur(tok), son * 1000);
  }

  /** Durdur düğmesi ya da süre sınırı. */
  async durdur(tok         = this.belirteç)                {
    if (this.durum.evre !== 'kayit' || tok !== this.belirteç) return;
    const t = ++this.belirteç;
    this.zamanTemizle();
    let s             ;
    try {
      s = await this.cihaz.kayitDur();
    } catch (e) {
      if (t !== this.belirteç) return;
      this.hataya('Kayıt kaydedilemedi. Yeniden deneyin.', e);
      return;
    }
    if (t !== this.belirteç) {
      await this.cihaz.sonucuSil();
      return;
    }
    this.durum = { ...this.durum, evre: 'sonuc', sonuc: s };
    this.yay();
  }

  /** Tekrar çek: önceki kaydı (bellek + önbellek dosyası) siler, önizlemeye döner. */
  async tekrar()                {
    if (this.durum.evre !== 'sonuc') return;
    ++this.belirteç;
    await this.cihaz.sonucuSil();
    this.durum = { ...this.durum, evre: 'hazir', sonuc: null, sayac: GERI_SAYIM_SN, gecenSn: 0 };
    this.yay();
  }

  /** Uygulama arka plana geçti: kayıt/geri sayım durur ve atılır. */
  arkaPlan()       {
    const e = this.durum.evre;
    if (e !== 'geri' && e !== 'kayit') return;
    ++this.belirteç;
    this.zamanTemizle();
    this.cihaz.kayitAt();
    this.durum = { ...this.durum, evre: 'hazir', sayac: GERI_SAYIM_SN, gecenSn: 0, hata: 'Uygulama arka plana geçtiği için kayıt durduruldu ve atıldı.' };
    this.yay();
  }

  /** Katmanı kapatır: kayıt atılır, sonuç silinir, kamera/mikrofon bırakılır. Ortak AudioContext kapatılmaz. */
  async kapat()                {
    if (this.kapali) return;
    this.kapali = true;
    ++this.belirteç;
    this.zamanTemizle();
    this.cihaz.kayitAt();
    await this.cihaz.sonucuSil();
    this.cihaz.kapat();
  }

          hataya(m        , e         )       {
    this.zamanTemizle();
    this.cihaz.kayitAt();
    this.durum = { ...this.durum, evre: 'hata', hata: (e                     )?.name === 'NotAllowedError' ? IZIN_RED : m };
    this.yay();
  }
}
