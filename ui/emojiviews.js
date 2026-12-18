// Emoji ekranları: kurulum, sıra, oyun (büyük emoji + ✗/✓), tur sonucu (✓↔✗ düzeltme), final. Yalnız tek telefon.
                                                               
                                     
import { avatar, boundsBlock, boundsLine, doneStrip, esc, finalHero, loc, PERSON_COLORS, primary, ring, scoreBars, scoresField, scoresHidden, screen, secondary, seg, upper } from './common.js?v=e8c6bcf0';
import { EMOJI_BY_ID } from '../data/emoji.js?v=e8c6bcf0';
import { EMOJI_MAX_PLAYERS, EMOJI_MIN_PLAYERS, EMOJI_ROUNDS_MAX, emojiActorId, emojiJudgeId, emojiPlayer, emojiRemainingMs, emojiStandings, emojiTotalTurns, emojiTurnOk } from '../engine/emoji.js?v=e8c6bcf0';

export const EMOJI_NAME = 'Emoji';
export const EMOJI_NOTE = 'Çıkan emojiyi taklit et; hakem ✓/✗ basar, sürede en çok doğru yapan kazanır.';
export const EMOJI_JUDGE_HINT = 'Telefonu ortaya koy ya da hakem tutsun; emoji herkese görünür, hakem grubun kararını basar.';

const HELP                         = {
  turnIntro: 'Sıradaki oyuncu ekrandaki emojiyi yüzü, bedeni ya da sesiyle taklit eder. Hakem, oturma sırasında sıradaki oyuncudur; grubun kararına göre ✓ “Yaptı” ya da ✗ “Yapamadı” basar. “Başla”dan sonra 3-2-1 sayılır.',
  play: 'Her dokunuş sonucu kaydeder ve sıradaki emojiyi getirir. Süre bitince tur kendiliğinden sona erer; sonra gelen dokunuş sayılmaz. Menüden duraklatırsan süre durur.',
  turnResult: 'Turdaki emojiler ✓/✗ ile listelenir. Hakem yanlış bastıysa bir emojiye dokunup ✓ ile ✗ arasında çevirebilir.',
  final: 'En çok toplam ✓ alan kazanır; ✓ sayısı eşitse sıra ortaktır. En çok ✓ alan “Emoji Ustası” olur.',
};

const nm = (g           , id        )         => emojiPlayer(g, id).name;
const colorOf = (g           , id        )         => PERSON_COLORS[Math.max(0, g.players.findIndex((p) => p.id === id)) % PERSON_COLORS.length];
/** Kayıtta ya da destede bulunmayan kimlik çökmesin: soru işareti ve kimlik. */
const card = (id        )                            => EMOJI_BY_ID[id] ?? { e: '❔', ad: 'Bilinmeyen emoji' };

export function emojiSetupView(ui    )         {
  const m = ui.emoji;
  const names = m.names
    .map(
      (name, i) => `<div class="pl"><input data-in="ename" data-i="${i}" value="${esc(name)}" placeholder="${i + 1}. oyuncu" maxlength="16" autocomplete="off" enterkeyhint="next">
        ${m.names.length > EMOJI_MIN_PLAYERS ? `<button class="x" data-act="delEmojiName" data-i="${i}" aria-label="Sil">×</button>` : ''}</div>`,
    )
    .join('');
  const players = m.names.filter((n) => n.trim()).length;
  const turns = players * m.settings.rounds;
  return screen({
    kind: 'KURULUM',
    title: EMOJI_NAME,
    back: 'go" data-v="format',
    help: HELP.turnIntro,
    body: `<div class="card emoji-tip"><b>Nasıl?</b><p class="hint">${EMOJI_NOTE}</p></div>
      <div class="field"><label>Oyuncular</label>${names}
        ${m.names.length < EMOJI_MAX_PLAYERS ? `<button class="add" data-act="addEmojiName">+ Oyuncu ekle</button>` : ''}</div>
      <div class="field"><label>Süre</label>${seg('dur', [['30', '30 sn'], ['60', '60 sn']], String(m.settings.durationSec), 'eset')}
        <p class="hint">Her oyuncunun turu bu kadar sürer.</p></div>
      <div class="field"><label>Oyuncu başına tur</label>${seg('rounds', Array.from({ length: EMOJI_ROUNDS_MAX }, (_, i) => [String(i + 1), String(i + 1)]                    ), String(m.settings.rounds), 'eset')}</div>
      ${scoresField(m.settings.scores, 'eset')}
      <div class="card summary"><h3>Özet</h3>
        <div class="sum-big"><b>${turns}</b> tur <span>· ${players} oyuncu × ${m.settings.rounds}</span></div>
        <p class="hint">Hakem, oturma sırasında oyuncudan sonraki kişidir.</p></div>
      ${boundsLine()}`,
    footer: primary('Oyunu başlat', 'startEmoji'),
  });
}

