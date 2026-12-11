// Kendin Yaz Oynat (KYO) yazma ekranı ve form yardımcıları (s.14).
                                                   
                                              
import { avatar, esc, gen, LEVEL_LABEL, primary, screen } from './common.js?v=ea45c196';
import { KYO_DURATION_MIN, KYO_ROLE_MAX, KYO_SITUATION_MAX, KYO_TITLE_MAX, validateKyo } from '../engine/kyo.js?v=ea45c196';
                                                 
import { player, totalTurns } from '../engine/team.js?v=ea45c196';
import { kyoWriteSeconds } from '../engine/timing.js?v=ea45c196';
import { readSaved } from './kyostore.js?v=ea45c196';
                                                  
import { waitScreen } from './onlineviews.js?v=ea45c196';

export const KYO_HELP =
  'Takım arkadaşları Ana Oyuncu için bir senaryo yazar: başlık, olay ve (isteğe bağlı) 6 rol; 2 dakika (yeniden yazımda 1 dk). Ana Oyuncu bakmasın. Beğenmezse 1 kez Veto der; rakiplerin çoğu "Haksız" derse de bir kez yeniden yazılır.';

/** Yazma ekranındaki kısa kısıt hatırlatması (PDF s.14 "Kısıtlar", kısaltılmış). */
export const KYO_RULES = 'Gerçek kişi sırları, hakaret ve kırıcı kişisel konu yok. Olay seviyeye uygun, roller oynanabilir olsun.';

const mmss = (ms        )         => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * Okuma ekranında tek satır "Haksız Senaryo" oyu (s.14, tek telefon): rakipler adlarına dokunur, çoğunluk olunca motor
 * yeniden yazmaya döner. Online'da gösterilmez (eylem sunucuda henüz yok); turda bir kez, yeniden yazılan senaryoda yok.
 */
export function kyoUnfairRow(g          , on                  )         {
  const t = g.current;
  if (on || !t?.custom || t.unfairUsed) return '';
  const rivals = g.players.filter((p) => p.teamId !== player(g, t.actorId).teamId);
  const votes = t.unfairVotes ?? [];
  const chips = rivals
    .map((p) => `<button class="btn small ${votes.includes(p.id) ? '' : 'outline'}" data-act="kyoUnfair" data-v="${esc(p.id)}">${votes.includes(p.id) ? '✓ ' : ''}${esc(p.name)}</button>`)
    .join('');
  return `<div class="row kyo-unfair"><span class="hint">Haksız Senaryo? Rakipler dokunsun (${votes.length}/${rivals.length}, çoğunluk yeniden yazdırır):</span>${chips}</div>`;
}

/** Formdan motorun beklediği girdi. Roller kapalıyken hiç gönderilmez (rolsüz senaryo). */
export function kyoInput(k         )           {
  return { title: k.title, situation: k.situation, ...(k.rolesOpen ? { roles: k.roles } : {}) };
}

const touched = (k         )          => !!(k.title.trim() || k.situation.trim() || (k.rolesOpen && k.roles.some((r) => r.trim())));

/** Canlı hata metni: form boşken uyarı çıkmaz (ama Gönder yine kapalı kalır). */
export function kyoLiveError(k         )                {
  return validateKyo(kyoInput(k));
}

const cnt = (s        , max        )         => `${Array.from(s).length}/${max}`;

/** Gönder düğmesi, hata ve sayaçları yeniden çizmeden günceller (yazarken odak kaybolmasın). */
export function refreshKyoForm(root             , k         )       {
  const err = kyoLiveError(k);
  const box = root.querySelector             ('[data-kyo-err]');
  if (box) {
    box.textContent = touched(k) && err ? err : '';
    box.hidden = !(touched(k) && err);
  }
  const btn = root.querySelector                   ('[data-kyo-submit]');
  if (btn) btn.disabled = !!err;
  const set = (key        , text        ) => {
    const el = root.querySelector             (`[data-count="${key}"]`);
    if (el) el.textContent = text;
  };
  set('title', cnt(k.title, KYO_TITLE_MAX));
  set('situation', cnt(k.situation, KYO_SITUATION_MAX));
}

/** Bu telefon senaryoyu yazabilir mi, ve kimin adına (vekil). Tek telefonda her zaman. */
export function kyoWriter(g          , on                  )                               {
  if (!on) return { can: true, as: '' };
  const t = g.current ;
  const actor = player(g, t.actorId);
  const mates = g.players.filter((p) => p.teamId === actor.teamId && p.id !== actor.id);
  if (on.me && mates.some((m) => m.id === on.me)) return { can: true, as: '' };
  // Takım arkadaşlarının hiçbiri bağlı değilse odayı kuran onların adına yazar.
  if (on.priv && mates.length && mates.every((m) => !on.online[m.id])) return { can: true, as: mates[0].id };
  return { can: false, as: '' };
}

