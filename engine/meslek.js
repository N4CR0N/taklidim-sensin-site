// Meslek Gibi Oku durum makinesi. Saf: (oyun, eylem) -> yeni oyun. Acil Durum ile aynı kalıp, ama süre saati yok:
// metnin kayma süresini ekran (ui/meslekctl.ts) yürütür; motor yalnız evreyi bilir.
//
// Akış: turnIntro (sıra kimde) -> card (meslek kartı; "Başla") -> play (teleprompter; "Bitti" ya da metin sonu) ->
// vote (diğer herkes 1-10) -> turnResult ("Gizli, sonda göster"de atlanır) -> ... -> final.
// Kartlar bir oyunda tekrar etmez: deste karıştırılır; kurulum doğrulaması kart yetmezse oyunu başlatmaz.
// Kayıttan açılışta `play` evresi karta döner (okuma baştan); kayma konumu kayda girmez.
//
// Doğaçlama türü (settings.tur === 'dogaclama'; eski kayıtta alan yok = 'oku'): tur doğrudan wheel evresinde açılır (sıra
// ekranı yok; meslek ve görev tur açılırken çekilir, çark yalnız gösterir; çark durunca aynı ekranda meslek + görev + ton
// çıkar) -> "Başla" wheel'den play'e (süre sayacı, hazır metin yok) -> vote -> ... Tur başına iki dokunuş: Çarkı çevir, Başla.
// Meslek ve görev ayrı desteden çekilir, oyunda tekrar etmez (kurulum doğrulaması deste yetmezse oyunu başlatmaz).
// Doğaçlama çarkının havuzu meslek kartları (m..) + konuşma üslupları (r..); çıkan öğenin adı "<AD> gibi konuşarak:" olur.
//
// Ters Üslup türü (settings.tur === 'ters'): tur yine doğrudan wheel evresinde açılır; çark Ters kartın (u..) üslubunu seçer
// (8 dilim = kazanan üslup + 7 başka üslup). Çark durunca aynı ekranda "<ÜSLUP> gibi söyle:" + kartın cümlesi + ton çıkar;
// "Puanla" wheel'den doğrudan vote'a geçer (finish eylemi; play evresi, sayaç ve 3-2-1 yok). Ters kartlar oyunda tekrar etmez.
// Tur başına iki dokunuş: Çarkı çevir, Puanla. Bilinmeyen tür Metni oku sayılır.
// Eski kayıtta kalan turnIntro ve card evreleri yüklenirken wheel'e düşer (çark yeniden çevrilir; sonuç aynıdır).
                                                                                                                                                             
import { shuffle } from './rng.js?v=4ab5863e';
import { cleanText } from './kyo.js?v=4ab5863e';
import { round1 } from './rules.js?v=4ab5863e';
import { MESLEK_BY_ID, MESLEK_GOREVLER, MESLEK_KARTLAR } from '../data/meslek.js?v=4ab5863e';
                                                     
import { MESLEK_USLUPLAR, MESLEK_USLUP_BY_ID, TERS_KARTLAR } from '../data/uslup.js?v=4ab5863e';
                                                              

export const MESLEK_MIN_PLAYERS = 2;
export const MESLEK_MAX_PLAYERS = 12;
export const MESLEK_ROUNDS_MAX = 4;