/** Tam ekran 3-2-1 (Hızlı Rol ile aynı görünüm; sayı sayaç tıkıyla güncellenir, main.ts). */
export function emojiCountdown(n        , taze = true)         {
  return `<div class="countdown" role="status" aria-live="assertive"><div class="cd-n${taze ? ' atis' : ''}" data-clock="ecount">${n}</div><p>Emoji geliyor, hazır ol.</p></div>`;
}

export function emojiGameView(ui    , g           , now        )         {
  return phaseView(ui, g, now) + sheets(ui, g);
}

/** "Gizli, sonda göster": tur sonucu atlanır; bilgi sıradaki oyuncunun ekranında ince şerit (sayı yok). */
function prevStrip(g           )         {
  const t = g.turns[g.turns.length - 1];
  return t && scoresHidden(g.settings) ? doneStrip(`${nm(g, t.actorId)} turu bitti`, 'sonuç oyun sonunda') : '';
}

const markRow = (t           , i        )         => {
  const m = t.marks[i];
  const c = card(m.emojiId);
  return `<button class="emoji-row ${m.ok ? 'yes' : 'no'}" data-act="emojiFlip" data-i="${i}" aria-label="${esc(c.ad)}: ${m.ok ? 'Yaptı' : 'Yapamadı'}. Değiştirmek için dokun">
    <span class="er-e">${esc(c.e)}</span><span class="er-ad">${esc(c.ad)}</span><b class="er-s">${m.ok ? '✓' : '✗'}</b></button>`;
};

function phaseView(ui    , g           , now        )         {
  const help = HELP[g.phase];
  const total = emojiTotalTurns(g);
  const head = `TUR ${Math.min(g.turnIndex + 1, total)} / ${total}`;
  switch (g.phase) {
    case 'turnIntro': {
      const actor = emojiActorId(g);
      return screen({
        kind: 'MASA',
        title: head,
        back: 'pause',
        help,
        body: `${prevStrip(g)}<div class="turn-hero">${avatar(nm(g, actor), colorOf(g, actor), 'xl')}
            <div class="big-name">Sıra ${esc(loc(nm(g, actor)))}</div>
            <div class="hero-chips"><span class="chip kyo">Hakem: ${esc(nm(g, emojiJudgeId(g)))}</span><span class="chip">${g.settings.durationSec} sn</span></div>
            <p class="muted emoji-judge-hint">${EMOJI_JUDGE_HINT}</p></div>`,
        footer: primary('Başla', 'emojiStart'),
      });
    }
    case 'play': {
      const t = g.current ;
      const left = Math.max(0, emojiRemainingMs(g, now));
      const c = card(g.showing ?? '');
      return screen({
        kind: 'MASA',
        title: `${upper(nm(g, t.actorId))} · ${head}`,
        back: 'pause',
        help,
        cls: 'emoji-play',
        kamera: `Mimikle göster: ${c.ad}`,
        body: `<div class="emoji-top">
            ${ring(left, g.settings.durationSec * 1000, 'etime', { text: String(Math.ceil(left / 1000)), cls: 'emoji-ring', warnMs: 10_000 })}
            <div class="emoji-ok" aria-live="polite"><b>${emojiTurnOk(t)}</b><span>✓</span></div>
          </div>
          <div class="emoji-stage"><div class="emoji-big" role="img" aria-label="${esc(c.ad)}">${esc(c.e)}</div>
            <div class="emoji-ad">${esc(c.ad)}</div></div>
          <p class="hint center emoji-judge">Hakem: <b>${esc(nm(g, t.judgeId))}</b></p>`,
        footer: `<div class="emoji-btns">
            <button class="emoji-btn no" data-act="emojiMark" data-ok="0"><b aria-hidden="true">✗</b><span>Yapamadı</span></button>
            <button class="emoji-btn yes" data-act="emojiMark" data-ok="1"><b aria-hidden="true">✓</b><span>Yaptı</span></button></div>`,
      });
    }
    case 'turnResult': {
      // "Gizli, sonda göster"de bu evre atlanır (emojiSkipResult); yalnız eski kayıtta kalmış oyun buraya düşer.
      const t = g.turns[g.turns.length - 1];
      const done = g.turnIndex >= total;
      const shown = !scoresHidden(g.settings);
      const rows = emojiStandings(g);
      return screen({
        kind: 'MASA',
        title: `${nm(g, t.actorId)}: ${emojiTurnOk(t)} ✓`,
        help,
        cls: 'res-screen',
        body: `<div class="score-hero"><div class="lbl">${esc(upper(nm(g, t.actorId)))} TURU</div><div class="big">${emojiTurnOk(t)}<small class="of">✓</small></div>
            <p class="muted">${t.marks.length ? `${t.marks.length} emojiden ${emojiTurnOk(t)} tanesi yapıldı` : 'Bu turda işaret yok'}</p></div>
          ${t.marks.length ? `<div class="card flush emoji-list"><p class="tcap">Yanlış bastıysan bir emojiye dokun: ✓ ile ✗ yer değiştirir.</p>${t.marks.map((_, i) => markRow(t, i)).join('')}</div>` : ''}
          ${shown ? scoreBars('Toplam ✓', rows.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: upper(nm(g, r.playerId).charAt(0) || '?'), value: r.ok, shown: `${r.ok} ✓` }))) : ''}`,
        footer: primary(done ? 'Sonuçlar' : `Sıradaki: ${nm(g, emojiActorId(g))}`, 'emoji', 'data-a="nextTurn"'),
      });
    }
    case 'final':
      return finalView(g, help);
    default:
      return screen({ kind: 'MASA', body: `<p>Bilinmeyen durum: ${esc((g             ).phase)}</p>`, footer: primary('Ana menü', 'home') });
  }
}

