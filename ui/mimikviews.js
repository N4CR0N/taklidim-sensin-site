// Ses Bende Mimik Sende ekranları: kurulum, sıra, mimikçi adımı, sesçi kartı, teleprompter, hızlı puanlama, tur sonucu, final.
// Yalnız tek telefon. Teleprompter, 3-2-1 sayımı ve kayma denetleyicisi Meslek Gibi Oku'dan ortaktır (meslekviews.ts, meslekctl.ts).
                                                               
                                     
import { acc, avatar, boundsBlock, boundsLine, dat, doneStrip, esc, finalHero, fmt1, PERSON_COLORS, primary, qvHead, qvProgress, quickVoteRows, scoreBars, scoresField, scoresHidden, screen, secondary, seg, upper } from './common.js?v=2a054773';
import { MIMIK_BY_ID } from '../data/mimik.js?v=2a054773';
import { MIMIK_HIZLAR, MIMIK_HIZ_ETIKET, MIMIK_MAX_PLAYERS, MIMIK_MIN_PLAYERS, MIMIK_ROUNDS_MAX, mimikBestPair, mimikMutual, mimikPairOf, mimikPlayer, mimikPlayerScore, mimikStandings, mimikSureMs, mimikTotalTurns, mimikTurnScore } from '../engine/mimik.js?v=2a054773';
import { prompterBody } from './meslekviews.js?v=2a054773';

export { meslekCountdown as mimikCountdown } from './meslekviews.js?v=2a054773';

export const MIMIK_NAME = 'Ses Bende Mimik Sende';
export const MIMIK_NOTE = 'İki kişi eşleşir: biri telefondaki metni yüksek sesle okur, öbürü görmeden dudak oynatıp canlandırır. İzleyenler puanlar; iki kişiyseniz birbirinizi puanlarsınız';

const HELP                         = {
  turnIntro: 'Her turda iki oyuncu eşleşir: biri mimikçi, sıradaki oyuncu sesçi. Diğer herkes izleyici ve puanlayıcıdır.',
  mimic: 'Mimikçi karakteri ve ipucunu okur, sonra telefonu sesçiye verir. Metni görmez; sesçiyi dinleyip dudak oynatır ve canlandırır.',
  card: 'Sesçi telefonu alır, kartta karakter ve durum yazar. “Başla”: 3’ten geri sayılır, metin kayar. Metni o karakterin sesiyle yüksek sesle oku.',
  play: 'Okuma çizgisine gelen satırı oku. Ekrana dokunursan metin durur, tekrar dokunursan sürer. Erken bitirirsen “Bitti”ye bas; metin bitince puana kendiliğinden geçilir.',
  vote: 'İkilinin uyumuna ve komikliğine 1-10 puan ver. Herkes kendi satırında seçer, hepsi dolunca “Puanla”. Puan iki oyuncuya da yazılır.',
  turnResult: 'İkili puanı herkesin verdiği puanın ortalamasıdır; mimikçiye de sesçiye de aynen eklenir.',
  final: 'En çok toplam puanı olan kazanır; eşitlikte tek turdaki en yüksek puan bakılır, yine eşitse ortak sıra.',
};

/** İki kişilik oyunda izleyici yok; bu evrelerin yardımı değişir. */
const HELP_IKI                         = {
  turnIntro: 'Her turda biriniz mimikçi, öbürünüz sesçi olur; sonraki turda yer değişirsiniz. Sahne bitince birbirinizi puanlarsınız.',
  vote: 'Herkes öbürünün sahnesine 1-10 puan verir; kimse kendini puanlamaz. İki satır da dolunca “Puanla”.',
  turnResult: 'Tur puanın, öbür oyuncunun sana verdiği puandır.',
};
const iki = (g           )          => g.players.length === 2;
const helpOf = (g           )         => (iki(g) ? HELP_IKI[g.phase] : undefined) ?? HELP[g.phase] ?? '';

const nm = (g           , id        )         => mimikPlayer(g, id).name;
const colorOf = (g           , id        )         => PERSON_COLORS[Math.max(0, g.players.findIndex((p) => p.id === id)) % PERSON_COLORS.length];
/** Kayıtta bulunmayan kimlik çökmesin. */
const card = (id                    )            => MIMIK_BY_ID[id ?? ''] ?? { id: '?', karakter: 'Bilinmeyen kart', durum: '', ipucu: '', metin: '' };

