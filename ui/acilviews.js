// Acil Durum ekranları: kurulum, sıra, kart, sahne (süre), hızlı puanlama, tur sonucu, final. Yalnız tek telefon.
                                                                      
                                     
import { avatar, boundsBlock, boundsLine, doneStrip, esc, finalHero, fmt1, gen, loc, PERSON_COLORS, primary, qvHead, qvProgress, quickVoteRows, ring, scoreBars, scoresField, scoresHidden, screen, secondary, seg, upper, buyukAd } from './common.js?v=ada3a6b2';
import { ACIL_BY_ID } from '../data/acil.js?v=ada3a6b2';
import { surprizGiris, surprizRevealView } from './surprizviews.js?v=ada3a6b2';
import { acilShownCard, ACIL_MAX_PLAYERS, ACIL_MIN_PLAYERS, ACIL_ROUNDS_MAX, ACIL_SEC, acilActorId, acilCardSec, acilPlayer, acilRemainingMs, acilStandings, acilTotalTurns, acilTurnScore } from '../engine/acil.js?v=ada3a6b2';

export const ACIL_NAME = 'Acil Durum';
export const ACIL_NOTE = 'Kartta kim olduğun, kime konuştuğun ve amacın yazar; rolü anında oyna, diğerleri puanlar';

const TUR_ETIKET                          = { ani: 'ANİ DURUM', ikilem: 'İKİLEM' };

const HELP                         = {
  turnIntro: 'Sıradaki oyuncu telefonu alır, kartı açar. Diğer herkes puanlayıcıdır.',
  card: 'Kartı oku: SEN kim olduğun, KARŞINDA kime konuştuğun (“Hepiniz” yazıyorsa gruba bak), AMACIN sonucu. Ani durumda İLK CÜMLEN’i aynen söyleyerek başla. Hazırsan “Başla”; Ani durumda 30, İkilemde 60 saniyen var. İkilemde A ya da B’yi seç.',
  play: 'Tepkini canlandır. Erken bitirirsen “Bitti”ye bas; süre dolunca tur kendiliğinden biter. Menüden duraklatırsan süre durur.',
  vote: 'Oyuncuyu 1-10 puanla. Herkes kendi satırında seçer, hepsi dolunca “Puanla”. Tur puanı ortalamadır.',
  reveal: 'Mesajı oku, hazır olunca devam et.',
  turnResult: 'Tur puanı herkesin verdiği puanın ortalamasıdır.',
  final: 'En çok toplam puanı olan kazanır; eşitlikte tek turdaki en yüksek puan bakılır, yine eşitse ortak sıra.',
};

const nm = (g          , id        )         => acilPlayer(g, id).name;
const colorOf = (g          , id        )         => PERSON_COLORS[Math.max(0, g.players.findIndex((p) => p.id === id)) % PERSON_COLORS.length];
/** Kayıtta bulunmayan kimlik çökmesin. */
const card = (id                    )           => ACIL_BY_ID[id ?? ''] ?? { id: '?', tur: 'ani', baslik: 'Bilinmeyen kart', sen: '', karsinda: '', durum: '', amac: '', kurallar: [] };

/** Seçili kart türü ne getirir: tek kısa satır. */
const KART_NOTU                                                    = {
  karisik: 'Ani durum ya da ikilem kartı rastgele gelir.',
  ani: `Ani bir olayı ${ACIL_SEC.ani} saniye canlandırırsın.`,
  ikilem: `İki seçenekten birini ${ACIL_SEC.ikilem} saniyede savunursun.`,
};

