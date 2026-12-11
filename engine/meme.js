// Meme (deneme) durum makinesi. Saf: (oyun, eylem) -> yeni oyun. Tek Cümle ile aynı kalıp, daha yalın.
//
// Akış: turnIntro (sıra kimde; kart seç/çek ya da bağlantı yapıştır; "Beni şaşırt"ta kart kendiliğinden gelir)
// -> watch (video + tarif + "Bitti"; scene evresi eski kayıtlar için durur) -> voteGate (hızlı oy: hepsi tek seferde)
// ya da voteGate/voteInput (gizli oy: herkes sırayla) -> turnResult (tek telefonda atlanır, bkz. memeSkipResult) -> ... -> final.
// Dublaj turu (Taklit türü): watch'ta video bir kez izlenir, "Bitti" -> dub (aynı pencere yeniden oynar, oyuncu sesi ağzından çıkarıyormuş gibi yapar) -> "Bitti" -> voteGate.
// İki kişilik kart (roller): watch'ta Ana Oyuncu bir partner seçer (zorunlu); Ana Oyuncu ve partner oy vermez, tur puanı ikisine yazılır.
                                                                                                                                                                          
import { rand, shuffle } from './rng.js?v=36969c72';
import { cleanText } from './kyo.js?v=36969c72';
import { round1 } from './rules.js?v=36969c72';

export const MEME_ROUNDS_MAX = 4;
export const MEME_MIN_PLAYERS = 2;
/** İki kişilik kart için en az oyuncu: Ana Oyuncu + partner + en az bir oy veren. */
export const MEME_DUO_MIN_PLAYERS = 3;
export const MEME_ROLE_AD_MAX = 24;
export const MEME_MAX_PLAYERS = 12;
export const MEME_TARIF_MAX = 120;
/** Hazır deste kartlarında (kalın işaretleriyle) daha uzun tarif/replik olabilir. */
export const MEME_CARD_TARIF_MAX = 260;
export const MEME_LINE_MAX = 200;
export const MEME_SOURCE_MAX = 80;
export const MEME_NOT_MAX = 160;
/** Hazır kart başlangıç saniyesi üst sınırı (10 saat). */
export const MEME_START_MAX = 36000;
/** Oynatılan parça (end - start) üst sınırı, saniye (kullanıcı 30 Kasım: viral video en fazla 1 dk). */
export const MEME_CLIP_MAX = 60;

/** Hazır kart penceresi: yalnız YouTube; start pozitif tamsayı; end > start (start yoksa 0); end - start <= 60. Geçersizse bir şey döndürmez. */
export function cleanWindow(platform                    , start         , end         )                                   {
  if (platform !== 'youtube') return {};
  const okInt = (v         )              => typeof v === 'number' && Number.isInteger(v) && v > 0 && v <= MEME_START_MAX;
  const s = okInt(start) ? start : undefined;
  if (!okInt(end) || end <= (s ?? 0) || end - (s ?? 0) > MEME_CLIP_MAX) return s !== undefined ? { start: s } : {};
  return s !== undefined ? { start: s, end } : { end };
}
export const MEME_TITLE_MAX = 60;

/** Platform kimlik kalıpları (tam eşleşme). Bağlantı ayrıştırıcı, iframe üretici ve kayıt temizleyici aynısını kullanır. */
export const MEME_ID_RE                               = {
  youtube: /^[A-Za-z0-9_-]{11}$/,
  tiktok: /^[0-9]{8,25}$/,
  instagram: /^[A-Za-z0-9_-]{5,20}$/,
};
export const MEME_USER_RE = /^[A-Za-z0-9._]{1,40}$/;
export const MEME_SHORT_TIKTOK_RE = /^https:\/\/(?:vm|vt)\.tiktok\.com\/[A-Za-z0-9]{5,20}\/?$/;

const PLATFORMS                 = ['youtube', 'tiktok', 'instagram'];
const SOURCES               = ['surprise', 'cards', 'own', 'mixed'];
export const MEME_IMITATIONS                  = ['voice', 'dub', 'mix'];

/** Taklit türü ayarı; eksik ya da geçersizse 'voice' (Sesli). */
export const memeImitation = (s                          )                => (s?.imitation && MEME_IMITATIONS.includes(s.imitation) ? s.imitation : 'voice');
/** Turun türü; eski kayıtta yok = 'voice'. */
export const memeKind = (t                                           )           => (t?.kind === 'dub' ? 'dub' : 'voice');

