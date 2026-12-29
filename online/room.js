// Online oda çekirdeği (dosya s.39 "Çok Cihazlı Mod v2"). Sunucuda çalışır, taşımadan bağımsızdır:
// Cloudflare Durable Object da yerel test de aynı fonksiyonları çağırır.
// Kurallar kural motorundan gelir (engine/); burada yalnız oda, izinler, eşzamanlı oy ve gizli bilgi süzgeci var.
// Gizli oylar ve taklit hedefi yalnız sunucuda durur; her telefona `viewFor` ile kendi görmesi gereken gider.
                                                                                                                                         
import { createTeamGame, player, teamReduce, upcoming, validateSetup } from '../engine/team.js?v=ada3a6b2';
                                                    
import { createQuickGame, quickReduce, validateQuick, PREP_SEC as QUICK_PREP_SEC, VOTE_ORDER, VOTE_WINDOW_MS } from '../engine/quickrole.js?v=ada3a6b2';
                                                          
import { prepSeconds, sceneTimingFor, GRACE_MS } from '../engine/timing.js?v=ada3a6b2';
import { checkVote } from '../engine/rules.js?v=ada3a6b2';
import { createToneGame, toneActorId, toneReduce, validateTone, TONE_ROUNDS_MAX, TONE_SEC_MAX, TONE_SEC_MIN } from '../engine/tone.js?v=ada3a6b2';
                                                    
import { CLASSIC } from '../data/classic.js?v=ada3a6b2';
import { QUICK } from '../data/quick.js?v=ada3a6b2';
import { TONES, TONE_SENTENCES } from '../data/tone.js?v=ada3a6b2';

/**
 * İstemci ile sunucunun konuştuğu dil. Değişirse eski APK "güncelle" ekranı görür.
 * 2: Tek Cümle biçimi (lobby.tone, Room.tone, RoomView.tone), KYO evresi (kyoWrite) ve eylemleri,
 *    puantajlı oy (vote.criteria), lobby.team.scoring / writing.
 * 3: uzunluk ön ayarları değişti (lobby.team.length: fast = kişi başı 2 tur, yeni 'medium' = 4; eskiden fast = 4).
 */
export const PROTO = 3;
export const MAX_MEMBERS = 12;
export const NAME_MAX = 16;
export const TEAM_NAME_MAX = 18;
/** Hızlı Rol oyunda ağ gecikmesi payı (5 sn penceresinin üstüne). */
export const VOTE_GRACE_MS = 800;
/** Bu kadar süre kimse dokunmazsa oda silinir (açık bağlantı, ping, "tick" ve jetonla dönüş dokunuş sayılmaz). */
export const ROOM_TTL_MS = 12 * 3600_000;
/** Kopan oyuncunun yerini jetonsuz isteyen en çok bu kadar bekler. */
export const REQUEST_MS = 120_000;
/** Reddedilen koltuk bu süre yeniden istenemez. */
export const DENY_MS = 30_000;
export const CODE_CHARS = 'ABCDEFGHJKLMNPRSTUVYZ';
export const CODE_LEN = 4;

const DURATION_BY_CARD                         = Object.fromEntries(CLASSIC.map((c) => [c.id, c.durationMin]));
const TWIST_BY_CARD                          = Object.fromEntries(CLASSIC.map((c) => [c.id, !!c.twist]));

/** Turun sahne süresi (dk): KYO turunda yazılan kartın süresi, kart turunda kartınki. */
const durationOf = (t      )         => t.custom?.durationMin ?? DURATION_BY_CARD[t.cardId] ?? 2;
/** KYO senaryosunda dönüş satırı yok. */
const hasTwist = (t      )          => !t.custom && !!TWIST_BY_CARD[t.cardId];

                         
             
                                                          
               
                                                
                                                                
                                                                                                                         
              
 

                             
                          
                     
                            
                     
 

                        
                                  
                      
                     
                    
                                                                      
                     
 

                       
               
                
                    
                    
                 
                    
                     
               
                    
                                                                                                          
                        
                                                                              
                                
                                  
                                                                                    
                                                            
                                                                                                                               
                                                     
                                                        
                                                                      
                                         
                              
                                                              
                                 
 

/** Jetonu olmayan birinin, kopan üyenin yerini isteği. `conn` isteyenin bağlantısıdır; telefonlara gitmez. */
                              
             
                   
               
                
 

                       
                                                                
                                                                                                                                                                                                           
                                 
                             
                  
                    
                    
                  
                                                                                   
                                                                                 
                                              
                                            
                  

                             
             
               
               
                  
 

                           
             
               
                
                    
              
               
                                                                              
                 
                        
               
                    
                                                                                    
                        
                                
                  
                                                                       
                              
                                       
                                                                                              
                            
                                                                                      
                                                               
 

// ---------- oda ----------

export function randomCode(rand               = Math.random)         {
  let s = '';
  for (let i = 0; i < CODE_LEN; i++) s += CODE_CHARS[Math.floor(rand() * CODE_CHARS.length)];
  return s;
}

export const validCode = (code        )          => new RegExp(`^[${CODE_CHARS}]{${CODE_LEN}}$`).test(code);

/**
 * Durable Object depolamasında PROTO 1 döneminden kalmış odalarda yeni alanlar yoktur (tone, lobby.tone,
 * team.scoring/writing). Eksikleri varsayılanla doldurur; her giriş noktası çağırır, tekrar çağrılması zararsızdır.
 */
export function ensureRoom(r      )       {
  if (r.tone === undefined) r.tone = null;
  const L = r.lobby;
  if (!L.tone) L.tone = { toneCount: 5, rounds: 2, toneSec: null };
  if (!L.team.scoring) L.team.scoring = 'free';
  if (!L.team.writing) L.team.writing = 'card';
  if (!r.joinRequests) r.joinRequests = [];
  if (!r.denied) r.denied = {};
  return r;
}

