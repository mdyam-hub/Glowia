'use strict';
/* ===== Contenus intégrés (aucun service externe) ===== */
const CATS = ['Amour', 'Famille', 'Amitié', 'Travail', 'Confiance en soi', 'Émotions', 'Spiritualité', 'Pensées libres'];

const AFF = {
  'Amour de soi': [
    'Je mérite mon propre amour, tel que je suis aujourd’hui.',
    'Je me parle avec la douceur que j’offrirais à une amie.',
    'Ma valeur ne dépend de l’avis de personne.',
    'Je prends soin de moi sans culpabilité.',
    'Je suis assez, déjà, maintenant.'],
  'Beauté et confiance': [
    'Je me sens à l’aise dans mon corps et dans mon visage.',
    'Mon rayonnement vient de l’intérieur.',
    'Je prends ma place avec élégance et assurance.',
    'Je me regarde avec bienveillance.',
    'Ma présence est précieuse.'],
  'Amour et relations': [
    'J’attire des relations sincères, stables et respectueuses.',
    'Je mérite un amour qui me fait me sentir en sécurité.',
    'Je choisis des personnes qui me choisissent aussi.',
    'J’exprime mes besoins avec clarté et douceur.',
    'Je suis prête à recevoir de l’amour sans le mériter par l’effort.'],
  'Argent et abondance': [
    'L’argent circule vers moi avec facilité et équilibre.',
    'Je mérite de vivre dans l’abondance.',
    'Je gère mes ressources avec confiance et clarté.',
    'Je suis ouverte à de nouvelles opportunités de revenus.',
    'Je me sens en sécurité avec l’argent.'],
  'Réussite professionnelle': [
    'Mes talents sont reconnus et valorisés.',
    'J’avance pas à pas vers mes objectifs.',
    'Je fais confiance à ma capacité à apprendre et à progresser.',
    'Mon travail a du sens et de la valeur.',
    'J’ose lancer ce qui me tient à cœur.'],
  'Bonheur': [
    'Je choisis de remarquer ce qui est beau aujourd’hui.',
    'Le bonheur se trouve aussi dans les petites choses.',
    'Je m’autorise à être heureuse maintenant.',
    'Ma joie est légitime.',
    'Je suis reconnaissante pour cette journée.'],
  'Paix intérieure': [
    'Je respire, je me pose, tout va bien en ce moment.',
    'Je laisse mon esprit se calmer doucement.',
    'Je suis en paix avec qui je suis.',
    'Le calme est toujours à portée de souffle.',
    'Je n’ai rien à prouver à cet instant.'],
  'Guérison émotionnelle': [
    'Mes émotions ont le droit d’exister et de passer.',
    'Je guéris à mon rythme, sans me juger.',
    'Je laisse le passé là où il est et je prends soin de mon présent.',
    'Je suis plus forte que ce que j’ai traversé.',
    'Je m’accueille avec compassion, même quand c’est difficile.'],
  'Lâcher-prise': [
    'Je lâche ce que je ne peux pas contrôler.',
    'Je fais ma part et je laisse la vie faire la sienne.',
    'Je relâche mes épaules et mes attentes.',
    'Ce qui est pour moi ne me fuira pas.',
    'Je choisis la paix plutôt que d’avoir raison.'],
  'Sécurité et confiance': [
    'Je suis en sécurité en moi-même.',
    'Je me fais confiance pour traverser ce qui vient.',
    'J’ai déjà surmonté des choses difficiles et je peux le refaire.',
    'Je pose mes limites avec calme.',
    'Mon intuition me guide avec justesse.']
};

