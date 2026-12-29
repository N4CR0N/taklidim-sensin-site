// Takımlı oyun ekranları (s.30-33).
                                                         
                                     
import { cardOfTurn, roleLine, roleOf, roleTag } from './cards.js?v=ada3a6b2';
import { kyoUnfairRow, kyoWriteView } from './kyoviews.js?v=ada3a6b2';
import {
  acc, avatar, boundsBlock, dat, doneStrip, esc, finalHero, fmt1, gen, holdButton, LEVEL_LABEL, lockIcon, PERSON_COLORS, primary, ring, scoreBars, scoresHidden, screen, secondary,
  TEAM_COLORS, upper, wheel, buyukAd,
} from './common.js?v=ada3a6b2';
                                             
import { player, totalTurns, upcoming } from '../engine/team.js?v=ada3a6b2';
import { CRITERIA, criteriaAverages, formatOf, scoreMax, scoringOf } from '../engine/rules.js?v=ada3a6b2';
import { PREP_SEC, PREP_UNTIMED_SEC, sceneTimingFor } from '../engine/timing.js?v=ada3a6b2';
                                                  
import { ctxOf, netBanner, waitScreen } from './onlineviews.js?v=ada3a6b2';
import {
  compareStanding, imitationBonus, imitationSuccess, playerTotal, standings, teamScore, teamSizesUnequal, tiedLeaders, titles, turnScore, turnTotal,
} from '../engine/rules.js?v=ada3a6b2';

const nm = (g          , id        )         => player(g, id).name;
const teamIdx = (g          , teamId        )         => g.teams.findIndex((t) => t.id === teamId);
const teamColor = (i        )         => TEAM_COLORS[i % TEAM_COLORS.length];
const colorOf = (g          , playerId        )         => teamColor(teamIdx(g, player(g, playerId).teamId));
const teamName = (g          , teamId        )         => g.teams.find((t) => t.id === teamId)?.name ?? '';
/** Kişi rengi: oturma sırasına göre (s.31-32). */
const personColor = (g          , id        )         => PERSON_COLORS[Math.max(0, g.players.findIndex((p) => p.id === id)) % PERSON_COLORS.length];
/** Oyuncu avatarı: zemin kişi rengi, Takımlı'da halka takım rengi (Tek Tek'te halka yok). */
const av = (g          , id        , size = '')         => avatar(nm(g, id), personColor(g, id), size, formatOf(g.settings) === 'solo' ? '' : colorOf(g, id));

/** Puantajlı kriter soruları (s.11), kısa hâli. Sıra CRITERIA ile aynı. */
const CRIT_Q = ['Gerçekten böyle mi yapardı?', 'İnandırıcı göründü mü?', 'Karakterde kaldı mı?', 'Ses, mimik, jest uydu mu?', 'Sahneyi ilerletti mi?'];
/** Puan rehberi (s.11): 1-3 zayıf, 4-6 orta, 7-8 iyi, 9-10 çok iyi. Şeritte gruplar arası boşluk. */
const bandOf = (n        )         => (n <= 3 ? 0 : n <= 6 ? 1 : n <= 8 ? 2 : 3);

export { PREP_SEC, PREP_UNTIMED_SEC, ring };

/** Sahne zamanı: geçen süre ve (Süreli modda) kalan süre, ms. */
export function sceneTiming(g          , now        )                                                                  {
  return sceneTimingFor(g, cardOfTurn(g.current)?.durationMin ?? 2, now);
}

export const mmss = (ms        )         => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Takım skorları: her takıma bir çubuk. */
function strip(g          , hidden = false)         {
  if (hidden) return ''; // tek telefonda skorlar oyun sonuna kadar gizli
  return scoreBars(
    'Skor',
    g.teams
      .map((t, i) => ({ name: t.name, color: teamColor(i), badge: t.letter, value: teamScore(g, t.id), shown: fmt1(teamScore(g, t.id)) }))
      .sort((a, b) => b.value - a.value), // o ana kadarki sıralama
  );
}

/** Tek telefonda "Gizli, sonda göster" seçili mi (online'da skorlar hep açık). */
const hideScores = (g          , on                  )          => !on && scoresHidden(g.settings);

const roleText = (t             , n               )         => roleOf(t, n);

const HELP                         = {
  starter: 'Herkes çarkı bir kez çevirir. En yüksek sayı başlar; eşitlikte yalnız eşit çevirenler tekrar çevirir.',
  turnIntro: 'Sıradaki oyuncu Ana Oyuncu olur. Takım arkadaşı Okuyucudur: kartı okur, kendisi oy vermez.',
  kyoWrite: 'Takım arkadaşları senaryoyu yazar: başlık, olay ve (isteğe bağlı) 6 rol. Ana Oyuncu bakmasın; beğenmezse 1 Veto hakkı var.',
  cardRead: 'Okuyucu olayı ve (varsa) 6 rolü sesli okur. Dönüş satırı okunmaz; sahne ortasında gelir. Kendin Yaz kartında Ana Oyuncu 1 kez Veto diyebilir.',
  role: 'Çark: 1-6 kartta yazan rol, 7 Joker (sen seç), 8 Zor Rol (rakipler seçer). Veto: kişi başı 1, sahne başlamadan.',
  secretGate: 'Rol ve taklit seçimini yalnız Ana Oyuncu görür.',
  secret: 'Taklit gizlidir. Rakiplerin en az yarısı doğru tahmin eder ve taklit edilen onaylarsa tur puanının yarısı bonus.',
  prep: '15 saniye hazırlık. Dakikasız modda 1 dakikaya kadar.',
  scene: 'Karakterde kal. Rakipler sahne sırasında yorum yapmaz. Kırmızı Kart sahneyi anında durdurur, ceza yok.',
  voteGate: 'Oylar gizlidir. Telefon saat yönünde dolaşır; başkası ekrana bakmasın.',
  voteInput: 'Sahneyi bir bütün olarak 1-10 puanla; Puantajlıda 5 kriterin her birine 1-10 ver, toplam 50 üzerinden. Taklit yoksa “Taklit yoktu” seç.',
  confirmGate: 'Taklit edilen kişi sahnenin kendisini yansıtıp yansıtmadığını söyler.',
  confirmInput: '“Rahatsız oldum” dersen taklit iptal olur, jeton iade edilir, tur normal puanlanır.',
  turnResult: 'Tur puanı rakiplerin ortalamasıdır. Kimin kaç puan verdiği hiçbir zaman gösterilmez.',
  goldenPick: 'Eşitlik bozma: 1) daha çok başarılı taklit, 2) tek turdaki en yüksek puan, 3) Altın Tur.',
  final: 'İttifak ihbarı bu prototipte yok (dosyada Faz 2). Kazanan en çok puanı toplayan takımdır.',
};

/** İki kişilik Tek Tek: tek puanlayan öbür oyuncudur, ortalama ve gizli oy sözü geçmez. */
const soloIki = (g          )          => formatOf(g.settings) === 'solo' && g.players.length === 2;
const SECRET_IKI = 'Taklit gizlidir. Öbür oyuncu doğru tahmin eder ve onaylarsa tur puanının yarısı bonus.';

/** İki kişilik Tek Tek'te rakip tektir: çoğul rakip metni tekile döner. */
const tekCok = (g          , tek        , cok        )         => (soloIki(g) ? tek : cok);