export function acilSetupView(ui    )         {
  const m = ui.acil;
  const names = m.names
    .map(
      (name, i) => `<div class="pl"><input data-in="aname" data-i="${i}" value="${esc(name)}" placeholder="${i + 1}. oyuncu" maxlength="16" autocomplete="off" enterkeyhint="next">
        ${m.names.length > ACIL_MIN_PLAYERS ? `<button class="x" data-act="delAcilName" data-i="${i}" aria-label="Sil">×</button>` : ''}</div>`,
    )
    .join('');
  const players = m.names.filter((n) => n.trim()).length;
  const turns = players * m.settings.rounds;
  return screen({
    kind: 'KURULUM',
    title: ACIL_NAME,
    back: 'go" data-v="format',
    help: HELP.turnIntro,
    body: `<div class="card acil-tip"><b>Nasıl?</b><p class="hint">${ACIL_NOTE}.</p></div>
      <div class="field"><label>Oyuncular</label>${names}
        ${m.names.length < ACIL_MAX_PLAYERS ? `<button class="add" data-act="addAcilName">+ Oyuncu ekle</button>` : ''}</div>
      <div class="field"><label>Kartlar</label>${seg('kartlar', [['karisik', 'Karışık'], ['ani', 'Ani durum'], ['ikilem', 'İkilem']], m.settings.kartlar, 'aset')}
        <p class="hint">${KART_NOTU[m.settings.kartlar]}</p></div>
      <div class="field"><label>Oyuncu başına tur</label>${seg('rounds', Array.from({ length: ACIL_ROUNDS_MAX }, (_, i) => [String(i + 1), String(i + 1)]                    ), String(m.settings.rounds), 'aset')}</div>
      ${scoresField(m.settings.scores, 'aset')}
      <div class="card summary"><h3>Özet</h3>
        <div class="sum-big"><b>${turns}</b> tur <span>· ${players} oyuncu × ${m.settings.rounds}</span></div>
        <p class="hint">Aynı oyunda kart tekrar etmez. Diğer herkes oyuncuyu 1-10 puanlar.</p></div>
      ${boundsLine()}
      ${surprizGiris(ui)}`,
    footer: primary('Oyunu başlat', 'startAcil'),
  });
}

export function acilGameView(ui    , g          , now        )         {
  return phaseView(ui, g, now) + sheets(ui, g);
}

/** "Gizli, sonda göster": tur sonucu atlanır; bilgi sıradaki oyuncunun ekranında ince şerit (sayı yok). */
function prevStrip(g          )         {
  const t = g.turns[g.turns.length - 1];
  // Sürpriz turu kayıtta yoktur; ondan sonra da normal turdaki şerit (puansız) görünür.
  const sz = g.surpriz;
  if (sz?.done && sz.turnIndex === g.turnIndex - 1) return scoresHidden(g.settings) ? doneStrip(`${gen(nm(g, sz.actorId))} turu puanlandı`, 'puanlar oyun sonunda') : '';
  if (t && t.index !== g.turnIndex - 1) return '';
  return t && scoresHidden(g.settings) ? doneStrip(`${gen(nm(g, t.actorId))} turu puanlandı`, 'puanlar oyun sonunda') : '';
}

/** Kartın gövdesi: tür etiketi, başlık, etiketli satırlar (SEN, KARŞINDA, DURUM), İkilemde A/B kutuları, AMACIN, İLK CÜMLEN. */
function cardBody(c          , dark = false)         {
  const row = (lbl        , val        , cls = '')         => (val ? `<div class="acil-row${cls}"><span class="acil-lbl">${lbl}</span><p class="acil-val">${esc(val)}</p></div>` : '');
  const opts = c.kurallar.length
    ? `<div class="acil-rules" role="note">${c.kurallar.map((r, i) => `<div class="acil-opt"><b>${i === 0 ? 'A' : 'B'}</b><span>${esc(r)}</span></div>`).join('')}</div>`
    : '';
  return `<div class="acil-card${dark ? ' dark' : ''}"><div class="acil-head"><span class="chip acil-tur ${c.tur}">${TUR_ETIKET[c.tur]}</span>
    <h2 class="acil-baslik">${esc(c.baslik)}</h2></div>
    ${row('SEN', c.sen)}${row('KARŞINDA', c.karsinda)}${row('DURUM', c.durum)}${opts}${row('AMACIN', c.amac)}${row('İLK CÜMLEN', c.ilkCumle ? `“${c.ilkCumle}”` : '', ' say')}</div>`;
}

