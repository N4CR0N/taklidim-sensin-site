// Kurulum ekranları: ana menü, biçim, oyuncular/takımlar, rol seçimi, ayarlar, Hızlı Rol kurulumu, kurallar.
                                     
import { boundsBlock, boundsLine, changeField, esc, primary, scoresField, screen, seg, TEAM_COLORS, wheel } from './common.js';
import { SOLO_MAX, SOLO_MIN, TEAM_LETTERS } from '../engine/team.js';
import { formatOf, scoringOf, turnsPerPlayer, writingOf } from '../engine/rules.js';
import { TONE_MAX_PLAYERS, TONE_MIN_PLAYERS, TONE_ROUNDS_MAX } from '../engine/tone.js';
import { serverUrl } from './net.js';
import { KALDIRMA_EPOSTA, removalMailto, YASAL_ADRES_YOK, YASAL_BASLIK, YASAL_METIN } from '../data/yasal.js';

export function menuView(ui    , hasSaved         , build        )         {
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
        <div class="menu-mini"><button class="btn ghost" data-act="go" data-v="rules">Nasıl oynanır?</button>
          <details class="menu-set"><summary class="btn ghost">Ayarlar</summary>
            <div class="card menu-set-panel"><h3>Ayarlar ve bilgi</h3>${boundsBlock()}
              <p class="hint">Ses yok. Titreşim ve hareket azaltma cihazın kendi ayarlarına uyar.</p>
              <button class="btn outline legal-row" data-act="go" data-v="legal">${YASAL_BASLIK}<span aria-hidden="true">›</span></button>
              <p class="hint">Prototip · ${esc(build)} · telefonu dik tutun</p></div></details></div>
      </div>`,
    footer: `${primary('Tek telefonla oyna', 'go', 'data-v="format"')}
      ${
        serverUrl()
          ? `<button class="btn teal" data-act="go" data-v="onlineHome">Online oyna</button>
      <p class="hint center">Online: herkes kendi telefonundan, uygulama ya da siteden katılır.</p>`
          : ''
      }`,
  });
}

export function formatView()         {
  const c = (act        , ic        , title        , sub        , badge = '', disabled = false, tone = '') =>
    `<button class="choice" ${disabled ? 'disabled' : `data-act="${act}"`}><span class="ic ${tone}">${ic}</span>
      <span class="tx"><b>${esc(title)}</b><span>${esc(sub)}</span></span>${badge ? `<span class="badge${disabled ? ' soon' : ''}">${badge}</span>` : ''}</button>`;
  return screen({
    kind: 'KURULUM',
    title: 'Oyun biçimi',
    back: 'home',
    help: 'Takımlıda takımlar yarışır, rakipler puanlar. Tek Tek: takım yok, herkes kendi adına oynar (3-10 kişi). Hızlı Rol iki kişiliktir, çarksızdır, 10 rolde biter (s.3). Tek Cümle: bir cümleyi 5 ya da 10 tonda söylersin, herkes puanlar. Emoji: çıkan emojiyi taklit edersin, hakem ✓/✗ basar.',
    body: `<div class="choices">
      ${c('pickTeam', 'A·B', 'Takımlı', 'Takımlar yarışır, rakipler gizlice puanlar', '', false, 't-coral')}
      ${c('pickQuick', '⚡', 'Hızlı Rol · Reels', '1v1, çarksız, karşılıklı taklit, 10 rolde biter', 'YENİ', false, 't-yellow')}
      ${c('pickTone', '“…”', 'Tek Cümle', 'Bir cümle, 5 ya da 10 ton. Herkes sırayla söyler, diğerleri puanlar', 'YENİ', false, 't-violet')}
      ${c('pickMeme', '▶', 'Viral Videolar', 'Kült dizi/film replikleri ve viral sahneler; sen taklit edersin, diğerleri puanlar', 'DENEME', false, 't-coral')}
      ${c('pickEmoji', '😜', 'Emoji', 'Çıkan emojiyi taklit et; hakem ✓/✗ basar, sürede en çok doğru yapan kazanır', 'YENİ', false, 't-yellow')}
      ${c('pickSolo', '1', 'Tek Tek', 'Takım yok: herkes kendi adına oynar, en çok puanlı kazanır', 'YENİ', false, 't-teal')}
      ${c('', '2', 'Takımlı Çift Rol', 'Takımdaki iki kişi tek rolü birlikte oynar', 'YAKINDA', true, 't-violet')}
    </div>
    <p class="note">Arkadaşlarla destesi, Türkçe. Skorlar turlar arasında ya da oyun sonunda: kurulumda seçilir.</p>`,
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
    help: 'Her takımda en az 2 oyuncu olur, çünkü sahnedeki oyuncunun takım arkadaşı Okuyucudur. Takımlar dönüşümlü oturur: A, B, A, B (s.4).',
    body: `${boxes}
      ${t.teams.length < 4 ? `<button class="btn outline" data-act="addTeam">+ Takım ekle</button>` : ''}
      <p class="note"><b>${count} oyuncu · ${t.teams.length} takım.</b> Telefon saat yönünde dolaşır; masada takımlar dönüşümlü otursun.</p>
      ${ui.error ? `<div class="error">${esc(ui.error)}</div>` : ''}`,
    footer: `${primary('Devam', 'teamNext1')}
      <button class="btn ghost" data-act="quickStartTeam">${t.settings.writing === 'kyo' ? 'Hızlı Başlangıç (Kendin Yaz ile)' : 'Hızlı Başlangıç (varsayılan ayarlarla başla)'}</button>`,
  });
}

export function soloPlayersView(ui    )         {
  const names = ui.solo
    .map(
      (name, i) => `<div class="pl"><input data-in="sname" data-i="${i}" value="${esc(name)}" placeholder="${i + 1}. oyuncu" maxlength="16" autocomplete="off" enterkeyhint="next">
        ${ui.solo.length > SOLO_MIN ? `<button class="x" data-act="delSoloName" data-i="${i}" aria-label="Sil">×</button>` : ''}</div>`,
    )
    .join('');
  const count = ui.solo.filter((n) => n.trim()).length;
  return screen({
    kind: 'KURULUM',
    title: 'Tek Tek',
    right: '1/3',
    back: 'go" data-v="format',
    help: 'Takım yok, herkes kendi adına oynar. Sahnede bir oyuncu olur; Okuyucu, oturmada ondan önceki oyuncudur ve o da oy verir. Sahnedeki dışında herkes gizlice puanlar; puan oyuncunun kendisine yazılır, en çok puanlı kazanır (s.15).',
    body: `<div class="field"><label>Oyuncular</label>${names}
        ${ui.solo.length < SOLO_MAX ? `<button class="add" data-act="addSoloName">+ Oyuncu ekle</button>` : ''}</div>
      <p class="note"><b>${count} oyuncu</b> (en az ${SOLO_MIN}, en çok ${SOLO_MAX}). Telefon saat yönünde dolaşır; masada oturduğunuz sırayla yazın. Okuyucu, oturmada sahnedekinden önceki kişidir.</p>
      ${ui.error ? `<div class="error">${esc(ui.error)}</div>` : ''}`,
    footer: `${primary('Devam', 'soloNext')}
      <button class="btn ghost" data-act="quickStartTeam">Hızlı Başlangıç (varsayılan ayarlarla başla)</button>`,
  });
}

export function teamRolesView(ui    )         {
  const v = ui.team.settings.roleSelect;
  const solo = formatOf(ui.team.settings) === 'solo';
  const c = (val        , title        , sub        ) =>
    `<button class="choice ${v === val ? 'on' : ''}" data-act="set" data-k="roleSelect" data-v="${val}"><span class="radio" aria-hidden="true"></span><span class="tx"><b>${title}</b><span>${sub}</span></span></button>`;
  return screen({
    kind: 'KURULUM',
    title: 'Rol seçimi',
    right: '2/3',
    back: solo ? 'go" data-v="soloPlayers' : 'go" data-v="teamPlayers',
    help: 'Çarkta 1-6 rol, 7 Joker (sen seçersin), 8 Zor Rol (rakipler seçer). Çark dışındaki seçeneklerde Veto yerine oyun başına 1 "Rol değiştir" hakkı vardır (s.7).',
    body: `<div class="choices">
      ${c('wheel', 'Çark', 'Rolü çark belirler (Joker ve Zor Rol dahil). Sürpriz isteyenler için.')}
      ${c('self', 'Oyuncu seçer', 'Sıradaki oyuncu rolünü kendisi seçer. Yeni başlayanlar için.')}
      ${c('rival', 'Rakip seçer', 'Rakipler ona bir rol verir. Rekabetçi gruplar için.')}
      ${c('sequential', 'Sırayla', 'Roller 1’den 6’ya tekrarsız dağıtılır.')}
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
    help: 'Kişi başı tur: Hızlı 2, Orta 4, Uzun 8. Kolay-Zor: her oyuncu kolayla başlar, zorla biter (2 turda Kolay ve Zor, 4 turda Kolay, Orta, Orta, Zor). Tur başına ortalama 4 dk (s.8, s.10).',
    body: `
      <div class="field"><label>Uzunluk</label>${seg('length', [['fast', 'Hızlı 2'], ['medium', 'Orta 4'], ['long', 'Uzun 8'], ['free', 'Serbest']], s.length)}
        ${s.length === 'free' ? `<div class="row" style="align-items:center"><span class="muted">Kişi başı tur</span>${seg('freeTurns', [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']], String(s.freeTurns))}</div>` : ''}</div>
      <div class="field"><label>Seviye</label>${seg('levelMode', [['basit', 'Kolay'], ['orta', 'Orta'], ['hayal', 'Zor'], ['ladder', 'Kolay-Zor']], s.levelMode)}</div>
      <div class="field"><label>Süre</label>${seg('timing', [['timed', 'Süreli'], ['untimed', 'Dakikasız']], s.timing)}
        <p class="hint">${s.timing === 'timed' ? 'Süre kartta yazar (1-5 dk). 30 sn kala uyarı, bitince 5 sn tolerans.' : 'Süre sınırı yok. Ana Oyuncu “Perde” der; çok uzarsa rakiplerin çoğunluğu “Uzadı” der.'}</p></div>
      <div class="field"><label>Puanlama</label>${seg('scoring', [['free', 'Serbest (1–10)'], ['criteria', 'Puantajlı (5 kriter)']], scoringOf(s))}
        <p class="hint">${scoringOf(s) === 'criteria' ? 'Rakipler 5 kriterin her birine 1-10 verir; tur puanı 50 üzerinden, oylayıcı toplamlarının ortalamasıdır (s.11).' : 'Rakipler sahneye tek bir 1-10 beğeni puanı verir (s.11).'}</p></div>
      ${scoresField(s.scores, 'set')}
      ${solo ? '' : `<div class="field"><label>Senaryo</label>${seg('writing', [['card', 'Kart'], ['kyo', 'Kendin Yaz'], ['mixed', 'Karma']], writingOf(s))}
        <p class="hint">${writingOf(s) === 'kyo' ? 'Her turda takım arkadaşları Ana Oyuncu için bir senaryo yazar (s.14). Rol yazmak isteğe bağlı.' : writingOf(s) === 'mixed' ? 'Karma: her oyuncunun 1. turu kart, 2. turu Kendin Yaz, 3. turu kart… Altın Tur hep karttır.' : 'Senaryolar hazır kartlardan gelir.'}</p></div>`}
      <div class="card summary"><h3>Özet</h3>
        <div class="sum-big"><b>${players * per}</b> sahne <span>· tahmini ${mins >= 60 ? `${Math.floor(mins / 60)} sa ${mins % 60 ? `${mins % 60} dk` : ''}` : `${mins} dk`}</span></div>
        <p class="hint">${players} oyuncu × ${per} tur · ${solo ? 'Tek Tek · ' : ''}Arkadaşlarla · ${solo || writingOf(s) === 'card' ? 'Klasik' : writingOf(s) === 'kyo' ? 'Kendin Yaz' : 'Karma'} · Türkçe · ${scoringOf(s) === 'criteria' ? 'Puantajlı (50 üzerinden)' : 'Serbest puan (1-10)'}</p></div>
      ${boundsLine()}
      ${solo ? (soloN === SOLO_MIN ? `<div class="notice">Tam ${SOLO_MIN} oyuncuyla her sahneyi 2 kişi puanlar (Okuyucu dahil). Ortalama açıklanınca tek oyu ele verebilir; mümkünse daha çok oyuncuyla oynayın (s.15).</div>` : '') : fewest <= 2 ? `<div class="notice">Bazı sahneleri yalnız ${fewest} rakip puanlayacak. Ortalama açıklanınca oylar tahmin edilebilir; mümkünse 3 veya daha çok takım kurun (s.35, s.40).</div>` : ''}`,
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
      <div class="field"><label>Ton sayısı</label>${seg('toneCount', [['5', '5 ton'], ['10', '10 ton']], String(t.settings.toneCount), 'tset')}
        <p class="hint">Her turda sırası gelen oyuncu 5 ya da 10 olarak değiştirebilir.</p></div>
      <div class="field"><label>Oyuncu başına tur</label>${seg('rounds', Array.from({ length: TONE_ROUNDS_MAX }, (_, i) => [String(i + 1), String(i + 1)]                    ), String(t.settings.rounds), 'tset')}</div>
      <div class="field"><label>Ton süresi</label>${seg('toneSecOn', [['off', 'Kapalı'], ['on', 'Açık']], sec === null ? 'off' : 'on', 'tset')}
        ${sec === null ? '<p class="hint">Süre yok: her ton bitince oyuncu “Sonraki ton”a basar.</p>' : `${seg('toneSec', [['5', '5'], ['10', '10'], ['15', '15'], ['20', '20'], ['30', '30'], ['60', '60']], String(sec), 'tset')}<p class="hint">Ton başına ${sec} saniye; süre dolunca sıradaki ton kendiliğinden gelir.</p>`}</div>
      <div class="field"><label>Oylama</label>${seg('vote', [['secret', 'Tek tek (gizli)'], ['quick', 'Hızlı oy']], t.settings.secretVote ? 'secret' : 'quick', 'tset')}
        <p class="hint">${t.settings.secretVote ? 'Telefon dolaşır; herkes sırayla gizlice puanlar.' : 'Tur bitince herkesin puanı tek ekranda girilir; oylar açıktır.'}</p></div>
      ${changeField(t.settings.change, 'tset')}
      ${scoresField(t.settings.scores, 'tset')}
      <div class="card summary"><h3>Özet</h3>
        <div class="sum-big"><b>${total}</b> tur <span>· ${players} oyuncu × ${t.settings.rounds}</span></div>
        <p class="hint">Her turda 1 cümle, ${t.settings.toneCount} ton${sec === null ? '' : ` · ton başına ${sec} sn`}</p></div>
      ${boundsLine()}
      ${ui.error ? `<div class="error">${esc(ui.error)}</div>` : ''}`,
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
    help: 'Kart hem olayı hem iki rolü verir. İkiniz aynı anda oynarsınız. Taklit açıkken taklit edilen kişi, onu taklit edeni puanlar: “Seni ne kadar iyi yansıttı?” (s.16).',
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
      <div class="field"><label>Karşılıklı taklit</label>${seg('imitation', [['on', 'Açık'], ['off', 'Kapalı']], q.imitation ? 'on' : 'off', 'qset')}</div>
      <div class="field"><label>Sahne süresi</label>${seg('durationSec', [['15', '15 sn'], ['30', '30 sn'], ['60', '60 sn']], String(q.durationSec), 'qset')}</div>
      ${scoresField((q                                  ).scores, 'qset')}
      ${boundsLine()}
      ${ui.error ? `<div class="error">${esc(ui.error)}</div>` : ''}`,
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

export function rulesView()         {
  const li = (s        ) => `<li>${s}</li>`;
  return screen({
    kind: 'KURULUM',
    title: 'Nasıl oynanır?',
    back: 'home',
    body: `<div class="card rules"><h3><span class="ic t-coral">A·B</span>Takımlı</h3><ol class="steps">
      ${li('Sıradaki oyuncu <b>Ana Oyuncu</b> olur; takım arkadaşı <b>Okuyucu</b> kartı sesli okur.')}
      ${li('Çark rolü verir: 1-6 kartta yazan rol, 7 <b>Joker</b> (sen seç), 8 <b>Zor Rol</b> (rakipler seçer). Veto: kişi başı 1, kartı veya çarkı değiştirir.')}
      ${li('İstersen gizlice bir arkadaşını <b>taklit</b> edersin (jeton harcar).')}
      ${li('Sahneyi oyna. Zor kartlarda süre yarılanınca <b>Dönüş</b> gelir.')}
      ${li('Telefon rakiplere tek tek gider: 1-10 gizli puan ve “taklit edilen kimdi?” tahmini.')}
      ${li('Rakiplerin en az yarısı doğru tahmin eder ve taklit edilen “beni yansıttı” derse tur puanının <b>yarısı bonus</b>.')}
      ${li('Skorlar kurulumdaki ayara göre her turdan sonra ya da oyun sonunda açılır. En çok puanı toplayan takım kazanır. Kırmızı Kart sahneyi anında durdurur, ceza yoktur.')}
      </ol></div>
      <div class="card rules"><h3><span class="ic t-teal">1</span>Tek Tek</h3><ol class="steps">
      ${li('Takım yok, herkes kendi adına oynar (3-10 kişi). Okuyucu, oturmada sahnedekinden önceki oyuncudur ve o da oy verir.')}
      ${li('Sahnedeki dışında herkes gizlice puanlar; puan oyuncunun kendisine yazılır. Taklit, bonus, jeton ve Kırmızı Kart Takımlı’daki gibidir. Anlaşma yok.')}
      ${li('Skorlar ayara göre turlar arasında ya da oyun sonunda açılır; en çok puanlı oyuncu kazanır.')}
      </ol></div>
      <div class="card rules"><h3><span class="ic t-violet">“…”</span>Tek Cümle</h3><ol class="steps">
      ${li('Takım yok: oyuncular sırayla oynar. Her tur bir <b>cümle</b> ve 5 ya da 10 <b>ton</b> gelir; ikisini de yeniden çekebilir ya da kendin yazabilirsin.')}
      ${li('Cümleyi tonları sırayla değiştirerek söylersin: sıradaki ton ekranda büyük görünür. İstersen ton başına süre koyarsın.')}
      ${li('Diğer herkes 1-10 gizli puan verir; tur puanı ortalamadır. En çok puan toplayan kazanır.')}
      </ol></div>
      <div class="card rules"><h3><span class="ic t-coral">▶</span>Viral Videolar</h3><ol class="steps">
      ${li('Takım yok: oyuncular sırayla oynar. Kartta dizi, film ya da reklamdan kültleşmiş bir <b>replik</b> ya da sahne çıkar; bazılarında video da var.')}
      ${li('Sırası gelen taklit eder, bitince “Bitti”ye basar; süre yok. İstersen kendi video bağlantını yapıştırırsın.')}
      ${li('Diğer herkes 1-10 gizli puan verir. Skorlar ayara göre turlar arasında ya da oyun sonunda açılır; en çok puan toplayan kazanır.')}
      ${li('Video indirilmez; platformun kendi oynatıcısıyla oynar. Açılmazsa kartla da oynanır.')}
      </ol></div>
      <div class="card rules"><h3><span class="ic t-yellow">😜</span>Emoji</h3><ol class="steps">
      ${li('Takım yok: oyuncular sırayla oynar. Ekrana bir <b>emoji</b> çıkar; sırası gelen onu yüzü, bedeni ya da sesiyle taklit eder.')}
      ${li('Hakem oturma sırasında sıradaki oyuncudur. Grubun kararına göre <b>✓ Yaptı</b> ya da <b>✗ Yapamadı</b> basar; her dokunuş sıradaki emojiyi getirir.')}
      ${li('Süre 30 ya da 60 saniye (kurulumda seçilir). Süre bitince tur biter; hakem yanlış bastığı emojiye dokunup ✓ ile ✗ arasında çevirebilir.')}
      ${li('En çok ✓ toplayan kazanır; eşitse sıra ortaktır. Skorlar ayara göre turlar arasında ya da oyun sonunda açılır.')}
      </ol></div>
      <div class="card rules"><h3><span class="ic t-yellow">⚡</span>Hızlı Rol</h3><ol class="steps">
      ${li('İki kişi, çark yok. Kart olayı ve iki rolü verir; ikiniz aynı anda oynarsınız.')}
      ${li('Karşılıklı taklit: herkes rolünü karşısındakinin tarzıyla oynar. Ebeveyn-Evlat’ta rol takası vardır.')}
      ${li('Sahneden sonra taklit edilen, taklit edeni 1-10 puanlar. 5 saniyede basmazsan oy otomatik 10 gider.')}
      ${li('5 senaryo × 2 rol = 10 rol. Toplamı yüksek olan kazanır; eşitlikte Altın Sahne.')}
      </ol></div>
      <div class="card rules"><h3><span class="ic t-violet">!</span>Sınır Listesi</h3>${boundsBlock()}</div>
      <p class="hint">Kaynak: Taklidim Sensin oyun kılavuzu v2.1. Taklit sevgiyle yapılır; alay yok.</p>`,
    footer: primary('Tamam', 'home'),
  });
}
