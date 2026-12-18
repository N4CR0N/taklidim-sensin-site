// Sosyal Medya Akımları ekranları: kurulum, altı akımın tur ekranları, sahtekar gizli ekranları, final. Yalnız tek telefon.
// Zamanlayıcılar (5 sn, 3-2-1, ritim) burada çizilmez: main.ts tick'i ve akimctl.ts işletir; bu dosya yalnız HTML üretir.
                                                           
                                     
import { avatar, boundsBlock, boundsLine, esc, finalHero, loc, PERSON_COLORS, primary, ring, screen, secondary, seg, upper } from './common.js?v=e8c6bcf0';
import { AKIM_BY_ID, AKIM_KART_BY_ID, AKIM_SIRASI } from '../data/akim.js?v=e8c6bcf0';
import { AKIM_ADI, AKIM_BES_MS, AKIM_KOR_SIRA, AKIM_MAX_PLAYERS, AKIM_MIN_PLAYERS, AKIM_ROUNDS_MAX, AKIM_SAHTEKAR_MIN, akimIpucuSirasi, akimPlayer, akimSecilenler, akimStandings, akimTotalTurns } from '../engine/akim.js?v=e8c6bcf0';

export const AKIM_NOTE = 'Sosyal medyada dönen altı akım; biri ya da karışık, tek telefonla';
const FIYAT_NOT = 'Doğru fiyata grup karar verir.';

const HELP                         = {
  card: 'Sıradaki oyuncu kartı okur ya da gösterir. Hazırsa “Başla”ya basar.',
  pick: 'Gruba sor ve seç. Puan seçilene yazılır; kimse yoksa “Kimse”.',
  place: 'Gelen öğeyi bir sıraya dokunarak koy. Koyduktan sonra geri alınmaz; sıradaki öğe ancak sonra gelir.',
  timer: 'Süre dolunca kendiliğinden biter. Menü ya da kamera açılırsa sayım durur, kapanınca devam eder. Ritme Uy iptal olur, baştan başlarsın.',
  judge: 'Grup karar verir; Evet ise sıradaki oyuncuya 1 puan yazılır.',
  show: 'Hep birlikte aynı anda gösterin. Sonra isterseniz en çok gösterileni seçin.',
  secret: 'Telefonu yalnız sırası gelen oyuncu görür. Gördükten sonra gizle ve bir sonrakine ver.',
  hints: 'Herkes sırayla tek kelimelik ipucu söyler; kelimeyi söylemeden, ama sahtekarı da ele vermeden. İki tur sürer.',
  vote: 'Grup tartışır ve sahtekar sandığı kişiyi seçer.',
  reveal: 'Bulunduysa sahtekar dışındaki herkese 1, bulunamadıysa sahtekara 2 puan.',
  final: 'En çok puanı olan kazanır; eşitlikte ortak sıra.',
};

const nm = (g          , id        )         => akimPlayer(g, id).name;
const colorOf = (g          , id        )         => PERSON_COLORS[Math.max(0, g.players.findIndex((p) => p.id === id)) % PERSON_COLORS.length];

