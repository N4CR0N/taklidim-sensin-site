// Uygulama girişi: durum, olaylar, sayaçlar, kayıt. Kurallar engine/'da, ekranlar *views.ts'de.
                                                                                                                                                                    
                                                    
                                                          
                                                               
                                                               
import { createMemeGame, MEME_IMITATIONS, MEME_MAX_PLAYERS, memeApplyRemoved, memeAutoBegin, memeReduce, memeSkipResult, memeVoteAll, normalizeMemeGame, validateMeme } from '../engine/meme.js?v=ada3a6b2';
                                                     
import { fetchRemoved, readRemovedCache, removedUrl } from '../data/yasal.js?v=ada3a6b2';
import { MEME_CARDS } from '../data/meme.js?v=ada3a6b2';
                                                                  
import { cleanEmojiSetup, createEmojiGame, EMOJI_MAX_PLAYERS, emojiReduce, emojiRemainingMs, emojiSkipResult, normalizeEmojiGame, validateEmoji } from '../engine/emoji.js?v=ada3a6b2';
import { emojiCountdown, emojiGameView, emojiSetupView } from './emojiviews.js?v=ada3a6b2';
                                                               
import { ACIL_MAX_PLAYERS, acilIsSurpriz, acilReduce, acilRemainingMs, acilSkipResult, cleanAcilSetup, cleanSurprizKur, createAcilGame, normalizeAcilGame, validateAcil, validateSurpriz } from '../engine/acil.js?v=ada3a6b2';
import { SURPRIZ_ACIKLAMA, SURPRIZ_BY_ID, SURPRIZ_TURLER } from '../data/surpriz.js?v=ada3a6b2';
import { surprizBosMetni, surprizSetupView } from './surprizviews.js?v=ada3a6b2';
import { acilGameView, acilSetupView } from './acilviews.js?v=ada3a6b2';
                                                                     
import { CARK_MIN, cleanMeslekSetup, createMeslekGame, MESLEK_MAX_PLAYERS, MESLEK_SURELER, meslekDoga, meslekKendi, meslekTers, meslekReduce, meslekSkipResult, meslekSureMs, meslekSureSn, normalizeMeslekGame, validateMeslek } from '../engine/meslek.js?v=ada3a6b2';
import { MESLEK_BY_ID } from '../data/meslek.js?v=ada3a6b2';
import { meslekCountdown, meslekGameView, meslekSetupView } from './meslekviews.js?v=ada3a6b2';
import { meslekAttach, meslekDetach, meslekHareketAzalt, meslekReset, meslekToggle } from './meslekctl.js?v=ada3a6b2';
                                                               
import { AKIM_BES_MS, AKIM_MAX_PLAYERS, AKIM_SAHTEKAR_MIN, AKIM_SAYIM_MS, AKIM_SECIMLER, akimReduce, cleanAkimSetup, createAkimGame, normalizeAkimGame, ritimSureMs, validateAkim } from '../engine/akim.js?v=ada3a6b2';
import { akimGameView, akimSetupView } from './akimviews.js?v=ada3a6b2';
import { ritimBaslat, ritimDurdur, sahtekarDugmesiniGuncelle } from './akimctl.js?v=ada3a6b2';
                                                                  
import { cleanMimikSetup, createMimikGame, MIMIK_MAX_PLAYERS, MIMIK_MIN_PLAYERS, mimikReduce, mimikSkipResult, mimikSureMs, normalizeMimikGame, validateMimik } from '../engine/mimik.js?v=ada3a6b2';
import { MIMIK_BY_ID } from '../data/mimik.js?v=ada3a6b2';
import { mimikCountdown, mimikGameView, mimikSetupView } from './mimikviews.js?v=ada3a6b2';
                                                                        
import { cleanTiyatroSetup, createTiyatroGame, normalizeTiyatroGame, tiyatroEligible, tiyatroOyunKurulumu, tiyatroReduce, TIYATRO_MAX_PLAYERS, TIYATRO_MIN_PLAYERS, tiyatroVoters, validateTiyatro } from '../engine/tiyatro.js?v=ada3a6b2';
import { tiyatroGameView, tiyatroSayilariniGuncelle, tiyatroSetupView } from './tiyatroviews.js?v=ada3a6b2';
import { holdEmbeds, itemFromLink } from './embed.js?v=ada3a6b2';
import { memeGameView, memeLinkCheck, memePickRows, memeSetupView } from './memeviews.js?v=ada3a6b2';
import { createTeamGame, normalizeTeamGame, SOLO_MAX, SOLO_MIN, teamReduce, validateSetup } from '../engine/team.js?v=ada3a6b2';
import { createToneGame, toneAutoBegin, toneReduce, toneSkipResult, toneVoteAll, TONE_MAX_PLAYERS, TONE_SENTENCE_MAX, TONE_TEXT_MAX, validateTone } from '../engine/tone.js?v=ada3a6b2';
import { cleanKyo, validateKyo } from '../engine/kyo.js?v=ada3a6b2';
import { scoringOf } from '../engine/rules.js?v=ada3a6b2';
import { kyoWriteSeconds } from '../engine/timing.js?v=ada3a6b2';
import { TONES, TONE_SENTENCES } from '../data/tone.js?v=ada3a6b2';
import { createQuickGame, quickReduce, validateQuick, PREP_SEC as QUICK_PREP_SEC, VOTE_WINDOW_MS } from '../engine/quickrole.js?v=ada3a6b2';
import { newSeed } from '../engine/rng.js?v=ada3a6b2';
import { CLASSIC } from '../data/classic.js?v=ada3a6b2';
import { QUICK } from '../data/quick.js?v=ada3a6b2';
import { CLASSIC_BY_ID, defaultMemeSetup, defaultSurprizForm, formKart, defaultToneSetup, emptyKyo, initialUI } from './state.js?v=ada3a6b2';
import { cardOfTurn } from './cards.js?v=ada3a6b2';
import { addSaved, readSaved } from './kyostore.js?v=ada3a6b2';
import { carkBolum, carkEkleAdim, carkEnterEkler, carkHepsiniSec, carkKendi, carkOzelSil, carkSayi, carkToggle, readCark, writeCark } from './carkstore.js?v=ada3a6b2';
import { carkEditView } from './carkviews.js?v=ada3a6b2';
import { kyoInput, refreshKyoForm } from './kyoviews.js?v=ada3a6b2';
import { toneGameView, toneRemaining } from './toneviews.js?v=ada3a6b2';
                                           
import { skipsResult, wheelAngleFor } from './common.js?v=ada3a6b2';
                                             
import { gecisYonu, sayiGoster } from './geri.js?v=ada3a6b2';
import { sesHandlers, sesBirak, sesSonrasi, sesKurulumAyarla, ses as sesDurum } from './sesctl.js?v=ada3a6b2';
import { bosAdaOdaklan, uyariGoster, uyariKur } from './uyari.js?v=ada3a6b2';
import { SES_MAX_OYUNCU, sesKurulumHata, temizSesKurulum } from '../ses/oyun.js?v=ada3a6b2';
import { SES_KARTLARI } from '../data/ses.js?v=ada3a6b2';
import { sesSetupView, sesView } from './sesviews.js?v=ada3a6b2';
import { kayitDestekli } from '../ses/kayit.js?v=ada3a6b2';
import { denemeAcik, denemeDegistir, denemeUrl, denemeYaz, dokunSay } from '../ses/deneme.js?v=ada3a6b2';
                                                   
import { gecKilavuz, guvenliDepo, kilavuzAni, kilavuzHakkiBiter, kilavuzKapanir, kilavuzKatmani, kuralBaglantisiEkle, kuralGerekli, kuralGorulduYaz, kuralModuMu, kuralModuOf, kuralView, lobiKilavuzu, yardimaKilavuzEkle,                } from './kuralekrani.js?v=ada3a6b2';
                                                    
import { formatView, legalView, menuView, quickSetupView, rulesView, soloPlayersView, soloSayi, teamPlayersView, teamRolesView, teamSettingsView, toneSetupView } from './setupviews.js?v=ada3a6b2';
import { mmss, PREP_SEC, PREP_UNTIMED_SEC, sceneTiming, teamGameView, rolAdina } from './teamviews.js?v=ada3a6b2';
import { countdownOverlay, quickGameView, quickSheets } from './quickviews.js?v=ada3a6b2';
import { keepAwake, onAppActive, onBackButton, vibrate } from './platform.js?v=ada3a6b2';
import { kameraAc, kameraAcikMi, kameraArkaPlan, kameraDestekli, kameraKapat } from '../kamera/ctl.js?v=ada3a6b2';
import { eskiKayitlariSil } from '../kamera/yerel.js?v=ada3a6b2';
import { forgetSeat, Net, savedSeat, serverUrl } from './net.js?v=ada3a6b2';
                                          
import { leaveSheet, lobbyView, netBanner, onlineHomeView, yerIstegi } from './onlineviews.js?v=ada3a6b2';
import { gameKey, nextDeadline, validCode } from '../online/room.js?v=ada3a6b2';
                                                                   

const KEY_GAME = 'taklidim.v1.game';
/** "Gizli, sonda göster"de tur sonucu evresi atlanır; "Turlar arasında göster"de (varsayılan) açılır. */
const toneSkip = (g          )           => (skipsResult(g) ? toneSkipResult(g) : g);
const memeSkip = (g          )           => (skipsResult(g) ? memeSkipResult(g) : g);
/** Hızlı Rol "3, 2, 1 … Başlat" geri sayımının başladığı an (0 = yok). Yalnız tek telefon; kayda girmez. */
let qCountAt = 0;
const Q_COUNT_MS = 3000;
/** Emoji "Başla" 3-2-1 sayımının başladığı an (0 = yok). Yalnız tek telefon; kayda girmez. */
let eCountAt = 0;
const emojiSkip = (g           )            => (skipsResult(g) ? emojiSkipResult(g) : g);
const tiyatroVotersOf = (g             )         => tiyatroVoters(g, g.sceneIndex, g.casts[g.sceneIndex]?.[g.voteStep]).length;
const acilSkip = (g          )           => (skipsResult(g) ? acilSkipResult(g) : g);
const meslekSkip = (g            )             => (skipsResult(g) ? meslekSkipResult(g) : g);
const mimikSkip = (g           )            => (skipsResult(g) ? mimikSkipResult(g) : g);
/** Meslek Gibi Oku ve Ses Bende Mimik Sende (ortak teleprompter) "Başla" 3-2-1 sayımının başladığı an (0 = yok). Yalnız tek telefon; kayda girmez. */
let msCountAt = 0;
/** "Başla" sayımının görüneceği evre: Metni oku'da kart; Doğaçlamada çark ekranı (çark durunca Başla aynı ekranda). */
const msCountPhase = (g            )          => g.phase === 'card' || (g.phase === 'wheel' && meslekDoga(g.settings));
/** Tiyatro: "Gizli, sonda göster"de sahne sonucu ekranı atlanır (evre adı sceneResult). */
const tiyatroSkip = (g             )              => (g.phase === 'sceneResult' && g.settings.scores === 'hidden' ? tiyatroReduce(g, { type: 'nextScene' }) : g);
const KEY_DRAFT = 'taklidim.v1.draft';
const SPIN_MS = 2700;
const BUILD         = (globalThis                          ).__BUILD__ ?? 'dev';

const root = document.getElementById('app')               ;
const ui     = initialUI();
const KEY_NAME = 'taklidim.v1.name';
const SITE         = (globalThis                         ).__SITE__ ?? '';

// Uzak kara liste (kaldırma talebi): önbellekten hemen okunur, ağdan arkada yenilenir (açılışı beklemez, 4 sn, sessiz başarısızlık).
let removedList              = (() => {
  try {
    return readRemovedCache(localStorage);
  } catch {
    return { ids: [], videoIds: [] };
  }
})();
// Açılışta ve her Viral Videolar kurulumuna girişte yeniden çekilir (önbellek kırılır: `cache: 'no-store'`).
const refreshRemoved = ()       => {
  void (async () => {
    try {
      const list = await fetchRemoved(removedUrl(globalThis.location, SITE), (u, init) => fetch(u, init), localStorage);
      if (list) removedList = list;
    } catch {
      /* ağ yok: son önbellek geçerli */
    }
  })();
};
refreshRemoved();

// ---------- online ----------

let net             = null;
let toastTimer                    ;
let lastTickSent = 0;

const serverNow = ()         => Date.now() + (ui.online?.offset ?? 0);
const siteBase = ()         => (SITE && !SITE.startsWith('%') ? SITE : location.origin + location.pathname);
const roomLink = (code        )         => `${siteBase().replace(/[?#].*$/, '')}?oda=${code}`;

function toast(msg        )       {
  if (!ui.online) return;
  ui.online.error = msg;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    if (ui.online && ui.online.error === msg && ui.view !== 'onlineHome') {
      ui.online.error = null;
      render();
    }
  }, 3500);
  render();
}

function send(msg           )       {
  if (!net || !net.send(msg)) toast('Bağlantı yok; birazdan yeniden dene.');
}

function connect(code               , token               )       {
  net?.close(false);
  ui.online = { room: null, status: 'connecting', offset: 0, error: null, proxyAs: null, proxyOpen: false, proxyPick: null, spinSeq: -1, twistSeen: '', busy: true };
  ui.view = 'onlineHome';
  ui.sheet = null;
  const conn      = new Net(serverUrl(), { code, name: ui.form.name.trim(), token }, {
    onState: (v) => net === conn && onState(v),
    onError: (m, c) => net === conn && onNetError(m, c),
    onStatus: (st) => net === conn && onStatus(st),
    onWelcome: (c) => {
      if (net !== conn) return;
      ui.form.code = c;
    },
  });
  net = conn;
  render();
}

function dropOnline()       {
  net?.close(false);
  net = null;
  ui.online = null;
  ui.game = null;
  ui.sheet = null;
  ui.view = 'menu';
  void keepAwake(false);
}

function onStatus(st           )       {
  if (!ui.online || ui.online.status === st) return;
  ui.online.status = st;
  if (st !== 'open') ui.online.waiting = false; // kopan bağlantının isteği düştü; yeniden bağlanınca sunucu yine söyler
  render();
}

/** Yalnız `hello` yanıtı olan kodlar: bu telefonun odada yeri yok (yeri başkasına verilmiş olabilir). */
const GIRIS_YANITI = new Set(['wait', 'denied', 'expired', 'busy', 'nobody', 'taken', 'started', 'full', 'name']);

function onNetError(msg        , code         )       {
  if (!ui.online) return;
  if (code === 'gone') {
    dropOnline();
    return render();
  }
  if (code && GIRIS_YANITI.has(code)) {
    ui.online.room = null;
    ui.online.waiting = code === 'wait';
    ui.game = null;
    ui.sheet = null;
    ui.view = 'onlineHome';
    void keepAwake(code === 'wait'); // ekran kilitlenirse bağlantı kopar, istek düşer
    if (code === 'wait') return render();
  }
  if (!ui.online.room || code === 'noroom' || code === 'proto') {
    // Oda yok / sürüm eski / ad kullanılıyor: giriş ekranında göster.
    if (code === 'noroom' || code === 'proto') {
      net?.close(false);
      net = null;
      ui.online.room = null;
      ui.online.status = 'closed';
      ui.game = null;
      ui.view = 'onlineHome';
    } else if (!ui.online.room) {
      net?.close(false);
      net = null;
      ui.online.status = 'closed';
    }
    ui.online.error = msg;
    return render();
  }
  toast(msg);
}

/** Bu telefona özel gizli adım geldi mi (titreşim için). */
function myMoment(v          )          {
  const g = v.game ?? v.tone;
  const me = v.you.pid;
  if (!g || !me) return false;
  if (g.mode === 'tone') {
    if (g.phase === 'voteGate') return !!g.current?.voterIds.includes(me);
    return g.phase === 'compose' && g.current?.actorId === me;
  }
  if (g.mode === 'team') {
    const t = g.current;
    if (!t) return false;
    if (g.phase === 'secret') return t.actorId === me;
    if (g.phase === 'voteGate') return t.voterIds.includes(me);
    if (g.phase === 'confirmInput') return t.imitationTargetId === me;
    return g.phase === 'role' && t.actorId === me;
  }
  return g.phase === 'voteGate';
}

/** Ekrandaki yer isteği ve göründüğü an: o anda başka yere inen parmak yanıt sayılmasın. */
let gorulenIstek = { id: '', at: 0 };
const ISTEK_KORUMA_MS = 500;

/** Açık ekranın üstündeki kılavuz. `elle`: soru işaretinden ya da lobideki düğmeden açıldı. */
let kilavuz                                                           = null;
let kilavuzOnce            = { evre: 'lobi', is: false };
let kilavuzOyunda = false; // oyun başına en çok bir kez kendiliğinden

/** Başkasının dokunuşuyla açılan, değişen ya da kapanan kılavuz, o an ekrana inen parmağı yutar. */
function kilavuzKoy(k                )       {
  kilavuz = k;
  ui.fold.kilavuz = false;
  swallowClicksUntil = Date.now() + 700;
}