/** Tek Tek'te Okuyucu ve oy kuralı farklı; "Gizli, sonda göster" seçiliyse ilgili yardım metinleri değişir. */
function helpFor(g          , hidden         )         {
  const solo = formatOf(g.settings) === 'solo';
  if (soloIki(g)) {
    if (g.phase === 'secret') return SECRET_IKI;
    if (g.phase === 'voteGate') return 'Sahneyi öbür oyuncu puanlar; sahnedeki oyuncu puan verirken ekrana bakmasın.';
    if (g.phase === 'turnResult' && !hidden) return 'Tur puanı, öbür oyuncunun verdiği puandır.';
    if (g.phase === 'turnResult') return 'Skorlar oyun sonunda açıklanır.';
  }
  if (g.phase === 'turnIntro' && solo) return 'Sıradaki oyuncu sahneye çıkar. Okuyucu, oturmada ondan önceki oyuncudur: kartı okur ve o da oy verir.';
  if (g.phase === 'voteGate' && solo) return 'Oylar gizlidir. Sahnedeki dışında herkes puanlar, Okuyucu da. Telefon saat yönünde dolaşır; başkası ekrana bakmasın.';
  if (g.phase === 'turnResult' && hidden) return 'Skorlar oyun sonunda açıklanır. Kimin kaç puan verdiği hiçbir zaman gösterilmez.';
  if (g.phase === 'final' && solo) return 'Kazanan en çok puanı toplayan oyuncudur. İttifak ihbarı bu prototipte yok.';
  return HELP[g.phase];
}

export function teamGameView(ui    , g          , now        )         {
  const on = ctxOf(ui);
  const body = phaseView(ui, g, now, on);
  return netBanner(ui) + body + sheets(ui, g, on) + twistOverlay(ui, g);
}

/** Online: bu telefon bu oyuncunun yerine davranabilir mi (kendisi ya da bağlantısı kopan oyuncu için odayı kuran). */
const actsFor = (on                  , pid        )          => !on || on.me === pid || (on.priv && !on.online[pid]);

/** Online: "Ali'nin takımı" (tek kişi kaldıysa "Ali"). */
const ekipAdi = (g          , actorId        )         =>
  g.players.filter((p) => p.teamId === player(g, actorId).teamId).length > 1 ? `${gen(nm(g, actorId))} takımı` : nm(g, actorId);

/** Takım işlerine (kart, okuma, sahne) bu telefon basabilir mi; room.ts ownsOrRescues ile aynı kural. 'vekil': takımın hepsi kopuk, odayı kuran. */
function ekipIzni(g          , on                  , actorId        )                          {
  if (!on) return 'ekip';
  const ekip = g.players.filter((p) => p.teamId === player(g, actorId).teamId);
  if (ekip.some((p) => p.id === on.me)) return 'ekip';
  return on.priv && ekip.every((p) => !on.online[p.id]) ? 'vekil' : null;
}

/** Rol seçecek rakiplerin hepsi kopuk ve bu telefon odayı kuran mı. */
const rakipVekili = (g          , on           , actorId        )          => {
  const rakipler = g.players.filter((p) => p.teamId !== player(g, actorId).teamId);
  return on.priv && rakipler.length > 0 && rakipler.every((p) => !on.online[p.id]);
};

/** Rol seçimi (pickRole, rivalsToWheel) kimin adına gider: kendi işiyse undefined, kopuk Ana Oyuncu ya da kopuk rakip yerineyse onun kimliği. */
export function rolAdina(ui    , g          )                     {
  const on = ctxOf(ui);
  const actor = g.current?.actorId;
  if (!on || !actor) return undefined;
  if (g.role.pickBy === 'actor') return on.me === actor ? undefined : actor;
  const takim = player(g, actor).teamId;
  if (on.me && player(g, on.me).teamId !== takim) return undefined;
  return g.players.find((p) => p.teamId !== takim && !on.online[p.id])?.id;
}

/** Turu iptal: oynayanın takımı ya da odayı kuran (room.ts teamAllowed ile aynı kural); rakip Kırmızı Kart kullanır. */
const iptalIzni = (g          , on                  )          => !on || on.priv || (!!g.current && ekipIzni(g, on, g.current.actorId) !== null);

/** Takım işinin düğmesi; yetkisizde düğme yok, yerinde kimin ne yapacağını söyleyen `bekle` satırı. */
function ekipDugmesi(g          , on                  , actorId        , o                                                                           )         {
  const izin = ekipIzni(g, on, actorId);
  if (izin === 'ekip') return primary(o.ad, o.act, o.extra);
  if (izin === 'vekil') return `<button class="btn outline small" data-act="${o.act}" ${o.extra ?? ''}>${esc(ekipAdi(g, actorId))} bağlı değil: onun yerine ${esc(o.vekil)}</button>`;
  return `<p class="hint center">${esc(o.bekle)}</p>`;
}

/** Bağlantısı kopan oyuncu için "telefonu ona ver" düğmesi (yalnız odayı kuran görür). */
function proxyButton(g          , on           , pid        , label        )         {
  if (!on.priv || on.online[pid] || on.me === pid) return '';
  return `<button class="btn outline small" data-act="proxy" data-id="${pid}">${esc(nm(g, pid))} bağlı değil: ${esc(label)}</button>`;
}

/** Bağlantısı kopan oyuncunun gizli ekranı bu telefonda: önce kapı (1 sn basılı). */
function proxyGate(g          , pid        , help        )         {
  return screen({
    kind: 'GİZLİ',
    back: 'proxyCancel',
    help,
    body: `<div class="gate">${lockIcon}<div class="to">SADECE ${esc(upper(nm(g, pid)))} BAKSIN</div>
      <div class="who">${esc(nm(g, pid))}</div>
      <p class="muted">${esc(nm(g, pid))} bağlı değil. Telefonu ${esc(dat(nm(g, pid)))} ver.</p></div>`,
    footer: holdButton(`Ben ${nm(g, pid)}`, 'proxyOpen'),
  });
}

