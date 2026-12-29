// Tek Cümle ekranları: bir cümle, 5 ya da 10 ton. Tek telefon ve online aynı görünümleri kullanır.
                                                             
                                     
import { avatar, boundsBlock, doneStrip, esc, finalHero, fmt1, gen, holdButton, lockIcon, PERSON_COLORS, primary, quickVoteRows, qvHead, qvProgress, ring, scoreBars, scoresHidden, screen, secondary, seg, upper, buyukAd } from './common.js?v=ada3a6b2';
import { composeError, TONE_SENTENCE_MAX, TONE_TEXT_MAX, toneActorId, toneCanChange, toneChangeMode, toneChangesLeft, toneCounted, tonePlayer, toneStandings, toneTotalTurns, toneTurnScore } from '../engine/tone.js?v=ada3a6b2';
                                                  
import { ctxOf, netBanner, waitScreen } from './onlineviews.js?v=ada3a6b2';

const HELP                         = {
  turnIntro: 'Sıradaki oyuncu bir cümle ve tonlar alır. Diğer herkes puanlayıcıdır.',
  compose: 'Cümleyi ve tonları yeniden çekebilir ya da kendin yazabilirsin (cümle en çok 100, ton en çok 30 karakter). Ton sayısı kurulumda seçilir.',
  scene: 'Aynı cümleyi sıradaki tonda söyle. Süre açıksa ton kendiliğinden değişir; değilse “Sonraki ton”a bas.',
  voteGate: 'Oylar gizlidir. Telefon dolaşır; başkası ekrana bakmasın.',
  voteInput: 'Oyuncuyu bir bütün olarak 1-10 puanla: tonlar ne kadar farklı ve inandırıcıydı?',
  turnResult: 'Tur puanı herkesin verdiği puanın ortalamasıdır. Kimin kaç verdiği gösterilmez.',
  final: 'En çok toplam puanı olan kazanır; eşitlikte tek turdaki en yüksek puan bakılır, yine eşitse ortak sıra.',
};

const nm = (g          , id        )         => tonePlayer(g, id).name;
const colorOf = (g          , id        )         => PERSON_COLORS[Math.max(0, g.players.findIndex((p) => p.id === id)) % PERSON_COLORS.length];

/** Tek telefon, "Gizli, sonda göster": tur sonucu ekranı atlanır (toneSkipResult); bilgi sıradaki ekranda ince şerit. */
function prevStrip(g          )         {
  const t = g.turns[g.turns.length - 1];
  if (!t) return '';
  if (t.voided) return doneStrip('Tur iptal edildi', `${nm(g, t.actorId)} yeni cümleyle oynar`, 'off');
  return t.votes.length && scoresHidden(g.settings) ? doneStrip(`${gen(nm(g, t.actorId))} turu puanlandı`, 'puanlar oyun sonunda') : '';
}

/** Online: bu telefon bu oyuncunun yerine davranabilir mi (kendisi ya da bağlantısı kopan oyuncu için odayı kuran). */
const actsFor = (on                  , pid        )          => !on || on.me === pid || (on.priv && !on.online[pid]);

/** Ton sayacı: bu tonda kalan süre (ms) ya da süre kapalıysa null. Tek telefonda menü/ekran gizliyken geçen süre sayılmaz. */
export function toneRemaining(ui    , g          , now        , online         )                {
  const t = g.current;
  if (!t || g.settings.toneSec === null || t.toneStartedAt === null) return null;
  return g.settings.toneSec * 1000 - (now - t.toneStartedAt - (online ? 0 : ui.toneLost));
}

export function toneGameView(ui    , g          , now        )         {
  const on = ctxOf(ui);
  return netBanner(ui) + phaseView(ui, g, now, on) + sheets(ui, g, on);
}

function strip(g          )         {
  const rows = toneStandings(g);
  return scoreBars(
    'Skor',
    rows.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: upper(nm(g, r.playerId).charAt(0) || '?'), value: r.total, shown: fmt1(r.total) })),
  );
}

