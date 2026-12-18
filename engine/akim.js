// Sosyal Medya Akımları durum makinesi. Saf: (oyun, eylem) -> yeni oyun. Acil Durum ile aynı kalıp: phase, reduce, tohumlu rng.
//
// Her tur bir akımdır (kurulumda seçilen ya da Karışık'ta sırayla rastgele; art arda aynı akım gelmez). Akışlar:
//   fiyat:    card -> pick (en yakın tahmin kim? ya da kimse) -> sonraki tur
//   kor:      place (5 öğe tek tek, geri alma yok) -> korEnd (tam liste) -> sonraki tur (puansız)
//   bes:      card -> timer (5 sn, süreyi arayüz tutar) -> judge (Evet/Hayır) -> sonraki tur
//   ritim:    card -> timer (4 hazırlık + 8 + 8 vuruş, arayüz çalar) -> judge -> sonraki tur
//   hangimiz: card -> count (3-2-1) -> show -> pick (isteğe bağlı) -> sonraki tur (puansız)
//   sahtekar: secretGate/secretView (her oyuncu için) -> hints -> vote -> reveal -> sonraki tur (tüm grubun turu)
// Süreler kayda girmez: yarım kalan sayım kayıttan açılınca (ya da kamera açılınca) `reset` ile karta döner.
// Kartlar akım başına tekrarsız desteden çekilir; deste bitince karıştırılıp yenilenir.
                                                                                                                          
import { roll, shuffle } from './rng.js?v=4ab5863e';
import { cleanText } from './kyo.js?v=4ab5863e';
import { AKIM_BY_ID, AKIM_KART_BY_ID, AKIM_SIRASI } from '../data/akim.js?v=4ab5863e';

export const AKIM_MIN_PLAYERS = 2;
export const AKIM_MAX_PLAYERS = 12;
export const AKIM_ROUNDS_MAX = 4;
/** İçimizdeki Sahtekar en az bu kadar oyuncu ister. */
export const AKIM_SAHTEKAR_MIN = 3;
/** Kör Sıralama: sıra sayısı (= öğe sayısı). */
export const AKIM_KOR_SIRA = 5;
/** 5 Saniyede 3 Şey sayım süresi ve Hangimiz Daha 3-2-1 sayımı (ms). */
export const AKIM_BES_MS = 5000;
export const AKIM_SAYIM_MS = 3000;
export const AKIM_SECIMLER              = ['karisik', ...AKIM_SIRASI];
export const AKIM_ADI = 'Sosyal Medya Akımları';

                            
                  
                         
 

                        
                                                                                                      
                                                       
                                                                     
                                        
                                                         
                                                                                                                                            
                                                                        
                                                
                                                               
                                                                                                             
                                          
                                                    
                                                          
                        

/** Oyuncu sayısına göre çekilebilecek akımlar (Sahtekar en az 3 oyuncu ister). */
export const akimUygun = (oyuncu        )           => AKIM_SIRASI.filter((id) => id !== 'sahtekar' || oyuncu >= AKIM_SAHTEKAR_MIN);

export function validateAkim(s           )                {
  const names = s.names.map((n) => String(n ?? '').trim()).filter(Boolean);
  if (names.length < AKIM_MIN_PLAYERS) return 'En az 2 oyuncu gerekir.';
  if (names.length > AKIM_MAX_PLAYERS) return `En fazla ${AKIM_MAX_PLAYERS} oyuncu.`;
  if (new Set(names.map((n) => n.toLocaleLowerCase('tr'))).size !== names.length) return 'İki oyuncunun adı aynı olamaz.';
  const st = s.settings;
  if (!AKIM_SECIMLER.includes(st.akim)) return 'Akım geçersiz.';
  if (!Number.isInteger(st.rounds) || st.rounds < 1 || st.rounds > AKIM_ROUNDS_MAX) return `Tur sayısı 1-${AKIM_ROUNDS_MAX} arası olmalı.`;
  if (st.akim === 'sahtekar' && names.length < AKIM_SAHTEKAR_MIN) return `${AKIM_BY_ID.sahtekar.ad} en az ${AKIM_SAHTEKAR_MIN} oyuncu ister. Oyuncu ekle ya da başka akım seç.`;
  return null;
}