/** Varsayılan okuma hızı: saniyede 2,4 kelime. */
export const MESLEK_KELIME_SN = 2.4;
export const MESLEK_HIZLAR              = ['yavas', 'normal', 'hizli'];
export const MESLEK_HIZ_CARPAN                            = { yavas: 0.8, normal: 1, hizli: 1.25 };
export const MESLEK_HIZ_ETIKET                            = { yavas: 'Yavaş', normal: 'Normal', hizli: 'Hızlı' };
/** Oyun türleri; ilki varsayılan (eski kayıtta alan yok). */
export const MESLEK_TURLER              = ['oku', 'dogaclama', 'ters'];
export const MESLEK_TUR_ETIKET                            = { oku: 'Metni oku', dogaclama: 'Doğaçlama', ters: 'Ters Üslup' };
/** Doğaçlama konuşma süreleri (sn) ve varsayılan. */
export const MESLEK_SURELER = [20, 30, 45];
export const MESLEK_SURE_VARSAYILAN = 30;
/** Çarkın dilim sayısı (klasik çarkla aynı). */
export const MESLEK_DILIM = 8;
export const meslekDoga = (s                                        )          => s?.tur === 'dogaclama';
/** Ters Üslup: çarktan üslup çıkar, kartın cümlesi o üslupla söylenir; sayaç ve 3-2-1 yok. */
export const meslekTers = (s                                        )          => s?.tur === 'ters';
/** Çarklı türler (evre akışı: wheel evresi var). */
export const meslekCarkli = (s                                        )          => meslekDoga(s) || meslekTers(s);

/** Kendi çarkım: en az seçili rol, en çok özel rol, özel rol adı en çok karakter. */
export const CARK_MIN = 4;
export const CARK_OZEL_MAX = 20;
export const CARK_OZEL_AD_MAX = 24;
/** Kendi çarkım seçimi: katalogdan seçili kimlikler (m.. ve r..) + seçili özel roller. */
                              
                   
                        
 
/** Kendi çarkım modu: yalnız Doğaçlama'da anlamlıdır. */
export const meslekKendi = (s                                                       )          => meslekDoga(s) && s?.cark === 'kendi';

/** Özel roller: biçimi bozuk, boş, yinelenen kimlikli olan atılır; ad temizlenir ve kırpılır; en çok CARK_OZEL_MAX. */
export function cleanOzelRoller(raw         )                  {
  const out                  = [];
  if (!Array.isArray(raw)) return out;
  const gorulen = new Set        ();
  for (const o of raw                                        ) {
    const id = typeof o?.id === 'string' && /^o\d{1,6}$/.test(o.id) ? o.id : '';
    const ad = cleanText(o?.ad, CARK_OZEL_AD_MAX);
    if (!id || !ad || gorulen.has(id)) continue;
    gorulen.add(id);
    out.push({ id, ad });
    if (out.length >= CARK_OZEL_MAX) break;
  }
  return out;
}
/** Kendi çarkım havuzu: seçili katalog kimlikleri (bilinmeyen atılır, katalog sırası) + özel roller; havuz kimlikleri bu sırayla. */
export function meslekKendiHavuz(k                                , cards               = MESLEK_KARTLAR, uslublar                = MESLEK_USLUPLAR)                                           {
  const secili = new Set(Array.isArray(k?.secili) ? k .secili.map(String) : []);
  const ozel = cleanOzelRoller(k?.ozel);
  const ids = [...meslekHavuz(cards, uslublar).map((o) => o.id).filter((id) => secili.has(id)), ...ozel.map((o) => o.id)];
  return { ids, ozel };
}

/** Doğaçlama çark havuzu öğesi: meslek kartında ad = meslek, üslupta ad = üslup adı. */
                                 
             
             
              
 