/** Oda durumu gelince: lobide görülmemiş oyunun kılavuzunu açar, oyunda geç kalana gösterir, iş gelince kapatır. */
function kilavuzGuncelle(v          )       {
  const depo = guvenliDepo();
  const an = kilavuzAni(v);
  if (!v.game && !v.tone) {
    kilavuzOyunda = false;
    const m = lobiKilavuzu(depo, v.lobby.mode);
    if (!kilavuz?.elle && (kilavuz?.mod ?? null) !== m) kilavuzKoy(m ? { mod: m, online: true, elle: false } : null);
  } else if (kilavuz && kilavuzKapanir(kilavuzOnce, an)) {
    if (kilavuzHakkiBiter(kilavuzOnce, an)) kilavuzOyunda = true;
    kilavuzKoy(null);
  } else if (!kilavuz && !kilavuzOyunda) {
    const m = gecKilavuz(depo, v);
    if (m) {
      kilavuzOyunda = true;
      kilavuzKoy({ mod: m, online: true, elle: false });
    }
  }
  kilavuzOnce = an;
}

function onState(v          )       {
  const o = ui.online;
  if (!o) return;
  const prev = o.room;
  o.room = v;
  o.waiting = false;
  kilavuzGuncelle(v);
  const istek = v.joinRequests?.[0]?.id ?? '';
  if (istek !== gorulenIstek.id) {
    gorulenIstek = { id: istek, at: Date.now() };
    if (istek) vibrate(60);
  }
  o.busy = false;
  o.offset = v.serverNow - Date.now();
  if (o.status !== 'open') o.status = 'open';
  if (ui.view === 'onlineHome' && o.error) o.error = null;
  // Çark: herkes aynı dönüşü görür.
  if (o.spinSeq === -1) {
    o.spinSeq = v.spin.seq;
    if (v.spin.value) ui.wheelFrom = ui.wheelTo = wheelAngleFor(v.spin.value, 0);
  } else if (v.spin.seq > o.spinSeq) {
    o.spinSeq = v.spin.seq;
    animateSpin(v.spin.value);
  }
  const g = v.game ?? v.tone;
  const pg = prev ? (prev.game ?? prev.tone) : null;
  if (!g) {
    ui.game = null;
    if (ui.view === 'game' || ui.view === 'onlineHome') ui.view = 'lobby';
    o.proxyAs = null;
    if (ui.sheet === 'pause') ui.sheet = null;
    void keepAwake(true);
    return render();
  }
  const phaseChanged = !pg || pg.phase !== g.phase || pg.mode !== g.mode;
  if (phaseChanged) {
    o.proxyAs = null;
    o.proxyOpen = false;
    o.proxyPick = null;
    ui.score = null;
    ui.guess = null;
    ui.crit = emptyCrit();
    ui.toneEdit = null;
    ui.toneEditMode = false;
    if (g.phase === 'scene') ui.warned = false;
    if (myMoment(v)) vibrate(g.mode === 'quick' ? [40, 60, 40] : 40);
  }
  ui.game = g;
  ui.view = 'game';
  ui.prepAt = v.phaseAt;
  if (g.mode === 'team') {
    const wasPaused = pg && pg.mode === 'team' ? pg.paused : false;
    if (g.paused && !wasPaused) ui.sheet = 'pause';
    if (!g.paused && ui.sheet === 'pause') ui.sheet = null;
    if (g.phase === 'scene' && g.clock.twistShown && g.current) {
      const key = `${g.turns.length}:${g.current.cardId}:${g.current.custom?.title ?? ''}`;
      if (o.twistSeen !== key) {
        o.twistSeen = key;
        ui.twistOpen = true;
        vibrate(700);
      }
    }
    if (g.phase !== 'scene') ui.twistOpen = false;
  }
  if (g.mode === 'tone' && pg && pg.mode === 'tone' && g.current && g.current.toneIndex !== (pg.current?.toneIndex ?? 0) && g.phase === 'scene') vibrate(60);
  if (phaseChanged && g.mode === 'team' && g.phase === 'voteGate' && g.current?.endedBy === 'time') vibrate([200, 100, 200]);
  if (phaseChanged && g.mode === 'quick' && g.phase === 'voteGate') vibrate([200, 100, 200]);
  void keepAwake(g.phase !== 'final');
  render();
}

/** Online eylem: kendi adına ya da (odayı kuransa) bağlantısı kopan oyuncu adına. */
function autoAs(a            )                     {
  const r = ui.online?.room;
  const g = ui.game;
  if (!r || !g || g.mode !== 'team') return undefined;
  const me = r.you.pid;
  const actor = g.current?.actorId;
  if (['spin', 'veto', 'kyoVeto', 'roleChange', 'roleConfirm', 'setImitation', 'secretDone'].includes(a.type) && actor && actor !== me) return actor;
  if (a.type === 'starterSpin' && a.playerId !== me) return a.playerId;
  if (a.type === 'pickRole' || a.type === 'rivalsToWheel') return rolAdina(ui, g);
  if (a.type === 'confirm' && ui.online?.proxyAs) return ui.online.proxyAs;
  return undefined;
}

/** Tek Cümle: sırası gelen oyuncu bağlı değilse (ve bu telefon odayı kuransa) onun adına. */
function toneAs(a            )                     {
  const r = ui.online?.room;
  const g = ui.game;
  if (!r || !g || g.mode !== 'tone') return undefined;
  const actor = g.current?.actorId;
  if (['begin', 'nextTurn', 'endGame'].includes(a.type)) return undefined;
  return actor && actor !== r.you.pid ? actor : undefined;
}

function sendAct(a                                       , as         )       {
  const r = ui.online?.room;
  if (!r) return;
  const g = r.game ?? r.tone;
  if (!g) return;
  send({ t: 'act', at: gameKey(g), a, as });
}

// ---------- kayıt ----------

function store(key        , value         )       {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* gizli sekme vb. */
  }
}
function load   (key        )           {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw)     ) : null;
  } catch {
    return null;
  }
}
/** Kayıtlı oyun. Eski kayıtlarda (scoring/writing alanı yok) ayarlar bugünkü şekle getirilir. */
function savedGame()                                                                                                             {
  const g = load                                                                                                     (KEY_GAME);
  if (!g || g.version !== 1 || g.phase === 'final') return null;
  if (g.mode === 'emoji') return normalizeEmojiGame(g);
  if (g.mode === 'acil') return normalizeAcilGame(g);
  if (g.mode === 'meslek') return normalizeMeslekGame(g);
  if (g.mode === 'mimik') return normalizeMimikGame(g);
  if (g.mode === 'tiyatro') return normalizeTiyatroGame(g);
  if (g.mode === 'akim') return normalizeAkimGame(g);
  if (g.mode === 'meme') {
    // Motor ayarları yeniden kurar; "Skorlar" alanı (arayüz ayarı) korunur.
    const m0 = normalizeMemeGame(g);
    const m = m0 && memeApplyRemoved(m0, removedList);
    return m && g.settings?.scores === 'hidden' ? { ...m, settings: { ...m.settings, scores: 'hidden' } } : m;
  }
  if (g.mode === 'team') return normalizeTeamGame(g);
  // Bilinmeyen mod (başka sürümden kayıt): çökmesin, kayıt yok sayılır.
  return g.mode === 'quick' || g.mode === 'tone' ? g : null;
}
const emptyCrit = ()                    => [null, null, null, null, null];
const draft = load                                                                                                                                                                                                                                                             (KEY_DRAFT);
/** Taslak oy sürümü: 2 = varsayılan tek tek gizli oy (ekip 30 Kasım). Eski taslaktaki "Hızlı oy" seçimi gizli oya döner. */
const DRAFT_VOTE_V = 2;
if (draft) {
  if (draft.team) ui.team = draft.team;
  if (Array.isArray(draft.solo) && draft.solo.length >= 2) ui.solo = draft.solo.map((n) => String(n ?? '')).slice(0, SOLO_MAX);
  if (draft.quick) ui.quick = draft.quick;
  const d = draft.tone;
  if (d && Array.isArray(d.names) && d.names.length >= 2 && d.settings && typeof d.settings === 'object') {
    ui.tone = { names: d.names.map((n) => String(n ?? '')).slice(0, TONE_MAX_PLAYERS), settings: { ...defaultToneSetup().settings, ...d.settings } };
    if (draft.voteV !== DRAFT_VOTE_V) ui.tone.settings.secretVote = true;
  }
}
{
  const m = draft?.meme;
  if (m && Array.isArray(m.names) && m.names.length >= 2 && m.settings && typeof m.settings === 'object') {
    const st = { ...defaultMemeSetup().settings, ...m.settings };
    // Eski taslak (secretVote alanı yok): "Hazır" o zamanın varsayılanıydı; yeni varsayılan "Beni şaşırt".
    if (m.settings.secretVote === undefined && st.source === 'cards') st.source = 'surprise';
    if (draft?.voteV !== DRAFT_VOTE_V) st.secretVote = true;
    if (st.imitation !== undefined && !MEME_IMITATIONS.includes(st.imitation)) delete st.imitation;
    ui.meme = { names: m.names.map((n) => String(n ?? '')).slice(0, MEME_MAX_PLAYERS), settings: st };
  }
}
{
  // Eski taslakta `emoji` yok: varsayılan kalır.
  const e = cleanEmojiSetup(draft?.emoji);
  if (e) ui.emoji = e;
  // Eski taslakta `acil` yok: varsayılan kalır.
  const ac = cleanAcilSetup(draft?.acil);
  if (ac) ui.acil = ac;
  // Eski taslakta `meslek` yok: varsayılan kalır.
  const ms = cleanMeslekSetup(draft?.meslek);
  if (ms) ui.meslek = ms;
  ui.cark = readCark(); // Kendi çarkım seçimi taslaktan ayrı, kendi anahtarında durur
  const mm = cleanMimikSetup(draft?.mimik);
  if (mm) ui.mimik = mm;
  // Eski taslakta `tiyatro` yok: varsayılan kalır.
  const ty = cleanTiyatroSetup(draft?.tiyatro);
  if (ty) ui.tiyatro = ty;
  // Eski taslakta `akim` yok: varsayılan kalır; bilinmeyen akım Karışık'a düşer.
  const ak = cleanAkimSetup(draft?.akim);
  if (ak) ui.akim = ak;
  // Ses Doğruluğu: oyuncu adları ve ayarlar öteki modlar gibi taslakta durur (kayıt/ses taslağa girmez).
  const sk = temizSesKurulum(draft?.ses);
  if (sk) ui.sesKur = sk;
}
const saveDraft = ()       => store(KEY_DRAFT, { team: ui.team, quick: ui.quick, solo: ui.solo, tone: ui.tone, meme: ui.meme, emoji: ui.emoji, acil: ui.acil, meslek: ui.meslek, mimik: ui.mimik, tiyatro: ui.tiyatro, akim: ui.akim, ses: ui.sesKur, voteV: DRAFT_VOTE_V });

// Titreşim, ekran uyanıklığı ve Android geri tuşu: platform.ts

// ---------- çizim ----------

/** Ekran gezinme yığını: geri gidişte geçiş animasyonu ters yönde oynar (geri.ts gecisYonu). */
const gecisYigini           = [];

/** "Kurallar" bağlantısıyla elle açılan kural ekranı; yalnız açıldığı görünümde geçerlidir. */
let kuralAcik                                         = null;

/** Şu an çizilecek kural ekranı: elle açılan ya da modun ilk açılışı (localStorage'da görülmemiş). Online odada ve oyunda yok. */
function kuralEkrani()                                         {
  if (ui.view === 'game' || ui.online) return null;
  if (kuralAcik && kuralAcik.view === ui.view) return { mod: kuralAcik.mod, ilk: false };
  const mod = kuralGerekli(guvenliDepo(), ui.view, false);
  return mod ? { mod, ilk: true } : null;
}

function render()       {
  meslekDetach(); // teleprompter animasyonu her çizimde iptal; çizimden sonra gerekiyorsa yeniden bağlanır
  // Deneme ekranı yalnız anahtar açıkken ve online değilken var; değilse menüye dön.
  if ((ui.view === 'ses' || ui.view === 'sesSetup') && ui.online) {
    sesBirak();
    ui.view = 'menu';
  }
  // Doğrulama uyarısı sayfa içinde değil, altta sabit bildirim olarak (uyari.ts); tek seferliktir.
  const uyariMetni = ui.error;
  ui.error = null;
  const now = ui.online ? serverNow() : Date.now();
  let html = '';
  if (ui.view === 'game' && ui.game) {
    syncKyoForm();
    const g = ui.game;
    html = g.mode === 'team' ? teamGameView(ui, g, now) : g.mode === 'tone' ? toneGameView(ui, g, now) : g.mode === 'meme' ? memeGameView(ui, g) : g.mode === 'emoji' ? emojiGameView(ui, g, now) : g.mode === 'acil' ? acilGameView(ui, g, now) : g.mode === 'meslek' ? meslekGameView(ui, g) : g.mode === 'mimik' ? mimikGameView(ui, g) : g.mode === 'tiyatro' ? tiyatroGameView(ui, g) : g.mode === 'akim' ? akimGameView(ui, g, now) : quickGameView(ui, g, now) + quickSheets(ui);
    html = yardimaKilavuzEkle(html, g, !!ui.online);
    if (g.mode === 'emoji' && g.phase === 'turnIntro' && eCountAt) html += emojiCountdown(Math.max(1, 3 - Math.floor((Date.now() - eCountAt) / 1000)), (Date.now() - eCountAt) % 1000 < 250);
    if (g.mode === 'meslek' && msCountPhase(g) && msCountAt) html += meslekCountdown(Math.max(1, 3 - Math.floor((Date.now() - msCountAt) / 1000)), (Date.now() - msCountAt) % 1000 < 250, meslekDoga(g.settings));
    if (g.mode === 'mimik' && g.phase === 'card' && msCountAt) html += mimikCountdown(Math.max(1, 3 - Math.floor((Date.now() - msCountAt) / 1000)), (Date.now() - msCountAt) % 1000 < 250);
    if (g.mode === 'quick' && g.phase === 'prep' && qCountAt) html += countdownOverlay(Math.max(1, 3 - Math.floor((Date.now() - qCountAt) / 1000)), (Date.now() - qCountAt) % 1000 < 250);
  } else {
    const views                                              = {
      menu: () => menuView(ui, !!savedGame(), BUILD, deneme),
      format: formatView,
      teamPlayers: () => teamPlayersView(ui),
      soloPlayers: () => soloPlayersView(ui),
      teamRoles: () => teamRolesView(ui),
      teamSettings: () => teamSettingsView(ui),
      quickSetup: () => quickSetupView(ui),
      toneSetup: () => toneSetupView(ui),
      memeSetup: () => memeSetupView(ui),
      emojiSetup: () => emojiSetupView(ui),
      acilSetup: () => acilSetupView(ui),
      meslekSetup: () => meslekSetupView(ui),
      carkEdit: () => carkEditView(ui),
      mimikSetup: () => mimikSetupView(ui),
      tiyatroSetup: () => tiyatroSetupView(ui),
      akimSetup: () => akimSetupView(ui),
      surprizSetup: () => surprizSetupView(ui),
      rules: () => rulesView(),
      onlineHome: () => onlineHomeView(ui, net ? null : savedSeat(), !!serverUrl()),
      ses: () => sesView(sesDurum, kayitDestekli()),
      sesSetup: () => sesSetupView(ui),
      lobby: () => (ui.online?.room ? lobbyView(ui, roomLink(ui.online.room.code)) : onlineHomeView(ui, null, !!serverUrl())),
    };
    // 'legal' (Telif ve kaldırma talebi) View birliğinde değil (state.ts bu işin dosyası değil); şimdilik burada ayrı çizilir.
    const kural = kuralEkrani();
    html = kural
      ? kuralView(kural.mod, kural.ilk, !!ui.fold.kilavuz)
      : kuralBaglantisiEkle((ui.view          ) === 'legal' ? legalView() : views[(ui.view === 'game' ? 'menu' : ui.view)                         ](), ui.online ? '' : ui.view);
  }
  if (kilavuz?.online && !ui.online?.room) kilavuz = null; // odadan çıkıldı
  if (kilavuz) html += kilavuzKatmani(kilavuz.mod, kilavuz.online, !!ui.fold.kilavuz, netBanner(ui));
  if (ui.online) {
    html += yerIstegi(ui) + leaveSheet(ui);
    if (ui.online.error && ui.view !== 'onlineHome') html += `<div class="toast" role="status">${ui.online.error.replace(/[<&]/g, '')}</div>`;
  }
  const scrollY = window.scrollY;
  const sameScreen = root.dataset.key === screenKey();
  const gecisYon = gecisYonu(gecisYigini, screenKey()); // yığını tek yerde ve her çizimde bir kez günceller
  const wasSecret = !!root.querySelector('.kind-secret');
  const kilavuzYeri = kilavuzKaydirma(root);
  root.innerHTML = html;
  root.dataset.key = screenKey();
  // Ekran geçişi (s.38): yeni ekran 200 ms yatay kayar; gizli ekrana girişte ve çıkışta anında (kimse göz ucuyla görmesin).
  root.dataset.dir = gecisYon === 'geri' ? 'geri' : 'ileri';
  root.classList.toggle('enter', !sameScreen && !wasSecret && !root.querySelector('.kind-secret'));
  kilavuzKaydirma(root, kilavuzYeri);
  if (sameScreen) window.scrollTo(0, scrollY);
  else window.scrollTo(0, 0);
  if (uyariMetni) {
    uyariGoster(uyariMetni, root);
    bosAdaOdaklan(root);
  }
  // çark animasyonu
  const w = root.querySelector            ('[data-wheel]');
  if (w && w.dataset.from !== w.dataset.to) {
    requestAnimationFrame(() => requestAnimationFrame(() => (w.style.transform = `rotate(${w.dataset.to}deg)`)));
  }
  meslekBagla();
  tick();
  if (ui.view === 'ses') sesSonrasi();
}

                       
             
              
 
