// Acil Durum durum makinesi. Saf: (oyun, eylem) -> yeni oyun. Emoji ile aynı kalıp: phase, reduce, `now` taşıyan eylemler.
//
// Akış: turnIntro (sıra kimde) -> card (kart: tür, başlık, metin; İkilemde KURAL kutusu; "Başla") -> play (süre sayar; "Bitti" ya da
// süre dolunca) -> vote (diğer herkes 1-10, tek telefonda hızlı oy) -> turnResult ("Gizli, sonda göster"de atlanır) -> ... -> final.
//
// Süre kart türüne göre otomatik: Ani durum 30 sn, İkilem 60 sn. Saat Emoji ile aynı (startedAt / pausedAt / pausedTotal).
// Kartlar bir oyunda tekrar etmez: deste karıştırılır, bitmez (kurulum doğrulaması kart yetmezse oyunu başlatmaz).
                                                                                                                                                                                 
import { roll, shuffle } from './rng.js?v=36969c72';
import { cleanText } from './kyo.js?v=36969c72';
import { round1 } from './rules.js?v=36969c72';
import { ACIL_KARTLAR } from '../data/acil.js?v=36969c72';
import { SURPRIZ_ACIKLAMA, SURPRIZ_ACIKLAMA_MAX, SURPRIZ_ALAN_MAX, SURPRIZ_BASLIK_MAX, SURPRIZ_KART_ID, SURPRIZ_TURLER, surprizBosluklari } from '../data/surpriz.js?v=36969c72';

export const ACIL_MIN_PLAYERS = 2;
export const ACIL_MAX_PLAYERS = 12;
export const ACIL_ROUNDS_MAX = 4;
export const ACIL_SEC                          = { ani: 30, ikilem: 60 };
export const ACIL_KARTLAR_DEGERLER                            = ['karisik', 'ani', 'ikilem'];

                            
                  
                         
                                                           
                           
 

/** Seçili destedeki kartlar. */
export const acilPoolOf = (kartlar                         , cards             = ACIL_KARTLAR)             => (kartlar === 'karisik' ? cards.slice() : cards.filter((c) => c.tur === kartlar));

export function validateAcil(s           , cards             = ACIL_KARTLAR)                {
  const names = s.names.map((n) => String(n ?? '').trim()).filter(Boolean);
  if (names.length < ACIL_MIN_PLAYERS) return 'En az 2 oyuncu gerekir.';
  if (names.length > ACIL_MAX_PLAYERS) return `En fazla ${ACIL_MAX_PLAYERS} oyuncu.`;
  if (new Set(names.map((n) => n.toLocaleLowerCase('tr'))).size !== names.length) return 'İki oyuncunun adı aynı olamaz.';
  const st = s.settings;
  if (!ACIL_KARTLAR_DEGERLER.includes(st.kartlar)) return 'Kart türü geçersiz.';
  if (!Number.isInteger(st.rounds) || st.rounds < 1 || st.rounds > ACIL_ROUNDS_MAX) return `Tur sayısı 1-${ACIL_ROUNDS_MAX} arası olmalı.`;
  const sErr = s.surpriz ? validateSurpriz(s.surpriz, names, st.rounds) : null;
  if (sErr) return sErr;
  // Sürpriz bir normal kartın yerini alır: desteden bir kart eksik çekilir.
  const need = names.length * st.rounds - (s.surpriz ? 1 : 0);
  const have = acilPoolOf(st.kartlar, cards).length;
  if (need > have) return `Seçili destede ${have} kart var, ${need} gerekiyor. Tur ya da oyuncu sayısını azalt ya da Karışık seç.`;
  return null;
}

