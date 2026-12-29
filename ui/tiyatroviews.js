// Tiyatro ekranları: kurulum, sahne tanıtımı, okuma, hızlı puanlama, sahne sonucu, final. Yalnız tek telefon.
// Sahne metinleri ve kullanıcı adları her yerde esc ile basılır.
                                                                    
                                     
import { avatar, boundsBlock, boundsLine, doneStrip, esc, finalHero, fmt1, gen, PERSON_COLORS, primary, qvHead, qvProgress, quickVoteRows, scoreBars, scoresField, scoresHidden, screen, secondary, seg, upper } from './common.js?v=ada3a6b2';
import { TIYATRO_BY_ID } from '../data/tiyatro.js?v=ada3a6b2';
import { TIYATRO_MAX_PLAYERS, TIYATRO_MIN_PLAYERS, TIYATRO_SCENES_MAX, tiyatroEligible, tiyatroPlayer, tiyatroSahneSayisi, tiyatroSceneScore, tiyatroStandings, tiyatroTotalScenes, tiyatroAudience, tiyatroVoters } from '../engine/tiyatro.js?v=ada3a6b2';

export const TIYATRO_NAME = 'Tiyatro';
export const TIYATRO_NOTE = 'Klasik oyunlardan kısa komik sahneler; rolünü oku, abart, alkışı topla';

const HELP                         = {
  intro: 'Roller dağıtıldı. Herkes kendi rolünü bilsin, hazır olunca “Perde”ye bas.',
  read: 'Dörtlüğü okuyan rolün oyuncusu telefonu alır, abartarak canlandırır. Hazır olunca “Sonraki dörtlük”.',
  vote: 'Sahnede rolü olmayanlar, rolü oynayan oyuncuyu 1-10 puanlar. İzleyen yoksa sahnedekiler birbirini puanlar (kimse kendine puan vermez). Herkes kendi satırında seçer, hepsi dolunca devam edilir.',
  sceneResult: 'Sahne puanı, o oyuncuya verilen puanların ortalamasıdır.',
  final: 'Sıralama ortalama puana göredir (toplam değil), çünkü herkes eşit sayıda puanlanan sahne oynamayabilir.',
};

const colorOf = (g             , id        )         => PERSON_COLORS[Math.max(0, g.players.findIndex((p) => p.id === id)) % PERSON_COLORS.length];
const nm = (g             , id        )         => tiyatroPlayer(g, id).name;
/** Kayıtta bulunmayan sahne kimliği çökmesin. */
const sahne = (id                    )               => TIYATRO_BY_ID[id ?? ''] ?? { id: '?', baslik: 'Bilinmeyen sahne', alt: '', eser: '', yazar: '', olum: 0, durum: '', roller: [], ipucu: '', dortlukler: [] };

/** Küçük gri kaynak satırı. */
const kaynak = (s              )         => `<p class="tt-src">${esc(s.eser)}, ${esc(s.yazar)}${s.gelenek ? '' : ' (kamu malı)'} · Taklidim Sensin uyarlaması</p>`;

const oyuncuSayisi = (ui    )         => ui.tiyatro.names.filter((n) => n.trim()).length;

/** Sahne sayısı alanı: oynanacak sayı seçili görünür, uygun sahneden çoğu seçilemez. */
export function tiyatroSahneAlani(ui    )         {
  const players = oyuncuSayisi(ui);
  const yeter = players >= TIYATRO_MIN_PLAYERS;
  const uygun = tiyatroEligible(players).length;
  const secenekler = Array.from({ length: TIYATRO_SCENES_MAX }, (_, i) => [String(i + 1), String(i + 1)]                    );
  return `<div class="field" data-ty="sahne"><label>Sahne sayısı</label>${seg('scenes', secenekler, String(tiyatroSahneSayisi(players, ui.tiyatro.settings.scenes)), 'tyset', (v) => yeter && Number(v) > uygun)}
        <p class="hint">Sahneler tekrar etmez. ${yeter ? `${players} oyuncuya uygun ${uygun} sahne var.` : 'Oyuncu adlarını yazınca uygun sahne sayısı görünür.'}</p></div>`;
}

export function tiyatroOzeti(ui    )         {
  const players = oyuncuSayisi(ui);
  return `<div class="card summary" data-ty="ozet"><h3>Özet</h3>
        <div class="sum-big"><b>${tiyatroSahneSayisi(players, ui.tiyatro.settings.scenes)}</b> sahne <span>· ${players} oyuncu</span></div>
        <p class="hint">Roller dönüşümlü dağıtılır. Sahnede rolü olmayanlar oyuncuları 1-10 puanlar; izleyen yoksa sahnedekiler birbirini puanlar (kendine puan yok).</p></div>`;
}

