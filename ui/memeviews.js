// Viral Videolar (iç kimlik: meme) ekranları: kurulum, izle (gömülü video + tarif), sahne, gizli oy, sonuç. Yalnız tek telefon.
                                                                       
                                     
import { avatar, boldLine, boundsBlock, boundsLine, doneStrip, esc, finalHero, fmt1, foldBox, gen, holdButton, lockIcon, PERSON_COLORS, primary, quickVoteRows, qvHead, qvProgress, scoreBars, scoresField, scoresHidden, screen, secondary, seg, upper } from './common.js?v=36969c72';
import { MEME_MAX_PLAYERS, MEME_MIN_PLAYERS, MEME_ROUNDS_MAX, MEME_TARIF_MAX, memeActorId, memeCounted, memeImitation, memeIsDuo, memeKind, memeNeedsPartner, memePlayable, memePlayer, memeStandings, memeTotalTurns, memeTurnPartnerId, memeTurnScore } from '../engine/meme.js?v=36969c72';
import { classifyLink, embedHtml, PLATFORM_LABEL, watchLinkHtml } from './embed.js?v=36969c72';
import { removalMailto, YASAL_ADRES_YOK } from '../data/yasal.js?v=36969c72';

/** Oyunun görünen adı (iç kimlik `meme` değişmez). */
export const MEME_NAME = 'Viral Videolar';
export const MEME_NOTE = 'Video, paylaşıldığı platformun oynatıcısıyla oynar.';

const HELP                         = {
  turnIntro: 'Sıradaki oyuncu bir video alır: kart listesinden seçer, rastgele çeker ya da kendi bağlantısını yapıştırır. Diğer herkes puanlayıcıdır. Puanlar Skorlar ayarına göre her turdan sonra ya da oyun sonunda açılır.',
  watch: 'Kartı ve videoyu birlikte izleyin; sırası gelen oyuncu taklit eder, bitince “Bitti”ye basar. Büyük yazılan replik aynen söylenir; altındaki yönerge nasıl oynanacağını anlatır. Video açılmazsa kartla da oynanır.',
  scene: 'Sırası gelen oyuncu taklit eder, bitince “Bitti”ye basar; süre yoktur.',
  dub: 'Dublaj: video bir kez izlendi. Şimdi aynı sahne yeniden oynar; oyuncu sesi kendi ağzından çıkıyormuş gibi dudaklarını oynatır, sahneyi canlandırır. Aynı sesi çıkarmak zorunda değil. Oynatmayı oynatıcının kendi düğmesiyle başlatın.',
  voteGate: 'Hızlı oy: herkes kendi satırında 1-10 seçer, hepsi dolunca “Puanla”. Gizli oy açıksa telefon dolaşır, kimse başkasının puanını görmez.',
  voteInput: 'Taklidi bir bütün olarak 1-10 puanla: videodakine ne kadar benzedi, ne kadar komikti?',
  turnResult: 'Puanlar oyun sonunda açılır; kazanan en sonda belli olur.',
  final: 'En çok toplam puanı olan kazanır; eşitlikte tek turdaki en yüksek puan bakılır, yine eşitse ortak sıra. Puanlar yalnız burada açılır.',
};

const IMIT_HINT                         = {
  voice: 'Oyuncu repliği kendi sesiyle söyler, sahneyi taklit eder.',
  dub: 'Video bir kez izlenir; sonra aynı sahne yeniden oynar ve oyuncu o sesi kendi ağzından çıkıyormuş gibi dudaklarını oynatır. Aynı sesi çıkarmak zorunda değil.',
  mix: 'Her tur rastgele Sesli ya da Dublaj olur.',
};

const nm = (g          , id        )         => memePlayer(g, id).name;
const partnerName = (g          , t          )                => {
  const id = memeTurnPartnerId(g, t);
  return id ? nm(g, id) : null;
};
/** İki kişilik turda " (partner: Can)" eki; aksi hâlde boş. */
const withPartner = (g          , t          )         => {
  const p = partnerName(g, t);
  return p ? ` (partner: ${p})` : '';
};
/** Turun türü rozeti: yalnız Dublaj'da görünür (Sesli varsayılandır). */
const kindChip = (t          )         => (memeKind(t) === 'dub' ? '<span class="chip kyo">Dublaj</span>' : '');
const colorOf = (g          , id        )         => PERSON_COLORS[Math.max(0, g.players.findIndex((p) => p.id === id)) % PERSON_COLORS.length];

