// Sürpriz Sahne ekranları: hazırlama formu (organizatör), kurulumdaki sade giriş, açıklama ekranı (kutlama).
// Sürpriz yalnız bu telefonda kalır; hiçbir yere gönderilmez. Kullanıcı metni her yerde esc ile basılır.
                                                   
                                     
import { esc, primary, screen, secondary, seg, upper } from './common.js?v=ada3a6b2';
import { SURPRIZ_ACIKLAMA_MAX, SURPRIZ_ALAN_MAX, SURPRIZ_BASLIK_MAX, SURPRIZ_BY_ID, SURPRIZ_SABLONLAR, surprizBosluklari } from '../data/surpriz.js?v=ada3a6b2';
import { ACIL_ROUNDS_MAX, validateSurpriz } from '../engine/acil.js?v=ada3a6b2';

const adlar = (ui    )           => ui.acil.names.map((n) => n.trim()).filter(Boolean);

/** Kurulum ekranının en altı: küçük, sade bağlantı. Sürpriz hazırsa yanında yalnız küçük bir nokta ve "Sürprizi kaldır". */
export function surprizGiris(ui    )         {
  const sp = ui.acil.surpriz;
  const bad = sp ? validateSurpriz(sp, adlar(ui), ui.acil.settings.rounds) : null;
  return `<div class="sz-giris">
    <button class="sz-link" data-act="szOpen">Sürpriz hazırla${sp ? `<span class="sz-dot${bad ? ' bad' : ''}" role="img" aria-label="${bad ? 'uyarı' : 'hazır'}"></span>` : ''}</button>
    ${sp ? `<button class="sz-link" data-act="szKaldir">Sürprizi kaldır</button>` : ''}
    ${bad ? `<p class="hint sz-uyari" role="alert">${esc(bad)}</p>` : ''}</div>`;
}

/** Doldurulmamış [KÖŞELİ] yerlerin uyarısı; yoksa boş. Yazarken main.ts de bununla yeniler. */
export function surprizBosMetni(f                   )         {
  const bos = surprizBosluklari(`${f.sen} ${f.karsinda} ${f.durum} ${f.amac} ${f.ilkCumle} ${f.aciklama}`);
  return bos.length ? `Doldurulacak boşluk var: ${bos.join(' ')}` : '';
}

