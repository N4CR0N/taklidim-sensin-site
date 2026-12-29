// Kurulum ekranları: ana menü, biçim, oyuncular/takımlar, rol seçimi, ayarlar, Hızlı Rol kurulumu, kurallar.
                                     
import { boundsBlock, boundsLine, changeField, esc, foldBox, LEVEL_LABEL, primary, scoresField, screen, seg, TEAM_COLORS, wheel } from './common.js?v=ada3a6b2';
import { SOLO_MAX, SOLO_MIN, TEAM_LETTERS, validateSetup } from '../engine/team.js?v=ada3a6b2';
import { formatOf, levelFor, scoringOf, turnsPerPlayer, writingOf } from '../engine/rules.js?v=ada3a6b2';
                                                                     
                                                         
import { ACIL_MAX_PLAYERS, ACIL_MIN_PLAYERS } from '../engine/acil.js?v=ada3a6b2';
import { AKIM_MAX_PLAYERS, AKIM_MIN_PLAYERS } from '../engine/akim.js?v=ada3a6b2';
import { EMOJI_MAX_PLAYERS, EMOJI_MIN_PLAYERS } from '../engine/emoji.js?v=ada3a6b2';
import { MEME_MAX_PLAYERS, MEME_MIN_PLAYERS } from '../engine/meme.js?v=ada3a6b2';
import { MESLEK_MAX_PLAYERS, MESLEK_MIN_PLAYERS } from '../engine/meslek.js?v=ada3a6b2';
import { MIMIK_MAX_PLAYERS, MIMIK_MIN_PLAYERS } from '../engine/mimik.js?v=ada3a6b2';
import { TIYATRO_MAX_PLAYERS, TIYATRO_MIN_PLAYERS } from '../engine/tiyatro.js?v=ada3a6b2';
import { SES_MAX_OYUNCU, SES_MIN_OYUNCU } from '../ses/oyun.js?v=ada3a6b2';
import { TONE_MAX_PLAYERS, TONE_MIN_PLAYERS, TONE_ROUNDS_MAX } from '../engine/tone.js?v=ada3a6b2';
import { serverUrl } from './net.js?v=ada3a6b2';
import { SES_KAYNAK_SATIRI } from '../data/ses.js?v=ada3a6b2';
import { KILAVUZLAR, KURALLAR, KURAL_SIRASI,                               } from '../data/kurallar.js?v=ada3a6b2';
import { kilavuzAdimlari, kuralMaddeleri, modSimgesi } from './kuralekrani.js?v=ada3a6b2';
import { GIZLILIK_BASLIK, KALDIRMA_EPOSTA, privacyLink, removalMailto, YASAL_ADRES_YOK, YASAL_BASLIK, YASAL_METIN } from '../data/yasal.js?v=ada3a6b2';

export function menuView(ui    , hasSaved         , build        , deneme = false)         {
  return menuScreen(hasSaved, deneme) + (ui.sheet === 'info' ? infoSheet(build) : '');
}

/** Gizlilik bağlantısı: sitede aynı sekmede açılır; uygulamada (Capacitor) tarayıcıda, site adresiyle. */
function privacyRow()         {
  const l = privacyLink(globalThis.location);
  return `<a class="btn outline legal-row" href="${esc(l.href)}"${l.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${GIZLILIK_BASLIK}<span aria-hidden="true">›</span></a>`;
}

/** "Bilgi": ana menünün üstüne açılan alt sayfa (menüdeki kartları örtmez, kapatma düğmesi var). */
function infoSheet(build        )         {
  return `<div class="overlay" data-act="closeSheet"><div class="sheet" data-stop><h2>Bilgi</h2>${boundsBlock()}
    <p class="hint">Mikrofon yalnız Ses Doğruluğu oyununda, siz kayıt başlatınca açılır. Kayıt yalnız cihazın belleğinde kalır ve hiçbir yere gönderilmez. Kamera yalnız Kendini kaydet düğmesine basınca açılır; video yalnız bu telefonda kalır, Kapat dediğinizde silinir, galeriye yalnız siz isterseniz kaydedilir. Titreşim ve hareket azaltma cihazın kendi ayarlarına uyar.</p>
    <button class="btn outline legal-row" data-act="go" data-v="legal">${YASAL_BASLIK}<span aria-hidden="true">›</span></button>
    ${privacyRow()}
    <p class="hint">${esc(SES_KAYNAK_SATIRI)}</p>
    <p class="hint surum" data-act="surumDokun">Prototip · ${esc(build)} · telefonu dik tutun</p>
    ${primary('Kapat', 'closeSheet')}</div></div>`;
}

