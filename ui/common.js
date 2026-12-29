// Ortak arayüz yardımcıları: kaçış, sayı biçimi, ekran iskeleti, çark, sayaç halkası, kürsü, Sınır Listesi.
import { BOUNDARIES, BOUNDARY_ASK } from '../data/boundaries.js?v=ada3a6b2';
import { gorevKirp } from '../kamera/saf.js?v=ada3a6b2';

export const esc = (s         )         =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]          );

/**
 * Kalın replik: önce tam kaçış, sonra YALNIZ `**...**` çiftleri <strong class="line"> olur.
 * Kaçışlı metinde etiket oluşamaz (iç içe HTML yok); eşleşmeyen `**` ve boş `****` düz kalır.
 */
export const boldLine = (s         )         => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong class="line">$1</strong>');

/** Hızlı oy: her oylayıcı için satır (ad + 1-10 düğmeleri). Seçim `data-act="qscore"` ile ui.qscores'a yazılır. */
export function quickVoteRows(rows                                   , scores                   )         {
  return `<div class="qv">${rows
    .map((r, i) => {
      const sc = scores[i] ?? null;
      return `<div class="qv-row${sc === null ? '' : ' done'}"><div class="qv-who">${avatar(r.name, r.color, 'xs')}<span class="qv-nm">${esc(r.name)}</span><b class="qv-sc">${sc ?? '–'}</b></div>
        <div class="qv-grid">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button class="${sc === n ? 'on' : ''}" data-act="qscore" data-i="${i}" data-v="${n}" aria-label="${esc(r.name)} ${n} puan">${n}</button>`).join('')}</div></div>`;
    })
    .join('')}</div>`;
}

/** Hızlı oy başlığı: kimin puanlandığı + ölçek (iki satır, kırılmadan). */
export const qvHead = (who        )         =>
  `<div class="qv-head"><b>${esc(who)}</b><span>1 zayıf · 10 muhteşem</span></div>`;

/** Hızlı oy ilerlemesi ("Puanla" altında): kaç kişi puan girdi; boşken de ne yapılacağını söyler. */
export const qvProgress = (filled        , total        )         =>
  `<p class="hint center qv-prog">${filled === total ? 'Herkes puan verdi' : `${filled} / ${total} kişi puan verdi`}</p>`;

export const fmt1 = (n        )         => n.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const upper = (s        )         => s.toLocaleUpperCase('tr');

                                                      

                             
                   
                 
                            
                                                           
                
               
                  
               
                                                                          
                  
                                                                                                                                     
                  
 

/** Kamera düğmesi (görev metni gizli bir <span> içinde: öznitelikte olsaydı sürpriz turunun iskelet karşılaştırması bozulurdu): 44x44, altbilginin sağ üst köşesinde mutlak konumlu (CSS .kam-ac); yalnız cihazda kamera varsa görünür (html.kam-var). */
export const kameraDugmesi = (gorev        )         =>
  `<button class="kam-ac" data-act="kameraAc" aria-label="Kendini kaydet"><span class="kam-gorev" hidden>${esc(gorevKirp(gorev))}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l1.6-2h6.8L17 7h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>`;

/** Her ekran: üst çubuk (geri, başlık, ?), gövde, altta sabit ana buton alanı (s.26). */
export function screen(o            )         {
  const helpBtn = o.help ? `<button class="icon" data-act="toggleHelp" aria-label="Kural">?</button>` : '<span class="icon-space"></span>';
  return `
  <div class="screen ${o.cls ?? ''} kind-${o.kind === 'GİZLİ' ? 'secret' : o.kind === 'MASA' ? 'table' : 'setup'}">
    <header class="bar">
      ${o.back ? `<button class="icon" data-act="${o.back}" aria-label="Geri">‹</button>` : '<span class="icon-space"></span>'}
      <div class="bar-title">${o.title ? esc(o.title) : ''}</div>
      <div class="bar-right">${o.right ? `<span>${esc(o.right)}</span>` : ''}${helpBtn}</div>
    </header>
    ${o.help ? `<div class="help" role="note"><b>Kural</b> ${o.help}${boundsBlock()}</div>` : ''}
    <main class="body">${o.body}</main>
    ${o.footer ? `<footer class="foot">${o.kamera ? kameraDugmesi(o.kamera) : ''}${o.footer}</footer>` : ''}
    ${o.noTag ? '' : `<div class="kind-tag">${o.kind}</div>`}
  </div>`;
}

export const primary = (label        , act        , extra = '')         =>
  `<button class="btn primary" data-act="${act}" ${extra}>${esc(label)}</button>`;

export const secondary = (label        , act        , extra = '')         =>
  `<button class="btn ghost" data-act="${act}" ${extra}>${esc(label)}</button>`;

/** Gizli ekran kapısı düğmesi ("Ben X"): düz dokunuşla açılır (basılı tutma kalktı). `act`: `meme:openVote` gibi motor eylemi ya da işleyici adı. */
export const holdButton = (label        , act        )         =>
  `<button class="btn primary gate-btn" data-gate="${act}">${esc(label)}</button>`;

/** Gizli ekran kapısındaki kilit simgesi (süs değil: "bu ekran tek kişilik" işareti). */
export const lockIcon = `<svg class="lock" viewBox="0 0 48 48" aria-hidden="true"><path d="M15 21v-6a9 9 0 0 1 18 0v6" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><rect x="9" y="20" width="30" height="22" rx="6" fill="currentColor"/><circle cx="24" cy="30" r="3.2" fill="#2B1655"/><rect x="22.6" y="31" width="2.8" height="6" rx="1.4" fill="#2B1655"/></svg>`;

/** Skor çubukları (takım skoru, Hızlı Rol toplamı): en yüksek değere oranla; hepsi 0 ise çubuklar boş kalır. */
/** Skor gösterimi (kullanıcı kararı 2026-11-30): eksik ya da 'open' = turlar arasında göster; 'hidden' = oyun sonunda. */
                                          
export const scoresHidden = (x                                           )          => x?.scores === 'hidden';
/**
 * Tek telefonda oylama bitince tur sonu evresi atlanacak mı: yalnız "Gizli, sonda göster"de ve yalnız sonuç evresinde.
 * Hızlı Rol'de ayar oyunun kendisinde, öbür biçimlerde `settings` içinde. main.ts online'da bu yola girmez.
 */
export const skipsResult = (g                                                                                        )          =>
  (g.mode === 'quick' ? g.phase === 'roundResult' : g.phase === 'turnResult') && scoresHidden(g.mode === 'quick' ? g : g.settings);

/** Kurulumdaki tek satırlık "Skorlar" ayarı (Takımlı, Tek Tek, Hızlı Rol, Tek Cümle, Viral Videolar). */
export function scoresField(value                       , act        )         {
  const hidden = value === 'hidden';
  return `<div class="field"><label>Skorlar</label>${seg('scores', [['open', 'Turlar arasında göster'], ['hidden', 'Gizli, sonda göster']], hidden ? 'hidden' : 'open', act)}
    <p class="hint">${hidden ? 'Puanlar yalnız oyunun sonunda gösterilir.' : 'Puanlar her turun sonunda gösterilir.'}</p></div>`;
}

/**
 * "Diğer ayarlar" açılırı: kapalıyken yalnız başlık ve seçili değerlerin özeti görünür. Durum `ui.fold`'da tutulur
 * (seçim ekranı yeniden çizse de açık kalır); `toggleFold` işleyicisi anahtarı çevirir.
 */
export function foldBox(open         , key        , title        , summary        , inner        )         {
  return `<div class="fold-box"><button class="fold-btn${open ? ' open' : ''}" data-act="toggleFold" data-k="${esc(key)}" aria-expanded="${open}"><span>${esc(title)}<small>${esc(summary)}</small></span></button>${open ? `<div class="fold-body">${inner}</div>` : ''}</div>`;
}

export const degisimNotu = (v                                       )         =>
  v === 'one' ? 'Her turda tek değişiklik: cümle ya da ton.' : v === 'locked' ? 'Cümle ve tonlar geldiği gibi oynanır.' : 'Cümleyi ve tonları istediğin kadar değiştir.';

/** Tek Cümle "Ton değiştirme" ayarı: Serbest / 1 hak / Kilitli (alan eksikse Serbest). */
export function changeField(value                                       , act        )         {
  const v = value === 'one' || value === 'locked' ? value : 'free';
  return `<div class="field"><label>Ton değiştirme</label>${seg('change', [['free', 'Serbest'], ['one', '1 hak'], ['locked', 'Kilitli']], v, act)}
    <p class="hint">${degisimNotu(v)}</p></div>`;
}

export function scoreBars(title        , rows                                                                                )         {
  const max = Math.max(0, ...rows.map((r) => r.value));
  return `<div class="card scorebars"><h3>${esc(title)}</h3>${rows
    .map(
      (r) => `<div class="sb" style="--c:${r.color}"><span class="avatar xs${inkOn(r.color) ? ' ink' : ''}" style="--c:${r.color}">${esc(r.badge)}</span>
        <span class="sb-mid"><span class="sb-nm">${esc(r.name)}</span><span class="track"><span class="fill" style="width:${max > 0 ? Math.round((r.value / max) * 100) : 0}%"></span></span></span>
        <b class="sb-v">${esc(r.shown)}</b></div>`,
    )
    .join('')}</div>`;
}

export const TEAM_COLORS = ['var(--coral)', 'var(--teal)', 'var(--yellow)', 'var(--violet)'];

/**
 * Kişi rengi (s.31-32: galeride her oyuncu ayrı renk). Palet ve açık tonları; takım rengi avatarın halkasıdır.
 * Oturma sırasıyla verilir: yan yana iki kişi farklı renk alır.
 */
export const PERSON_COLORS = ['#FF5A5F', '#17B8A6', '#FFC93C', '#7B4BC9', '#8FE0D5', '#C2386C', '#B79BE6', '#FFB3B5'];
/** Açık zeminli renkler: harf koyu yazılır (beyaz okunmaz). */
const LIGHT = new Set(['#FF5A5F', '#17B8A6', '#FFC93C', '#8FE0D5', '#B79BE6', '#FFB3B5', 'var(--coral)', 'var(--teal)', 'var(--yellow)']);
export const inkOn = (color        )          => LIGHT.has(color);

/** Avatar: baş harf, zemin `color`. `ring` verilirse takım rengi halka (renk tek başına anlam taşımaz; takımda harf de var, s.38). */
export function avatar(name        , color        , size = '', ring = '')         {
  const ch = upper(name.trim().charAt(0) || '?');
  const cls = `avatar ${size}${inkOn(color) ? ' ink' : ''}${ring ? ' ringed' : ''}`;
  return `<span class="${cls}" style="--c:${color}${ring ? `;--r:${ring}` : ''}">${esc(ch)}</span>`;
}

// ---------- Sınır Listesi (s.5, s.8, s.38: her modda, bir dokunuş uzakta) ----------

/** Açılır Sınır Listesi: kural kutusunda ve duraklatma menüsünde. Durum tutmaz (details). */
export function boundsBlock()         {
  return `<details class="bounds"><summary><span>Sınır Listesi</span></summary>
    <ul>${BOUNDARIES.map((b) => `<li>${esc(b.text)}</li>`).join('')}</ul></details>`;
}

/** Kurulumda tek satır hatırlatma; liste aynı yerde açılır (zorunlu ayrı ekran yok). */
export const boundsLine = ()         =>
  `<details class="bounds line"><summary><span>${esc(BOUNDARY_ASK)}</span><b>Liste</b></summary>
    <ul>${BOUNDARIES.map((b) => `<li>${esc(b.text)}</li>`).join('')}</ul></details>`;

/** Ara ekran yerine ince şerit: bir önceki adımın sonucu (ör. "Mert'in sahnesi puanlandı"). Puan sayısı yazmaz. */
export function doneStrip(main        , extra = '', tone               = 'ok')         {
  return `<div class="done-strip ${tone}" role="status"><span class="ds-ic" aria-hidden="true">${tone === 'ok' ? '✓' : '↺'}</span><span class="ds-tx"><b>${esc(main)}</b>${extra ? ` <span>${esc(extra)}</span>` : ''}</span></div>`;
}

// ---------- Sayaç halkası (s.26, s.31) ----------

                           
                                                            
                
                                     
               
                                                                                        
                  
                                                                 
                       
                                         
                     
                                                        
                  
                                      
               
 

/** Tek sayaç bileşeni: hazırlık, sahne, 5 sn oy. `data-ring` ve `data-clock` sayacın her tıkında güncellenir. */
export function ring(leftMs        , totalMs        , key        , o           = {})         {
  const C = 2 * Math.PI * 90;
  const frac = o.still ? 1 : Math.max(0, Math.min(1, leftMs / totalMs));
  const warn = o.warnMs !== undefined && !o.still && leftMs <= o.warnMs;
  let mark = '';
  if (o.mark !== undefined && o.mark !== null) {
    const a = 2 * Math.PI * o.mark;
    mark = `<circle class="mk${o.markDone ? ' done' : ''}" cx="${(100 + 90 * Math.cos(a)).toFixed(1)}" cy="${(100 + 90 * Math.sin(a)).toFixed(1)}" r="9"/>`;
  }
  const arc = o.still
    ? ''
    : `<circle class="arc" data-ring="${key}" data-total="${totalMs}"${o.warnMs !== undefined ? ` data-warn="${o.warnMs}"` : ''} cx="100" cy="100" r="90" fill="none" stroke="#FF5A5F" stroke-width="14" stroke-linecap="round"
      stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - frac)).toFixed(1)}"/>`;
  return `<div class="ring${o.cls ? ` ${o.cls}` : ''}${warn ? ' warn' : ''}${o.still ? ' still' : ''}"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="trk" cx="100" cy="100" r="90" fill="none" stroke="#E8DDF5" stroke-width="14"/>
    ${arc}${mark}</svg>
    <div class="num"><span data-clock="${key}">${esc(o.text ?? String(Math.ceil(leftMs / 1000)))}</span>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</div></div>`;
}

