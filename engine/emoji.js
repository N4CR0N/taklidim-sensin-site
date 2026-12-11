// Emoji durum makinesi. Saf: (oyun, eylem) -> yeni oyun. Meme / Tek Cümle ile aynı kalıp: phase, reduce, `now` taşıyan eylemler.
//
// Akış: turnIntro (sıra kimde, hakem kim; arayüz 3-2-1 sayar, sonra `start`) -> play (emoji çıkar, hakem ✓/✗ basar, her işaret
// sıradaki emojiyi getirir; süre bitince tur sona erer) -> turnResult (hakem ✓↔✗ çevirebilir; "Gizli, sonda göster"de atlanır,
// bkz. emojiSkipResult) -> ... -> final.
//
// Süre: Takımlı sahne saatiyle aynı kalıp (startedAt / pausedAt / pausedTotal). Duraklatmada süre durur; geçen süre
// `pausedAt ?? now` ile hesaplanır. Süre bitiminden sonra gelen işaret kaydedilmez, tur biter.
//
// Online için: işaret `{ emojiId, ok }`; çoklu hakem oyu sonra işarete `votes` eklenerek getirilebilir (motor `ok`u oyların
// çoğunluğundan türetir). Şimdi yalnız tek telefon.
                                                                                                                     
import { shuffle } from './rng.js?v=ea45c196';
import { cleanText } from './kyo.js?v=ea45c196';
import { EMOJI } from '../data/emoji.js?v=ea45c196';

export const EMOJI_MIN_PLAYERS = 2;
export const EMOJI_MAX_PLAYERS = 12;
export const EMOJI_ROUNDS_MAX = 3;
export const EMOJI_DURATIONS              = [30, 60];

                             
                  
                          
 

export function validateEmoji(s            )                {
  const names = s.names.map((n) => String(n ?? '').trim()).filter(Boolean);
  if (names.length < EMOJI_MIN_PLAYERS) return 'En az 2 oyuncu gerekir.';
  if (names.length > EMOJI_MAX_PLAYERS) return `En fazla ${EMOJI_MAX_PLAYERS} oyuncu.`;
  if (new Set(names.map((n) => n.toLocaleLowerCase('tr'))).size !== names.length) return 'İki oyuncunun adı aynı olamaz.';
  const st = s.settings;
  if (!EMOJI_DURATIONS.includes(st.durationSec)) return 'Süre 30 ya da 60 saniye olmalı.';
  if (!Number.isInteger(st.rounds) || st.rounds < 1 || st.rounds > EMOJI_ROUNDS_MAX) return `Tur sayısı 1-${EMOJI_ROUNDS_MAX} arası olmalı.`;
  return null;
}

const emptyClock = () => ({ startedAt: null, pausedAt: null, pausedTotal: 0, lastAt: null });

/** Kayıtlı kurulum taslağı (localStorage): eksik/bozuk alan varsayılana döner, süre 30/60'a, tur 1-3'e indirilir. Taslak yoksa null. */
export function cleanEmojiSetup(raw         )                    {
  const e = raw                                                                              ;
  if (!e || !Array.isArray(e.names) || e.names.length < 2 || !e.settings || typeof e.settings !== 'object') return null;
  const rounds = Math.round(Number(e.settings.rounds));
  return {
    names: e.names.map((n) => String(n ?? '')).slice(0, EMOJI_MAX_PLAYERS),
    settings: {
      durationSec: e.settings.durationSec === 30 ? 30 : 60,
      rounds: rounds >= 1 && rounds <= EMOJI_ROUNDS_MAX ? rounds : 2,
      ...(e.settings.scores === 'hidden' ? { scores: 'hidden'          } : {}),
    },
  };
}

export function createEmojiGame(setup            , seed        , cards              = EMOJI)            {
  const players                = setup.names
    .map((n) => cleanText(n, 16))
    .filter(Boolean)
    .map((name, i) => ({ id: `p${i}`, name }));
  const pool = cards.map((c) => c.id);
  const [deck, rng] = shuffle(pool, seed);
  return {
    mode: 'emoji',
    version: 1,
    rng,
    settings: { ...setup.settings },
    players,
    turnIndex: 0,
    turns: [],
    current: null,
    showing: null,
    deck,
    pool,
    clock: emptyClock(),
    phase: 'turnIntro',
    endedEarly: false,
  };
}

const PHASES               = ['turnIntro', 'play', 'turnResult', 'final'];
const asInt = (v         , min        , max        , dflt        )         => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
};
const asTime = (v         )                => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);

/**
 * Kayıttan okunan oyunu güvenli şekle getirir. Bozuksa null.
 * Eski/yarım kayıt: ayarlar yeniden kurulur, bilinmeyen deste kimlikleri atılır; duraklatılmamış `play` evresi,
 * son işlem anında duraklatılmış açılır (arkada geçen süre sayılmaz).
 */
