// Tek Cümle durum makinesi. Saf: (oyun, eylem) -> yeni oyun. Hızlı Rol / Takımlı ile aynı kalıp:
// evre alanı, `reduce` fonksiyonu, zaman gerektiren eylemler `now` (ms) taşır.
//
// Tek telefonda "sıra ekranı = compose" (turnIntro atlanır, bkz. toneAutoBegin). Akış: turnIntro (sıra kimde) -> compose (cümle + tonlar; rastgele gelir, oyuncu değiştirebilir)
// -> scene (tonlar arka arkaya, sıradaki ton gösterilir) -> voteGate/voteInput (herkes 1-10) -> turnResult -> ... -> final.
                                                                                                     
import { shuffle } from './rng.js?v=36969c72';
import { cleanText } from './kyo.js?v=36969c72';
import { round1 } from './rules.js?v=36969c72';

export const TONE_SENTENCE_MAX = 100;
export const TONE_TEXT_MAX = 30;
export const TONE_ROUNDS_MAX = 4;
export const TONE_SEC_MIN = 5;
export const TONE_SEC_MAX = 60;
export const TONE_MIN_PLAYERS = 2;
export const TONE_MAX_PLAYERS = 12;

                            
                  
                         
 

export function validateTone(s           )                {
  const names = s.names.map((n) => String(n ?? '').trim()).filter(Boolean);
  if (names.length < TONE_MIN_PLAYERS) return 'En az 2 oyuncu gerekir.';
  if (names.length > TONE_MAX_PLAYERS) return `En fazla ${TONE_MAX_PLAYERS} oyuncu.`;
  if (new Set(names.map((n) => n.toLocaleLowerCase('tr'))).size !== names.length) return 'İki oyuncunun adı aynı olamaz.';
  const st = s.settings;
  if (st.toneCount !== 5 && st.toneCount !== 10) return 'Ton sayısı 5 ya da 10 olmalı.';
  if (!Number.isInteger(st.rounds) || st.rounds < 1 || st.rounds > TONE_ROUNDS_MAX) return `Tur sayısı 1-${TONE_ROUNDS_MAX} arası olmalı.`;
  if (st.change !== undefined && !TONE_CHANGE_VALUES.includes(st.change)) return 'Ton değiştirme ayarı geçersiz.';
  if (st.toneSec !== null && !(Number.isFinite(st.toneSec) && st.toneSec >= TONE_SEC_MIN && st.toneSec <= TONE_SEC_MAX)) {
    return `Ton süresi ${TONE_SEC_MIN}-${TONE_SEC_MAX} sn ya da süresiz olmalı.`;
  }
  return null;
}

export const TONE_CHANGE_VALUES               = ['free', 'one', 'locked'];

/** Alan eksik ya da bilinmiyorsa 'free' (eski kayıt, eski online oda). */
export const toneChangeMode = (g          )             => (g.settings.change === 'one' || g.settings.change === 'locked' ? g.settings.change : 'free');

/** Bu turda kalan değiştirme hakkı: free = null (sınırsız), one = 0/1, locked = 0. */
export function toneChangesLeft(g          )                {
  const m = toneChangeMode(g);
  if (m === 'free') return null;
  if (m === 'locked') return 0;
  return Math.max(0, 1 - (g.current?.changes ?? 0));
}

/** Cümle/ton değiştiren eylem yapılabilir mi (ayar + tur hakkı). */
export const toneCanChange = (g          )          => toneChangesLeft(g) !== 0;

/** Değişiklik gerçekten yapıldıysa hakkı düşer (free'de sayaç tutulmaz). */
const spend = (g          , d          , patch                   )           =>
  withCurrent(d, toneChangeMode(g) === 'one' ? { ...patch, changes: (g.current?.changes ?? 0) + 1 } : patch);

const key = (t        )         => t.toLocaleLowerCase('tr');