function menuScreen(hasSaved         , deneme         )         {
  return screen({
    kind: 'KURULUM',
    cls: 'menu is-dark',
    noTag: true,
    body: `
      <div class="logo"><div class="t1">TAKLİDİM</div><div class="t2">SENSİN</div>
        <div class="menu-wheel">${wheel(0, 0, false)}</div>
        <div class="sub">Rol yap, taklit et, gizlice puanla.</div></div>
      ${hasSaved ? `<div class="card saved"><b>Yarım kalan oyun var</b><p class="hint">Kaldığın turdan devam edebilirsin.</p>
        <div class="row" style="margin-top:10px">${primary('Oyuna devam et', 'resume')}</div>
        <button class="btn ghost" data-act="discardSaved">Sil ve yeni başla</button></div>` : ''}
      <div class="menu-links">
        <button class="btn outline" data-act="pickKyo">Kendi Kartını Yaz</button>
        ${deneme ? '<button class="btn outline" data-act="sesAc" data-v="ses">Ses doğruluğu: serbest deneme</button>' : ''}
        <div class="menu-mini"><button class="btn ghost" data-act="go" data-v="rules">Nasıl oynanır?</button>
          <button class="btn ghost" data-act="sheet" data-v="info">Bilgi</button></div>
      </div>`,
    footer: `${primary('Tek telefonla oyna', 'go', 'data-v="format"')}
      ${
        serverUrl()
          ? `<button class="btn teal" data-act="go" data-v="onlineHome">Online oyna</button>
      <p class="hint center">Online: herkes kendi telefonuyla taklidimsensin.app adresinden katılır.</p>`
          : ''
      }`,
  });
}

/** Emoji şimşek kendi sarısıyla gelir, sarı kutuda kaybolur; çizim yazı rengini alır. */
const SIMSEK = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M13.5 2 4.5 13.5h6L9 22l10-12.5h-6.5z"/></svg>';

const RULE_ICONS                                     = {
  team: ['t-coral', 'A·B'],
  solo: ['t-teal', '1'],
  tone: ['t-violet', '“…”'],
  meme: ['t-coral', '▶'],
  emoji: ['t-yellow', '😜'],
  ses: ['t-teal', '♪'],
  acil: ['t-coral', '!'],
  meslek: ['t-teal', 'M'],
  mimik: ['t-violet', 'S'],
  tiyatro: ['t-violet', 'T'],
  akim: ['t-yellow', '#'],
  quick: ['t-yellow', SIMSEK],
};

// ---------- Oyun kartları (tek telefonda seçim, odada lobi) ----------

                     
              
                                                 
               
                                                                       
                                   
                
 

/** Takımlı'nın ayrı kişi sabiti yok: sınır, doğrulayıcının 2-4 takıma dağıtılmış n kişiyi kabul edip etmediğinden okunur. */
function takimliSinir()                   {
  const settings = { format: 'team' }                ;
  const uyar = (n        )          =>
    [2, 3, 4].some((k) => {
      const teams = Array.from({ length: k }, (_, t) => ({ name: `T${t}`, players: Array.from({ length: n }, (_, i) => `o${i}`).filter((_, i) => i % k === t) }));
      return validateSetup({ teams, settings }) === null;
    });
  const uyan = Array.from({ length: 24 }, (_, i) => i + 1).filter(uyar);
  return [Math.min(...uyan), Math.max(...uyan)];
}

/** Hızlı Rol'ün iki adı motorda ikili türdür (QuickSetup.names); oda da tam iki kişi ister. */
const IKI_KISI                                = 2;

