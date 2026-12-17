// Meslek Gibi Oku ekranları: kurulum, sıra, meslek kartı, teleprompter, hızlı puanlama, tur sonucu, final. Yalnız tek telefon.
                                                                 
                                     
import { avatar, boundsBlock, boundsLine, doneStrip, esc, finalHero, fmt1, gen, loc, PERSON_COLORS, primary, qvHead, qvProgress, quickVoteRows, scoreBars, scoresField, scoresHidden, screen, secondary, seg, upper } from './common.js?v=deff032e';
import { MESLEK_BY_ID } from '../data/meslek.js?v=deff032e';
import { MESLEK_HIZLAR, MESLEK_HIZ_ETIKET, MESLEK_MAX_PLAYERS, MESLEK_MIN_PLAYERS, MESLEK_ROUNDS_MAX, meslekActorId, meslekPlayer, meslekSayfalar, meslekStandings, meslekSureMs, meslekTotalTurns, meslekTurnScore } from '../engine/meslek.js?v=deff032e';

export const MESLEK_NAME = 'Meslek Gibi Oku';
export const MESLEK_NOTE = 'Bir meslek kartı çıkar; metni o mesleğin tonuyla yüksek sesle oku, diğerleri puanlar';

const HELP                         = {
  turnIntro: 'Sıradaki oyuncu telefonu alır, kartı açar. Diğer herkes dinleyici ve puanlayıcıdır.',
  card: 'Kartta meslek ve nasıl okunacağı yazar. Hazırsan “Başla”: 3’ten geri sayılır, sonra metin kayar. Kayan metni o mesleğin tonuyla yüksek sesle oku.',
  play: 'Okuma çizgisine gelen satırı oku. Ekrana dokunursan metin durur, tekrar dokunursan sürer. Erken bitirirsen “Bitti”ye bas; metin bitince puana kendiliğinden geçilir.',
  vote: 'Oyuncuyu 1-10 puanla. Herkes kendi satırında seçer, hepsi dolunca “Puanla”. Tur puanı ortalamadır.',
  turnResult: 'Tur puanı herkesin verdiği puanın ortalamasıdır.',
  final: 'En çok toplam puanı olan kazanır; eşitlikte tek turdaki en yüksek puan bakılır, yine eşitse ortak sıra.',
};

const nm = (g            , id        )         => meslekPlayer(g, id).name;
const colorOf = (g            , id        )         => PERSON_COLORS[Math.max(0, g.players.findIndex((p) => p.id === id)) % PERSON_COLORS.length];
/** Kayıtta bulunmayan kimlik çökmesin. */
const card = (id                    )             => MESLEK_BY_ID[id ?? ''] ?? { id: '?', meslek: 'Bilinmeyen kart', baslik: '', ton: '', metin: '' };

export function meslekSetupView(ui    )         {
  const m = ui.meslek;
  const names = m.names
    .map(
      (name, i) => `<div class="pl"><input data-in="msname" data-i="${i}" value="${esc(name)}" placeholder="${i + 1}. oyuncu" maxlength="16" autocomplete="off" enterkeyhint="next">
        ${m.names.length > MESLEK_MIN_PLAYERS ? `<button class="x" data-act="delMeslekName" data-i="${i}" aria-label="Sil">×</button>` : ''}</div>`,
    )
    .join('');
  const players = m.names.filter((n) => n.trim()).length;
  const turns = players * m.settings.rounds;
  return screen({
    kind: 'KURULUM',
    title: MESLEK_NAME,
    back: 'go" data-v="format',
    help: HELP.turnIntro,
    body: `<div class="card acil-tip"><b>Nasıl?</b><p class="hint">${MESLEK_NOTE}.</p></div>
      <div class="field"><label>Oyuncular</label>${names}
        ${m.names.length < MESLEK_MAX_PLAYERS ? `<button class="add" data-act="addMeslekName">+ Oyuncu ekle</button>` : ''}</div>
      <div class="field"><label>Okuma hızı</label>${seg('hiz', MESLEK_HIZLAR.map((h) => [h, MESLEK_HIZ_ETIKET[h]]                    ), m.settings.hiz, 'msset')}
        <p class="hint">Metin bu hızda kendiliğinden kayar; yavaş okuyanlar için Yavaş’ı seç.</p></div>
      <div class="field"><label>Oyuncu başına tur</label>${seg('rounds', Array.from({ length: MESLEK_ROUNDS_MAX }, (_, i) => [String(i + 1), String(i + 1)]                    ), String(m.settings.rounds), 'msset')}</div>
      ${scoresField(m.settings.scores, 'msset')}
      <div class="card summary"><h3>Özet</h3>
        <div class="sum-big"><b>${turns}</b> tur <span>· ${players} oyuncu × ${m.settings.rounds}</span></div>
        <p class="hint">Aynı oyunda kart tekrar etmez. Diğer herkes oyuncuyu 1-10 puanlar.</p></div>
      ${boundsLine()}`,
    footer: primary('Oyunu başlat', 'startMeslek'),
  });
}