function phaseView(ui    , g          , now        )         {
  const help = HELP[g.phase];
  const total = acilTotalTurns(g);
  const head = `TUR ${Math.min(g.turnIndex + 1, total)} / ${total}`;
  switch (g.phase) {
    case 'turnIntro': {
      const actor = acilActorId(g);
      return screen({
        kind: 'MASA',
        title: head,
        back: 'pause',
        help,
        body: `${prevStrip(g)}<div class="turn-hero">${avatar(nm(g, actor), colorOf(g, actor), 'xl')}
            ${buyukAd(`Sıra ${loc(nm(g, actor))}`)}
            <p class="muted">Telefonu ona ver</p>
            <div class="hero-chips"><span class="chip kyo">${ACIL_NAME}</span></div></div>`,
        footer: primary('Kartı aç', 'acil', 'data-a="openCard"'),
      });
    }
    case 'card': {
      const t = g.current ;
      const c = acilShownCard(g) ?? card(t.cardId);
      return screen({
        kind: 'MASA',
        title: `${nm(g, t.actorId)} · ${head}`,
        back: 'pause',
        help,
        cls: 'acil-screen',
        body: cardBody(c),
        footer: `${primary('Başla', 'acil', 'data-a="start"')}<p class="hint center">${acilCardSec(c)} saniyen var</p>`,
      });
    }
    case 'play': {
      const t = g.current ;
      const c = acilShownCard(g) ?? card(t.cardId);
      const left = Math.max(0, acilRemainingMs(g, now, [c]));
      return screen({
        kind: 'MASA',
        title: upper(nm(g, t.actorId)),
        right: head,
        cls: 'stage is-dark acil-screen acil-play',
        back: 'pause',
        help,
        body: `${ring(left, acilCardSec(c) * 1000, 'atime', { cls: 'acil-ring', warnMs: 10_000 })}${cardBody(c, true)}`,
        kamera: `${c.baslik}${c.sen ? `: ${c.sen}` : ''}`,
        footer: primary('Bitti', 'acil', 'data-a="finish"'),
      });
    }
    case 'vote': {
      const t = g.current ;
      const filled = t.voterIds.filter((_, i) => ui.qscores[i] != null).length;
      const done = t.voterIds.length > 0 && filled === t.voterIds.length;
      return screen({
        kind: 'MASA',
        title: `${upper(gen(nm(g, t.actorId)))} PUANI`,
        back: 'pause',
        cls: 'tek',
        help,
        body: `${qvHead(`${gen(nm(g, t.actorId))} turu`)}
          ${quickVoteRows(t.voterIds.map((id) => ({ name: nm(g, id), color: colorOf(g, id) })), ui.qscores)}`,
        footer: `<button class="btn primary" data-act="submitVotes" ${done ? '' : 'disabled'}>Puanla</button>${qvProgress(filled, t.voterIds.length)}`,
      });
    }
    case 'turnResult': {
      // "Gizli, sonda göster"de bu evre atlanır (acilSkipResult); yalnız eski kayıtta kalmış oyun buraya düşer.
      const t = g.turns[g.turns.length - 1];
      const done = g.turnIndex >= total;
      const shown = !scoresHidden(g.settings);
      const rows = acilStandings(g);
      const c = card(t.cardId);
      return screen({
        kind: 'MASA',
        title: `${upper(gen(nm(g, t.actorId)))} TURU`,
        help,
        cls: 'tek res-screen',
        body: shown
          ? `<div class="score-hero"><div class="lbl">TUR PUANI</div><div class="big">${fmt1(acilTurnScore(t))}<small class="of">/ 10</small></div>
            <p class="muted">${t.votes.length} oyuncunun ortalaması · ${esc(c.baslik)}</p></div>
          ${scoreBars('Skor', rows.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: upper(nm(g, r.playerId).charAt(0) || '?'), value: r.total, shown: fmt1(r.total) })))}`
          : `<div class="score-hero"><div class="lbl">PUANLAR GİZLİ</div><p class="muted">${esc(gen(nm(g, t.actorId)))} turu puanlandı. Skorlar oyun sonunda açılır.</p></div>`,
        footer: primary(done ? 'Sonuçlar' : `Sıradaki: ${nm(g, acilActorId(g))}`, 'acil', 'data-a="nextTurn"'),
      });
    }
    case 'reveal':
      return surprizRevealView(g);
    case 'final':
      return finalView(g, help);
    default:
      return screen({ kind: 'MASA', body: `<p>Bilinmeyen durum: ${esc((g            ).phase)}</p>`, footer: primary('Ana menü', 'home') });
  }
}

