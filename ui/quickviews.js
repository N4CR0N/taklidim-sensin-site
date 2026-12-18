// Hızlı Rol ekranları (s.34).
                                                    
                                     
import { QUICK_BY_ID } from './state.js?v=e8c6bcf0';
import { avatar, doneStrip, esc, finalHero, fmt1, gen, holdButton, lockIcon, primary, ring, scoreBars, scoresHidden, screen, secondary, upper } from './common.js?v=e8c6bcf0';
import { currentVoter, PREP_SEC, VOTE_WINDOW_MS } from '../engine/quickrole.js?v=e8c6bcf0';
import { QUICK_SCENARIOS, quickAverages, quickTotals, quickWinner } from '../engine/rules.js?v=e8c6bcf0';

/** Hızlı Rol iki oyuncu: mercan ve turkuaz (senaryo kartındaki taraf renkleri). */
const SIDE_COLORS = ['#FF5A5F', '#17B8A6'];
import { ctxOf, netBanner, waitScreen } from './onlineviews.js?v=e8c6bcf0';

const REL                         = { ebeveyn: 'Ebeveyn ↔ Evlat', arkadas: 'Arkadaş ↔ Arkadaş', partner: 'Partner ↔ Partner' };

const HELP                         = {
  card: 'Kart olayı ve iki rolü verir. Herkes kendi rolünü oynar ama karşısındakinin konuşması ve tavırlarıyla; puanı karşısındaki verir.',
  prep: 'Hazırlık 10 sn. Karşındakinin sözlerini, ses tonunu, jestlerini düşün. Abartı serbest, alay yok.',
  scene: 'İkiniz aynı anda oynarsınız. Süre bitince puanlamaya geçilir; erken biterse “Sahne bitti”ye basın. Kırmızı Kart veya “Rahatsız oldum” sahneyi iptal eder, ceza yok.',
  voteGate: 'Oy gizli. Sırayla: önce biri, sonra telefon diğerine geçer.',
  voteInput: '5 saniyede bir sayıya dokun. Basmazsan oy otomatik 10 gider.',
  roundResult: '10 rol (5 senaryo × 2 rol) sonunda toplam puanı yüksek olan kazanır.',
  final: 'Eşitlikte Altın Sahne oynanır. Unvan: Taklit Ustası.',
};

                
                
                
               
                 
 

/** Bu senaryoda kim hangi rolü oynuyor. */
export function sides(g           )               {
  const sc = g.scenarios[g.scenarios.length - 1];
  const card = QUICK_BY_ID[sc.cardId];
  const a = sc.roleAPlayer;
  const b = (1 - a)         ;
  const labelA = g.relation === 'ebeveyn' ? 'EVLAT' : g.relation === 'arkadas' ? 'ARKADAŞ A' : 'PARTNER A';
  const labelB = g.relation === 'ebeveyn' ? 'EBEVEYN' : g.relation === 'arkadas' ? 'ARKADAŞ B' : 'PARTNER B';
  const sA       = { player: a, label: labelA, role: card.roleA, stage: card.childStage };
  const sB       = { player: b, label: labelB, role: card.roleB };
  return a === 0 ? [sA, sB] : [sB, sA];
}

const nm = (g           , i        )         => g.players[i].name;

/** Rolü kimin tarzıyla oynayacağı: "Said gibi oyna: sesi, jestleri, lafları". */
function styleLine(g           , i       )         {
  if (!g.imitation) return 'Kendi tarzınla oyna';
  const other = nm(g, 1 - i);
  const who = g.relation === 'ebeveyn' ? `${i === g.parentIndex ? 'evladın' : 'ebeveynin'} ${other}` : other;
  return `…ama ${who} gibi oyna: sesi, jestleri, lafları`;
}