export const OYUNLAR                              = {
  team: { act: 'pickTeam', ozet: 'Takımlar yarışır', sinir: takimliSinir() },
  quick: { act: 'pickQuick', ozet: 'Birbirinizi taklit edin', sinir: [IKI_KISI, IKI_KISI] },
  solo: { act: 'pickSolo', ozet: 'Takım yok, herkes yarışır', sinir: [SOLO_MIN, SOLO_MAX] },
  tone: { act: 'pickTone', ozet: 'Bir cümle, farklı tonlar', sinir: [TONE_MIN_PLAYERS, TONE_MAX_PLAYERS] },
  meme: { act: 'pickMeme', ozet: 'Viral videoyu taklit et', sinir: [MEME_MIN_PLAYERS, MEME_MAX_PLAYERS], deneme: true },
  emoji: { act: 'pickEmoji', ozet: 'Çıkan emojiyi taklit et', sinir: [EMOJI_MIN_PLAYERS, EMOJI_MAX_PLAYERS] },
  ses: { act: 'pickSes', ozet: 'Duyduğun sesi çıkar', sinir: [SES_MIN_OYUNCU, SES_MAX_OYUNCU], deneme: true },
  acil: { act: 'pickAcil', ozet: 'Ani bir durumu oyna', sinir: [ACIL_MIN_PLAYERS, ACIL_MAX_PLAYERS], deneme: true },
  meslek: { act: 'pickMeslek', ozet: 'Metni meslek gibi oku', sinir: [MESLEK_MIN_PLAYERS, MESLEK_MAX_PLAYERS], deneme: true },
  mimik: { act: 'pickMimik', ozet: 'Biri okur, öbürü oynar', sinir: [MIMIK_MIN_PLAYERS, MIMIK_MAX_PLAYERS], deneme: true },
  tiyatro: { act: 'pickTiyatro', ozet: 'Kısa komik sahneler', sinir: [TIYATRO_MIN_PLAYERS, TIYATRO_MAX_PLAYERS], deneme: true },
  akim: { act: 'pickAkim', ozet: 'Fiyat tahmini, ritim, sahtekar', sinir: [AKIM_MIN_PLAYERS, AKIM_MAX_PLAYERS], deneme: true },
};

export const kisiYazisi = (mod          )         => {
  const [az, cok] = OYUNLAR[mod].sinir;
  return az === cok ? `${az} kişi` : `${az}-${cok} kişi`;
};
export const oyunaUyar = (mod          , n        )          => n >= OYUNLAR[mod].sinir[0] && n <= OYUNLAR[mod].sinir[1];

/** Oyunun resmi: kılavuzun çizim parçalarıyla aynı dil (kuralekrani.ts). */
const oyunResmi = (mod          )         => `<span class="oy-resim" aria-hidden="true">${modSimgesi(mod)}</span>`;

/** Karttan ayrı, kardeş düğme: oyunu seçmez, kılavuzunu açar. */
const oyunSorusu = (mod          )         =>
  `<button class="oy-soru" data-act="kilavuzAc" data-id="${mod}" aria-label="${esc(KURALLAR[mod].baslik)} nasıl oynanır"><span aria-hidden="true">?</span></button>`;

function oyunKarti(mod          )         {
  const o = OYUNLAR[mod];
  return `<div class="oy-kart"><button class="choice oy-sec" data-act="${o.act}">${oyunResmi(mod)}<span class="tx"><b>${esc(KURALLAR[mod].baslik)}</b><span>${esc(o.ozet)}</span></span>
      <span class="oy-alt"><span class="oy-kisi">${kisiYazisi(mod)}</span>${o.deneme ? '<span class="badge">DENEME</span>' : ''}</span></button>${oyunSorusu(mod)}</div>`;
}

/** Lobideki yatay kart. Kurana düğme (oda o oyuna uymasa da basılır: kişi gelmeye devam eder), katılana yalnız bilgi. */
export function lobiKarti(mod           , n        , secili         , kuran         )         {
  const [az] = OYUNLAR[mod].sinir;
  const uyar = oyunaUyar(mod, n);
  const kisi = `${kisiYazisi(mod)}${uyar ? '' : n < az ? ` · ${az - n} kişi eksik` : ` · odada ${n} kişi var`}`;
  const cls = `choice oy-sec${secili ? ' on' : ''}${uyar ? '' : ' uymaz'}`;
  const ic = `${oyunResmi(mod)}<span class="tx"><b>${esc(KURALLAR[mod].baslik)}</b><span id="oy-not-${mod}">${esc(OYUNLAR[mod].ozet)}<span class="oy-kisi">${kisi}</span></span></span>`;
  return `<div class="oy-kart yatay">${
    kuran
      ? `<button class="${cls}" data-act="oset" data-k="mode" data-v="${mod}" aria-label="${esc(KURALLAR[mod].baslik)}" aria-describedby="oy-not-${mod}" aria-pressed="${secili}">${ic}</button>`
      : `<div class="${cls}">${ic}</div>`
  }${oyunSorusu(mod)}</div>`;
}

// ---------- Ayarlar: seçenek adları ve seçilinin ne yaptığı (tek telefon ve oda aynı alanı kullanır) ----------

const TAKIM_SECENEK = {
  roleSelect: ['Rol seçimi', [['wheel', 'Çark'], ['self', 'Oyuncu seçer'], ['rival', 'Rakip seçer'], ['sequential', 'Sırayla']]],
  length: ['Uzunluk', [['fast', 'Hızlı 2'], ['medium', 'Orta 4'], ['long', 'Uzun 8'], ['free', 'Serbest']]],
  levelMode: ['Seviye', [['basit', 'Kolay'], ['orta', 'Orta'], ['hayal', 'Zor'], ['ladder', 'Kolay-Zor']]],
  timing: ['Süre', [['timed', 'Süreli'], ['untimed', 'Dakikasız']]],
  scoring: ['Puanlama', [['free', 'Serbest (1–10)'], ['criteria', 'Puantajlı (5 kriter)']]],
  writing: ['Senaryo', [['card', 'Kart'], ['kyo', 'Kendin Yaz'], ['mixed', 'Karma']]],
}                                                       ;
                                                    