export function createToneGame(setup           , sentences          , tones          , seed        )           {
  const players               = setup.names
    .map((n) => cleanText(n, 16))
    .filter(Boolean)
    .map((name, i) => ({ id: `p${i}`, name }));
  const [sentenceDeck, s1] = shuffle(sentences, seed);
  const [toneDeck, s2] = shuffle(tones, s1);
  return {
    mode: 'tone',
    version: 1,
    rng: s2,
    settings: { ...setup.settings },
    players,
    turnIndex: 0,
    turns: [],
    current: null,
    voteCursor: 0,
    sentenceDeck,
    sentencePool: sentences.slice(),
    toneDeck,
    tonePool: tones.slice(),
    phase: 'turnIntro',
    endedEarly: false,
  };
}

                        
                                                                             
                              
                                         
                           
                                         
                                                    
                                           
                                                                 
                                       
                                                                  
                                       
                        
                                         
                          
                        
                        

export const toneTotalTurns = (g          )         => g.players.length * g.settings.rounds;

export const toneActorId = (g          )         => g.players[g.turnIndex % g.players.length].id;

export function tonePlayer(g          , id        )             {
  const p = g.players.find((x) => x.id === id);
  if (!p) throw new Error(`oyuncu yok: ${id}`);
  return p;
}

/** Sıradaki oyuncunun puanlayıcıları: diğer herkes, oyuncudan sonra saat yönünde. */
export function toneVoters(g          , actorId        )           {
  const n = g.players.length;
  const i = g.players.findIndex((p) => p.id === actorId);
  const out           = [];
  for (let k = 1; k < n; k++) out.push(g.players[(i + k) % n].id);
  return out;
}

function drawSentence(g          , avoid        )                                {
  let deck = g.sentenceDeck;
  let rng = g.rng;
  let text = '';
  for (let guard = 0; guard < 4 && !text; guard++) {
    if (!deck.length) {
      const [d, ns] = shuffle(g.sentencePool, rng);
      deck = d;
      rng = ns;
    }
    if (!deck.length) break;
    const [first, ...rest] = deck;
    deck = rest;
    // Havuz birden büyükse aynı cümle art arda gelmesin.
    if (first !== avoid || g.sentencePool.length < 2) text = first;
  }
  return { g: { ...g, rng, sentenceDeck: deck }, text };
}

/** `n` tane, birbirinden ve `taken` listesinden farklı hazır ton çeker. Havuz yetmezse eldekiyle yetinir. */
function drawTones(g          , n        , taken          )                                   {
  let deck = g.toneDeck;
  let rng = g.rng;
  const seen = new Set(taken.map(key));
  const out           = [];
  let reshuffles = 0;
  while (out.length < n) {
    if (!deck.length) {
      if (reshuffles++ >= 2) break;
      const [d, ns] = shuffle(g.tonePool, rng);
      deck = d;
      rng = ns;
      if (!deck.length) break;
    }
    const [first, ...rest] = deck;
    deck = rest;
    if (!seen.has(key(first))) {
      seen.add(key(first));
      out.push(first);
    }
  }
  return { g: { ...g, rng, toneDeck: deck }, tones: out };
}

function withCurrent(g          , patch                   )           {
  return { ...g, current: { ...g.current , ...patch } };
}

/** Tonlar tam, boş değil ve birbirinden farklı mı; cümle dolu mu. */
export function composeError(t          )                {
  if (!t.sentence.trim()) return 'Bir cümle seç ya da yaz.';
  if (t.tones.some((x) => !x.trim())) return 'Bütün tonları doldur.';
  if (new Set(t.tones.map(key)).size !== t.tones.length) return 'Aynı ton iki kez olmaz.';
  return null;
}

function startTurn(g          )           {
  const actorId = toneActorId(g);
  const s = drawSentence(g, '');
  const t = drawTones(s.g, g.settings.toneCount, []);
  const turn           = {
    index: g.turnIndex,
    actorId,
    sentence: s.text,
    sentenceCustom: false,
    tones: t.tones,
    toneIndex: 0,
    toneStartedAt: null,
    votes: [],
    voterIds: [],
    endedBy: null,
    voided: false,
    changes: 0,
  };
  return { ...t.g, current: turn, voteCursor: 0, phase: 'compose' };
}