/** Kılavuz katmanının kaydırma yeri: gelen oda durumu ekranı yeniden çizince okuyan başa dönmesin. Başka kılavuzda ya da Resimli/Ayrıntı değişince baştan. */
function kilavuzKaydirma(kok             , geri                     = null)                     {
  const k = kok.querySelector             ('.kilavuz-kat');
  if (!k) return null;
  const ad = `${k.getAttribute('aria-label')}:${k.querySelector('.kl-ayrinti')?.getAttribute('aria-expanded')}`;
  if (geri?.ad === ad) k.scrollTop = geri.top;
  return { ad, top: k.scrollTop };
}

function screenKey()         {
  const g = ui.game;
  const px = ui.online?.proxyAs ? `:${ui.online.proxyAs}:${ui.online.proxyOpen}` : '';
  if (ui.view !== 'game' || !g) return kuralEkrani() ? `kural:${ui.view}` : ui.view;
  if (g.mode === 'team') return `team:${g.phase}:${g.turnIndex}${px}`;
  if (g.mode === 'tone') return `tone:${g.phase}:${g.turnIndex}:${g.current?.toneIndex ?? 0}${px}`;
  if (g.mode === 'meme') return `meme:${g.phase}:${g.turnIndex}:${g.turns.length}:${g.current?.item.id ?? ''}`;
  if (g.mode === 'emoji') return `emoji:${g.phase}:${g.turnIndex}`;
  if (g.mode === 'acil') return `acil:${g.phase}:${g.turnIndex}`;
  if (g.mode === 'meslek') return `meslek:${g.phase}:${g.turnIndex}`;
  if (g.mode === 'mimik') return `mimik:${g.phase}:${g.turnIndex}`;
  if (g.mode === 'akim') return `akim:${g.phase}:${g.turnIndex}${g.current?.akim === 'sahtekar' ? `:${g.current.step}` : ''}`;
  if (g.mode === 'tiyatro') return `tiyatro:${g.phase}:${g.sceneIndex}:${g.quatrain}:${g.voteStep}`;
  return `quick:${g.phase}:${g.scenarios.length}${px}`;
}

/** Yeni turda KYO yazma formu boşalır; aynı turda (Veto sonrası) yazılanlar kalır. */
function syncKyoForm()       {
  const g = ui.game;
  if (g?.mode !== 'team' || g.phase !== 'kyoWrite') return;
  if (ui.kyo.key !== String(g.turns.length)) ui.kyo = emptyKyo(String(g.turns.length));
  // Geri sayım her yazma evresinde (ilk yazım / yeniden yazım) baştan; yazılanlar kalır.
  const stamp = `${g.turns.length}:${g.current?.rewrite ? 'r' : 'w'}`;
  if (ui.kyo.stamp !== stamp) {
    ui.kyo.stamp = stamp;
    ui.kyo.startedAt = Date.now();
  }
}

// ---------- oyun eylemleri ----------

function afterChange(prev                                                                                                            , next                                                                                                     )       {
  const now = Date.now();
  if (next.mode === 'tone') {
    // Ton sayacı ve düzenleme kutusu her değişimde baştan.
    ui.toneLost = 0;
    ui.toneLast = now;
    ui.toneEdit = null;
    ui.toneEditMode = false;
  }
  if (!prev || prev.phase !== next.phase) {
    ui.qscores = [];
    if (next.phase === 'prep') ui.prepAt = now;
    if (next.phase === 'scene') {
      ui.warned = false;
      ui.twistOpen = false;
    }
    if (next.phase === 'voteInput') {
      ui.score = null;
      ui.guess = null;
      ui.crit = emptyCrit();
    }
    if (next.phase === 'voteGate' || next.phase === 'confirmGate' || next.phase === 'secretGate') vibrate(40);
  }
  store(KEY_GAME, next.phase === 'final' ? null : next);
}

function team(a            )       {
  if (!ui.game || ui.game.mode !== 'team') return;
  if (ui.online) return sendAct(a, autoAs(a));
  const prev = ui.game;
  let next = teamReduce(prev, a);
  if (next === prev) return;
  // Tek telefon, "Gizli, sonda göster": tur sonu ekranı yok, doğrudan sıradaki tur (bilgi şeritte).
  // "Turlar arasında göster"de (varsayılan) tek tur sonucu ekranı açılır. Çift dokunuş yeni ekrandaki düğmeye basmasın.
  if (skipsResult(next)) {
    next = teamReduce(next, { type: 'nextTurn' });
    swallowClicksUntil = Date.now() + 350;
  }
  ui.game = next;
  afterChange(prev, next);
  render();
}

function tone(a            )       {
  if (!ui.game || ui.game.mode !== 'tone') return;
  if (ui.online) return sendAct(a, toneAs(a));
  const prev = ui.game;
  // Tek telefonda sıra ekranı = compose: yeni tur başlayınca cümle ve tonlar kendiliğinden gelir.
  const next = toneAutoBegin(toneSkip(toneReduce(prev, a)));
  if (next === prev) return;
  ui.game = next;
  afterChange(prev, next);
  render();
}

function meme(a            )       {
  if (!ui.game || ui.game.mode !== 'meme') return;
  const prev = ui.game;
  const next = memeAutoBegin(memeSkip(memeReduce(prev, a))); // puanlama bitince sonuç ekranı atlanır; "Beni şaşırt": kart sıra başında kendiliğinden gelir
  if (next === prev) return;
  ui.game = next;
  afterChange(prev, next);
  render();
}

function emoji(a             )       {
  if (!ui.game || ui.game.mode !== 'emoji') return;
  const prev = ui.game;
  let next = emojiReduce(prev, a);
  if (next === prev) return;
  // Tur bitti (süre doldu ya da son işaret): hâlâ ✓/✗ basmakta olan parmak yeni ekrandaki düğmeye basmasın.
  if (prev.phase === 'play' && next.phase !== 'play') {
    swallowClicksUntil = Date.now() + 700;
    vibrate([200, 100, 200]);
  }
  next = emojiSkip(next); // "Gizli, sonda göster": sonuç ekranı atlanır
  ui.game = next;
  afterChange(prev, next);
  render();
}

function acil(a            )       {
  if (!ui.game || ui.game.mode !== 'acil') return;
  const prev = ui.game;
  let next = acilReduce(prev, a);
  if (next === prev) return;
  // Tur bitti (Bitti ya da süre doldu): basılı parmak yeni ekrandaki düğmeye basmasın.
  if (prev.phase === 'play' && next.phase !== 'play') {
    swallowClicksUntil = Date.now() + 700;
    vibrate([200, 100, 200]);
  }
  next = acilSkip(next); // "Gizli, sonda göster": sonuç ekranı atlanır
  ui.game = next;
  afterChange(prev, next);
  render();
}

/** Kendi çarkım seçimi değişti: telefona yaz, uyarıyı güncelle, çiz. */
function carkDegis(c                , hata = '')       {
  ui.cark = c;
  ui.carkHata = hata;
  writeCark(c);
  render();
}

/** Teleprompter: oyun `play` evresindeyse çizilen ekrana bağlanır (menü açıkken duraklı). Bitince 1 sn sonra puana geçer. */
function meslekBagla()       {
  const g = ui.game;
  if (ui.view !== 'game' || !g || (g.mode !== 'meslek' && g.mode !== 'mimik') || g.phase !== 'play' || !g.current) return;
  const mod = g.mode;
  const doga = g.mode === 'meslek' && meslekDoga(g.settings);
  // Doğaçlamada çark sonucu meslek (m..) ya da üslup (r..) olabilir; metin yalnız Metni oku ve Mimik'te var.
  const c = mod === 'meslek' ? (doga ? ({ metin: '' }                     ) : MESLEK_BY_ID[g.current.cardId]) : MIMIK_BY_ID[g.current.cardId];
  if (!c) return;
  const key = `${g.turnIndex}:${g.current.cardId}`;
  meslekAttach(root, {
    key,
    // Mimik de aynı süre hesabını kullanır (Meslek ile ortak); Meslek Doğaçlama'da metin yok, süre ayardaki saniyedir.
    totalMs: g.mode === 'meslek' && doga ? meslekSureSn(g.settings) * 1000 : meslekSureMs(c.metin, g.settings.hiz),
    held: !!ui.sheet,
    reduced: meslekHareketAzalt(),
    onEnd: () => {
      const cur = ui.game;
      if (cur?.mode === mod && cur.phase === 'play' && `${cur.turnIndex}:${cur.current?.cardId}` === key) { if (mod === 'meslek') meslek({ type: 'finish', by: 'end' }); else mimik({ type: 'finish', by: 'end' }); }
    },
  });
}

function mimik(a             )       {
  if (!ui.game || ui.game.mode !== 'mimik') return;
  const prev = ui.game;
  let next = mimikReduce(prev, a);
  if (next === prev) return;
  // Okuma bitti (Bitti ya da metin sonu): basılı parmak yeni ekrandaki düğmeye basmasın.
  if (prev.phase === 'play' && next.phase !== 'play') {
    swallowClicksUntil = Date.now() + 700;
    vibrate([200, 100, 200]);
  }
  next = mimikSkip(next); // "Gizli, sonda göster": sonuç ekranı atlanır
  ui.game = next;
  afterChange(prev, next);
  render();
}

function meslek(a              )       {
  if (!ui.game || ui.game.mode !== 'meslek') return;
  const prev = ui.game;
  let next = meslekReduce(prev, a);
  if (next === prev) return;
  // Okuma bitti (Bitti ya da metin sonu; Ters Üslup'ta çarktan "Puanla"): basılı parmak yeni ekrandaki düğmeye basmasın.
  if ((prev.phase === 'play' && next.phase !== 'play') || (prev.phase === 'wheel' && next.phase === 'vote')) {
    swallowClicksUntil = Date.now() + 700;
    vibrate([200, 100, 200]);
  }
  next = meslekSkip(next); // "Gizli, sonda göster": sonuç ekranı atlanır
  ui.game = next;
  afterChange(prev, next);
  render();
}

/** Sosyal Medya Akımları: süre taşıyan evreler (5 sn, 3-2-1, ritim) arayüzde işler (akAt = başladığı an, 0 = yok) ve kayda girmez. */
let akAt = 0;
/** Duraklatılmış 5 sn / 3-2-1 sayımının kalan ms'si (-1 = duraklı değil). Menü, kamera ya da arka plan: sayım durur, kapanınca kalandan sürer. */
let akKalan = -1;
function akimIptal()       {
  ritimDurdur();
  akAt = 0;
  akKalan = -1;
}
/**
 * Menü, kamera ve arka plan geçişi. 5 sn ve 3-2-1 sayımı durur (duraklatma menüsü açılır, kapanınca kalandan sürer: oyunuSurdur);
 * Ritme Uy iptal olur, kartın başına döner; açık gizli kelime kapanır. Duraklatma menüsü açtıysa true.
 */
function akimDuraklat()          {
  const g = ui.game;
  if (g?.mode !== 'akim' || akKalan >= 0) return false;
  if (akAt && (g.phase === 'count' || (g.phase === 'timer' && g.current?.akim === 'bes'))) {
    akKalan = Math.max(0, (g.phase === 'count' ? AKIM_SAYIM_MS : AKIM_BES_MS) - (Date.now() - akAt));
    akAt = 0;
    ui.sheet = 'pause';
    render();
    return true;
  }
  akimDurdur();
  return false;
}
/** Süre taşıyan evre iptal (kamera, duraklatma, arka plan, menüye dönüş): kartın başına döner; gizli kelime kapanır. */
function akimDurdur()       {
  akimIptal();
  const g = ui.game;
  if (g?.mode !== 'akim') return;
  if (g.phase === 'timer' || g.phase === 'count') akim({ type: 'reset' });
  else if (g.phase === 'secretView') akim({ type: 'conceal' });
}
function akim(a            )       {
  if (!ui.game || ui.game.mode !== 'akim') return;
  const prev = ui.game;
  const next = akimReduce(prev, a);
  if (next === prev) return;
  if (next.phase === 'timer' || next.phase === 'count') {
    akAt = Date.now();
    if (next.phase === 'timer' && next.current?.akim === 'ritim') ritimBaslat(root, () => akim({ type: 'timeUp' }));
  } else akimIptal();
  ui.game = next;
  afterChange(prev, next);
  render();
}

function tiyatro(a               )       {
  if (!ui.game || ui.game.mode !== 'tiyatro') return;
  const prev = ui.game;
  let next = tiyatroReduce(prev, a);
  if (next === prev) return;
  // Puanlama bir sonraki oyuncuya geçti: seçimler sıfırlanır (evre aynı kalır, afterChange görmez).
  if (prev.phase === 'vote' && next.phase === 'vote' && prev.voteStep !== next.voteStep) ui.qscores = [];
  next = tiyatroSkip(next); // "Gizli, sonda göster": sahne sonucu ekranı atlanır
  ui.game = next;
  afterChange(prev, next);
  render();
}

function quick(a             )       {
  if (!ui.game || ui.game.mode !== 'quick') return;
  if (ui.online) return sendAct(a);
  const prev = ui.game;
  let next = quickReduce(prev, a);
  if (next === prev) return;
  // "Gizli, sonda göster": "Oylar alındı" ara ekranı yok; sıradaki senaryo kartı şeritle açılır.
  if (skipsResult(next)) {
    next = quickReduce(next, { type: 'next' });
    swallowClicksUntil = Date.now() + 350;
  }
  if (next.phase !== 'prep') qCountAt = 0;
  ui.game = next;
  afterChange(prev, next);
  render();
}

function animateSpin(n        )       {
  ui.wheelFrom = ui.wheelTo;
  ui.wheelTo = wheelAngleFor(n, ui.wheelFrom);
  ui.spinUntil = Date.now() + SPIN_MS;
  vibrate(30);
  setTimeout(() => {
    ui.wheelFrom = ui.wheelTo;
    vibrate([20, 40, 20]);
    render();
  }, SPIN_MS + 50);
}

function startGame(g                                                                                                     )       {
  akimIptal();
  meslekReset();
  msCountAt = 0;
  ui.msWheel = '';
  ui.game = g;
  ui.view = 'game';
  ui.sheet = null;
  ui.error = null;
  ui.crit = emptyCrit();
  ui.kyo = emptyKyo();
  ui.toneEdit = null;
  ui.toneEditMode = false;
  ui.toneLost = 0;
  ui.toneLast = Date.now();
  ui.qscores = [];
  ui.memeSeen = '';
  ui.memePickQ = '';
  ui.memePickLang = 'all';
  ui.memePickMore = 1;
  ui.goldenPick = {};
  ui.wheelFrom = ui.wheelTo = 0;
  store(KEY_GAME, g);
  void keepAwake(true);
  render();
}

function cleanToneSetup()            {
  return { names: ui.tone.names.map((n) => n.trim()).filter(Boolean), settings: { ...ui.tone.settings } };
}

function cleanTeamSetup()             {
  // Tek Tek: her oyuncu tek kişilik takım (motor aynı; Okuyucu/oy kuralı settings.format'tan).
  if (ui.team.settings.format === 'solo') {
    const names = ui.solo.map((n) => n.trim()).filter(Boolean);
    return { ...ui.team, teams: names.map((n) => ({ name: n, players: [n] })) };
  }
  return { ...ui.team, teams: ui.team.teams.map((t) => ({ name: t.name, players: t.players.map((p) => p.trim()).filter(Boolean) })) };
}

// ---------- tıklamalar ----------

                         

// Gizli Deneme anahtarı (Bilgi sayfasında sürüm satırına 5 dokunuş ya da ?deneme=1).
let deneme = (() => {
  try {
    return denemeAcik(localStorage);
  } catch {
    return false;
  }
})();
let surumDokunus             = { n: 0, at: 0 };
function bildirim(msg        )       {
  document.querySelector('.toast.ephemeral')?.remove();
  const el = document.createElement('div');
  el.className = 'toast ephemeral';
  el.setAttribute('role', 'status');
  el.textContent = msg;
  document.body.append(el);
  window.setTimeout(() => el.remove(), 3000);
}

