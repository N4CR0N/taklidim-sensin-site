// "Ses doğruluğu" (Deneme) ekranları: HTML üreten saf fonksiyonlar. Akış ve cihaz işleri sesctl.ts'de.
import { SES_KARTLARI } from '../data/ses.js?v=a854c24b';
                                            
import { avatar, boundsLine, esc, finalHero, PERSON_COLORS, primary, scoreBars, scoresField, screen, secondary, seg, upper } from './common.js?v=a854c24b';
import { SES_MAX_OYUNCU, SES_MIN_OYUNCU, SES_TUR_MAX, temizAdlar } from '../ses/oyun.js?v=a854c24b';
                                     
import { kacinciTur, meydanMi, meydanTur, siradaki, siralama, tekrarHakki, turSayisi, turuBitir } from '../ses/oyun.js?v=a854c24b';
import { MEYDAN_DENEME_MAX, MEYDAN_HEDEFLER } from '../ses/meydan.js?v=a854c24b';
                                              

                                                                                                     

                           
                
                      
                                                               
                 
                      
                                       
                        
                                     
                      
                      
                                       
                       
                    
                                                          
                       
                                     
                 
                                                                        
                       
                                                                      
                                                     
 

export const yeniSes = ()           => ({
  evre: 'kart',
  kart: null,
  hazir: false,
  yukleniyor: false,
  caliyor: false,
  kendiCaliyor: false,
  sayac: 3,
  sonuc: null,
  hata: null,
  tani: '',
  izinGoruldu: false,
  kayitVar: false,
  oyun: null,
  cikis: false,
  rekor: null,
  rekorYeni: null,
});

export const KAYIT_SN = 4;
export const GERI_SAYIM_SN = 3;

const taniSatiri = (s          )         => (s.tani ? `<p class="hint ses-tani">${esc(s.tani)}</p>` : '');

function sonucMetni(r       )         {
  if (r.uyari === 'sessiz') return 'Sizi duyamadık. Mikrofona biraz yaklaşıp ses çıkarın.';
  if (r.uyari === 'kisa') return 'Ses çok kısa kaldı. Biraz daha uzun taklit edin.';
  if (r.puan >= 75) return 'Çok yakın bir taklit.';
  if (r.puan >= 50) return 'Fena değil, biraz daha yaklaşabilirsiniz.';
  if (r.puan > 35) return 'Orijinalden biraz uzak kaldı.';
  return 'Orijinalden epey uzak kaldı.';
}

const altSatir = (ad        , v               )         =>
  v === null
    ? `<div class="ses-alt"><span>${ad}</span><div class="ses-cubuk off"></div><b>Yok</b></div>`
    : `<div class="ses-alt"><span>${ad}</span><div class="ses-cubuk"><i style="width:${v}%"></i></div><b>${v}</b></div>`;

/** Tomato: basit satır içi görsel (ses yok). */
const domates = `<svg class="ses-domates" viewBox="0 0 120 80" role="img" aria-label="Domates"><circle cx="60" cy="42" r="26" fill="#D63A3F"/><path d="M48 20c6 6 18 6 24 0-2 8-8 10-12 10s-10-2-12-10z" fill="#0E7A6D"/><g fill="#D63A3F"><circle cx="22" cy="60" r="6"/><circle cx="100" cy="58" r="7"/><circle cx="30" cy="30" r="4"/><circle cx="92" cy="28" r="5"/></g></svg>`;

export const SES_ADI = 'Ses Doğruluğu';

