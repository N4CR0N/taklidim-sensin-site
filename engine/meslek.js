// Meslek Gibi Oku durum makinesi. Saf: (oyun, eylem) -> yeni oyun. Acil Durum ile aynı kalıp, ama süre saati yok:
// metnin kayma süresini ekran (ui/meslekctl.ts) yürütür; motor yalnız evreyi bilir.
//
// Akış: turnIntro (sıra kimde) -> card (meslek kartı; "Başla") -> play (teleprompter; "Bitti" ya da metin sonu) ->
// vote (diğer herkes 1-10) -> turnResult ("Gizli, sonda göster"de atlanır) -> ... -> final.
// Kartlar bir oyunda tekrar etmez: deste karıştırılır; kurulum doğrulaması kart yetmezse oyunu başlatmaz.
// Kayıttan açılışta `play` evresi karta döner (okuma baştan); kayma konumu kayda girmez.
                                                                                                                                   
import { shuffle } from './rng.js?v=deff032e';
import { cleanText } from './kyo.js?v=deff032e';
import { round1 } from './rules.js?v=deff032e';
import { MESLEK_KARTLAR } from '../data/meslek.js?v=deff032e';

export const MESLEK_MIN_PLAYERS = 2;
export const MESLEK_MAX_PLAYERS = 12;
export const MESLEK_ROUNDS_MAX = 4;

/** Varsayılan okuma hızı: saniyede 2,4 kelime. */
export const MESLEK_KELIME_SN = 2.4;
export const MESLEK_HIZLAR              = ['yavas', 'normal', 'hizli'];
export const MESLEK_HIZ_CARPAN                            = { yavas: 0.8, normal: 1, hizli: 1.25 };
export const MESLEK_HIZ_ETIKET                            = { yavas: 'Yavaş', normal: 'Normal', hizli: 'Hızlı' };
/** Metin bittikten sonra puan ekranına geçmeden önce beklenen süre (ms). */
export const MESLEK_SON_BEKLEME_MS = 1000;
/** Hareket azaltma: sayfa başına en çok kelime. */
export const MESLEK_SAYFA_KELIME = 18;

                              
                  
                           
 

// ---------- metin ve süre (saf, teleprompter bunları kullanır) ----------

export const meslekKelimeler = (metin        )           => String(metin ?? '').split(/\s+/).filter(Boolean);
export const meslekKelimeSayisi = (metin        )         => meslekKelimeler(metin).length;

/** Metnin kayma süresi (ms): kelime sayısı / (2,4 kelime/sn x hız çarpanı). Boş metinde 0. */
export function meslekSureMs(metin        , hiz           )         {
  const n = meslekKelimeSayisi(metin);
  const carpan = MESLEK_HIZ_CARPAN[hiz] ?? 1;
  return n ? Math.round((n / (MESLEK_KELIME_SN * carpan)) * 1000) : 0;
}

/** Geçen süreye göre ilerleme 0..1. Süre 0 ise tamam (1). */
export const meslekIlerleme = (gecenMs        , toplamMs        )         => (toplamMs <= 0 ? 1 : Math.min(1, Math.max(0, gecenMs / toplamMs)));

/** Metnin yüksekliğine (px) göre kayma miktarı; zamanla orantılı, fps'ten bağımsız. */
export const meslekKayma = (gecenMs        , toplamMs        , yukseklikPx        )         => meslekIlerleme(gecenMs, toplamMs) * Math.max(0, yukseklikPx);

/** Hareket azaltma: metni en çok `kelime` kelimelik sayfalara böler (boş değilse en az bir sayfa). */
export function meslekSayfalar(metin        , kelime = MESLEK_SAYFA_KELIME)           {
  const w = meslekKelimeler(metin);
  const out           = [];
  for (let i = 0; i < w.length; i += kelime) out.push(w.slice(i, i + kelime).join(' '));
  return out;
}

/** İlerlemeye göre görünen sayfa (0 tabanlı). */
export const meslekSayfaNo = (ilerleme        , sayfaSayisi        )         => (sayfaSayisi <= 1 ? 0 : Math.min(sayfaSayisi - 1, Math.floor(Math.max(0, ilerleme) * sayfaSayisi)));

// ---------- kurulum ----------

/** Seçili destedeki kartlar (hepsi). */
export const meslekPoolOf = (cards               = MESLEK_KARTLAR)               => cards.slice();