/** Ad yazılırken yalnız sahne alanı ve özet yenilenir (yeniden çizim yok, odak bozulmasın). */
export function tiyatroSayilariniGuncelle(root             , ui    )       {
  for (const [ad, html] of [['sahne', tiyatroSahneAlani(ui)], ['ozet', tiyatroOzeti(ui)]]) {
    const e = root.querySelector(`[data-ty="${ad}"]`);
    if (e) e.outerHTML = html;
  }
}

export function tiyatroSetupView(ui    )         {
  const m = ui.tiyatro;
  const names = m.names
    .map(
      (name, i) => `<div class="pl"><input data-in="tyname" data-i="${i}" value="${esc(name)}" placeholder="${i + 1}. oyuncu" maxlength="16" autocomplete="off" enterkeyhint="next">
        ${m.names.length > TIYATRO_MIN_PLAYERS ? `<button class="x" data-act="delTiyatroName" data-i="${i}" aria-label="Sil">×</button>` : ''}</div>`,
    )
    .join('');
  return screen({
    kind: 'KURULUM',
    title: TIYATRO_NAME,
    back: 'go" data-v="format',
    help: HELP.intro,
    body: `<div class="card acil-tip"><b>Nasıl?</b><p class="hint">${TIYATRO_NOTE}.</p></div>
      <div class="field"><label>Oyuncular</label>${names}
        ${m.names.length < TIYATRO_MAX_PLAYERS ? `<button class="add" data-act="addTiyatroName">+ Oyuncu ekle</button>` : ''}</div>
      ${tiyatroSahneAlani(ui)}
      ${scoresField(m.settings.scores, 'tyset')}
      ${tiyatroOzeti(ui)}
      ${boundsLine()}`,
    footer: primary('Oyunu başlat', 'startTiyatro'),
  });
}

export function tiyatroGameView(ui    , g             )         {
  return phaseView(ui, g) + sheets(ui, g);
}

/** "Gizli, sonda göster": sahne sonucu atlanır; bilgi sıradaki sahnenin tanıtımında ince şerit (sayı yok). */
function prevStrip(g             )         {
  const r = g.results[g.results.length - 1];
  if (!r || r.applause || !scoresHidden(g.settings)) return ''; // applause: yalnız eski kayıt
  return doneStrip(`${sahne(r.sceneId).baslik} sahnesi puanlandı`, 'puanlar oyun sonunda');
}