/** Çok oyunculu kurulum: oyuncular, oyuncu başına tur, skor gösterimi (öteki modlarla aynı bileşenler). */
export function sesSetupView(ui    )         {
  const m = ui.sesKur;
  const names = m.names
    .map(
      (name, i) => `<div class="pl"><input data-in="sesname" data-i="${i}" value="${esc(name)}" placeholder="${i + 1}. oyuncu" maxlength="16" autocomplete="off" enterkeyhint="next">
        ${m.names.length > SES_MIN_OYUNCU ? `<button class="x" data-act="delSesName" data-i="${i}" aria-label="Sil">×</button>` : ''}</div>`,
    )
    .join('');
  const players = temizAdlar(m).length;
  const turns = players * m.rounds;
  return screen({
    kind: 'KURULUM',
    title: SES_ADI,
    back: 'go" data-v="format',
    help: 'Sırası gelen oyuncuya rastgele bir ses çıkar (kedi, kapı zili gibi). Orijinali dinler, geri sayımdan sonra taklit eder. Sistem ne kadar yakın olduğunu yüzde olarak ölçer ve bu yüzde oyuncunun puanına otomatik eklenir; oylama yoktur. Meydan okuma seçilirse oyuncu hedef yüzdesini seçer (%60, %70, %80), 3 denemede hedefi geçerse hedefin puanını (1, 2, 3) alır. Açık skorda turda bir kez tekrar kaydedebilirsiniz; gizli skorda tekrar kaydı yoktur. Kayıt yalnız cihazın belleğinde kalır, hiçbir yere gönderilmez.',
    body: `<div class="card"><b>Nasıl?</b><p class="hint">Dinleyin, taklit edin, sistem puanlasın. En çok toplam puan kazanır. Mikrofon izni ilk kayıttan önce bir kez istenir. Sessiz ortam daha doğru puan verir.</p></div>
      <div class="field"><label>Oyuncular</label>${names}
        ${m.names.length < SES_MAX_OYUNCU ? `<button class="add" data-act="addSesName">+ Oyuncu ekle</button>` : ''}</div>
      <div class="field"><label>Oyuncu başına tur</label>${seg('rounds', Array.from({ length: SES_TUR_MAX }, (_, i) => [String(i + 1), String(i + 1)]                    ), String(m.rounds), 'sset')}
        <p class="hint">Her turda yeni bir ses; aynı oyunda ses tekrar etmez. ${m.puanlama === 'meydan' ? '' : m.scores === 'open' ? 'Açık skorda turda bir kez tekrar kaydedebilirsiniz.' : 'Gizli skorda tekrar kaydı yoktur.'}</p></div>
      <div class="field"><label>Puanlama</label>${seg('puanlama', [['standart', 'Standart'], ['meydan', 'Meydan okuma']], m.puanlama, 'sset')}
        <p class="hint">${m.puanlama === 'meydan' ? `Oyuncu hedefini seçer: ${MEYDAN_HEDEFLER.map((h) => `%${h.yuzde} (${h.puan} puan)`).join(', ')}. ${MEYDAN_DENEME_MAX} denemede geçerse puanı alır, geçemezse 0.` : 'Sistemin ölçtüğü benzerlik yüzdesi oyuncunun puanına eklenir.'}</p></div>
      ${m.puanlama === 'meydan' ? '' : scoresField(m.scores, 'sset')}
      <div class="card summary"><h3>Özet</h3>
        <div class="sum-big"><b>${turns}</b> tur <span>· ${players} oyuncu × ${m.rounds}</span></div></div>
      ${boundsLine()}`,
    footer: primary('Oyunu başlat', 'startSes'),
  });
}

/** Oyun modunda her evrenin sonuna çıkış onayı katmanı eklenir. */
export function sesView(s          , destek         , kartlar = SES_KARTLARI)         {
  const html = sesEvreView(s, destek, kartlar);
  if (!s.oyun || !s.cikis) return html;
  return html + `<div class="overlay" data-act="sesCikisVazgec"><div class="sheet" data-stop><h2>Oyundan çıkılsın mı?</h2>
    <p>Oyun kaydedilmez; puanlar silinir. Kayıtlarınız zaten yalnız bellekte tutulur ve çıkınca silinir.</p>
    <button class="btn danger" data-act="sesCikisTamam">Oyundan çık</button>${secondary('Vazgeç', 'sesCikisVazgec')}</div></div>`;
}

function oyunBasligi(o         )                                                 {
  return { kind: 'MASA', title: 'Ses doğruluğu', right: `${Math.min(o.turlar.length + 1, turSayisi(o))}/${turSayisi(o)}` };
}

const renkOf = (i        )         => PERSON_COLORS[i % PERSON_COLORS.length] ;

const IKON_OYNAT = '<svg class="i-oyna" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z"/></svg>';
const IKON_DUR = '<svg class="i-dur" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';

/** Dalganın sağındaki simge düğmesi (oynat / durdur). Ad, çalma durumuna göre sesctl.ts'de yerinde güncellenir. */
function calDugmesi(id        , act        , caliyor         , oynat        , durdur        , kendi = false)         {
  return `<button class="ses-cal${kendi ? ' kendi' : ''}${caliyor ? ' caliyor' : ''}" id="${id}" data-act="${act}" data-oynat="${esc(oynat)}" data-durdur="${esc(durdur)}" aria-label="${esc(caliyor ? durdur : oynat)}">${IKON_OYNAT}${IKON_DUR}</button>`;
}

