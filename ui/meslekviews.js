// Meslek Gibi Oku ekranları: kurulum, sıra, meslek kartı, teleprompter, hızlı puanlama, tur sonucu, final. Yalnız tek telefon.
                                                                 
                                     
import { avatar, boundsBlock, boundsLine, doneStrip, esc, finalHero, fmt1, gen, loc, PERSON_COLORS, primary, qvHead, qvProgress, quickVoteRows, scoreBars, scoresField, scoresHidden, screen, secondary, seg, upper, wheel } from './common.js?v=4ab5863e';
import { MESLEK_BY_ID, MESLEK_GOREV_BY_ID } from '../data/meslek.js?v=4ab5863e';
import { MESLEK_USLUP_BY_ID, TERS_BY_ID } from '../data/uslup.js?v=4ab5863e';
import { carkSayi } from './carkstore.js?v=4ab5863e';
import { CARK_MIN, MESLEK_HIZLAR, MESLEK_HIZ_ETIKET, MESLEK_MAX_PLAYERS, MESLEK_MIN_PLAYERS, MESLEK_ROUNDS_MAX, MESLEK_SURELER, MESLEK_TURLER, MESLEK_TUR_ETIKET, meslekActorId, meslekDoga, meslekKelimeSayisi, meslekKendi, meslekOge, meslekTers, meslekSureSn, meslekPlayer, meslekSayfalar, meslekStandings, meslekSureMs, meslekTotalTurns, meslekTurnScore } from '../engine/meslek.js?v=4ab5863e';

export const MESLEK_NAME = 'Meslek Gibi Oku';
export const MESLEK_NOTE = 'Bir meslek kartı çıkar; metni o mesleğin tonuyla yüksek sesle oku, diğerleri puanlar';
export const MESLEK_DOGA_NOTE = 'Çarkı çevir, çıkan meslek ya da üslupla görevi hazır metin olmadan yap, diğerleri puanlar';
export const MESLEK_TERS_NOTE = 'Çarkı çevir, çıkan üslupla kartın cümlesini söyle; üslup cümleyle ters düşer, diğerleri puanlar';

const HELP                         = {
  turnIntro: 'Sıradaki oyuncu telefonu alır, kartı açar. Diğer herkes dinleyici ve puanlayıcıdır.',
  card: 'Kartta meslek ve nasıl okunacağı yazar. Hazırsan “Başla”: 3’ten geri sayılır, sonra metin kayar. Kayan metni o mesleğin tonuyla yüksek sesle oku.',
  play: 'Okuma çizgisine gelen satırı oku. Ekrana dokunursan metin durur, tekrar dokunursan sürer. Erken bitirirsen “Bitti”ye bas; metin bitince puana kendiliğinden geçilir.',
  vote: 'Oyuncuyu 1-10 puanla. Herkes kendi satırında seçer, hepsi dolunca “Puanla”. Tur puanı ortalamadır.',
  turnResult: 'Tur puanı herkesin verdiği puanın ortalamasıdır.',
  final: 'En çok toplam puanı olan kazanır; eşitlikte tek turdaki en yüksek puan bakılır, yine eşitse ortak sıra.',
};

/** Doğaçlama türünde farklı yazılan evre yardımları (öteki evreler Metni oku ile aynı). */
const DOGA_HELP                         = {
  wheel: 'Çarkı çevir. Çıkan meslek ya da üslup, bu turda taklit edeceğin olur; görev ve nasıl konuşulacağı aynı ekranda belirir. Hazırsan “Başla”: 3’ten geri sayılır, sonra süre işler. Hazır metin yok, görevi o meslek ya da üslupla doğaçla.',
  play: 'Süre dolana kadar görevi o meslek gibi konuşarak yap. Ekrana dokunursan süre durur, tekrar dokunursan sürer. Erken bitirirsen “Bitti”ye bas; süre dolunca puana kendiliğinden geçilir.',
};
/** Ters Üslup evre yardımları (sayaç yok, çark ekranından doğrudan puana geçilir). */
const TERS_HELP                         = {
  wheel: 'Çarkı çevir. Çıkan üslup, kartın cümlesini söyleme biçimin olur; cümle ve nasıl konuşulacağı aynı ekranda belirir. Cümleyi o üslupla yüksek sesle söyle, sonra “Puanla”ya bas.',
};
const helpOf = (g            )         => (meslekDoga(g.settings) ? DOGA_HELP[g.phase] : meslekTers(g.settings) ? TERS_HELP[g.phase] : undefined) ?? HELP[g.phase];