function phaseView(ui    , g             )         {
  const total = tiyatroTotalScenes(g);
  const head = `SAHNE ${Math.min(g.sceneIndex + 1, total)} / ${total}`;
  const help = HELP[g.phase];
  switch (g.phase) {
    case 'intro': {
      const s = sahne(g.sceneIds[g.sceneIndex]);
      const cast = g.casts[g.sceneIndex] ?? [];
      return screen({
        kind: 'MASA',
        title: head,
        back: 'pause',
        help,
        cls: 'tt-screen',
        body: `${prevStrip(g)}<div class="tt-intro"><span class="chip kyo">${TIYATRO_NAME}</span>
          <h2 class="tt-title">${esc(s.baslik)}</h2><p class="tt-author">${esc(s.alt)} · ${esc(s.yazar)}</p>
          <p class="tt-durum">${esc(s.durum)}</p>
          <ul class="tt-cast">${s.roller.map((r, i) => `<li><span class="tt-role">${esc(r)}</span><span class="tt-who">${avatar(nm(g, cast[i]), colorOf(g, cast[i]), 'xs')}${esc(nm(g, cast[i]))}</span></li>`).join('')}</ul>
          <p class="tt-tip"><b>İpucu</b> ${esc(s.ipucu)}</p>${kaynak(s)}</div>`,
        footer: primary('Perde', 'tiyatro', 'data-a="curtain"'),
      });
    }
    case 'read': {
      const s = sahne(g.sceneIds[g.sceneIndex]);
      const cast = g.casts[g.sceneIndex] ?? [];
      const q = s.dortlukler[g.quatrain];
      const last = g.quatrain >= s.dortlukler.length - 1;
      const who = q ? cast[q.rol] : undefined;
      return screen({
        kind: 'MASA',
        title: s.baslik,
        right: `${g.quatrain + 1} / ${s.dortlukler.length}`,
        back: 'pause',
        help,
        cls: 'tt-screen tt-read',
        kamera: q ? `${s.roller[q.rol] ?? ''}: ${q.satirlar[0] ?? ''}` : s.baslik,
        body: `<div class="tt-speaker">${who ? avatar(nm(g, who), colorOf(g, who), 'xl') : ''}<div><div class="tt-rolename">${esc(upper(q ? s.roller[q.rol] : ''))}</div>
            <div class="tt-actor">${esc(who ? nm(g, who) : '')}</div></div></div>
          <div class="tt-verse">${(q?.satirlar ?? []).map((l) => `<p>${esc(l)}</p>`).join('')}</div>
          <div class="tt-dots" role="img" aria-label="Dörtlük ${g.quatrain + 1} / ${s.dortlukler.length}">${s.dortlukler.map((_, i) => `<i class="${i === g.quatrain ? 'on' : i < g.quatrain ? 'done' : ''}"></i>`).join('')}</div>
          ${kaynak(s)}`,
        footer: `${last ? primary('Sahneyi bitir', 'tiyatro', 'data-a="finishScene"') : primary('Sonraki dörtlük', 'tiyatro', 'data-a="nextQ"')}
          ${g.quatrain > 0 ? secondary('Önceki', 'tiyatro', 'data-a="prevQ"') : ''}`,
      });
    }
    case 'vote': {
      const s = sahne(g.sceneIds[g.sceneIndex]);
      const cast = g.casts[g.sceneIndex] ?? [];
      const actor = cast[g.voteStep];
      const voters = tiyatroVoters(g, g.sceneIndex, actor);
      const peer = tiyatroAudience(g, g.sceneIndex).length === 0;
      const who = voters.map((id) => nm(g, id)).join(', ');
      const filled = voters.filter((_, i) => ui.qscores[i] != null).length;
      const done = voters.length > 0 && filled === voters.length;
      const lastStep = g.voteStep >= cast.length - 1;
      return screen({
        kind: 'MASA',
        title: `${upper(gen(nm(g, actor)))} PUANI`,
        right: `${g.voteStep + 1} / ${cast.length}`,
        back: 'pause',
        cls: 'tek',
        help,
        body: `${qvHead(`${nm(g, actor)} · ${s.roller[g.voteStep] ?? ''}`)}
          ${peer ? `<p class="hint center tt-peer">Puanlayan: <b>${esc(who)}</b> · Puanlanan: <b>${esc(nm(g, actor))}</b></p>` : ''}
          ${quickVoteRows(voters.map((id) => ({ name: nm(g, id), color: colorOf(g, id) })), ui.qscores)}`,
        footer: `<button class="btn primary" data-act="submitVotes" ${done ? '' : 'disabled'}>${lastStep ? 'Puanla' : 'Sonraki oyuncu'}</button>${qvProgress(filled, voters.length)}`,
      });
    }
    case 'sceneResult': {
      // "Gizli, sonda göster"de bu evre atlanır (tiyatroSkip); yalnız eski kayıtta kalmış oyun buraya düşer.
      const r = g.results[g.results.length - 1];
      const s = sahne(r?.sceneId);
      const done = g.sceneIndex >= total;
      const shown = !scoresHidden(g.settings);
      const rows = r.cast.map((id, i) => ({ id, role: s.roller[i] ?? '', sc: tiyatroSceneScore(r, id) ?? 0 }));
      const legacy = r.applause; // eski kayıt: izleyicisiz sahne puansız bitmişti
      return screen({
        kind: 'MASA',
        title: `${upper(s.baslik)}`,
        help,
        cls: 'tek res-screen',
        body: legacy
          ? `<div class="score-hero"><div class="lbl">SAHNE BİTTİ</div><p class="muted">Bu sahne eski sürümde puansız alkışla bitmişti.</p></div>`
          : shown
          ? `<div class="score-hero"><div class="lbl">SAHNE PUANLARI</div><p class="muted">${r.voterIds.length} oyuncunun ortalaması</p></div>
            ${scoreBars('Sahne', rows.map((x) => ({ name: `${nm(g, x.id)} · ${x.role}`, color: colorOf(g, x.id), badge: upper(nm(g, x.id).charAt(0) || '?'), value: x.sc, shown: fmt1(x.sc) })))}`
          : `<div class="score-hero"><div class="lbl">PUANLAR GİZLİ</div><p class="muted">${esc(s.baslik)} sahnesi puanlandı. Skorlar oyun sonunda açılır.</p></div>`,
        footer: primary(done ? 'Sonuçlar' : 'Sıradaki sahne', 'tiyatro', 'data-a="nextScene"'),
      });
    }
    case 'final':
      return finalView(g, help);
    default:
      return screen({ kind: 'MASA', body: `<p>Bilinmeyen durum: ${esc((g               ).phase)}</p>`, footer: primary('Ana menü', 'home') });
  }
}

