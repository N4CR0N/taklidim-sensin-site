// Tiyatro durum makinesi. Saf: (oyun, eylem) -> yeni oyun. Acil Durum ile aynı kalıp, süre yok.
//
// Akış: intro (eser, rol dağıtımı, ipucu; "Perde") -> read (dörtlük dörtlük, okuyan rolün oyuncusu) -> vote (izleyici varsa
// rolü olmayanlar, yoksa sahnedeki oyuncular kendileri hariç herkesi 1-10 puanlar) -> sceneResult ("Gizli, sonda göster"de
// atlanır) -> ... -> final. Her sahne puanlanır. (Eski kayıttaki "applause" evresi yüklenirken sceneResult'a çevrilir.)
//
// Sahneler bir oyunda tekrar etmez ve oyuncu sayısından fazla rolü olan sahne seçilmez. Roller oyun başında bütün sahneler için
// dağıtılır: herkes eşit sayıda sahnede oynar (en çok bir fark), aynı sahnede bir oyuncu tek rol.
                                                                                                                                           
import { shuffle } from './rng.js?v=ada3a6b2';
import { cleanText } from './kyo.js?v=ada3a6b2';
import { round1 } from './rules.js?v=ada3a6b2';
import { TIYATRO_SAHNELER } from '../data/tiyatro.js?v=ada3a6b2';

export const TIYATRO_MIN_PLAYERS = 2;
export const TIYATRO_MAX_PLAYERS = 12;
export const TIYATRO_SCENES_MAX = 8;
export const TIYATRO_SCENES_DEFAULT = 3;

                               
                  
                            
 

/** Oyuncu sayısına uygun sahneler: rol sayısı oyuncu sayısını aşmayanlar. */
export const tiyatroEligible = (players        , sahneler                 = TIYATRO_SAHNELER)                 => sahneler.filter((s) => s.roller.length <= players);

export function validateTiyatro(s              , sahneler                 = TIYATRO_SAHNELER)                {
  const names = s.names.map((n) => String(n ?? '').trim()).filter(Boolean);
  if (names.length < TIYATRO_MIN_PLAYERS) return `En az ${TIYATRO_MIN_PLAYERS} oyuncu gerekir.`;
  if (names.length > TIYATRO_MAX_PLAYERS) return `En fazla ${TIYATRO_MAX_PLAYERS} oyuncu.`;
  if (new Set(names.map((n) => n.toLocaleLowerCase('tr'))).size !== names.length) return 'İki oyuncunun adı aynı olamaz.';
  const k = s.settings.scenes;
  if (!Number.isInteger(k) || k < 1 || k > TIYATRO_SCENES_MAX) return `Sahne sayısı 1-${TIYATRO_SCENES_MAX} arası olmalı.`;
  const have = tiyatroEligible(names.length, sahneler).length;
  if (k > have) return `${names.length} oyuncuya uygun ${have} sahne var, ${k} istendi. Sahne sayısını azalt ya da oyuncu ekle.`;
  return null;
}

/** Oynanacak sahne sayısı: seçilen sayı, uygun sahne sayısını aşarsa uygun sayı. Oyuncu adları eksikken seçim aynen döner. */
export const tiyatroSahneSayisi = (players        , secilen        , sahneler                 = TIYATRO_SAHNELER)         =>
  players < TIYATRO_MIN_PLAYERS ? secilen : Math.min(secilen, tiyatroEligible(players, sahneler).length);

/** Kurulum ekranındaki seçimden oyunun kurulumu: boş adlar atılır, sahne sayısı oyuncuya uyar. Seçimin kendisi değişmez. */
export function tiyatroOyunKurulumu(s              , sahneler                 = TIYATRO_SAHNELER)               {
  const names = s.names.map((n) => n.trim()).filter(Boolean);
  return { names, settings: { ...s.settings, scenes: tiyatroSahneSayisi(names.length, s.settings.scenes, sahneler) } };
}

/** Kayıtlı kurulum taslağı (localStorage): eksik/bozuk alan varsayılana döner. Taslak yoksa null. */
export function cleanTiyatroSetup(raw         )                      {
  const e = raw                                                                              ;
  if (!e || !Array.isArray(e.names) || e.names.length < TIYATRO_MIN_PLAYERS || !e.settings || typeof e.settings !== 'object') return null;
  const k = Math.round(Number(e.settings.scenes));
  return {
    names: e.names.map((n) => String(n ?? '')).slice(0, TIYATRO_MAX_PLAYERS),
    settings: {
      scenes: k >= 1 && k <= TIYATRO_SCENES_MAX ? k : TIYATRO_SCENES_DEFAULT,
      ...(e.settings.scores === 'hidden' ? { scores: 'hidden'          } : {}),
    },
  };
}