/** Orijinal ve oyuncunun kaydı: iki dalga alt alta, aynı genişlikte; her satırın sağında oynat düğmesi (kayıt yoksa boş döner). */
function karsilastirma(s          , kim        )         {
  if (!s.kayitVar) return '';
  return `<div class="ses-karsi"><div class="ses-sat"><span class="ses-etiket">Orijinal</span><div class="ses-satir"><div class="ses-dalga"><canvas data-dalga data-kirp aria-label="Orijinal sesin dalga formu"></canvas><div class="ses-imlec" id="ses-imlec"></div></div>${calDugmesi('ses-cal-orj', 'sesDinle', s.caliyor, 'Orijinali dinle', 'Durdur')}</div></div>
      <div class="ses-sat"><span class="ses-etiket kendi">${esc(kim)}</span><div class="ses-satir"><div class="ses-dalga kendi"><canvas data-dalga-kendi aria-label="${esc(kim)} taklidinin dalga formu"></canvas><div class="ses-imlec" id="ses-imlec-kendi"></div></div>${calDugmesi('ses-cal-kendi', 'sesKendi', s.kendiCaliyor, `${kim} taklidini dinle`, 'Durdur', true)}</div></div></div>`;
}

const sesAdiSatiri = (id               )         => {
  const k = SES_KARTLARI.find((x) => x.id === id);
  return k ? `<p class="center ses-adi"><span aria-hidden="true">${esc(k.emoji)}</span> ${esc(k.ad)}</p>` : '';
};

/** Orijinal ses paneli (kart + dalga + dinle): serbest denemeyle aynı. */
function kartPaneli(s          , kart                               )         {
  return `<div class="card ses-panel"><b>${esc(kart.emoji)} ${esc(kart.ad)}</b>
        <div class="ses-dalga"><canvas data-dalga aria-label="Orijinal sesin dalga formu"></canvas><div class="ses-imlec" id="ses-imlec"></div>${s.yukleniyor ? '<span class="ses-yukleniyor hint">Ses hazırlanıyor…</span>' : ''}</div>
        <button class="btn outline" data-act="sesDinle" ${s.hazir ? '' : 'disabled'}>${s.caliyor ? 'Durdur' : 'Orijinali dinle'}</button>
        <button class="btn ghost kam-dudak" data-act="dudakCek" ${s.hazir ? '' : 'disabled'}>Dudak senkronu çek</button></div>`;
}

const hedefEtiket = (y               )         => (y === null ? 'hedef seçilmedi' : `hedef %${y}`);

/** Meydan okuma: hedef seçimi (3 düğme, her biri en az 44 px). İlk deneme sayılınca kilitlenir. */
function hedefSecici(o         )         {
  const kilit = o.deneme > 0;
  const dugmeler = MEYDAN_HEDEFLER.map((h) => `<button class="ses-hedef-btn${h.yuzde === o.hedef ? ' on' : ''}" data-act="sesHedef" data-v="${h.yuzde}" aria-pressed="${h.yuzde === o.hedef}" ${kilit ? 'disabled' : ''}><b>%${h.yuzde}</b><span>${h.puan} puan</span></button>`).join('');
  return `<div class="card ses-meydan"><b>Hedefini seç</b>
      <div class="ses-hedefler" role="group" aria-label="Hedef yüzde">${dugmeler}</div>
      <p class="hint">${o.hedef === null ? `Hedefi geçersen puanı alırsın; ${MEYDAN_DENEME_MAX} denemen var, en iyisi sayılır.` : `${MEYDAN_DENEME_MAX} denemen var; hedefi geçtiğin an tur biter.`}</p></div>`;
}

