// Kamera kaydı: saf yardımcılar (DOM, Capacitor ve MediaRecorder yok; Node testleri bunları doğrudan çalıştırır).

export const MAKS_SN = 30; // normal kayıt üst sınırı
export const GERI_SAYIM_SN = 3;
export const DUDAK_SON_SN = 0.5; // dudak senkronunda klip bittikten sonra kayıt payı
export const DILIM_BAYT = 384 * 1024; // 3'ün katı: her dilim kendi başına tam base64
export const GOREV_MAKS = 90;
export const FILIGRAN_METNI = 'Taklidim Sensin';
export const KAYIT_ON_EK = 'taklidim-kayit-'; // önbellek dosya adı öneki (açılışta eski kalıntılar bu önekle silinir)

                         
                         
            
            
              
 
export const PROFIL_YUKSEK         = { ad: 'yuksek', w: 720, h: 1280, fps: 30 };
export const PROFIL_DUSUK         = { ad: 'dusuk', w: 480, h: 854, fps: 24 };
/** Bu kare hızının (ölçülen) altı "düşük" sayılır. */
export const DUSUK_FPS = 18;

/** Ölçülen kare hızı düşükse ya da yüksek profil hata verdiyse 480x854'e düşer; düşük profilden geri dönülmez. */
export function profilSec(onceki        , olculenFps               , hata         )         {
  if (onceki.ad === 'dusuk') return onceki;
  if (hata) return PROFIL_DUSUK;
  if (olculenFps !== null && olculenFps < DUSUK_FPS) return PROFIL_DUSUK;
  return onceki;
}

// Kodek sırası (Gemini raporu B2.3): mp4 önce, webm yedek.
export const MIME_SIRASI                    = [
  'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
  'video/mp4;codecs=avc1,mp4a.40.2',
  'video/mp4',
  'video/webm;codecs=vp8,opus',
  'video/webm',
];

/** `destek` = MediaRecorder.isTypeSupported. Hiçbiri desteklenmezse '' (tarayıcı kendi seçsin). */
export function mimeSec(destek                        )         {
  for (const m of MIME_SIRASI) {
    try {
      if (destek(m)) return m;
    } catch {
      /* bu tür sorulamadı; sıradakine geç */
    }
  }
  return '';
}

/** Dosya uzantısı seçilen/yazılan mimeType'a göre. */
export const uzantiOf = (mime        )                 => (/mp4/i.test(mime) ? 'mp4' : 'webm');
export const mimeTemel = (mime        )         => (mime.split(';')[0] || 'video/webm').trim();

const B64 = 30000; // 3'ün katı; String.fromCharCode.apply sınırını aşmamak için

/** Baytları base64 yapar (btoa ile; tarayıcıda ve Node'da var). */
export function base64(b            )         {
  let s = '';
  for (let i = 0; i < b.length; i += B64) s += btoa(String.fromCharCode.apply(null, b.subarray(i, i + B64)                       ));
  return s;
}

/**
 * Blob baytlarını 3'ün katı dilimlere böler; her dilim ayrı base64 olur (Filesystem.writeFile ilk dilim, appendFile sonrakiler).
 * Dilimlerin base64 metinleri art arda eklenince tek parça base64'ün aynısıdır (yalnız son dilim dolgu alır).
 */
export function dilimle(b            , dilim         = DILIM_BAYT)           {
  if (!Number.isInteger(dilim) || dilim <= 0 || dilim % 3 !== 0) throw new Error('dilim 3 un katı olmalı');
  const o           = [];
  for (let i = 0; i < b.length; i += dilim) o.push(base64(b.subarray(i, i + dilim)));
  return o.length ? o : [''];
}

/** Görev metnini tek boşluğa indirir; `maks` karakteri aşarsa sözcük sınırından keser ve … ekler. */
export function gorevKirp(t        , maks         = GOREV_MAKS)         {
  const s = String(t ?? '').replace(/\s+/g, ' ').trim();
  if (s.length <= maks) return s;
  const kes = s.slice(0, maks - 1);
  const son = kes.lastIndexOf(' ');
  return `${(son > maks * 0.5 ? kes.slice(0, son) : kes).replace(/[\s,;:.\-–]+$/, '')}…`;
}

                                   
                
                                               
                  
                                                                
                   
                   
 
