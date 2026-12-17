// 🧩 Sentence structure: reference page, Learn lessons, structure steps added to existing lessons, and rule cards.
// Written by Claude, 2026-12-08. Examples are annotated by hand (see SLE_ANALYSE.mark in analyse.js), so they are always correct.
// Loaded after analyse.js and before app.js.
(function(){
const A=window.SLE_ANALYSE; if(!A||!A.mark) return;
const M=A.mark, ex=(m,en)=>[M(m),en];
const box=(rows)=>`<div class="refex">${rows.map(([m,en])=>`<div><div class="wctx-an">${M(m)}</div>${en?`<div class="small muted">${en}</div>`:''}</div>`).join('')}</div>`;

// ---------------- Reference page: window.SLE_STRUCT = [{id, h, html}] ----------------
const S=[];
S.push({id:'why', h:'Why sentence structure matters on the Written test', html:`
<p>Most Written questions are really structure questions in disguise. To choose the right answer you have to know <b>what each word is</b> and <b>what job it does</b>:</p>
<ul><li>The <b>verb</b> agrees with its <b>subject</b>, which isn't always the word right before it.</li>
<li><b>le / la / les</b> or <b>lui / leur</b>? It depends on whether the complement is direct (<b>COD</b>) or introduced by « à » (<b>COI</b>).</li>
<li><b>qui</b> or <b>que</b>? qui = subject of the next verb, que = its direct object.</li>
<li>A <b>past participle</b> with avoir agrees only with a <b>COD placed before</b> the verb.</li>
<li><b>Adjectives</b> agree with their noun; <b>adverbs</b> never change (bon / bien, meilleur / mieux).</li></ul>
<p>Every word has a <b>nature</b> (its class: noun, verb, pronoun…, which never changes) and a <b>fonction</b> (its job in this sentence: subject, complement…, which depends on the sentence).</p>
${A.legend()}
${box([['Le_d.s directeur_n.s envoie_v.v le_d.c.COD rapport_n.c.COD à_prep.c.COI la_d.c.COI ministre_n.c.COI .','The director sends the report to the minister.']])}
<p class="small muted">Click any coloured word for its label. In the rest of the app, 🔍 Analyse runs the same colours automatically on any sentence.</p>`});

S.push({id:'classes', h:'1. The 8 word classes (la nature des mots)', html:`
<table class="sk">
<tr><td><span class="an-t an-nom">nom</span></td><td><b>Noun:</b> a person, thing, idea. Has a gender and a number. <i>Test:</i> you can put « le / un » before it.</td><td>${M('le_d.x rapport_n.x , une_d.x décision_n.x , Ottawa_n.x')}</td></tr>
<tr><td><span class="an-t an-det">déterminant</span></td><td><b>Determiner:</b> comes before a noun and agrees with it: articles (le, un, du, des), possessives (mon, leur), demonstratives (ce, cette), indefinites (chaque, plusieurs, tout), numbers.</td><td>${M('cette_d.x semaine_n.x , leurs_d.x dossiers_n.x')}</td></tr>
<tr><td><span class="an-t an-pron">pronom</span></td><td><b>Pronoun:</b> replaces a noun: personal (je, il, le, lui, y, en), relative (qui, que, dont, où), demonstrative (celui), possessive (le mien), stressed (moi, eux).</td><td>${M('je_p.x le_p.x lui_p.x donne_v.x')}</td></tr>
<tr><td><span class="an-t an-verb">verbe</span></td><td><b>Verb:</b> the action or state; it is conjugated (tense, person). Forms: conjugated, infinitive (-er/-ir/-re), past participle, present participle.</td><td>${M('nous_p.x avons_v.x envoyé_v.x')}</td></tr>
<tr><td><span class="an-t an-adj">adjectif</span></td><td><b>Adjective:</b> describes a noun and <b>agrees</b> with it. Usually after the noun (BANGS adjectives before).</td><td>${M('une_d.x réunion_n.x importante_a.x')}</td></tr>
<tr><td><span class="an-t an-adv">adverbe</span></td><td><b>Adverb:</b> modifies a verb, an adjective or another adverb. <b>Invariable.</b> Often -ment; also bien, mal, très, souvent, ne… pas.</td><td>${M('elle_p.x travaille_v.x très_adv.x bien_adv.x')}</td></tr>
<tr><td><span class="an-t an-prep">préposition</span></td><td><b>Preposition:</b> links a word to its complement: à, de, en, dans, pour, par, sans, avec, chez, pendant, depuis… Invariable.</td><td>${M('pour_prep.x le_d.x ministère_n.x')}</td></tr>
<tr><td><span class="an-t an-conj">conjonction</span></td><td><b>Conjunction:</b> joins words or clauses. Coordinating: <b>mais, ou, et, donc, or, ni, car</b>. Subordinating: <b>que, quand, si, parce que, bien que, pour que…</b></td><td>${M('mais_c.x , parce~que_c.x')}</td></tr>
</table>
<p class="small"><b>Same word, different class:</b> « le » is a determiner before a noun (<i>le rapport</i>) but a pronoun before a verb (<i>je le lis</i>). « leur » is a determiner before a noun (<i>leur rapport</i>) but a pronoun before a verb (<i>je leur parle</i>). « que » is a relative pronoun after a noun (<i>le rapport que je lis</i>) but a conjunction after a verb (<i>je pense que…</i>).</p>`});

S.push({id:'functions', h:'2. Functions: who does what (les fonctions)', html:`
<p>Start from the <b>conjugated verb</b>, then ask questions around it.</p>
<table class="sk">
<tr><td style="width:24%"><span class="an-t an-r-s">sujet</span></td><td><b>Who / what does the action?</b> Ask « <span class="anf an-r-s">qui est-ce qui / qu'est-ce qui</span> + <span class="anf an-verb an-r-v">verbe</span> ? ». The verb agrees with it.</td></tr>
<tr><td><span class="an-t an-r-v">verbe</span></td><td>The core of the clause: one per clause (a compound tense counts as one: <i>a envoyé</i>).</td></tr>
<tr><td><span class="an-t an-r-c">COD</span></td><td><b>Complément d'objet direct:</b> <span class="anf an-verb an-r-v">verbe</span> + <span class="anf an-r-c">qui ? / quoi ?</span> with <b>no preposition</b>. Replaced by <span class="anf an-pron">le, la, les</span>. A COD placed before an avoir verb makes the participle agree.</td></tr>
<tr><td><span class="an-t an-r-c">COI</span></td><td><b>Complément d'objet indirect:</b> <span class="anf an-verb an-r-v">verbe</span> + <span class="anf an-prep">à / de</span> + <span class="anf an-r-c">qui ? / quoi ?</span> Replaced by <span class="anf an-pron">lui / leur</span> (à + person), <span class="anf an-pron">y</span> (à + thing), <span class="anf an-pron">en</span> (de + thing); « de » → <span class="anf an-pron">dont</span>.</td></tr>
<tr><td><span class="an-t an-r-a">attribut du sujet</span></td><td>After <b>être, devenir, sembler, paraître, rester</b>: describes the subject and <b>agrees</b> with it.</td></tr>
<tr><td><span class="an-t an-r-c">complément circonstanciel</span></td><td><b>Where, when, how, why…</b> It can move or be removed: <i>demain, à Ottawa, avec soin, parce que…</i></td></tr>
<tr><td><span class="an-t an-r-c">complément du nom</span></td><td>Completes a noun, usually with « de »: <i>le directeur <b>du programme</b></i>.</td></tr>
<tr><td><span class="an-t an-r-c">complément d'agent</span></td><td>In the passive, who does the action, after <b>par</b>.</td></tr>
</table>
${box([
 ['La_d.s gestionnaire_n.s a_v.v envoyé_v.v le_d.c.COD rapport_n.c.COD à_prep.c.COI son_d.c.COI équipe_n.c.COI hier_adv.c.circ .','The manager sent the report to her team yesterday. (sujet · verbe · COD · COI · circonstanciel)'],
 ['Le_d.s directeur_n.s du_d.s.cdn programme_n.s.cdn sera_v.v absent_a.a.attr .','The program director will be away. (« du programme » completes « directeur »; « absent » is an attribute after être)'],
 ['Les_d.s données_n.s ont_v.v été_v.v vérifiées_v.v par_prep.c.agent les_d.c.agent analystes_n.c.agent .','The data was checked by the analysts. (passive: « par les analystes » is the agent)'],
 ['Je_p.s pense_v.v à_prep.c.COI mon_d.c.COI projet_n.c.COI . → J\'_p.s y_p.c.COI pense_v.v .','I\'m thinking about my project → I\'m thinking about it. (à + thing → y)']])}
<p class="small"><b>Trap: the subject isn't always right before the verb.</b> ${M('Les_d.s rapports_n.s que_p.c.COD la_d.s directrice_n.s a_v.v signés_v.v sont_v.v sur_prep.c.circ la_d.c.circ table_n.c.circ .')} The main verb <i>sont</i> agrees with <b>les rapports</b>, not with « la directrice ». And <i>signés</i> agrees with « que » (= les rapports), a COD placed before the verb.</p>`});

S.push({id:'order', h:'3. Word order (l\'ordre des mots)', html:`
<h3>Basic order: sujet + verbe + complément(s)</h3>
${box([['Nos_d.s employés_n.s vérifient_v.v les_d.c.COD données_n.c.COD chaque_d.c.circ semaine_n.c.circ .','Our employees check the data every week.']])}
<h3>Object pronouns go BEFORE the conjugated verb (or before the infinitive)</h3>
<p>Order: <b>me / te / se / nous / vous → le / la / les → lui / leur → y → en</b> + verb. In the affirmative imperative they go after, with hyphens.</p>
${box([['Je_p.s le_p.c.COD lui_p.c.COI enverrai_v.v demain_adv.c.circ .','I\'ll send it to him/her tomorrow.'],['Je_p.s vais_v.v lui_p.c.COI en_p.c.COI parler_v.v .','I\'m going to talk to him/her about it. (before the infinitive)'],['Envoyez_v.v -le_p.c.COD -moi_p.c.COI .','Send it to me. (affirmative imperative: after, with hyphens)']])}
<h3>Negation surrounds the conjugated verb (and its pronouns)</h3>
${box([['Je_p.s ne_adv.x le_p.c.COD lui_p.c.COI ai_v.v pas_adv.x dit_v.v .','I didn\'t tell him/her. (ne + pronouns + auxiliary + pas + participle)'],['Veuillez_v.v ne~pas_adv.x utiliser_v.v cette_d.c.COD salle_n.c.COD .','Please don\'t use this room. (with an infinitive: ne pas together, before it)']])}
<h3>Adjectives after the noun, except BANGS; adverbs after the verb</h3>
${box([['Un_d.s nouvel_a.s employé_n.s compétent_a.s travaille_v.v rapidement_adv.x .','A competent new employee works quickly. (nouvel = BANGS, before; compétent after)'],['Il_p.s a_v.v beaucoup_adv.x travaillé_v.v .','He worked a lot. (compound tense: the adverb between auxiliary and participle)']])}
<h3>Three ways to ask a question</h3>
${box([['Vous_p.s venez_v.v ?','You\'re coming? (intonation, spoken)'],['Est-ce~que_adv.x vous_p.s venez_v.v ?','Are you coming? (est-ce que, neutral)'],['Venez_v.v -vous_p.s ?','Are you coming? (inversion: verb-hyphen-subject, formal; used in writing)']])}`});

S.push({id:'clauses', h:'4. Simple and complex sentences: clauses (les propositions)', html:`
<p>A <b>proposition</b> (clause) = one conjugated verb with its subject and complements. <b>Count the conjugated verbs</b> to count the clauses. One clause = <i>phrase simple</i>; two or more = <i>phrase complexe</i>.</p>
<table class="sk">
<tr><td style="width:30%"><b>Principale</b> (main clause)</td><td>Can stand alone. The other clauses depend on it.</td></tr>
<tr><td><b>Subordonnée relative</b></td><td>Starts with a relative pronoun (<b>qui, que, dont, où, lequel…</b>) and describes a noun just before it (its <i>antécédent</i>).</td></tr>
<tr><td><b>Subordonnée conjonctive</b></td><td>Starts with a subordinating conjunction (<b>que, quand, si, parce que, bien que, pour que…</b>). Some require the <b>subjonctif</b> (bien que, pour que, il faut que…).</td></tr>
<tr><td><b>Coordonnée</b></td><td>Joined by <b>mais, ou, et, donc, or, ni, car</b>; each clause could stand alone.</td></tr>
<tr><td><b>Juxtaposée</b></td><td>Joined by punctuation only (, ; :).</td></tr>
<tr><td><b>Groupe infinitif / participe</b></td><td>No conjugated verb: <i>pour réussir</i>, <i>en lisant le rapport</i>, <i>après avoir mangé</i>. Not a clause, but works like a complement.</td></tr>
</table>
${box([
 ['[p Le_d.s dossier_n.s ] [rel que_p.c.COD Paul_n.s termine_v.v ] [p est_v.v complexe_a.a.attr ] .','The file Paul is finishing is complex. (the relative clause sits inside the main clause)'],
 ['[p Il_p.s faut_v.v ] [conj que_c.x vous_p.s remplissiez_v.v le_d.c.COD formulaire_n.c.COD ] .','You have to fill out the form. (il faut que → subjonctif)'],
 ['[conj Si_c.x nous_p.s avions_v.v plus_adv.c.COD de_prep.c.COD temps_n.c.COD ] , [p nous_p.s pourrions_v.v réviser_v.v le_d.c.COD texte_n.c.COD ] .','If we had more time, we could revise the text. (si + imparfait → conditionnel)'],
 ['[p Le_d.s budget_n.s est_v.v limité_a.a.attr ] , [coord mais_c.x nous_p.s terminerons_v.v à_prep.c.circ temps_n.c.circ ] .','The budget is limited, but we will finish on time.'],
 ['[part En_prep.x lisant_v.v le_d.c.COD rapport_n.c.COD ] , [p j\'_p.s ai_v.v trouvé_v.v des_d.c.COD erreurs_n.c.COD ] .','While reading the report, I found errors. (gérondif = same subject as the main clause)']])}
<p class="small"><b>Choosing the relative pronoun is a structure question:</b> look at the job the replaced noun would do in the relative clause. Subject → <b>qui</b>; COD → <b>que</b>; complement with « de » → <b>dont</b>; place or time → <b>où</b>; after another preposition → <b>lequel / auquel / duquel</b>.</p>
${box([['La_d.s réunion_n.s [rel à~laquelle_p.c.COI je_p.s participe_v.v ] est_v.v longue_a.a.attr .','The meeting I\'m attending is long. (participer À → à laquelle)'],['C\'_p.s est_v.v le_d.a.attr document_n.a.attr [rel dont_p.c.COI vous_p.s avez_v.v besoin_n.c.COI ] .','This is the document you need. (avoir besoin DE → dont)']])}`});

S.push({id:'method', h:'5. A 5-step method to analyse any sentence', html:`
<ol><li><b>Find the conjugated verbs</b> (red). Each one = one clause. Group compound tenses (<i>avons envoyé</i>) and semi-auxiliary + infinitive (<i>allons publier</i>).</li>
<li><b>Find the linking words</b> (pink conjunctions, purple relative pronouns) that start each new clause.</li>
<li><b>Find each verb's subject:</b> « qui est-ce qui / qu'est-ce qui + verbe? ». Then check the verb agrees.</li>
<li><b>Find the complements:</b> no preposition → COD; à / de → COI; where / when / how → circonstanciel; after être → attribut.</li>
<li><b>Check the agreements:</b> determiner + adjective with the noun; past participle (être → subject, avoir → COD before); pronoun choice (le / lui, qui / que / dont).</li></ol>
<p><b>Worked example:</b></p>
${box([['[p Les_d.s recommandations_n.s ] [rel que_p.c.COD le_d.s comité_n.s a_v.v présentées_v.v hier_adv.c.circ ] [p seront_v.v mises_v.v en~œuvre_n.c.circ dès_prep.c.circ janvier_n.c.circ ] .','The recommendations the committee presented yesterday will be implemented from January.']])}
<p class="small">1) Two conjugated verbs: <i>a présentées</i>, <i>seront mises</i> → two clauses. 2) « que » starts a relative clause about « les recommandations ». 3) Subject of <i>a présentées</i>: <b>le comité</b>; subject of <i>seront mises</i>: <b>les recommandations</b> (plural → seront). 4) « que » = les recommandations = COD of <i>a présentées</i>. 5) COD placed before an avoir verb → <i>présentées</i> agrees (feminine plural); passive with être → <i>mises</i> agrees with the subject.</p>`});
window.SLE_STRUCT=S;

// ---------------- New Learn lessons ----------------
const L=window.LESSONS=window.LESSONS||[];
L.push(
{id:'s-nature', name:'🧩 Les classes de mots (nom, verbe, adjectif…)', level:'A', topic:'structure',
steps:[
 {h:'Nature: what kind of word is it?', p:`Every word belongs to a class that never changes: <span class="an-t an-nom">nom</span>, <span class="an-t an-det">déterminant</span>, <span class="an-t an-pron">pronom</span>, <span class="an-t an-verb">verbe</span>, <span class="an-t an-adj">adjectif</span>, <span class="an-t an-adv">adverbe</span>, <span class="an-t an-prep">préposition</span>, <span class="an-t an-conj">conjonction</span>.<br>Variable: nouns, determiners, pronouns, adjectives, verbs. <b>Invariable:</b> adverbs, prepositions, conjunctions.`,
  ex:[ex('Notre_d.x nouvelle_a.x analyste_n.x travaille_v.x très_adv.x rapidement_adv.x pour_prep.x le_d.x ministère_n.x , mais_c.x elle_p.x part_v.x demain_adv.x .','Our new analyst works very quickly for the department, but she is leaving tomorrow.')]},
 {h:'Tricks to tell them apart', p:`<b>Noun:</b> can take « le / un ». <b>Adjective:</b> describes a noun and agrees with it (grand → grande). <b>Adverb:</b> describes a verb/adjective and never changes (rapide<b>ment</b>, bien, très). <b>Pronoun:</b> replaces a noun.<br><b>Same word, two classes:</b> « le » before a noun = determiner, before a verb = pronoun. « leur » + noun = determiner (leur bureau), + verb = pronoun (je leur parle).`,
  ex:[ex('Je_p.x lis_v.x le_d.x rapport_n.x . → Je_p.x le_p.x lis_v.x .','I read the report → I read it. (determiner → pronoun)'),ex('Leur_d.x bureau_n.x est_v.x loin_adv.x ; je_p.x leur_p.x écris_v.x .','Their office is far; I write to them.')]}
],
drills:[
 ['Dans « Elle travaille rapidement », « rapidement » est ___.','un adverbe|un adjectif|un nom','It describes the verb « travaille » and ends in -ment: adverb (invariable).'],
 ['Dans « une réunion importante », « importante » est ___.','un adjectif|un adverbe|un nom','It describes the noun « réunion » and agrees with it (feminine): adjective.'],
 ['Dans « Je le lis », « le » est ___.','un pronom|un déterminant|un nom','Before a verb, « le » replaces a noun: pronoun (COD).'],
 ['Dans « Je lis le rapport », « le » est ___.','un déterminant|un pronom|un adjectif','Before a noun, « le » is a determiner (article).'],
 ['Dans « Leur bureau est fermé », « leur » est ___.','un déterminant|un pronom','Before a noun → possessive determiner.'],
 ['Dans « Je leur ai écrit », « leur » est ___.','un pronom|un déterminant','Before a verb → pronoun (= à eux / à elles), never with -s.'],
 ['Dans « Il part demain », « demain » est ___.','un adverbe|un nom|une préposition','It says when: adverb of time.'],
 ['Dans « parce que le budget est limité », « parce que » est ___.','une conjonction|une préposition|un adverbe','It introduces a clause (with a conjugated verb): conjunction of subordination.'],
 ['Dans « à cause du budget », « à cause de » est ___.','une préposition|une conjonction','Followed by a noun, not a clause: (prepositional) locution. parce que + clause, à cause de + noun.'],
 ['Dans « C\'est une bonne idée », « bonne » est ___.','un adjectif|un adverbe','Describes « idée » and agrees with it: adjective (bien would be the adverb).'],
 ['Dans « Elle chante bien », « bien » est ___.','un adverbe|un adjectif','Describes the verb: adverb (invariable).'],
 ['Dans « le document que j\'ai lu », « que » est ___.','un pronom relatif|une conjonction','After a noun (« document »), it replaces it in the next clause: relative pronoun.'],
 ['Dans « Je pense que c\'est utile », « que » est ___.','une conjonction|un pronom relatif','After a verb, it just introduces the clause: conjunction.'],
 ['Dans « chaque employé », « chaque » est ___.','un déterminant|un adjectif|un pronom','Before a noun, introduces it: indefinite determiner.'],
 ['Dans « Chacun a reçu un courriel », « chacun » est ___.','un pronom|un déterminant','Stands alone instead of a noun: indefinite pronoun (chaque needs a noun).']
]},
{id:'s-fonction', name:'🧩 Les fonctions : sujet, verbe, COD, COI, attribut', level:'B', topic:'structure',
steps:[
 {h:'Start from the verb, then ask questions', p:`<b>Sujet</b> = <span class="anf an-r-s">qui est-ce qui / qu'est-ce qui</span> + <span class="anf an-verb an-r-v">verbe</span> ?<br><b>COD</b> = <span class="anf an-verb an-r-v">verbe</span> + <span class="anf an-r-c">qui ? / quoi ?</span> (no preposition)<br><b>COI</b> = <span class="anf an-verb an-r-v">verbe</span> + <span class="anf an-prep">à / de</span> + <span class="anf an-r-c">qui ? / quoi ?</span><br><b>Attribut</b> = <span class="anf an-verb">être, devenir, sembler</span> + <span class="anf an-r-a">attribut</span><br><b>Circonstanciel</b> = <span class="anf an-r-c">où ? quand ? comment ? pourquoi ?</span> (can move or be removed)`,
  ex:[ex('La_d.s gestionnaire_n.s a_v.v envoyé_v.v le_d.c.COD rapport_n.c.COD à_prep.c.COI son_d.c.COI équipe_n.c.COI hier_adv.c.circ .','The manager sent the report to her team yesterday.'),ex('La_d.s directrice_n.s semble_v.v satisfaite_a.a.attr .','The director seems satisfied. (attribut: agrees with the subject)')]},
 {h:'Why it matters: pronouns and agreement', p:`COD → <span class="anf an-pron">le / la / les</span>; COI (à + person) → <span class="anf an-pron">lui / leur</span>; <span class="anf an-prep">à</span> + thing → <span class="anf an-pron">y</span>; <span class="anf an-prep">de</span> + thing → <span class="anf an-pron">en</span>.<br>Past participle with avoir agrees with a <b>COD placed before</b> it.`,
  ex:[ex('Les_d.c.COD lettres_n.c.COD ? Je_p.s les_p.c.COD ai_v.v envoyées_v.v .','The letters? I sent them. (COD before → envoyées)'),ex('Ma_d.c patronne_n.c ? Je_p.s lui_p.c.COI ai_v.v parlé_v.v .','My boss? I spoke to her. (COI → no agreement)')]},
 {h:'Trap: the subject far from the verb', p:`The verb agrees with its real subject, which can be far away or after a relative clause.`,
  ex:[ex('Les_d.s rapports_n.s [rel que_p.c.COD la_d.s directrice_n.s a_v.v signés_v.v ] sont_v.v prêts_a.a.attr .','The reports the director signed are ready. (sont agrees with « les rapports »)')]}
],
drills:[
 ['Dans « Le comité approuve le budget », « le budget » est ___.','le COD|le sujet|un COI','Approuve quoi? « le budget », with no preposition → COD.'],
 ['Dans « Le comité approuve le budget », « le comité » est ___.','le sujet|le COD|un complément circonstanciel','Qui est-ce qui approuve? le comité → subject.'],
 ['Dans « Je parle à la ministre », « à la ministre » est ___.','un COI|un COD|le sujet','Parler À qqn → introduced by à → COI (→ lui).'],
 ['Dans « Elle est gestionnaire », « gestionnaire » est ___.','un attribut du sujet|un COD|un COI','After être, it describes the subject → attribut.'],
 ['Dans « Nous partirons demain », « demain » est ___.','un complément circonstanciel|un COD|un attribut','Quand? demain → circonstanciel (can move: Demain, nous partirons).'],
 ['Dans « le directeur du programme », « du programme » est ___.','un complément du nom|un COI|un COD','It completes the noun « directeur » → complément du nom.'],
 ['Dans « Le rapport a été rédigé par l\'analyste », « par l\'analyste » est ___.','un complément d\'agent|le sujet|un COD','Passive: the one who does the action, after « par » → agent.'],
 ['« J\'ai lu le rapport » → « Je ___ ai lu ».','l\'|lui|y','« le rapport » is a COD → le / l\'.'],
 ['« J\'ai téléphoné à Paul » → « Je ___ ai téléphoné ».','lui|l\'|le','Téléphoner À qqn → COI → lui.'],
 ['Les lettres que j\'ai ___ sont arrivées.','envoyées|envoyé|envoyés','« que » = les lettres, a COD placed BEFORE the avoir verb → agree: envoyées.'],
 ['J\'ai ___ les lettres hier.','envoyé|envoyées','The COD comes AFTER the verb → no agreement.'],
 ['Les dossiers que la directrice a signés ___ prêts.','sont|est','The subject of the main verb is « les dossiers » (plural), not « la directrice ».'],
 ['La liste des participants ___ jointe.','est|sont','The subject is « la liste » (singular); « des participants » is only a complément du nom.'],
 ['« Je pense à mon projet » → « J\'y pense » : « y » remplace ___.','à mon projet|mon projet|je','Y replaces à + thing (a COI).'],
 ['Dans « Elle semble fatiguée », « fatiguée » est ___.','un attribut du sujet|un COD','After sembler (like être) → attribut; it agrees with « elle ».']
]},
{id:'s-prop', name:'🧩 Phrase complexe : les propositions', level:'B', topic:'structure',
steps:[
 {h:'One conjugated verb = one clause', p:`Count the conjugated verbs to count the clauses. <b>Principale</b> stands alone. <b>Relative</b>: qui, que, dont, où, lequel… + describes a noun. <b>Conjonctive</b>: que, quand, si, parce que, bien que… <b>Coordonnée</b>: mais, ou, et, donc, or, ni, car.`,
  ex:[ex('[p Le_d.s dossier_n.s ] [rel que_p.c.COD Paul_n.s termine_v.v ] [p est_v.v complexe_a.a.attr ] .','The file Paul is finishing is complex.'),ex('[p Je_p.s pense_v.v ] [conj que_c.x le_d.s projet_n.s avance_v.v bien_adv.x ] .','I think the project is going well.')]},
 {h:'Which relative pronoun? Look at its job in the relative clause', p:`Subject → <b>qui</b>. COD → <b>que</b>. Verb with « de » → <b>dont</b>. Place / time → <b>où</b>. Other preposition → <b>lequel</b> (à → auquel / à laquelle).`,
  ex:[ex('L\'_d.s employé_n.s [rel qui_p.s arrive_v.v ] est_v.v nouveau_a.a.attr .','The employee who is arriving is new. (qui = subject of « arrive »)'),ex('Le_d.c document_n.c [rel dont_p.c.COI vous_p.s avez_v.v besoin_n.c.COI ] est_v.v prêt_a.a.attr .','The document you need is ready. (avoir besoin DE → dont)')]},
 {h:'Conjunctions that change the mood', p:`Some subordinating conjunctions require the <b>subjonctif</b>: bien que, pour que, afin que, avant que, à condition que, à moins que, sans que. <b>Si</b> (condition) is never followed by the futur or the conditionnel.`,
  ex:[ex('[conj Bien~que_c.x le_d.s budget_n.s soit_v.v limité_a.a.attr ] , [p nous_p.s avons_v.v terminé_v.v ] .','Although the budget is limited, we finished.')]}
],
drills:[
 ['« Je pense que le projet avance bien » contient ___ propositions.','deux|une|trois','Two conjugated verbs (pense, avance) → two clauses.'],
 ['« que le projet avance bien » est une subordonnée ___.','conjonctive|relative','After a verb (pense), « que » is a conjunction → conjunctive clause.'],
 ['« que Paul termine » dans « le dossier que Paul termine » est une subordonnée ___.','relative|conjonctive','After a noun (dossier), « que » replaces it → relative clause.'],
 ['L\'employé ___ arrive est nouveau.','qui|que|dont','The noun is the SUBJECT of « arrive » → qui.'],
 ['Le rapport ___ je lis est long.','que|qui|dont','The noun is the COD of « lis » (je lis le rapport) → que.'],
 ['Le projet ___ je suis responsable avance.','dont|que|duquel','Être responsable DE → dont.'],
 ['La ville ___ je suis né est Toronto.','où|que|dont','A place → où.'],
 ['La réunion à ___ je participe est longue.','laquelle|lequel|qui','Participer À + feminine noun (réunion) → à laquelle.'],
 ['___ le budget soit limité, nous avons terminé.','Bien que|Parce que|Même si','« soit » is a subjunctive → bien que (même si takes the indicative).'],
 ['Le budget est limité, ___ nous terminerons à temps.','mais|parce que|dont','Opposition between two independent clauses → coordinating conjunction mais.'],
 ['Si nous ___ plus de temps, nous pourrions réviser le texte.','avions|aurions|aurons','Si + imparfait → conditionnel; never conditionnel after si.'],
 ['« En lisant le rapport, j\'ai trouvé des erreurs » contient ___ proposition(s).','une|deux','Only one conjugated verb (ai trouvé); « en lisant » is a gérondif group, not a clause.']
]}
);

// ---------------- 🧩 Structure steps added to the lessons that teach structure ----------------
const addStep=(id,p,exs)=>{ const l=L.find(x=>x.id===id); if(l&&!l.steps.some(s=>s.struct)) l.steps.push({h:'🧩 See the structure',p:p+`<div class="small muted" style="margin-top:4px">Colour = word class, underline = function. Click a word for its label.</div>`,ex:exs.map(([m,en])=>ex(m,en)),struct:true}); };
addStep('f-adj','The adjective is a separate word that <b>agrees with its noun</b>; BANGS adjectives sit before the noun, the others after it.',
 [['Nous_p.s avons_v.v embauché_v.v une_d.c.COD jeune_a.c.COD analyste_n.c.COD très_adv.c.COD compétente_a.c.COD .','We hired a very competent young analyst. (jeune = BANGS, before; compétente after; très modifies the adjective)'],['Les_d.s enjeux_n.s régionaux_a.s sont_v.v importants_a.a.attr .','Regional issues are important. (régionaux agrees inside the subject; importants is an attribute and agrees with the subject)']]);
addStep('f-cod','Ask the verb its question. <b>Verb + qqn</b> (no preposition) → COD → <b>le / la / les</b>. <b>Verb + à qqn</b> → COI → <b>lui / leur</b>. The pronoun moves <b>before the verb</b>.',
 [['J\'_p.s appelle_v.v ma_d.c.COD collègue_n.c.COD . → Je_p.s l\'_p.c.COD appelle_v.v .','I call my colleague → I call her. (appeler qqn: COD)'],['Je_p.s parle_v.v à_prep.c.COI ma_d.c.COI collègue_n.c.COI . → Je_p.s lui_p.c.COI parle_v.v .','I talk to my colleague → I talk to her. (parler à qqn: COI)'],['Je_p.s vais_v.v leur_p.c.COI envoyer_v.v le_d.c.COD rapport_n.c.COD .','I\'m going to send them the report. (before the infinitive)']]);
addStep('pro','Each pronoun replaces a complement with a precise job: COD → le/la/les, COI person → lui/leur, à + thing → y, de + thing / quantity → en. With two pronouns: <b>me/te/se/nous/vous → le/la/les → lui/leur → y → en</b>.',
 [['Il_p.s faut_v.v rappeler_v.v la_d.c.COD réunion_n.c.COD aux_d.c.COI adjoints_n.c.COI . → Il_p.s faut_v.v la_p.c.COD leur_p.c.COI rappeler_v.v .','We must remind the assistants of the meeting → remind them of it.'],['Je_p.s parlerai_v.v du_d.c.COI problème_n.c.COI à_prep.c.COI mon_d.c.COI gestionnaire_n.c.COI . → Je_p.s lui_p.c.COI en_p.c.COI parlerai_v.v .','I\'ll talk to my manager about the problem → I\'ll talk to him about it.']]);
addStep('rel','A relative clause has its own verb and describes the noun before it. The pronoun takes the <b>job the noun would have inside that clause</b>.',
 [['Paul_n.s termine_v.v le_d.c.COD dossier_n.c.COD [rel qui_p.s est_v.v complexe_a.a.attr ] .','qui = subject of « est »'],['Le_d.s dossier_n.s [rel que_p.c.COD Paul_n.s termine_v.v ] est_v.v complexe_a.a.attr .','que = COD of « termine »'],['Le_d.s dossier_n.s [rel dont_p.c.COI Paul_n.s est_v.v responsable_a.a.attr ] avance_v.v .','dont = « de + le dossier » (être responsable DE)']]);
addStep('f-neg','<b>ne … pas</b> wrap the conjugated verb (the auxiliary in compound tenses) together with any object pronouns; with an infinitive, <b>ne pas</b> stay together before it.',
 [['Nous_p.s n\'_adv.x avons_v.v pas_adv.x de_d.c.COD budget_n.c.COD .','We have no budget. (pas de: un/du/des → de after a negation)'],['Je_p.s ne_adv.x le_p.c.COD lui_p.c.COI ai_v.v pas_adv.x dit_v.v .','I didn\'t tell him/her.']]);
addStep('f-adv','An adverb modifies a verb, an adjective or another adverb and never agrees. Simple tense: after the verb. Compound tense: between the auxiliary and the participle.',
 [['Elle_p.s répond_v.v toujours_adv.x poliment_adv.x .','She always answers politely.'],['Elle_p.s a_v.v bien_adv.x compris_v.v , mais_c.x elle_p.s n\'_adv.x est_v.v probablement_adv.x pas_adv.x prête_a.a.attr .','She understood well, but she probably isn\'t ready. (long adverb before pas)']]);
addStep('f-pass','In the passive, the <b>COD of the active sentence becomes the subject</b>; the old subject becomes the agent (par…). The participle agrees with the new subject.',
 [['Les_d.s analystes_n.s vérifient_v.v les_d.c.COD données_n.c.COD .','Active: the analysts check the data.'],['Les_d.s données_n.s sont_v.v vérifiées_v.v par_prep.c.agent les_d.c.agent analystes_n.c.agent .','Passive: the data is checked by the analysts.'],['On_p.s m\'_p.c.COI a_v.v dit_v.v de_prep.c.COD ne~pas_adv.c.COD fumer_v.c.COD .','I was told not to smoke. (dire À qqn has no COD person → no passive; use « on »)']]);
addStep('conn','A connector shows the <b>logical link between two clauses</b>. Coordinating conjunctions join two independent clauses; subordinating ones make a dependent clause (and some need the subjonctif); prepositional locutions (malgré, grâce à) take a noun, not a clause.',
 [['[p Le_d.s budget_n.s est_v.v limité_a.a.attr ] ; [juxt cependant_adv.x , nous_p.s terminerons_v.v ] .','The budget is limited; however, we will finish.'],['[conj Bien~que_c.x le_d.s budget_n.s soit_v.v limité_a.a.attr ] , [p nous_p.s terminerons_v.v ] .','Although the budget is limited, we will finish. (bien que + subjonctif)'],['Malgré_prep.c.circ le_d.c.circ budget_n.c.circ limité_a.c.circ , nous_p.s terminerons_v.v .','Despite the limited budget, we will finish. (malgré + noun)']]);

// ---------------- Rule cards and study-guide entry ----------------
const G=window.SLE_GUIDE;
if(G){
 G.rules.push(
 {id:'x-nature', cat:'Structure', ch:'Grammaire de base', lv:'A', title:'The 8 word classes (nature)', q:'Name the 8 word classes. Which ones never change (invariable)?',
  a:`<span class="an-t an-nom">nom</span> · <span class="an-t an-det">déterminant</span> · <span class="an-t an-pron">pronom</span> · <span class="an-t an-verb">verbe</span> · <span class="an-t an-adj">adjectif</span> · <span class="an-t an-adv">adverbe</span> · <span class="an-t an-prep">préposition</span> · <span class="an-t an-conj">conjonction</span>.<br><b>Invariable:</b> adverbs, prepositions, conjunctions. Nouns, determiners, adjectives, pronouns and verbs change form.<br>« le » / « leur » + noun = determiner; + verb = pronoun. « que » after a noun = relative pronoun; after a verb = conjunction.`,
  ex:[[M('Notre_d.x nouvelle_a.x analyste_n.x travaille_v.x très_adv.x bien_adv.x , mais_c.x elle_p.x part_v.x demain_adv.x .'),'Our new analyst works very well, but she is leaving tomorrow.']], lesson:'s-nature', topic:'structure'},
 {id:'x-fonction', cat:'Structure', ch:'Grammaire de base', lv:'B', title:'Functions: sujet, COD, COI, attribut, circonstanciel', q:'How do you find the subject, the COD, the COI and the attribute?',
  a:`<b>Sujet:</b> <span class="anf an-r-s">qui est-ce qui / qu'est-ce qui</span> + <span class="anf an-verb an-r-v">verbe</span> ? (the verb agrees with it).<br><b>COD:</b> <span class="anf an-verb an-r-v">verbe</span> + <span class="anf an-r-c">qui ? / quoi ?</span> with no preposition (→ <span class="anf an-pron">le, la, les</span>).<br><b>COI:</b> <span class="anf an-verb an-r-v">verbe</span> + <span class="anf an-prep">à / de</span> + <span class="anf an-r-c">qui ? / quoi ?</span> (→ <span class="anf an-pron">lui, leur, y, en, dont</span>).<br><b>Attribut:</b> <span class="anf an-verb">être, devenir, sembler</span> + <span class="anf an-r-a">attribut</span> (agrees with the subject).<br><b>Complément circonstanciel:</b> <span class="anf an-r-c">où ? quand ? comment ? pourquoi ?</span> (can move). <b>Complément du nom:</b> de + noun after a noun. <b>Agent:</b> par… in the passive.`,
  ex:[[M('La_d.s gestionnaire_n.s a_v.v envoyé_v.v le_d.c.COD rapport_n.c.COD à_prep.c.COI son_d.c.COI équipe_n.c.COI hier_adv.c.circ .'),'The manager sent the report to her team yesterday.']], lesson:'s-fonction', topic:'structure'},
 {id:'x-ordre', cat:'Structure', ch:'Grammaire de base', lv:'B', title:'French word order', q:'What is the basic word order? Where do object pronouns, ne… pas, adjectives and adverbs go?',
  a:`<b>Sujet + verbe + complément(s).</b> Object pronouns <b>before the conjugated verb</b> (or before the infinitive): je le lui donne; affirmative imperative: after, with hyphens (donnez-le-moi). <b>ne … pas</b> around the conjugated verb + its pronouns; ne pas + infinitive together. Adjectives after the noun (BANGS before). Adverbs after the verb; between auxiliary and participle in compound tenses. Questions: intonation, est-ce que, or inversion (Venez-vous?).`,
  ex:[[M('Je_p.s ne_adv.x le_p.c.COD lui_p.c.COI ai_v.v pas_adv.x encore_adv.x dit_v.v .'),'I haven\'t told him/her yet.']], lesson:'s-fonction', topic:'structure'},
 {id:'x-prop', cat:'Structure', ch:'Grammaire de base', lv:'B', title:'Clauses: principale, relative, conjonctive, coordonnée', q:'How do you count the clauses in a sentence? What are the main kinds of clause?',
  a:`<b>One conjugated verb = one clause.</b> <b>Principale:</b> stands alone. <b>Subordonnée relative:</b> qui, que, dont, où, lequel + describes the noun before it (the pronoun = the noun's job in the clause). <b>Subordonnée conjonctive:</b> que, quand, si, parce que, bien que (+ subj.), pour que (+ subj.)… <b>Coordonnée:</b> mais, ou, et, donc, or, ni, car. <b>Juxtaposée:</b> punctuation. Infinitive / gérondif groups (pour réussir, en lisant) are not clauses.`,
  ex:[[M('[p Le_d.s dossier_n.s ] [rel que_p.c.COD Paul_n.s termine_v.v ] [p est_v.v complexe_a.a.attr ] .'),'The file Paul is finishing is complex.']], lesson:'s-prop', topic:'structure'}
 );
 const cat=G.syllabus.find(c=>/structure/i.test(c.cat));
 if(cat) cat.items.unshift({t:'Sentence structure: word classes, functions, clauses (🧩 Reference)', lv:'A', as:'o', rules:['x-nature','x-fonction','x-ordre','x-prop'], lesson:'s-fonction', topic:'structure'});
}

// ---------------- 6. L'accord du verbe (after Alloprof: https://www.alloprof.qc.ca/fr/eleves/bv/francais/l-accord-du-verbe-f1270) ----------------
const ALLO='https://www.alloprof.qc.ca/fr/eleves/bv/francais/l-accord-du-verbe-f1270';
S.splice(S.findIndex(x=>x.id==='method'),0,{id:'accord', h:'6. L\'accord du verbe (subject–verb agreement)', html:`
<p><b>Rule:</b> the conjugated verb agrees in <b>person</b> and <b>number</b> with the <b>noyau du sujet</b>, the key noun or pronoun of the subject group (the word with the <b>S</b> badge; its verb has the <b>V</b> badge). Adjectives, complements and relative clauses inside the subject group don't count.</p>
<h3>Two tricks to find the subject (from Alloprof)</h3>
<ol><li><b>Encadrement:</b> frame it with <b>« C'est … qui »</b> (singular) or <b>« Ce sont … qui »</b> (plural). What fits inside the frame is the subject.</li>
<li><b>Pronominalisation:</b> replace the subject group with <b>il, elle, ils, elles</b> (or je, nous…). The pronoun tells you the person and number of the verb.</li></ol>
${box([
 ['La_d.s neige_n.s tombée_a.s cette_d.s semaine_n.s ne_adv.x devrait_v.v pas_adv.x fondre_v.v .','C\'est la neige tombée cette semaine qui ne devrait pas fondre → elle devrait (singular), however long the subject is.'],
 ['Ces_d.s plantes_n.s vertes_a.s et_c.x aquatiques_a.s poussant_v.s dans_prep.s l\'_d.s océan_n.s Indien_a.s deviendront_v.v énormes_a.a.attr .','The noyau « plantes » is far from the verb → elles deviendront (3rd person plural).'],
 ['Les_d.s récits_n.s policiers_a.s [rel qu\'_p.c.COD écrit_v.v cet_d.s auteur_n.s ] sont_v.v étonnants_a.a.attr .','Inversion in the relative clause: « écrit » agrees with « cet auteur » (C\'est cet auteur qui écrit); « sont » agrees with « les récits ».'],
 ['La_d.s liste_n.s des_d.s.cdn participants_n.s.cdn est_v.v jointe_a.a.attr .','The test classic: C\'est la liste qui est jointe. « des participants » is only a complément du nom.']])}
<h3>Special cases</h3>
<table class="sk">
<tr><td style="width:30%"><b>Mot écran</b> (a word between subject and verb)</td><td>Object pronouns (le, la, les, lui, leur, en, y) and « ne » don't change the agreement.<br>${M('Le_d.s directeur_n.s nous_p.c.COI écrit_v.v .')} (not « écrivons ») · ${M('Mes_d.s collègues_n.s leur_p.c.COI parlent_v.v .')}</td></tr>
<tr><td><b>« il » impersonnel</b></td><td>Always 3rd person singular, even if a plural noun follows.<br>${M('Il_p.s reste_v.v trois_d.c places_n.c .')} · ${M('Il_p.s manque_v.v des_d.c documents_n.c .')}</td></tr>
<tr><td><b>Sujets coordonnés</b> (et)</td><td>Two subjects joined by « et » → plural. Person: with moi → <b>nous</b>; with toi (and no moi) → <b>vous</b>.<br>${M('Ma_d.s collègue_n.s et_c.s moi_p.s sommes_v.v prêts_a.a.attr .')} · ${M('Toi_p.s et_c.s lui_p.s partirez_v.v demain_adv.c.circ .')}</td></tr>
<tr><td><b>ou / ni</b></td><td>Singular if only one of them can do the action; plural if both can.<br>${M('Paul_n.s ou_c.s Marie_n.s présentera_v.v le_d.c.COD rapport_n.c.COD .')} (only one presents)</td></tr>
<tr><td><b>ainsi que, avec, comme</b> (between commas)</td><td>Agree with the FIRST subject only; the rest is extra information.<br>${M('Le_d.s directeur_n.s , ainsi~que_c.x ses_d.x adjoints_n.x , assistera_v.v à_prep.c.COI la_d.c.COI réunion_n.c.COI .')}</td></tr>
<tr><td><b>Nom collectif</b></td><td>A collective noun alone is singular (l'équipe, le personnel, le comité <b>est</b>). <b>la plupart (des), beaucoup de, peu de, nombre de</b> + plural noun → plural verb. With <i>la majorité, une partie, un groupe</i> + plural noun, both are accepted; singular is the safe choice.<br>${M('La~plupart_d.s des_d.s employés_n.s travaillent_v.v à_prep.c.circ distance_n.c.circ .')} · ${M('Le_d.s personnel_n.s est_v.v informé_a.a.attr .')}</td></tr>
<tr><td><b>« on »</b></td><td>Verb in the 3rd person singular, even when « on » means « nous ».<br>${M('On_p.s est_v.v prêts_a.a.attr .')} (est, not « sommes »)</td></tr>
<tr><td><b>Pronoms indéfinis</b></td><td><b>chacun, personne, tout le monde, quelqu'un, rien, aucun</b> → singular; <b>plusieurs, certains, beaucoup</b> → plural.<br>${M('Chacun_p.s doit_v.v remplir_v.v le_d.c.COD formulaire_n.c.COD .')} · ${M('Tout~le~monde_p.s est_v.v invité_a.a.attr .')}</td></tr>
<tr><td><b>« ce »</b></td><td>c'est + singular; <b>ce sont</b> + plural noun or eux / elles (formal writing). But <b>c'est nous / c'est vous</b>.<br>${M('Ce_p.s sont_v.v nos_d.a.attr priorités_n.a.attr .')}</td></tr>
<tr><td><b>« qui » relatif</b></td><td>The verb agrees with the <b>antécédent</b> of « qui » (the word it replaces), including its person.<br>${M('C\'_p.s est_v.v moi_p.a.attr [rel qui_p.s suis_v.v responsable_a.a.attr ] .')} (suis, not « est ») · ${M('C\'_p.s est_v.v vous_p.a.attr [rel qui_p.s avez_v.v raison_n.c.COD ] .')}</td></tr>
<tr><td><b>Voix passive</b></td><td>« être » agrees with the subject, and so does the past participle.<br>${M('Les_d.s décisions_n.s seront_v.v prises_v.v demain_adv.c.circ .')}</td></tr>
</table>
<p class="small">Source and more examples: <a href="${ALLO}" target="_blank" rel="noopener">Alloprof, « L'accord du verbe »</a> (Québec, in French). Each special case above has its own Alloprof page, linked from there.</p>`});

L.push({id:'s-accord', name:'🧩 L\'accord du verbe : trouver le sujet, cas particuliers', level:'B', topic:'agreement',
steps:[
 {h:'The verb agrees with the noyau du sujet', p:`Find the key word of the subject (S) and make the verb (V) agree with it. Use <b>« C'est … qui / Ce sont … qui »</b> or replace the subject with <b>il / elle / ils / elles</b>. <a href="${ALLO}" target="_blank" rel="noopener">Alloprof: L'accord du verbe</a>`,
  ex:[ex('La_d.s liste_n.s des_d.s.cdn participants_n.s.cdn est_v.v jointe_a.a.attr .','C\'est la liste qui est jointe → elle est.'),ex('Les_d.s rapports_n.s [rel que_p.c.COD la_d.s directrice_n.s a_v.v signés_v.v ] sont_v.v prêts_a.a.attr .','Ce sont les rapports qui sont prêts → ils sont.')]},
 {h:'Special cases', p:`<b>Mot écran:</b> le directeur nous <b>écrit</b>. <b>il impersonnel:</b> il <b>reste</b> trois places. <b>et:</b> plural (ma collègue et moi <b>sommes</b>). <b>ainsi que:</b> agrees with the first subject. <b>la plupart des</b> + plural → plural. <b>on, chacun, tout le monde</b> → singular. <b>qui:</b> agrees with its antécédent (c'est moi qui <b>suis</b>).`,
  ex:[ex('C\'_p.s est_v.v moi_p.a.attr [rel qui_p.s suis_v.v responsable_a.a.attr ] .','It\'s me who is responsible.'),ex('Il_p.s manque_v.v des_d.c documents_n.c .','Some documents are missing. (il impersonnel → singular)')]}
],
drills:[
 ['La liste des participants ___ jointe.','est|sont','Noyau « liste » (singular): C\'est la liste qui est jointe.'],
 ['Les rapports que la directrice a signés ___ prêts.','sont|est','Noyau « rapports »: Ce sont les rapports qui sont prêts.'],
 ['Le directeur nous ___ chaque semaine.','écrit|écrivons','« nous » is a mot écran (COI); the subject is « le directeur ».'],
 ['Il ___ encore trois places dans la salle.','reste|restent','« il » impersonnel → always singular.'],
 ['Ma collègue et moi ___ prêts à commencer.','sommes|sont|est','Subjects joined by et, including « moi » → nous → sommes.'],
 ['Toi et ton équipe ___ le projet.','présenterez|présenteront|présentera','toi + someone (no moi) → vous → présenterez.'],
 ['Le directeur, ainsi que ses adjoints, ___ à la réunion.','assistera|assisteront','« ainsi que » between commas → agree with the first subject only.'],
 ['La plupart des employés ___ en télétravail.','travaillent|travaille','« la plupart des » + plural noun → plural.'],
 ['Le personnel ___ informé du changement.','est|sont','A collective noun alone is singular.'],
 ['On ___ prêts à partir.','est|sommes|sont','« on » → verb in the 3rd person singular.'],
 ['Chacun ___ remplir son formulaire.','doit|doivent','« chacun » → singular.'],
 ['Tout le monde ___ invité au dîner.','est|sont','« tout le monde » → singular.'],
 ['C\'est moi qui ___ responsable du dossier.','suis|est','« qui » agrees with its antécédent « moi » → je suis.'],
 ['C\'est vous qui ___ raison.','avez|a|ont','« qui » = vous → vous avez.'],
 ['Les récits qu\'écrit cet auteur ___ étonnants.','sont|est','« écrit » agrees with « cet auteur » (inversion); the main verb agrees with « les récits ».'],
 ['Les décisions ___ prises demain.','seront|sera','Passive: être agrees with the subject « les décisions ».']
]});

const accL=L.find(x=>x.id==='acc'); if(accL&&!accL.steps.some(st=>st.struct)) accL.steps.push({h:'🧩 See the structure: C\'est … qui',p:`Frame the subject with <b>« C'est … qui »</b> (singular) or <b>« Ce sont … qui »</b> (plural), or replace it with il / elle / ils / elles. The verb agrees with the noyau (S). More: <a href="${ALLO}" target="_blank" rel="noopener">Alloprof, L'accord du verbe</a>, and Reference → 🧩 Sentence structure → L'accord du verbe.`,
 ex:[ex('Le_d.s directeur_n.s du_d.s.cdn programme_n.s.cdn et_c.s son_d.s adjointe_n.s arrivent_v.v à_prep.c.circ 9~h_n.c.circ .','Ce sont le directeur et son adjointe qui arrivent (two coordinated subjects → plural).'),ex('Il_p.s est_v.v arrivé_v.v deux_d.c colis_n.c .','Two parcels arrived. (il impersonnel → singular)')],struct:true});

if(G){ G.rules.push({id:'x-accord', cat:'Structure', ch:'Alloprof', lv:'B', title:'L\'accord du verbe: find the subject (C\'est … qui)', q:'How do you find the subject a verb agrees with? Name the special cases.',
  a:`The verb agrees with the <b>noyau du sujet</b>. Find it with <b>« C'est … qui / Ce sont … qui »</b> or by replacing the subject with il / elle / ils / elles.<br><b>Mot écran</b> (le, lui, nous… between subject and verb): ignore it. <b>il impersonnel:</b> singular (il reste trois places). <b>et:</b> plural; moi → nous, toi → vous. <b>ou / ni:</b> singular if only one acts. <b>ainsi que / avec:</b> agree with the first subject. <b>la plupart des</b> + plural → plural; collective noun alone → singular. <b>on, chacun, tout le monde, personne:</b> singular. <b>qui:</b> agrees with its antécédent (c'est moi qui suis). <b>Passive:</b> être and the participle agree with the subject. <a href="${ALLO}" target="_blank" rel="noopener">Alloprof</a>`,
  ex:[[M('La_d.s liste_n.s des_d.s.cdn participants_n.s.cdn est_v.v jointe_a.a.attr .'),'C\'est la liste qui est jointe.']], lesson:'s-accord', topic:'agreement'});
  const it=G.syllabus.flatMap(c=>c.items).find(i=>/Subject–verb agreement/.test(i.t)); if(it){ it.rules=[...new Set([...it.rules,'x-accord'])]; it.lesson='s-accord'; }
}
})();