/**
 * Rol dağıtımı: her sahne için rol sayısı kadar oyuncu seçilir. Önce en az sahnede oynayan, eşitlikte en uzun süredir
 * oynamayan seçilir (dönüşüm); seçilenler rollere karıştırılarak dağıtılır. Dönüş: casts[sahne][rol] = oyuncu indeksi.
 */
export function tiyatroDistribute(playerCount        , roleCounts          , seed        )                                     {
  const played = new Array        (playerCount).fill(0);
  const last = new Array        (playerCount).fill(-1);
  let rng = seed;
  const casts             = [];
  roleCounts.forEach((k, si) => {
    let order          ;
    [order, rng] = shuffle(Array.from({ length: playerCount }, (_, i) => i), rng);
    const tie = new Map(order.map((p, i) => [p, i]));
    const chosen = order.slice().sort((a, b) => played[a] - played[b] || last[a] - last[b] || tie.get(a)  - tie.get(b) ).slice(0, k);
    let cast          ;
    [cast, rng] = shuffle(chosen, rng);
    for (const p of cast) {
      played[p]++;
      last[p] = si;
    }
    casts.push(cast);
  });
  return { casts, rng };
}

export function createTiyatroGame(setup              , seed        , sahneler                 = TIYATRO_SAHNELER)              {
  const players                  = setup.names
    .map((n) => cleanText(n, 16))
    .filter(Boolean)
    .map((name, i) => ({ id: `p${i}`, name }));
  const [pool, r1] = shuffle(tiyatroEligible(players.length, sahneler), seed);
  const chosen = pool.slice(0, setup.settings.scenes);
  const { casts, rng } = tiyatroDistribute(players.length, chosen.map((s) => s.roller.length), r1);
  return {
    mode: 'tiyatro',
    version: 1,
    rng,
    settings: { ...setup.settings },
    players,
    sceneIds: chosen.map((s) => s.id),
    casts: casts.map((c) => c.map((i) => players[i].id)),
    sceneIndex: 0,
    quatrain: 0,
    voteStep: 0,
    pending: [],
    results: [],
    phase: 'intro',
    endedEarly: false,
  };
}

const PHASES           = ['intro', 'read', 'vote', 'applause', 'sceneResult', 'final']; // 'applause': yalnız eski kayıt
const asInt = (v         , min        , max        , dflt        )         => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
};

/** Kayıttaki sahne kimliğine karşılık gelen sahne (yoksa undefined). */
export const tiyatroSahneOf = (id                    , sahneler                 = TIYATRO_SAHNELER)                           => sahneler.find((s) => s.id === id);

/** Şu anki sahne (intro, read, vote evrelerinde). */
export const tiyatroCurrent = (g             , sahneler                 = TIYATRO_SAHNELER)                           => tiyatroSahneOf(g.sceneIds[g.sceneIndex], sahneler);

/** Sahnede rolü olmayan izleyiciler (oyuncu sırasıyla). */
export const tiyatroAudience = (g             , sceneIdx        )           => g.players.filter((p) => !g.casts[sceneIdx]?.includes(p.id)).map((p) => p.id);

/**
 * Bir rolü (actorId) puanlayanlar: izleyici varsa yalnız izleyiciler (oyuncular birbirine oy vermez); izleyici yoksa
 * sahnedeki oyuncular, oynayanın kendisi hariç. actorId verilmezse izleyici listesi (izleyici yoksa boş).
 */
export const tiyatroVoters = (g             , sceneIdx        , actorId         )           => {
  const aud = tiyatroAudience(g, sceneIdx);
  if (aud.length) return aud;
  return actorId ? (g.casts[sceneIdx] ?? []).filter((id) => id !== actorId) : [];
};

export function tiyatroPlayer(g             , id        )                {
  const p = g.players.find((x) => x.id === id);
  if (!p) throw new Error(`oyuncu yok: ${id}`);
  return p;
}

/**
 * Kayıttan okunan oyunu güvenli şekle getirir. Bozuksa null (eski/bozuk kayıt oyunu açmaz, başka modlara dokunmaz).
 * Bilinmeyen sahne kimliği, tutarsız rol dağıtımı ya da geçersiz oy kaydı bozuk sayılır.
 */
