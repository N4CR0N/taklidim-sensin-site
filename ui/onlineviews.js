// Online ekranlar: oda kur / katıl, lobi, bekleme ekranları ve oyun ekranlarının "bu telefon kim" bağlamı.
                                     
                                                  
import { MAX_MEMBERS } from '../online/room.js?v=ada3a6b2';
import { avatar, changeField, degisimNotu, esc, foldBox, primary, screen, secondary, seg, TEAM_COLORS } from './common.js?v=ada3a6b2';
import { turnsPerPlayer } from '../engine/rules.js?v=ada3a6b2';
import { validateSetup } from '../engine/team.js?v=ada3a6b2';
import { validateTone } from '../engine/tone.js?v=ada3a6b2';
import { validateQuick } from '../engine/quickrole.js?v=ada3a6b2';
import { KURALLAR,                } from '../data/kurallar.js?v=ada3a6b2';
import { hizliAlani, hizliNotu, kisiYazisi, lobiKarti, OYUNLAR, oyunaUyar, takimAdi, takimAlani, takimBasligi, takimNotu, tonAlani, tonNotu } from './setupviews.js?v=ada3a6b2';
                                          

/** Oyun ekranlarının ihtiyaç duyduğu online bağlam. Tek telefonda null. */
                            
                                                        
                                                               
                                                                
                  
                            
                         
                     
                           
                              
 

export function ctxOf(ui    )                   {
  const o = ui.online;
  const r = o?.room;
  if (!o || !r) return null;
  const online                          = {};
  for (const [pid, mid] of Object.entries(r.seats)) online[pid] = !!r.members.find((m) => m.id === mid)?.online;
  return {
    me: r.you.pid,
    priv: r.you.privileged,
    online,
    voted: r.voted,
    confirmFor: r.confirmFor,
    proxyAs: o.proxyAs,
    proxyOpen: o.proxyOpen,
    proxyPick: o.proxyPick,
    voteOpenedAt: r.voteOpenedAt,
  };
}

const STATUS_TEXT                         = {
  connecting: 'Bağlanıyor…',
  retrying: 'Bağlantı koptu, yeniden deneniyor…',
  closed: 'Bağlantı kapalı',
};

/** Bağlantı sorunu varsa ekranın üstünde ince bir şerit. */
export function netBanner(ui    )         {
  const s = ui.online?.status;
  if (!s || s === 'open') return '';
  return `<div class="net-banner ${s}">${esc(STATUS_TEXT[s] ?? '')}</div>`;
}

/** Kopan oyuncunun yerini jetonsuz isteyen kişinin beklediği ekran. Oda hakkında hiçbir şey göstermez. */
export function onayBekleView(ad        )         {
  return screen({
    kind: 'KURULUM',
    title: 'Onay bekleniyor',
    back: 'istekVazgec',
    cls: 'is-dark',
    body: `<div class="gate"><div class="who sm">${esc(ad)}</div><div class="dots"><span></span><span></span><span></span></div>
      <p>Bu ad odada kayıtlı. Odadakilerden biri kabul edince yerine geçersin.</p><p class="hint">2 dakika içinde yanıt gelmezse istek düşer.</p></div>`,
    footer: '<button class="btn outline" data-act="istekVazgec">Vazgeç</button>',
  });
}

/**
 * Yetkiliye giden yer isteği. Ekranın üst çubuğunun üstünde durur: sahne, sayaç ve oy düğmeleri çubukta olmadığından örtülmez,
 * sayfa akışına girmediğinden hiçbir şey kaymaz. Geri düğmesi açıkta kalır.
 */