export function akimSetupView(ui    )         {
  const m = ui.akim;
  const players = m.names.filter((n) => n.trim()).length;
  const names = m.names
    .map(
      (name, i) => `<div class="pl"><input data-in="akname" data-i="${i}" value="${esc(name)}" placeholder="${i + 1}. oyuncu" maxlength="16" autocomplete="off" enterkeyhint="next">
        ${m.names.length > AKIM_MIN_PLAYERS ? `<button class="x" data-act="delAkimName" data-i="${i}" aria-label="Sil">×</button>` : ''}</div>`,
    )
    .join('');
  const opt = (id        , ad        , pasif = false)         =>
    `<button class="ak-opt${m.settings.akim === id ? ' on' : ''}" data-ak="${id}" data-act="akset" data-k="akim" data-v="${id}"${pasif ? ' disabled' : ''}>${esc(ad)}${pasif ? `<small>en az ${AKIM_SAHTEKAR_MIN} oyuncu</small>` : ''}</button>`;
  const secili = m.settings.akim === 'karisik' ? 'Altı akım sırayla rastgele gelir; art arda aynı akım çıkmaz.' : AKIM_BY_ID[m.settings.akim].nasil;
  const turns = players * m.settings.rounds;
  return screen({
    kind: 'KURULUM',
    title: AKIM_ADI,
    back: 'go" data-v="format',
    help: HELP.card,
    body: `<div class="card acil-tip"><b>Nasıl?</b><p class="hint">${AKIM_NOTE}.</p></div>
      <div class="field"><label>Oyuncular</label>${names}
        ${m.names.length < AKIM_MAX_PLAYERS ? `<button class="add" data-act="addAkimName">+ Oyuncu ekle</button>` : ''}</div>
      <div class="field"><label>Akım</label><div class="ak-opts">${opt('karisik', 'Karışık')}${AKIM_SIRASI.map((id) => opt(id, AKIM_BY_ID[id].ad, id === 'sahtekar' && players < AKIM_SAHTEKAR_MIN)).join('')}</div>
        <p class="hint ak-nasil">${esc(secili)}</p></div>
      <div class="field"><label>Oyuncu başına tur</label>${seg('rounds', Array.from({ length: AKIM_ROUNDS_MAX }, (_, i) => [String(i + 1), String(i + 1)]                    ), String(m.settings.rounds), 'akset')}</div>
      <div class="card summary"><h3>Özet</h3>
        <div class="sum-big"><b>${turns}</b> tur <span>· ${players} oyuncu × ${m.settings.rounds}</span></div>
        <p class="hint">Aynı oyunda kart tekrar etmez. Puanlı akımlarda puan sıradaki oyuncuya ya da seçilene yazılır.</p></div>
      ${boundsLine()}`,
    footer: primary('Oyunu başlat', 'startAkim'),
  });
}

export function akimGameView(ui    , g          , _now        )         {
  return phaseView(g) + sheets(ui, g);
}

/** Her turun başındaki küçük akım etiketi + sıradaki oyuncunun büyük adı. */
const hero = (g          , akim        , actorId        )         =>
  `<div class="turn-hero ak-hero"><span class="chip kyo ak-tag">${esc(AKIM_BY_ID[akim].ad)}</span>${avatar(nm(g, actorId), colorOf(g, actorId), 'xl')}
    <div class="big-name">${esc(nm(g, actorId))}</div></div>`;

const soru = (id        )         => esc(AKIM_KART_BY_ID[id]?.soru ?? '');

/** Oyuncu seçme listesi (fiyat, hangimiz, sahtekar oylaması). */
const oyuncuListesi = (g          , act        , extra = '')         =>
  `<div class="ak-pick">${g.players.map((p) => `<button class="btn outline" data-act="${act}" ${extra} data-id="${p.id}">${avatar(p.name, colorOf(g, p.id), 'xs')}${esc(p.name)}</button>`).join('')}</div>`;

/** Ritme Uy 2x4 kelime ızgarası; vurgu `.on` sınıfıyla akimctl.ts'ten verilir. */
const ritimGrid = (id        )         => `<div class="ak-grid" data-ritim>${(AKIM_KART_BY_ID[id]?.kelimeler ?? []).map((k, i) => `<div class="ak-cell" data-i="${i}">${esc(k)}</div>`).join('')}</div>`;