const takimDegeri = (k            , s              )         => (k === 'scoring' ? scoringOf(s) : k === 'writing' ? writingOf(s) : s[k]);

export const takimBasligi = (k            )         => TAKIM_SECENEK[k][0];

/** Seçili değerin kısa adı (özet satırları). */
export function takimAdi(k            , s              )         {
  const v = takimDegeri(k, s);
  if (k === 'length' && v === 'free') return `Serbest ${s.freeTurns}`;
  return (TAKIM_SECENEK[k][1]                      ).find(([x]) => x === v) [1].replace(/ \(.*\)$/, '');
}

/** Seçili değer ne yapar: tek kısa satır. */
export function takimNotu(k            , s              )         {
  const v = takimDegeri(k, s);
  const solo = formatOf(s) === 'solo';
  const per = turnsPerPlayer(s.length, s.freeTurns);
  if (k === 'length') return `Herkes ${per} kez sahneye çıkar.`;
  if (k === 'levelMode' && v === 'ladder') {
    const seviyeler = new Set(Array.from({ length: per }, (_, i) => LEVEL_LABEL[levelFor('ladder', per, i)]));
    return `Kartlar zorlaşır: ${[...seviyeler].join(', ')}.`;
  }
  const NOT                         = {
    wheel: 'Rolü çark belirler; beğenmezsen 1 veto hakkın var.',
    self: 'Sırası gelen, rolünü kendi seçer.',
    rival: `Rolünü ${solo ? 'öbür oyuncular' : 'rakipler'} seçer; anlaşamazsa çark döner.`,
    sequential: 'Roller sırayla dağıtılır, seçim yok.',
    basit: 'Kartların hepsi kolay.',
    orta: 'Kartların hepsi orta zorlukta.',
    hayal: 'Kartların hepsi zor.',
    timed: 'Kartta yazan süre işler, 1-5 dakika.',
    untimed: 'Süre yok; sahneyi Perde düğmesi bitirir.',
    free: `Her ${solo ? 'oyuncu' : 'rakip'} sahneye tek puan verir, 1-10.`,
    criteria: '5 ölçüte ayrı ayrı 1-10; en çok 50 puan.',
    card: 'Senaryolar hazır kartlardan gelir.',
    kyo: 'Senaryoyu her turda takım arkadaşların yazar.',
    mixed: 'Bir tur hazır kart, bir tur Kendin Yaz.',
  };
  return NOT[v];
}

const alan = (ad        , ic        , not        )         => `<div class="field"><label>${ad}</label>${ic}<p class="hint">${not}</p></div>`;
const TUR_SAYISI                     = ['2', '3', '4', '5', '6'].map((n) => [n, n]);

export function takimAlani(k            , s              , act                )         {
  const dugmeler = seg(k, TAKIM_SECENEK[k][1]                      , takimDegeri(k, s), act);
  const ek = k === 'length' && s.length === 'free' ? `<div class="row" style="align-items:center"><span class="muted">Kişi başı tur</span>${seg('freeTurns', TUR_SAYISI, String(s.freeTurns), act)}</div>` : '';
  return alan(TAKIM_SECENEK[k][0], (k === 'roleSelect' ? `<div class="seg-2x2">${dugmeler}</div>` : dugmeler) + ek, takimNotu(k, s));
}

/** Tek Cümle ayarının seçili değeri ne yapar: tek kısa satır. */
export function tonNotu(k                                    , t              )         {
  if (k === 'toneCount') return t.change === 'locked' ? `Her turda ${t.toneCount} ton söylenir.` : 'Sırası gelen, kendi turunda 5 ya da 10 yapabilir.';
  if (k === 'rounds') return `Herkes ${t.rounds} kez oynar.`;
  return t.toneSec === null ? 'Süre yok; oyuncu Sonraki ton’a basar.' : `Ton başına ${t.toneSec} saniye, sonra sıradaki ton gelir.`;
}

/** Hızlı Rol ayarının seçili değeri ne yapar. */
export const hizliNotu = (k                             , q                               )         =>
  k === 'durationSec' ? 'Süre dolunca sahne kendiliğinden biter.' : q.imitation ? 'Rolünü karşındaki gibi konuşarak oynarsın.' : 'Rolünü kendi tarzınla oynarsın.';