export function yerIstegi(ui    )         {
  const [q, ...diger] = ui.online?.status === 'open' ? (ui.online.room?.joinRequests ?? []) : [];
  if (!q) return '';
  const dugme = (ok        , ad        )         => `<button class="${ok ? 'evet' : ''}" data-act="istekYanit" data-id="${esc(q.id)}" data-ok="${ok}">${ad}</button>`;
  return `<div class="yer-istegi ${ui.view === 'lobby' ? 'sabit' : ''}" role="status">
    <p><b>${esc(q.name)}</b><span>olarak girmek isteyen var${diger.length ? ` (+${diger.length})` : ''}</span></p>${dugme('1', 'Kabul et')}${dugme('', 'Reddet')}</div>`;
}

export function onlineHomeView(ui    , saved                  , hasServer         )         {
  const f = ui.form;
  if (ui.online?.waiting) return onayBekleView(f.name.trim());
  const err = ui.online?.error ?? null;
  const busy = !!ui.online && !ui.online.room && ui.online.status !== 'closed';
  return screen({
    kind: 'KURULUM',
    title: 'Online oyna',
    back: 'onlineBack',
    help: 'Herkes kendi telefonuyla taklidimsensin.app adresinden aynı odaya katılır. Gizli oylar ve taklit seçimi yalnız sahibinin ekranında görünür.',
    body: `${!hasServer ? '<div class="error">Oda sunucusu bu sürümde ayarlı değil. Şimdilik tek telefonla oynayabilirsin.</div>' : ''}
      ${saved ? `<div class="card"><b>${esc(saved.code)} odasına geri dön</b><p class="hint">${esc(saved.name)} olarak katılmıştın.</p>
        <div class="row" style="margin-top:10px">${primary('Odaya dön', 'onlineRejoin')}</div>
        <button class="btn ghost" data-act="onlineForget">Bu odayı unut</button></div>` : ''}
      <div class="field"><label>Adın</label>
        <div class="pl"><input data-in="oname" value="${esc(f.name)}" placeholder="Oyunda görünecek ad" maxlength="16" autocomplete="nickname" enterkeyhint="done"></div></div>
      <div class="card"><h3 class="card-h"><span class="ic t-coral">+</span>Oda kur</h3><p class="hint">Kodu arkadaşlarına söyle ya da bağlantıyı paylaş.</p>
        <div style="margin-top:10px">${primary('Yeni oda kur', 'onlineCreate', busy || !hasServer ? 'disabled' : '')}</div></div>
      <div class="card"><h3 class="card-h"><span class="ic t-teal">#</span>Odaya katıl</h3><p class="hint">Arkadaşının söylediği 4 harfli kodu yaz.</p>
        <div class="pl" style="margin-top:8px"><input data-in="ocode" class="code-in" value="${esc(f.code)}" placeholder="KOD" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go"></div>
        <div style="margin-top:10px"><button class="btn teal" data-act="onlineJoin" ${busy || !hasServer ? 'disabled' : ''}>Katıl</button></div></div>
      ${busy ? '<p class="hint center">Bağlanıyor…</p>' : ''}
      ${err ? `<div class="error">${esc(err)}</div>` : ''}`,
  });
}

function shareBlock(r          , link        )         {
  return `<div class="room-code kisa"><div><span class="lbl">ODA KODU</span><span class="code">${esc(r.code)}</span></div>
    <button class="btn outline small" data-act="share">Bağlantıyı paylaş</button>
    <p class="hint">${esc(link)}</p></div>`;
}

const LOBI_OYUNLARI              = ['team', 'quick', 'tone'];

