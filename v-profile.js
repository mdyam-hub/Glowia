'use strict';
/* ===== Profil, évolution, développement, suivi, paramètres, sauvegardes ===== */
const PF = {
  evolution: ['↗', 'Mon évolution', 'Victoires et progrès'],
  growth: ['❀', 'Développement', 'Exercices et défis'],
  routines: ['⟳', 'Mes routines', 'Habitudes quotidiennes'],
  stats: ['▥', 'Mes statistiques', 'Humeurs et activité'],
  bilan: ['✓', 'Bilans', 'Hebdomadaire et mensuel'],
  favs: ['♥', 'Mes favoris', 'Affirmations enregistrées'],
  perso: ['☺', 'Mes informations', 'Prénom, préférences'],
  privacy: ['🔒', 'Confidentialité', 'Code, IA, thème'],
  backup: ['⇩', 'Sauvegardes', 'Exporter / importer']
};
const pfHead = (k, to = 'profile') => h('div', null, back(to), h('h1', null, PF[k][0] + ' ' + PF[k][1]), h('p', { class: 'muted' }, PF[k][2]));

/* ----- Évolution ----- */
function pfEvolution() {
  const t = h('input', { placeholder: 'Une victoire, une prise de conscience…' });
  const ty = h('select', null, ['petite victoire', 'réussite', 'prise de conscience', 'progrès émotionnel'].map(x => h('option', null, x)));
  const doneCh = Object.entries(S.challenges).filter(([, v]) => v.done).map(([k]) => CHALLENGES[k].t);
  const doneG = S.goals.filter(g => g.pct === 100);
  const doneW = S.wishes.filter(w => w.done);
  const byMonth = {};
  [...S.wins].forEach(w => { const m = w.date.slice(0, 7); (byMonth[m] = byMonth[m] || []).push(w); });
  const moodAvg = m => { const v = Object.entries(S.mood).filter(([d]) => d.startsWith(m)).map(([, x]) => x); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : '–'; };
  const months = Object.keys(byMonth).sort().reverse();
  return h('div', null, pfHead('evolution'),
    card(h('div', { class: 'row' }, h('div', { class: 'grow' }, h('b', null, S.wins.length), h('div', { class: 'muted' }, 'victoires')),
      h('div', { class: 'grow' }, h('b', null, doneG.length), h('div', { class: 'muted' }, 'objectifs')), h('div', { class: 'grow' }, h('b', null, doneCh.length), h('div', { class: 'muted' }, 'défis')),
      h('div', { class: 'grow' }, h('b', null, doneW.length), h('div', { class: 'muted' }, 'manifestés')))),
    card(h('h3', null, 'Noter une victoire'), t, ty, h('div', { style: 'margin-top:8px' }, h('button', { class: 'btn gold', onclick: () => { if (!t.value.trim()) return; S.wins.push({ id: uid(), date: today(), type: ty.value, text: t.value.trim() }); save(); rerender(); } }, 'Enregistrer'))),
    months.length ? months.map(m => card(h('h3', null, new Date(m + '-15').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) + ' · humeur moyenne ' + moodAvg(m) + '/5'),
      byMonth[m].sort((a, b) => b.date.localeCompare(a.date)).map(w => h('div', { class: 'win' }, h('div', { class: 'muted' }, fmtShort(w.date) + ' · ' + w.type), w.text,
        h('div', null, h('button', { class: 'btn danger small', onclick: () => { S.wins = S.wins.filter(y => y !== w); save(); rerender(); } }, '×')))))) : h('p', { class: 'muted' }, 'Ton chemin parcouru apparaîtra ici, mois après mois.'),
    doneCh.length ? card(h('h3', null, 'Défis terminés'), doneCh.map(x => h('div', null, '✓ ' + x))) : null,
    doneG.length ? card(h('h3', null, 'Objectifs atteints'), doneG.map(x => h('div', null, '✓ ' + x.t))) : null);
}