const VIS = [
  { id: 'futur', t: 'Ma vie future', p: [
    'Installe-toi confortablement et ferme les yeux. Prends trois grandes respirations, en relâchant chaque fois un peu plus tes épaules.',
    'Imagine-toi dans un an, puis dans cinq ans. Tu te réveilles dans un lieu qui te ressemble. Observe la lumière, les sons, les odeurs.',
    'Regarde ta journée idéale se dérouler : ce que tu fais, avec qui, dans quel état d’esprit. Sois précise sur les détails.',
    'Ressens dans ton corps ce que cette vie t’apporte : calme, fierté, joie. Laisse cette sensation grandir dans ta poitrine.',
    'Remercie cette version de toi. Reviens doucement, en gardant cette sensation avec toi. Ouvre les yeux quand tu es prête.'] },
  { id: 'objectifs', t: 'Mes objectifs', p: [
    'Respire profondément. Choisis un objectif qui compte vraiment pour toi en ce moment.',
    'Imagine le jour où il est atteint. Où es-tu ? Qui est là ? Que dis-tu à voix haute ?',
    'Remonte maintenant le fil : quelle petite action as-tu faite hier, qui t’a menée là ? Vois-toi la faire sereinement.',
    'Ressens la confiance de quelqu’un qui sait avancer pas à pas. Tu n’as pas besoin de tout voir, seulement le prochain pas.',
    'Note mentalement ce prochain pas. Reviens à ta respiration, puis ouvre les yeux.'] },
  { id: 'amour', t: 'Amour et relation', p: [
    'Pose une main sur ton cœur. Respire lentement, sens-le battre.',
    'Imagine une relation où tu te sens vue, respectée, en sécurité. Ne cherche pas un visage, ressens surtout l’ambiance.',
    'Observe comment tu t’exprimes dans cette relation : tu es naturelle, tu dis ce que tu ressens, tu écoutes aussi.',
    'Envoie-toi d’abord de l’amour à toi-même : l’amour que tu espères recevoir commence ici, dans ton propre cœur.',
    'Remercie cette image. Garde la chaleur dans ta poitrine, et reviens doucement.'] },
  { id: 'abondance', t: 'Abondance', p: [
    'Respire calmement. Imagine une lumière dorée au centre de ton ventre.',
    'À chaque inspiration, la lumière grandit. Elle représente tout ce qui est déjà abondant dans ta vie : gestes, personnes, ressources.',
    'Imagine maintenant que tu reçois avec aisance : un revenu qui arrive, une opportunité, une bonne nouvelle. Tu l’accueilles sans méfiance.',
    'Vois-toi gérer cette abondance avec clarté et générosité, en sécurité.',
    'Dis intérieurement merci. Laisse la lumière rester en toi, puis reviens dans la pièce.'] },
  { id: 'confiance', t: 'Confiance en soi', p: [
    'Redresse doucement le dos, même assise. Respire en gonflant la poitrine.',
    'Souviens-toi d’un moment où tu as été fière de toi. Revis-le : ce que tu voyais, ce que tu ressentais.',
    'Fais grandir cette sensation, comme un volume que l’on monte. Elle t’appartient, tu peux la rappeler quand tu veux.',
    'Imagine-toi dans une situation qui t’intimide, avec cette même posture. Tu parles calmement, tu restes ancrée.',
    'Reviens à la pièce, en gardant ton dos droit et ton souffle calme.'] },
  { id: 'sommeil', t: 'Avant de dormir', p: [
    'Allonge-toi. Laisse ton corps s’alourdir dans le lit. Expire plus longuement que tu inspires.',
    'Relâche tes pieds, tes jambes, ton ventre. Chaque partie du corps devient lourde et chaude.',
    'Repasse la journée comme un film lent. Ce qui est bien, remercie. Ce qui est difficile, dépose-le sur une étagère pour demain.',
    'Imagine un lieu qui t’apaise : plage, forêt, chambre douillette. Reste-y quelques respirations.',
    'Dis-toi : « Je peux me reposer, tout peut attendre demain. » Laisse le sommeil venir.'] }
];

const TAROT = [
  ['Le Mat', 'Nouveau départ', 'Un saut dans l’inconnu : fais confiance, avance léger.'],
  ['Le Magicien', 'Action', 'Tu as déjà les outils. Passe de l’idée à la première action.'],
  ['La Papesse', 'Intuition', 'Écoute le silence en toi, les réponses viennent de l’intérieur.'],
  ['L’Impératrice', 'Fécondité', 'Nourris ce qui grandit : projets, relations, toi-même.'],
  ['L’Empereur', 'Structure', 'Pose un cadre clair, des limites solides, un plan.'],
  ['Le Pape', 'Transmission', 'Cherche un conseil sage ou un enseignement qui te guide.'],
  ['L’Amoureux', 'Choix', 'Un choix du cœur est devant toi : aligne ce que tu veux et ce que tu fais.'],
  ['Le Chariot', 'Élan', 'Tiens les rênes, avance avec détermination vers ton but.'],
  ['La Justice', 'Équilibre', 'Cherche la vérité et l’équilibre. Assume tes décisions.'],
  ['L’Ermite', 'Introspection', 'Prends du recul, du temps seule pour voir plus clair.'],
  ['La Roue de Fortune', 'Cycles', 'Les choses tournent. Un changement favorable se prépare.'],
  ['La Force', 'Douceur courageuse', 'Ta force est dans la patience et la bienveillance envers toi.'],
  ['Le Pendu', 'Nouveau regard', 'Fais une pause, change de point de vue, lâche prise.'],
  ['La Mort', 'Transformation', 'Quelque chose se termine pour laisser place à du neuf.'],
  ['La Tempérance', 'Harmonie', 'Avance avec modération, trouve le juste milieu.'],
  ['Le Diable', 'Attachements', 'Qu’est-ce qui te retient ? Tu peux desserrer cette chaîne.'],
  ['La Maison-Dieu', 'Bouleversement', 'Une structure s’écroule pour que tu rebâtisses plus vrai.'],
  ['L’Étoile', 'Espoir', 'Guérison, confiance en l’avenir, douce lumière.'],
  ['La Lune', 'Incertitude', 'Doutes et brouillard : avance prudemment, écoute tes ressentis.'],
  ['Le Soleil', 'Joie', 'Clarté, succès, énergie vitale. Savoure.'],
  ['Le Jugement', 'Réveil', 'Un appel intérieur à te renouveler et à te pardonner.'],
  ['Le Monde', 'Accomplissement', 'Un cycle s’achève avec réussite. Célèbre ce parcours.']
];