/** Tam ekran 3-2-1 (Emoji ile aynı görünüm; sayı sayaç tıkıyla güncellenir, main.ts). */
export function meslekCountdown(n        , taze = true)         {
  return `<div class="countdown" role="status" aria-live="assertive"><div class="cd-n${taze ? ' atis' : ''}" data-clock="ecount">${n}</div><p>Metin geliyor, hazır ol.</p></div>`;
}

export function meslekGameView(ui    , g            )         {
  return phaseView(ui, g) + sheets(ui, g);
}

/** "Gizli, sonda göster": tur sonucu atlanır; bilgi sıradaki oyuncunun ekranında ince şerit (sayı yok). */
function prevStrip(g            )         {
  const t = g.turns[g.turns.length - 1];
  if (t && t.index !== g.turnIndex - 1) return '';
  return t && scoresHidden(g.settings) ? doneStrip(`${gen(nm(g, t.actorId))} turu puanlandı`, 'puanlar oyun sonunda') : '';
}

/** Teleprompter gövdesi: okuma bandı, kayan metin (sayfalara bölünmüş; hareket azaltmada tek sayfa görünür), süre çubuğu. */
export function prompterBody(c                   )         {
  const sayfalar = meslekSayfalar(c.metin)
    .map((p) => `<span class="mp-pg">${esc(p)}</span>`)
    .join(' ');
  return `<div class="mp-view" data-act="meslekToggle" role="button" tabindex="0" aria-pressed="false" aria-label="Metni durdur ya da sürdür">
      <div class="mp-inner"><p class="mp-txt">${sayfalar}</p></div>
      <div class="mp-band" aria-hidden="true"></div>
      <div class="mp-pause" hidden>Duraklatıldı. Sürdürmek için dokun</div>
    </div>
    <div class="mp-bar" role="presentation"><i></i></div>`;
}

