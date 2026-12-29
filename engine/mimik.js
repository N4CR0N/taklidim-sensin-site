// Ses Bende Mimik Sende durum makinesi. Saf: (oyun, eylem) -> yeni oyun. Meslek Gibi Oku ile aynı kalıp; metnin kayma süresi,
// sayfalama ve hız hesapları Meslek'ten aynen kullanılır (engine/meslek.ts, kopya yok); motor yalnız evreyi ve eşleşmeyi bilir.
//
// Akış: turnIntro (ikili kim) -> mimic (mimikçiye karakter ve ipucu; telefon ondan uzak) -> card (sesçiye karakter, durum, "Başla")
// -> play (teleprompter; "Bitti" ya da metin sonu) -> vote (ikili dışındaki herkes 1-10) -> turnResult ("Gizli, sonda göster"de
// atlanır) -> ... -> final. Eşleşme: tur t'de mimikçi oyuncu t mod n, sesçi bir sonraki oyuncu (döngüsel); her turda herkes bir kez
// mimikçi olur. Puan ikiliye (iki oyuncuya da aynı) yazılır. İki kişide izleyici yoktur: ikili birbirini puanlar, herkese öbürünün
// verdiği puan yazılır. Kayıttan açılışta `play` evresi karta döner; `mimic` evresi korunur.
                                                                                                                   
import { shuffle } from './rng.js?v=ada3a6b2';
import { cleanText } from './kyo.js?v=ada3a6b2';
import { round1 } from './rules.js?v=ada3a6b2';
import { MIMIK_KARTLAR } from '../data/mimik.js?v=ada3a6b2';
import { MESLEK_HIZLAR } from './meslek.js?v=ada3a6b2';

// Teleprompter hesapları ortak: Meslek'in saf işlevleri (süre, ilerleme, kayma, sayfa) burada yeniden dışa verilir.
export { MESLEK_HIZLAR as MIMIK_HIZLAR, MESLEK_HIZ_ETIKET as MIMIK_HIZ_ETIKET, MESLEK_SON_BEKLEME_MS as MIMIK_SON_BEKLEME_MS, meslekSayfalar as mimikSayfalar, meslekSureMs as mimikSureMs } from './meslek.js?v=ada3a6b2';

export const MIMIK_MIN_PLAYERS = 2;
export const MIMIK_MAX_PLAYERS = 12;
export const MIMIK_ROUNDS_MAX = 4;

                             
                  
                          
 

// ---------- kurulum ----------

export function validateMimik(s            , cards              = MIMIK_KARTLAR)                {
  const names = s.names.map((n) => String(n ?? '').trim()).filter(Boolean);
  if (names.length < MIMIK_MIN_PLAYERS) return `En az ${MIMIK_MIN_PLAYERS} oyuncu gerekir: biri okur, öbürü canlandırır.`;
  if (names.length > MIMIK_MAX_PLAYERS) return `En fazla ${MIMIK_MAX_PLAYERS} oyuncu.`;
  if (new Set(names.map((n) => n.toLocaleLowerCase('tr'))).size !== names.length) return 'İki oyuncunun adı aynı olamaz.';
  const st = s.settings;
  if (!MESLEK_HIZLAR.includes(st.hiz)) return 'Okuma hızı geçersiz.';
  if (!Number.isInteger(st.rounds) || st.rounds < 1 || st.rounds > MIMIK_ROUNDS_MAX) return `Tur sayısı 1-${MIMIK_ROUNDS_MAX} arası olmalı.`;
  const need = names.length * st.rounds;
  const have = cards.length;
  if (need > have) return `Destede ${have} kart var, ${need} gerekiyor. Tur ya da oyuncu sayısını azalt.`;
  return null;
}

const asInt = (v         , min        , max        , dflt        )         => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
};
const cleanHiz = (v         )                       => (v === 'yavas' || v === 'hizli' ? v : 'normal');

/** Kayıtlı kurulum taslağı (localStorage): eksik/bozuk alan varsayılana döner. Taslak yoksa null. */
export function cleanMimikSetup(raw         )                    {
  const e = raw                                                                              ;
  if (!e || !Array.isArray(e.names) || e.names.length < MIMIK_MIN_PLAYERS || !e.settings || typeof e.settings !== 'object') return null;
  return {
    names: e.names.map((n) => String(n ?? '')).slice(0, MIMIK_MAX_PLAYERS),
    settings: {
      rounds: asInt(e.settings.rounds, 1, MIMIK_ROUNDS_MAX, 2),
      hiz: cleanHiz(e.settings.hiz),
      ...(e.settings.scores === 'hidden' ? { scores: 'hidden'          } : {}),
    },
  };
}