/** Kartın altındaki tek satırlık "ne yapıyoruz" açıklaması. */
function howLine(g           )         {
  return g.imitation
    ? 'İkiniz bu olayı aynı anda, karşılıklı oynarsınız. Herkes kendi rolündedir ama karşısındakinin kılığında. Sahne bitince herkes, karşısındakinin kendisini ne kadar iyi yansıttığını puanlar.'
    : 'İkiniz bu olayı aynı anda, karşılıklı oynarsınız. Sahne bitince herkes, karşısındakinin rolünü ne kadar inandırıcı oynadığını puanlar.';
}

function duo(g           )         {
  const ss = sides(g);
  return `<div class="duo">${ss
    .map(
      (s, i) => `<div class="side s${i}"><span class="who">${esc(upper(nm(g, s.player)))} OYNAR</span>
        <span class="role">${esc(s.label)}${s.stage ? ` <span class="chip">${esc(s.stage)}</span>` : ''}</span>
        <span>${esc(s.role)}</span><span class="imi">${esc(styleLine(g, s.player))}</span></div>`,
    )
    .join('')}</div>`;
}

/** Hazırlık ve sahne ekranında kısa hatırlatma: kim, hangi rol, kimin gibi. */
function roleList(g           )         {
  return `<div class="roles">${sides(g)
    .map(
      (s) => `<div class="rl"><b>${esc(nm(g, s.player))}</b>: ${esc(s.role)}${s.stage ? ` <span class="chip">${esc(s.stage)}</span>` : ''}
        <span class="imi">${esc(styleLine(g, s.player))}</span></div>`,
    )
    .join('')}</div>`;
}

export function quickGameView(ui    , g           , now        )         {
  return netBanner(ui) + quickPhaseView(ui, g, now);
}