export function kyoWriteView(ui    , g          , on                  , back        , teamColor        )         {
  const t = g.current ;
  const actor = player(g, t.actorId);
  const w = kyoWriter(g, on);
  if (!w.can) {
    return waitScreen({
      title: 'Senaryo yazılıyor',
      back,
      help: KYO_HELP,
      who: { name: actor.name, color: teamColor },
      lines: `<p>${esc(actor.name)} için takım arkadaşları bir senaryo yazıyor.</p><p class="muted">Yazılınca kart herkese açılır.</p>`,
    });
  }
  const k = ui.kyo;
  const err = kyoLiveError(k);
  const left = kyoWriteSeconds(t.rewrite) * 1000 - (Date.now() - (k.startedAt ?? Date.now()));
  const why = t.rewrite ? 'Senaryo reddedildi' : '';
  const saved = readSaved();
  const total = totalTurns(g);
  const roleInputs = k.rolesOpen
    ? `<div class="kyo-roles">${k.roles
        .map(
          (r, i) => `<div class="pl"><span class="n">${i + 1}</span><input data-in="kyoRole" data-i="${i}" value="${esc(r)}" placeholder="${i + 1}. rol" maxlength="${KYO_ROLE_MAX}" autocomplete="off" enterkeyhint="next"></div>`,
        )
        .join('')}<p class="hint">Roller ya hiç yazılmaz ya da altısı birden yazılır. Rolsüzse olayın içinde yazın; çark atlanır.</p></div>`
    : '';
  const savedList =
    k.savedOpen && saved.length
      ? `<div class="kyo-saved card flush">${saved
          .map((s, i) => `<button data-act="kyoUse" data-i="${i}"><b>${esc(s.title)}</b><span>${esc(s.situation)}</span></button>`)
          .join('')}</div>`
      : k.savedOpen
        ? '<p class="hint">Bu telefonda kayıtlı senaryo yok. Yazdıkların burada birikir.</p>'
        : '';
  return screen({
    kind: 'MASA',
    title: 'Senaryo yaz',
    right: `${Math.min(g.turnIndex + 1, total)} / ${total}`,
    back,
    help: KYO_HELP,
    body: `<div class="who-row">${avatar(actor.name, teamColor)}<div><b>${esc(gen(actor.name))} senaryosu</b>
        <span class="chip ${t.level}">${LEVEL_LABEL[t.level]} · ${KYO_DURATION_MIN[t.level]} dk</span></div></div>
      ${on ? '' : `<div class="notice">${esc(actor.name)} ekrana bakmasın.</div>`}
      <div class="notice">${why ? `${why}: yeniden yazın. ` : ''}Süre <b data-clock="kyo" class="${left <= 15_000 ? 'warn' : ''}">${left > 0 ? mmss(left) : 'Süre doldu'}</b> (${t.rewrite ? '1' : '2'} dk). Süre bitse de gönderebilirsiniz.</div>
      <p class="hint">${esc(KYO_RULES)}</p>
      <div class="kyo-form">
        <div class="field"><label>Başlık <span class="count" data-count="title">${cnt(k.title, KYO_TITLE_MAX)}</span></label>
          <div class="pl"><input data-in="kyoTitle" value="${esc(k.title)}" placeholder="Örn. Kayıp düğün yüzüğü" maxlength="${KYO_TITLE_MAX}" autocomplete="off" enterkeyhint="next"></div></div>
        <div class="field"><label>Olay <span class="count" data-count="situation">${cnt(k.situation, KYO_SITUATION_MAX)}</span></label>
          <textarea data-in="kyoSit" rows="5" maxlength="${KYO_SITUATION_MAX}" placeholder="Ne oluyor? Kim nerede? Sorun ne?">${esc(k.situation)}</textarea></div>
        <div class="row kyo-toggles">
          <button class="btn outline small" data-act="kyoRoles">${k.rolesOpen ? 'Rolleri kaldır' : 'Roller ekle (isteğe bağlı)'}</button>
          <button class="btn outline small" data-act="kyoSaved">Kayıtlılardan seç${saved.length ? ` (${saved.length})` : ''}</button>
        </div>
        ${savedList}
        ${roleInputs}
        <div class="error" data-kyo-err ${touched(k) && err ? '' : 'hidden'}>${touched(k) && err ? esc(err) : ''}</div>
      </div>`,
    footer: `${primary('Senaryoyu gönder', 'submitKyo', `data-kyo-submit data-as="${esc(w.as)}" ${err ? 'disabled' : ''}`)}
      <p class="hint center">Yazdıkların bu telefonda saklanır (son 10); hesap yok.</p>`,
  });
}