/** "Gizli, sonda göster": tur sonucu ekranı atlanır (memeSkipResult); bilgi sıradaki oyuncunun ekranında ince şerit. */
function prevStrip(g          )         {
  const t = g.turns[g.turns.length - 1];
  if (!t) return '';
  if (t.voided) return doneStrip('Tur iptal edildi', `${nm(g, t.actorId)} yeni videoyla oynar`, 'off');
  return t.votes.length && scoresHidden(g.settings) ? doneStrip(`${gen(nm(g, t.actorId))} taklidi puanlandı`, 'puanlar oyun sonunda') : '';
}

/** Yapıştırılan bağlantının anlık durumu (HTML sabit metindir; kullanıcı metni basılmaz). */
export function memeLinkCheck(raw        )                                {
  if (!raw.trim()) return { ok: false, html: '' };
  const r = classifyLink(raw);
  if (r.kind === 'invalid') return { ok: false, html: '<div class="error">Bu bağlantı tanınmadı. YouTube, TikTok ya da Instagram video bağlantısı yapıştır.</div>' };
  if (r.kind === 'open') return { ok: true, html: '<p class="hint link-ok">✓ TikTok kısa bağlantısı: video burada oynamaz, “Uygulamada izle” ile açılır.</p>' };
  const l = r.link;
  const what = l.platform === 'youtube' ? (l.vertical ? 'YouTube Shorts' : 'YouTube') : l.platform === 'tiktok' ? 'TikTok' : l.path === 'p' ? 'Instagram gönderisi' : 'Instagram Reels';
  return { ok: true, html: `<p class="hint link-ok">✓ ${what} bağlantısı tanındı.</p>` };
}

const SOURCE_HINT                         = {
  surprise: 'Her tur desteden rastgele (tekrarsız) bir kart gelir; sırası gelen oyuncu “Kart sürprizi açılsın”a basınca görür.',
  cards: 'Sırası gelen oyuncu hazır kart listesinden istediğini seçer.',
  own: 'Sırası gelen oyuncu bir video bağlantısı yapıştırır.',
  mixed: 'Her tur ya rastgele kart çekilir ya da bağlantı yapıştırılır.',
};

export function memeSetupView(ui    )         {
  const m = ui.meme;
  const names = m.names
    .map(
      (name, i) => `<div class="pl"><input data-in="mname" data-i="${i}" value="${esc(name)}" placeholder="${i + 1}. oyuncu" maxlength="16" autocomplete="off" enterkeyhint="next">
        ${m.names.length > MEME_MIN_PLAYERS ? `<button class="x" data-act="delMemeName" data-i="${i}" aria-label="Sil">×</button>` : ''}</div>`,
    )
    .join('');
  const players = m.names.filter((n) => n.trim()).length;
  return screen({
    kind: 'KURULUM',
    title: MEME_NAME,
    back: 'go" data-v="format',
    help: 'Viral Videolar: kartta dizi/film/reklamdan kültleşmiş bir replik ya da sahne çıkar (bazılarında video da var); sırası gelen oyuncu taklit eder, diğerleri 1-10 puan verir; skorlar turlar arasında ya da oyun sonunda açılır (Skorlar ayarı). Video indirilmez, platformun kendi oynatıcısıyla oynar. Yalnız tek telefon.',
    body: `<div class="field"><label>Oyuncular</label>${names}
        ${m.names.length < MEME_MAX_PLAYERS ? `<button class="add" data-act="addMemeName">+ Oyuncu ekle</button>` : ''}</div>
      <div class="field"><label>Oyuncu başına tur</label>${seg('rounds', Array.from({ length: MEME_ROUNDS_MAX }, (_, i) => [String(i + 1), String(i + 1)]                    ), String(m.settings.rounds), 'mset')}</div>
      <div class="field"><label>Kart kaynağı</label><div class="seg-2x2">${seg('source', [['surprise', 'Beni şaşırt'], ['cards', 'Hazır'], ['own', 'Kendi bağlantın'], ['mixed', 'Karışık']], m.settings.source, 'mset')}</div>
        <p class="hint">${SOURCE_HINT[m.settings.source]}</p></div>
      ${foldBox(!!ui.fold.memeMore, 'memeMore', 'Diğer ayarlar', `${m.settings.secretVote ? 'Tek tek (gizli)' : 'Hızlı oy'} · ${{ voice: 'Sesli', dub: 'Dublaj', mix: 'Karışık' }[memeImitation(m.settings)]} · ${m.settings.scores === 'hidden' ? 'Skorlar sonda' : 'Turlar arasında'}`, `
      <div class="field"><label>Oylama</label>${seg('vote', [['secret', 'Tek tek (gizli)'], ['quick', 'Hızlı oy']], m.settings.secretVote ? 'secret' : 'quick', 'mset')}
        <p class="hint">${m.settings.secretVote ? 'Telefon dolaşır; herkes gizlice puanlar (kapıda “Ben …” düğmesine dokun).' : 'Taklit bitince herkesin puanı tek ekranda girilir; oylar açıktır.'}</p></div>
      <div class="field"><label>Taklit türü</label>${seg('imit', [['voice', 'Sesli'], ['dub', 'Dublaj'], ['mix', 'Karışık']], memeImitation(m.settings), 'mset')}
        <p class="hint">${IMIT_HINT[memeImitation(m.settings)]}</p></div>
      ${scoresField(m.settings.scores, 'mset')}
      `)}
      <div class="card summary"><h3>Özet</h3>
        <div class="sum-big"><b>${players * m.settings.rounds}</b> tur <span>· ${players} oyuncu × ${m.settings.rounds}</span></div>
        <p class="hint">${MEME_NOTE}</p></div>
      ${boundsLine()}`,
    footer: primary('Oyunu başlat', 'startMeme'),
  });
}