export function surprizSetupView(ui    )         {
  const f = ui.surprizForm;
  const names = adlar(ui);
  const sab = SURPRIZ_BY_ID[f.sablon] ?? SURPRIZ_BY_ID.serbest;
  const rounds = ui.acil.settings.rounds;
  const bos = surprizBosMetni(f);
  return screen({
    kind: 'KURULUM',
    title: 'Sürpriz hazırla',
    back: 'szCancel',
    body: `<div class="card acil-tip"><p class="hint">Kart oyunda sıradan bir Ani durum gibi görünür. Belirlenen oyuncu, belirlenen turda onu çeker ve gerçek anı yaşar. Metin yalnız bu telefonda kalır.</p></div>
      <div class="field seg-wrap"><label>Tür</label>${seg('sablon', SURPRIZ_SABLONLAR.map((s) => [s.id, s.ad]                    ), f.sablon, 'szset')}</div>
      <div class="field"><label for="sz-sen">SEN <span class="count">${Array.from(f.sen).length}/${SURPRIZ_ALAN_MAX.sen}</span></label>
        <textarea class="sz-kisa" id="sz-sen" data-in="szsen" rows="2" maxlength="${SURPRIZ_ALAN_MAX.sen}" autocomplete="off" placeholder="Kim olduğun, örn. Eski bir lise arkadaşı">${esc(f.sen)}</textarea></div>
      <div class="field"><label for="sz-karsinda">KARŞINDA <span class="count">${Array.from(f.karsinda).length}/${SURPRIZ_ALAN_MAX.karsinda}</span></label>
        <textarea class="sz-kisa" id="sz-karsinda" data-in="szkarsinda" rows="3" maxlength="${SURPRIZ_ALAN_MAX.karsinda}" autocomplete="off" placeholder="Karşında [İSİM] var, ...">${esc(f.karsinda)}</textarea></div>
      <div class="field"><label for="sz-durum">DURUM <span class="count">${Array.from(f.durum).length}/${SURPRIZ_ALAN_MAX.durum}</span></label>
        <textarea class="sz-kisa" id="sz-durum" data-in="szdurum" rows="3" maxlength="${SURPRIZ_ALAN_MAX.durum}" placeholder="Normal bir Ani durum gibi okunmalı">${esc(f.durum)}</textarea>
        <p class="hint">${esc(sab.gercek)}</p>
        <p class="hint sz-uyari" role="alert" data-sz-bos${bos ? '' : ' hidden'}>${esc(bos)}</p></div>
      <div class="field"><label for="sz-amac">AMACIN <span class="count">${Array.from(f.amac).length}/${SURPRIZ_ALAN_MAX.amac}</span></label>
        <textarea class="sz-kisa" id="sz-amac" data-in="szamac" rows="3" maxlength="${SURPRIZ_ALAN_MAX.amac}" autocomplete="off">${esc(f.amac)}</textarea></div>
      <div class="field"><label for="sz-ilk">İLK CÜMLEN <span class="count">${Array.from(f.ilkCumle).length}/${SURPRIZ_ALAN_MAX.ilkCumle}</span></label>
        <textarea class="sz-kisa" id="sz-ilk" data-in="szilk" rows="3" maxlength="${SURPRIZ_ALAN_MAX.ilkCumle}" autocomplete="off">${esc(f.ilkCumle)}</textarea></div>
      <div class="field"><label for="sz-baslik">Kartın başlığı <span class="count">${Array.from(f.baslik).length}/${SURPRIZ_BASLIK_MAX}</span></label>
        <input id="sz-baslik" data-in="szbaslik" value="${esc(f.baslik)}" maxlength="${SURPRIZ_BASLIK_MAX}" autocomplete="off"></div>
      <div class="field"><label>Kartı kim çekecek</label>
        ${names.length >= 2 ? seg('oyuncu', names.map((n, i) => [String(i), n]                    ), String(f.oyuncuIdx), 'szset') : '<p class="hint">Önce kurulumda en az iki oyuncu adı yaz.</p>'}
        <p class="hint">Kart bu oyuncuya çıkar, gerçek anı o yaşatır.</p></div>
      <div class="field"><label>Hangi turda</label>${seg('tur', Array.from({ length: Math.min(rounds, ACIL_ROUNDS_MAX) }, (_, i) => [String(i + 1), String(i + 1)]                    ), String(f.tur), 'szset')}
        <p class="hint">Oyuncunun kaçıncı turu. Son tur, gerilimin birikmesi için önerilir.</p></div>
      <div class="field"><label for="sz-acik">Kart oynanınca çıkan mesaj <span class="count">${Array.from(f.aciklama).length}/${SURPRIZ_ACIKLAMA_MAX}</span></label>
        <textarea class="sz-kisa" id="sz-acik" data-in="szacik" rows="3" maxlength="${SURPRIZ_ACIKLAMA_MAX}">${esc(f.aciklama)}</textarea></div>`,
    footer: `${primary('Kaydet', 'szKaydet', names.length >= 2 ? '' : 'disabled')}${secondary('Vazgeç', 'szCancel')}`,
  });
}

/** Açıklama ekranı: büyük mesaj, sakin kutlama (CSS; reduced-motion'da hareketsiz), devam / bitir. Puanlama yok. */
export function surprizRevealView(g          )         {
  const msg = g.surpriz?.aciklama ?? '';
  const parcalar = Array.from({ length: 16 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
  return screen({
    kind: 'MASA',
    title: '',
    back: 'pause',
    cls: 'is-dark sz-reveal',
    noTag: true,
    body: `<div class="sz-kutlama" aria-hidden="true">${parcalar}</div>
      <div class="sz-mesaj" role="status"><p>${esc(upper(msg))}</p></div>`,
    footer: `${primary('Oyuna devam et', 'acil', 'data-a="revealNext"')}<button class="btn ghost" data-act="sheet" data-v="confirmEnd">Sonuçları göster</button>`,
  });
}