/** Tam 2 rol (ad + replik, ikisi de dolu); aksi hâlde undefined. */
export function cleanRoller(raw         )                         {
  if (!Array.isArray(raw) || raw.length !== 2) return undefined;
  const out             = raw.map((r) => ({ ad: cleanText((r                           )?.ad, MEME_ROLE_AD_MAX), line: cleanText((r                             )?.line, MEME_LINE_MAX) }));
  return out.every((r) => r.ad && r.line) ? out : undefined;
}

                            
                  
                         
 

export function validateMeme(s           )                {
  const names = s.names.map((n) => String(n ?? '').trim()).filter(Boolean);
  if (names.length < MEME_MIN_PLAYERS) return 'En az 2 oyuncu gerekir.';
  if (names.length > MEME_MAX_PLAYERS) return `En fazla ${MEME_MAX_PLAYERS} oyuncu.`;
  if (new Set(names.map((n) => n.toLocaleLowerCase('tr'))).size !== names.length) return 'İki oyuncunun adı aynı olamaz.';
  const st = s.settings;
  if (!Number.isInteger(st.rounds) || st.rounds < 1 || st.rounds > MEME_ROUNDS_MAX) return `Tur sayısı 1-${MEME_ROUNDS_MAX} arası olmalı.`;
  if (!SOURCES.includes(st.source)) return 'Kaynak seçimi geçersiz.';
  if (st.imitation !== undefined && !MEME_IMITATIONS.includes(st.imitation)) return 'Taklit türü geçersiz.';
  return null;
}

/**
 * Dışarıdan gelen (yapıştırma ya da eski kayıt) videoyu temizler; geçersizse null.
 * Kimlik kalıpları sıkıdır; metinler `cleanText`ten geçer. Çizerken yine de `esc` ve `watchUrl` kullanılır.
 */
export function cleanMemeItem(raw         , custom         )                  {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw                           ;
  const platform = r.platform                                 ;
  const hasVideo = platform !== undefined && platform !== null && (platform          ) !== '';
  const tarifMax = custom ? MEME_TARIF_MAX : MEME_CARD_TARIF_MAX;
  const tarif = cleanText(r.tarif, tarifMax);
  const line = custom ? '' : cleanText(r.line, MEME_LINE_MAX);
  let videoId = '';
  let url = '';
  if (hasVideo) {
    if (!PLATFORMS.includes(platform                )) return null;
    videoId = String(r.videoId ?? '');
    url = String(r.url ?? '').slice(0, 300);
    if (videoId === '') {
      // Yalnız tanınan kısa TikTok bağlantısı: embed yok, yalnız "Uygulamada izle".
      if (platform !== 'tiktok' || !MEME_SHORT_TIKTOK_RE.test(url)) return null;
    } else if (!MEME_ID_RE[platform                ].test(videoId)) return null;
  } else if (custom || !(line || tarif)) {
    // Yalnız metin kart yalnız hazır destede olur ve gösterecek bir metni olmalı.
    return null;
  }
  const item           = {
    id: cleanText(r.id, 40) || 'own',
    title: cleanText(r.title, MEME_TITLE_MAX) || (custom ? 'Kendi bağlantın' : 'Kart'),
    videoId,
    url,
    tarif,
    vertical: hasVideo && r.vertical === true,
    custom,
  };
  if (hasVideo) item.platform = platform                ;
  if (!custom) {
    const source = cleanText(r.source, MEME_SOURCE_MAX);
    if (source) item.source = source;
    if (line) item.line = line;
    const not = cleanText(r.not, MEME_NOT_MAX);
    if (not) item.not = not;
    Object.assign(item, cleanWindow(platform, r.start, r.end));
    const roller = cleanRoller(r.roller);
    if (roller) item.roller = roller;
    if (r.rating === 'genel' || r.rating === '13+') item.rating = r.rating;
  }
  if (platform === 'instagram') item.path = r.path === 'p' ? 'p' : 'reel';
  if (platform === 'tiktok' && typeof r.user === 'string' && MEME_USER_RE.test(r.user)) item.user = r.user;
  return item;
}

export function cardToItem(c          )           {
  const url = c.url ?? '';
  const user = /^https:\/\/www\.tiktok\.com\/@([^/]+)\//.exec(url)?.[1];
  return {
    ...(c.platform === 'tiktok' && user && MEME_USER_RE.test(user) ? { user } : {}),
    ...(c.source ? { source: c.source } : {}),
    ...(c.line ? { line: c.line } : {}),
    ...(c.not ? { not: c.not } : {}),
    ...cleanWindow(c.platform, c.start, c.end),
    ...(c.rating ? { rating: c.rating } : {}),
    ...(c.roller ? { roller: c.roller.map((r) => ({ ad: r.ad, line: r.line })) } : {}),
    id: c.id,
    title: c.title,
    ...(c.platform ? { platform: c.platform } : {}),
    videoId: c.videoId ?? '',
    url,
    tarif: c.tarif,
    vertical: !!c.platform && (c.platform !== 'youtube' || c.vertical === true),
    custom: false,
  };
}