export function memeGameView(ui    , g          )         {
  return phaseView(ui, g) + sheets(ui, g);
}

const textOnly = (it          )          => !it.platform;

/** Açılış tırnağı süsü: yazı tipinden bağımsız (Android WebView'de Georgia yok), ekran okuyucudan gizli. */
const QUOTE = '<svg class="q" viewBox="0 0 44 32" aria-hidden="true" focusable="false"><path fill="currentColor" d="M0 32V20C0 9 6 2 17 0l2 5c-6 2-9 6-9 11h8v16H0zm25 0V20c0-11 6-18 17-20l2 5c-6 2-9 6-9 11h8v16H25z"/></svg>';

/** Replik uzunluğu (`**` işaretleri sayılmaz) -> yazı boyu kademesi. DOM ölçümü yok; uzun replik küçülür. */
function lineSize(s        )         {
  const n = s.replace(/\*\*/g, '').length;
  return n <= 18 ? 'xl' : n <= 40 ? 'l' : n <= 72 ? 'm' : 's';
}

/**
 * Sahne kartı: üst şerit kaynak (dizi/film), küçük sahne adı, ortada BÜYÜK replik (tek kahraman),
 * altında Türkçe karşılık ve "Nasıl oynanır" yönergesi. Video (varsa) kartın altında; oynatıcının üstünde öğe yok.
 * Eski kayıt / kendi bağlantı: `line` yoksa ve tarif `**...**` taşıyorsa (ya da yalnız metin kartsa) tarif kahraman olur.
 * Bütün metin önce kaçışlanır (boldLine/esc).
 */
function sceneCard(it          , who                                                           )         {
  const solo = textOnly(it);
  const tarifHero = !it.line && !!it.tarif && (solo || it.tarif.includes('**'));
  const heroText = it.line ?? (tarifHero ? it.tarif : '');
  const hero = who && memeIsDuo(it)
    ? rolesBlock(it, who.actor, who.partner)
    : heroText
    ? `<blockquote class="meme-line len-${lineSize(heroText)}${tarifHero ? ' is-tarif' : ''}">${tarifHero ? '' : QUOTE}<p>${boldLine(heroText)}</p></blockquote>`
    : '';
  const not = it.not ? `<p class="meme-not"><span class="lbl">TÜRKÇESİ</span> ${esc(it.not)}</p>` : '';
  const how = tarifHero
    ? ''
    : `<div class="meme-how"><span class="lbl">NASIL OYNANIR</span>${it.tarif ? `<p>${boldLine(it.tarif)}</p>` : '<p class="muted">Tarif yok: videoyu izle, kendi yorumunla taklit et.</p>'}</div>`;
  const band = it.source ?? it.title;
  const title = it.source && !it.custom ? `<p class="meme-title">${esc(it.title)}</p>` : '';
  return `<article class="sc-card lv-meme${solo ? ' solo' : ''}"><div class="sc-band"><span class="meme-src">${esc(band)}</span>${it.rating === '13+' ? '<span class="chip">13+</span>' : ''}${who?.chip ?? ''}</div>
    <div class="sc-in">${title}${hero}${not}${how}</div></article>`;
}

                                                                    

/**
 * Oynatma düzeni (videolu kart): üstte kısa replik, ortada video, altında kontroller; kart ayrıntısı "Kart bilgisi" açılırında.
 * Yapışkan alt alan yok: oynatıcının üstüne hiçbir öğe binmez (YouTube kuralı), video ekranın büyük kısmını alır.
 * Söylenecek metin: replik, yoksa tarif, o da yoksa başlık. İki kişilik kartta iki rol aynen kalır.
 */