/** Meydan okuma: hedef çizgisi, deneme listesi ve tur durumu (sonuç ekranı). */
function meydanDurumKutusu(o         , r       )         {
  const d = meydanTur(o);
  const cizgi = o.hedef === null ? '' : `<div class="ses-hedef-cizgi" role="img" aria-label="Bu deneme %${r.puan}, ${hedefEtiket(o.hedef)}"><i style="width:${Math.max(0, Math.min(100, r.puan))}%"></i><u style="left:${o.hedef}%"><span>%${o.hedef}</span></u></div>`;
  const satirlar = o.yuzdeler.map((y, i) => `<li>${i + 1}. deneme: %${y} · ${hedefEtiket(o.hedef)}</li>`).join('');
  const durum = d.gecti
    ? `Hedefi geçtin: ${d.puan} puan.`
    : d.kalan > 0
      ? `Hedef geçilmedi. ${d.kalan} deneme hakkın kaldı.`
      : 'Deneme hakkın bitti. Bu tur 0 puan.';
  return `<div class="card ses-meydan">${cizgi}<ol class="ses-denemeler">${satirlar}</ol><p class="ses-durum ${d.gecti ? 'gecti' : ''}" role="status">${esc(durum)}</p></div>`;
}

const rekorSatiri = (rekor               )         => (rekor === null ? '' : `<p class="hint center ses-rekor">Rekorun: %${rekor}</p>`);

function oyunSonucView(s          , o         , r       )         {
  const acik = o.scores === 'open';
  const sira = o.names[siradaki(o)] ?? '';
  const sonTur = o.turlar.length + 1 >= turSayisi(o);
  const alt = r.alt;
  const m = meydanMi(o);
  const md = m ? meydanTur(o) : null;
  const hak = tekrarHakki(o, r);
  const ileri = sonTur ? 'Sonuçları gör' : `Sıradaki oyuncuya geç`;
  const uyariOnly = r.uyari === 'sessiz' || r.uyari === 'kisa';
  // Gizli: bu turun yüzdesi ve sıralama oyun sonuna kadar gösterilmez (yalnız puanlanamayan kayıt uyarısı).
  const ust = !acik && !uyariOnly
    ? `<div class="card ses-gizli"><b>${esc(sira)} turu kaydedildi</b><p class="hint">Puan oyun sonunda açılır.</p></div>`
    : `<div class="ses-puan-kutu"><div class="ses-puan-ust">%</div><div class="ses-puan" id="ses-puan" data-hedef="${r.puan}">${r.puan}</div></div>
        ${sesAdiSatiri(s.kart)}<p class="center ses-metin ses-metin-alt">benzerlik · ${esc(sonucMetni(r))}</p>`;
  const efekt = acik && r.puan >= 75 ? `<div class="ses-efekt alkis" aria-hidden="true">${'<i></i>'.repeat(14)}</div>` : acik && r.puan <= 35 && !uyariOnly ? `<div class="ses-efekt domates">${domates}</div>` : '';
  // Puan zaten toplama eklenir; sıralama, bu turun yüzdesi eklenmiş hâliyle gösterilir (açık modda).
  let tablo = '';
  if (acik && !uyariOnly) {
    const gecici = m ? (md .bitti ? { ...o, turlar: turuBitir(o, r).turlar } : o) : { ...o, turlar: [...o.turlar, { oyuncu: siradaki(o), kart: s.kart ?? '', puan: r.puan, alt: r.alt, uyari: r.uyari, deneme: Math.max(1, o.deneme) }] };
    tablo = scoreBars('Toplam puan', siralama(gecici).map((x) => ({ name: x.ad, color: renkOf(x.oyuncu), badge: upper(x.ad.charAt(0) || '?'), value: x.toplam, shown: String(x.toplam) })));
  }
  return screen({
    ...oyunBasligi(o),
    back: 'sesGeri',
    cls: 'ses-sonuc',
    body: `${efekt}${ust}
      ${m && !uyariOnly ? meydanDurumKutusu(o, r) : ''}${m && s.rekorYeni ? `<p class="note ses-rekor-yeni" role="status">Yeni rekor: %${s.rekorYeni.yeni}. Önceki rekorun %${s.rekorYeni.onceki} idi.</p>` : m && !uyariOnly ? rekorSatiri(s.rekor) : ''}
      ${acik && r.uyari === 'kirpma' ? '<p class="note">Ses çok yüksek geldi, mikrofondan biraz uzaklaşın; puan düştü.</p>' : ''}
      ${acik && (alt || s.kayitVar) ? `<details class="fold ses-detay" open><summary>Ayrıntı</summary>${alt ? `<div class="card ses-altlar">${altSatir('Ritim', alt.ritim)}${altSatir('Ton', alt.ton)}${altSatir('Tını', alt.tini)}${altSatir('Süre', alt.sure)}</div>` : ''}${karsilastirma(s, sira)}</details>` : ''}
      ${!acik && !uyariOnly && s.kayitVar ? `<div class="card ses-altlar">${karsilastirma(s, sira)}</div>` : ''}
      ${tablo ? `<div class="ses-tablo">${tablo}</div>` : ''}
      ${!m && hak && !uyariOnly ? '<p class="hint center">Tekrar kaydederseniz son kayıt sayılır.</p>' : ''}${!acik && !uyariOnly ? '<p class="hint center">Gizli skorda tekrar kaydı yoktur.</p>' : ''}${taniSatiri(s)}`,
    footer: `${m && !uyariOnly ? (md .bitti ? primary(ileri, 'sesSonraki') : `${primary('Tekrar dene', 'sesTekrar')}<button class="btn outline" data-act="sesSonraki">${sonTur ? 'Turu bırak (0 puan) ve sonuçları gör' : 'Turu bırak (0 puan)'}</button>`) : uyariOnly ? '' : primary(ileri, 'sesSonraki')}
      ${hak && !(m && !uyariOnly) ? `<button class="btn ${uyariOnly ? 'primary' : 'outline'}" data-act="sesTekrar">${m ? 'Tekrar dene' : 'Tekrar kaydet'}</button>` : ''}
      ${uyariOnly ? `<button class="btn outline" data-act="sesSonraki">${sonTur ? 'Puansız geç ve sonuçları gör' : 'Puansız geç'}</button>` : ''}`,
  });
}