const CHAKRAS = [
  ['Racine', 'Base de la colonne', 'Sécurité, ancrage', 'Je suis ancrée et en sécurité.'],
  ['Sacré', 'Bas-ventre', 'Créativité, plaisir', 'J’accueille mes émotions et mon plaisir.'],
  ['Plexus solaire', 'Estomac', 'Confiance, volonté', 'J’ai confiance en ma valeur.'],
  ['Cœur', 'Centre de la poitrine', 'Amour, compassion', 'Je donne et je reçois l’amour librement.'],
  ['Gorge', 'Gorge', 'Expression, vérité', 'J’exprime ma vérité avec clarté.'],
  ['Troisième œil', 'Entre les sourcils', 'Intuition, vision', 'Je fais confiance à mon intuition.'],
  ['Couronne', 'Sommet du crâne', 'Spiritualité, sens', 'Je suis reliée à plus grand que moi.']
];

const ZODIAC = [
  ['Capricorne', '♑', 'Terre', 12, 22, 'Ambitieuse, patiente, bâtisseuse.'],
  ['Verseau', '♒', 'Air', 1, 20, 'Indépendante, originale, visionnaire.'],
  ['Poissons', '♓', 'Eau', 2, 19, 'Sensible, intuitive, rêveuse.'],
  ['Bélier', '♈', 'Feu', 3, 21, 'Énergique, courageuse, spontanée.'],
  ['Taureau', '♉', 'Terre', 4, 20, 'Stable, sensuelle, fidèle.'],
  ['Gémeaux', '♊', 'Air', 5, 21, 'Curieuse, communicante, vive.'],
  ['Cancer', '♋', 'Eau', 6, 21, 'Protectrice, émotive, attachée à son foyer.'],
  ['Lion', '♌', 'Feu', 7, 23, 'Rayonnante, généreuse, fière.'],
  ['Vierge', '♍', 'Terre', 8, 23, 'Précise, dévouée, analytique.'],
  ['Balance', '♎', 'Air', 9, 23, 'Harmonieuse, diplomate, esthète.'],
  ['Scorpion', '♏', 'Eau', 10, 23, 'Intense, profonde, passionnée.'],
  ['Sagittaire', '♐', 'Feu', 11, 22, 'Libre, optimiste, aventurière.']
];

const NUM = {
  1: 'Indépendance, initiative, leadership.', 2: 'Coopération, sensibilité, diplomatie.',
  3: 'Expression, créativité, joie.', 4: 'Stabilité, travail, fondations.',
  5: 'Liberté, changement, aventure.', 6: 'Amour, responsabilité, foyer.',
  7: 'Introspection, spiritualité, analyse.', 8: 'Ambition, pouvoir personnel, abondance.',
  9: 'Compassion, achèvement, humanisme.', 11: 'Intuition élevée, inspiration (nombre maître).',
  22: 'Bâtisseuse de grands projets (nombre maître).', 33: 'Service et amour inconditionnel (nombre maître).'
};

const MIRROR = {
  '00:00': 'Un cycle se ferme, une page blanche s’ouvre.',
  '01:01': 'Une pensée que tu as maintenant mérite ton attention.',
  '02:02': 'Équilibre et patience, fais confiance au processus.',
  '03:03': 'Créativité, expression, joie à partager.',
  '04:04': 'Fondations solides, tu es soutenue.',
  '05:05': 'Un changement approche, reste ouverte.',
  '10:10': 'Tu es sur ton chemin. Garde confiance.',
  '11:11': 'Portail d’alignement : fais un vœu, prête attention à tes pensées.',
  '12:12': 'Un nouveau cycle commence, reste confiante.',
  '13:13': 'Transformation positive en cours.',
  '14:14': 'Prends le temps de poser des bases saines.',
  '15:15': 'Ose aller vers ce qui t’attire, du mouvement arrive.',
  '20:20': 'Vision claire : regarde loin et aligne tes actes.',
  '21:21': 'Début de quelque chose de prometteur.',
  '22:22': 'Construis avec patience, ton projet a du poids.',
  '23:23': 'Une phase d’accomplissement approche.'
};