/** Tek Cümle ayarları; odada tur alanının anahtarı başkadır (`toneRounds`). */
export function tonAlani(k                                    , t              , act                 )         {
  if (k === 'toneCount') {
    return alan('Ton sayısı', seg('toneCount', [['5', '5 ton'], ['10', '10 ton']], String(t.toneCount), act), tonNotu(k, t));
  }
  if (k === 'rounds') {
    const turlar = Array.from({ length: TONE_ROUNDS_MAX }, (_, i)                   => [String(i + 1), String(i + 1)]);
    return alan('Oyuncu başına tur', seg(act === 'oset' ? 'toneRounds' : 'rounds', turlar, String(t.rounds), act), tonNotu(k, t));
  }
  const sn = t.toneSec === null ? '' : seg('toneSec', ['5', '10', '15', '20', '30', '60'].map((n)                   => [n, n]), String(t.toneSec), act);
  return alan('Ton süresi', seg('toneSecOn', [['off', 'Kapalı'], ['on', 'Açık']], t.toneSec === null ? 'off' : 'on', act) + sn, tonNotu(k, t));
}

export function hizliAlani(k                             , q                                               , act                 )         {
  return k === 'imitation'
    ? alan('Karşılıklı taklit', seg('imitation', [['on', 'Açık'], ['off', 'Kapalı']], q.imitation ? 'on' : 'off', act), hizliNotu(k, q))
    : alan('Sahne süresi', seg('durationSec', [['15', '15 sn'], ['30', '30 sn'], ['60', '60 sn']], String(q.durationSec), act), hizliNotu(k, q));
}

export function formatView()         {
  const izgara = (modlar            )         => `<div class="oy-izgara">${modlar.map(oyunKarti).join('')}</div>`;
  const sutun = (baslik        , mod          )         => `<section class="oy-sutun"><h2 class="oy-bas">${baslik}</h2>${oyunKarti(mod)}</section>`;
  return screen({
    kind: 'KURULUM',
    title: 'Oyun seç',
    back: 'home',
    cls: 'oy-ekran',
    body: `<div class="oy-izgara">${sutun('Takımla', 'team')}${sutun('Yalnız ikiniz', 'quick')}</div>
      <h2 class="oy-bas">Herkes kendi adına</h2>
      ${izgara(KURAL_SIRASI.filter((m) => m !== 'team' && m !== 'quick'))}
      <p class="hint oy-yakinda">Yakında: Takımlı Çift Rol, takımdaki iki kişi tek rolü birlikte oynar.</p>`,
  });
}

export function teamPlayersView(ui    )         {
  const t = ui.team;
  const boxes = t.teams
    .map((team, ti) => {
      const rows = team.players
        .map(
          (name, pi) => `<div class="pl"><input data-in="player" data-t="${ti}" data-p="${pi}" value="${esc(name)}" placeholder="Oyuncu adı" maxlength="16" autocomplete="off" enterkeyhint="next">
          ${team.players.length > 2 ? `<button class="x" data-act="delPlayer" data-t="${ti}" data-p="${pi}" aria-label="Sil">×</button>` : ''}</div>`,
        )
        .join('');
      return `<div class="team-box" style="--c:${TEAM_COLORS[ti]}">
        <div class="team-head"><span class="avatar sm" style="--c:${TEAM_COLORS[ti]}">${TEAM_LETTERS[ti]}</span>
          <input data-in="teamName" data-t="${ti}" value="${esc(team.name)}" maxlength="18" aria-label="Takım adı">
          ${t.teams.length > 2 ? `<button class="x" data-act="delTeam" data-t="${ti}" aria-label="Takımı sil">×</button>` : ''}</div>
        ${rows}
        ${team.players.length < 6 ? `<button class="add" data-act="addPlayer" data-t="${ti}">+ Oyuncu ekle</button>` : ''}
        <p class="hint">Okuyucu / Sayman: takım arkadaşı</p></div>`;
    })
    .join('');
  const count = t.teams.reduce((a, x) => a + x.players.filter((n) => n.trim()).length, 0);
  return screen({
    kind: 'KURULUM',
    title: 'Oyuncular',
    right: '1/3',
    back: 'go" data-v="format',
    help: 'Her takımda en az 2 oyuncu olur, çünkü sahnedeki oyuncunun takım arkadaşı Okuyucudur. Takımlar dönüşümlü oturur: A, B, A, B.',
    body: `${boxes}
      ${t.teams.length < 4 ? `<button class="btn outline" data-act="addTeam">+ Takım ekle</button>` : ''}
      <p class="note"><b>${count} oyuncu · ${t.teams.length} takım.</b> Telefon saat yönünde dolaşır; masada takımlar dönüşümlü otursun.</p>`,
    footer: `${primary('Devam', 'teamNext1')}
      <button class="btn ghost" data-act="quickStartTeam">${t.settings.writing === 'kyo' ? 'Hızlı Başlangıç (Kendin Yaz ile)' : 'Hızlı Başlangıç (varsayılan ayarlarla başla)'}</button>`,
  });
}

