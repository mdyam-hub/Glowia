'use strict';
/* ===== Confident : mode confident / mode coach ===== */
const EMO = [
  ['crise', /suicid|me tuer|en finir|mourir|plus envie de vivre|me faire du mal/i],
  ['tristesse', /triste|pleur|seule|solitude|vide|manque|chagrin|d[ée]prim|mal au c[oœ]ur/i],
  ['colere', /col[eè]re|énerv|rage|injust|marre|ras le bol|saoul|furieu/i],
  ['peur', /peur|angoiss|stress|inquiet|anxi|panique|crains|et si/i],
  ['amour', /amour|amoureu|couple|\bex\b|relation|sentiment|quitt|jalou|il ne m|elle ne m|message/i],
  ['soi', /moche|nulle?|pas assez|confiance en moi|complex|honte|culpab|valeur/i],
  ['fatigue', /fatigu|épuis|usé|burn|débordé|trop de choses/i],
  ['joie', /content|heureu|fière|joie|bonne nouvelle|réussi|super|génial/i]
];
const REF = {
  tristesse: ['Je sens beaucoup de peine dans ce que tu écris. Merci de l’avoir posé ici.', 'Ça a l’air lourd à porter en ce moment. Tu n’as pas à l’alléger tout de suite.'],
  colere: ['Il y a de la colère, et elle a probablement une raison d’être.', 'Ce que tu décris a l’air vraiment frustrant.'],
  peur: ['Je sens de l’inquiétude. Ton esprit essaie sûrement de te protéger.', 'Cette anxiété a l’air bien présente en ce moment.'],
  amour: ['Les histoires de cœur remuent beaucoup de choses. Je t’écoute.', 'Ce que tu ressens pour cette relation compte, quelle que soit la suite.'],
  soi: ['Tu es dure avec toi-même dans ces mots. Je les entends, sans les valider comme des vérités.', 'Ce regard sur toi a l’air blessant. Voyons d’où il vient.'],
  fatigue: ['Tu as l’air épuisée. Ton corps et ta tête demandent peut-être une pause.', 'Beaucoup de choses reposent sur toi, on dirait.'],
  joie: ['Ça fait plaisir à lire ! Savoure ce moment.', 'Je suis contente pour toi. Qu’est-ce qui rend cela si bon ?'],
  neutre: ['Je t’écoute, prends ton temps.', 'Merci de me raconter ça. Continue si tu veux.']
};
const QS = {
  tristesse: ['Quand cette tristesse est-elle apparue ?', 'De quoi aurais-tu besoin ce soir ?', 'Qu’est-ce qui te manque le plus dans cette situation ?'],
  colere: ['Qu’est-ce qui, précisément, a franchi une de tes limites ?', 'Que voudrais-tu dire si tu pouvais tout dire ?', 'Qu’est-ce que cette colère protège ?'],
  peur: ['Quelle est la pire issue que tu imagines, et quelle est la plus probable ?', 'Que peux-tu faire concrètement, et que ne peux-tu pas contrôler ?', 'Où sens-tu cette peur dans ton corps ?'],
  amour: ['Qu’est-ce que tu attends vraiment de cette personne ?', 'Dans cette relation, te sens-tu en sécurité et respectée ?', 'Qu’est-ce que tu te dirais si c’était une amie qui te racontait ça ?'],
  soi: ['Cette pensée est-elle un fait ou une interprétation ?', 'Quelle preuve as-tu du contraire, même petite ?', 'Qui t’a appris à te voir comme ça ?'],
  fatigue: ['Qu’est-ce qui pourrait être allégé ou reporté cette semaine ?', 'Quand t’es-tu vraiment reposée pour la dernière fois ?', 'À qui pourrais-tu demander un coup de main ?'],
  joie: ['Qu’est-ce qui a contribué à ce moment ?', 'Comment pourrais-tu en recréer d’autres ?', 'Qu’est-ce que cela dit de ce qui compte pour toi ?'],
  neutre: ['Qu’est-ce qui te traverse le plus en ce moment ?', 'Qu’est-ce que tu aimerais comprendre de cette situation ?', 'Comment te sens-tu en l’écrivant ?']
};
const COACH_EX = {
  tristesse: 'Exercice : écris trois phrases qui commencent par « Ce dont j’ai besoin, c’est… ».',
  colere: 'Exercice : écris une lettre sans l’envoyer, puis note ce que tu veux réellement obtenir.',
  peur: 'Exercice : respire 4-7-8 quatre fois, puis écris l’action la plus petite possible.',
  amour: 'Exercice : liste 3 valeurs qui comptent pour toi en amour et vérifie si elles sont respectées.',
  soi: 'Exercice : écris la pensée négative, puis une version plus juste et plus douce.',
  fatigue: 'Exercice : choisis une seule chose à retirer de ta liste aujourd’hui.',
  joie: 'Exercice : note ce moment dans ton journal pour pouvoir le relire plus tard.',
  neutre: 'Exercice : écris pendant 5 minutes sans te censurer, puis souligne ce qui te surprend.'
};