function oyunKartView(s          , o         , destek         , kartlar                     )         {
  const kart = kartlar.find((k) => k.id === s.kart) ?? null;
  const ad = o.names[siradaki(o)] ?? '';
  return screen({
    ...oyunBasligi(o),
    back: 'sesGeri',
    body: `<div class="card ses-sira"><div class="ses-sira-ad">${avatar(ad, renkOf(siradaki(o)), 'sm')}<span><b>${esc(ad)}</b><span class="hint">${kacinciTur(o)}. tur · sıra sizde</span></span></div></div>
      ${destek ? '' : '<div class="note" role="alert">Bu cihazda ses kaydı desteklenmiyor. Orijinal sesleri dinleyebilirsiniz.</div>'}
      ${kart ? kartPaneli(s, kart) : '<p class="hint">Kart hazırlanıyor.</p>'}
      ${meydanMi(o) ? hedefSecici(o) + rekorSatiri(s.rekor) : ''}
      <p class="hint">Önce orijinali dinleyin, sonra aynısını taklit edin. Sistem ne kadar yakın olduğunuzu yüzde olarak puanlar.</p>${taniSatiri(s)}`,
    footer: `<button class="btn primary" data-act="sesTaklit" ${kart && s.hazir && destek && (!meydanMi(o) || o.hedef !== null) ? '' : 'disabled'}>${meydanMi(o) && o.hedef === null ? 'Önce hedef seç' : 'Taklit et'}</button>`,
  });
}