/** Ton listesi. Boş metin = bu telefona gösterilmeyen (henüz söylenmemiş) ton: "?" kutusu. */
function toneItems(tones          , cur = -1)         {
  return `<ol class="tone-list">${tones
    .map((x, i) => {
      const cls = i === cur ? 'now' : cur >= 0 && i < cur ? 'done' : '';
      return `<li class="${cls}"><span class="n">${i + 1}</span>${x ? `<span class="tx">${esc(x)}</span>` : '<span class="tone-q" title="Henüz söylenmedi">?</span>'}</li>`;
    })
    .join('')}</ol>`;
}

const quote = (s        )         => `<p class="tone-sentence">“${esc(s)}”</p>`;

function phaseView(ui    , g          , now        , on                  )         {
  const help = HELP[g.phase];
  const BACK = on ? 'onlineBack' : 'pause';
  const total = toneTotalTurns(g);
  switch (g.phase) {
    case 'turnIntro': {
      const actor = toneActorId(g);
      const mine = !on || on.me === actor;
      return screen({
        kind: 'MASA',
        title: `TUR ${Math.min(g.turnIndex + 1, total)} / ${total}`,
        right: `${g.settings.toneCount} ton`,
        back: BACK,
        help,
        body: `<div class="turn-hero">${avatar(nm(g, actor), colorOf(g, actor), 'xl')}
            ${buyukAd(nm(g, actor))}
            <p class="muted">${mine ? 'sahne sırası sende' : 'sahne sırası onda'}</p>
            <div class="hero-chips"><span class="chip kyo">Tek Cümle</span></div></div>
          ${on ? `<div class="push">${strip(g)}</div>` : ''}`,
        footer: `${mine ? primary('Cümleyi çek', 'tone', 'data-a="begin"') : actsFor(on, actor) ? `<button class="btn outline small" data-act="tone" data-a="begin">${esc(nm(g, actor))} bağlı değil: onun yerine cümleyi çek</button>` : `<p class="hint center">Cümleyi ${esc(nm(g, actor))} çeker.</p>`}${on ? secondary('Skor tablosu', 'sheet', 'data-v="scores"') : ''}`,
      });
    }
    case 'compose': {
      const t = g.current ;
      const actor = t.actorId;
      if (!actsFor(on, actor)) {
        return waitScreen({
          title: 'Hazırlanıyor',
          back: BACK,
          help,
          who: { name: nm(g, actor), color: colorOf(g, actor) },
          lines: `<p>${esc(nm(g, actor))} cümlesini ve tonlarını hazırlıyor.</p><p class="muted">Sahne başlayınca tonlar tek tek açılır.</p>`,
        });
      }
      // Bağlantısı kopan oyuncunun yerine bu telefon: tonlar bu telefona gizli gelir, yalnız çek/devam.
      const blind = !!on && on.me !== actor;
      const err = blind ? null : composeError(t);
      const canChange = toneCanChange(g);
      const editMode = canChange && !blind && (ui.toneEditMode || ui.toneEdit?.k === 'tone');
      const left = toneChangesLeft(g);
      const editS = canChange && ui.toneEdit?.k === 'sentence';
      const sentence = blind
        ? '<p class="hint">Cümle ve tonlar bu telefondan görünmez. Yeniden çekebilir ya da devam edebilirsin.</p>'
        : editS
          ? `<div class="pl"><input data-in="toneEdit" value="${esc(ui.toneEditText)}" maxlength="${TONE_SENTENCE_MAX}" placeholder="Kendi cümleni yaz" autocomplete="off" enterkeyhint="done"></div>
            <div class="row"><button class="btn primary small" data-act="toneEditOk" ${ui.toneEditText.trim() ? '' : 'disabled'}>Tamam</button><button class="btn outline small" data-act="toneEditCancel">Vazgeç</button></div>`
          : `${quote(t.sentence)}<p class="hint center">${t.sentenceCustom ? 'Kendi cümlen' : 'Hazır cümle'}</p>`;
      const tones = blind
        ? ''
        : `<ol class="tone-list${editMode ? ' edit' : ''}">${t.tones
            .map((x, i) => {
              const editing = canChange && ui.toneEdit?.k === 'tone' && ui.toneEdit.i === i;
              if (editing) {
                return `<li class="now"><span class="n">${i + 1}</span><input data-in="toneEdit" value="${esc(ui.toneEditText)}" maxlength="${TONE_TEXT_MAX}" placeholder="Kendi tonun" autocomplete="off" enterkeyhint="done">
                  <button class="ib ok" data-act="toneEditOk" aria-label="Tamam" ${ui.toneEditText.trim() ? '' : 'disabled'}>✓</button><button class="ib" data-act="toneEditCancel" aria-label="Vazgeç">×</button></li>`;
              }
              if (!editMode) return `<li><span class="n">${i + 1}</span><span class="tx">${esc(x)}</span></li>`;
              return `<li><span class="n">${i + 1}</span><span class="tx">${esc(x)}</span>
                <button class="ib" data-act="tone" data-a="rerollTone" data-i="${i}" aria-label="${i + 1}. tonu yeniden çek">↻</button>
                <button class="ib" data-act="toneEdit" data-k="tone" data-i="${i}" aria-label="${i + 1}. tonu yaz">✎</button></li>`;
            })
            .join('')}</ol>`;
      const rule = toneChangeMode(g) === 'free' ? '' : `<p class="hint center">${toneChangeMode(g) === 'locked' ? 'Cümle ve tonlar kilitli' : left ? '1 değiştirme hakkın var' : 'Değiştirme hakkın bitti'}</p>`;
      // Tek telefonda sıra ekranı = bu ekran: kimin sırası olduğu en üstte görünür (online'da bu başlık yok, görünüm aynı kalır).
      const turnBanner = on ? '' : `<div class="turn-banner">${avatar(nm(g, actor), colorOf(g, actor), 'xs')}<b>Sıra ${esc(nm(g, actor))}'de</b><span>tur ${Math.min(g.turnIndex + 1, total)} / ${total}</span></div>`;
      return screen({
        kind: 'MASA',
        title: `Hazırlan, ${nm(g, actor)}`,
        right: `${t.tones.length} ton`,
        back: BACK,
        help,
        cls: on ? '' : 'tek',
        body: `${on ? '' : prevStrip(g)}${turnBanner}<div class="card tone-card"><div class="lbl">CÜMLE</div>${sentence}
            ${editS || !canChange ? '' : `<div class="row stack"><button class="btn outline small" data-act="tone" data-a="rerollSentence">Cümleyi yeniden çek</button>
            ${blind ? '' : '<button class="btn outline small" data-act="toneEdit" data-k="sentence">Kendin yaz</button>'}</div>`}</div>
          ${rule}
          ${tones}
          ${editMode ? '<button class="btn outline" data-act="tone" data-a="rerollTones">Bütün tonları yeniden çek</button>' : ''}
          ${blind || !canChange ? '' : `<button class="btn ${editMode ? 'ghost' : 'outline'}" data-act="toneEditMode">${editMode ? 'Düzenlemeyi bitir' : 'Tonları düzenle'}</button>`}
          ${err ? `<div class="error">${esc(err)}</div>` : ''}`,
        footer: `<button class="btn primary" data-act="tone" data-a="composeDone" ${err ? 'disabled' : ''}>Hazırım</button>
          ${on ? '' : '<p class="hint center">Sonra telefonu herkesin göreceği yere tut</p>'}`,
      });
    }
    case 'scene': {
      const t = g.current ;
      const actor = t.actorId;
      const can = actsFor(on, actor);
      const started = t.toneStartedAt !== null;
      if (!started) {
        return screen({
          kind: 'MASA',
          title: `${upper(nm(g, actor))}`,
          cls: 'stage is-dark',
          back: BACK,
          help,
          body: `${quote(t.sentence)}<p class="center muted">${t.tones.length} tonda söylenecek</p>`,
          footer: can ? primary('Başla', 'tone', 'data-a="startScene"') : `<p class="hint center">${esc(nm(g, actor))} başlıyor…</p>`,
        });
      }
      const last = t.toneIndex + 1 >= t.tones.length;
      const cur = t.tones[t.toneIndex] ?? '';
      const left = toneRemaining(ui, g, now, !!on);
      const sec = g.settings.toneSec;
      return screen({
        kind: 'MASA',
        title: upper(nm(g, actor)),
        right: `${t.toneIndex + 1} / ${t.tones.length}`,
        kamera: cur ? `${cur} tonda söyle: ${t.sentence}` : t.sentence,
        cls: 'stage is-dark',
        back: BACK,
        help,
        body: `${quote(t.sentence)}
          <div class="tone-now"><div class="lbl">SIRADAKİ TON</div>${cur ? `<div class="val">${esc(cur)}</div>` : '<div class="val q">?</div>'}</div>
          <div class="pips tone-pips" aria-hidden="true">${t.tones.map((_, i) => `<span class="${i <= t.toneIndex ? 'on' : ''}"></span>`).join('')}</div>
          ${sec !== null && left !== null ? ring(Math.max(0, left), sec * 1000, 'tone') : ''}`,
        footer: can
          ? `${primary(last ? 'Son ton: bitir' : 'Sonraki ton', 'tone', 'data-a="nextTone"')}
            <div class="row"><button class="btn outline small" data-act="tone" data-a="endScene">Erken bitir</button>${on ? '' : '<button class="btn outline small" data-act="pause">Duraklat</button>'}</div>`
          : `<p class="hint center">${esc(nm(g, actor))} söylüyor…</p>`,
      });
    }
    case 'voteInput':
      if (!on) return voteInputView(ui, g, g.current .voterIds[g.voteCursor], null);
    // eslint-disable-next-line no-fallthrough
    case 'voteGate': {
      const t = g.current ;
      if (on) {
        const pending = (id        ) => !on.voted.includes(id);
        if (on.proxyAs && t.voterIds.includes(on.proxyAs) && pending(on.proxyAs)) {
          return on.proxyOpen ? voteInputView(ui, g, on.proxyAs, on) : proxyGate(g, on.proxyAs, help);
        }
        if (on.me && t.voterIds.includes(on.me) && pending(on.me)) return voteInputView(ui, g, on.me, on);
        const rows = t.voterIds
          .map((id) => `<div class="member">${avatar(nm(g, id), colorOf(g, id))}<span class="nm">${esc(nm(g, id))}${id === on.me ? ' <small>(sen)</small>' : ''}</span>
            <span class="${pending(id) ? 'muted' : 'ok'}">${pending(id) ? (on.online[id] ? 'düşünüyor…' : 'bağlı değil') : '✓ oy verdi'}</span></div>`)
          .join('');
        const proxies = t.voterIds
          .filter((id) => pending(id) && on.priv && !on.online[id] && on.me !== id)
          .map((id) => `<button class="btn outline small" data-act="proxy" data-id="${id}">${esc(nm(g, id))} bağlı değil: onun oyunu bu telefondan al</button>`)
          .join('');
        return screen({
          kind: 'MASA',
          title: `Oylar ${t.voterIds.filter((id) => !pending(id)).length} / ${t.voterIds.length}`,
          back: BACK,
          help,
          cls: 'is-dark',
          body: `<p class="center"><b>${esc(gen(nm(g, t.actorId)))} turu</b></p>
            <p class="center muted">${on.me === t.actorId ? 'Diğerleri seni puanlıyor.' : on.me && t.voterIds.includes(on.me) ? 'Oyun alındı. Diğerleri bekleniyor.' : 'Puanlama sürüyor.'}</p>
            <div class="card">${rows}</div><p class="hint center">Kimin kaç verdiği hiç gösterilmez.</p>`,
          footer: proxies || undefined,
        });
      }
      if (!g.settings.secretVote && g.voteCursor === 0 && t.votes.length === 0) {
        // Hızlı oy (yalnız tek telefon): herkes tek ekranda puanlar.
        const filled = t.voterIds.filter((_, i) => ui.qscores[i] != null).length;
        const done = t.voterIds.length > 0 && filled === t.voterIds.length;
        return screen({
          kind: 'MASA',
          title: `${upper(gen(nm(g, t.actorId)))} PUANI`,
          back: 'pause',
          cls: 'tek',
          help: 'Hızlı oy: herkes kendi satırında 1-10 seçer, hepsi dolunca “Puanla”. Gizli oy için kurulumda “Gizli oy”u seç.',
          body: `${qvHead(`${gen(nm(g, t.actorId))} turu`)}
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
          <p>${esc(gen(nm(g, t.actorId)))} turunu puanlayacak. Başkası ekrana bakmasın.</p>
          <div class="pips" aria-hidden="true">${t.voterIds.map((_, i) => `<span class="${i <= g.voteCursor ? 'on' : ''}"></span>`).join('')}</div>
          <p class="muted">oylayıcı ${g.voteCursor + 1} / ${t.voterIds.length}</p></div>`,
        footer: holdButton(`Ben ${nm(g, voterId)}`, 'tone:openVote'),
      });
    }
    case 'turnResult': {
      const t = g.turns[g.turns.length - 1];
      const done = g.turnIndex >= total;
      // Skorlar açık (online ya da "Turlar arasında göster"): tur puanı + o ana kadarki sıralama tek ekranda.
      const shown = !!on || !scoresHidden(g.settings);
      return screen({
        kind: 'MASA',
        title: `${upper(gen(nm(g, t.actorId)))} TURU`,
        help: shown ? help : 'Puanlar oyun sonunda açılır; kazanan en sonda belli olur.',
        cls: on ? 'res-screen' : 'tek res-screen',
        body: shown
          ? `<div class="score-hero"><div class="lbl">TUR PUANI</div><div class="big">${fmt1(toneTurnScore(t))}<small class="of">/ 10</small></div>
            <p class="muted">${t.votes.length} oyuncunun ortalaması</p></div>
          <div class="card tone-card"><div class="lbl">CÜMLE</div>${quote(t.sentence)}${resultTones(t)}</div>
          ${strip(g)}`
          : // Tek telefon: bu evre normalde atlanır (toneSkipResult); yalnız eski kayıtta kalmış oyun buraya düşer. Puan göstermez.
            `<div class="score-hero"><div class="lbl">PUANLAR GİZLİ</div><p class="muted">${esc(gen(nm(g, t.actorId)))} turu puanlandı. Skorlar oyun sonunda açılır.</p></div>
          <div class="card tone-card"><div class="lbl">CÜMLE</div>${quote(t.sentence)}${resultTones(t)}</div>`,
        footer: `${on && !on.priv && on.me !== t.actorId ? `<p class="hint center">${done ? 'Sonuçları' : 'Sonraki turu'} ${esc(nm(g, t.actorId))} ya da odayı kuran açar.</p>` : primary(done ? (on ? 'Sonuçları gör' : 'Sonuçlar') : on ? 'Sonraki tur' : `Sıradaki: ${nm(g, toneActorId(g))}`, 'tone', 'data-a="nextTurn"')}${on ? secondary('Skor tablosu', 'sheet', 'data-v="scores"') : ''}`,
      });
    }
    case 'final':
      return finalView(g, help, on);
    default:
      return screen({ kind: 'MASA', body: `<p>Bilinmeyen durum: ${esc((g            ).phase)}</p>`, footer: primary('Ana menü', 'home') });
  }
}

/** Tur sonunda söylenen tonlar; erken bitirilen turda ya da başka telefonda gizli kalanlar "?" olur. */
function resultTones(t          )         {
  const upto = t.endedBy === 'early' ? t.toneIndex + 1 : t.tones.length;
  const items = t.tones.map((x, i) => (i < upto ? x : ''));
  return `<div class="lbl" style="margin-top:12px">TONLAR</div>${toneItems(items)}${t.endedBy === 'early' ? '<p class="hint">Tur erken bitirildi.</p>' : ''}`;
}

function proxyGate(g          , pid        , help        )         {
  return screen({
    kind: 'GİZLİ',
    back: 'proxyCancel',
    help,
    body: `<div class="gate">${lockIcon}<div class="to">SADECE ${esc(upper(nm(g, pid)))} BAKSIN</div>
      <div class="who">${esc(nm(g, pid))}</div>
      <p class="muted">${esc(nm(g, pid))} bağlı değil. Telefonu ona ver.</p></div>`,
    footer: holdButton(`Ben ${nm(g, pid)}`, 'proxyOpen'),
  });
}

function voteInputView(ui    , g          , voterId        , on                  )         {
  const t = g.current ;
  return screen({
    kind: 'GİZLİ',
    title: 'Puanın',
    right: nm(g, voterId),
    help: HELP.voteInput,
    body: `<p class="center"><b>${esc(gen(nm(g, t.actorId)))} turu</b></p>
      <div class="score-big${ui.score === null ? ' empty' : ''}">${ui.score ?? '–'}</div>
      <div class="grid10">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button class="${ui.score === n ? 'on' : ''}" data-act="score" data-v="${n}">${n}</button>`).join('')}</div>
      <p class="hint center">1 = zayıf · 10 = muhteşem</p>`,
    footer: `<button class="btn primary" data-act="submitVote" data-as="${on && on.me !== voterId ? esc(voterId) : ''}" ${ui.score === null ? 'disabled' : ''}>Gönder</button>
      <p class="hint center">${on ? 'Oyunu yalnız sunucu görür; kimin kaç verdiği hiç gösterilmez.' : 'Gönderince ekran hemen gizlenir'}</p>`,
  });
}

function finalView(g          , help        , on                  )         {
  const rows = toneStandings(g);
  const winners = rows.filter((r) => r.rank === 1);
  const table = rows
    .map(
      (r) => `<tr class="${r.rank === 1 ? 'hl' : ''}"><td class="rank">${r.rank}</td><td><span class="tname">${avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'xs')}${esc(nm(g, r.playerId))}</span></td>
        <td class="num">${fmt1(r.total)}</td><td class="num">${r.turns}</td><td class="num">${fmt1(r.best)}</td></tr>`,
    )
    .join('');
  const sameTurns = new Set(rows.map((r) => r.turns)).size === 1;
  const best = rows.reduce                              ((a, r) => (r.best > 0 && (!a || r.best > a.best) ? r : a), null);
  const hero = finalHero({
    winners: winners.map((w) => nm(g, w.playerId)),
    rows: rows.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'sm'), value: r.total, shown: fmt1(r.total), rank: r.rank })),
    titles: best ? [`En iyi tur: ${esc(nm(g, best.playerId))}`] : [],
    note: g.endedEarly ? 'Oyun erken bitirildi; turlar eksik olabilir.' : undefined,
  });
  // Tek telefon: puanlar yalnız burada açılır, tur tur döküm (online final aynen kalır).
  const log = on
    ? ''
    : toneCounted(g)
        .map((t, n) => `<li><span class="rl-n">${n + 1}. tur</span><span class="rl-who">${avatar(nm(g, t.actorId), colorOf(g, t.actorId), 'xs')}<b>${esc(nm(g, t.actorId))}</b></span><span class="rl-what">“${esc(t.sentence)}”</span><b class="rl-sc">${fmt1(toneTurnScore(t))}</b></li>`)
        .join('');
  return screen({
    kind: 'MASA',
    title: 'Sonuç',
    help,
    cls: 'is-dark final',
    body: `${hero}
      <div class="card flush"><p class="tcap">Toplam, tur puanlarının (her biri 10 üzerinden) toplamıdır.${sameTurns ? '' : ' Oyuncular eşit sayıda tur oynamadı.'}</p><table class="table"><tr><th>#</th><th>Oyuncu</th><th class="num">Toplam</th><th class="num">Tur</th><th class="num">En iyi</th></tr>${table}</table></div>
      ${log ? `<div class="card round-log"><h3>Tur tur</h3><ol>${log}</ol></div>` : ''}`,
    footer: on
      ? on.priv
        ? `${primary('Yeniden oyna (aynı oyuncular)', 'onlineRestart')}${secondary('Lobiye dön', 'onlineToLobby')}${secondary('Ana menü', 'sheet', 'data-v="onlineLeave"')}`
        : `<p class="hint center">Yeni oyunu odayı kuran başlatır.</p>${secondary('Ana menü', 'sheet', 'data-v="onlineLeave"')}`
      : `${primary('Yeniden oyna', 'replayTone')}${secondary('Ana menü', 'quitToMenu')}`,
  });
}

function sheets(ui    , g          , on                  )         {
  if (!ui.sheet) return '';
  const wrap = (inner        ) => `<div class="overlay" data-act="closeSheet"><div class="sheet" data-stop>${inner}</div></div>`;
  switch (ui.sheet) {
    case 'pause':
      return wrap(`<h2>Menü</h2>
        ${primary('Devam et', 'closeSheet')}
        <div class="card"><b>Kural</b><p class="hint">${HELP[g.phase] ?? ''}</p></div>
        ${boundsBlock()}
        ${g.current && ['compose', 'scene'].includes(g.phase) && actsFor(on, g.current.actorId) ? `<button class="btn outline" data-act="sheet" data-v="confirmCancel">Turu iptal et (yeni cümle)</button>` : ''}
        ${on || !scoresHidden(g.settings) ? `<button class="btn outline" data-act="sheet" data-v="scores">Skor tablosu</button>` : ''}
        ${!on || on.priv ? `<button class="btn danger" data-act="sheet" data-v="confirmEnd">Oyunu bitir</button>` : ''}
        ${on ? `<button class="btn ghost" data-act="sheet" data-v="onlineLeave">Ana menüye dön (oyun sürer)</button>` : `<button class="btn ghost" data-act="quitToMenu">Ana menüye dön (oyun kayıtlı kalır)</button>`}`);
    case 'scores': {
      if (!on && scoresHidden(g.settings)) return ''; // "Gizli, sonda göster": skor oyun sonuna kadar gizli
      const rows = toneStandings(g)
        .map((r) => `<tr><td>${esc(nm(g, r.playerId))}</td><td class="num">${fmt1(r.total)}</td><td class="num">${r.turns}</td></tr>`)
        .join('');
      return wrap(`<h2>Skor</h2><div class="card flush"><table class="table"><tr><th>Oyuncu</th><th class="num">Toplam</th><th class="num">Tur</th></tr>${rows}</table></div>
        <p class="hint">Turlar: ${g.turnIndex} / ${toneTotalTurns(g)}</p>${primary('Oyuna dön', 'closeSheet')}`);
    }
    case 'confirmCancel':
      return wrap(`<h2>Turu iptal et?</h2><p>Tur sayılmaz, aynı oyuncu yeni bir cümleyle baştan oynar.</p>
        <button class="btn danger" data-act="tone" data-a="cancelTurn">Evet, iptal et</button>${secondary('Vazgeç', 'closeSheet')}`);
    case 'confirmEnd':
      return wrap(`<h2>Oyunu bitir?</h2><p>Kalan turlar oynanmaz, şimdiki skorla sonuç gösterilir.</p>
        <button class="btn danger" data-act="tone" data-a="endGame">Evet, bitir</button>${secondary('Vazgeç', 'closeSheet')}`);
    case 'confirmQuit':
      return wrap(`<h2>Ana menüye dön?</h2><p>Oyun kayıtlı kalır; menüden devam edebilirsin.</p>
        ${primary('Ana menü', 'quitToMenu')}${secondary('Vazgeç', 'closeSheet')}`);
    default:
      return '';
  }
}