function detectEmo(t) {
  for (const [k, re] of EMO) if (re.test(t)) return k;
  return 'neutre';
}
function journalLink() {
  const since = new Date(); since.setDate(since.getDate() - 14);
  const recent = S.journal.filter(e => e.date >= dstr(since));
  if (recent.length < 2) return '';
  const count = {};
  recent.forEach(e => count[e.cat] = (count[e.cat] || 0) + 1);
  const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
  return 'Ces derniers jours, tu as souvent écrit sur « ' + top[0] + ' ». Est-ce lié à ce que tu vis là ?';
}
function scriptedReply(chat, text) {
  const emo = detectEmo(text);
  if (emo === 'crise') {
    return 'Merci de me l’avoir écrit, je t’entends. Ce que tu portes semble très lourd. Si tu penses à te faire du mal, appelle le 3114 (gratuit, 24h/24) ou le 112 si tu es en danger immédiat, et contacte dès maintenant une personne proche. Je reste là avec toi, et tu n’as pas à traverser ça seule.';
  }
  const ref = pick(REF[emo]);
  const nUser = chat.msgs.filter(m => m.r === 'me').length;
  const parts = [ref];
  if (chat.mode === 'coach') {
    parts.push(pick(QS[emo]));
    parts.push(COACH_EX[emo]);
    parts.push('Quel est ton objectif sur ce sujet, en une phrase ?');
  } else {
    parts.push(pick(QS[emo]));
    if (nUser % 4 === 0 && emo !== 'joie') parts.push('Je me permets aussi une question franche : est-ce un fait, ou une interprétation que tu fais ?');
  }
  if (chat.link && nUser % 3 === 1) { const j = journalLink(); if (j) parts.push(j); }
  return parts.join('\n\n');
}

let aiConsent = false;
async function aiReply(chat) {
  const ai = S.settings.ai;
  if (!aiConsent) {
    if (!confirm('Ton message va être envoyé à l’adresse IA que tu as configurée (' + ai.url + '). Continuer ?')) throw new Error('refus');
    aiConsent = true;
  }
  let sys = 'Tu es le confident personnel d’une femme, en français, chaleureux, empathique, sans jugement. ' +
    (chat.mode === 'coach' ? 'Mode coach : pose des questions, propose un petit exercice et aide à définir un objectif. ' : 'Mode confident : écoute, reformule, pose au plus une question, ne donne pas de conseils sauf si demandé. ') +
    'Ne valide pas automatiquement tout ce qui est dit : reste bienveillant mais honnête. Si la personne évoque l’idée de se faire du mal, rappelle le 3114 (France) et encourage à contacter un proche. Réponses courtes.';
  if (chat.link) {
    const ex = S.journal.slice(-3).map(e => e.date + ' (' + e.cat + ') : ' + e.text.slice(0, 200)).join('\n');
    if (ex) sys += '\nExtraits récents du journal, que la personne t’autorise à utiliser :\n' + ex;
  }
  const msgs = [{ role: 'system', content: sys }, ...chat.msgs.slice(-12).map(m => ({ role: m.r === 'me' ? 'user' : 'assistant', content: m.t }))];
  const headers = { 'Content-Type': 'application/json' };
  if (ai.key) headers.Authorization = 'Bearer ' + ai.key;
  const r = await fetch(ai.url, { method: 'POST', headers, body: JSON.stringify({ model: ai.model || undefined, messages: msgs }) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  return j.choices[0].message.content.trim();
}

function chatScreen(chat) {
  const bub = h('div', { class: 'bubbles' });
  const drawMsgs = () => {
    bub.replaceChildren(...chat.msgs.map(m => h('div', { class: 'bub ' + m.r }, m.t)));
    setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 30);
  };
  const ta = h('textarea', { placeholder: 'Écris ce que tu ressens…', style: 'min-height:56px' });
  let busy = false;
  const send = async () => {
    const t = ta.value.trim();
    if (!t || busy) return;
    busy = true; ta.value = '';
    chat.msgs.push({ r: 'me', t, ts: Date.now() });
    if (chat.title === 'Nouvelle discussion') chat.title = t.slice(0, 40);
    chat.ts = Date.now();
    drawMsgs();
    const typing = h('div', { class: 'bub ia muted' }, '…'); bub.append(typing);
    let reply;
    if (S.settings.ai.on && S.settings.ai.url && detectEmo(t) !== 'crise') {
      try { reply = await aiReply(chat); }
      catch (e) { if (e.message !== 'refus') toast('IA indisponible, réponse locale'); reply = scriptedReply(chat, t); }
    } else reply = scriptedReply(chat, t);
    chat.msgs.push({ r: 'ia', t: reply, ts: Date.now() });
    save(); busy = false; drawMsgs();
  };
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && (e.metaKey || e.ctrlKey)) send(); });
  const link = h('input', { type: 'checkbox' }); link.checked = !!chat.link;
  link.addEventListener('change', () => { chat.link = link.checked; save(); });
  drawMsgs();
  return h('div', null,
    h('button', { class: 'btn ghost small', style: 'margin-bottom:10px', onclick: () => { UI.chatId = null; go('chat'); } }, '‹ Mes discussions'),
    seg([['confident', 'Confident'], ['coach', 'Coach']], chat.mode, k => { chat.mode = k; save(); rerender(); }),
    h('p', { class: 'muted' }, chat.mode === 'coach' ? 'Questions, exercices et objectifs.' : 'Une écoute libre, sans conseils systématiques.'),
    h('label', { class: 'check', style: 'color:var(--ink)' }, link, 'Autoriser le lien avec mon journal'),
    bub, ta,
    h('div', { class: 'row', style: 'margin-top:8px' },
      h('button', { class: 'btn gold grow', onclick: send }, 'Envoyer'),
      h('button', { class: 'btn ghost small', onclick: () => {
        const txt = chat.msgs.map(m => (m.r === 'me' ? 'Moi : ' : 'Confident : ') + m.t).join('\n\n');
        S.journal.push({ id: uid(), kind: 'confidence', date: today(), cat: 'Émotions', mood: 0, text: txt, to: '', img: '', audio: '', ts: Date.now() });
        save(); toast('Ajoutée à mes confidences');
      } }, '→ Journal')));
}