export function createMimikGame(setup            , seed        , cards              = MIMIK_KARTLAR)            {
  const players               = setup.names
    .map((n) => cleanText(n, 16))
    .filter(Boolean)
    .map((name, i) => ({ id: `p${i}`, name }));
  const pool = cards.map((c) => c.id);
  const [deck, rng] = shuffle(pool, seed);
  return {
    mode: 'mimik',
    version: 1,
    rng,
    settings: { ...setup.settings },
    players,
    turnIndex: 0,
    turns: [],
    current: null,
    deck,
    pool,
    phase: 'turnIntro',
    endedEarly: false,
  };
}

const PHASES               = ['turnIntro', 'mimic', 'card', 'play', 'vote', 'turnResult', 'final'];

/**
 * Kayıttan okunan oyunu güvenli şekle getirir. Bozuksa null.
 * Bilinmeyen deste kimlikleri atılır; `play` evresi karta döner (okuma baştan); eksik `hiz` normal olur.
 */
export function normalizeMimikGame(g           , cards              = MIMIK_KARTLAR)                   {
  if (!g || g.mode !== 'mimik' || g.version !== 1 || !Array.isArray(g.players) || !g.players.length || !Array.isArray(g.turns)) return null;
  if (!PHASES.includes(g.phase)) return null;
  const known = new Set(cards.map((c) => c.id));
  const players               = [];
  for (const p of g.players) {
    const name = cleanText(p?.name, 16);
    if (!p || typeof p.id !== 'string' || !p.id || !name) return null;
    players.push({ id: p.id, name });
  }
  if (new Set(players.map((p) => p.id)).size !== players.length) return null;
  const ids = new Set(players.map((p) => p.id));
  const fixTurn = (t           )                   => {
    if (!t || !ids.has(t.mimicId) || !ids.has(t.voiceId) || t.mimicId === t.voiceId) return null;
    if (typeof t.cardId !== 'string' || !known.has(t.cardId) || !Array.isArray(t.votes) || !Array.isArray(t.voterIds)) return null;
    if (!t.voterIds.every((v) => ids.has(v))) return null;
    const votes             = [];
    for (const v of t.votes) {
      const sc = Math.round(Number(v?.score));
      if (!v || !ids.has(v.voterId) || !(sc >= 1 && sc <= 10)) return null;
      votes.push({ voterId: v.voterId, score: sc });
    }
    return { index: asInt(t.index, 0, 10_000, 0), mimicId: t.mimicId, voiceId: t.voiceId, cardId: t.cardId, voterIds: t.voterIds.slice(), votes, endedBy: t.endedBy === 'early' || t.endedBy === 'end' ? t.endedBy : null };
  };
  const turns = g.turns.map(fixTurn);
  if (turns.some((t) => !t)) return null;
  const settings                = {
    rounds: asInt(g.settings?.rounds, 1, MIMIK_ROUNDS_MAX, 2),
    hiz: cleanHiz(g.settings?.hiz),
    ...(g.settings?.scores === 'hidden' ? { scores: 'hidden'          } : {}),
  };
  let pool = (Array.isArray(g.pool) ? g.pool : []).map(String).filter((id) => known.has(id));
  if (!pool.length) pool = cards.map((c) => c.id);
  const deck = (Array.isArray(g.deck) ? g.deck : []).map(String).filter((id) => pool.includes(id));
  const base            = {
    mode: 'mimik',
    version: 1,
    rng: typeof g.rng === 'number' && Number.isFinite(g.rng) ? g.rng : 1,
    settings,
    players,
    turnIndex: asInt(g.turnIndex, 0, 10_000, turns.length),
    turns: turns               ,
    current: null,
    deck,
    pool,
    phase: g.phase,
    endedEarly: g.endedEarly === true,
  };
  if (g.phase === 'mimic' || g.phase === 'card' || g.phase === 'play' || g.phase === 'vote') {
    const cur = fixTurn(g.current             );
    if (!cur) return null;
    return { ...base, current: g.phase === 'vote' ? cur : { ...cur, endedBy: null }, phase: g.phase === 'play' ? 'card' : g.phase };
  }
  if (g.phase === 'turnResult' && !turns.length) return null;
  return base;
}

/** Turun kartı (kimlik kayıtta yoksa undefined). */
export const mimikCardOf = (id                    , cards              = MIMIK_KARTLAR)                        => cards.find((c) => c.id === id);

                         
                                                                                        
                                                                
                                                                  
                                                                             
                                                                                                 
                        
                        

export const mimikTotalTurns = (g           )         => g.players.length * g.settings.rounds;

/** Turun ikilisi: mimikçi sıradaki oyuncu, sesçi ondan sonraki (döngüsel). */
export function mimikPairOf(g           , turnIndex         = g.turnIndex)                                       {
  const n = g.players.length;
  return { mimicId: g.players[turnIndex % n].id, voiceId: g.players[(turnIndex + 1) % n].id };
}

export function mimikPlayer(g           , id        )             {
  const p = g.players.find((x) => x.id === id);
  if (!p) throw new Error(`oyuncu yok: ${id}`);
  return p;
}