const INSPI = [
  'Ce que tu cherches te cherche aussi.',
  'Un seul geste doux aujourd’hui vaut mieux que mille résolutions.',
  'Tu n’es pas en retard, tu es à ton rythme.',
  'Plante aujourd’hui ce que tu veux récolter.',
  'Tout ne se règle pas dans la journée, et c’est très bien.',
  'Écoute ce que ton corps essaie de te dire.',
  'Ton intuition est une boussole, apprends à la lire.',
  'Remercie pour ce qui est déjà là, cela en attire davantage.',
  'Laisse partir ce qui pèse. Il y a de la place pour mieux.',
  'Ose demander. Le oui commence par la question.',
  'Prends soin de ton énergie comme d’un trésor.',
  'La douceur est une forme de force.'
];

const SPIRIT_EX = [
  ['Respiration 4-7-8', 'Inspire 4 secondes, retiens 7, expire 8. Répète 4 fois en relâchant la mâchoire.'],
  ['Méditation de la bougie', 'Allume une bougie, fixe la flamme 3 minutes. À chaque pensée, ramène doucement ton regard à la flamme.'],
  ['Scan du corps', 'Du sommet du crâne aux orteils, nomme chaque zone et relâche-la. 5 minutes suffisent.'],
  ['Marche consciente', 'Marche 10 minutes en ressentant chaque pas, les sons, les odeurs. Sans téléphone.'],
  ['Lettre à ta version future', 'Écris-toi une lettre depuis ta vie idéale, comme si tu y étais déjà.'],
  ['Cercle de gratitude', 'Cite à voix haute 10 choses pour lesquelles tu es reconnaissante, même minuscules.']
];

const RITUELS = {
  new: ['Nettoie un espace, allume une bougie.', 'Écris 3 à 5 intentions au présent.', 'Plie le papier et garde-le jusqu’à la pleine lune.'],
  full: ['Relis tes intentions de la nouvelle lune : qu’est-ce qui s’est réalisé ?', 'Écris ce que tu veux libérer (peurs, habitudes, rancunes).', 'Remercie, puis déchire ou brûle (en sécurité) le papier.']
};

const TOPICS = [
  ['Estime de soi', ['Quelles qualités mes proches me reconnaissent-ils ?', 'Qu’ai-je réussi récemment que je minimise ?', 'Que dirais-je à une amie qui se parle comme je me parle ?']],
  ['Confiance en soi', ['Quel petit risque puis-je prendre cette semaine ?', 'Quand me suis-je sentie sûre de moi, et pourquoi ?', 'Quelle peur me retient et que se passerait-il vraiment ?']],
  ['Amour de soi', ['De quoi ai-je besoin aujourd’hui, concrètement ?', 'Quelle habitude me fait du bien et laquelle m’abîme ?', 'Comment puis-je me traiter avec plus de douceur ?']],
  ['Gestion des émotions', ['Que ressens-je, et où dans mon corps ?', 'De quoi cette émotion essaie-t-elle de me protéger ?', 'Qu’est-ce qui m’aiderait à l’apaiser sans la fuir ?']],
  ['Blessures émotionnelles', ['Quelle situation me fait réagir plus fort que prévu ?', 'À quel moment de mon passé cela me fait-il penser ?', 'Que pourrait m’offrir la petite moi à cette époque ?']],
  ['Relations et attachement', ['Comment je réagis quand je me sens distante de l’autre ?', 'Ai-je tendance à trop donner ou à m’éloigner ?', 'De quoi ai-je besoin pour me sentir en sécurité en relation ?']],
  ['Poser ses limites', ['Où ai-je dit oui en pensant non ?', 'Quelle limite me ferait du bien cette semaine ?', 'Quelle phrase simple et calme puis-je utiliser pour la poser ?']],
  ['Lâcher-prise', ['Qu’est-ce que je cherche à contrôler sans pouvoir le changer ?', 'Que gagne-t-on à lâcher cette situation ?', 'Quel petit geste symbolise ce lâcher-prise ?']],
  ['Croyances limitantes', ['Quelle phrase négative sur moi se répète ?', 'Est-ce un fait ou une interprétation ?', 'Quelle pensée plus juste puis-je lui opposer ?']],
  ['Reconstruction personnelle', ['Qui ai-je envie de devenir dans un an ?', 'Quelle habitude soutiendrait cette personne ?', 'Quelle première étape puis-je faire dans les 48 heures ?']]
];