export function normalizeTiyatroGame(g             , sahneler                 = TIYATRO_SAHNELER)                     {
  if (!g || g.mode !== 'tiyatro' || g.version !== 1 || !Array.isArray(g.players) || !g.players.length || !Array.isArray(g.sceneIds) || !Array.isArray(g.casts) || !Array.isArray(g.results)) return null;
  if (!PHASES.includes(g.phase)) return null;
  const players                  = [];
  for (const p of g.players) {
    const name = cleanText(p?.name, 16);
    if (!p || typeof p.id !== 'string' || !p.id || !name) return null;
    players.push({ id: p.id, name });
  }
  const ids = new Set(players.map((p) => p.id));
  if (ids.size !== players.length) return null;
  const n = g.sceneIds.length;
  if (!n || n > TIYATRO_SCENES_MAX || g.casts.length !== n) return null;
  const sceneIds = g.sceneIds.map(String);
  if (new Set(sceneIds).size !== n) return null;
  const casts             = [];
  for (let i = 0; i < n; i++) {
    const sc = tiyatroSahneOf(sceneIds[i], sahneler);
    const c = g.casts[i];
    if (!sc || !Array.isArray(c) || c.length !== sc.roller.length || !c.every((id) => ids.has(id)) || new Set(c).size !== c.length) return null;
    casts.push(c.slice());
  }
  const sceneIndex = asInt(g.sceneIndex, 0, n, 0);
  const fixVotes = (arr         , cast          , votersOf                             )                       => {
    if (!Array.isArray(arr)) return null;
    const out                = [];
    for (const v of arr                 ) {
      const sc = Math.round(Number(v?.score));
      if (!v || !cast.includes(v.actorId) || !votersOf(v.actorId).includes(v.voterId) || !(sc >= 1 && sc <= 10)) return null;
      out.push({ voterId: v.voterId, actorId: v.actorId, score: sc });
    }
    return out;
  };
  const results                       = [];
  if (g.results.length !== sceneIndex) return null;
  for (let i = 0; i < g.results.length; i++) {
    const r = g.results[i];
    const gg = { ...g, players, casts };
    if (!r || r.sceneId !== sceneIds[i]) return null;
    const votersOf = (actor        ) => tiyatroVoters(gg, i, actor);
    const votes = fixVotes(r.votes, casts[i], votersOf);
    if (!votes) return null;
    // Eski kayıt: izleyicisiz sahne puansız alkışla bitmişti (applause: true, oy yok). Yeni oyunda her sahne puanlanır.
    const applause = r.applause === true;
    if (applause) {
      if (votes.length || tiyatroAudience(gg, i).length) return null;
    } else {
      const expect = casts[i].reduce((n, a) => n + votersOf(a).length, 0);
      if (votes.length !== expect || new Set(votes.map((v) => v.voterId + '>' + v.actorId)).size !== expect) return null;
    }
    results.push({ sceneId: r.sceneId, cast: casts[i].slice(), voterIds: [...new Set(votes.map((v) => v.voterId))], votes, applause });
  }
  const settings                  = {
    scenes: asInt(g.settings?.scenes, 1, TIYATRO_SCENES_MAX, n),
    ...(g.settings?.scores === 'hidden' ? { scores: 'hidden'          } : {}),
  };
  const base              = {
    mode: 'tiyatro',
    version: 1,
    rng: typeof g.rng === 'number' && Number.isFinite(g.rng) ? g.rng : 1,
    settings,
    players,
    sceneIds,
    casts,
    sceneIndex,
    quatrain: 0,
    voteStep: 0,
    pending: [],
    results,
    phase: (g.phase          ) === 'applause' ? 'sceneResult' : g.phase,
    endedEarly: g.endedEarly === true,
  };
  const live = base.phase === 'intro' || g.phase === 'read' || g.phase === 'vote';
  if (live) {
    // Aktif bir sahne olmalı.
    if (sceneIndex >= n) return null;
    const sc = tiyatroSahneOf(sceneIds[sceneIndex], sahneler) ;
    if (g.phase === 'read') return { ...base, quatrain: asInt(g.quatrain, 0, sc.dortlukler.length - 1, 0) };
    if (g.phase === 'vote') {
      const step = asInt(g.voteStep, 0, casts[sceneIndex].length - 1, 0);
      const pending = fixVotes(g.pending, casts[sceneIndex], (a) => tiyatroVoters(base, sceneIndex, a));
      const done = casts[sceneIndex].slice(0, step);
      const expect = done.reduce((n, a) => n + tiyatroVoters(base, sceneIndex, a).length, 0);
      if (!pending || pending.length !== expect || !pending.every((v) => done.includes(v.actorId))) return null;
      return { ...base, voteStep: step, pending };
    }
    return base;
  }
  if ((g.phase          ) === 'applause' || g.phase === 'sceneResult') {
    if (!results.length) return null;
    if ((g.phase          ) === 'applause' && !results[results.length - 1].applause) return null;
    if (g.phase === 'sceneResult' && results[results.length - 1].applause) return null;
  }
  return base;
}

                           
                                        
                     
                     
                                                         
                                                                                                                         
                                                             
                        