// ---------- Kürsü (s.33: Kazanan ve Unvanlar) ----------

                            
               
                
                                               
                
                
                
               
 

/** Kürsü basamak yükseklikleri (sıra = basamak; berabere olan aynı basamakta). */
const STEP_H                         = { 1: 100, 2: 70, 3: 48 };

/** Hafif konfeti (s.33): yalnız birkaç parça, bir kez düşer; hareket azaltmada gizli. Süs değil, kazanan anı. */
const CONFETTI = Array.from({ length: 14 }, (_, i) => {
  const c = ['#FF5A5F', '#FFC93C', '#17B8A6', '#B79BE6'][i % 4];
  return `<i style="--x:${(i * 37) % 100}%;--d:${(i % 5) * 0.12}s;--c:${c};--r:${(i * 53) % 180}deg"></i>`;
}).join('');

/**
 * Bütün biçimlerin ortak final başı (s.33 "Kazanan ve Unvanlar"): KAZANAN/BERABERE, ad, 1-2-3 kürsü
 * (ortada 1, solda 2, sağda 3; iki kişide 2-1), unvan çipleri, 4. ve sonrası kürsünün altında liste.
 * Hiç puan yoksa (oyun erken bitti) kürsü yerine sade bir satır.
 */
export function finalHero(o                                                                           )         {
  const top = o.rows.slice(0, 3);
  const rest = o.rows.slice(3);
  const empty = o.rows.every((r) => r.value <= 0);
  const order = top.length >= 3 ? [1, 0, 2] : top.length === 2 ? [1, 0] : [0];
  const steps = empty
    ? '<p class="fh-empty">Puanlanan sahne olmadan bitti; kazanan yok.</p>'
    : `<div class="fh-steps n${top.length}">${order
        .map((i) => {
          const r = top[i];
          return `<div class="fh-step r${Math.min(r.rank, 3)}" style="--c:${r.color};--h:${STEP_H[Math.min(r.rank, 3)]}%">${r.badge}<span class="fh-nm">${esc(r.name)}</span><b class="fh-v">${esc(r.shown)}</b>
            <span class="fh-bar${inkOn(r.color) ? ' ink' : ''}"><i>${r.rank}</i></span></div>`;
        })
        .join('')}</div>`;
  const label = empty ? 'OYUN BİTTİ' : o.winners.length === 1 ? 'KAZANAN' : 'BERABERE';
  const restList = !empty && rest.length
    ? `<ol class="fh-rest">${rest.map((r) => `<li><span class="rk">${r.rank}</span>${r.badge}<span class="nm">${esc(r.name)}</span><b>${esc(r.shown)}</b></li>`).join('')}</ol>`
    : '';
  return `<section class="final-hero">${empty ? '' : `<div class="confetti" aria-hidden="true">${CONFETTI}</div>`}<div class="crown">${label}</div>
    ${empty ? '' : `<div class="win${o.winners.length > 1 ? ' many' : ''}">${o.winners.map(esc).join(' · ')}</div>`}
    ${steps}${restList}
    ${o.titles.length && !empty ? `<div class="titles">${o.titles.map((t) => `<span class="chip">${t}</span>`).join('')}</div>` : ''}
    ${o.note ? `<p class="hint">${esc(o.note)}</p>` : ''}</section>`;
}