function sayBlock(it          , who     )         {
  const chip = who.chip ? `<div class="meme-say-chips">${who.chip}</div>` : '';
  if (memeIsDuo(it)) return `<div class="meme-say">${chip}${rolesBlock(it, who.actor, who.partner)}</div>`;
  const text = it.line ?? it.tarif;
  if (!text) return `<div class="meme-say">${chip}<p class="meme-say-title">${esc(it.title)}</p></div>`;
  return `<div class="meme-say">${chip}<blockquote class="meme-line say len-${lineSize(text)}"><p>${boldLine(text)}</p></blockquote></div>`;
}

/** "Kart bilgisi" açılırı: kaynak, Türkçesi, Nasıl oynanır, açıklama, "Uygulamada izle" ve "Bu videoyu bildir". */
function cardInfo(it          , cap        )         {
  const sayIsTarif = !it.line && !!it.tarif && !memeIsDuo(it);
  const src = it.source ?? it.title;
  const title = it.source && !it.custom ? `<p class="meme-title">${esc(it.title)}</p>` : '';
  const not = it.not ? `<p class="meme-not"><span class="lbl">TÜRKÇESİ</span> ${esc(it.not)}</p>` : '';
  const how = sayIsTarif ? '' : `<div class="meme-how"><span class="lbl">NASIL OYNANIR</span>${it.tarif ? `<p>${boldLine(it.tarif)}</p>` : '<p class="muted">Tarif yok: videoyu izle, kendi yorumunla taklit et.</p>'}</div>`;
  const open = watchLinkHtml(it, 'btn outline small');
  return `<details class="fold meme-info"><summary>Kart bilgisi</summary><div class="meme-info-in">
    <p class="meme-src">${esc(src)}${it.rating === '13+' ? ' <span class="chip">13+</span>' : ''}</p>${title}${not}${how}
    <p class="hint meme-cap">${cap}</p>${open}${reportLink(it)}</div></details>`;
}

/** Videolu oynatma gövdesi: replik, (not), video, kontroller (akışta), kart bilgisi. */
function playBody(it          , who     , cap        , ctl        , note = '')         {
  const frame = embedHtml(it);
  const media = frame
    ? `<div class="meme-media">${frame}</div>`
    : `<div class="meme-media"><div class="meme-noembed"><b>Bu video burada oynamaz.</b><p>Aşağıdaki düğmeyle platformda aç, sonra buraya dön; kartla da oynanır.</p></div></div>`;
  const openCtl = frame ? '' : watchLinkHtml(it, 'btn outline small');
  return `${sayBlock(it, who)}${note}${media}<div class="meme-ctl">${ctl}${openCtl}</div>${cardInfo(it, cap)}`;
}

/** İki kişilik kartta partner seçimi (zorunlu): Ana Oyuncu dışındaki herkes. Seçilen vurgulanır. */
function partnerPicker(g          , t          )         {
  if (!memeIsDuo(t.item)) return '';
  const btns = g.players
    .map((p, i) => (p.id === t.actorId ? '' : `<button class="partner-btn${t.partner === i ? ' on' : ''}" data-act="memePartner" data-i="${i}" aria-pressed="${t.partner === i}">${esc(p.name)}</button>`))
    .join('');
  return `<div class="card meme-partner"><div class="lbl">İKİ KİŞİLİK KART · PARTNER SEÇ</div>
    <p class="hint">${esc(nm(g, t.actorId))} 1. rolü, partner 2. rolü oynar. Partner ve ${esc(nm(g, t.actorId))} puan vermez.</p>
    <div class="partner-row">${btns}</div></div>`;
}

/** İki kişilik kart: iki rol ve replikleri. 1. rol Ana Oyuncu, 2. rol partner (seçilene kadar "Partner"). */
function rolesBlock(it          , actor        , partner               )         {
  const r = it.roller ?? [];
  const row = (i        , name        )         =>
    `<div class="meme-role"><span class="lbl">${i + 1}. ROL · ${esc(name)}</span><b class="rn">${esc(r[i].ad)}</b><p>${boldLine(r[i].line)}</p></div>`;
  return `<div class="meme-roles">${row(0, actor)}${row(1, partner ?? 'Partner')}</div>`;
}

/** "Bu videoyu bildir" bağlantısı: oynatıcının DIŞINDA ve ALTINDA, küçük. Yalnız hazır kart. Adres henüz yoksa pasif metin. */
function reportLink(it          )         {
  if (it.custom || textOnly(it)) return '';
  const href = removalMailto({ id: it.id, videoId: it.videoId });
  return href
    ? `<p class="meme-report"><a href="${esc(href)}">Bu videoyu bildir</a></p>`
    : `<p class="meme-report off">Bu videoyu bildir <span>(${esc(YASAL_ADRES_YOK.toLocaleLowerCase('tr'))})</span></p>`;
}