/** Altta sağda "Taklidim Sensin": yüksekliğin ~%3'ü, ~%55 opaklık, ince gölge. */
export function filigranYerlesim(_w        , h        )                   {
  const boy = Math.max(10, Math.round(h * 0.03));
  return {
    metin: FILIGRAN_METNI,
    boyPx: boy,
    opaklik: 0.55,
    golge: { blur: Math.max(1, Math.round(boy * 0.12)), dx: 0, dy: Math.max(1, Math.round(boy * 0.06)), renk: 'rgba(0,0,0,0.6)' },
    sagKenar: Math.round(h * 0.022),
    altKenar: Math.round(h * 0.022),
  };
}

                                
            
            
                
                    
                    
               
 
/** Üstte yarı saydam görev şeridi: yüksekliğin %9'u, küçük yazı, en çok 2 satır. */
export function seritYerlesim(w        , h        )                {
  const sh = Math.round(h * 0.09);
  return { y: 0, h: sh, boyPx: Math.max(10, Math.round(h * 0.024)), yanBosluk: Math.round(w * 0.04), maksSatir: 2, arka: 'rgba(0,0,0,0.45)' };
}

/** Sözcük sınırından satırlara böler; `olc` metnin piksel genişliğini ölçer. Sığmayan son satır … ile biter. */
export function satirlaraBol(metin        , olc                       , maxW        , maxSatir        )           {
  const kelimeler = metin.split(' ').filter(Boolean);
  const satirlar           = [];
  let cur = '';
  for (let i = 0; i < kelimeler.length; i++) {
    const dene = cur ? `${cur} ${kelimeler[i]}` : kelimeler[i] ;
    if (cur && olc(dene) > maxW) {
      satirlar.push(cur);
      cur = kelimeler[i] ;
      if (satirlar.length === maxSatir) break;
    } else cur = dene;
  }
  if (satirlar.length < maxSatir && cur) satirlar.push(cur);
  const tam = satirlar.join(' ').split(' ').length === kelimeler.length;
  if (!tam && satirlar.length) {
    let son = satirlar[satirlar.length - 1] ;
    while (son.length > 1 && olc(`${son}…`) > maxW) son = son.slice(0, -1).trimEnd();
    satirlar[satirlar.length - 1] = `${son}…`;
  }
  return satirlar;
}

/** Kamera karesini hedef tuvale "cover" (kırparak doldur) sığdırır. */
export function kareKirp(vw        , vh        , w        , h        )                                                     {
  if (!vw || !vh) return { sx: 0, sy: 0, sw: vw, sh: vh };
  const hedef = w / h;
  const kaynak = vw / vh;
  if (kaynak > hedef) {
    const sw = Math.round(vh * hedef);
    return { sx: Math.round((vw - sw) / 2), sy: 0, sw, sh: vh };
  }
  const sh = Math.round(vw / hedef);
  return { sx: 0, sy: Math.round((vh - sh) / 2), sw: vw, sh };
}

                             
                                                       
                                                                       
 
/** Normal kayıt: mikrofon açık, en çok 30 sn. Dudak senkronu: mikrofon KAPALI; klip süresi + 0,5 sn (en çok 30 sn). */
export function kayitPlani(dudakSureSn               )             {
  if (dudakSureSn === null) return { mikrofon: true, sureSn: MAKS_SN };
  return { mikrofon: false, sureSn: Math.min(MAKS_SN, Math.max(0, dudakSureSn) + DUDAK_SON_SN) };
}

export const sureMetni = (sn        )         => `${Math.floor(sn / 60)}:${String(Math.floor(sn % 60)).padStart(2, '0')}`;

export const dosyaAdi = (uzanti        , now       = new Date())         => {
  const p = (n        )         => String(n).padStart(2, '0');
  return `taklidim-sensin-${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}${p(now.getSeconds())}.${uzanti}`;
};