function finalView(g             , help        )         {
  const rows = tiyatroStandings(g);
  const scoredRows = rows.filter((r) => r.scored > 0);
  const winners = scoredRows.filter((r) => r.rank === 1);
  const table = rows
    .map(
      (r) => `<tr class="${r.rank === 1 && r.scored > 0 ? 'hl' : ''}"><td class="rank">${r.scored > 0 ? r.rank : '–'}</td><td><span class="tname">${avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'xs')}${esc(nm(g, r.playerId))}</span></td>
        <td class="num">${r.scored > 0 ? fmt1(r.avg) : '–'}</td><td class="num">${r.scored}/${r.played}</td><td class="num">${r.scored > 0 ? fmt1(r.best) : '–'}</td></tr>`,
    )
    .join('');
  const best = scoredRows.reduce                              ((a, r) => (!a || r.best > a.best ? r : a), null);
  const hero = finalHero({
    winners: winners.map((w) => nm(g, w.playerId)),
    rows: rows.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'sm'), value: r.avg, shown: r.scored > 0 ? fmt1(r.avg) : '–', rank: r.rank })),
    titles: best ? [`En iyi sahne: ${esc(nm(g, best.playerId))}`] : [],
    note: g.endedEarly ? 'Oyun erken bitirildi; sahneler eksik olabilir. Sıralama ortalama puana göredir.' : 'Sıralama ortalama puana göredir, toplama değil; herkes eşit sayıda puanlanan sahne oynamayabilir.',
  });
  const log = g.results
    .map((r, n) => {
      const s = sahne(r.sceneId);
      const what = r.applause ? 'Puansız (eski kayıt)' : r.cast.map((id) => `${esc(nm(g, id))} ${fmt1(tiyatroSceneScore(r, id) ?? 0)}`).join(' · ');
      return `<li><span class="rl-n">${n + 1}. sahne</span><span class="rl-what"><b>${esc(s.baslik)}</b> · ${what}</span></li>`;
    })
    .join('');
  return screen({
    kind: 'MASA',
    title: 'Sonuç',
    help,
    cls: 'is-dark final',
    body: `${hero}
      <div class="card flush"><p class="tcap">Ortalama, oyuncunun puanlanan sahnelerinin puanlarının ortalamasıdır (10 üzerinden). “Sahne” sütunu puanlanan/oynanan sahne sayısıdır.</p>
        <table class="table"><tr><th>#</th><th>Oyuncu</th><th class="num">Ort.</th><th class="num">Sahne</th><th class="num">En iyi</th></tr>${table}</table></div>
      ${log ? `<div class="card round-log"><h3>Sahne sahne</h3><ol class="tt-log">${log}</ol></div>` : ''}`,
    footer: `${primary('Yeniden oyna', 'replayTiyatro')}${secondary('Ana menü', 'quitToMenu')}`,
  });
}

function sheets(ui    , g             )         {
  if (!ui.sheet) return '';
  const wrap = (inner        ) => `<div class="overlay" data-act="closeSheet"><div class="sheet" data-stop>${inner}</div></div>`;
  switch (ui.sheet) {
    case 'pause':
      return wrap(`<h2>Menü</h2>
        ${primary('Devam et', 'closeSheet')}
        <div class="card"><b>Kural</b><p class="hint">${HELP[g.phase] ?? ''}</p></div>
        ${boundsBlock()}
        <button class="btn danger" data-act="sheet" data-v="confirmEnd">Oyunu bitir</button>
        <button class="btn ghost" data-act="sheet" data-v="confirmQuit">Ana menüye dön (oyun kayıtlı kalır)</button>`);
    case 'confirmEnd':
      return wrap(`<h2>Oyunu bitir?</h2><p>Kalan sahneler oynanmaz, yarım kalan sahne sayılmaz; sonuç ekranı açılır.</p>
        <button class="btn danger" data-act="tiyatro" data-a="endGame">Evet, bitir</button>${secondary('Vazgeç', 'closeSheet')}`);
    case 'confirmQuit':
      return wrap(`<h2>Ana menüye dön?</h2><p>Oyun kayıtlı kalır; menüden devam edebilirsin.</p>
        ${primary('Ana menü', 'quitToMenu')}${secondary('Vazgeç', 'closeSheet')}`);
    default:
      return '';
  }
}