function phaseView(ui    , g            )         {
  const help = HELP[g.phase];
  const total = meslekTotalTurns(g);
  const head = `TUR ${Math.min(g.turnIndex + 1, total)} / ${total}`;
  switch (g.phase) {
    case 'turnIntro': {
      const actor = meslekActorId(g);
      return screen({
        kind: 'MASA',
        title: head,
        back: 'pause',
        help,
        body: `${prevStrip(g)}<div class="turn-hero">${avatar(nm(g, actor), colorOf(g, actor), 'xl')}
            <div class="big-name">Sıra ${esc(loc(nm(g, actor)))}</div>
            <p class="muted">Telefonu ona ver</p>
            <div class="hero-chips"><span class="chip kyo">${MESLEK_NAME}</span></div></div>`,
        footer: primary('Kartı aç', 'meslek', 'data-a="openCard"'),
      });
    }
    case 'card': {
      const t = g.current ;
      const c = card(t.cardId);
      const sn = Math.max(1, Math.round(meslekSureMs(c.metin, g.settings.hiz) / 1000));
      return screen({
        kind: 'MASA',
        title: `${nm(g, t.actorId)} · ${head}`,
        back: 'pause',
        help,
        cls: 'ms-screen',
        body: `<div class="ms-card"><span class="chip ms-chip">MESLEK</span>
            <h2 class="ms-meslek">${esc(c.meslek)}</h2>
            <p class="ms-baslik">${esc(c.baslik)}</p>
            <div class="ms-ton"><span class="ms-lbl">Nasıl okunur:</span><p>${esc(c.ton)}</p></div></div>`,
        footer: `${primary('Başla', 'meslekStart')}<p class="hint center">Metin yaklaşık ${sn} saniye sürer</p>`,
      });
    }
    case 'play': {
      const t = g.current ;
      const c = card(t.cardId);
      return screen({
        kind: 'MASA',
        title: upper(nm(g, t.actorId)),
        right: head,
        cls: 'stage is-dark mp-screen',
        back: 'pause',
        help,
        body: prompterBody(c),
        footer: primary('Bitti', 'meslekBitti'),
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
      // "Gizli, sonda göster"de bu evre atlanır (meslekSkipResult); yalnız eski kayıtta kalmış oyun buraya düşer.
      const t = g.turns[g.turns.length - 1];
      const done = g.turnIndex >= total;
      const shown = !scoresHidden(g.settings);
      const rows = meslekStandings(g);
      const c = card(t.cardId);
      return screen({
        kind: 'MASA',
        title: `${upper(gen(nm(g, t.actorId)))} TURU`,
        help,
        cls: 'tek res-screen',
        body: shown
          ? `<div class="score-hero"><div class="lbl">TUR PUANI</div><div class="big">${fmt1(meslekTurnScore(t))}<small class="of">/ 10</small></div>
            <p class="muted">${t.votes.length} oyuncunun ortalaması · ${esc(c.meslek)}</p></div>
          ${scoreBars('Skor', rows.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: upper(nm(g, r.playerId).charAt(0) || '?'), value: r.total, shown: fmt1(r.total) })))}`
          : `<div class="score-hero"><div class="lbl">PUANLAR GİZLİ</div><p class="muted">${esc(gen(nm(g, t.actorId)))} turu puanlandı. Skorlar oyun sonunda açılır.</p></div>`,
        footer: primary(done ? 'Sonuçlar' : `Sıradaki: ${nm(g, meslekActorId(g))}`, 'meslek', 'data-a="nextTurn"'),
      });
    }
    case 'final':
      return finalView(g, help);
    default:
      return screen({ kind: 'MASA', body: `<p>Bilinmeyen durum: ${esc((g              ).phase)}</p>`, footer: primary('Ana menü', 'home') });
  }
}

function finalView(g            , help        )         {
  const rows = meslekStandings(g);
  const winners = rows.filter((r) => r.rank === 1);
  const table = rows
    .map(
      (r) => `<tr class="${r.rank === 1 && r.total > 0 ? 'hl' : ''}"><td class="rank">${r.rank}</td><td><span class="tname">${avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'xs')}${esc(nm(g, r.playerId))}</span></td>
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
  const log = g.turns
    .map((t, n) => `<li><span class="rl-n">${n + 1}. tur</span><span class="rl-who">${avatar(nm(g, t.actorId), colorOf(g, t.actorId), 'xs')}<b>${esc(nm(g, t.actorId))}</b></span>
      <span class="rl-what">${esc(card(t.cardId).meslek)}</span><b class="rl-sc">${fmt1(meslekTurnScore(t))}</b></li>`)
    .join('');
  return screen({
    kind: 'MASA',
    title: 'Sonuç',
    help,
    cls: 'is-dark final',
    body: `${hero}
      <div class="card flush"><p class="tcap">Toplam, tur puanlarının (her biri 10 üzerinden) toplamıdır.${sameTurns ? '' : ' Oyuncular eşit sayıda tur oynamadı.'}</p>
        <table class="table"><tr><th>#</th><th>Oyuncu</th><th class="num">Toplam</th><th class="num">Tur</th><th class="num">En iyi</th></tr>${table}</table></div>
      ${log ? `<div class="card round-log"><h3>Tur tur</h3><ol>${log}</ol></div>` : ''}`,
    footer: `${primary('Yeniden oyna', 'replayMeslek')}${secondary('Ana menü', 'quitToMenu')}`,
  });
}

function sheets(ui    , g            )         {
  if (!ui.sheet) return '';
  const wrap = (inner        ) => `<div class="overlay" data-act="closeSheet"><div class="sheet" data-stop>${inner}</div></div>`;
  switch (ui.sheet) {
    case 'pause':
      return wrap(`<h2>${g.phase === 'play' ? 'Duraklatıldı' : 'Menü'}</h2>
        ${g.phase === 'play' ? '<p class="hint center">Metin durdu.</p>' : ''}
        ${primary('Devam et', 'closeSheet')}
        <div class="card"><b>Kural</b><p class="hint">${HELP[g.phase] ?? ''}</p></div>
        ${boundsBlock()}
        <button class="btn danger" data-act="sheet" data-v="confirmEnd">Oyunu bitir</button>
        <button class="btn ghost" data-act="sheet" data-v="confirmQuit">Ana menüye dön (oyun kayıtlı kalır)</button>`);
    case 'confirmEnd':
      return wrap(`<h2>Oyunu bitir?</h2><p>Kalan turlar oynanmaz, yarım kalan tur sayılmaz; sonuç ekranı açılır.</p>
        <button class="btn danger" data-act="meslek" data-a="endGame">Evet, bitir</button>${secondary('Vazgeç', 'closeSheet')}`);
    case 'confirmQuit':
      return wrap(`<h2>Ana menüye dön?</h2><p>Oyun kayıtlı kalır; menüden devam edebilirsin.</p>
        ${primary('Ana menü', 'quitToMenu')}${secondary('Vazgeç', 'closeSheet')}`);
    default:
      return '';
  }
}