/** Kayıtlı kurulum taslağı (localStorage): eksik/bozuk alan varsayılana döner, bilinmeyen akım Karışık olur. Taslak yoksa null. */
export function cleanAkimSetup(raw         )                   {
  const e = raw                                                                              ;
  if (!e || !Array.isArray(e.names) || e.names.length < AKIM_MIN_PLAYERS || !e.settings || typeof e.settings !== 'object') return null;
  const rounds = Math.round(Number(e.settings.rounds));
  return {
    names: e.names.map((n) => String(n ?? '')).slice(0, AKIM_MAX_PLAYERS),
    settings: {
      akim: AKIM_SECIMLER.includes(e.settings.akim             ) ? (e.settings.akim             ) : 'karisik',
      rounds: rounds >= 1 && rounds <= AKIM_ROUNDS_MAX ? rounds : 2,
    },
  };
}

const emptyDecks = ()                           => ({ fiyat: [], kor: [], bes: [], ritim: [], hangimiz: [], sahtekar: [] });

export function createAkimGame(setup           , seed        )           {
  const players               = setup.names
    .map((n) => cleanText(n, 16))
    .filter(Boolean)
    .map((name, i) => ({ id: `p${i}`, name }));
  const g           = {
    mode: 'akim',
    version: 1,
    rng: seed,
    settings: { ...setup.settings },
    players,
    turnIndex: 0,
    turns: [],
    current: null,
    decks: emptyDecks(),
    lastAkim: null,
    shown: {},
    phase: 'card',
    endedEarly: false,
  };
  return startTurn(g);
}

export const akimTotalTurns = (g          )         => g.players.length * g.settings.rounds;
/** Sıradaki oyuncu (turu oynayan). Sahtekar turunda da sırayı tutar ama tur bütün grubundur. */
export const akimActorId = (g          )         => g.players[g.turnIndex % g.players.length].id;
export const akimPlayer = (g          , id        )             => g.players.find((p) => p.id === id) ?? { id, name: '?' };

/** Tur başında akım seçimi: tek akım seçiliyse o; Karışık'ta uygun olanlardan, bir önceki hariç, rastgele. */
function pickAkim(g          )                   {
  if (g.settings.akim !== 'karisik') return [g.settings.akim, g.rng];
  const uygun = akimUygun(g.players.length);
  const aday = uygun.filter((id) => id !== g.lastAkim);
  const [r, s] = roll(g.rng, aday.length);
  return [aday[r - 1], s];
}

/** Akımın destesinden bir kart çeker; deste boşsa kartlar karıştırılıp yenilenir. */
function drawCard(decks                          , rng        , akim        )                                                               {
  let deck = decks[akim];
  let s = rng;
  if (!deck.length) [deck, s] = shuffle(AKIM_BY_ID[akim].kartlar.map((k) => k.id), s);
  const [id, ...rest] = deck;
  return { id, decks: { ...decks, [akim]: rest }, rng: s };
}

function startTurn(g          )           {
  const [akim, s0] = pickAkim(g);
  const d = drawCard(g.decks, s0, akim);
  let rng = d.rng;
  const cur              = { akim, actorId: akimActorId(g), cardId: d.id, order: [], slots: Array(AKIM_KOR_SIRA).fill(null), step: 0 };
  let phase            = 'card';
  if (akim === 'kor') {
    const [order, s] = shuffle(Array.from({ length: AKIM_KOR_SIRA }, (_, i) => i), rng);
    rng = s;
    cur.order = order;
    phase = 'place';
  } else if (akim === 'sahtekar') {
    const [a, s1] = roll(rng, g.players.length);
    const [b, s2] = roll(s1, g.players.length);
    rng = s2;
    cur.impostorId = g.players[a - 1].id;
    cur.hintStart = b - 1;
    phase = 'secretGate';
  }
  return { ...g, rng, decks: d.decks, current: cur, phase };
}

/** Turu kaydeder; son turdaysa oyunu bitirir, değilse sıradaki turu başlatır. */
function endTurn(g          , extra                                                        )           {
  const c = g.current ;
  const turn           = { index: g.turns.length, akim: c.akim, actorId: c.actorId, cardId: c.cardId, ...extra };
  const turns = [...g.turns, turn];
  const base           = { ...g, turns, turnIndex: turns.length, current: null, lastAkim: c.akim };
  return turns.length >= akimTotalTurns(g) ? { ...base, phase: 'final' } : startTurn(base);
}