function phaseView(g          )         {
  const total = akimTotalTurns(g);
  const head = `TUR ${Math.min(g.turnIndex + 1, total)} / ${total}`;
  if (g.phase === 'final') return finalView(g);
  const c = g.current;
  if (!c) return screen({ kind: 'MASA', body: '<p>Tur yok.</p>', footer: primary('Ana menü', 'home') });
  const akim = c.akim;
  const ad = AKIM_BY_ID[akim].ad;
  const kart = AKIM_KART_BY_ID[c.cardId];
  const base = { kind: 'MASA'         , title: head, back: 'pause' };
  switch (g.phase) {
    case 'card': {
      if (akim === 'fiyat')
        return screen({ ...base, help: HELP.card, cls: 'ak-screen', body: `${hero(g, akim, c.actorId)}<div class="card ak-soru"><p class="ak-q">${soru(c.cardId)}</p></div><p class="hint center">${FIYAT_NOT}</p>`, kamera: `${ad}: ${kart?.soru ?? ''}`, footer: primary('Tahminler tamam', 'akim', 'data-a="start"') });
      if (akim === 'ritim') return screen({ ...base, help: HELP.card, cls: 'ak-screen', body: `${hero(g, akim, c.actorId)}${ritimGrid(c.cardId)}<p class="hint center">Önce yavaş, sonra hızlı: kelimeleri vuruşa uydurarak söyle.</p>`, footer: primary('Başla', 'akim', 'data-a="start"') });
      return screen({ ...base, help: HELP.card, cls: 'ak-screen', body: `${hero(g, akim, c.actorId)}<div class="card ak-soru"><p class="ak-q">${soru(c.cardId)}</p></div>${akim === 'bes' ? '<p class="hint center">Başla’ya basınca 5 saniyen var.</p>' : ''}`, footer: primary('Başla', 'akim', 'data-a="start"') });
    }
    case 'pick': {
      if (akim === 'fiyat') return screen({ ...base, help: HELP.pick, cls: 'ak-screen', body: `<h2 class="ak-h">En yakın tahmini kim yaptı?</h2><p class="hint center">${FIYAT_NOT}</p>${oyuncuListesi(g, 'akim', 'data-a="pick"')}`, footer: secondary('Kimse', 'akim', 'data-a="pick" data-id=""') });
      return screen({ ...base, help: HELP.pick, cls: 'ak-screen', body: `<h2 class="ak-h">En çok gösterilen kim?</h2>${oyuncuListesi(g, 'akim', 'data-a="pick"')}`, footer: secondary('Geç', 'akim', 'data-a="pick" data-id=""') });
    }
    case 'place': {
      const item = kart?.ogeler?.[c.order[c.step]] ?? '';
      const slots = c.slots.map((s, i) => (s === null ? `<button class="ak-slot" data-act="akim" data-a="place" data-slot="${i}"><b>${i + 1}</b><span>Boş</span></button>` : `<div class="ak-slot full"><b>${i + 1}</b><span>${esc(kart?.ogeler?.[s] ?? '')}</span></div>`)).join('');
      return screen({
        ...base,
        help: HELP.place,
        cls: 'ak-screen ak-kor',
        body: `<div class="ak-korhead"><span class="chip kyo ak-tag">${esc(ad)}</span><div class="big-name ak-kor-ad">${esc(nm(g, c.actorId))}</div></div><p class="ak-baslik">${esc(kart?.baslik ?? '')}</p>
          <div class="card ak-item"><small>${c.step + 1} / ${AKIM_KOR_SIRA}</small><b>${esc(item)}</b></div><div class="ak-slots">${slots}</div>`,
        kamera: `${ad}: ${kart?.baslik ?? ''}`,
        footer: '<p class="hint center">Dokunarak bir sıraya koy</p>',
      });
    }
    case 'korEnd':
      return screen({ ...base, help: HELP.card, cls: 'ak-screen', body: `<span class="chip kyo ak-tag">${esc(ad)}</span><p class="ak-baslik">${esc(kart?.baslik ?? '')}</p>
        <ol class="ak-liste">${c.slots.map((s) => `<li>${esc(kart?.ogeler?.[s ?? 0] ?? '')}</li>`).join('')}</ol>`, footer: primary('Sonraki', 'akim', 'data-a="nextTurn"') });
    case 'timer': {
      if (akim === 'ritim')
        return screen({ ...base, help: HELP.timer, cls: 'ak-screen stage is-dark ak-ritim', body: `<span class="chip kyo ak-tag">${esc(ad)}</span><div class="ak-bpm" data-clock="rbpm">Hazırlık</div>${ritimGrid(c.cardId)}`, kamera: `${ad}: ${(kart?.kelimeler ?? []).join(' ')}`, footer: '<p class="hint center">Ritme uy, kelimeleri vuruşta söyle</p>' });
      return screen({ ...base, help: HELP.timer, cls: 'ak-screen stage is-dark ak-play', body: `<span class="chip kyo ak-tag">${esc(ad)}</span><div class="ak-qsmall">${soru(c.cardId)}</div>${ring(AKIM_BES_MS, AKIM_BES_MS, 'atime', { cls: 'acil-ring', warnMs: 2000 })}`, kamera: `${ad}: ${kart?.soru ?? ''}`, footer: '<p class="hint center">Say, 5 saniyen var</p>' });
    }
    case 'judge': {
      const q = akim === 'ritim' ? 'Ritmi kaçırmadan söyledi mi?' : 'Üç şeyi saydı mı?';
      return screen({ ...base, help: HELP.judge, cls: 'ak-screen', body: `${hero(g, akim, c.actorId)}<h2 class="ak-h">${q}</h2>`, footer: `${primary('Evet', 'akim', 'data-a="answer" data-ok="1"')}${secondary('Hayır', 'akim', 'data-a="answer" data-ok="0"')}` });
    }
    case 'count':
      return screen({ ...base, help: HELP.show, cls: 'ak-screen stage is-dark', body: `<span class="chip kyo ak-tag">${esc(ad)}</span><div class="ak-qsmall">${soru(c.cardId)}</div><div class="ak-count"><span data-clock="ecount">3</span></div>` });
    case 'show':
      return screen({ ...base, help: HELP.show, cls: 'ak-screen stage is-dark', body: `<span class="chip kyo ak-tag">${esc(ad)}</span><div class="ak-qsmall">${soru(c.cardId)}</div><div class="ak-goster">Gösterin</div>`, kamera: `${ad}: ${kart?.soru ?? ''}`, footer: primary('Gösterdik', 'akim', 'data-a="showDone"') });
    case 'secretGate': {
      const who = g.players[c.step] ?? g.players[0];
      return screen({ ...base, help: HELP.secret, cls: 'ak-screen', body: `<div class="turn-hero ak-hero"><span class="chip kyo ak-tag">${esc(ad)}</span>${avatar(who.name, colorOf(g, who.id), 'xl')}<div class="big-name">Telefon ${esc(loc(who.name))}</div><p class="muted">Yalnız sen bak, başkası görmesin</p></div>`, footer: primary('Göster', 'akim', 'data-a="show"') });
    }
    case 'secretView': {
      const who = g.players[c.step] ?? g.players[0];
      const sahtekar = who.id === c.impostorId;
      const body = sahtekar
        ? `<p class="ak-rol bad">Sahtekarsın.</p><p class="ak-kat">Kategori: <b>${esc(kart?.kategori ?? '')}</b></p><p class="hint center">Kelimeyi bilmiyorsun; ipuçlarından çıkar.</p>`
        : `<p class="ak-rol">Kelime</p><p class="ak-kelime">${esc(kart?.kelime ?? '')}</p><p class="ak-kat">Kategori: <b>${esc(kart?.kategori ?? '')}</b></p>`;
      return screen({ kind: 'GİZLİ', title: upper(who.name), help: HELP.secret, cls: 'ak-screen', body, footer: primary('Gizle ve ver', 'akim', 'data-a="hide"') });
    }
    case 'hints': {
      const sira = akimIpucuSirasi(g);
      const liste = ()         => `<ol class="ak-liste">${sira.map((p) => `<li>${esc(p.name)}</li>`).join('')}</ol>`;
      return screen({ ...base, help: HELP.hints, cls: 'ak-screen', body: `<h2 class="ak-h">İpucu turu</h2><p class="ak-kat center">Kategori: <b>${esc(kart?.kategori ?? '')}</b></p>
        <div class="ak-iki"><div><p class="tcap">1. tur</p>${liste()}</div><div><p class="tcap">2. tur</p>${liste()}</div></div>`, footer: primary('Oylamaya geç', 'akim', 'data-a="hintsDone"') });
    }
    case 'vote':
      return screen({ ...base, help: HELP.vote, cls: 'ak-screen', body: `<h2 class="ak-h">Sahtekar kim?</h2><p class="hint center">Grup birlikte karar verir.</p>${oyuncuListesi(g, 'akim', 'data-a="accuse"')}` });
    case 'reveal': {
      const found = c.accusedId === c.impostorId;
      return screen({
        ...base,
        help: HELP.reveal,
        cls: 'ak-screen',
        body: `<h2 class="ak-h">${found ? 'Sahtekar bulundu' : 'Sahtekar bulunamadı'}</h2>
          <div class="card ak-ac"><p>Sahtekar: <b>${esc(nm(g, c.impostorId ?? ''))}</b></p><p>Sizin oyunuz: <b>${esc(nm(g, c.accusedId ?? ''))}</b></p><p>Kelime: <b>${esc(kart?.kelime ?? '')}</b> <span class="muted">(${esc(kart?.kategori ?? '')})</span></p></div>
          <p class="hint center">${found ? 'Sahtekar dışındaki herkese 1 puan.' : 'Sahtekara 2 puan.'}</p>`,
        footer: primary('Sonraki', 'akim', 'data-a="nextTurn"'),
      });
    }
    default:
      return screen({ kind: 'MASA', body: `<p>Bilinmeyen durum: ${esc(String(g.phase))}</p>`, footer: primary('Ana menü', 'home') });
  }
}