export function validateMeslek(s             , cards               = MESLEK_KARTLAR)                {
  const names = s.names.map((n) => String(n ?? '').trim()).filter(Boolean);
  if (names.length < MESLEK_MIN_PLAYERS) return 'En az 2 oyuncu gerekir.';
  if (names.length > MESLEK_MAX_PLAYERS) return `En fazla ${MESLEK_MAX_PLAYERS} oyuncu.`;
  if (new Set(names.map((n) => n.toLocaleLowerCase('tr'))).size !== names.length) return 'İki oyuncunun adı aynı olamaz.';
  const st = s.settings;
  if (!MESLEK_HIZLAR.includes(st.hiz)) return 'Okuma hızı geçersiz.';
  if (!Number.isInteger(st.rounds) || st.rounds < 1 || st.rounds > MESLEK_ROUNDS_MAX) return `Tur sayısı 1-${MESLEK_ROUNDS_MAX} arası olmalı.`;
  const need = names.length * st.rounds;
  const have = meslekPoolOf(cards).length;
  if (need > have) return `Destede ${have} kart var, ${need} gerekiyor. Tur ya da oyuncu sayısını azalt.`;
  return null;
}

const asInt = (v         , min        , max        , dflt        )         => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
};
const cleanHiz = (v         )            => (v === 'yavas' || v === 'hizli' ? v : 'normal');

/** Kayıtlı kurulum taslağı (localStorage): eksik/bozuk alan varsayılana döner (eski taslakta `hiz` yoksa normal). Taslak yoksa null. */
export function cleanMeslekSetup(raw         )                     {
  const e = raw                                                                              ;
  if (!e || !Array.isArray(e.names) || e.names.length < 2 || !e.settings || typeof e.settings !== 'object') return null;
  return {
    names: e.names.map((n) => String(n ?? '')).slice(0, MESLEK_MAX_PLAYERS),
    settings: {
      rounds: asInt(e.settings.rounds, 1, MESLEK_ROUNDS_MAX, 2),
      hiz: cleanHiz(e.settings.hiz),
      ...(e.settings.scores === 'hidden' ? { scores: 'hidden'          } : {}),
    },
  };
}