V.chat = () => {
  if (UI.chatId) {
    const c = S.chats.find(x => x.id === UI.chatId);
    if (c) return chatScreen(c);
    UI.chatId = null;
  }
  const open = id => { UI.chatId = id; go('chat'); };
  const newChat = mode => {
    const c = { id: uid(), mode, title: 'Nouvelle discussion', ts: Date.now(), link: false, msgs: [{ r: 'ia', ts: Date.now(), t: mode === 'coach' ? 'Bonjour. Sur quoi aimerais-tu avancer aujourd’hui ?' : 'Bonjour. Je suis là, tu peux tout me dire, sans filtre.' }] };
    S.chats.push(c); save(); open(c.id);
  };
  const list = [...S.chats].sort((a, b) => b.ts - a.ts);
  const ai = S.settings.ai;
  return h('div', null,
    h('div', { class: 'hero' }, h('div', { class: 'kicker' }, 'Mon confident'), h('h1', null, 'Parle-moi')),
    h('p', { class: 'muted', style: 'text-align:center' }, ai.on && ai.url ? 'IA externe activée par toi : tes messages lui sont envoyés après confirmation.' : 'Mode hors connexion : tout reste sur cet appareil.'),
    h('div', { class: 'row', style: 'margin-bottom:12px' },
      h('button', { class: 'btn grow', onclick: () => newChat('confident') }, '☾ Mode confident'),
      h('button', { class: 'btn gold grow', onclick: () => newChat('coach') }, '↗ Mode coach')),
    h('h3', null, 'Mes discussions'),
    list.length ? list.map(c => h('div', { class: 'card', style: 'cursor:pointer', onclick: () => open(c.id) },
      h('div', { class: 'row' }, h('b', { class: 'grow' }, c.title), h('span', { class: 'muted' }, c.mode)),
      h('div', { class: 'row' }, h('span', { class: 'muted grow' }, new Date(c.ts).toLocaleDateString('fr-FR') + ' · ' + c.msgs.length + ' messages'),
        h('button', { class: 'btn danger small', onclick: ev => { ev.stopPropagation(); if (confirm('Supprimer cette discussion ?')) { S.chats = S.chats.filter(x => x.id !== c.id); save(); rerender(); } } }, 'Supprimer'))))
      : h('p', { class: 'muted' }, 'Aucune discussion pour l’instant.'));
};