const CHALLENGES = {
  c7: { t: '7 jours : amour de soi', d: [
    'Écris 3 qualités que tu apprécies chez toi.', 'Fais une activité qui te fait plaisir, sans culpabiliser.',
    'Remplace une critique intérieure par une phrase bienveillante.', 'Dis non à quelque chose qui te pèse.',
    'Prends 10 minutes pour toi, téléphone éteint.', 'Écris-toi une lettre d’encouragement.',
    'Fais le bilan de la semaine et félicite-toi.'] },
  c14: { t: '14 jours : lâcher-prise', d: [
    'Liste ce qui te préoccupe en ce moment.', 'Sépare ce que tu contrôles de ce que tu ne contrôles pas.',
    'Respire 5 minutes en observant tes pensées passer.', 'Pardonne à quelqu’un en pensée (sans le dire).',
    'Range un espace pour faire de la place.', 'Passe 1 h sans écran.', 'Écris ce que tu libères, puis déchire la page.',
    'Accepte une imperfection chez toi aujourd’hui.', 'Laisse quelqu’un faire à sa façon sans intervenir.',
    'Marche sans but, sans objectif de performance.', 'Écris trois choses qui se sont arrangées sans que tu forces.',
    'Lâche une attente envers quelqu’un.', 'Médite 10 minutes sur « tout va bien en ce moment ».',
    'Relis ces 14 jours et note ce qui a changé.'] },
  c30: { t: '30 jours : reconstruction personnelle', d: [
    'Écris qui tu veux devenir.', 'Définis 3 valeurs essentielles.', 'Repère une habitude à arrêter.', 'Choisis une habitude à commencer.',
    'Dors à heure régulière ce soir.', 'Bois de l’eau et fais une courte marche.', 'Écris tes 3 plus grandes forces.',
    'Contacte une personne qui te fait du bien.', 'Prends 15 minutes pour un loisir.', 'Nomme une croyance limitante.',
    'Écris la croyance opposée.', 'Dis-toi une affirmation devant le miroir.', 'Fais un petit pas vers un objectif.',
    'Désencombre un tiroir ou un fichier.', 'Écris une réussite passée dont tu es fière.', 'Pose une limite claire.',
    'Médite 10 minutes.', 'Évite une plainte de la journée.', 'Écris 5 gratitudes.', 'Fais quelque chose de nouveau.',
    'Prends soin de ton corps (étirements, soin).', 'Pardonne-toi une erreur.', 'Planifie ta semaine idéale.',
    'Dis oui à une invitation qui te fait envie.', 'Relis ton journal et repère des progrès.', 'Écris une lettre à la toi d’il y a un an.',
    'Fais un geste généreux.', 'Visualise ta vie dans un an.', 'Écris ton plan pour les 3 prochains mois.',
    'Célèbre tes 30 jours à ta façon.'] }
};

/* Affirmations : bibliothèque complète (bibliothèque + miennes) */
function allAffs() {
  const out = [];
  for (const t in AFF) AFF[t].forEach(a => out.push({ t, a, own: false }));
  S.myAffs.forEach(m => out.push({ t: m.t || 'Les miennes', a: m.a, own: true, id: m.id }));
  return out;
}

/* Numérologie */
function reduceNum(n) {
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = String(n).split('').reduce((s, c) => s + +c, 0);
  return n;
}
function lifePath(iso) {
  if (!iso) return null;
  const sum = iso.replace(/\D/g, '').split('').reduce((s, c) => s + +c, 0);
  return reduceNum(sum);
}
function expressionNum(name) {
  const map = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const clean = name.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
  if (!clean) return null;
  return reduceNum([...clean].reduce((s, c) => s + (map.indexOf(c) % 9) + 1, 0));
}
function sunSign(iso) {
  if (!iso) return null;
  const [, m, d] = iso.split('-').map(Number);
  let found = ZODIAC[0];
  for (const z of ZODIAC) if (m > z[3] || (m === z[3] && d >= z[4])) found = z;
  // avant le 20 janvier -> Capricorne ; le tableau est ordonné par date de début
  if (m === 1 && d < 20) return ZODIAC[0];
  if (m === 12 && d >= 22) return ZODIAC[0];
  return found;
}