/** Eşit değerler aynı sırayı alır (1, 1, 3). `values` büyükten küçüğe sıralı olmalı. */
export function ranksOf(values          )           {
  return values.map((v, i) => values.indexOf(v) + 1);
}

export function seg(name        , options                    , value        , act = 'set', pasif                         = () => false)         {
  return `<div class="seg">${options
    .map(([v, l]) => `<button class="${v === value ? 'on' : ''}" data-act="${act}" data-k="${name}" data-v="${esc(v)}"${pasif(v) ? ' disabled' : ''}>${esc(l)}</button>`)
    .join('')}</div>`;
}

// ---------- Çark (s.7) ----------

/** Sekiz dilimin hepsinde rakam (s.29-30); 7 ve 8'in altında küçük etiket. */
const SLICE_SUB = ['', '', '', '', '', '', 'JOKER', 'ZOR ROL'];
const SLICE_COLORS = ['#FF5A5F', '#17B8A6', '#FFC93C', '#7B4BC9', '#FF5A5F', '#17B8A6', '#3B1F6E', '#FFC93C'];

/** n (1-8) dilimini üstteki işaretin altına getiren açı. */
export function wheelAngleFor(n        , from        )         {
  const center = (n - 0.5) * 45;
  const base = from - (((from % 360) + 360) % 360);
  return base + 360 * 5 + (360 - center);
}