function phaseView(ui    , g          , now        , on                  )         {
  const help = helpFor(g, hideScores(g, on));
  const spinning = now < ui.spinUntil;
  const BACK = on ? 'onlineBack' : 'pause';
  switch (g.phase) {
    case 'starter': {
      const st = g.starter;
      const next = g.players.find((p) => st.contenders.includes(p.id) && !st.spins[p.id]);
      const hideLast = spinning && st.last ? st.last.playerId : null;
      const rows = g.players
        .map((p) => {
          const v = st.spins[p.id];
          const shown = v && p.id !== hideLast ? String(v) : '';
          return `<tr class="${st.starterId === p.id && !spinning ? 'hl' : ''}"><td class="av">${av(g, p.id, 'xs')}</td><td>${esc(p.name)}</td><td class="num">${shown}${st.starterId === p.id && !spinning ? ' ★' : ''}</td></tr>`;
        })
        .join('');
      const tie = !spinning && st.contenders.length < g.players.length && !st.starterId;
      let onlineFoot = '';
      if (on) {
        const mine = !!on.me && st.contenders.includes(on.me) && !st.spins[on.me];
        const offline = g.players.filter((p) => st.contenders.includes(p.id) && !st.spins[p.id] && on.priv && !on.online[p.id] && p.id !== on.me);
        onlineFoot = mine
          ? `<button class="btn primary" data-act="starterSpin" data-id="${on.me}" ${spinning ? 'disabled' : ''}>ÇEVİR</button>`
          : `<p class="hint center">${spinning ? 'Dönüyor…' : 'Herkes kendi telefonundan çeviriyor…'}</p>`;
        onlineFoot += offline
          .map((p) => `<button class="btn outline small" data-act="starterSpin" data-id="${p.id}" ${spinning ? 'disabled' : ''}>${esc(p.name)} bağlı değil: onun yerine çevir</button>`)
          .join('');
      }
      return screen({
        kind: 'MASA',
        title: 'Kim başlıyor?',
        back: on ? 'onlineBack' : 'askQuit',
        help,
        body: `${wheel(ui.wheelFrom, ui.wheelTo, false)}
          ${tie ? `<div class="notice">Eşitlik. Yalnız eşit çevirenler tekrar çevirir.</div>` : ''}
          <div class="card flush"><table class="table">${rows}</table></div>`,
        footer: st.starterId && !spinning
          ? `<p class="center"><b>${esc(nm(g, st.starterId))}</b> başlıyor.</p>${ekipDugmesi(g, on, st.starterId, { ad: 'Oyuna başla', vekil: 'oyunu başlat', bekle: `Oyunu ${ekipAdi(g, st.starterId)} başlatır.`, act: 'team', extra: 'data-a="drawCard"' })}`
          : on
            ? onlineFoot
            : next
            ? `<button class="btn primary" data-act="starterSpinAll" ${spinning ? 'disabled' : ''}>${tie ? 'Eşit olanlar tekrar çevirsin' : 'Herkes için çevir'}</button>`
            : `<button class="btn primary" disabled>Dönüyor…</button>`,
      });
    }
    case 'turnIntro': {
      const u = upcoming(g);
      const total = totalTurns(g);
      return screen({
        kind: 'MASA',
        title: u.golden ? 'ALTIN TUR' : `SAHNE ${Math.min(g.turnIndex + 1, total)} / ${total}`,
        right: LEVEL_LABEL[u.level],
        back: BACK,
        help,
        body: `${on ? '' : lastTurnStrip(g)}<div class="turn-hero">${av(g, u.actorId, 'xl')}
            ${buyukAd(nm(g, u.actorId))}
            <p class="muted">${on && on.me !== u.actorId ? (on.me === u.readerId ? 'sahne sırası onda · Okuyucu sensin' : 'sahne sırası onda') : 'sahne sırası sende'}</p>
            <div class="hero-chips"><span class="chip ${u.level}">${LEVEL_LABEL[u.level]}</span>
            ${u.kyo ? '<span class="chip kyo">Kendin Yaz Oynat</span>' : ''}
            <span class="chip reader">Okuyucu: <b>${esc(nm(g, u.readerId))}</b></span></div>
            ${u.kyo ? `<p class="hint">Bu turun senaryosunu ${esc(gen(nm(g, u.actorId)))} takım arkadaşları yazar.</p>` : ''}</div>
          ${on ? `<div class="push">${strip(g)}</div>` : ''}`,
        footer: `${ekipDugmesi(g, on, u.actorId, { ad: u.kyo ? 'Senaryoyu yazın' : 'Kartı çek', vekil: u.kyo ? 'yazmayı başlat' : 'kartı çek', bekle: `${u.kyo ? 'Senaryoyu' : 'Kartı'} ${ekipAdi(g, u.actorId)} ${u.kyo ? 'yazar' : 'çeker'}.`, act: 'team', extra: 'data-a="drawCard"' })}${secondary(hideScores(g, on) ? 'Oyun durumu' : 'Skor tablosu', 'sheet', 'data-v="scores"')}`,
      });
    }
    case 'kyoWrite':
      return kyoWriteView(ui, g, on, BACK, colorOf(g, g.current .actorId));
    case 'cardRead': {
      const t = g.current ;
      const card = cardOfTurn(t);
      if (!card) return screen({ kind: 'MASA', back: BACK, body: '<p class="center">Kart bulunamadı.</p>', footer: primary('Ana menü', 'home') });
      const actor = player(g, t.actorId);
      const next = !card.roles ? 'Okudum, devam' : g.settings.roleSelect === 'wheel' ? 'Okudum, çarka geç' : 'Okudum, rol seç';
      const veto =
        card.kyo && actor.vetoLeft > 0 && actsFor(on, t.actorId)
          ? `<button class="btn outline" data-act="team" data-a="kyoVeto">Veto: senaryoyu reddet (yeniden yazılsın)</button><p class="hint center">${esc(actor.name)}: 1 Veto hakkı · yalnızca şimdi</p>`
          : '';
      return screen({
        kind: 'MASA',
        title: `Okuyucu: ${nm(g, t.readerId)}`,
        back: BACK,
        help,
        body: `<article class="sc-card lv-${card.level}"><div class="sc-band">${card.kyo ? 'Kendin Yaz · ' : ''}${LEVEL_LABEL[card.level]} · ${card.durationMin} dk</div>
            <div class="sc-in"><h2>${esc(upper(card.title))}</h2><p class="sit">${esc(card.situation)}</p></div></article>
          ${card.roles ? `<h3>Roller</h3><ol class="roles">${card.roles.map((r, i) => `<li><span class="n">${i + 1}</span>${esc(r)}</li>`).join('')}</ol>` : '<p class="note">Bu senaryoda ayrı rol yok; roller olayın içinde yazılı. Çark ve rol seçimi atlanır.</p>'}
          ${card.kyo ? kyoUnfairRow(g, on) : ''}
          <p class="hint">${ekipIzni(g, on, t.actorId) ? 'Sesli okuyun.' : `${esc(nm(g, t.readerId))} sesli okuyor.`} ${card.twist ? 'Bu kartta bir Dönüş var; sahne ortasında gelecek.' : ''}</p>`,
        footer: `${ekipDugmesi(g, on, t.actorId, { ad: next, vekil: 'devam et', bekle: `Kart okununca ${ekipAdi(g, t.actorId)} devam eder.`, act: 'team', extra: 'data-a="cardDone"' })}${veto}`,
      });
    }
    case 'role':
      return roleView(ui, g, spinning, help, on);
    case 'secret':
      if (!on) return secretView(g, null);
    // eslint-disable-next-line no-fallthrough
    case 'secretGate': {
      if (on) {
        const t = g.current ;
        if (on.me === t.actorId) return secretView(g, on);
        if (on.proxyAs === t.actorId && on.proxyOpen) {
          // Sunucu hedefi bu telefondan gizler; vekâleten yapılan seçimi yerel kayıttan göster.
          return secretView({ ...g, current: { ...t, imitationTargetId: on.proxyPick } }, on);
        }
        if (on.proxyAs === t.actorId) return proxyGate(g, t.actorId, help);
        return waitScreen({
          title: t.roleNumber ? `Rol ${t.roleNumber}` : 'Hazırlık',
          back: BACK,
          help,
          who: { name: nm(g, t.actorId), color: colorOf(g, t.actorId) },
          lines: `<p>${t.roleNumber ? 'Rolünü okuyor ve gizli seçimini yapıyor.' : 'Senaryoyu okuyor ve gizli seçimini yapıyor.'}</p><p class="scene-title">${esc(roleLine(t))}</p>`,
          footer: proxyButton(g, on, t.actorId, 'telefonu ona ver'),
        });
      }
      const t = g.current ;
      return screen({
        kind: 'GİZLİ',
        back: 'pause',
        help,
        body: `<div class="gate">${lockIcon}<div class="to">SADECE ${esc(upper(nm(g, t.actorId)))} BAKSIN</div>
          <div class="who">${esc(nm(g, t.actorId))}</div>
          <p class="muted">Telefonu ${esc(dat(nm(g, t.actorId)))} ver.</p></div>`,
        footer: holdButton(`Ben ${nm(g, t.actorId)}`, 'team:openSecret'),
      });
    }
    case 'prep': {
      const t = g.current ;
      const sec = g.settings.timing === 'timed' ? PREP_SEC : PREP_UNTIMED_SEC;
      const left = Math.max(0, sec * 1000 - (now - ui.prepAt));
      return screen({
        kind: 'MASA',
        title: `Hazırlan, ${nm(g, t.actorId)}`,
        cls: 'centered',
        back: BACK,
        help,
        body: `${ring(left, sec * 1000, 'prep')}
          <p class="scene-title">${esc(roleLine(t))}</p>
          <p class="scene-sub">Okuyucu hazır: ${esc(nm(g, t.readerId))}</p>`,
        footer: ekipDugmesi(g, on, t.actorId, { ad: 'Hazırım, başlat', vekil: 'sahneyi başlat', bekle: `Sahneyi ${ekipAdi(g, t.actorId)} başlatır; süre bitince kendiliğinden başlar.`, act: 'startScene' }),
      });
    }
    case 'scene': {
      const t = g.current ;
      const card = cardOfTurn(t) ?? { title: 'Sahne', durationMin: 2, twist: undefined };
      const tm = sceneTiming(g, now);
      const timed = tm.remaining !== null;
      const shown = timed ? mmss(tm.remaining          ) : mmss(tm.elapsed);
      // Sahne sayacı (s.31): ilerleme halkası, son 30 sn mercan, Dönüş anı halkada işaret. Dakikasızda halka yalnız iz, süre ileri sayar.
      const clock = ring(timed ? (tm.remaining          ) : 0, timed ? tm.duration : 1, 'scene', {
        text: shown,
        cls: 'stage-ring',
        warnMs: timed ? 30_000 : undefined,
        still: !timed,
        mark: timed && card.twist ? 0.5 : null,
        markDone: g.clock.twistShown,
        sub: timed ? `${card.durationMin} dk` : 'geçen süre',
      });
      return screen({
        kind: 'MASA',
        title: upper(card.title),
        help,
        cls: 'stage is-dark',
        body: `<p class="center"><span class="chip on-dark">${esc(nm(g, t.actorId))} · ${esc(roleTag(t))}</span></p>
          ${clock}
          <p class="scene-sub" data-grace></p>
          ${timed && card.twist ? `<p class="ring-legend"><span class="mk-dot${g.clock.twistShown ? ' done' : ''}" aria-hidden="true"></span>${g.clock.twistShown ? 'Dönüş geldi' : 'İşarette Dönüş gelir'}</p>` : ''}
          ${timed || !ekipIzni(g, on, t.actorId) ? '' : '<p class="center muted">Dakikasız: bitirmek için Perde</p>'}`,
        footer: `${ekipDugmesi(g, on, t.actorId, { ad: 'Perde', vekil: 'perdeyi kapat', bekle: `${ekipAdi(g, t.actorId)} oynuyor; bitince puanlayacaksın.`, act: 'endScene', extra: 'data-by="curtain"' })}
          <button class="btn danger red-card" data-act="endScene" data-by="red">Kırmızı Kart</button>
          <div class="row">${g.settings.timing === 'untimed' && ekipIzni(g, on, t.actorId) ? `<button class="btn outline small" data-act="sheet" data-v="confirmUzadi">Uzadı</button>` : ''}
          <button class="btn outline small" data-act="pause">Duraklat</button></div>`,
      });
    }
    case 'voteInput':
      if (!on) return voteInputView(ui, g, g.current .voterIds[g.voteCursor], null);
    // eslint-disable-next-line no-fallthrough
    case 'voteGate': {
      const t = g.current ;
      if (on) {
        // Herkes kendi telefonunda, aynı anda oy verir (s.39).
        const pending = (id        ) => !on.voted.includes(id);
        if (on.proxyAs && t.voterIds.includes(on.proxyAs) && pending(on.proxyAs)) {
          return on.proxyOpen ? voteInputView(ui, g, on.proxyAs, on) : proxyGate(g, on.proxyAs, help);
        }
        if (on.me && t.voterIds.includes(on.me) && pending(on.me)) return voteInputView(ui, g, on.me, on);
        const rows = t.voterIds
          .map((id) => `<div class="member">${av(g, id)}<span class="nm">${esc(nm(g, id))}${id === on.me ? ' <small>(sen)</small>' : ''}</span>
            <span class="${pending(id) ? 'muted' : 'ok'}">${pending(id) ? (on.online[id] ? 'düşünüyor…' : 'bağlı değil') : '✓ oy verdi'}</span></div>`)
          .join('');
        const proxies = t.voterIds.filter((id) => pending(id)).map((id) => proxyButton(g, on, id, 'onun oyunu bu telefondan al')).join('');
        const role = on.me === t.actorId ? 'Rakipler sahneni puanlıyor.' : on.me && t.voterIds.includes(on.me) ? 'Oyun alındı. Diğerleri bekleniyor.' : 'Rakipler puanlıyor; takım arkadaşları oy vermez.';
        return screen({
          kind: 'MASA',
          title: `Oylar ${t.voterIds.length - t.voterIds.filter(pending).length} / ${t.voterIds.length}`,
          back: BACK,
          help,
          cls: 'is-dark',
          body: `<p class="center"><b>${esc(gen(nm(g, t.actorId)))} sahnesi</b></p><p class="center muted">${role}</p>
            <div class="card">${rows}</div><p class="hint center">Kimin kaç verdiği hiç gösterilmez.</p>`,
          footer: proxies || undefined,
        });
      }
      const voterId = t.voterIds[g.voteCursor];
      return screen({
        kind: 'GİZLİ',
        title: 'Telefonu ver',
        back: 'pause',
        help,
        body: `<div class="gate">${lockIcon}<div class="to">TELEFONU VER</div><div class="who">${esc(upper(nm(g, voterId)))}</div>
          <p>${esc(gen(nm(g, t.actorId)))} sahnesini puanlayacak. Başkası ekrana bakmasın.</p>
          <div class="pips" aria-hidden="true">${t.voterIds.map((_, i) => `<span class="${i <= g.voteCursor ? 'on' : ''}"></span>`).join('')}</div>
          <p class="muted">oylayıcı ${g.voteCursor + 1} / ${t.voterIds.length}</p></div>`,
        footer: holdButton(`Ben ${nm(g, voterId)}`, 'team:openVote'),
      });
    }
    case 'confirmInput':
      if (!on) return confirmInputView(g);
    // eslint-disable-next-line no-fallthrough
    case 'confirmGate': {
      if (on) {
        const t = g.current ;
        if (t.imitationTargetId && on.me === t.imitationTargetId) return confirmInputView(g);
        if (on.confirmFor && on.proxyAs === on.confirmFor) return on.proxyOpen ? confirmInputView(g) : proxyGate(g, on.confirmFor, help);
        const known = on.me === t.actorId && t.imitationTargetId ? nm(g, t.imitationTargetId) : null;
        return waitScreen({
          title: 'Taklit onayı',
          back: BACK,
          help,
          lines: `<p>${known ? `${esc(known)} sahnenin onu yansıtıp yansıtmadığını söylüyor.` : 'Taklit edilen kişi kendi telefonunda onay veriyor.'}</p><p class="muted">Oylar tamam.</p>`,
          footer: on.confirmFor ? proxyButton(g, on, on.confirmFor, 'onayı bu telefondan al') : undefined,
        });
      }
      const t = g.current ;
      const target = t.imitationTargetId ;
      return screen({
        kind: 'GİZLİ',
        back: 'pause',
        help,
        body: `<div class="gate">${lockIcon}<div class="to">${esc(upper(dat(nm(g, target))))} VER</div>
          <div class="who">${esc(nm(g, target))}</div>
          <p>Sana özel bir soru var. Başkası ekrana bakmasın.</p></div>`,
        footer: holdButton(`Ben ${nm(g, target)}`, 'team:openConfirm'),
      });
    }
    case 'turnResult': {
      const t = g.turns[g.turns.length - 1];
      const done = !g.golden && g.turnIndex >= totalTurns(g);
      const lastGolden = !!g.golden && g.golden.queue.length === 0;
      let imi = '';
      if (t.imitationTargetId) {
        const who = esc(nm(g, t.imitationTargetId));
        if (t.confirmation === 'uncomfortable') imi = `<p class="note center">Taklit iptal edildi (${who} rahatsız oldu). Jeton iade.</p>`;
        // Skorlar açıkken bonus ve tur toplamı tek kartta (iki satır): tur puanı + sıralama + düğme tek ekrana sığsın.
        else if (imitationSuccess(t)) imi = !hideScores(g, on) ? `<div class="bonus two"><span>Taklit ✓ ${who}</span><b>+${fmt1(imitationBonus(t))}</b><span class="bt">Tur toplamı</span><b class="bt">${fmt1(turnTotal(t))}</b></div>` : `<div class="bonus"><span>Taklit ✓ ${who}</span><b>Bonus</b></div>`;
        else imi = `<p class="note center">Taklit tutmadı (${who}). Jeton gitti, ceza yok.</p>`;
      }
      // Tur sonucu (skorlar açık: online ya da "Turlar arasında göster"): tek ekranda tur puanı, taklit, o ana kadarki sıralama.
      // "Gizli, sonda göster"de bu evre atlanır (main.ts); yalnız eski kayıt buraya düşer ve puan göstermez.
      const shown = !hideScores(g, on);
      return screen({
        kind: 'MASA',
        title: `${upper(gen(nm(g, t.actorId)))} TURU`,
        help,
        cls: 'res-screen',
        body: shown
          ? `<div class="score-hero"><div class="lbl">TUR PUANI</div><div class="big">${fmt1(turnScore(t))}<small class="of">/ ${scoreMax(g.settings)}</small></div><p class="muted">${soloIki(g) ? `Puanı ${esc(nm(g, t.votes[0]?.voterId ?? t.readerId))} verdi` : `${t.votes.length} rakibin ${scoringOf(g.settings) === 'criteria' ? 'toplam puan ' : ''}ortalaması`}</p></div>
          ${imi}
          ${strip(g)}
          ${critAvgs(t)}`
          : `<div class="score-hero"><div class="lbl">PUANLAR ALINDI</div><p class="muted">${t.votes.length} oyuncu ${esc(gen(nm(g, t.actorId)))} sahnesini puanladı.</p>
          <p class="hint">Skorlar ve kazanan oyun sonunda açıklanır.</p></div>
          ${imi}`,
        footer: `${on?.priv || ekipIzni(g, on, t.actorId) ? primary(done || lastGolden ? 'Sonuçları gör' : 'Sonraki tur', 'team', 'data-a="nextTurn"') : `<p class="hint center">${done || lastGolden ? 'Sonuçları' : 'Sonraki turu'} ${esc(ekipAdi(g, t.actorId))} ya da odayı kuran açar.</p>`}${shown && !on ? '' : secondary(shown ? 'Skor tablosu' : 'Oyun durumu', 'sheet', 'data-v="scores"')}`,
      });
    }
    case 'goldenPick': {
      const gd = g.golden ;
      const blocks = gd.teamIds
        .map((tid) => {
          const ps = g.players.filter((p) => p.teamId === tid);
          return `<div class="team-box" style="--c:${teamColor(teamIdx(g, tid))}"><b>${esc(teamName(g, tid))}</b>
            <div class="people">${ps.map((p) => `<button class="${ui.goldenPick[tid] === p.id ? 'on' : ''}" data-act="goldenPick" data-t="${tid}" data-id="${p.id}">${av(g, p.id)}${esc(p.name)}</button>`).join('')}</div></div>`;
        })
        .join('');
      const ready = gd.teamIds.every((tid) => ui.goldenPick[tid]);
      return screen({
        kind: 'MASA',
        title: 'Beraberlik',
        help,
        body: `${on ? '' : lastTurnStrip(g)}<div class="podium"><div class="crown">ALTIN TUR${gd.round > 1 ? ` · ${gd.round}` : ''}</div>
          <p>Puan, başarılı taklit ve en iyi tur da eşit. Her takımdan bir oyuncu yeni bir kartla sahne yapar, rakipler gizli oy verir.</p></div>
          ${blocks}`,
        footer: `<button class="btn primary" data-act="goldenStart" ${ready ? '' : 'disabled'}>Altın Turu başlat</button>`,
      });
    }
    case 'final':
      return finalView(g, help, on);
    default:
      return screen({ kind: 'MASA', body: `<p>Bilinmeyen durum: ${esc(g.phase)}</p>`, footer: primary('Ana menü', 'home') });
  }
}