export function mimikSetupView(ui    )         {
  const m = ui.mimik;
  const names = m.names
    .map(
      (name, i) => `<div class="pl"><input data-in="mmname" data-i="${i}" value="${esc(name)}" placeholder="${i + 1}. oyuncu" maxlength="16" autocomplete="off" enterkeyhint="next">
        ${m.names.length > MIMIK_MIN_PLAYERS ? `<button class="x" data-act="delMimikName" data-i="${i}" aria-label="Sil">×</button>` : ''}</div>`,
    )
    .join('');
  const players = m.names.filter((n) => n.trim()).length;
  const turns = players * m.settings.rounds;
  return screen({
    kind: 'KURULUM',
    title: MIMIK_NAME,
    back: 'go" data-v="format',
    help: `${HELP.turnIntro} İki kişiyseniz birbirinizi puanlarsınız.`,
    body: `<div class="card acil-tip"><b>Nasıl?</b><p class="hint">${MIMIK_NOTE}.</p></div>
      <div class="field"><label>Oyuncular (en az ${MIMIK_MIN_PLAYERS})</label>${names}
        ${m.names.length < MIMIK_MAX_PLAYERS ? `<button class="add" data-act="addMimikName">+ Oyuncu ekle</button>` : ''}</div>
      <div class="field"><label>Okuma hızı</label>${seg('hiz', MIMIK_HIZLAR.map((h) => [h, MIMIK_HIZ_ETIKET[h]]                    ), m.settings.hiz, 'mmset')}
        <p class="hint">Metin bu hızda kendiliğinden kayar; yavaş okuyanlar için Yavaş’ı seç.</p></div>
      <div class="field"><label>Oyuncu başına tur</label>${seg('rounds', Array.from({ length: MIMIK_ROUNDS_MAX }, (_, i) => [String(i + 1), String(i + 1)]                    ), String(m.settings.rounds), 'mmset')}</div>
      ${scoresField(m.settings.scores, 'mmset')}
      <div class="card summary"><h3>Özet</h3>
        <div class="sum-big"><b>${turns}</b> tur <span>· ${players} oyuncu × ${m.settings.rounds}</span></div>
        <p class="hint">Her turda herkes bir kez mimikçi olur. İkili dışındaki herkes 1-10 puanlar; iki kişiyseniz birbirinizi puanlarsınız.</p></div>
      ${boundsLine()}`,
    footer: primary('Oyunu başlat', 'startMimik'),
  });
}

export function mimikGameView(ui    , g           )         {
  return phaseView(ui, g) + sheets(ui, g);
}

/** "Gizli, sonda göster": tur sonucu atlanır; bilgi sıradaki ekranda ince şerit (sayı yok). */
function prevStrip(g           )         {
  const t = g.turns[g.turns.length - 1];
  if (t && t.index !== g.turnIndex - 1) return '';
  return t && scoresHidden(g.settings) ? doneStrip(`${nm(g, t.mimicId)} ve ${nm(g, t.voiceId)} turu puanlandı`, 'puanlar oyun sonunda') : '';
}