function finalView(g          , help        )         {
  const rows = acilStandings(g);
  const winners = rows.filter((r) => r.rank === 1);
  const table = rows
    .map(
      (r) => `<tr class="${r.rank === 1 && r.total > 0 ? 'hl' : ''}"><td class="rank">${r.rank}</td><td><span class="tname">${avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'xs')}${esc(nm(g, r.playerId))}</span></td>
        <td class="num">${fmt1(r.total)}</td><td class="num">${r.turns}</td><td class="num">${fmt1(r.best)}</td></tr>`,
    )
    .join('');
  const sameTurns = new Set(rows.map((r) => r.turns)).size === 1;
  const best = rows.reduce                              ((a, r) => (r.best > 0 && (!a || r.best > a.best) ? r : a), null);
  const szNot = !!g.surpriz?.done && !sameTurns;
  const hero = finalHero({
    winners: winners.map((w) => nm(g, w.playerId)),
    rows: rows.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'sm'), value: r.total, shown: fmt1(r.total), rank: r.rank })),
    titles: best ? [`En iyi tur: ${esc(nm(g, best.playerId))}`] : [],
    note: g.endedEarly ? 'Oyun erken bitirildi; turlar eksik olabilir.' : szNot ? 'Bir tur puanlanmadı; sıralama puanlanan turlara göredir.' : undefined,
  });
  const log = g.turns
    .map((t, n) => `<li><span class="rl-n">${n + 1}. tur</span><span class="rl-who">${avatar(nm(g, t.actorId), colorOf(g, t.actorId), 'xs')}<b>${esc(nm(g, t.actorId))}</b></span>
      <span class="rl-what">${esc(card(t.cardId).baslik)}</span><b class="rl-sc">${fmt1(acilTurnScore(t))}</b></li>`)
    .join('');
  return screen({
    kind: 'MASA',
    title: 'Sonuç',
    help,
    cls: 'is-dark final',
    body: `${hero}
      <div class="card flush"><p class="tcap">Toplam, tur puanlarının (her biri 10 üzerinden) toplamıdır.${sameTurns || szNot ? '' : ' Oyuncular eşit sayıda tur oynamadı.'}</p>
        <table class="table"><tr><th>#</th><th>Oyuncu</th><th class="num">Toplam</th><th class="num">Tur</th><th class="num">En iyi</th></tr>${table}</table></div>
      ${log ? `<div class="card round-log"><h3>Tur tur</h3><ol>${log}</ol></div>` : ''}`,
    footer: `${primary('Yeniden oyna', 'replayAcil')}${secondary('Ana menü', 'quitToMenu')}`,
  });
}

function sheets(ui    , g          )         {
  if (!ui.sheet) return '';
  const wrap = (inner        ) => `<div class="overlay" data-act="closeSheet"><div class="sheet" data-stop>${inner}</div></div>`;
  switch (ui.sheet) {
    case 'pause':
      return wrap(`<h2>${g.phase === 'play' ? 'Duraklatıldı' : 'Menü'}</h2>
        ${g.phase === 'play' ? '<p class="hint center">Süre durdu.</p>' : ''}
        ${primary('Devam et', 'closeSheet')}
        <div class="card"><b>Kural</b><p class="hint">${HELP[g.phase] ?? ''}</p></div>
        ${boundsBlock()}
        <button class="btn danger" data-act="sheet" data-v="confirmEnd">Oyunu bitir</button>
        <button class="btn ghost" data-act="sheet" data-v="confirmQuit">Ana menüye dön (oyun kayıtlı kalır)</button>`);
    case 'confirmEnd':
      return wrap(`<h2>Oyunu bitir?</h2><p>Kalan turlar oynanmaz, yarım kalan tur sayılmaz; sonuç ekranı açılır.</p>
        <button class="btn danger" data-act="acil" data-a="endGame">Evet, bitir</button>${secondary('Vazgeç', 'closeSheet')}`);
    case 'confirmQuit':
      return wrap(`<h2>Ana menüye dön?</h2><p>Oyun kayıtlı kalır; menüden devam edebilirsin.</p>
        ${primary('Ana menü', 'quitToMenu')}${secondary('Vazgeç', 'closeSheet')}`);
    default:
      return '';
  }
}