function oyunFinalView(o         )         {
  const m = meydanMi(o);
  const rows = siralama(o);
  const kazananlar = rows.filter((r) => r.rank === 1);
  const hero = finalHero({
    winners: kazananlar.map((w) => w.ad),
    rows: rows.map((r) => ({ name: r.ad, color: renkOf(r.oyuncu), badge: avatar(r.ad, renkOf(r.oyuncu), 'sm'), value: r.toplam, shown: `${r.toplam} puan`, rank: r.rank })),
    titles: rows.length && rows[0] .toplam > 0 ? [`${m ? 'En çok puan' : 'En yakın taklit'}: ${esc(kazananlar.map((w) => w.ad).join(', '))}`] : [],
  });
  const tablo = rows
    .map((r) => `<tr class="${r.rank === 1 && r.toplam > 0 ? 'hl' : ''}"><td class="rank">${r.rank}</td><td><span class="tname">${avatar(r.ad, renkOf(r.oyuncu), 'xs')}${esc(r.ad)}</span></td>
        <td class="num">${r.toplam}</td><td class="num">${m ? `${o.turlar.filter((t) => t.oyuncu === r.oyuncu && t.puan > 0).length}/${r.tur}` : `${r.tur ? Math.round(r.toplam / r.tur) : 0}%`}</td></tr>`)
    .join('');
  const log = o.turlar
    .map((t, n) => {
      const k = SES_KARTLARI.find((x) => x.id === t.kart);
      return `<li><span class="rl-n">${n + 1}. tur</span><span class="rl-who">${avatar(o.names[t.oyuncu] ?? '', renkOf(t.oyuncu), 'xs')}<b>${esc(o.names[t.oyuncu] ?? '')}</b></span>
      <span class="rl-what">${k ? esc(k.emoji + ' ' + k.ad) : ''}${t.meydan ? `<small>${esc(hedefEtiket(t.meydan.hedef))} · ${t.meydan.denemeler.map((y) => `%${y}`).join(', ') || 'deneme yok'}</small>` : ''}${!t.meydan && t.alt ? `<small>Ritim ${t.alt.ritim} · Tını ${t.alt.tini} · Süre ${t.alt.sure}</small>` : ''}</span><b class="rl-sc">${t.meydan ? `${t.puan} puan` : `%${t.puan}`}</b></li>`;
    })
    .join('');
  return screen({
    kind: 'MASA',
    title: 'Sonuç',
    cls: 'is-dark final',
    body: `${hero}
      <div class="card flush"><p class="tcap">${m ? 'Toplam puan: hedefini geçtiğin her turda hedefin puanı (1, 2 ya da 3) eklenir. Son sütun hedefini geçtiğin tur sayısıdır.' : 'Toplam puan: her turda sistemin ölçtüğü benzerlik yüzdesi, oyuncunun puanına eklenir.'}</p>
        <table class="table"><tr><th>#</th><th>Oyuncu</th><th class="num">Puan</th><th class="num">${m ? 'Geçen' : 'Ort.'}</th></tr>${tablo}</table></div>
      ${log ? `<div class="card round-log"><h3>Tur tur</h3><ol>${log}</ol></div>` : ''}`,
    footer: `${primary('Yeniden oyna', 'sesYeniden')}${secondary('Ana menü', 'sesMenu')}`,
  });
}