/* ----- Développement ----- */
function pfGrowth(arg) {
  if (arg && arg.topic != null) {
    const [title, qs] = TOPICS[arg.topic];
    const key = 'topic' + arg.topic;
    return h('div', null, h('button', { class: 'btn ghost small', style: 'margin-bottom:10px', onclick: () => go('growth') }, '‹ Développement'), h('h1', null, title),
      qs.map(q => { const t = h('textarea', { placeholder: 'Ma réponse…' }); const k = key + ':' + q; t.value = (S.bilans[k] || ''); t.addEventListener('change', () => { S.bilans[k] = t.value; save(); }); return card(h('b', null, q), t); }),
      h('button', { class: 'btn gold', onclick: () => { toast('Réponses gardées sur l’appareil'); go('growth'); } }, 'Terminer'));
  }
  if (arg && arg.ch) {
    const c = CHALLENGES[arg.ch], st = S.challenges[arg.ch];
    const start = () => { S.challenges[arg.ch] = { start: today(), days: [], done: false }; save(); rerender(); };
    return h('div', null, h('button', { class: 'btn ghost small', style: 'margin-bottom:10px', onclick: () => go('growth') }, '‹ Développement'), h('h1', null, c.t),
      !st ? h('button', { class: 'btn gold', onclick: start }, 'Commencer le défi') : h('div', null,
        card(h('div', { class: 'muted' }, st.days.length + ' / ' + c.d.length + ' jours'), h('div', { class: 'bar' }, h('i', { style: 'width:' + st.days.length / c.d.length * 100 + '%' }))),
        c.d.map((x, i) => { const ck = h('input', { type: 'checkbox' }); ck.checked = st.days.includes(i); ck.addEventListener('change', () => {
          st.days = ck.checked ? [...new Set([...st.days, i])] : st.days.filter(y => y !== i);
          if (st.days.length === c.d.length && !st.done) { st.done = true; S.wins.push({ id: uid(), date: today(), type: 'défi terminé', text: c.t }); toast('Défi terminé 🎉'); }
          save(); rerender(); });
          return h('label', { class: 'check', style: 'color:var(--ink);font-size:1rem;margin:0' }, ck, h('span', null, h('b', null, 'Jour ' + (i + 1) + ' · '), x)); }),
        h('div', { style: 'margin-top:10px' }, h('button', { class: 'btn danger small', onclick: () => { if (confirm('Abandonner ce défi ?')) { delete S.challenges[arg.ch]; save(); rerender(); } } }, 'Recommencer'))));
  }
  return h('div', null, pfHead('growth', 'profile'),
    h('h3', null, 'Défis'),
    hubGrid(Object.keys(CHALLENGES).map(k => ['⚑', CHALLENGES[k].t, S.challenges[k] ? S.challenges[k].days.length + '/' + CHALLENGES[k].d.length + ' jours' : 'À commencer', () => go('growth', { ch: k })])),
    h('h3', { style: 'margin-top:14px' }, 'Exercices par thème'),
    hubGrid(TOPICS.map(([t], i) => ['❀', t, '3 questions', () => go('growth', { topic: i })])),
    h('div', { style: 'margin-top:12px' }, h('button', { class: 'btn ghost', onclick: () => go('manifest', 'beliefs') }, '✕ Croyances limitantes')));
}

/* ----- Routines ----- */
function pfRoutines() {
  const n = h('input', { placeholder: 'Nouvelle routine (ex. : boire un verre d’eau)' });
  const w = h('select', null, ['Matin', 'Journée', 'Soir'].map(x => h('option', null, x)));
  return h('div', null, pfHead('routines'),
    card(n, w, h('div', { style: 'margin-top:8px' }, h('button', { class: 'btn gold', onclick: () => { if (!n.value.trim()) return; S.habits.push({ id: uid(), name: n.value.trim(), when: w.value }); save(); rerender(); } }, 'Ajouter'))),
    card(h('h3', null, 'Aujourd’hui'), habitChecks()),
    S.habits.map(x => { const last7 = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return (S.habitLog[dstr(d)] || []).includes(x.id); });
      return h('div', { class: 'card' }, h('div', { class: 'row' }, h('b', { class: 'grow' }, x.name), h('span', { class: 'muted' }, last7.filter(Boolean).length + '/7'),
        h('button', { class: 'btn danger small', onclick: () => { if (confirm('Supprimer cette routine ?')) { S.habits = S.habits.filter(y => y !== x); save(); rerender(); } } }, '×')),
        h('div', { class: 'dots' }, last7.map(v => h('span', { class: 'dot' + (v ? ' on' : '') })))); }));
}

