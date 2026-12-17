// 🎓 Extra Learn lessons from the Fast Forward French cheat sheets (added 2026-12-08, written by Claude).
// They cover the rules that had no lesson yet: genders, BANGS, possessives, demonstratives, comparatives, stressed pronouns,
// COD/COI, PADS / DEAD APES, places, negation, présent spelling, impératif, passé composé / imparfait, passive, reported speech.
// Same format as learn.js: drills = [sentence with ___, 'correct|wrong|wrong', why]; the first option is the right one.
window.LESSONS = window.LESSONS || [];
window.LESSONS.push(
{id:'f-genre', name:'Masculin ou féminin? (MORT DIGS PLUCK)', level:'A', topic:'determiners',
steps:[
 {h:'Feminine endings', p:`<b>-ion, -ance / -ence, -té, -ude, -ure, -ie, -ade, -ise, -ée</b>, and a <b>double consonant + e</b> (-elle, -ille, -ette, -esse) are usually feminine.<br>la gestion · la transparence · la qualité · la culture · la stratégie · la journée · la famille`,
  ex:[['La <mark>formation</mark> commence après la <mark>réunion</mark>.','The training starts after the meeting.']]},
 {h:'Masculine endings + MORT DIGS PLUCK', p:`<b>-age, -ment, -eau, -ème, -isme, -phone, -teur</b> are usually masculine: le message, le document, le bureau, le problème, un ordinateur.<br><b>MORT DIGS PLUCK:</b> a noun ending in one of the letters M, O, R, T, D, I, G, S, P, L, U, C, K is usually masculine (le vélo, le contrat, le suivi, le pays, le personnel).<br><b>Traps to memorise:</b> <b>un</b> exemple, <b>le</b> formulaire, <b>le</b> système, <b>le</b> programme, <b>le</b> modèle, <b>le</b> groupe, <b>le</b> musée (-ée but masculine), <b>la</b> page, <b>l'</b>image (f.).`,
  ex:[['Le sous-ministre a donné <mark>un exemple</mark> concret.','The ADM gave a concrete example.']]},
 {h:'Jobs', p:`-teur → <b>-trice</b> (la directrice, l'administratrice) · -eur → <b>-euse</b> · -ier → <b>-ière</b> · -ien → <b>-ienne</b> · ending in -e → only the article changes (la gestionnaire, la ministre).`}
],
drills:[
 ['Veuillez vous procurer ___ formulaire d\'inscription.','le|la','Formulaire is masculine (a trap: it ends in -e).'],
 ['___ rapport financier est rempli de fautes.','Le|La','Rapport ends in -t (MORT DIGS PLUCK) → masculine.'],
 ['Voilà ___ autre réunion pour réviser les prévisions.','une|un','Réunion ends in -ion → feminine.'],
 ['Le sous-ministre a donné ___ exemple de développement durable.','un|une','« un exemple »: masculine, a classic trap.'],
 ['___ du programme sera absente du 15 au 18 janvier.','La directrice|La directeure|La directeuse','-teur → -trice: la directrice.'],
 ['Il a demandé à ___ de prolonger les délais.','l\'administratrice|l\'administrateure|l\'administreuse','-teur → -trice: administratrice.'],
 ['___ système de traduction automatique comporte des avantages.','Le|La','Système (-ème) is masculine.'],
 ['Nous devons améliorer ___ qualité du service.','la|le','-té → feminine: la qualité.'],
 ['___ problème a été réglé hier.','Le|La','-ème → masculine: le problème.'],
 ['___ gestion du changement est essentielle.','La|Le','-ion → feminine: la gestion.'],
 ['Il faut mettre à jour ___ programme de formation.','le|la','Programme is masculine (like système, problème).'],
 ['___ culture organisationnelle évolue.','La|Le','-ure → feminine: la culture.'],
 ['Elle a envoyé ___ message à toute l\'équipe.','un|une','-age → masculine: un message.'],
 ['Nous avons passé ___ journée à planifier.','une|un','-ée → feminine: une journée.'],
 ['Cette décision a ___ impact important.','un|une','Impact ends in -t → masculine: un impact.'],
 ['___ stratégie du ministère sera publiée.','La|Le','-ie → feminine: la stratégie.']
]},

{id:'f-adj', name:'Adjectifs : BANGS et accords', level:'A', topic:'agreement',
steps:[
 {h:'Where adjectives go: BANGS', p:`Most adjectives go <b>after</b> the noun: une femme intelligente, des documents originaux.<br><b>BANGS !</b> adjectives go <b>before</b>: Beauty (beau, joli), Age (jeune, vieux, nouveau, ancien), Number (premier, dernier, deux), Goodness (bon, mauvais), Size (grand, petit, long, court), and <b>autre</b>.<br>Before a vowel: <b>bel, nouvel, vieil</b> (un nouvel employé).`,
  ex:[['Nous avons embauché une <mark>jeune</mark> analyste très <mark>compétente</mark>.','We hired a very competent young analyst.']]},
 {h:'Agreement', p:`An adjective agrees in gender and number with its noun. Feminine: + e (-el → -elle, -en → -enne, -x → -se, -er → -ère, -f → -ve, -eur → -euse, -teur → -trice, -eau → -elle). Plural: + s (-al → -aux, -eau → -eaux; -s and -x don't change).<br>One adjective for a masculine + a feminine noun → <b>masculine plural</b>: un homme et une femme compétent<b>s</b>.`,
  ex:[['Les enjeux <mark>régionaux</mark> et les priorités <mark>nationales</mark>.','Regional issues and national priorities.']]}
],
drills:[
 ['Nous avons réservé une ___ pour la rencontre.','petite salle|salle petite','Size adjective (BANGS) → before the noun.'],
 ['Nous accueillons un ___ aujourd\'hui.','nouvel employé|nouveau employé|employé nouveau','Nouveau → nouvel before a vowel, and it goes before (Age).'],
 ['C\'est un ___.','cours intéressant|intéressant cours','Intéressant is not a BANGS adjective → after the noun.'],
 ['Supprimez l\'___ de ce document.','ancienne version|version ancienne','Ancien (= former) is an Age adjective → before.'],
 ['Nous avons organisé une réunion ___.','formelle|formele|formel','-el → -elle.'],
 ['Elle est très ___ au travail.','active|actife|actif','-f → -ve: active.'],
 ['Les documents ___ sont dans le dossier.','originaux|originals|originales','-al → -aux in the masculine plural.'],
 ['Ma collègue est ___ de la décision.','inquiète|inquiette|inquiet','-et → -ète for inquiet, complet, secret.'],
 ['C\'est une personne très ___.','sérieuse|sérieux|sérieuze','-x → -se: sérieuse.'],
 ['Le directeur et l\'adjointe sont ___.','satisfaits|satisfaites|satisfait','Masculine + feminine → masculine plural.'],
 ['Elle a proposé une ___ idée.','bonne|bone|bon','Bon → bonne (double the n); it goes before the noun (Goodness).'],
 ['Les participantes étaient ___ de la formation.','contentes|contents|content','Feminine plural subject → contentes.'],
 ['Nous avons publié les ___ résultats.','derniers|dernier|dernières','Résultats is masculine plural → derniers (Number, before).'],
 ['La ministre a fait une déclaration ___.','publique|public|publiques','Public → publique in the feminine.']
]},

{id:'f-poss', name:'Possessifs : son / sa / leur, le mien', level:'A', topic:'determiners',
steps:[
 {h:'The ending agrees with the THING', p:`mon / ma / mes · ton / ta / tes · <b>son / sa / ses</b> · notre / nos · votre / vos · leur / leurs.<br>The ending agrees with the <b>thing owned</b>, not the owner: Paul et <b>sa</b> mère · Julie et <b>son</b> frère.<br>Before a <b>vowel or mute h</b>: <b>mon, ton, son</b> even if the noun is feminine: <b>son</b> équipe, <b>mon</b> adresse.`,
  ex:[['La directrice présente <mark>son</mark> rapport et <mark>ses</mark> recommandations.','The director presents her report and her recommendations.']]},
 {h:'leur / leurs, pronouns, body parts', p:`<b>leur</b> + one thing for several owners · <b>leurs</b> + several things.<br>Pronouns: le mien, la mienne, les miens… · le sien · <b>le nôtre / le vôtre</b> (with ^) · le leur.<br>Reflexive verb + body part → <b>le / la / les</b>: je me lave <b>les</b> mains.`,
  ex:[['Votre bureau est grand; <mark>le nôtre</mark> est petit.','Your office is big; ours is small.']]}
],
drills:[
 ['Paul doit rejoindre ___ mère au restaurant.','sa|son|ses','Mère is feminine singular → sa (his).'],
 ['Julie a oublié ___ ordinateur au bureau.','son|sa','Ordinateur is masculine → son (her).'],
 ['Marie présente ___ équipe aux nouveaux employés.','son|sa','Équipe is feminine but starts with a vowel → son.'],
 ['Les employés doivent remplir ___ feuille de temps.','leur|leurs|ses','One sheet each, several owners → leur.'],
 ['Les gestionnaires ont présenté ___ recommandations.','leurs|leur|ses','Several recommendations, several owners → leurs.'],
 ['Nous avons terminé ___ rapport annuel.','notre|nos|nôtre','Determiner, masculine singular → notre (no accent).'],
 ['Votre projet est approuvé, mais ___ est encore à l\'étude.','le nôtre|le notre|notre','Pronoun → le nôtre, with the circumflex.'],
 ['Ton téléphone est sur la table; ___ est dans ma poche.','le mien|la mienne|mon','Téléphone is masculine → le mien.'],
 ['Elle s\'est cassé ___ bras en skiant.','le|son|sa','Reflexive verb + body part → definite article: le bras.'],
 ['Pouvez-vous me donner ___ adresse courriel?','votre|vos|votres','Votre + one thing.'],
 ['J\'ai mon dossier; as-tu ___?','le tien|la tienne|ton','Dossier is masculine → le tien.'],
 ['Les candidats attendent ___ résultats.','leurs|leur|ses','Several results, several owners → leurs.'],
 ['Il a une bonne relation avec ___ collègues.','ses|son|leurs','One owner (il), several colleagues → ses.'],
 ['Ces dossiers ne sont pas à nous; ce sont ___.','les leurs|leurs|les leur','Pronoun, plural → les leurs.']
]},

{id:'f-dem', name:'Démonstratifs : ce / cet / cette, celui / celle', level:'B', topic:'determiners',
steps:[
 {h:'Determiners', p:`<b>ce</b> + masculine (ce rapport) · <b>cet</b> + masculine starting with a vowel or mute h (cet employé, cet hôpital) · <b>cette</b> + feminine (cette semaine) · <b>ces</b> + plural. Near / far: -ci / -là after the noun.`,
  ex:[['<mark>Cet</mark> été, <mark>cette</mark> équipe déménage dans <mark>ces</mark> bureaux.','This summer, this team is moving into these offices.']]},
 {h:'Pronouns', p:`<b>celui</b> (m.), <b>celle</b> (f.), <b>ceux</b> (m. pl.), <b>celles</b> (f. pl.) must be followed by <b>-ci / -là</b>, <b>de</b>, <b>qui / que / dont / où</b>, or a past participle. Neutral: <b>ce, ceci, cela / ça</b>.`,
  ex:[['Ces livres sont <mark>ceux de</mark> mon ami.','These books are my friend\'s.'],['Ma collègue est <mark>celle qui</mark> est près de la fenêtre.','My colleague is the one by the window.']]}
],
drills:[
 ['___ employé travaille ici depuis dix ans.','Cet|Ce|Cette','Masculine noun starting with a vowel → cet.'],
 ['Nous occupons ___ bureaux depuis longtemps.','ces|ce|cettes','Plural → ces.'],
 ['___ semaine, nous recevons la ministre.','Cette|Cet|Ce','Semaine is feminine → cette.'],
 ['___ hôpital est le plus grand de la région.','Cet|Ce|Cette','Hôpital: masculine with a mute h → cet.'],
 ['___ rapport doit être révisé.','Ce|Cet|Cette','Rapport: masculine, consonant → ce.'],
 ['Tu as oublié ta tasse? Prends ___ de ma collègue.','celle|celui|cette','Tasse is feminine → celle de.'],
 ['Ces dossiers sont ___ que le directeur a signés.','ceux|celles|ces','Dossiers is masculine plural → ceux que.'],
 ['Je vous présente ___ qui ont gagné le prix.','ceux|ces|celui','Plural people + qui → ceux qui (ces needs a noun; ont gagné is plural, so not celui).'],
 ['Quelle voiture conduisez-vous? ___.','Celle-là|Celle|Cette-là','A pronoun alone needs -ci / -là: celle-là.'],
 ['Parmi les candidats, ___ que j\'ai rencontré est le meilleur.','celui|celle|ce','Candidat is masculine singular → celui que.'],
 ['As-tu vu cette pièce, ___ écrite par Molière?','celle|cette|celui','Celle + past participle (pièce is feminine).'],
 ['___ m\'appartient; cela t\'appartient.','Ceci|Celui|Ce','Neutral pronoun (no noun) → ceci.'],
 ['___ idée me plaît beaucoup.','Cette|Cet|Ce','Idée is feminine → cette, even before a vowel.'],
 ['Les règles actuelles sont plus simples que ___ de l\'an dernier.','celles|ceux|celle','Règles is feminine plural → celles de.']
]},

{id:'f-comp', name:'Comparatifs et superlatifs', level:'B', topic:'structure',
steps:[
 {h:'Comparing', p:`Adjective / adverb: <b>plus, moins, aussi … que</b>.<br>Noun: <b>plus de, moins de, autant de … que</b>.<br>Verb: <b>verb + plus, moins, autant que</b>.<br><b>aussi</b> + adjective · <b>autant</b> + noun or verb.`,
  ex:[['Il étudie <mark>autant qu\'</mark>avant, mais il est <mark>moins</mark> stressé.','He studies as much as before, but he is less stressed.']]},
 {h:'Superlatives and irregular forms', p:`<b>le / la / les plus</b> + adjective (+ <b>de</b>): l'employée la plus qualifiée <b>de</b> l'équipe.<br>bon → <b>meilleur</b> → le meilleur · bien → <b>mieux</b> → le mieux · mauvais → <b>pire</b> → le pire · petit (value) → <b>moindre</b>.`,
  ex:[['C\'est <mark>la meilleure</mark> solution, et elle fonctionne <mark>mieux</mark>.','It\'s the best solution, and it works better.']]}
],
drills:[
 ['La tâche est ___ claire qu\'avant.','aussi|autant|si','Adjective → aussi … que.'],
 ['Il y a ___ pression qu\'avant.','autant de|aussi de|autant','Noun → autant de.'],
 ['Il étudie ___ qu\'avant.','autant|aussi|autant de','Verb → autant que.'],
 ['Cette solution est ___ que l\'autre.','meilleure|plus bonne|mieux','Bon → meilleur(e); never « plus bon ».'],
 ['Elle travaille ___ que moi.','mieux|meilleur|plus bien','Describes the verb → adverb mieux.'],
 ['C\'est l\'employée ___ qualifiée de l\'équipe.','la plus|plus|le plus','Superlative of an adjective after the noun: the article is repeated: la plus.'],
 ['C\'est le candidat le plus expérimenté ___ tous.','de|que|des','Superlative + de: le plus … de tous.'],
 ['Il y a ___ employés cette année.','moins d\'|moins des|moins que','Noun → moins de (d\' before a vowel).'],
 ['La situation est ___ qu\'on pensait.','pire|plus pire|mal','Mauvais → pire (« plus pire » is wrong).'],
 ['C\'est lui qui perd ___ temps.','le moins de|le moins|moins du','Superlative + noun → le moins de.'],
 ['Ce présentateur est plus éloquent que ___.','lui|il|le','After que in a comparison → stressed pronoun: lui.'],
 ['Je n\'ai pas ___ doute.','le moindre|le plus petit de|le moins','Petit (in value, abstract) → le moindre.'],
 ['Nicolas étudie ___ sérieusement de tous.','le plus|la plus|plus','Adverb → le plus (invariable).'],
 ['Ce rapport est ___ long que le précédent.','moins|moins de|autant','Adjective → moins … que.']
]},

{id:'f-ton', name:'Pronoms toniques et c\'est / il est', level:'B', topic:'pronouns',
steps:[
 {h:'Stressed pronouns', p:`moi, toi, lui, elle, soi, nous, vous, <b>eux</b>, elles.<br>After a <b>preposition</b> (avec eux, chez moi), <b>que</b> in a comparison, <b>c'est</b>, <b>ne… que</b>, alone (Moi!), with aussi / non plus, and after <b>penser à, s'habituer à, s'intéresser à, tenir à, faire attention à + person</b> (je pense à elle).`,
  ex:[['Je pars avec <mark>eux</mark>; c\'est <mark>moi</mark> qui conduis.','I am leaving with them; I am the one driving.']]},
 {h:'C\'est or il est?', p:`<b>c'est / ce sont + determiner + noun</b> (c'est un bon patron) or + stressed pronoun.<br><b>il / elle est + adjective</b> or + job with no article (elle est avocate).`,
  ex:[['<mark>C\'est</mark> une excellente analyste. <mark>Elle est</mark> très rigoureuse.','She\'s an excellent analyst. She is very rigorous.']]}
],
drills:[
 ['Vous pouvez compter sur ___.','moi|me|je','After a preposition → stressed pronoun.'],
 ['Je pars en réunion avec ___.','eux|ils|leur','After avec → eux.'],
 ['Qui a envoyé le courriel? C\'est ___.','lui|il|le','After c\'est → stressed pronoun.'],
 ['Je pense souvent à ma collègue; je pense à ___.','elle|lui|la','Penser à + PERSON → à + stressed pronoun (not « je lui pense »).'],
 ['Il s\'habitue à ses nouveaux collègues; il s\'habitue à ___.','eux|leur|les','S\'habituer à + person → à eux.'],
 ['Je n\'aime pas le soccer. – ___ non plus.','Lui|Il|Le','With non plus / aussi → stressed pronoun.'],
 ['___ un bon gestionnaire.','C\'est|Il est|Elle est','Determiner + noun (un bon gestionnaire) → c\'est.'],
 ['Mon directeur? ___ très juste.','Il est|C\'est|Ce est','Adjective alone → il est.'],
 ['Ma sœur? ___ ingénieure.','Elle est|C\'est|Elle est une','Job with no article → elle est.'],
 ['___ mes nouveaux collègues.','Ce sont|Ils sont|C\'est','Plural determiner + noun → ce sont.'],
 ['Chacun pour ___.','soi|lui|se','After an indefinite subject (chacun, on) → soi.'],
 ['Elle est plus rapide que ___.','toi|tu|te','After que in a comparison → toi.'],
 ['Tais-___!','toi|te|tu','Reflexive verb in the imperative → toi.'],
 ['Fais attention à tes enfants; fais attention à ___.','eux|leur|les','Faire attention à + person → à eux.']
]},

{id:'f-cod', name:'Le / la / les ou lui / leur? (COD ou COI)', level:'B', topic:'pronouns',
steps:[
 {h:'The test: is there an « à »?', p:`<span class="anf an-verb an-r-v">verbe</span> + <span class="anf an-r-c">qqn</span> (no preposition) = COD → <span class="anf an-pron">le, la, l', les</span>.<br><span class="anf an-verb an-r-v">verbe</span> + <span class="anf an-prep">à</span> + <span class="anf an-r-c">qqn</span> = COI → <span class="anf an-pron">lui</span> (him OR her), <span class="anf an-pron">leur</span> (them, never with -s here).<br>The pronoun goes <b>before the conjugated verb</b> (je <b>lui</b> ai parlé), or before the infinitive (je vais <b>lui</b> parler).`,
  ex:[['J\'appelle ma collègue → je <mark>l\'</mark>appelle. Je parle à ma collègue → je <mark>lui</mark> parle.','I call my colleague → I call her. I talk to my colleague → I talk to her.']]},
 {h:'Lists to memorise', p:`<b>COD:</b> aider, appeler, encourager, engager, informer, inviter, prévenir, rappeler (call back), rencontrer, voir, remercier, consulter, écouter, attendre qqn.<br><b>COI:</b> conseiller, demander, dire, envoyer, expliquer, offrir, parler, proposer, rappeler (remind), suggérer, <b>téléphoner</b>, répondre, permettre, promettre <b>à qqn</b>.`}
],
drills:[
 ['Ma patronne est stressée; je ___ enverrai le rapport ce soir.','lui|la|leur','Envoyer qqch À qqn → lui.'],
 ['Mon père a appelé; je ___ rappellerai demain.','le|lui|l\'y','Rappeler qqn (to call back) → COD: le.'],
 ['Ces employés travaillent fort; je ___ dirai de partir plus tôt.','leur|les|leurs','Dire À qqn → leur (no s).'],
 ['J\'aime ma voiture et je ___ conduis tous les jours.','la|lui|en','Conduire qqch → COD: la.'],
 ['Pourrais-tu ___ demander d\'achever la tâche?','lui|le|la','Demander À qqn de → lui.'],
 ['Le patron ___ a engagée il y a deux mois.','l\'|lui|leur','Engager qqn → COD (l\' = elle, hence engagée).'],
 ['Je vais ___ informer du changement aujourd\'hui.','les|leur|leurs','Informer qqn de qqch → COD: les.'],
 ['On ___ a téléphoné tout de suite après la conférence.','lui|l\'|le','Téléphoner À qqn → lui (a classic trap).'],
 ['Il faudra ___ suggérer d\'investir son argent.','lui|le|la','Suggérer À qqn de → lui.'],
 ['Je ___ aide à comprendre la leçon.','l\'|lui|leur','Aider qqn à → COD: l\'.'],
 ['Vous devrez ___ proposer de venir à la fête.','leur|les|leurs','Proposer À qqn de → leur.'],
 ['Je ___ ai rappelé d\'acheter du café.','lui|l\'|le','Rappeler À qqn de (to remind) → lui.'],
 ['Si tu veux, tu pourras ___ inviter au concert.','les|leur|leurs','Inviter qqn à → COD: les.'],
 ['Nous ___ avons parlé de leur rendement.','leur|les|leurs','Parler À qqn → leur.'],
 ['J\'ai écrit à la ministre, mais elle ne ___ a pas répondu.','m\'|me l\'|moi','Répondre À qqn → me / m\' (je → me).'],
 ['Elle va ___ rencontrer aujourd\'hui pour tout expliquer.','le|lui|leur','Rencontrer qqn → COD: le.']
]},

{id:'f-inf', name:'Infinitif : PADS, DEAD APES, futur proche', level:'A', topic:'infinitive',
steps:[
 {h:'PADS and two verbs', p:`After <b>P</b>our, <b>À</b>, <b>D</b>e, <b>S</b>ans → <b>infinitive</b>.<br>Two verbs in a row → the second is an <b>infinitive</b>, except after <b>être / avoir</b> (→ past participle).<br>Check -er / -é by swapping in <b>vendre / vendu</b>.`,
  ex:[['Il est important <mark>de</mark> considérer toutes les options <mark>avant de</mark> décider.','It\'s important to consider all options before deciding.']]},
 {h:'DEAD APES, futur proche, passé récent', p:`No preposition after <b>désirer, espérer, adorer, détester, aimer, préférer, entendre, souhaiter</b> (+ aller, devoir, pouvoir, vouloir, savoir, falloir).<br>Futur proche: <b>aller + infinitive</b>. Passé récent: <b>venir de + infinitive</b>.`,
  ex:[['Nous <mark>espérons</mark> vous <mark>voir</mark>; je <mark>viens de</mark> vous écrire.','We hope to see you; I just wrote to you.']]}
],
drills:[
 ['Il faut travailler sans se ___.','décourager|découragé|décourage','After sans (PADS) → infinitive.'],
 ['Nous allons ___ au restaurant.','manger|mangé|mangeons','Second verb after aller → infinitive.'],
 ['Après avoir ___, il est allé dormir.','mangé|manger|mange','After avoir → past participle.'],
 ['Nous espérons ___ votre réponse bientôt.','recevoir|de recevoir|à recevoir','Espérer (DEAD APES) + infinitive with no preposition.'],
 ['Je souhaite ___ ce poste.','obtenir|d\'obtenir|à obtenir','Souhaiter (DEAD APES) + infinitive directly.'],
 ['Cet exercice est difficile à ___.','comprendre|compris|comprend','À (PADS) + infinitive.'],
 ['Vous devez ___ à toutes les questions.','répondre|répondu|répondez','After devoir → infinitive.'],
 ['Elle a ___ le dossier hier.','envoyé|envoyer|envoyait','After avoir → past participle (vendu, not vendre).'],
 ['Je viens ___ terminer le rapport.','de|à|—','Passé récent: venir DE + infinitive.'],
 ['Le gestionnaire vous laisse ___ les membres de l\'équipe.','choisir|choisi|choisissez','After laisser → infinitive.'],
 ['Il préfère ___ de la maison.','travailler|de travailler|à travailler','Préférer (DEAD APES) + infinitive directly.'],
 ['Pour ___, il faut persévérer.','réussir|réussi|réussit','After pour → infinitive.'],
 ['Nous allons ___ les résultats demain.','publier|publié|publions','Futur proche: aller + infinitive (only aller is conjugated).'],
 ['Il est parti sans ___ au revoir.','dire|dit|disant','After sans → infinitive.']
]},

{id:'f-lieux', name:'Prépositions : villes, pays, transport, temps', level:'A', topic:'prepositions',
steps:[
 {h:'Places', p:`<b>à</b> + city / island (à Ottawa, à Terre-Neuve) · <b>au</b> + masculine country / province (au Canada, au Québec, au Mexique) · <b>aux</b> + plural (aux États-Unis) · <b>en</b> + feminine or vowel (en France, en Ontario, en Alberta). Ending in -e → feminine, except le Mexique, le Cambodge, le Mozambique; la Saskatchewan is feminine.<br><b>chez</b> + person (chez le médecin).`,
  ex:[['Elle habite <mark>à</mark> Gatineau, travaille <mark>en</mark> Ontario et voyage <mark>au</mark> Mexique.','She lives in Gatineau, works in Ontario and travels to Mexico.']]},
 {h:'Transport and time', p:`<b>en</b> voiture / autobus / avion / train, but <b>à</b> pied / vélo / cheval.<br><b>en</b> 20 minutes (time needed) · <b>dans</b> 20 minutes (from now) · <b>en</b> mai, en 2027, en été, but <b>au</b> printemps · <b>à</b> 10 h · <b>pendant</b> = during · <b>depuis</b> + présent = for / since (still going on).`}
],
drills:[
 ['Je travaille ___ Ontario.','en|au|à','Starts with a vowel → en.'],
 ['Ma famille habite ___ Manitoba.','au|en|à','Masculine (doesn\'t end in -e) → au.'],
 ['Nous partons ___ Mexique en mars.','au|en|à','Le Mexique is a masculine exception → au.'],
 ['Elle a déménagé ___ Colombie-Britannique.','en|au|à la','Feminine → en.'],
 ['Il y a une conférence ___ Toronto.','à|en|au','City → à.'],
 ['Ils voyagent souvent ___ États-Unis.','aux|en|au','Plural → aux.'],
 ['Je vais au travail ___ vélo.','à|en|avec','À pied, à vélo, à cheval.'],
 ['Il va au travail ___ autobus.','en|à|dans','Vehicles you ride inside → en.'],
 ['J\'ai rendez-vous ___ le dentiste.','chez|à|au','Person → chez.'],
 ['Je reviens ___ dix minutes.','dans|en|depuis','From now on → dans.'],
 ['J\'ai fait ce rapport ___ deux heures.','en|dans|pendant','Time needed to do something → en.'],
 ['Je travaille ici ___ cinq ans.','depuis|pendant|il y a','Still going on → depuis + présent.'],
 ['La formation aura lieu ___ printemps.','au|en|à','Au printemps (but en été, en automne, en hiver).'],
 ['Elle est née ___ Saskatchewan.','en|au|à','La Saskatchewan is feminine → en.']
]},

{id:'f-neg', name:'La négation (pas de, ne… que, ne pas + infinitif)', level:'A', topic:'negation',
steps:[
 {h:'Where it goes', p:`<b>ne … pas</b> around the <b>conjugated verb</b> (the auxiliary in compound tenses): je n'ai pas fini. Object pronouns stay inside: je ne le lui ai pas dit.<br>With an <b>infinitive</b>: <b>ne pas</b> together before it: Veuillez ne pas fumer.`,
  ex:[['Je <mark>ne</mark> lui ai <mark>pas</mark> encore répondu.','I haven\'t answered him yet.']]},
 {h:'un / du / des → de; ne… que', p:`After a negation, <b>un, une, du, de la, des → de (d')</b>: je n'ai pas <b>de</b> voiture. Except with <b>être</b>: ce n'est pas <b>un</b> problème.<br><b>ne … que = only</b>: il n'a que deux heures.`,
  ex:[['Nous n\'avons <mark>pas de</mark> budget cette année.','We have no budget this year.']]}
],
drills:[
 ['Il n\'a pas reçu ___ cadeau à sa fête.','de|un|des','After a negation, un → de.'],
 ['Je n\'ai pas ajouté ___ sucre.','de|du|le','After a negation, du → de.'],
 ['Ce n\'est pas ___ problème.','un|de|d\'','With être, the article stays: pas un problème.'],
 ['Veuillez ___ utiliser cette salle.','ne pas|n\'utilisez pas|pas','Negative infinitive → ne pas together before it.'],
 ['Je ___ ai pas encore parlé.','ne lui|lui ne|ne pas lui','Ne + pronoun + verb + pas.'],
 ['Il ___ que deux heures pour terminer.','n\'a|a|n\'a pas','Ne … que = only (no « pas »).'],
 ['Elle n\'a ___ fini son rapport.','pas|pas de|ne','Ne … pas around the auxiliary: n\'a pas fini.'],
 ['Nous n\'avons ___ d\'employés disponibles.','plus|pas de|aucun','Ne … plus (no longer) + d\'employés; « pas de d\' » doubles the de.'],
 ['Il est important de ___ oublier les délais.','ne pas|pas|n\'','Negative infinitive: de ne pas oublier.'],
 ['Il n\'y a ___ au bureau.','personne|pas personne|personne pas','Ne … personne: no « pas » with personne / rien / jamais.'],
 ['Je ne comprends ___. (I really don\'t understand.)','vraiment pas|pas vraiment','vraiment pas = really not; pas vraiment = not quite.'],
 ['Elle n\'a ___ eu de problème.','jamais|jamais pas|pas jamais','Ne … jamais replaces pas.']
]},

{id:'f-pres', name:'Présent : verbes à changement d\'orthographe', level:'A', topic:'conjugation',
steps:[
 {h:'The 5 spelling rules', p:`1. <b>-cer → ç</b> (nous commençons), <b>-ger → ge</b> (nous mangeons) before o.<br>2–3. <b>é / e</b> in the second-last syllable → <b>è</b> except nous / vous: je préfère, j'achète.<br>4. <b>-oyer / -uyer → i</b> except nous / vous: j'envoie.<br>5. <b>appeler / jeter</b> double the consonant except nous / vous: j'appelle, je jette.`,
  ex:[['Nous <mark>commençons</mark> à 9 h; ils <mark>préfèrent</mark> 10 h.','We start at 9; they prefer 10.']]},
 {h:'SEX DATE and the others', p:`je: -s, -e, -x (or -ai) · tu: -s (or -x) · il: -d, -a, -t, -e.<br>nous -ons (sommes) · vous -ez (êtes, dites, faites) · ils -ent (ont, sont, vont, font).`}
],
drills:[
 ['Nous ___ la réunion à 9 h.','commençons|commencons|commenceons','-cer → ç before o.'],
 ['Nous ___ à la cafétéria.','mangeons|mangons|mangeont','-ger → ge before o.'],
 ['Je ___ travailler de la maison.','préfère|préfére|préfèr','é → è except nous / vous.'],
 ['Nous ___ travailler de la maison.','préférons|préfèrons|préfèrent','nous keeps é.'],
 ['J\'___ les fournitures pour l\'équipe.','achète|achete|achètte','e → è except nous / vous.'],
 ['J\'___ le courriel tout de suite.','envoie|envoye|envois','-oyer → i except nous / vous.'],
 ['Je vous ___ demain.','appelle|appele|appèle','appeler doubles the l.'],
 ['Nous vous ___ demain.','appelons|appellons|appelions','nous: no doubling.'],
 ['Vous ___ toujours la vérité.','dites|disez|dîtes','dire → vous dites (like êtes, faites).'],
 ['Ils ___ leurs devoirs.','font|faisent|fait','faire → ils font (like ont, sont, vont).'],
 ['Il ___ au courriel.','répond|répont|réponds','-dre verbs: il répond (D in DATE).'],
 ['Tu ___ partir à 16 h.','peux|peus|peut','pouvoir: je / tu peux (X in SEX).'],
 ['Elle ___ ses collègues tous les jours.','appelle|appele|appel','il / elle appelle.'],
 ['Ils ___ les anciens dossiers.','jettent|jetent|jètent','jeter doubles the t except nous / vous.']
]},

{id:'f-imper', name:'L\'impératif', level:'A', topic:'conjugation',
steps:[
 {h:'Formation', p:`tu / nous / vous of the présent, <b>no subject</b>. <b>-er verbs drop the -s</b> in the tu form: parle!, envoie!, va! (also offre, ouvre).<br>Irregular: <b>sois / soyons / soyez · aie / ayons / ayez · sache / sachons / sachez · veuillez</b>.`,
  ex:[['<mark>Veuillez</mark> trouver ci-joint le rapport. <mark>Soyez</mark> à l\'heure.','Please find the report attached. Be on time.']]},
 {h:'Pronouns', p:`Affirmative: after the verb with hyphens (envoyez-<b>le-moi</b>, amuse-<b>toi</b>). Negative: before, as usual (ne <b>me l'</b>envoyez pas).`}
],
drills:[
 ['___ ce document, s\'il te plaît.','Envoie|Envoies|Envoi','-er verb, tu form → no s.'],
 ['___ à l\'heure demain.','Soyez|Êtes|Soiez','être → soyez.'],
 ['___ patient, tu vas réussir.','Sois|Es|Soit','être (tu) → sois.'],
 ['___ remplir le formulaire ci-joint.','Veuillez|Voulez|Veuillent','Polite request → veuillez + infinitive.'],
 ['N\'___ pas peur de poser des questions.','ayez|avez|aiez','avoir → ayez.'],
 ['___ que la réunion est annulée.','Sachez|Savez|Sachiez','savoir → sachez.'],
 ['___ au bureau dès que possible.','Va|Vas|Vat','aller (tu) → va (no s).'],
 ['Envoyez-___ le rapport avant midi.','moi|me|je','Affirmative imperative → moi after the verb.'],
 ['Ne ___ envoyez pas avant lundi.','me l\'|le-moi|moi le','Negative imperative → pronouns before the verb.'],
 ['___ la fenêtre, il fait chaud.','Ouvre|Ouvres|Ouvri','ouvrir works like -er: ouvre.'],
 ['Asseyez-___ ici.','vous|toi|se','vous form → asseyez-vous.'],
 ['___ ensemble pour trouver une solution.','Travaillons|Travaillez-nous|Nous travaillons','nous form without subject: travaillons.']
]},

{id:'f-pc', name:'Passé composé, imparfait, plus-que-parfait', level:'B', topic:'tenses',
steps:[
 {h:'Avoir or être?', p:`Most verbs: <b>avoir</b>. <b>Être</b>: DR & MRS VANDERTRAMPP (devenir, rester, monter, rentrer, sortir, venir, aller, naître, descendre, entrer, revenir, tomber, retourner, arriver, mourir, passer, partir), all <b>pronominal</b> verbs, the passive. With être, agree with the subject.<br>VANDERTRAMP + direct object → avoir: elle a sorti les poubelles.`,
  ex:[['Elle <mark>est arrivée</mark> à 9 h et <mark>a commencé</mark> la réunion.','She arrived at 9 and started the meeting.']]},
 {h:'Passé composé vs imparfait vs plus-que-parfait', p:`<b>Passé composé</b>: a completed event (hier, soudain, une fois, à 9 h).<br><b>Imparfait</b>: description, background, habit (avant, souvent, tous les jours, pendant que).<br><b>Plus-que-parfait</b>: a step further back, "had done" (déjà, avant que…).`,
  ex:[['Je <mark>travaillais</mark> quand le téléphone <mark>a sonné</mark>; le client <mark>avait</mark> déjà <mark>écrit</mark>.','I was working when the phone rang; the client had already written.']]}
],
drills:[
 ['Hier, la directrice ___ à 8 h.','est arrivée|a arrivé|arrivait','Arriver (VANDERTRAMP) → être, agrees with elle.'],
 ['Nous ___ la réunion à 10 h.','avons commencé|sommes commencés|commencions','A completed event at a specific time → passé composé with avoir.'],
 ['Elles ___ et ont sorti les poubelles.','sont sorties|ont sorti|sont sortis','Sortir with no object → être, feminine plural.'],
 ['Il ___ les boîtes au troisième étage.','a monté|est monté|montait','Monter + direct object (les boîtes) → avoir.'],
 ['Avant, il ___ à Toronto.','travaillait|a travaillé|avait travaillé','Avant = past habit → imparfait.'],
 ['Je ___ quand le téléphone a sonné.','travaillais|ai travaillé|travaille','The background action → imparfait.'],
 ['Quand je suis arrivé, la réunion ___ déjà commencé.','avait|a|aurait','Before another past action → plus-que-parfait (avait commencé).'],
 ['Elle ___ en 1985.','est née|a né|naissait','Naître → être: elle est née.'],
 ['Nous nous ___ bien amusés.','sommes|avons|étions','Pronominal verb → être.'],
 ['Tous les lundis, nous ___ une réunion d\'équipe.','avions|avons eu|aurons eu','Tous les lundis = past habit → imparfait.'],
 ['Il ___ beau quand nous sommes partis.','faisait|a fait|fait','Weather / background in a past story → imparfait.'],
 ['Soudain, l\'alarme ___.','a sonné|sonnait|avait sonné','Soudain = a sudden event → passé composé.'],
 ['Les employés ___ restés tard hier.','sont|ont|avaient','Rester (VANDERTRAMP) → être.'],
 ['Il m\'a dit qu\'il ___ le rapport la veille.','avait envoyé|a envoyé|envoyait','The day before another past moment → plus-que-parfait.']
]},

{id:'f-pass', name:'Voix passive et « on »', level:'C', topic:'passive',
steps:[
 {h:'Forming the passive', p:`<b>être</b> in the tense of the active verb + <b>past participle agreeing with the subject</b>: La lettre <b>est envoyée</b> (présent) · <b>a été envoyée</b> (passé composé) · <b>était envoyée</b> (imparfait) · <b>sera envoyée</b> (futur).`,
  ex:[['Les données <mark>seront vérifiées</mark> par les analystes.','The data will be checked by the analysts.']]},
 {h:'No passive with à-verbs', p:`Only verbs with a <b>direct object</b> can be passive. With dire à, demander à, promettre à, répondre à, permettre à, conseiller à, défendre à → use <b>on</b>:<br>"I was told" = <b>on m'a dit</b> · "She was asked" = <b>on lui a demandé</b> · "My email wasn't answered" = <b>on n'a pas répondu</b> à mon courriel.`}
],
drills:[
 ['La lettre ___ hier.','a été envoyée|a été envoyé|est envoyée','Passé composé passive: a été + participle agreeing with lettre (f.).'],
 ['Les rapports ___ la semaine prochaine.','seront publiés|seront publiées|vont publier','Futur passive; rapports is masculine plural.'],
 ['"I was told not to smoke." → ___ de ne pas fumer.','On m\'a dit|J\'ai été dit|Je suis dit','Dire À qqn → no passive: on m\'a dit.'],
 ['"He was promised a promotion." → ___ une promotion.','On lui a promis|Il a été promis|Il est promis','Promettre À qqn → on lui a promis.'],
 ['"My question hasn\'t been answered." → ___ à ma question.','On n\'a pas répondu|Ma question n\'a pas été répondue|Je n\'ai pas été répondu','Répondre À → no passive.'],
 ['Les décisions ___ par le comité chaque mois.','sont prises|sont pris|prennent','Présent passive; décisions is feminine plural → prises.'],
 ['"She was asked to stay." → ___ de rester.','On lui a demandé|Elle a été demandée|Elle est demandée','Demander À qqn de → on lui a demandé.'],
 ['Le projet ___ par la ministre l\'an dernier.','a été approuvé|a approuvé|était approuvée','Passive passé composé: a été approuvé (projet, m.).'],
 ['Les candidates ___ demain.','seront informées|seront informés|informeront','Informer qqn (COD) → passive possible; feminine plural.'],
 ['"We were allowed to leave early." → ___ de partir tôt.','On nous a permis|Nous avons été permis|Nous sommes permis','Permettre À qqn de → on nous a permis.']
]},

{id:'f-ind', name:'Le discours indirect au passé', level:'C', topic:'tenses',
steps:[
 {h:'Tense shifts after « il a dit que »', p:`présent → <b>imparfait</b> · futur → <b>conditionnel présent</b> · passé composé → <b>plus-que-parfait</b> · imparfait, conditionnel → no change · impératif → <b>de + infinitive</b>.<br>Est-ce que → <b>si</b> · qu'est-ce que → <b>ce que</b>.`,
  ex:[['« J\'irai à Montréal demain. » → Elle a dit qu\'elle <mark>irait</mark> à Montréal <mark>le lendemain</mark>.','"I will go to Montreal tomorrow." → She said she would go to Montreal the next day.']]},
 {h:'Time words', p:`aujourd'hui → <b>ce jour-là</b> · hier → <b>la veille</b> · demain → <b>le lendemain</b> · la semaine prochaine → <b>la semaine suivante</b> · le mois dernier → <b>le mois précédent</b>.`}
],
drills:[
 ['« Je vais bien. » → Paul a dit qu\'il ___ bien.','allait|va|irait','Présent → imparfait.'],
 ['« Je finirai demain. » → Elle a dit qu\'elle ___ le lendemain.','finirait|finira|finissait','Futur → conditionnel présent.'],
 ['« J\'ai envoyé le rapport. » → Il a dit qu\'il ___ le rapport.','avait envoyé|a envoyé|enverrait','Passé composé → plus-que-parfait.'],
 ['« Arrête ce que tu fais! » → Elle lui a demandé ___ ce qu\'il faisait.','d\'arrêter|qu\'il arrête|arrête','Impératif → de + infinitive.'],
 ['« Est-ce que tu viens? » → Il m\'a demandé ___ je venais.','si|que|ce que','Est-ce que → si.'],
 ['« Qu\'est-ce que tu veux? » → Il m\'a demandé ___ je voulais.','ce que|qu\'est-ce que|que','Qu\'est-ce que → ce que.'],
 ['« Je partirai demain. » → Il a dit qu\'il partirait ___.','le lendemain|demain|la veille','Demain → le lendemain.'],
 ['« Je l\'ai vu hier. » → Elle a dit qu\'elle l\'avait vu ___.','la veille|hier|le lendemain','Hier → la veille.'],
 ['« Pourrais-tu finir jeudi? » → Il a demandé si elle ___ finir jeudi.','pourrait|pouvait|pourra','The conditionnel doesn\'t change.'],
 ['« Nous travaillions tard. » → Ils ont dit qu\'ils ___ tard.','travaillaient|avaient travaillé|travailleraient','The imparfait doesn\'t change.']
]},

{id:'f-adv', name:'Adverbes : formation, place, bon / bien', level:'B', topic:'adverbs',
steps:[
 {h:'Forming adverbs', p:`Feminine adjective + <b>-ment</b> (heureusement) · vowel adjective + ment (poliment, vraiment) · <b>-ant → -amment</b>, <b>-ent → -emment</b> (constamment, évidemment) · <b>-ément</b>: précisément, énormément · irregular: brièvement, gentiment, bien, mal.`,
  ex:[['Il répond <mark>poliment</mark> et <mark>fréquemment</mark>.','He answers politely and frequently.']]},
 {h:'Where they go; bon or bien?', p:`Simple tense: after the verb · compound tense: between auxiliary and participle (il a <b>bien</b> travaillé) · negative: after pas, except long adverbs (probablement, certainement, sans doute) before pas.<br><b>bon / meilleur</b> + noun (adjective) · <b>bien / mieux</b> + verb (adverb).`}
],
drills:[
 ['Il répond ___ aux questions des clients.','constamment|constament|constantement','-ant → -amment.'],
 ['___, la réunion est annulée.','Évidemment|Évidamment|Évidentement','-ent → -emment.'],
 ['Elle parle ___ à tout le monde.','poliment|polement|polimant','Vowel adjective (poli) + ment.'],
 ['Expliquez ___ la situation.','brièvement|brèvement|brefment','Bref → brièvement.'],
 ['Elle ___ hier soir.','a bien dormi|a dormi bien|bien a dormi','Compound tense: a short adverb goes between the auxiliary and the participle.'],
 ['Elle n\'est ___ pas arrivée.','probablement|pas probablement','Long adverb → before pas.'],
 ['Elle n\'a pas ___ dormi.','bien|bon|bonne','Describes the verb → bien.'],
 ['C\'est une ___ idée.','bonne|bien|mieux','Describes a noun → adjective bonne.'],
 ['Ce plan fonctionne ___ que l\'ancien.','mieux|meilleur|plus bien','Describes the verb → mieux.'],
 ['Il a ___ décrit le problème.','précisément|précisement|précisemment','Précis → précisément (-ément).'],
 ['Elle a ___ fait son travail.','mal|mauvais|mauvaise','Describes the verb → mal.'],
 ['Nous nous rencontrons ___.','fréquemment|fréquement|fréquentement','-ent → -emment.']
]}
);