function phaseView(ui    , g           )         {
  const help = helpOf(g);
  const total = mimikTotalTurns(g);
  const head = `TUR ${Math.min(g.turnIndex + 1, total)} / ${total}`;
  switch (g.phase) {
    case 'turnIntro': {
      const { mimicId, voiceId } = mimikPairOf(g);
      return screen({
        kind: 'MASA',
        title: head,
        back: 'pause',
        help,
        body: `${prevStrip(g)}<div class="turn-hero"><div class="mm-pair">${avatar(nm(g, mimicId), colorOf(g, mimicId), 'xl')}${avatar(nm(g, voiceId), colorOf(g, voiceId), 'xl')}</div>
            <div class="big-name mm-names">${esc(nm(g, mimicId))} mimik, ${esc(nm(g, voiceId))} ses</div>
            <p class="muted">Telefonu mimikçiye ver</p>
            <div class="hero-chips"><span class="chip kyo">${MIMIK_NAME}</span></div></div>`,
        footer: primary('Kartı aç', 'mimik', 'data-a="openCard"'),
      });
    }
    case 'mimic': {
      const t = g.current ;
      const c = card(t.cardId);
      return screen({
        kind: 'MASA',
        title: `${nm(g, t.mimicId)} · ${head}`,
        back: 'pause',
        help,
        cls: 'ms-screen',
        body: `<div class="ms-card"><span class="chip ms-chip">MİMİKÇİ: ${esc(upper(nm(g, t.mimicId)))}</span>
            <p class="ms-baslik">Telefonu sesçiye vermeden önce oku. Sonra ${iki(g) ? 'sesçinin karşısına' : 'grubun önüne'} geç, telefona bakma.</p>
            <h2 class="ms-meslek">${esc(c.karakter)}</h2>
            <div class="ms-ton"><span class="ms-lbl">Nasıl canlandırılır:</span><p>${esc(c.ipucu)}</p></div></div>`,
        footer: primary(`Hazırım, telefon ${dat(nm(g, t.voiceId))} geçsin`, 'mimik', 'data-a="toVoice"'),
      });
    }
    case 'card': {
      const t = g.current ;
      const c = card(t.cardId);
      const sn = Math.max(1, Math.round(mimikSureMs(c.metin, g.settings.hiz) / 1000));
      return screen({
        kind: 'MASA',
        title: `${nm(g, t.voiceId)} · ${head}`,
        back: 'pause',
        help,
        cls: 'ms-screen',
        body: `<div class="ms-card"><span class="chip ms-chip">SESÇİ: ${esc(upper(nm(g, t.voiceId)))}</span>
            <p class="ms-baslik">Telefonu al. ${esc(nm(g, t.mimicId))} ekrana bakmasın.</p>
            <h2 class="ms-meslek">${esc(c.karakter)}</h2>
            <p class="ms-baslik">${esc(c.durum)}</p></div>`,
        footer: `${primary('Başla', 'mimikStart')}<p class="hint center">Metin yaklaşık ${sn} saniye sürer</p>`,
      });
    }
    case 'play': {
      const t = g.current ;
      const c = card(t.cardId);
      return screen({
        kind: 'MASA',
        title: upper(nm(g, t.voiceId)),
        right: head,
        cls: 'stage is-dark mp-screen',
        back: 'pause',
        help,
        body: prompterBody(c),
        kamera: `${c.karakter}: ${c.durum}`,
        footer: primary('Bitti', 'mimikBitti'),
      });
    }
    case 'vote': {
      const t = g.current ;
      const filled = t.voterIds.filter((_, i) => ui.qscores[i] != null).length;
      const done = t.voterIds.length > 0 && filled === t.voterIds.length;
      return screen({
        kind: 'MASA',
        title: `${upper(nm(g, t.mimicId))} + ${upper(nm(g, t.voiceId))}`,
        back: 'pause',
        cls: 'tek',
        help,
        body: `${qvHead(mimikMutual(t) ? 'Birbirinizi puanlayın' : `${nm(g, t.mimicId)} ve ${nm(g, t.voiceId)} ikilisi`)}
          ${quickVoteRows(t.voterIds.map((id) => ({ name: mimikMutual(t) ? `${nm(g, id)}, ${acc(nm(g, id === t.mimicId ? t.voiceId : t.mimicId))} puanlar` : nm(g, id), color: colorOf(g, id) })), ui.qscores)}`,
        footer: `<button class="btn primary" data-act="submitVotes" ${done ? '' : 'disabled'}>Puanla</button>${qvProgress(filled, t.voterIds.length)}`,
      });
    }
    case 'turnResult': {
      // "Gizli, sonda göster"de bu evre atlanır (mimikSkipResult); yalnız eski kayıtta kalmış oyun buraya düşer.
      const t = g.turns[g.turns.length - 1];
      const done = g.turnIndex >= total;
      const shown = !scoresHidden(g.settings);
      const rows = mimikStandings(g);
      const c = card(t.cardId);
      const next = done ? 'Sonuçlar' : `Sıradaki: ${nm(g, mimikPairOf(g).mimicId)} ve ${nm(g, mimikPairOf(g).voiceId)}`;
      return screen({
        kind: 'MASA',
        title: `${upper(nm(g, t.mimicId))} + ${upper(nm(g, t.voiceId))}`,
        help,
        cls: 'tek res-screen',
        body: shown
          ? `${mimikMutual(t) ? `${scoreBars('Bu turun puanları', [t.mimicId, t.voiceId].map((id) => ({ name: nm(g, id), color: colorOf(g, id), badge: upper(nm(g, id).charAt(0) || '?'), value: mimikPlayerScore(t, id), shown: fmt1(mimikPlayerScore(t, id)) })))}
            <p class="hint center">Herkesin puanını öbür oyuncu verdi · ${esc(c.karakter)}</p>` : `<div class="score-hero"><div class="lbl">İKİLİ PUANI</div><div class="big">${fmt1(mimikTurnScore(t))}<small class="of">/ 10</small></div>
            <p class="muted">${t.votes.length} oyuncunun ortalaması · iki oyuncuya da yazıldı · ${esc(c.karakter)}</p></div>`}
          ${scoreBars(mimikMutual(t) ? 'Toplam' : 'Skor', rows.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: upper(nm(g, r.playerId).charAt(0) || '?'), value: r.total, shown: fmt1(r.total) })))}`
          : `<div class="score-hero"><div class="lbl">PUANLAR GİZLİ</div><p class="muted">${esc(nm(g, t.mimicId))} ve ${esc(nm(g, t.voiceId))} turu puanlandı. Skorlar oyun sonunda açılır.</p></div>`,
        footer: primary(next, 'mimik', 'data-a="nextTurn"'),
      });
    }
    case 'final':
      return finalView(g, help);
    default:
      return screen({ kind: 'MASA', body: `<p>Bilinmeyen durum: ${esc((g             ).phase)}</p>`, footer: primary('Ana menü', 'home') });
  }
}