/** Bağlantı yapıştırma alanı (turnIntro). Girdi DOM'u yeniden çizmeden `memeLinkCheck` ile güncellenir. */
function pasteForm(ui    )         {
  const chk = memeLinkCheck(ui.memeLink);
  return `<div class="card meme-paste"><div class="field"><label>Video bağlantısı</label>
      <div class="pl"><input data-in="memeLink" type="url" inputmode="url" value="${esc(ui.memeLink)}" placeholder="YouTube, TikTok ya da Instagram bağlantısı" maxlength="300" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
      <div data-linkcheck>${chk.html}</div><p class="hint">Bağlantı yalnız bu telefonda açılır.</p></div>
    <div class="field"><label>Tarif (isteğe bağlı)</label>
      <div class="pl"><input data-in="memeTarif" value="${esc(ui.memeTarif)}" placeholder="Ne taklit edilecek? Kısaca yaz" maxlength="${MEME_TARIF_MAX}" autocomplete="off"></div></div></div>`;
}

/** Hazır kart listesi sayfa boyu ve dil ayrımı: İngilizce kartların kimliği `en-` ile başlar (deste kuralı). */
export const MEME_PICK_PAGE = 20;
export const memeCardLang = (c                )              => (c.id.startsWith('en-') ? 'en' : 'tr');

/** Arama ve dil süzgecine uyan hazır kartlar, ilk `sayfa × 20`; kalan sayısı "Daha fazla" düğmesinde. */
export function memePickRows(ui                                                         , g          )         {
  const q = (ui.memePickQ ?? '').trim().toLocaleLowerCase('tr');
  const lang = ui.memePickLang ?? 'all';
  const hit = g.pool.filter(
    (c) => memePlayable(g, c) && (lang === 'all' || memeCardLang(c) === lang) && (!q || [c.title, c.source ?? '', c.line ?? ''].join(' ').toLocaleLowerCase('tr').includes(q)),
  );
  const shown = hit.slice(0, MEME_PICK_PAGE * Math.max(1, ui.memePickMore ?? 1));
  const rows = shown
    .map((c) => `<button class="pick" data-act="memePick" data-id="${esc(c.id)}"><b>${esc(c.title)}</b>${c.source ? `<small>${esc(c.source)}</small>` : ''}${c.rating === '13+' ? '<span class="chip">13+</span>' : ''}${memeIsDuo(c) ? '<span class="chip">2 kişilik</span>' : ''}</button>`)
    .join('');
  const more = hit.length > shown.length ? `<button class="btn outline small pick-more" data-act="memeMore">Daha fazla (${hit.length - shown.length})</button>` : '';
  return rows + more + (hit.length ? '' : '<p class="hint pick-empty">Eşleşen kart yok.</p>');
}

function pickCard(ui    , g          )         {
  return `<div class="card flush meme-pick"><div class="lbl">KART SEÇ</div>
    <div class="pick-tools"><input data-in="memeQ" type="search" value="${esc(ui.memePickQ ?? '')}" placeholder="Kart ara: başlık, dizi, replik" aria-label="Kart ara" maxlength="40" autocomplete="off" enterkeyhint="search">
      ${seg('lang', [['all', 'Hepsi'], ['tr', 'Türkçe'], ['en', 'İngilizce']], ui.memePickLang ?? 'all', 'memeLang')}</div>
    <div data-picklist>${memePickRows(ui, g)}</div></div>`;
}