export function createRoom(code        , now        )       {
  return {
    code,
    proto: PROTO,
    createdAt: now,
    touchedAt: now,
    hostId: '',
    members: [],
    nextMember: 1,
    lobby: {
      mode: 'team',
      teamNames: ['Takım A', 'Takım B'],
      team: { roleSelect: 'wheel', levelMode: 'ladder', length: 'fast', freeTurns: 3, timing: 'timed', scoring: 'free', writing: 'card' },
      quick: { relation: 'arkadas', imitation: true, durationSec: 30, parentIndex: 0 },
      tone: { toneCount: 5, rounds: 2, toneSec: null },
    },
    game: null,
    tone: null,
    seats: {},
    rev: 0,
    grev: 0,
    phaseAt: now,
    votes: {},
    qvotes: {},
    voteOpenedAt: null,
    spin: { seq: 0, value: 0 },
    lastAt: now,
    joinRequests: [],
    denied: {},
  };
}

const cleanName = (s         , max = NAME_MAX)         =>
  String(s ?? '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

const sameName = (a        , b        )          => a.toLocaleLowerCase('tr') === b.toLocaleLowerCase('tr');

export function newToken(rand               = Math.random)         {
  let s = '';
  for (let i = 0; i < 32; i++) s += Math.floor(rand() * 16).toString(16);
  return s;
}

const memberById = (r      , id        )                     => r.members.find((m) => m.id === id);

/** Ev sahibi ya da ev sahibi çevrimdışıyken herkes: oyunu takılmaktan kurtarır. */
export function privileged(r      , memberId        )          {
  if (r.hostId === memberId) return true;
  const host = memberById(r, r.hostId);
  return !host || !host.online;
}

/**
 * Yer isteğini yanıtlayabilir ve üye çıkarabilir. Kuran koptuktan sonra giren sayılmaz: yoksa kodu bilen bir yabancı iki
 * bağlantıyla kuranın yerini kendi kendine onaylardı. Oyunda da geçerlidir (oyunu yabancı da başlatabilir).
 */
export function trusted(r      , memberId        )          {
  return r.hostId === memberId || (privileged(r, memberId) && !memberById(r, memberId)?.late);
}

/** Kuran bağlandı (ya da yeni kuran belirlendi): odadakiler artık eskiden girmiş sayılır. */
function hostArrived(r      )       {
  for (const m of r.members) delete m.late;
}

/** Üyenin oyundaki kimliği. */
export function pidOf(r      , memberId        )                {
  for (const [pid, mid] of Object.entries(r.seats)) if (mid === memberId) return pid;
  return null;
}

function touch(r      , now        )       {
  r.rev += 1;
  r.touchedAt = now;
}

                                                                                                                    

/** Jetonun sahibi olan üye. */
export const memberByToken = (r      , token         )                     => (token ? r.members.find((x) => x.token === token) : undefined);

/**
 * Odaya giriş. Jetonu tanıyan üye kendi yerine döner. Yoksa adla girer: lobide yeni üye olur;
 * kopan bir oyuncunun yerini (aynı adla) ancak odadaki yetkili kabul ederse alır (kod 'wait', bkz. answerRequest).
 * `conn` isteyen bağlantının kimliğidir; bir bağlantının en çok bir isteği olur.
 */
export function join(r      , msg                                                  , now        , rand               = Math.random, conn = '')             {
  ensureRoom(r);
  if (msg.proto !== PROTO) return { ok: false, error: 'Uygulama sürümün bu odayla uyuşmuyor. Uygulamayı güncelle.', code: 'proto' };
  const mine = memberByToken(r, msg.token);
  if (mine) {
    dropRequest(r, conn);
    if (mine.id === r.hostId) hostArrived(r);
    r.rev += 1; // telefon kendiliğinden yeniden bağlanır: oda ömrünü uzatmaz
    return { ok: true, member: mine, fresh: false };
  }
  const name = cleanName(msg.name);
  if (!name) return { ok: false, error: 'Adını yaz.', code: 'name' };
  const same = r.members.find((x) => sameName(x.name, name));
  if (same) {
    if (same.online) return { ok: false, error: `“${same.name}” adı bu odada kullanılıyor. Başka bir ad yaz.`, code: 'taken' };
    return requestSeat(r, same, now, rand, conn);
  }
  dropRequest(r, conn);
  if (inGame(r)) {
    const off = r.members.filter((m) => !m.online && pidOf(r, m.id)).map((m) => m.name);
    return {
      ok: false,
      error: off.length
        ? `Oyun başladı. Yalnız bağlantısı kopan bir oyuncunun yerine girebilirsin: ${off.join(', ')}.`
        : 'Oyun başladı; yeni oyuncu bir sonraki oyunda katılabilir.',
      code: 'started',
    };
  }
  if (r.members.length >= MAX_MEMBERS) return { ok: false, error: `Oda dolu (en fazla ${MAX_MEMBERS} kişi).`, code: 'full' };
  // Yeni üye en az kişili takıma girer.
  const counts = r.lobby.teamNames.map((_, i) => r.members.filter((m) => m.team === i).length);
  const team = counts.indexOf(Math.min(...counts));
  const m         = { id: `m${r.nextMember++}`, token: newToken(rand), name, team: Math.max(0, team), online: true };
  const host = memberById(r, r.hostId);
  if (host && !host.online) m.late = true;
  r.members.push(m);
  if (!host) {
    r.hostId = m.id;
    hostArrived(r);
  }
  touch(r, now);
  return { ok: true, member: m, fresh: true };
}

// ---------- kopan oyuncunun yeri ----------

/** Telefonu değişen / uygulamayı silen oyuncu: yerini almak için odadakilerin onayını bekler. */
function requestSeat(r      , seat        , now        , rand              , conn        )             {
  const no = (code        , error        )             => ({ ok: false, code, error });
  const waiting = r.joinRequests.find((q) => q.memberId === seat.id);
  if (waiting && waiting.conn !== conn) return no('busy', `“${seat.name}” için bekleyen bir istek var. Biraz sonra yeniden dene.`);
  if (!waiting) {
    dropRequest(r, conn);
    if (!r.members.some((m) => m.online && trusted(r, m.id))) return no('nobody', `Odada “${seat.name}” olarak girmeni onaylayacak kimse yok. Odayı kuran ya da o kopmadan önce girmiş biri bağlanınca yeniden dene.`);
    if ((r.denied[seat.id] ?? 0) > now) return no('denied', `“${seat.name}” olarak girme isteğin reddedildi. Yarım dakika sonra yeniden isteyebilirsin.`);
    r.joinRequests.push({ id: newToken(rand).slice(0, 12), memberId: seat.id, conn, until: now + REQUEST_MS });
    r.rev += 1;
  }
  return no('wait', `“${seat.name}” olarak girmen için odadakilerin onayı gerekiyor. Bekleme ekranı açılmadıysa uygulamayı güncelle.`);
}

/** Bağlantının isteğini düşürür (vazgeçti, koptu ya da başka yere girdi). */
export function dropRequest(r      , conn        )          {
  const left = r.joinRequests.filter((q) => q.conn !== conn);
  if (left.length === r.joinRequests.length) return false;
  r.joinRequests = left;
  r.rev += 1;
  return true;
}

/** Geçerliliği biten istekleri düşürür; her birinin sahibine söylenecek sözle döner. */
export function sweepRequests(r      , now        )                                                  {
  const out                                                  = [];
  for (const [id, until] of Object.entries(r.denied)) if (until <= now) delete r.denied[id];
  for (const q of [...r.joinRequests]) {
    const m = memberById(r, q.memberId);
    if (!m) out.push({ conn: q.conn, code: 'expired', error: 'Girmek istediğin oyuncu odadan çıkarıldı. Odaya yeniden katılmayı dene.' });
    else if (m.online) out.push({ conn: q.conn, code: 'taken', error: `“${m.name}” kendi telefonundan geri döndü. Başka bir ad yaz.` });
    else if (q.until <= now) out.push({ conn: q.conn, code: 'expired', error: '2 dakika içinde yanıt gelmedi. Yeniden isteyebilirsin.' });
    else continue;
    dropRequest(r, q.conn);
  }
  return out;
}

/** Yetkilinin yanıtı. Kabulde koltuğun jetonu yenilenir. Yetki ya da istek yoksa null. Önce sweepRequests çağrılır. */
export function answerRequest(r      , memberId        , id         , yes         , now        , rand               = Math.random)                                                                {
  const q = r.joinRequests.find((x) => x.id === id);
  const seat = q && memberById(r, q.memberId);
  if (!q || !seat || !memberById(r, memberId) || !trusted(r, memberId)) return null;
  dropRequest(r, q.conn);
  touch(r, now);
  if (yes) {
    seat.token = newToken(rand);
    if (seat.id === r.hostId) hostArrived(r);
    return { conn: q.conn, member: seat, error: '' };
  }
  r.denied[seat.id] = now + DENY_MS;
  return { conn: q.conn, member: null, error: `“${seat.name}” olarak girme isteğin reddedildi. Yarım dakika sonra yeniden isteyebilirsin.` };
}

// ---------- oyun ----------

/** Oyunun hangi evresinde olduğumuz: istemci eylemi bu anahtarla gönderir. */
export function gameKey(g                 )         {
  if (g.mode === 'tone') return `o:${g.phase}:${g.turns.length}:${g.turnIndex}:${g.current?.toneIndex ?? 0}`;
  return g.mode === 'team' ? `t:${g.phase}:${g.turns.length}:${g.turnIndex}` : `q:${g.phase}:${g.scenarios.length}`;
}

const inGame = (r      )          => !!(r.game || r.tone);

function setGame(r      , next      , now        )       {
  const prev = r.game;
  r.game = next;
  if (!prev || prev.phase !== next.phase) r.phaseAt = now;
  r.grev += 1;
  r.lastAt = now;
  touch(r, now);
}

function setTone(r      , next          , now        )       {
  const prev = r.tone;
  r.tone = next;
  if (!prev || prev.phase !== next.phase) r.phaseAt = now;
  r.grev += 1;
  r.lastAt = now;
  touch(r, now);
}

function startGame(r      , now        , seed        )                {
  const L = r.lobby;
  if (L.mode === 'tone') {
    const names = r.members.map((m) => m.name);
    const setup = { names, settings: { ...L.tone } };
    const err = validateTone(setup);
    if (err) return err;
    const g = createToneGame(setup, TONE_SENTENCES, TONES, seed);
    const seats                         = {};
    r.members.forEach((m, i) => (seats[`p${i}`] = m.id));
    r.seats = seats;
    r.game = null;
    resetPending(r);
    setTone(r, g, now);
    return null;
  }
  if (L.mode === 'team') {
    const teams = L.teamNames.map((name, i) => ({ name, players: r.members.filter((m) => m.team === i).map((m) => m.name) }));
    const orphans = r.members.filter((m) => m.team >= L.teamNames.length);
    if (orphans.length) return `${orphans.map((m) => m.name).join(', ')} bir takım seçmeli.`;
    const err = validateSetup({ teams, settings: L.team });
    if (err) return err;
    r.tone = null;
    const g = createTeamGame({ teams, settings: { ...L.team } }, CLASSIC, seed);
    const seats                         = {};
    L.teamNames.forEach((_, i) => {
      r.members.filter((m) => m.team === i).forEach((m, j) => (seats[`p${i}_${j}`] = m.id));
    });
    r.seats = seats;
    resetPending(r);
    setGame(r, g, now);
    return null;
  }
  if (r.members.length !== 2) return `Hızlı Rol iki kişiliktir; odada ${r.members.length} kişi var.`;
  const names                   = [r.members[0].name, r.members[1].name];
  const setup = { ...L.quick, names };
  const err = validateQuick(setup);
  if (err) return err;
  r.seats = { '0': r.members[0].id, '1': r.members[1].id };
  r.tone = null;
  resetPending(r);
  setGame(r, createQuickGame(setup, QUICK, seed), now);
  return null;
}

function resetPending(r      )       {
  r.votes = {};
  r.qvotes = {};
  r.voteOpenedAt = null;
}

/** Bir sonraki zamanlı olay (sunucu alarmı bunun için kurulur). Yoksa null. */
export function nextDeadline(r      )                {
  ensureRoom(r);
  const g = r.game;
  if (!g) return null; // Tek Cümle'de sunucu saati yok: ton geçişini Ana Oyuncu'nun telefonu yapar
  if (g.mode === 'team') {
    if (g.paused) return null;
    if (g.phase === 'prep') return r.phaseAt + prepSeconds(g) * 1000;
    if (g.phase === 'scene' && g.current && g.clock.startedAt !== null) {
      const dur = durationOf(g.current) * 60_000;
      const base = g.clock.startedAt + g.clock.pausedTotal;
      const out           = [];
      if (hasTwist(g.current) && !g.clock.twistShown) out.push(base + dur / 2);
      if (g.settings.timing === 'timed') out.push(base + dur + GRACE_MS);
      return out.length ? Math.min(...out) : null;
    }
    return null;
  }
  if (g.phase === 'prep') return r.phaseAt + QUICK_PREP_SEC * 1000;
  if (g.phase === 'scene' && g.clock.startedAt !== null) return g.clock.startedAt + g.durationSec * 1000;
  if (g.phase === 'voteGate' && r.voteOpenedAt !== null) return r.voteOpenedAt + VOTE_WINDOW_MS + VOTE_GRACE_MS;
  return null;
}

/**
 * Sunucunun kendiliğinden yaptığı ilerlemeler: gizli kapıları atla (herkes kendi telefonunda),
 * zamanı dolan evreleri ilerlet, tüm oylar gelince turu kapat. Değişiklik olduysa true.
 */
export function advance(r      , now        )          {
  ensureRoom(r);
  let changed = false;
  for (let guard = 0; guard < 12; guard++) {
    if (r.tone) {
      const nt = stepTone(r, r.tone);
      if (!nt) break;
      setTone(r, nt, now);
      changed = true;
      continue;
    }
    const g = r.game;
    if (!g) break;
    const next = g.mode === 'team' ? stepTeam(r, g, now) : stepQuick(r, g, now);
    if (!next) break;
    setGame(r, next, now);
    changed = true;
  }
  return changed;
}

function stepTeam(r      , g          , now        )                  {
  switch (g.phase) {
    case 'secretGate':
      return teamReduce(g, { type: 'openSecret' });
    case 'confirmGate':
      return teamReduce(g, { type: 'openConfirm' });
    case 'voteGate': {
      const cur = g.current ;
      if (!cur.voterIds.every((id) => r.votes[id])) return null;
      // Herkes aynı anda oy verdi; kural motoruna oylayıcı sırasıyla işlenir (s.35).
      let x           = g;
      for (const id of cur.voterIds) {
        const v = r.votes[id];
        x = teamReduce(x, { type: 'openVote' });
        x = teamReduce(x, { type: 'submitVote', score: v.score, guess: v.guess, criteria: v.criteria });
      }
      r.votes = {};
      return x;
    }
    case 'prep':
      if (!g.paused && now >= r.phaseAt + prepSeconds(g) * 1000) return teamReduce(g, { type: 'startScene', now });
      return null;
    case 'scene': {
      if (g.paused || !g.current) return null;
      const tm = sceneTimingFor(g, durationOf(g.current), now);
      if (hasTwist(g.current) && !g.clock.twistShown && tm.elapsed >= tm.duration / 2) return teamReduce(g, { type: 'twistShown' });
      if (tm.remaining !== null && tm.remaining <= -GRACE_MS) return teamReduce(g, { type: 'endScene', by: 'time', now });
      return null;
    }
    default:
      return null;
  }
}

/** Tek Cümle: kapıyı atla, herkes oy verince turu kapat. Süre tutmaz. */
function stepTone(r      , g          )                  {
  if (g.phase !== 'voteGate' || !g.current) return null;
  const cur = g.current;
  if (!cur.voterIds.every((id) => r.votes[id])) return null;
  let x           = g;
  for (const id of cur.voterIds) {
    x = toneReduce(x, { type: 'openVote' });
    x = toneReduce(x, { type: 'submitVote', score: r.votes[id].score });
  }
  r.votes = {};
  return x;
}

function stepQuick(r      , g           , now        )                   {
  switch (g.phase) {
    case 'prep':
      return now >= r.phaseAt + QUICK_PREP_SEC * 1000 ? quickReduce(g, { type: 'startScene', now }) : null;
    case 'scene':
      return g.clock.startedAt !== null && now >= g.clock.startedAt + g.durationSec * 1000 ? quickReduce(g, { type: 'sceneEnd' }) : null;
    case 'voteGate': {
      if (r.voteOpenedAt === null) {
        // İkisi aynı anda, 5 saniye içinde oy verir (s.16, s.39).
        r.voteOpenedAt = now;
        r.qvotes = {};
        touch(r, now);
        return null;
      }
      const both = VOTE_ORDER.every((i) => r.qvotes[String(i)] !== undefined);
      if (!both && now < r.voteOpenedAt + VOTE_WINDOW_MS + VOTE_GRACE_MS) return null;
      const t0 = r.voteOpenedAt;
      let x            = g;
      for (const i of VOTE_ORDER) {
        const s = r.qvotes[String(i)];
        x = quickReduce(x, { type: 'openVote', now: t0 });
        x = quickReduce(x, { type: 'vote', score: s === undefined ? null : s, now: t0 }); // gelmeyen oy otomatik 10
      }
      r.qvotes = {};
      r.voteOpenedAt = null;
      return x;
    }
    default:
      return null;
  }
}

// ---------- izinler ----------

/** Eylemi kimin adına yaptığı: kendisi, ya da (yetkiliyse) bağlantısı kopan bir oyuncu. */
function effectivePid(r      , memberId        , as         )                                         {
  if (!as) return { pid: pidOf(r, memberId) };
  const mid = r.seats[as];
  if (!mid) return { pid: null, error: 'Böyle bir oyuncu yok.' };
  if (mid === memberId) return { pid: as };
  const target = memberById(r, mid);
  if (target?.online) return { pid: null, error: `${target.name} bağlı; kendi telefonundan yapsın.` };
  if (!privileged(r, memberId)) return { pid: null, error: 'Bunu yalnız odayı kuran yapabilir.' };
  return { pid: as };
}

const TEAM_ANYONE = new Set(['pause', 'resume', 'goldenSelect']);
/** Sahnedeki oyuncunun takımının işleri; rakip atlayamaz. */
const TEAM_CREW = new Set(['drawCard', 'cardDone', 'startScene', 'nextTurn']);

/** Takım işi kimin takımının: başlayan, sıradaki, sahnedeki ya da az önce oynayan oyuncu. Evreye uymayan eylemde null (motor zaten yok sayar). */
function crewOwner(g          , type        )                {
  if (type === 'drawCard') return g.phase === 'starter' ? g.starter.starterId : g.phase === 'turnIntro' ? upcoming(g).actorId : null;
  if (type === 'nextTurn') return g.phase === 'turnResult' ? (g.turns[g.turns.length - 1]?.actorId ?? null) : null;
  return g.current?.actorId ?? null;
}

/**
 * Gönderen bu oyunculardan biri mi, ya da hepsi çevrimdışıyken odayı kuran mı? Gönderenin kendi koltuğuna bakılır, `as` ile
 * verdiği kimliğe değil: yoksa rakip kuran, kopmuş tek bir takım arkadaşının adına bağlı takımı atlardı.
 */
function ownsOrRescues(r      , memberId        , pids          )          {
  const own = pidOf(r, memberId);
  if (own && pids.includes(own)) return true;
  return privileged(r, memberId) && pids.every((p) => !memberById(r, r.seats[p] ?? '')?.online);
}
const ACTOR_ONLY = new Set(['spin', 'veto', 'kyoVeto', 'roleChange', 'roleConfirm', 'setImitation', 'secretDone']);

function teamAllowed(r      , g          , memberId        , pid               , a            )                {
  const actorId = g.current?.actorId ?? null;
  if (TEAM_ANYONE.has(a.type)) return null;
  const crewOk = (owner        )          => ownsOrRescues(r, memberId, g.players.filter((p) => p.teamId === player(g, owner).teamId).map((p) => p.id));
  if (TEAM_CREW.has(a.type)) {
    const owner = crewOwner(g, a.type);
    if (!owner || crewOk(owner)) return null;
    if (a.type === 'nextTurn') return privileged(r, memberId) ? null : 'Bunu az önce oynayan takım ya da odayı kuran yapar.';
    return 'Bunu sırası gelen takım yapar.';
  }
  if (a.type === 'endScene') {
    if (a.by === 'time') return 'Süreyi sunucu tutar.';
    if (a.by === 'red') return null; // rahatsız olan herkes sahneyi durdurabilir
    if (a.by === 'cancel') return !actorId || privileged(r, memberId) || crewOk(actorId) ? null : 'Turu oynayan takım ya da odayı kuran iptal eder.';
    if (a.by !== 'curtain' && a.by !== 'uzadi') return 'Bu eylem sunucuya ait.';
    return !actorId || crewOk(actorId) ? null : 'Sahneyi oynayan takım bitirir.';
  }
  if (a.type === 'endGame') return privileged(r, memberId) ? null : 'Oyunu yalnız odayı kuran bitirebilir.';
  if (a.type === 'starterSpin') return pid && a.playerId === pid ? null : 'Herkes kendi çarkını çevirir.';
  if (a.type === 'spin' && g.role.pickBy === 'rivals') return 'Rolü rakipler seçer.';
  if (ACTOR_ONLY.has(a.type)) return pid && pid === actorId ? null : 'Bunu Ana Oyuncu yapar.';
  if (a.type === 'pickRole') {
    if (!pid || !actorId) return 'Rol seçilemez.';
    if (g.role.pickBy === 'actor') return pid === actorId ? null : 'Rolü Ana Oyuncu seçer.';
    return player(g, pid).teamId !== player(g, actorId).teamId ? null : 'Rolü rakipler seçer.';
  }
  if (a.type === 'rivalsToWheel') {
    if (!pid || !actorId) return 'Olmaz.';
    return player(g, pid).teamId !== player(g, actorId).teamId ? null : 'Çarka rakipler karar verir.';
  }
  if (a.type === 'confirm') return pid && pid === g.current?.imitationTargetId ? null : 'Bu soru yalnız taklit edilene.';
  if (a.type === 'submitKyo') {
    // Senaryoyu Ana Oyuncunun takım arkadaşları yazar; Ana Oyuncu yazamaz (s.14).
    if (!pid || !actorId) return 'Senaryo yazılamaz.';
    return pid !== actorId && player(g, pid).teamId === player(g, actorId).teamId ? null : 'Senaryoyu Ana Oyuncunun takım arkadaşları yazar.';
  }
  return 'Bu eylem sunucuya ait.';
}

const TONE_ACTOR_ONLY = new Set(['rerollSentence', 'setSentence', 'rerollTones', 'rerollTone', 'setTone', 'setToneCount', 'composeDone', 'startScene', 'nextTone', 'endScene', 'cancelTurn']);

function toneAllowed(r      , g          , memberId        , pid               , a            )                {
  if (a.type === 'begin') return g.phase !== 'turnIntro' || ownsOrRescues(r, memberId, [toneActorId(g)]) ? null : 'Bunu sırası gelen oyuncu yapar.';
  if (a.type === 'nextTurn') {
    const last = g.phase === 'turnResult' ? g.turns[g.turns.length - 1]?.actorId : undefined;
    return !last || privileged(r, memberId) || pidOf(r, memberId) === last ? null : 'Bunu az önce oynayan ya da odayı kuran yapar.';
  }
  if (a.type === 'endGame') return privileged(r, memberId) ? null : 'Oyunu yalnız odayı kuran bitirebilir.';
  if (TONE_ACTOR_ONLY.has(a.type)) return pid && pid === g.current?.actorId ? null : 'Bunu sırası gelen oyuncu yapar.';
  return 'Bu eylem sunucuya ait.';
}

const QUICK_ANYONE = new Set(['ready', 'startScene', 'sceneEnd', 'cancelScene', 'next']);

/** Bir mesajı işler. Hata metni ya da null döner. Değişiklik varsa `rev` artar. */
export function handle(r      , memberId        , msg           , now        , seed               = () => (Math.random() * 0x7fffffff) | 0)                {
  ensureRoom(r);
  const me = memberById(r, memberId);
  if (!me) return 'Odada değilsin.';
  const err = handleInner(r, me, msg, now, seed);
  advance(r, now);
  return err;
}

function handleInner(r      , me        , msg           , now        , seed              )                {
  const priv = privileged(r, me.id);
  switch (msg.t) {
    case 'hello':
    case 'tick':
      return null;
    case 'myTeam': {
      if (inGame(r)) return 'Oyun sürerken takım değişmez.';
      const t = Math.floor(Number(msg.team));
      if (!(t >= 0 && t < r.lobby.teamNames.length)) return 'Böyle bir takım yok.';
      me.team = t;
      touch(r, now);
      return null;
    }
    case 'lobby': {
      if (inGame(r)) return 'Oyun sürüyor.';
      if (!priv) return 'Ayarları odayı kuran değiştirir.';
      const p = msg.patch ?? {};
      const L = r.lobby;
      if (p.mode === 'team' || p.mode === 'quick' || p.mode === 'tone') L.mode = p.mode;
      if (p.teamCount !== undefined) {
        const n = Math.max(2, Math.min(4, Math.floor(Number(p.teamCount))));
        while (L.teamNames.length < n) L.teamNames.push(`Takım ${'ABCD'[L.teamNames.length]}`);
        L.teamNames.length = n;
        for (const m of r.members) if (m.team >= n) m.team = n - 1;
      }
      if (p.teamName && L.teamNames[p.teamName.i] !== undefined) {
        L.teamNames[p.teamName.i] = cleanName(p.teamName.name, TEAM_NAME_MAX) || `Takım ${'ABCD'[p.teamName.i]}`;
      }
      if (p.team) {
        const s = p.team;
        if (s.roleSelect && ['wheel', 'self', 'rival', 'sequential'].includes(s.roleSelect)) L.team.roleSelect = s.roleSelect;
        if (s.levelMode && ['basit', 'orta', 'hayal', 'ladder'].includes(s.levelMode)) L.team.levelMode = s.levelMode;
        if (s.length && ['fast', 'medium', 'long', 'free'].includes(s.length)) L.team.length = s.length;
        if (s.freeTurns !== undefined) L.team.freeTurns = Math.max(2, Math.min(6, Math.floor(Number(s.freeTurns)) || 2));
        if (s.timing && ['timed', 'untimed'].includes(s.timing)) L.team.timing = s.timing;
        if (s.scoring && ['free', 'criteria'].includes(s.scoring)) L.team.scoring = s.scoring;
        if (s.writing && ['card', 'kyo', 'mixed'].includes(s.writing)) L.team.writing = s.writing;
      }
      if (p.tone) {
        const t = p.tone;
        if (t.toneCount === 5 || t.toneCount === 10) L.tone.toneCount = t.toneCount;
        if (t.rounds !== undefined) L.tone.rounds = Math.max(1, Math.min(TONE_ROUNDS_MAX, Math.floor(Number(t.rounds)) || 1));
        if (t.change === 'free' || t.change === 'one' || t.change === 'locked') L.tone.change = t.change;
        if (t.toneSec === null) L.tone.toneSec = null;
        else if (t.toneSec !== undefined) L.tone.toneSec = Math.max(TONE_SEC_MIN, Math.min(TONE_SEC_MAX, Math.floor(Number(t.toneSec)) || TONE_SEC_MIN));
      }
      if (p.quick) {
        const q = p.quick;
        if (q.relation && ['ebeveyn', 'arkadas', 'partner'].includes(q.relation)) L.quick.relation = q.relation;
        if (typeof q.imitation === 'boolean') L.quick.imitation = q.imitation;
        if (q.durationSec === 15 || q.durationSec === 30 || q.durationSec === 60) L.quick.durationSec = q.durationSec;
        if (q.parentIndex === 0 || q.parentIndex === 1) L.quick.parentIndex = q.parentIndex;
      }
      touch(r, now);
      return null;
    }
    case 'kick': {
      if (inGame(r)) return 'Oyun sürerken kimse çıkarılamaz.';
      if (!priv) return 'Yalnız odayı kuran çıkarabilir.';
      if (!trusted(r, me.id)) return 'Odayı kuran bağlı değilken sonradan girenler kimseyi çıkaramaz.';
      if (msg.id === me.id) return null;
      r.members = r.members.filter((m) => m.id !== msg.id);
      if (r.hostId === msg.id) {
        // Kuranlık boşta kalırsa odaya ilk giren yabancı kuran olurdu.
        r.hostId = me.id;
        hostArrived(r);
      }
      touch(r, now);
      return null;
    }
    case 'leave': {
      if (inGame(r) && pidOf(r, me.id)) {
        // Oyundaki oyuncu silinemez (turlar ona bağlı); yalnız çevrimdışı sayılır.
        me.online = false;
        touch(r, now);
        return null;
      }
      r.members = r.members.filter((m) => m.id !== me.id);
      if (r.hostId === me.id) r.hostId = (r.members.find((m) => m.online) ?? r.members[0])?.id ?? '';
      touch(r, now);
      return null;
    }
    case 'start':
      if (inGame(r)) return 'Oyun zaten başladı.';
      if (!priv) return 'Oyunu odayı kuran başlatır.';
      return startGame(r, now, seed());
    case 'restart':
      if (!priv) return 'Yeni oyunu odayı kuran başlatır.';
      if ((r.game ?? r.tone) && (r.game ?? r.tone) .phase !== 'final') return 'Oyun bitmeden yeniden başlamaz.';
      r.game = null;
      r.tone = null;
      return startGame(r, now, seed());
    case 'toLobby':
      if (!priv) return 'Lobiye odayı kuran döndürür.';
      r.game = null;
      r.tone = null;
      r.seats = {};
      resetPending(r);
      r.grev += 1;
      touch(r, now);
      return null;
    case 'act': {
      const tg = r.tone;
      if (tg) {
        if (msg.at !== gameKey(tg)) return null;
        const { pid, error } = effectivePid(r, me.id, msg.as);
        if (error) return error;
        const a = { ...(msg.a              ) }              ;
        const why = toneAllowed(r, tg, me.id, pid, a);
        if (why) return why;
        if ('now' in a) (a                   ).now = now;
        const next = toneReduce(tg, a);
        if (next === tg) return null;
        setTone(r, next, now);
        if (a.type === 'cancelTurn') r.votes = {};
        return null;
      }
      const g = r.game;
      if (!g) return 'Oyun yok.';
      // Başka bir evrenin ekranından gelen geç dokunuş sessizce yok sayılır (aynı evrede art arda dokunuşlar geçer).
      if (msg.at !== gameKey(g)) return null;
      const { pid, error } = effectivePid(r, me.id, msg.as);
      if (error) return error;
      if (g.mode === 'team') {
        const a = { ...(msg.a              ) }              ;
        const why = teamAllowed(r, g, me.id, pid, a);
        if (why) return why;
        if ('now' in a) (a                   ).now = now;
        const next = teamReduce(g, a);
        if (next === g) return null;
        const resumedPrep = a.type === 'resume' && g.phase === 'prep';
        if (a.type === 'starterSpin' || a.type === 'spin' || a.type === 'rivalsToWheel') {
          const v = a.type === 'starterSpin' ? next.starter.last?.value : next.role.wheel;
          if (v) r.spin = { seq: r.spin.seq + 1, value: v };
        }
        setGame(r, next, now);
        if (resumedPrep) r.phaseAt = now; // duraklatılan hazırlık baştan sayar
        if (a.type === 'endScene' && (a.by === 'red' || a.by === 'cancel')) r.votes = {};
        return null;
      }
      const a = { ...(msg.a               ) }               ;
      if (!QUICK_ANYONE.has(a.type)) return 'Bu eylem sunucuya ait.';
      if (!pid) return 'Bu oyunda oyuncu değilsin.';
      if ('now' in a) (a                   ).now = now;
      const next = quickReduce(g, a);
      if (next === g) return null;
      setGame(r, next, now);
      return null;
    }
    case 'vote': {
      const tg = r.tone;
      if (tg) {
        if (tg.phase !== 'voteGate' || !tg.current) return 'Şu an oy verilmez.';
        const { pid, error } = effectivePid(r, me.id, msg.as);
        if (error) return error;
        if (!pid || !tg.current.voterIds.includes(pid)) return 'Bu turu sen puanlamıyorsun.';
        if (r.votes[pid]) return 'Oyun zaten alındı.';
        const score = Math.round(Number(msg.score));
        if (!(score >= 1 && score <= 10)) return 'Puan 1-10 arası.';
        r.votes[pid] = { score, guess: 'none' };
        touch(r, now);
        return null;
      }
      const g = r.game;
      if (!g || g.mode !== 'team' || g.phase !== 'voteGate' || !g.current) return 'Şu an oy verilmez.';
      const { pid, error } = effectivePid(r, me.id, msg.as);
      if (error) return error;
      const cur = g.current;
      if (!pid || !cur.voterIds.includes(pid)) return 'Bu sahneyi sen puanlamıyorsun.';
      if (r.votes[pid]) return 'Oyun zaten alındı.';
      // Serbest: 1-10. Puantajlı: 5 kriter x 1-10, oy puanı toplam (5-50).
      const checked = checkVote(g.settings, { score: msg.score, criteria: msg.criteria });
      if (!checked) return g.settings.scoring === 'criteria' ? 'Beş kriterin hepsine 1-10 arası puan ver.' : 'Puan 1-10 arası.';
      let guess = String(msg.guess ?? 'none');
      if (cur.golden) guess = 'none';
      if (guess !== 'none' && !g.players.some((p) => p.id === guess && p.id !== cur.actorId)) return 'Tahmin geçersiz.';
      r.votes[pid] = checked.criteria ? { score: checked.score, guess, criteria: checked.criteria } : { score: checked.score, guess };
      touch(r, now);
      return null;
    }
    case 'qvote': {
      const g = r.game;
      if (!g || g.mode !== 'quick' || g.phase !== 'voteGate' || r.voteOpenedAt === null) return 'Şu an oy verilmez.';
      const { pid, error } = effectivePid(r, me.id, msg.as);
      if (error) return error;
      if (pid !== '0' && pid !== '1') return 'Bu oyunda oyuncu değilsin.';
      if (r.qvotes[pid] !== undefined) return 'Oyun zaten alındı.';
      if (now > r.voteOpenedAt + VOTE_WINDOW_MS + VOTE_GRACE_MS) return 'Süre doldu; oy otomatik 10.';
      const score = Math.round(Number(msg.score));
      if (!(score >= 1 && score <= 10)) return 'Puan 1-10 arası.';
      r.qvotes[pid] = score;
      touch(r, now);
      return null;
    }
    default:
      return 'Bilinmeyen mesaj.';
  }
}

// ---------- gizli bilgi süzgeci ----------

const IMITATION_HIDDEN                      = ['secret', 'prep', 'scene', 'voteGate', 'voteInput', 'confirmGate', 'confirmInput'];

function anonymize(t      )       {
  // Kimin ne verdiği hiç gösterilmez (s.12); puan için yalnız değerler gerekir.
  const votes = t.votes
    .map((v) => ({ voterId: '', score: v.score, guess: v.guess, ...(v.criteria ? { criteria: v.criteria } : {}) }))
    .sort((a, b) => a.score - b.score || a.guess.localeCompare(b.guess) || (a.criteria ?? []).join().localeCompare((b.criteria ?? []).join()));
  return { ...t, votes };
}

export function redactTeam(g          , viewer               )           {
  const cur = g.current;
  const hiding = !!cur && IMITATION_HIDDEN.includes(g.phase);
  const actorId = cur?.actorId ?? null;
  const secretFromMe = hiding && viewer !== actorId;
  let current = cur ? anonymize(cur) : null;
  if (current && secretFromMe) {
    const isTargetAsked = viewer !== null && viewer === cur .imitationTargetId && (g.phase === 'confirmGate' || g.phase === 'confirmInput');
    if (!isTargetAsked) current = { ...current, imitationTargetId: null };
  }
  const players = g.players.map((p) => {
    if (p.id === viewer) return p;
    let q = { ...p, usedImitationTargets: []             };
    // Jeton sayısı da taklidi ele vermesin: tur bitene kadar harcanmamış görünür.
    if (secretFromMe && p.id === actorId && cur .imitationTargetId && g.phase !== 'secret') q = { ...q, imitationTokens: q.imitationTokens + 1 };
    return q;
  });
  return {
    ...g,
    rng: 0,
    decks: { basit: [], orta: [], hayal: [] },
    pool: { basit: [], orta: [], hayal: [] },
    players,
    current,
    turns: g.turns.map(anonymize),
  };
}

/**
 * Tek Cümle süzgeci. Sırası gelen oyuncu kendi tonlarının hepsini görür; diğerleri yalnız söylenmiş
 * tonları görür (henüz gelmeyenler ve hazırlıktaki tonlar boş metin olarak gelir, sayı belli kalır).
 * Oylar kimliksiz; desteler ve tohum gitmez.
 */
export function redactTone(g          , viewer               )           {
  const mask = (t          , phase                          )           => {
    let shown        ;
    if (t.actorId === viewer) shown = t.tones.length;
    else if (phase === null || t.voided) shown = t.voided ? 0 : t.endedBy === 'early' ? t.toneIndex + 1 : t.tones.length;
    else if (phase === 'compose') shown = 0;
    else if (phase === 'scene') shown = t.toneStartedAt === null ? 0 : t.toneIndex + 1;
    else shown = t.endedBy === 'early' ? t.toneIndex + 1 : t.tones.length;
    const votes = t.votes.map((v) => ({ voterId: '', score: v.score })).sort((a, b) => a.score - b.score);
    return { ...t, votes, tones: t.tones.map((x, i) => (i < shown ? x : '')) };
  };
  return {
    ...g,
    rng: 0,
    sentenceDeck: [],
    sentencePool: [],
    toneDeck: [],
    tonePool: [],
    current: g.current ? mask(g.current, g.phase) : null,
    turns: g.turns.map((t) => mask(t, null)),
  };
}

function redactQuick(g           )            {
  return { ...g, rng: 0, deck: [] };
}

export function viewFor(r      , memberId        , now        )           {
  ensureRoom(r);
  const pid = pidOf(r, memberId);
  const priv = privileged(r, memberId);
  const g = r.game;
  let game              = null;
  let tone                  = null;
  let voted           = [];
  let confirmFor                = null;
  if (r.tone) {
    tone = redactTone(r.tone, pid);
    voted = Object.keys(r.votes);
  } else if (g && g.mode === 'team') {
    game = redactTeam(g, pid);
    voted = Object.keys(r.votes);
    const target = g.current?.imitationTargetId;
    if (priv && target && (g.phase === 'confirmGate' || g.phase === 'confirmInput')) {
      const tm = memberById(r, r.seats[target] ?? '');
      if (!tm || !tm.online) confirmFor = target;
    }
  } else if (g) {
    game = redactQuick(g);
    voted = Object.keys(r.qvotes);
  }
  return {
    t: 'state',
    code: r.code,
    proto: PROTO,
    serverNow: now,
    rev: r.rev,
    grev: r.grev,
    you: { id: memberId, host: r.hostId === memberId, pid, privileged: priv },
    hostId: r.hostId,
    members: r.members.map((m) => ({ id: m.id, name: m.name, team: m.team, online: m.online })),
    lobby: r.lobby,
    game,
    tone,
    seats: r.seats,
    phaseAt: r.phaseAt,
    voted,
    voteOpenedAt: r.voteOpenedAt,
    spin: r.spin,
    confirmFor,
    joinRequests: trusted(r, memberId) ? r.joinRequests.map((q) => ({ id: q.id, name: memberById(r, q.memberId)?.name ?? '', until: q.until })) : [],
  };
}