export function akimReduce(g          , a            )           {
  if (g.phase === 'final') return g;
  const c = g.current;
  if (a.type === 'endGame') return { ...g, current: null, phase: 'final', endedEarly: true };
  if (!c) return g;
  switch (a.type) {
    case 'start': {
      if (g.phase !== 'card') return g;
      if (c.akim === 'fiyat') return { ...g, phase: 'pick' };
      if (c.akim === 'bes' || c.akim === 'ritim') return { ...g, phase: 'timer' };
      if (c.akim === 'hangimiz') return { ...g, phase: 'count' };
      return g;
    }
    case 'timeUp':
      if (g.phase === 'timer') return { ...g, phase: 'judge' };
      if (g.phase === 'count') return { ...g, phase: 'show' };
      return g;
    case 'reset':
      return g.phase === 'timer' || g.phase === 'count' ? { ...g, phase: 'card' } : g;
    case 'showDone':
      return g.phase === 'show' ? { ...g, phase: 'pick' } : g;
    case 'answer':
      if (g.phase !== 'judge') return g;
      return endTurn(g, { points: a.ok ? { [c.actorId]: 1 } : {} });
    case 'pickPlayer': {
      if (g.phase !== 'pick') return g;
      const id = a.id !== null && g.players.some((p) => p.id === a.id) ? a.id : null;
      if (c.akim === 'fiyat') return endTurn(g, { points: id ? { [id]: 1 } : {} });
      // hangimiz: puansız; seçilen oyun sonu listesine yazılır.
      const shown = id ? { ...g.shown, [id]: (g.shown[id] ?? 0) + 1 } : g.shown;
      return endTurn({ ...g, shown }, { points: {}, shownId: id });
    }
    case 'place': {
      if (g.phase !== 'place' || !Number.isInteger(a.slot) || a.slot < 0 || a.slot >= AKIM_KOR_SIRA || c.slots[a.slot] !== null) return g;
      const slots = c.slots.slice();
      slots[a.slot] = c.order[c.step];
      const step = c.step + 1;
      return { ...g, current: { ...c, slots, step }, phase: step >= AKIM_KOR_SIRA ? 'korEnd' : 'place' };
    }
    case 'show':
      return g.phase === 'secretGate' ? { ...g, phase: 'secretView' } : g;
    case 'conceal':
      return g.phase === 'secretView' ? { ...g, phase: 'secretGate' } : g;
    case 'hide': {
      if (g.phase !== 'secretView') return g;
      const step = c.step + 1;
      return step >= g.players.length ? { ...g, current: { ...c, step }, phase: 'hints' } : { ...g, current: { ...c, step }, phase: 'secretGate' };
    }
    case 'hintsDone':
      return g.phase === 'hints' ? { ...g, phase: 'vote' } : g;
    case 'accuse':
      return g.phase === 'vote' && g.players.some((p) => p.id === a.id) ? { ...g, current: { ...c, accusedId: a.id }, phase: 'reveal' } : g;
    case 'nextTurn': {
      if (g.phase === 'korEnd') return endTurn(g, { points: {} });
      if (g.phase !== 'reveal' || !c.impostorId || !c.accusedId) return g;
      const found = c.accusedId === c.impostorId;
      // Bulunduysa sahtekar dışındaki herkese +1, bulunamadıysa sahtekara +2.
      const points                         = found ? Object.fromEntries(g.players.filter((p) => p.id !== c.impostorId).map((p) => [p.id, 1])) : { [c.impostorId]: 2 };
      return endTurn(g, { points, impostorId: c.impostorId, accusedId: c.accusedId, found });
    }
    default:
      return g;
  }
}

/** Sahtekar ipucu sırası: rastgele başlayan oyuncudan başlayıp iki tur (oyuncu sayısı x 2 kişi). */
export function akimIpucuSirasi(g          )               {
  const n = g.players.length;
  const bas = g.current?.hintStart ?? 0;
  return Array.from({ length: n }, (_, i) => g.players[(bas + i) % n]);
}

                           
                   
                
               
 

/** Puan tablosu: toplam puana göre, eşitlikte aynı sıra (1,1,3). */
export function akimStandings(g          )             {
  const total = (id        )         => g.turns.reduce((s, t) => s + (t.points[id] ?? 0), 0);
  const rows = g.players.map((p) => ({ playerId: p.id, total: total(p.id) })).sort((a, b) => b.total - a.total);
  let rank = 0;
  return rows.map((r, i) => {
    if (i === 0 || rows[i - 1].total !== r.total) rank = i + 1;
    return { ...r, rank };
  });
}