/** Adı yazılmış oyuncu sayısı; main.ts yazarken yeniden çizmeden günceller (odak bozulmasın). */
export const soloSayi = (ui    )         => `${ui.solo.filter((n) => n.trim()).length} oyuncu`;

export function soloPlayersView(ui    )         {
  const names = ui.solo
    .map(
      (name, i) => `<div class="pl"><input data-in="sname" data-i="${i}" value="${esc(name)}" placeholder="${i + 1}. oyuncu" maxlength="16" autocomplete="off" enterkeyhint="next">
        ${ui.solo.length > SOLO_MIN ? `<button class="x" data-act="delSoloName" data-i="${i}" aria-label="Sil">×</button>` : ''}</div>`,
    )
    .join('');
  return screen({
    kind: 'KURULUM',
    title: 'Tek Tek',
    right: '1/3',
    back: 'go" data-v="format',
    help: 'Takım yok, herkes kendi adına oynar. Sahnede bir oyuncu olur; Okuyucu, oturmada ondan önceki oyuncudur ve o da oy verir. Sahnedeki dışında herkes gizlice puanlar; puan oyuncunun kendisine yazılır, en çok puanlı kazanır.',
    body: `<div class="field"><label>Oyuncular</label>${names}
        ${ui.solo.length < SOLO_MAX ? `<button class="add" data-act="addSoloName">+ Oyuncu ekle</button>` : ''}</div>
      <p class="note"><b data-solo-sayi>${soloSayi(ui)}</b> (en az ${SOLO_MIN}, en çok ${SOLO_MAX}). Telefon saat yönünde dolaşır; masada oturduğunuz sırayla yazın. Okuyucu, oturmada sahnedekinden önceki kişidir.</p>`,
    footer: `${primary('Devam', 'soloNext')}
      <button class="btn ghost" data-act="quickStartTeam">Hızlı Başlangıç (varsayılan ayarlarla başla)</button>`,
  });
}

export function teamRolesView(ui    )         {
  const v = ui.team.settings.roleSelect;
  const solo = formatOf(ui.team.settings) === 'solo';
  const c = ([val, title]                  ) =>
    `<button class="choice ${v === val ? 'on' : ''}" data-act="set" data-k="roleSelect" data-v="${val}"><span class="radio" aria-hidden="true"></span><span class="tx"><b>${title}</b><span>${takimNotu('roleSelect', { ...ui.team.settings, roleSelect: val                               })}</span></span></button>`;
  return screen({
    kind: 'KURULUM',
    title: 'Rol seçimi',
    right: '2/3',
    back: solo ? 'go" data-v="soloPlayers' : 'go" data-v="teamPlayers',
    help: 'Çarkta 1-6 rol, 7 Joker (sen seçersin), 8 Zor Rol (rakipler seçer). Çark dışındaki seçeneklerde Veto yerine oyun başına 1 "Rol değiştir" hakkı vardır.',
    body: `<div class="choices">
      ${(TAKIM_SECENEK.roleSelect[1]                      ).map(c).join('\n      ')}
    </div>
    <p class="note">Çark dışındaki seçeneklerde Veto yerine oyun başına 1 “Rol değiştir” hakkı vardır.</p>`,
    footer: primary('Devam', 'go', 'data-v="teamSettings"'),
  });
}