/** Uzak kara liste (`kaldirilan.json`): kart kimlikleri ve YouTube video kimlikleri. */
                              
                
                     
 

/** Kara listedeki kart kimliği ya da videoId'li kartları çıkarır. Liste boşsa/yoksa aynı dizi döner. */
export function filterRemoved                                            (cards     , removed                              )      {
  const ids = new Set(removed?.ids ?? []);
  const vids = new Set(removed?.videoIds ?? []);
  if (!ids.size && !vids.size) return cards;
  return cards.filter((c) => !ids.has(c.id) && !(c.videoId && vids.has(c.videoId)));
}

/** Kayıtlı (devam eden) oyunun destesinden kara listedekileri çıkarır; tur kaydı ve sürmekte olan kart aynen kalır. Sonuç boş desteyse oyun aynen döner. */
export function memeApplyRemoved(g          , removed                              )           {
  const pool = filterRemoved(g.pool, removed);
  if (pool === g.pool || !pool.length) return g;
  return { ...g, pool, deck: g.deck.filter((id) => pool.some((c) => c.id === id)) };
}

export function createMemeGame(setup           , cards            , seed        , removed                              )           {
  const players               = setup.names
    .map((n) => cleanText(n, 16))
    .filter(Boolean)
    .map((name, i) => ({ id: `p${i}`, name }));
  const pool = filterRemoved(cards, removed).map(cardToItem);
  const [deck, s1] = shuffle(
    pool.map((c) => c.id),
    seed,
  );
  return {
    mode: 'meme',
    version: 1,
    rng: s1,
    settings: { ...setup.settings },
    players,
    turnIndex: 0,
    turns: [],
    current: null,
    voteCursor: 0,
    deck,
    pool,
    phase: 'turnIntro',
    endedEarly: false,
  };
}

/** Kayıttan okunan oyunu güvenli şekle getirir (video alanları yeniden doğrulanır). Bozuksa null. */
export function normalizeMemeGame(g          )                  {
  if (!g || g.mode !== 'meme' || g.version !== 1 || !Array.isArray(g.players) || !g.players.length || !Array.isArray(g.turns)) return null;
  const fix = (t          )                  => {
    const item = cleanMemeItem(t?.item, !!t?.item?.custom);
    if (!item) return null;
    const { kind: _k, partner: _p, ...rest } = t;
    const ai = g.players.findIndex((p) => p.id === t.actorId);
    const partner = Number.isInteger(t.partner) && (t.partner          ) >= 0 && (t.partner          ) < g.players.length && t.partner !== ai ? { partner: t.partner           } : {};
    return { ...rest, ...(t.kind === 'dub' || t.kind === 'voice' ? { kind: t.kind } : {}), ...partner, item };
  };
  const turns = g.turns.map(fix);
  if (turns.some((t) => !t)) return null;
  let current                  = null;
  if (g.current) {
    current = fix(g.current);
    if (!current) return null;
  }
  const pool = (Array.isArray(g.pool) ? g.pool : []).map((i) => cleanMemeItem(i, false)).filter((i)                => !!i);
  const rounds = Math.min(MEME_ROUNDS_MAX, Math.max(1, Math.round(Number(g.settings?.rounds)) || 1));
  const source             = SOURCES.includes(g.settings?.source) ? g.settings.source : 'cards';
  const settings               = { rounds, source, ...(g.settings?.secretVote === true ? { secretVote: true } : {}), ...(MEME_IMITATIONS.includes(g.settings?.imitation                 ) ? { imitation: g.settings.imitation } : {}) };
  return { ...g, settings, turns: turns              , current, pool, deck: Array.isArray(g.deck) ? g.deck.map(String) : [] };
}

                        
                                                                            
                                                                                            
                                                                                                                              
                                                                         
                                                                       
                                                                                                                       
                                                                                                       
                        
                                         
                                                                                   
                        
                        

export const memeTotalTurns = (g          )         => g.players.length * g.settings.rounds;
export const memeActorId = (g          )         => g.players[g.turnIndex % g.players.length].id;

export function memePlayer(g          , id        )             {
  const p = g.players.find((x) => x.id === id);
  if (!p) throw new Error(`oyuncu yok: ${id}`);
  return p;
}