function quickPhaseView(ui    , g           , now        )         {
  const on = ctxOf(ui);
  const BACK = on ? 'onlineBack' : 'askQuit';
  const help = HELP[g.phase];
  const sc = g.scenarios[g.scenarios.length - 1];
  const card = QUICK_BY_ID[sc.cardId];
  const regularDone = g.scenarios.filter((s) => !s.golden).length;
  const label = sc.golden ? 'Altın Sahne' : `${regularDone} / ${QUICK_SCENARIOS}`;
  switch (g.phase) {
    case 'card':
      return screen({
        kind: 'MASA',
        title: 'Senaryo',
        right: label,
        back: BACK,
        help,
        body: `${on ? '' : prevStrip(g)}<article class="sc-card lv-quick"><div class="sc-band">${esc(REL[g.relation])}</div>
            <div class="sc-in"><h2>${esc(upper(card.title))}</h2><p class="sit">${esc(card.situation)}</p></div></article>
          ${duo(g)}
          <p class="how">${esc(howLine(g))}</p>
          ${g.relation === 'ebeveyn' ? '<p class="hint">Rol takası: ebeveyn evladı, evlat ebeveyni oynar. Okul düzeyi yalnız Evlat rolünde yazar.</p>' : ''}`,
        footer: `${primary('Hazırız', 'q', 'data-a="ready"')}${secondary('Bu kartı geç', 'qCancel')}`,
      });
    case 'prep': {
      const left = Math.max(0, PREP_SEC * 1000 - (now - ui.prepAt));
      return screen({
        kind: 'MASA',
        title: 'Reels hazırlığı',
        back: BACK,
        help,
        body: `<div class="row" style="align-items:center"><div class="frame916">9:16<br>dikey çerçeve</div>
            <div>${ring(left, PREP_SEC * 1000, 'qprep')}</div></div>
          <p class="scenario-mini"><b>${esc(card.title)}:</b> ${esc(card.situation)}</p>
          ${roleList(g)}
          <p class="hint center">${g.imitation ? 'Karşındakinin konuşmasını, ses tonunu, jestlerini düşün. ' : ''}Sahne ${g.durationSec} sn · Uygulama kendiliğinden kayıt yapmaz; kamera yalnız sen kamera düğmesine basarsan açılır ve video telefonunda kalır.</p>`,
        footer: primary('3, 2, 1 … Başlat', 'qStart'),
      });
    }
    case 'scene': {
      const left = Math.max(0, g.durationSec * 1000 - (now - (g.clock.startedAt ?? now)));
      return screen({
        kind: 'MASA',
        title: upper(card.title),
        help,
        cls: 'stage is-dark qscene',
        body: `<p class="scene-sub"><b>Oynayın.</b> ${esc(card.situation)}</p>
          ${ring(left, g.durationSec * 1000, 'qscene', { text: String(Math.max(0, Math.ceil(left / 1000))), cls: 'stage-ring q', warnMs: QUICK_WARN_MS, sub: 'saniye' })}
          ${roleList(g)}
          <p class="hint center q-hint">Süre bitince puanlamaya geçilir. Erken biterse “Sahne bitti”ye basın.</p>`,
        kamera: `${card.title}: ${card.situation}`,
        footer: `${primary('Sahne bitti', 'q', 'data-a="sceneEnd"')}<button class="btn danger red-card" data-act="qCancel">Kırmızı Kart</button>`,
      });
    }
    case 'voteGate': {
      if (on) {
        // İkisi aynı anda, kendi telefonunda oy verir (s.39). 5 saniye sunucu saatiyle.
        const me = on.me === '0' || on.me === '1' ? (Number(on.me)         ) : null;
        const opened = on.voteOpenedAt ?? now;
        const left = VOTE_WINDOW_MS - (now - opened);
        if (me !== null && !on.voted.includes(String(me)) && left > -800) {
          const other = nm(g, 1 - me);
          const q = g.imitation ? `${esc(other)} seni ne kadar iyi yansıttı?` : `${esc(other)} rolünü ne kadar inandırıcı oynadı?`;
          return screen({
            kind: 'GİZLİ',
            title: nm(g, me),
            help: HELP.voteInput,
            body: `<p class="ask">${q}</p>
              ${ring(Math.max(0, left), VOTE_WINDOW_MS, 'qvote')}
              <div class="grid10">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button data-act="qVote" data-v="${n}">${n}</button>`).join('')}</div>
              <p class="hint center">5 saniyede basmazsan oy otomatik 10 gider. ${esc(other)} de şu an seni puanlıyor.</p>`,
          });
        }
        return waitScreen({
          title: 'Oylar',
          back: BACK,
          help,
          lines: `<p>${me !== null && on.voted.includes(String(me)) ? 'Oyun alındı.' : 'Oy süresi doldu.'} Sonuç birazdan.</p>`,
        });
      }
      const v = currentVoter(g);
      return screen({
        kind: 'GİZLİ',
        back: BACK,
        help,
        body: `<div class="gate">${lockIcon}<div class="to">TELEFONU VER</div><div class="who">${esc(upper(nm(g, v)))}</div>
          <p>Oy gizli. 5 saniyen olacak.</p>
          <div class="pips" aria-hidden="true"><span class="on"></span><span class="${g.voteCursor >= 1 ? 'on' : ''}"></span></div>
          <p class="muted">oy ${g.voteCursor + 1} / 2</p></div>`,
        footer: holdButton(`Ben ${nm(g, v)}`, 'qOpenVote'),
      });
    }
    case 'voteInput': {
      const v = currentVoter(g);
      const other = nm(g, 1 - v);
      const left = VOTE_WINDOW_MS - (now - (g.voteOpenedAt ?? now));
      const q = g.imitation ? `${esc(other)} seni ne kadar iyi yansıttı?` : `${esc(other)} rolünü ne kadar inandırıcı oynadı?`;
      return screen({
        kind: 'GİZLİ',
        title: nm(g, v),
        help,
        body: `<p class="ask">${q}</p>
          ${ring(left, VOTE_WINDOW_MS, 'qvote')}
          <div class="grid10">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button data-act="qVote" data-v="${n}">${n}</button>`).join('')}</div>
          <p class="hint center">5 saniyede basmazsan oy otomatik 10 gider. Oy gizli${g.imitation ? ' · taklit edilen puanlar' : ''}.</p>`,
      });
    }
    case 'roundResult': {
      const [t0, t1] = quickTotals(g, sc.golden);
      const autos = [0, 1]
        .filter((i) => sc.auto[i])
        .map((i) => `<p class="notice">${esc(gen(nm(g, 1 - i)))} oyu otomatik 10 gitti.</p>`)
        .join('');
      const isLast = !sc.golden && regularDone >= QUICK_SCENARIOS;
      // Skorlar açık (online ya da "Turlar arasında göster"): bu sahnenin puanları + toplam tek ekranda.
      const shown = !!on || !scoresHidden(g);
      return screen({
        kind: 'MASA',
        title: sc.golden ? 'Altın Sahne sonucu' : `Senaryo ${regularDone} / ${QUICK_SCENARIOS}`,
        back: BACK,
        help,
        body: `${
          shown
            ? `<div class="vs">${[0, 1]
                .map((i) => `<div class="card p${i}"><div class="nm">${esc(nm(g, i))}</div><div class="pt">${sc.received[i] ?? '-'}</div><p class="hint">bu sahne</p></div>`)
                .join('')}</div>`
            : // Tek telefon: puanlar ve toplam oyun sonuna kadar gizli (son ekranda açılır).
              `<div class="score-hero"><div class="lbl">OYLAR ALINDI</div><p class="muted">Puanlar oyun sonunda açılır.</p></div>`
        }
          ${shown ? autos : ''}
          ${g.remind ? `<div class="notice"><b>Hızlı karar ver.</b> ${on ? 'Üst üste 3 oy otomatik 10 gitti.' : 'Süre dolarsa oy kendiliğinden verilir.'}</div>` : ''}
          ${
            shown
              ? scoreBars(
                  'Toplam',
                  [t0, t1].map((v, i) => ({ name: nm(g, i), color: i === 0 ? 'var(--coral)' : 'var(--teal)', badge: upper(nm(g, i).trim().charAt(0) || '?'), value: v, shown: String(v) })),
                )
              : ''
          }`,
        footer: primary(isLast || sc.golden ? 'Sonucu gör' : 'Sonraki senaryo', 'q', 'data-a="next"'),
      });
    }
    case 'final': {
      const [t0, t1] = quickTotals(g);
      const w = quickWinner(g);
      const [a0, a1] = quickAverages(g);
      const name = (i        ) => (ui.hideNames ? (i === 0 ? 'Oyuncu 1' : 'Oyuncu 2') : nm(g, i));
      const golden = g.scenarios.filter((s) => s.golden).length;
      const tot = [t0, t1];
      // Kürsü sırası: kazanan önde; berabere kalınırsa ikisi de 1.
      const order = w === 1 ? [1, 0] : [0, 1];
      const rows = order.map((i, k) => ({ name: name(i), color: SIDE_COLORS[i], badge: avatar(name(i), SIDE_COLORS[i], 'sm'), value: tot[i], shown: String(tot[i]), rank: w === null ? 1 : k + 1 }));
      return screen({
        kind: 'MASA',
        title: '10 ROL TAMAM',
        help,
        cls: 'is-dark final',
        body: `${finalHero({ winners: w === null ? [name(0), name(1)] : [name(w)], rows, titles: w !== null && g.imitation ? [`Taklit Ustası: ${esc(name(w))}`] : [] })}
          <div class="vs">${[0, 1]
            .map((i) => `<div class="card p${i} ${w === i ? 'w' : ''}"><div class="nm">${esc(name(i))}</div><div class="pt">${i === 0 ? t0 : t1}</div><p class="hint">ortalama ${fmt1(i === 0 ? a0 : a1)}</p></div>`)
            .join('')}</div>
          ${golden ? `<p class="hint center">Eşitlik ${golden} Altın Sahne ile bozuldu.</p>` : ''}
          ${on ? '' : scenarioLog(g, name)}
          <p class="hint center">Puan = ${g.imitation ? 'taklit kalitesi' : 'inandırıcılık'} (rakibin verdiği). Reels için ekran görüntüsü al; paylaşmadan önce ikinizin de izni olsun.</p>
          <button class="btn ghost" data-act="toggleNames">${ui.hideNames ? 'İsimleri göster' : 'İsimleri gizle'}</button>`,
        footer: on
          ? on.priv
            ? `${primary('Yeni 10 rol', 'onlineRestart')}${secondary('Lobiye dön', 'onlineToLobby')}${secondary('Ana menü', 'sheet', 'data-v="onlineLeave"')}`
            : `<p class="hint center">Yeni oyunu odayı kuran başlatır.</p>${secondary('Ana menü', 'sheet', 'data-v="onlineLeave"')}`
          : `${primary('Yeni 10 rol', 'replayQuick')}${secondary('Ana menü', 'quitToMenu')}`,
      });
    }
    default:
      return screen({ kind: 'MASA', body: '', footer: primary('Ana menü', 'home') });
  }
}