/** Dilim etiketi en çok iki satır: kelime sınırından, en uzun satır en kısa olacak biçimde bölünür. */
export function wheelLines(label        )           {
  const w = String(label ?? '').split(/\s+/).filter(Boolean);
  let best = [w.join(' ')];
  for (let i = 1; i < w.length; i++) {
    const cand = [w.slice(0, i).join(' '), w.slice(i).join(' ')];
    if (Math.max(...cand.map((x) => x.length)) < Math.max(...best.map((x) => x.length))) best = cand;
  }
  return best;
}

/** Etiketli dilim (Doğaçlama çarkı): yazı merkezden dışa, merkez yarısı okunur kalsın diye sol yarıda ters yönde. */
function wheelLabel(i        , label        , color        )         {
  const lines = wheelLines(label);
  const maxLen = Math.max(...lines.map((x) => x.length), 1);
  // İki satır dilimin dar ucunda (göbeğe yakın) komşu dilime taşar: iki satırlı yazı biraz dışarıdan başlar.
  const r0 = lines.length === 1 ? 26 : 32;
  const room = 97 - r0; // yazının merkezden dışa kullanabileceği uzunluk (çark yarıçapı 100)
  const fs = Math.min(11, Math.max(8.4, room / (0.66 * maxLen)));
  const theta = i * 45 + 22.5;
  const rad = (theta * Math.PI) / 180;
  const left = theta > 180;
  const phi = left ? theta + 90 : theta - 90;
  const pr = (phi * Math.PI) / 180;
  const up                   = [Math.sin(pr), -Math.cos(pr)];
  const fill = color === '#3B1F6E' || color === '#7B4BC9' ? '#fff' : '#23123F';
  return lines
    .map((ln, k) => {
      const u = (lines.length === 1 ? 0 : k === 0 ? 0.56 : -0.56) * fs;
      // En küçük yazı boyuna rağmen sığmayan uzun tek kelime (Resepsiyonisti gibi) harfleri sıkıştırılarak dilime sığdırılır.
      const sigdir = 0.66 * fs * ln.length > room ? ` textLength="${room.toFixed(1)}" lengthAdjust="spacingAndGlyphs"` : '';
      const x = 110 + r0 * Math.sin(rad) + u * up[0];
      const y = 110 - r0 * Math.cos(rad) + u * up[1];
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${fill}" font-size="${fs.toFixed(1)}" font-weight="900" text-anchor="${left ? 'end' : 'start'}" dominant-baseline="central"${sigdir} transform="rotate(${phi.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${esc(ln)}</text>`;
    })
    .join('');
}

/**
 * `subs` = false: başlangıç çarkı ve menü (yalnız rakam; Joker/Zor Rol orada anlamsız).
 * `labels` (8 kısa yazı): rakam yerine bu yazılar dilimlere yazılır (Meslek Doğaçlama çarkı); görünüm ve dönüş aynı.
 */
export function wheel(from        , to        , subs = true, labels           )         {
  const r = 100;
  const parts           = [];
  for (let i = 0; i < 8; i++) {
    const a0 = ((i * 45 - 90) * Math.PI) / 180;
    const a1 = (((i + 1) * 45 - 90) * Math.PI) / 180;
    const x0 = 110 + r * Math.cos(a0);
    const y0 = 110 + r * Math.sin(a0);
    const x1 = 110 + r * Math.cos(a1);
    const y1 = 110 + r * Math.sin(a1);
    const am = ((i * 45 + 22.5 - 90) * Math.PI) / 180;
    const sub = subs ? SLICE_SUB[i] : '';
    // Rakam dışta; alt etiket okuma yönünde rakamın altında (merkeze daha yakın).
    const at = (rad        )                   => [(110 + rad * Math.cos(am)).toFixed(1), (110 + rad * Math.sin(am)).toFixed(1)];
    const [lx, ly] = at(sub ? 72 : 66);
    const [sx, sy] = at(52);
    const rot = i * 45 + 22.5;
    // Koyu dilimde (mor) beyaz, açık dilimlerde koyu yazı.
    const textColor = SLICE_COLORS[i] === '#3B1F6E' || SLICE_COLORS[i] === '#7B4BC9' ? '#fff' : '#23123F';
    if (labels) {
      parts.push(`<path d="M110 110 L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${SLICE_COLORS[i]}" stroke="#FFF8EC" stroke-width="2"/>` + wheelLabel(i, labels[i] ?? '', SLICE_COLORS[i]));
      continue;
    }
    parts.push(
      `<path d="M110 110 L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${SLICE_COLORS[i]}" stroke="#FFF8EC" stroke-width="2"/>` +
        `<text x="${lx}" y="${ly}" fill="${textColor}" font-size="22" font-weight="900" text-anchor="middle" dominant-baseline="middle" transform="rotate(${rot} ${lx} ${ly})">${i + 1}</text>` +
        (sub ? `<text x="${sx}" y="${sy}" fill="${textColor}" font-size="7.6" font-weight="900" text-anchor="middle" dominant-baseline="middle" transform="rotate(${rot} ${sx} ${sy})">${sub}</text>` : ''),
    );
  }
  return `<div class="wheel-wrap"><div class="wheel-pin"></div>
    <svg class="wheel" viewBox="0 0 220 220" data-wheel data-from="${from}" data-to="${to}" style="transform:rotate(${from}deg)" aria-hidden="true">
      ${parts.join('')}<circle cx="110" cy="110" r="16" fill="#FFF8EC"/></svg></div>`;
}

/** Seviye etiketleri (kullanıcı 30 Kasım: "Hayalperest" yerine Kolay / Orta / Zor). İç kimlikler aynı: basit, orta, hayal. */
export const LEVEL_LABEL                         = { basit: 'Kolay', orta: 'Orta', hayal: 'Zor' };

// ---------- Türkçe ek (kişi adları için) ----------

const V = 'aeıioöuü';
function lastVowel(w        )         {
  const s = w.toLocaleLowerCase('tr');
  for (let i = s.length - 1; i >= 0; i--) if (V.includes(s[i])) return s[i];
  return 'e';
}
const endsVowel = (w        )          => V.includes(w.slice(-1).toLocaleLowerCase('tr'));
const four                         = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' };

/** İlgi hâli: Ayşe'nin, Can'ın */
export const gen = (n        )         => `${n}'${endsVowel(n) ? 'n' : ''}${four[lastVowel(n)]}n`;
/** Bulunma: Ali'de, Mert'te, Hasan'da */
export const loc = (n        )         => {
  const hard = 'pçtkfhsşPÇTKFHSŞ'.includes(n.slice(-1));
  return `${n}'${hard ? 't' : 'd'}${'aıou'.includes(lastVowel(n)) ? 'a' : 'e'}`;
};
/** Yönelme: Eda'ya, Mert'e */
export const dat = (n        )         => `${n}'${endsVowel(n) ? 'y' : ''}${'aıou'.includes(lastVowel(n)) ? 'a' : 'e'}`;
/** Belirtme: Ayşe'yi, Can'ı */
export const acc = (n        )         => `${n}'${endsVowel(n) ? 'y' : ''}${four[lastVowel(n)]}`;

/** Ekranın büyük adı. Uzun tek sözcük (15-16 harfli ad) son harfini alta atmasın diye küçülür. */
export const buyukAd = (metin        , sinif = '')         =>
  `<div class="big-name${metin.split(/\s+/).some((s) => s.length > 11) ? ' uzun' : ''}${sinif ? ` ${sinif}` : ''}">${esc(metin)}</div>`;
