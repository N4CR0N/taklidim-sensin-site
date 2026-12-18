// Kendi çarkım düzenleme ekranı (Meslek Gibi Oku > Doğaçlama): katalogdan seçim, kendi rollerin, sayaç. Tek ekran; üst ve alt çubuk sabit.
// Her ad esc() ile basılır (özel rol adı kullanıcı metnidir).
                                     
import { esc, screen } from './common.js?v=4ab5863e';
import { CARK_MIN, CARK_OZEL_AD_MAX, CARK_OZEL_MAX } from '../engine/meslek.js?v=4ab5863e';
import { MESLEK_KARTLAR } from '../data/meslek.js?v=4ab5863e';
import { MESLEK_USLUPLAR } from '../data/uslup.js?v=4ab5863e';
import { carkSayi } from './carkstore.js?v=4ab5863e';
                                                

const chip = (id        , ad        , acik         )         => `<button class="cark-chip${acik ? ' on' : ''}" data-act="carkTog" data-id="${esc(id)}" aria-pressed="${acik}">${esc(ad)}</button>`;

const bolum = (baslik        , anahtar                    , secili             , ogeler                              )         => {
  const n = ogeler.filter((o) => secili.has(o.id)).length;
  return `<section class="cark-bolum"><div class="cark-bas"><h3>${esc(baslik)} <span>${n} / ${ogeler.length}</span></h3>
      <div class="cark-tum"><button data-act="carkBolum" data-g="${anahtar}" data-s="1">Hepsini seç</button><button data-act="carkBolum" data-g="${anahtar}" data-s="0">Temizle</button></div></div>
      <div class="cark-chips">${ogeler.map((o) => chip(o.id, o.ad, secili.has(o.id))).join('')}</div></section>`;
};

export function carkEditView(ui    )         {
  const c = ui.cark;
  const n = carkSayi(c);
  const yeter = n >= CARK_MIN;
  const secili = new Set(c.secili);
  const ozel = c.ozel.length
    ? `<div class="cark-chips">${c.ozel
        .map((o) => `<span class="cark-ozel">${chip(o.id, o.ad, o.secili)}<button class="cark-sil" data-act="carkSil" data-id="${esc(o.id)}" aria-label="${esc(o.ad)} rolünü sil">Sil</button></span>`)
        .join('')}</div>`
    : '';
  return screen({
    kind: 'KURULUM',
    title: 'Kendi çarkım',
    back: 'go" data-v="meslekSetup',
    body: `<div class="cark-say${yeter ? '' : ' az'}" role="status" aria-live="polite"><b>${n}</b> seçili · en az ${CARK_MIN}</div>
      <p class="hint">Çark yalnız seçtiklerinle dolar. Seçimin bu telefonda kalır.</p>
      <button class="cark-sifirla" data-act="carkDefault">Varsayılana dön</button>
      ${bolum('Meslekler', 'meslek', secili, MESLEK_KARTLAR.map((k) => ({ id: k.id, ad: k.meslek })))}
      ${bolum('Üsluplar', 'uslup', secili, MESLEK_USLUPLAR.map((u) => ({ id: u.id, ad: u.ad })))}
      <section class="cark-bolum"><div class="cark-bas"><h3>Kendi rollerin <span>${c.ozel.length} / ${CARK_OZEL_MAX}</span></h3></div>
        <div class="cark-yaz"><input data-in="carkad" value="${esc(ui.carkAd)}" placeholder="Rol yaz (örn. Kuzenim)" maxlength="${CARK_OZEL_AD_MAX}" autocomplete="off" enterkeyhint="done" aria-label="Kendi rolün">
          <button class="btn ghost" data-act="carkEkle">Ekle</button></div>
        <p class="cark-hata" aria-live="polite">${esc(ui.carkHata)}</p>
        ${ozel}</section>`,
    footer: `<button class="btn primary" data-act="carkTamam" ${yeter ? '' : 'disabled'}>Tamam</button>${yeter ? '' : `<p class="hint center">En az ${CARK_MIN} rol seç.</p>`}`,
  });
}
