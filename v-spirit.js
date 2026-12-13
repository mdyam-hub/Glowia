'use strict';
/* ===== Spiritualité ===== */
const SP = {
  lune: ['☾', 'Calendrier lunaire', 'Phases et prochaines lunes'],
  rituels: ['✦', 'Rituels', 'Nouvelle et pleine lune'],
  astro: ['♌', 'Astrologie', 'Mon signe solaire'],
  numero: ['∞', 'Numérologie', 'Chemin de vie'],
  miroir: ['⏱', 'Heures miroirs', 'Leur signification'],
  sync: ['✺', 'Synchronicités', 'Mon carnet de signes'],
  tarot: ['🂠', 'Tarot', 'Carte du jour'],
  chakras: ['❂', 'Chakras', 'Énergies du corps'],
  medit: ['❀', 'Méditations', 'Exercices spirituels'],
  inspi: ['✉', 'Inspirations', 'Messages et cartes']
};
const spHead = k => h('div', null, back('spirit'), h('h1', null, SP[k][0] + ' ' + SP[k][1]), h('p', { class: 'muted' }, SP[k][2]));
const longD = d => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

function spLune() {
  const a = moonAge(), [name, ic] = moonPhase(a);
  const nn = nextMoon(0), fm = nextMoon(0.5);
  const illum = Math.round((1 - Math.cos(2 * Math.PI * a / SYN)) / 2 * 100);
  const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return [d, moonPhase(moonAge(d))]; });
  return h('div', null, spHead('lune'),
    card(h('div', { style: 'text-align:center;font-size:3.5rem' }, ic), h('h2', { style: 'text-align:center' }, name),
      h('div', { class: 'muted', style: 'text-align:center' }, 'Âge de la lune : ' + a.toFixed(1) + ' j · illumination ≈ ' + illum + ' %')),
    card(h('div', null, '🌑 Prochaine nouvelle lune : ', h('b', null, longD(nn))), h('div', { style: 'margin-top:6px' }, '🌕 Prochaine pleine lune : ', h('b', null, longD(fm))),
      h('p', { class: 'muted' }, 'Calcul local approximatif, précis à environ un jour.')),
    card(h('h3', null, 'Les 14 prochains jours'), days.map(([d, p]) => h('div', { class: 'check' }, h('span', null, p[1]), h('span', { class: 'grow' }, d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })), h('span', { class: 'muted' }, p[0])))));
}
function spRituels() {
  const [name] = moonPhase(moonAge());
  return h('div', null, spHead('rituels'), h('p', null, 'Phase actuelle : ', h('b', null, name)),
    card(h('h3', null, '🌑 Rituel de nouvelle lune : semer'), h('ol', null, RITUELS.new.map(x => h('li', null, x)))),
    card(h('h3', null, '🌕 Rituel de pleine lune : libérer'), h('ol', null, RITUELS.full.map(x => h('li', null, x)))),
    card(h('h3', null, 'Exercices spirituels'), SPIRIT_EX.map(([t, d]) => h('div', { style: 'margin:8px 0' }, h('b', null, t), h('div', { class: 'muted' }, d)))));
}
function spAstro() {
  const b = S.settings.birth, z = sunSign(b);
  const inp = h('input', { type: 'date', value: b });
  inp.addEventListener('change', () => { S.settings.birth = inp.value; save(); rerender(); });
  return h('div', null, spHead('astro'), card(field('Ma date de naissance', inp)),
    z ? card(h('div', { style: 'text-align:center;font-size:3rem' }, z[1]), h('h2', { style: 'text-align:center' }, z[0] + ' · ' + z[2]), h('p', { style: 'text-align:center' }, z[5]),
      h('p', { class: 'muted' }, 'Signe solaire uniquement. L’ascendant et la carte du ciel demandent l’heure et le lieu de naissance, non inclus ici.')) : h('p', { class: 'muted' }, 'Renseigne ta date pour voir ton signe.'));
}
function spNumero() {
  const lp = lifePath(S.settings.birth), ex = expressionNum(S.settings.name || '');
  const day = reduceNum(new Date().getDate() + new Date().getMonth() + 1 + new Date().getFullYear().toString().split('').reduce((s, c) => s + +c, 0));
  return h('div', null, spHead('numero'),
    card(h('h3', null, 'Nombre du jour : ' + day), h('p', null, NUM[day])),
    lp ? card(h('h3', null, 'Chemin de vie : ' + lp), h('p', null, NUM[lp])) : card(h('p', { class: 'muted' }, 'Ajoute ta date de naissance dans Astrologie pour ton chemin de vie.')),
    ex ? card(h('h3', null, 'Nombre d’expression : ' + ex), h('p', null, NUM[ex]), h('div', { class: 'muted' }, 'Calculé depuis le prénom saisi dans Profil.')) : card(h('p', { class: 'muted' }, 'Ajoute ton prénom dans Profil pour ton nombre d’expression.')));
}
function spMiroir() {
  const now = new Date(), t = pad(now.getHours()) + ':' + pad(now.getMinutes());
  const inp = h('input', { type: 'time', value: t });
  const out = h('div');
  const show = () => {
    const v = inp.value, [hh, mm] = v.split(':');
    out.replaceChildren(MIRROR[v] ? card(h('b', null, v), h('p', null, MIRROR[v])) : hh === mm ? card(h('b', null, v), h('p', null, 'Une heure miroir : un clin d’œil de ton intuition. À quoi pensais-tu ?')) : card(h('p', { class: 'muted' }, 'Pas une heure miroir, mais note ce que tu ressens.')));
  };
  inp.addEventListener('change', show); show();
  return h('div', null, spHead('miroir'), card(field('Heure aperçue', inp)), out,
    card(h('h3', null, 'Quelques significations'), Object.entries(MIRROR).map(([k, v]) => h('div', { style: 'margin:6px 0' }, h('b', null, k + ' '), v))));
}
function spSync() {
  const t = h('textarea', { placeholder: 'Un signe, une coïncidence, un chiffre qui revient…', style: 'min-height:80px' });
  return h('div', null, spHead('sync'),
    card(t, h('div', { style: 'margin-top:8px' }, h('button', { class: 'btn gold', onclick: () => { if (!t.value.trim()) return; S.syncs.push({ id: uid(), date: today(), t: t.value.trim() }); save(); rerender(); } }, 'Noter'))),
    [...S.syncs].reverse().map(x => card(h('div', { class: 'muted' }, fmt(x.date)), h('p', { style: 'white-space:pre-wrap;margin:.3rem 0' }, x.t),
      h('button', { class: 'btn danger small', onclick: () => { S.syncs = S.syncs.filter(y => y !== x); save(); rerender(); } }, 'Supprimer'))));
}
function spTarot() {
  const t = today();
  if (S.tarotLog[t] == null) { S.tarotLog[t] = hashStr(t + 'tarot') % TAROT.length; save(); }
  const c = TAROT[S.tarotLog[t]];
  return h('div', null, spHead('tarot'),
    card(h('div', { style: 'text-align:center;font-size:3rem' }, '🂠'), h('h2', { style: 'text-align:center' }, c[0]), h('div', { class: 'kicker', style: 'text-align:center;color:var(--gold)' }, c[1].toUpperCase()), h('p', { style: 'text-align:center' }, c[2])),
    h('p', { class: 'muted' }, 'Carte du jour, tirée une fois par jour. Les cartes servent surtout à nourrir ta réflexion.'),
    h('button', { class: 'btn ghost', onclick: () => { S.tarotLog[t] = Math.floor(Math.random() * TAROT.length); save(); rerender(); } }, 'Tirer une autre carte'));
}
function spChakras() {
  return h('div', null, spHead('chakras'), CHAKRAS.map(c => card(h('h3', null, c[0]), h('div', { class: 'muted' }, c[1] + ' · ' + c[2]), h('p', { style: 'margin:.4rem 0 0;font-style:italic' }, '« ' + c[3] + ' »'))));
}
function spMedit() {
  return h('div', null, spHead('medit'), SPIRIT_EX.map(([t, d]) => card(h('h3', null, t), h('p', null, d))),
    h('button', { class: 'btn gold', onclick: () => go('manifest', 'visual') }, '◎ Visualisations guidées'));
}
function spInspi() {
  const i = hashStr(today() + 'i') % INSPI.length;
  const [n, e] = [dailyAff().a, ''];
  return h('div', null, spHead('inspi'), card(h('div', { class: 'aff' }, INSPI[i])),
    h('button', { class: 'btn ghost', onclick: () => { const m = pick(INSPI); toast(m); } }, 'Un autre message'), card(h('h3', null, 'Cartes d’inspiration'), INSPI.map(x => h('div', { class: 'check' }, x))));
}
const SPFN = { lune: spLune, rituels: spRituels, astro: spAstro, numero: spNumero, miroir: spMiroir, sync: spSync, tarot: spTarot, chakras: spChakras, medit: spMedit, inspi: spInspi };

V.spirit = k => {
  if (k && SPFN[k]) return SPFN[k]();
  const [name, ic] = moonPhase(moonAge());
  return h('div', null,
    h('div', { class: 'hero' }, h('div', { class: 'kicker' }, 'Mon univers'), h('h1', null, 'Spiritualité'), h('p', { class: 'muted' }, ic + ' ' + name)),
    hubGrid(Object.keys(SP).map(key => [SP[key][0], SP[key][1], SP[key][2], () => go('spirit', key)])));
};