/** Oyun şu an neden başlamaz: sunucunun başlatma denetimiyle aynı sırada, kişi sayısı önce. Engel yoksa boş. */
export function baslatmaEngeli(r          )         {
  const L = r.lobby;
  const n = r.members.length;
  if (!oyunaUyar(L.mode, n)) {
    const [az, cok] = OYUNLAR[L.mode].sinir;
    return `${KURALLAR[L.mode].baslik} ${az === cok ? kisiYazisi(L.mode).replace('kişi', 'kişiyle') : n < az ? `en az ${az} kişiyle` : `en çok ${cok} kişiyle`} oynanır; odada ${n} kişi var.`;
  }
  const names = r.members.map((m) => m.name);
  if (L.mode === 'tone') return validateTone({ names, settings: L.tone }) ?? '';
  if (L.mode === 'quick') return validateQuick({ ...L.quick, names: [names[0], names[1]] }) ?? '';
  const takimsiz = r.members.filter((m) => m.team >= L.teamNames.length);
  if (takimsiz.length) return `${takimsiz.map((m) => m.name).join(', ')} bir takım seçmeli.`;
  const teams = L.teamNames.map((name, i) => ({ name, players: r.members.filter((m) => m.team === i).map((m) => m.name) }));
  const eksik = teams.find((t) => t.players.length < 2);
  if (eksik) return `${eksik.name}: en az 2 kişi gerekir, şimdi ${eksik.players.length} kişi var.`;
  return validateSetup({ teams, settings: L.team }) ?? '';
}

const ILISKI                     = [['ebeveyn', 'Ebeveyn-Evlat'], ['arkadas', 'Arkadaş'], ['partner', 'Partner']];

/** Seçili ayarların tek satırlık özeti: katılanda oyun kartının altında. */
function ayarOzeti(L                   )         {
  if (L.mode === 'team') return [`${L.teamNames.length} takım`, takimAdi('length', L.team), ...KATLI_TAKIM.map((k) => takimAdi(k, L.team))].join(' · ');
  if (L.mode === 'tone') return `oyuncu başına ${L.tone.rounds} tur · ${tonOzeti(L)}`;
  return `${ILISKI.find(([v]) => v === L.quick.relation) [1]} · ${hizliOzeti(L)}`;
}
const KATLI_TAKIM = ['roleSelect', 'levelMode', 'timing', 'scoring', 'writing']         ;
const tonOzeti = (L                   )         =>
  `${L.tone.toneCount} ton · ${L.tone.toneSec === null ? 'süresiz' : `ton başına ${L.tone.toneSec} sn`} · ${L.tone.change === 'one' ? '1 değiştirme hakkı' : L.tone.change === 'locked' ? 'tonlar kilitli' : 'serbest değiştirme'}`;
const hizliOzeti = (L                   )         => `taklit ${L.quick.imitation ? 'açık' : 'kapalı'} · ${L.quick.durationSec} sn`;

/** Katılanın gördüğü ayarlar: kapalıyken tek düğme, dokununca her ayarın seçili değeri ve kurandaki açıklaması. */
function katilanAyarlari(r          , acik         )         {
  const L = r.lobby;
  const satir = (ad        , deger        , not = '')         => `<p class="hint"><b>${ad}: ${esc(deger)}</b>${not ? `<br>${esc(not)}` : ''}</p>`;
  let ic        ;
  if (L.mode === 'team') {
    ic = satir('Takım sayısı', String(L.teamNames.length)) + (['length', ...KATLI_TAKIM]         ).map((k) => satir(takimBasligi(k), takimAdi(k, L.team), takimNotu(k, L.team))).join('');
  } else if (L.mode === 'tone') {
    const t = L.tone;
    ic = satir('Oyuncu başına tur', String(t.rounds), tonNotu('rounds', t)) + satir('Ton sayısı', `${t.toneCount} ton`, tonNotu('toneCount', t)) + satir('Ton süresi', t.toneSec === null ? 'Kapalı' : `${t.toneSec} sn`, tonNotu('toneSec', t))
      + satir('Ton değiştirme', t.change === 'one' ? '1 hak' : t.change === 'locked' ? 'Kilitli' : 'Serbest', degisimNotu(t.change));
  } else {
    const q = L.quick;
    ic = satir('Kim kimle?', ILISKI.find(([v]) => v === q.relation) [1], q.relation === 'ebeveyn' ? `Ebeveyn: ${r.members[q.parentIndex]?.name ?? `${q.parentIndex + 1}. oyuncu`}` : '')
      + satir('Karşılıklı taklit', q.imitation ? 'Açık' : 'Kapalı', hizliNotu('imitation', q)) + satir('Sahne süresi', `${q.durationSec} sn`, hizliNotu('durationSec', q));
  }
  return foldBox(acik, 'lobiMore', 'Ayarlar', ayarOzeti(L), `${ic}<p class="hint">Ayarları odayı kuran seçer.</p>`);
}