/** Puanlayıcılar: oyuncudan sonra saat yönünde diğer herkes (iki kişilik kartta partner hariç). */
export function memeVoters(g          , actorId        , partner         )           {
  const n = g.players.length;
  const i = g.players.findIndex((p) => p.id === actorId);
  const out           = [];
  for (let k = 1; k < n; k++) {
    const j = (i + k) % n;
    if (j !== partner) out.push(g.players[j].id);
  }
  return out;
}

/** İki kişilik kart mı (tam 2 rol)? */
export const memeIsDuo = (it                          )          => it.roller?.length === 2;
/** Kart bu oyuncu sayısıyla oynanabilir mi? İkili kart en az 3 oyuncu ister (2 oyuncuda desteden atlanır). */
export const memePlayable = (g                           , it                          )          => !memeIsDuo(it) || g.players.length >= MEME_DUO_MIN_PLAYERS;
/** Turda partner seçimi bekleniyor mu? */
export const memeNeedsPartner = (t                             )          => !!t && memeIsDuo(t.item) && t.partner === undefined;

/** Desteden bir kart (tekrarsız; deste biterse yeniden karılır). `avoid` ile aynı kart art arda gelmez. */
function drawCard(g          , avoid        )                                         {
  const playable = g.pool.filter((c) => memePlayable(g, c));
  let deck = g.deck.filter((id) => playable.some((c) => c.id === id));
  let rng = g.rng;
  for (let guard = 0; guard < 4; guard++) {
    if (!deck.length) {
      if (!playable.length) break;
      const [d, ns] = shuffle(
        playable.map((c) => c.id),
        rng,
      );
      deck = d;
      rng = ns;
    }
    const [first, ...rest] = deck;
    deck = rest;
    if (first !== avoid || playable.length < 2) {
      const item = g.pool.find((c) => c.id === first) ?? null;
      return { g: { ...g, rng, deck }, item };
    }
  }
  return { g: { ...g, rng, deck }, item: null };
}

function newTurn(g          , item          )           {
  const imit = memeImitation(g.settings);
  let kind           = imit === 'dub' ? 'dub' : 'voice';
  let rng = g.rng;
  if (imit === 'mix') {
    // Karışık: her tur rastgele; seçim tur kaydına yazılır (kayıttan devam edince değişmez).
    const [x, s] = rand(rng);
    rng = s;
    kind = x < 0.5 ? 'dub' : 'voice';
  }
  if (!item.platform) kind = 'voice'; // videosuz (yalnız metin) kartta Dublaj olmaz
  const turn           = { index: g.turnIndex, actorId: memeActorId(g), item, votes: [], voterIds: [], voided: false, kind };
  return { ...g, rng, current: turn, voteCursor: 0, phase: 'watch' };
}

export function memeReduce(g          , a            )           {
  const cur = g.current;
  switch (a.type) {
    case 'begin': {
      if (g.phase !== 'turnIntro' || g.settings.source === 'own') return g;
      const d = drawCard(g, '');
      return d.item ? newTurn(d.g, d.item) : g;
    }
    case 'pick': {
      if (g.phase !== 'turnIntro' || g.settings.source === 'own' || g.settings.source === 'surprise') return g;
      const item = g.pool.find((c) => c.id === a.id);
      if (!item || !memePlayable(g, item)) return g;
      return newTurn({ ...g, deck: g.deck.filter((id) => id !== item.id) }, item);
    }
    case 'beginItem': {
      if (g.phase !== 'turnIntro' || g.settings.source === 'cards' || g.settings.source === 'surprise') return g;
      const item = cleanMemeItem(a.item, true);
      if (!item) return g;
      return newTurn(g, { ...item, id: `own${g.turns.length}` });
    }
    case 'reroll': {
      if (g.phase !== 'watch' || !cur || cur.item.custom || g.settings.source === 'own') return g;
      const d = drawCard(g, cur.item.id);
      if (!d.item) return g;
      const { partner: _p, ...keep } = cur; // yeni kartta partner yeniden seçilir
      return { ...d.g, current: { ...keep, item: d.item } };
    }
    case 'watched':
      if (g.phase !== 'watch' || !cur) return g;
      return { ...g, phase: 'scene' };
    case 'setPartner': {
      if ((g.phase !== 'watch' && g.phase !== 'scene') || !cur || !memeIsDuo(cur.item)) return g;
      const i = a.index;
      if (!Number.isInteger(i) || i < 0 || i >= g.players.length || g.players[i].id === cur.actorId) return g;
      return { ...g, current: { ...cur, partner: i } };
    }
    case 'sceneDone': {
      if ((g.phase !== 'scene' && g.phase !== 'watch' && g.phase !== 'dub') || !cur) return g;
      if (memeNeedsPartner(cur)) return g; // iki kişilik kart: önce partner seçilir
      if (g.phase !== 'dub' && memeKind(cur) === 'dub') return { ...g, phase: 'dub' }; // Dublaj: video izlendi, şimdi dublaj adımı
      const voterIds = memeVoters(g, cur.actorId, cur.partner);
      if (!voterIds.length) return g;
      return { ...g, current: { ...cur, voterIds }, voteCursor: 0, phase: 'voteGate' };
    }
    case 'openVote':
      if (g.phase !== 'voteGate') return g;
      return { ...g, phase: 'voteInput' };
    case 'submitVote': {
      if (g.phase !== 'voteInput' || !cur) return g;
      const score = Math.round(Number(a.score));
      if (!(score >= 1 && score <= 10)) return g;
      const vote           = { voterId: cur.voterIds[g.voteCursor], score };
      const done           = { ...cur, votes: [...cur.votes, vote] };
      const next           = { ...g, current: done, voteCursor: g.voteCursor + 1 };
      if (next.voteCursor < cur.voterIds.length) return { ...next, phase: 'voteGate' };
      return { ...next, turnIndex: g.turnIndex + 1, turns: [...g.turns, done], phase: 'turnResult' };
    }
    case 'cancelTurn': {
      if (!cur || !['watch', 'scene', 'dub'].includes(g.phase)) return g;
      return { ...g, turns: [...g.turns, { ...cur, voided: true }], current: null, phase: 'turnIntro' };
    }
    case 'nextTurn':
      if (g.phase !== 'turnResult') return g;
      if (g.turnIndex >= memeTotalTurns(g)) return { ...g, current: null, phase: 'final' };
      return { ...g, current: null, phase: 'turnIntro' };
    case 'endGame':
      return { ...g, current: null, endedEarly: true, phase: 'final' };
    default:
      return g;
  }
}