/** Puanlayıcılar: ikili dışındaki herkes, mimikçiden sonra saat yönünde. İki kişide ikilinin kendisi: [mimikçi, sesçi]. */
export function mimikVoters(g           , mimicId        , voiceId        )           {
  const n = g.players.length;
  if (n === 2) return [mimicId, voiceId];
  const i = g.players.findIndex((p) => p.id === mimicId);
  const out           = [];
  for (let k = 1; k < n; k++) {
    const id = g.players[(i + k) % n].id;
    if (id !== voiceId) out.push(id);
  }
  return out;
}

export function mimikReduce(g           , a             )            {
  const cur = g.current;
  switch (a.type) {
    case 'openCard': {
      if (g.phase !== 'turnIntro' || !g.deck.length) return g;
      const [first, ...rest] = g.deck;
      const { mimicId, voiceId } = mimikPairOf(g);
      const turn            = { index: g.turnIndex, mimicId, voiceId, cardId: first, voterIds: [], votes: [], endedBy: null };
      return { ...g, deck: rest, current: turn, phase: 'mimic' };
    }
    case 'toVoice':
      if (g.phase !== 'mimic' || !cur) return g;
      return { ...g, phase: 'card' };
    case 'start':
      if (g.phase !== 'card' || !cur) return g;
      return { ...g, phase: 'play' };
    case 'finish':
      if (g.phase !== 'play' || !cur) return g;
      return { ...g, current: { ...cur, endedBy: a.by === 'end' ? 'end' : 'early', voterIds: mimikVoters(g, cur.mimicId, cur.voiceId) }, phase: 'vote' };
    case 'voteAll': {
      if (g.phase !== 'vote' || !cur) return g;
      if (!Array.isArray(a.scores) || a.scores.length !== cur.voterIds.length) return g;
      const sc = a.scores.map((x) => Math.round(Number(x)));
      if (!sc.every((x) => x >= 1 && x <= 10)) return g;
      const done            = { ...cur, votes: cur.voterIds.map((voterId, i) => ({ voterId, score: sc[i] })) };
      return { ...g, current: null, turns: [...g.turns, done], turnIndex: g.turnIndex + 1, phase: 'turnResult' };
    }
    case 'nextTurn':
      if (g.phase !== 'turnResult') return g;
      if (g.turnIndex >= mimikTotalTurns(g)) return { ...g, current: null, phase: 'final' };
      return { ...g, current: null, phase: 'turnIntro' };
    case 'endGame':
      // Yarım kalan tur oynanmamış sayılır; bitmiş turlar korunur.
      return { ...g, current: null, endedEarly: true, phase: 'final' };
    default:
      return g;
  }
}

// ---------- puan ----------

/** Tur (ikili) puanı: puanlayanların ortalaması, bir ondalık. */
export function mimikTurnScore(t           )         {
  if (!t.votes.length) return 0;
  return round1(t.votes.reduce((a, v) => a + v.score, 0) / t.votes.length);
}

/** İki kişilik tur: ikili birbirini puanladı (izleyici yok). */
export const mimikMutual = (t           )          => t.voterIds.includes(t.mimicId);

/** Oyuncunun turdan aldığı puan: izleyici varsa ikilinin ortak puanı, iki kişide yalnız öbür oyuncunun verdiği. */
export function mimikPlayerScore(t           , playerId        )         {
  if (!mimikMutual(t)) return mimikTurnScore(t);
  return t.votes.find((v) => v.voterId !== playerId)?.score ?? 0;
}

                           
                   
                
                                                           
               
                                                              
 

/** Sıralama: ikilinin puanı iki oyuncuya da eklenir (iki kişide herkese öbürünün verdiği); eşitlikte tek turdaki en yüksek puan; hâlâ eşitse ortak sıra. */
export function mimikStandings(g           )             {
  const rows = g.players.map((p) => {
    const ts = g.turns.filter((t) => t.mimicId === p.id || t.voiceId === p.id);
    const scores = ts.map((t) => mimikPlayerScore(t, p.id));
    return { playerId: p.id, total: round1(scores.reduce((a, b) => a + b, 0)), turns: ts.length, best: scores.length ? Math.max(...scores) : 0, rank: 0 };
  });
  rows.sort((a, b) => b.total - a.total || b.best - a.best);
  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    r.rank = prev && prev.total === r.total && prev.best === r.best ? prev.rank : i + 1;
  });
  return rows;
}

/** En yüksek puanlı ikili (eşitte ilk oynanan); hiç tur yoksa, hepsi 0 ise ya da iki kişi oynadıysa (tek ikili var) null. */
export function mimikBestPair(g           )                   {
  let best                   = null;
  for (const t of g.turns) if (!mimikMutual(t) && mimikTurnScore(t) > 0 && (!best || mimikTurnScore(t) > mimikTurnScore(best))) best = t;
  return best;
}

/** "Gizli, sonda göster": tur sonucu atlanır, doğrudan sıradaki tura (ya da sonuca) geçilir. */
export function mimikSkipResult(g           )            {
  return g.phase === 'turnResult' ? mimikReduce(g, { type: 'nextTurn' }) : g;
}
