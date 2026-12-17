// Replacing complements with pronouns (COD / COI / y / en, one or two at a time).
// Written by Claude, 2026-12-09, because Nick finds double pronouns hard. Examples are hand-annotated (SLE_ANALYSE.mark).
(function(){
const A=window.SLE_ANALYSE, M=A?A.mark:(s=>s), ex=(m,en)=>[M(m),en];
const V='<span class="anf an-verb an-r-v">verbe</span>';
const Q=x=>`<span class="anf an-r-c">${x}</span>`, P=x=>`<span class="anf an-prep">${x}</span>`, N=x=>`<span class="anf an-pron">${x}</span>`;
const ORDER=`<table class="sk" style="text-align:center;max-width:560px"><tr><td>${N('me<br>te<br>se<br>nous<br>vous')}</td><td>→</td><td>${N('le<br>la<br>les')}</td><td>→</td><td>${N('lui<br>leur')}</td><td>→</td><td>${N('y')}</td><td>→</td><td>${N('en')}</td><td>→</td><td>${V}</td></tr>
<tr class="small muted"><td>person<br>(1st, 2nd)</td><td></td><td>COD</td><td></td><td>COI<br>(à + person)</td><td></td><td>à + thing,<br>place</td><td></td><td>de + thing,<br>quantity</td><td></td><td></td></tr></table>`;

const L=window.LESSONS=window.LESSONS||[];
const lessons=[
{id:'cod-1', name:'🎯 Remplacer UN complément : le, lui, y ou en?', level:'B', topic:'pronouns',
steps:[
 {h:'Ask the verb its question, then pick the pronoun', p:`Find the complement, then ask these in order:<br>
1. ${V} + ${P('de')} + ${Q('quoi ?')}, or a quantity (des, du, un, deux, plusieurs…)? → ${N('en')}<br>
2. ${V} + ${P('à')} + ${Q('quoi ?')}, or a place (au bureau, chez, dans…)? → ${N('y')}<br>
3. ${V} + ${P('à')} + ${Q('qui ?')} (a person) = COI → ${N('lui')} (him OR her) / ${N('leur')} (them)<br>
4. ${V} + ${Q('qui ? / quoi ?')} with <b>no preposition</b> and le / la / les / mon / ce… = COD → ${N("le / la / l' / les")}`,
  ex:[ex("J'_p.s envoie_v.v le_d.c.COD rapport_n.c.COD à_prep.c.COI la_d.c.COI ministre_n.c.COI .",'I send the report to the minister.'),
      ex("Je_p.s l'_p.c.COD envoie_v.v à_prep.c.COI la_d.c.COI ministre_n.c.COI .",'COD replaced: envoyer quoi? le rapport → l\''),
      ex("Je_p.s lui_p.c.COI envoie_v.v le_d.c.COD rapport_n.c.COD .",'COI replaced: envoyer à qui? à la ministre → lui')]},
 {h:'French ≠ English: check the French verb', p:`Many verbs take a preposition in English but <b>not</b> in French, so they take a COD (le / la / les):<br>${Q('attendre')} qqn (wait FOR) · ${Q('chercher')} (look FOR) · ${Q('écouter')} (listen TO) · ${Q('regarder')} (look AT) · ${Q('demander')} qqch (ask FOR) · ${Q('payer')} qqch (pay FOR)<br>And some take ${P('à')} in French but not in English, so they take a COI (lui / leur):<br>${Q('téléphoner')} ${P('à')} · ${Q('répondre')} ${P('à')} · ${Q('obéir')} ${P('à')} · ${Q('ressembler')} ${P('à')} · ${Q('plaire')} ${P('à')} · ${Q('conseiller')} ${P('à')} · ${Q('demander')} ${P('à')} qqn`,
  ex:[ex("J'_p.s attends_v.v le_d.c.COD directeur_n.c.COD . → Je_p.s l'_p.c.COD attends_v.v .",'I am waiting for the director → I am waiting for him. (COD)'),
      ex("Je_p.s téléphone_v.v au_prep.c.COI directeur_n.c.COI . → Je_p.s lui_p.c.COI téléphone_v.v .",'I phone the director → I phone him. (COI)')]},
 {h:'Where the pronoun goes', p:`• Before the <b>conjugated verb</b>: je ${N('le')} lis.<br>• Compound tense: before the <b>auxiliary</b>: je ${N('l\'')}ai lu.<br>• Verb + infinitive: before the <b>infinitive</b>: je vais ${N('le')} lire.<br>• Negation wraps the pronoun and the verb: je <b>ne</b> ${N('l\'')}ai <b>pas</b> lu.<br>• Positive command: <b>after</b> the verb with a hyphen: lis-${N('le')}! (me → moi: aide-${N('moi')}!) · Negative command: back before: ne ${N('le')} lis pas!`,
  ex:[ex("Je_p.s ne_adv.x l'_p.c.COD ai_v.v pas_adv.x lu_v.v .",'I have not read it.'),ex('Envoyez_v.v -la_p.c.COD aujourd\'hui_adv.c.circ !','Send it today!')]},
 {h:'Agreement trap', p:`With <b>avoir</b>, the past participle agrees with a COD placed <b>before</b> it: ${N('le / la / les / l\' / que')}.<br>It <b>never</b> agrees with ${N('lui')}, ${N('leur')} or ${N('en')}.`,
  ex:[ex("La_d.c.COD lettre_n.c.COD ? Je_p.s l'_p.c.COD ai_v.v envoyée_v.v .",'The letter? I sent it. (l\' = la lettre → envoyée)'),ex("Des_d.c.COD lettres_n.c.COD ? J'_p.s en_p.c.COD ai_v.v envoyé_v.v trois_num.x .",'Letters? I sent three. (en → no agreement)')]}
],
drills:[
 ['J\'envoie le rapport à la ministre. → Je ___ envoie à la ministre.','l\'|lui|en','Envoyer quoi? « le rapport », no preposition → COD → le (l\' before a vowel).'],
 ['J\'envoie le rapport à la ministre. → Je ___ envoie le rapport.','lui|la|l\'','Envoyer à qui? « à la ministre », à + person → COI → lui (him OR her).'],
 ['Nous attendons les résultats. → Nous ___ attendons.','les|leur|en','Attendre quoi? No « for » in French → COD → les.'],
 ['Elle téléphone à ses collègues. → Elle ___ téléphone.','leur|les|leurs','Téléphoner à qqn → COI → leur (never « leurs » before a verb).'],
 ['Il répond aux courriels. → Il ___ répond.','y|leur|les','Répondre à + THING → y. (lui / leur are only for people.)'],
 ['Il répond à la directrice. → Il ___ répond.','lui|la|y','Répondre à + PERSON → COI → lui.'],
 ['Je cherche mes clés. → Je ___ cherche.','les|leur|en','Chercher quoi? No « for » in French → COD → les.'],
 ['Elle a besoin de ces données. → Elle ___ a besoin.','en|les|y','Avoir besoin DE + thing → en.'],
 ['Nous avons reçu des plaintes. → Nous ___ avons reçu.','en|les|y','« des plaintes » is indefinite (some complaints) → en. No agreement with en: reçu.'],
 ['Nous avons reçu les plaintes. → Nous ___ avons reçues.','les|en|leur','« les plaintes » is a definite COD → les. Placed before avoir → reçues agrees.'],
 ['Il a trois rapports à lire. → Il ___ a trois à lire.','en|les|y','Number + noun → en, and keep the number: il en a trois.'],
 ['Je vais au bureau demain. → J\'___ vais demain.','y|en|lui','A place (au bureau) → y.'],
 ['Elle revient de Montréal. → Elle ___ revient.','en|y|la','De + place → en.'],
 ['Je pense à mon examen. → J\'___ pense.','y|lui|en','Penser à + thing → y.'],
 ['Je pense à ma sœur. → Je pense ___.','à elle|lui|y','Penser à + PERSON → à elle (stressed pronoun), not lui. Same with s\'intéresser à, faire attention à.'],
 ['Vous écoutez la radio? Oui, je ___ écoute.','l\'|lui|y','Écouter quoi? No « to » in French → COD → l\'.'],
 ['Avez-vous demandé l\'adresse? Oui, je ___ ai demandée.','l\'|lui|en','Demander QUOI → COD → l\' (= l\'adresse, feminine), so demandée agrees.'],
 ['Avez-vous demandé à Luc? Oui, je ___ ai demandé.','lui|l\'|le','Demander À qqn → COI → lui. No agreement with lui.'],
 ['Il ressemble à son père. → Il ___ ressemble.','lui|le|y','Ressembler à + person → COI → lui.'],
 ['Les employés ont parlé du projet. → Ils ___ ont parlé.','en|y|l\'','Parler DE + thing → en.'],
 ['Je vais aider mes collègues. → Je vais ___ aider.','les|leur|leurs','Aider qqn (no preposition) → COD → les, placed before the infinitive.'],
 ['Je vais écrire à mes collègues. → Je vais ___ écrire.','leur|les|leurs','Écrire à qqn → COI → leur, placed before the infinitive.'],
 ['Je n\'ai pas lu la note. → Je ne ___ ai pas lue.','l\'|la|lui','ne + pronoun + auxiliary + pas: je ne l\'ai pas lue (l\' = la note → lue).'],
 ['Prends ce dossier! → Prends-___!','le|lui|en','Positive command: the pronoun goes after the verb, with a hyphen: prends-le.'],
 ['Ne prends pas ce dossier! → Ne ___ prends pas!','le|lui|en','Negative command: the pronoun goes back before the verb: ne le prends pas.'],
 ['Parlez à la cliente! → Parlez-___!','lui|la|elle','Parler à qqn → COI → lui: parlez-lui.'],
 ['Les lettres que j\'ai ___ hier sont parties.','écrites|écrit|écrite','« que » = les lettres, a COD placed before avoir → agree: écrites.'],
 ['Je leur ai ___ la nouvelle.','annoncé|annoncée|annoncés','« leur » is a COI: the participle never agrees with it. The COD « la nouvelle » comes after → annoncé.'],
 ['Il faut respecter les consignes du chef; il faut ___ obéir.','lui|le|la','Obéir à qqn → COI → lui. (English "obey him" has no "to"; French does.)'],
 ['Ce film? Je ___ ai regardé hier.','l\'|lui|en','Regarder quoi? No « at » in French → COD → l\'.']
]},
{id:'cod-2', name:'🎯 Remplacer DEUX compléments (le lui, la leur, lui en…)', level:'C', topic:'pronouns',
steps:[
 {h:'The method: one question at a time', p:`1. Find the ${V}.<br>2. ${V} + ${Q('qui ? / quoi ?')} (no preposition) → the COD → ${N('le / la / les')}<br>3. ${V} + ${P('à / de')} + ${Q('qui ? / quoi ?')} → the COI → ${N('lui / leur')} (person), ${N('y')} (à + thing), ${N('en')} (de + thing)<br>4. Put both pronouns <b>in the order below</b>, in front of the verb.`,
  ex:[ex('Je_p.s remets_v.v le_d.c.COD dossier_n.c.COD à_prep.c.COI Paul_n.c.COI .','1. remets · 2. remets quoi? le dossier → le · 3. remets à qui? à Paul → lui'),
      ex('Je_p.s le_p.c.COD lui_p.c.COI remets_v.v .','4. le before lui → Je le lui remets.')]},
 {h:'The order to memorise', p:`${ORDER}<b>Three shortcuts:</b><br>• A <b>person</b> pronoun (me, te, nous, vous) always comes <b>first</b>: il ${N('me le')} donne, je ${N('vous les')} envoie.<br>• Two 3rd-person pronouns: ${N('le/la/les')} before ${N('lui/leur')}, think <b>alphabetical</b> (l<b>e</b>, l<b>a</b> before l<b>u</b>): je ${N('la lui')} donne.<br>• ${N('y')} and ${N('en')} always come <b>last</b>, y before en: il ${N('y en')} a, je ${N('lui en')} parle, ${N('m\'en')}.`,
  ex:[ex("Il_p.s me_p.c.COI le_p.c.COD donne_v.v .",'He gives it to me. (person first)'),ex("Je_p.s la_p.c.COD leur_p.c.COI envoie_v.v .",'I send it to them. (la before leur)'),ex("Je_p.s lui_p.c.COI en_p.c.COI parlerai_v.v .",'I will talk to him/her about it. (en last)')]},
 {h:'Compound tenses, infinitives, negation', p:`The pair stays <b>together</b> and moves as a block:<br>• Before the auxiliary: je ${N('le lui')} ai donné.<br>• Before the infinitive: je vais ${N('le lui')} donner.<br>• Inside the negation: je <b>ne</b> ${N('le lui')} ai <b>pas</b> donné.<br><b>Agreement:</b> only the COD before avoir counts (le / la / les): La lettre? Je ${N('la lui')} ai envoy<b>ée</b>. With ${N('en')}: no agreement: Des lettres? Je ${N('lui en')} ai envoy<b>é</b>.`,
  ex:[ex("Je_p.s ne_adv.x la_p.c.COD lui_p.c.COI ai_v.v pas_adv.x envoyée_v.v .",'I did not send it to him/her. (la = la lettre → envoyée)'),ex("Nous_p.s allons_v.v les_p.c.COD leur_p.c.COI présenter_v.v demain_adv.c.circ .",'We are going to present them to them tomorrow.')]},
 {h:'Positive commands: a different order', p:`In a <b>positive</b> command, the pronouns go <b>after</b> the verb, with hyphens, in this order: ${V} - ${N('le/la/les')} - ${N('moi/toi/lui/nous/vous/leur')} - ${N('y')} - ${N('en')}.<br>Donnez-${N('le-moi')}. Envoyez-${N('la-leur')}. Parlez-${N('lui-en')}. Donnez-${N('m\'en')} (moi + en → m\'en).<br>In a <b>negative</b> command, the normal order comes back: Ne ${N('me le')} donnez pas.`,
  ex:[ex('Donnez_v.v -le_p.c.COD -moi_p.c.COI .','Give it to me.'),ex('Ne_adv.x me_p.c.COI le_p.c.COD donnez_v.v pas_adv.x .','Don\'t give it to me.')]}
],
drills:[
 ['Je remets le dossier à Paul. → Je ___ remets.','le lui|lui le|l\'y','le (le dossier, COD) + lui (à Paul, COI): le/la/les before lui/leur.'],
 ['J\'envoie la lettre aux clients. → Je ___ envoie.','la leur|leur la|les leur','la (la lettre) + leur (aux clients): la before leur.'],
 ['Elle explique les règles aux stagiaires. → Elle ___ explique.','les leur|leur les|les leurs','les + leur. « leur » as a pronoun never takes -s.'],
 ['Il me donne le document. → Il ___ donne.','me le|le me|me lui','A person pronoun (me / te / nous / vous) comes first: me le.'],
 ['Nous vous enverrons les résultats. → Nous ___ enverrons.','vous les|les vous|vous leur','vous + les: the person pronoun comes first.'],
 ['Il nous a présenté sa collègue. → Il ___ a présentée.','nous l\'|la nous|l\'nous','nous + la → nous l\'. COD « la » (sa collègue) before avoir → présentée.'],
 ['Je parlerai du projet à la directrice. → Je ___ parlerai.','lui en|en lui|y en','lui (à la directrice) + en (du projet). en always comes last.'],
 ['Il a donné des conseils aux nouveaux. → Il ___ a donné.','leur en|en leur|les en','leur + en. No agreement with en: donné.'],
 ['Il y a des places. → Il ___ a.','y en|en y|en','y before en: il y en a.'],
 ['Je t\'attendrai au bureau. → Je ___ attendrai.','t\'y|y t\'|te y','te + y → t\'y (elision).'],
 ['Tu me donnes des nouvelles? → Tu ___ donnes?','m\'en|me en|en me','me + en → m\'en (elision).'],
 ['Je vais rendre le livre à Julie. → Je vais ___ rendre.','le lui|lui le|la lui','With an infinitive, both pronouns go before the infinitive: je vais le lui rendre (le livre is masculine).'],
 ['Je n\'ai pas remis les clés au gardien. → Je ne ___ ai pas remises.','les lui|lui les|les leur','ne + les lui + ai + pas. « les » (les clés) before avoir → remises. One gardien → lui.'],
 ['La facture? Je la lui ai ___.','envoyée|envoyé|envoyées','COD « la » (la facture) placed before avoir → envoyée. lui never triggers agreement.'],
 ['Des copies? Je leur en ai ___.','envoyé|envoyées|envoyée','With en, the participle does not agree: envoyé.'],
 ['Vous me donnez le rapport? Oui, donnez-___!','le-moi|moi-le|me-le','Positive command: verb-COD-COI: donnez-le-moi (me → moi).'],
 ['Envoyez la lettre aux candidats. → Envoyez-___!','la-leur|leur-la|les-leur','Positive command: verb-COD-COI: envoyez-la-leur.'],
 ['Donnez-moi des exemples. → Donnez-___!','m\'en|moi-en|en-moi','moi + en → m\'en: donnez-m\'en.'],
 ['Parlez de vos idées à votre gestionnaire. → Parlez-___!','lui-en|en-lui|le-lui','lui + en: parlez-lui-en (en always last).'],
 ['Ne me donnez pas le rapport. → Ne ___ donnez pas.','me le|le-moi|le me','Negative command: normal order, before the verb: ne me le donnez pas.'],
 ['Je vais vous expliquer la procédure. → Je vais ___ expliquer.','vous l\'|la vous|vous lui','vous + la → vous l\' (elision before « expliquer »).'],
 ['Ils ont rappelé la règle aux employés. → Ils ___ ont rappelée.','la leur|leur la|leur l\'','la + leur. COD « la » before avoir → rappelée.'],
 ['Il faut dire la vérité au comité. → Il faut ___ dire.','la lui|lui la|la leur','la + lui (« le comité » is one group → lui).'],
 ['Elle nous parle souvent de ses voyages. → Elle ___ parle souvent.','nous en|en nous|nous y','nous + en (parler DE → en).'],
 ['Je l\'ai accompagné à l\'aéroport. → Je ___ ai accompagné.','l\'y|y l\'|le y','l\' (him) + y (à l\'aéroport): le/la/les before y.'],
 ['Vous avez prêté votre voiture à vos voisins? Oui, je ___ ai prêtée.','la leur|leur l\'|les leur','la (la voiture) + leur (à vos voisins). la before avoir → prêtée.'],
 ['Avez-vous parlé de l\'incident aux journalistes? Non, je ne ___ ai pas parlé.','leur en|en leur|les en','ne + leur en + ai + pas parlé (parler à qqn DE qqch).'],
 ['Combien de copies avez-vous envoyées au client? Je ___ ai envoyé cinq.','lui en|en lui|le lui','lui + en, keep the number at the end. en → no agreement: envoyé.'],
 ['Est-ce qu\'il t\'a montré les photos? Oui, il ___ a montrées.','me les|les me|me leur','The question says « t\' » (you), so the answer says « me »: me + les. les before avoir → montrées.'],
 ['Je mets les dossiers dans l\'armoire. → Je ___ mets.','les y|y les|en y','les (les dossiers) + y (dans l\'armoire): les before y.'],
 ['Il faut rappeler aux employés de remplir le formulaire. → Il faut ___ rappeler.','le leur|leur le|les leur','« de remplir le formulaire » (the whole idea) → le, + leur (aux employés): le leur.'],
 ['Ma collègue m\'a prêté son stylo. → Elle ___ a prêté.','me l\'|le me|m\'en','me + le → me l\' (le stylo, masculine → prêté).']
]}
];
// show them right after the existing pronoun lessons
const at=Math.max(L.findIndex(l=>l.id==='pro'),L.findIndex(l=>l.id==='f-cod'));
L.splice(at>=0?at+1:L.length,0,...lessons);

// Rule card + study-guide entry
const G=window.SLE_GUIDE;
if(G){
  G.rules.push({id:'p-method', cat:'Pronoms', ch:'FFF 14', lv:'B', title:'Replacing complements with pronouns: the method', q:'How do you replace one or two complements with pronouns? (Je remets le dossier à Paul → ?)',
   a:`1. Find the ${V}. 2. ${V} + ${Q('qui ? / quoi ?')} (no preposition) → COD → ${N('le / la / les')} (indefinite or a quantity → ${N('en')}). 3. ${V} + ${P('à / de')} + ${Q('qui ? / quoi ?')} → ${N('lui / leur')} (à + person), ${N('y')} (à + thing / place), ${N('en')} (de + thing). 4. Order: ${N('me te se nous vous')} → ${N('le la les')} → ${N('lui leur')} → ${N('y')} → ${N('en')} → verb. Positive command: verb-${N('le')}-${N('moi / lui / leur')}-${N('y')}-${N('en')}.<br><b>Agreement:</b> only le / la / les / que before avoir, never lui / leur / en.`,
   ex:[[M('Je_p.s remets_v.v le_d.c.COD dossier_n.c.COD à_prep.c.COI Paul_n.c.COI . → Je_p.s le_p.c.COD lui_p.c.COI remets_v.v .'),'I hand the file to Paul → I hand it to him.']], lesson:'cod-2', topic:'pronouns'});
  const cat=(G.syllabus||[]).find(c=>c.cat==='Pronouns');
  if(cat) cat.items.splice(2,0,{t:'Replacing one or two complements (le lui, la leur, lui en…)', lv:'B', as:'r', rules:['p-method','p-order','p-cod-coi','p-en-y'], lesson:'cod-2', topic:'pronouns'});
}
})();