export function createMeslekGame(setup             , seed        , cards               = MESLEK_KARTLAR)             {
  const players               = setup.names
    .map((n) => cleanText(n, 16))
    .filter(Boolean)
    .map((name, i) => ({ id: `p${i}`, name }));
  const pool = meslekPoolOf(cards).map((c) => c.id);
  const [deck, rng] = shuffle(pool, seed);
  return {
    mode: 'meslek',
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

const PHASES                = ['turnIntro', 'card', 'play', 'vote', 'turnResult', 'final'];

/**
 * Kayıttan okunan oyunu güvenli şekle getirir. Bozuksa null.
 * Bilinmeyen deste kimlikleri atılır; `play` evresi karta döner (okuma baştan başlar); eksik `hiz` normal olur.
 */
export function normalizeMeslekGame(g            , cards               = MESLEK_KARTLAR)                    {
  if (!g || g.mode !== 'meslek' || g.version !== 1 || !Array.isArray(g.players) || !g.players.length || !Array.isArray(g.turns)) return null;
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
  const fixTurn = (t            )                    => {
    if (!t || !ids.has(t.actorId) || typeof t.cardId !== 'string' || !known.has(t.cardId) || !Array.isArray(t.votes) || !Array.isArray(t.voterIds)) return null;
    if (!t.voterIds.every((v) => ids.has(v))) return null;
    const votes             = [];
    for (const v of t.votes) {
      const sc = Math.round(Number(v?.score));
      if (!v || !ids.has(v.voterId) || !(sc >= 1 && sc <= 10)) return null;
      votes.push({ voterId: v.voterId, score: sc });
    }
    return { index: asInt(t.index, 0, 10_000, 0), actorId: t.actorId, cardId: t.cardId, voterIds: t.voterIds.slice(), votes, endedBy: t.endedBy === 'early' || t.endedBy === 'end' ? t.endedBy : null };
  };
  const turns = g.turns.map(fixTurn);
  if (turns.some((t) => !t)) return null;
  const settings                 = {
    rounds: asInt(g.settings?.rounds, 1, MESLEK_ROUNDS_MAX, 2),
    hiz: cleanHiz(g.settings?.hiz),
    ...(g.settings?.scores === 'hidden' ? { scores: 'hidden'          } : {}),
  };
  let pool = (Array.isArray(g.pool) ? g.pool : []).map(String).filter((id) => known.has(id));
  if (!pool.length) pool = meslekPoolOf(cards).map((c) => c.id);
  const deck = (Array.isArray(g.deck) ? g.deck : []).map(String).filter((id) => pool.includes(id));
  const base             = {
    mode: 'meslek',
    version: 1,
    rng: typeof g.rng === 'number' && Number.isFinite(g.rng) ? g.rng : 1,
    settings,
    players,
    turnIndex: asInt(g.turnIndex, 0, 10_000, turns.length),
    turns: turns                ,
    current: null,
    deck,
    pool,
    phase: g.phase,
    endedEarly: g.endedEarly === true,
  };
  if (g.phase === 'card' || g.phase === 'play' || g.phase === 'vote') {
    const cur = fixTurn(g.current              );
    if (!cur) return null;
    return { ...base, current: g.phase === 'vote' ? cur : { ...cur, endedBy: null }, phase: g.phase === 'play' ? 'card' : g.phase };
  }
  if (g.phase === 'turnResult' && !turns.length) return null;
  return base;
}

/** Turun kartı (kimlik kayıtta yoksa undefined). */
export const meslekCardOf = (id                    , cards               = MESLEK_KARTLAR)                         => cards.find((c) => c.id === id);

                          
                                                                     
                                                                  
                                                                             
                                                                                           
                        
                        

export const meslekTotalTurns = (g            )         => g.players.length * g.settings.rounds;
export const meslekActorId = (g            )         => g.players[g.turnIndex % g.players.length].id;

export function meslekPlayer(g            , id        )             {
  const p = g.players.find((x) => x.id === id);
  if (!p) throw new Error(`oyuncu yok: ${id}`);
  return p;
}

/** Sıradaki oyuncunun puanlayıcıları: diğer herkes, oyuncudan sonra saat yönünde. */
export function meslekVoters(g            , actorId        )           {
  const n = g.players.length;
  const i = g.players.findIndex((p) => p.id === actorId);
  const out           = [];
  for (let k = 1; k < n; k++) out.push(g.players[(i + k) % n].id);
  return out;
}

export function meslekReduce(g            , a              )             {
  const cur = g.current;
  switch (a.type) {
    case 'openCard': {
      if (g.phase !== 'turnIntro' || !g.deck.length) return g;
      const [first, ...rest] = g.deck;
      const turn             = { index: g.turnIndex, actorId: meslekActorId(g), cardId: first, voterIds: [], votes: [], endedBy: null };
      return { ...g, deck: rest, current: turn, phase: 'card' };
    }
    case 'start':
      if (g.phase !== 'card' || !cur) return g;
      return { ...g, phase: 'play' };
    case 'finish':
      if (g.phase !== 'play' || !cur) return g;
      return { ...g, current: { ...cur, endedBy: a.by === 'end' ? 'end' : 'early', voterIds: meslekVoters(g, cur.actorId) }, phase: 'vote' };
    case 'voteAll': {
      if (g.phase !== 'vote' || !cur) return g;
      if (!Array.isArray(a.scores) || a.scores.length !== cur.voterIds.length) return g;
      const sc = a.scores.map((x) => Math.round(Number(x)));
      if (!sc.every((x) => x >= 1 && x <= 10)) return g;
      const done             = { ...cur, votes: cur.voterIds.map((voterId, i) => ({ voterId, score: sc[i] })) };
      return { ...g, current: null, turns: [...g.turns, done], turnIndex: g.turnIndex + 1, phase: 'turnResult' };
    }
    case 'nextTurn':
      if (g.phase !== 'turnResult') return g;
      if (g.turnIndex >= meslekTotalTurns(g)) return { ...g, current: null, phase: 'final' };
      return { ...g, current: null, phase: 'turnIntro' };
    case 'endGame':
      // Yarım kalan tur oynanmamış sayılır; bitmiş turlar korunur.
      return { ...g, current: null, endedEarly: true, phase: 'final' };
    default:
      return g;
  }
}

// ---------- puan ----------

/** Tur puanı: puanlayanların ortalaması, bir ondalık. */
export function meslekTurnScore(t            )         {
  if (!t.votes.length) return 0;
  return round1(t.votes.reduce((a, v) => a + v.score, 0) / t.votes.length);
}

                            
                   
                
                
               
                                                              
 

/** Sıralama: toplam puan, eşitlikte tek turdaki en yüksek puan; hâlâ eşitse ortak sıra. */
export function meslekStandings(g            )              {
  const rows = g.players.map((p) => {
    const ts = g.turns.filter((t) => t.actorId === p.id);
    const scores = ts.map(meslekTurnScore);
    return { playerId: p.id, total: round1(scores.reduce((a, b) => a + b, 0)), turns: ts.length, best: scores.length ? Math.max(...scores) : 0, rank: 0 };
  });
  rows.sort((a, b) => b.total - a.total || b.best - a.best);
  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    r.rank = prev && prev.total === r.total && prev.best === r.best ? prev.rank : i + 1;
  });
  return rows;
}

/** "Gizli, sonda göster": tur sonucu atlanır, doğrudan sıradaki tura (ya da sonuca) geçilir. */
export function meslekSkipResult(g            )             {
  return g.phase === 'turnResult' ? meslekReduce(g, { type: 'nextTurn' }) : g;
}