function sesEvreView(s          , destek         , kartlar                     )         {
  const o = s.oyun;
  if (o && s.evre === 'final') return oyunFinalView(o);
  if (o && s.evre === 'kart') return oyunKartView(s, o, destek, kartlar);
  if (o && s.evre === 'sonuc' && s.sonuc) return oyunSonucView(s, o, s.sonuc);
  const kart = kartlar.find((k) => k.id === s.kart) ?? null;
  const geri = (act        )                                                   => ({ kind: 'KURULUM', title: 'Ses doğruluğu', back: act });

  if (s.evre === 'aciklama') {
    return screen({
      ...geri('sesGeri'),
      body: `<div class="note"><b>Mikrofon izni</b><p style="margin-top:6px">Kaydınız yalnız bu cihazın belleğinde kalır; sonuç ekranından çıkınca, başka karta geçince ya da bu ekrandan ayrılınca silinir. Hiçbir yere gönderilmez.</p>
        <p style="margin-top:6px">Cihaz şimdi mikrofon izni soracak. İzin verirseniz mikrofon geri sayım ve ${KAYIT_SN} saniyelik kayıt boyunca, yani yaklaşık ${GERI_SAYIM_SN + KAYIT_SN} saniye açık kalır; sonra kapanır.</p></div>`,
      footer: `${primary('İzin ver ve başla', 'sesIzin')}<button class="btn ghost" data-act="sesGeri">Vazgeç</button>`,
    });
  }

  if (s.evre === 'geri') {
    return screen({
      ...geri('sesVazgec'),
      cls: 'ses-tam',
      body: `<div class="ses-orta"><div class="ses-sayi" id="ses-sayi" aria-live="polite">${s.sayac}</div>
        <p class="center">Hazırlanın, sesi taklit etmeye geri sayım bitince başlayın.</p>${taniSatiri(s)}</div>`,
      footer: `<button class="btn ghost" data-act="sesVazgec">Vazgeç</button>`,
    });
  }

  if (s.evre === 'kayit') {
    return screen({
      ...geri('sesVazgec'),
      cls: 'ses-tam',
      body: `<div class="ses-orta"><h2 class="center">Şimdi taklit edin</h2>
        <div class="ses-seviye" role="img" aria-label="Ses seviyesi"><i id="ses-seviye"></i></div>
        <div class="ses-kalan" id="ses-kalan">${KAYIT_SN.toFixed(1).replace('.', ',')} sn</div>${taniSatiri(s)}</div>`,
      footer: `<button class="btn ghost" data-act="sesVazgec">Vazgeç</button>`,
    });
  }

  if (s.evre === 'analiz') {
    return screen({ ...geri('sesVazgec'), cls: 'ses-tam', body: `<div class="ses-orta"><p class="center" role="status">Puanlanıyor…</p></div>` });
  }

  if (s.evre === 'hata') {
    return screen({
      ...geri('sesGeri'),
      body: `<div class="note" role="alert"><b>Kayıt yapılamadı</b><p style="margin-top:6px">${esc(s.hata ?? 'Bilinmeyen hata.')}</p></div>${taniSatiri(s)}`,
      footer: primary('Tamam', 'sesGeri'),
    });
  }

  if (s.evre === 'sonuc' && s.sonuc) {
    const r = s.sonuc;
    const alt = r.alt;
    const efekt = r.puan >= 75 ? `<div class="ses-efekt alkis" aria-hidden="true">${'<i></i>'.repeat(14)}</div>` : r.puan <= 35 && r.uyari !== 'sessiz' && r.uyari !== 'kisa' ? `<div class="ses-efekt domates">${domates}</div>` : '';
    return screen({
      ...geri('sesGeri'),
      cls: 'ses-sonuc',
      body: `${efekt}<div class="ses-puan-kutu"><div class="ses-puan" id="ses-puan" data-hedef="${r.puan}">${r.puan}</div><div class="ses-puan-ust">/ 100</div></div>
        ${sesAdiSatiri(s.kart)}<p class="center ses-metin ses-metin-alt">${esc(sonucMetni(r))}</p>
        ${r.uyari === 'kirpma' ? '<p class="note">Ses çok yüksek geldi, mikrofondan biraz uzaklaşın; puan düştü.</p>' : ''}
        ${alt ? `<div class="card ses-altlar">${altSatir('Ritim', alt.ritim)}${altSatir('Ton', alt.ton)}${altSatir('Tını', alt.tini)}${altSatir('Süre', alt.sure)}</div>` : ''}
        ${s.kayitVar ? `<div class="card ses-altlar">${karsilastirma(s, 'Siz')}</div>` : ''}
        ${taniSatiri(s)}`,
      footer: `${primary('Tekrar dene', 'sesTekrar')}<button class="btn outline" data-act="sesBaska">Başka kart</button>`,
    });
  }

  // kart seçimi
  const grid = kartlar
    .map((k) => `<button class="ses-kart${k.id === s.kart ? ' on' : ''}" data-act="sesKart" data-id="${esc(k.id)}" aria-pressed="${k.id === s.kart}"><span class="ses-emoji" aria-hidden="true">${esc(k.emoji)}</span><span>${esc(k.ad)}</span></button>`)
    .join('');
  const panel = kart
    ? `<div class="card ses-panel"><b>${esc(kart.emoji)} ${esc(kart.ad)}</b>
        <div class="ses-dalga"><canvas data-dalga aria-label="Orijinal sesin dalga formu"></canvas><div class="ses-imlec" id="ses-imlec"></div>${s.yukleniyor ? '<span class="ses-yukleniyor hint">Ses hazırlanıyor…</span>' : ''}</div>
        <button class="btn outline" data-act="sesDinle" ${s.hazir ? '' : 'disabled'}>${s.caliyor ? 'Durdur' : 'Orijinali dinle'}</button>
        <button class="btn ghost kam-dudak" data-act="dudakCek" ${s.hazir ? '' : 'disabled'}>Dudak senkronu çek</button></div>`
    : `<p class="hint">Bir kart seçin, orijinal sesi dinleyin, sonra taklit edin.</p>`;
  return screen({
    ...geri('sesGeri'),
    body: `<div class="note"><b>Deneme</b> Bu ekran mikrofonu, ses ayarlarını ve puan dağılımını denemek içindir.</div>
      ${destek ? '' : '<div class="note" role="alert">Bu cihazda ses kaydı desteklenmiyor. Orijinal sesleri dinleyebilirsiniz.</div>'}
      ${panel}<div class="ses-grid">${grid}</div>${taniSatiri(s)}`,
    footer: `<button class="btn primary" data-act="sesTaklit" ${kart && s.hazir && destek ? '' : 'disabled'}>Taklit et</button>`,
  });
}