function secretView(g          , on                  )         {
  const help = soloIki(g) ? SECRET_IKI : HELP.secret;
  const t = g.current ;
  const me = player(g, t.actorId);
  const canImitate = !t.golden && (me.imitationTokens > 0 || !!t.imitationTargetId);
  const others = g.players.filter((p) => p.id !== me.id);
  const people = others
    .map((p) => {
      const used = me.usedImitationTargets.includes(p.id);
      return `<button class="${t.imitationTargetId === p.id ? 'on' : ''}" data-act="team" data-a="setImitation" data-id="${p.id}" ${used ? 'disabled' : ''}>
        ${av(g, p.id)}${esc(p.name)}${used ? '<small>kullanıldı</small>' : ''}</button>`;
    })
    .join('');
  return screen({
    kind: 'GİZLİ',
    title: `Rolün, ${nm(g, me.id)}`,
    help,
    body: `<div class="card result"><div class="lbl">${t.roleNumber ? `ROL ${t.roleNumber}` : 'SENARYO'}</div><div class="val">${esc(t.roleNumber ? roleText(t, t.roleNumber) : (cardOfTurn(t)?.title ?? ''))}</div></div>
      ${canImitate ? `<h3>Taklit yap? (${me.imitationTokens} jeton)</h3>
        <p class="hint">Kimi taklit edeceksin? Sadece sen görürsün. ${others.every((p) => me.usedImitationTargets.includes(p.id)) ? 'Herkesi bir kez taklit ettin; bu turda “Taklit yok” ile devam et.' : 'Aynı kişiyi oyun boyunca bir kez taklit edebilirsin.'}</p>
        <div class="people">${people}<button class="none ${t.imitationTargetId ? '' : 'on'}" data-act="team" data-a="setImitation" data-id="">Taklit yok</button></div>
        ${t.imitationTargetId ? `<p class="center"><b>Taklit edilen: ${esc(nm(g, t.imitationTargetId))}</b> · 1 jeton harcanır</p>` : ''}`
        : `<p class="hint">${t.golden ? 'Altın Turda taklit yok.' : 'Taklit jetonun kalmadı.'}</p>`}`,
    footer: `${primary('Hazırım', 'team', 'data-a="secretDone"')}${on ? (on.proxyAs ? '<p class="hint center">Sonra telefonu geri ver</p>' : '') : '<p class="hint center">Sonra telefonu masaya bırak</p>'}`,
  });
}