function finalView(g          )         {
  const rows = akimStandings(g);
  const winners = rows.filter((r) => r.rank === 1);
  const table = rows
    .map((r) => `<tr class="${r.rank === 1 && r.total > 0 ? 'hl' : ''}"><td class="rank">${r.rank}</td><td><span class="tname">${avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'xs')}${esc(nm(g, r.playerId))}</span></td><td class="num">${r.total}</td></tr>`)
    .join('');
  const podyum = finalHero({
    winners: winners.map((w) => nm(g, w.playerId)),
    rows: rows.map((r) => ({ name: nm(g, r.playerId), color: colorOf(g, r.playerId), badge: avatar(nm(g, r.playerId), colorOf(g, r.playerId), 'sm'), value: r.total, shown: String(r.total), rank: r.rank })),
    titles: [],
    note: g.endedEarly ? 'Oyun erken bitirildi; turlar eksik olabilir.' : undefined,
  });
  const secilen = akimSecilenler(g);
  return screen({
    kind: 'MASA',
    title: 'Sonuç',
    help: HELP.final,
    cls: 'is-dark final',
    body: `${podyum}
      <div class="card flush"><table class="table"><tr><th>#</th><th>Oyuncu</th><th class="num">Puan</th></tr>${table}</table></div>
      ${secilen.length ? `<div class="card ak-secilen"><h3>Grubun seçtikleri</h3><ul>${secilen.map((s) => `<li><span>${esc(nm(g, s.playerId))}</span><b>${s.sayi}</b></li>`).join('')}</ul></div>` : ''}`,
    footer: `${primary('Yeniden oyna', 'replayAkim')}${secondary('Ana menü', 'quitToMenu')}`,
  });
}