export function normalizeEmojiGame(g           , cards              = EMOJI)                   {
  if (!g || g.mode !== 'emoji' || g.version !== 1 || !Array.isArray(g.players) || !g.players.length || !Array.isArray(g.turns)) return null;
  if (!PHASES.includes(g.phase)) return null;
  const known = new Set(cards.map((c) => c.id));
  const players                = [];
  for (const p of g.players) {
    const name = cleanText(p?.name, 16);
    if (!p || typeof p.id !== 'string' || !p.id || !name) return null;
    players.push({ id: p.id, name });
  }
  if (new Set(players.map((p) => p.id)).size !== players.length) return null;
  const ids = new Set(players.map((p) => p.id));
  const fixTurn = (t           )                   => {
    if (!t || !ids.has(t.actorId) || !ids.has(t.judgeId) || !Array.isArray(t.marks)) return null;
    const marks              = [];
    for (const m of t.marks) {
      if (!m || typeof m.emojiId !== 'string' || typeof m.ok !== 'boolean') return null;
      marks.push({ emojiId: m.emojiId, ok: m.ok });
    }
    return { index: asInt(t.index, 0, 10_000, 0), actorId: t.actorId, judgeId: t.judgeId, marks };
  };
  const turns = g.turns.map(fixTurn);
  if (turns.some((t) => !t)) return null;
  const settings                = {
    durationSec: g.settings?.durationSec === 30 ? 30 : 60,
    rounds: asInt(g.settings?.rounds, 1, EMOJI_ROUNDS_MAX, 2),
    ...(g.settings?.scores === 'hidden' ? { scores: 'hidden'          } : {}),
  };
  let pool = (Array.isArray(g.pool) ? g.pool : []).map(String).filter((id) => known.has(id));
  if (!pool.length) pool = cards.map((c) => c.id);
  const deck = (Array.isArray(g.deck) ? g.deck : []).map(String).filter((id) => pool.includes(id));
  const c = g.clock;
  const startedAt = asTime(c?.startedAt);
  const lastAt = asTime(c?.lastAt);
  const clock = { startedAt, pausedAt: asTime(c?.pausedAt), pausedTotal: asTime(c?.pausedTotal) ?? 0, lastAt };
  const rng = typeof g.rng === 'number' && Number.isFinite(g.rng) ? g.rng : 1;
  const base            = {
    mode: 'emoji',
    version: 1,
    rng,
    settings,
    players,
    turnIndex: asInt(g.turnIndex, 0, 10_000, turns.length),
    turns: turns               ,
    current: null,
    showing: null,
    deck,
    pool,
    clock: emptyClock(),
    phase: g.phase,
    endedEarly: g.endedEarly === true,
  };
  if (g.phase === 'play') {
    const cur = fixTurn(g.current             );
    if (!cur || startedAt === null || typeof g.showing !== 'string' || !known.has(g.showing)) return null;
    // Duraklatılmamışsa son işlem anında dondur: telefon kapalıyken geçen süre sayılmasın.
    if (clock.pausedAt === null) clock.pausedAt = Math.max(startedAt, lastAt ?? startedAt);
    return { ...base, current: cur, showing: g.showing, clock };
  }
  if (g.phase === 'turnResult' && !turns.length) return null;
  return base;
}

                         
                                                                                              
                                                                                  
                                  
                                   
                                                                     
                                                                  
                        
                        

export const emojiTotalTurns = (g           )         => g.players.length * g.settings.rounds;
export const emojiActorId = (g           )         => g.players[g.turnIndex % g.players.length].id;
/** Hakem: oturma sırasında oyuncudan sonraki oyuncu. */
export const emojiJudgeIdOf = (g           , actorId        )         => {
  const i = g.players.findIndex((p) => p.id === actorId);
  return g.players[(i + 1) % g.players.length].id;
};
export const emojiJudgeId = (g           )         => emojiJudgeIdOf(g, emojiActorId(g));

export function emojiPlayer(g           , id        )              {
  const p = g.players.find((x) => x.id === id);
  if (!p) throw new Error(`oyuncu yok: ${id}`);
  return p;
}

/** Turun kalan süresi (ms). Başlamadıysa tam süre; duraklıysa duraklama anında donar. */
export function emojiRemainingMs(g           , now        )         {
  const total = g.settings.durationSec * 1000;
  const c = g.clock;
  if (c.startedAt === null) return total;
  const end = c.pausedAt ?? now;
  return total - Math.max(0, end - c.startedAt - c.pausedTotal);
}