/** Sahne sayacının mercana döndüğü kalan süre (Hızlı Rol sahneleri 15-60 sn; eski davranış: son 5 sn). */
const QUICK_WARN_MS = 5000;

/**
 * Tek telefon: "OYLAR ALINDI" ekranı yerine sıradaki senaryo kartının üstünde ince şerit.
 * "Hızlı karar ver" hatırlatması da buraya gelir (motor `next` ile `remind`i siler; seri `autoTenStreak`te durur).
 */
function prevStrip(g           )         {
  if (g.scenarios.length < 2) return '';
  const prev = g.scenarios[g.scenarios.length - 2];
  const n = g.scenarios.slice(0, -1).filter((s) => !s.golden).length;
  // Skorlar açıkken sonuç ekranı zaten gösterildi: şerit yalnız "Gizli, sonda göster"de.
  if (!scoresHidden(g)) return '';
  const strip = doneStrip(prev.golden ? 'Altın Sahne puanlandı' : `Senaryo ${n} puanlandı`, 'puanlar oyun sonunda');
  const slow = g.players.some((p) => p.autoTenStreak >= 3);
  return strip + (slow ? '<div class="notice"><b>Hızlı karar ver.</b> Süre dolarsa oy kendiliğinden 10 gider.</div>' : '');
}