function finalView(g           , help        )         {
  const rows = mimikStandings(g);
  const winners = rows.filter((r) => r.rank === 1);
  const table = rows
    .map(
      (r) => `<tr class="${r.rank === 1 && r.total > 0 ? 'hl' : ''}"><td class="rank">${r.rank}</td><td><span class="tname">${avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'xs')}${esc(nm(g, r.playerId))}</span></td>
        <td class="num">${fmt1(r.total)}</td><td class="num">${r.turns}</td><td class="num">${fmt1(r.best)}</td></tr>`,
    )
    .join('');
  const sameTurns = new Set(rows.map((r) => r.turns)).size === 1;
  const best = mimikBestPair(g);
  const hero = finalHero({
    winners: winners.map((w) => nm(g, w.playerId)),
    rows: rows.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'sm'), value: r.total, shown: fmt1(r.total), rank: r.rank })),
    titles: best ? [`En iyi ikili: ${esc(nm(g, best.mimicId))} ve ${esc(nm(g, best.voiceId))} (${fmt1(mimikTurnScore(best))})`] : [],
    note: g.endedEarly ? 'Oyun erken bitirildi; turlar eksik olabilir.' : undefined,
  });
  const log = g.turns
    .map((t, n) => `<li><span class="rl-n">${n + 1}. tur</span><span class="rl-who">${avatar(nm(g, t.mimicId), colorOf(g, t.mimicId), 'xs')}<b>${esc(nm(g, t.mimicId))}</b> + <b>${esc(nm(g, t.voiceId))}</b></span>
      <span class="rl-what">${esc(card(t.cardId).karakter)}</span><b class="rl-sc">${mimikMutual(t) ? `${fmt1(mimikPlayerScore(t, t.mimicId))} · ${fmt1(mimikPlayerScore(t, t.voiceId))}` : fmt1(mimikTurnScore(t))}</b></li>`)
    .join('');
  return screen({
    kind: 'MASA',
    title: 'Sonuç',
    help,
    cls: 'is-dark final',
    body: `${hero}
      <div class="card flush"><p class="tcap">${iki(g) ? 'Toplam, öbür oyuncunun verdiği tur puanlarının' : 'Toplam, oyuncunun ikilisiyle aldığı tur puanlarının'} (her biri 10 üzerinden) toplamıdır.${sameTurns ? '' : ' Oyuncular eşit sayıda tur oynamadı.'}</p>
        <table class="table"><tr><th>#</th><th>Oyuncu</th><th class="num">Toplam</th><th class="num">Tur</th><th class="num">En iyi</th></tr>${table}</table></div>
      ${log ? `<div class="card round-log"><h3>Tur tur</h3><ol>${log}</ol></div>` : ''}`,
    footer: `${primary('Yeniden oyna', 'replayMimik')}${secondary('Ana menü', 'quitToMenu')}`,
  });
}

function sheets(ui    , g           )         {
  if (!ui.sheet) return '';
  const wrap = (inner        ) => `<div class="overlay" data-act="closeSheet"><div class="sheet" data-stop>${inner}</div></div>`;
  switch (ui.sheet) {
    case 'pause':
      return wrap(`<h2>${g.phase === 'play' ? 'Duraklatıldı' : 'Menü'}</h2>
        ${g.phase === 'play' ? '<p class="hint center">Metin durdu.</p>' : ''}
        ${primary('Devam et', 'closeSheet')}
        <div class="card"><b>Kural</b><p class="hint">${helpOf(g)}</p></div>
        ${boundsBlock()}
        <button class="btn danger" data-act="sheet" data-v="confirmEnd">Oyunu bitir</button>
        <button class="btn ghost" data-act="sheet" data-v="confirmQuit">Ana menüye dön (oyun kayıtlı kalır)</button>`);
    case 'confirmEnd':
      return wrap(`<h2>Oyunu bitir?</h2><p>Kalan turlar oynanmaz, yarım kalan tur sayılmaz; sonuç ekranı açılır.</p>
        <button class="btn danger" data-act="mimik" data-a="endGame">Evet, bitir</button>${secondary('Vazgeç', 'closeSheet')}`);
    case 'confirmQuit':
      return wrap(`<h2>Ana menüye dön?</h2><p>Oyun kayıtlı kalır; menüden devam edebilirsin.</p>
        ${primary('Ana menü', 'quitToMenu')}${secondary('Vazgeç', 'closeSheet')}`);
    default:
      return '';
  }
}