function voteInputView(ui    , g          , voterId        , on                  )         {
  const help = HELP.voteInput;
  const t = g.current ;
  const needGuess = !t.golden;
  const crit = scoringOf(g.settings) === 'criteria';
  const filled = ui.crit.length === CRITERIA.length && ui.crit.every((v) => v !== null);
  const sum = ui.crit.reduce        ((a, v) => a + (v ?? 0), 0);
  const ready = (crit ? filled : ui.score !== null) && (!needGuess || ui.guess !== null);
  const others = g.players.filter((p) => p.id !== t.actorId);
  const asAttr = `data-as="${on && on.me !== voterId ? voterId : ''}"`;
  const hint = `<p class="hint center vote-hint">${on ? 'Oyunu yalnız sunucu görür; kimin kaç verdiği hiç gösterilmez.' : 'Gönderince ekran hemen gizlenir'}</p>`;
  if (crit) {
    // Puantajlı (s.11, s.32): tek ekran. Kriter başına 1-10 şerit (dolan kısım = puan), altında kısa soru; tahmin tek satır çip.
    const rows = CRITERIA.map((name, i) => {
      const v = ui.crit[i];
      const cells = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        .map((n) => `<button class="b${bandOf(n)}${v !== null && n <= v ? ' fill' : ''}${v === n ? ' on' : ''}" data-act="crit" data-i="${i}" data-v="${n}" aria-label="${esc(name)} ${n}" aria-pressed="${v === n}">${n}</button>`)
        .join('');
      return `<div class="c2"><div class="c2-h"><span class="c2-t"><b>${esc(name)}</b><span class="c2-q">${esc(CRIT_Q[i])}</span></span><span class="c2-v${v === null ? ' empty' : ''}">${v ?? '–'}</span></div>
        <div class="c2-strip" role="group" aria-label="${esc(name)}">${cells}</div></div>`;
    }).join('');
    const chips = needGuess
      ? `<div class="guess${others.length > 5 || others.reduce((a, p) => a + p.name.length, 0) > 36 ? ' many' : ''}"><h3>${esc(nm(g, t.actorId))} kimi taklit etti?</h3><div class="pick-chips">
          <button class="none${ui.guess === 'none' ? ' on' : ''}" data-act="guess" data-id="none">Taklit yoktu</button>
          ${others.map((p) => `<button class="${ui.guess === p.id ? 'on' : ''}" data-act="guess" data-id="${p.id}">${av(g, p.id, 'xs')}<span>${esc(p.name)}</span></button>`).join('')}</div></div>`
      : '';
    return screen({
      kind: 'GİZLİ',
      title: `${gen(nm(g, t.actorId))} sahnesi`,
      right: nm(g, voterId),
      help,
      cls: 'crit-screen',
      body: `<p class="crit-guide" aria-label="Puan rehberi"><span>1–3 zayıf</span><span>4–6 orta</span><span>7–8 iyi</span><span>9–10 çok iyi</span></p>
        <div class="c2-list">${rows}</div>${chips}`,
      footer: `<div class="vote-foot"><span class="crit-total" aria-label="Toplam"><b>${filled ? sum : sum || '–'}</b><span>/ 50</span></span>
        <button class="btn primary" data-act="submitVote" ${asAttr} ${ready ? '' : 'disabled'}>Gönder</button></div>${hint}`,
    });
  }
  const people = others
    .map((p) => `<button class="${ui.guess === p.id ? 'on' : ''}" data-act="guess" data-id="${p.id}">${av(g, p.id)}${esc(p.name)}</button>`)
    .join('');
  return screen({
    kind: 'GİZLİ',
    title: 'Beğeni puanın',
    right: nm(g, voterId),
    help,
    body: `<p class="center"><b>${esc(gen(nm(g, t.actorId)))} sahnesi</b></p>
      <div class="score-big${ui.score === null ? ' empty' : ''}">${ui.score ?? '–'}</div>
      <div class="grid10">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button class="${ui.score === n ? 'on' : ''}" data-act="score" data-v="${n}">${n}</button>`).join('')}</div>
      <p class="hint center">1 = zayıf · 10 = muhteşem</p>
      ${needGuess ? `<h3>${esc(nm(g, t.actorId))} kimi taklit etti?</h3>
        <div class="people">${people}<button class="none ${ui.guess === 'none' ? 'on' : ''}" data-act="guess" data-id="none">Taklit yoktu</button></div>` : ''}`,
    footer: `<button class="btn primary" data-act="submitVote" ${asAttr} ${ready ? '' : 'disabled'}>Gönder</button>${hint}`,
  });
}

function confirmInputView(g          )         {
  const help = HELP.confirmInput;
  const t = g.current ;
  return screen({
    kind: 'GİZLİ',
    help,
    body: `<div class="gate">${lockIcon}<div class="who q">${esc(nm(g, t.actorId))} bu sahnede seni taklit ediyordu.</div>
      <p class="muted">Sahne seni yansıttı mı?</p></div>`,
    footer: `<button class="btn primary" data-act="confirm" data-v="yes">Evet, beni yansıttı</button>
      <button class="btn outline" data-act="confirm" data-v="no">Hayır, benzemedi</button>
      <button class="btn danger" data-act="confirm" data-v="uncomfortable">Rahatsız oldum</button>
      <p class="hint center">Rahatsız dersen taklit iptal olur, jeton iade edilir.</p>`,
  });
}

/** Puantajlı turun kriter ortalamaları (s.32): kriter adı, çubuk, ortalama. Kapalı gelir; tur puanı ve sıralama tek ekrana sığsın. */
function critAvgs(t      )         {
  const avgs = criteriaAverages(t);
  if (!avgs) return '';
  return `<details class="card crit-avgs fold"><summary><h3>${t.votes.length === 1 ? 'Kriter puanları' : 'Kriter ortalamaları'}</h3></summary>${CRITERIA.map(
    (name, i) => `<div class="ca"><span class="ca-nm">${esc(name)}</span><span class="track"><span class="fill" style="width:${Math.round(avgs[i] * 10)}%"></span></span><b>${fmt1(avgs[i])}</b></div>`,
  ).join('')}</details>`;
}

function roleView(ui    , g          , spinning         , help        , on                  )         {
  const t = g.current ;
  const roles = cardOfTurn(t)?.roles ?? [];
  const r = g.role;
  const me = player(g, t.actorId);
  const mode = g.settings.roleSelect;
  // Online: Ana Oyuncunun düğmeleri yalnız onun telefonunda; Zor Rol / Rakip seçer'de rol listesi rakiplerde.
  const canA = actsFor(on, t.actorId);
  const rakibim = !!on && !!on.me && player(g, on.me).teamId !== me.teamId;
  // Rakiplerin hepsi kopuksa odayı kuran onların yerine seçer (room.ts effectivePid; kimin adına: rolAdina).
  const rVekil = !!on && !rakibim && rakipVekili(g, on, t.actorId);
  const canR = !on || rakibim || rVekil;
  const canPick = r.pickBy === 'rivals' ? canR : canA;
  const rivalsTeams = Array.from(new Set(g.players.filter((p) => p.teamId !== me.teamId).map((p) => teamName(g, p.teamId)))).join(', ');
  const pickList = (who        ) => `<p class="center"><b>${esc(who)}</b></p><div class="roles">${roles
    .map((x, i) => `<button class="${r.roleNumber === i + 1 ? 'on' : ''}" data-act="team" data-a="pickRole" data-n="${i + 1}" ${canPick ? '' : 'disabled'}><span class="n">${i + 1}</span>${esc(x)}</button>`)
    .join('')}</div>`;
  // Online'da her telefon kendi işini okur: seçecek rakip "siz seçin", oynayan "senin için", takım arkadaşı üçüncü kişi.
  const zorRol = rVekil
    ? `8 · ZOR ROL: ${tekCok(g, 'rakibin', 'rakiplerin')} yerine sen bir rol seç`
    : on && canR
    ? tekCok(g, `8 · ZOR ROL: ${dat(me.name)} sen bir rol seç`, `8 · ZOR ROL: ${dat(me.name)} siz bir rol seçin`)
    : on && on.me !== t.actorId
      ? `8 · ZOR ROL: rolü rakipler (${rivalsTeams}) seçer`
      : tekCok(g, `8 · ZOR ROL: ${rivalsTeams} senin için seçer`, `8 · ZOR ROL: rakipler (${rivalsTeams}) senin için seçer`);
  let body = '';
  let footer = '';
  if (mode === 'wheel' || r.wheel !== null) {
    body += wheel(ui.wheelFrom, ui.wheelTo);
    if (r.wheel === null) {
      footer = `<button class="btn primary" data-act="spin" ${spinning ? 'disabled' : ''}>${esc(me.name)}: ÇEVİR</button>`;
      if (mode === 'rival') footer += `<p class="hint center">${tekCok(g, 'Rol seçilmedi: çark çevriliyor.', 'Rakipler anlaşamadı: çark çevriliyor.')}</p>`;
    } else if (spinning) {
      footer = `<button class="btn primary" disabled>Dönüyor…</button>`;
    } else {
      if (r.wheel === 7) body += pickList(canA ? '7 · JOKER: rolünü sen seç' : `7 · JOKER: ${me.name} rolünü kendi seçer`);
      else if (r.wheel === 8) body += pickList(zorRol);
      else body += `<div class="card result rn-card"><span class="rn">${r.wheel}</span><span class="rn-tx"><span class="lbl">ROL</span><span class="val">${esc(roleText(t, r.roleNumber))}</span></span></div>`;
      if (mode === 'wheel' && me.vetoLeft > 0 && canA) {
        body += `<div class="row"><button class="btn outline small" data-act="team" data-a="veto" data-w="respin">Veto: yeniden çevir</button>
          <button class="btn outline small" data-act="team" data-a="veto" data-w="card">Veto: kartı değiştir</button></div>
          <p class="hint center">Veto jetonu: 1 hak · yalnızca şimdi</p>`;
      }
      footer = `<button class="btn primary" data-act="team" data-a="roleConfirm" ${r.roleNumber ? '' : 'disabled'}>Devam</button>`;
    }
  } else if (mode === 'self') {
    body += pickList(`Rolünü seç, ${me.name}`);
    footer = `<button class="btn primary" data-act="team" data-a="roleConfirm" ${r.roleNumber ? '' : 'disabled'}>Bu rolü oynayacağım</button>`;
  } else if (mode === 'rival') {
    if (r.roleNumber === null) {
      body += pickList(tekCok(g, `${rivalsTeams}, ${dat(me.name)} bir rol seçsin`, `Rakipler (${rivalsTeams}) ${dat(me.name)} bir rol seçsin`));
      // Çarka geçmeye rakipler karar verir (room.ts teamAllowed): online'da Ana Oyuncu düğme değil durum görür.
      footer = canR
        ? `<button class="btn outline" data-act="team" data-a="rivalsToWheel">${tekCok(g, 'Seçemedim, çarka geç', 'Anlaşamadık, çarka geç')}</button>`
        : `<p class="hint center">Rakipler ${esc(dat(me.name))} bir rol seçiyor…</p>`;
    } else {
      body += pickList(tekCok(g, `${rivalsTeams}, ${dat(me.name)} bir rol seçsin`, `Rakipler (${rivalsTeams}) ${dat(me.name)} bir rol seçsin`));
      footer = `<button class="btn primary" data-act="team" data-a="roleConfirm">Devam</button>
        ${me.roleChangeLeft > 0 ? `<button class="btn ghost" data-act="team" data-a="roleChange">Rol değiştir (${tekCok(g, 'rakip', 'rakipler')} yeniden seçer) · ${me.roleChangeLeft} hak</button>` : ''}`;
    }
  } else {
    body += `<div class="card result rn-card"><span class="rn">${r.roleNumber}</span><span class="rn-tx"><span class="lbl">SIRAYLA · ROL</span><span class="val">${esc(roleText(t, r.roleNumber))}</span></span></div>`;
    footer = `${primary('Devam', 'team', 'data-a="roleConfirm"')}
      ${me.roleChangeLeft > 0 ? `<button class="btn ghost" data-act="team" data-a="roleChange">Rol değiştir · ${me.roleChangeLeft} hak</button>` : ''}`;
  }
  if (on && !spinning && r.pickBy === 'rivals' && r.roleNumber === null) {
    // Seçim rakipte: seçecek telefon ne yapacağını, ötekiler kimi beklediğini okur (kopuk Ana Oyuncunun vekili de).
    if (canR) {
      footer = `<p class="hint center">${rVekil ? tekCok(g, 'Rakip bağlı değil: onun yerine bir role dokun.', 'Rakipler bağlı değil: yerlerine bir role dokun.') : tekCok(g, 'Listeden bir role dokun.', 'Anlaşıp bir role dokunun, ilk dokunuş geçerli.')}</p>${mode === 'rival' && r.wheel === null ? `<button class="btn outline" data-act="team" data-a="rivalsToWheel">${tekCok(g, 'Seçemedim, çarka geç', 'Anlaşamadık, çarka geç')}</button>` : ''}`;
    } else {
      footer = `<p class="hint center">${tekCok(g, 'Rakip', 'Rakipler')} ${on.me === t.actorId ? 'sana' : esc(dat(me.name))} bir rol seçiyor…</p>`;
    }
  } else if (on && !canA) {
    // Bu telefon Ana Oyuncu değil: onun düğmeleri yerine durum yazısı.
    if (spinning) {
      footer = '<p class="hint center">Dönüyor…</p>';
    } else {
      footer = `<p class="hint center">${esc(me.name)} ${r.wheel === null && (mode === 'wheel' || mode === 'rival') ? 'çarkı çevirecek' : 'rolünü onaylayacak'}…</p>${proxyButton(g, on, t.actorId, 'onun yerine sen devam et')}`;
    }
  }
  return screen({ kind: 'MASA', title: 'Rol', right: me.name, back: on ? 'onlineBack' : 'pause', help, body, footer });
}


/**
 * Tek telefon: tur sonu ekranı yerine sıradaki ekranın üstünde ince şerit (kullanıcı kuralı: ara ekran az).
 * Son tur iptal edildiyse (Kırmızı Kart, iptal) onu söyler. Puan sayısı yazmaz.
 */
function lastTurnStrip(g          )         {
  const t = g.turns[g.turns.length - 1];
  if (!t) return '';
  if (t.voided) {
    return doneStrip(t.endedBy === 'red' ? 'Kırmızı Kart: tur sayılmadı' : 'Tur iptal edildi', `${nm(g, t.actorId)} yeni kartla oynar`, 'off');
  }
  // Skorlar açıkken tur sonucu ekranı zaten gösterildi; şerit yalnız "Gizli, sonda göster"de.
  if (!t.votes.length || !scoresHidden(g.settings)) return '';
  let extra = 'puanlar oyun sonunda';
  if (t.imitationTargetId) {
    const who = nm(g, t.imitationTargetId);
    extra = t.confirmation === 'uncomfortable' ? `Taklit iptal (${who}), jeton iade` : imitationSuccess(t) ? `Taklit ✓ ${who}` : `Taklit tutmadı (${who})`;
  }
  return doneStrip(`${gen(nm(g, t.actorId))} sahnesi puanlandı`, extra);
}

/** Oyun sonu: tur tur döküm (tek telefonda skorlar bu ana kadar gizliydi). */
function turnLog(g          )         {
  const crit = scoringOf(g.settings) === 'criteria';
  let n = 0;
  const rows = g.turns
    .filter((t) => !t.voided)
    .map((t) => {
      if (!t.golden) n += 1;
      const notes           = [];
      if (t.imitationTargetId) notes.push(imitationSuccess(t) ? `Taklit ✓ ${nm(g, t.imitationTargetId)} +${fmt1(imitationBonus(t))}` : `Taklit ✗ ${nm(g, t.imitationTargetId)}`);
      const avgs = crit ? criteriaAverages(t) : null;
      if (avgs) notes.push(`Gerçek tepki ${fmt1(avgs[0])}`);
      return `<li><span class="rl-n">${t.golden ? 'Altın' : `${n}. tur`}</span><span class="rl-who">${av(g, t.actorId, 'xs')}<b>${esc(nm(g, t.actorId))}</b></span>
        <span class="rl-what">${esc(cardOfTurn(t)?.title ?? '')}${notes.length ? `<small>${esc(notes.join(' · '))}</small>` : ''}</span><b class="rl-sc">${fmt1(turnTotal(t))}</b></li>`;
    })
    .join('');
  return rows ? `<div class="card round-log"><h3>Tur tur</h3><ol>${rows}</ol></div>` : '';
}

function finalView(g          , help        , on                  )         {
  const rows = standings(g);
  const tied = tiedLeaders(rows);
  const tt = titles(g);
  const unequal = teamSizesUnequal(g);
  const solo = formatOf(g.settings) === 'solo';
  const crit = scoringOf(g.settings) === 'criteria';
  const rankOf = (i        )         => rows.findIndex((r) => compareStanding(r, rows[i]) === 0) + 1;
  const entityColor = (teamId        )         => (solo ? personColor(g, g.players.find((p) => p.teamId === teamId)?.id ?? '') : teamColor(teamIdx(g, teamId)));
  /** Takım rozeti (harf, takım rengi) ya da Tek Tek'te oyuncu avatarı. */
  const badge = (teamId        , size        )         => {
    if (solo) return av(g, g.players.find((p) => p.teamId === teamId)?.id ?? '', size);
    const c = teamColor(teamIdx(g, teamId));
    return `<span class="avatar ${size}${c === 'var(--violet)' ? '' : ' ink'}" style="--c:${c}">${esc(g.teams[teamIdx(g, teamId)]?.letter ?? '')}</span>`;
  };
  const podium              = rows.map((r, i) => ({ name: teamName(g, r.teamId), color: entityColor(r.teamId), badge: badge(r.teamId, 'sm'), value: r.score, shown: fmt1(r.score), rank: rankOf(i) }));
  const chips = [
    tt.actor ? `Yılın Aktörü: ${esc(nm(g, tt.actor.playerId))}` : '',
    tt.mimic ? `Taklit Ustası: ${esc(nm(g, tt.mimic.playerId))}` : '',
    tt.real ? `En Gerçek Tepki: ${esc(nm(g, tt.real.playerId))}` : '',
  ].filter(Boolean);
  const table = rows
    .map((r, i) => `<tr class="${rankOf(i) === 1 ? 'hl' : ''}"><td class="rank">${rankOf(i)}</td><td><span class="tname">${badge(r.teamId, 'xs')}${esc(teamName(g, r.teamId))}</span></td>
      <td class="num">${fmt1(r.score)}</td><td class="num">${r.imitations}</td></tr>`)
    .join('');
  const players = g.players
    .slice()
    .sort((a, b) => playerTotal(g, b.id) - playerTotal(g, a.id))
    .map((p) => `<tr><td class="av">${av(g, p.id, 'xs')}</td><td>${esc(p.name)}</td><td class="num">${fmt1(playerTotal(g, p.id))}</td></tr>`)
    .join('');
  return screen({
    kind: 'MASA',
    title: 'Sonuç',
    help,
    cls: 'is-dark final',
    body: `${finalHero({ winners: tied.map((id) => teamName(g, id)), rows: podium, titles: chips, note: g.endedEarly ? 'Oyun erken bitirildi; turlar eksik olabilir.' : undefined })}
      <div class="card flush">${crit || unequal ? `<p class="tcap">${crit ? `Puantajlı oyun: her tur 50 üzerinden${unequal ? '.' : `; ${solo ? 'oyuncu' : 'takım'} puanı turların toplamı.`}` : ''}${crit && unequal ? ' ' : ''}${unequal ? 'Takımlar eşit sayıda olmadığı için puan, tur başına ortalamadır.' : ''}</p>` : ''}<table class="table"><tr><th>#</th><th>${solo ? 'Oyuncu' : 'Takım'}</th><th class="num">Puan</th><th class="num">Taklit</th></tr>${table}</table></div>
      ${solo ? '' : `<h3>Oyuncular</h3><div class="card flush"><table class="table">${players}</table></div>`}
      ${on ? '' : turnLog(g)}`,
    footer: on
      ? on.priv
        ? `${primary('Yeniden oyna (aynı takımlar)', 'onlineRestart')}${secondary('Lobiye dön', 'onlineToLobby')}${secondary('Ana menü', 'sheet', 'data-v="onlineLeave"')}`
        : `<p class="hint center">Yeni oyunu odayı kuran başlatır.</p>${secondary('Ana menü', 'sheet', 'data-v="onlineLeave"')}`
      : `${primary('Yeniden oyna', 'replayTeam')}${secondary('Ana menü', 'quitToMenu')}`,
  });
}

function sheets(ui    , g          , on                  )         {
  if (!ui.sheet) return '';
  const wrap = (inner        ) => `<div class="overlay" data-act="closeSheet"><div class="sheet" data-stop>${inner}</div></div>`;
  switch (ui.sheet) {
    case 'pause':
      return wrap(`<h2>Duraklatıldı</h2>${on ? '<p class="hint">Oyun herkes için duraklatıldı; herhangi biri devam ettirebilir.</p>' : ''}
        ${primary('Devam et', 'resumeGame')}
        <div class="card"><b>Kural</b><p class="hint">${helpFor(g, hideScores(g, on))}</p></div>
        ${boundsBlock()}
        ${g.current && ['kyoWrite', 'cardRead', 'role', 'secretGate', 'secret', 'prep', 'scene'].includes(g.phase) ? (iptalIzni(g, on) ? `<button class="btn outline" data-act="sheet" data-v="confirmCancel">Turu iptal et (yeni kart)</button>` : `<p class="hint center">Turu ${esc(ekipAdi(g, g.current.actorId))} ya da odayı kuran iptal edebilir.</p>`) : ''}
        <button class="btn outline" data-act="sheet" data-v="scores">${hideScores(g, on) ? 'Oyun durumu' : 'Skor tablosu'}</button>
        ${!on || on.priv ? `<button class="btn danger" data-act="sheet" data-v="confirmEnd">Oyunu bitir</button>` : ''}
        ${on ? `<button class="btn ghost" data-act="sheet" data-v="onlineLeave">Ana menüye dön (oyun sürer)</button>` : `<button class="btn ghost" data-act="quitToMenu">Ana menüye dön (oyun kayıtlı kalır)</button>`}`);
    case 'scores': {
      if (hideScores(g, on)) {
        // "Gizli, sonda göster": skorlar oyun sonuna kadar gizli; yalnız tur, jeton ve veto durumu.
        const sRows = g.players
          .map((p) => `<tr><td>${esc(p.name)}</td><td class="num">${p.imitationTokens}</td><td class="num">${p.vetoLeft}</td></tr>`)
          .join('');
        return wrap(`<h2>Oyun durumu</h2><div class="card flush"><table class="table"><tr><th>Oyuncu</th><th class="num">Taklit j.</th><th class="num">Veto</th></tr>${sRows}</table></div>
          <p class="hint">Turlar: ${g.turnIndex} / ${totalTurns(g)} · Skorlar oyun sonunda açıklanır.</p>
          ${primary('Oyuna dön', 'closeSheet')}`);
      }
      const teamRows = g.teams
        .map((t, i) => `<tr><td><span class="tname"><span class="avatar xs" style="--c:${teamColor(i)}">${t.letter}</span>${esc(t.name)}</span></td><td class="num">${fmt1(teamScore(g, t.id))}</td></tr>`)
        .join('');
      const pRows = g.players
        .map((p) => `<tr><td>${esc(p.name)}</td><td class="num">${fmt1(playerTotal(g, p.id))}</td><td class="num">${p.imitationTokens}</td><td class="num">${p.vetoLeft}</td></tr>`)
        .join('');
      return wrap(`<h2>Skor</h2><div class="card flush"><table class="table">${teamRows}</table></div>
        <div class="card flush"><table class="table"><tr><th>Oyuncu</th><th class="num">Puan</th><th class="num">Taklit j.</th><th class="num">Veto</th></tr>${pRows}</table></div>
        <p class="hint">Turlar: ${g.turnIndex} / ${totalTurns(g)}${scoringOf(g.settings) === 'criteria' ? ' · Puantajlı: tur puanı 50 üzerinden' : ''}</p>
        ${primary('Oyuna dön', 'closeSheet')}`);
    }
    case 'confirmCancel':
      // Sayfa açıkken yetki gidebilir (kuran geri bağlandı).
      if (!iptalIzni(g, on)) return wrap(`<h2>Turu iptal et?</h2><p>Bunu yalnız oynayan takım ya da odayı kuran yapabilir.</p>${secondary('Kapat', 'closeSheet')}`);
      return wrap(`<h2>Turu iptal et?</h2><p>Tur sayılmaz, aynı oyuncu yeni bir kartla oynar. Taklit jetonu iade edilir.</p>
        <button class="btn danger" data-act="endScene" data-by="cancel">Evet, iptal et</button>${secondary('Vazgeç', 'closeSheet')}`);
    case 'confirmEnd':
      return wrap(`<h2>Oyunu bitir?</h2><p>Kalan turlar oynanmaz, şimdiki skorla sonuç gösterilir.</p>
        <button class="btn danger" data-act="team" data-a="endGame">Evet, bitir</button>${secondary('Vazgeç', 'closeSheet')}`);
    case 'confirmUzadi':
      return wrap(`<h2>Uzadı mı?</h2><p>${tekCok(g, 'Öbür oyuncu “Uzadı” diyorsa sahne biter.', 'Rakip oyuncuların çoğunluğu (yarısından fazlası) “Uzadı” diyorsa sahne biter.')}</p>
        <button class="btn primary" data-act="endScene" data-by="uzadi">Evet, çoğunluk uzadı diyor</button>${secondary('Vazgeç', 'closeSheet')}`);
    case 'confirmQuit':
      return wrap(`<h2>Ana menüye dön?</h2><p>Oyun kayıtlı kalır; menüden devam edebilirsin.</p>
        ${primary('Ana menü', 'quitToMenu')}${secondary('Vazgeç', 'closeSheet')}`);
    default:
      return '';
  }
}

function twistOverlay(ui    , g          )         {
  if (!ui.twistOpen || g.phase !== 'scene' || !g.current) return '';
  const card = cardOfTurn(g.current);
  if (!card?.twist) return '';
  return `<div class="twist"><div class="w">DÖNÜŞ</div><div class="t">${esc(card.twist)}</div>
    <p>Okuyucu sesli okur. Sayaç durmaz.</p>
    <button class="btn primary" data-act="closeTwist">Sahneye devam</button></div>`;
}

export { acc };
