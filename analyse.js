// 🔍 Sentence analysis (analyse grammaticale) for the SLE study app. Written by Claude, 2026-12-08.
// Automatic and offline: closed word lists + the dictionary's part of speech (dict_fr_en.js) + the verb analysis in lookup.js.
// It is approximate, especially for the functions (sujet, compléments). Word classes are usually right.
// window.SLE_ANALYSE = {analyse(text) → {tokens, clauses}, html(text) → HTML string}
(function(){
'use strict';
const LK=window.SLE_LOOKUP||null, DICT=window.SLE_DICT||{};
const low=s=>s.toLowerCase().replace(/[’‘]/g,"'");
const set=s=>new Set(s.split('|'));
// ---------- closed classes ----------
const DET_ART=set("un|une|des|du|au|aux");
const PRENOM=/^(bon|bonne|bons|bonnes|meilleur|meilleure|meilleurs|meilleures|mauvais|mauvaise|mauvaises|grand|grande|grands|grandes|petit|petite|petits|petites|nouveau|nouvel|nouvelle|nouveaux|nouvelles|vieux|vieil|vieille|vieilles|jeune|jeunes|beau|bel|belle|beaux|belles|joli|jolie|jolis|jolies|long|longue|longs|longues|court|courte|courts|courtes|gros|grosse|grosses|premier|première|premiers|premières|dernier|dernière|derniers|dernières|autre|autres|seul|seule|seuls|seules|prochain|prochaine|prochains|prochaines|ancien|ancienne|anciens|anciennes|excellent|excellente|excellents|excellentes|haut|haute|hauts|hautes|vrai|vraie|vrais|vraies|principal|principale|principaux|principales|même|mêmes|simple|simples|véritable|véritables)$/;
const AUXF=/^(ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|aurai|auras|aura|aurons|aurez|auront|aurais|aurait|aurions|auriez|auraient|aie|aies|ait|ayons|ayez|aient|suis|es|est|sommes|êtes|sont|étais|était|étions|étiez|étaient|serai|seras|sera|serons|serez|seront|serais|serait|serions|seriez|seraient|sois|soit|soyons|soyez|soient)$/;
const IMPER=/^(veuillez|soyez|sois|soyons|ayez|aie|ayons|sachez|sache|sachons)$/;
const ADJ_SUF=/(able|ables|ible|ibles|if|ive|ifs|ives|eux|euse|euses|el|elle|els|elles|al|ale|aux|ales|ique|iques|aire|aires|ant|ante|ants|antes|ent|ente|ents|entes|é|ée|és|ées)$/;
const DET_POSS=set("mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leurs");
const DET_DEM=set("ce|cet|cette|ces");
const DET_IND=set("chaque|plusieurs|quelques|quelque|certains|certaines|aucun|aucune|nul|nulle|divers|diverses|différents|différentes|tel|telle|tels|telles|quel|quelle|quels|quelles|maints");
const NUMW=set("deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante|cent|cents|mille|premier|première");
const PRON_SUJ=set("je|j'|tu|il|elle|on|ils|elles");
const PRON_NV=set("nous|vous");
const PRON_OBJ=set("me|m'|te|t'|se|s'");
const PRON_REL=set("dont|lequel|laquelle|lesquels|lesquelles|auquel|auxquels|auxquelles|duquel|desquels|desquelles");
const PRON_TON=set("moi|toi|eux|soi");
const PRON_DEM=set("celui|celle|ceux|celles|ceci|cela|ça|c'|celui-ci|celle-ci|ceux-ci|celles-ci|celui-là|celle-là|ceux-là|celles-là");
const PRON_POSS=/^(mien|mienne|miens|miennes|tien|tienne|tiens|tiennes|sien|sienne|siens|siennes|nôtre|nôtres|vôtre|vôtres)$/;
const PRON_IND=set("personne|rien|quelqu'un|quelque chose|chacun|chacune|quiconque|autrui|plusieurs|certains|certaines|aucun|aucune|tout|tous|toutes|l'un|l'une|les uns|les autres");
const PREP=set("à|de|d'|en|dans|sur|sous|par|pour|sans|avec|chez|entre|vers|pendant|depuis|avant|après|contre|selon|malgré|parmi|jusqu'à|jusqu'au|jusqu'aux|auprès|dès|durant|envers|hors|outre|sauf|suivant|via|concernant|moyennant|lors|devant|derrière|près|loin|hormis|quant|à cause de|grâce à|au sein de|en raison de|à partir de|auprès de|afin de|avant de|au lieu de|à côté de|au cours de|au-delà de|à l'égard de|en vue de|à la suite de|lors de|près de|loin de|quant à|face à|en matière de|au moyen de|à l'aide de|en fonction de|au sujet de|en dépit de|d'ici|à travers|au-dessus de|au-dessous de|à l'intérieur de|à l'extérieur de|en dehors de|conformément à|par rapport à|à l'issue de|de la part de|à titre de|en cas de|en tant que");
const CONJ_COORD=set("et|ou|mais|donc|or|ni|car");
const CONJ_SUB=set("que|qu'|quand|lorsque|lorsqu'|si|s'|comme|puisque|puisqu'|quoique|quoiqu'|parce que|parce qu'|bien que|bien qu'|afin que|afin qu'|pour que|pour qu'|avant que|avant qu'|alors que|alors qu'|tandis que|tandis qu'|dès que|dès qu'|pendant que|même si|à condition que|à condition qu'|à moins que|à moins qu'|de sorte que|de façon que|de manière que|jusqu'à ce que|jusqu'à ce qu'|étant donné que|étant donné qu'|vu que|ainsi que|sans que|sans qu'|depuis que|aussitôt que|une fois que|pourvu que|pourvu qu'|de peur que|de crainte que|après que|après qu'|au fur et à mesure que|si bien que|tant que|à mesure que|bien que|selon que|au cas où|d'autant plus que|en attendant que|du moment que");
const NEG=set("ne|n'|pas|jamais|guère|point|plus|nullement|aucunement");
const ADV_LOC=set("très|trop|assez|peu|beaucoup|bien|mal|mieux|souvent|toujours|parfois|déjà|encore|aussi|ici|là|là-bas|ailleurs|alors|ensuite|puis|enfin|aujourd'hui|hier|demain|maintenant|bientôt|tard|tôt|vite|ainsi|cependant|toutefois|pourtant|néanmoins|surtout|environ|presque|plutôt|tant|autant|moins|non|oui|ensemble|longtemps|davantage|désormais|dorénavant|auparavant|aussitôt|soudain|tout|même|seulement|vraiment|probablement|certainement|notamment|actuellement|également|peut-être|tout à fait|par contre|en effet|de plus|sans doute|tout de suite|d'abord|tout d'abord|à nouveau|de nouveau|en outre|par conséquent|par ailleurs|en revanche|au contraire|d'ailleurs|en fait|du moins|au moins|en général|en particulier|à peine|de temps en temps|tout à coup|bien sûr|c'est-à-dire|d'habitude|au plus tard|dès lors|là-dessus|en ce moment|à temps|à l'heure|en avance|en retard|de plus en plus|de moins en moins|dès que possible|le plus tôt possible|au plus vite|ci-joint|ci-dessous|ci-dessus|si|combien|comment|pourquoi|quand|où|parfois|ne|pas");
const ETRE_LIKE=set("être|devenir|sembler|paraître|rester|demeurer|avoir l'air");
const MULTI=[...[...PREP,...CONJ_SUB,...ADV_LOC,...PRON_IND].filter(x=>x.includes(' ')),"est-ce que","est-ce qu'","qu'est-ce que","qu'est-ce qui","il y a","il faut","il s'agit"].sort((a,b)=>b.split(' ').length-a.split(' ').length);
const LABEL={NOM:'nom',DET:'déterminant',PRON:'pronom',VERB:'verbe',ADJ:'adjectif',ADV:'adverbe',PREP:'préposition',CONJ:'conjonction',PUNCT:'',NUM:'déterminant numéral'};
const EN={NOM:'noun',DET:'determiner',PRON:'pronoun',VERB:'verb',ADJ:'adjective',ADV:'adverb',PREP:'preposition',CONJ:'conjunction',NUM:'number'};

// ---------- dictionary part of speech ----------
function dpos(w){
  const tries=[w]; if(/s$|x$/.test(w)) tries.push(w.slice(0,-1)); if(/aux$/.test(w)) tries.push(w.replace(/aux$/,'al')); if(/e$/.test(w)) tries.push(w.slice(0,-1)); if(/es$/.test(w)) tries.push(w.slice(0,-2)); if(/(ive|ives)$/.test(w)) tries.push(w.replace(/ives?$/,'if')); if(/(euse|euses)$/.test(w)) tries.push(w.replace(/euses?$/,'eux')); if(/(elle|elles)$/.test(w)) tries.push(w.replace(/elles?$/,'el'));
  for(const t of tries){ const d=DICT[t]; if(d&&d.e&&d.e.length) return new Set(d.e.map(e=>String(e[0]).replace(/\.$/,''))); }
  return new Set();
}
const verbSure=w=>{ if(!LK) return []; try{ return LK.guessInfinitive(w).filter(x=>x.sure).map(x=>x.inf); }catch(e){ return []; } };

// ---------- tokenizer ----------
function tokenize(text){
  const raw=String(text).replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
  const re=/(\d+(?:[ ,.]\d+)*\s?%?|[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*'?|[^\s\p{L}\p{M}\d]+)/gu; const out=[]; let m;
  while((m=re.exec(raw))){ let t=m[0];
    // elision: split "l'employé" → "l'" + "employé"
    const el=t.match(/^((?:jusqu|lorsqu|puisqu|quoiqu|presqu|qu|[ljmntsdc])['’])([\p{L}].*)$/iu);
    if(el){ out.push(el[1].replace('’',"'")); t=el[2]; }
    // imperative / inversion hyphens: envoyez-le-moi, a-t-il
    if(/^(est-ce|qu'est-ce)$/i.test(t)){ out.push(t); continue; }
    const hy=t.split('-'); if(hy.length>1&&hy.slice(1).every(p=>/^(le|la|les|lui|leur|moi|toi|nous|vous|y|en|il|elle|on|ils|elles|t|ce|je|tu)$/i.test(p))){ out.push(hy[0]); hy.slice(1).forEach(p=>{ if(p.toLowerCase()!=='t') out.push('\u2060'+p); }); continue; }
    out.push(t);
  }
  // merge multi-word expressions
  const toks=[]; for(let i=0;i<out.length;){ let hit=null;
    for(const mw of MULTI){ const parts=mw.replace(/'/g,"' ").replace(/' /g,"' ").split(' ').filter(Boolean); const n=parts.length; if(n<2) continue;
      const seg=out.slice(i,i+n).map(low); if(seg.length===n&&seg.join(' ').replace(/' /g,"'")===mw.replace(/' /g,"'")){ hit={n}; break; }
      // tokens with elision split: "parce" "qu'" style
      if(seg.length===n&&seg.join(' ')===parts.join(' ')){ hit={n}; break; } }
    if(hit){ toks.push({w:out.slice(i,i+hit.n).join(' ').replace(/' /g,"'"),multi:true}); i+=hit.n; } else { toks.push({w:out[i]}); i++; } }
  return toks.map(t=>{ const hy=t.w.startsWith('\u2060'); const w=t.w.replace(/\u2060/g,''); return {...t,w,hy,l:low(w)}; });
}

// ---------- tagging ----------
function analyse(text){
  const T=tokenize(text); if(!T.length) return {tokens:[],clauses:[]};
  // verb groups from lookup.js
  const verbAt=new Map(); // index → {inf, tense, persons, groupId, part}
  if(LK&&LK.analyze){ let groups=[]; try{ groups=LK.analyze(text)||[]; }catch(e){}
    let from=0; groups.forEach((g,gi)=>{ const ws=low(g.text).replace(/\b(qu|[ljmntsdc])'/g,"$1' ").split(/\s+/).filter(Boolean);
      for(let i=from;i<T.length;i++){ if(T[i].l===ws[0]||T[i].l.replace(/^.*'/,'')===ws[0]){ let j=i,k=0,idx=[]; while(j<T.length&&k<ws.length){ if(T[j].l===ws[k]){ idx.push(j); k++; } else if(!(NEG.has(T[j].l)||PRON_OBJ.has(T[j].l)||ADV_LOC.has(T[j].l)||/^(le|la|les|l'|lui|leur|y|en|nous|vous)$/.test(T[j].l))) break; j++; }
        if(k===ws.length&&(verbSure(ws[ws.length-1]).length||(ws.length>1&&AUXF.test(ws[0])))&&!(ws.length===1&&i>0&&/^(le|la|les|l'|un|une|des|du|ce|cet|cette|ces|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs|chaque|plusieurs|quelques)$/.test(T[i-1].l)&&dpos(ws[0]).has('n'))){ const it=(g.items&&g.items[0])||{}; idx.forEach((x,n)=>verbAt.set(x,{inf:g.inf,tense:it.tense||'',persons:it.persons||[],group:gi,first:n===0,last:n===idx.length-1,n:idx.length})); from=j; break; } } } }); }
  const tag=(t,pos,sub,extra)=>{ t.pos=pos; t.sub=sub||''; if(extra) Object.assign(t,extra); };
  // pass 1: closed classes and obvious words
  T.forEach((t,i)=>{ const w=t.l;
    if(/^[^\p{L}\d]+$/u.test(t.w)) return tag(t,'PUNCT');
    if(/^\d/.test(t.w)) return tag(t,'NUM','nombre');
    if(t.hy&&/^(le|la|les|lui|leur|moi|toi|nous|vous|y|en)$/.test(w)) return tag(t,'PRON','personnel complément (impératif)');
    if(verbAt.has(i)) return tag(t,'VERB','',{v:verbAt.get(i)});
    if(AUXF.test(w)&&!(w==='est'&&i>0&&T[i-1].l==='l\'')) return tag(t,'VERB','',{v:{inf:/^(ai|as|a|avons|avez|ont|av|aur|aie|ait|ay)/.test(w)?'avoir':'être',tense:'',first:true,last:true,n:1,group:-400-i}});
    if(IMPER.test(w)) return tag(t,'VERB','impératif',{v:{inf:/^(veuillez)$/.test(w)?'vouloir':/^so/.test(w)?'être':/^a/.test(w)?'avoir':'savoir',tense:'Impératif',first:true,last:true,n:1,group:-300-i}});
    if(i===0&&/(ez|ons)$/.test(w)&&verbSure(w).length&&!dpos(w).has('n')&&!(T[1]&&T[1].hy&&/^(vous|nous)$/.test(T[1].l)&&/\?/.test(text))) return tag(t,'VERB','impératif',{v:{inf:verbSure(w)[0],tense:'Impératif',first:true,last:true,n:1,group:-300-i}});
    if(t.multi&&PREP.has(w)) return tag(t,'PREP','locution prépositive');
    if(t.multi&&CONJ_SUB.has(w)) return tag(t,'CONJ','de subordination');
    if(t.multi&&ADV_LOC.has(w)) return tag(t,'ADV','locution adverbiale');
    if(t.multi&&PRON_IND.has(w)) return tag(t,'PRON','indéfini');
    if(w==="est-ce que"||w==="est-ce qu'") return tag(t,'ADV','interrogation');
    if(w==="qu'est-ce que"||w==="qu'est-ce qui") return tag(t,'PRON','interrogatif');
    if(w==="il y a"||w==="il faut"||w==="il s'agit") return tag(t,'VERB','tournure impersonnelle',{v:{inf:w==='il y a'?'avoir':w==='il faut'?'falloir':"s'agir",tense:'Présent',first:true,last:true,n:1,group:-1-i}});
    if(DET_ART.has(w)) return tag(t,'DET',/^(du|au|aux)$/.test(w)?'article contracté ('+(w==='du'?'de + le':w==='au'?'à + le':'à + les')+')':w==='des'?'article indéfini (pluriel) ou de + les':/^(un|une)$/.test(w)?'article indéfini':'article défini');
    if(DET_POSS.has(w)) return tag(t,'DET','possessif');
    if(DET_DEM.has(w)) return tag(t,'DET','démonstratif');
    if(DET_IND.has(w)) return tag(t,'DET','indéfini');
    if(NUMW.has(w)) return tag(t,'NUM','numéral');
    if(PRON_SUJ.has(w)) return tag(t,'PRON','personnel sujet');
    if(PRON_OBJ.has(w)) return tag(t,'PRON','personnel complément / réfléchi');
    if(PRON_NV.has(w)) return tag(t,'PRON','personnel');
    if(PRON_REL.has(w)) return tag(t,'PRON','relatif');
    if(PRON_TON.has(w)) return tag(t,'PRON','tonique');
    if(PRON_DEM.has(w)) return tag(t,'PRON','démonstratif');
    if(PRON_POSS.test(w)) return tag(t,'PRON','possessif');
    if(/^(personne|rien|quelqu'un|chacun|chacune)$/.test(w)) return tag(t,'PRON','indéfini');
    if(/^(lui|leur|y|en|le|la|les|l'|que|qu'|qui|où|ce|tout|tous|toute|toutes|si|s'|plus|lui-même|elle-même|eux-mêmes)$/.test(w)) return tag(t,'?');
    if(CONJ_COORD.has(w)) return tag(t,'CONJ','de coordination');
    if(CONJ_SUB.has(w)) return tag(t,'CONJ','de subordination');
    if(PREP.has(w)) return tag(t,'PREP','');
    if(NEG.has(w)) return tag(t,'ADV','négation');
    if(ADV_LOC.has(w)) return tag(t,'ADV','');
    const P=dpos(w), vs=verbSure(w);
    t.cand={n:P.has('n')||P.has('name')||P.has('prop'),adj:P.has('adj'),adv:P.has('adv')||/ment$/.test(w)&&w.length>5,v:P.has('v')||vs.length>0,vs};
    if(t.cand.adv&&!t.cand.n&&!t.cand.adj) return tag(t,'ADV','');
    tag(t,'?open');
  });
  const prevSig=i=>{ for(let j=i-1;j>=0;j--) if(T[j].pos!=='PUNCT'||/[,;:]/.test(T[j].w)) return T[j]; return null; };
  const nextSig=i=>{ for(let j=i+1;j<T.length;j++) if(T[j].pos!=='PUNCT') return T[j]; return null; };
  const isVerbish=t=>t&&(t.pos==='VERB'||(t.pos==='?open'&&t.cand.v&&!t.cand.n&&!t.cand.adj));
  const isNounish=t=>t&&(t.pos==='NOM'||t.pos==='ADJ'||t.pos==='NUM'||(t.pos==='?open'&&(t.cand.n||t.cand.adj||!t.cand.v)));
  // pass 2: open-class words, using the left context
  T.forEach((t,i)=>{ if(t.pos!=='?open') return; const c=t.cand, p=prevSig(i), cap=/^\p{Lu}/u.test(t.w)&&i>0&&p&&p.pos!=='PUNCT';
    if(cap&&!c.v) return tag(t,'NOM','nom propre');
    const afterDet=p&&(p.pos==='DET'||p.pos==='NUM'||(p.pos==='ADJ'&&p.before));
    const nx=nextSig(i), nxNoun=nx&&nx.pos==='?open'&&(nx.cand.n||!nx.cand.v);
    if(PRENOM.test(t.l)&&nxNoun) return tag(t,'ADJ','',{before:true});
    if(afterDet){ if(c.adj&&nxNoun&&!/^\p{Lu}/u.test(nx.w)) return tag(t,'ADJ','',{before:true}); if(c.n||!c.adj) return tag(t,'NOM',''); return tag(t,'ADJ','',{before:true}); }
    const pv=p&&p.pos==='ADV'?prevSig(T.indexOf(p)):p; if(pv&&pv.pos==='VERB'&&pv.v&&ETRE_LIKE.has(pv.v.inf)&&(c.adj||!c.n||ADJ_SUF.test(t.l))) return tag(t,'ADJ',/(é|ée|és|ées)$/.test(t.l)&&c.v?'participe passé employé comme adjectif':'');
    if(p&&p.pos==='NOM'&&c.adj) return tag(t,'ADJ','');
    if(p&&p.pos==='NOM'&&c.v&&/(é|ée|és|ées|i|ie|is|ies|u|ue|us|ues|t|te|ts|tes)$/.test(t.l)&&c.vs.length) return tag(t,'ADJ','participe passé employé comme adjectif',{inf:c.vs[0]});
    if(p&&p.pos==='PREP'&&c.v&&/(er|ir|re|oir)$/.test(t.l)) return tag(t,'VERB','infinitif',{v:{inf:t.l,tense:'Infinitif',first:true,last:true,n:1,group:-100-i}});
    if(c.n) return tag(t,'NOM','');
    if(c.adj||(!c.v&&ADJ_SUF.test(t.l)&&p&&p.pos==='NOM')) return tag(t,'ADJ','');
    if(c.v&&/(er|ir|re|oir)$/.test(t.l)) return tag(t,'VERB','infinitif',{v:{inf:t.l,tense:'Infinitif',first:true,last:true,n:1,group:-100-i}});
    if(c.v) return tag(t,'VERB','',{v:{inf:c.vs[0]||'',tense:'',first:true,last:true,n:1,group:-200-i}});
    return tag(t,'NOM','');
  });
  // pass 3: ambiguous closed words, using both sides
  for(let i=T.length-1;i>=0;i--){ const t=T[i]; if(t.pos!=='?') continue; (()=>{ const w=t.l, p=prevSig(i), n=nextSig(i);
    const nextIsVerb=isVerbish(n)||(n&&n.pos==='PRON'&&/compl|personnel/.test(n.sub))||(n&&/^(y|en|lui|leur|le|la|les|l')$/.test(n.l)&&isVerbish(nextSig(T.indexOf(n))));
    if(/^(le|la|les|l')$/.test(w)) return nextIsVerb&&!isNounish(n)?tag(t,'PRON','personnel COD'):tag(t,'DET','article défini');
    if(w==='leur') return nextIsVerb&&!isNounish(n)?tag(t,'PRON','personnel COI (= à eux / à elles)'):tag(t,'DET','possessif');
    if(w==='lui') return p&&p.pos==='PREP'?tag(t,'PRON','tonique'):nextIsVerb?tag(t,'PRON','personnel COI (= à lui / à elle)'):tag(t,'PRON','tonique');
    if(w==='y') return tag(t,'PRON','adverbial « y » (= à + chose, ou un lieu)');
    if(w==='en') return n&&n.pos==='VERB'&&/ant$/.test(n.l)?tag(t,'PREP','gérondif (en + -ant)'):nextIsVerb?tag(t,'PRON','adverbial « en » (= de + chose, quantité)'):tag(t,'PREP','');
    if(w==='que'||w==="qu'"){ if(p&&(p.l==='ce'||p.pos==='NOM'||(p.pos==='PRON'&&/démonstratif|indéfini/.test(p.sub)))) return tag(t,'PRON','relatif (COD)');
      if(p&&/^(plus|moins|aussi|autant|même|autre|autres|tel|telle|mieux|meilleur|meilleure|pire)$/.test(p.l)) return tag(t,'CONJ','de comparaison');
      if(p&&/^(ne|n')$/.test((T[i-2]||{}).l||'')||p&&p.pos==='VERB'&&T.slice(0,i).some(x=>/^(ne|n')$/.test(x.l))&&!T.slice(0,i).some(x=>/^(pas|jamais|plus|rien)$/.test(x.l))) return tag(t,'ADV','restriction (ne… que = only)');
      return tag(t,'CONJ','de subordination'); }
    if(w==='qui') return i===0||(p&&p.pos==='PUNCT'&&!/,/.test(p.w))?tag(t,'PRON','interrogatif'):tag(t,'PRON','relatif (sujet)');
    if(w==='où') return i===0?tag(t,'ADV','interrogatif'):tag(t,'PRON','relatif (lieu / temps)');
    if(w==='ce') return n&&(n.pos==='NOM'||n.pos==='ADJ')?tag(t,'DET','démonstratif'):tag(t,'PRON','démonstratif');
    if(/^(tout|tous|toute|toutes)$/.test(w)) return n&&(n.pos==='DET')?tag(t,'DET','indéfini (tout + déterminant)'):n&&n.pos==='ADJ'?tag(t,'ADV','« tout » = tout à fait'):tag(t,'PRON','indéfini');
    if(w==='si'||w==="s'") return n&&(n.pos==='ADJ'||n.pos==='ADV')?tag(t,'ADV','intensité (= tellement)'):(w==="s'"&&n&&/^(il|ils)$/.test(n.l)?tag(t,'CONJ','de subordination (si → s\' devant il)'):w==="s'"?tag(t,'PRON','personnel réfléchi'):tag(t,'CONJ','de subordination (condition)'));
    if(w==='plus') return T.slice(Math.max(0,i-4),i).some(x=>/^(ne|n')$/.test(x.l))?tag(t,'ADV','négation (ne… plus)'):tag(t,'ADV','comparaison / quantité');
    tag(t,'PRON','');
  })(); }
  if(T[0]&&T[0].pos==='VERB'&&!T[0].sub&&/(ez|ons|e|s)$/.test(T[0].l)&&!/\?/.test(text)&&!(T[1]&&PRON_SUJ.has(T[1].l))){ T[0].sub='impératif'; if(T[0].v) T[0].v={...T[0].v,tense:'Impératif'}; }
  // inversion (Avez-vous… ?): a hyphenated subject pronoun after a verb in a question is the subject; after an imperative it's a complement
  T.forEach((t,i)=>{ if(!(t.hy&&t.pos==='PRON'&&i>0&&T[i-1].pos==='VERB')) return; if(/impératif/.test(T[i-1].sub)) t.sub='personnel complément (impératif)'; else if(/^(je|tu|il|elle|on|nous|vous|ils|elles|ce)$/.test(t.l)&&/\?/.test(text)) t.sub='personnel sujet (inversion)'; });
  // nous / vous: subject or object?
  T.forEach((t,i)=>{ if(t.pos==='PRON'&&t.sub==='personnel'&&!t.hy){ const p=prevSig(i), n=nextSig(i);
    if(p&&p.pos==='PREP') t.sub='tonique';
    else if(p&&(p.pos==='PRON'&&/sujet/.test(p.sub)||p.pos==='NOM'||p.sub==='personnel sujet'||/^(nous|vous)$/.test(p.l)&&p.sub.startsWith('personnel sujet'))&&isVerbish(n)) t.sub='personnel complément / réfléchi';
    else if(isVerbish(n)||n&&n.pos==='PRON'||n&&NEG.has(n.l)) t.sub='personnel sujet';
    else t.sub='tonique'; } });
  // link avoir/être + past participle when other words sit in between (je ne l'ai pas encore dit)
  const ppSet=inf=>{ const c=LK&&LK.conjugate(inf); if(!c||!c.pp) return new Set(); const b=c.pp; return new Set([b,b+'e',b+'s',b+'es',b.replace(/s$/,'')+'se',b.replace(/s$/,'')+'ses']); };
  T.forEach((t,i)=>{ if(t.pos!=='VERB'||!t.v||!/^(avoir|être)$/.test(t.v.inf)||(t.v.n>1)) return;
    for(let j=i+1;j<Math.min(T.length,i+5);j++){ const u=T[j]; if(u.pos==='ADV'||(u.pos==='PRON'&&/sujet/.test(u.sub)&&j===i+1)) continue;
      if(u.pos!=='VERB'&&/^(NOM|ADJ)$/.test(u.pos)&&/(é|ée|és|ées)$/.test(u.l)){ const g=LK&&LK.guessInfinitive(u.l)[0]; if(g){ u.pos='VERB'; u.v={inf:g.inf,tense:''}; } }
      if(u.pos==='VERB'&&u.v&&(ppSet(u.v.inf).has(u.l)||/(é|ée|és|ées)$/.test(u.l))){ const g={inf:u.v.inf,tense:t.v.tense?(t.v.tense==='Présent'?'Passé composé':t.v.tense==='Imparfait'?'Plus-que-parfait':t.v.tense==='Futur simple'?'Futur antérieur':t.v.tense==='Conditionnel présent'?'Conditionnel passé':t.v.tense==='Subjonctif présent'?'Subjonctif passé':t.v.tense):'',persons:t.v.persons}; t.v={...g,first:true,last:false,n:2,group:t.v.group}; t.sub='auxiliaire'; u.v={...g,first:false,last:true,n:2,group:t.v.group}; u.sub='participe passé'; }
      break; } });
  // a lone past participle right after a noun or adjective (la neige tombée cette semaine) works as an adjective
  T.forEach((t,i)=>{ if(t.pos!=='VERB'||!t.v||t.v.n>1||i===0) return; const p=T[i-1]; if(!(p.pos==='NOM'||p.pos==='ADJ')) return;
    const c=LK&&LK.conjugate(t.v.inf); const pp=c&&c.pp; if(pp&&(t.l===pp||t.l===pp+'e'||t.l===pp+'s'||t.l===pp+'es'||/(ée|ées|és)$/.test(t.l))) { t.pos='ADJ'; t.sub='participe passé employé comme adjectif'; t.inf=t.v.inf; delete t.v; } });
  // verb sub-types
  T.forEach(t=>{ if(t.pos!=='VERB'||!t.v) return; const v=t.v;
    if(!t.sub){ if(v.n>1&&!v.last) t.sub=AUXF.test(t.l)?'auxiliaire':'verbe conjugué';
      else if(v.n>1&&v.last) t.sub=/ant$/.test(t.l)?'participe présent':'participe passé';
      else if(/Infinitif/.test(v.tense)) t.sub='infinitif';
      else if(/Participe présent/.test(v.tense)||/ant$/.test(t.l)&&!/(ent|ont)$/.test(t.l)&&v.tense==='') t.sub='participe présent';
      else if(/Participe passé/.test(v.tense)) t.sub='participe passé';
      else t.sub='verbe conjugué'; } });
  // ---------- clauses ----------
  const clauses=[]; let cur={type:'principale',toks:[],hasVerb:false}; const stack=[];
  const isConj=t=>t.pos==='VERB'&&/conjugué|auxiliaire|impersonnelle/.test(t.sub)&&(!t.v||t.v.first!==false);
  const laterVerb=i=>{ for(let j=i+1;j<T.length;j++){ if(T[j].pos==='CONJ'||(T[j].pos==='PRON'&&/relatif/.test(T[j].sub))||/[;:.!?]/.test(T[j].w)) return false; if(isConj(T[j])) return true; } return false; };
  const push=()=>{ if(cur.toks.length) clauses.push(cur); };
  const open=(type,extra)=>{ push(); cur={type,toks:[],hasVerb:false,...(extra||{})}; };
  T.forEach((t,i)=>{
    const rel=t.pos==='PRON'&&/relatif/.test(t.sub), sub=t.pos==='CONJ'&&/subordination|comparaison/.test(t.sub), coord=t.pos==='CONJ'&&/coordination/.test(t.sub);
    // end of a relative clause: a second conjugated verb, with no new subject after the relative's verb → back to the parent clause
    if(isConj(t)&&cur.type==='subordonnée relative'&&cur.hasVerb&&!cur.subjAfter&&stack.length){ const par=stack.pop(); open(par.type,{cont:true,parentIdx:par.idx}); }
    // a new subject pronoun after a finished clause (after a comma or an adverb) starts a new clause
    else if(t.pos==='PRON'&&/personnel sujet|démonstratif/.test(t.sub)&&cur.hasVerb&&laterVerb(i-1)&&cur.type!=='subordonnée relative'){ open(/^subordonnée/.test(cur.type)?'principale':'proposition juxtaposée'); }
    else if(cur.type==='subordonnée relative'&&cur.hasVerb&&t.pos==='PRON'&&/sujet/.test(t.sub)) cur.subjAfter=true;
    if(rel||sub||(coord&&cur.hasVerb&&laterVerb(i))||(/[;:]/.test(t.w))){
      let carry=null; if(rel&&cur.toks.length&&cur.toks[cur.toks.length-1].pos==='PREP'&&/^(lequel|laquelle|lesquels|lesquelles|qui)$/.test(t.l)) carry=cur.toks.pop();
      if(rel) stack.push({type:cur.type,idx:clauses.length});
      open(rel?'subordonnée relative':sub?(/comparaison/.test(t.sub)?'subordonnée comparative':/^(si|s')$/.test(t.l)?'subordonnée conjonctive (condition)':'subordonnée conjonctive'):coord?'proposition coordonnée':'proposition');
      if(carry) cur.toks.push(carry);
      if(/[;:]/.test(t.w)){ clauses.push({type:'',toks:[t],punct:true}); return; } }
    cur.toks.push(t);
    if(isConj(t)) cur.hasVerb=true;
  });
  push();
  // ---------- functions inside each clause ----------
  const NP=/^(NOM|DET|ADJ|NUM|PRON)$/;
  for(const cl of clauses){ if(cl.punct) continue; const ts=cl.toks;
    ts.forEach(t=>{ if(t.pos==='VERB') t.role='verbe'; });
    const vi=ts.findIndex(isConj);
    // subject
    const inv=ts.find(t=>t.pos==='PRON'&&/inversion/.test(t.sub));
    if(inv) inv.role='sujet';
    else if(ts[0]&&ts[0].pos==='PRON'&&/relatif \(sujet\)/.test(ts[0].sub)) ts[0].role='sujet';
    else if(vi>=0){ let j=vi-1; while(j>=0&&(NEG.has(ts[j].l)||(ts[j].pos==='PRON'&&/compl|COD|COI|adverbial|réfléchi/.test(ts[j].sub)))) j--;
      const end=j; let start=j;
      while(start>=0&&(NP.test(ts[start].pos)||(ts[start].pos==='CONJ'&&/^(et|ou|ni)$/.test(ts[start].l)&&start>0&&NP.test(ts[start-1].pos)))&&!(ts[start].pos==='PRON'&&/relatif|COD|COI|adverbial/.test(ts[start].sub))){ start--;
        if(start>=1&&ts[start].pos==='PREP'&&/^(de|d'|du|des)$/.test(ts[start].l)&&/^(NOM|DET|ADJ)$/.test(ts[start-1].pos)) start--; }
      let afterPrep=false; for(let k=start+1;k<=end;k++){ if(ts[k].pos==='CONJ'){ afterPrep=false; continue; } if(ts[k].pos==='PREP') afterPrep=true; if(afterPrep&&ts[k].pos!=='PREP') ts[k].cdn=true; } for(let k=start+1;k<=end;k++) if(ts[k].pos!=='PUNCT'&&ts[k].pos!=='CONJ'&&ts[k].pos!=='ADV'){ ts[k].role='sujet'; if(ts[k].pos==='PREP'||(k>start+1&&ts[k-1].pos==='PREP')) ts[k].cdn=true; } }
    if(ts[0]&&ts[0].pos==='PREP'){ for(let k=0;k<ts.length&&ts[k].w!==','&&!(ts[k].role);k++){ if(ts[k].pos==='VERB') break; if(/^(PREP|NOM|DET|ADJ|NUM|PRON)$/.test(ts[k].pos)){ ts[k].role='complément'; ts[k].cm='circ'; } } }
    // object pronouns and relative pronouns
    ts.forEach(t=>{ if(t.pos==='PRON'&&/COD|COI|adverbial|personnel complément/.test(t.sub)) t.role='complément'; if(t.pos==='PRON'&&/relatif \(COD\)|^relatif$|lieu/.test(t.sub)) t.role='complément'; });
    // complements after any verb (conjugated, infinitive, participle)
    let mode=null, copule=false, seen=false;
    ts.forEach((t,k)=>{
      if(t.pos==='VERB'){ seen=true; mode=null; copule=!!(t.v&&ETRE_LIKE.has(t.v.inf)&&!(ts[k+1]&&ts[k+1].pos==='VERB')); return; }
      if(!seen||t.role) { if(t.pos==='PUNCT') mode=null; return; }
      if(t.pos==='PUNCT'){ mode=null; seen=/,/.test(t.w)?false:seen; return; }
      if(t.pos==='CONJ'){ return; }
      if(t.pos==='PREP'){ const prev=ts[k-1]; mode=prev&&(prev.pos==='NOM')&&/^(de|d'|du|des)$/.test(t.l)?'cdn':'prép'; t.role='complément'; t.cm=mode; return; }
      if(t.pos==='DET'&&/contracté/.test(t.sub)&&ts[k-1]&&ts[k-1].pos==='NOM'){ mode=/^du|des$/.test(t.l)?'cdn':'prép'; }
      if(t.pos==='ADV') return;
      if(NP.test(t.pos)){ if(!mode) mode=copule?'attr':'cod'; t.role=mode==='attr'?'attribut':'complément'; t.cm=mode; }
    });
  }
  // the noun phrase before a relative clause is the subject of the verb that comes back after it
  clauses.forEach(cl=>{ if(!cl.cont) return; const par=clauses[cl.parentIdx]; if(!par||par.hasVerb) return; par.toks.forEach(t=>{ if(/^(NOM|DET|ADJ|NUM)$/.test(t.pos)&&t.role!=='verbe') t.role='sujet'; });
    // and what follows the verb in the continuation is an attribute after être-like verbs
  });
  // noyau du sujet: in each clause, the first noun / pronoun of the subject group that isn't a noun complement; pair it with the conjugated verb
  for(const cl of clauses){ if(cl.punct) continue; const ts=cl.toks; const subj=ts.filter(t=>t.role==='sujet');
    let vb=ts.find(t=>t.pos==='VERB'&&/conjugué|auxiliaire|impersonnelle|impératif/.test(t.sub)&&t.v&&t.v.first!==false);
    const heads=[]; let part=true; for(const t of ts){ if(t.role==='sujet'){ if(part&&(t.pos==='NOM'||t.pos==='PRON')&&!t.cdn){ heads.push(t); part=false; } } else if(t.pos==='CONJ'&&/^(et|ou|ni)$/.test(t.l)&&heads.length) part=true; else if(t.role&&t.role!=='sujet'&&heads.length) part=false; }
    const head=heads[0];
    if(head){ const i0=ts.indexOf(subj[0]), i1=ts.lastIndexOf(subj[subj.length-1]), grp=ts.slice(i0,i1+1).filter(t=>t.pos!=='PUNCT').map(t=>t.w).join(' ').replace(/' /g,"'"), plur=heads.length>1||(vb&&/(nt|^sont|^ont|^font|^vont)$/.test(vb.l)), vg=vb?ts.filter(t=>t.role==='verbe'&&t.v&&vb.v&&t.v.group===vb.v.group).map(t=>t.w).join(' '):'';
      const frame=head.pos==='NOM'&&vb?`${plur?'Ce sont':(/^[aeiouéèêâîôûh]/i.test(grp)?"C'est":"C'est")} ${grp.charAt(0).toLowerCase()+grp.slice(1)} qui ${vg||vb.w}`:'';
      heads.forEach(h=>h.head={verb:vb?vb.w:'',n:heads.length,frame}); if(vb) vb.vhead={subj:heads.map(h=>h.w).join(' + '),frame}; }
    else if(vb&&cl.cont){ const par=clauses[cl.parentIdx]; const h=par&&par.toks.find(t=>t.role==='sujet'&&(t.pos==='NOM'||t.pos==='PRON')&&!t.cdn);
      if(h){ const g=par.toks.filter(t=>t.role==='sujet').map(t=>t.w).join(' ').replace(/' /g,"'"), plur=/(nt|^sont|^ont|^font|^vont)$/.test(vb.l), vg=ts.filter(t=>t.role==='verbe'&&t.v&&vb.v&&t.v.group===vb.v.group).map(t=>t.w).join(' ')||vb.w;
        const frame=h.pos==='NOM'?`${plur?'Ce sont':"C'est"} ${g.charAt(0).toLowerCase()+g.slice(1)} qui ${vg}`:''; h.head={verb:vb.w,frame}; vb.vhead={subj:h.w,frame}; } }
  }
  return {tokens:T,clauses};
}

// ---------- HTML ----------
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ROLE={sujet:['sujet','subject'],verbe:['Verbe','verb'],complément:['Complément','object / complement'],attribut:['Attribut du sujet','subject complement (after être, devenir…)']};
const GL=t=>window.SLE_GLOSS?window.SLE_GLOSS.link(t):esc(t);
function describe(t){
  if(t.pos==='PUNCT') return '';
  const lab=LABEL[t.pos]||'', sub=t.sub||'';
  let s=`<b>« ${esc(t.w)} »</b>: ${GL(sub.startsWith(lab)?sub:lab+(sub?' '+sub:''))} <span class="muted">(${EN[t.pos]||''})</span>`;
  if(t.pos==='VERB'&&t.v){ s+=`<br>Verbe <b>${esc(t.v.inf||'?')}</b>${t.v.tense?' · '+GL(t.v.tense):''}${t.v.persons&&t.v.persons.length?' · '+esc(t.v.persons.join(', ')):''}`; }
  if(t.role){ const r=ROLE[t.role]; s+=`<br>Fonction: <b>${GL(r[0])}</b> <span class="muted">(${r[1]})</span>`;
    if(t.role==='complément') s+=t.cm==='circ'?' · '+GL('complément circonstanciel')+' (when, where, how, why: it can move or be removed)':t.cm==='cdn'?' · '+GL('complément du nom')+' (completes the noun before it)':t.cm==='cod'?' · direct (no preposition) → '+GL('COD'):t.cm==='prép'?' · introduced by a preposition → '+GL('COI')+' or '+GL('complément circonstanciel'):t.pos==='PRON'?' · object pronoun placed before the verb':'';
    if(t.head) s+=`<br><b>★ ${GL('noyau du sujet')}</b>: the key word of the subject. ${t.head.n>1?`One of ${t.head.n} coordinated subjects (joined by et / ou), so the verb is plural`:'The verb agrees with this word'}${t.head.verb?` (« ${esc(t.head.verb)} »)`:''}.`;
    if(t.vhead) s+=`<br><b>★ Conjugated verb</b>: it agrees with its subject${t.vhead.subj?` « ${esc(t.vhead.subj)} »`:''}.`;
    const fr=(t.head&&t.head.frame)||(t.vhead&&t.vhead.frame); if(fr) s+=`<br>✔ Check with the « C'est … qui » frame: <i>« ${esc(fr)} »</i>`; }
  return s;
}
function html(text){
  const A=analyse(text); if(!A.tokens.length) return '';
  const tokHTML=(t,i)=>t.pos==='PUNCT'?`<span class="an-p">${esc(t.w)}</span>`:`<span class="an-t an-${t.pos.toLowerCase()} ${t.role?'an-r-'+(t.role==='complément'?'c':t.role==='attribut'?'a':t.role==='sujet'?'s':'v'):''}${t.head?' an-head':''}${t.vhead?' an-vhead':''}" data-ai="${i}">${esc(t.w)}</span>`;
  const idx=new Map(A.tokens.map((t,i)=>[t,i]));
  const join=list=>{ let out=''; list.forEach((t,k)=>{ const prev=list[k-1]; const glue=!prev||/'$/.test(prev.w)||/^[(«“]$/.test(prev.w)||(t.pos==='PUNCT'&&/^[,.;:!?)»”…]/.test(t.w))||t.hy; out+=(glue?'':' ')+(t.hy?'-':'')+tokHTML(t,idx.get(t)); }); return out; };
  const line=join(A.tokens);
  const clauses=A.clauses.filter(c=>!c.punct&&c.toks.some(t=>t.pos!=='PUNCT'));
  const used=[...new Set(A.tokens.map(t=>t.pos))].filter(p=>LABEL[p]);
  return `<div class="an">
   <div class="an-line">${line}</div>
   <div class="an-info small" data-an-info>Click a word to see what it is and its job in the sentence.</div>
   <div class="an-leg small"><span class="muted">Word class (colour):</span> ${used.map(p=>`<span class="an-t an-${p.toLowerCase()}">${LABEL[p]}</span>`).join(' ')}</div>
   <div class="an-leg small"><span class="muted">Function (underline):</span> <span class="an-t an-r-s an-head">sujet</span> <span class="an-t an-r-v an-vhead">verbe</span> <span class="an-t an-r-c">complément</span> <span class="an-t an-r-a">attribut</span> <span class="muted">· <b>S</b> = noyau du sujet, <b>V</b> = the verb that agrees with it</span></div>
   ${clauses.length>1?`<div class="an-cls small"><span class="muted">Clauses (propositions):</span>${clauses.map(c=>`<div class="an-cl"><span class="an-cll">${GL(c.type)}${c.cont?' (suite)':''}</span> ${join(c.toks)}</div>`).join('')}</div>`:''}
   <div class="an-note small muted">Automatic analysis: word classes are usually right; subject and complements are a best guess. Check anything surprising against the rule.</div>
  </div>`;
}
// One delegated click handler: clicking a word shows its description in the box
if(typeof document!=='undefined') document.addEventListener('click',e=>{ const sp=e.target.closest&&e.target.closest('.an-t[data-ai]'); if(!sp) return; const bx=sp.closest('.an'); if(!bx||!bx._A) return; e.stopPropagation(); e.preventDefault();
  bx.querySelectorAll('.an-sel').forEach(x=>x.classList.remove('an-sel')); bx.querySelectorAll(`[data-ai="${sp.dataset.ai}"]`).forEach(x=>x.classList.add('an-sel'));
  const info=bx.querySelector('[data-an-info]'); if(info) info.innerHTML=describe(bx._A.tokens[+sp.dataset.ai]); },true);
// Build an analysis box element for a text
function box(text){ const d=document.createElement('div'); d.innerHTML=html(text); const b=d.firstElementChild; if(!b) return null; b._A=analyse(text); return b; }

// ---------- Hand-annotated sentences (always correct; used in lessons and the reference page) ----------
// Markup: words separated by spaces, each "word_pos.role.note": pos n|d|p|v|a|adv|prep|c ; role s|v|c|a|x ; note optional (use ~ for spaces).
// Use ~ inside a word for a multi-word unit (parce~que), a leading - to glue a hyphenated pronoun (Envoyez_v.v -le_p.c.COD),
// "[rel" … "]" to bracket a clause (p principale, rel relative, conj conjonctive, coord coordonnée, juxt juxtaposée, inf groupe infinitif, part groupe participe).
const MPOS={n:'NOM',d:'DET',p:'PRON',v:'VERB',a:'ADJ',adv:'ADV',prep:'PREP',c:'CONJ',num:'NUM'};
const MROLE={s:'sujet',v:'verbe',c:'complément',a:'attribut'};
const MCL={p:'principale',rel:'subordonnée relative',conj:'subordonnée conjonctive',coord:'coordonnée',juxt:'juxtaposée',inf:'groupe infinitif',part:'participe / gérondif',int:'interrogative'};
const NOTE={COD:'complément d\'objet direct (COD): no preposition; answers « qui? / quoi? » after the verb',COI:'complément d\'objet indirect (COI): introduced by à or de',circ:'complément circonstanciel: where, when, how, why; it can usually move or be removed',cdn:'complément du nom: completes the noun before it',agent:'complément d\'agent (passive): who does the action, after « par »',attr:'attribut du sujet: describes the subject, after être, devenir, sembler…',adj:'complément de l\'adjectif'};
function mark(src){
  let out='', prev=null, sawHead=false, sawVerb=false;
  for(const raw of String(src).trim().split(/\s+/)){
    if(/^[.;!?→]$/.test(raw)){ sawHead=false; sawVerb=false; }
    if(/^(et|ou|ni)_c\.s/.test(raw)&&sawHead&&!sawVerb) sawHead=false;
    if(raw.startsWith('[')){ const k=raw.slice(1); out+=(prev&&!/'$/.test(prev)?' ':'')+`<span class="an-clb" data-cl="${k}"><span class="an-cll2">${GL(MCL[k]||k)}</span>`; prev='['; sawHead=false; sawVerb=false; continue; }
    if(raw===']'){ out+='</span>'; prev=']'; continue; }
    const m=raw.match(/^(-?)(.+?)_([a-z]+)\.([svcax])(?:\.(.+))?$/);
    if(!m){ out+=(/^[,.;:!?)»]/.test(raw)||!prev||prev==='['?'':' ')+`<span class="an-p">${esc(raw.replace(/~/g,' '))}</span>`; prev=raw; continue; }
    const [,hy,w0,pos,role,note]=m, w=w0.replace(/~/g,' '), P=MPOS[pos]||'NOM', n=note?note.replace(/~/g,' '):'';
    const d=`${LABEL[P]}${role!=='x'?' · '+MROLE[role]:''}${n?' · '+(NOTE[n]||n):''}`;
    const glue=hy||!prev||prev==='['||/'$/.test(prev);
    const isHead=role==='s'&&(P==='NOM'||P==='PRON')&&n!=='cdn'&&!sawHead; if(isHead) sawHead=true;
    const vb=role==='v'&&P==='VERB'&&sawHead&&!sawVerb; if(vb) sawVerb=true;
    out+=(glue?'':' ')+(hy?'-':'')+`<span class="an-t an-${P.toLowerCase()}${role!=='x'?' an-r-'+(role==='c'?'c':role==='a'?'a':role==='s'?'s':'v'):''}${isHead?' an-head':''}${vb?' an-vhead':''}" data-d="${esc(d+(isHead?' · ★ noyau du sujet: the verb agrees with this word':''))}" title="${esc(d)}">${esc(w)}</span>`;
    prev=w;
  }
  return `<span class="anm">${out}</span>`;
}
if(typeof document!=='undefined') document.addEventListener('click',e=>{ const sp=e.target.closest&&e.target.closest('.anm .an-t[data-d]'); if(!sp) return; e.stopPropagation(); e.preventDefault();
  const m=sp.closest('.anm'); let tip=m.nextElementSibling; if(!tip||!tip.classList.contains('anm-tip')){ tip=document.createElement('span'); tip.className='anm-tip small'; m.after(tip); }
  m.querySelectorAll('.an-sel').forEach(x=>x.classList.remove('an-sel')); sp.classList.add('an-sel'); tip.innerHTML=`<b>« ${esc(sp.textContent)} »</b>: ${GL(sp.dataset.d)}`; },true);
const legend=()=>`<div class="an-leg small"><span class="muted">Colour = word class:</span> ${['NOM','DET','PRON','VERB','ADJ','ADV','PREP','CONJ'].map(p=>`<span class="an-t an-${p.toLowerCase()}">${LABEL[p]}</span>`).join(' ')}</div><div class="an-leg small"><span class="muted">Underline = function:</span> <span class="an-t an-r-s an-head">sujet</span> <span class="an-t an-r-v an-vhead">verbe</span> <span class="an-t an-r-c">complément</span> <span class="an-t an-r-a">attribut</span> <span class="muted">· S = noyau du sujet, V = its verb · click a word for its label</span></div>`;
window.SLE_ANALYSE={analyse,html,box,describe,mark,legend};
})();