/** Kuranın ayarları: her oyunda sık değişen açıkta, kalanı "Diğer ayarlar" altında. */
function lobiAyarlari(r          , acik         )         {
  const L = r.lobby;
  const n = r.members.length;
  const kat = (ozet        , ic        )         => foldBox(acik, 'lobiMore', 'Diğer ayarlar', ozet, ic);
  if (L.mode === 'team') {
    const per = turnsPerPlayer(L.team.length, L.team.freeTurns);
    return `<div class="field"><label>Takım sayısı</label>${seg('teamCount', [['2', '2'], ['3', '3'], ['4', '4']], String(L.teamNames.length), 'oset')}</div>
      ${takimAlani('length', L.team, 'oset')}
      ${kat(KATLI_TAKIM.map((k) => takimAdi(k, L.team)).join(' · '), KATLI_TAKIM.map((k) => takimAlani(k, L.team, 'oset')).join(''))}
      <p class="hint">${n} oyuncu × ${per} tur = ${n * per} sahne</p>`;
  }
  if (L.mode === 'tone')
    return `${tonAlani('rounds', L.tone, 'oset')}
      ${kat(tonOzeti(L), `${tonAlani('toneCount', L.tone, 'oset')}${tonAlani('toneSec', L.tone, 'oset')}${changeField(L.tone.change, 'oset')}`)}
      <p class="hint">${n} oyuncu × ${L.tone.rounds} tur = ${n * L.tone.rounds} tur</p>`;
  const ad = (i        )         => r.members[i]?.name ?? `${i + 1}. oyuncu`;
  return `<div class="field"><label>Kim kimle?</label>${seg('relation', ILISKI, L.quick.relation, 'oset')}</div>
    ${L.quick.relation === 'ebeveyn' ? `<div class="field"><label>Ebeveyn kim?</label>${seg('parentIndex', [['0', ad(0)], ['1', ad(1)]], String(L.quick.parentIndex), 'oset')}</div>` : ''}
    ${kat(hizliOzeti(L), hizliAlani('imitation', L.quick, 'oset') + hizliAlani('durationSec', L.quick, 'oset'))}`;
}