const nm = (g            , id        )         => meslekPlayer(g, id).name;
const colorOf = (g            , id        )         => PERSON_COLORS[Math.max(0, g.players.findIndex((p) => p.id === id)) % PERSON_COLORS.length];
/** Kayıtta bulunmayan kimlik çökmesin. */
const card = (id                    )             => MESLEK_BY_ID[id ?? ''] ?? { id: '?', meslek: 'Bilinmeyen kart', baslik: '', ton: '', metin: '' };

/** Doğaçlama havuz öğesi (meslek ya da üslup); kayıtta bulunmayan kimlik çökmesin. */
const oge = (id                    )                              => meslekOge(id) ?? { ad: 'Bilinmeyen kart', ton: '' };
/** Oyundaki havuz öğesi: katalog ya da oyunun özel rolü (Kendi çarkım); bilinmeyen kimlik çökmesin. */
const ogeG = (g            , id                    )                              => meslekOge(id, undefined, undefined, g.ozel) ?? { ad: 'Bilinmeyen kart', ton: '' };
/** Ters kart ve üslubu; bilinmeyen kimlik çökmesin. */
const tersOf = (id                    )                                                => {
  const k = TERS_BY_ID[id ?? ''];
  const u = MESLEK_USLUP_BY_ID[k?.uslup ?? ''];
  return { uslup: u?.ad ?? 'Bilinmeyen üslup', ton: u?.ton ?? '', cumle: k?.cumle ?? '' };
};
/** Uzun cümle kaydırmadan sığsın: 13-24 kelimede orta, 25 ve üstünde küçük yazı (360 x 740). */
export const cumleBoy = (c        )         => {
  const n = meslekKelimeSayisi(c);
  return n > 24 ? ' ms-c3' : n > 12 ? ' ms-c2' : '';
};
/** Tur satırı etiketi (sonuç ve final): Metni oku meslek, Doğaçlama meslek ya da üslup, Ters Üslup üslup adı. */
const turAd = (g            , id        )         => (meslekTers(g.settings) ? tersOf(id).uslup : meslekDoga(g.settings) ? ogeG(g, id).ad : card(id).meslek);

/** Kayıtta bulunmayan görev kimliği çökmesin. */
const gorevOf = (id                    )         => MESLEK_GOREV_BY_ID[id ?? '']?.gorev ?? '';

export function meslekSetupView(ui    )         {
  const m = ui.meslek;
  const doga = meslekDoga(m.settings);
  const ters = meslekTers(m.settings);
  const kendi = meslekKendi(m.settings);
  const cn = carkSayi(ui.cark);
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
    body: `<div class="card acil-tip"><b>Nasıl?</b><p class="hint">${ters ? MESLEK_TERS_NOTE : doga ? MESLEK_DOGA_NOTE : MESLEK_NOTE}.</p></div>
      <div class="field"><label>Oyun türü</label>${seg('tur', MESLEK_TURLER.map((x) => [x, MESLEK_TUR_ETIKET[x]]                    ), ters ? 'ters' : doga ? 'dogaclama' : 'oku', 'msset')}</div>
      <div class="field"><label>Oyuncular</label>${names}
        ${m.names.length < MESLEK_MAX_PLAYERS ? `<button class="add" data-act="addMeslekName">+ Oyuncu ekle</button>` : ''}</div>
      ${ters
        ? ''
        : doga
        ? `<div class="field"><label>Süre</label>${seg('sure', MESLEK_SURELER.map((s) => [String(s), `${s} sn`]                    ), String(meslekSureSn(m.settings)), 'msset')}
        <p class="hint">Her turda konuşma süresi; süre dolunca kendiliğinden puana geçilir.</p></div>
      <div class="field"><label>Çark</label>${seg('cark', [['hepsi', 'Hepsi'], ['kendi', 'Kendi çarkım']], kendi ? 'kendi' : 'hepsi', 'msset')}
        ${kendi ? `<div class="cark-ozet"><span class="cark-n${cn < CARK_MIN ? ' az' : ''}">${cn} rol seçili</span><button class="btn ghost" data-act="go" data-v="carkEdit">Çarkı düzenle</button></div>
        <p class="hint">${cn < CARK_MIN ? `En az ${CARK_MIN} rol seçmen gerekir.` : 'Çark yalnız seçtiğin meslek, üslup ve kendi rollerinle dolar.'}</p>` : '<p class="hint">Katalogdaki bütün meslek ve üsluplar çarkta.</p>'}</div>`
        : `<div class="field"><label>Okuma hızı</label>${seg('hiz', MESLEK_HIZLAR.map((h) => [h, MESLEK_HIZ_ETIKET[h]]                    ), m.settings.hiz, 'msset')}
        <p class="hint">Metin bu hızda kendiliğinden kayar; yavaş okuyanlar için Yavaş’ı seç.</p></div>`}
      <div class="field"><label>Oyuncu başına tur</label>${seg('rounds', Array.from({ length: MESLEK_ROUNDS_MAX }, (_, i) => [String(i + 1), String(i + 1)]                    ), String(m.settings.rounds), 'msset')}</div>
      ${scoresField(m.settings.scores, 'msset')}
      <div class="card summary"><h3>Özet</h3>
        <div class="sum-big"><b>${turns}</b> tur <span>· ${players} oyuncu × ${m.settings.rounds}</span></div>
        <p class="hint">${ters ? 'Aynı oyunda Ters kart tekrar etmez.' : doga ? (kendi ? 'Görev tekrar etmez; seçili roller azsa çarkta tekrar edebilir.' : 'Aynı oyunda meslek ya da üslup ve görev tekrar etmez.') : 'Aynı oyunda kart tekrar etmez.'} Diğer herkes oyuncuyu 1-10 puanlar.</p></div>
      ${boundsLine()}`,
    footer: primary('Oyunu başlat', 'startMeslek'),
  });
}