export function teamSettingsView(ui    )         {
  const s = ui.team.settings;
  const players = formatOf(s) === 'solo' ? ui.solo.filter((n) => n.trim()).length : ui.team.teams.reduce((a, x) => a + x.players.filter((n) => n.trim()).length, 0);
  const per = turnsPerPlayer(s.length, s.freeTurns);
  const mins = players * per * 4;
  const solo = formatOf(s) === 'solo';
  const soloN = ui.solo.filter((n) => n.trim()).length;
  const sizes = ui.team.teams.map((t) => t.players.filter((n) => n.trim()).length);
  const fewest = Math.min(...sizes.map((n) => players - n));
  return screen({
    kind: 'KURULUM',
    title: 'Oyun ayarı',
    right: '3/3',
    back: 'go" data-v="teamRoles',
    help: 'Kişi başı tur: Hızlı 2, Orta 4, Uzun 8. Kolay-Zor: her oyuncunun kartları kendi turları ilerledikçe zorlaşır; gelecek seviyeler seçimin altında yazar. Tur başına ortalama 4 dk.',
    body: `
      ${takimAlani('length', s, 'set')}
      ${takimAlani('levelMode', s, 'set')}
      ${foldBox(!!ui.fold.teamMore, 'teamMore', 'Diğer ayarlar', `${takimAdi('timing', s)} · ${takimAdi('scoring', s)} · ${s.scores === 'hidden' ? 'Skorlar sonda' : 'Turlar arasında'}${solo ? '' : ` · ${takimAdi('writing', s)}`}`, `
      ${takimAlani('timing', s, 'set')}
      ${takimAlani('scoring', s, 'set')}
      ${scoresField(s.scores, 'set')}
      ${solo ? '' : takimAlani('writing', s, 'set')}
      `)}
      <div class="card summary"><h3>Özet</h3>
        <div class="sum-big"><b>${players * per}</b> sahne <span>· tahmini ${mins >= 60 ? `${Math.floor(mins / 60)} sa ${mins % 60 ? `${mins % 60} dk` : ''}` : `${mins} dk`}</span></div>
        <p class="hint">${players} oyuncu × ${per} tur · ${solo ? 'Tek Tek · ' : ''}Arkadaşlarla · ${solo || writingOf(s) === 'card' ? 'Klasik' : writingOf(s) === 'kyo' ? 'Kendin Yaz' : 'Karma'} · Türkçe · ${scoringOf(s) === 'criteria' ? 'Puantajlı (50 üzerinden)' : 'Serbest puan (1-10)'}</p></div>
      ${boundsLine()}
      ${solo ? (soloN === 2 ? '<div class="notice">Tam 2 oyuncuyla her sahneyi öbür oyuncu puanlar; o aynı zamanda Okuyucudur. Tur puanı onun verdiği puandır.</div>' : soloN === 3 ? `<div class="notice">Tam 3 oyuncuyla her sahneyi 2 kişi puanlar (Okuyucu dahil). Ortalama açıklanınca tek oyu ele verebilir; mümkünse daha çok oyuncuyla oynayın.</div>` : '') : fewest <= 2 ? `<div class="notice">Bazı sahneleri yalnız ${fewest} rakip puanlayacak. Ortalama açıklanınca oylar tahmin edilebilir; mümkünse 3 veya daha çok takım kurun.</div>` : ''}`,
    footer: primary('Oyunu başlat', 'startTeam'),
  });
}

export function toneSetupView(ui    )         {
  const t = ui.tone;
  const names = t.names
    .map(
      (name, i) => `<div class="pl"><input data-in="tname" data-i="${i}" value="${esc(name)}" placeholder="${i + 1}. oyuncu" maxlength="16" autocomplete="off" enterkeyhint="next">
        ${t.names.length > TONE_MIN_PLAYERS ? `<button class="x" data-act="delToneName" data-i="${i}" aria-label="Sil">×</button>` : ''}</div>`,
    )
    .join('');
  const players = t.names.filter((n) => n.trim()).length;
  const total = players * t.settings.rounds;
  const sec = t.settings.toneSec;
  return screen({
    kind: 'KURULUM',
    title: 'Tek Cümle',
    back: 'go" data-v="format',
    help: 'Sırası gelen oyuncuya bir cümle ve 5 ya da 10 ton gelir. Cümleyi tonları sırayla değiştirerek söyler; diğerleri 1-10 gizli puan verir. Cümleyi ve tonları kendin de yazabilirsin.',
    body: `<div class="field"><label>Oyuncular</label>${names}
        ${t.names.length < TONE_MAX_PLAYERS ? `<button class="add" data-act="addToneName">+ Oyuncu ekle</button>` : ''}</div>
      ${tonAlani('toneCount', t.settings, 'tset')}
      ${tonAlani('rounds', t.settings, 'tset')}
      ${tonAlani('toneSec', t.settings, 'tset')}
      <div class="field"><label>Oylama</label>${seg('vote', [['secret', 'Tek tek (gizli)'], ['quick', 'Hızlı oy']], t.settings.secretVote ? 'secret' : 'quick', 'tset')}
        <p class="hint">${t.settings.secretVote ? 'Telefon dolaşır; herkes sırayla gizlice puanlar.' : 'Tur bitince herkesin puanı tek ekranda girilir; oylar açıktır.'}</p></div>
      ${changeField(t.settings.change, 'tset')}
      ${scoresField(t.settings.scores, 'tset')}
      <div class="card summary"><h3>Özet</h3>
        <div class="sum-big"><b>${total}</b> tur <span>· ${players} oyuncu × ${t.settings.rounds}</span></div>
        <p class="hint">Her turda 1 cümle, ${t.settings.toneCount} ton${sec === null ? '' : ` · ton başına ${sec} sn`}</p></div>
      ${boundsLine()}`,
    footer: primary('Oyunu başlat', 'startTone'),
  });
}