/** Havuz öğesi: `m..` meslek kartı ya da `r..` üslup; bilinmeyen kimlikte undefined. */
export function meslekOge(id                    , cards               , uslublar                , ozel                  )                             {
  const k = cards ? cards.find((c) => c.id === id) : MESLEK_BY_ID[id ?? ''];
  if (k) return { id: k.id, ad: k.meslek, ton: k.ton };
  const u = uslublar ? uslublar.find((x) => x.id === id) : MESLEK_USLUP_BY_ID[id ?? ''];
  if (u) return { id: u.id, ad: u.ad, ton: u.ton };
  // Özel rol meslek gibi davranır ama ek bilgisi (ton) yoktur: boş kalır, ekranda boş kutu çizilmez.
  const o = ozel?.find((x) => x.id === id);
  return o ? { id: o.id, ad: o.ad, ton: '' } : undefined;
}
/** Doğaçlama çarkının havuzu: meslek kartları + üsluplar. */
export const meslekHavuz = (cards               = MESLEK_KARTLAR, uslublar                = MESLEK_USLUPLAR)                   => [
  ...cards.map((c) => ({ id: c.id, ad: c.meslek, ton: c.ton })),
  ...uslublar.map((u) => ({ id: u.id, ad: u.ad, ton: u.ton })),
];
const cleanSure = (v         )         => (MESLEK_SURELER.includes(Number(v)) ? Number(v) : MESLEK_SURE_VARSAYILAN);
/** Doğaçlama konuşma süresi (sn); geçersiz ya da eksik süre 30 sayılır. */
export const meslekSureSn = (s                   )         => cleanSure(s.sure);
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

export function validateMeslek(s             , cards               = MESLEK_KARTLAR, gorevler                = MESLEK_GOREVLER, uslublar                = MESLEK_USLUPLAR, tersKartlar             = TERS_KARTLAR)                {
  const names = s.names.map((n) => String(n ?? '').trim()).filter(Boolean);
  if (names.length < MESLEK_MIN_PLAYERS) return 'En az 2 oyuncu gerekir.';
  if (names.length > MESLEK_MAX_PLAYERS) return `En fazla ${MESLEK_MAX_PLAYERS} oyuncu.`;
  if (new Set(names.map((n) => n.toLocaleLowerCase('tr'))).size !== names.length) return 'İki oyuncunun adı aynı olamaz.';
  const st = s.settings;
  if (!MESLEK_HIZLAR.includes(st.hiz)) return 'Okuma hızı geçersiz.';
  if (st.tur !== undefined && !MESLEK_TURLER.includes(st.tur)) return 'Oyun türü geçersiz.';
  const doga = meslekDoga(st);
  if (doga && st.sure !== undefined && !MESLEK_SURELER.includes(st.sure)) return 'Süre geçersiz.';
  if (!Number.isInteger(st.rounds) || st.rounds < 1 || st.rounds > MESLEK_ROUNDS_MAX) return `Tur sayısı 1-${MESLEK_ROUNDS_MAX} arası olmalı.`;
  const need = names.length * st.rounds;
  // Ters Üslup: her tur bir Ters kart çeker (tekrar etmez); kart yetmezse oyun başlamaz.
  if (meslekTers(st)) return need > tersKartlar.length ? `Destede ${tersKartlar.length} Ters kart var, ${need} gerekiyor. Tur ya da oyuncu sayısını azalt.` : null;
  const have = meslekPoolOf(cards).length;
  // Doğaçlama: her tur bir havuz öğesi (meslek ya da üslup) ve bir görev çeker, ikisi de tekrar etmez; küçük olan deste bağlayıcıdır.
  if (doga && meslekKendi(st)) {
    // Kendi çarkım: seçili havuz küçükse kartlar tekrar eder (deste biter, karışır); engel yalnız en az CARK_MIN rol ve görev destesidir.
    const h = meslekKendiHavuz(s.kendi, cards, uslublar);
    if (h.ids.length < CARK_MIN) return `Kendi çarkında en az ${CARK_MIN} rol seçili olmalı.`;
    if (need > gorevler.length) return `Destede ${gorevler.length} görev var, ${need} tur gerekiyor. Tur ya da oyuncu sayısını azalt.`;
    return null;
  }
  if (doga) {
    const havuz = have + uslublar.length;
    if (need > Math.min(havuz, gorevler.length)) return `Destede ${uslublar.length ? `${havuz} meslek ve üslup ile` : `${havuz} meslek ve`} ${gorevler.length} görev var, ${need} tur gerekiyor. Tur ya da oyuncu sayısını azalt.`;
    return null;
  }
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
      // Eski taslakta tür yok: Metni oku. Süre, tür Metni oku'ya dönse de taslakta kalır (geri dönünce korunur).
      ...(e.settings.tur === 'dogaclama' || e.settings.tur === 'ters' ? { tur: e.settings.tur } : {}),
      ...(e.settings.sure !== undefined ? { sure: cleanSure(e.settings.sure) } : {}),
      // Bilinmeyen çark değeri Hepsi sayılır (alan yok).
      ...(e.settings.cark === 'kendi' ? { cark: 'kendi'          } : {}),
      ...(e.settings.scores === 'hidden' ? { scores: 'hidden'          } : {}),
    },
  };
}