// ---------- puan ----------

export const memeCounted = (g          )             => g.turns.filter((t) => !t.voided);

export const memeTurnPartnerId = (g          , t          )                => (t.partner !== undefined ? (g.players[t.partner]?.id ?? null) : null);

export function memeTurnScore(t          )         {
  if (!t.votes.length) return 0;
  return round1(t.votes.reduce((a, v) => a + v.score, 0) / t.votes.length);
}

                          
                   
                
                
               
               
 

/** Toplam puan; eşitlikte tek turdaki en yüksek puan; hâlâ eşitse ortak sıra. */
export function memeStandings(g          )            {
  const rows = g.players.map((p, pi) => {
    // Tur puanı Ana Oyuncu'ya, iki kişilik kartta aynı puan partnere de yazılır.
    const ts = memeCounted(g).filter((t) => t.actorId === p.id || t.partner === pi);
    const scores = ts.map(memeTurnScore);
    return { playerId: p.id, total: round1(scores.reduce((a, b) => a + b, 0)), turns: ts.length, best: scores.length ? Math.max(...scores) : 0, rank: 0 };
  });
  rows.sort((a, b) => b.total - a.total || b.best - a.best);
  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    r.rank = prev && prev.total === r.total && prev.best === r.best ? prev.rank : i + 1;
  });
  return rows;
}

/** "Beni şaşırt": sıra başında kart kendiliğinden gelir (turnIntro atlanır). Diğer kaynaklarda oyun aynen döner. */
export function memeAutoBegin(g          )           {
  return g.phase === 'turnIntro' && g.settings.source === 'surprise' ? memeReduce(g, { type: 'begin' }) : g;
}

/** Tek telefonda tur sonuç ekranı yok (skorlar oyun sonuna kadar gizli): puanlama bitince doğrudan sıradaki tura (ya da sonuca) geçilir. */
export function memeSkipResult(g          )           {
  return g.phase === 'turnResult' ? memeReduce(g, { type: 'nextTurn' }) : g;
}

/** Hızlı oy: bu turdaki (henüz oy vermemiş) herkesin puanı tek seferde. `scores` kalan oylayıcı sırasıyla; hepsi 1-10 değilse oyun aynen döner. */
export function memeVoteAll(g          , scores          )           {
  const cur = g.current;
  if (g.phase !== 'voteGate' || !cur) return g;
  const left = cur.voterIds.length - g.voteCursor;
  if (!Array.isArray(scores) || scores.length !== left || !scores.every((x) => Number.isFinite(Number(x)) && Math.round(Number(x)) >= 1 && Math.round(Number(x)) <= 10)) return g;
  let x = g;
  for (const sc of scores) x = memeReduce(memeReduce(x, { type: 'openVote' }), { type: 'submitVote', score: sc });
  return x;
}