/** Desteden bir emoji (tekrarsız; deste biterse yeniden karılır, `avoid` ile aynısı art arda gelmez). */
function draw(g           , avoid               )                                      {
  let deck = g.deck.slice();
  let rng = g.rng;
  if (!deck.length) {
    if (!g.pool.length) return { g, id: null };
    const [d, ns] = shuffle(g.pool, rng);
    deck = d;
    rng = ns;
    if (avoid !== null && g.pool.length > 1 && deck[0] === avoid) deck.push(deck.shift()          );
  }
  const [first, ...rest] = deck;
  return { g: { ...g, rng, deck: rest }, id: first };
}

function finishTurn(g           )            {
  if (!g.current) return g;
  return { ...g, turns: [...g.turns, g.current], turnIndex: g.turnIndex + 1, current: null, showing: null, clock: emptyClock(), phase: 'turnResult' };
}

export function emojiReduce(g           , a             )            {
  const cur = g.current;
  switch (a.type) {
    case 'start': {
      if (g.phase !== 'turnIntro') return g;
      const d = draw(g, null);
      if (d.id === null) return g;
      const actorId = emojiActorId(g);
      const turn            = { index: g.turnIndex, actorId, judgeId: emojiJudgeIdOf(g, actorId), marks: [] };
      return { ...d.g, current: turn, showing: d.id, clock: { startedAt: a.now, pausedAt: null, pausedTotal: 0, lastAt: a.now }, phase: 'play' };
    }
    case 'mark': {
      if (g.phase !== 'play' || !cur || g.showing === null || g.clock.pausedAt !== null) return g;
      // Süre bitti: işaret kabul edilmez, tur sona erer.
      if (emojiRemainingMs(g, a.now) <= 0) return finishTurn(g);
      const d = draw(g, g.showing);
      if (d.id === null) return g;
      const marked            = { ...cur, marks: [...cur.marks, { emojiId: g.showing, ok: a.ok === true }] };
      return { ...d.g, current: marked, showing: d.id, clock: { ...g.clock, lastAt: a.now } };
    }
    case 'pause':
      if (g.phase !== 'play' || g.clock.pausedAt !== null) return g;
      return { ...g, clock: { ...g.clock, pausedAt: a.now } };
    case 'resume': {
      if (g.phase !== 'play' || g.clock.pausedAt === null) return g;
      const gap = Math.max(0, a.now - g.clock.pausedAt);
      return { ...g, clock: { ...g.clock, pausedAt: null, pausedTotal: g.clock.pausedTotal + gap, lastAt: a.now } };
    }
    case 'timeUp':
      if (g.phase !== 'play' || g.clock.pausedAt !== null || emojiRemainingMs(g, a.now) > 0) return g;
      return finishTurn(g);
    case 'toggle': {
      if (g.phase !== 'turnResult' || !g.turns.length) return g;
      const last = g.turns[g.turns.length - 1];
      if (!Number.isInteger(a.i) || a.i < 0 || a.i >= last.marks.length) return g;
      const marks = last.marks.map((m, k) => (k === a.i ? { ...m, ok: !m.ok } : m));
      return { ...g, turns: [...g.turns.slice(0, -1), { ...last, marks }] };
    }
    case 'nextTurn':
      if (g.phase !== 'turnResult') return g;
      if (g.turnIndex >= emojiTotalTurns(g)) return { ...g, current: null, phase: 'final' };
      return { ...g, current: null, phase: 'turnIntro' };
    case 'endGame':
      // Yarım kalan tur oynanmamış sayılır (Viral Videolar ile aynı); bitmiş turlar korunur.
      return { ...g, current: null, showing: null, clock: emptyClock(), endedEarly: true, phase: 'final' };
    default:
      return g;
  }
}

// ---------- puan ----------

export const emojiTurnOk = (t           )         => t.marks.filter((m) => m.ok).length;

                           
                   
             
             
                
               
 

/** Toplam ✓; eşit ✓ ortak sıra alır (1, 1, 3). Aynı sıradakiler oturma sırasıyla. */
export function emojiStandings(g           )             {
  const rows = g.players.map((p) => {
    const ts = g.turns.filter((t) => t.actorId === p.id);
    const ok = ts.reduce((a, t) => a + emojiTurnOk(t), 0);
    const all = ts.reduce((a, t) => a + t.marks.length, 0);
    return { playerId: p.id, ok, no: all - ok, turns: ts.length, rank: 0 };
  });
  rows.sort((a, b) => b.ok - a.ok); // kararlı sıralama: eşitlikte oturma sırası
  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    r.rank = prev && prev.ok === r.ok ? prev.rank : i + 1;
  });
  return rows;
}

/** "Gizli, sonda göster": tur sonucu atlanır, doğrudan sıradaki tura (ya da sonuca) geçilir. */
export function emojiSkipResult(g           )            {
  return g.phase === 'turnResult' ? emojiReduce(g, { type: 'nextTurn' }) : g;
}