export function createMeslekGame(setup             , seed        , cards               = MESLEK_KARTLAR, gorevler                = MESLEK_GOREVLER, uslublar                = MESLEK_USLUPLAR, tersKartlar             = TERS_KARTLAR)             {
  const players               = setup.names
    .map((n) => cleanText(n, 16))
    .filter(Boolean)
    .map((name, i) => ({ id: `p${i}`, name }));
  const ters = meslekTers(setup.settings);
  const doga = meslekDoga(setup.settings);
  // Metni oku: meslek kartları. Doğaçlama: meslek kartları + üsluplar. Ters Üslup: Ters kartlar (çark dilimleri üslup havuzundan).
  // Kendi çarkım: havuz yalnız seçili roller; seçim boş çıkarsa (doğrulama bunu engeller) tüm katalog.
  const kendiH = doga && meslekKendi(setup.settings) ? meslekKendiHavuz(setup.kendi, cards, uslublar) : null;
  const kendi = !!kendiH && kendiH.ids.length > 0;
  const pool = ters ? tersKartlar.map((k) => k.id) : kendi ? kendiH .ids : doga ? meslekHavuz(cards, uslublar).map((o) => o.id) : meslekPoolOf(cards).map((c) => c.id);
  const [deck, rng] = shuffle(pool, seed);
  const settings                 = { ...setup.settings };
  delete settings.tur;
  delete settings.sure;
  delete settings.cark;
  const base             = {
    mode: 'meslek',
    version: 1,
    rng,
    settings,
    players,
    turnIndex: 0,
    turns: [],
    current: null,
    deck,
    pool,
    phase: 'turnIntro',
    endedEarly: false,
  };
  if (ters) return meslekCark({ ...base, settings: { ...settings, tur: 'ters' }, uslupPool: uslublar.map((u) => u.id) }, tersKartlar);
  if (!doga) return base;
  // Doğaçlama: ayrı görev destesi; tür ve süre kayda girer.
  const gorevPool = gorevler.map((x) => x.id);
  const [gorevDeck, rng2] = shuffle(gorevPool, rng);
  return meslekCark({ ...base, rng: rng2, settings: { ...settings, tur: 'dogaclama', sure: cleanSure(setup.settings.sure), ...(kendi ? { cark: 'kendi'          } : {}) }, gorevDeck, gorevPool, ...(kendi ? { ozel: kendiH .ozel } : {}) });
}

const PHASES                = ['turnIntro', 'wheel', 'card', 'play', 'vote', 'turnResult', 'final'];

/**
 * Kayıttan okunan oyunu güvenli şekle getirir. Bozuksa null.
 * Bilinmeyen deste kimlikleri atılır; `play` evresi karta döner (okuma baştan başlar); eksik `hiz` normal olur.
 * Çarklı türlerde (Doğaçlama, Ters Üslup) oynanan tur çarka döner; bilinmeyen tür Metni oku sayılır.
 */
