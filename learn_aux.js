// Être → avoir with a COD: the 3 pairs (monter/descendre, sortir/entrer (rentrer), passer/retourner). FFF rule.
// Written by Claude, 2026-12-09. Examples are hand-annotated (SLE_ANALYSE.mark).
(function(){
const A=window.SLE_ANALYSE, M=A?A.mark:(s=>s), ex=(m,en)=>[M(m),en];
const V='<span class="anf an-verb an-r-v">verbe</span>';
const Q=x=>`<span class="anf an-r-c">${x}</span>`, VB=x=>`<span class="anf an-verb">${x}</span>`;
const PAIRS=`<table class="sk" style="max-width:620px"><tr><th></th><th>No COD → <b>être</b></th><th>+ COD → <b>avoir</b></th></tr>
<tr><td>${VB('monter / descendre')}<div class="small muted">up / down</div></td><td>Elle <b>est montée</b> au 3e.<br>Elle <b>est descendue</b>.</td><td>Elle <b>a monté</b> ${Q('les boîtes')}.<br>Elle <b>a descendu</b> ${Q("l'escalier")}.</td></tr>
<tr><td>${VB('sortir / entrer (rentrer)')}<div class="small muted">out / in</div></td><td>Il <b>est sorti</b> à midi.<br>Il <b>est entré</b> / <b>rentré</b>.</td><td>Il <b>a sorti</b> ${Q('son passeport')}.<br>Il <b>a entré</b> ${Q('les données')} · <b>a rentré</b> ${Q('la voiture')}.</td></tr>
<tr><td>${VB('passer / retourner')}<div class="small muted">through / back</div></td><td>Nous <b>sommes passés</b> chez vous.<br>Nous <b>sommes retournés</b> à Ottawa.</td><td>Nous <b>avons passé</b> ${Q("l'examen")}.<br>Nous <b>avons retourné</b> ${Q('le formulaire')}.</td></tr></table>`;

const lesson={id:'aux-cod', name:'Être ou avoir? Les 3 paires (monter/descendre, sortir/entrer, passer/retourner)', level:'B', topic:'past-participle',
steps:[
 {h:'Three pairs of opposites switch to avoir', p:`These verbs are in DR & MRS VANDERTRAMPP, so on their own they take <b>être</b>. When they have a <b>COD</b>, they take <b>avoir</b>, and the meaning changes (to go up → to carry something up).${PAIRS}
 Memory aid: <b>up / down, out / in, through / back</b>.`,
  ex:[ex('Elle_p.s est_v.v montée_v.v au_prep.c.circ troisième_a.c.circ étage_n.c.circ .','She went up to the 3rd floor. (no COD → être, agrees with elle)'),
      ex('Elle_p.s a_v.v monté_v.v les_d.c.COD boîtes_n.c.COD .','She carried the boxes up. (COD → avoir)')]},
 {h:'The test: is there a COD?', p:`Ask ${V} + ${Q('quoi ?')} with <b>no preposition</b>. If there is an answer, it's a COD → <b>avoir</b>.<br>A place, a time or a complement with a preposition is <b>not</b> a COD → keep <b>être</b>:<br>il <b>est</b> monté <i>à l'étage</i> · nous <b>sommes</b> descendus <i>par l'escalier</i> · je <b>suis</b> passé <i>chez vous</i>.<br>But: elle <b>a</b> descendu ${Q("l'escalier")} · nous <b>avons</b> passé ${Q('trois heures')} à lire.`,
  ex:[ex("Nous_p.s sommes_v.v descendus_v.v par_prep.c.circ l'_d.c.circ escalier_n.c.circ .",'We went down by the stairs. (par l\'escalier = how → être)'),
      ex("Nous_p.s avons_v.v descendu_v.v l'_d.c.COD escalier_n.c.COD .",'We went down the stairs. (descendre quoi? l\'escalier → COD → avoir)')]},
 {h:'Agreement follows the auxiliary', p:`• With <b>être</b>: agree with the <b>subject</b>: elles sont sorti<b>es</b>.<br>• With <b>avoir</b>: agree only with a <b>COD placed before</b> the verb (le, la, les, que): les valises qu'il a mont<b>ées</b>. A COD after the verb → no agreement: elle a sorti les dossiers.`,
  ex:[ex("Les_d.s employées_n.s sont_v.v sorties_v.v .",'The employees went out. (être → agrees with the subject)'),
      ex("Les_d.s données_n.s [rel qu'_p.c.COD elle_p.s a_v.v entrées_v.v ] sont_v.v fausses_a.a.attr .",'The data she entered are wrong. (que = les données, before avoir → entrées)')]}
],
drills:[
 ['Ce matin, la directrice ___ au cinquième étage.','est montée|a monté|est monté','No COD (au cinquième étage is a place) → être, agrees with la directrice.'],
 ['Le technicien ___ les nouveaux ordinateurs au cinquième étage.','a monté|est monté|a montés','Monter quoi? les ordinateurs → COD → avoir. COD after the verb → no agreement.'],
 ['Nous ___ par l\'escalier de secours.','sommes descendus|avons descendu|sommes descendu','No COD (par l\'escalier = how) → être, agrees with nous (plural).'],
 ['Elle ___ l\'escalier en courant.','a descendu|est descendue|a descendue','Descendre quoi? l\'escalier → COD → avoir.'],
 ['Les employés ___ à midi pour manger.','sont sortis|ont sorti|sont sortie','No COD → être, masculine plural.'],
 ['L\'agente ___ son passeport de son sac.','a sorti|est sortie|a sortie','Sortir quoi? son passeport → COD → avoir, no agreement (the COD comes after).'],
 ['Les candidats ___ dans la salle d\'examen à 9 h.','sont entrés|ont entré|sont entré','No COD → être, masculine plural.'],
 ['La commis ___ toutes les données dans le système.','a entré|est entrée|a entrée','Entrer quoi? les données → COD → avoir.'],
 ['Je ___ chez vous hier, mais vous étiez absent.','suis passé|ai passé|passais','No COD (chez vous is a place) → être.'],
 ['Nous ___ trois heures à réviser le rapport.','avons passé|sommes passés|sommes passé','Passer quoi? trois heures → COD → avoir.'],
 ['Elle ___ son examen de français la semaine dernière.','a passé|est passée|a passée','Passer quoi? un examen → COD → avoir.'],
 ['Après sa formation, il ___ à Ottawa.','est retourné|a retourné|est retournée','No COD (à Ottawa is a place) → être.'],
 ['Le formulaire? Je l\'___ hier par la poste.','ai retourné|suis retourné|ai retournée','Retourner quoi? l\' (le formulaire) → COD → avoir. l\' is masculine → retourné.'],
 ['Elles ___ tard du bureau.','sont rentrées|ont rentré|sont rentrés','No COD → être, feminine plural.'],
 ['Il ___ la voiture au garage avant l\'orage.','a rentré|est rentré|a rentrée','Rentrer quoi? la voiture → COD → avoir.'],
 ['Les valises qu\'il a ___ sont lourdes.','montées|monté|montés','With avoir, agree with a COD placed before: que = les valises → montées.'],
 ['Les données qu\'elle a ___ étaient fausses.','entrées|entré|entrée','que = les données (feminine plural) before avoir → entrées.'],
 ['La ministre ___ par Montréal avant de rentrer.','est passée|a passé|est passé','No COD (par Montréal) → être, feminine.'],
 ['Ils ___ les boîtes au sous-sol.','ont descendu|sont descendus|ont descendus','Descendre quoi? les boîtes → COD after → avoir, no agreement.'],
 ['Le comité ___ le dossier au service juridique.','a retourné|est retourné|a retournée','Retourner quoi? le dossier (sent it back) → avoir.']
]};
const L=window.LESSONS=window.LESSONS||[];
const at=L.findIndex(l=>l.id==='f-pc'); L.splice(at>=0?at+1:L.length,0,lesson);

const G=window.SLE_GUIDE;
if(G){
  G.rules.push({id:'t-aux-cod', cat:'Verbes : temps', ch:'FFF 19', lv:'B', title:'Être → avoir with a COD: the 3 pairs', mn:'up/down, out/in, through/back', q:'Which être verbs switch to avoir, and when? (Elle ___ sorti / Elle ___ sorti les dossiers)',
   a:`Three pairs of opposites: ${VB('monter / descendre')} · ${VB('sortir / entrer (rentrer)')} · ${VB('passer / retourner')}.<br>No COD → <b>être</b> (agree with the subject): elle <b>est sortie</b>.<br>With a COD (${V} + ${Q('quoi ?')}, no preposition) → <b>avoir</b>: elle <b>a sorti</b> ${Q('les dossiers')}. Agree only with a COD placed before: les dossiers qu'elle a sorti<b>s</b>.<br>A place or « par… » is not a COD: il <b>est</b> monté à l'étage; nous <b>sommes</b> passés par Ottawa.`,
   ex:[[M('Elle_p.s est_v.v sortie_v.v à_prep.c.circ midi_n.c.circ , puis_adv.x elle_p.s a_v.v sorti_v.v les_d.c.COD dossiers_n.c.COD .'),'She went out at noon, then she took out the files.']], lesson:'aux-cod', topic:'past-participle', tense:'pc'});
  for(const c of (G.syllabus||[])){ const i=c.items.findIndex(x=>(x.rules||[]).includes('t-pc')); if(i>=0){ c.items.splice(i+1,0,{t:'Être → avoir with a COD (monter/descendre, sortir/entrer, passer/retourner)', lv:'B', as:'o', rules:['t-aux-cod'], lesson:'aux-cod', topic:'past-participle', tense:'pc'}); break; } }
}
})();