/** Tam ekran 3-2-1 (Emoji ile aynı görünüm; sayı sayaç tıkıyla güncellenir, main.ts). */
export function meslekCountdown(n        , taze = true, doga = false)         {
  return `<div class="countdown" role="status" aria-live="assertive"><div class="cd-n${taze ? ' atis' : ''}" data-clock="ecount">${n}</div><p>${doga ? 'Süre başlıyor, hazır ol.' : 'Metin geliyor, hazır ol.'}</p></div>`;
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

/** Doğaçlama oynama ekranı: hazır metin yok; meslek, görev, büyük kalan saniye ve süre çubuğu. Dokunma duraklatır (meslekctl). */
export function dogaBody(c                                 , gorev        , sure        )         {
  return `<div class="mp-view dg-view" data-act="meslekToggle" role="button" tabindex="0" aria-pressed="false" aria-label="Süreyi durdur ya da sürdür">
      <div class="dg-in"><span class="chip ms-chip">${esc(c.etiket ?? 'MESLEK')}</span>
        <h2 class="dg-meslek">${esc(c.ad)} <span>gibi konuşarak:</span></h2>
        <p class="dg-gorev">${esc(gorev)}</p>
        <div class="dg-sn" data-sn>${sure}</div><p class="dg-snl">saniye</p></div>
      <div class="mp-pause" hidden>Duraklatıldı. Sürdürmek için dokun</div>
    </div>
    <div class="mp-bar" role="presentation"><i></i></div>`;
}

/** Çark dilim yazısı: Doğaçlama meslek ya da üslup adı, Ters Üslup üslup adı (iki satıra common.ts bölünür). */
const dilimYazilari = (g            , ids          )           => ids.map((id) => ogeG(g, id).ad);

function phaseView(ui    , g            )         {
  const help = helpOf(g);
  const doga = meslekDoga(g.settings);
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
            <div class="hero-chips"><span class="chip kyo">${MESLEK_NAME}${doga ? ' · Doğaçlama' : ''}</span></div></div>`,
        footer: doga ? primary('Çarkı getir', 'meslek', 'data-a="openCard"') : primary('Kartı aç', 'meslek', 'data-a="openCard"'), // Doğaçlamada tur doğrudan çarkta açılır; bu yalnız deste boş kalırsa yeniden dener
      });
    }
    case 'wheel': {
      const t = g.current ;
      const durum = ui.msWheel.startsWith(`${g.turnIndex}:`) ? ui.msWheel.slice(String(g.turnIndex).length + 1) : '';
      const ters = meslekTers(g.settings);
      const c = ters ? { ad: tersOf(t.cardId).uslup, ton: tersOf(t.cardId).ton } : ogeG(g, t.cardId);
      const bitti = durum === 'durdu';
      // Çark durunca aynı ekranda meslek ya da üslup, görev, ton ve "Başla" çıkar (tur başına iki dokunuş: Çarkı çevir, Başla).
      // Ters Üslup: "<ÜSLUP> gibi söyle:" + kartın cümlesi + ton + "Puanla" (sayaç ve 3-2-1 yok).
      const sonuc = bitti
        ? ters
          ? `<div class="ms-card ms-sonuc-kart"><h2 class="ms-meslek ms-doga">${esc(c.ad)} <span class="ms-gibi">gibi söyle:</span></h2>
            <div class="ms-gorev ms-cumle${cumleBoy(tersOf(t.cardId).cumle)}"><span class="ms-lbl">Cümle</span><p>${esc(tersOf(t.cardId).cumle)}</p></div>
            <div class="ms-ton"><span class="ms-lbl">Nasıl konuşulur:</span><p>${esc(c.ton)}</p></div></div>`
          : `<div class="ms-card ms-sonuc-kart"><h2 class="ms-meslek ms-doga">${esc(c.ad)} <span class="ms-gibi">gibi konuşarak:</span></h2>
            <div class="ms-gorev"><span class="ms-lbl">Görev</span><p>${esc(gorevOf(t.gorevId))}</p></div>
            ${c.ton ? `<div class="ms-ton"><span class="ms-lbl">Nasıl konuşulur:</span><p>${esc(c.ton)}</p></div>` : ''}</div>`
        : `<p class="muted">${durum === 'doner' ? 'Çark dönüyor…' : ters ? 'Çarkı çevir, hangi üslup çıkacak' : 'Çarkı çevir, hangi meslek ya da üslup çıkacak'}</p>`;
      return screen({
        kind: 'MASA',
        title: `${nm(g, t.actorId)} · ${head}`,
        back: 'pause',
        help,
        cls: `ms-screen ms-wheel${bitti ? ' ms-done' : ''}${ters ? ' ms-ters' : ''}`,
        kamera: bitti ? (ters ? `${c.ad} gibi söyle: ${tersOf(t.cardId).cumle}` : `${c.ad} gibi konuşarak: ${gorevOf(t.gorevId)}`) : undefined,
        body: `${bitti ? '' : `${prevStrip(g)}<div class="ms-sira">Sıra <b>${esc(loc(nm(g, t.actorId)))}</b>, telefonu ona ver</div>`}${wheel(ui.wheelFrom, ui.wheelTo, false, dilimYazilari(g, t.dilimler ?? []))}
          <div class="ms-sonuc" role="status" aria-live="polite">${sonuc}</div>`,
        footer: bitti ? (ters ? primary('Puanla', 'tersPuanla') : `${primary('Başla', 'meslekStart')}<p class="hint center">Hazır metin yok. Süre ${meslekSureSn(g.settings)} saniye</p>`) : `<button class="btn primary" data-act="meslekSpin" ${durum === 'doner' ? 'disabled' : ''}>${durum === 'doner' ? 'Dönüyor…' : 'Çarkı çevir'}</button>`,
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
        body: doga ? dogaBody({ ad: ogeG(g, t.cardId).ad, etiket: t.cardId.startsWith('r') ? 'ÜSLUP' : 'MESLEK' }, gorevOf(t.gorevId), meslekSureSn(g.settings)) : prompterBody(c),
        kamera: doga ? `${ogeG(g, t.cardId).ad} gibi konuşarak: ${gorevOf(t.gorevId)}` : `${card(t.cardId).meslek} gibi oku: ${card(t.cardId).baslik}`,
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
      return screen({
        kind: 'MASA',
        title: `${upper(gen(nm(g, t.actorId)))} TURU`,
        help,
        cls: 'tek res-screen',
        body: shown
          ? `<div class="score-hero"><div class="lbl">TUR PUANI</div><div class="big">${fmt1(meslekTurnScore(t))}<small class="of">/ 10</small></div>
            <p class="muted">${t.votes.length} oyuncunun ortalaması · ${esc(turAd(g, t.cardId))}</p></div>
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
      <span class="rl-what">${esc(turAd(g, t.cardId))}</span><b class="rl-sc">${fmt1(meslekTurnScore(t))}</b></li>`)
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
        ${g.phase === 'play' ? `<p class="hint center">${meslekDoga(g.settings) ? 'Süre durdu.' : 'Metin durdu.'}</p>` : ''}
        ${primary('Devam et', 'closeSheet')}
        <div class="card"><b>Kural</b><p class="hint">${helpOf(g) ?? ''}</p></div>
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