export function normalizeMeslekGame(g            , cards               = MESLEK_KARTLAR, gorevler                = MESLEK_GOREVLER, uslublar                = MESLEK_USLUPLAR, tersKartlar             = TERS_KARTLAR)                    {
  if (!g || g.mode !== 'meslek' || g.version !== 1 || !Array.isArray(g.players) || !g.players.length || !Array.isArray(g.turns)) return null;
  if (!PHASES.includes(g.phase)) return null;
  const doga = meslekDoga(g.settings);
  const ters = meslekTers(g.settings);
  const cark = doga || ters;
  if (g.phase === 'wheel' && !cark) return null; // çark evresi yalnız Doğaçlama ve Ters Üslup'ta var
  const havuz = meslekHavuz(cards, uslublar).map((o) => o.id);
  const uslupIds = uslublar.map((u) => u.id);
  // Kendi çarkım: özel roller kayıtta saklanır (kayıt telefondaki seçimden bağımsız açılır).
  const kendi = doga && g.settings?.cark === 'kendi';
  const ozel = kendi ? cleanOzelRoller(g.ozel) : [];
  // Turun kartı: Metni oku meslek kartı, Doğaçlama meslek ya da üslup (eski kayıtta yalnız `m..`), Ters Üslup Ters kart.
  const known = new Set(ters ? tersKartlar.map((k) => k.id) : doga ? [...havuz, ...ozel.map((o) => o.id)] : cards.map((c) => c.id));
  const knownUslup = new Set(uslupIds);
  const knownGorev = new Set(gorevler.map((x) => x.id));
  let pool = (Array.isArray(g.pool) ? g.pool : []).map(String).filter((id) => known.has(id));
  if (!pool.length) pool = [...known];
  const dolgu = kendi ? pool : havuz; // bozuk dilim yeniden kurulurken doldurulan havuz
  const players               = [];
  for (const p of g.players) {
    const name = cleanText(p?.name, 16);
    if (!p || typeof p.id !== 'string' || !p.id || !name) return null;
    players.push({ id: p.id, name });
  }
  if (new Set(players.map((p) => p.id)).size !== players.length) return null;
  const ids = new Set(players.map((p) => p.id));
  const fixTurn = (t            , siradaki = false)                    => {
    if (!t || !ids.has(t.actorId) || typeof t.cardId !== 'string' || !known.has(t.cardId) || !Array.isArray(t.votes) || !Array.isArray(t.voterIds)) return null;
    if (!t.voterIds.every((v) => ids.has(v))) return null;
    const votes             = [];
    for (const v of t.votes) {
      const sc = Math.round(Number(v?.score));
      if (!v || !ids.has(v.voterId) || !(sc >= 1 && sc <= 10)) return null;
      votes.push({ voterId: v.voterId, score: sc });
    }
    const out             = { index: asInt(t.index, 0, 10_000, 0), actorId: t.actorId, cardId: t.cardId, voterIds: t.voterIds.slice(), votes, endedBy: t.endedBy === 'early' || t.endedBy === 'end' ? t.endedBy : null };
    if (!cark) return out; // Metni oku: çark ve görev alanları kayıtta olsa da atılır
    const dil = Array.isArray(t.dilimler) ? t.dilimler.map(String) : [];
    const sonuc = Math.round(Number(t.sonuc));
    if (ters) {
      // Ters Üslup: dilimler üslup kimlikleridir; kazanan dilim kartın üslubudur. Bozuksa sonuçtan yeniden kurulur.
      const kazanan = tersKartlar.find((k) => k.id === t.cardId)?.uslup ?? '';
      if (dil.length === MESLEK_DILIM && dil.every((id) => knownUslup.has(id)) && Number.isInteger(sonuc) && dil[sonuc] === kazanan) {
        out.dilimler = dil;
        out.sonuc = sonuc;
      } else {
        out.dilimler = [kazanan, ...Array.from({ length: MESLEK_DILIM - 1 }, (_, i) => uslupIds[i % Math.max(1, uslupIds.length)] ?? kazanan)];
        out.sonuc = 0;
      }
      return out;
    }
    // Doğaçlama: oynanan turda görev bilinmiyorsa kayıt kabul edilir (görev yalnız ekranda gerekir); sıradaki turda bozuktur.
    if (typeof t.gorevId === 'string' && knownGorev.has(t.gorevId)) out.gorevId = t.gorevId;
    else if (siradaki) return null;
    if (dil.length === MESLEK_DILIM && dil.every((id) => known.has(id)) && Number.isInteger(sonuc) && dil[sonuc] === t.cardId) {
      out.dilimler = dil;
      out.sonuc = sonuc;
    } else {
      out.dilimler = [t.cardId, ...Array.from({ length: MESLEK_DILIM - 1 }, (_, i) => dolgu[i % dolgu.length])];
      out.sonuc = 0;
    }
    return out;
  };
  const turns = g.turns.map((t) => fixTurn(t));
  if (turns.some((t) => !t)) return null;
  const settings                 = {
    rounds: asInt(g.settings?.rounds, 1, MESLEK_ROUNDS_MAX, 2),
    hiz: cleanHiz(g.settings?.hiz),
    ...(doga ? { tur: 'dogaclama'         , sure: cleanSure(g.settings?.sure), ...(kendi ? { cark: 'kendi'          } : {}) } : ters ? { tur: 'ters'          } : {}),
    ...(g.settings?.scores === 'hidden' ? { scores: 'hidden'          } : {}),
  };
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
  if (ters) {
    let uslupPool = (Array.isArray(g.uslupPool) ? g.uslupPool : []).map(String).filter((id) => knownUslup.has(id));
    if (!uslupPool.length) uslupPool = uslupIds;
    base.uslupPool = uslupPool;
  }
  if (doga) {
    let gorevPool = (Array.isArray(g.gorevPool) ? g.gorevPool : []).map(String).filter((id) => knownGorev.has(id));
    if (!gorevPool.length) gorevPool = gorevler.map((x) => x.id);
    base.gorevPool = gorevPool;
    base.gorevDeck = (Array.isArray(g.gorevDeck) ? g.gorevDeck : []).map(String).filter((id) => gorevPool.includes(id));
    if (kendi) base.ozel = ozel;
  }
  if (g.phase === 'wheel' || g.phase === 'card' || g.phase === 'play' || g.phase === 'vote') {
    const cur = fixTurn(g.current              , true);
    if (!cur) return null;
    // Çarklı türlerde card ve play evreleri yok: oynanan tur çarka döner (okuma/süre baştan; çark yeniden çevrilir). Metni oku'da play karta döner.
    const phase = cark && g.phase !== 'vote' ? 'wheel' : g.phase === 'play' ? 'card' : g.phase;
    return { ...base, current: g.phase === 'vote' ? cur : { ...cur, endedBy: null }, phase };
  }
  if (g.phase === 'turnResult' && !turns.length) return null;
  // Çarklı türlerde sıra ekranı yok: eski kayıttaki turnIntro doğrudan çarka açılır (deste yoksa turnIntro kalır, "Çarkı getir" yeniden dener).
  if (cark && g.phase === 'turnIntro' && base.turnIndex < meslekTotalTurns(base)) return meslekCark(base, tersKartlar);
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

/**
 * Doğaçlama turu açılışı: meslek ve görev ayrı destelerden çekilir, çarkın 8 dilimi kurulur (sonuç + 7 başka meslek, karışık).
 * Deste biterse havuzdan yeniden karıştırılır (kurulum doğrulaması normalde buna izin vermez; bozuk kayıtta oyun kilitlenmesin).
 */
function meslekCark(g            , tersKartlar             = TERS_KARTLAR)             {
  let rng = g.rng;
  let deck = g.deck;
  if (meslekTers(g.settings)) {
    // Ters Üslup: Ters kart destesinden çekilir (tekrar etmez; biterse havuzdan karışır); kazanan dilim kartın üslubudur, diğer 7 dilim başka üsluplardır.
    if (!deck.length) [deck, rng] = shuffle(g.pool, rng);
    const uPool = g.uslupPool ?? [];
    const cardId = deck[0];
    const kazanan = tersKartlar.find((k) => k.id === cardId)?.uslup;
    if (!cardId || !kazanan || !uPool.length) return g;
    const [others, rng2] = shuffle(uPool.filter((id) => id !== kazanan), rng);
    const dilim = [kazanan, ...others.slice(0, MESLEK_DILIM - 1)];
    for (let i = 0; dilim.length < MESLEK_DILIM; i++) dilim.push(uPool[i % uPool.length]); // üslup sayısı 8'den azsa dilimler tekrar eder
    const [dilimler, rng3] = shuffle(dilim, rng2);
    const turn             = { index: g.turnIndex, actorId: meslekActorId(g), cardId, voterIds: [], votes: [], endedBy: null, dilimler, sonuc: dilimler.indexOf(kazanan) };
    return { ...g, rng: rng3, deck: deck.slice(1), current: turn, phase: 'wheel' };
  }
  let gorevDeck = g.gorevDeck ?? [];
  if (!deck.length) [deck, rng] = shuffle(g.pool, rng);
  if (!gorevDeck.length) [gorevDeck, rng] = shuffle(g.gorevPool ?? [], rng);
  if (!deck.length || !gorevDeck.length) return g;
  const [cardId, ...rest] = deck;
  const [gorevId, ...gorevRest] = gorevDeck;
  const [others, rng2] = shuffle(g.pool.filter((id) => id !== cardId), rng);
  const dilim = [cardId, ...others.slice(0, MESLEK_DILIM - 1)];
  for (let i = 0; dilim.length < MESLEK_DILIM; i++) dilim.push(g.pool[i % g.pool.length]); // havuz 8'den küçükse dilimler tekrar eder
  const [dilimler, rng3] = shuffle(dilim, rng2);
  const turn             = { index: g.turnIndex, actorId: meslekActorId(g), cardId, voterIds: [], votes: [], endedBy: null, gorevId, dilimler, sonuc: dilimler.indexOf(cardId) };
  return { ...g, rng: rng3, deck: rest, gorevDeck: gorevRest, current: turn, phase: 'wheel' };
}

/** `tersKartlar`: Ters Üslup kazanan dilim aramasında kullanılan deste (varsayılan gerçek veri; testler yapay deste verir). */
export function meslekReduce(g            , a              , tersKartlar             = TERS_KARTLAR)             {
  const cur = g.current;
  switch (a.type) {
    case 'openCard': {
      if (g.phase === 'turnIntro' && meslekCarkli(g.settings)) return meslekCark(g, tersKartlar);
      if (g.phase !== 'turnIntro' || !g.deck.length) return g;
      const [first, ...rest] = g.deck;
      const turn             = { index: g.turnIndex, actorId: meslekActorId(g), cardId: first, voterIds: [], votes: [], endedBy: null };
      return { ...g, deck: rest, current: turn, phase: 'card' };
    }
    case 'start':
      if (!cur || (g.phase !== 'card' && !(g.phase === 'wheel' && meslekDoga(g.settings)))) return g;
      return { ...g, phase: 'play' };
    case 'finish':
      // Ters Üslup: sayaç yok; çark durunca "Puanla" doğrudan wheel -> vote (Doğaçlama ve Metni oku'da yalnız play'den bitirilir).
      if (!cur || !(g.phase === 'play' || (g.phase === 'wheel' && meslekTers(g.settings)))) return g;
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
      if (meslekCarkli(g.settings)) {
        const acik = meslekCark({ ...g, current: null }, tersKartlar);
        if (acik.phase === 'wheel') return acik; // sıra ekranı yok: tur doğrudan çarkta açılır
      }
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
export function meslekSkipResult(g            , tersKartlar             = TERS_KARTLAR)             {
  return g.phase === 'turnResult' ? meslekReduce(g, { type: 'nextTurn' }, tersKartlar) : g;
}