/** Oyun sonu: senaryo senaryo döküm (tek telefonda puanlar bu ana kadar gizliydi). */
function scenarioLog(g           , name                       )         {
  let n = 0;
  const rows = g.scenarios
    .filter((s) => s.received[0] !== null && s.received[1] !== null)
    .map((s) => {
      if (!s.golden) n += 1;
      const pts = [0, 1].map((i) => `${esc(name(i))} ${s.received[i]}${s.auto[i] ? ' (oto)' : ''}`).join(' · ');
      return `<li><span class="rl-n">${s.golden ? 'Altın' : `${n}. sahne`}</span><span class="rl-what">${esc(QUICK_BY_ID[s.cardId]?.title ?? '')}<small>${pts}</small></span></li>`;
    })
    .join('');
  return rows ? `<div class="card round-log"><h3>Sahne sahne</h3><ol>${rows}</ol></div>` : '';
}

/** Hızlı Rol "3, 2, 1 … Başlat": hazırlıktan sonra tam ekran geri sayım; sayı sayaç tıkıyla güncellenir (main.ts). */
export function countdownOverlay(n        , taze = true)         {
  return `<div class="countdown" role="status" aria-live="assertive"><div class="cd-n${taze ? ' atis' : ''}" data-clock="qcount">${n}</div><p>Kamera hazır mı?</p></div>`;
}

export function quickSheets(ui    )         {
  if (ui.sheet !== 'confirmQuit') return '';
  return `<div class="overlay" data-act="closeSheet"><div class="sheet" data-stop><h2>Ana menüye dön?</h2><p>Oyun kayıtlı kalır; menüden devam edebilirsin.</p>
    ${primary('Ana menü', 'quitToMenu')}${secondary('Vazgeç', 'closeSheet')}</div></div>`;
}