/** Kamera katmanı kapanınca ekran uyanık tutma, açılmadan önceki duruma döner (oyun ve Deneme ekranı). */
const kameraKapaninca = ()       => {
  void keepAwake(ui.view === 'game' || ui.view === 'lobby');
  // Yalnız kamera duraklattıysa (kamera açılırken oyunuDurakla true döndü) oyun kendiliğinden devam eder; kullanıcı zaten duraklatmışsa duraklı kalır.
  if (kameraDuraklatti && !ui.online && document.visibilityState === 'visible' && ui.sheet === 'pause') oyunuSurdur();
  kameraDuraklatti = false;
};
let kameraDuraklatti = false;

const sesH = sesHandlers({
  kamera: (o) => kameraAc({ ...o, kapaninca: kameraKapaninca }),
  render: () => render(),
  menu: () => {
    ui.view = 'menu';
    render();
  },
});

const handlers                                    = {
  ...sesH,
  /** Performans ekranındaki kamera düğmesi: katman oyun evresini değiştirmez; çevrimdışı oyun önce durdurulur (süre sayaçları akmasın). */
  kameraAc: (d) => {
    if (kameraAcikMi()) return;
    const gorev = root.querySelector('.kam-ac .kam-gorev')?.textContent ?? ''; // oyunuDurakla ekranı yeniden çizebilir (Akımlar: sayım iptal, kart başına döner)
    kameraDuraklatti = !ui.online && oyunuDurakla();
    kameraAc({ gorev, kapaninca: kameraKapaninca });
  },
  pickSes: () => handlers.go({ v: 'sesSetup' }),
  addSesName: () => {
    if (ui.sesKur.names.length >= SES_MAX_OYUNCU) return;
    ui.sesKur.names.push('');
    saveDraft();
    render();
    const ins = root.querySelectorAll                  ('input[data-in="sesname"]');
    ins[ins.length - 1]?.focus();
  },
  delSesName: (d) => {
    if (ui.sesKur.names.length <= 2) return;
    ui.sesKur.names.splice(Number(d.i), 1);
    saveDraft();
    render();
  },
  sset: (d) => {
    const s = ui.sesKur;
    if (d.k === 'rounds') s.rounds = Number(d.v);
    else if (d.k === 'scores') s.scores = d.v === 'hidden' ? 'hidden' : 'open';
    else if (d.k === 'puanlama') s.puanlama = d.v === 'meydan' ? 'meydan' : 'standart';
    saveDraft();
    render();
  },
  startSes: () => {
    if (ui.online) return;
    const err = sesKurulumHata(ui.sesKur, SES_KARTLARI.length);
    if (err) {
      ui.error = err;
      return render();
    }
    ui.error = null;
    sesKurulumAyarla(ui.sesKur);
    ui.view = 'ses';
    sesH.sesOyunBasla ({});
  },
  sesAc: () => {
    if (ui.online) return;
    if (ui.sheet) ui.sheet = null;
    ui.view = 'ses';
    sesH.sesAc ({});
  },
  surumDokun: () => {
    const r = dokunSay(surumDokunus, Date.now());
    surumDokunus = r.s;
    if (!r.tetik) return;
    deneme = denemeDegistir(localStorage);
    bildirim(deneme ? 'Deneme modları açıldı' : 'Deneme modları kapandı');
    render();
  },
  go: (d) => {
    if (ui.sheet === 'info') ui.sheet = null;
    ui.view = d.v        ;
    ui.error = null;
    ui.carkHata = '';
    render();
  },
  /** Kural ekranı: "Anladım" modu görüldü yazar ve kurulum ekranına döner. */
  kuralTamam: () => {
    swallowClicksUntil = Date.now() + 350; // çift dokunuş kurulumun ana düğmesine basmasın
    const k = kuralEkrani();
    if (k) kuralGorulduYaz(guvenliDepo(), k.mod);
    kuralAcik = null;
    render();
  },
  /** Oyun listesindeki "?" ve lobideki düğme: data-id = KuralMod. Açılınca görüldü sayılır. */
  kilavuzAc: (d) => {
    if (!kuralModuMu(d.id)) return;
    const online = !!ui.online?.room;
    kilavuz = { mod: d.id, online, elle: true };
    ui.fold.kilavuz = false;
    kuralGorulduYaz(guvenliDepo(), d.id, online);
    render();
  },
  kilavuzKapat: () => {
    swallowClicksUntil = Date.now() + 350; // çift dokunuş alttaki düğmeye (lobide "Oyunu başlat") basmasın
    if (kilavuz) kuralGorulduYaz(guvenliDepo(), kilavuz.mod, kilavuz.online);
    kilavuz = null;
    if (ui.online?.room && !ui.online.room.game && !ui.online.room.tone) kilavuzGuncelle(ui.online.room); // okurken oyun değiştiyse yenisi
    render();
  },
  kuralAc: () => {
    ui.fold.kilavuz = false;
    const mod = kuralModuOf(ui.view);
    if (mod) kuralAcik = { mod, view: ui.view };
    render();
  },
  kuralKapat: () => {
    kuralAcik = null;
    render();
  },
  /** İlk açılışta geri: mod görüldü sayılmaz (bir sonraki girişte yine çıkar), biçim listesine dön. */
  kuralGeri: () => {
    kuralAcik = null;
    ui.view = 'format';
    render();
  },
  home: () => {
    if (ui.view === 'ses') sesBirak(); // geri tuşu ses ekranından çıkarsa mikrofon, kayıt ve çözülmüş sesler bırakılır
    ui.view = 'menu';
    render();
  },
  /** "Diğer ayarlar" açılırı: açık/kapalı durumu `ui.fold`'da tutulur. */
  toggleFold: (d) => {
    const k = String(d.k ?? '');
    if (!k) return;
    ui.fold[k] = !ui.fold[k];
    render();
  },
  toggleHelp: () => root.querySelector('.help')?.classList.toggle('open'),
  pickTeam: () => {
    ui.team.settings.format = 'team';
    saveDraft();
    handlers.go({ v: 'teamPlayers' });
  },
  /** Ana menü "Kendi Kartını Yaz": Takımlı + Kendin Yaz Oynat kurulumuna kısa yol (s.28). */
  pickKyo: () => {
    ui.team.settings.writing = 'kyo';
    handlers.pickTeam({});
  },
  pickSolo: () => {
    ui.team.settings.format = 'solo';
    saveDraft();
    handlers.go({ v: 'soloPlayers' });
  },
  addSoloName: () => {
    if (ui.solo.length >= SOLO_MAX) return;
    ui.solo.push('');
    saveDraft();
    render();
    const ins = root.querySelectorAll                  ('input[data-in="sname"]');
    ins[ins.length - 1]?.focus();
  },
  delSoloName: (d) => {
    if (ui.solo.length <= SOLO_MIN) return;
    ui.solo.splice(Number(d.i), 1);
    saveDraft();
    render();
  },
  soloNext: () => {
    const err = validateSetup(cleanTeamSetup());
    ui.error = err;
    if (!err) ui.view = 'teamRoles';
    render();
  },
  pickQuick: () => handlers.go({ v: 'quickSetup' }),
  pickTone: () => handlers.go({ v: 'toneSetup' }),
  addToneName: () => {
    if (ui.tone.names.length >= TONE_MAX_PLAYERS) return;
    ui.tone.names.push('');
    saveDraft();
    render();
    const ins = root.querySelectorAll                  ('input[data-in="tname"]');
    ins[ins.length - 1]?.focus();
  },
  delToneName: (d) => {
    if (ui.tone.names.length <= 2) return;
    ui.tone.names.splice(Number(d.i), 1);
    saveDraft();
    render();
  },
  tset: (d) => {
    const s = ui.tone.settings;
    if (d.k === 'toneCount') s.toneCount = Number(d.v) === 10 ? 10 : 5;
    else if (d.k === 'rounds') s.rounds = Number(d.v);
    else if (d.k === 'toneSecOn') s.toneSec = d.v === 'on' ? (s.toneSec ?? 15) : null;
    else if (d.k === 'toneSec') s.toneSec = Number(d.v);
    else if (d.k === 'vote') s.secretVote = d.v === 'secret';
    else if (d.k === 'scores') s.scores = d.v === 'hidden' ? 'hidden' : 'open';
    else if (d.k === 'change') s.change = d.v === 'one' || d.v === 'locked' ? d.v : 'free';
    saveDraft();
    render();
  },
  startTone: () => {
    const setup = cleanToneSetup();
    const err = validateTone(setup);
    ui.error = err;
    if (err) {
      ui.view = 'toneSetup';
      return render();
    }
    startGame(toneAutoBegin(createToneGame(setup, TONE_SENTENCES, TONES, newSeed())));
  },
  replayTone: () => handlers.startTone({}),
  pickMeme: () => {
    refreshRemoved();
    return handlers.go({ v: 'memeSetup' });
  },
  addMemeName: () => {
    if (ui.meme.names.length >= MEME_MAX_PLAYERS) return;
    ui.meme.names.push('');
    saveDraft();
    render();
    const ins = root.querySelectorAll                  ('input[data-in="mname"]');
    ins[ins.length - 1]?.focus();
  },
  delMemeName: (d) => {
    if (ui.meme.names.length <= 2) return;
    ui.meme.names.splice(Number(d.i), 1);
    saveDraft();
    render();
  },
  mset: (d) => {
    const s = ui.meme.settings;
    if (d.k === 'rounds') s.rounds = Number(d.v);
    else if (d.k === 'source') s.source = d.v === 'own' ? 'own' : d.v === 'mixed' ? 'mixed' : d.v === 'cards' ? 'cards' : 'surprise';
    else if (d.k === 'vote') s.secretVote = d.v === 'secret';
    else if (d.k === 'imit') s.imitation = d.v === 'dub' ? 'dub' : d.v === 'mix' ? 'mix' : 'voice';
    else if (d.k === 'scores') s.scores = d.v === 'hidden' ? 'hidden' : 'open';
    saveDraft();
    render();
  },
  startMeme: () => {
    const setup            = { names: ui.meme.names.map((n) => n.trim()).filter(Boolean), settings: { ...ui.meme.settings } };
    const err = validateMeme(setup);
    ui.error = err;
    if (err) {
      ui.view = 'memeSetup';
      return render();
    }
    ui.memeLink = '';
    ui.memeTarif = '';
    startGame(memeAutoBegin(createMemeGame(setup, MEME_CARDS, newSeed(), removedList)));
  },
  replayMeme: () => handlers.startMeme({}),
  pickEmoji: () => handlers.go({ v: 'emojiSetup' }),
  addEmojiName: () => {
    if (ui.emoji.names.length >= EMOJI_MAX_PLAYERS) return;
    ui.emoji.names.push('');
    saveDraft();
    render();
    const ins = root.querySelectorAll                  ('input[data-in="ename"]');
    ins[ins.length - 1]?.focus();
  },
  delEmojiName: (d) => {
    if (ui.emoji.names.length <= 2) return;
    ui.emoji.names.splice(Number(d.i), 1);
    saveDraft();
    render();
  },
  eset: (d) => {
    const s = ui.emoji.settings;
    if (d.k === 'dur') s.durationSec = d.v === '30' ? 30 : 60;
    else if (d.k === 'rounds') s.rounds = Number(d.v);
    else if (d.k === 'scores') s.scores = d.v === 'hidden' ? 'hidden' : 'open';
    saveDraft();
    render();
  },
  startEmoji: () => {
    const setup             = { names: ui.emoji.names.map((n) => n.trim()).filter(Boolean), settings: { ...ui.emoji.settings } };
    const err = validateEmoji(setup);
    ui.error = err;
    if (err) {
      ui.view = 'emojiSetup';
      return render();
    }
    eCountAt = 0;
    startGame(createEmojiGame(setup, newSeed()));
  },
  replayEmoji: () => handlers.startEmoji({}),
  /** Motor eylemi (süresiz): sonraki tur, oyunu bitir. Çevirme ve işaret ayrı işleyicilerde. */
  emoji: (d) => {
    const a = d.a          ;
    if (a === 'endGame') ui.sheet = null;
    ui.error = null;
    if (a === 'nextTurn') swallowClicksUntil = Date.now() + 350; // çift dokunuş sıradaki turun "Başla"sına basmasın
    if (a === 'nextTurn' || a === 'endGame') emoji({ type: a });
  },
  /** "Başla": 3-2-1 görsel sayım, sonra tur (Hızlı Rol ile aynı kalıp). */
  emojiStart: () => {
    if (eCountAt) return;
    eCountAt = Date.now();
    vibrate(30);
    render();
  },
  emojiMark: (d) => emoji({ type: 'mark', ok: d.ok === '1', now: Date.now() }),
  emojiFlip: (d) => emoji({ type: 'toggle', i: Number(d.i) }),
  pickAcil: () => handlers.go({ v: 'acilSetup' }),
  addAcilName: () => {
    if (ui.acil.names.length >= ACIL_MAX_PLAYERS) return;
    ui.acil.names.push('');
    saveDraft();
    render();
    const ins = root.querySelectorAll                  ('input[data-in="aname"]');
    ins[ins.length - 1]?.focus();
  },
  delAcilName: (d) => {
    if (ui.acil.names.length <= 2) return;
    ui.acil.names.splice(Number(d.i), 1);
    saveDraft();
    render();
  },
  aset: (d) => {
    const s = ui.acil.settings;
    if (d.k === 'kartlar') s.kartlar = d.v === 'ani' || d.v === 'ikilem' ? d.v : 'karisik';
    else if (d.k === 'rounds') s.rounds = Number(d.v);
    else if (d.k === 'scores') s.scores = d.v === 'hidden' ? 'hidden' : 'open';
    saveDraft();
    render();
  },
  startAcil: () => {
    const setup            = { names: ui.acil.names.map((n) => n.trim()).filter(Boolean), settings: { ...ui.acil.settings }, ...(ui.acil.surpriz ? { surpriz: ui.acil.surpriz } : {}) };
    const err = validateAcil(setup);
    ui.error = err;
    if (err) {
      ui.view = 'acilSetup';
      return render();
    }
    startGame(createAcilGame(setup, newSeed()));
    // Sürpriz oyuna taşındı; taslaktan silinir (Yeniden oyna aynı sürprizi tekrarlamaz).
    delete ui.acil.surpriz;
    saveDraft();
  },
  replayAcil: () => handlers.startAcil({}),
  pickMeslek: () => handlers.go({ v: 'meslekSetup' }),
  addMeslekName: () => {
    if (ui.meslek.names.length >= MESLEK_MAX_PLAYERS) return;
    ui.meslek.names.push('');
    saveDraft();
    render();
    const ins = root.querySelectorAll                  ('input[data-in="msname"]');
    ins[ins.length - 1]?.focus();
  },
  delMeslekName: (d) => {
    if (ui.meslek.names.length <= 2) return;
    ui.meslek.names.splice(Number(d.i), 1);
    saveDraft();
    render();
  },
  msset: (d) => {
    const s = ui.meslek.settings;
    if (d.k === 'hiz') s.hiz = d.v === 'yavas' || d.v === 'hizli' ? d.v : 'normal';
    else if (d.k === 'tur') {
      // Metni oku varsayılandır: alan kaydedilmez (eski kayıtla aynı biçim). Süre taslakta kalır.
      if (d.v === 'dogaclama' || d.v === 'ters') s.tur = d.v;
      else delete s.tur;
    } else if (d.k === 'sure') s.sure = MESLEK_SURELER.includes(Number(d.v)) ? Number(d.v) : 30;
    else if (d.k === 'cark') {
      // Hepsi varsayılandır: alan kaydedilmez. Seçim (taklidim.v1.cark) Hepsi'ye dönünce de korunur.
      if (d.v === 'kendi') s.cark = 'kendi';
      else delete s.cark;
    } else if (d.k === 'rounds') s.rounds = Number(d.v);
    else if (d.k === 'scores') s.scores = d.v === 'hidden' ? 'hidden' : 'open';
    saveDraft();
    render();
  },
  /** Kendi çarkım düzenleme ekranı: seçimi değiştirir, telefona yazar, yeniden çizer (kaydırma korunur). */
  carkTog: (d) => carkDegis(carkToggle(ui.cark, String(d.id))),
  carkBolum: (d) => carkDegis(carkBolum(ui.cark, d.g === 'uslup' ? 'uslup' : 'meslek', d.s === '1')),
  carkDefault: () => carkDegis(carkHepsiniSec(ui.cark)),
  carkSil: (d) => carkDegis(carkOzelSil(ui.cark, String(d.id))),
  carkEkle: () => {
    // Kutudaki canlı yazı esas alınır (klavye "Bitti"si input olayından önce gelebilir).
    const kutu = root.querySelector                  ('input[data-in="carkad"]');
    if (kutu) ui.carkAd = kutu.value;
    const r = carkEkleAdim(ui.cark, ui.carkAd);
    ui.carkAd = r.ad;
    carkDegis(r.c, r.hata);
    // Çizim kutuyu yeniden kurar: odak geri verilir ki art arda yazılabilsin (klavye açık kalır).
    const yeni = root.querySelector                  ('input[data-in="carkad"]');
    if (yeni) {
      yeni.focus();
      yeni.setSelectionRange(yeni.value.length, yeni.value.length);
    }
  },
  carkTamam: () => {
    if (carkSayi(ui.cark) < CARK_MIN) return;
    handlers.go({ v: 'meslekSetup' });
  },
  startMeslek: () => {
    const setup              = { names: ui.meslek.names.map((n) => n.trim()).filter(Boolean), settings: { ...ui.meslek.settings }, ...(meslekKendi(ui.meslek.settings) ? { kendi: carkKendi(ui.cark) } : {}) };
    const err = validateMeslek(setup);
    ui.error = err;
    if (err) {
      ui.view = 'meslekSetup';
      return render();
    }
    startGame(createMeslekGame(setup, newSeed()));
  },
  replayMeslek: () => handlers.startMeslek({}),
  /** Motor eylemi (süresiz): kartı aç, sonraki tur, oyunu bitir. Başla (sayım), dokunma ve Bitti ayrı işleyicilerde. */
  meslek: (d) => {
    const a = d.a          ;
    if (a === 'endGame') ui.sheet = null;
    ui.error = null;
    if (a === 'nextTurn' || a === 'openCard') swallowClicksUntil = Date.now() + 350; // çift dokunuş sıradaki düğmeye basmasın
    if (a === 'openCard' || a === 'nextTurn' || a === 'endGame') meslek({ type: a });
  },
  /** "Başla": 3-2-1 görsel sayım, sonra metin kayar (Emoji ile aynı kalıp). */
  meslekStart: () => {
    if (msCountAt) return;
    const g = ui.game;
    // Doğaçlama: Başla yalnız çark durduktan sonra (düğme o zaman çıkar; çift dokunuş ve eski olay sızmasın).
    if (g?.mode === 'meslek' && g.phase === 'wheel' && ui.msWheel !== `${g.turnIndex}:durdu`) return;
    msCountAt = Date.now();
    vibrate(30);
    render();
  },
  /** Doğaçlama çarkı: "Çarkı çevir". Sonuç evrede çekilmiştir; çark yalnız o dilime döner, durunca aynı ekranda görev ve "Başla" çıkar. */
  meslekSpin: () => {
    const g = ui.game;
    if (!g || g.mode !== 'meslek' || g.phase !== 'wheel' || !g.current) return;
    if (ui.msWheel.startsWith(`${g.turnIndex}:`) || Date.now() < ui.spinUntil) return; // zaten dönüyor ya da döndü
    const turn = g.turnIndex;
    ui.wheelFrom = ui.wheelTo;
    ui.wheelTo = wheelAngleFor((g.current.sonuc ?? 0) + 1, ui.wheelFrom);
    ui.spinUntil = Date.now() + SPIN_MS;
    ui.msWheel = `${turn}:doner`;
    vibrate(30);
    render();
    setTimeout(() => {
      const cur = ui.game;
      // Bu arada tur, oyun ya da ekran değiştiyse eski zamanlayıcı bir şey yapmaz.
      if (ui.view !== 'game' || !cur || cur.mode !== 'meslek' || cur.phase !== 'wheel' || cur.turnIndex !== turn || ui.msWheel !== `${turn}:doner`) {
        // Ana menüye çıkılmış (oyun kayıtlı kalır) ya da ekran değişmiş: "dönüyor" durumu takılı kalmasın, dönüşte çark yeniden çevrilebilsin.
        if (ui.msWheel === `${turn}:doner`) {
          ui.wheelFrom = ui.wheelTo;
          ui.msWheel = '';
        }
        return;
      }
      ui.wheelFrom = ui.wheelTo;
      ui.msWheel = `${turn}:durdu`;
      swallowClicksUntil = Date.now() + 350; // "Dönüyor…" düğmesi "Başla"ya dönüşüyor: geç dokunuş sayacı başlatmasın
      vibrate([20, 40, 20]);
      render();
    }, SPIN_MS + 50);
  },
  /** Ters Üslup: çark durduktan sonra "Puanla" (sayaç yok); yalnız çark sonucu görünürken. Geç dokunuş çark dönerken düğme olmadığı için buraya düşmez. */
  tersPuanla: () => {
    const g = ui.game;
    if (!g || g.mode !== 'meslek' || g.phase !== 'wheel' || !meslekTers(g.settings) || ui.msWheel !== `${g.turnIndex}:durdu`) return;
    meslek({ type: 'finish', by: 'early' });
  },
  /** Ekrana dokunma: metni durdur / sürdür (yeniden çizim yok). */
  meslekToggle: () => meslekToggle(root),
  /** "Bitti": metin bitmeden erken bitirme. */
  meslekBitti: () => meslek({ type: 'finish', by: 'early' }),
  pickMimik: () => handlers.go({ v: 'mimikSetup' }),
  addMimikName: () => {
    if (ui.mimik.names.length >= MIMIK_MAX_PLAYERS) return;
    ui.mimik.names.push('');
    saveDraft();
    render();
    const ins = root.querySelectorAll                  ('input[data-in="mmname"]');
    ins[ins.length - 1]?.focus();
  },
  delMimikName: (d) => {
    if (ui.mimik.names.length <= MIMIK_MIN_PLAYERS) return;
    ui.mimik.names.splice(Number(d.i), 1);
    saveDraft();
    render();
  },
  mmset: (d) => {
    const s = ui.mimik.settings;
    if (d.k === 'hiz') s.hiz = d.v === 'yavas' || d.v === 'hizli' ? d.v : 'normal';
    else if (d.k === 'rounds') s.rounds = Number(d.v);
    else if (d.k === 'scores') s.scores = d.v === 'hidden' ? 'hidden' : 'open';
    saveDraft();
    render();
  },
  startMimik: () => {
    const setup             = { names: ui.mimik.names.map((n) => n.trim()).filter(Boolean), settings: { ...ui.mimik.settings } };
    const err = validateMimik(setup);
    ui.error = err;
    if (err) {
      ui.view = 'mimikSetup';
      return render();
    }
    startGame(createMimikGame(setup, newSeed()));
  },
  replayMimik: () => handlers.startMimik({}),
  /** Motor eylemi (süresiz): kartı aç, telefonu sesçiye ver, sonraki tur, oyunu bitir. Başla (sayım), dokunma ve Bitti ayrı işleyicilerde. */
  mimik: (d) => {
    const a = d.a          ;
    if (a === 'endGame') ui.sheet = null;
    ui.error = null;
    if (a === 'nextTurn' || a === 'openCard' || a === 'toVoice') swallowClicksUntil = Date.now() + 350; // çift dokunuş sıradaki düğmeye basmasın
    if (a === 'openCard' || a === 'toVoice' || a === 'nextTurn' || a === 'endGame') mimik({ type: a });
  },
  /** "Başla": 3-2-1 görsel sayım, sonra metin kayar (Meslek ile aynı sayım). */
  mimikStart: () => handlers.meslekStart({}),
  /** "Bitti": metin bitmeden erken bitirme. */
  mimikBitti: () => mimik({ type: 'finish', by: 'early' }),
  pickAkim: () => handlers.go({ v: 'akimSetup' }),
  addAkimName: () => {
    if (ui.akim.names.length >= AKIM_MAX_PLAYERS) return;
    ui.akim.names.push('');
    saveDraft();
    render();
    const ins = root.querySelectorAll                  ('input[data-in="akname"]');
    ins[ins.length - 1]?.focus();
  },
  delAkimName: (d) => {
    if (ui.akim.names.length <= 2) return;
    ui.akim.names.splice(Number(d.i), 1);
    // Sahtekar en az 3 oyuncu ister: oyuncu azalınca seçim Karışık'a döner.
    if (ui.akim.names.filter((n) => n.trim()).length < AKIM_SAHTEKAR_MIN && ui.akim.settings.akim === 'sahtekar') ui.akim.settings.akim = 'karisik';
    saveDraft();
    render();
  },
  akset: (d) => {
    const s = ui.akim.settings;
    if (d.k === 'akim') {
      const oyuncu = ui.akim.names.filter((n) => n.trim()).length;
      if (d.v === 'sahtekar' && oyuncu < AKIM_SAHTEKAR_MIN) return;
      s.akim = AKIM_SECIMLER.includes(d.v         ) ? (d.v                 ) : 'karisik';
    } else if (d.k === 'rounds') s.rounds = Number(d.v);
    saveDraft();
    render();
  },
  startAkim: () => {
    const setup            = { names: ui.akim.names.map((n) => n.trim()).filter(Boolean), settings: { ...ui.akim.settings } };
    const err = validateAkim(setup);
    ui.error = err;
    if (err) {
      ui.view = 'akimSetup';
      return render();
    }
    startGame(createAkimGame(setup, newSeed()));
  },
  replayAkim: () => handlers.startAkim({}),
  /** Motor eylemi (akım ekranlarındaki bütün düğmeler). */
  akim: (d) => {
    const a = d.a          ;
    ui.error = null;
    if (a === 'endGame') ui.sheet = null;
    // Çift dokunuş sıradaki düğmeye basmasın; "Göster"den sonra daha uzun: aynı yerdeki "Gizle ve ver" kelime görülmeden basılmasın.
    swallowClicksUntil = Date.now() + (a === 'show' ? 600 : 350);
    if (a === 'start' || a === 'showDone' || a === 'hide' || a === 'hintsDone' || a === 'nextTurn' || a === 'endGame' || a === 'show') akim({ type: a });
    else if (a === 'answer') akim({ type: 'answer', ok: d.ok === '1' });
    else if (a === 'pick') akim({ type: 'pickPlayer', id: d.id ? d.id : null });
    else if (a === 'accuse') akim({ type: 'accuse', id: d.id ?? '' });
    else if (a === 'place') akim({ type: 'place', slot: Number(d.slot) });
  },
  pickTiyatro: () => handlers.go({ v: 'tiyatroSetup' }),
  addTiyatroName: () => {
    if (ui.tiyatro.names.length >= TIYATRO_MAX_PLAYERS) return;
    ui.tiyatro.names.push('');
    saveDraft();
    render();
    const ins = root.querySelectorAll                  ('input[data-in="tyname"]');
    ins[ins.length - 1]?.focus();
  },
  delTiyatroName: (d) => {
    if (ui.tiyatro.names.length <= 2) return;
    ui.tiyatro.names.splice(Number(d.i), 1);
    saveDraft();
    render();
  },
  tyset: (d) => {
    const s = ui.tiyatro.settings;
    if (d.k === 'scenes') {
      const oyuncu = ui.tiyatro.names.filter((n) => n.trim()).length;
      if (oyuncu >= TIYATRO_MIN_PLAYERS && Number(d.v) > tiyatroEligible(oyuncu).length) return;
      s.scenes = Number(d.v);
    }
    else if (d.k === 'scores') s.scores = d.v === 'hidden' ? 'hidden' : 'open';
    saveDraft();
    render();
  },
  startTiyatro: () => {
    const setup = tiyatroOyunKurulumu(ui.tiyatro); // seçim ui.tiyatro'da kalır: oyuncu eklenince geri gelir
    const err = validateTiyatro(setup);
    ui.error = err;
    if (err) {
      ui.view = 'tiyatroSetup';
      return render();
    }
    startGame(createTiyatroGame(setup, newSeed()));
    saveDraft();
  },
  replayTiyatro: () => handlers.startTiyatro({}),
  /** Motor eylemi: perde, dörtlük ileri/geri, sahneyi bitir, sonraki sahne, oyunu bitir. */
  tiyatro: (d) => {
    const a = d.a          ;
    if (a === 'endGame') ui.sheet = null;
    ui.error = null;
    if (a === 'curtain' || a === 'nextScene' || a === 'finishScene') swallowClicksUntil = Date.now() + 350; // çift dokunuş sıradaki düğmeye basmasın
    if (a === 'curtain' || a === 'nextQ' || a === 'prevQ' || a === 'finishScene' || a === 'nextScene' || a === 'endGame') tiyatro({ type: a });
  },
  /** Sürpriz Sahne: hazırlama formunu aç (kayıtlı sürpriz varsa onunla). */
  szOpen: () => {
    const sp = ui.acil.surpriz;
    ui.surprizForm = sp
      ? { sablon: sp.sablon, baslik: sp.baslik, ...formKart(sp.kart), aciklama: sp.aciklama, oyuncuIdx: sp.oyuncuIdx, tur: sp.tur }
      : defaultSurprizForm(ui.acil.settings.rounds);
    ui.error = null;
    ui.view = 'surprizSetup';
    render();
  },
  szset: (d) => {
    const f = ui.surprizForm;
    if (d.k === 'sablon') {
      const s = SURPRIZ_BY_ID[SURPRIZ_TURLER.includes(d.v         ) ? (d.v                              ) : 'serbest'];
      f.sablon = s.id;
      Object.assign(f, formKart(s.kart));
      f.baslik = s.baslik;
    } else if (d.k === 'oyuncu') f.oyuncuIdx = Number(d.v);
    else if (d.k === 'tur') f.tur = Number(d.v);
    render();
  },
  szCancel: () => {
    ui.error = null;
    ui.view = 'acilSetup';
    render();
  },
  szKaydet: () => {
    const f = ui.surprizForm;
    const names = ui.acil.names.map((n) => n.trim()).filter(Boolean);
    const sp = cleanSurprizKur({ sablon: f.sablon, baslik: f.baslik, kart: { sen: f.sen, karsinda: f.karsinda, durum: f.durum, amac: f.amac, ilkCumle: f.ilkCumle }, oyuncuIdx: f.oyuncuIdx, tur: f.tur, oyuncu: names[f.oyuncuIdx] ?? '', aciklama: f.aciklama.trim() ? f.aciklama : SURPRIZ_ACIKLAMA });
    const err = !sp ? 'Kartın yazısı ve oyuncu seçimi gerekli.' : validateSurpriz(sp, names, ui.acil.settings.rounds);
    if (err || !sp) {
      ui.error = err;
      return render();
    }
    ui.acil.surpriz = sp;
    ui.error = null;
    ui.view = 'acilSetup';
    saveDraft();
    render();
  },
  szKaldir: () => {
    delete ui.acil.surpriz;
    saveDraft();
    render();
  },
  /** Motor eylemi: kartı aç, başla, bitti, sonraki tur, oyunu bitir. */
  acil: (d) => {
    const a = d.a          ;
    if (a === 'endGame') ui.sheet = null;
    ui.error = null;
    if (a === 'nextTurn' || a === 'openCard' || a === 'start') swallowClicksUntil = Date.now() + 350; // çift dokunuş sıradaki düğmeye basmasın
    if (a === 'revealNext') swallowClicksUntil = Date.now() + 350;
    if (a === 'openCard' || a === 'nextTurn' || a === 'endGame' || a === 'revealNext') acil({ type: a });
    else if (a === 'start' || a === 'finish') acil({ type: a, now: Date.now() });
  },
  meme: (d) => {
    const a = d.a          ;
    if (a === 'cancelTurn' || a === 'endGame') ui.sheet = null;
    ui.error = null;
    meme({ type: a }              );
  },
  memePick: (d) => {
    ui.error = null;
    meme({ type: 'pick', id: String(d.id ?? '') });
  },
  /** Hazır kart listesi: dil süzgeci ve "Daha fazla" (arama kutusu DOM'u yeniden çizmeden `[data-picklist]`'i günceller). */
  memeLang: (d) => {
    ui.memePickLang = d.v === 'tr' || d.v === 'en' ? d.v : 'all';
    ui.memePickMore = 1;
    render();
  },
  memeMore: () => {
    ui.memePickMore += 1;
    render();
  },
  memePartner: (d) => {
    ui.error = null;
    meme({ type: 'setPartner', index: Number(d.i) });
  },
  memeReveal: () => {
    const g = ui.game;
    if (!g || g.mode !== 'meme') return;
    ui.memeSeen = String(g.turns.length);
    render();
  },
  /** Hızlı oy: satırdaki puanı seç (yalnız tek telefon). */
  qscore: (d) => {
    const i = Number(d.i);
    const v = Number(d.v);
    if (!Number.isInteger(i) || i < 0 || i > 20 || !(v >= 1 && v <= 10)) return;
    const q = ui.qscores.slice();
    while (q.length <= i) q.push(null);
    q[i] = v;
    ui.qscores = q;
    render();
  },
  /** Hızlı oy: hepsi dolunca tek seferde gönder. */
  submitVotes: () => {
    const g = ui.game;
    if (g && g.mode === 'acil' && g.phase === 'vote' && g.current) {
      const n = g.current.voterIds.length;
      const sc = ui.qscores.slice(0, n);
      if (sc.length !== n || sc.some((x) => x == null)) return;
      acil({ type: 'voteAll', scores: sc             });
      return;
    }
    if (g && g.mode === 'meslek' && g.phase === 'vote' && g.current) {
      const n = g.current.voterIds.length;
      const sc = ui.qscores.slice(0, n);
      if (sc.length !== n || sc.some((x) => x == null)) return;
      meslek({ type: 'voteAll', scores: sc             });
      return;
    }
    if (g && g.mode === 'mimik' && g.phase === 'vote' && g.current) {
      const n = g.current.voterIds.length;
      const sc = ui.qscores.slice(0, n);
      if (sc.length !== n || sc.some((x) => x == null)) return;
      mimik({ type: 'voteAll', scores: sc             });
      return;
    }
    if (g && g.mode === 'tiyatro' && g.phase === 'vote') {
      const n = tiyatroVotersOf(g);
      const sc = ui.qscores.slice(0, n);
      if (sc.length !== n || sc.some((x) => x == null)) return;
      tiyatro({ type: 'voteActor', scores: sc             });
      return;
    }
    if (!g || ui.online || (g.mode !== 'tone' && g.mode !== 'meme') || !g.current) return;
    const left = g.current.voterIds.length - g.voteCursor;
    const sc = ui.qscores.slice(0, left);
    if (sc.length !== left || sc.some((x) => x == null)) return;
    const next = g.mode === 'tone' ? toneAutoBegin(toneSkip(toneVoteAll(g, sc            ))) : memeAutoBegin(memeSkip(memeVoteAll(g, sc            )));
    if (next === g) return;
    ui.game = next;
    afterChange(g, next);
    render();
  },
  memeBeginLink: () => {
    const item = itemFromLink(ui.memeLink, ui.memeTarif.trim());
    if (!item) {
      ui.error = 'Bu bağlantı tanınmadı.';
      return render();
    }
    ui.error = null;
    ui.memeLink = '';
    ui.memeTarif = '';
    meme({ type: 'beginItem', item });
  },
  tone: (d) => {
    const a = d.a          ;
    if (a === 'composeDone') ui.toneEditMode = false;
    if (a === 'rerollTone') return tone({ type: 'rerollTone', index: Number(d.i) });
    if (a === 'cancelTurn' || a === 'endGame') ui.sheet = null;
    if (a === 'startScene' || a === 'nextTone') return tone({ type: a, now: Date.now() }              );
    tone({ type: a }              );
    if (ui.online) render();
  },
  toneCount: (d) => tone({ type: 'setToneCount', count: Number(d.v) === 10 ? 10 : 5 }),
  toneEditMode: () => {
    ui.toneEditMode = !ui.toneEditMode;
    render();
  },
  toneEdit: (d) => {
    const g = ui.game;
    if (!g || g.mode !== 'tone' || !g.current) return;
    if (d.k === 'sentence') {
      ui.toneEdit = { k: 'sentence' };
      ui.toneEditText = g.current.sentenceCustom ? g.current.sentence : '';
    } else {
      const i = Number(d.i);
      ui.toneEdit = { k: 'tone', i };
      ui.toneEditText = '';
    }
    render();
    const el = root.querySelector                  ('input[data-in="toneEdit"]');
    el?.focus();
  },
  toneEditOk: () => {
    const e = ui.toneEdit;
    const text = ui.toneEditText.trim();
    if (!e || !text) return;
    ui.toneEdit = null;
    if (e.k === 'sentence') tone({ type: 'setSentence', text: text.slice(0, TONE_SENTENCE_MAX) });
    else tone({ type: 'setTone', index: e.i, text: text.slice(0, TONE_TEXT_MAX) });
    render();
  },
  toneEditCancel: () => {
    ui.toneEdit = null;
    render();
  },
  crit: (d) => {
    ui.crit[Number(d.i)] = Number(d.v);
    render();
  },
  kyoRoles: () => {
    ui.kyo.rolesOpen = !ui.kyo.rolesOpen;
    render();
  },
  kyoSaved: () => {
    ui.kyo.savedOpen = !ui.kyo.savedOpen;
    render();
  },
  kyoUse: (d) => {
    const s = readSaved()[Number(d.i)];
    if (s) {
      ui.kyo.title = s.title;
      ui.kyo.situation = s.situation;
      ui.kyo.roles = s.roles ? [...s.roles] : ['', '', '', '', '', ''];
      ui.kyo.rolesOpen = !!s.roles;
      ui.kyo.savedOpen = false;
    }
    render();
  },
  kyoUnfair: (d) => team({ type: 'kyoUnfair', voterId: String(d.v) }),
  submitKyo: (d) => {
    const g = ui.game;
    if (!g || g.mode !== 'team' || !g.current) return;
    const input = kyoInput(ui.kyo);
    const card = validateKyo(input) ? null : cleanKyo(input, g.current.level);
    if (!card) return refreshKyoForm(root, ui.kyo); // düğme zaten pasif; yine de sessiz kalma
    addSaved(card);
    const a             = { type: 'submitKyo', title: card.title, situation: card.situation, roles: card.roles ? [...card.roles] : undefined };
    if (ui.online) return sendAct(a, d.as || undefined);
    team(a);
  },
  addPlayer: (d) => {
    ui.team.teams[Number(d.t)].players.push('');
    saveDraft();
    render();
    const ins = root.querySelectorAll                  (`input[data-t="${d.t}"][data-in="player"]`);
    ins[ins.length - 1]?.focus();
  },
  delPlayer: (d) => {
    ui.team.teams[Number(d.t)].players.splice(Number(d.p), 1);
    saveDraft();
    render();
  },
  addTeam: () => {
    if (ui.team.teams.length >= 4) return;
    ui.team.teams.push({ name: `Takım ${'ABCD'[ui.team.teams.length]}`, players: ['', ''] });
    saveDraft();
    render();
  },
  delTeam: (d) => {
    if (ui.team.teams.length <= 2) return;
    ui.team.teams.splice(Number(d.t), 1);
    saveDraft();
    render();
  },
  teamNext1: () => {
    const err = validateSetup(cleanTeamSetup());
    ui.error = err;
    if (!err) ui.view = 'teamRoles';
    render();
  },
  quickStartTeam: () => {
    const err = validateSetup(cleanTeamSetup());
    ui.error = err;
    if (err) return render();
    // Hızlı Başlangıç (s.8): Çark, Merdiven, Hızlı (kişi başı 2 tur), Serbest puan, Süreli, Kartla.
    // "Kendi Kartını Yaz"dan gelindiyse Kendin Yaz korunur (Tek Tek yalnız kartla).
    const writing = ui.team.settings.writing === 'kyo' && ui.team.settings.format !== 'solo' ? 'kyo' : 'card';
    ui.team.settings = { roleSelect: 'wheel', levelMode: 'ladder', length: 'fast', freeTurns: 3, timing: 'timed', scoring: 'free', writing, format: ui.team.settings.format === 'solo' ? 'solo' : 'team', scores: ui.team.settings.scores };
    saveDraft();
    handlers.startTeam({});
  },
  set: (d) => {
    const s = ui.team.settings                                      ;
    s[d.k          ] = d.k === 'freeTurns' ? Number(d.v) : d.v;
    saveDraft();
    render();
  },
  qset: (d) => {
    const q = ui.quick                                      ;
    if (d.k === 'imitation') q.imitation = d.v === 'on';
    else if (d.k === 'parentIndex' || d.k === 'durationSec') q[d.k] = Number(d.v);
    else q[d.k          ] = d.v;
    saveDraft();
    render();
  },
  startTeam: () => {
    const setup = cleanTeamSetup();
    const err = validateSetup(setup);
    ui.error = err;
    if (err) {
      ui.view = ui.team.settings.format === 'solo' ? 'soloPlayers' : 'teamPlayers';
      return render();
    }
    startGame(createTeamGame(setup, CLASSIC, newSeed()));
  },
  startQuick: () => {
    const err = validateQuick(ui.quick);
    ui.error = err;
    if (err) return render();
    const scores = (ui.quick                          ).scores;
    startGame({ ...createQuickGame(ui.quick, QUICK, newSeed()), ...(scores === 'hidden' ? { scores } : {}) });
  },
  resume: () => {
    const g = savedGame();
    if (!g) return render();
    ui.game = g;
    ui.view = 'game';
    ui.sheet = null;
    ui.prepAt = Date.now();
    ui.crit = emptyCrit();
    ui.kyo = emptyKyo();
    ui.toneEdit = null;
    ui.toneEditMode = false;
    ui.toneLast = Date.now();
    ui.toneLost = 0;
    ui.qscores = [];
    ui.memeSeen = '';
    ui.memePickQ = '';
    ui.memePickLang = 'all';
    ui.memePickMore = 1;
    if (g.mode === 'tone') {
      // Gizli oy ekranı kapıdan yeniden açılır; yarım kalan ton sayacı baştan sayar.
      ui.game = g.phase === 'voteInput' ? { ...g, phase: 'voteGate' } : g;
      if (g.phase === 'scene' && g.current?.toneStartedAt) ui.toneLost = Date.now() - g.current.toneStartedAt;
    }
    if (g.mode === 'emoji') {
      // Kaldığı tur duraklatılmış açılır (normalizeEmojiGame süreyi son işlem anında dondurmuştur).
      eCountAt = 0;
      if (g.phase === 'play') ui.sheet = 'pause';
      ui.game = emojiSkip(g);
    }
    if (g.mode === 'acil') {
      // Kaldığı tur duraklatılmış açılır (normalizeAcilGame süreyi son işlem anında dondurmuştur).
      if (g.phase === 'play') ui.sheet = 'pause';
      ui.game = acilSkip(g);
    }
    if (g.mode === 'meslek') {
      // Okuma baştan: normalizeMeslekGame `play`i karta çevirmiştir.
      meslekReset();
      msCountAt = 0;
      ui.game = meslekSkip(g);
    }
    if (g.mode === 'mimik') {
      // Okuma baştan: normalizeMimikGame `play`i karta çevirmiştir; `mimic` adımı korunur.
      meslekReset();
      msCountAt = 0;
      ui.game = mimikSkip(g);
    }
    if (g.mode === 'akim') akimIptal(); // normalizeAkimGame süre evresini karta çevirmiştir
    if (g.mode === 'tiyatro') {
      ui.game = tiyatroSkip(g);
    }
    if (g.mode === 'meme') {
      // Gizli oy ekranı kapıdan yeniden açılır.
      ui.game = g.phase === 'voteInput' ? { ...g, phase: 'voteGate' } : g;
    }
    if (g.mode === 'team') {
      // Gizli ekranda kaydedildiyse kapıdan yeniden açılır; kimse başkasının ekranını görmesin.
      const back                                    = { secret: 'secretGate', voteInput: 'voteGate', confirmInput: 'confirmGate' };
      let t           = back[g.phase] ? { ...g, phase: back[g.phase] } : g;
      // Eski kayıt "Puanlar alındı" ekranında kaldıysa sıradaki ekrandan açılır.
      if (skipsResult(t)) t = teamReduce(t, { type: 'nextTurn' });
      // Kaldığı sahne duraklatılmış olarak açılır.
      if (t.phase === 'scene' && !t.paused) t = teamReduce(t, { type: 'pause', now: Date.now() });
      if (t.paused) ui.sheet = 'pause';
      ui.game = t;
    }
    if (g.mode === 'quick' && (g.phase === 'scene' || g.phase === 'voteInput')) {
      ui.game = { ...g, phase: g.phase === 'scene' ? 'prep' : 'voteGate' }             ;
    }
    if (g.mode === 'quick' && skipsResult(g)) ui.game = quickReduce(g, { type: 'next' });
    qCountAt = 0;
    void keepAwake(true);
    render();
  },
  discardSaved: () => {
    store(KEY_GAME, null);
    render();
  },
  team: (d) => {
    const a = d.a          ;
    if (a === 'pickRole') return team({ type: 'pickRole', n: Number(d.n) });
    if (a === 'setImitation') {
      if (ui.online?.proxyAs) {
        ui.online.proxyPick = (d.id          ) || null;
        render();
      }
      return team({ type: 'setImitation', targetId: d.id ? d.id : null });
    }
    if (a === 'veto') {
      team({ type: 'veto', what: d.w                      });
      return;
    }
    if (a === 'rivalsToWheel') {
      team({ type: 'rivalsToWheel' });
      if (ui.online) return;
      const g = ui.game            ;
      if (g.role.wheel) animateSpin(g.role.wheel);
      return render();
    }
    if (a === 'endGame') {
      ui.sheet = null;
      return team({ type: 'endGame' });
    }
    team({ type: a }              );
  },
  starterSpin: (d) => {
    if (Date.now() < ui.spinUntil) return;
    team({ type: 'starterSpin', playerId: d.id           });
    if (ui.online) return;
    const g = ui.game            ;
    if (g.starter.last) animateSpin(g.starter.last.value);
    render();
  },
  /** Tek telefon: bekleyen herkesin çevirmesi tek dokunuşta (sayılar yine tek tek rastgele); çark son çevirenin sayısına döner. Eşitlikte yalnız eşit olanlar. */
  starterSpinAll: () => {
    if (Date.now() < ui.spinUntil || ui.online) return;
    const g0 = ui.game;
    if (!g0 || g0.mode !== 'team') return;
    const ids = g0.players.filter((p) => g0.starter.contenders.includes(p.id) && !g0.starter.spins[p.id]).map((p) => p.id);
    for (const id of ids) team({ type: 'starterSpin', playerId: id });
    const g = ui.game            ;
    if (g.starter.last) animateSpin(g.starter.last.value);
    render();
  },
  spin: () => {
    if (Date.now() < ui.spinUntil) return;
    team({ type: 'spin' });
    if (ui.online) return;
    const g = ui.game            ;
    if (g.role.wheel) animateSpin(g.role.wheel);
    render();
  },
  startScene: () => team({ type: 'startScene', now: Date.now() }),
  endScene: (d) => {
    ui.sheet = null;
    ui.twistOpen = false;
    if (d.by === 'red') vibrate(300);
    team({ type: 'endScene', by: d.by           , now: Date.now() });
    render();
  },
  pause: () => {
    if (ui.game?.mode === 'team') team({ type: 'pause', now: Date.now() });
    if (ui.game?.mode === 'emoji') {
      eCountAt = 0; // 3-2-1 sürerken menü açılırsa sayım iptal, "Başla"ya yeniden basılır
      emoji({ type: 'pause', now: Date.now() });
    }
    if (ui.game?.mode === 'acil') acil({ type: 'pause', now: Date.now() });
    akimDuraklat(); // 5 sn / 3-2-1 durur (kapanınca devam), ritim iptal
    ui.sheet = 'pause';
    render();
  },
  resumeGame: () => oyunuSurdur(),
  sheet: (d) => {
    ui.sheet = d.v               ;
    render();
  },
  closeSheet: () => {
    const wasPause = ui.sheet === 'pause';
    const g = ui.game;
    ui.sheet = null;
    if (wasPause && (g?.mode === 'team' || g?.mode === 'emoji' || g?.mode === 'acil' || g?.mode === 'akim')) return handlers.resumeGame({});
    // Hızlı Rol hazırlığında menü kapanınca geri sayım baştan başlar (3-2-1 de iptal).
    if (g?.mode === 'quick' && g.phase === 'prep') {
      ui.prepAt = Date.now();
      qCountAt = 0;
    }
    // Duraklatma menüsünden açılan alt sayfa kapanınca sahne duraklı kalır: menüye geri dön.
    if (g?.mode === 'team' && g.paused) ui.sheet = 'pause';
    if (g?.mode === 'emoji' && g.phase === 'play' && g.clock.pausedAt !== null) ui.sheet = 'pause';
    if (g?.mode === 'acil' && g.phase === 'play' && g.clock.pausedAt !== null) ui.sheet = 'pause';
    if (g?.mode === 'akim' && akKalan >= 0) ui.sheet = 'pause'; // duraklı sayım: alt sayfadan dönünce menü yeniden açılır
    render();
  },
  score: (d) => {
    ui.score = Number(d.v);
    render();
  },
  guess: (d) => {
    ui.guess = d.id          ;
    render();
  },
  submitVote: (d) => {
    const g = ui.game;
    if (!g) return;
    if (g.mode === 'tone') {
      if (ui.score === null) return;
      if (ui.online) return send({ t: 'vote', score: ui.score, guess: 'none', as: d.as || undefined });
      return tone({ type: 'submitVote', score: ui.score });
    }
    if (g.mode === 'meme') {
      if (ui.score === null) return;
      return meme({ type: 'submitVote', score: ui.score });
    }
    if (g.mode !== 'team') return;
    const guess = g.current?.golden ? 'none' : ui.guess;
    if (guess === null) return;
    if (scoringOf(g.settings) === 'criteria') {
      // Puantajlı: 5 kriter da seçilmeden gönderilmez (düğme zaten pasif).
      if (!ui.crit.every((v) => v !== null)) return;
      const criteria = ui.crit            ;
      const score = criteria.reduce((a, b) => a + b, 0);
      if (ui.online) return send({ t: 'vote', score, criteria, guess, as: d.as || undefined });
      return team({ type: 'submitVote', score, criteria, guess });
    }
    if (ui.score === null) return;
    if (ui.online) {
      send({ t: 'vote', score: ui.score, guess, as: d.as || undefined });
      return;
    }
    team({ type: 'submitVote', score: ui.score, guess });
  },
  confirm: (d) => team({ type: 'confirm', value: d.v                                   }),
  goldenPick: (d) => {
    ui.goldenPick[d.t          ] = d.id          ;
    render();
  },
  goldenStart: () => {
    const g = ui.game            ;
    const ids = (g.golden?.teamIds ?? []).map((t) => ui.goldenPick[t]).filter(Boolean);
    ui.goldenPick = {};
    team({ type: 'goldenSelect', playerIds: ids });
  },
  closeTwist: () => {
    ui.twistOpen = false;
    render();
  },
  askQuit: () => {
    qCountAt = 0;
    ui.sheet = 'confirmQuit';
    render();
  },
  quitToMenu: () => {
    if (ui.game?.mode === 'team' && ui.game.phase === 'scene' && !ui.game.paused) team({ type: 'pause', now: Date.now() });
    if (ui.game?.mode === 'emoji') emoji({ type: 'pause', now: Date.now() }); // süre dursun, kayıt duraklı kalsın
    if (ui.game?.mode === 'acil') acil({ type: 'pause', now: Date.now() });
    akimDurdur();
    eCountAt = 0;
    msCountAt = 0;
    ui.sheet = null;
    ui.view = 'menu';
    ui.game = null;
    void keepAwake(false);
    render();
  },
  replayTeam: () => handlers.startTeam({}),
  replayQuick: () => handlers.startQuick({}),
  q: (d) => quick({ type: d.a }               ),
  /** "3, 2, 1 … Başlat": tek telefonda önce 3 sn görsel sayım, sonra sahne. Online'da sahneyi düğme hemen başlatır (sayım yok). */
  qStart: () => {
    if (ui.online) return quick({ type: 'startScene', now: Date.now() });
    if (qCountAt) return;
    qCountAt = Date.now();
    vibrate(30);
    render();
  },
  qCancel: () => quick({ type: 'cancelScene' }),
  qOpenVote: () => quick({ type: 'openVote', now: Date.now() }),
  qVote: (d) => {
    if (ui.online) return send({ t: 'qvote', score: Number(d.v) });
    quick({ type: 'vote', score: Number(d.v), now: Date.now() });
  },
  toggleNames: () => {
    ui.hideNames = !ui.hideNames;
    render();
  },
  // ---------- online ----------
  onlineBack: () => {
    if (ui.view === 'onlineHome') {
      if (net) dropOnline();
      ui.online = null;
      ui.view = 'menu';
      return render();
    }
    ui.sheet = 'onlineLeave';
    render();
  },
  istekVazgec: () => {
    net?.send({ t: 'leave' });
    dropOnline(); // başka odanın saklı yeri silinmez
    ui.view = 'onlineHome';
    render();
  },
  istekYanit: (d) => {
    if (d.id !== gorulenIstek.id || Date.now() - gorulenIstek.at < ISTEK_KORUMA_MS) return;
    send({ t: 'answer', id: d.id          , ok: d.ok === '1' });
  },
  onlineCreate: () => {
    if (!onlineName()) return;
    connect(null, null);
  },
  onlineJoin: () => {
    if (!onlineName()) return;
    const code = ui.form.code.trim().toLocaleUpperCase('tr').replace(/İ/g, 'I');
    if (!validCode(code)) return onlineFormError('Oda kodu 4 harftir.');
    const s = savedSeat();
    connect(code, s && s.code === code ? s.token : null);
  },
  onlineRejoin: () => {
    const s = savedSeat();
    if (!s) return render();
    ui.form.name = s.name;
    connect(s.code, s.token);
  },
  onlineForget: () => {
    forgetSeat();
    render();
  },
  onlineDetach: () => {
    // Odadan çıkmadan menüye: yer saklı kalır, "Odaya dön" ile geri gelinir.
    dropOnline();
    render();
  },
  onlineLeave: () => {
    net?.close(true);
    net = null;
    dropOnline();
    render();
  },
  oset: (d) => {
    const k = d.k          ;
    const v = d.v          ;
    const patch                          = {};
    if (k === 'mode') patch.mode = v;
    else if (k === 'teamCount') patch.teamCount = Number(v);
    else if (k === 'freeTurns') patch.team = { freeTurns: Number(v) };
    else if (['roleSelect', 'length', 'levelMode', 'timing', 'scoring', 'writing'].includes(k)) patch.team = { [k]: v };
    else if (k === 'toneCount') patch.tone = { toneCount: Number(v) === 10 ? 10 : 5 };
    else if (k === 'toneRounds') patch.tone = { rounds: Number(v) };
    else if (k === 'change') patch.tone = { change: v === 'one' || v === 'locked' ? v : 'free' };
    else if (k === 'toneSecOn') {
      if (v === 'on' && ui.online?.room?.lobby.tone.toneSec !== null) return;
      patch.tone = { toneSec: v === 'on' ? 15 : null };
    } else if (k === 'toneSec') patch.tone = { toneSec: Number(v) };
    else if (k === 'imitation') patch.quick = { imitation: v === 'on' };
    else if (k === 'durationSec' || k === 'parentIndex') patch.quick = { [k]: Number(v) };
    else if (k === 'relation') patch.quick = { relation: v };
    send({ t: 'lobby', patch }             );
  },
  myTeam: (d) => send({ t: 'myTeam', team: Number(d.t) }),
  kick: (d) => send({ t: 'kick', id: d.id           }),
  onlineStart: () => send({ t: 'start' }),
  onlineRestart: () => send({ t: 'restart' }),
  onlineToLobby: () => send({ t: 'toLobby' }),
  share: () => {
    const code = ui.online?.room?.code;
    if (!code) return;
    const url = roomLink(code);
    const text = `Taklidim Sensin odası ${code}: ${url}`;
    const nav = navigator                                                        ;
    if (nav.share) {
      nav.share({ title: 'Taklidim Sensin', text: `Taklidim Sensin odası ${code}`, url }).catch(() => {});
      return;
    }
    navigator.clipboard?.writeText(text).then(
      () => toast('Bağlantı kopyalandı.'),
      () => toast(url),
    );
  },
  proxy: (d) => {
    if (!ui.online) return;
    ui.online.proxyAs = d.id          ;
    ui.online.proxyOpen = false;
    ui.online.proxyPick = null;
    ui.score = null;
    ui.guess = null;
    ui.crit = emptyCrit();
    render();
  },
  proxyOpen: () => {
    if (!ui.online) return;
    ui.online.proxyOpen = true;
    render();
  },
  proxyCancel: () => {
    if (!ui.online) return;
    ui.online.proxyAs = null;
    ui.online.proxyOpen = false;
    ui.online.proxyPick = null;
    render();
  },
};

