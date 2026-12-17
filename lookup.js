// Offline French verb conjugator + word lookup helpers for the SLE study app.
// Covers regular -er / -ir (finir) / -re (vendre) verbs, -er spelling changes, and ~60 common irregular verbs and their families.
(function(){
'use strict';
const P = ['je','tu','il/elle/on','nous','vous','ils/elles'];
const V = /^[aeiouéèêâîôûœh]/i;           // elision before vowel or (mute) h
const NO_ELIDE_H = /^(haïr|hurler|heurter|hâter|hausser)/;

// ---------- Irregular verbs ----------
// pres: 6 present forms; fut: future stem; pp: past participle; subj: 6 forms (optional, else built from ils-stem + nous/vous-stem);
// imp: imparfait stem (optional, else from nous form); ppr: present participle (optional); aux: 'être' (optional)
const IRR = {
  'être':{pres:['suis','es','est','sommes','êtes','sont'],fut:'ser',pp:'été',subj:['sois','sois','soit','soyons','soyez','soient'],imp:'ét',ppr:'étant'},
  'avoir':{pres:['ai','as','a','avons','avez','ont'],fut:'aur',pp:'eu',subj:['aie','aies','ait','ayons','ayez','aient'],ppr:'ayant'},
  'aller':{pres:['vais','vas','va','allons','allez','vont'],fut:'ir',pp:'allé',subj:['aille','ailles','aille','allions','alliez','aillent'],aux:'être'},
  'faire':{pres:['fais','fais','fait','faisons','faites','font'],fut:'fer',pp:'fait',subj:['fasse','fasses','fasse','fassions','fassiez','fassent']},
  'pouvoir':{pres:['peux','peux','peut','pouvons','pouvez','peuvent'],fut:'pourr',pp:'pu',subj:['puisse','puisses','puisse','puissions','puissiez','puissent']},
  'vouloir':{pres:['veux','veux','veut','voulons','voulez','veulent'],fut:'voudr',pp:'voulu',subj:['veuille','veuilles','veuille','voulions','vouliez','veuillent']},
  'devoir':{pres:['dois','dois','doit','devons','devez','doivent'],fut:'devr',pp:'dû',subj:['doive','doives','doive','devions','deviez','doivent']},
  'savoir':{pres:['sais','sais','sait','savons','savez','savent'],fut:'saur',pp:'su',subj:['sache','saches','sache','sachions','sachiez','sachent'],ppr:'sachant'},
  'falloir':{pres:[null,null,'faut',null,null,null],fut:'faudr',pp:'fallu',subj:[null,null,'faille',null,null,null],imp:'fall',ppr:null,impersonal:true},
  'valoir':{pres:['vaux','vaux','vaut','valons','valez','valent'],fut:'vaudr',pp:'valu',subj:['vaille','vailles','vaille','valions','valiez','vaillent']},
  'venir':{pres:['viens','viens','vient','venons','venez','viennent'],fut:'viendr',pp:'venu',aux:'être'},
  'tenir':{pres:['tiens','tiens','tient','tenons','tenez','tiennent'],fut:'tiendr',pp:'tenu'},
  'prendre':{pres:['prends','prends','prend','prenons','prenez','prennent'],fut:'prendr',pp:'pris'},
  'mettre':{pres:['mets','mets','met','mettons','mettez','mettent'],fut:'mettr',pp:'mis'},
  'voir':{pres:['vois','vois','voit','voyons','voyez','voient'],fut:'verr',pp:'vu'},
  'prévoir':{pres:['prévois','prévois','prévoit','prévoyons','prévoyez','prévoient'],fut:'prévoir',pp:'prévu'},
  'pourvoir':{pres:['pourvois','pourvois','pourvoit','pourvoyons','pourvoyez','pourvoient'],fut:'pourvoir',pp:'pourvu'},
  'dire':{pres:['dis','dis','dit','disons','dites','disent'],fut:'dir',pp:'dit'},
  'interdire':{pres:['interdis','interdis','interdit','interdisons','interdisez','interdisent'],fut:'interdir',pp:'interdit'},
  'écrire':{pres:['écris','écris','écrit','écrivons','écrivez','écrivent'],fut:'écrir',pp:'écrit'},
  'lire':{pres:['lis','lis','lit','lisons','lisez','lisent'],fut:'lir',pp:'lu'},
  'élire':{pres:['élis','élis','élit','élisons','élisez','élisent'],fut:'élir',pp:'élu'},
  'recevoir':{pres:['reçois','reçois','reçoit','recevons','recevez','reçoivent'],fut:'recevr',pp:'reçu'},
  'envoyer':{pres:['envoie','envoies','envoie','envoyons','envoyez','envoient'],fut:'enverr',pp:'envoyé'},
  'connaître':{pres:['connais','connais','connaît','connaissons','connaissez','connaissent'],fut:'connaîtr',pp:'connu'},
  'paraître':{pres:['parais','parais','paraît','paraissons','paraissez','paraissent'],fut:'paraîtr',pp:'paru'},
  'croire':{pres:['crois','crois','croit','croyons','croyez','croient'],fut:'croir',pp:'cru'},
  'suivre':{pres:['suis','suis','suit','suivons','suivez','suivent'],fut:'suivr',pp:'suivi'},
  'vivre':{pres:['vis','vis','vit','vivons','vivez','vivent'],fut:'vivr',pp:'vécu'},
  'ouvrir':{pres:['ouvre','ouvres','ouvre','ouvrons','ouvrez','ouvrent'],fut:'ouvrir',pp:'ouvert'},
  'offrir':{pres:['offre','offres','offre','offrons','offrez','offrent'],fut:'offrir',pp:'offert'},
  'couvrir':{pres:['couvre','couvres','couvre','couvrons','couvrez','couvrent'],fut:'couvrir',pp:'couvert'},
  'souffrir':{pres:['souffre','souffres','souffre','souffrons','souffrez','souffrent'],fut:'souffrir',pp:'souffert'},
  'rire':{pres:['ris','ris','rit','rions','riez','rient'],fut:'rir',pp:'ri'},
  'sourire':{pres:['souris','souris','sourit','sourions','souriez','sourient'],fut:'sourir',pp:'souri'},
  'cueillir':{pres:['cueille','cueilles','cueille','cueillons','cueillez','cueillent'],fut:'cueiller',pp:'cueilli'},
  'partir':{pres:['pars','pars','part','partons','partez','partent'],fut:'partir',pp:'parti',aux:'être'},
  'sortir':{pres:['sors','sors','sort','sortons','sortez','sortent'],fut:'sortir',pp:'sorti',aux:'être'},
  'servir':{pres:['sers','sers','sert','servons','servez','servent'],fut:'servir',pp:'servi'},
  'dormir':{pres:['dors','dors','dort','dormons','dormez','dorment'],fut:'dormir',pp:'dormi'},
  'sentir':{pres:['sens','sens','sent','sentons','sentez','sentent'],fut:'sentir',pp:'senti'},
  'mentir':{pres:['mens','mens','ment','mentons','mentez','mentent'],fut:'mentir',pp:'menti'},
  'courir':{pres:['cours','cours','court','courons','courez','courent'],fut:'courr',pp:'couru'},
  'mourir':{pres:['meurs','meurs','meurt','mourons','mourez','meurent'],fut:'mourr',pp:'mort',aux:'être'},
  'acquérir':{pres:['acquiers','acquiers','acquiert','acquérons','acquérez','acquièrent'],fut:'acquerr',pp:'acquis'},
  'conduire':{pres:['conduis','conduis','conduit','conduisons','conduisez','conduisent'],fut:'conduir',pp:'conduit'},
  'craindre':{pres:['crains','crains','craint','craignons','craignez','craignent'],fut:'craindr',pp:'craint'},
  'nuire':{pres:['nuis','nuis','nuit','nuisons','nuisez','nuisent'],fut:'nuir',pp:'nui'},
  'plaindre':{pres:['plains','plains','plaint','plaignons','plaignez','plaignent'],fut:'plaindr',pp:'plaint'},
  'contraindre':{pres:['contrains','contrains','contraint','contraignons','contraignez','contraignent'],fut:'contraindr',pp:'contraint'},
  'joindre':{pres:['joins','joins','joint','joignons','joignez','joignent'],fut:'joindr',pp:'joint'},
  'atteindre':{pres:['atteins','atteins','atteint','atteignons','atteignez','atteignent'],fut:'atteindr',pp:'atteint'},
  'peindre':{pres:['peins','peins','peint','peignons','peignez','peignent'],fut:'peindr',pp:'peint'},
  'éteindre':{pres:['éteins','éteins','éteint','éteignons','éteignez','éteignent'],fut:'éteindr',pp:'éteint'},
  'résoudre':{pres:['résous','résous','résout','résolvons','résolvez','résolvent'],fut:'résoudr',pp:'résolu'},
  'plaire':{pres:['plais','plais','plaît','plaisons','plaisez','plaisent'],fut:'plair',pp:'plu'},
  'naître':{pres:['nais','nais','naît','naissons','naissez','naissent'],fut:'naîtr',pp:'né',aux:'être'},
  'boire':{pres:['bois','bois','boit','buvons','buvez','boivent'],fut:'boir',pp:'bu'},
  'rompre':{pres:['romps','romps','rompt','rompons','rompez','rompent'],fut:'rompr',pp:'rompu'},
  'interrompre':{pres:['interromps','interromps','interrompt','interrompons','interrompez','interrompent'],fut:'interrompr',pp:'interrompu'},
  'battre':{pres:['bats','bats','bat','battons','battez','battent'],fut:'battr',pp:'battu'},
  'débattre':{pres:['débats','débats','débat','débattons','débattez','débattent'],fut:'débattr',pp:'débattu'},
  'convaincre':{pres:['convaincs','convaincs','convainc','convainquons','convainquez','convainquent'],fut:'convaincr',pp:'convaincu'},
  'vaincre':{pres:['vaincs','vaincs','vainc','vainquons','vainquez','vainquent'],fut:'vaincr',pp:'vaincu'},
  'asseoir':{pres:['assieds','assieds','assied','asseyons','asseyez','asseyent'],fut:'assiér',pp:'assis'},
  'conclure':{pres:['conclus','conclus','conclut','concluons','concluez','concluent'],fut:'conclur',pp:'conclu'},
  'inclure':{pres:['inclus','inclus','inclut','incluons','incluez','incluent'],fut:'inclur',pp:'inclus'},
  'exclure':{pres:['exclus','exclus','exclut','excluons','excluez','excluent'],fut:'exclur',pp:'exclu'},
  'distraire':{pres:['distrais','distrais','distrait','distrayons','distrayez','distraient'],fut:'distrair',pp:'distrait'},
  'traire':{pres:['trais','trais','trait','trayons','trayez','traient'],fut:'trair',pp:'trait'},
  'haïr':{pres:['hais','hais','hait','haïssons','haïssez','haïssent'],fut:'haïr',pp:'haï'}
};
// Families: prefix + base verb. aux overrides where the prefixed verb differs.
const FAM = {
  venir:{'de':'être','re':'être','par':'être','inter':'être','sur':'être','con':'avoir','pré':'avoir','sou':'avoir','sub':'avoir','circon':'avoir'},
  tenir:{'ob':0,'main':0,'con':0,'appar':0,'sou':0,'re':0,'dé':0,'abs':0,'en':0},
  prendre:{'ap':0,'com':0,'entre':0,'re':0,'sur':0,'dé':0},
  mettre:{'per':0,'trans':0,'sou':0,'pro':0,'ad':0,'re':0,'o':0,'com':0,'dé':0},
  voir:{'re':0,'entre':0},
  dire:{'re':0,'contre':'vous contredisez','pré':'vous prédisez'},
  recevoir:{'aper':0,'per':0,'con':0,'dé':0},
  envoyer:{'r':0},
  connaître:{'re':0,'mé':0},
  paraître:{'ap':0,'dis':0,'com':0,'trans':0},
  suivre:{'pour':0,'en':0},
  vivre:{'sur':0,'re':0},
  ouvrir:{'r':0,'entr':0},
  couvrir:{'dé':0,'re':0},
  offrir:{},
  partir:{'re':'être','ré':'avoir'},
  sortir:{'res':'être'},
  servir:{'des':0,'res':0},
  sentir:{'pres':0,'res':0,'con':0},
  courir:{'re':0,'par':0,'con':0,'en':0,'ac':'avoir','se':0,'dis':0},
  acquérir:{'con':0,'re':0},
  joindre:{'re':0,'ad':0,'en':0,'dis':0},
  atteindre:{},
  peindre:{'dé':0,'re':0},
  éteindre:{},
  plaire:{'dé':0,'com':0},
  faire:{'dé':0,'re':0,'satis':0,'contre':0,'par':0},
  battre:{'com':0,'a':0}
};
// conduire family: 'cuire' etc. are separate; 'construire', 'détruire', 'instruire' use the conduire pattern
const CONDUIRE_LIKE = ['construire','détruire','instruire','produire','réduire','traduire','introduire','déduire','induire','reproduire','séduire','enduire','reconstruire','cuire'];
const PREFIXED = {};
for(const [base,pref] of Object.entries(FAM)){
  if(!IRR[base]) continue;
  for(const [p,aux] of Object.entries(pref)){
    if(/\s/.test(p)) continue;
    const name=p+base; if(IRR[name]) continue;
    PREFIXED[name]={base,prefix:p,aux:aux==='être'?'être':aux==='avoir'?'avoir':undefined,fix:typeof aux==='string'&&aux.startsWith('vous')?aux.split(' ')[1]:null};
  }
}
for(const v of CONDUIRE_LIKE){ if(!IRR[v]&&!PREFIXED[v]){PREFIXED[v]={base:'conduire',prefix:null,stem:v.slice(0,-4),cut:4};} }
// -crire verbs follow écrire: décrire, inscrire, prescrire...
for(const v of ['décrire','inscrire','prescrire','souscrire','transcrire','circonscrire','proscrire','récrire','réécrire']){ PREFIXED[v]={base:'écrire',prefix:null,stem:v.slice(0,-5),cut:1}; }
// 'satisfaire' etc. keep 'faites'. 'contredire'/'prédire' use 'disez'.

// ---------- Être verbs (passé composé auxiliary) ----------
const ETRE = new Set(['aller','venir','devenir','revenir','parvenir','intervenir','survenir','partir','repartir','sortir','ressortir','arriver','entrer','rentrer','rester','tomber','retomber','retourner','naître','mourir','décéder','descendre','redescendre','monter','remonter','passer','apparaître']);
const ETRE_OR_AVOIR = {passer:'avoir when it has a direct object (j\'ai passé un examen)',monter:'avoir with a direct object (j\'ai monté les dossiers)',descendre:'avoir with a direct object',sortir:'avoir with a direct object (j\'ai sorti le rapport)',retourner:'avoir with a direct object (j\'ai retourné le formulaire)',rentrer:'avoir with a direct object',apparaître:'être is now the norm; avoir is literary'};

// ---------- Regular spelling-change -er verbs ----------
const E_GRAVE = /^(.*)e([lmnrtvsc]|vr)er$/;   // lever, mener, acheter, peser, achever
const E_ACUTE = /^(.*)é([^aeiouéèê]+)er$/;    // préférer, céder, compléter, protéger
const DOUBLE = new Set(['appeler','rappeler','épeler','renouveler','jeter','rejeter','projeter','interpeller','feuilleter','épousseter','cacheter','étiqueter','niveler','ensorceler','étinceler','ficeler','grommeler','ruisseler','chanceler']);
// verbs in -eler/-eter that take è instead (traditional spelling)
const GRAVE_ELER = new Set(['acheter','racheter','geler','dégeler','congeler','harceler','marteler','modeler','peler','celer','déceler','receler','ciseler','démanteler','crocheter','fureter','haleter']);
const NOT_ISS = new Set([]); // -ir verbs not in IRR default to the finir pattern

function elide(pron,form){
  if(pron==='je'&&V.test(form)&&!NO_ELIDE_H.test(form))return "j'"+form;
  return pron+' '+form;
}

function regularEr(v){
  const st=v.slice(0,-2);
  const soft = (s,next)=>{ // keep the c/g sound before a/o
    if(/[aâo]/.test(next||'')){ if(st.endsWith('c'))return s.slice(0,-1)+'ç'; if(st.endsWith('g'))return s+'e'; }
    return s; };
  let strong=st, futStem=v;
  if(/[oau]yer$/.test(v)||v.endsWith('uyer')){ strong=st.slice(0,-1)+'i'; futStem=strong+'er'; }       // employer → emploie, emploierai
  else if(v.endsWith('ayer')){ /* payer: both allowed; use paie */ strong=st.slice(0,-1)+'i'; futStem=strong+'er'; }
  else if(DOUBLE.has(v)){ strong=st+st.slice(-1); futStem=strong+'er'; }                        // appeler → appelle, appellerai
  else if(GRAVE_ELER.has(v)||(E_GRAVE.test(v)&&!/é/.test(st.slice(-3)))){ const m=v.match(/^(.*)e([^aeiouéèê]+)er$/); if(m){strong=m[1]+'è'+m[2]; futStem=strong+'er';} }
  else if(E_ACUTE.test(v)){ const m=v.match(E_ACUTE); strong=m[1]+'è'+m[2]; /* future keeps é (traditional) */ }
  const pres=[strong+'e',strong+'es',strong+'e',soft(st,'o')+'ons',st+'ez',strong+'ent'];
  return {pres,fut:futStem,pp:st+'é',impStem:soft(st,'a'),ppr:soft(st,'a')+'ant',subjStrong:strong,subjWeak:st};
}
function regularIr(v){const st=v.slice(0,-2);return {pres:[st+'is',st+'is',st+'it',st+'issons',st+'issez',st+'issent'],fut:v,pp:st+'i'};}
function regularRe(v){const st=v.slice(0,-2);return {pres:[st+'s',st+'s',st,st+'ons',st+'ez',st+'ent'],fut:v.slice(0,-1),pp:st+'u'};}

function core(v){
  if(IRR[v]) return Object.assign({kind:'irregular'},IRR[v]);
  const px=PREFIXED[v];
  if(px){
    const b=IRR[px.base]; const pre=px.prefix!=null?px.prefix:'';
    const add=f=>f==null?null:(px.stem!=null? px.stem+f.slice(4) : pre+f);
    // conduire-like: base 'condu' → stem replacement
    let pres,fut,pp,subj;
    if(px.stem!=null){ const sw=f=>f==null?null:px.stem+f.slice(px.cut); pres=b.pres.map(sw); fut=sw(b.fut); pp=sw(b.pp); }
    else { pres=b.pres.map(add); fut=pre+b.fut; pp=pre+b.pp; subj=b.subj&&b.subj.map(add); }
    if(px.fix) pres[4]=pre+px.fix.replace(/^.*?(dis)/,'$1');
    return {kind:'irregular',pres,fut,pp,subj,imp:b.imp&&pre+b.imp,ppr:b.ppr&&pre+b.ppr,aux:px.aux||b.aux,family:px.base};
  }
  if(v.endsWith('er')) return Object.assign({kind:'regular -er'},regularEr(v));
  if(v.endsWith('ir')) return Object.assign({kind:'regular -ir (like finir)'},regularIr(v));
  if(v.endsWith('re')) return Object.assign({kind:'regular -re (like vendre)'},regularRe(v));
  return null;
}

function conjugate(input){
  let v=String(input).trim().toLowerCase().replace(/’/g,"'");
  let pron=false;
  if(/^(se |s')/.test(v)){pron=true;v=v.replace(/^(se |s')/,'');}
  const c=core(v); if(!c) return null;
  const imp=c.impersonal;
  const nousStem=c.imp!=null?c.imp:(c.impStem!=null?c.impStem:(c.pres[3]?c.pres[3].replace(/ons$/,''):null));
  const impEnd=['ais','ais','ait','ions','iez','aient'];
  const imparfait=nousStem==null?[null,null,null,null,null,null]:impEnd.map((e,i)=>{
    let s=nousStem; if(i===3||i===4){ s=c.impStem!=null?v.slice(0,-2):s; if(c.impStem!=null&&/[cg]$/.test(v.slice(0,-2)))s=v.slice(0,-2);}
    if((i===3||i===4)&&s.endsWith('ç'))s=s.slice(0,-1)+'c';
    if((i===3||i===4)&&c.impStem!=null&&s.endsWith('ge'))s=s.slice(0,-1);
    return s+e;});
  const futE=['ai','as','a','ons','ez','ont'], condE=['ais','ais','ait','ions','iez','aient'];
  const futur=futE.map(e=>c.fut+e), cond=condE.map(e=>c.fut+e);
  let subj=c.subj;
  if(!subj){
    if(c.subjStrong!=null){ const s=c.subjStrong,w=c.subjWeak; subj=[s+'e',s+'es',s+'e',w+'ions',w+'iez',s+'ent']; }
    else { const ils=c.pres[5].replace(/ent$/,''); const nous=c.pres[3].replace(/ons$/,''); subj=[ils+'e',ils+'es',ils+'e',nous+'ions',nous+'iez',ils+'ent']; }
  }
  const aux=pron?'être':(c.aux||(ETRE.has(v)?'être':'avoir'));
  const ppr=c.ppr!==undefined?c.ppr:(c.pres[3]?c.pres[3].replace(/ons$/,'')+'ant':null);
  const refl=['me','te','se','nous','vous','se'];
  const withP=(forms,i)=>{const f=forms[i]; if(f==null) return null; let x=f; if(pron){const r=refl[i]; x=(V.test(f)&&r.length===2?r[0]+"'":r+' ')+f;} return elide(P[i].split('/')[0],x);};
  const auxAvoir=['ai','as','a','avons','avez','ont'],auxEtre=['suis','es','est','sommes','êtes','sont'];
  const auxImpA=['avais','avais','avait','avions','aviez','avaient'],auxImpE=['étais','étais','était','étions','étiez','étaient'];
  const ppAgree=(i)=>aux==='être'? c.pp+(i<3?'(e)':'(e)s'):c.pp;
  const compound=(auxForms)=>auxForms.map((a,i)=>{ if(imp&&i!==2)return null; let x=a+' '+ppAgree(i); if(pron){const r=refl[i]; x=(V.test(a)&&r.length===2?r[0]+"'":r+' ')+x;} return elide(P[i].split('/')[0],x);});
  const T=(forms)=>forms.map((f,i)=>imp&&i!==2?null:withP(forms,i));
  const subjP=subj.map((f,i)=>{ if(f==null||(imp&&i!==2))return null; let x=f; if(pron){const r=refl[i];x=(V.test(f)&&r.length===2?r[0]+"'":r+' ')+f;} const p=P[i].split('/')[0]; return (i===2||i===5?'qu\'':'que ')+elide(p,x).replace(/^que /,'');});
  const subjFix=subjP.map(s=>s&&s.replace(/^que (j'|je )/,(m,a)=>"que "+a).replace(/^que (il|ils)/,"qu'$1"));
  return {
    infinitive:(pron?(V.test(v)?"s'":'se '):'')+v, kind:c.kind, family:c.family||null, aux, pp:c.pp, ppr, impersonal:!!imp,
    note: pron?'Pronominal: auxiliary ÊTRE. Agreement depends on whether « se » is the direct object (see the Verbes pronominaux rule card).':(ETRE_OR_AVOIR[v]?'Auxiliary: être; but '+ETRE_OR_AVOIR[v]+'.':(aux==='être'?'Auxiliary ÊTRE: the past participle agrees with the subject.':'Auxiliary AVOIR: the past participle agrees only with a direct object placed before the verb.')),
    tenses:[
      ['Présent',T(c.pres)],['Imparfait',T(imparfait)],
      ['Passé composé',compound(aux==='être'?auxEtre:auxAvoir)],['Plus-que-parfait',compound(aux==='être'?auxImpE:auxImpA)],
      ['Futur simple',T(futur)],['Futur antérieur',compound(aux==='être'?['serai','seras','sera','serons','serez','seront']:['aurai','auras','aura','aurons','aurez','auront'])],
      ['Conditionnel présent',T(cond)],['Conditionnel passé',compound(aux==='être'?['serais','serais','serait','serions','seriez','seraient']:['aurais','aurais','aurait','aurions','auriez','auraient'])],
      ['Subjonctif présent',subjFix],['Subjonctif passé',compound(aux==='être'?['sois','sois','soit','soyons','soyez','soient']:['aie','aies','ait','ayons','ayez','aient']).map((s,i)=>s&&((i===2||i===5)?"qu'":'que ')+s)]
    ].map(([n,f])=>[n,imp?f.map((x,i)=>i===2&&x?x.replace(/^(qu')?(il\/elle\/on|elle|on|il)/,'$1il'):x):f])
  };
}

// ---------- Reverse lookup: conjugated form → infinitive ----------
let INDEX=null;
const COMMON_REG = `accepter accorder adopter afficher aider ajouter améliorer analyser annoncer annuler appliquer apporter approuver assister assurer attirer augmenter autoriser aviser baisser calculer changer chercher classer collaborer combler commencer communiquer comparer compléter compter concerner confier confirmer consacrer conserver considérer consulter continuer contribuer coordonner corriger créer décider déclarer demander démontrer déposer désigner déterminer développer diffuser diminuer discuter donner échanger écouter effectuer éliminer embaucher employer encourager engager enregistrer entrer envisager espérer essayer estimer étudier évaluer éviter examiner exiger expliquer exprimer fermer fixer former gagner gérer identifier indiquer informer insister installer intégrer intéresser inviter jeter laisser lancer lever limiter livrer manquer marquer mener modifier montrer négliger noter obliger occuper organiser oublier parler participer passer payer penser permettre planifier porter poser posséder pratiquer préciser préférer préparer présenter préserver presser prêter prier procéder profiter progresser prolonger proposer protéger prouver publier quitter rappeler recommander recruter refuser regarder régler rejeter remarquer remercier remplacer rencontrer renforcer renouveler renseigner rentrer reporter représenter respecter rester retarder retirer retourner réviser risquer sauvegarder signaler signer souhaiter soulever souligner stimuler suggérer supprimer tenter terminer tomber toucher travailler traiter trouver utiliser valider vérifier viser voter abandonner accéder acheter aborder adresser aménager amener appeler arriver assumer céder compenser contrôler déléguer démissionner dépenser désirer élaborer emprunter énoncer envoyer exercer exploiter faciliter féliciter financer garder habiliter harmoniser imposer inscrire interpréter justifier mesurer mobiliser négocier numériser opérer partager perturber prévaloir privilégier recenser récupérer rédiger réaliser rehausser relever remédier répartir répéter réserver résumer saluer simplifier songer soumettre substituer succéder transférer veiller abolir accomplir agir avertir bâtir choisir définir élargir établir finir fournir franchir garantir investir obéir réfléchir remplir réunir réussir saisir subir unir répondre attendre entendre rendre vendre perdre dépendre défendre descendre suspendre tendre prétendre correspondre fondre`;
function buildIndex(){
  INDEX=new Map();
  const add=(form,inf)=>{ if(!form)return; form=form.replace(/^(que |qu')/,'').replace(/^(je |j'|tu |il\/elle\/on |nous |vous |ils\/elles |il |ils )/,''); for(const f of form.split(' ')){const k=f.replace(/\(e\)s?$|\(e\)$/,''); if(!k||/^(ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|suis|es|est|sommes|êtes|sont|étais|était|étions|étiez|étaient)$/.test(k)&&inf!=='avoir'&&inf!=='être')continue; if(!INDEX.has(k))INDEX.set(k,new Set()); INDEX.get(k).add(inf);} };
  const verbs=[...Object.keys(IRR),...Object.keys(PREFIXED),...COMMON_REG.split(/\s+/)];
  for(const v of verbs){ const c=conjugate(v); if(!c)continue; add(v,v);
    for(const [,forms] of c.tenses) for(const f of forms) if(f){ const parts=f.replace(/^(que |qu')/,'').split(' '); add(parts[parts.length-1],v); }
    if(c.pp){ for(const e of ['','e','s','es']) add(c.pp.replace(/s$/,c.pp.endsWith('is')?'s':'s')+(c.pp.endsWith('s')&&e.startsWith('s')?e.slice(1):e),v); }
    if(c.ppr) add(c.ppr,v);
  }
}
function guessInfinitive(word){
  let w=String(word).toLowerCase().trim().replace(/’/g,"'").replace(/^(l'|d'|j'|m'|t'|s'|n'|qu'|c')/,'');
  if(!w) return [];
  if(!INDEX) buildIndex();
  if(INDEX.has(w)) return [...INDEX.get(w)].map(v=>({inf:v,sure:true}));
  // Heuristic fallback for regular -er verbs not in the list
  const out=[]; const tryEr=(stem)=>{ if(stem.length>=2) out.push({inf:stem+'er',sure:false}); };
  let m;
  if((m=w.match(/^(.+?)(ée|ées|és|é)$/))) tryEr(m[1]);
  else if((m=w.match(/^(.+?)(erons|erez|eront|erais|erait|erions|eriez|eraient|erai|eras|era)$/))) tryEr(m[1]);
  else if((m=w.match(/^(.+?)(aient|ais|ait|ions|iez|ant|ons|ez|ent|es|e)$/))) tryEr(m[1]);
  if(/(er|ir|re)$/.test(w)&&!out.some(o=>o.inf===w)) out.unshift({inf:w,sure:false});
  return out;
}

// ---------- Dictionary links ----------
function links(word){
  const q=encodeURIComponent(word.trim());
  return [
    ['WordReference (FR→EN)',`https://www.wordreference.com/fren/${q}`],
    ['Larousse (FR→EN)',`https://www.larousse.fr/dictionnaires/francais-anglais/${q}`],
    ['Linguee (examples in context)',`https://www.linguee.fr/francais-anglais/search?query=${q}`],
    ['TERMIUM Plus (Gov. of Canada)',`https://www.btb.termiumplus.gc.ca/tpv2alpha/alpha-fra.html?lang=fra&i=1&srchtxt=${q}&index=frt`],
    ['Vitrine linguistique / OQLF (usage)',`https://vitrinelinguistique.oqlf.gouv.qc.ca/resultats-de-recherche?q=${q}`]
  ];
}
function conjLink(inf){return `https://leconjugueur.lefigaro.fr/conjugaison/verbe/${encodeURIComponent(inf.replace(/^(se |s')/,''))}.html`;}

// ---------- Verb analysis: find conjugated verbs in a phrase and say which tense/person they are ----------
const HOW = {
  'Présent':'Présent de l\'indicatif. Regular -er verbs: -e, -es, -e, -ons, -ez, -ent. Regular -ir verbs (finir): -is, -is, -it, -issons, -issez, -issent. Regular -re verbs (rendre): -s, -s, —, -ons, -ez, -ent. Irregular verbs must be learned.',
  'Imparfait':'Imparfait: take the « nous » form of the présent, drop -ons, add -ais, -ais, -ait, -ions, -iez, -aient. Only être is irregular (ét-). Used for background, description, habits, and with « si » + conditionnel.',
  'Passé composé':'Passé composé = auxiliary (avoir or être) in the PRÉSENT + participe passé. With être, the participle agrees with the subject. With avoir, it agrees only with a direct object placed before the verb.',
  'Plus-que-parfait':'Plus-que-parfait = auxiliary in the IMPARFAIT + participe passé. It marks an action that happened before another past action, and is used after « si » for an unreal past (si j\'avais su…).',
  'Futur simple':'Futur simple = future stem + -ai, -as, -a, -ons, -ez, -ont. The stem is usually the infinitive (minus the final -e of -re verbs); irregular stems: ser-, aur-, ir-, fer-, pourr-, devr-, voudr-, saur-, viendr-, tiendr-, verr-, enverr-, faudr-. After « quand / lorsque / dès que » with a future meaning, French uses the futur (not the présent as in English).',
  'Futur antérieur':'Futur antérieur = auxiliary in the FUTUR + participe passé. It marks a future action completed before another future one (quand vous aurez terminé, …).',
  'Conditionnel présent':'Conditionnel présent = FUTURE stem + imparfait endings (-ais, -ais, -ait, -ions, -iez, -aient). Used for politeness, hypotheses (si + imparfait → conditionnel), and reported future.',
  'Conditionnel passé':'Conditionnel passé = auxiliary in the CONDITIONNEL + participe passé. Used for an unreal past (si + plus-que-parfait → conditionnel passé) and for unconfirmed past facts.',
  'Subjonctif présent':'Subjonctif présent: take the « ils » form of the présent, drop -ent, add -e, -es, -e, -ent; for nous/vous use the imparfait forms (-ions, -iez). Irregular: être (sois), avoir (aie), aller (aille), faire (fasse), pouvoir (puisse), savoir (sache), vouloir (veuille), falloir (faille), valoir (vaille). Required after expressions of necessity, wish, emotion, doubt (il faut que, vouloir que, bien que, pour que, avant que, à moins que…).',
  'Subjonctif passé':'Subjonctif passé = auxiliary in the SUBJONCTIF (aie / sois…) + participe passé. Same triggers as the subjonctif, for an action completed before the main verb.',
  'Participe passé':'Participe passé: -er → -é, -ir (finir) → -i, -re (rendre) → -u; irregular ones must be learned (pris, mis, fait, dit, écrit, ouvert, mort, né, été, eu, pu, dû, su, vu, venu, reçu…). Used alone as an adjective, it agrees with its noun.',
  'Participe présent':'Participe présent: « nous » stem + -ant (invariable). With « en » it is a gérondif (en travaillant = while working).',
  'Infinitif':'Infinitif: the base form. Use it after a preposition (pour, de, à, sans, avant de…) and after a second verb with the same subject (je dois partir, il faut remplir).'
};
const SKIP = new Set("je j' tu il elle on nous vous ils elles me m' te t' se s' le la les l' lui leur y en ne n' pas jamais rien plus point guère que qu' ce c' ça cela".split(' '));
const NOT_VERB = new Set(['employé','employée','employés','employées','délégué','délégués','députés','député','résumé','retraité','retraités','salarié','salariés','invité','invités','associé','associés','chaque','quelque','presque','lorsque','puisque','maintenant','cependant','chez','assez','cours','sens','son','été','fait','faits','tant','or','fin','sort','vers','bien','partie','sortie','entrée','fois','avis','cas','vu','suite','pris','entre','part','sorte','vue','pendant','durant','suivant','concernant','moyennant','étant','courant','mise','prise','dû','plu','tu','nu','lu']);
// Words that are verbs only inside a longer verb group (e.g. « vu » alone is usually « given »): we still match them as part of compounds.
function tok(text){
  return String(text).toLowerCase().replace(/[’‘]/g,"'").replace(/\b(jusqu|lorsqu|puisqu|quoiqu|qu|[ljmntsdc])'/g,"$1' ").split(/[^\p{L}']+/u).filter(Boolean);
}
function wordsOf(form){return form.toLowerCase().replace(/^que |^qu'/,'').replace(/\b(qu|[ljmntsdc])'/g,"$1' ").split(/\s+/).filter(w=>w&&!SKIP.has(w));}
const _forms={};
function formsOf(inf){
  if(_forms[inf]) return _forms[inf];
  const c=conjugate(inf); const out=[];
  if(c){ for(const [tense,f] of c.tenses) f.forEach((x,i)=>{ if(!x)return; const wl=wordsOf(x); const ws=wl.map((w,k)=>new RegExp('^'+(k===wl.length-1&&wl.length>1&&w.replace(/\(e\)s?$/,'')===c.pp?c.pp+'(e|s|es)?':w)+'$')); if(ws.length) out.push({tense,i,ws}); }); }
  return (_forms[inf]={c,out});
}
function agreeDesc(word,pp){
  if(!pp||word===pp) return pp&&/s$/.test(pp)?'masculine (singular or plural)':'masculine singular (no agreement)';
  const tail=word.slice(pp.length);
  return ({e:'agrees: feminine singular (+e)',s:'agrees: masculine plural (+s)',es:'agrees: feminine plural (+es)'})[tail]||'';
}
function stemNote(c,tense){
  const strip=x=>x&&x.replace(/^(que |qu')/,'').replace(/^(je |j'|tu |il |nous |vous |ils )/,'').replace(/^(me |m'|te |t'|se |s'|nous |vous )/,'');
  const T=Object.fromEntries(c.tenses), inf=c.infinitive.replace(/^(se |s')/,'');
  try{
    if(tense==='Imparfait'){const n=strip(T['Présent'][3]); return n?`Here: nous ${n} → ${n.replace(/ons$/,'')}- + ending.`:'';}
    if(tense==='Futur simple'||tense==='Conditionnel présent'){const st=strip(T['Futur simple'][0]).replace(/ai$/,''); const reg=st===inf||st===inf.replace(/e$/,''); return `Here the future stem is « ${st}- »${reg?' (from the infinitive)':' (irregular stem: learn it)'}.`;}
    if(tense==='Subjonctif présent'){const ils=strip(T['Présent'][5]); const st=ils.replace(/ent$/,''); const je=strip(T['Subjonctif présent'][0]); return je===st+'e'?`Here: ils ${ils} → ${st}- + ending (regular).`:`Here the stem is irregular: que je ${je}.`;}
    if(/Passé composé|Plus-que-parfait|antérieur|Conditionnel passé|Subjonctif passé/.test(tense)) return `Here: auxiliary ${c.aux} + participe passé « ${c.pp} ».`;
  }catch(e){}
  return '';
}
// Returns [{text, inf, kind, items:[{tense, persons:[...], extra}] , row:[tense, forms] }]
function analyze(text){
  const all=tok(text), toks=[], ctx=[];
  const SUBJ=new Set("je j' tu il elle on nous vous ils elles ne n' se s' me m' te t' que qu'".split(' '));
  all.forEach((w,i)=>{ if(!SKIP.has(w)){toks.push(w);ctx.push(i>0&&SUBJ.has(all[i-1]));} });
  const refl=/(^|\s)(se|s'|me|m'|te|t')(\s|$)|nous nous|vous vous/.test(all.join(' '));
  const res=[]; let j=0, prevEtre=false, prevAux=false;
  const VERBAL=/(ez|aient|ait|erai|eras|era|erons|erez|eront|erais|erait|erions|eriez|eraient|iez)$/;
  const sure=(w,k)=>guessInfinitive(w).filter(g=>g.sure||(/er$/.test(g.inf)&&!NOT_VERB.has(w)&&(ctx[k]||(VERBAL.test(w)&&!/^(chez|assez|nez)$/.test(w))||(prevAux&&k===j&&/(é|ée|és|ées)$/.test(w))||(k>j&&/(é|ée|és|ées)$/.test(w))))).map(g=>g.inf);
  while(j<toks.length){
    const cands=new Set(); for(let k=j;k<Math.min(j+3,toks.length);k++) sure(toks[k],k).forEach(x=>{cands.add(x); if(refl&&!/^(être|avoir)$/.test(x))cands.add((/^[aeiouéèêh]/.test(x)?"s'":'se ')+x);});
    let best=0, hits=[];
    for(const inf of cands){
      const {c,out}=formsOf(inf); if(!c) continue;
      for(const f of out){ if(j+f.ws.length>toks.length) continue;
        if(f.ws.every((re,k)=>re.test(toks[j+k]))){ const L=f.ws.length; if(L>best){best=L;hits=[];} if(L===best) hits.push({inf,c,tense:f.tense,i:f.i}); } }
      if(best<=1){ const w=toks[j];
        const pp=c.pp; if(pp&&(w===pp||w===pp+'e'||w===pp+'s'||w===pp+'es')&&!(pp.endsWith('s')&&w===pp+'s')){ if(best<1){best=1;hits=[];} hits.push({inf,c,tense:'Participe passé',i:-1,extra:agreeDesc(w,pp)}); }
        if(w===c.infinitive.replace(/^(se |s')/,'')){ if(best<1){best=1;hits=[];} hits.push({inf,c,tense:'Infinitif',i:-1}); }
        if(c.ppr&&w===c.ppr){ if(best<1){best=1;hits=[];} hits.push({inf,c,tense:'Participe présent',i:-1}); } }
    }
    if(!best||(best===1&&NOT_VERB.has(toks[j]))){ j++; prevEtre=prevAux=false; continue; }
    if(refl&&hits.some(h=>/^(se |s')/.test(h.c.infinitive))) hits=hits.filter(h=>/^(se |s')/.test(h.c.infinitive)||/^(être|avoir)$/.test(h.inf)&&best===1);
    else hits=hits.filter(h=>!/^(se |s')/.test(h.c.infinitive));
    const span=toks.slice(j,j+best).join(' ');
    const by={}; for(const h of hits){ const key=h.inf; const g=by[key]=by[key]||{text:span,inf:h.c.infinitive,kind:h.c.kind,aux:h.c.aux,c:h.c,items:{}}; const it=g.items[h.tense]=g.items[h.tense]||{tense:h.tense,persons:[],extra:h.extra||''}; if(h.i>=0&&!it.persons.includes(P[h.i]))it.persons.push(P[h.i]); }
    for(const g of Object.values(by)){
      g.items=Object.values(g.items).map(it=>({...it,how:HOW[it.tense]||'',here:stemNote(g.c,it.tense)}));
      if(best>1&&g.items.some(it=>/composé|parfait|antérieur|passé/.test(it.tense))){ const last=toks[j+best-1]; let ad=agreeDesc(last,g.c.pp);
        if(/^(se |s')/.test(g.inf)) ad=(last===g.c.pp?'no agreement':ad)+' (pronominal verb: the participle agrees only if « se » is the direct object, or for verbs like s\'en aller / se souvenir)';
        else if(g.aux==='avoir') ad=last===g.c.pp?'':ad.replace('agrees:','agrees with a DIRECT OBJECT placed before the verb (que, la, les, l\'…):');
        if(ad) g.items.forEach(it=>{if(/composé|parfait|antérieur|passé/.test(it.tense)&&!it.extra)it.extra='participle '+ad;}); }
      if(prevEtre&&g.items.some(it=>it.tense==='Participe passé')) g.passive=true;
      const t=g.items.find(it=>g.c.tenses.some(([n])=>n===it.tense)); g.row=t?g.c.tenses.find(([n])=>n===t.tense):null;
      delete g.c; res.push(g);
    }
    prevEtre=Object.keys(by).includes('être'); prevAux=prevEtre||Object.keys(by).includes('avoir'); j+=best;
  }
  return res;
}

window.SLE_LOOKUP={conjugate,guessInfinitive,links,conjLink,analyze,HOW,PERSONS:P};
})();