/** Sürprizin kurulumla uyumu: boşluk, oyuncu listesi (sıra/ad), tur. Geçerliyse null. names: boşları atılmış oyuncu listesi. */
export function validateSurpriz(sp                , names          , rounds        )                {
  const k = sp.kart;
  if (!k || !k.sen.trim() || !k.karsinda.trim() || !k.durum.trim() || !k.amac.trim() || !(k.ilkCumle ?? '').trim()) return 'Sürpriz kartının yazısı boş: sen, karşında, durum, amaç ve ilk cümle dolu olmalı.';
  const bos = surprizBosluklari(`${kartMetni(k)} ${sp.aciklama}`);
  if (bos.length) return `Sürprizde doldurulmamış boşluk var: ${bos.join(' ')}`;
  const ad = names[sp.oyuncuIdx];
  if (ad === undefined || ad.trim().toLocaleLowerCase('tr') !== sp.oyuncu.trim().toLocaleLowerCase('tr')) return 'Sürpriz geçersiz: oyuncu listesi değişti. Sürprizi yeniden hazırla ya da kaldır.';
  if (!Number.isInteger(sp.tur) || sp.tur < 1 || sp.tur > rounds) return 'Sürpriz geçersiz: seçilen tur, oyuncu başına tur sayısından büyük. Sürprizi yeniden hazırla ya da kaldır.';
  return null;
}

const BOS_KART               = { sen: '', karsinda: '', durum: '', amac: '' };

/** Kartın bütün yazısı tek satırda (boşluk taraması için). */
export const kartMetni = (k              )         => [k.sen, k.karsinda, k.durum, k.amac, k.ilkCumle ?? ''].join(' ');

/**
 * Kayıttan okunan sürpriz kartı. Eski kayıtta (tek `metin` alanı) kart, metni DURUM yapan genel bir karta çevrilir;
 * böylece eski taslak ya da yarım oyun kaybolmaz. Hiçbiri yoksa null.
 */
function cleanKart(raw         , legacyMetin          )                      {
  const e = raw                                              ;
  if (e && typeof e === 'object') {
    const kart               = {
      sen: cleanText(e.sen, SURPRIZ_ALAN_MAX.sen),
      karsinda: cleanText(e.karsinda, SURPRIZ_ALAN_MAX.karsinda),
      durum: cleanText(e.durum, SURPRIZ_ALAN_MAX.durum),
      amac: cleanText(e.amac, SURPRIZ_ALAN_MAX.amac),
    };
    // İLK CÜMLE zorunlu: normal Ani durum kartıyla aynı satırlar görünsün (sürpriz ayırt edilemesin).
    const ilk = cleanText(e.ilkCumle, SURPRIZ_ALAN_MAX.ilkCumle);
    if (ilk) kart.ilkCumle = ilk;
    return kart.sen && kart.karsinda && kart.durum && kart.amac && ilk ? kart : null;
  }
  const metin = cleanText(legacyMetin, 240);
  return metin ? { sen: 'Sahnenin oyuncususun.', karsinda: 'Hayali bir kişi. Hepiniz o, ona bakıp konuş.', durum: metin, amac: 'Durumu canlandır.', ilkCumle: 'Hazırım, başlayalım.' } : null;
}

/** Kayıtlı sürpriz taslağı: bozuksa null (sürpriz yok sayılır). */
export function cleanSurprizKur(raw         )                        {
  const e = raw                                              ;
  if (!e || typeof e !== 'object') return null;
  const kart = cleanKart(e.kart, e.metin);
  const oyuncu = cleanText(e.oyuncu, 16);
  const idx = Math.round(Number(e.oyuncuIdx));
  const tur = Math.round(Number(e.tur));
  if (!kart || !oyuncu || !(idx >= 0 && idx < ACIL_MAX_PLAYERS) || !(tur >= 1 && tur <= ACIL_ROUNDS_MAX)) return null;
  return {
    sablon: SURPRIZ_TURLER.includes(e.sablon         ) ? (e.sablon                            ) : 'serbest',
    baslik: cleanText(e.baslik, SURPRIZ_BASLIK_MAX) || 'Ani Haber',
    kart,
    aciklama: cleanText(e.aciklama, SURPRIZ_ACIKLAMA_MAX) || SURPRIZ_ACIKLAMA,
    oyuncu,
    oyuncuIdx: idx,
    tur,
  };
}

const emptyClock = ()            => ({ startedAt: null, pausedAt: null, pausedTotal: 0, lastAt: null });