/** Hangimiz: "Grubun seçtikleri" (çok seçilenden aza; hiç seçilmeyen yok). */
export function akimSecilenler(g          )                                       {
  return g.players
    .map((p) => ({ playerId: p.id, sayi: g.shown[p.id] ?? 0 }))
    .filter((r) => r.sayi > 0)
    .sort((a, b) => b.sayi - a.sayi);
}

// ---------- Ritme Uy zamanlama planı (saf) ----------

                             
                                  
            
                                                                       
                        
              
 

export const RITIM_HAZIRLIK = 4;
export const RITIM_BPM_1 = 90;
export const RITIM_BPM_2 = 120;

/** 4 hazırlık + 8 kelime (90 BPM) + 8 kelime (120 BPM) = 20 vuruş. */
export function ritimPlani()               {
  const out               = [];
  let t = 0;
  const ekle = (bpm        , kelime               )       => {
    out.push({ t: Math.round(t), kelime, bpm });
    t += 60_000 / bpm;
  };
  for (let i = 0; i < RITIM_HAZIRLIK; i++) ekle(RITIM_BPM_1, null);
  for (let i = 0; i < 8; i++) ekle(RITIM_BPM_1, i);
  for (let i = 0; i < 8; i++) ekle(RITIM_BPM_2, i);
  return out;
}

/** Ritim bitişi: son vuruş bir vuruş süresi kadar sürer. */
export function ritimSureMs()         {
  const p = ritimPlani();
  const son = p[p.length - 1];
  return son.t + Math.round(60_000 / son.bpm);
}

// ---------- kayıt ----------

const PHASES              = ['card', 'timer', 'judge', 'pick', 'place', 'korEnd', 'count', 'show', 'secretGate', 'secretView', 'hints', 'vote', 'reveal', 'final'];

/**
 * Kayıttan okunan oyun. Bozuksa null (kayıt yok sayılır). Süre taşıyan evreler (timer, count) kartın başına döner,
 * gizli görünüm (secretView) kapıya döner: kelime uygulama kapanınca açık kalmaz.
 */
export function normalizeAkimGame(raw         )                  {
  const g = raw                                        ;
  if (!g || g.mode !== 'akim' || g.version !== 1 || !Array.isArray(g.players) || g.players.length < AKIM_MIN_PLAYERS || g.players.length > AKIM_MAX_PLAYERS) return null;
  if (!g.players.every((p) => p && typeof p.id === 'string' && typeof p.name === 'string')) return null;
  if (!g.settings || !PHASES.includes(g.phase             ) || !Array.isArray(g.turns)) return null;
  const rounds = Math.round(Number(g.settings.rounds));
  const settings               = { akim: AKIM_SECIMLER.includes(g.settings.akim) ? g.settings.akim : 'karisik', rounds: rounds >= 1 && rounds <= AKIM_ROUNDS_MAX ? rounds : 2 };
  const decks = emptyDecks();
  for (const id of AKIM_SIRASI) {
    const d = (g.decks                                       )?.[id];
    if (Array.isArray(d)) decks[id] = d.filter((x)              => typeof x === 'string' && AKIM_BY_ID[id].kartlar.some((k) => k.id === x));
  }
  let phase = g.phase             ;
  let current = g.current ?? null;
  if (phase !== 'final') {
    if (!current || !AKIM_SIRASI.includes(current.akim) || !AKIM_KART_BY_ID[current.cardId] || !Array.isArray(current.slots) || current.slots.length !== AKIM_KOR_SIRA || !Array.isArray(current.order)) return null;
    if (current.akim === 'sahtekar' && !g.players.some((p) => p.id === current .impostorId)) return null;
    if (current.akim === 'kor' && current.order.length !== AKIM_KOR_SIRA) return null;
    current = { ...current, step: Math.max(0, Math.round(Number(current.step)) || 0) };
  } else current = null;
  if (phase === 'timer' || phase === 'count') phase = 'card';
  if (phase === 'secretView') phase = 'secretGate';
  return {
    mode: 'akim',
    version: 1,
    rng: Number(g.rng) | 0,
    settings,
    players: g.players.map((p) => ({ id: p.id, name: p.name })),
    turnIndex: Math.max(0, Math.round(Number(g.turnIndex)) || 0),
    turns: g.turns,
    current,
    decks,
    lastAkim: g.lastAkim && AKIM_SIRASI.includes(g.lastAkim) ? g.lastAkim : null,
    shown: g.shown && typeof g.shown === 'object' ? g.shown : {},
    phase,
    endedEarly: !!g.endedEarly,
  };
}