function phaseView(ui    , g          )         {
  const help = HELP[g.phase];
  const total = memeTotalTurns(g);
  switch (g.phase) {
    case 'turnIntro': {
      const actor = memeActorId(g);
      const src = g.settings.source;
      const chk = memeLinkCheck(ui.memeLink);
      const draw = src !== 'own' ? (src === 'cards' ? secondary('Rastgele çek', 'meme', 'data-a="begin"') : primary(src === 'mixed' ? 'Rastgele kart çek' : 'Kartı çek', 'meme', 'data-a="begin"')) : '';
      const link = src === 'own' || src === 'mixed' ? `<button class="btn ${src === 'own' ? 'primary' : 'outline'}" data-act="memeBeginLink" ${chk.ok ? '' : 'disabled'}>Bu bağlantıyla başla</button>` : '';
      const list = src === 'cards' ? pickCard(ui, g) : '';
      return screen({
        kind: 'MASA',
        title: `TUR ${Math.min(g.turnIndex + 1, total)} / ${total}`,
        back: 'pause',
        help,
        body: `${prevStrip(g)}<div class="turn-hero">${avatar(nm(g, actor), colorOf(g, actor), 'xl')}
            <div class="big-name">${esc(nm(g, actor))}</div>
            <p class="muted">sahne sırası sende</p>
            <div class="hero-chips"><span class="chip kyo">${MEME_NAME}</span></div></div>
          ${list}
          ${src === 'own' || src === 'mixed' ? pasteForm(ui) : ''}
          `,
        footer: `${draw}${link}`,
      });
    }
    case 'watch':
    case 'scene': {
      const t = g.current ;
      const it = t.item;
      const hidden = g.settings.source === 'surprise' && g.phase === 'watch' && ui.memeSeen !== String(g.turns.length);
      const head = `TUR ${Math.min(g.turnIndex + 1, total)} / ${total}`;
      if (hidden) {
        return screen({
          kind: 'MASA',
          title: head,
          back: 'pause',
          help,
          body: `<div class="turn-hero">${avatar(nm(g, t.actorId), colorOf(g, t.actorId), 'xl')}
              <div class="big-name">${esc(nm(g, t.actorId))}</div>
              <p class="muted">sahne sırası sende</p>
              <div class="meme-closed" aria-hidden="true"><span>?</span></div>
              <p class="meme-closed-tx">Beni şaşırt · kart kapalı</p></div>
            `,
          footer: `${primary('Kart sürprizi açılsın', 'memeReveal')}<p class="hint center">Hazır olunca bas; kart herkese açılır.</p>`,
        });
      }
      const dub = memeKind(t) === 'dub';
      const needsPartner = memeNeedsPartner(t);
      const who      = { actor: nm(g, t.actorId), partner: partnerName(g, t), chip: kindChip(t) };
      const reroll = it.custom || g.settings.source === 'own' ? '' : '<button class="btn outline small" data-act="meme" data-a="reroll">↻ Başka kart</button>';
      const label = dub ? 'İzledik, dublaja geç' : 'Bitti';
      // Videolu kart: replik, video, kontroller akışta (yapışkan alt alan yok); iki kişilik kartta video partner seçilince açılır.
      if (!textOnly(it) && !needsPartner) {
        return screen({
          kind: 'MASA',
          title: `${upper(nm(g, t.actorId))} · ${head}`,
          back: 'pause',
          help,
          cls: 'meme-watch meme-play',
          body: playBody(it, who, `${MEME_NOTE} Açılmazsa kartla da oynanır.`, `${primary(label, 'meme', 'data-a="sceneDone"')}${reroll}`),
        });
      }
      const open = watchLinkHtml(it, 'btn outline small');
      const done = needsPartner ? '<button class="btn primary" disabled>Önce partner seç</button>' : primary(label, 'meme', 'data-a="sceneDone"');
      return screen({
        kind: 'MASA',
        title: `${upper(nm(g, t.actorId))} · ${head}`,
        back: 'pause',
        help,
        cls: 'meme-watch',
        body: `${partnerPicker(g, t)}${sceneCard(it, who)}`,
        footer: `${done}${open || reroll ? `<div class="row meme-sub">${open}${reroll}</div>` : ''}`,
      });
    }
    case 'dub': {
      // Dublaj adımı: aynı pencere yeniden oynar. Oynatıcı normal ve görünür; üstüne/önüne hiçbir şey konmaz, otomatik oynatma yok.
      // Kısa talimat oynatıcının ÜSTÜNDE ayrı bir satır (örtü değil); oynatmayı oyuncu oynatıcının kendi düğmesiyle başlatır.
      const t = g.current ;
      const it = t.item;
      const who      = { actor: nm(g, t.actorId), partner: partnerName(g, t), chip: '<span class="chip kyo">Dublaj</span>' };
      const note = '<p class="dub-line">Oynat’a bas; ses gelince dudaklarını oynat. Aynı sesi çıkarmak zorunda değilsin.</p>';
      return screen({
        kind: 'MASA',
        title: `${upper(nm(g, t.actorId))} · DUBLAJ`,
        back: 'pause',
        help,
        cls: 'meme-watch meme-dub meme-play',
        body: playBody(it, who, 'Oynatmayı oynatıcının kendi düğmesiyle başlat.', primary('Bitti', 'meme', 'data-a="sceneDone"'), note),
      });
    }
    case 'voteInput':
      return voteInputView(ui, g, g.current .voterIds[g.voteCursor]);
    case 'voteGate': {
      const t = g.current ;
      if (!g.settings.secretVote && g.voteCursor === 0 && t.votes.length === 0) {
        const filled = t.voterIds.filter((_, i) => ui.qscores[i] != null).length;
        const done = t.voterIds.length > 0 && filled === t.voterIds.length;
        return screen({
          kind: 'MASA',
          title: `${upper(gen(nm(g, t.actorId)))} PUANI`,
          back: 'pause',
          help,
          body: `${qvHead(`${gen(nm(g, t.actorId))} taklidi${withPartner(g, t)}`)}
            ${quickVoteRows(t.voterIds.map((id) => ({ name: nm(g, id), color: colorOf(g, id) })), ui.qscores)}`,
          footer: `<button class="btn primary" data-act="submitVotes" ${done ? '' : 'disabled'}>Puanla</button>${qvProgress(filled, t.voterIds.length)}`,
        });
      }
      const voterId = t.voterIds[g.voteCursor];
      return screen({
        kind: 'GİZLİ',
        title: 'Telefonu ver',
        back: 'pause',
        help,
        body: `<div class="gate">${lockIcon}<div class="to">TELEFONU VER</div><div class="who">${esc(upper(nm(g, voterId)))}</div>
          <p>${esc(gen(nm(g, t.actorId)))} taklidini${esc(withPartner(g, t))} puanlayacak. Başkası ekrana bakmasın.</p>
          <div class="pips" aria-hidden="true">${t.voterIds.map((_, i) => `<span class="${i <= g.voteCursor ? 'on' : ''}"></span>`).join('')}</div>
          <p class="muted">oylayıcı ${g.voteCursor + 1} / ${t.voterIds.length}</p></div>`,
        footer: holdButton(`Ben ${nm(g, voterId)}`, 'meme:openVote'),
      });
    }
    case 'turnResult': {
      // "Turlar arasında göster": tur puanı + o ana kadarki sıralama tek ekranda. "Gizli, sonda göster"de bu evre atlanır
      // (memeSkipResult); yalnız eski kayıtta kalmış oyun buraya düşer ve puan göstermez.
      const t = g.turns[g.turns.length - 1];
      const done = g.turnIndex >= total;
      const shown = !scoresHidden(g.settings);
      const standings = memeStandings(g);
      return screen({
        kind: 'MASA',
        title: `${upper(gen(nm(g, t.actorId)))} TURU`,
        help: shown ? 'Tur puanı herkesin verdiği puanın ortalamasıdır. Kimin kaç verdiği gösterilmez.' : help,
        cls: 'res-screen',
        body: `${
          shown
            ? `<div class="score-hero"><div class="lbl">TUR PUANI</div><div class="big">${fmt1(memeTurnScore(t))}<small class="of">/ 10</small></div><p class="muted">${t.votes.length} oyuncunun ortalaması</p></div>`
            : `<div class="score-hero"><div class="lbl">PUANLAR GİZLİ</div><p class="muted">${esc(gen(nm(g, t.actorId)))} turu puanlandı. Skorlar oyun sonunda açılır.</p></div>`
        }
          <div class="card meme-recap"><div class="lbl">SAHNE</div><p class="meme-recap-line">${t.item.line ? `“${boldLine(t.item.line)}”` : esc(t.item.title)}</p>
            ${t.item.source || t.item.platform ? `<p class="hint">${t.item.source ? esc(t.item.source) : esc(PLATFORM_LABEL[t.item.platform ])}</p>` : ''}
            ${kindChip(t) || partnerName(g, t) ? `<p class="meme-recap-tags">${kindChip(t)}${partnerName(g, t) ? `<span class="hint">Partner: ${esc(partnerName(g, t) )}</span>` : ''}</p>` : ''}</div>
          ${shown ? scoreBars('Skor', standings.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: upper(nm(g, r.playerId).charAt(0) || '?'), value: r.total, shown: fmt1(r.total) }))) : ''}`,
        footer: primary(done ? 'Sonuçlar' : `Sıradaki: ${nm(g, memeActorId(g))}`, 'meme', 'data-a="nextTurn"'),
      });
    }
    case 'final':
      return finalView(g, help);
    default:
      return screen({ kind: 'MASA', body: `<p>Bilinmeyen durum: ${esc((g            ).phase)}</p>`, footer: primary('Ana menü', 'home') });
  }
}