/** Kayıtlı kurulum taslağı (localStorage): eksik/bozuk alan varsayılana döner. Taslak yoksa null. */
export function cleanAcilSetup(raw         )                   {
  const e = raw                                                                              ;
  if (!e || !Array.isArray(e.names) || e.names.length < 2 || !e.settings || typeof e.settings !== 'object') return null;
  const rounds = Math.round(Number(e.settings.rounds));
  const sp = cleanSurprizKur((e                         ).surpriz);
  return {
    names: e.names.map((n) => String(n ?? '')).slice(0, ACIL_MAX_PLAYERS),
    settings: {
      kartlar: e.settings.kartlar === 'ani' || e.settings.kartlar === 'ikilem' ? e.settings.kartlar : 'karisik',
      rounds: rounds >= 1 && rounds <= ACIL_ROUNDS_MAX ? rounds : 2,
      ...(e.settings.scores === 'hidden' ? { scores: 'hidden'          } : {}),
    },
    ...(sp ? { surpriz: sp } : {}),
  };
}

export function createAcilGame(setup           , seed        , cards             = ACIL_KARTLAR)           {
  const players               = setup.names
    .map((n) => cleanText(n, 16))
    .filter(Boolean)
    .map((name, i) => ({ id: `p${i}`, name }));
  const pool = acilPoolOf(setup.settings.kartlar, cards).map((c) => c.id);
  const [deck, rng] = shuffle(pool, seed);
  const sp = setup.surpriz && !validateSurpriz(setup.surpriz, players.map((p) => p.name), setup.settings.rounds) ? setup.surpriz : null;
  return {
    mode: 'acil',
    version: 1,
    rng,
    settings: { ...setup.settings },
    players,
    turnIndex: 0,
    turns: [],
    current: null,
    deck,
    pool,
    clock: emptyClock(),
    phase: 'turnIntro',
    endedEarly: false,
    ...(sp ? { surpriz: { actorId: `p${sp.oyuncuIdx}`, turnIndex: (sp.tur - 1) * players.length + sp.oyuncuIdx, baslik: sp.baslik, kart: sp.kart, aciklama: sp.aciklama, done: false } } : {}),
  };
}

const PHASES              = ['turnIntro', 'card', 'play', 'vote', 'turnResult', 'reveal', 'final'];
const asInt = (v         , min        , max        , dflt        )         => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
};
const asTime = (v         )                => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);

/**
 * Kayıttan okunan oyunu güvenli şekle getirir. Bozuksa null.
 * Bilinmeyen deste kimlikleri atılır; duraklatılmamış `play` evresi son işlem anında duraklatılmış açılır
 * (arkada geçen süre sayılmaz).
 */