function sheets(ui    , g          )         {
  if (!ui.sheet) return '';
  const wrap = (inner        ) => `<div class="overlay" data-act="closeSheet"><div class="sheet" data-stop>${inner}</div></div>`;
  switch (ui.sheet) {
    case 'pause':
      return wrap(`<h2>Menü</h2>
        ${primary('Devam et', 'closeSheet')}
        <div class="card"><b>Kural</b><p class="hint">${HELP[g.phase === 'count' ? 'show' : g.phase] ?? ''}</p></div>
        ${boundsBlock()}
        <button class="btn danger" data-act="sheet" data-v="confirmEnd">Oyunu bitir</button>
        <button class="btn ghost" data-act="sheet" data-v="confirmQuit">Ana menüye dön (oyun kayıtlı kalır)</button>`);
    case 'confirmEnd':
      return wrap(`<h2>Oyunu bitir?</h2><p>Kalan turlar oynanmaz, yarım kalan tur sayılmaz; sonuç ekranı açılır.</p>
        <button class="btn danger" data-act="akim" data-a="endGame">Evet, bitir</button>${secondary('Vazgeç', 'closeSheet')}`);
    case 'confirmQuit':
      return wrap(`<h2>Ana menüye dön?</h2><p>Oyun kayıtlı kalır; menüden devam edebilirsin.</p>
        ${primary('Ana menü', 'quitToMenu')}${secondary('Vazgeç', 'closeSheet')}`);
    default:
      return '';
  }
}