function voteInputView(ui    , g          , voterId        )         {
  const t = g.current ;
  return screen({
    kind: 'GİZLİ',
    title: 'Puanın',
    right: nm(g, voterId),
    help: HELP.voteInput,
    body: `<p class="center"><b>${esc(gen(nm(g, t.actorId)))} taklidi${esc(withPartner(g, t))}</b></p>
      <div class="score-big${ui.score === null ? ' empty' : ''}">${ui.score ?? '–'}</div>
      <div class="grid10">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button class="${ui.score === n ? 'on' : ''}" data-act="score" data-v="${n}">${n}</button>`).join('')}</div>
      <p class="hint center">1 = zayıf · 10 = muhteşem</p>`,
    footer: `<button class="btn primary" data-act="submitVote" ${ui.score === null ? 'disabled' : ''}>Gönder</button><p class="hint center">Gönderince ekran hemen gizlenir</p>`,
  });
}

function finalView(g          , help        )         {
  const rows = memeStandings(g);
  const winners = rows.filter((r) => r.rank === 1);
  const table = rows
    .map(
      (r) => `<tr class="${r.rank === 1 ? 'hl' : ''}"><td class="rank">${r.rank}</td><td><span class="tname">${avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'xs')}${esc(nm(g, r.playerId))}</span></td>
        <td class="num">${fmt1(r.total)}</td><td class="num">${r.turns}</td><td class="num">${fmt1(r.best)}</td></tr>`,
    )
    .join('');
  // Eşit tur uyarısı yalnız Ana Oyuncu turlarına bakar; partnerlik ikinci bir "tur" sayılmaz (yoksa ikili kart tam oyunda bile uyarı çıkarırdı).
  const sameTurns = new Set(g.players.map((p) => memeCounted(g).filter((t) => t.actorId === p.id).length)).size === 1;
  const best = rows.reduce                              ((a, r) => (r.best > 0 && (!a || r.best > a.best) ? r : a), null);
  const hero = finalHero({
    winners: winners.map((w) => nm(g, w.playerId)),
    rows: rows.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'sm'), value: r.total, shown: fmt1(r.total), rank: r.rank })),
    titles: best ? [`En iyi taklit: ${esc(nm(g, best.playerId))}`] : [],
    note: g.endedEarly ? 'Oyun erken bitirildi; turlar eksik olabilir.' : undefined,
  });
  const log = memeCounted(g)
    .map((t, n) => {
      const what = t.item.line ? boldLine(t.item.line) : esc(t.item.title);
      const pn = partnerName(g, t);
      return `<li><span class="rl-n">${n + 1}. tur</span><span class="rl-who">${avatar(nm(g, t.actorId), colorOf(g, t.actorId), 'xs')}<b>${esc(nm(g, t.actorId))}</b></span><span class="rl-what">${what}${t.item.source ? `<small>${esc(t.item.source)}</small>` : ''}${pn ? `<small>+ ${esc(pn)} (partner)</small>` : ''}${kindChip(t)}</span><b class="rl-sc">${fmt1(memeTurnScore(t))}</b></li>`;
    })
    .join('');
  return screen({
    kind: 'MASA',
    title: 'Sonuç',
    help,
    cls: 'is-dark final',
    body: `${hero}
      <div class="card flush"><p class="tcap">Toplam, tur puanlarının (her biri 10 üzerinden) toplamıdır.${sameTurns ? '' : ' Oyuncular eşit sayıda tur oynamadı.'}</p><table class="table"><tr><th>#</th><th>Oyuncu</th><th class="num">Toplam</th><th class="num">Tur</th><th class="num">En iyi</th></tr>${table}</table></div>
      ${log ? `<div class="card round-log"><h3>Tur tur</h3><ol>${log}</ol></div>` : ''}`,
    footer: `${primary('Yeniden oyna', 'replayMeme')}${secondary('Ana menü', 'quitToMenu')}`,
  });
}

function sheets(ui    , g          )         {
  if (!ui.sheet) return '';
  const wrap = (inner        ) => `<div class="overlay" data-act="closeSheet"><div class="sheet" data-stop>${inner}</div></div>`;
  switch (ui.sheet) {
    case 'pause':
      return wrap(`<h2>Menü</h2>
        ${primary('Devam et', 'closeSheet')}
        <div class="card"><b>Kural</b><p class="hint">${HELP[g.phase] ?? ''}</p></div>
        ${boundsBlock()}
        ${g.current && ['watch', 'scene', 'dub'].includes(g.phase) ? `<button class="btn outline" data-act="sheet" data-v="confirmCancel">Turu iptal et (yeni kart)</button>` : ''}
        <button class="btn danger" data-act="sheet" data-v="confirmEnd">Oyunu bitir</button>
        <button class="btn ghost" data-act="quitToMenu">Ana menüye dön (oyun kayıtlı kalır)</button>`);
    case 'confirmCancel':
      return wrap(`<h2>Turu iptal et?</h2><p>Tur sayılmaz, aynı oyuncu yeni bir videoyla baştan oynar.</p>
        <button class="btn danger" data-act="meme" data-a="cancelTurn">Evet, iptal et</button>${secondary('Vazgeç', 'closeSheet')}`);
    case 'confirmEnd':
      return wrap(`<h2>Oyunu bitir?</h2><p>Kalan turlar oynanmaz, sonuç ekranı açılır.</p>
        <button class="btn danger" data-act="meme" data-a="endGame">Evet, bitir</button>${secondary('Vazgeç', 'closeSheet')}`);
    default:
      return '';
  }
}