function onlineFormError(msg        )       {
  ui.online = ui.online ?? { room: null, status: 'closed', offset: 0, error: null, proxyAs: null, proxyOpen: false, proxyPick: null, spinSeq: -1, twistSeen: '', busy: false };
  ui.online.error = msg;
  render();
}

function onlineName()          {
  const n = ui.form.name.trim();
  if (!n) {
    onlineFormError('Önce adını yaz.');
    return false;
  }
  try {
    localStorage.setItem(KEY_NAME, n);
  } catch {
    /* yok */
  }
  return true;
}

let swallowClicksUntil = 0;
root.addEventListener('click', (e) => {
  // Kapı açıldıktan hemen sonra parmağın kalkması yeni ekrandaki düğmeye basmasın.
  if (Date.now() < swallowClicksUntil) {
    e.preventDefault();
    return;
  }
  const target = e.target               ;
  const gate = target.closest             ('[data-gate]');
  if (gate) {
    // Çift dokunuş yeni (gizli) ekrandaki düğmeye basmasın.
    swallowClicksUntil = Date.now() + 350;
    gateAction(gate.dataset.gate          );
    return;
  }
  const el = target.closest             ('[data-act]');
  if (!el || (el                     ).disabled) return;
  if (el.classList.contains('overlay') && target.closest('[data-stop]')) return;
  const fn = handlers[el.dataset.act          ];
  if (fn) fn(el.dataset);
});