function toVote(g          , by                     )           {
  const cur = g.current ;
  return { ...g, current: { ...cur, endedBy: by, voterIds: toneVoters(g, cur.actorId) }, voteCursor: 0, phase: 'voteGate' };
}

export function toneReduce(g          , a            )           {
  const cur = g.current;
  switch (a.type) {
    case 'begin':
      if (g.phase !== 'turnIntro') return g;
      return startTurn(g);
    case 'rerollSentence': {
      if (g.phase !== 'compose' || !cur || !toneCanChange(g)) return g;
      const d = drawSentence(g, cur.sentence);
      if (!d.text) return g;
      return spend(g, d.g, { sentence: d.text, sentenceCustom: false });
    }
    case 'setSentence': {
      if (g.phase !== 'compose' || !cur || !toneCanChange(g)) return g;
      const text = cleanText(a.text, TONE_SENTENCE_MAX);
      if (!text) return g;
      return spend(g, g, { sentence: text, sentenceCustom: true });
    }
    case 'rerollTones': {
      if (g.phase !== 'compose' || !cur || !toneCanChange(g)) return g;
      const d = drawTones(g, cur.tones.length, []);
      return spend(g, d.g, { tones: d.tones });
    }
    case 'rerollTone': {
      if (g.phase !== 'compose' || !cur || !toneCanChange(g) || !Number.isInteger(a.index) || a.index < 0 || a.index >= cur.tones.length) return g;
      const others = cur.tones.filter((_, i) => i !== a.index);
      const d = drawTones(g, 1, [...others, cur.tones[a.index]]);
      if (!d.tones.length) return g;
      const tones = cur.tones.slice();
      tones[a.index] = d.tones[0];
      return spend(g, d.g, { tones });
    }
    case 'setTone': {
      if (g.phase !== 'compose' || !cur || !toneCanChange(g) || !Number.isInteger(a.index) || a.index < 0 || a.index >= cur.tones.length) return g;
      const text = cleanText(a.text, TONE_TEXT_MAX);
      if (!text) return g;
      const tones = cur.tones.slice();
      tones[a.index] = text;
      return spend(g, g, { tones });
    }
    case 'setToneCount': {
      if (g.phase !== 'compose' || !cur || !toneCanChange(g) || (a.count !== 5 && a.count !== 10) || a.count === cur.tones.length) return g;
      if (a.count < cur.tones.length) return spend(g, g, { tones: cur.tones.slice(0, a.count) });
      const d = drawTones(g, a.count - cur.tones.length, cur.tones);
      return spend(g, d.g, { tones: [...cur.tones, ...d.tones] });
    }
    case 'composeDone':
      if (g.phase !== 'compose' || !cur || composeError(cur)) return g;
      return { ...g, current: { ...cur, toneIndex: 0, toneStartedAt: null }, phase: 'scene' };
    case 'startScene':
      if (g.phase !== 'scene' || !cur || cur.toneStartedAt !== null) return g;
      return withCurrent(g, { toneStartedAt: a.now });
    case 'nextTone': {
      if (g.phase !== 'scene' || !cur || cur.toneStartedAt === null) return g;
      if (cur.toneIndex + 1 < cur.tones.length) return withCurrent(g, { toneIndex: cur.toneIndex + 1, toneStartedAt: a.now });
      return toVote(g, 'done');
    }
    case 'endScene':
      if (g.phase !== 'scene' || !cur || cur.toneStartedAt === null) return g;
      return toVote(g, 'early');
    case 'openVote':
      if (g.phase !== 'voteGate') return g;
      return { ...g, phase: 'voteInput' };
    case 'submitVote': {
      if (g.phase !== 'voteInput' || !cur) return g;
      const score = Math.round(Number(a.score));
      if (!(score >= 1 && score <= 10)) return g;
      const vote           = { voterId: cur.voterIds[g.voteCursor], score };
      const votes = [...cur.votes, vote];
      const next           = { ...g, current: { ...cur, votes }, voteCursor: g.voteCursor + 1 };
      if (next.voteCursor < cur.voterIds.length) return { ...next, phase: 'voteGate' };
      return { ...next, turnIndex: g.turnIndex + 1, turns: [...g.turns, next.current ], phase: 'turnResult' };
    }
    case 'cancelTurn': {
      // Rahatsız oldum / vazgeçtim: tur sayılmaz, aynı oyuncu yeni cümleyle baştan oynar.
      if (!cur || !['compose', 'scene'].includes(g.phase)) return g;
      const voided           = { ...cur, endedBy: 'cancel', voided: true };
      return { ...g, turns: [...g.turns, voided], current: null, phase: 'turnIntro' };
    }
    case 'nextTurn':
      if (g.phase !== 'turnResult') return g;
      if (g.turnIndex >= toneTotalTurns(g)) return { ...g, current: null, phase: 'final' };
      return { ...g, current: null, phase: 'turnIntro' };
    case 'endGame':
      return { ...g, current: null, endedEarly: true, phase: 'final' };
    default:
      return g;
  }
}