function finalView(g           , help        )         {
  const rows = emojiStandings(g);
  const winners = rows.filter((r) => r.rank === 1);
  const topOk = rows.length ? rows[0].ok : 0;
  const table = rows
    .map(
      (r) => `<tr class="${r.rank === 1 && r.ok > 0 ? 'hl' : ''}"><td class="rank">${r.rank}</td><td><span class="tname">${avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'xs')}${esc(nm(g, r.playerId))}</span></td>
        <td class="num">${r.ok} ✓</td><td class="num">${r.no} ✗</td><td class="num">${r.turns}</td></tr>`,
    )
    .join('');
  const sameTurns = new Set(rows.map((r) => r.turns)).size === 1;
  const hero = finalHero({
    winners: winners.map((w) => nm(g, w.playerId)),
    rows: rows.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'sm'), value: r.ok, shown: `${r.ok} ✓`, rank: r.rank })),
    titles: topOk > 0 ? [`Emoji Ustası: ${winners.map((w) => esc(nm(g, w.playerId))).join(', ')}`] : [],
    note: g.endedEarly ? 'Oyun erken bitirildi; turlar eksik olabilir.' : undefined,
  });
  const log = g.turns
    .map((t, n) => `<li><span class="rl-n">${n + 1}. tur</span><span class="rl-who">${avatar(nm(g, t.actorId), colorOf(g, t.actorId), 'xs')}<b>${esc(nm(g, t.actorId))}</b></span>
      <span class="rl-what">Hakem: ${esc(nm(g, t.judgeId))}<small>${t.marks.length - emojiTurnOk(t)} ✗</small></span><b class="rl-sc">${emojiTurnOk(t)} ✓</b></li>`)
    .join('');
  return screen({
    kind: 'MASA',
    title: 'Sonuç',
    help,
    cls: 'is-dark final',
    body: `${hero}
      <div class="card flush"><p class="tcap">Toplam ✓: hakemin “Yaptı” dediği emojilerin sayısı.${sameTurns ? '' : ' Oyuncular eşit sayıda tur oynamadı.'}</p>
        <table class="table"><tr><th>#</th><th>Oyuncu</th><th class="num">✓</th><th class="num">✗</th><th class="num">Tur</th></tr>${table}</table></div>
      ${log ? `<div class="card round-log"><h3>Tur tur</h3><ol>${log}</ol></div>` : ''}`,
    footer: `${primary('Yeniden oyna', 'replayEmoji')}${secondary('Ana menü', 'quitToMenu')}`,
  });
}

function sheets(ui    , g           )         {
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
        <button class="btn danger" data-act="emoji" data-a="endGame">Evet, bitir</button>${secondary('Vazgeç', 'closeSheet')}`);
    case 'confirmQuit':
      return wrap(`<h2>Ana menüye dön?</h2><p>Oyun kayıtlı kalır; menüden devam edebilirsin.</p>
        ${primary('Ana menü', 'quitToMenu')}${secondary('Vazgeç', 'closeSheet')}`);
    default:
      return '';
  }
}