root.addEventListener('input', (e) => {
  const el = e.target                    ;
  const kind = el.dataset.in;
  if (kind === 'player') ui.team.teams[Number(el.dataset.t)].players[Number(el.dataset.p)] = el.value;
  else if (kind === 'teamName') ui.team.teams[Number(el.dataset.t)].name = el.value;
  else if (kind === 'qname') ui.quick.names[Number(el.dataset.i)] = el.value;
  else if (kind === 'sname') {
    ui.solo[Number(el.dataset.i)] = el.value;
    const b = root.querySelector             ('[data-solo-sayi]');
    if (b) b.textContent = soloSayi(ui);
  }
  else if (kind === 'tname') ui.tone.names[Number(el.dataset.i)] = el.value;
  else if (kind === 'mname') ui.meme.names[Number(el.dataset.i)] = el.value;
  else if (kind === 'ename') ui.emoji.names[Number(el.dataset.i)] = el.value;
  else if (kind === 'aname') ui.acil.names[Number(el.dataset.i)] = el.value;
  else if (kind === 'msname') ui.meslek.names[Number(el.dataset.i)] = el.value;
  else if (kind === 'carkad') {
    ui.carkAd = el.value; // yazarken yeniden çizim yok (odak bozulmasın)
    if (ui.carkHata) {
      ui.carkHata = ''; // yazmaya başlayınca uyarı kalkar
      const u = root.querySelector             ('.cark-hata');
      if (u) u.textContent = '';
    }
  }
  else if (kind === 'mmname') ui.mimik.names[Number(el.dataset.i)] = el.value;
  else if (kind === 'tyname') {
    ui.tiyatro.names[Number(el.dataset.i)] = el.value;
    tiyatroSayilariniGuncelle(root, ui);
  }
  else if (kind === 'akname') {
    ui.akim.names[Number(el.dataset.i)] = el.value;
    sahtekarDugmesiniGuncelle(root, ui.akim.names.filter((n) => n.trim()).length); // yazarken yeniden çizim yok (odak bozulmasın)
  }
  else if (kind === 'szsen') ui.surprizForm.sen = el.value;
  else if (kind === 'szkarsinda') ui.surprizForm.karsinda = el.value;
  else if (kind === 'szdurum') ui.surprizForm.durum = el.value;
  else if (kind === 'szamac') ui.surprizForm.amac = el.value;
  else if (kind === 'szilk') ui.surprizForm.ilkCumle = el.value;
  else if (kind === 'szbaslik') ui.surprizForm.baslik = el.value;
  else if (kind === 'szacik') ui.surprizForm.aciklama = el.value;
  else if (kind === 'sesname') ui.sesKur.names[Number(el.dataset.i)] = el.value;
  else if (kind === 'memeLink') {
    // DOM yeniden çizilmez (odak ve yazı korunur); yalnız durum satırı ve düğme güncellenir.
    ui.memeLink = el.value;
    const chk = memeLinkCheck(el.value);
    const box = root.querySelector             ('[data-linkcheck]');
    if (box) box.innerHTML = chk.html;
    const go = root.querySelector                   ('[data-act="memeBeginLink"]');
    if (go) go.disabled = !chk.ok;
    return;
  } else if (kind === 'memeQ') {
    ui.memePickQ = el.value;
    ui.memePickMore = 1;
    const g = ui.game;
    const box = root.querySelector             ('[data-picklist]');
    if (box && g && g.mode === 'meme') box.innerHTML = memePickRows(ui, g);
    return;
  } else if (kind === 'memeTarif') {
    ui.memeTarif = el.value;
    return;
  }
  else if (kind === 'toneEdit') {
    ui.toneEditText = el.value;
    const ok = root.querySelector                   ('[data-act="toneEditOk"]');
    if (ok) ok.disabled = !el.value.trim();
    return;
  } else if (kind === 'kyoTitle' || kind === 'kyoSit' || kind === 'kyoRole') {
    if (kind === 'kyoTitle') ui.kyo.title = el.value;
    else if (kind === 'kyoSit') ui.kyo.situation = el.value;
    else ui.kyo.roles[Number(el.dataset.i)] = el.value;
    refreshKyoForm(root, ui.kyo);
    return;
  }
  else if (kind === 'oname') return void (ui.form.name = el.value);
  else if (kind === 'ocode') {
    const up = el.value.toLocaleUpperCase('tr').replace(/İ/g, 'I').replace(/[^A-Z]/g, '');
    if (up !== el.value) el.value = up;
    ui.form.code = up;
    return;
  } else return;
  saveDraft();
  if (kind?.startsWith('sz')) {
    // Yazarken yeniden çizim yok (odak bozulmasın): yalnız sayaç ve boşluk uyarısı yenilenir.
    const c = el.closest('.field')?.querySelector('.count');
    if (c) c.textContent = `${Array.from(el.value).length}/${el.maxLength}`;
    const b = root.querySelector             ('[data-sz-bos]');
    const m = surprizBosMetni(ui.surprizForm);
    if (b && b.textContent !== m) { b.textContent = m; b.hidden = !m; }
  }
});