// ---------- puan ----------

export const toneCounted = (g          )             => g.turns.filter((t) => !t.voided);

/** Tur puanı: puanlayanların ortalaması, bir ondalık. */
export function toneTurnScore(t          )         {
  if (!t.votes.length) return 0;
  return round1(t.votes.reduce((a, v) => a + v.score, 0) / t.votes.length);
}

                          
                   
                
                
               
                                                            
 

/**
 * Sıralama: toplam puan, eşitlikte tek turdaki en yüksek puan; hâlâ eşitse ortak sıra (Altın Tur yok).
 * Erken bitirilen oyunda oynayanlar farklı sayıda tur oynamış olabilir; bu yüzden toplam esas, `turns` yanında gösterilir.
 */
export function toneStandings(g          )            {
  const rows = g.players.map((p) => {
    const ts = toneCounted(g).filter((t) => t.actorId === p.id);
    const scores = ts.map(toneTurnScore);
    return { playerId: p.id, total: round1(scores.reduce((a, b) => a + b, 0)), turns: ts.length, best: scores.length ? Math.max(...scores) : 0, rank: 0 };
  });
  rows.sort((a, b) => b.total - a.total || b.best - a.best);
  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    r.rank = prev && prev.total === r.total && prev.best === r.best ? prev.rank : i + 1;
  });
  return rows;
}

/** Tek telefonda sıra başında cümle ve tonlar kendiliğinden gelir (turnIntro atlanır). Online'da KULLANILMAZ: sunucu motoru aynen kalır. */
export function toneAutoBegin(g          )           {
  return g.phase === 'turnIntro' ? toneReduce(g, { type: 'begin' }) : g;
}

/** Tek telefonda tur sonuç ekranı yok (skorlar oyun sonuna kadar gizli). Online'da KULLANILMAZ: sunucu motoru aynen kalır. */
export function toneSkipResult(g          )           {
  return g.phase === 'turnResult' ? toneReduce(g, { type: 'nextTurn' }) : g;
}

/**
 * Tek telefonda hızlı oy: henüz oy vermemiş herkesin puanı tek seferde. `scores` kalan oylayıcı sırasıyla (voterIds[voteCursor...]).
 * Hepsi 1-10 değilse ya da sayı tutmuyorsa oyun aynen döner. Yeni eylem türü yok: online sunucu bu yolu hiç görmez.
 */
export function toneVoteAll(g          , scores          )           {
  const cur = g.current;
  if (g.phase !== 'voteGate' || !cur) return g;
  const left = cur.voterIds.length - g.voteCursor;
  if (!Array.isArray(scores) || scores.length !== left || !scores.every((x) => Number.isFinite(Number(x)) && Math.round(Number(x)) >= 1 && Math.round(Number(x)) <= 10)) return g;
  let x = g;
  for (const sc of scores) x = toneReduce(toneReduce(x, { type: 'openVote' }), { type: 'submitVote', score: sc });
  return x;
}