export function lobbyView(ui    , link        )         {
  const r = ui.online .room ;
  const L = r.lobby;
  const me = r.you;
  const priv = me.privileged;
  const dot = (on         ) => `<span class="dot ${on ? 'on' : ''}" title="${on ? 'bağlı' : 'bağlı değil'}"></span>`;
  const memberRow = (m                             , color        ) =>
    `<div class="member">${avatar(m.name, color)}<span class="nm">${esc(m.name)}${m.id === me.id ? ' <small>(sen)</small>' : ''}${m.id === r.hostId ? ' <small>★ kuran</small>' : ''}</span>${dot(m.online)}
      ${priv && m.id !== me.id ? `<button class="x" data-act="kick" data-id="${m.id}" aria-label="Çıkar">×</button>` : ''}</div>`;
  let people = '';
  if (L.mode === 'team') {
    people = L.teamNames
      .map((tn, i) => {
        const ms = r.members.filter((m) => m.team === i);
        const mine = r.members.find((m) => m.id === me.id)?.team === i;
        return `<div class="team-box" style="--c:${TEAM_COLORS[i]}">
          <div class="team-head"><span class="avatar sm" style="--c:${TEAM_COLORS[i]}">${'ABCD'[i]}</span>
            ${priv ? `<input data-in="lteam" data-t="${i}" value="${esc(tn)}" maxlength="18" aria-label="Takım adı">` : `<b class="team-name">${esc(tn)}</b>`}<span class="count">${ms.length}</span></div>
          ${ms.map((m) => memberRow(m, TEAM_COLORS[i])).join('') || '<p class="hint">Henüz kimse yok</p>'}
          ${mine ? '' : `<button class="add" data-act="myTeam" data-t="${i}">+ Bu takıma geç</button>`}</div>`;
      })
      .join('');
  } else {
    people = `<div class="card">${r.members.map((m, i) => memberRow(m, TEAM_COLORS[i % 4])).join('')}</div>`;
  }
  const n = r.members.length;
  // Katılan yalnız seçili oyunu görür; kuran üç karttan birine basarak oyunu değiştirir.
  const oyun = priv
    ? `<div class="field"><label>Oyun</label><div class="oy-liste">${LOBI_OYUNLARI.map((m) => lobiKarti(m, n, m === L.mode, true)).join('')}</div></div>`
    : `<div class="field"><label>Oyun</label>${lobiKarti(L.mode, n, true, false)}</div>${katilanAyarlari(r, !!ui.fold.lobiMore)}`;
  const engel = baslatmaEngeli(r);
  const neden = engel ? `<p class="hint center lobi-neden" role="status">${esc(engel)}</p>` : '';
  const err = ui.online?.error;
  return (
    netBanner(ui) +
    screen({
      kind: 'KURULUM',
      title: 'Oda',
      back: 'onlineBack',
      right: `${r.members.length}/${MAX_MEMBERS}`,
      help: 'Herkes kendi telefonundan katılır. Takımlıda takımını kendin seç; masada takımlar dönüşümlü otursun. Gizli oylar yalnız sunucuda tutulur.',
      body: `${shareBlock(r, link)}
        ${oyun}
        ${people}
        ${priv ? lobiAyarlari(r, !!ui.fold.lobiMore) : ''}
        ${err ? `<div class="error">${esc(err)}</div>` : ''}`,
      footer: priv
        ? `${primary('Oyunu başlat', 'onlineStart')}${neden || '<p class="hint center">Herkes katılınca başlat.</p>'}`
        : `${neden || '<p class="hint center">Odayı kuranın oyunu başlatması bekleniyor…</p>'}${secondary('Odadan çık', 'sheet', 'data-v="onlineLeave"')}`,
    })
  );
}

/** Başkasının gizli adımını bekleyen ekran. */
export function waitScreen(o                                                                                                                        )         {
  return screen({
    kind: 'MASA',
    title: o.title,
    back: o.back,
    help: o.help,
    cls: 'is-dark',
    body: `<div class="gate">${o.who ? `${avatar(o.who.name, o.who.color, 'lg')}<div class="who sm">${esc(o.who.name)}</div>` : ''}
      <div class="dots"><span></span><span></span><span></span></div>${o.lines}</div>`,
    footer: o.footer,
  });
}

export function leaveSheet(ui    )         {
  if (ui.sheet !== 'onlineLeave') return '';
  const inGame = !!(ui.online?.room?.game ?? ui.online?.room?.tone);
  return `<div class="overlay" data-act="closeSheet"><div class="sheet" data-stop><h2>${inGame ? 'Ana menüye dön?' : 'Odadan çık?'}</h2>
    <p>${inGame ? 'Oyun diğerleri için sürer. Menüden “Odaya dön” ile geri gelebilirsin; sen yokken odayı kuran senin yerine oy verebilir.' : 'Odadan çıkarsın; kodla yeniden katılabilirsin.'}</p>
    ${inGame ? primary('Ana menü', 'onlineDetach') : `<button class="btn danger" data-act="onlineLeave">Odadan çık</button>`}
    ${secondary('Vazgeç', 'closeSheet')}</div></div>`;
}