// Hızlı Rol: ad yazılınca "Ebeveyn kim?" düğmeleri güncellensin.
root.addEventListener('change', (e) => {
  const el = e.target                    ;
  if (el.dataset.in === 'qname' && ui.view === 'quickSetup') render();
  if (el.dataset.in === 'lteam') send({ t: 'lobby', patch: { teamName: { i: Number(el.dataset.t), name: el.value } } });
});

root.addEventListener('keydown', (e) => {
  const el = e.target                    ;
  if (carkEnterEkler(e.key, el.dataset.in, e.isComposing)) {
    e.preventDefault();
    return handlers.carkEkle({});
  }
  if (e.key === 'Enter' && el.dataset.in === 'ocode') return handlers.onlineJoin({});
  if (e.key === 'Enter' && (el.dataset.in === 'oname' || el.dataset.in === 'lteam')) return el.blur();
  if (e.key === 'Enter' && el.dataset.in === 'toneEdit') return handlers.toneEditOk({});
  const kind = el.dataset.in;
  if (e.key !== 'Enter' || (kind !== 'player' && kind !== 'sname' && kind !== 'tname' && kind !== 'aname' && kind !== 'tyname' && kind !== 'mname' && kind !== 'ename' && kind !== 'sesname')) return;
  const ins = Array.from(root.querySelectorAll                  (`input[data-in="${kind}"]`));
  const i = ins.indexOf(el);
  if (i >= 0 && i < ins.length - 1) ins[i + 1].focus();
  else el.blur();
});

// ---------- gizli ekran kapısı (düz dokunuş) ----------

function gateAction(act        )       {
  if (act.startsWith('team:')) team({ type: act.slice(5) }              );
  else if (act.startsWith('tone:')) tone({ type: act.slice(5) }              );
  else if (act.startsWith('meme:')) meme({ type: act.slice(5) }              );
  else if (handlers[act]) handlers[act]({});
}

// ---------- sayaçlar ----------

function setClock(key        , text        , leftMs         )       {
  const el = root.querySelector             (`[data-clock="${key}"]`);
  // 3-2-1 sayımı: sayı değişince tek atış (geri.ts); öbür sayaçlar yalnız metni günceller.
  if (el && (key === 'qcount' || key === 'ecount')) sayiGoster(el, text);
  else if (el && el.textContent !== text) el.textContent = text;
  const ring = root.querySelector                  (`[data-ring="${key}"]`);
  if (ring && leftMs !== undefined) {
    const total = Number(ring.dataset.total);
    const C = 2 * Math.PI * 90;
    ring.setAttribute('stroke-dashoffset', (C * (1 - Math.max(0, Math.min(1, leftMs / total)))).toFixed(1));
    // Son saniyeler (sahne: 30 sn) halka mercan: sınıf halka kabında (s.31).
    if (ring.dataset.warn) ring.closest('.ring')?.classList.toggle('warn', leftMs <= Number(ring.dataset.warn));
  }
}

/** KYO yazma geri sayımı (s.14): yalnız gösterir; süre bitince sert kesme yok, yazan bitirebilir. */
function kyoClock(g          )       {
  if (g.phase !== 'kyoWrite' || !g.current) return;
  const left = kyoWriteSeconds(g.current.rewrite) * 1000 - (Date.now() - (ui.kyo.startedAt ?? Date.now()));
  setClock('kyo', left > 0 ? mmss(left) : 'Süre doldu');
  root.querySelector('[data-clock="kyo"]')?.classList.toggle('warn', left <= 15_000);
}