/* ----- Stats ----- */
function pfStats() {
  const days = [...Array(30)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 29 + i); return dstr(d); });
  const vals = days.map(d => S.mood[d] || 0), filled = vals.filter(Boolean);
  const avg = filled.length ? (filled.reduce((a, b) => a + b, 0) / filled.length).toFixed(1) : '–';
  const cats = {}; S.journal.forEach(e => cats[e.cat] = (cats[e.cat] || 0) + 1);
  const words = S.journal.reduce((s, e) => s + e.text.split(/\s+/).filter(Boolean).length, 0);
  return h('div', null, pfHead('stats'),
    card(h('h3', null, 'Humeur sur 30 jours · moyenne ' + avg + '/5'), h('div', { class: 'bars' }, vals.map((v, i) => h('i', { title: days[i], style: 'height:' + (v ? v * 20 : 4) + '%;background:' + (v ? MOODCOL[v - 1] : 'var(--line)') })))),
    card(h('div', { class: 'row' }, h('div', { class: 'grow' }, h('b', null, S.journal.length), h('div', { class: 'muted' }, 'pages')), h('div', { class: 'grow' }, h('b', null, words), h('div', { class: 'muted' }, 'mots écrits')),
      h('div', { class: 'grow' }, h('b', null, streakDays()), h('div', { class: 'muted' }, 'jours de suite')), h('div', { class: 'grow' }, h('b', null, S.chats.length), h('div', { class: 'muted' }, 'discussions')))),
    card(h('h3', null, 'Thèmes du journal'), Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, n]) => h('div', { style: 'margin:6px 0' }, h('div', { class: 'row' }, h('span', { class: 'grow' }, c), h('span', { class: 'muted' }, n)), h('div', { class: 'bar' }, h('i', { style: 'width:' + n / S.journal.length * 100 + '%' })))) || '',
      !S.journal.length ? h('div', { class: 'muted' }, 'Écris ta première page pour voir apparaître tes thèmes.') : null));
}

/* ----- Bilans ----- */
function pfBilan() {
  const wk = (() => { const d = new Date(); const j = (d.getDay() + 6) % 7; d.setDate(d.getDate() - j); return dstr(d); })();
  const mo = today().slice(0, 7);
  const block = (key, title, qs) => {
    const cur = S.bilans[key] || {};
    return card(h('h3', null, title), qs.map(q => { const t = h('textarea', { placeholder: q, style: 'min-height:70px;margin-bottom:6px' }); t.value = cur[q] || ''; t.addEventListener('change', () => { cur[q] = t.value; S.bilans[key] = cur; save(); }); return t; }));
  };
  return h('div', null, pfHead('bilan'),
    block('w' + wk, 'Bilan de la semaine', ['Ce qui s’est bien passé', 'Ce qui a été difficile', 'Ce que j’ai appris', 'Mon intention pour la semaine prochaine']),
    block('m' + mo, 'Bilan du mois', ['Mes plus belles réussites', 'Ce que je veux changer', 'Ce dont je suis reconnaissante', 'Mes objectifs du mois prochain']));
}