export function normalizeAcilGame(g          , cards             = ACIL_KARTLAR)                  {
  if (!g || g.mode !== 'acil' || g.version !== 1 || !Array.isArray(g.players) || !g.players.length || !Array.isArray(g.turns)) return null;
  if (!PHASES.includes(g.phase)) return null;
  const known = new Set(cards.map((c) => c.id));
  const surpriz = normalizeSurpriz(g.surpriz, g.players);
  if (surpriz) known.add(SURPRIZ_KART_ID);
  const players               = [];
  for (const p of g.players) {
    const name = cleanText(p?.name, 16);
    if (!p || typeof p.id !== 'string' || !p.id || !name) return null;
    players.push({ id: p.id, name });
  }
  if (new Set(players.map((p) => p.id)).size !== players.length) return null;
  const ids = new Set(players.map((p) => p.id));
  const fixTurn = (t          )                  => {
    if (!t || !ids.has(t.actorId) || typeof t.cardId !== 'string' || !known.has(t.cardId) || !Array.isArray(t.votes) || !Array.isArray(t.voterIds)) return null;
    if (!t.voterIds.every((v) => ids.has(v))) return null;
    const votes             = [];
    for (const v of t.votes) {
      const sc = Math.round(Number(v?.score));
      if (!v || !ids.has(v.voterId) || !(sc >= 1 && sc <= 10)) return null;
      votes.push({ voterId: v.voterId, score: sc });
    }
    const karsiId = typeof t.karsiId === 'string' && ids.has(t.karsiId) && t.karsiId !== t.actorId ? t.karsiId : undefined;
    return { index: asInt(t.index, 0, 10_000, 0), actorId: t.actorId, cardId: t.cardId, ...(karsiId ? { karsiId } : {}), voterIds: t.voterIds.slice(), votes, endedBy: t.endedBy === 'early' || t.endedBy === 'time' ? t.endedBy : null };
  };
  const turns = g.turns.map(fixTurn);
  if (turns.some((t) => !t)) return null;
  const settings               = {
    kartlar: g.settings?.kartlar === 'ani' || g.settings?.kartlar === 'ikilem' ? g.settings.kartlar : 'karisik',
    rounds: asInt(g.settings?.rounds, 1, ACIL_ROUNDS_MAX, 2),
    ...(g.settings?.scores === 'hidden' ? { scores: 'hidden'          } : {}),
  };
  let pool = (Array.isArray(g.pool) ? g.pool : []).map(String).filter((id) => known.has(id));
  if (!pool.length) pool = acilPoolOf(settings.kartlar, cards).map((c) => c.id);
  const deck = (Array.isArray(g.deck) ? g.deck : []).map(String).filter((id) => pool.includes(id));
  const c = g.clock;
  const startedAt = asTime(c?.startedAt);
  const lastAt = asTime(c?.lastAt);
  const clock            = { startedAt, pausedAt: asTime(c?.pausedAt), pausedTotal: asTime(c?.pausedTotal) ?? 0, lastAt };
  const rng = typeof g.rng === 'number' && Number.isFinite(g.rng) ? g.rng : 1;
  const base           = {
    mode: 'acil',
    version: 1,
    rng,
    settings,
    players,
    turnIndex: asInt(g.turnIndex, 0, 10_000, turns.length),
    turns: turns              ,
    current: null,
    deck,
    pool,
    clock: emptyClock(),
    phase: g.phase,
    endedEarly: g.endedEarly === true,
    ...(surpriz ? { surpriz } : {}),
  };
  if (g.phase === 'reveal' && !surpriz) return null;
  if (g.phase === 'card' || g.phase === 'vote' || g.phase === 'reveal') {
    const cur = fixTurn(g.current            );
    return cur ? { ...base, current: cur } : null;
  }
  if (g.phase === 'play') {
    const cur = fixTurn(g.current            );
    if (!cur || startedAt === null) return null;
    // Duraklatılmamışsa son işlem anında dondur: telefon kapalıyken geçen süre sayılmasın.
    if (clock.pausedAt === null) clock.pausedAt = Math.max(startedAt, lastAt ?? startedAt);
    return { ...base, current: cur, clock };
  }
  if (g.phase === 'turnResult' && !turns.length) return null;
  return base;
}

function normalizeSurpriz(raw                             , players              )                         {
  if (!raw || typeof raw !== 'object' || !Array.isArray(players)) return null;
  const done = raw.done === true;
  const turnIndex = Math.round(Number(raw.turnIndex));
  if (typeof raw.actorId !== 'string' || !players.some((p) => p?.id === raw.actorId) || !(turnIndex >= 0 && turnIndex < 10_000)) return null;
  const kart = done ? { ...BOS_KART } : cleanKart((raw                      ).kart, (raw                       ).metin);
  if (!kart) return null;
  return { actorId: raw.actorId, turnIndex, baslik: done ? '' : cleanText(raw.baslik, SURPRIZ_BASLIK_MAX) || 'Ani Haber', kart, aciklama: done ? '' : cleanText(raw.aciklama, SURPRIZ_ACIKLAMA_MAX) || SURPRIZ_ACIKLAMA, done };
}

/** Bu tur sürpriz kartı mı? (Görünüşte normal Ani durumdur.) */
export const acilIsSurpriz = (g          )          => g.current?.cardId === SURPRIZ_KART_ID && !!g.surpriz;

/** Turun kartı: normal kart ya da sürpriz kartı (görünüşte normal Ani durum). */
export function acilCardOf(g          , id                    , cards             = ACIL_KARTLAR)                       {
  if (id === SURPRIZ_KART_ID && g.surpriz) return { id, tur: 'ani', baslik: g.surpriz.baslik, ...g.surpriz.kart, kurallar: [] };
  return cards.find((c) => c.id === id);
}

/** Kartta `[İSİM]` var mı? */
export const acilKartIsimli = (c          )          => /\[İSİM\]/.test(`${kartMetni(c)} ${c.kurallar.join(' ')}`);