/** Online sayaçlar: yalnız gösterir; zamanı sunucu tutar. Sunucu alarmı gecikirse bir "tick" ile dürter. */
function onlineTick()       {
  const g = ui.game;
  const r = ui.online?.room;
  if (ui.view !== 'game' || !g || !r) return;
  if (g.mode === 'meme' || g.mode === 'emoji' || g.mode === 'acil') return;
  const now = serverNow();
  if (g.mode === 'tone') {
    // Tek Cümle: ton sayacını sırası gelen oyuncunun telefonu yürütür (o kopmuşsa odayı kuran). Sunucu saat tutmaz.
    const left = toneRemaining(ui, g, now, true);
    if (g.phase === 'scene' && g.current && left !== null) {
      setClock('tone', String(Math.max(0, Math.ceil(left / 1000))), left);
      const actor = g.current.actorId;
      const actorOnline = !!r.members.find((m) => m.id === r.seats[actor])?.online;
      const drives = r.you.pid === actor || (r.you.privileged && !actorOnline);
      const key = gameKey(g);
      if (left <= 0 && drives && ui.toneSent !== key) {
        ui.toneSent = key;
        vibrate([200, 100, 200]);
        tone({ type: 'nextTone', now });
      }
    }
    return;
  }
  if (g.mode === 'team') {
    kyoClock(g);
    if (g.phase === 'prep') {
      const sec = g.settings.timing === 'timed' ? PREP_SEC : PREP_UNTIMED_SEC;
      const left = sec * 1000 - (now - ui.prepAt);
      setClock('prep', String(Math.max(0, Math.ceil(left / 1000))), left);
    } else if (g.phase === 'scene') {
      const tm = sceneTiming(g, now);
      if (tm.remaining === null) setClock('scene', mmss(tm.elapsed));
      else {
        setClock('scene', mmss(tm.remaining), tm.remaining);
        if (tm.remaining <= 30_000 && !ui.warned && !g.paused) {
          ui.warned = true;
          vibrate(200);
          root.querySelector('[data-clock="scene"]')?.classList.add('warn');
        }
        const grace = root.querySelector             ('[data-grace]');
        if (tm.remaining <= 0 && grace) grace.textContent = `Süre doldu. Cümleni bitir: ${Math.max(0, Math.ceil((5000 + tm.remaining) / 1000))}`;
      }
    }
  } else if (g.phase === 'prep') {
    const left = QUICK_PREP_SEC * 1000 - (now - ui.prepAt);
    setClock('qprep', String(Math.max(0, Math.ceil(left / 1000))), left);
  } else if (g.phase === 'scene') {
    const left = g.durationSec * 1000 - (now - (g.clock.startedAt ?? now));
    setClock('qscene', String(Math.max(0, Math.ceil(left / 1000))), Math.max(0, left));
  } else if (g.phase === 'voteGate' && r.voteOpenedAt !== null) {
    const left = VOTE_WINDOW_MS - (now - r.voteOpenedAt);
    setClock('qvote', String(Math.max(0, Math.ceil(left / 1000))), left);
    if (left < -800 && root.querySelector('[data-clock="qvote"]')) render();
  }
  // nextDeadline odanın lobby/tone alanlarını da okur (ensureRoom); görünümde ikisi de var.
  const due = nextDeadline({ game: g, tone: r.tone, lobby: r.lobby, phaseAt: r.phaseAt, voteOpenedAt: r.voteOpenedAt }        );
  if (due !== null && now > due + 1500 && Date.now() - lastTickSent > 2500) {
    lastTickSent = Date.now();
    net?.send({ t: 'tick' });
  }
}

/** 3-2-1: sayım bitince metin kaymaya (Doğaçlamada süre işlemeye) başlar. */
function msSayimTik(g                        , now        )       {
  const passed = now - msCountAt;
  if (ui.sheet || document.hidden) {
    msCountAt = 0; // sayım iptal; tam ekran katman DOM'da kalmasın
    render();
  } else if (passed >= Q_COUNT_MS) {
    msCountAt = 0;
    vibrate(30);
    if (g.mode === 'mimik') mimik({ type: 'start' });
    else meslek({ type: 'start' });
  } else setClock('ecount', String(3 - Math.floor(passed / 1000)));
}

function tick()       {
  if (ui.online) return onlineTick(); // online: oda saati ve ağ işleri kamera açıkken de yürür (katman yalnız yereldir)
  if (kameraAcikMi()) return; // çevrimdışı: kamera katmanı açıkken arkadaki oyun ilerlemez (evre değişmez)
  const g = ui.game;
  if (ui.view !== 'game' || !g) return;
  const now = Date.now();
  if (g.mode === 'meme' || g.mode === 'tiyatro') return; // süre yok
  if (g.mode === 'meslek' || g.mode === 'mimik') {
    if (g.phase === 'card' && msCountAt) msSayimTik(g, now);
    else if (g.mode === 'meslek' && msCountPhase(g) && msCountAt) msSayimTik(g, now); // Doğaçlama: sayım çark ekranında
    return;
  }
  if (g.mode === 'akim') {
    if (ui.sheet) return;
    if ((g.phase === 'timer' || g.phase === 'count') && !akAt && akKalan < 0) return akim({ type: 'reset' }); // sayaç kaybolmuşsa (olmamalı) kartın başına
    if (g.phase === 'timer' && g.current?.akim === 'bes') {
      const left = AKIM_BES_MS - (now - akAt);
      setClock('atime', String(Math.max(0, Math.ceil(left / 1000))), Math.max(0, left));
      if (left <= 0) {
        vibrate(30);
        akim({ type: 'timeUp' });
      }
    } else if (g.phase === 'timer' && now - akAt > ritimSureMs() + 1500) akim({ type: 'timeUp' }); // ritim zamanlayıcısı kaçırılırsa sigorta
    else if (g.phase === 'count') {
      const passed = now - akAt;
      if (passed >= AKIM_SAYIM_MS) {
        vibrate(30);
        akim({ type: 'timeUp' });
      } else setClock('ecount', String(3 - Math.floor(passed / 1000)));
    }
    return;
  }
  if (g.mode === 'acil') {
    if (g.phase === 'play' && g.clock.pausedAt === null && !ui.sheet) {
      const left = acilRemainingMs(g, now);
      setClock('atime', String(Math.max(0, Math.ceil(left / 1000))), Math.max(0, left));
      if (left <= 0 && !acilIsSurpriz(g)) acil({ type: 'timeUp', now });
    }
    return;
  }
  if (g.mode === 'emoji') {
    if (g.phase === 'turnIntro' && eCountAt) {
      // 3-2-1: sayım bitince tur başlar (süre bu an başlar).
      const passed = now - eCountAt;
      if (ui.sheet || document.hidden) {
        // Sayım iptal: tam ekran sayaç katmanı DOM'da kalıp ekranı kilitlemesin diye yeniden çiz.
        eCountAt = 0;
        render();
      }
      else if (passed >= Q_COUNT_MS) {
        eCountAt = 0;
        vibrate(30); // sayım bitişi: tek titreşim (çift titreşim kalp atışı gibi hissediliyordu)
        emoji({ type: 'start', now });
      } else setClock('ecount', String(3 - Math.floor(passed / 1000)));
      return;
    }
    if (g.phase === 'play' && g.clock.pausedAt === null && !ui.sheet) {
      const left = emojiRemainingMs(g, now);
      setClock('etime', String(Math.max(0, Math.ceil(left / 1000))), Math.max(0, left));
      if (left <= 0) emoji({ type: 'timeUp', now });
    }
    return;
  }
  if (g.mode === 'tone') {
    // Menü açıkken ya da ekran gizliyken geçen süre ton sayacından düşülür.
    const dt = Math.max(0, now - ui.toneLast);
    ui.toneLast = now;
    if (ui.sheet || document.hidden) {
      ui.toneLost += dt;
      return;
    }
    const left = toneRemaining(ui, g, now, false);
    if (g.phase === 'scene' && left !== null) {
      setClock('tone', String(Math.max(0, Math.ceil(left / 1000))), left);
      if (left <= 0) {
        vibrate([200, 100, 200]);
        tone({ type: 'nextTone', now });
      }
    }
    return;
  }
  if (g.mode === 'team') {
    kyoClock(g);
    if (g.paused || ui.sheet) return;
    if (g.phase === 'prep') {
      const sec = g.settings.timing === 'timed' ? PREP_SEC : PREP_UNTIMED_SEC;
      const left = sec * 1000 - (now - ui.prepAt);
      setClock('prep', String(Math.max(0, Math.ceil(left / 1000))), left);
      if (left <= 0) team({ type: 'startScene', now });
      return;
    }
    if (g.phase === 'scene') {
      const tm = sceneTiming(g, now);
      const card = cardOfTurn(g.current);
      if (card?.twist && !g.clock.twistShown && tm.elapsed >= tm.duration / 2) {
        ui.twistOpen = true;
        vibrate(700);
        team({ type: 'twistShown' });
        return;
      }
      if (tm.remaining === null) {
        setClock('scene', mmss(tm.elapsed));
        return;
      }
      setClock('scene', mmss(tm.remaining), tm.remaining);
      if (tm.remaining <= 30_000 && !ui.warned) {
        ui.warned = true;
        vibrate(200);
        root.querySelector('[data-clock="scene"]')?.classList.add('warn');
      }
      const grace = root.querySelector             ('[data-grace]');
      if (tm.remaining <= 0 && grace) grace.textContent = `Süre doldu. Cümleni bitir: ${Math.max(0, Math.ceil((5000 + tm.remaining) / 1000))}`;
      if (tm.remaining <= -5000) {
        vibrate([200, 100, 200]);
        team({ type: 'endScene', by: 'time', now });
      }
    }
    return;
  }
  // Hızlı Rol
  if (ui.sheet) return;
  if (g.phase === 'prep') {
    if (qCountAt) {
      // 3-2-1: hazırlık sayacı bekler; sayım bitince sahne başlar.
      const passed = now - qCountAt;
      if (passed >= Q_COUNT_MS) {
        qCountAt = 0;
        vibrate(30);
        quick({ type: 'startScene', now });
      } else setClock('qcount', String(3 - Math.floor(passed / 1000)));
      return;
    }
    const left = QUICK_PREP_SEC * 1000 - (now - ui.prepAt);
    setClock('qprep', String(Math.max(0, Math.ceil(left / 1000))), left);
    if (left <= 0) quick({ type: 'startScene', now });
  } else if (g.phase === 'scene') {
    const left = g.durationSec * 1000 - (now - (g.clock.startedAt ?? now));
    setClock('qscene', String(Math.max(0, Math.ceil(left / 1000))), Math.max(0, left));
    if (left <= 0) {
      vibrate([200, 100, 200]);
      quick({ type: 'sceneEnd' });
    }
  } else if (g.phase === 'voteInput') {
    const left = VOTE_WINDOW_MS - (now - (g.voteOpenedAt ?? now));
    setClock('qvote', String(Math.max(0, Math.ceil(left / 1000))), left);
    if (left <= 0) quick({ type: 'vote', score: null, now });
  }
}

setInterval(tick, 200);

// ---------- Android geri tuşu ----------

onBackButton(() => {
  if (kameraAcikMi()) {
    kameraKapat(); // kamera katmanı en üstte: önce o kapanır
    return true;
  }
  if (Date.now() < swallowClicksUntil) return true;
  if (kilavuz) {
    handlers.kilavuzKapat({});
    return true;
  }
  const help = root.querySelector('.help.open');
  if (help) {
    help.classList.remove('open');
    return true;
  }
  if (ui.twistOpen) {
    handlers.closeTwist({});
    return true;
  }
  if (ui.sheet) {
    handlers.closeSheet({});
    return true;
  }
  // Ekrandaki geri düğmesiyle aynı iş.
  const back = root.querySelector             ('.bar [aria-label="Geri"]');
  if (back) {
    back.click();
    return true;
  }
  if (ui.view === 'menu') return false;
  if (ui.online) {
    if (root.querySelector('.kind-secret')) return true;
    handlers.onlineBack({});
    return true;
  }
  const g = ui.game;
  if (ui.view !== 'game' || !g) {
    handlers.home({});
    return true;
  }
  if (g.phase === 'final') {
    handlers.quitToMenu({});
    return true;
  }
  // Gizli ekranda (oy, ilan) geri tuşu bir şey yapmaz; kimse başkasının ekranından çıkmasın.
  if (root.querySelector('.kind-secret')) return true;
  if (g.mode === 'team' || g.mode === 'tone' || g.mode === 'meme' || g.mode === 'emoji' || g.mode === 'acil' || g.mode === 'meslek' || g.mode === 'mimik' || g.mode === 'tiyatro' || g.mode === 'akim') handlers.pause({});
  else handlers.askQuit({});
  return true;
});


// Android'de ayrıca uygulama yaşam döngüsü: WebView'ın visibilitychange'i geciktirmesine karşı sigorta.
onAppActive((active) => {
  if (!active) kameraArkaPlan();
  holdEmbeds(document.querySelectorAll                   ('.meme-frame iframe'), !active);
  if (!active && ui.view === 'ses') sesH.sesArka ({});
});

/** oyunuDurakla'nın karşı parçası: duraklamayı kaldırır; sayaçlar kalan süreden sürer. resumeGame işleyicisi de bunu kullanır. */
function oyunuSurdur()       {
  ui.sheet = null;
  if (ui.game?.mode === 'team') team({ type: 'resume', now: Date.now() });
  if (ui.game?.mode === 'emoji') emoji({ type: 'resume', now: Date.now() });
  if (ui.game?.mode === 'acil') acil({ type: 'resume', now: Date.now() });
  if (ui.game?.mode === 'akim' && akKalan >= 0) {
    akAt = Date.now() - ((ui.game.phase === 'count' ? AKIM_SAYIM_MS : AKIM_BES_MS) - akKalan);
    akKalan = -1;
  }
  render();
}

/** Çevrimdışı oyunu durdurur: arka plana geçişte ve kamera katmanı açılırken (sahne sayacı, 3-2-1 ve metin akışı durur; menü açık = duraklı). */
function oyunuDurakla()          {
  let durakladi = false;
  if (akimDuraklat()) durakladi = true; // 5 sn / 3-2-1: menü açılır, kamera kapanınca kalandan sürer; ritim iptal (kartın başına), gizli kelime kapanır
  if (ui.game?.mode === 'emoji') {
    if (eCountAt) {
      eCountAt = 0; // 3-2-1 iptal; katman kalmasın
      render();
    }
    if (ui.game.phase === 'play' && ui.game.clock.pausedAt === null) {
      emoji({ type: 'pause', now: Date.now() });
      ui.sheet = 'pause';
      durakladi = true;
      render();
    }
  }
  if (ui.game?.mode === 'meslek' || ui.game?.mode === 'mimik') {
    if (msCountAt) {
      msCountAt = 0; // 3-2-1 iptal; katman kalmasın
      render();
    } else if (ui.game.phase === 'play' && !ui.sheet) {
      ui.sheet = 'pause'; // metin durur (menü açık = duraklı)
      durakladi = true;
      render();
    }
  }
  if (ui.game?.mode === 'acil' && ui.game.phase === 'play' && ui.game.clock.pausedAt === null) {
    acil({ type: 'pause', now: Date.now() });
    ui.sheet = 'pause';
    durakladi = true;
    render();
  }
  if (ui.game?.mode === 'team' && ui.game.phase === 'scene' && !ui.game.paused) {
    team({ type: 'pause', now: Date.now() });
    ui.sheet = 'pause';
    durakladi = true;
    render();
  }
  return durakladi;
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && ui.view === 'ses') sesH.sesArka ({});
  // Gömülü video arka planda çalmasın (online dahil).
  holdEmbeds(document.querySelectorAll                   ('.meme-frame iframe'), document.visibilityState === 'hidden');
  if (ui.online) {
    // Online oyunda bir telefonun kilitlenmesi oyunu durdurmaz; öne gelince bağlantı tazelenir.
    if (document.visibilityState === 'visible') {
      net?.wake();
      if (ui.view === 'game' || ui.view === 'lobby') void keepAwake(true);
    }
    return;
  }
  // Arka plana geçince sahne sayacı durur (s.38). Kamera kaydı da durur ve atılır.
  if (document.visibilityState === 'hidden') {
    kameraArkaPlan();
    oyunuDurakla();
  } else if (ui.view === 'game') {
    void keepAwake(true);
  }
});

serverUrl(); // eskiden saklanmış yabancı sunucu adresi online ekrana girilmeden de silinsin

// Adres ?oda=KOD ile açıldıysa katılma ekranı.
try {
  const n = localStorage.getItem(KEY_NAME);
  if (n) ui.form.name = n;
} catch {
  /* yok */
}
{
  const params = new URLSearchParams(location.search);
  const dn = denemeUrl(location.search);
  if (dn !== null) {
    deneme = dn;
    try {
      denemeYaz(localStorage, dn);
    } catch {
      /* depo yok */
    }
    params.delete('deneme');
    const q0 = params.toString();
    history.replaceState(null, '', location.pathname + (q0 ? `?${q0}` : '') + location.hash);
  }
  const code = (params.get('oda') ?? '').toUpperCase();
  if (code) {
    ui.form.code = code.replace(/[^A-Z]/g, '').slice(0, 4);
    ui.view = 'onlineHome';
    params.delete('oda');
    const q = params.toString();
    history.replaceState(null, '', location.pathname + (q ? `?${q}` : '') + location.hash);
  } else {
    // Sayfa yenilendi / uygulama arka planda kapandı: yakın zamanda oynanan odaya kendiliğinden dön.
    const s = savedSeat();
    if (s && serverUrl() && Date.now() - s.at < 2 * 3600_000) {
      ui.form.name = s.name;
      ui.view = 'onlineHome';
      connect(s.code, s.token);
    }
  }
}

// Kamera: yalnız destekleyen cihazda düğmeler görünür (CSS html.kam-var). Önceki oturumdan kalmış kayıt dosyaları silinir.
document.documentElement.classList.toggle('kam-var', kameraDestekli());
void eskiKayitlariSil();

uyariKur();
render();

// Test ve hata ayıklama için (oyun durumunu okur, değiştirmez).
(globalThis                                      ).__taklidim = { ui, CLASSIC_BY_ID, net: () => net };