export function quickSetupView(ui    )         {
  const q = ui.quick;
  const rel = (val        , ic        , title        , sub        ) =>
    `<button class="choice ${q.relation === val ? 'on' : ''}" data-act="qset" data-k="relation" data-v="${val}"><span class="ic ${val === 'ebeveyn' ? 't-teal' : val === 'arkadas' ? 't-coral' : 't-violet'}">${ic}</span><span class="tx"><b>${title}</b><span>${sub}</span></span></button>`;
  const [a, b] = q.names;
  return screen({
    kind: 'KURULUM',
    title: 'Hızlı Rol',
    back: 'go" data-v="format',
    help: 'Kart hem olayı hem iki rolü verir. İkiniz aynı anda oynarsınız. Taklit açıkken taklit edilen kişi, onu taklit edeni puanlar: “Seni ne kadar iyi yansıttı?”.',
    body: `
      <div class="field"><label>Kim kimle oynuyor?</label><div class="choices">
        ${rel('ebeveyn', 'E↔E', 'Ebeveyn ↔ Evlat', 'Rol takası: ebeveyn evladı, evlat ebeveyni taklit eder')}
        ${rel('arkadas', 'A↔A', 'Arkadaş ↔ Arkadaş', 'Birbirinizi taklit edersiniz')}
        ${rel('partner', 'P↔P', 'Partner ↔ Partner', 'Birbirinizi taklit edersiniz')}
      </div></div>
      <div class="field"><label>Oyuncular</label>
        <div class="pl"><input data-in="qname" data-i="0" value="${esc(a)}" placeholder="1. oyuncu" maxlength="16" autocomplete="off"></div>
        <div class="pl"><input data-in="qname" data-i="1" value="${esc(b)}" placeholder="2. oyuncu" maxlength="16" autocomplete="off"></div></div>
      ${q.relation === 'ebeveyn' ? `<div class="field"><label>Ebeveyn kim?</label>${seg('parentIndex', [['0', a.trim() || '1. oyuncu'], ['1', b.trim() || '2. oyuncu']], String(q.parentIndex), 'qset')}</div>` : ''}
      ${hizliAlani('imitation', q, 'qset')}
      ${hizliAlani('durationSec', q, 'qset')}
      ${scoresField((q                                  ).scores, 'qset')}
      ${boundsLine()}`,
    footer: primary('Başla', 'startQuick'),
  });
}

/** Telif ve kaldırma talebi ekranı. Adres (KALDIRMA_EPOSTA) boşsa düğme pasif. Metin sabit; kullanıcı girdisi yok. */
export function legalView()         {
  const href = removalMailto(undefined, KALDIRMA_EPOSTA);
  return screen({
    kind: 'KURULUM',
    title: YASAL_BASLIK,
    back: 'home',
    body: `<div class="card legal">${YASAL_METIN.map((p) => `<p>${esc(p)}</p>`).join('')}</div>`,
    footer: href
      ? `<a class="btn primary" href="${esc(href)}">E-posta ile talep gönder</a>`
      : `<button class="btn primary" disabled>E-posta ile talep gönder</button><p class="hint center">${YASAL_ADRES_YOK}</p>`,
  });
}

/** "Nasıl oynanır?": mod başına bölüm, hepsi kapalı gelir (telefonda kaydırmadan sığar); metinler mod ilk açılışındaki kural ekranıyla aynıdır (data/kurallar.ts). */
export function rulesView()         {
  const bolumler = KURAL_SIRASI.map((m) => {
    const [cls, ic] = RULE_ICONS[m];
    return `<details class="card rules"><summary><h3><span class="ic ${cls}">${ic}</span>${esc(KURALLAR[m].baslik)}</h3></summary>${kilavuzAdimlari(KILAVUZLAR[m])}${kuralMaddeleri(m)}</details>`;
  }).join('\n      ');
  return screen({
    kind: 'KURULUM',
    title: 'Nasıl oynanır?',
    cls: 'rules-screen',
    back: 'home',
    body: `${bolumler}
      <details class="card rules"><summary><h3><span class="ic t-violet">!</span>Sınır Listesi</h3></summary>${boundsBlock()}</details>`,
    footer: primary('Tamam', 'home'),
  });
}