/** `[İSİM]` boşluklarını doldurur; ad yoksa güvenli yedek "arkadaşın". Sürpriz kartında boşluk kalmaz (organizatör doldurur). */
export function acilKartDoldur(c          , ad                           )           {
  const kim = (ad ?? '').trim() || 'arkadaşın';
  const f = (t        )         => t.replace(/\[İSİM\]/g, kim);
  return { ...c, sen: f(c.sen), karsinda: f(c.karsinda), durum: f(c.durum), amac: f(c.amac), ...(c.ilkCumle !== undefined ? { ilkCumle: f(c.ilkCumle) } : {}), kurallar: c.kurallar.map(f) };
}

/** Şu anki turun ekranda görünen kartı: `[İSİM]` bu turun karşı oyuncusunun adıyla dolu. Kart bulunamazsa undefined. */
export function acilShownCard(g          , cards             = ACIL_KARTLAR)                       {
  const t = g.current;
  if (!t) return undefined;
  const c = acilCardOf(g, t.cardId, cards);
  if (!c) return undefined;
  const karsi = t.karsiId && t.karsiId !== t.actorId ? g.players.find((p) => p.id === t.karsiId) : undefined;
  return acilKartDoldur(c, karsi?.name);
}

                        
                                                                     
                                                  
                                  
                                   
                                                                   
                                                                     
                                                                                           
                                                                                
                        
                        

export const acilTotalTurns = (g          )         => g.players.length * g.settings.rounds;
export const acilActorId = (g          )         => g.players[g.turnIndex % g.players.length].id;

export function acilPlayer(g          , id        )             {
  const p = g.players.find((x) => x.id === id);
  if (!p) throw new Error(`oyuncu yok: ${id}`);
  return p;
}

/** Sıradaki oyuncunun puanlayıcıları: diğer herkes, oyuncudan sonra saat yönünde. */
export function acilVoters(g          , actorId        )           {
  const n = g.players.length;
  const i = g.players.findIndex((p) => p.id === actorId);
  const out           = [];
  for (let k = 1; k < n; k++) out.push(g.players[(i + k) % n].id);
  return out;
}

/** Kartın süresi (sn): Ani durum 30, İkilem 60. */
export const acilCardSec = (c                      )         => ACIL_SEC[c?.tur === 'ikilem' ? 'ikilem' : 'ani'];

/** Turun kalan süresi (ms). Başlamadıysa tam süre; duraklıysa duraklama anında donar. */
export function acilRemainingMs(g          , now        , cards             = ACIL_KARTLAR)         {
  const card = cards.find((c) => c.id === g.current?.cardId);
  const total = acilCardSec(card) * 1000;
  const c = g.clock;
  if (c.startedAt === null) return total;
  const end = c.pausedAt ?? now;
  return total - Math.max(0, end - c.startedAt - c.pausedTotal);
}

function toVote(g          , by                  )           {
  if (!g.current) return g;
  return { ...g, current: { ...g.current, endedBy: by, voterIds: acilVoters(g, g.current.actorId) }, clock: emptyClock(), phase: 'vote' };
}

