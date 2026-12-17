// 📖 Grammar glossary: every term used in the 🔍 analysis labels links here. Written by Claude, 2026-12-08.
// window.SLE_GLOSS = {entries:{key:{t, d, ex (annotation markup), see:[kind,id]}}, link(text) → HTML with links, show(key)}
// see: ['struct', sectionId] → Reference 🧩 page · ['tense', k] → 📚 Bescherelle tense · ['rule', id] → 🧠 rule card
(function(){
const E={
 // --- verb forms ---
 'conj':{t:'Verbe conjugué (finite verb)',d:'A verb with a tense and a person, which agrees with its subject (je travaille, ils ont fini). Every clause has exactly one: count the conjugated verbs to count the clauses.',ex:'Nous_p.s travaillons_v.v ensemble_adv.x .',see:['struct','classes']},
 'aux':{t:'Auxiliaire (auxiliary verb)',d:'« avoir » or « être » used to build a compound tense (passé composé, plus-que-parfait, futur antérieur, conditionnel passé) or the passive. The auxiliary carries the tense and person; the past participle carries the meaning. Most verbs take avoir; DR & MRS VANDERTRAMPP verbs, pronominal verbs and the passive take être.',ex:'Elle_p.s est_v.v.auxiliaire partie_v.v.participe~passé ; il_p.s a_v.v.auxiliaire fini_v.v.participe~passé .',see:['rule','t-pc']},
 'pp':{t:'Participe passé (past participle)',d:'The verb form used after an auxiliary (j\'ai envoyé, elle est partie) or alone as an adjective (les lettres envoyées). Regular: -er → -é, -ir → -i, -re → -u. With être it agrees with the subject; with avoir, only with a COD placed before the verb.',ex:'Les_d.s lettres_n.s envoyées_a.s.participe~passé~(adjectif) sont_v.v arrivées_v.v .',see:['rule','t-ppacc']},
 'ppr':{t:'Participe présent (present participle)',d:'The -ant form (nous travaillons → travaillant). It is invariable and replaces « qui + verb » or gives a cause (Étant malade, il est resté chez lui). Exceptions: étant, ayant, sachant.',ex:'Les_d.s employés_n.s ayant_v.s.participe~présent terminé_v.s peuvent_v.v partir_v.v .',see:['rule','t-ppr']},
 'ger':{t:'Gérondif (gerund)',d:'en + participe présent (en travaillant): two actions at the same time by the same subject, or how / why something happens.',ex:'En_prep.x lisant_v.x le_d.c.COD rapport_n.c.COD , j\'_p.s ai_v.v trouvé_v.v une_d.c.COD erreur_n.c.COD .',see:['rule','t-ppr']},
 'inf':{t:'Infinitif (infinitive)',d:'The base form of the verb (-er, -ir, -re, -oir), not conjugated. Used after a preposition (pour réussir, avant de partir) and as the second of two verbs (je dois partir), except after être / avoir.',ex:'Nous_p.s allons_v.v publier_v.v.infinitif les_d.c.COD résultats_n.c.COD .',see:['rule','v-pads']},
 'imper':{t:'Impératif (imperative)',d:'The form for instructions and requests: tu / nous / vous of the présent without a subject (Envoyez le rapport). -er verbs drop the -s in the tu form. Irregular: sois, aie, sache, veuillez.',ex:'Veuillez_v.v remplir_v.v ce_d.c.COD formulaire_n.c.COD .',see:['rule','t-imper']},
 'impers':{t:'Tournure impersonnelle (impersonal construction)',d:'A verb whose subject « il » refers to nothing: il faut, il y a, il s\'agit de, il est important de / que. « Il faut que » is followed by the subjonctif.',ex:'Il~faut_v.v que_c.x vous_p.s veniez_v.v .',see:['rule','t-weirdo']},
 'compound':{t:'Temps composé (compound tense)',d:'A tense made of an auxiliary + a past participle: passé composé, plus-que-parfait, futur antérieur, conditionnel passé, subjonctif passé. Counts as ONE verb.',ex:'Nous_p.s avions_v.v déjà_adv.x commencé_v.v .',see:['rule','t-pc']},
 // --- tenses (link to the Bescherelle) ---
 'T-present':{t:'Présent',d:'Facts, habits, what is happening now, and « depuis » + something still going on.',see:['tense','present']},
 'T-imparfait':{t:'Imparfait',d:'Past background, description and habits ("was …ing", "used to"). « nous » stem + -ais, -ais, -ait, -ions, -iez, -aient.',see:['tense','imparfait']},
 'T-pc':{t:'Passé composé',d:'A completed past action: auxiliary in the présent + past participle.',see:['tense','pc']},
 'T-pqp':{t:'Plus-que-parfait',d:'A past action before another past action: auxiliary in the imparfait + past participle.',see:['tense','pqp']},
 'T-futur':{t:'Futur simple',d:'The future ("will"): infinitive + -ai, -as, -a, -ons, -ez, -ont (irregular stems: ser-, aur-, ir-, fer-…).',see:['tense','futur']},
 'T-futant':{t:'Futur antérieur',d:'A future action completed before another one: auxiliary in the futur + past participle.',see:['tense','futant']},
 'T-cond':{t:'Conditionnel présent',d:'"Would / could / should": future stem + imparfait endings. Politeness, wishes, hypotheses after si + imparfait.',see:['tense','cond']},
 'T-condp':{t:'Conditionnel passé',d:'"Would have": auxiliary in the conditionnel + past participle. Regrets, past hypotheses.',see:['tense','condp']},
 'T-subj':{t:'Subjonctif présent',d:'The mood after WEIRDO triggers (il faut que, je veux que, bien que…): « ils » stem + -e, -es, -e, -ions, -iez, -ent.',see:['tense','subj']},
 'T-subjp':{t:'Subjonctif passé',d:'Auxiliary in the subjonctif (aie / sois) + past participle, for an action completed before the main verb.',see:['tense','subj']},
 // --- functions ---
 'sujet':{t:'Sujet (subject)',dh:`Who or what does the action. Find it by asking « <span class="anf an-r-s">qui est-ce qui / qu'est-ce qui</span> + <span class="anf an-verb an-r-v">verbe</span> ? ». The conjugated verb agrees with it, even when it is far away.`,d:'Who or what does the action. Find it by asking « qui est-ce qui / qu\'est-ce qui + verbe? ». The conjugated verb agrees with it, even when it is far away.',ex:'Les_d.s rapports_n.s que_p.c.COD j\'_p.s ai_v.v lus_v.v sont_v.v longs_a.a.attr .',see:['struct','functions']},
 'verbe':{t:'Verbe (verb, as a function)',d:'The core of the clause. The verb group includes the auxiliary and the participle (a envoyé), or a semi-auxiliary and its infinitive (va publier).',see:['struct','functions']},
 'cod':{t:'COD: complément d\'objet direct (direct object)',dh:`Completes the verb with NO preposition: <span class="anf an-verb an-r-v">verbe</span> + <span class="anf an-r-c">qui ? / quoi ?</span>. Replaced by <span class="anf an-pron">le, la, les</span> (or <span class="anf an-pron">que</span> in a relative clause). With avoir, the past participle agrees with a COD placed before it.`,d:'Completes the verb with NO preposition: verb + qui? / quoi? Replaced by le, la, les (or que in a relative clause). With avoir, the past participle agrees with a COD placed before it.',ex:'J\'_p.s envoie_v.v le_d.c.COD rapport_n.c.COD . → Je_p.s l\'_p.c.COD envoie_v.v .',see:['struct','functions']},
 'coi':{t:'COI: complément d\'objet indirect (indirect object)',dh:`Completes the verb through « à » or « de »: <span class="anf an-verb an-r-v">verbe</span> + <span class="anf an-prep">à / de</span> + <span class="anf an-r-c">qui ? / quoi ?</span> (parler <span class="anf an-prep">à</span> qqn, avoir besoin <span class="anf an-prep">de</span> qqch). Replaced by <span class="anf an-pron">lui / leur</span> (à + person), <span class="anf an-pron">y</span> (à + thing), <span class="anf an-pron">en</span> (de + thing); « de » → <span class="anf an-pron">dont</span> in a relative clause.`,d:'Completes the verb through « à » or « de »: parler à qqn, avoir besoin de qqch. Replaced by lui / leur (à + person), y (à + thing), en (de + thing); « de » → dont in a relative clause.',ex:'Je_p.s parle_v.v à_prep.c.COI la_d.c.COI ministre_n.c.COI . → Je_p.s lui_p.c.COI parle_v.v .',see:['struct','functions']},
 'attr':{t:'Attribut du sujet (subject complement)',d:'After être, devenir, sembler, paraître, rester: it describes the subject and AGREES with it (Elles sont satisfaites).',ex:'La_d.s directrice_n.s semble_v.v satisfaite_a.a.attr .',see:['struct','functions']},
 'circ':{t:'Complément circonstanciel (adverbial)',d:'Says where, when, how, why… It can usually be moved or removed without breaking the sentence: demain, à Ottawa, avec soin, en raison du budget.',ex:'Demain_adv.c.circ , nous_p.s partirons_v.v à_prep.c.circ Ottawa_n.c.circ .',see:['struct','functions']},
 'cdn':{t:'Complément du nom (noun complement)',d:'Completes a noun, usually with « de »: le directeur du programme, la liste des participants. The verb agrees with the main noun, not with the complement.',ex:'La_d.s liste_n.s des_d.s.cdn participants_n.s.cdn est_v.v jointe_a.a.attr .',see:['struct','functions']},
 'agent':{t:'Complément d\'agent (agent)',d:'In a passive sentence, who does the action, after « par » (or « de »).',ex:'Le_d.s rapport_n.s a_v.v été_v.v rédigé_v.v par_prep.c.agent l\'_d.c.agent analyste_n.c.agent .',see:['rule','s-passive']},
 'noyau':{t:'Noyau du sujet (head of the subject)',d:'The key word of the subject: the noun or pronoun the conjugated verb agrees with. In « La liste des participants est jointe », the noyau is « liste » (singular → est), not « participants », which is only a complément du nom. Shown with an S badge; its verb has a V badge.',ex:'La_d.s liste_n.s des_d.s.cdn participants_n.s.cdn est_v.v jointe_a.a.attr .',see:['struct','functions']},
 'compl':{t:'Complément',d:'A word or group that completes another: the verb (COD, COI, circonstanciel), a noun (complément du nom) or an adjective.',see:['struct','functions']},
 // --- word classes and subtypes ---
 'nom':{t:'Nom (noun)',d:'A person, thing, place or idea. It has a gender and a number and can take « le / un » in front.',see:['struct','classes']},
 'npropre':{t:'Nom propre (proper noun)',d:'The name of a specific person, place or organisation, with a capital letter: Ottawa, Paul, Santé Canada.',see:['struct','classes']},
 'det':{t:'Déterminant (determiner)',d:'A small word before a noun that introduces it and agrees with it: articles, possessives, demonstratives, indefinites, numbers.',see:['struct','classes']},
 'artdef':{t:'Article défini',d:'le, la, l\', les: a specific or known thing (le rapport = the report).',see:['struct','classes']},
 'artindef':{t:'Article indéfini',d:'un, une, des: a thing that isn\'t specified (un rapport = a report). After a negation, un / une / des → de.',see:['rule','s-neg']},
 'artcontr':{t:'Article contracté (contracted article)',d:'à or de merged with le / les: à + le = au, à + les = aux, de + le = du, de + les = des. (« à la », « à l\' », « de la », « de l\' » don\'t contract.)',ex:'Je_p.s vais_v.v au_d.c.circ bureau_n.c.circ et_c.x je_p.s parle_v.v du_d.c.COI projet_n.c.COI .',see:['struct','classes']},
 'detposs':{t:'Déterminant possessif',d:'mon, ta, son, notre, leurs…: the first letter shows the owner, the ending agrees with the thing owned (sa mère = his or her mother).',see:['rule','d-poss']},
 'detdem':{t:'Déterminant démonstratif',d:'ce, cet (masc. before a vowel), cette, ces: "this / that / these".',see:['rule','d-dem']},
 'detind':{t:'Déterminant indéfini',d:'chaque, plusieurs, quelques, certains, aucun, tout le / toute la…: an unspecified quantity or identity.',see:['struct','classes']},
 'detnum':{t:'Déterminant numéral',d:'A number before a noun: deux employés, trois rapports.',see:['struct','classes']},
 'pron':{t:'Pronom (pronoun)',d:'Replaces a noun (or a whole idea) to avoid repeating it.',see:['struct','classes']},
 'pps':{t:'Pronom personnel sujet',d:'je, tu, il, elle, on, nous, vous, ils, elles: the subject of the verb.',see:['struct','classes']},
 'ppcod':{t:'Pronom personnel COD',d:'me, te, le, la, l\', nous, vous, les: replaces a direct object (no preposition). Goes before the conjugated verb (je le lis).',see:['rule','p-cod-coi']},
 'ppcoi':{t:'Pronom personnel COI',d:'me, te, lui, nous, vous, leur: replaces « à + person ». lui = him or her; leur here never takes an -s.',see:['rule','p-cod-coi']},
 'pprefl':{t:'Pronom réfléchi (reflexive pronoun)',d:'me, te, se, nous, vous, se with a pronominal verb (se réunir, s\'occuper de): the subject does the action to itself, or to each other. Pronominal verbs take être.',see:['rule','t-ppacc']},
 'ppadv':{t:'Pronoms adverbiaux en et y',d:'y = à + thing or a place (j\'y pense, j\'y vais). en = de + thing, a partitive, or a quantity (j\'en parle, j\'en ai trois).',see:['rule','p-en-y']},
 'pprel':{t:'Pronom relatif (relative pronoun)',d:'qui, que, dont, où, lequel…: starts a relative clause and replaces a noun just before it (the antécédent). Its form depends on the job of that noun inside the relative clause: subject → qui, COD → que, de → dont, place/time → où, other preposition → lequel.',ex:'Le_d.s dossier_n.s [rel que_p.c.COD Paul_n.s termine_v.v ] est_v.v complexe_a.a.attr .',see:['rule','p-rel']},
 'ppton':{t:'Pronom tonique (stressed pronoun)',d:'moi, toi, lui, elle, nous, vous, eux, elles, soi: after a preposition (avec eux), after c\'est, in comparisons (plus grand que lui), alone (Moi!).',see:['rule','p-ton']},
 'ppdem':{t:'Pronom démonstratif',d:'celui, celle, ceux, celles (+ -ci / -là, de, qui / que), and ce, ceci, cela, ça.',see:['rule','d-dem-pro']},
 'pposs':{t:'Pronom possessif',d:'le mien, la tienne, les nôtres…: replaces « possessive + noun ».',see:['rule','d-poss-pro']},
 'ppind':{t:'Pronom indéfini',d:'personne, rien, quelqu\'un, chacun, tout, plusieurs, certains…: an unspecified person or thing.',see:['struct','classes']},
 'ppint':{t:'Pronom interrogatif',d:'qui, que, quoi, lequel… used to ask a question (Qui vient? Que faites-vous?).',see:['struct','order']},
 'inv':{t:'Inversion (subject–verb inversion)',d:'In a formal question, the subject pronoun goes after the verb with a hyphen: Pouvez-vous…? A-t-il fini?',see:['struct','order']},
 'adj':{t:'Adjectif (adjective)',d:'Describes a noun and agrees with it in gender and number. Usually after the noun; BANGS adjectives before.',see:['rule','a-bangs']},
 'adv':{t:'Adverbe (adverb)',d:'Modifies a verb, an adjective or another adverb. Invariable. Often ends in -ment; also bien, mal, très, souvent, déjà.',see:['rule','a-adv-place']},
 'neg':{t:'Négation',d:'ne … pas (jamais, plus, rien, personne) around the conjugated verb; ne pas together before an infinitive. « ne … que » means "only".',see:['rule','s-neg']},
 'locadv':{t:'Locution adverbiale',d:'A group of words that works as one adverb: par contre, en effet, tout à fait, de plus, sans doute.',see:['struct','classes']},
 'prep':{t:'Préposition',d:'An invariable word that links a word to its complement: à, de, en, dans, pour, par, sans, avec, chez, pendant, depuis…',see:['struct','classes']},
 'locprep':{t:'Locution prépositive',d:'A group of words that works as one preposition, followed by a noun: à cause de, grâce à, au sein de, en raison de, afin de (+ infinitive).',see:['struct','classes']},
 'conjc':{t:'Conjonction de coordination',d:'mais, ou, et, donc, or, ni, car ("Mais où est donc Ornicar?"): joins words or two independent clauses.',see:['struct','clauses']},
 'conjs':{t:'Conjonction de subordination',d:'que, quand, si, parce que, puisque, bien que, pour que, avant que…: starts a dependent clause. Some require the subjonctif (bien que, pour que, avant que, à condition que).',see:['struct','clauses']},
 'conjcomp':{t:'Conjonction de comparaison',d:'« que » after plus, moins, aussi, autant, meilleur, mieux: plus clair que…',see:['rule','a-comp']},
 // --- clauses ---
 'prop':{t:'Proposition (clause)',d:'A conjugated verb with its subject and complements. One clause = phrase simple; two or more = phrase complexe.',see:['struct','clauses']},
 'pprinc':{t:'Proposition principale (main clause)',d:'The clause that can stand alone; the subordinate clauses depend on it.',see:['struct','clauses']},
 'prel':{t:'Subordonnée relative (relative clause)',d:'Starts with a relative pronoun (qui, que, dont, où, lequel) and describes the noun just before it.',see:['struct','clauses']},
 'pconj':{t:'Subordonnée conjonctive',d:'Starts with a subordinating conjunction (que, quand, si, parce que, bien que…) and works like a complement of the main clause.',see:['struct','clauses']},
 'pcoord':{t:'Proposition coordonnée',d:'Joined to another clause by mais, ou, et, donc, or, ni, car; each could stand alone.',see:['struct','clauses']},
 'pjuxt':{t:'Proposition juxtaposée',d:'Joined to another clause only by punctuation (, ; :).',see:['struct','clauses']},
 'pcomp':{t:'Subordonnée comparative',d:'A clause introduced by « que » after a comparison: plus long que je ne le pensais.',see:['rule','a-comp']},
 'antec':{t:'Antécédent',d:'The noun that a relative pronoun replaces (in « le dossier que je lis », the antécédent of « que » is « le dossier »).',see:['rule','p-rel']}
};
// Patterns → keys, longest first. Applied to plain text only.
const P=[
 [/complément d'objet direct \(COD\)|\bCOD\b/,'cod'],[/complément d'objet indirect \(COI\)|\bCOI\b/,'coi'],[/complément circonstanciel/,'circ'],[/complément du nom/,'cdn'],[/complément d'agent/,'agent'],[/attribut du sujet|\battribut\b/,'attr'],
 [/conjonction de subordination|de subordination/,'conjs'],[/conjonction de coordination|de coordination/,'conjc'],[/de comparaison/,'conjcomp'],
 [/subordonnée relative/,'prel'],[/subordonnée conjonctive/,'pconj'],[/subordonnée comparative/,'pcomp'],[/proposition coordonnée|\bcoordonnée\b/,'pcoord'],[/proposition juxtaposée|\bjuxtaposée\b/,'pjuxt'],[/\bprincipale\b/,'pprinc'],
 [/participe passé/,'pp'],[/participe présent/,'ppr'],[/gérondif/,'ger'],[/\binfinitif\b/,'inf'],[/impératif/i,'imper'],[/tournure impersonnelle/,'impers'],[/\bauxiliaire\b/,'aux'],[/verbe conjugué/,'conj'],
 [/Plus-que-parfait/i,'T-pqp'],[/Passé composé/i,'T-pc'],[/Futur antérieur/i,'T-futant'],[/Futur simple/i,'T-futur'],[/Conditionnel passé/i,'T-condp'],[/Conditionnel présent/i,'T-cond'],[/Subjonctif passé/i,'T-subjp'],[/Subjonctif présent/i,'T-subj'],[/\bImparfait\b/i,'T-imparfait'],[/\bPrésent\b/,'T-present'],
 [/article contracté/,'artcontr'],[/article défini/,'artdef'],[/article indéfini/,'artindef'],[/déterminant numéral|\bnuméral\b/,'detnum'],
 [/personnel sujet \(inversion\)/,'inv'],[/personnel sujet/,'pps'],[/personnel COD/,'ppcod'],[/personnel COI/,'ppcoi'],[/réfléchi/,'pprefl'],[/adverbial/,'ppadv'],[/\brelatif\b/,'pprel'],[/\btonique\b/,'ppton'],[/interrogatif/,'ppint'],
 [/locution prépositive/,'locprep'],[/locution adverbiale/,'locadv'],[/\bnégation\b/,'neg'],[/nom propre/,'npropre'],
 [/noyau du sujet/,'noyau'],[/\bsujet\b/,'sujet'],[/\bcomplément\b/,'compl']
];
// class-level words: which glossary entry for "déterminant possessif", "pronom démonstratif"…
const CLASSKEY={'déterminant':{possessif:'detposs',démonstratif:'detdem',indéfini:'detind','':'det'},'pronom':{démonstratif:'ppdem',possessif:'pposs',indéfini:'ppind','':'pron'}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function link(text){ // plain text → HTML with glossary links
  let out='', rest=String(text);
  while(rest){ let best=null;
    for(const [re,k] of P){ const m=rest.match(re); if(m&&(best===null||m.index<best.i||(m.index===best.i&&m[0].length>best.len))) best={i:m.index,len:m[0].length,k,s:m[0]}; }
    if(!best){ out+=esc(rest); break; }
    out+=esc(rest.slice(0,best.i))+`<a href="#" class="gl" data-gl="${best.k}">${esc(best.s)}</a>`; rest=rest.slice(best.i+best.len); }
  // bare class names (nom, déterminant possessif, adverbe…) at the start of a label
  return out.replace(/^(nom|déterminant|pronom|verbe|adjectif|adverbe|préposition|conjonction)(?= |$)( (possessif|démonstratif|indéfini)\b)?/,(m,c,_s,sub)=>{
    const k=(CLASSKEY[c]&&CLASSKEY[c][sub||''])||({nom:'nom',verbe:'conj',adjectif:'adj',adverbe:'adv','préposition':'prep',conjonction:'conjc'}[c]); return k?`<a href="#" class="gl" data-gl="${k}">${m}</a>`:m; });
}
function show(key){
  const e=E[key]; if(!e) return; const A=window.SLE_ANALYSE;
  let pop=document.getElementById('glpop'); if(pop) pop.remove();
  pop=document.createElement('div'); pop.id='glpop'; pop.className='glpop';
  const see=e.see?`<button class="btn small" id="glsee">${e.see[0]==='tense'?'📚 Conjugation table':e.see[0]==='rule'?'🧠 Full rule card':'🧩 Full explanation'}</button>`:'';
  pop.innerHTML=`<div class="glcard"><div class="row"><h3 style="margin:0;margin-right:auto">📖 ${esc(e.t)}</h3><button class="chip" id="glx">✕</button></div>
    <p style="margin:8px 0">${e.dh||esc(e.d)}</p>${e.ex&&A&&A.mark?`<div class="refex"><div class="wctx-an">${A.mark(e.ex)}</div></div>`:''}
    <div class="row" style="margin-top:8px">${see}<button class="btn secondary small" id="glall">All terms (glossary)</button></div></div>`;
  document.body.appendChild(pop);
  const close=()=>pop.remove();
  pop.addEventListener('click',ev=>{ if(ev.target===pop) close(); });
  pop.querySelector('#glx').onclick=close;
  const go=(kind,id)=>{ close(); window.dispatchEvent(new CustomEvent('sle-goto',{detail:{kind,id}})); };
  const s=pop.querySelector('#glsee'); if(s) s.onclick=()=>go(e.see[0],e.see[1]);
  pop.querySelector('#glall').onclick=()=>go('gloss',key);
}
document.addEventListener('click',ev=>{ const a=ev.target.closest&&ev.target.closest('a.gl'); if(!a) return; ev.preventDefault(); ev.stopPropagation(); show(a.dataset.gl); },true);
document.addEventListener('keydown',ev=>{ if(ev.key==='Escape'){ const p=document.getElementById('glpop'); if(p) p.remove(); } });
window.SLE_GLOSS={entries:E,link,show};
})();