export const tiyatroTotalScenes = (g             )         => g.sceneIds.length;

export function tiyatroReduce(g             , a               , sahneler                 = TIYATRO_SAHNELER)              {
  const sc = tiyatroCurrent(g, sahneler);
  switch (a.type) {
    case 'curtain':
      if (g.phase !== 'intro' || !sc) return g;
      return { ...g, quatrain: 0, phase: 'read' };
    case 'nextQ':
      if (g.phase !== 'read' || !sc || g.quatrain >= sc.dortlukler.length - 1) return g;
      return { ...g, quatrain: g.quatrain + 1 };
    case 'prevQ':
      if (g.phase !== 'read' || g.quatrain <= 0) return g;
      return { ...g, quatrain: g.quatrain - 1 };
    case 'finishScene': {
      if (g.phase !== 'read' || !sc || g.quatrain < sc.dortlukler.length - 1) return g;
      return { ...g, quatrain: 0, voteStep: 0, pending: [], phase: 'vote' };
    }
    case 'voteActor': {
      if (g.phase !== 'vote' || !sc) return g;
      const cast = g.casts[g.sceneIndex];
      const voters = tiyatroVoters(g, g.sceneIndex, cast[g.voteStep]);
      if (!Array.isArray(a.scores) || a.scores.length !== voters.length) return g;
      const s = a.scores.map((x) => Math.round(Number(x)));
      if (!s.every((x) => x >= 1 && x <= 10)) return g;
      const pending = [...g.pending, ...voters.map((voterId, i)              => ({ voterId, actorId: cast[g.voteStep], score: s[i] }))];
      if (g.voteStep + 1 < cast.length) return { ...g, pending, voteStep: g.voteStep + 1 };
      const r                     = { sceneId: sc.id, cast: cast.slice(), voterIds: [...new Set(pending.map((v) => v.voterId))], votes: pending, applause: false };
      return { ...g, results: [...g.results, r], sceneIndex: g.sceneIndex + 1, quatrain: 0, voteStep: 0, pending: [], phase: 'sceneResult' };
    }
    case 'nextScene':
      if (g.phase !== 'sceneResult') return g;
      if (g.sceneIndex >= g.sceneIds.length) return { ...g, quatrain: 0, phase: 'final' };
      return { ...g, quatrain: 0, phase: 'intro' };
    case 'endGame':
      // Yarım kalan sahne oynanmamış sayılır; bitmiş sahneler korunur.
      return { ...g, quatrain: 0, voteStep: 0, pending: [], endedEarly: true, phase: 'final' };
    default:
      return g;
  }
}

// ---------- puan ----------

/** Bir oyuncunun bir sahnedeki puanı: aldığı oyların ortalaması, bir ondalık. Puansız sahne ya da rolsüz oyuncu için null. */
export function tiyatroSceneScore(r                    , playerId        )                {
  const v = r.votes.filter((x) => x.actorId === playerId);
  if (!v.length) return null;
  return round1(v.reduce((s, x) => s + x.score, 0) / v.length);
}

                             
                   
                                                                               
              
                                
                 
                                                     
                 
               
                                                                  
 

/** Sıralama: ortalama puan (toplam değil; sahne sayıları eşit olmayabilir), eşitlikte en iyi sahne; puanlanmamışlar sonda. */
export function tiyatroStandings(g             )               {
  const rows = g.players.map((p) => {
    const played = g.results.filter((r) => r.cast.includes(p.id));
    const scores = played.map((r) => tiyatroSceneScore(r, p.id)).filter((x)              => x !== null);
    return { playerId: p.id, avg: scores.length ? round1(scores.reduce((a, b) => a + b, 0) / scores.length) : 0, scored: scores.length, played: played.length, best: scores.length ? Math.max(...scores) : 0, rank: 0 };
  });
  rows.sort((a, b) => Number(b.scored > 0) - Number(a.scored > 0) || b.avg - a.avg || b.best - a.best);
  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    r.rank = prev && prev.scored > 0 === r.scored > 0 && prev.avg === r.avg && prev.best === r.best ? prev.rank : i + 1;
  });
  return rows;
}

/** "Gizli, sonda göster": sahne sonucu atlanır, doğrudan sıradaki sahneye (ya da sonuca) geçilir. */
export function tiyatroSkipResult(g             )              {
  return g.phase === 'sceneResult' ? tiyatroReduce(g, { type: 'nextScene' }) : g;
}