export function acilReduce(g          , a            , cards             = ACIL_KARTLAR)           {
  const cur = g.current;
  switch (a.type) {
    case 'openCard': {
      if (g.phase !== 'turnIntro' || !g.deck.length) return g;
      if (g.surpriz && !g.surpriz.done && g.surpriz.turnIndex === g.turnIndex && g.surpriz.actorId === acilActorId(g)) {
        const st           = { index: g.turnIndex, actorId: g.surpriz.actorId, cardId: SURPRIZ_KART_ID, voterIds: [], votes: [], endedBy: null };
        return { ...g, current: st, clock: emptyClock(), phase: 'card' };
      }
      const [first, ...rest] = g.deck;
      const actorId = acilActorId(g);
      const turn           = { index: g.turnIndex, actorId, cardId: first, voterIds: [], votes: [], endedBy: null };
      // `[İSİM]` için oynayan dışındaki rastgele bir oyuncu seçilir; seçim turda saklanır (ekran yenilense de aynı ad).
      const kart = cards.find((c) => c.id === first);
      const others = g.players.filter((p) => p.id !== actorId);
      if (kart && acilKartIsimli(kart) && others.length) {
        const [n, rng] = roll(g.rng, others.length);
        return { ...g, rng, deck: rest, current: { ...turn, karsiId: others[n - 1].id }, clock: emptyClock(), phase: 'card' };
      }
      return { ...g, deck: rest, current: turn, clock: emptyClock(), phase: 'card' };
    }
    case 'start':
      if (g.phase !== 'card' || !cur) return g;
      return { ...g, clock: { startedAt: a.now, pausedAt: null, pausedTotal: 0, lastAt: a.now }, phase: 'play' };
    case 'pause':
      if (g.phase !== 'play' || g.clock.pausedAt !== null) return g;
      return { ...g, clock: { ...g.clock, pausedAt: a.now } };
    case 'resume': {
      if (g.phase !== 'play' || g.clock.pausedAt === null) return g;
      const gap = Math.max(0, a.now - g.clock.pausedAt);
      return { ...g, clock: { ...g.clock, pausedAt: null, pausedTotal: g.clock.pausedTotal + gap, lastAt: a.now } };
    }
    case 'finish':
      if (g.phase !== 'play' || !cur || g.clock.pausedAt !== null) return g;
      if (acilIsSurpriz(g)) return { ...g, clock: emptyClock(), phase: 'reveal' };
      return toVote(g, acilRemainingMs(g, a.now, cards) <= 0 ? 'time' : 'early');
    case 'timeUp':
      // Sürpriz turunda süre görünür ama dolunca tur kendiliğinden bitmez; oyuncu "Bitti"ye basar.
      if (g.phase !== 'play' || !cur || acilIsSurpriz(g) || g.clock.pausedAt !== null || acilRemainingMs(g, a.now, cards) > 0) return g;
      return toVote(g, 'time');
    case 'voteAll': {
      if (g.phase !== 'vote' || !cur) return g;
      const left = cur.voterIds.length;
      if (!Array.isArray(a.scores) || a.scores.length !== left) return g;
      const sc = a.scores.map((x) => Math.round(Number(x)));
      if (!sc.every((x) => x >= 1 && x <= 10)) return g;
      const done           = { ...cur, votes: cur.voterIds.map((voterId, i) => ({ voterId, score: sc[i] })) };
      return { ...g, current: null, turns: [...g.turns, done], turnIndex: g.turnIndex + 1, phase: 'turnResult' };
    }
    case 'revealNext': {
      if (g.phase !== 'reveal' || !g.surpriz) return g;
      const sp = { ...g.surpriz, baslik: '', kart: { ...BOS_KART }, aciklama: '', done: true };
      const turnIndex = g.turnIndex + 1;
      return { ...g, surpriz: sp, current: null, clock: emptyClock(), turnIndex, phase: turnIndex >= acilTotalTurns(g) ? 'final' : 'turnIntro' };
    }
    case 'nextTurn':
      if (g.phase !== 'turnResult') return g;
      if (g.turnIndex >= acilTotalTurns(g)) return { ...g, current: null, phase: 'final' };
      return { ...g, current: null, phase: 'turnIntro' };
    case 'endGame':
      // Yarım kalan tur oynanmamış sayılır; bitmiş turlar korunur.
      return { ...g, current: null, clock: emptyClock(), endedEarly: true, phase: 'final', ...(g.surpriz ? { surpriz: { ...g.surpriz, baslik: '', kart: { ...BOS_KART }, aciklama: '', done: true } } : {}) };
    default:
      return g;
  }
}

// ---------- puan ----------

/** Tur puanı: puanlayanların ortalaması, bir ondalık. */
export function acilTurnScore(t          )         {
  if (!t.votes.length) return 0;
  return round1(t.votes.reduce((a, v) => a + v.score, 0) / t.votes.length);
}

                          
                   
                
                
               
                                                              
 

/** Sıralama: toplam puan, eşitlikte tek turdaki en yüksek puan; hâlâ eşitse ortak sıra. */
export function acilStandings(g          )            {
  const rows = g.players.map((p) => {
    const ts = g.turns.filter((t) => t.actorId === p.id);
    const scores = ts.map(acilTurnScore);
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
export function acilSkipResult(g          )           {
  return g.phase === 'turnResult' ? acilReduce(g, { type: 'nextTurn' }) : g;
}