/* ----- Favoris ----- */
function pfFavs() {
  return h('div', null, pfHead('favs'), S.favs.length ? S.favs.map(a => card(h('div', { class: 'aff', style: 'font-size:1.05rem' }, a), h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn ghost small', onclick: () => { toggleFav(a); rerender(); } }, '♥ Retirer')))) : h('p', { class: 'muted' }, 'Touche ♡ sur une affirmation pour la garder ici.'));
}

/* ----- Infos perso ----- */
function pfPerso() {
  const n = h('input', { value: S.settings.name, placeholder: 'Mon prénom' }), b = h('input', { type: 'date', value: S.settings.birth });
  const th = h('select', null, [['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']].map(([k, l]) => h('option', { value: k }, l))); th.value = S.settings.theme;
  n.addEventListener('change', () => { S.settings.name = n.value.trim(); save(); });
  b.addEventListener('change', () => { S.settings.birth = b.value; save(); });
  th.addEventListener('change', () => { S.settings.theme = th.value; applyTheme(); save(); });
  return h('div', null, pfHead('perso'), card(field('Prénom', n), field('Date de naissance (astrologie, numérologie)', b), field('Thème', th)));
}

/* ----- Confidentialité ----- */
function pfPrivacy() {
  const s = S.settings, ai = s.ai;
  const pin = h('input', { type: 'password', inputmode: 'numeric', placeholder: 'Nouveau code (4 à 8 chiffres)' });
  const url = h('input', { placeholder: 'https://… /v1/chat/completions', value: ai.url }), model = h('input', { placeholder: 'Nom du modèle', value: ai.model }), key = h('input', { type: 'password', placeholder: 'Clé (si nécessaire)', value: ai.key });
  const on = h('input', { type: 'checkbox' }); on.checked = ai.on;
  [url, model, key].forEach((el, i) => el.addEventListener('change', () => { ai[['url', 'model', 'key'][i]] = el.value.trim(); save(); }));
  on.addEventListener('change', () => { ai.on = on.checked; aiConsent = false; save(); });
  return h('div', null, pfHead('privacy'),
    card(h('h3', null, 'Verrouillage'), h('p', { class: 'muted' }, s.pin ? 'Un code protège l’application. Il est redemandé après une minute d’absence.' : 'Aucun code défini.'), pin,
      h('div', { class: 'row', style: 'margin-top:8px' },
        h('button', { class: 'btn gold', onclick: async () => { if (!/^\d{4,8}$/.test(pin.value)) return toast('4 à 8 chiffres'); s.salt = uid(); s.pin = await sha(s.salt + pin.value); save(); toast('Code activé'); rerender(); } }, s.pin ? 'Changer' : 'Activer'),
        s.pin ? h('button', { class: 'btn danger small', onclick: () => { if (confirm('Retirer le code ?')) { s.pin = null; save(); rerender(); } } }, 'Retirer') : null),
      h('p', { class: 'muted' }, 'Ce code verrouille l’écran. Les données restent stockées localement sur l’appareil, sans chiffrement avancé.')),
    card(h('h3', null, 'IA externe (facultatif)'),
      h('p', { class: 'muted' }, 'Désactivée par défaut : Glowia répond alors localement, sans rien envoyer. Si tu actives une IA, tes messages partent vers l’adresse indiquée, avec confirmation à chaque session. Compatible avec les API de type OpenAI (quota gratuit d’un fournisseur ou serveur personnel). Aucun fournisseur n’est préconfiguré.'),
      h('label', { class: 'check', style: 'color:var(--ink)' }, on, 'Activer l’IA externe'),
      h('button', { class: 'btn ghost small', style: 'margin:8px 0', onclick: () => {
        ai.url = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'; ai.model = 'gemini-3.8-flash';
        url.value = ai.url; model.value = ai.model; save(); toast('Réglages Gemini remplis : colle ta clé');
      } }, 'Remplir pour Gemini (Google)'),
      h('p', { class: 'muted' }, 'Attention : avec l’offre gratuite de Google, le contenu envoyé peut servir à améliorer leurs produits. Évite d’y mettre des confidences très intimes ; garde l’option « lien avec mon journal » désactivée.'),
      url, model, key,
      h('div', { style: 'margin-top:8px' }, h('button', { class: 'btn ghost small', onclick: async () => {
        if (!ai.url || !ai.key) return toast('Adresse et clé nécessaires');
        try { const r = await fetch(ai.url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + ai.key }, body: JSON.stringify({ model: ai.model, messages: [{ role: 'user', content: 'Dis bonjour en cinq mots.' }] }) });
          const j = await r.json(); toast(r.ok ? 'OK : ' + j.choices[0].message.content.slice(0, 40) : 'Erreur ' + r.status); } catch (e) { toast('Connexion impossible'); }
      } }, 'Tester la connexion'))));
}

/* ----- Sauvegardes ----- */
function pfBackup() {
  const f = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
  f.addEventListener('change', async () => {
    if (!f.files[0]) return;
    try { const d = JSON.parse(await f.files[0].text()); if (!d.journal) throw 0; if (!confirm('Remplacer toutes les données actuelles par cette sauvegarde ?')) return; adopt(d); save(); applyTheme(); toast('Sauvegarde restaurée'); go('home'); } catch (e) { toast('Fichier invalide'); }
  });
  return h('div', null, pfHead('backup'),
    card(h('p', null, 'Tes données vivent uniquement sur cet appareil. Fais une sauvegarde régulièrement : en cas de changement d’appareil ou d’effacement des données du navigateur, c’est ton filet de sécurité.'),
      h('div', { class: 'row' }, h('button', { class: 'btn gold', onclick: () => download('glowia-sauvegarde-' + today() + '.json', JSON.stringify(S)) }, '⇩ Exporter'),
        h('button', { class: 'btn ghost', onclick: () => f.click() }, '⇧ Importer'), f)),
    card(h('h3', null, 'Journal en texte'), h('button', { class: 'btn ghost', onclick: () => download('glowia-journal.txt', S.journal.slice().sort((a, b) => a.date.localeCompare(b.date)).map(e => '[' + e.date + '] ' + (e.cat || '') + '\n' + e.text).join('\n\n----\n\n'), 'text/plain') }, 'Exporter en .txt')),
    card(h('h3', null, 'Zone sensible'), h('button', { class: 'btn danger', onclick: () => { if (confirm('Tout effacer définitivement ?') && confirm('Vraiment tout ? Pense à exporter avant.')) { S = S0(); save(); applyTheme(); go('home'); } } }, 'Effacer toutes mes données')));
}

const PFN = { evolution: pfEvolution, routines: pfRoutines, stats: pfStats, bilan: pfBilan, favs: pfFavs, perso: pfPerso, privacy: pfPrivacy, backup: pfBackup };
V.evolution = () => pfEvolution();
V.growth = a => pfGrowth(a);
V.profile = k => {
  if (k && PFN[k]) return PFN[k]();
  const n = S.settings.name;
  return h('div', null,
    h('div', { class: 'hero' }, h('div', { class: 'kicker' }, 'Moi et mon évolution'), h('h1', null, n ? 'Profil de ' + n : 'Profil')),
    hubGrid([
      ['↗', 'Mon évolution', 'Victoires et progrès', () => go('evolution')],
      ['❀', 'Développement', 'Exercices et défis', () => go('growth')],
      ['⟳', 'Mes routines', 'Habitudes du jour', () => go('profile', 'routines')],
      ['▥', 'Mes statistiques', 'Humeur et activité', () => go('profile', 'stats')],
      ['✓', 'Bilans', 'Semaine et mois', () => go('profile', 'bilan')],
      ['♥', 'Mes favoris', S.favs.length + ' enregistrés', () => go('profile', 'favs')],
      ['☺', 'Mes informations', 'Prénom, thème', () => go('profile', 'perso')],
      ['🔒', 'Confidentialité', 'Code, IA', () => go('profile', 'privacy')],
      ['⇩', 'Sauvegardes', 'Exporter / importer', () => go('profile', 'backup')]
    ]));
};
