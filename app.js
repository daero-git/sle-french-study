// SLE French study app: all logic. Progress is saved in this browser's localStorage (use History → Export to back it up).
(function(){
'use strict';
const TOPICS = window.TOPICS;
// Drop malformed items (e.g. from a generated file) instead of crashing; skip duplicate IDs.
const seenIds = new Set();
const BANK = window.BANK.filter(q=>{const ok=q&&q.id&&!seenIds.has(q.id)&&Array.isArray(q.opts)&&q.opts.length>=2&&q.a>=1&&q.a<=q.opts.length&&TOPICS[q.topic];
  if(q&&q.id)seenIds.add(q.id); if(!ok&&q)console.warn('Skipping malformed question',q.id); return ok;});
const isErrId = q=>/^Laquelle des sections en gras/.test(q.q);
// Answer positions: the right answer is spread EVENLY over (1)-(4) in each test. PSC and error-ID items
// can't move (official order / segments in reading order), so the other items are placed to make up the
// difference. Positions are re-drawn on every page load (proper Fisher-Yates, no position bias).
const fy=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
for(const test of ['reading','written']){
  const items=BANK.filter(q=>q.test===test), fixed=[0,0,0,0], movable=[];
  for(const q of items){ if(q.src==='psc'||isErrId(q)||q.opts.length!==4) fixed[q.a-1]++; else movable.push(q); }
  const target=items.length/4, need=fixed.map(f=>Math.max(0,Math.round(target-f)));
  let slots=[]; need.forEach((n,p)=>{for(let i=0;i<n;i++)slots.push(p);});
  slots=fy(slots).slice(0,movable.length); while(slots.length<movable.length) slots.push(Math.floor(Math.random()*4));
  fy(movable).forEach((q,k)=>{
    const t=slots[k], others=fy([...q.opts.keys()].filter(i=>i!==q.a-1)), perm=others.slice(); perm.splice(t,0,q.a-1);
    const notes={}; perm.forEach((old,i)=>{if(q.notes&&q.notes[old+1])notes[i+1]=q.notes[old+1];});
    q.a=t+1; q.opts=perm.map(i=>q.opts[i]); q.notes=notes;
  });
}
const byId = Object.fromEntries(BANK.map(q=>[q.id,q]));
const KEY = 'sleStudy.v1';
const $app = document.getElementById('app');

// ---------- Level tables ----------
// PSC level-test tables (40 questions), from the official answer keys.
const PSC_TABLE = {
  reading:[[33,'C'],[29,'between B and C'],[25,'B'],[21,'between A and B'],[17,'A'],[13,'between X and A'],[0,'X (below A)']],
  written:[[36,'C'],[30,'between B and C'],[26,'B'],[20,'between A and B'],[16,'A'],[10,'between X and A'],[0,'X (below A)']]
};
// Official SLE test score bands as a percentage of scored items (reading: /50, written: /55), from canada.ca.
const REAL = {
  reading:{C:38/50,B:28/50,A:18/50,E:45/50,label:'Reading comprehension',goal:'C',time:60,unsup:{n:25,min:45,passC:19}},
  written:{C:43/55,B:31/55,A:20/55,E:52/55,label:'Written expression',goal:'B',time:45}
};
const pct = x=>Math.round(x*100);
function levelFromPct(test,p){const r=REAL[test];return p>=r.E?'E (exemption)':p>=r.C?'C':p>=r.B?'B':p>=r.A?'A':'X';}
function pscLevel(test,score){for(const [min,l] of PSC_TABLE[test]) if(score>=min) return l;}

// ---------- Storage ----------
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
let S = load(); S.ans = S.ans||{}; S.exams = S.exams||[]; S.words = S.words||[]; S.flags = S.flags||{}; S.del = S.del||{};
S.game = S.game||{start:{reading:'B1',written:'A2'},goal:{reading:'C1',written:'B2'},rank:{reading:'B1',written:'A2'},daily:150};
function save(){localStorage.setItem(KEY,JSON.stringify(S)); if(SYNC.on) syncSoon();}
// Merge two progress objects (another device, or an imported backup) without losing anything.
function mergeS(a,b){
  const cut=Math.max(a.resetAt||0,b.resetAt||0), o={...a,resetAt:cut||undefined};
  o.ans={}; for(const src of [a.ans||{},b.ans||{}]) for(const [id,h] of Object.entries(src)) for(const x of h){ if(x.t<cut)continue; const L=o.ans[id]=o.ans[id]||[]; if(!L.some(y=>y.t===x.t&&y.c===x.c))L.push(x); }
  for(const L of Object.values(o.ans)) L.sort((x,y)=>x.t-y.t);
  const ex=new Map(); for(const e of [...(a.exams||[]),...(b.exams||[])]) if(e.t>=cut) ex.set(e.t+'|'+e.title,e); o.exams=[...ex.values()].sort((x,y)=>x.t-y.t);
  o.del={...(b.del||{}),...(a.del||{})}; for(const [k,t] of Object.entries(b.del||{})) o.del[k]=Math.max(t,o.del[k]||0);
  const wm=new Map(); const stamp=e=>Math.max(e.t||0,e.seen||0,e.edited||0);
  for(const e of [...(a.words||[]),...(b.words||[])]){ if(e.t<cut)continue; const k=e.w.toLowerCase(); if((o.del[k]||0)>stamp(e))continue; const p=wm.get(k); if(!p||stamp(e)>stamp(p)) wm.set(k,{...e,note:e.note||(p&&p.note)||''}); }
  o.words=[...wm.values()].sort((x,y)=>y.t-x.t);
  o.flags={...(b.flags||{}),...(a.flags||{})}; for(const [k,f] of Object.entries(b.flags||{})) if(!a.flags||!a.flags[k]||f.t>a.flags[k].t) o.flags[k]=f;
  o.learn={...(b.learn||{})}; for(const [k,r] of Object.entries(a.learn||{})) if(!o.learn[k]||(r.t||0)>=(o.learn[k].t||0)) o.learn[k]=r;
  o.oral={...(b.oral||{})}; for(const [k,r] of Object.entries(a.oral||{})) if(!o.oral[k]||(r.t||0)>=(o.oral[k].t||0)) o.oral[k]=r;
  o.rmem={...(b.rmem||{})}; for(const [k,r] of Object.entries(a.rmem||{})) if(!o.rmem[k]||(r.t||0)>=(o.rmem[k].t||0)) o.rmem[k]=r;
  for(const K of ['vs','vv','va']) if(a[K]||b[K]){ const A=a[K]||{}, B=b[K]||{}; const nw=(A.t||0)>=(B.t||0)?A:B; const m=o[K]={...nw,w:{...(B.w||{})}}; for(const [k,r] of Object.entries(A.w||{})) if(!m.w[k]||(r.t||0)>=(m.w[k].t||0)) m.w[k]=r;
    m.days={...(B.days||{})}; for(const [k,n] of Object.entries(A.days||{})) m.days[k]=Math.max(n,m.days[k]||0); m.en={...(B.en||{}),...(A.en||{})}; m.aen={...(B.aen||{}),...(A.aen||{})}; }
  if(a.tm||b.tm){ const A=a.tm||{}, B=b.tm||{}; const nw=(A.t||0)>=(B.t||0)?A:B; const sm=new Map(); for(const x of [...(B.s||[]),...(A.s||[])]){ const p=sm.get(x[0]); if(!p||x[1]>=p[1]) sm.set(x[0],x); }
    const del={...(B.del||{}),...(A.del||{})}; const tu={...(B.tutor||{})}; for(const [k,v] of Object.entries(A.tutor||{})) if(!tu[k]||(v.t||0)>=(tu[k].t||0)) tu[k]=v;
    o.tm={on:nw.on||null,t:nw.t,del,tutor:tu,s:[...sm.values()].filter(x=>!del[x[0]]).sort((x,y)=>x[0]-y[0])}; }
  if(a.plan||b.plan) o.plan=((a.plan||{}).t||0)>=((b.plan||{}).t||0)?a.plan:b.plan;
  if(a.na||b.na) o.na=(a.na&&b.na)?((a.na.t||0)>=(b.na.t||0)?a.na:b.na):(a.na||b.na);
  if(a.sess||b.sess){ const A=a.sess||{}, B=b.sess||{}; o.sess=A.day===B.day?{day:A.day,plan:A.plan||B.plan,done:{...(B.done||{}),...(A.done||{})}}:((A.day||'')>(B.day||'')?A:B); }
  o.lookups=[...new Set([...(a.lookups||[]),...(b.lookups||[])])].slice(0,60);
  o.lastBackup=Math.max(a.lastBackup||0,b.lastBackup||0)||undefined;
  if(a.game||b.game){ const g=JSON.parse(JSON.stringify(a.game||b.game)); if(a.game&&b.game) for(const t of ['reading','written']) g.rank[t]=RANKS.indexOf(a.game.rank[t])>=RANKS.indexOf(b.game.rank[t])?a.game.rank[t]:b.game.rank[t]; o.game=g; }
  return o;
}
// ---------- Sync ----------
// Two ways to share progress between devices:
//  • GitHub Gist: works anywhere (GitHub Pages, the emailed single file, file://). Each device stores a GitHub token
//    that can only edit gists (localStorage 'sleGistToken'); progress goes in a secret gist, file sle-progress.json.
//  • NAS: when served from the NAS with sync.php (home network only). Used only if no gist token is set.
// Both merge with mergeS, so studying on two devices before a sync loses nothing.
const SYNC={on:false,kind:null,msg:'',timer:null,busy:false};
const GIST_FILE='sle-progress.json', GIST_DESC='SLE French Study progress (sync, private)';
const gistTok=()=>localStorage.getItem('sleGistToken')||'';
function gh(path,opt){opt=opt||{}; return fetch('https://api.github.com'+path,{method:opt.method||'GET',cache:'no-store',body:opt.body,
  headers:Object.assign({'Authorization':'Bearer '+gistTok(),'Accept':'application/vnd.github+json'},opt.body?{'Content-Type':'application/json'}:{})});}
async function ghErr(r,what){ let m=''; try{m=(await r.json()).message||'';}catch(e){}
  if(r.status===401) return new Error('GitHub rejected the token (expired or mistyped?)');
  if(r.status===403||r.status===404&&what==='list') return new Error('the token is missing the “gist” permission');
  return new Error(what+' '+r.status+(m?': '+m:'')); }
// Find this account's progress gist, or create it from this device's progress.
async function gistFind(){
  for(let page=1;page<=10;page++){ const r=await gh('/gists?per_page=100&page='+page); if(!r.ok) throw await ghErr(r,'list');
    const L=await r.json(); const g=L.find(x=>x.files&&x.files[GIST_FILE]); if(g) return g.id; if(L.length<100) break; }
  const r=await gh('/gists',{method:'POST',body:JSON.stringify({description:GIST_DESC,public:false,files:{[GIST_FILE]:{content:JSON.stringify(S)}}})});
  if(!r.ok) throw await ghErr(r,'create'); return (await r.json()).id;
}
async function gistPull(){
  let id=localStorage.getItem('sleGistId'); if(!id){ id=await gistFind(); localStorage.setItem('sleGistId',id); }
  const r=await gh('/gists/'+id); if(r.status===404){ localStorage.removeItem('sleGistId'); return gistPull(); } if(!r.ok) throw await ghErr(r,'get');
  const f=(await r.json()).files[GIST_FILE]; if(!f) return {id,data:{}};
  let txt=f.content; if(f.truncated){ const rr=await fetch(f.raw_url,{cache:'no-store'}); if(!rr.ok) throw new Error('raw '+rr.status); txt=await rr.text(); }
  return {id,data:txt?JSON.parse(txt):{}};
}
async function gistPush(id,data){ const r=await gh('/gists/'+id,{method:'PATCH',body:JSON.stringify({files:{[GIST_FILE]:{content:JSON.stringify(data)}}})}); if(!r.ok) throw await ghErr(r,'save'); }
async function nasSync(){
  const g=await fetch('sync.php',{cache:'no-store'}); if(!g.ok) throw new Error('get '+g.status);
  const j=await g.json(); const merged=mergeS(S,j.data||{});
  const p=await fetch('sync.php',{method:'PUT',headers:{'Content-Type':'application/json','X-Base-Version':String(j.version||0)},body:JSON.stringify(merged)});
  if(p.status===409) return nasSync(); if(!p.ok) throw new Error('put '+p.status); return merged;
}
function syncSoon(){ clearTimeout(SYNC.timer); SYNC.timer=setTimeout(syncNow,4000); }
function syncShow(){ for(const id of ['syncst','syncst2']){ const el=document.getElementById(id); if(el) el.textContent=SYNC.msg; } }
async function syncNow(){
  if(!SYNC.on) return; if(SYNC.busy){syncSoon();return;} SYNC.busy=true;
  try{
    let merged;
    if(SYNC.kind==='gist'){ const {id,data}=await gistPull(); merged=mergeS(S,data); if(JSON.stringify(merged)!==JSON.stringify(data)) await gistPush(id,merged); }
    else merged=await nasSync();
    const changed=JSON.stringify(merged)!==JSON.stringify(S); S=merged; localStorage.setItem(KEY,JSON.stringify(S));
    SYNC.err=null; SYNC.msg='☁ Synced '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
    if(changed&&view!=='quiz'&&!document.getElementById('lk')) render();
  }catch(e){ SYNC.err=e; SYNC.msg=/token|permission/.test(e.message)?'☁ Sync stopped: '+e.message+'. Fix it under History.':'☁ Sync failed (offline?). Progress is kept on this device and syncs later.'; }
  SYNC.busy=false; syncShow(); return !SYNC.err;
}
function syncStart(kind){ SYNC.on=true; SYNC.kind=kind; syncNow(); }
window.addEventListener('focus',()=>{ if(SYNC.on) syncNow(); });
// A setup link from another device ("Add a device" QR code): #sync=<token>. The # part never reaches any server.
(function(){ const m=location.hash.match(/^#sync=([\w-]{20,})$/); if(!m) return;
  try{ window.history.replaceState(null,'',location.pathname+location.search); }catch(e){}
  if(gistTok()===m[1]) return;
  if(confirm('Turn on progress sync on this device?\n\nYour progress here will be merged with your other devices.')){ localStorage.setItem('sleGistToken',m[1]); localStorage.removeItem('sleGistId'); setTimeout(()=>alert('Sync is on. It merges in the background; see History → Sync & devices.'),300); }
})();
if(gistTok()&&window.fetch) syncStart('gist');
// ---------- Install as an app (phone home screen / desktop) + offline ----------
const PWA={prompt:null, standalone:()=>!!(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true,
  ios:()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)};
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); PWA.prompt=e; const b=document.getElementById('pwaInst'); if(b) b.hidden=false; });
window.addEventListener('appinstalled',()=>{ PWA.prompt=null; toast('📲 Installed. Open it from your home screen or apps.'); });
if('serviceWorker' in navigator&&location.protocol==='https:') window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
else if(/^https?:/.test(location.protocol)&&window.fetch) fetch('sync.php',{method:'HEAD',cache:'no-store'}).then(r=>{ if(r.ok&&!SYNC.on) syncStart('nas'); }).catch(()=>{});
function record(id,choice,ok,extra){(S.ans[id]=S.ans[id]||[]).push(Object.assign({t:Date.now(),c:choice,ok},extra||{}));save();}
function hist(id){return S.ans[id]||[];}
// Spaced review: a missed question comes back after 1 day, then 3, 7 and 21 days. Each correct answer given
// when it is due moves it one step; a miss starts over. After the 21-day review it is "mastered".
// Answers given before it is due (e.g. "Retry missed" in the same session) don't move it.
const DAY=864e5, SRS_INT=[1,3,7,21];
function srs(id){ let step=-1,next=0; for(const a of hist(id)){ if(!a.ok){step=0;next=a.t+SRS_INT[0]*DAY-2*36e5;}
    else if(step>=0&&a.t>=next){ step++; if(step>=SRS_INT.length){step=-1;next=0;} else next=a.t+SRS_INT[step]*DAY-2*36e5; } }
  return {step,next,due:step>=0&&Date.now()>=next,learning:step>=0}; }
function isDue(id){return srs(id).due;}
function lastOk(id){const h=hist(id);return h.length?h[h.length-1].ok:null;}

// ---------- Helpers ----------
const esc = s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle = fy;
const topicName = t=>(TOPICS[t]&&TOPICS[t].name)||t;
function blankNum(q){
  if(q.test==='written'&&q.src==='psc'&&q.topic!=='error-id') return q.num;
  const m=q.q.match(/\((\d+)\)\s*$/); return m?+m[1]:null;
}
function renderPassage(q){
  let h=esc(q.passage).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
  const n=blankNum(q);
  if(n!=null) h=h.replace(`(${n}) ____`,`<span class="blank">(${n}) ____</span>`);
  else h=h.replace(/(?<!\) )____/g,'<span class="blank">____</span>');
  if(q.topic==='error-id'&&q.src==='psc') h=h.replace(`(Question ${q.num})`,`<span class="blank">(Question ${q.num})</span>`);
  return h;
}
function pills(q){
  return `<span class="pill ${q.src==='psc'?'psc':''}">${q.src==='psc'?'PSC sample Q'+q.num:'Original'}</span><span class="pill">${q.test==='reading'?'Reading':'Written'}</span><span class="pill">Level ${q.level}${q.src==='psc'?' (est.)':''}</span><span class="pill">${esc(topicName(q.topic))}</span>`;
}
function explainHTML(q,choice){
  const ok=choice===q.a;
  let h=`<div class="explain ${ok?'ok':'bad'}"><h4>${ok?'✓ Correct':'✗ Not quite: the answer is ('+q.a+') '+esc(q.opts[q.a-1])}</h4>`;
  if(!ok&&choice&&q.notes&&q.notes[choice]) h+=`<p><b>Why your answer (${choice}) is wrong:</b> ${esc(q.notes[choice])}</p>`;
  if(!ok&&!choice) h+=`<p><b>Not answered.</b></p>`;
  h+=`<p><b>The rule · why (${q.a}) is right:</b> ${esc(q.why)}</p>`;
  h+=anButton(anSentence(q),q.test==='reading'?'Analyse the right answer (sujet, verbe, compléments…)':'Analyse the sentence (sujet, verbe, compléments…)');
  h+=verbBox(q,choice);
  const others=Object.entries(q.notes||{}).filter(([k])=>+k!==choice&&+k!==q.a);
  if(others.length) h+=`<details${ok?'':' open'}><summary>Why the other options are wrong</summary><ul>${others.map(([k,v])=>`<li><b>(${k})</b> ${esc(q.opts[k-1])}: ${esc(v)}</li>`).join('')}</ul></details>`;
  if(q.source&&/^https?:/.test(q.source)) h+=`<p class="small muted">Passage adapted from: <a href="${esc(q.source)}" target="_blank" rel="noopener">${esc(q.source.replace(/^https?:\/\/(www\.)?/,'').slice(0,70))}</a></p>`;
  const t=TOPICS[q.topic], RL=rulesFor(q);
  if(RL.length) h+=rmFeedback(RL,ok,q);
  else if(t) h+=`<details${ok?'':' open'}><summary>Rule card: ${esc(t.name)}</summary><div class="rule">${t.card}</div></details>`;
  if(!ok) h+=`<div class="row" style="margin-top:10px"><button class="btn secondary" data-askq="${esc(q.id)}" data-askc="${choice||0}" title="Copies a ready-made question about this mistake and opens Claude. Uses your Claude subscription.">🤖 Ask Claude about this</button></div>`;
  return h+'</div>';
}

// When one spelling fits two tenses (vous traitiez = imparfait OR subjonctif), use the words just before
// the blank to say which one this sentence needs.
const SUBJ_TRIG=/(il faut|temps|mieux|crainte|peur|condition|suppos\\w*|importe|suffit|se peut|indispensable|primordial|crucial|impératif|obligatoire|étonn\\w*|surpris\\w*|aim\\w*|préfér\\w*|insist\\w*|déçu\\w*|bon|rare|faudr\w*|fallait|souhait\w*|veu[xt]|voul\w*|désir\w*|exig\w*|demand\w*|bien|quoi|pour|afin|avant|moins|jusqu'à ce|sans|pourvu|important|essentiel|nécessaire|possible|préférable|souhaitable|urgent|normal|dommage|craign\w*|craint\w*|regrett\w*|content\w*|heureu\w*|ravi\w*|doute\w*|recommand\w*|propos\w*|suggér\w*|attend\w*|accept\w*|ordonn\w*|tenir à ce|s'assurer|veill\w*)\s+(qu'|que)\s*(\S+\s+){0,3}$/i;
function textBefore(q,needle){ // passage text just before the blank (or before a given phrase)
  const pass=(q.passage||'').replace(/\*\*/g,''), n=blankNum(q);
  let at=needle!=null?pass.toLowerCase().indexOf(needle.toLowerCase()):(n!=null?pass.indexOf(`(${n}) ____`):pass.indexOf('____'));
  return at<0?null:pass.slice(Math.max(0,at-90),at).replace(/\s+/g,' ');
}
function disamb(q,groups,pre0,phrase){
  const pre1=pre0!==undefined?pre0:textBefore(q); if(pre1==null) return groups;
  groups=groups.filter(g=>!(g.items.every(x=>x.persons.length&&x.persons.every(p=>p==='tu'))&&!/\btu\s*$/i.test(pre1)));
  for(const g of groups){ if(g.items.length<2) continue;
    let pre=pre1; if(phrase){ const i=phrase.toLowerCase().indexOf(g.text.split(' ')[0]); if(i>0) pre=(pre1+' '+phrase.slice(0,i)).replace(/\s+/g,' '); }
    const has=t=>g.items.some(x=>x.tense===t), sub=has('Subjonctif présent');
    let keep=null, why='';
    const m=pre.match(SUBJ_TRIG);
    const subjP=pre.match(/\b(je|j'|tu|il|elle|on|nous|vous|ils|elles)\s*$/i);
    if(has('Participe passé')){ const pr=g.items.find(x=>x.tense!=='Participe passé'&&x.persons.length);
      if(subjP&&pr){ keep=pr.tense; why='a subject pronoun comes right before it'; } else { keep='Participe passé'; why='it is used as a participle, not a conjugated verb'; } }
    else if(sub&&m){ keep='Subjonctif présent'; why=`subjonctif because of « ${m[0].trim().split(/\s+/).slice(0,4).join(' ')} »`; }
    else if(has('Présent')&&/\bs(i|')\s*(\S+\s+){0,2}$/i.test(pre)&&!has('Imparfait')){ keep='Présent'; why='présent after « si » (si + présent → futur in the other clause; never futur or conditionnel right after « si »)'; }
    else if(has('Imparfait')&&/\bs(i|')\s*(\S+\s+){0,2}$/i.test(pre)){ keep='Imparfait'; why='imparfait after « si » (si + imparfait → conditionnel)'; }
    else if(sub&&has('Présent')&&!/(qu'|que)\s*(\S+\s+){0,3}$/i.test(pre)){ keep='Présent'; why='indicatif: no « que » clause needing the subjonctif'; }
    else if(sub&&has('Imparfait')&&!/(qu'|que)\s*(\S+\s+){0,3}$/i.test(pre)){ keep='Imparfait'; why='indicatif: no « que » clause needing the subjonctif'; }
    if(keep){ g.items=g.items.filter(x=>x.tense===keep); g.items[0]={...g.items[0],extra:[g.items[0].extra,'here: '+why].filter(Boolean).join('; ')};
      if(g.row&&g.row[0]!==keep){ const r=(LK.conjugate(g.inf)||{tenses:[]}).tenses.find(([t])=>t===keep); g.row=r||null; } }
  }
  return groups;
}
// Verb check: names the verb, tense, person and how the form is built, for the right answer
// (and for the learner's wrong choice, so the two can be compared).
function verbBox(q,choice){
  if(q.test!=='written'||!LK||!LK.analyze) return '';
  const P=LK.PERSONS, srcs=[];
  if(isErrId(q)){
    const Q='(?:«\\s*([^»]{1,60}?)\\s*»|"([^"]{1,60}?)")';
    const m=q.why.match(new RegExp(Q+'\\s*should be\\s*'+Q,'i'));
    if(m){ const bad=m[1]||m[2], good=m[3]||m[4], pre=textBefore(q,bad)||'';
      const g1=disamb(q,LK.analyze(good),pre,good), g0=disamb(q,LK.analyze(bad),pre,bad);
      if(g1.length) srcs.push([`Corrected: « ${good} »`,g1]); if(g0.length) srcs.push([`The error: « ${bad} »`,g0]); }
    else if(q.a===4){ const segs=(q.passage.match(/\*\*(.+?)\*\*/g)||[]).map(x=>x.replace(/\*\*/g,'')); const gs=[]; segs.forEach(x=>gs.push(...disamb(q,LK.analyze(x),textBefore(q,x)||'',x))); if(gs.length) srcs.push(['Verbs in the bold sections (all correct)',gs]); }
  }
  else { const r=disamb(q,LK.analyze(q.opts[q.a-1])); if(r.length) srcs.push([`Right answer (${q.a})`,r]);
    if(choice&&choice!==q.a){ const w=disamb(q,LK.analyze(q.opts[choice-1])); if(w.length) srcs.push([`Your answer (${choice})`,w]); } }
  if(!srcs.length) return '';
  const one=g=>{
    const it=g.items, main=it[0];
    let h=`<div class="vb"><div><button class="chip" data-lkw="${esc(g.inf)}" title="Full conjugation">« ${esc(g.text)} »</button> = <b>${esc(g.inf)}</b> <span class="muted small">(${esc(g.kind||'')}${g.aux?', auxiliary '+esc(g.aux):''})</span></div>`;
    h+=`<div>${it.map(x=>`<b>${esc(x.tense)}</b>${x.persons.length?' · '+esc(x.persons.join(', ')):''}${x.extra?` <span class="small">(${esc(x.extra)})</span>`:''}`).join(' <span class="muted">or</span> ')}${it.length>1&&it.some(x=>x.persons.length)?' <span class="small muted">(same spelling: the sentence decides which)</span>':''}</div>`;
    if(g.passive) h+=`<div class="small">Être + participe passé = <b>passive voice</b> (or an être-verb compound): the participle agrees with the SUBJECT.</div>`;
    if(g.row){ const idx=new Set(main.persons.map(p=>P.indexOf(p))); h+=`<div class="small vrow">${esc(g.row[0])}: ${g.row[1].map((f,i)=>f?(idx.has(i)?`<mark>${esc(f)}</mark>`:esc(f)):'').filter(Boolean).join(' · ')}</div>`; }
    const howT=it.map(x=>x.how&&`<li>${esc(x.how)}${x.here?' <b>'+esc(x.here)+'</b>':''}</li>`).filter(Boolean);
    if(howT.length) h+=`<details${choice!==q.a?' open':''}><summary class="small">How this form is built</summary><ul class="small">${howT.join('')}</ul></details>`;
    return h+'</div>';
  };
  return `<div class="verbs"><h4>🔤 Verb check</h4>${srcs.map(([t,gs])=>`<div class="small muted" style="margin-top:6px">${esc(t)}</div>${gs.slice(0,4).map(one).join('')}`).join('')}</div>`;
}

// ---------- English translation of a whole question (trans_en.js, pre-translated; off during timed tests) ----------
const EN=window.SLE_EN||{p:{},i:{}};
const answeredNow=q=>quiz&&quiz.ch[q.id]!=null;
function toggleEN(q){ if(!quiz||quiz.mode==='exam')return; quiz.en=quiz.en||{}; quiz.en[q.id]=!quiz.en[q.id]; renderQuiz(); }
function enHTML(q){
  const t=EN.i[q.id];
  if(!t){ const txt=[q.passage||'',q.q,...q.opts.map((o,k)=>`(${k+1}) ${o}`)].join('\n').replace(/\*\*/g,'');
    return `<div class="en"><b>🇬🇧 English</b><p class="small">This question has no stored translation yet. <a href="https://translate.google.com/?sl=fr&tl=en&op=translate&text=${encodeURIComponent(txt.slice(0,4500))}" target="_blank" rel="noopener">Open it in Google Translate ↗</a> (needs internet).</p></div>`; }
  const [pid,qe,om]=t, pe=EN.p[pid]||'';
  let ph=esc(pe).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>'); const n=blankNum(q);
  if(n!=null) ph=ph.replace(`(${n}) ____`,`<span class="blank">(${n}) ____</span>`); else ph=ph.replace(/(?<!\) )____/g,'<span class="blank">____</span>');
  return `<div class="en"><div class="row"><b>🇬🇧 English</b><span class="small muted">translation to check meaning. The test itself is all in French, so try it in French first.</span></div>
    ${pe?`<div class="passage">${ph}</div>`:''}<div style="font-weight:600;margin:6px 0">${esc(qe)}</div>
    <ol class="small" style="margin:4px 0 0;padding-left:0;list-style:none">${q.opts.map((o,k)=>`<li>(${k+1}) ${esc(answeredNow(q)?(om[o]||'—'):(om[o]||'—').replace(/\s*\[[^\]]*\]/g,''))}</li>`).join('')}</ol>
    ${answeredNow(q)?'':'<div class="small muted" style="margin-top:4px">Grammar notes on the choices (e.g. [subjunctive]) appear after you answer.</div>'}</div>`;
}

// ---------- Reference tab: verb-tense summary (content in reference.js) ----------
let refLv='all', refTab='guide';
function refTabs(){return `<div class="row" style="margin-bottom:12px">${[['guide','📋 Study guide'],['struct','🧩 Sentence structure'],['rules','🧠 Rules to memorise'],['tenses','📘 Verb tenses'],['cards','📏 Rule cards'],['strategy','🎯 Test strategy'],['tools','🔗 Tools']].map(([k,l])=>`<button class="btn ${refTab===k?'':'secondary'}" data-rt="${k}">${l}</button>`).join('')}</div>`;}
function bindRefTabs(){ $app.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>{refTab=b.dataset.rt;if(refTab==='rules')rFocus=null;reference();window.scrollTo(0,0);}); }
function strategy(){
  const T=window.SLE_STRAT; if(!T){$app.innerHTML=stratTabs()+'<div class="card">Strategy notes missing (reference.js).</div>';bindStratTabs();return;}
  const fm=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
  const count=d=>d==='errid'?BANK.filter(q=>isErrId(q)).length:d?BANK.filter(q=>q.topic===d).length:BANK.filter(q=>q.test==='written'&&!isErrId(q)).length;
  const sec=(x,i)=>`<div class="card refc" id="st-${i}"><div class="row"><span class="pill">${x.test==='reading'?'Reading':'Written'}</span><h2 style="margin:0">${esc(x.title)}</h2></div>
    <p style="margin:10px 0 4px"><b>What they're really testing:</b> ${esc(x.what)}</p>
    <h3>✅ What to look for</h3><ul>${x.look.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>
    <h3>⚠ Typical traps (why the wrong answers are wrong)</h3><ul>${x.traps.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>
    <div class="refex"><div class="small muted">Example</div><div class="wctx">${fm(x.ex.fr)}</div><div><b>Answer:</b> ${esc(x.ex.ans)}</div><div class="small">${esc(x.ex.why)}</div></div>
    <button class="btn secondary small" data-sd="${i}" style="margin-top:8px">Practise this type (${count(x.drill)} questions)</button></div>`;
  $app.innerHTML=stratTabs()+`<div class="card"><h2>🎯 Test strategy: what are they looking for?</h2>${T.intro.map(p=>`<p>${esc(p)}</p>`).join('')}
    <h3>Jump to a question type</h3><div class="row">${T.sections.map((x,i)=>`<button class="chip" data-sj="${i}">${x.test==='reading'?'R':'W'} · ${esc(x.title.replace(/ \(.*$/,''))}</button>`).join('')}</div></div>
    ${T.sections.map(sec).join('')}`;
  wordify($app); bindStratTabs();
  $app.querySelectorAll('[data-sj]').forEach(b=>b.onclick=()=>{const el=document.getElementById('st-'+b.dataset.sj);if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'start'});});
  $app.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>{const x=T.sections[+b.dataset.sd], d=x.drill;
    const f=d==='errid'?(q=>isErrId(q)):d?(q=>q.topic===d):(q=>q.test==='written'&&!isErrId(q));
    startQuiz(smartPick(f,10),'practice','Practise: '+x.title);});
}
function reference(){
  if(refTab==='strategy'){ stTab='types'; return go('strat'); }
  if(refTab==='cards') return ruleCardsView();
  if(refTab==='tools') return toolsView();
  if(refTab==='struct') return structView();
  if(refTab==='guide') return guideView();
  if(refTab==='rules') return rulesView();
  if(refTab==='conj'){ refTab='guide'; return openVerb(null,cj.mode); }
  const R=window.SLE_REF||[], W=BANK.filter(q=>q.test==='written');
  const skillStat=k=>{ if(!k)return null; const qs=W.filter(q=>skillsOf(q).includes(k)), d=qs.filter(q=>hist(q.id).length); return {n:qs.length,d:d.length,p:d.length?d.filter(q=>lastOk(q.id)).length/d.length:null}; };
  const hl=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<mark>$1</mark>');
  const list=R.filter(r=>refLv==='all'||r.level===refLv);
  const card=(r,i)=>{ const st=skillStat(r.key), first=r.ex[0];
    return `<div class="card refc" id="ref-${i}"><div class="row"><span class="lvb lv${r.level}">${r.level}</span><h2 style="margin:0">${esc(r.fr)}</h2><span class="muted">${esc(r.en)}</span></div>
    <p style="margin:10px 0 4px">This is the <b>${esc(r.fr.toLowerCase().startsWith('si ')?r.fr:r.en.toLowerCase())}</b>. In English: <i>“${esc(first[1])}”</i></p>
    <div class="refex">${r.ex.map(([fr,en])=>`<div><div class="wctx">${hl(fr)}</div><div class="small muted">${esc(en)}</div></div>`).join('')}</div>
    <h3>Used for</h3><ul>${r.use.map(u=>`<li>${esc(u)}</li>`).join('')}</ul>
    <h3>How to form it</h3><p>${esc(r.how)}</p>
    <p class="small"><b>Signal words:</b> ${esc(r.signal)}</p>
    <div class="rule small"><b>⚠ Watch out:</b> ${esc(r.watch)}</div>
    <div class="row" style="margin-top:10px">${st&&st.n?`<button class="btn secondary small" data-rskill="${r.key}">Drill this (${st.n} questions)</button><span class="small muted">${st.d?`Your accuracy: <b>${pct(st.p)}%</b> on ${st.d} answered`:'Not practised yet'}</span>`:'<span class="small muted">No drill questions for this one yet.</span>'}</div></div>`; };
  $app.innerHTML=refTabs()+`<div class="card"><h2>📘 Reference: French verb tenses</h2>
    <p class="small muted">A quick summary of every tense and verb skill in the Written skill graph, grouped by the level where it is expected (A, B, C). Click any French word in an example to look it up or save it. <span class="w-hint">Verbs are <mark>highlighted</mark>.</span></p>
    <div class="row">${['all','A','B','C'].map(l=>`<button class="chip" data-rl="${l}" style="${refLv===l?'outline:2px solid var(--accent)':''}">${l==='all'?'All levels':'Level '+l}</button>`).join('')}</div>
    <table class="sk" style="margin-top:10px"><tr><th></th><th>Tense</th><th>Main use</th><th>Signal words</th></tr>${list.map(r=>`<tr><td><span class="lvb lv${r.level}">${r.level}</span></td><td><a href="#" data-rj="${R.indexOf(r)}">${esc(r.fr)}</a></td><td class="small">${esc(r.use[0])}</td><td class="small muted">${esc(r.signal)}</td></tr>`).join('')}</table></div>
    ${list.map(r=>card(r,R.indexOf(r))).join('')}`;
  wordify($app); bindRefTabs();
  $app.querySelectorAll('[data-rl]').forEach(b=>b.onclick=()=>{refLv=b.dataset.rl;reference();});
  $app.querySelectorAll('[data-rj]').forEach(a=>a.onclick=e=>{e.preventDefault();const el=document.getElementById('ref-'+a.dataset.rj);if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'start'});});
  $app.querySelectorAll('[data-rskill]').forEach(b=>b.onclick=()=>{const k=b.dataset.rskill;startQuiz(smartPick(q=>q.test==='written'&&skillsOf(q).includes(k),10),'practice','Drill: '+SKILLS.find(x=>x[0]===k)[1]);});
}

// ---------- 📋 Study guide, 🧠 rules to memorise, 📚 Bescherelle (content in study_guide.js) ----------
const G=window.SLE_GUIDE||{rules:[],syllabus:[],conj:{tenses:[],groups:[]},assessment:null};
const RB=Object.fromEntries(G.rules.map(r=>[r.id,r]));
// Rule flashcards were removed 2026-12-16 (old grades stay in S.rmem). Rules are now tracked against PROOF:
// first-try answers (no English peek) on test questions with the rule's topic, earliest vs most recent.
function topicEv(t,test){ const F=[];
  if(t) for(const q of BANK){ if(q.topic!==t||(test&&q.test!==test)) continue; const h=hist(q.id); if(!h.length||h[0].en) continue; F.push([h[0].t,h[0].ok?1:0]); }
  F.sort((x,y)=>x[0]-y[0]); const n=F.length, acc=L=>L.length?L.reduce((s,x)=>s+x[1],0)/L.length:null;
  const rec=F.slice(-Math.min(10,Math.ceil(n/2)||n)), early=n>=12?F.slice(0,Math.min(10,Math.floor(n/2))):null;
  const r=acc(rec), e=early?acc(early):null, d=e!=null?r-e:null;
  const st=n<5?'none':r>=0.8&&rec.length>=8?'proven':d!=null&&d>=0.15?'improving':r<0.6?'weak':'steady';
  return {n,r,rN:rec.length,e,eN:early?early.length:0,d,st}; }
const EV_ORDER={weak:0,none:1,steady:2,improving:3,proven:4};
const EV_LBL={proven:['✓ Proven','ok'],improving:['↗ Improving','mid'],steady:['→ Holding','warn'],weak:['⚠ Needs work','bad'],none:['○ Not enough proof','none']};
function evPill(ev){ const [l,c]=EV_LBL[ev.st]; const tip=ev.n?`First tries on ${ev.n} question${ev.n>1?'s':''}: last ${ev.rN} = ${pct(ev.r)}%${ev.e!=null?`, first ${ev.eN} = ${pct(ev.e)}%`:''}`:'No first-try answers yet';
  return `<span class="aspill as-${c}" title="${esc(tip)}">${l}</span>`; }
function evText(ev){ if(!ev.n) return 'no answers yet'; if(ev.n<5) return `${ev.n} answer${ev.n>1?'s':''} so far (need 5)`;
  return ev.e!=null?`first ${ev.eN}: ${pct(ev.e)}% → last ${ev.rN}: <b>${pct(ev.r)}%</b> ${ev.d>=0.05?'<span class="okc">▲'+pct(ev.d)+'</span>':ev.d<=-0.05?'<span style="color:var(--bad)">▼'+pct(-ev.d)+'</span>':''}`:`last ${ev.rN}: <b>${pct(ev.r)}%</b>`; }
// Assessment rating of a rule: the worst rating among the study-guide topics that list it
const AS_ORDER={r:0,s:1,n:2,o:3,a:4,x:5};
function ruleAs(id){ let best=null; for(const c of G.syllabus) for(const it of c.items) if(it.rules.includes(id)&&it.as&&(best==null||AS_ORDER[it.as]<AS_ORDER[best])) best=it.as; return best; }
const AS=G.assessment, asPill=k=>{ if(!AS||!k) return ''; const [lab,cls]=AS.scale[k]; return `<span class="aspill as-${cls}" title="Assessment, 13 Nov 2026: ${esc(lab)}">${esc(lab.replace(/ \(.*$/,''))}</span>`; };
const topicCount=t=>BANK.filter(q=>q.topic===t).length;
function topicAcc(t){ const d=BANK.filter(q=>q.topic===t&&hist(q.id).length); return d.length?{p:d.filter(q=>lastOk(q.id)).length/d.length,n:d.length}:null; }
function practiseTopic(t,title){ startQuiz(smartPick(q=>q.topic===t,10),'practice','Practise: '+(title||topicName(t))); }
function openLessonId(id){ if(!LB[id])return; lq=null; lStep={id,i:0}; go('learn'); window.scrollTo(0,0); }
function bindGuideBtns(root){
  root.querySelectorAll('[data-glesson]').forEach(b=>b.onclick=()=>openLessonId(b.dataset.glesson));
  root.querySelectorAll('[data-gtopic]').forEach(b=>b.onclick=()=>practiseTopic(b.dataset.gtopic,b.dataset.gtitle));
  root.querySelectorAll('[data-gconj]').forEach(b=>b.onclick=()=>openVerb(null,'tense',b.dataset.gconj));
}
// The guide page
let gFilter='all';
function guideView(){
  const A=AS, items=G.syllabus.flatMap(c=>c.items), prio=items.filter(i=>['r','s','n'].includes(i.as)).sort((a,b)=>'rsn'.indexOf(a.as)-'rsn'.indexOf(b.as));
  const proven=G.rules.filter(r=>topicEv(r.topic).st==='proven').length;
  const row=it=>{ const ev=topicEv(it.topic), L=it.lesson&&LB[it.lesson], lp=L?lprog(L):null, ta=topicAcc(it.topic), n=topicCount(it.topic);
    return `<tr><td style="width:26px"><span class="lvb lv${it.lv}">${it.lv}</span></td>
     <td><b>${esc(it.t)}</b> ${asPill(it.as)} ${evPill(ev)}<div class="small muted">${it.rules.length} rule${it.rules.length>1?'s':''}${lp?` · 🎓 ${lp.m}/${lp.n} drills learned`:''}${ta?` · ✍ ${pct(ta.p)}% on ${ta.n} test questions`:''}</div></td>
     <td class="gbtns"><button class="chip" data-grules="${it.rules.join(',')}" title="Read the rules">🧠 Rules</button>${L?`<button class="chip" data-glesson="${L.id}" title="Lesson + drills">🎓 Learn</button>`:''}${n?`<button class="chip" data-gtopic="${it.topic}" data-gtitle="${esc(it.t)}" title="Real test-style questions">✍ Practise</button>`:''}${it.tense?`<button class="chip" data-gconj="${it.tense}" title="Conjugation table">📚</button>`:''}</td></tr>`; };
  const show=it=>gFilter==='all'||(gFilter==='prio'?['r','s','n'].includes(it.as):it.lv===gFilter);
  $app.innerHTML=refTabs()+`<div class="card"><h2>📋 Study guide: everything you need to know for the test</h2>
    <p>This is your one-stop shop, built from the Fast Forward French cheat sheets (<i>Fast Track : Test d'expression écrite</i>, Niveaux 1–3, B facile and C facile) and your FFF assessment of 13 November 2026. For each topic:</p>
    <ol style="margin:0 0 6px;padding-left:22px"><li><b>🧠 Know the rule</b>: read it in 🧠 Rules to memorise (each rule shows whether your test answers prove you've got it).</li><li><b>🎓 Learn and drill</b> it with short sentences (doesn't count in your test stats).</li><li><b>✍ Practise</b> it on real test-style questions.</li><li><b>📚 Conjugate:</b> the Bescherelle tables for the verb tenses on the test.</li></ol>
    <div class="row" style="margin-top:10px"><button class="btn secondary" data-rt="rules">🧠 All ${G.rules.length} rules, weakest first</button><button class="btn secondary" data-rt="conj">📚 Bescherelle</button></div>
    <p class="small muted" style="margin:8px 0 0">Rules proven by your test answers: <b>${proven}/${G.rules.length}</b>. Your assessment priorities are tracked on the <b>Dashboard</b>, under Written and Reading.</p></div>
   ${A?`<div class="card"><h2>Your assessment (13 Nov 2026)</h2>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
     <div class="refex"><div class="small muted">Written expression</div><div class="stat">${A.written.mark}/${A.written.of}</div><div>Level <b>${A.written.level}</b> → goal B</div></div>
     <div class="refex"><div class="small muted">Reading comprehension</div><div class="stat">${A.reading.mark}/${A.reading.of}</div><div>Level <b>${A.reading.level}</b> → goal C</div></div>
     <div class="refex"><div class="small muted">Oral</div><div class="stat">${A.oral.level}</div><div>FFF objective <b>${A.objective}</b></div></div></div>
    <p class="small">${esc(A.note)} The assessor recommends ${A.hours} hours of training. ${esc(A.by)}.</p>
    <p class="small">Your priorities from this assessment (rated "never / rarely", "sometimes" or "not used") are now on the <b>Dashboard</b>, under the Written and Reading cards, with your progress on each. Filter « My weak spots » below to see them here.</p></div>`:''}
   <div class="card"><h2>Everything on the test</h2><p class="small muted">Level = the level where the Written test expects it. The coloured tag is how you did on 13 Nov.</p>
    <div class="row">${[['all','All'],['prio','My weak spots'],['A','Level A'],['B','Level B'],['C','Level C']].map(([k,l])=>`<button class="chip" data-gf="${k}" style="${gFilter===k?'outline:2px solid var(--accent)':''}">${l}</button>`).join('')}</div></div>
   ${G.syllabus.map(c=>{const its=c.items.filter(show); return its.length?`<div class="card"><h3 style="margin-top:0">${esc(c.cat)}</h3><table class="sk">${its.map(row).join('')}</table></div>`:'';}).join('')}`;
  bindRefTabs(); bindGuideBtns($app);
  $app.querySelectorAll('[data-gf]').forEach(b=>b.onclick=()=>{gFilter=b.dataset.gf;reference();});
  $app.querySelectorAll('[data-grules]').forEach(b=>b.onclick=()=>{ rFocus=b.dataset.grules.split(','); refTab='rules'; reference(); window.scrollTo(0,0); });
}
// 🤖 Ask Claude (2026-12-19): no API. The button copies a prompt about the mistake and opens claude.ai (prefilled with ?q= where
// that works; otherwise the user pastes), so it uses Nick's own Claude subscription and simply stops working when that limit is reached.
const plain=x=>String(x||'').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\*\*/g,'').replace(/[ \t]+/g,' ').trim();
function askPrompt(q,choice){
  let pass=plain(q.passage);
  if(pass.length>1400){ const n=blankNum(q), at=Math.max(0,n!=null?pass.indexOf(`(${n}) ____`):pass.indexOf('____')); pass='…'+pass.slice(Math.max(0,at-700),at+500)+'…'; }
  const r=rulesFor(q)[0], t=TOPICS[q.topic];
  const rule=r?`${r.title}: ${plain(r.a)}`:(t?plain(t.card):'');
  return [`I'm studying for the Canadian federal public service French test (SLE, ${q.test==='reading'?'Reading comprehension':'Written expression'}, aiming for level ${q.test==='reading'?'C':'B/C'}). I got this question wrong. Explain my mistake directly and simply, in English with the French examples: why my answer doesn't work in THIS sentence, why the right answer does, and a quick trick to get it right next time. Then give me 3 short new practice sentences on the same point (answers at the end). Keep it short.`,
    pass?`\nText:\n${pass}`:'', `\nQuestion: ${plain(q.q)}`, `Options:\n${q.opts.map((o,i)=>`(${i+1}) ${plain(o)}`).join('\n')}`,
    choice?`\nMy answer: (${choice}) ${plain(q.opts[choice-1])}`:'\nMy answer: none (I skipped it)', `Correct answer: (${q.a}) ${plain(q.opts[q.a-1])}`,
    q.why?`The app's explanation: ${plain(q.why)}`:'', rule?`\nThe rule I'm studying: ${rule}`:''].filter(Boolean).join('\n'); }
function copyText(txt){ try{ if(navigator.clipboard&&window.isSecureContext) return navigator.clipboard.writeText(txt).then(()=>true,()=>copyOld(txt)); }catch(e){} return Promise.resolve(copyOld(txt)); }
function copyOld(txt){ const a=document.createElement('textarea'); a.value=txt; a.setAttribute('readonly',''); a.style.cssText='position:fixed;top:-1000px;opacity:0'; document.body.appendChild(a); a.select(); let ok=false; try{ ok=document.execCommand('copy'); }catch(e){} a.remove(); return ok; }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-askq]'); if(!b) return; const q=byId[b.dataset.askq]; if(!q) return;
  const txt=askPrompt(q,+b.dataset.askc||0);
  copyText(txt).then(ok=>toast(ok?'📋 Copied. If Claude opens empty, paste it in.':'Could not copy: Claude will open with the question filled in.'));
  window.open('https://claude.ai/new?q='+encodeURIComponent(txt.length>6000?txt.slice(0,6000):txt),'_blank','noopener'); });
// After an answer (2026-12-19): the 🧠 Rules-to-memorise card for the question's topic, in the same look (hook, tiles,
// diagram, scannable rule). The rule whose words best match the question's explanation comes first; the topic's other rules
// are one-line hooks underneath. Falls back to the old topics.js rule card when no rule has the topic.
const RM_STOP=new Set('the and with for not after before this that from into your when what which they them than then only also must used uses here there have more most other some such each every verb verbs noun nouns word words sentence phrase form forms right wrong answer option options means mean pour avec dans être avoir sont mais plus tout tous elle elles nous vous leur leurs pas une des les est qui que'.split(' '));
const RM_KEEP=new Set(['en','y','lui','leur','dont','où','lequel','auquel','duquel','ce','cet','si','que','qui','mon','ton','son','sa','ses','tout','tous','toute','toutes','ne','pas','bel','nouvel','vieil','tu','il']);
const rmToks=x=>new Set((String(x||'').replace(/<[^>]+>/g,' ').toLowerCase().normalize('NFC').match(/[a-zàâäçéèêëîïôöûùüœ'-]+/g)||[]).map(w=>w.replace(/^[a-z]'/,'')).filter(w=>(w.length>=4&&!RM_STOP.has(w))||RM_KEEP.has(w)).map(w=>w.length>4?w.replace(/(es|s|e)$/,''):w));   // light stemming: future → futur
// Signal patterns per rule, tested on the question's explanation (q.why) and right answer. A hit counts far more than word overlap.
// Case-sensitive patterns look for the capitalised key word the explanations use (EN, Y, LUI, DE, À).
const RM_KEYS={
  'g-fem':/\b(is|are) feminine\b|feminine noun|-tion\b|-ion\b|-té(?![a-zé])|-ure\b|-ude\b/i, 'g-masc':/\b(is|are) masculine\b|masculine noun|-age\b|-ment\b|-isme\b|-ème\b/i,
  'g-prof':/\bjob\b|profession|-trice\b|-euse\b|-ière\b/i, 'd-poss':/possessive determiner|\bowner|\b(mon|ton|son|sa|ses|notre|nos|votre|vos)\b.*vowel/i,
  'd-poss-pro':/\b(le|la|les) (mien|tien|sien|nôtre|vôtre|leur)s?\b|possessive pronoun/i, 'd-poss-body':/body part|\bmal à(?![a-zà])/i,
  'd-dem':/\b(cet|cette)\b|demonstrative determiner/i, 'd-dem-pro':/\b(celui|celle|ceux|celles)\b/i, 'd-cest':/c'est|\bil est\b|\belle est\b/i,
  'g-pays':/countr|province|\ben (france|ontario|alberta)|\bau (canada|québec|manitoba)|\baux états/i, 'v-de':/\bDE\b|takes «\s*de\s*»|with «\s*de\s*»/, 'v-a':/(^|[^\wÀ-ÿ])À(?![\wÀ-ÿ])|takes «\s*à\s*»|with «\s*à\s*»/,
  'v-places':/\b(chez|dans|pendant|depuis)\b|transport|à pied|en voiture/i,
  'p-cod-coi':/\b(LUI|LEUR|LE|LA|LES)\b|direct object|indirect object|\bCOD\b|\bCOI\b/, 'p-verbs':/\bqqn\b|quelqu'un/i, 'p-en-y':/\b(EN|Y)\b|«\s*(en|y)\s*»/,
  'p-order':/two pronouns|order of (the )?pronouns|always last|comes? before the indirect|direct (pronoun )?\(?\w*\)? ?comes before|\b(le lui|la lui|les lui|lui en|leur en|m'en|t'y|me l'|te l')\b/i, 'p-ton':/stressed pronoun|\b(eux|moi|toi)\b/i,
  'p-rel':[/relative pronoun|(^|[^\wÀ-ÿ])(QUI|QUE|DONT|OÙ)(?![\wÀ-ÿ])/,/«\s*(qui|que|dont|où)\s*»/i], 'p-ce':/\bce (qui|que|dont)\b/i, 'p-lequel':/\b(lequel|laquelle|lesquel|auquel|auxquel|duquel|desquel|à laquelle|de laquelle)/i,
  'v-pads':/infinitive after (pour|à|de|sans|a preposition)|\b(pour|sans) \+ infinitive|-er or -é|vendre/i, 'v-dead':/\b(espérer|désirer|souhaiter|préférer|détester|adorer)\b|no preposition/i,
  't-proche':/futur proche|passé récent|venir de\b|aller \+ infinitive/i,
  's-indirect':/reported speech|discours indirect|la veille|le lendemain/i, 't-futur':/futur simple|\b(quand|lorsque|dès que)\b[^.]*\bFUTUR(E)?\b(?! ANT)/i, 't-futant':/futur antérieur|completed before another future/i,
  't-imparfait':/\bimparfait\b|habit|background|used to/i, 't-pqp':/plus-que-parfait|before another past|\bhad (done|been|\w+ed)\b/i, 't-concord':/\bdepuis\b|timeline/i,
  'n-pl':/plural of|\b-aux\b|\bbijoux|-eaux?\b/i, 'a-bangs':/\b(bel|nouvel|vieil)\b|before the noun|BANGS/i, 'a-fem':/adjective|feminine form|agrees? with (its|the) noun/i, 'x-accord':/\bsubject\b|verb agrees|passive/i,
  'a-adv-place':/adverb (goes|placement|position)|between the auxiliary/i, 'a-adv-form':/-amment|-emment|\bment\b|adverb from|forming the adverb/i, 'a-bon-bien':/\b(bon|bien|meilleur|mieux|mal|mauvais)\b/i,
  'a-comp':/\b(aussi|autant)\b|comparative/i, 'a-superl':/superlative|\b(le|la|les) (plus|moins)\b|\b(pire|moindre)\b/i,
  't-pres':/\bprésent\b|present tense/i, 't-pres-spell':/-cer\b|-ger\b|ç|-oyer|\b(appeler|jeter|acheter|préférer)\b|double (the )?(l|t)\b/i, 't-sexdate':/\b(je|tu|il)\b[^.]*\bend(s|ing)?\b|SEX DATE/i, 't-imper':/imperative|impératif/i,
  't-pc':/auxiliary|vandertramp|passé composé/i, 't-pp':/irregular (past )?participle|participle of\b/i, 't-ppacc':/\bagree|agreement|placed before|preceding/i,
  't-subj':/subjunctive (form|stem)|\bstem\b|irregular subjunctive/i, 't-weirdo':/trigger|\b(il faut|bien que|pour que|afin que|avant que)\b|wish|doubt|emotion|indicative/i,
  't-si':/\bsi\b[\s»]*\+|si-clause|hypothe/i, 't-condp':/conditionnel passé|would have|regret/i, 'v-semi':/\b(devrais|pourrais|voudrais|aurais dû|aurais pu)\b|should|could/i, 't-cond':/conditionnel|\bwould\b|politeness/i
};
const RM_KEY_W={'p-order':8,'p-ce':8,'p-lequel':8,'t-futant':8,'d-dem-pro':8};   // specific rules win over the general rule they overlap
function rulesFor(q){ const L=G.rules.filter(r=>r.topic===q.topic); if(L.length<2) return L;
  const why=[q.why,q.opts&&q.opts[q.a-1]].join(' · '), Q=rmToks(why);
  // score = 5 per signal-pattern hit + matching words (key words like en / y / dont count 3, title words double), ÷ √(rule length)
  const sc=r=>{ const m=RM.rules[r.id]||{}, H=rmToks(r.title), T=rmToks(r.title+' '+r.a+' '+(m.hook||'')); let n=0;
    for(const w of Q) if(T.has(w)) n+=(RM_KEEP.has(w)?3:1)*(H.has(w)?2:1); return n/Math.sqrt(T.size||1)+([].concat(RM_KEYS[r.id]||[]).some(re=>re.test(why))?(RM_KEY_W[r.id]||5):0); };
  return L.map(r=>[r,sc(r)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]); }
function rmRuleBody(r){ const m=RM.rules[r.id]||{};
  return `${rmTiles(m)}${m.viz||''}<div class="rule">${rmAns(r.a)}</div>${r.ex&&r.ex.length?`<div class="refex">${r.ex.map(([f,e])=>`<div><div class="wctx">${f}</div><div class="small muted">${esc(e)}</div></div>`).join('')}</div>`:''}`; }
function rmFeedback(L,ok,q){ const r=L[0], m=RM.rules[r.id]||{}, c=rmCat(r.cat);
  const head=`<div class="rmhead"><span class="rmico" aria-hidden="true">${m.i||c[0]}</span><div class="rmtitle"><b>${esc(r.title)}</b><div class="small muted">🧠 Rule to memorise · ${c[0]} ${esc(r.cat)}</div></div></div>${m.hook?`<div class="rmhook">🔑 ${m.hook}</div>`:''}`;
  const more=L.slice(1).map(x=>{ const mx=RM.rules[x.id]||{}; return `<details class="rmmore"><summary><span aria-hidden="true">${mx.i||c[0]}</span> <b>${esc(x.title)}</b>${mx.hook?`<div class="small rmmhook">🔑 ${mx.hook}</div>`:''}</summary>${rmRuleBody(x)}</details>`; }).join('');
  return `<details class="card rmcard rmfb" style="--rc:var(${c[1]})"${ok?'':' open'}><summary>${head}</summary><div class="rmbody">${rmRuleBody(r)}</div>
    ${more?`<details class="small" style="margin-top:8px"><summary class="muted">Other rules on « ${esc(topicName(q.topic))} » (${L.length-1})</summary>${more}</details>`:''}</details>`; }
// Rules: cheat sheet, sorted and tracked against proof (flashcards removed 2026-12-16)
let rCat='all', rOpen=false, rSort='need', rFocus=null, rQuiz=false;
// Memory layer (2026-12-19): one-line hooks, letter tiles for the acronyms, small diagrams, a colour + icon per topic (rules_memory.js)
const RM=window.SLE_RULE_MEM||{cats:{},rules:{}};
const rmCat=c=>RM.cats[c]||['📌','--accent'];
const rmTiles=m=>(m.tiles||[]).map(([g,T])=>`<div class="rmtiles">${g?`<div class="rmtg">${esc(g)}</div>`:''}<div class="rmtrow">${T.map(([L,w,e])=>`<div class="rmtile"><b>${esc(L)}</b><span>${esc(w)}</span><small>${esc(e)}</small></div>`).join('')}</div></div>`).join('');
// The rule text, made scannable: each line a paragraph, « · » lists as bullet lists, traps (but / except / never) in red
function rmAns(h){ return h.split(/<br\s*\/?>/).map(p=>{ const it=p.split(' · '); return it.length>=3?`<ul class="rmlist">${it.map(x=>`<li>${x.trim()}</li>`).join('')}</ul>`:`<p>${p}</p>`; }).join('')
  .replace(/(<[^>]+>)|\b(but|except|Except|never|Never|Trap|Exceptions?|Only exception)\b/g,(m,tag,w)=>tag||`<span class="rmtrap">${w}</span>`); }
const rCats=()=>[...new Set(G.rules.map(r=>r.cat))];
const ruleBody=r=>`<div class="rule" style="margin-top:6px">${r.a}</div>${r.ex&&r.ex.length?`<div class="refex">${r.ex.map(([f,e])=>`<div><div class="wctx">${f}</div><div class="small muted">${esc(e)}</div></div>`).join('')}</div>`:''}`;
const ruleBtns=r=>`<div class="row" style="margin-top:8px">${topicCount(r.topic)?`<button class="btn small" data-gtopic="${r.topic}">✍ Prove it: ${topicCount(r.topic)} test questions</button>`:''}${r.lesson&&LB[r.lesson]?`<button class="btn secondary small" data-glesson="${r.lesson}">🎓 Lesson: ${esc(LB[r.lesson].name)}</button>`:''}${r.tense?`<button class="btn secondary small" data-gconj="${r.tense}">📚 Conjugation</button>`:''}</div>`;
function rulesView(){
  const all=G.rules.map(r=>({r,ev:topicEv(r.topic),as:ruleAs(r.id)}));
  let list=all.filter(x=>(rCat==='all'||x.r.cat===rCat)&&(!rFocus||rFocus.includes(x.r.id)));
  const cnt=k=>list.filter(x=>x.ev.st===k).length;
  const asK=x=>x.as==null?9:AS_ORDER[x.as];
  const sorters={need:(a,b)=>EV_ORDER[a.ev.st]-EV_ORDER[b.ev.st]||asK(a)-asK(b)||(a.ev.r??1)-(b.ev.r??1),
    prio:(a,b)=>asK(a)-asK(b)||EV_ORDER[a.ev.st]-EV_ORDER[b.ev.st],
    gain:(a,b)=>(b.ev.d??-9)-(a.ev.d??-9)||EV_ORDER[b.ev.st]-EV_ORDER[a.ev.st]};
  const card=x=>{ const r=x.r, m=RM.rules[r.id]||{}, c=rmCat(r.cat), hook=m.hook?`<div class="rmhook">🔑 ${m.hook}</div>`:'';
    return `<details class="card refc rcard rmcard" id="rc-${r.id}" style="--rc:var(${c[1]})" ${rOpen?'open':''}><summary>
      <div class="rmhead"><span class="rmico" aria-hidden="true">${m.i||c[0]}</span><div class="rmtitle"><b>${esc(r.title)}</b><div class="small muted">${c[0]} ${esc(r.cat)} · <span class="lvb lv${r.lv}" title="Level ${r.lv}">${r.lv}</span> · ${esc(r.ch)}</div></div><div class="rmpills">${evPill(x.ev)}${x.as?asPill(x.as):''}</div></div>
      ${rQuiz?`<div class="rmq">❓ ${esc(r.q)}</div><div class="small muted rmq noprint" style="font-weight:400;margin-top:2px">Say the answer out loud, then tap to check.</div>`:hook}</summary>
      <div class="rmbody">${rQuiz?hook:`<div class="small rmq2">❓ <i>${esc(r.q)}</i></div>`}${rmTiles(m)}${m.viz||''}
      <div class="rule">${rmAns(r.a)}</div>${r.ex&&r.ex.length?`<div class="refex">${r.ex.map(([f,e])=>`<div><div class="wctx">${f}</div><div class="small muted">${esc(e)}</div></div>`).join('')}</div>`:''}
      <div class="small muted">Proof (${esc(topicName(r.topic)||'no topic')}): ${evText(x.ev)}</div><div class="noprint">${ruleBtns(r)}</div></div></details>`; };
  const groups=rSort==='cat'?(rCat==='all'?rCats():[rCat]).map(c=>[c,list.filter(x=>x.r.cat===c)]):[['',[...list].sort(sorters[rSort])]];
  $app.innerHTML=refTabs()+`<div class="card noprint"><h2>🧠 Rules to memorise, tracked against proof</h2>
    <p class="small">Every rule from the FFF <i>Fast Track écrit</i> chapters (plus the Niveau 1–3 and C facile capsules). Each card has a <b>🔑 hook</b>: one line to remember the rule by. Tap it for the full rule, the memory aid letters (BANGS, PADS, DEAD APES, SEX DATE, WEIRDO, DR & MRS VANDERTRAMPP, MORT DIGS PLUCK) and examples. <b>🙈 Quiz me</b> hides everything but the question: say the rule, then tap to check.</p>
    <p class="small"><b>Proof</b> = your <b>first try</b> on test questions of the rule's topic (questions you hadn't seen, no English peek), your first answers compared with your latest ones. <b>✓ Proven</b>: 80%+ on your last 8–10. <b>↗ Improving</b>: up 15+ points. <b>⚠ Needs work</b>: under 60%. Rules that share a topic share its proof. To prove a rule, press <b>✍ Prove it</b>.</p>
    <p class="small" style="margin:8px 0 4px">${['proven','improving','steady','weak','none'].map(k=>`${EV_LBL[k][0]} <b>${cnt(k)}</b>`).join(' · ')}</p>
    <div class="row small">Sort: ${[['need','Needs work first'],['prio','Assessment priority'],['gain','Most improved'],['cat','By topic']].map(([k,l])=>`<button class="chip" data-rs="${k}" style="${rSort===k?'outline:2px solid var(--accent)':''}">${l}</button>`).join('')}
     <span style="margin-left:auto"></span><button class="btn${rQuiz?'':' secondary'} small" id="rquiz">${rQuiz?'✓ Quiz me (on)':'🙈 Quiz me'}</button><button class="btn secondary small" id="ropen">${rOpen?'Hide answers':'Show all answers'}</button><button class="btn secondary small" id="rprint">🖨 Print cheat sheet</button></div>
    <div class="row" style="margin-top:6px">${rFocus?`<button class="chip on" data-rc="all">✕ Showing ${rFocus.length} rule${rFocus.length>1?'s':''} from the study guide: show all</button>`:['all',...rCats()].map(c=>`<button class="chip rmchip" data-rc="${esc(c)}" style="${c==='all'?'':`--rc:var(${rmCat(c)[1]});`}${rCat===c?'outline:2px solid var(--accent)':''}">${c==='all'?'All topics':rmCat(c)[0]+' '+esc(c)}</button>`).join('')}</div></div>
   <h2 class="printonly">SLE Written: rules to memorise (Fast Forward French)</h2>
   ${groups.map(([c,L])=>L.length?`${c?`<h2 class="rmcat" style="--rc:var(${rmCat(c)[1]})">${rmCat(c)[0]} ${esc(c)}</h2>`:''}${L.map(card).join('')}`:'').join('')}`;
  wordify($app); bindRefTabs(); bindGuideBtns($app);
  $app.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>{rCat=b.dataset.rc; rFocus=null; reference();});
  $app.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>{rSort=b.dataset.rs; reference();});
  document.getElementById('ropen').onclick=()=>{rOpen=!rOpen;reference();};
  document.getElementById('rquiz').onclick=()=>{rQuiz=!rQuiz; if(rQuiz) rOpen=false; reference();};
  document.getElementById('rprint').onclick=()=>{rOpen=true;rQuiz=false;reference();setTimeout(()=>window.print(),100);};
}
// Bescherelle
let cj={mode:'verb',verb:'être',tense:'present',test:null,tTense:'present',tSet:'all'};
const TN={present:'Présent',imparfait:'Imparfait',pc:'Passé composé',pqp:'Plus-que-parfait',futur:'Futur simple',futant:'Futur antérieur',cond:'Conditionnel présent',condp:'Conditionnel passé',subj:'Subjonctif présent'};
const CJ_TEST=['present','imperatif','pc','imparfait','pqp','futur','futant','cond','condp','subj'];
// Verb groups for the Bescherelle: the core list, plus every verb saved in 📖 Vocabulaire.
const myVerbs=()=>[...new Set(S.words.filter(e=>wordPos(e)==='verb').map(e=>verbHead(e)||e.w.toLowerCase()))];
const conjGroups=()=>{ const core=new Set(G.conj.groups.flatMap(g=>g[1])), mine=myVerbs().filter(v=>!core.has(v)); return mine.length?[...G.conj.groups,['★ My verbs (from Vocabulaire)',mine]]:G.conj.groups; };
const allVerbs=()=>[...new Set(conjGroups().flatMap(g=>g[1]))];
function vocVerbs(){ wbTab='verbs'; if(view!=='words'){ go('words'); return; } words(); }
function openVerb(v,mode,tense){ if(v)cj.verb=v; cj.mode=mode||'verb'; if(tense)cj.tense=tense; wbTab='verbs'; go('words'); window.scrollTo(0,0); }
const reflOf=(i,inf)=>{ const r=['me','te','se','nous','vous','se'][i]; return /^[aeiouéèêâîôûh]/i.test(inf)&&r.length===2?r[0]+"'"+inf:r+' '+inf; };
const PRE_RE=/^((?:que |qu')?(?:je |j'|tu |il |elle |on |nous |vous |ils |elles )(?:me |te |se |nous |vous |m'|t'|s')?)/;
function splitForm(f){ const m=f.match(PRE_RE); return m?[m[1],f.slice(m[1].length)]:['',f]; }
function conjForms(v,k){ // → {rows:[[label, form]], note}
  const c=LK&&LK.conjugate(v); if(!c) return null;
  const pron=/^(se |s')/.test(c.infinitive), bare=c.infinitive.replace(/^(se |s')/,'');
  if(TN[k]){ const t=c.tenses.find(x=>x[0]===TN[k]); return {rows:t[1].map((f,i)=>[LK.PERSONS[i],f]).filter(x=>x[1])}; }
  const pres=c.tenses[0][1];
  if(k==='imperatif'){
    if(c.impersonal||/^(pouvoir|falloir|valoir)$/.test(bare)) return {rows:[],note:'No imperative for this verb.'};
    const irr={'être':['sois','soyons','soyez'],'avoir':['aie','ayons','ayez'],'savoir':['sache','sachons','sachez'],'vouloir':['veuille','veuillons','veuillez']}[bare];
    let f=irr||[1,3,4].map(i=>splitForm(pres[i])[1]);
    if(!irr&&(/er$/.test(bare)||/es$/.test(f[0]))) f[0]=f[0].replace(/s$/,'');
    if(pron) f=[f[0]+'-toi',f[1]+'-nous',f[2]+'-vous'];
    return {rows:[['(tu)',f[0]],['(nous)',f[1]],['(vous)',f[2]]],note:'Negative: ne + verb + pas'+(pron?' (ne t\'occupe pas)':'')+'.'};
  }
  if(k==='proche'){ if(c.impersonal) return {rows:[['futur proche','il va falloir'],['passé récent','il vient de falloir']]};
    const al=['vais','vas','va','allons','allez','vont'], ve=['viens','viens','vient','venons','venez','viennent'], S0=['je','tu','il','nous','vous','ils'];
    return {rows:S0.map((p,i)=>{const inf=pron?reflOf(i,bare):bare, de=/^[aeiouéèêâîôûh]/i.test(inf)?"d'":'de '; return [p,`${p} ${al[i]} ${inf} · ${p==='je'?'je':p} ${ve[i]} ${de}${inf}`];}),note:'futur proche (aller + infinitive) · passé récent (venir de + infinitive)'}; }
  if(k==='ppr'){ const ae=c.aux==='être', pp=c.pp, INV=new Set(['été','pu','fallu','ri','souri','plu','valu','dormi','menti','nui']);
    const agr=INV.has(pp)?'invariable':pp==='dû'?'due, dus, dues':/[sx]$/.test(pp)?pp+'e, '+pp+'es':pp+'e, '+pp+'s, '+pp+'es';
    return {rows:[['participe présent',c.ppr||'—'],['gérondif',c.ppr?'en '+(pron?(/^[aeiouéèêâîôûh]/i.test(c.ppr)?"s'":'se '):'')+c.ppr:'—'],['participe passé',pp+' ('+agr+')'],['infinitif passé',(pron?"s'":'')+(ae?'être ':'avoir ')+pp+(ae?'(e)(s)':'')]],note:'Auxiliary: '+c.aux+'.'}; }
  return null;
}
const tenseCard=(v,t)=>{ const r=conjForms(v,t.k); if(!r) return '';
  return `<div class="cjc"><div class="cjh"><span class="lvb lv${t.lv}" style="width:18px;height:18px;line-height:18px;font-size:11px">${t.lv}</span> ${esc(t.name)}</div>${r.rows.map(([p,f])=>`<div class="cjr">${/^\(|^part|^gér|^inf/.test(p)?`<span class="muted small">${esc(p)}</span> `:''}${esc(f)}</div>`).join('')}${r.note?`<div class="small muted">${esc(r.note)}</div>`:''}</div>`; };
function conjView(){
  const T=G.conj.tenses, tk=k=>T.find(t=>t.k===k)||T[0];
  const modeChips=`<div class="row">${[['verb','By verb (Bescherelle page)'],['tense','By tense'],['test','✏ Test me']].map(([k,l])=>`<button class="btn ${cj.mode===k?'':'secondary'} small" data-cm="${k}">${l}</button>`).join('')}</div>`;
  const verbChips=sel=>conjGroups().map(([g,vs])=>`<div class="small muted" style="margin-top:6px">${esc(g)}</div><div>${vs.map(v=>`<button class="chip" data-cv="${esc(v)}" style="${sel===v?'outline:2px solid var(--accent)':''}">${esc(v)}</button>`).join('')}</div>`).join('');
  const tenseChips=(sel,list,attr)=>`<div class="row">${list.map(k=>{const t=tk(k);return `<button class="chip" data-${attr}="${k}" style="${sel===k?'outline:2px solid var(--accent)':''}">${esc(t.name)}</button>`;}).join('')}</div>`;
  let body='';
  if(cj.mode==='verb'){
    const c=LK&&LK.conjugate(cj.verb);
    body=`<div class="card"><h3 style="margin-top:0">Pick a verb</h3>${verbChips(cj.verb)}<div class="row" style="margin-top:10px"><input id="cjin" placeholder="…or type any verb (e.g. prévoir, se rendre)" style="flex:1;min-width:200px;padding:7px 10px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);font:inherit"><button class="btn small" id="cjgo">Show</button></div></div>
     <div class="card"><div class="row"><h2 style="margin:0">${esc(c?c.infinitive:cj.verb)}</h2>${c?`<span class="muted">${esc(c.kind)}${c.family?' (like '+esc(c.family)+')':''} · auxiliary <b>${esc(c.aux)}</b> · past participle <b>${esc(c.pp)}</b></span>`:''}</div>
      ${c?`${c.note?`<p class="small muted">${esc(c.note)}</p>`:''}<div class="cjgrid">${T.map(t=>tenseCard(cj.verb,t)).join('')}</div>`:'<p>This verb isn\'t in the offline conjugator. Check the spelling, or use the 🔎 Lookup links.</p>'}</div>`;
  } else if(cj.mode==='tense'){
    const t=tk(cj.tense);
    body=`<div class="card"><h3 style="margin-top:0">Pick a tense</h3>${tenseChips(cj.tense,T.map(x=>x.k),'ct')}</div>
     <div class="card"><div class="row"><span class="lvb lv${t.lv}">${t.lv}</span><h2 style="margin:0">${esc(t.name)}</h2><span class="muted">${esc(t.en)}</span></div>
      <div class="rule"><b>How to form it (FFF):</b> ${esc(t.rule)}<br><b>Used for:</b> ${esc(t.use)}</div>
      <div class="cjgrid" style="margin-top:12px">${allVerbs().map(v=>{const r=conjForms(v,t.k); return r&&r.rows.length?`<div class="cjc"><div class="cjh"><a href="#" data-cvv="${esc(v)}">${esc(v)}</a></div>${r.rows.map(([p,f])=>`<div class="cjr">${/^\(|^part|^gér|^inf/.test(p)?`<span class="muted small">${esc(p)}</span> `:''}${esc(f)}</div>`).join('')}</div>`:'';}).join('')}</div></div>`;
  } else {
    if(!cj.test) cjNewTest();
    const X=cj.test, t=tk(X.tense), done=X.checked;
    const score=done?X.items.reduce((a,it)=>a+it.rows.filter(r=>r.ok).length,0):0, total=X.items.reduce((a,it)=>a+it.rows.length,0);
    body=`<div class="card"><h3 style="margin-top:0">Test yourself: type the forms</h3>
      <div class="small muted">Tense</div>${tenseChips(cj.tTense,CJ_TEST,'tt')}
      <div class="small muted" style="margin-top:6px">Verbs</div><div class="row">${[['all','All verbs'],...conjGroups().map(g=>[g[0],g[0]])].map(([k,l])=>`<button class="chip" data-ts="${esc(k)}" style="${cj.tSet===k?'outline:2px solid var(--accent)':''}">${esc(l)}</button>`).join('')}</div>
      <div class="rule"><b>${esc(t.name)}:</b> ${esc(t.rule)}</div></div>
     <div class="card"><div class="cjgrid">${X.items.map((it,a)=>`<div class="cjc"><div class="cjh">${esc(it.v)}</div>${it.rows.map((r,b)=>`<div class="cjr cjt"><span class="muted small">${esc(r.pre||r.label)}</span><input data-ti="${a}-${b}" value="${esc(r.typed||'')}" ${done?'disabled':''} autocomplete="off" autocapitalize="off" spellcheck="false" class="${done?(r.ok?'okin':'badin'):''}">${done&&!r.ok?`<div class="small cjfix">→ <b>${esc(r.ans)}</b>${r.acc?' (check the accents)':''}</div>`:''}</div>`).join('')}</div>`).join('')}</div>
      <div class="row" style="margin-top:12px">${done?`<span class="stat">${score}/${total}</span><button class="btn" id="tnew">🔁 New set</button>`:`<button class="btn" id="tcheck">✓ Check</button><span class="small muted">Accents count (they do on the test). For être verbs, « allé », « allée » or « allé(e) » are all accepted.</span>`}</div></div>`;
  }
  $app.innerHTML=wbTabs()+`<div class="card"><h2>📚 Verbs: your Bescherelle</h2><p class="small">The tenses you need for the Written test, with the Fast Forward French formation rule for each, for ${allVerbs().length} key verbs (auxiliaries, regular models, semi-auxiliaries, common irregulars, spelling-change verbs, pronominal verbs). Any other verb can be typed in. Then <b>✏ Test me</b> to drill them from memory.</p>${modeChips}</div>${body}`;
  bindWbTabs(); wordify($app.querySelector('.cjgrid')||document.createElement('div'));
  $app.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{cj.mode=b.dataset.cm;vocVerbs();});
  $app.querySelectorAll('[data-cv]').forEach(b=>b.onclick=()=>{cj.verb=b.dataset.cv;vocVerbs();});
  $app.querySelectorAll('[data-cvv]').forEach(a=>a.onclick=e=>{e.preventDefault();cj.verb=a.dataset.cvv;cj.mode='verb';vocVerbs();window.scrollTo(0,0);});
  $app.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{cj.tense=b.dataset.ct;vocVerbs();});
  $app.querySelectorAll('[data-tt]').forEach(b=>b.onclick=()=>{cj.tTense=b.dataset.tt;cjNewTest();vocVerbs();});
  $app.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>{cj.tSet=b.dataset.ts;cjNewTest();vocVerbs();});
  const inp=document.getElementById('cjin'); if(inp){ const run=()=>{const v=inp.value.trim().toLowerCase(); if(v){cj.verb=v;vocVerbs();}}; document.getElementById('cjgo').onclick=run; inp.onkeydown=e=>{if(e.key==='Enter')run();}; }
  const ck=document.getElementById('tcheck'); if(ck) ck.onclick=cjCheck;
  const tn=document.getElementById('tnew'); if(tn) tn.onclick=()=>{cjNewTest();vocVerbs();};
  $app.querySelectorAll('[data-ti]').forEach(i=>{ i.oninput=()=>{const [a,b]=i.dataset.ti.split('-').map(Number); cj.test.items[a].rows[b].typed=i.value;}; i.onkeydown=e=>{ if(e.key==='Enter'){ const all=[...$app.querySelectorAll('[data-ti]')], n=all.indexOf(i); if(n<all.length-1) all[n+1].focus(); else cjCheck(); } }; });
  const first=$app.querySelector('[data-ti]:not([disabled])'); if(first&&cj.mode==='test') first.focus({preventScroll:true});
}
function cjNewTest(){
  const set=cj.tSet==='all'?allVerbs():(conjGroups().find(g=>g[0]===cj.tSet)||[0,allVerbs()])[1];
  const pool=fy(set.filter(v=>{const r=conjForms(v,cj.tTense);return r&&r.rows.length;})).slice(0,cj.tTense==='imperatif'?6:4);
  cj.test={tense:cj.tTense,checked:false,items:pool.map(v=>({v,rows:conjForms(v,cj.tTense).rows.map(([label,f])=>{ if(cj.tTense==='imperatif') return {label,pre:label,ans:f}; const [pre,ans]=splitForm(f); return {label,pre:pre.trim()||label,ans}; })}))};
}
function cjCheck(){
  const X=cj.test; if(!X||X.checked)return;
  const norm=x=>String(x||'').toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ').trim(), strip=x=>x.normalize('NFD').replace(/[̀-ͯ]/g,'');
  const rx=ans=>new RegExp('^'+ans.split(/(\(e\)|\(s\))/).map(p=>p==='(e)'?'(?:e|\\(e\\))?':p==='(s)'?'(?:s|\\(s\\))?':p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('')+'$');
  for(const it of X.items) for(const r of it.rows){ const t=norm(r.typed), a=norm(r.ans); r.ok=rx(a).test(t); r.acc=!r.ok&&!!t&&rx(strip(a)).test(strip(t)); }
  X.checked=true; vocVerbs();
}

// ---------- 🎯 Test strategy tab: question types, reading strategies, oral prep (content in reference.js, topics.js, oral_prep.js) ----------
let stTab='types', orSec='prep', orq=null;
const O=window.SLE_ORAL||null;
function stratTabs(){refTab='strategy'; return refTabs()+`<div class="row" style="margin-bottom:12px">${[['types','✍ Question types'],['reading','📖 Reading strategies'],['oral','🗣 Oral test prep']].map(([k,l])=>`<button class="btn ${stTab===k?'':'secondary'}" data-st="${k}">${l}</button>`).join('')}</div>`;}
function bindStratTabs(){ bindRefTabs(); $app.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{stTab=b.dataset.st;orq=null;stratView();window.scrollTo(0,0);}); }
function stratView(){ if(stTab==='reading') return readingCards(); if(stTab==='oral') return oralView(); return strategy(); }
function topicCardsHTML(t){ return Object.entries(TOPICS).filter(([,v])=>t==='reading'?v.test==='reading':(v.test==='written'||v.test==='both')).map(([k,v])=>{const c=BANK.filter(q=>q.topic===k).length;
  return `<details class="card" style="padding:12px 16px"><summary><b>${esc(v.name)}</b> <span class="muted small">(${c} questions)</span></summary><div class="rule">${v.card}</div>${c?`<button class="btn secondary small" style="margin-top:8px" data-k="${k}">Practise this topic</button>`:''}${(window.LESSONS||[]).filter(l=>l.topic===k).map(l=>` <button class="btn small" style="margin-top:8px" data-lesson="${l.id}">🎓 Learn: ${esc(l.name)}</button>`).join('')}</details>`;}).join(''); }
function bindTopicCards(){
  $app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>startQuiz(smartPick(q=>q.topic===b.dataset.k,10),'practice','Drill: '+topicName(b.dataset.k)));
  $app.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>{lq=null;lStep={id:b.dataset.lesson,i:0};go('learn');});
}
function readingCards(){
  $app.innerHTML=stratTabs()+`<div class="card"><h2>📖 Reading strategies</h2><p class="small muted">One card per type of reading question: how to approach it and the usual traps. Open a card, then practise that type. For the full walk-through of each question type, see ✍ Question types.</p></div>${topicCardsHTML('reading')}`;
  bindStratTabs(); bindTopicCards();
}
// Reference → 🔗 Tools: off-site resources. Add more entries here: [name, url, what it's for, best used for]
const SLE_TOOLS=[
  ['Lawless French','https://www.lawlessfrench.com/','Free French grammar, vocabulary and pronunciation lessons by Laura Lawless, with short explanations, many examples and self-correcting tests.','Look up a grammar point in more depth (e.g. subjonctif, pronoms, accord du participe passé), then try its quiz. The grammar section matches the Written test topics.'],
];
function toolsView(){
  $app.innerHTML=refTabs()+`<div class="card"><h2>🔗 Tools: off-site resources</h2><p class="small muted">Websites worth using alongside the app. They open in a new tab and need internet.</p></div>`+
    SLE_TOOLS.map(([n,u,d,use])=>`<div class="card"><h3 style="margin-top:0"><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a></h3><p class="small muted" style="margin-top:-6px">${esc(u.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,''))}</p><p>${esc(d)}</p>${use?`<p class="small"><b>Use it for:</b> ${esc(use)}</p>`:''}</div>`).join('');
  bindRefTabs();
}
function ruleCardsView(){ // Reference → 📏 Rule cards (written)
  $app.innerHTML=refTabs()+`<div class="card"><h2>📏 Rule cards: Written expression</h2><p class="small muted">The short rule card ("fiche") for each written topic; the same card appears after you miss a question on that topic. For the full Fast Forward French rules and memory aids, see 🧠 Rules to memorise.</p></div>${topicCardsHTML('written')}`;
  bindRefTabs(); bindTopicCards();
}
// Oral prep
function orState(id){ return (S.oral||{})[id]; }
function orRate(id,g){ S.oral=S.oral||{}; const o=S.oral[id]||{n:0}; o.n++; o.g=g; o.t=Date.now(); S.oral[id]=o; save(); }
const orItems=()=>O?[...O.questions.map(x=>({...x,kind:'q'})),...O.roleplays.map(x=>({...x,kind:'r',q:x.prompt,cat:'Role play'}))]:[];
const orBadge=id=>{const o=orState(id); return o?`<span class="pill ${o.g===2?'':'psc'}" title="Practised ${o.n} time${o.n>1?'s':''}">${['😬 hard','🙂 OK','😀 fluent'][o.g]} · ${o.n}×</span>`:'';};
function oralView(){
  if(!O){ $app.innerHTML=stratTabs()+'<div class="card">Oral prep content missing (oral_prep.js).</div>'; bindStratTabs(); return; }
  if(orq) return orq.done?orDone():orCard();
  const secs=[['prep','How the test works'],['errors','Your frequent errors'],['questions','Interview questions'],['roleplays','Role plays'],['phrases','Useful phrases']];
  const lines=a=>`<div class="refex">${a.map(s=>`<div class="wctx">${esc(s)}</div>`).join('')}</div>`;
  let body='';
  if(orSec==='prep') body=`<div class="card"><h2>How the oral test works</h2>${O.about.map(p=>`<p>${esc(p)}</p>`).join('')}</div>
    <div class="card"><h2>The 5 criteria (and where you stood on 13 Nov)</h2><table class="sk">${O.criteria.map(([c,d])=>`<tr><td style="width:34%"><b>${esc(c)}</b></td><td class="small">${esc(d)}</td></tr>`).join('')}</table><p class="small muted">${esc(O.criteriaNote)}</p></div>
    <div class="card"><h2>How to answer</h2>${O.method.map(([h,d])=>`<h3>${esc(h)}</h3><p style="margin:0">${esc(d)}</p>`).join('')}</div>
    <div class="card"><h2>During the test (FFF tips)</h2><ul>${O.tips.map(([h,d])=>`<li><b>${esc(h)}:</b> ${esc(d)}</li>`).join('')}</ul>
     <h3>Links</h3><ul>${O.links.map(([l,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join('')}</ul></div>`;
  else if(orSec==='errors') body=`<div class="card"><h2>Your frequent errors (from your own notes)</h2><p class="small">These come from your practice answers in <i>Les Conversations</i>. Fixing them is quick to do and counts on every criterion. Cover the right-hand column and correct each one out loud, or use <b>🎤 Drill my errors</b>.</p><button class="btn" id="orerr">🎤 Drill my errors</button>
    <table style="margin-top:10px">${O.errors.map(([w,r,y])=>`<tr><td style="width:40%"><span class="badc">✗ ${esc(w)}</span></td><td><b class="okc">✓ ${esc(r)}</b><div class="small muted">${esc(y)}</div></td></tr>`).join('')}</table></div>`;
  else if(orSec==='questions'||orSec==='roleplays'){
    const L=orSec==='questions'?O.questions:O.roleplays, cats=[...new Set(L.map(x=>x.cat||'Role play'))];
    body=`<div class="card"><h2>${orSec==='questions'?'Interview questions':'Role plays (situations)'}</h2><p class="small">Model answers built from your notes, in corrected French. <b>Don't memorise them word for word</b> (assessors notice): take the ideas and the structures, and say it your own way. Click a question to see the model.</p>
     <button class="btn" id="orgo">🎤 Practise out loud (${L.length})</button></div>
     ${cats.map(c=>`<h2 style="margin:16px 0 8px">${esc(c)}</h2>${L.filter(x=>(x.cat||'Role play')===c).map(x=>`<details class="card refc rcard"><summary>${x.lv?`<span class="lvb lv${x.lv}">${x.lv}</span> `:''}<b>${esc(x.title||x.q)}</b> ${orBadge(x.id)}${x.title?`<div class="small" style="margin:4px 0 0"><i>${esc(x.prompt)}</i></div>`:''}</summary>${lines(x.a)}<div class="rule small"><b>💡 Structures to use:</b> ${esc(x.tip)}</div></details>`).join('')}`).join('')}
     ${orSec==='roleplays'?`<h2 style="margin:16px 0 8px">Best and worst (useful for descriptions and opinions)</h2>${O.bestworst.map(b=>`<div class="card"><h3 style="margin-top:0">${esc(b.topic)}</h3><div class="grid" style="gap:10px"><div><b class="okc">Le meilleur</b>${lines(b.best)}</div><div><b class="badc">Le pire</b>${lines(b.worst)}</div></div></div>`).join('')}`:''}`;
  } else body=O.phrases.map(p=>`<div class="card"><h3 style="margin-top:0">${esc(p.h)}</h3><table class="sk">${p.items.map(([f,e])=>`<tr><td class="wctx" style="width:55%">${esc(f)}</td><td class="small muted">${esc(e)}</td></tr>`).join('')}</table></div>`).join('');
  const done=orItems().filter(x=>orState(x.id)).length;
  $app.innerHTML=stratTabs()+`<div class="card"><h2>🗣 Oral test prep</h2><p class="small">Built from your <i>Les Conversations</i> notes (oral test prep, phrases utiles, dialogue flashcards, conversations) and the Fast Forward French <i>Fast Track oral</i> manuals. Practised: ${done}/${orItems().length} questions and role plays.</p>
    <div class="row">${secs.map(([k,l])=>`<button class="chip" data-os="${k}" style="${orSec===k?'outline:2px solid var(--accent)':''}">${l}</button>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn" id="ormix">🎤 Practise a mix (8 prompts)</button></div></div>${body}`;
  wordify($app); bindStratTabs();
  $app.querySelectorAll('[data-os]').forEach(b=>b.onclick=()=>{orSec=b.dataset.os;oralView();});
  const on=(id,f)=>{const el=document.getElementById(id);if(el)el.onclick=f;};
  on('ormix',()=>{ const it=orItems(), never=fy(it.filter(x=>!orState(x.id))), hard=fy(it.filter(x=>orState(x.id)&&orState(x.id).g<2)), rest=fy(it.filter(x=>orState(x.id)&&orState(x.id).g===2)); orStart([...hard,...never,...rest].slice(0,8),'Oral practice: mix'); });
  on('orgo',()=>orStart(fy(orSec==='questions'?orItems().filter(x=>x.kind==='q'):orItems().filter(x=>x.kind==='r')),orSec==='questions'?'Interview questions':'Role plays'));
  on('orerr',()=>orStart(fy(O.errors.map((e,i)=>({id:'err-'+i,kind:'e',q:e[0],a:[e[1]],tip:e[2],cat:'Fix the error'}))),'Fix your frequent errors'));
}
function orStart(list,title){ orq={list,i:0,show:false,t0:Date.now(),title,ratings:[]}; oralView(); window.scrollTo(0,0); }
function orCard(){
  const x=orq.list[orq.i], err=x.kind==='e';
  $app.innerHTML=stratTabs()+`<div class="card"><div class="row"><h2 style="margin:0;margin-right:auto">🎤 ${esc(orq.title)}</h2><span class="muted">${orq.i+1} / ${orq.list.length}</span></div>${bar(orq.i/orq.list.length)}</div>
   <div class="card refc"><div class="row"><span class="pill">${esc(x.cat||'')}</span>${x.lv?`<span class="lvb lv${x.lv}">${x.lv}</span>`:''}${err?'':orBadge(x.id)}<span id="ortimer" class="muted small" style="margin-left:auto"></span></div>
    ${err?`<p class="small muted" style="margin:10px 0 4px">This sentence has a mistake. Say the correct version out loud.</p><div class="passage" style="font-size:18px"><span class="badc">✗</span> ${esc(x.q)}</div>`
     :`${x.title?`<h3 style="margin:10px 0 4px">${esc(x.title)}</h3>`:''}<div class="passage" style="font-size:18px">${esc(x.q)}</div>
      <p class="small muted">Answer out loud for 45–90 seconds: <b>answer → explain (parce que…) → a specific example</b>, and try to use past, present and future. Then compare with the model.</p>`}
    ${orq.show?`<h3>${err?'Correct French':'Model answer (ideas to make your own)'}</h3><div class="refex">${x.a.map(s=>`<div class="wctx">${esc(s)}</div>`).join('')}</div><div class="rule small"><b>${err?'Why':'💡 Structures'}:</b> ${esc(x.tip)}</div>
      <p class="small muted" style="margin:10px 0 4px">How did it go?</p><div class="row">${['😬 Hard: I got stuck','🙂 OK: some hesitation','😀 Fluent'].map((l,g)=>`<button class="btn ${g===2?'':'secondary'}" data-og="${g}">${g+1} · ${l}</button>`).join('')}</div>`
     :`<button class="btn" id="orshow">Show the ${err?'correction':'model answer'}</button>`}
    <div class="row" style="margin-top:14px"><span class="kbd">Space = show · 1–3 = rate</span><button class="btn secondary small" id="orquit" style="margin-left:auto">End</button></div></div>`;
  wordify($app.querySelector('.refc')); bindStratTabs();
  clearInterval(orCard.tm); const t0=Date.now(); orCard.tm=setInterval(()=>{const el=document.getElementById('ortimer'); if(!el||orq&&orq.show){clearInterval(orCard.tm);return;} el.textContent='⏱ '+Math.floor((Date.now()-t0)/1000)+' s';},1000);
  const s=document.getElementById('orshow'); if(s) s.onclick=()=>{orq.show=true;orCard();};
  $app.querySelectorAll('[data-og]').forEach(b=>b.onclick=()=>orGrade(+b.dataset.og));
  document.getElementById('orquit').onclick=()=>{orq.done=true;oralView();};
}
function orGrade(g){ if(!orq||!orq.show)return; const x=orq.list[orq.i]; if(x.kind!=='e') orRate(x.id,g); orq.ratings.push([x,g]); orq.show=false; if(orq.i<orq.list.length-1) orq.i++; else orq.done=true; oralView(); window.scrollTo(0,0); }
function orDone(){
  const r=orq.ratings, hard=r.filter(([,g])=>g===0);
  $app.innerHTML=stratTabs()+`<div class="card"><h2>Session done</h2><div class="stat">${r.filter(([,g])=>g===2).length} / ${r.length} <span class="muted" style="font-size:18px">fluent</span></div>
   ${hard.length?`<h3>Practise these again</h3><ul>${hard.map(([x])=>`<li>${esc(x.title||x.q)}</li>`).join('')}</ul>`:''}
   <p class="small muted">Tip: record yourself on your phone and listen back. Check for « ça + verbe », self-corrections, and whether you gave a concrete example.</p>
   <div class="row"><button class="btn" id="oragain">🎤 Another mix</button><button class="btn secondary" id="orback">Back to oral prep</button></div></div>`;
  bindStratTabs();
  document.getElementById('oragain').onclick=()=>{orq=null; oralView(); document.getElementById('ormix').click();};
  document.getElementById('orback').onclick=()=>{orq=null; oralView();};
}
document.addEventListener('keydown',e=>{
  if(view!=='strat'||stTab!=='oral'||!orq||orq.done||e.target.tagName==='INPUT'||document.getElementById('lk'))return;
  if(!orq.show&&(e.key===' '||e.key==='Enter')){e.preventDefault();orq.show=true;orCard();}
  else if(orq.show&&/^[1-3]$/.test(e.key)) orGrade(+e.key-1);
});
// FFF vocabulary → Vocabulaire (word bank), once per version; words you deleted stay deleted
function importFFFVocab(){
  const V=window.SLE_FFF_VOCAB; if(!V||S.vocabFFF===1) return;
  const have=new Set(S.words.map(e=>e.w.toLowerCase())), t=Date.now(); let n=0;
  for(const [fr,en,grp] of V){ const k=fr.toLowerCase(); if(have.has(k)||S.del[k]) continue; S.words.push({w:fr,form:'',ctx:'',qid:'',note:en,t:t-n,box:0,src:'FFF',grp}); have.add(k); n++; }
  S.vocabFFF=1; save();
}

// Reference → 🧩 Sentence structure (content in learn_struct.js)
function structView(){
  const SS=window.SLE_STRUCT||[], ls=['s-nature','s-fonction','s-prop'].filter(id=>LB[id]);
  $app.innerHTML=refTabs()+`<div class="card"><h2>🧩 Sentence structure: how a French sentence is built</h2>
    <p class="small">What each word <b>is</b> (its class, shown by colour) and what <b>job</b> it does (its function, shown by underline), the order words go in, and how clauses fit together. All the examples are checked by hand. Then practise with the lessons, or analyse your own sentence at the bottom.</p>
    <div class="row">${SS.map(x=>`<button class="chip" data-sj2="${x.id}">${esc(x.h.replace(/^\d+\.\s*/,''))}</button>`).join('')}${window.SLE_GLOSS?'<button class="chip" data-sj2="gloss">📖 Glossary</button>':''}</div>
    <div class="row" style="margin-top:10px">${ls.map(id=>`<button class="btn small" data-glesson="${id}">🎓 ${esc(LB[id].name.replace(/^🧩\s*/,''))}</button>`).join(' ')}</div></div>
   ${SS.map(x=>`<div class="card refc" id="ss-${x.id}"><h2>${esc(x.h)}</h2>${x.html}</div>`).join('')}
   ${window.SLE_GLOSS?`<div class="card refc" id="ss-gloss"><h2>📖 Glossary: every grammar term in the labels</h2><p class="small muted">Click a term anywhere in an analysis label to jump to its definition. Click an example word for its label.</p>${Object.entries(window.SLE_GLOSS.entries).map(([k,e])=>`<div class="glrow" id="gl-${k}"><b>${esc(e.t)}</b> · ${e.dh||esc(e.d)}${e.ex&&window.SLE_ANALYSE?`<div class="wctx-an">${window.SLE_ANALYSE.mark(e.ex)}</div>`:''}</div>`).join('')}</div>`:''}
   <div class="card"><h2>🔍 Analyse your own sentence</h2><p class="small muted">Type or paste any French sentence. This one is automatic: word classes are usually right, functions are a best guess.</p>
    <textarea id="ssin" rows="2" style="width:100%;font:inherit;padding:8px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink)" placeholder="Ex. : Les dossiers que la directrice a signés seront envoyés demain."></textarea>
    <div class="row" style="margin-top:6px"><button class="btn" id="ssgo">🔍 Analyse</button></div><div id="ssout"></div></div>`;
  bindRefTabs(); bindGuideBtns($app);
  $app.querySelectorAll('[data-sj2]').forEach(b=>b.onclick=()=>{const el=document.getElementById('ss-'+b.dataset.sj2); if(el&&el.scrollIntoView) el.scrollIntoView({behavior:'smooth',block:'start'});});
  const run=()=>{ const t=document.getElementById('ssin').value.trim(); const out=document.getElementById('ssout'); out.innerHTML=''; if(!t) return; const b=window.SLE_ANALYSE.box(t); if(b) out.appendChild(b); };
  document.getElementById('ssgo').onclick=run; document.getElementById('ssin').onkeydown=e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); run(); } };
}
// Glossary "go to" links (glossary.js dispatches sle-goto)
window.addEventListener('sle-goto',e=>{ const {kind,id}=e.detail||{}; const scroll=el=>{ if(el&&el.scrollIntoView) setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'start'}),30); };
  if(kind==='tense'){ openVerb(null,'tense',id); }
  else if(kind==='rule'){ const r=RB[id]; rFocus=null; rCat=r?r.cat:'all'; refTab='rules'; go('reference'); const el=document.getElementById('rc-'+id); if(el){ el.open=true; el.classList.add('glflash'); scroll(el); } }
  else if(kind==='struct'||kind==='gloss'){ refTab='struct'; go('reference'); const el=document.getElementById(kind==='gloss'?'gl-'+id:'ss-'+id); if(el){ el.classList.add('glflash'); scroll(el); } }
});
// ---------- 🔍 Sentence analysis buttons (analyse.js) ----------
function anSentence(q){ // the sentence being tested, with the right answer in the blank
  const ans=q.opts[q.a-1];
  if(q.test==='reading') return ans&&ans.split(/\s+/).length>=5?ans:null;
  if(isErrId(q)){ const t=(q.passage||q.q||'').replace(/\*\*/g,'').replace(/\s*\((?:\d+|Question \d+)\)/g,''); const s1=t.split(/(?<=[.!?])\s+/).find(x=>x.split(/\s+/).length>=4); return s1||null; }
  const n=blankNum(q); const pm=n!=null?`(${n}) ____`:'____';
  let text=(q.passage&&q.passage.includes(pm))?q.passage:(q.q&&q.q.includes('____')?q.q:null); if(!text) return null;
  const mk=text.includes(pm)?pm:'____';
  const s1=text.split(/(?<=[.!?])\s+/).find(x=>x.includes(mk)); if(!s1) return null;
  return s1.replace(mk,ans.replace(/^—$/,'')).replace(/\(\d+\)\s*____/g,'…').replace(/____/g,'…').replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
}
const anButton=(text,label)=>window.SLE_ANALYSE&&text?`<div class="anrow"><button class="chip anbtn" data-an="${esc(text)}">🔍 ${label||'Analyse the sentence'}</button></div>`:'';
function anToggle(btn,text){
  const nx=btn.nextElementSibling; if(nx&&nx.classList.contains('an')){ nx.remove(); btn.classList.remove('an-on'); return; }
  const b=window.SLE_ANALYSE&&window.SLE_ANALYSE.box(text); if(!b) return; btn.after(b); btn.classList.add('an-on');
}
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.anbtn,.anmini'); if(!b) return; e.preventDefault(); e.stopPropagation(); anToggle(b,b.dataset.an); },true);
// a small 🔍 after every example sentence (rule cards, lessons, tense cards, oral model answers)
if(window.SLE_ANALYSE&&window.MutationObserver){ const addMini=()=>{ $app.querySelectorAll('.refex .wctx:not([data-anx])').forEach(el=>{ el.dataset.anx=1; if(el.querySelector('.anm')) return; const t=el.textContent.replace(/\s+/g,' ').trim(); if(t.split(' ').length<3) return; const b=document.createElement('button'); b.className='anmini noprint'; b.title='Analyse this sentence (word classes, subject, verb, complements)'; b.dataset.an=t; b.textContent='🔍 analyse'; el.after(b); }); };
  new MutationObserver(()=>addMini()).observe($app,{childList:true,subtree:true}); }

// ---------- 🚩 Reporting a doubtful question ----------
function flagQ(q,choice){
  const old=S.flags[q.id];
  const note=prompt(old?'Your report (clear the text to withdraw it):':'What seems wrong? (wrong answer key, two possible answers, a French error, a confusing explanation…)',old?old.note:'');
  if(note===null) return;
  if(!note.trim()){ delete S.flags[q.id]; } else S.flags[q.id]={t:Date.now(),note:note.trim(),choice:choice||null};
  save(); if(view==='quiz') renderQuiz();
}

// ---------- Verb-tense skill graph (written) ----------
// Each written question is tagged with the verb skill(s) its right answer tests, using the same analysis as the
// Verb check. Levels follow the PSC level descriptions: A = basic tenses, B = routine work writing, C = complex
// tense sequences, moods and agreements. Tags are precomputed in skills_written.js (computed here if missing).
const SKILLS=[
  ['present',"Présent de l'indicatif",'A'],['pc-avoir','Passé composé (avoir)','A'],['infinitive','Infinitif après un verbe / une préposition','A'],
  ['imparfait','Imparfait','B'],['futur','Futur simple','B'],['cond','Conditionnel présent','B'],['pc-etre','Passé composé (être) + accord','B'],
  ['subj','Subjonctif présent (il faut que, vouloir que…)','B'],['si-imp','Si + imparfait → conditionnel','B'],['pp-adj','Participe passé employé seul (accord)','B'],['ppr','Participe présent / gérondif','B'],
  ['pqp','Plus-que-parfait','C'],['fut-ant','Futur antérieur','C'],['cond-passe','Conditionnel passé','C'],['si-pqp','Si + plus-que-parfait → conditionnel passé','C'],
  ['subj-conj','Subjonctif après une conjonction (bien que, avant que…)','C'],['subj-passe','Subjonctif passé','C'],['cod','Accord du participe avec le COD placé avant','C'],
  ['pronominal','Verbes pronominaux (accord)','C'],['passive','Voix passive','C']];
const VERB_TOPICS=new Set(['subjunctive','si-clauses','conditional','tenses','conjugation','past-participle','pronominal-verbs','agreement','participles','infinitive','passive','error-id']);
function answerGroups(q){
  if(isErrId(q)){ const Q='(?:«\\s*([^»]{1,60}?)\\s*»|"([^"]{1,60}?)")'; const m=q.why.match(new RegExp(Q+'\\s*should be\\s*'+Q,'i'));
    if(!m) return []; const bad=m[1]||m[2], good=m[3]||m[4]; return disamb(q,LK.analyze(good),textBefore(q,bad)||'',good); }
  return disamb(q,LK.analyze(q.opts[q.a-1]));
}
function computeSkills(q){
  if(q.test!=='written'||!LK||!LK.analyze) return [];
  const verbish=VERB_TOPICS.has(q.topic)||(isErrId(q)&&/(subjonctif|subjunctive|conditionnel|conditional|futur|imparfait|participle|participe|indicative|indicatif|passé|tense|agree)/i.test(q.why));
  if(!verbish) return [];
  const out=new Set(), si=q.topic==='si-clauses'||/\bsi\b/i.test(textBefore(q)||'');
  for(const g of answerGroups(q)){
    const it=g.items[0]; if(!it) continue; const t=it.tense, ex=it.extra||'', pron=/^(se |s')/.test(g.inf), comp=/composé|parfait|antérieur|Conditionnel passé|Subjonctif passé/.test(t);
    if(g.passive) out.add('passive');
    if(pron&&comp) out.add('pronominal');
    if(/DIRECT OBJECT/.test(ex)) out.add('cod');
    if(t==='Présent') out.add('present');
    else if(t==='Passé composé') out.add(g.aux==='être'&&!pron?'pc-etre':pron?'pronominal':'pc-avoir');
    else if(t==='Imparfait'){ out.add('imparfait'); if(si) out.add('si-imp'); }
    else if(t==='Plus-que-parfait'){ out.add('pqp'); if(si) out.add('si-pqp'); }
    else if(t==='Futur simple') out.add('futur');
    else if(t==='Futur antérieur') out.add('fut-ant');
    else if(t==='Conditionnel présent'){ out.add('cond'); if(q.topic==='si-clauses') out.add('si-imp'); }
    else if(t==='Conditionnel passé'){ out.add('cond-passe'); if(q.topic==='si-clauses') out.add('si-pqp'); }
    else if(t==='Subjonctif présent') out.add(/because of « (bien|quoi|avant|moins|sans|jusqu|pourvu|crainte|peur|condition|en attendant)/i.test(ex)?'subj-conj':'subj');
    else if(t==='Subjonctif passé') out.add('subj-passe');
    else if(t==='Participe passé'){ if(!g.passive) out.add('pp-adj'); }
    else if(t==='Participe présent') out.add('ppr');
    else if(t==='Infinitif') out.add('infinitive');
  }
  // context the answer alone can't show: the conjunction before a subjunctive, an avoir before an agreeing participle
  const pre=(textBefore(q)||'').toLowerCase(), why=q.why||'';
  const CONJ=/(bien qu|quoiqu|pour qu|afin qu|avant qu|à moins qu|sans qu|jusqu'à ce qu|pourvu qu|à condition qu|de peur qu|de crainte qu|après qu)(e|')\s*(\S+\s+){0,5}$/i;
  if((out.has('subj')||out.has('subj-passe')||q.topic==='subjunctive')&&(CONJ.test(pre)||isErrId(q)&&/(bien que|quoique|pour que|afin que|avant que|à moins que|sans que|jusqu'à ce que|pourvu que|à condition que|de peur que|après que)/i.test(why))){ out.add('subj-conj'); out.delete('subj'); }
  if(/après qu/i.test(pre)) out.add('subj-conj');
  if(out.has('pp-adj')&&(/\b(a|ai|as|avons|avez|ont|avait|avais|avions|aviez|avaient|aura|aurai|aurons|auront|aurait|auraient|ayant|avoir)\s*$/.test(pre)||/direct object|COD/i.test(why))){ out.add('cod'); out.delete('pp-adj'); }
  if(out.size>1) out.delete('present'); // a présent next to another skill is usually an auxiliary or a stray noun
  if(!out.size){ const fb={subjunctive:'subj','si-clauses':'si-imp',conditional:'cond',passive:'passive','pronominal-verbs':'pronominal','past-participle':'pp-adj',participles:'ppr',infinitive:'infinitive'}[q.topic]; if(fb) out.add(fb); }
  return [...out];
}
const SKILL_OF={}; const PRE=window.SLE_SKILLS||{};
function skillsOf(q){ if(!(q.id in SKILL_OF)) SKILL_OF[q.id]=PRE[q.id]||computeSkills(q); return SKILL_OF[q.id]; }
function skillGraph(){
  const W=BANK.filter(q=>q.test==='written');
  const rows=SKILLS.map(([k,name,lv])=>{ const qs=W.filter(q=>skillsOf(q).includes(k)), done=qs.filter(q=>hist(q.id).length);
    const ok=done.filter(q=>lastOk(q.id)).length, p=done.length?ok/done.length:null;
    const st=!qs.length?'none':done.length>=4&&p>=0.8?'ok':done.length?'work':'new';
    return {k,name,lv,n:qs.length,d:done.length,p,st}; }).filter(r=>r.n);
  const lvl=L=>{const r=rows.filter(x=>x.lv===L);return {r,ok:r.filter(x=>x.st==='ok').length};};
  const icon={ok:'✓',work:'…',new:'○'}, col={ok:'var(--ok)',work:'var(--warn)',new:'var(--muted)'};
  return `<h3>Verb skills <span class="muted small">(written)</span></h3><p class="small muted" style="margin-top:-4px">Each row is a verb tense or agreement the test checks, grouped by the level where it is expected. ✓ = 80%+ on your latest attempt at 4 or more questions. The bar shows that accuracy.</p>
  ${['A','B','C'].map(L=>{const {r,ok}=lvl(L);return `<div class="sk-lv"><div class="row"><span class="lvb lv${L}">${L}</span><b>Level ${L}</b><span class="small muted">${ok}/${r.length} skills secured</span></div>
    <table class="sk">${r.map(x=>`<tr><td><span style="color:${col[x.st]};font-weight:700">${icon[x.st]}</span> ${esc(x.name)}</td><td style="width:32%">${bar(x.p||0,0.8)}</td><td class="small" style="white-space:nowrap">${x.p==null?'–':pct(x.p)+'%'} <span class="muted">${x.d}/${x.n}</span></td><td><button class="btn secondary small" data-skill="${x.k}" style="padding:3px 9px">Drill</button></td></tr>`).join('')}</table></div>`;}).join('')}`;
}

// Weekly first-try accuracy (B/C questions) for the last 8 weeks: thin single-series bars, goal line, hover titles.
function trendChart(firsts,goal){
  if(!firsts||firsts.length<5) return '';
  const wk=t=>Math.floor((Date.now()-t)/(7*DAY)), B=[];
  for(let w=7;w>=0;w--){ const r=firsts.filter(x=>wk(x[0])===w); B.push({w,n:r.length,p:r.length?r.filter(x=>x[1]).length/r.length:null}); }
  if(B.filter(b=>b.n).length<2) return '';
  const H=70, bw=22, gap=10, Wd=8*(bw+gap);
  const bars=B.map((b,i)=>{ const x=i*(bw+gap), h=b.p==null?0:Math.max(2,b.p*H), lab=b.w===0?'this wk':b.w+'w ago';
    return `<g><title>${lab}: ${b.n?pct(b.p)+'% of '+b.n+' new questions':'no new questions'}</title><rect x="${x}" y="0" width="${bw}" height="${H}" fill="transparent"/>
      ${b.n?`<path d="M${x},${H} v-${h-4} q0,-4 4,-4 h${bw-8} q4,0 4,4 v${h-4} z" fill="var(--accent)"/><text x="${x+bw/2}" y="${H-h-4}" text-anchor="middle" font-size="10" fill="var(--muted)">${pct(b.p)}</text>`:''}
      <text x="${x+bw/2}" y="${H+13}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${b.w===0?'now':'-'+b.w+'w'}</text></g>`; }).join('');
  return `<h3>First-try accuracy by week <span class="muted small">(new B/C questions)</span></h3>
  <svg viewBox="-2 -14 ${Wd+40} ${H+30}" style="width:100%;max-width:340px;height:auto" role="img" aria-label="Weekly first-try accuracy">
   <line x1="0" x2="${Wd-gap}" y1="${H}" y2="${H}" stroke="var(--line)"/>
   <line x1="0" x2="${Wd-gap}" y1="${H-goal*H}" y2="${H-goal*H}" stroke="var(--ink)" stroke-dasharray="3 3" stroke-width="1"/><text x="${Wd-gap+4}" y="${H-goal*H+3}" font-size="9.5" fill="var(--muted)">goal</text>${bars}</svg>`;
}
// "Today" card: what's due, plus backup and report reminders.
// The old « Today » card (2026-12-19): its due-mistakes and words buttons are steps of Today's session now; what's left is a notes line in it.
function todayNotes(){
  const now=Date.now(), nAns=Object.values(S.ans).reduce((a,h)=>a+h.length,0);
  const back=S.lastBackup?Math.floor((now-S.lastBackup)/DAY):null, needBack=!SYNC.on&&nAns>=20&&(back==null||back>=7), fl=Object.keys(S.flags||{}).length;
  const N=[]; if(needBack) N.push(`<button class="btn secondary small" id="tback">⚠ Back up progress${back==null?' (never done)':' ('+back+' days ago)'}</button>`);
  if(fl) N.push(`<span>🚩 ${fl} reported question${fl>1?'s':''} (see History)</span>`); if(SYNC.on) N.push(`<span class="muted" id="syncst">${esc(SYNC.msg||'')}</span>`);
  return N.length?`<div class="row small" style="margin-top:10px;gap:12px">${N.join('')}</div>`:''; }
function bindToday(){
  const on=(id,f)=>{const el=document.getElementById(id);if(el)el.onclick=f;};
  on('tdue',()=>startQuiz(shuffle(BANK.filter(q=>isDue(q.id)).map(q=>q.id)),'practice','Mistake review'));
  on('twords',()=>{wbTab='practice'; go('words');});
  on('tback',()=>{exportProgress();render();});
}
function exportProgress(){ S.lastBackup=Date.now(); save(); const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='sle-progress-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove(); }

// ---------- 🎮 Gamification: XP, ranks, streaks, badges ----------
// Ranks split each official SLE band in two using its score cut-offs (the app's own steps, NOT official levels).
// XP comes from practice; a rank-up needs enough XP AND proof (first-try accuracy on NEW questions, or a timed test).
const RANKS=['X','A1','A2','B1','B2','C1','E'];
const BAND={reading:{A1:.36,A2:.46,B1:.56,B2:.66,C1:.76,E:.90},written:{A1:.36,A2:.46,B1:.56,B2:.67,C1:.78,E:.95}};
const XP_STEP=800, LVMULT={A:1,B:1.5,C:2};
function xpForAnswer(q,h,i){
  const a=h[i]; let x;
  if(i===0) x=a.ok?Math.round(10*LVMULT[q.level]+(a.ms&&a.ms<=(q.test==='reading'?108e3:98e3)?5:0)):2;
  else x=a.ok?(a.t-h[i-1].t>=20*36e5?8:2):1;   // a correct answer a day or more later = a real review
  if(a.en) x=Math.ceil(x/2);
  return x;
}
const xpForExam=e=>100+2*e.score+((S.game&&RANKS.indexOf(String(e.level)[0]==='E'?'E':String(e.level)[0]+'1')>=RANKS.indexOf(S.game.goal[e.test]))?100:0);
function dayKey(t){const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function gameStats(){
  const xp={reading:0,written:0}, perDay={}, cnt={}; let fastOk=0, total=0;
  for(const [id,h] of Object.entries(S.ans)){ const q=byId[id]; if(!q)continue; h.forEach((a,i)=>{ const x=xpForAnswer(q,h,i); xp[q.test]+=x; const k=dayKey(a.t); perDay[k]=(perDay[k]||0)+x; cnt[k]=(cnt[k]||0)+1; total++; if(i===0&&a.ok&&a.ms&&a.ms<=(q.test==='reading'?108e3:98e3))fastOk++; }); }
  for(const e of S.exams){ const x=xpForExam(e); xp[e.test]+=x; const k=dayKey(e.t); perDay[k]=(perDay[k]||0)+x; }
  const vocab=S.words.length*3+S.words.reduce((a,e)=>a+2*(e.box||0),0)+[...Object.values((S.vs||{}).w||{}),...Object.values((S.vv||{}).w||{}),...Object.values((S.va||{}).w||{})].reduce((a,r)=>a+2*(r.h||[]).filter((x,i,H)=>x.ok&&(i===0||dayKey(H[i-1].t)!==dayKey(x.t))).length+(r.known?20:0),0);
  // streak: consecutive days with 10+ answers, ending today (or yesterday if today isn't done yet)
  let streak=0, d=new Date(); if((cnt[dayKey(d)]||0)<10) d.setDate(d.getDate()-1);
  while((cnt[dayKey(d)]||0)>=10){streak++;d.setDate(d.getDate()-1);}
  const bonus=streak*25, tutor=Object.values(((S.tm||{}).tutor)||{}).filter(v=>v.on).length*TUTOR_XP;
  return {xp,vocab,bonus,tutor,total:xp.reading+xp.written+vocab+bonus+tutor,today:xpDays()[tmKey(Date.now())]||0,streak,answers:total,fastOk,perDay};
}
// The level you have DEMONSTRATED: honest first-try accuracy (20+ new B/C questions) or a timed test in the last 30 days.
function demonstrated(test){
  const s=stats(q=>q.test===test), out={fresh:s.fresh,freshN:Math.min(s.freshN,20),idx:0,exam:null};
  const rankOf=p=>{let r=0;RANKS.forEach((k,i)=>{if(i&&p>=BAND[test][k])r=i;});return r;};
  if(s.fresh!=null&&s.freshN>=20) out.idx=rankOf(s.fresh);
  const ex=S.exams.filter(e=>e.test===test&&Date.now()-e.t<30*DAY).map(e=>e.score/e.total);
  if(ex.length){ out.exam=Math.max(...ex); out.idx=Math.max(out.idx,rankOf(out.exam)); }
  return out;
}
function rankInfo(test,G){
  G=G||gameStats(); const g=S.game, cur=RANKS.indexOf(g.rank[test]), st=RANKS.indexOf(g.start[test]), next=Math.min(cur+1,RANKS.length-1);
  const need=(next-st)*XP_STEP, have=G.xp[test], dem=demonstrated(test);
  return {cur,next,need,have,base:(cur-st)*XP_STEP,dem,xpOk:have>=need,proofOk:dem.idx>=next,top:cur===RANKS.length-1,goal:RANKS.indexOf(g.goal[test])};
}
function checkRankUps(){
  const G=gameStats(); let up=[];
  for(const t of ['reading','written']){ let r=rankInfo(t,G); while(!r.top&&r.xpOk&&r.proofOk){ S.game.rank[t]=RANKS[r.next]; up.push([t,RANKS[r.next]]); r=rankInfo(t,G); } }
  if(up.length){ save(); for(const [t,k] of up) banner(`🎉 ${t==='reading'?'Reading':'Written'} level up: <b>${k}</b>${RANKS.indexOf(k)>=RANKS.indexOf(S.game.goal[t])?' 🏆 Goal reached!':''}`); }
}
function badges(G){
  G=G||gameStats(); const W=BANK.filter(q=>q.test==='written'); const sk=L=>SKILLS.filter(x=>x[2]===L).every(([k])=>{const qs=W.filter(q=>skillsOf(q).includes(k)),d=qs.filter(q=>hist(q.id).length);return !qs.length||d.length>=4&&d.filter(q=>lastOk(q.id)).length/d.length>=0.8;});
  const mastered=Object.keys(S.ans).filter(id=>hist(id).some(a=>!a.ok)&&!srs(id).learning).length;
  const goalExam=t=>S.exams.some(e=>e.test===t&&RANKS.indexOf(String(e.level)[0]==='E'?'E':String(e.level)[0]+'1')>=RANKS.indexOf(S.game.goal[t][0]+'1'));
  return [['🔥','3-day streak',G.streak>=3],['🔥','7-day streak',G.streak>=7],['🔥','30-day streak',G.streak>=30],
    ['💯','100 questions',G.answers>=100],['💯','500 questions',G.answers>=500],['💯','1,000 questions',G.answers>=1000],
    ['⏱','First timed test',S.exams.length>0],['🏅','Reading timed test at goal level',goalExam('reading')],['🏅','Written timed test at goal level',goalExam('written')],
    ['⚡','20 fast first-try answers',G.fastOk>=20],['🔁','20 mistakes mastered',mastered>=20],
    ['🧠','All Level B verb skills ✓',sk('B')],['🧠','All Level C verb skills ✓',sk('C')],['📚','25 words saved',S.words.length>=25],['📚','100 words saved',S.words.length>=100]];
}
function questCard(){
  const G=gameStats(), B=badges(G), got=B.filter(b=>b[2]).length, g=S.game;
  const row=t=>{ const r=rankInfo(t,G), d=r.dem, nk=RANKS[r.next], band=BAND[t][nk];
    const xpP=r.top?1:Math.max(0,Math.min(1,(r.have-r.base)/(r.need-r.base||1)));
    return `<div class="quest"><div class="row"><b style="min-width:70px">${t==='reading'?'Reading':'Written'}</b>
      <div class="ladder">${RANKS.slice(1).map((k,i)=>`<span class="rk ${i+1<r.cur?'done':''} ${i+1===r.cur?'cur':''} ${i+1===r.goal?'goal':''}" title="${k}: ${pct(BAND[t][k])}%+ first try">${k}${i+1===r.goal?' 🏆':''}</span>`).join('')}</div></div>
      ${r.top?'<div class="small">Top rank reached. 🎉</div>':`<div class="small" style="margin-top:4px">Next: <b>${nk}</b>
        <span class="${r.xpOk?'okc':''}">${r.xpOk?'✓':'○'} XP ${Math.min(r.have,r.need)-r.base}/${r.need-r.base}</span> ·
        <span class="${r.proofOk?'okc':''}">${r.proofOk?'✓':'○'} Prove it: ${pct(band)}%+ first try on 20 new questions${d.fresh!=null?` (now ${pct(d.fresh)}%, ${d.freshN}/20)`:''}, or a timed test at ${pct(band)}%+${d.exam!=null?` (best ${pct(d.exam)}%)`:''}</span></div>
        <div class="bar" style="margin-top:4px"><i style="width:${pct(xpP)}%"></i></div>`}</div>`; };
  return `<div class="card"><div class="row"><h2 style="margin:0;margin-right:auto">🎮 Your quest</h2>
    <span class="xpb">⭐ ${G.total.toLocaleString()} XP</span><span class="xpb">🔥 ${G.streak} day${G.streak===1?'':'s'}</span><span class="xpb" title="Badges earned">🏅 ${got}/${B.length}</span></div>
    <div class="small" style="margin:8px 0 2px">Today: <b>${G.today}</b> / ${g.daily} XP</div><div class="bar"><i style="width:${pct(Math.min(1,G.today/g.daily))}%;background:var(--ok)"></i></div>
    ${row('reading')}${row('written')}
    <details style="margin-top:8px"><summary class="small">How XP and levels work · badges · change your levels</summary>
     <ul class="small"><li><b>XP:</b> first-try correct = 10 (A), 15 (B), 20 (C) +5 if within the real test's pace · a review answered correctly a day or more later = 8 · any other answer = 1–2 (effort counts) · half XP if you opened the English first · timed test = 100 + 2 per point (+100 at your goal level) · word bank = 3 per word · Vocabulary / Spelling = 2 per word per right day, +20 when known · streak bonus = 25 per day (10+ answers a day) · 🎓 tutor session ticked in the calendar = 150.</li>
     <li><b>Levels:</b> each step needs ${XP_STEP} XP <i>and</i> proof: first-try accuracy on new questions, or a recent timed test, at that step's cut-off. Your level never drops. A1–C1 are this app's half-steps between the official SLE cut-offs (A ${pct(REAL.reading.A)}%, B ${pct(REAL.reading.B)}%, C ${pct(REAL.reading.C)}% in reading), not official levels.</li></ul>
     <div class="badges">${B.map(([i,n,ok])=>`<span class="bdg ${ok?'on':''}" title="${ok?'Earned':'Not yet'}">${i} ${esc(n)}</span>`).join('')}</div>
     <div class="row small" style="margin-top:8px">${['reading','written'].map(t=>`<span>${t==='reading'?'Reading':'Written'}: start <select data-gs="${t}">${RANKS.slice(1).map(k=>`<option ${g.start[t]===k?'selected':''}>${k}</option>`).join('')}</select> goal <select data-gg="${t}">${RANKS.slice(1).map(k=>`<option ${g.goal[t]===k?'selected':''}>${k}</option>`).join('')}</select></span>`).join(' ')}
      <span>Daily goal <select id="gd">${[50,100,150,250,400].map(n=>`<option ${g.daily===n?'selected':''}>${n}</option>`).join('')}</select> XP</span></div>
    </details></div>`;
}
function bindQuest(){
  $app.querySelectorAll('[data-gs]').forEach(el=>el.onchange=()=>{const t=el.dataset.gs;S.game.start[t]=el.value;if(RANKS.indexOf(S.game.rank[t])<RANKS.indexOf(el.value))S.game.rank[t]=el.value;save();render();});
  $app.querySelectorAll('[data-gg]').forEach(el=>el.onchange=()=>{S.game.goal[el.dataset.gg]=el.value;save();render();});
  const d=document.getElementById('gd'); if(d) d.onchange=()=>{S.game.daily=+d.value;save();render();};
}
function toast(html){ const t=document.createElement('div'); t.className='toast'; t.innerHTML=html; document.body.appendChild(t); setTimeout(()=>t.classList.add('out'),1100); setTimeout(()=>t.remove(),1600); }
function banner(html){ const b=document.createElement('div'); b.className='banner'; b.innerHTML=html+' <button class="chip">OK</button>'; b.querySelector('button').onclick=()=>b.remove(); document.body.appendChild(b); setTimeout(()=>b.remove(),9000); }

// ---------- Stats ----------
function stats(filter){
  let n=0,ok=0;const lv={A:[0,0],B:[0,0],C:[0,0]},tp={};const recent=[];
  for(const [id,h] of Object.entries(S.ans)){
    const q=byId[id]; if(!q||!filter(q)) continue;
    for(const a of h){n++; if(a.ok)ok++; lv[q.level][1]++; if(a.ok)lv[q.level][0]++;
      (tp[q.topic]=tp[q.topic]||[0,0])[1]++; if(a.ok)tp[q.topic][0]++; recent.push([a.t,a.ok,q.level]);}
  }
  recent.sort((a,b)=>b[0]-a[0]);
  // FIRST attempts only (and not after peeking at the English): the honest measure, because repeats are partly remembered.
  const firsts=[]; for(const [id,h] of Object.entries(S.ans)){const q=byId[id]; if(!q||!filter(q)||!h.length)continue; const a=h[0]; if(a.en)continue; firsts.push([a.t,a.ok,q.level,a.ms]);}
  firsts.sort((a,b)=>b[0]-a[0]); const fBC=firsts.filter(r=>r[2]!=='A'), f40=fBC.slice(0,40);
  const times=[]; for(const [id,h] of Object.entries(S.ans)){const q=byId[id]; if(!q||!filter(q))continue; for(const a of h) if(a.ms>2000&&a.ms<15*6e4) times.push([a.t,a.ms]);}
  times.sort((a,b)=>b[0]-a[0]); const tm=times.slice(0,30).map(x=>x[1]).sort((a,b)=>a-b);
  const last=recent.slice(0,40); const lastBC=recent.filter(r=>r[2]!=='A').slice(0,40);
  return {n,ok,lv,tp,last:last.length?last.filter(r=>r[1]).length/last.length:null,lastN:last.length,
    bc:lastBC.length?lastBC.filter(r=>r[1]).length/lastBC.length:null,bcN:lastBC.length,
    fresh:f40.length?f40.filter(r=>r[1]).length/f40.length:null,freshN:f40.length,firstsBC:fBC,
    pace:tm.length>=5?tm[Math.floor(tm.length/2)]/1000:null,paceN:tm.length};
}
function bar(p,target){return `<div class="bar"><i style="width:${pct(p||0)}%"></i>${target!=null?`<b style="left:${pct(target)}%" title="target"></b>`:''}</div>`;}

// ---------- Views ----------
let view='home'; let quiz=null; let timerH=null;
const NAV_OF={exams:'practice',mistakes:'practice',strat:'reference'};   // pages that live under another menu item
$app.addEventListener('click',e=>{ const b=e.target.closest('[data-pt]'); if(b) go(b.dataset.pt); });
function go(v){view=v; if(timerH){clearInterval(timerH);timerH=null;} if(v!=='quiz')quiz=null; if(v!=='words')fc=null;
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.v===(NAV_OF[v]||v))); render(); window.scrollTo(0,0);}
document.getElementById('nav').addEventListener('click',e=>{if(e.target.dataset.lookup){openSearch('');return;}const v=e.target.dataset.v;if(v){if(quiz&&quiz.mode==='exam'&&!quiz.done&&!confirm('Leave this timed test? Progress on it will be lost.'))return;go(v);}});

function render(){({home,practice,exams,mistakes,rules:()=>{refTab='cards';view='reference';reference();},strat:stratView,learn,reference,history,words,nouns:()=>{wbTab='nouns';view='words';words();},quiz:renderQuiz,results:renderResults})[view]();}

// ---------- 📈 Vocabulary progress chart (top of the Dashboard; added 2026-12-16) ----------
// Counts, per day, the nouns / verbs that have reached the chosen level in ✍ Vocabulary / Spelling, and the distinct
// adjectives that reached it in the 🎨 Adjectives drill. Derived from timestamps in S.vs / S.vv / S.va (r.lt, r.known).
let vpLv=2;
function vpSeries(lv){
  const tOf=r=>lv===4?r.known:r.lt&&(lv===2?r.lt[2]||r.lt[3]||r.known:r.lt[3]||r.known);
  const ev={n:[],v:[],a:[]};
  for(const r of Object.values(S.vs.w)){ const t=tOf(r); if(t) ev.n.push(t); }
  for(const r of Object.values(S.vv.w)){ const t=tOf(r); if(t) ev.v.push(t); }
  for(const r of Object.values(S.va.w)){ const t=tOf(r); if(t) ev.a.push(t); }   // only the 🎨 Adjectives drill counts (Nick, 2026-12-19)
  const all=[...ev.n,...ev.v,...ev.a]; if(!all.length) return null;
  const d0=Math.min(vsDay(Math.min(...all)),vsDay()-6), d1=vsDay(), days=[];
  for(let d=d0; d<=d1; d++) days.push(d);
  const cum=L=>{ const D=L.map(t=>vsDay(t)).sort((a,b)=>a-b); let i=0; return days.map(d=>{ while(i<D.length&&D[i]<=d) i++; return i; }); };
  return {days,s:[['Nouns',cum(ev.n),'vp1'],['Verbs',cum(ev.v),'vp2'],['Adjectives',cum(ev.a),'vp3']]};
}
const vpDate=d=>new Date(d*DAY+12*36e5).toLocaleDateString(undefined,{month:'short',day:'numeric'});
// ---------- 📈 Dashboard graph: Words learned · ⏱ Time (150 h goal) · ⭐ XP (2026-12-19) ----------
let vpView='w', hpTab='written';   // hpTab: the Dashboard's 📊 Progress card tab
// Nick's plan (2026-12-19): 175 h of French by the SLE test on 10 March 2027. 24 h done before tracking started on 19 Dec
// (14 h tutoring + ~20 min a day self-study since 7 Dec). Tutor 2 h Mon–Thu from 4 Jan. Self-study 30 min on weekdays,
// 75 min on weekends; Christmas Eve, Christmas, Boxing Day and New Year's Day off. Status: under 30 min red, 30–45 yellow, 45 min+ green (changed from 1 h+ the same day).
// Goal raised to 175 h the same day; to reach it the default plan is 60 min weekdays / 75 min weekends. Goal and minutes are
// editable in the ⏱ Time view (S.plan, merged on sync by latest change).
// baseH raised 18 → 24 h the same day: Nick asked for credit for an extra 30 min of self-study a day from 7 to 18 Dec (12 days = 6 h).
const PLAN={from:'2026-10-30', test:'2027-03-10', goalH:175, baseH:24, track:'2026-12-19', tutorFrom:'2027-01-04', wk:60, we:75,
  off:['2026-12-24','2026-12-25','2026-12-26','2027-01-01']};
S.plan=S.plan||{}; for(const k of ['goalH','wk','we']) if(S.plan[k]!=null) PLAN[k]=S.plan[k];
const kDate=k=>{ const [y,m,d]=k.split('-').map(Number); return new Date(y,m-1,d); };
const kAdd=(k,n)=>{ const d=kDate(k); d.setDate(d.getDate()+n); return tmKey(d.getTime()); };
function kRange(a,b){ const out=[]; for(let k=a; k<=b; k=kAdd(k,1)) out.push(k); return out; }   // inclusive
const planOff=k=>PLAN.off.includes(k);
const planTutor=k=>k>=PLAN.tutorFrom&&k<PLAN.test&&[1,2,3,4].includes(kDate(k).getDay());
const planWeekend=k=>[0,6].includes(kDate(k).getDay());
function planMin(k){ if(k>=PLAN.test||planOff(k)) return 0; return (planTutor(k)?120:0)+(planWeekend(k)?PLAN.we:PLAN.wk); }
// Status of a day: 'r' under 30 min, 'y' 30–60, 'g' 1 h+, 'off' a planned day off (unless you studied 30+ min), 'none' before tracking
function dayStatus(k,ms){ const m=ms/60000; if(k<PLAN.track&&!ms) return 'none'; if(planOff(k)&&m<30) return 'off'; return m<30?'r':m<45?'y':'g'; }
const ST_TXT={r:'✗ under 30 min',y:'◐ 30–45 min',g:'✓ 45 min or more',off:'🎄 day off',none:'before tracking'};
const hFmt=ms=>{ const h=ms/3600e3; return (h>=10?Math.round(h):Math.round(h*10)/10)+' h'; };
function goalInfo(){ const T=tmDays(), today=tmKey(Date.now()), H=3600e3;
  let done=PLAN.baseH*H; for(const [k,ms] of Object.entries(T)) if(k>=PLAN.track&&k<PLAN.test) done+=ms;
  const tDone=T[today]||0, tPlan=planMin(today), doneY=done-tDone;
  let planY=PLAN.baseH*H; for(const k of kRange(PLAN.track,kAdd(today,-1))) planY+=planMin(k)*60000;
  const rest=kRange(today,kAdd(PLAN.test,-1)), studyDays=rest.filter(k=>!planOff(k)).length;
  let restPlan=0; for(const k of rest) if(k>today) restPlan+=planMin(k)*60000;
  const proj=done+restPlan+Math.max(0,tPlan*60000-tDone), left=Math.max(0,PLAN.goalH*H-done);
  const tutorLeft=rest.filter(k=>k>=today&&planTutor(k)).length;
  return {done,doneY,planY,diff:doneY-planY,tDone,tPlan,proj,left,studyDays,daysLeft:rest.length,need:studyDays?left/studyDays:0,tutorLeft,
    needSelf:studyDays?Math.max(0,left-tutorLeft*2*H)/studyDays:0}; }
// Generic SVG pieces. Each chart keeps its tooltips in CHT[id]; bindCharts() wires the hover columns.
const CHT={};
function chAxis(W,H,ml,mr,mt,mb,ticks,top,fmt){ const Y=v=>mt+(H-mt-mb)*(1-v/top); return {Y,g:ticks.map(v=>`<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" class="vpg"/><text x="${ml-6}" y="${Y(v)+3.5}" text-anchor="end" class="vpt">${fmt(v)}</text>`).join('')}; }
function chMonths(keys,X,H,today){ let s=''; keys.forEach((k,i)=>{ if(k.endsWith('-01')||i===0) s+=`<text x="${X(i)}" y="${H-6}" class="vpt">${kDate(k).toLocaleDateString(undefined,{month:'short'})}</text>`; });
  const ti=keys.indexOf(today); if(ti>=0) s+=`<line x1="${X(ti)}" x2="${X(ti)}" y1="6" y2="${H-22}" class="chtoday"/>`; return s; }
function chHits(id,keys,X,slot,mt,h){ return keys.map((k,i)=>`<rect x="${X(i)-slot/2}" y="${mt}" width="${slot}" height="${h}" class="chit" data-ch="${id}" data-i="${i}"/>`).join(''); }
function barChart(id,keys,vals,cls,tips,o){ const W=640,H=o.h||170,ml=44,mr=8,mt=10,mb=22,n=keys.length,slot=(W-ml-mr)/n,gap=slot>6?2:1,bw=Math.max(1,slot-gap);
  const max=Math.max(o.min||1,...vals,...(o.ghost||[])), step=o.step(max), top=Math.ceil(max/step)*step, ticks=[]; for(let v=0;v<=top;v+=step) ticks.push(v);
  const A=chAxis(W,H,ml,mr,mt,mb,ticks,top,o.fmt), X=i=>ml+i*slot+slot/2, today=tmKey(Date.now());
  const bar=(i,v,c)=>{ const x=X(i)-bw/2, y0=A.Y(0), y1=Math.min(y0-1,A.Y(v)), r=Math.min(bw/2,2,y0-y1); return `<path d="M${x} ${y0}V${y1+r}Q${x} ${y1} ${x+r} ${y1}H${x+bw-r}Q${x+bw} ${y1} ${x+bw} ${y1+r}V${y0}Z" class="${c}"/>`; };
  let b=''; keys.forEach((k,i)=>{ if(o.ghost&&o.ghost[i]>0) b+=bar(i,o.ghost[i],'chghost'); if(vals[i]>0) b+=bar(i,vals[i],cls[i]); });
  const ref=(o.refs||[]).map(([v,l])=>v<=top?`<line x1="${ml}" x2="${W-mr}" y1="${A.Y(v)}" y2="${A.Y(v)}" class="chref"/><text x="${W-mr-2}" y="${A.Y(v)-3}" text-anchor="end" class="vpt">${l}</text>`:'').join('');
  CHT[id]=tips;
  return `<div class="vpwrap"><svg viewBox="0 0 ${W} ${H}" class="vpsvg" role="img" aria-label="${esc(o.label)}">${A.g}${ref}${b}${chMonths(keys,X,H,today)}${chHits(id,keys,X,slot,mt,H-mt-mb)}</svg><div class="vptip" data-tip="${id}" hidden></div></div>`; }
function bindCharts(){ $app.querySelectorAll('.chit').forEach(h=>{ const id=h.dataset.ch, i=+h.dataset.i, wrap=h.closest('.vpwrap'), tip=wrap.querySelector('.vptip');
  const show=()=>{ const b=wrap.getBoundingClientRect(), hb=h.getBoundingClientRect(); tip.hidden=false; tip.innerHTML=CHT[id][i]; tip.style.left=Math.min(b.width-170,Math.max(0,hb.left-b.left+hb.width+4))+'px'; h.classList.add('on'); };
  h.onmouseenter=show; h.ontouchstart=show; h.onmouseleave=()=>{ tip.hidden=true; h.classList.remove('on'); }; }); }
function timeView(){
  const G=goalInfo(), T=tmDays(), today=tmKey(Date.now()), keys=kRange(PLAN.from,PLAN.test), H=3600e3;
  const pc=Math.min(1,G.done/(PLAN.goalH*H)), testD=kDate(PLAN.test).toLocaleDateString(undefined,{month:'long',day:'numeric'});
  const stat=(v,l)=>`<div><div class="tmbig">${v}</div><div class="small muted">${l}</div></div>`;
  const ahead=G.diff>=0;
  const head=`<div class="row" style="gap:26px;margin:8px 0">${stat(`${hFmt(G.done)} <span class="small muted">/ ${PLAN.goalH} h</span>`,`done (${PLAN.baseH} h before 19 Dec + what's logged since)`)}${stat(G.daysLeft,`days to the test (${testD})`)}
    ${stat(tmFmt(G.need),`a day needed from now (${G.studyDays} study days)`)}${stat(`<span style="color:var(--${ahead?'ok':'bad'})">${ahead?'▲':'▼'} ${tmFmt(Math.abs(G.diff))}</span>`,`${ahead?'ahead of':'behind'} the plan (to yesterday)`)}${stat(`<span style="color:var(--${G.proj>=PLAN.goalH*H-1?'ok':'bad'})">${hFmt(G.proj)}</span>`,`by test day if you follow the plan from here${G.proj<PLAN.goalH*H-1?': short of the goal':''}`)}</div>
    <div class="bar" title="${Math.round(pc*100)}% of ${PLAN.goalH} h"><i style="width:${(pc*100).toFixed(1)}%;background:var(--ok)"></i></div>
    <p class="small" style="margin:6px 0">Today: <b>${tmFmt(G.tDone)}</b> of <b>${tmFmt(G.tPlan*60000)}</b> planned${planTutor(today)?' (incl. 2 h tutor)':''}${planOff(today)?' (day off 🎄)':''}. Still to do: <b>${hFmt(G.left)}</b>, of which ${G.tutorLeft} tutor sessions = ${G.tutorLeft*2} h, so about <b>${tmFmt(G.needSelf)}</b> of self-study a day.</p>`;
  // Cumulative hours from 19 Dec: you vs the plan, up to the 150 h line
  const ck=kRange(PLAN.track,PLAN.test), W=640,Hh=190,ml=44,mr=96,mt=10,mb=22,n=ck.length, slot=(W-ml-mr)/(n-1);
  const you=[], plan=[]; let a=PLAN.baseH*H, p=PLAN.baseH*H;
  ck.forEach(k=>{ if(k<=today){ a+=T[k]||0; you.push(a);} p+=planMin(k)*60000; plan.push(p); });
  const top=Math.max(PLAN.goalH,Math.ceil(Math.max(...plan,...you)/H/25)*25), ticks=[]; for(let v=0;v<=top;v+=25) ticks.push(v);
  const A=chAxis(W,Hh,ml,mr,mt,mb,ticks,top,v=>v+' h'), X=i=>ml+i*slot, Yh=ms=>A.Y(ms/H);
  const path=L=>L.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Yh(v).toFixed(1)).join('');
  const yi=you.length-1, ends=[{t:`Plan ${hFmt(plan[n-1])}`,y:Yh(plan[n-1]),x:X(n-1)},{t:`You ${hFmt(you[yi])}`,y:Yh(you[yi]),x:X(yi)}];
  if(Math.abs(ends[0].y-ends[1].y)<13&&ends[1].x>W-mr-30) ends[1].y=ends[0].y+13;
  CHT.cum=ck.map((k,i)=>`<b>${tmDate(kDate(k).getTime())}</b><div><i class="vp1"></i>You: ${i<=yi?hFmt(you[i]):'–'}</div><div><i class="chpl"></i>Plan: ${hFmt(plan[i])}</div>`);
  const cum=`<h3 style="margin:10px 0 2px">Total hours: you vs the plan</h3><div class="row small vpleg"><span><i class="vp1"></i>You</span><span><i class="chpl"></i>Plan (tutor Mon–Thu from 4 Jan + ${PLAN.wk} min weekdays, ${PLAN.we} min weekends)</span></div>
    <div class="vpwrap"><svg viewBox="0 0 ${W} ${Hh}" class="vpsvg" role="img" aria-label="Total hours of French, you versus the plan, up to ${PLAN.goalH} hours on ${testD}">${A.g}
    <line x1="${ml}" x2="${W-mr}" y1="${A.Y(PLAN.goalH)}" y2="${A.Y(PLAN.goalH)}" class="chgoal"/><text x="${ml+4}" y="${A.Y(PLAN.goalH)-4}" class="vpt">goal ${PLAN.goalH} h</text>
    <path d="${path(plan)}" class="chplan"/><path d="${path(you)}" class="vpl vp1"/><circle cx="${X(yi)}" cy="${Yh(you[yi])}" r="4" class="vpd vp1"/>
    ${ends.map(e=>`<text x="${Math.min(e.x+8,W-mr+8)}" y="${e.y+4}" class="vplab">${e.t}</text>`).join('')}${chMonths(ck,X,Hh,today)}${chHits('cum',ck,X,slot,mt,Hh-mt-mb)}</svg><div class="vptip" hidden></div></div>`;
  // Time per day since 30 Oct, coloured by status; the plan shows faintly on days to come
  const vals=keys.map(k=>k<=today?(T[k]||0)/60000:0), ghost=keys.map(k=>k>=today?planMin(k):0), cls=keys.map(k=>'st-'+dayStatus(k,T[k]||0));
  const tips=keys.map((k,i)=>{ const ms=T[k]||0, st=dayStatus(k,ms); return `<b>${tmDate(kDate(k).getTime())}</b>${k<=today?`<div>${ms?tmFmt(ms):'nothing logged'}${(S.tm.tutor[k]||{}).on?' (incl. 🎓 2 h)':''}</div><div>${ST_TXT[st]}</div>`:''}${k>=PLAN.track&&k<PLAN.test?`<div class="muted">plan: ${planOff(k)?'day off':tmFmt(planMin(k)*60000)+(planTutor(k)?' (🎓 tutor)':'')}</div>`:''}`; });
  const daily=`<h3 style="margin:12px 0 2px">Time per day</h3><div class="row small vpleg"><span><i class="st-r"></i>${ST_TXT.r}</span><span><i class="st-y"></i>${ST_TXT.y}</span><span><i class="st-g"></i>${ST_TXT.g}</span><span><i class="chghost"></i>plan for days to come</span></div>
    ${barChart('day',keys,vals,cls,tips,{h:170,min:60,step:m=>m<=120?30:60,fmt:v=>v?(v>=60?v/60+' h':v+'m'):'0',ghost,refs:[[30,'30 min'],[45,'45 min']],label:'Minutes of French per day since 30 October, coloured red under 30 minutes, yellow 30 to 45, green 45 minutes or more'})}`;
  const tbl=`<details class="small" style="margin-top:6px"><summary>Show as a table</summary><table><tr><th>Date</th><th>Time</th><th>Status</th><th>Plan</th><th>Total</th></tr>${ck.filter(k=>k<=today).reverse().map(k=>{ const i=ck.indexOf(k); return `<tr><td>${tmDate(kDate(k).getTime())}</td><td>${T[k]?tmFmt(T[k]):'–'}</td><td>${ST_TXT[dayStatus(k,T[k]||0)]}</td><td>${planOff(k)?'off':tmFmt(planMin(k)*60000)}</td><td>${hFmt(you[i])}</td></tr>`; }).join('')}</table></details>`;
  const ed=`<div class="row small" style="margin-top:8px;gap:12px"><span class="muted">Plan:</span><label>Goal <input type="number" data-plan="goalH" min="20" max="500" value="${PLAN.goalH}" style="width:60px"> h</label><label>Self-study <input type="number" data-plan="wk" min="0" max="300" value="${PLAN.wk}" style="width:56px"> min on weekdays</label><label><input type="number" data-plan="we" min="0" max="400" value="${PLAN.we}" style="width:56px"> min on weekends</label><span class="muted">+ 🎓 2 h Mon–Thu from 4 Jan</span></div>`;
  return head+cum+daily+tbl+ed; }
function xpView(){
  const X=xpDays(), today=tmKey(Date.now()), keys=kRange(PLAN.from,PLAN.test), vals=keys.map(k=>k<=today?X[k]||0:0);
  const past=keys.filter(k=>k<=today), tot=past.reduce((a,k)=>a+(X[k]||0),0), act=past.filter(k=>X[k]).length, best=past.reduce((b,k)=>(X[k]||0)>(X[b]||0)?k:b,past[0]);
  const stat=(v,l)=>`<div><div class="tmbig">${v}</div><div class="small muted">${l}</div></div>`;
  const tips=keys.map(k=>`<b>${tmDate(kDate(k).getTime())}</b>${k<=today?`<div>${X[k]||0} XP${(S.tm.tutor[k]||{}).on?` (incl. 🎓 ${TUTOR_XP})`:''}</div>`:'<div class="muted">to come</div>'}`);
  const tbl=`<details class="small" style="margin-top:6px"><summary>Show as a table</summary><table><tr><th>Date</th><th>XP</th></tr>${past.slice().reverse().map(k=>`<tr><td>${tmDate(kDate(k).getTime())}</td><td>${X[k]||'–'}</td></tr>`).join('')}</table></details>`;
  return `<div class="row" style="gap:26px;margin:8px 0">${stat(tot,'XP since 30 Oct')}${stat(act?Math.round(tot/act):0,'XP a day, on days you practised')}${stat(best&&X[best]?X[best]:0,`best day${best&&X[best]?' ('+kDate(best).toLocaleDateString(undefined,{month:'short',day:'numeric'})+')':''}`)}${stat(S.game.daily,'daily goal')}</div>
    ${barChart('xp',keys,vals,keys.map(()=>'chxp'),tips,{h:170,min:S.game.daily,step:m=>m<=200?50:m<=500?100:m<=1000?250:500,fmt:v=>v,refs:[[S.game.daily,'daily goal']],label:'XP earned per day since 30 October'})}
    <p class="small muted" style="margin:4px 0 0">XP with a date: questions, timed tests, ✍ Vocabulary / Spelling, words saved and 🎓 tutor sessions (${TUTOR_XP} each).</p>${tbl}`; }
function progressCard(){
  const tabs=`<div class="row small" style="gap:4px">${[['w','📚 Words'],['t',`⏱ Time · ${PLAN.goalH} h goal`],['x','⭐ XP']].map(([k,l])=>`<button class="chip${vpView===k?' on':''}" data-vpv="${k}">${l}</button>`).join('')}</div>`;
  if(vpView==='t') return `<div class="card vpc"><div class="row"><h2 style="margin:0;margin-right:auto">⏱ Time · ${PLAN.goalH} h by test day</h2>${tabs}</div>${timeView()}</div>`;
  if(vpView==='x') return `<div class="card vpc"><div class="row"><h2 style="margin:0;margin-right:auto">⭐ XP per day</h2>${tabs}</div>${xpView()}</div>`;
  return wordsCard(tabs); }
function wordsCard(tabs){
  const D=vpSeries(vpLv), lvl={2:'Level 2+',3:'Level 3+',4:'Known'};
  const sw=`<div class="row small" style="gap:4px">${[2,3,4].map(k=>`<button class="chip" data-vplv="${k}" style="${vpLv===k?'outline:2px solid var(--accent)':''}">${lvl[k]}</button>`).join('')}</div>`;
  const head=`<div class="row"><h2 style="margin:0;margin-right:auto">📈 Words learned</h2>${tabs}</div><div class="row small" style="margin-top:6px">${sw}</div>`;
  if(!D) return `<div class="card vpc">${head}<p class="small muted">The chart starts when your first word reaches ${lvl[vpLv]} in ✍ Vocabulary / Spelling.</p></div>`;
  const W=640,H=200,ml=34,mr=86,mt=10,mb=24, n=D.days.length, max=Math.max(4,...D.s.flatMap(x=>x[1]));
  const step=max<=10?2:max<=25?5:max<=60?10:max<=150?25:max<=300?50:100, top=Math.ceil(max/step)*step;
  const X=i=>ml+(n<2?0:i*(W-ml-mr)/(n-1)), Y=v=>mt+(H-mt-mb)*(1-v/top);
  let grid=''; for(let v=0; v<=top; v+=step) grid+=`<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" class="vpg"/><text x="${ml-6}" y="${Y(v)+3.5}" text-anchor="end" class="vpt">${v}</text>`;
  const tk=Math.max(1,Math.ceil(n/6)); let xl=''; for(let i=0;i<n;i+=tk) xl+=`<text x="${X(i)}" y="${H-6}" text-anchor="middle" class="vpt">${vpDate(D.days[i])}</text>`;
  // end labels, nudged apart so they don't collide
  const ends=D.s.map(([nm,v,c])=>({nm,c,v:v[n-1],y:Y(v[n-1])})).sort((a,b)=>a.y-b.y); for(let i=1;i<ends.length;i++) if(ends[i].y-ends[i-1].y<13) ends[i].y=ends[i-1].y+13;
  const lines=D.s.map(([nm,v,c])=>`<path d="${v.map((y,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(y).toFixed(1)).join('')}" class="vpl ${c}"/><circle cx="${X(n-1)}" cy="${Y(v[n-1])}" r="4" class="vpd ${c}"/>`).join('');
  const lab=ends.map(e=>`<text x="${W-mr+8}" y="${e.y+4}" class="vplab">${e.nm} ${e.v}</text>`).join('');
  const legend=`<div class="row small vpleg">${D.s.map(([nm,,c])=>`<span><i class="${c}"></i>${nm}</span>`).join('')}<span class="muted">${lvl[vpLv]}: words that reached it in ✍ Vocabulary / Spelling (🏷 Nouns, 📚 Verbs, 🎨 Adjectives)</span></div>`;
  const tbl=`<details class="small" style="margin-top:6px"><summary>Show as a table</summary><table><tr><th>Date</th>${D.s.map(x=>`<th>${x[0]}</th>`).join('')}</tr>${D.days.map((d,i)=>[d,i]).reverse().slice(0,30).map(([d,i])=>`<tr><td>${vpDate(d)}</td>${D.s.map(x=>`<td>${x[1][i]}</td>`).join('')}</tr>`).join('')}</table></details>`;
  return `<div class="card vpc">${head}${legend}<div class="vpwrap"><svg viewBox="0 0 ${W} ${H}" class="vpsvg" role="img" aria-label="Nouns, verbs and adjectives learned over time">${grid}${xl}${lines}${lab}<line id="vpx" class="vpx" y1="${mt}" y2="${H-mb}" x1="-9" x2="-9"/><rect id="vphit" x="${ml}" y="${mt}" width="${W-ml-mr}" height="${H-mt-mb}" fill="transparent"/></svg><div id="vptip" class="vptip" hidden></div></div>${tbl}</div>`;
}
function bindProgress(){
  $app.querySelectorAll('[data-vplv]').forEach(b=>b.onclick=()=>{ vpLv=+b.dataset.vplv; render(); });
  $app.querySelectorAll('[data-vpv]').forEach(b=>b.onclick=()=>{ vpView=b.dataset.vpv; render(); });
  bindCharts();
  $app.querySelectorAll('[data-plan]').forEach(i=>i.onchange=()=>{ const v=parseFloat(i.value); if(!(v>=0)) return; PLAN[i.dataset.plan]=S.plan[i.dataset.plan]=v; S.plan.t=Date.now(); save(); render(); });
  const hit=document.getElementById('vphit'); if(!hit) return; const D=vpSeries(vpLv), svg=hit.ownerSVGElement, tip=document.getElementById('vptip'), xl=document.getElementById('vpx');
  const W=640,ml=34,mr=86,n=D.days.length;
  const show=e=>{ const b=svg.getBoundingClientRect(), px=(e.clientX-b.left)*W/b.width; const i=Math.max(0,Math.min(n-1,Math.round((px-ml)/((W-ml-mr)/Math.max(1,n-1)))));
    const x=ml+(n<2?0:i*(W-ml-mr)/(n-1)); xl.setAttribute('x1',x); xl.setAttribute('x2',x);
    tip.hidden=false; tip.innerHTML=`<b>${vpDate(D.days[i])}</b>${D.s.map(([nm,v,c])=>`<div><i class="${c}"></i>${nm} <b>${v[i]}</b></div>`).join('')}`;
    const left=x*b.width/W; tip.style.left=Math.min(b.width-130,Math.max(0,left+10))+'px'; };
  hit.onmousemove=show; hit.ontouchstart=e=>show(e.touches[0]); hit.onmouseleave=()=>{ tip.hidden=true; xl.setAttribute('x1',-9); xl.setAttribute('x2',-9); };
}
// ---------- ⏱ Study timer (added 2026-12-19, Nick's request) ----------
// Start / stop from the header button. Sessions are saved as [start, end] in S.tm.s (merged on sync/import; deleted
// sessions are kept as S.tm.del[start] so a sync doesn't bring them back). A running timer survives a reload (S.tm.on).
// Time per day is split at midnight. Time in the app is also counted automatically (see AUTO_IDLE). Calendar: calView.
S.tm=S.tm||{}; S.tm.s=S.tm.s||[]; S.tm.tutor=S.tm.tutor||{}; S.tm.del=S.tm.del||{}; S.tm.on=S.tm.on||null;
let tmH=null;
// 🎓 Tutor sessions (2026-12-19): a checkbox on each day of the calendar. S.tm.tutor[YYYY-MM-DD] = {on:1|0, t}. Adds 2 h and TUTOR_XP.
const TUTOR_MS=2*3600e3, TUTOR_XP=150;
const tmKey=t=>{const d=new Date(t); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const tmMid=(t,k)=>{const d=new Date(t); return new Date(d.getFullYear(),d.getMonth(),d.getDate()+(k||0)).getTime();};
function tmDays(){ const acc={}; const add=(a,b)=>{ while(a<b){ const e=Math.min(b,tmMid(a,1)), k=tmKey(a); acc[k]=(acc[k]||0)+e-a; a=e; } };
  for(const [a,b] of S.tm.s) add(a,b); if(S.tm.on) add(S.tm.on,Date.now());
  for(const [k,v] of Object.entries(S.tm.tutor)) if(v.on) acc[k]=(acc[k]||0)+TUTOR_MS;   // 🎓 tutor sessions ticked in the calendar
  return acc; }
function tmFmt(ms){ const m=Math.floor(ms/60000); return m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0'); }
function tmClock(ms){ const s=Math.floor(ms/1000), h=Math.floor(s/3600), m=Math.floor(s/60)%60, x=s%60; return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0'); }
const tmHm=t=>new Date(t).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});
const tmSave=()=>{ S.tm.t=Date.now(); save(); };
function tmToggle(){ const now=Date.now();
  if(S.tm.on){ let end=now; const dur=now-S.tm.on;
    if(dur>3*3600e3){ const k=prompt(`The timer has been running for ${tmFmt(dur)} (since ${new Date(S.tm.on).toLocaleString()}). If you forgot to stop it, how many minutes should count?`,Math.round(dur/60000));
      if(k===null) return; const n=parseFloat(k); if(!(n>=0)) return; end=S.tm.on+Math.min(dur,n*60000); }
    if(end-S.tm.on>=10000) S.tm.s.push([S.tm.on,end]);
    const len=end-S.tm.on; S.tm.on=null; tmSave(); toast(len>=10000?`⏱ Saved ${tmFmt(len)}. Today: ${tmFmt(tmDays()[tmKey(now)]||0)}`:'⏱ Timer stopped (under 10 seconds, not saved)'); }
  else { S.tm.on=now; tmSave(); toast('⏱ Timer started for study away from the app. Time in the app counts by itself.'); }
  tmUpd(); if(view==='home') render(); }
function tmUpd(){ const b=document.getElementById('tmbtn'), now=Date.now(), today=tmDays()[tmKey(now)]||0;
  if(b){ b.classList.toggle('on',!!S.tm.on); b.textContent=`${tmLive?'🟢':'⏱'} ${tmFmt(today)} today`;
    b.title=`Time studied today. Time in the app counts by itself while you use it${tmLive?' (counting now)':' (paused: no tap or key for 5 minutes)'}. Add time away from the app on the Dashboard calendar: tap the day, then + Add time.`; }
  const t=document.getElementById('tmnow'); if(t) t.textContent=tmFmt(today);
  if(S.tm.on&&!tmH) tmH=setInterval(tmUpd,1000); if(!S.tm.on&&tmH){ clearInterval(tmH); tmH=null; } }
// The « study away from the app » timer button was removed 2026-12-19 (time away is added by hand on a calendar day).
// A timer still running from before is closed into a session (at most 3 h).
if(S.tm.on){ const e=Math.min(Date.now(),S.tm.on+3*3600e3); if(e-S.tm.on>=10000) S.tm.s.push([S.tm.on,e]); S.tm.on=null; S.tm.t=Date.now(); save(); }
// Automatic time (2026-12-19): time with the app open and in use counts by itself. Every 15 s, if the page is visible and
// you tapped, typed or scrolled in the last 5 minutes, the current session [start, end, 'a'] grows. Paused while the manual
// timer runs (no double counting). Saved to the browser every minute and synced every 10 minutes / when the app is hidden.
const AUTO_IDLE=5*60e3; let tmAct=Date.now(), tmCur=null, tmLoc=0, tmSync=Date.now(), tmLive=false;
['pointerdown','keydown','touchstart','wheel','scroll','input','mousemove'].forEach(e=>addEventListener(e,()=>{ const was=Date.now()-tmAct>=AUTO_IDLE; tmAct=Date.now(); if(was) tmAuto(); },{passive:true,capture:true}));
function tmAuto(){ const now=Date.now(); tmLive=document.visibilityState==='visible'&&now-tmAct<AUTO_IDLE&&!S.tm.on;
  if(tmLive){ const cur=tmCur&&S.tm.s.find(x=>x[0]===tmCur[0]);
    if(cur&&now-cur[1]<=45e3) cur[1]=now; else { tmCur=[now,now,'a']; S.tm.s.push(tmCur); }
    S.tm.t=now;
    if(now-tmSync>10*60e3){ tmSync=now; tmLoc=now; save(); }
    else if(now-tmLoc>60e3){ tmLoc=now; try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} } }
  tmUpd(); }
setInterval(tmAuto,15e3);
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'){ tmAuto(); tmSync=Date.now(); save(); } else { tmAct=Date.now(); tmAuto(); } });
addEventListener('pagehide',()=>{ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} });
// Last n days, oldest first: [{k, d (midnight), ms}]
function tmSeries(n){ const D=tmDays(), out=[]; for(let i=n-1;i>=0;i--){ const d=tmMid(Date.now(),-i); out.push({k:tmKey(d),d,ms:D[tmKey(d)]||0}); } return out; }
const tmDate=d=>new Date(d).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
// ⏱ Calendar card (minimal since 2026-12-19): one stats line, the month, and the details of the day you tap (default today).
let calSel=null;   // selected day key
function tmCard(){
  const now=Date.now(), D=tmDays(), today=D[tmKey(now)]||0, L30=tmSeries(30), w7=L30.slice(-7).reduce((a,x)=>a+x.ms,0);
  let streak=0; for(let i=L30.length-1;i>=0;i--){ if(L30[i].ms>=60000) streak++; else if(i<L30.length-1) break; }   // today doesn't break it yet
  const mname=new Date(new Date().getFullYear(),new Date().getMonth()+calM,1).toLocaleDateString(undefined,{month:'long',year:'numeric'});
  return `<div class="card tmc"><div class="row" style="align-items:center"><h2 style="margin:0;margin-right:auto">📅 ${mname}</h2><button class="chip" data-calm="-1" title="Previous month">‹</button><button class="chip" data-calm="1" ${calM>=0?'disabled':''} title="Next month">›</button></div>
    <p class="small muted" style="margin:4px 0 8px">Today <b id="tmnow">${tmFmt(today)}</b> · last 7 days <b>${tmFmt(w7)}</b> · <b>${streak}</b> day${streak===1?'':'s'} in a row · tap a day for details</p>${calView()}</div>`;
}
function calDay(k){ const now=Date.now(), isToday=k===tmKey(now), T=tmDays(), X=xpDays(), ms=T[k]||0, st=dayStatus(k,ms), tut=(S.tm.tutor[k]||{}).on;
  const sess=S.tm.s.filter(x=>(tmKey(x[0])===k||tmKey(x[1])===k)&&x[1]-x[0]>=30000), sum=f=>sess.filter(f).reduce((a,x)=>a+x[1]-x[0],0);
  const inApp=sum(x=>x[2]==='a'), away=sum(x=>x[2]!=='a')+(isToday&&S.tm.on?now-S.tm.on:0);
  return `<div class="calday"><div class="row" style="align-items:baseline"><b>${tmDate(kDate(k).getTime())}</b><span class="small">${ms?tmFmt(ms):'nothing logged'} · ${X[k]||0} XP${st!=='none'?' · '+ST_TXT[st]:''}</span>${k>=PLAN.track&&k<PLAN.test?`<span class="small muted">plan ${planOff(k)?'🎄 day off':tmFmt(planMin(k)*60000)}</span>`:''}</div>
    <div class="row small" style="margin-top:6px;gap:14px"><label class="caltut"><input type="checkbox" data-tut="${k}" ${tut?'checked':''}> 🎓 Tutor session (2 h, +${TUTOR_XP} XP)</label><span>📱 in the app <b>${tmFmt(inApp)}</b></span><span>✍ added by hand <b>${tmFmt(away)}</b></span><button class="chip" data-tm="add" data-day="${k}">+ Add time</button></div>
    ${sess.length?`<details class="small" style="margin-top:4px"><summary class="muted">${sess.length} session${sess.length>1?'s':''}</summary><div class="tmsess">${sess.map(x=>`<span class="chip" style="cursor:default">${x[2]==='a'?'📱':'⏱'} ${tmHm(x[0])}–${tmHm(x[1])} · ${tmFmt(x[1]-x[0])} <button class="chip" data-tmdel="${x[0]}" title="Delete this session" style="padding:0 6px">✕</button></span>`).join('')}</div></details>`:''}</div>`; }
function tutToggle(k,on){ S.tm.tutor[k]={on:on?1:0,t:Date.now()}; tmSave(); tmUpd(); toast(on?`🎓 Tutor session added: +2 h, +${TUTOR_XP} XP`:'🎓 Tutor session removed'); render(); }
function bindTm(){
  $app.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{ if(b.dataset.tm==='go') return tmToggle();
    const k=b.dataset.day||tmKey(Date.now()), isToday=k===tmKey(Date.now());
    const m=parseFloat(prompt(`Minutes of French to add for ${tmDate(kDate(k).getTime())} (time not counted by the app):`,'')); if(!(m>0)) return;
    const end=isToday?Date.now():kDate(k).getTime()+20*3600e3, st=Math.max(tmMid(end),end-m*60000); S.tm.s.push([st,end]); S.tm.s.sort((a,b)=>a[0]-b[0]); tmSave(); tmUpd(); render(); });
  $app.querySelectorAll('[data-tmdel]').forEach(b=>b.onclick=()=>{ const st=+b.dataset.tmdel, x=S.tm.s.find(y=>y[0]===st); if(!x||!confirm(`Delete the session ${tmHm(x[0])}–${tmHm(x[1])} (${tmFmt(x[1]-x[0])})?`)) return;
    S.tm.s=S.tm.s.filter(y=>y[0]!==st); S.tm.del[st]=Date.now(); tmSave(); tmUpd(); render(); });
  $app.querySelectorAll('[data-tut]').forEach(c=>c.onchange=()=>tutToggle(c.dataset.tut,c.checked));
  $app.querySelectorAll('[data-tutadd]').forEach(b=>b.onclick=()=>tutToggle(b.dataset.tutadd,true));
  $app.querySelectorAll('[data-calm]').forEach(b=>b.onclick=()=>{ calM=Math.min(0,calM+(+b.dataset.calm)); render(); });
  $app.querySelectorAll('[data-cal]').forEach(c=>c.onclick=()=>{ calSel=calSel===c.dataset.cal&&c.dataset.cal!==tmKey(Date.now())?null:c.dataset.cal; render(); });
}
// ---------- 📅 Calendar: time + XP for each day (added 2026-12-19) ----------
// XP per day = every XP with a date: questions (xpForAnswer), timed tests, ✍ Vocabulary / Spelling (2 per word per right day,
// +20 when known) and words saved (3 each). Flashcard boxes and the streak bonus have no date, so they count in the total only.
function xpDays(){ const D={}, add=(t,x)=>{ if(!t||!x) return; const k=tmKey(t); D[k]=(D[k]||0)+x; };
  for(const [id,h] of Object.entries(S.ans)){ const q=byId[id]; if(q) h.forEach((a,i)=>add(a.t,xpForAnswer(q,h,i))); }
  for(const e of S.exams) add(e.t,xpForExam(e));
  for(const e of S.words) add(e.t,3);
  for(const [k,v] of Object.entries(((S.tm||{}).tutor)||{})) if(v.on) D[k]=(D[k]||0)+TUTOR_XP;
  for(const K of ['vs','vv','va']) for(const r of Object.values((S[K]||{}).w||{})){ (r.h||[]).forEach((x,i,H)=>{ if(x.ok&&(i===0||dayKey(H[i-1].t)!==dayKey(x.t))) add(x.t,2); }); if(r.known) add(r.known,20); }
  return D; }
let calM=0;   // months back from this one
const calTime=ms=>{ const m=Math.round(ms/60000); return m<60?m+'m':Math.floor(m/60)+'h'+String(m%60).padStart(2,'0'); };
function calView(){
  const T=tmDays(), X=xpDays(), now=new Date(), first=new Date(now.getFullYear(),now.getMonth()+calM,1), y=first.getFullYear(), mo=first.getMonth();
  const n=new Date(y,mo+1,0).getDate(), lead=first.getDay(), todayK=tmKey(Date.now()), sel=calSel||todayK, cells=[], rows=[];
  let tt=0, tx=0;
  for(let i=0;i<lead;i++) cells.push('<div></div>');
  for(let d=1; d<=n; d++){ const t=new Date(y,mo,d).getTime(), k=tmKey(t), ms=T[k]||0, xp=X[k]||0, fut=k>todayK, st=fut?'fut':dayStatus(k,ms);
    tt+=ms; tx+=xp; if(!fut) rows.push([t,ms,xp]);
    const mark=planOff(k)?'🎄':(S.tm.tutor[k]||{}).on||(fut&&planTutor(k))?'🎓':'';
    cells.push(`<button class="calc st-${st}${k===todayK?' caltoday':''}${k===sel?' calsel':''}" ${fut?'disabled':`data-cal="${k}"`} title="${tmDate(t)}${fut?'':`: ${ms?tmFmt(ms):'nothing logged'} · ${xp} XP`}"><span class="cald">${d}${mark?` <span class="calmk">${mark}</span>`:''}</span>${fut?'':`<span class="calt">${ms>=60000?calTime(ms):''}</span><span class="calxp">${xp?xp+' XP':''}</span>`}</button>`); }
  const wd=[...Array(7)].map((_,i)=>new Date(2024,0,7+i).toLocaleDateString(undefined,{weekday:'narrow'}));
  const tbl=`<details class="small" style="margin-top:8px"><summary class="muted">This month: ${tmFmt(tt)} · ${tx} XP · show as a table</summary><table><tr><th>Date</th><th>Time</th><th>XP</th></tr>${rows.reverse().map(([t,ms,xp])=>`<tr><td>${tmDate(t)}${(S.tm.tutor[tmKey(t)]||{}).on?' 🎓':''}</td><td>${ms?tmFmt(ms):'–'}</td><td>${xp||'–'}</td></tr>`).join('')}</table></details>`;
  const leg=`<div class="row small muted calleg"><span><i class="st-r"></i>under 30 min</span><span><i class="st-y"></i>30–45</span><span><i class="st-g"></i>45+</span><span>🎓 tutor · 🎄 day off</span></div>`;
  return `<div class="cal">${wd.map(x=>`<div class="calh">${x}</div>`).join('')}${cells.join('')}</div>${leg}${sel<=todayK&&sel.slice(0,7)===tmKey(first.getTime()).slice(0,7)?calDay(sel):''}${tbl}`;
}
// ---------- 🎯 Assessment priorities, tracked on the Dashboard (moved from the study guide 2026-12-16) ----------
const READ_PRIO=[['inference','Inference: what the text implies'],['paraphrase','Paraphrase: the option that says the same thing'],['detail','Finding a detail'],['main-idea','Main idea vs secondary ideas'],['purpose','Purpose of the text'],['cloze','Cloze: connectors and vocabulary in context'],['vocab','Precise vocabulary']];
function prioBlock(test){
  const row=(t,title,pill)=>{ const ev=topicEv(t,test), n=BANK.filter(q=>q.test===test&&q.topic===t).length;
    return `<tr><td><b>${esc(title)}</b> ${pill||''} ${evPill(ev)}<div class="small muted">${evText(ev)}</div></td><td style="width:1%">${n?`<button class="btn secondary small" data-topic="${t}" data-test="${test}">Practise</button>`:''}</td></tr>`; };
  if(test==='written'){ if(!AS) return '';
    const items=G.syllabus.flatMap(c=>c.items).filter(i=>['r','s','n'].includes(i.as)&&i.topic).sort((a,b)=>AS_ORDER[a.as]-AS_ORDER[b.as]);
    const pr=items.filter(i=>topicEv(i.topic,test).st==='proven').length;
    return `<h3>🎯 Your priorities <span class="small muted">(FFF assessment, 13 Nov: Written ${AS.written.mark}/${AS.written.of}, level ${AS.written.level} → goal B)</span></h3>
      <p class="small muted" style="margin:0 0 4px">${pr}/${items.length} proven. Progress = your first try on new questions of that topic, first answers vs latest.</p><table class="sk">${items.map(i=>row(i.topic,i.t,asPill(i.as))).join('')}</table>`; }
  const pr=READ_PRIO.filter(([t])=>topicEv(t,test).st==='proven').length;
  return `<h3>🎯 Your priorities <span class="small muted">(assessed ${AS?`${AS.reading.mark}/${AS.reading.of}, level ${AS.reading.level}`:'B'} → goal C)</span></h3>
    <p class="small muted" style="margin:0 0 4px">${pr}/${READ_PRIO.length} proven. Level C means details, inferences and fine shades of meaning.</p><table class="sk">${READ_PRIO.map(([t,l])=>row(t,l)).join('')}</table>`;
}
function home(){
  const card=test=>{
    const s=stats(q=>q.test===test), r=REAL[test], total=BANK.filter(q=>q.test===test).length;
    const seen=BANK.filter(q=>q.test===test&&hist(q.id).length).length;
    const due=BANK.filter(q=>q.test===test&&isDue(q.id)).length;
    const weak=Object.entries(s.tp).filter(([,v])=>v[1]>=3).map(([k,v])=>[k,v[0]/v[1],v[1]]).sort((a,b)=>a[1]-b[1]).slice(0,4);
    const goalP=r[r.goal];
    const lastExam=S.exams.filter(e=>e.test===test).slice(-1)[0];
    return `<div class="card"><h2>${r.label}</h2>
      <div class="muted small">Goal: <b>${r.goal}</b>${test==='written'?' (stretch: C)':''}. On the real test that means ≥ ${pct(goalP)}% (${test==='reading'?'38/50 for C':'31/55 for B · 43/55 for C'})</div>
      <div class="row" style="margin:12px 0"><div><div class="stat">${s.fresh==null?'–':pct(s.fresh)+'%'}</div><div class="small muted">first try on new B/C questions<br>(last ${s.freshN})</div></div>
      <div><div class="stat">${s.pace==null?'–':Math.round(s.pace)+' s'}</div><div class="small muted">per question (median)<br>real test: ${test==='reading'?'108':'98'} s</div></div>
      <div><div class="stat">${seen}/${total}</div><div class="small muted">questions seen<br>${total-seen} still new</div></div></div>
      ${bar(s.fresh,goalP)}<div class="small muted" style="margin-top:4px">Bar = first-try accuracy on B/C questions you'd never seen; line = your goal. ${s.fresh!=null&&s.freshN>=15?'Honest estimate: about level <b>'+levelFromPct(test,s.fresh)+'</b>.':'Answer 15+ new B/C questions for an estimate.'}
      ${s.pace!=null&&s.pace>(test==='reading'?108:98)?` <b style="color:var(--warn)">You're slower than the real test's pace.</b>`:''}
      ${s.bc!=null?` <span title="Includes repeats, which you partly remember">(All recent answers, repeats included: ${pct(s.bc)}%.)</span>`:''}</div>
      ${trendChart(s.firstsBC,goalP)}
      <h3>By level</h3><table>${['A','B','C'].map(l=>{const [o,t]=s.lv[l];return `<tr><td>Level ${l}</td><td style="width:55%">${bar(t?o/t:0)}</td><td>${t?pct(o/t)+'% ('+t+')':'–'}</td></tr>`;}).join('')}</table>
      ${weak.length?`<h3>Weakest topics</h3><table>${weak.map(([k,p,c])=>`<tr><td>${esc(topicName(k))}</td><td>${pct(p)}% <span class="muted small">(${c})</span></td><td><button class="btn secondary small" data-topic="${k}" data-test="${test}">Drill</button></td></tr>`).join('')}</table>`:''}
      ${prioBlock(test)}
      ${test==='written'?skillGraph():''}
      ${lastExam?`<p class="small">Last timed test: <b>${lastExam.score}/${lastExam.total}</b> → ${esc(lastExam.level)} <span class="muted">(${new Date(lastExam.t).toLocaleDateString()})</span></p>`:''}
      <div class="row" style="margin-top:12px"><button class="btn" data-smart="${test}">Smart practice (15)</button>${due?`<button class="btn secondary" data-due="${test}">Review ${due} mistake${due>1?'s':''}</button>`:''}</div></div>`;
  };
  // Dashboard (consolidated 2026-12-19): Today's session · calendar · graph · one Progress card with tabs (Reading / Written / Quest)
  const ptabs=`<div class="row" style="gap:4px;margin-bottom:10px"><h2 style="margin:0;margin-right:auto">📊 Progress</h2>${[['reading','📖 Reading'],['written','✍ Written'],['quest','🎮 Quest']].map(([k,l])=>`<button class="chip${hpTab===k?' on':''}" data-hpt="${k}">${l}</button>`).join('')}</div>`;
  const pcard=(hpTab==='quest'?questCard():card(hpTab)).replace('<div class="card">','<div class="card">'+ptabs);
  $app.innerHTML=`${sessCard()}${tmCard()}${progressCard()}${pcard}
  <details class="card small"><summary><b>How to use this</b></summary>
  <ol><li><b>Baseline:</b> take the official PSC Level Tests under <i>Practice → ⏱ Timed tests</i> (60 min reading, 45 min written). They give a level using the PSC's own table. Only the first attempt is a true measure, because after that you'll remember the answers.</li>
  <li><b>Daily:</b> use <i>Smart practice</i>. It mixes questions you haven't seen, questions you missed, and your weakest topics. Every mistake shows why the right answer is right, why yours is wrong, and the relevant rule card.</li>
  <li><b>Mistakes</b> keep coming back until you get them right twice in a row.</li>
  <li><b>Exam rehearsal:</b> the simulated tests use the real-test format and are scored against the official SLE score bands.</li></ol>
  <p class="muted">The real tests are entirely in French: emails, memos, bulletins, report and research excerpts. Reading = fill-in-the-blank + questions about the text (50 scored, 90 min, C = 38+). Written = fill-in-the-blank + error identification (55 scored, 90 min, B = 31+, C = 43+). Each also has 10 unscored pilot questions. The original questions here are all in French to match. PSC sample levels marked "est." are estimates.</p></details>`;
  bindToday(); bindQuest(); bindProgress(); bindTm(); $app.querySelectorAll('[data-hpt]').forEach(b=>b.onclick=()=>{ hpTab=b.dataset.hpt; render(); }); { const b=document.getElementById('sessgo'); if(b) b.onclick=sessNext; const m=document.getElementById('sessmore'); if(m) m.onclick=sessMore; } if(typeof bindFocus==='function') bindFocus();
  $app.querySelectorAll('[data-smart]').forEach(b=>b.onclick=()=>startQuiz(smartPick(q=>q.test===b.dataset.smart,15),'practice','Smart practice'));
  $app.querySelectorAll('[data-due]').forEach(b=>b.onclick=()=>startQuiz(shuffle(BANK.filter(q=>q.test===b.dataset.due&&isDue(q.id)).map(q=>q.id)),'practice','Mistake review'));
  $app.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>startQuiz(smartPick(q=>q.test===b.dataset.test&&q.topic===b.dataset.topic,10),'practice','Drill: '+topicName(b.dataset.topic)));
  $app.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>{const k=b.dataset.skill;startQuiz(smartPick(q=>q.test==='written'&&skillsOf(q).includes(k),10),'practice','Drill: '+SKILLS.find(x=>x[0]===k)[1]);});
}

function smartPick(filter,n){
  const pool=BANK.filter(filter);
  const tpAcc={};const s=stats(filter);for(const [k,v] of Object.entries(s.tp))tpAcc[k]=v[0]/v[1];
  const scored=pool.map(q=>{const h=hist(q.id);let w=Math.random();
    if(isDue(q.id))w+=3; else if(!h.length)w+=2; else if(lastOk(q.id))w-=1;
    if(tpAcc[q.topic]!=null&&tpAcc[q.topic]<0.7)w+=1;
    if(q.level!=='A')w+=0.5;
    // keep PSC sample questions mostly for the timed baseline, unless already used
    if(q.src==='psc'&&!S.exams.some(e=>e.kind==='psc'&&e.test===q.test))w-=2.5;
    return [w,q.id];});
  return scored.sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);
}

// Practice, ❌ Mistakes and ⏱ Timed tests are tabs of one menu item since 2026-12-19
function practiceTabs(){ const due=BANK.filter(q=>isDue(q.id)).length; return `<div class="row" style="margin-bottom:12px">${[['practice','✍ Practice'],['mistakes',`❌ Mistakes${due?' ('+due+' due)':''}`],['exams','⏱ Timed tests']].map(([k,l])=>`<button class="btn ${view===k?'':'secondary'}" data-pt="${k}">${l}</button>`).join('')}</div>`; }
function practice(){
  const tps=t=>Object.entries(TOPICS).filter(([,v])=>v.test===t||v.test==='both').map(([k,v])=>`<label class="chk"><input type="checkbox" name="tp" value="${k}" checked>${esc(v.name)}</label>`).join('');
  $app.innerHTML=practiceTabs()+`<div class="card"><h2>Custom practice</h2><p class="muted small">Instant feedback after each question, with an explanation whenever you miss one.</p>
  <h3>Test</h3><label class="chk"><input type="radio" name="test" value="reading" checked>Reading</label><label class="chk"><input type="radio" name="test" value="written">Written</label>
  <h3>Level</h3>${['A','B','C'].map(l=>`<label class="chk"><input type="checkbox" name="lv" value="${l}" ${l!=='A'?'checked':''}>${l}</label>`).join('')}
  <h3>Source</h3><label class="chk"><input type="checkbox" name="src" value="original" checked>Original (French-only, real-test style)</label><label class="chk"><input type="checkbox" name="src" value="psc" checked>PSC sample questions</label>
  <h3>Which questions</h3><select id="focus"><option value="smart">Smart mix (new + missed + weak topics)</option><option value="new">Unseen only</option><option value="due">Mistakes due for review</option><option value="all">Random from all</option></select>
  &nbsp; How many: <input type="number" id="cnt" value="15" min="1" max="200" style="width:70px">
  <h3>Topics <button class="btn secondary small" id="tAll">all</button> <button class="btn secondary small" id="tNone">none</button></h3><div id="tps"></div>
  <p id="avail" class="small muted"></p><button class="btn" id="go">Start</button></div>`;
  const tpsEl=document.getElementById('tps');
  const fillTopics=()=>{tpsEl.innerHTML=tps(document.querySelector('[name=test]:checked').value);upd();};
  const filt=()=>{const t=document.querySelector('[name=test]:checked').value;const lv=[...document.querySelectorAll('[name=lv]:checked')].map(x=>x.value);
    const src=[...document.querySelectorAll('[name=src]:checked')].map(x=>x.value);const tp=[...document.querySelectorAll('[name=tp]:checked')].map(x=>x.value);
    const f=document.getElementById('focus').value;
    return q=>q.test===t&&lv.includes(q.level)&&src.includes(q.src)&&tp.includes(q.topic)&&(f!=='new'||!hist(q.id).length)&&(f!=='due'||isDue(q.id));};
  const upd=()=>{document.getElementById('avail').textContent=BANK.filter(filt()).length+' questions match.';};
  $app.querySelectorAll('input,select').forEach(el=>el.addEventListener('change',()=>{if(el.name==='test')fillTopics();else upd();}));
  tpsEl.addEventListener('change',upd);
  document.getElementById('tAll').onclick=()=>{tpsEl.querySelectorAll('input').forEach(i=>i.checked=true);upd();};
  document.getElementById('tNone').onclick=()=>{tpsEl.querySelectorAll('input').forEach(i=>i.checked=false);upd();};
  fillTopics();
  document.getElementById('go').onclick=()=>{const f=filt(),n=+document.getElementById('cnt').value||15,mode=document.getElementById('focus').value;
    const ids=mode==='smart'?smartPick(f,n):shuffle(BANK.filter(f).map(q=>q.id)).slice(0,n);
    if(!ids.length)return alert('No questions match those filters.');startQuiz(ids,'practice','Custom practice');};
}

function exams(){
  const pscR=BANK.filter(q=>q.src==='psc'&&q.test==='reading').sort((a,b)=>a.num-b.num).map(q=>q.id);
  const pscW=BANK.filter(q=>q.src==='psc'&&q.test==='written').sort((a,b)=>a.num-b.num).map(q=>q.id);
  const taken=t=>S.exams.filter(e=>e.kind==='psc'&&e.test===t).length;
  $app.innerHTML=practiceTabs()+`<div class="grid">
  <div class="card"><h2>Official PSC Level Test: Reading</h2><p class="small">The 40 questions from your PSC booklet, 60 minutes, scored with the PSC table (C = 33+/40).</p>${taken('reading')?`<p class="small" style="color:var(--warn)">You've taken this ${taken('reading')}×. Retakes overestimate your level because you remember the answers.</p>`:''}<button class="btn" id="e1">Start (60 min)</button></div>
  <div class="card"><h2>Official PSC Level Test: Written</h2><p class="small">The 40 questions from your PSC booklet, 45 minutes, scored with the PSC table (B = 26+/40, C = 36+/40).</p>${taken('written')?`<p class="small" style="color:var(--warn)">You've taken this ${taken('written')}×. Retakes overestimate your level.</p>`:''}<button class="btn" id="e2">Start (45 min)</button></div>
  <div class="card"><h2>Simulated Reading test (unsupervised format)</h2><p class="small">25 French-only questions from the original bank (mostly B/C), 45 minutes. This matches the unsupervised Level B/C reading test, where <b>C = 19/25 (76%)</b>.</p><button class="btn" id="e3">Start (45 min)</button></div>
  <div class="card"><h2>Simulated Written test</h2><p class="small">30 mixed fill-in-the-blank and error-ID questions from the original bank, 40 minutes (the real test's pace: about 1.4 min per question). Scored against the official bands: <b>B ≥ 56%, C ≥ 78%</b>.</p><button class="btn" id="e4">Start (40 min)</button></div>
  </div><p class="muted small">Timed tests show no feedback until you submit, just like the real thing. You can flag questions and jump between them.</p>
  <div class="card"><h2>🎯 Official score bands (PSC), including E</h2>
   <table class="sk"><tr><th>Level</th><th>Reading comprehension<br><span class="small muted">score out of 50</span></th><th>Written expression<br><span class="small muted">score out of 55</span></th><th>Same level on the app's simulated tests</th></tr>
   ${[['X','0–17','0–19','below 36%'],['A','18–27','20–30','Reading 36%+ · Written 36%+'],['B','28–37','31–42','Reading 56%+ · Written 56%+'],['C','38–44','43–51','Reading 76%+ · Written 78%+'],['E','45–50','52–55','Reading 90%+ · Written 95%+']].map(([l,r,w,p])=>`<tr${l==='E'?' style="font-weight:650"':''}><td>${l==='X'?'X':`<span class="lvb lv${l==='E'?'C':l}" style="${l==='E'?'background:var(--ok)':''}">${l}</span>`}</td><td>${r}</td><td>${w}</td><td class="small">${p}</td></tr>`).join('')}</table>
   <ul class="small" style="margin-top:8px">
    <li><b>E = exemption:</b> it isn't a level above C. It means you met level C and are not expected to lose it, so you are exempt from further testing in that skill <b>indefinitely</b> (no re-test when your C would expire).</li>
    <li><b>E is only possible on the supervised tests.</b> The unsupervised tests can't give an E, even with a perfect score.</li>
    <li><b>Reading test:</b> 60 multiple-choice questions, of which 50 are scored (10 unmarked pilot questions), 90 minutes. E = at most 5 mistakes on the scored questions.</li>
    <li><b>Written test:</b> E = 52+ of 55, i.e. at most 3 mistakes. There is a 30-day wait before a retest.</li>
    <li>Your goals: Reading C (38/50), Written B (31/55) or better. The 13 Nov FFF assessment put you at Reading B (10/15) and Written A (16/30).</li></ul>
   <p class="small muted">Source: PSC, <a href="https://www.canada.ca/en/public-service-commission/services/second-language-testing-public-service/second-language-evaluation-reading/the-test.html" target="_blank" rel="noopener">Test of reading comprehension</a> and <a href="https://www.canada.ca/en/public-service-commission/services/second-language-testing-public-service/managers/sle-written.html" target="_blank" rel="noopener">Test of written expression</a> (checked 8 Dec 2026).</p></div>`;
  document.getElementById('e1').onclick=()=>startQuiz(pscR,'exam','PSC Level Test: Reading',{test:'reading',kind:'psc',min:60});
  document.getElementById('e2').onclick=()=>startQuiz(pscW,'exam','PSC Level Test: Written',{test:'written',kind:'psc',min:45});
  const sim=(test,n)=>{const pool=BANK.filter(q=>q.test===test&&q.src==='original');const a=shuffle(pool.filter(q=>q.level!=='A')),b=shuffle(pool.filter(q=>q.level==='A'));
    return a.slice(0,Math.min(a.length,Math.round(n*0.85))).concat(b).slice(0,n).map(q=>q.id);};
  document.getElementById('e3').onclick=()=>startQuiz(sim('reading',25),'exam','Simulated Reading test',{test:'reading',kind:'sim',min:45});
  document.getElementById('e4').onclick=()=>startQuiz(sim('written',30),'exam','Simulated Written test',{test:'written',kind:'sim',min:40});
}

function mistakes(){
  const due=BANK.filter(q=>isDue(q.id));
  const everMissed=BANK.filter(q=>hist(q.id).some(a=>!a.ok));
  const rows=everMissed.map(q=>{const h=hist(q.id);return `<tr><td>${pills(q)}<div class="small">${esc(q.q.length>90?q.q.slice(0,90)+'…':q.q)} ${q.test==='written'?'<span class="muted">· '+esc(q.passage.replace(/\*\*/g,'').slice(0,70))+'…</span>':''}</div></td><td class="small">${h.filter(a=>!a.ok).length}✗ / ${h.filter(a=>a.ok).length}✓</td><td>${(()=>{const r=srs(q.id);return r.due?'<span class="pill" style="background:var(--badbg)">due now</span>':r.learning?`<span class="pill">next review in ${Math.max(1,Math.ceil((r.next-Date.now())/DAY))} d</span>`:'<span class="pill" style="background:var(--okbg)">mastered</span>';})()}</td></tr>`;}).join('');
  const sched=BANK.filter(q=>{const r=srs(q.id);return r.learning&&!r.due;}).length;
  $app.innerHTML=practiceTabs()+`<div class="card"><h2>Mistakes</h2><p class="small muted">Spaced review: a missed question comes back after 1 day, then 3, 7 and 21 days. Each time you get it right when it's due, the gap grows. A miss starts it over. ${sched?`<b>${sched}</b> more ${sched>1?'are':'is'} scheduled for later days.`:''}</p>
  <div class="row"><button class="btn" id="m1" ${due.length?'':'disabled'}>Review all ${due.length} due</button>
  <button class="btn secondary" id="m2" ${due.some(q=>q.test==='reading')?'':'disabled'}>Reading only</button>
  <button class="btn secondary" id="m3" ${due.some(q=>q.test==='written')?'':'disabled'}>Written only</button></div>
  ${rows?`<h3>Every question you've missed</h3><table>${rows}</table>`:'<p>No mistakes yet. Go practise!</p>'}</div>`;
  const st=(f,t)=>startQuiz(shuffle(due.filter(f).map(q=>q.id)),'practice',t);
  document.getElementById('m1').onclick=()=>st(()=>true,'Mistake review');
  document.getElementById('m2').onclick=()=>st(q=>q.test==='reading','Mistake review: Reading');
  document.getElementById('m3').onclick=()=>st(q=>q.test==='written','Mistake review: Written');
}

function rules(){
  const sec=t=>Object.entries(TOPICS).filter(([,v])=>v.test===t||(t==='written'&&v.test==='both')).map(([k,v])=>{const c=BANK.filter(q=>q.topic===k).length;
    return `<details class="card" style="padding:12px 16px"><summary><b>${esc(v.name)}</b> <span class="muted small">(${c} questions)</span></summary><div class="rule">${v.card}</div>${c?`<button class="btn secondary small" style="margin-top:8px" data-k="${k}">Practise this topic</button>`:''}${(window.LESSONS||[]).filter(l=>l.topic===k).map(l=>` <button class="btn small" style="margin-top:8px" data-lesson="${l.id}">🎓 Learn: ${esc(l.name)}</button>`).join('')}</details>`;}).join('');
  $app.innerHTML=`<h2>Reading strategies</h2>${sec('reading')}<h2 style="margin-top:24px">Written-expression rules</h2>${sec('written')}`;
  $app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>startQuiz(smartPick(q=>q.topic===b.dataset.k,10),'practice','Drill: '+topicName(b.dataset.k)));
  $app.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>{lq=null;lStep={id:b.dataset.lesson,i:0};go('learn');});
}

function flagsHTML(){
  const F=Object.entries(S.flags||{}).filter(([id])=>byId[id]); if(!F.length) return '';
  return `<div class="card"><h2>🚩 Reported questions (${F.length})</h2><p class="small muted">Download the file and give it to Claude (or show your tutor) to get these checked and fixed.</p>
   <table>${F.map(([id,f])=>`<tr><td class="small"><b>${esc(id)}</b> · ${esc(byId[id].q.slice(0,60))}<div>${esc(f.note)}</div></td><td><button class="chip" data-fq="${esc(id)}">open</button><button class="chip" data-fx="${esc(id)}">✕</button></td></tr>`).join('')}</table>
   <button class="btn secondary" id="fdl" style="margin-top:8px">Download reports</button></div>`;
}
function bindFlags(){
  $app.querySelectorAll('[data-fq]').forEach(b=>b.onclick=()=>startQuiz([b.dataset.fq],'practice','Reported question'));
  $app.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{delete S.flags[b.dataset.fx];save();history();});
  const d=document.getElementById('fdl'); if(d) d.onclick=()=>{ const out=Object.entries(S.flags).filter(([id])=>byId[id]).map(([id,f])=>{const q=byId[id];return {id,report:f.note,yourChoice:f.choice?q.opts[f.choice-1]:null,key:q.opts[q.a-1],passage:q.passage,q:q.q,opts:q.opts,why:q.why};});
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,1)],{type:'application/json'}));a.download='sle-reported-questions.json';document.body.appendChild(a);a.click();a.remove(); };
}
function history(){
  const rows=S.exams.slice().reverse().map(e=>`<tr><td>${new Date(e.t).toLocaleString()}</td><td>${esc(e.title)}</td><td><b>${e.score}/${e.total}</b> (${pct(e.score/e.total)}%)</td><td>${esc(e.level)}</td><td>${Math.round(e.sec/60)} min</td></tr>`).join('');
  const nAns=Object.values(S.ans).reduce((s,h)=>s+h.length,0);
  $app.innerHTML=`<div class="card"><h2>Timed test history</h2>${rows?`<table><tr><th>Date</th><th>Test</th><th>Score</th><th>Level</th><th>Time</th></tr>${rows}</table>`:'<p class="muted">No timed tests yet.</p>'}</div>
  ${syncCard()}
  <div class="card"><h2>Your data</h2><p class="small">${nAns} answers recorded. ${SYNC.on?'':'Without sync, progress is saved only in this browser. Export it to back it up or move it to another computer.'}</p>
  <p class="small">Import <b>merges</b> a backup into this browser, so nothing is lost. ${S.lastBackup?'Last backup: '+new Date(S.lastBackup).toLocaleDateString()+'.':'No backup yet.'}</p>
  <button class="btn" id="ex">Export progress</button><button class="btn secondary" id="im">Import (merge)</button><button class="btn secondary" id="rs" style="margin-left:24px">Reset everything</button><input type="file" id="f" accept=".json" hidden></div>
  ${flagsHTML()}`;
  document.getElementById('ex').onclick=()=>{exportProgress();history();};
  bindFlags(); bindSync();
  document.getElementById('im').onclick=()=>document.getElementById('f').click();
  document.getElementById('f').onchange=e=>{const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d.ans)throw 0;S=mergeS(S,d);S.exams=S.exams||[];S.words=S.words||[];S.flags=S.flags||{};S.del=S.del||{};save();updNav();alert('Merged into this browser.');go('history');}catch(x){alert('That file is not a valid progress export.');}};r.readAsText(e.target.files[0]);};
  document.getElementById('rs').onclick=()=>{if(confirm('Erase ALL progress and history? (Export first if unsure.)')){S={ans:{},exams:[],words:[],flags:{},del:{},resetAt:Date.now()};save();updNav();go('home');}};
}

function installHTML(){
  if(PWA.standalone()) return '<p class="small">📲 You\'re using the installed app. It works offline; sync catches up when you\'re back online.</p>';
  if(location.protocol!=='https:') return '<p class="small muted">📲 To install it as an app on a phone, open the online version: daero-git.github.io/sle-french-study</p>';
  return `<p class="small"><b>📲 Install as an app</b> (own icon, full screen, works offline):</p>
   <button class="btn secondary" id="pwaInst" ${PWA.prompt?'':'hidden'}>📲 Install app</button>
   ${PWA.ios()?'<p class="small">On iPhone / iPad: open this page in <b>Safari</b>, tap <b>Share</b> (□↑), then <b>Add to Home Screen</b>.</p>':`<p class="small muted" ${PWA.prompt?'hidden':''}>If no Install button shows: in Chrome or Brave, open the ⋮ menu → <b>Add to Home screen</b> / <b>Install app</b>. On iPhone, use Safari → Share → Add to Home Screen.</p>`}`;
}
function syncCard(){
  const tokUrl='https://github.com/settings/tokens/new?scopes=gist&description='+encodeURIComponent('SLE French Study sync');
  if(SYNC.kind==='gist') return `<div class="card"><h2>☁ Sync & devices</h2>
   <p class="small">Sync is on. Progress saves to a secret gist on your GitHub account a few seconds after each answer, and whenever you come back to this tab. <span id="syncst2" class="muted">${esc(SYNC.msg||'')}</span></p>
   <div class="row"><button class="btn" id="synow">Sync now</button><button class="btn secondary" id="syadd">📱 Add a device</button><button class="btn secondary" id="syoff">Turn off on this device</button></div>
   <div id="syqr"></div>${installHTML()}</div>`;
  return `<div class="card"><h2>☁ Sync & devices</h2>
   ${SYNC.kind==='nas'?'<p class="small">This copy already syncs with the NAS (home network only). GitHub sync works anywhere and replaces it on this device.</p>':''}
   <p class="small">Keeps your progress the same on every computer and phone, using a secret gist on your GitHub account. Set it up once:</p>
   <ol class="small"><li><a href="${tokUrl}" target="_blank" rel="noopener">Create a GitHub token</a> (signed in to GitHub). Only the <b>gist</b> box should be ticked. Pick an expiry (or “No expiration”), then <b>Generate token</b> and copy it. Keep it in your password manager.</li>
   <li>Paste it here and press Connect. The first device creates the gist; the others find it and merge.</li>
   <li>To add a phone afterwards, press <b>📱 Add a device</b> on a connected computer and scan the QR code.</li></ol>
   <p class="small muted">The token stays in this browser only. It can read and write your gists, nothing else: no code, repos or settings. You can paste a setup link here instead of a token.</p>
   <div class="row"><input type="password" id="sytok" placeholder="ghp_… or github_pat_… (or a setup link)" autocomplete="off" style="flex:1;min-width:220px;padding:6px"><button class="btn" id="syon">Connect</button></div>
   <p class="small" id="symsg"></p>${installHTML()}</div>`;
}
function bindSync(){
  const on=(id,f)=>{const e=document.getElementById(id); if(e) e.onclick=f;};
  on('pwaInst',async()=>{ if(!PWA.prompt)return; PWA.prompt.prompt(); await PWA.prompt.userChoice.catch(()=>{}); PWA.prompt=null; history(); });
  on('syadd',()=>{ const box=document.getElementById('syqr'); if(box.innerHTML){ box.innerHTML=''; return; }
    const base=location.protocol==='https:'?location.origin+location.pathname:'https://daero-git.github.io/sle-french-study/';
    const link=base+'#sync='+gistTok();
    let img=''; if(window.qrcode){ const q=qrcode(0,'M'); q.addData(link); q.make(); img=q.createSvgTag({cellSize:5,margin:4,scalable:false}); }
    box.innerHTML=`<div class="card" style="margin-top:12px;background:#fff;color:#111;text-align:center"><div style="display:inline-block;background:#fff">${img}</div>
      <p class="small" style="color:#111">Scan this with the phone's camera and open the link. It opens the app and turns sync on there.<br><b>This code contains your token: don't screenshot or share it.</b></p>
      <p class="small" style="color:#111">iPhone: Safari and the home-screen app keep separate data. Add the app to the home screen first, open it, then paste the setup link into its Connect box (<button class="chip" id="sycopy">Copy setup link</button>, then AirDrop or paste it).</p>
      <button class="btn secondary" id="syhide">Hide</button></div>`;
    document.getElementById('syhide').onclick=()=>{box.innerHTML='';};
    document.getElementById('sycopy').onclick=async()=>{ try{ await navigator.clipboard.writeText(link); toast('Setup link copied'); }catch(e){ prompt('Copy this setup link:',link); } };
    setTimeout(()=>{ if(document.getElementById('syhide')) box.innerHTML=''; },120000); });
  on('synow',async()=>{ SYNC.msg='☁ Syncing…'; syncShow(); await syncNow(); });
  on('syoff',()=>{ if(!confirm('Stop syncing on this device? Progress already here stays, and the gist keeps its copy.'))return;
    localStorage.removeItem('sleGistToken'); localStorage.removeItem('sleGistId'); SYNC.on=false; SYNC.kind=null; SYNC.msg=''; history(); });
  on('syon',async()=>{ let t=document.getElementById('sytok').value.trim(); const m=document.getElementById('symsg'); const lk=t.match(/#sync=([\w-]{20,})/); if(lk) t=lk[1];
    if(!/^(ghp_|github_pat_|gho_)\w{20,}/.test(t)){ m.textContent='That doesn’t look like a GitHub token (it starts with ghp_ or github_pat_).'; return; }
    localStorage.setItem('sleGistToken',t); localStorage.removeItem('sleGistId'); m.textContent='Connecting…';
    SYNC.on=true; SYNC.kind='gist'; const ok=await syncNow();
    if(ok){ alert('Sync is on. Your progress on this device was merged with the copy on GitHub.'); history(); }
    else { const why=SYNC.err?SYNC.err.message:'unknown error'; localStorage.removeItem('sleGistToken'); localStorage.removeItem('sleGistId'); SYNC.on=false; SYNC.kind=null; SYNC.msg='';
      m.textContent='Couldn’t connect: '+why+'. Nothing was changed.'; } });
}

// ---------- Quiz engine ----------
function startQuiz(ids,mode,title,opt){
  if(!ids.length)return alert('Nothing to practise here yet.');
  quiz={ids,mode,title,opt:opt||{},i:0,ch:{},flag:{},done:false,t0:Date.now(),practiceLog:[]};
  if(mode==='exam'){quiz.end=Date.now()+quiz.opt.min*60000;}
  go('quiz');
  if(mode==='exam') timerH=setInterval(tick,1000);
}
function tick(){const el=document.getElementById('timer');if(!quiz||quiz.done)return;const left=Math.max(0,quiz.end-Date.now());
  if(el){const m=Math.floor(left/60000),s=Math.floor(left/1000)%60;el.textContent=`${m}:${String(s).padStart(2,'0')}`;el.classList.toggle('low',left<5*60000);}
  if(left<=0){alert("Time's up! Submitting.");submitExam();}}

function trackTime(){ // time spent per question (summed over visits), used for the pace stat
  if(!quiz)return; const now=Date.now(); quiz.tq=quiz.tq||{};
  if(quiz.shownFor&&quiz.ch[quiz.shownFor]==null||quiz.mode==='exam'&&quiz.shownFor) quiz.tq[quiz.shownFor]=(quiz.tq[quiz.shownFor]||0)+(now-quiz.shownAt);
  quiz.shownAt=now; }
function renderQuiz(){
  const q=byId[quiz.ids[quiz.i]],ex=quiz.mode==='exam',ch=quiz.ch[q.id],answered=!ex&&ch!=null;
  if(quiz.shownFor!==q.id){ trackTime(); quiz.shownFor=q.id; }
  let h=`<div class="card"><div class="row"><h2 style="margin:0;margin-right:auto">${esc(quiz.title)}</h2>${ex?'<span>⏱ <span class="timer" id="timer"></span></span>':''}<span class="muted">${quiz.i+1} / ${quiz.ids.length}</span></div>
  ${ex?`<div class="dots">${quiz.ids.map((id,i)=>`<button data-j="${i}" class="${quiz.ch[id]!=null?'ans':''} ${i===quiz.i?'cur':''} ${quiz.flag[id]?'flag':''}">${i+1}</button>`).join('')}</div>`:bar(quiz.i/quiz.ids.length)}
  </div><div class="card"><div class="row" style="margin-bottom:6px"><div>${ex?'':pills(q)}</div>${ex?'':`<button class="chip" id="flagq" style="margin-left:auto" title="Report a problem with this question">${S.flags[q.id]?'🚩 Reported':'🚩'}</button><button class="chip" id="tren" title="Show the whole question in English (shortcut: E)">${quiz.en&&quiz.en[q.id]?'🇫🇷 Hide English':'🇬🇧 English'}</button>`}</div>
  ${q.passage?`<div class="passage">${renderPassage(q)}</div>`:''}<div class="qtext">${esc(q.q)}</div>
  ${!ex&&quiz.en&&quiz.en[q.id]?enHTML(q):''}
  ${q.opts.map((o,k)=>{const n=k+1;let cls='';if(answered){if(n===q.a)cls='ok';else if(n===ch)cls='bad';}else if(ch===n)cls='sel';
    return `<button class="opt ${cls}${answered?' done':''}" data-n="${n}"><span class="k">(${n})</span><span class="ot">${esc(o)}</span></button>`;}).join('')}
  ${answered?explainHTML(q,ch):''}
  <div class="row" style="margin-top:14px">`;
  if(ex) h+=`<button class="btn secondary" id="prev" ${quiz.i?'':'disabled'}>← Prev</button><button class="btn secondary" id="flag">${quiz.flag[q.id]?'Unflag':'Flag'}</button><button class="btn" id="next">${quiz.i<quiz.ids.length-1?'Next →':'Review & submit'}</button><span style="margin-left:auto"></span><button class="btn secondary" id="submit">Submit test</button>`;
  else h+=answered?`<button class="btn" id="next">${quiz.i<quiz.ids.length-1?'Next →':'See results'}</button>`:(ex?'':'<span class="kbd">Tip: press 1–4 to answer, Enter for next · click any word in the text to look it up or save it (Shift+click on an answer choice)</span>');
  h+=`<span style="margin-left:auto"></span>${!ex?'<button class="btn secondary" id="quit">End session</button>':''}</div></div>`;
  $app.innerHTML=h; if(!ex) wordify($app);
  if(ex) tick();
  $app.querySelectorAll('.opt').forEach(b=>b.onclick=e=>{if(e.shiftKey)return;choose(+b.dataset.n);});
  $app.querySelectorAll('.dots button').forEach(b=>b.onclick=()=>{quiz.i=+b.dataset.j;renderQuiz();});
  const on=(id,f)=>{const el=document.getElementById(id);if(el)el.onclick=f;};
  on('tren',()=>toggleEN(q)); on('flagq',()=>flagQ(q,ch));
  on('next',next);on('prev',()=>{quiz.i--;renderQuiz();});on('flag',()=>{quiz.flag[q.id]=!quiz.flag[q.id];renderQuiz();});
  on('submit',()=>{const un=quiz.ids.filter(id=>quiz.ch[id]==null).length;if(confirm(un?`${un} unanswered. Submit anyway?`:'Submit the test?'))submitExam();});
  on('quit',()=>{quiz.done=true;view='results';render();});
}
function choose(n){
  const q=byId[quiz.ids[quiz.i]];
  if(quiz.mode==='exam'){quiz.ch[q.id]=n;renderQuiz();return;}
  if(quiz.ch[q.id]!=null)return;
  trackTime(); const meta={ms:quiz.tq[q.id]||0}; if(quiz.en&&quiz.en[q.id])meta.en=1;
  quiz.ch[q.id]=n; record(q.id,n,n===q.a,meta); quiz.practiceLog.push(q.id); renderQuiz();
  const h=hist(q.id); toast(`+${xpForAnswer(q,h,h.length-1)} XP`); checkRankUps();
  const ex=document.querySelector('.explain'); if(ex&&n!==q.a) ex.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function next(){
  if(quiz.i<quiz.ids.length-1){quiz.i++;renderQuiz();window.scrollTo(0,0);}
  else if(quiz.mode==='exam'){const un=quiz.ids.filter(id=>quiz.ch[id]==null).length;if(confirm(un?`${un} unanswered. Submit anyway?`:'Submit the test?'))submitExam();}
  else{quiz.done=true;view='results';render();}
}
document.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT')return;
  if(e.key==='Escape'){closeLookup();return;}
  if(e.key==='/'&&!document.getElementById('lk')){e.preventDefault();openSearch('');return;}
  if(document.getElementById('lk'))return;
  if(view!=='quiz'||!quiz)return;
  if(/^[1-4]$/.test(e.key))choose(+e.key);
  else if((e.key==='e'||e.key==='E')&&quiz.mode!=='exam')toggleEN(byId[quiz.ids[quiz.i]]);
  else if(e.key==='Enter'){const b=document.getElementById('next');if(b)b.click();}
});
function submitExam(){
  if(quiz.done)return; quiz.done=true; if(timerH){clearInterval(timerH);timerH=null;}
  trackTime(); for(const id of quiz.ids){const c=quiz.ch[id];record(id,c==null?0:c,c===byId[id].a,{ms:(quiz.tq&&quiz.tq[id])||0,x:1});}
  const score=quiz.ids.filter(id=>quiz.ch[id]===byId[id].a).length,total=quiz.ids.length,test=quiz.opt.test;
  let level;
  if(quiz.opt.kind==='psc') level=pscLevel(test,score);
  else if(test==='reading'&&total===25) level=score>=19?'C (≥19/25)':levelFromPct(test,score/total);
  else level=levelFromPct(test,score/total);
  quiz.result={score,total,level};
  S.exams.push({t:Date.now(),title:quiz.title,test,kind:quiz.opt.kind,score,total,level,sec:Math.round((Date.now()-quiz.t0)/1000)});save();
  setTimeout(()=>{toast(`+${xpForExam(S.exams[S.exams.length-1])} XP for the timed test`);checkRankUps();},300);
  view='results';render();
}

function renderResults(){
  const ex=quiz.mode==='exam';
  const ids=ex?quiz.ids:quiz.practiceLog;
  const ok=ids.filter(id=>quiz.ch[id]===byId[id].a).length;
  const wrong=ids.filter(id=>quiz.ch[id]!==byId[id].a);
  const tp={};wrong.forEach(id=>{const t=byId[id].topic;tp[t]=(tp[t]||0)+1;});
  let h=`<div class="card"><h2>${esc(quiz.title)}: results</h2>`;
  if(ex){const r=quiz.result,goal=REAL[quiz.opt.test].goal;
    h+=`<div class="stat">${r.score} / ${r.total} <span class="muted" style="font-size:18px">(${pct(r.score/r.total)}%)</span></div><p>Level: <b>${esc(r.level)}</b> <span class="muted small">${quiz.opt.kind==='psc'?'(PSC level-test table)':'(official SLE score bands, approximate)'}. Your goal is ${goal}.</span></p><p class="small muted">Time used: ${Math.round((Date.now()-quiz.t0)/60000)} min</p>`;}
  else h+=`<div class="stat">${ok} / ${ids.length}</div>`;
  if(Object.keys(tp).length)h+=`<h3>Missed by topic</h3><p>${Object.entries(tp).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<span class="pill">${esc(topicName(k))}: ${v}</span>`).join(' ')}</p>`;
  if(quiz.opt.sess&&ids.length) sessDone(quiz.opt.sess);
  const sLeft=quiz.opt.sess?sessInfo().filter(x=>!x.done):[];
  if(quiz.opt.sess) h+=`<p class="small">${sLeft.length?`Today's session: next is ${sLeft[0].i} <b>${esc(sLeft[0].n)}</b>.`:'<b>✓ Today\'s session is done. Bien joué!</b>'}</p>`;
  h+=`<div class="row" style="margin-top:10px">${sLeft.length?`<button class="btn" id="snext">▶ Next step</button>`:''}${wrong.length?`<button class="btn${sLeft.length?' secondary':''}" id="retry">Retry the ${wrong.length} missed now</button>`:''}<button class="btn secondary" id="home">Dashboard</button></div></div>`;
  if(ex&&wrong.length){h+=`<h2>Review your mistakes</h2>`+wrong.map(id=>{const q=byId[id];return `<div class="card" data-qid="${esc(id)}"><div class="row"><div>${pills(q)}</div><button class="chip" data-flag="${esc(id)}" style="margin-left:auto">${S.flags[id]?'🚩 Reported':'🚩'}</button></div>${q.passage?`<div class="passage">${renderPassage(q)}</div>`:''}<div class="qtext">${esc(q.q)}</div>${explainHTML(q,quiz.ch[id]||null)}</div>`;}).join('');}
  $app.innerHTML=h; wordify($app);
  $app.querySelectorAll('[data-flag]').forEach(b=>b.onclick=()=>{flagQ(byId[b.dataset.flag],quiz.ch[b.dataset.flag]);b.textContent=S.flags[b.dataset.flag]?'🚩 Reported':'🚩';});
  const sn=document.getElementById('snext'); if(sn) sn.onclick=sessNext;
  const r=document.getElementById('retry');if(r)r.onclick=()=>startQuiz(shuffle(wrong),'practice','Retry missed');
  document.getElementById('home').onclick=()=>go('home');
}

// ---------- 🔎 Search: jump to any page, tab, lesson, rule, tense, verb or drill; or look up a word ----------
// The nav's 🔎 button and the / key open this. Clicking a French word still opens openLookup() directly.
const fold=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’']/g,"'");
let navIdx=null;
function navIndex(){
  if(navIdx) return navIdx;
  const I=[], add=(icon,t,where,kw,act,pri)=>I.push({icon,t,where,act,pri:pri||0,ft:fold(t),fk:fold(t+' '+where+' '+(kw||''))});
  const ref=k=>()=>{refTab=k; if(k==='rules')rFocus=null; go('reference');};
  const strat=(k,sec)=>()=>{stTab=k; orq=null; if(sec)orSec=sec; go('strat');};
  const goto=(kind,id)=>()=>window.dispatchEvent(new CustomEvent('sle-goto',{detail:{kind,id}}));
  [['home','🏠','Dashboard','home progress levels'],['learn','🎓','Learn','lessons rehearse drills'],['practice','✍','Practice','custom filters questions'],['exams','⏱','Timed tests','exam psc simulated'],
   ['mistakes','❌','Mistakes','errors review due'],['strat','🎯','Test strategy','strategies'],['reference','📘','Reference','grammar'],['words','📖','Vocabulaire','word bank sentence practice vocabulary'],['history','🕘','History','export backup results']]
    .forEach(([v,i,t,kw])=>add(i,t,'Page',kw,()=>go(v),5));
  [['guide','📋','Study guide','syllabus assessment'],['struct','🧩','Sentence structure','analyse grammar clauses'],['rules','🧠','Rules to memorise','proof tracked cheat sheet'],
   ['tenses','📘','Verb tenses','temps'],['cards','📏','Rule cards','topics'],['tools','🔗','Tools','links dictionaries']]
    .forEach(([k,i,t,kw])=>add(i,t,'Reference',kw,ref(k),4));
  [['words','★','All my words','word bank vocabulaire'],['nouns','🏷','Nouns','noms adjectifs gender'],['verbs','📚','Verbs · Bescherelle','conjugation conjugaison tables'],['practice','✍','Vocabulary / Spelling','sentence practice levels review words drill nouns verbs spelling conjugation tenses']]
    .forEach(([k,i,t,kw])=>add(i,t,'Vocabulaire',kw,()=>{wbTab=k; go('words');},5));
  [['types','✍','Question types'],['reading','📖','Reading strategies']].forEach(([k,i,t])=>add(i,t,'Test strategy','',strat(k),4));
  [['prep','How the oral test works'],['errors','Your frequent oral errors'],['questions','Oral interview questions'],['roleplays','Oral role plays'],['phrases','Useful oral phrases']]
    .forEach(([k,t])=>add('🗣',t,'Test strategy → Oral test prep','oral speaking',strat('oral',k),3));
  (window.LESSONS||[]).forEach(l=>add('🎓',l.name,'Learn · lesson'+(l.level?' · level '+l.level:''),l.topic,()=>openLessonId(l.id),3));
  G.rules.forEach(r=>add('🧠',r.title,'Rule · '+r.cat,r.q,goto('rule',r.id),2));
  G.conj.tenses.forEach(t=>add('📚',t.name,'Bescherelle · tense','conjugaison '+t.en,goto('tense',t.k),3));
  allVerbs().forEach(v=>add('📚',v,'Vocabulaire › Verbs (Bescherelle)','conjugate',()=>openVerb(v),1));
  Object.entries(TOPICS).forEach(([k,v])=>{ if(BANK.some(q=>q.topic===k)) add('✍',v.name,'Practise 10 questions on this topic',v.test,()=>practiseTopic(k,v.name),2); });
  SKILLS.forEach(([k,t,lv])=>add('🎯',t,'Drill · verb skill · level '+lv,'written',()=>startQuiz(smartPick(q=>q.test==='written'&&skillsOf(q).includes(k),10),'practice','Drill: '+t),2));
  (window.SLE_STRUCT||[]).forEach(x=>add('🧩',x.h.replace(/^\d+\.\s*/,''),'Sentence structure','',goto('struct',x.id),2));
  if(window.SLE_GLOSS) Object.entries(window.SLE_GLOSS.entries).forEach(([k,e])=>add('📖',e.t,'Glossary term','',goto('gloss',k),1));
  return navIdx=I;
}
function navMatches(raw){
  const q=fold(raw).trim(); if(!q) return navIndex().filter(x=>x.where==='Page');
  const toks=q.split(/\s+/), out=[];
  for(const x of navIndex()){
    if(!toks.every(t=>x.fk.includes(t))) continue;
    let s=x.pri; if(x.ft===q)s+=100; else if(x.ft.startsWith(q))s+=50; else if(x.ft.includes(q))s+=25; else if(toks.every(t=>x.ft.includes(t)))s+=10;
    out.push([s,x]);
  }
  const id=String(raw).trim(); if(byId[id]) out.push([200,{icon:'❓',t:'Question '+id,where:'Open this question',act:()=>startQuiz([id],'practice','Question '+id)}]);
  return out.sort((a,b)=>b[0]-a[0]||a[1].t.length-b[1].t.length).slice(0,12).map(x=>x[1]);
}
function openSearch(initial){
  const m0=document.getElementById('lk'); if(m0)m0.remove();
  const locked=examLocked();
  const m=document.createElement('div');m.id='lk';
  m.innerHTML=`<div class="lk-back"></div><div class="lk-box"><div class="row"><h2 style="margin:0;margin-right:auto">🔎 Search</h2><button class="btn secondary" id="lkx">Close (Esc)</button></div>
  <div class="row" style="margin-top:10px"><input type="text" id="lkq" placeholder="Jump to a page, lesson, rule, tense, verb… or look up a word" autocomplete="off" style="width:100%"></div>
  <p class="small muted" style="margin:6px 0">↑ ↓ to choose · Enter to go · Shift+Enter looks the word up in the dictionary${locked?' (dictionary is off during timed tests)':''}</p>
  <div id="lkr"></div></div>`;
  document.body.appendChild(m);
  m.querySelector('.lk-back').onclick=closeLookup; m.querySelector('#lkx').onclick=closeLookup;
  const q=m.querySelector('#lkq'), r=m.querySelector('#lkr'); let res=[], sel=0;
  const leave=()=>!(quiz&&quiz.mode==='exam'&&!quiz.done)||confirm('Leave this timed test? Progress on it will be lost.');
  const pick=i=>{ const x=res[i]; if(!x)return; if(x.dict){openLookup(x.word);return;} if(!leave())return; m.remove(); x.act(); };
  const draw=()=>{
    const v=q.value.trim(); res=navMatches(v);
    if(v&&!locked){ const d={dict:true,word:v,icon:'🔎',t:`Look up « ${v} »`,where:'Dictionary and conjugation'}; if(res.length)res.push(d); else res=[d]; }
    sel=Math.min(sel,res.length-1); if(sel<0)sel=0;
    r.innerHTML=(v?'':'<h3 style="margin:6px 0">Pages</h3>')+res.map((x,i)=>`<div class="nv${i===sel?' sel':''}" data-i="${i}"><span class="nvi">${x.icon}</span><b>${esc(x.t)}</b><span class="nvw">${esc(x.where)}</span></div>`).join('')
      +(v&&!res.length?'<p class="muted small">Nothing matches.</p>':'');
    r.querySelectorAll('.nv').forEach(el=>{el.onclick=()=>pick(+el.dataset.i); el.onmousemove=()=>{if(sel!==+el.dataset.i){sel=+el.dataset.i;r.querySelectorAll('.nv').forEach(y=>y.classList.toggle('sel',+y.dataset.i===sel));}};});
  };
  q.addEventListener('input',()=>{sel=0;draw();});
  q.addEventListener('keydown',e=>{
    if(e.key==='Escape'){closeLookup();return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault(); if(!res.length)return; sel=(sel+(e.key==='ArrowDown'?1:-1)+res.length)%res.length; draw(); const s=r.querySelector('.nv.sel'); if(s&&s.scrollIntoView)s.scrollIntoView({block:'nearest'});}
    else if(e.key==='Enter'){e.preventDefault(); if(e.shiftKey){ if(q.value.trim()&&!locked)openLookup(q.value.trim()); } else pick(sel);}
  });
  q.value=initial||''; draw(); q.focus();
}

// ---------- Word / verb lookup ----------
const LK=window.SLE_LOOKUP;
const examLocked=()=>quiz&&quiz.mode==='exam'&&!quiz.done;
let lkMeta={};           // where the looked-up word came from: {form, ctx, qid}
function closeLookup(){const m=document.getElementById('lk');if(m)m.remove(); if(view==='words')render();}
function openLookup(word,meta){
  if(!LK)return;
  if(examLocked()){alert('Lookup is turned off during timed tests (no dictionaries on the real test). It works again once you submit.');return;}
  const m0=document.getElementById('lk'); if(m0)m0.remove();
  lkMeta=meta||{};
  const m=document.createElement('div');m.id='lk';
  m.innerHTML=`<div class="lk-back"></div><div class="lk-box"><div class="row"><h2 style="margin:0;margin-right:auto">🔎 Lookup</h2><button class="btn secondary" id="lkx">Close (Esc)</button></div>
  <div class="row" style="margin-top:10px"><input type="text" id="lkq" placeholder="a word, a verb form (prises, soient) or an infinitive" autocomplete="off"><button class="btn" id="lkgo">Look up</button></div>
  <div id="lkr"></div></div>`;
  document.body.appendChild(m);
  m.querySelector('.lk-back').onclick=closeLookup; m.querySelector('#lkx').onclick=closeLookup;
  const q=m.querySelector('#lkq'); q.value=word||'';
  const run=()=>{if(q.value!==lkMeta.form)lkMeta={};lookupRender(q.value);};
  m.querySelector('#lkgo').onclick=run; q.addEventListener('keydown',e=>{if(e.key==='Enter')run();if(e.key==='Escape')closeLookup();});
  if(word){lkMeta.form=word;lookupRender(word);} else {lookupRender('');q.focus();}
}
const cleanWord=raw=>String(raw).trim().replace(/’/g,"'").replace(/^[«»"(),.;:!?]+|[«»"(),.;:!?]+$/g,'');
const findWord=w=>S.words.find(x=>x.w.toLowerCase()===String(w).toLowerCase());
function lookupRender(raw,forceInf){
  const r=document.getElementById('lkr'); if(!r)return;
  const w=cleanWord(raw);
  S.lookups=S.lookups||[];
  if(!w){r.innerHTML=recentHTML();bindRecent(r);return;}
  if(!forceInf){S.lookups=[w,...S.lookups.filter(x=>x.toLowerCase()!==w.toLowerCase())].slice(0,60);save();}
  const bare=w.toLowerCase().replace(/^(l'|d'|j'|m'|t'|n'|qu'|c'|s')/,'');
  let guesses;
  const pm=w.toLowerCase().match(/^(se |s')(\S+)$/);
  if(forceInf) guesses=[{inf:forceInf,sure:true,forced:true}];
  else if(pm){ const gi=LK.guessInfinitive(pm[2]).filter(x=>x.inf===pm[2]||x.sure); guesses=(gi.length?gi:[{inf:pm[2],sure:/(er|ir|re)$/.test(pm[2])}]).map(x=>({inf:(/^[aeiouéèêh]/.test(x.inf)?"s'":'se ')+x.inf,sure:x.sure})); }
  else guesses=LK.guessInfinitive(bare);
  let h='<div id="lkwb"></div>';
  const g=guesses.find(x=>x.sure);
  const c=g?LK.conjugate(g.inf):null;
  const mean=meaningHTML(bare,c&&c.infinitive);
  h+=mean.html;
  if(typeof nounInfo==='function'){ const NI=nounInfo(bare); if(NI&&NI.g&&!/\s/.test(bare)) h+=`<p><button class="btn secondary small" id="lkna">🏷 ${NI.g==='f'?'la':NI.g==='m'?'le':'le/la'} ${esc(bare)}: see it with its common adjectives</button></p>`; }
  if(c) h+=`<details class="cj" open><summary><b>Conjugation</b></summary>`;
  const maybe=guesses.filter(x=>!x.sure);
  if(c){
    h+=`<h3>${g.forced&&!LK.guessInfinitive(g.inf).some(x=>x.sure)?'Assuming the regular verb ':''}<b>${esc(c.infinitive)}</b> <span class="muted small">· ${esc(c.kind)}${c.family?' (like '+esc(c.family)+')':''} · auxiliary <b>${esc(c.aux)}</b> · participe passé <b>${esc(c.pp)}</b>${c.ppr?' · participe présent <b>'+esc(c.ppr)+'</b>':''}</span></h3>`;
    const an=lkMeta.form&&!forceInf?LK.analyze(lkMeta.form):[];
    if(an.length) h+=`<p class="small">« ${esc(lkMeta.form)} » is: ${an.map(a=>a.items.map(x=>`<b>${esc(x.tense)}</b>${x.persons.length?' ('+esc(x.persons.join(', '))+')':''}${x.extra?' · '+esc(x.extra):''}`).join(' or ')).join('; ')}.</p>`;
    const others=guesses.filter(x=>x.inf!==g.inf);
    if(others.length)h+=`<p class="small">Could also be: ${others.map(o=>`<button class="chip" data-inf="${esc(o.inf)}">${esc(o.inf)}</button>`).join('')}</p>`;
    h+=`<p class="small">${esc(c.note)}</p><div class="conj">${c.tenses.map(([t,f])=>`<div><h5>${t}</h5>${f.map(x=>x?markForm(x,bare):'<span class="muted">—</span>').join('<br>')}</div>`).join('')}</div>`;
  h+='</details>'; } else {
    if(!mean.found) h+=`<p class="small">« ${esc(w)} » isn't in the verb list or the offline dictionary.</p>`;
    if(maybe.length&&!mean.found)h+=`<p class="small">If it's a form of a regular verb, it may be: ${maybe.slice(0,3).map(o=>`<button class="chip" data-inf="${esc(o.inf)}">${esc(o.inf)} (show conjugation)</button>`).join('')}</p>`;
  }
  h+=`<h3>Other dictionaries <span class="muted small">(open in a new tab)</span></h3><p>${LK.links(bare||w).map(([n,u])=>`<a class="chip" href="${u}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join('')}${c?`<a class="chip" href="${LK.conjLink(c.infinitive)}" target="_blank" rel="noopener">Full conjugation (all tenses) ↗</a>`:''}</p>
  <p class="small muted">These links open « ${esc(bare||w)} » on the dictionary's website (needs internet). Conjugation tables above work offline.</p>`;
  h+=recentHTML();
  r.innerHTML=h; bindRecent(r);
  const lkna=r.querySelector('#lkna'); if(lkna) lkna.onclick=()=>{ const m=document.getElementById('lk'); if(m)m.remove(); openNounsTab('nouns',bare.toLowerCase()); };
  r.querySelectorAll('[data-inf]').forEach(b=>b.onclick=()=>lookupRender(w,b.dataset.inf));
  // Word bank: verbs are saved under their infinitive, other words as written.
  wbBox(c?c.infinitive:bare, w);
  if(!mean.found) onlineMeaning(bare,c&&c.infinitive);
}
function wbBox(lemma,form){
  const box=document.getElementById('lkwb'); if(!box)return;
  const e=findWord(lemma);
  if(!e){ box.innerHTML=`<div class="wb"><button class="btn" id="wbadd">☆ Add « ${esc(lemma)} » to my Vocabulaire</button>${lkMeta.ctx?`<div class="small muted" style="margin-top:6px">Saved with the sentence: « ${esc(lkMeta.ctx.slice(0,160))} »</div>`:''}</div>`;
    box.querySelector('#wbadd').onclick=()=>{ S.words.unshift({w:lemma,form:form&&form.toLowerCase()!==lemma.toLowerCase()?form:'',ctx:lkMeta.ctx||'',qid:lkMeta.qid||'',note:firstMeaning(lemma)||firstMeaning(form),t:Date.now(),box:0}); wordPos(S.words[0]); save(); wbBox(lemma,form); updNav(); }; return; }
  const wp=wordPos(e);
  box.innerHTML=`<div class="wb"><b>★ « ${esc(e.w)} » is in your Vocabulaire</b>${wp==='noun'?' under <b>🏷 Nouns</b> <button class="chip" id="wbsec">see its adjectives</button>':wp==='verb'?' under <b>📚 Verbs</b>, and in your Bescherelle <button class="chip" id="wbsec">open its tables</button>':'.'} <button class="chip" id="wbdel">remove</button>
    <div class="row" style="margin-top:6px"><label class="small" for="wbnote">Your meaning / notes:</label><input type="text" id="wbnote" style="flex:1;min-width:200px" placeholder="e.g. to submit (a file) · cf. soumettre" value="${esc(e.note||'')}"></div>
    ${!e.ctx&&lkMeta.ctx?`<button class="chip" id="wbctx">also save this sentence as the example</button>`:''}</div>`;
  box.querySelector('#wbnote').oninput=ev=>{e.note=ev.target.value;e.edited=Date.now();save();};
  box.querySelector('#wbdel').onclick=()=>{S.del[e.w.toLowerCase()]=Date.now();S.words=S.words.filter(x=>x!==e);save();wbBox(lemma,form);updNav();};
  const cx=box.querySelector('#wbctx'); if(cx)cx.onclick=()=>{e.ctx=lkMeta.ctx;e.qid=lkMeta.qid||'';save();wbBox(lemma,form);};
  const sc=box.querySelector('#wbsec'); if(sc)sc.onclick=()=>{ const m=document.getElementById('lk'); if(m)m.remove(); if(wp==='noun') openNounsTab('nouns',nounHead(e)||e.w.toLowerCase()); else openVerb(verbHead(e)||e.w.toLowerCase()); };
}
// ---------- Dictionary (offline Wiktionary extract in dict_fr_en.js, online Wiktionary for the rest) ----------
const DICT=window.SLE_DICT||{};
const PHRASES=Object.keys(DICT).filter(k=>k.includes(' '));
const dEntries=w=>{ const d=DICT[String(w||'').toLowerCase()]; return d?d.e||[]:[]; };
function firstMeaning(w){ if(!w)return ''; let e=dEntries(w); const d=DICT[String(w).toLowerCase()];
  if(!e.length&&d&&d.f)for(const [l] of d.f){e=dEntries(l);if(e.length)break;}
  const s=e.length?e[0][2][0]:(dictCache()[String(w).toLowerCase()]||[])[0]||''; return s.replace(/^\([^)]*\)\s*/,'').split(/[;,] /).slice(0,2).join(', ').slice(0,70); }
const entryHTML=(word,es)=>es.map(([p,head,sn])=>`<div class="dent"><b>${esc(head||word)}</b> <span class="muted small">${esc(p)}</span><ol>${sn.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`).join('');
function meaningHTML(bare,inf){
  const d=DICT[bare]; let h='', found=false; const shown=new Set();
  // expressions from the sentence the word was clicked in
  if(lkMeta.ctx){ const ctx=' '+lkMeta.ctx.toLowerCase().replace(/’/g,"'").replace(/[^\p{L}' -]+/gu,' ').replace(/\s+/g,' ')+' ';
    const ph=PHRASES.filter(p=>ctx.includes(' '+p+' ')&&p.split(' ').some(x=>x===bare||x.replace(/^.*'/,'')===bare));
    if(ph.length){ found=true; h+=`<div class="dexpr"><span class="small muted">Expression in this sentence</span>${ph.slice(0,3).map(p=>entryHTML(p,dEntries(p).slice(0,1))).join('')}</div>`; } }
  if(inf&&inf!==bare){ const e=dEntries(inf); if(e.length){found=true;shown.add(inf);const ve=e.filter(x=>x[0]==='v.'); h+=entryHTML(inf,(ve.length?ve:e).slice(0,1));} }
  if(d&&d.e&&d.e.length){ found=true; shown.add(bare); h+=entryHTML(bare,d.e); }
  if(d&&d.f){
    h+=`<div class="small">${d.f.map(([l,gl])=>`${esc(gl)} → <button class="chip" data-w2="${esc(l)}">${esc(l)}</button>`).join('<br>')}</div>`;
    for(const [l] of d.f.slice(0,3)){ const lw=l.toLowerCase(); if(shown.has(lw)||(inf&&dEntries(lw).every(x=>x[0]==='v.')))continue; const e=dEntries(lw); if(e.length){found=true;shown.add(lw);h+=entryHTML(l,e.slice(0,2));} } }
  if(inf&&!shown.has(inf)){ const e=dEntries(inf); if(e.length){found=true;h+=entryHTML(inf,e.slice(0,1));} }
  if(!h) h=`<div id="lkonline" class="small muted">No offline entry for « ${esc(bare)} ».</div>`;
  else h+=`<div id="lkonline"></div>`;
  return {html:`<div class="dict"><h3 style="margin-top:4px">Meaning</h3>${h}<div class="small muted" style="margin-top:4px">Definitions: Wiktionary (CC BY-SA)</div></div>`,found};
}
function dictCache(){try{return JSON.parse(localStorage.getItem('sleDictCache')||'{}')}catch(e){return {}}}
function onlineMeaning(bare,inf){
  const box=document.getElementById('lkonline'); if(!box)return;
  const w=inf||bare, cache=dictCache();
  const show=(list)=>{ const b=document.getElementById('lkonline'); if(!b)return;
    b.className=''; b.innerHTML=list.length?`<div class="dent"><b>${esc(w)}</b> <span class="muted small">(online)</span><ol>${list.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`:`<span class="small muted">No definition found for « ${esc(w)} ». Try the dictionary links below.</span>`; };
  if(cache[w]){show(cache[w]);return;}
  if(!navigator.onLine){box.innerHTML+=' You are offline: the dictionary links below need internet too.';return;}
  box.innerHTML=`Looking up « ${esc(w)} » online…`;
  fetch('https://en.wiktionary.org/api/rest_v1/page/definition/'+encodeURIComponent(w)).then(r=>r.ok?r.json():{}).then(j=>{
    const tmp=document.createElement('div'), out=[];
    for(const sec of (j.fr||[])) for(const d of sec.definitions||[]){ tmp.innerHTML=d.definition||''; const t=tmp.textContent.replace(/\s+/g,' ').trim(); if(t&&out.length<6)out.push((sec.partOfSpeech?sec.partOfSpeech.toLowerCase()+': ':'')+t); }
    const c=dictCache(); c[w]=out; const ks=Object.keys(c); if(ks.length>400)delete c[ks[0]]; localStorage.setItem('sleDictCache',JSON.stringify(c)); show(out);
  }).catch(()=>{const b=document.getElementById('lkonline'); if(b)b.innerHTML='<span class="small muted">Could not reach Wiktionary. Try the dictionary links below.</span>';});
}
function markForm(x,bare){const e=esc(x);if(!bare)return e;const re=new RegExp('(^|[\\s\'])('+bare.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?=$|\\s|\\()','i');return e.replace(re,'$1<mark>$2</mark>');}
function recentHTML(){const L=(S.lookups||[]);return L.length?`<h3>Recent lookups <button class="chip" id="lkclr">clear</button></h3><div>${L.slice(0,40).map(x=>`<button class="chip" data-w="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:'<p class="muted small">Tip: click any French word in a passage, question or (after answering) an answer choice to look it up and save it to your Vocabulaire.</p>';}
function bindRecent(r){r.querySelectorAll('[data-w2]').forEach(b=>b.onclick=()=>{document.getElementById('lkq').value=b.dataset.w2;const m=lkMeta;lkMeta={ctx:m.ctx,qid:m.qid,form:b.dataset.w2};lookupRender(b.dataset.w2);});r.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{document.getElementById('lkq').value=b.dataset.w;lkMeta={};lookupRender(b.dataset.w);});const c=r.querySelector('#lkclr');if(c)c.onclick=()=>{S.lookups=[];save();lookupRender('');};}

// Make each word in passages, questions and answer choices clickable (<span class="w">).
const WORD_RE=/(\p{L}[\p{L}'’-]*\p{L}|\p{L})/gu;
function wordify(root){
  root.querySelectorAll('.passage,.qtext,.opt .ot,.wctx').forEach(el=>{
    const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), nodes=[]; while(tw.nextNode())nodes.push(tw.currentNode);
    for(const n of nodes){ const t=n.textContent; if(!/\p{L}/u.test(t))continue;
      const f=document.createDocumentFragment(); let last=0; t.replace(WORD_RE,(m,_x,off)=>{ if(off>last)f.appendChild(document.createTextNode(t.slice(last,off))); const sp=document.createElement('span'); sp.className='w'; sp.textContent=m; f.appendChild(sp); last=off+m.length; return m;});
      if(last<t.length)f.appendChild(document.createTextNode(t.slice(last))); n.parentNode.replaceChild(f,n); }
  });
}
// The sentence around a clicked word, saved as the word-bank example.
function sentenceAround(sp){
  const el=sp.closest('.passage,.qtext,.opt,.wctx'); if(!el)return '';
  const full=el.textContent; let off=0; const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  while(tw.nextNode()){ if(sp.contains(tw.currentNode))break; off+=tw.currentNode.textContent.length; }
  let a=off,b=off; while(a>0&&!/[.!?\n]/.test(full[a-1]))a--; while(b<full.length&&!/[.!?\n]/.test(full[b]))b++;
  return full.slice(a,Math.min(full.length,b+1)).replace(/\s+/g,' ').replace(/\(\d\) ?_+/g,'____').trim().slice(0,300);
}
function lookupFromSpan(sp){
  let w=sp.textContent; const prev=sp.previousSibling;
  const meta={ctx:sentenceAround(sp),qid:quiz&&view==='quiz'?quiz.ids[quiz.i]:(sp.closest('[data-qid]')||{}).dataset?.qid||''};
  openLookup(w.replace(/^(l|d|j|m|t|n|s|c|qu|jusqu|lorsqu|puisqu)['’]/i,''),meta);
}
function wordAt(x,y){
  const rg=document.caretRangeFromPoint?document.caretRangeFromPoint(x,y):null; if(!rg||rg.startContainer.nodeType!==3)return '';
  const t=rg.startContainer.textContent; let a=rg.startOffset,b=a; const W=/[\p{L}'’-]/u;
  while(a>0&&W.test(t[a-1]))a--; while(b<t.length&&W.test(t[b]))b++;
  return t.slice(a,b).replace(/^[-']+|[-']+$/g,'');
}
document.addEventListener('dblclick',e=>{
  if(!e.target.closest('#app')||e.target.closest('input,select,.w'))return;
  if(examLocked())return; // silently ignore during timed tests
  const w=(window.getSelection().toString()||'').trim(); if(w&&w.length<40&&/\p{L}/u.test(w))openLookup(w);
});
document.addEventListener('click',e=>{
  if(!e.target.closest('#app')||examLocked())return;
  const sp=e.target.closest('.w'), lw=e.target.closest('[data-lkw]');
  if(lw){openLookup(lw.dataset.lkw);return;}
  if(!e.shiftKey){
    if(!sp||e.target.closest('.opt:not(.done)'))return;      // before answering, a click on a choice answers it
    if((window.getSelection().toString()||'').length>1)return; // the user is selecting text
    lookupFromSpan(sp); return;
  }
  e.preventDefault(); if(sp){lookupFromSpan(sp);return;} const w=wordAt(e.clientX,e.clientY); if(w)openLookup(w);
});

// ---------- Highlight a phrase → save it to the word bank ----------
// Select text (drag, or long-press on a phone) inside a passage, question, choice, explanation or example:
// a bar appears at the bottom with "Save phrase" and "Look up".
function selInfo(){
  const sel=window.getSelection&&window.getSelection(); if(!sel||sel.isCollapsed||!sel.rangeCount) return null;
  const txt=sel.toString().replace(/\s+/g,' ').replace(/\(\d\)\s*/g,'').trim().replace(/^[«»"“”(),.;:!?\s]+|[«»"“”(),.;:!?\s]+$/g,'');
  if(txt.length<2||txt.length>120||!/\p{L}/u.test(txt)) return null;
  const node=sel.getRangeAt(0).commonAncestorContainer, el=node.nodeType===1?node:node.parentElement;
  if(!el||!el.closest('#app')||!el.closest('.passage,.qtext,.opt,.explain,.wctx,.refex,.en')) return null;
  const host=el.closest('.passage,.qtext,.opt,.explain,.wctx,.refex,.en');
  // the sentence(s) around the selection, as the example
  const full=host.textContent, flat=full.replace(/\s+/g,' '), i=Math.max(0,full.replace(/\s+/g,' ')===full?full.indexOf(txt):full.search(new RegExp(txt.split(' ').map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s+'))));
  let a=i,b=i+txt.length; while(a>0&&!/[.!?\n]/.test(full[a-1]))a--; while(b<full.length&&!/[.!?\n]/.test(full[b]))b++;
  const ctx=full.slice(a,Math.min(full.length,b+1)).replace(/\s+/g,' ').replace(/\(\d\) ?_+/g,'____').trim().slice(0,300);
  return {txt,ctx,qid:quiz&&view==='quiz'?quiz.ids[quiz.i]:((el.closest('[data-qid]')||{}).dataset||{}).qid||''};
}
function hideSelBar(){const b=document.getElementById('selbar');if(b)b.remove();}
function showSelBar(){
  if(examLocked()||document.getElementById('lk')){hideSelBar();return;}
  const s=selInfo(); if(!s){hideSelBar();return;}
  let b=document.getElementById('selbar'); if(!b){b=document.createElement('div');b.id='selbar';document.body.appendChild(b);}
  const have=findWord(s.txt);
  b.innerHTML=`<span class="small" style="max-width:46vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">« ${esc(s.txt)} »</span>
    <button class="btn" id="sbsave" ${have?'disabled':''}>${have?'★ Saved':'★ Save phrase'}</button><button class="btn secondary" id="sblook">🔎 Look up</button><button class="chip" id="sbx" aria-label="close">✕</button>`;
  b.onmousedown=e=>e.preventDefault(); // keep the selection when pressing the buttons
  b.querySelector('#sbsave').onclick=()=>{ S.words.unshift({w:s.txt,form:'',ctx:s.ctx,qid:s.qid,note:firstMeaning(s.txt.toLowerCase())||firstMeaning(s.txt.toLowerCase().replace(/^(les |le |la |l'|des |du |de la |de l'|un |une |de |d')/,''))||'',t:Date.now(),box:0,phrase:1}); save(); updNav();
    b.innerHTML=`<span>★ Saved « ${esc(s.txt.slice(0,50))} » to your Vocabulaire.</span><button class="chip" id="sbopen">add a meaning</button>`;
    b.querySelector('#sbopen').onclick=()=>{hideSelBar();openLookup(s.txt,{ctx:s.ctx,qid:s.qid,form:s.txt});};
    setTimeout(()=>{const x=document.getElementById('selbar');if(x&&!x.querySelector('#sbsave'))x.remove();},4000); window.getSelection().removeAllRanges(); };
  b.querySelector('#sblook').onclick=()=>{hideSelBar();openLookup(s.txt,{ctx:s.ctx,qid:s.qid,form:s.txt});window.getSelection().removeAllRanges();};
  b.querySelector('#sbx').onclick=()=>{hideSelBar();window.getSelection().removeAllRanges();};
}
let selT=null;
document.addEventListener('selectionchange',()=>{clearTimeout(selT);selT=setTimeout(()=>{ if(document.getElementById('selbar')&&!window.getSelection().toString()){ const b=document.getElementById('selbar'); if(b.querySelector('#sbsave'))hideSelBar(); return;} showSelBar(); },350);});

// ---------- Word bank ----------
function updNav(){const b=document.querySelector('#nav [data-v="words"]'); if(b)b.textContent=`📖 Vocabulaire${S.words.length?' ('+S.words.length+')':''}`;}
let wbFilter='', fc=null, wbTab='words';
// Old meaning flashcards: replaced by ✍ Sentence practice (2026-12-11), now ✍ Vocabulary / Spelling; the flashcard history page was removed 2026-12-16 (data kept in S.words[].h).
const fcLast=e=>(e.h||[]).slice(-10);
function wbTabs(){const c=wordCounts();return `<div class="row" style="margin-bottom:12px">${[['words',`★ All words (${S.words.length})`],['practice',`✍ Vocabulary / Spelling${(()=>{const n=vsDueCount();return n?' ('+n+' due)':'';})()}`],['nouns',`🏷 Nouns (${c.noun})`],['verbs',`📚 Verbs · Bescherelle (${c.verb})`]].map(([k,l])=>`<button class="btn ${wbTab===k?'':'secondary'}" data-wt="${k}">${l}</button>`).join('')}</div>`;}
function bindWbTabs(){ $app.querySelectorAll('[data-wt]').forEach(b=>b.onclick=()=>{wbTab=b.dataset.wt; if(wbTab==='nouns'){naTab='nouns';naDrill=null;} words();window.scrollTo(0,0);}); }
// Each saved word is a noun, a verb or other: worked out when it is added, and changeable on its card.
function wordPos(e){
  if(e.pos) return e.pos;
  const w=String(e.w||'').toLowerCase().trim(); let pos='other';
  const art=/^(le |la |l'|les |un |une |des |du |de la )/.test(w);
  if(!art&&verbHead(e)) pos='verb';
  else if(nounHead(e)) pos='noun';
  e.pos=pos; return pos;
}
// The noun a saved word is built on: « la souplesse » → souplesse, « les collègues » → collègue,
// « un bilan financier » → bilan, « la mauvaise gestion » → gestion, « l'encre (f.) » → encre. Null if none.
const nounHeadRaw=e=>String(e.w||'').toLowerCase().replace(/’/g,"'").split(' / ')[0].replace(/\s*\([^)]*\)/g,'').replace(/^(le |la |l'|les |un |une |des |du |de la )/,'').trim().split(/\s+/)[0].replace(/^(.+?)[sx]?$/,'$1');
function nounHead(e){
  if(typeof nounInfo!=='function') return null;
  const raw=String(e.w||'').toLowerCase().replace(/’/g,"'").split(' / ')[0];
  const ann=(raw.match(/\((m|f)\.?\)/)||[])[1];
  let w=raw.replace(/\s*\((?:m|f)\.?\)/g,'').replace(/\s*\([^)]*\)/g,'').trim();
  const m=w.match(/^(le |la |l'|les |un |une |des |du |de la )(.+)$/), art=m?m[1].trim():''; if(m) w=m[2];
  const T=w.split(/\s+/); if(!art&&T.length>1) return null;
  const sing=x=>[x,x.replace(/aux$/,'al'),x.replace(/eaux$/,'eau'),x.replace(/[sx]$/,'')];
  for(const c of T.slice(0,2)) for(const x of sing(c)){ const I=nounInfo(x); if(I&&I.g) return x; }
  // Not in the dictionary: the article you saved (un/une, le/la) or a (m.)/(f.) note gives the gender.
  const g=ann||({un:'m',le:'m',du:'m',une:'f',la:'f','de la':'f'})[art];
  if(g&&/^[a-zàâäçéèêëîïôöûùüÿœæ'-]+$/.test(T[0])){ const x=/^(les|des)$/.test(art)?T[0].replace(/[sx]$/,''):T[0];
    if(S.na.ug[x]!==g){ S.na.ug[x]=g; delete nounCache[x]; }
    return x; }
  return null;
}
// The verb a saved word is built on, for the Bescherelle: « prévoir » → prévoir, « se souvenir de qqch » → se souvenir,
// « garder le silence / être silencieux » → garder. Null if it doesn't start with an infinitive.
function verbHead(e){
  const w=String(e.w||'').toLowerCase().replace(/’/g,"'").split(' / ')[0].trim(); if(!w||!LK) return null;
  const m=w.match(/^(se |s')?([a-zàâäçéèêëîïôöûùüÿœæ-]+)/); if(!m) return null;
  const inf=m[2], refl=!!m[1];
  if(!/(er|ir|re|oir|ïr)$/.test(inf)) return null;
  const sure=LK.guessInfinitive(inf).some(g=>g.sure&&g.inf===inf), dv=((DICT[inf]||{}).e||[]).some(x=>x[0]==='v.');
  const unknownEr=/er$/.test(inf)&&!DICT[inf]&&!/\s/.test(w);
  if(!(sure||dv||unknownEr||(refl&&/(er|ir|re)$/.test(inf)))) return null;
  if(!refl&&!/\s/.test(w)&&((DICT[inf]||{}).e||[]).some(x=>x[0]==='n.')&&!dv&&!sure) return null;
  return (refl?(/^[aeiouéèêâîôûh]/.test(inf)?"s'":'se '):'')+inf;
}
const wordCounts=()=>{const c={noun:0,verb:0,other:0}; for(const e of S.words) c[wordPos(e)]++; return c;};
let wbPos='all';
function posChip(e,i){ const p=wordPos(e);
  return `${p!=='other'?`<button class="chip" data-wgo="${i}" title="${p==='noun'?'Open its card with its common adjectives':'Open its conjugation tables'}">${p==='noun'?'🏷 noun: adjectives':'📚 verb: Bescherelle'}</button>`:''}<select data-wps="${i}" class="small" title="Which section this word belongs to">${[['noun','noun'],['verb','verb'],['other','other']].map(([k,l])=>`<option value="${k}" ${p===k?'selected':''}>${l}</option>`).join('')}</select>`; }
function words(){
  if(wbTab==='practice') return vsView();
  if(wbTab==='stats') wbTab='practice';
  if(wbTab==='practice') return vsView();
  if(wbTab==='nouns') return nounsView();
  if(wbTab==='verbs') return conjView();
  const f=wbFilter.toLowerCase(), L=S.words.filter(e=>(wbPos==='all'||wordPos(e)===wbPos)&&(!f||(e.w+' '+(e.form||'')+' '+(e.note||'')+' '+(e.ctx||'')+' '+(e.grp||'')+(e.src==='FFF'?' fff':'')).toLowerCase().includes(f)));
  const noNote=S.words.filter(e=>!e.note).length;
  const hl=e=>{const t=esc(e.ctx||''); const keys=[e.form,e.w].filter(Boolean).map(x=>x.replace(/^(se |s')/,'')); for(const k of keys){const re=new RegExp('(^|[^\\p{L}])('+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?=[^\\p{L}]|$)','iu'); if(re.test(t))return t.replace(re,'$1<mark>$2</mark>');} return t;};
  $app.innerHTML=wbTabs()+`<div class="card"><div class="row"><h2 style="margin:0;margin-right:auto">📖 Vocabulaire <span class="muted small">${S.words.length} word${S.words.length===1?'':'s'}</span></h2>
    <button class="btn" id="fcgo">✍ Vocabulary / Spelling${(()=>{const n=vsDueCount();return n?` (${n} due)`:'';})()}</button><button class="btn secondary" id="wbcsv" ${S.words.length?'':'disabled'}>Export CSV</button></div>
    <p class="small muted">Click any word in a passage or question (or an answer choice after you answer) to look it up, then press <b>☆ Add to my Vocabulaire</b>. To save a whole phrase (e.g. « des conditions d'utilisation »), <b>highlight it</b> (drag, or long-press on a phone) and press <b>★ Save phrase</b>. Verbs are saved under their infinitive. Write the meaning in your own words: ✍ Sentence practice uses it as the English for your nouns.${noNote?` <b>${noNote}</b> word${noNote===1?' has':'s have'} no meaning yet.`:''}</p>
    <input type="text" id="wbf" placeholder="Search your words…" value="${esc(wbFilter)}" style="width:100%;font:inherit;padding:7px 10px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--ink)">
    <div class="row" style="margin-top:8px">${(()=>{const c=wordCounts();return [['all','All',S.words.length],['noun','🏷 Nouns',c.noun],['verb','📚 Verbs',c.verb],['other','Other words & phrases',c.other]].map(([k,l,n])=>`<button class="chip${wbPos===k?' on':''}" data-wp="${k}">${l} (${n})</button>`).join('');})()}</div></div>
    ${L.length?L.map(e=>{const i=S.words.indexOf(e);return `<div class="card wbitem" data-qid="${esc(e.qid||'')}"><div class="row"><b style="font-size:17px">${esc(e.w)}</b>${e.form?`<span class="muted small">(seen as « ${esc(e.form)} »)</span>`:''}<span style="margin-left:auto"></span>
      ${posChip(e,i)}<button class="chip" data-wl="${i}">🔎 look up</button>${e.qid&&byId[e.qid]?`<button class="chip" data-wq="${i}">▶ its question</button>`:''}<button class="chip" data-wd="${i}">✕</button></div>
      <input type="text" data-wn="${i}" value="${esc(e.note||'')}" placeholder="meaning / notes (e.g. to submit · faire parvenir)" style="width:100%;margin-top:6px;font:inherit;padding:5px 8px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--ink)">
      ${e.ctx?`<div class="small wctx" style="margin-top:6px">${hl(e)}</div>`:''}</div>`;}).join(''):`<div class="card muted">${S.words.length?'No match.':'No words yet.'}</div>`}`;
  wordify($app); bindWbTabs();
  $app.querySelectorAll('[data-wp]').forEach(b=>b.onclick=()=>{wbPos=b.dataset.wp;words();});
  $app.querySelectorAll('[data-wgo]').forEach(b=>b.onclick=()=>{const e=S.words[+b.dataset.wgo], p=wordPos(e); if(p==='noun') openNounsTab('nouns',nounHead(e)||e.w.toLowerCase()); else if(p==='verb') openVerb(verbHead(e)||e.w.toLowerCase());});
  $app.querySelectorAll('[data-wps]').forEach(sel=>sel.onchange=()=>{const e=S.words[+sel.dataset.wps]; e.pos=sel.value; e.edited=Date.now(); save(); words();});
  const wf=document.getElementById('wbf'); wf.oninput=()=>{wbFilter=wf.value;const p=wf.selectionStart;words();const n=document.getElementById('wbf');n.focus();n.setSelectionRange(p,p);};
  $app.querySelectorAll('[data-wn]').forEach(el=>el.oninput=()=>{const e=S.words[+el.dataset.wn];e.note=el.value;e.edited=Date.now();save();});
  $app.querySelectorAll('[data-wl]').forEach(b=>b.onclick=()=>{const e=S.words[+b.dataset.wl];openLookup(e.w,{ctx:e.ctx,qid:e.qid});});
  $app.querySelectorAll('[data-wq]').forEach(b=>b.onclick=()=>startQuiz([S.words[+b.dataset.wq].qid],'practice','Vocabulaire question'));
  $app.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{const e=S.words[+b.dataset.wd];if(confirm(`Remove « ${e.w} »?`)){S.del[e.w.toLowerCase()]=Date.now();S.words.splice(+b.dataset.wd,1);save();updNav();words();}});
  document.getElementById('fcgo').onclick=()=>{ wbTab='practice'; words(); window.scrollTo(0,0); };
  document.getElementById('wbcsv').onclick=()=>{const q=x=>'"'+String(x||'').replace(/"/g,'""')+'"';
    const csv='word,seen as,meaning,example\n'+S.words.map(e=>[e.w,e.form,e.note,e.ctx].map(q).join(',')).join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'}));a.download='sle-word-bank.csv';a.click();};
}
// ---------- 🎓 Learn tab: teach a rule, then rehearse it (content in learn.js; results in S.learn, not in test stats) ----------
const LESSONS=window.LESSONS||[]; const LB=Object.fromEntries(LESSONS.map(l=>[l.id,l]));
let lq=null, lStep=null; // lq = rehearsal session; lStep = {id,i} while reading a lesson
const LMASTER=2; // correct first tries in a row (across rounds) to count an item as learned
function lrec(id){ S.learn=S.learn||{}; return S.learn[id]=S.learn[id]||{s:{},r:0,t:0}; }
function lstreak(id,i){ const r=S.learn&&S.learn[id]; return r&&r.s[i]!=null?r.s[i]:null; }
function lprog(l){ let m=0,seen=0; l.drills.forEach((_,i)=>{const s=lstreak(l.id,i); if(s!=null)seen++; if(s>=LMASTER)m++;}); return {m,seen,n:l.drills.length}; }
function lpick(pool,n){ // missed first, then new, then half-learned, then learned; random within each group
  const pr=({l,i})=>{const s=lstreak(l,i); return (s===0?0:s==null?1:s<LMASTER?2:3)+Math.random()*0.95;};
  return fy(pool.map(x=>[pr(x),x]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]));
}
function learn(){
  if(lq) return lq.done?learnDone():learnDrill();
  if(lStep) return learnLesson();
  const started=LESSONS.filter(l=>lprog(l).seen);
  const lv=L=>LESSONS.filter(l=>l.level===L).map(l=>{const p=lprog(l);
    return `<tr><td><b>${esc(l.name)}</b><div class="small muted">${p.m}/${p.n} learned${S.learn&&S.learn[l.id]&&S.learn[l.id].r?` · ${S.learn[l.id].r} round${S.learn[l.id].r>1?'s':''}`:''}</div></td><td style="width:28%">${bar(p.m/p.n)}</td>
      <td style="white-space:nowrap;text-align:right"><button class="btn secondary small" data-ll="${l.id}" style="padding:4px 10px">📖 Lesson</button> <button class="btn small" data-lr="${l.id}" style="padding:4px 10px">${p.seen?'Rehearse':'Start'}</button></td></tr>`;}).join('');
  $app.innerHTML=`<div class="card"><h2>🎓 Learn the rules</h2><p class="small">Each lesson teaches one rule the Written test checks, in short steps with examples. Then you <b>rehearse</b> it with quick drills (a short sentence, 2 or 3 choices). A drill you miss comes back a few cards later, so every round ends with all of them right.
   An item counts as <b>learned</b> after ${LMASTER} correct first tries in a row (in different rounds). <b>Rehearsal is not a test:</b> nothing here changes your scores, your levels or your mistake list.</p>
   <div class="row"><button class="btn" id="lmix" ${started.length?'':'disabled'}>🔀 Mixed rehearsal${started.length?` (${started.length} lesson${started.length>1?'s':''} started)`:''}</button>${started.length?'':'<span class="small muted">Start a lesson first; mixed rehearsal then reviews every lesson you\'ve started.</span>'}</div></div>
   ${['A','B','C'].map(L=>`<div class="card"><div class="row" style="margin-bottom:6px"><span class="lvb lv${L}">${L}</span><h2 style="margin:0">Level ${L} rules</h2></div><table class="sk">${lv(L)}</table></div>`).join('')}`;
  $app.querySelectorAll('[data-ll]').forEach(b=>b.onclick=()=>{lStep={id:b.dataset.ll,i:0};learn();window.scrollTo(0,0);});
  $app.querySelectorAll('[data-lr]').forEach(b=>b.onclick=()=>{const l=LB[b.dataset.lr]; if(!lprog(l).seen){lStep={id:l.id,i:0};learn();} else lStart([l.id]); window.scrollTo(0,0);});
  const m=document.getElementById('lmix'); if(m) m.onclick=()=>lStart(started.map(l=>l.id));
}
function exHTML(ex){ return ex&&ex.length?`<div class="refex">${ex.map(([f,e])=>`<div><div class="wctx">${f}</div>${e?`<div class="small muted">${esc(e)}</div>`:''}</div>`).join('')}</div>`:''; }
function learnLesson(){
  const l=LB[lStep.id], st=l.steps[lStep.i], last=lStep.i===l.steps.length-1;
  $app.innerHTML=`<div class="card"><div class="row"><h2 style="margin:0;margin-right:auto">📖 ${esc(l.name)}</h2><span class="muted">Step ${lStep.i+1} / ${l.steps.length}</span></div>${bar((lStep.i+1)/l.steps.length)}</div>
   <div class="card refc"><h3 style="margin-top:0">${esc(st.h)}</h3><div style="font-size:15.5px">${st.p}</div>${exHTML(st.ex)}
   <div class="row" style="margin-top:16px"><button class="btn secondary" id="lsb" ${lStep.i?'':'disabled'}>← Back</button>${last?`<button class="btn" id="lsgo">▶ Rehearse it (${l.drills.length} drills)</button>`:`<button class="btn" id="lsn">Next →</button>`}<span style="margin-left:auto"></span>${last?'':`<button class="btn secondary" id="lsgo">Skip to rehearsal</button>`}<button class="btn secondary" id="lsq">All lessons</button></div>
   <p class="kbd" style="margin-top:8px">← / → to move between steps · Enter to continue</p></div>`;
  wordify($app.querySelector('.refc'));
  const on=(id,f)=>{const el=document.getElementById(id);if(el)el.onclick=f;};
  on('lsb',()=>{lStep.i--;learn();}); on('lsn',()=>{lStep.i++;learn();window.scrollTo(0,0);}); on('lsq',()=>{lStep=null;learn();});
  on('lsgo',()=>{const id=lStep.id;lStep=null;lStart([id]);window.scrollTo(0,0);});
}
function lStart(ids){
  const pool=[]; for(const id of ids) LB[id].drills.forEach((_,i)=>pool.push({l:id,i}));
  const n=ids.length>1?15:12, q=lpick(pool,Math.min(n,pool.length)).map(x=>({...x,order:fy([0,1,2,3].slice(0,LB[x.l].drills[x.i][1].split('|').length))}));
  lq={ids,q,pos:0,ch:null,first:{},retry:0,done:false,ok:0,n:q.length,showRule:false}; lStep=null; learn();
}
function lsplit(d){ return d[0].split('___'); }
function learnDrill(){
  const it=lq.q[lq.pos], l=LB[it.l], d=l.drills[it.i], opts=d[1].split('|'), key=it.l+':'+it.i, answered=lq.ch!=null, right=answered&&opts[lq.ch]===opts[0];
  const [pre,post]=lsplit(d), fill=answered?`<span class="blank">${esc(opts[0])}</span>`:'<span class="blank">&nbsp;?&nbsp;</span>';
  const again=lq.first[key]===false, s=lstreak(it.l,it.i);
  $app.innerHTML=`<div class="card"><div class="row"><h2 style="margin:0;margin-right:auto">🎓 ${lq.ids.length>1?'Mixed rehearsal':esc(l.name)}</h2><span class="muted">${Math.min(lq.pos+1,lq.q.length)} / ${lq.q.length}</span></div>${bar(lq.pos/lq.q.length)}</div>
   <div class="card"><div class="row" style="margin-bottom:4px">${lq.ids.length>1?`<span class="pill">${esc(l.name)}</span>`:''}${again?'<span class="pill psc">↻ again</span>':s>=LMASTER?'<span class="pill">✓ learned</span>':''}<button class="chip" id="lrule" style="margin-left:auto">${lq.showRule?'Hide rule':'📖 Show rule'}</button></div>
   ${lq.showRule?`<div class="rule">${l.steps.map(x=>`<b>${esc(x.h)}</b><div>${x.p}</div>`).join('<hr style="border:none;border-top:1px solid var(--line)">')}</div>`:''}
   <div id="lsent"><div class="passage" style="font-size:17px">${esc(pre)}${fill}${esc(post||'')}</div></div>
   ${it.order.map((k,j)=>{let cls=''; if(answered){ if(k===0)cls='ok'; else if(k===lq.ch)cls='bad'; }
     return `<button class="opt ${cls}${answered?' done':''}" data-k="${k}"><span class="k">${j+1}</span><span class="ot">${esc(opts[k])}</span></button>`;}).join('')}
   ${answered?`<div class="explain ${right?'ok':'bad'}"><h4>${right?'✓ Right':'✗ Not quite: it\'s « '+esc(opts[0])+' »'}</h4><div>${esc(d[2])}</div>${/^s-/.test(it.l)?'':anButton(d[0].replace('___',opts[0]),'Analyse the sentence')}${right?'':'<div class="small muted" style="margin-top:6px">↻ This one comes back in a few cards.</div>'}</div>`:''}
   <div class="row" style="margin-top:14px">${answered?`<button class="btn" id="lnext">${lq.pos<lq.q.length-1?'Next →':'Finish round'}</button>`:'<span class="kbd">Press 1–3 to answer, Enter for next, R to show the rule</span>'}<span style="margin-left:auto"></span><button class="btn secondary" id="lquit">End</button></div></div>`;
  wordify(document.getElementById('lsent'));
  $app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>lChoose(+b.dataset.k));
  const on=(id,f)=>{const el=document.getElementById(id);if(el)el.onclick=f;};
  on('lnext',lNext); on('lquit',()=>{lq.done=true;learn();}); on('lrule',()=>{lq.showRule=!lq.showRule;learn();});
}
function lChoose(k){
  if(!lq||lq.done||lq.ch!=null) return;
  const it=lq.q[lq.pos], key=it.l+':'+it.i, ok=k===0; lq.ch=k;
  if(!(key in lq.first)){ lq.first[key]=ok; if(ok)lq.ok++; const r=lrec(it.l), s=r.s[it.i]; r.s[it.i]=ok?(s||0)+1:0; r.t=Date.now(); save(); }
  if(!ok){ const back={...it,order:fy(it.order)}; lq.q.splice(Math.min(lq.q.length,lq.pos+3),0,back); lq.retry++; }
  learn();
}
function lNext(){ if(lq.ch==null)return; lq.ch=null; if(lq.pos<lq.q.length-1){lq.pos++;} else {lq.done=true; for(const id of new Set(lq.q.map(x=>x.l))){lrec(id).r++;} save();} learn(); window.scrollTo(0,0); }
function learnDone(){
  const ids=[...new Set(lq.q.map(x=>x.l))], missed=Object.entries(lq.first).filter(([,v])=>!v).map(([k])=>k.split(':'));
  const tried=Object.keys(lq.first).length, full=lq.pos>=lq.q.length-1;
  $app.innerHTML=`<div class="card"><h2>${full?'Round complete':'Session ended'}</h2>
   <div class="stat">${lq.ok} / ${tried} <span class="muted" style="font-size:18px">right on the first try</span></div>
   ${ids.map(id=>{const l=LB[id],p=lprog(l);return `<div class="row" style="margin-top:8px"><span style="min-width:45%">${esc(l.name)}</span><span style="flex:1">${bar(p.m/p.n)}</span><span class="small">${p.m}/${p.n} learned</span></div>`;}).join('')}
   ${missed.length?`<h3>Review the ones you missed</h3><table>${missed.map(([id,i])=>{const d=LB[id].drills[+i];return `<tr><td>${esc(d[0].replace('___','« '+d[1].split('|')[0]+' »'))}<div class="small muted">${esc(d[2])}</div></td></tr>`;}).join('')}</table>`:tried?'<p class="okc">No misses this round. 🎉</p>':''}
   <div class="row" style="margin-top:14px"><button class="btn" id="lagain">🔁 Another round</button>${lq.ids.length===1?`<button class="btn secondary" id="lles">📖 Re-read the lesson</button>${BANK.some(q=>q.topic===LB[lq.ids[0]].topic)?`<button class="btn secondary" id="lreal">Try real test-style questions</button>`:''}`:''}<span style="margin-left:auto"></span><button class="btn secondary" id="lback">All lessons</button></div>
   <p class="small muted" style="margin-top:10px">Test-style questions count toward your stats. Rehearsal drills don't.</p></div>`;
  const on=(id,f)=>{const el=document.getElementById(id);if(el)el.onclick=f;};
  const ids0=lq.ids;
  on('lagain',()=>lStart(ids0)); on('lback',()=>{lq=null;learn();}); on('lles',()=>{lq=null;lStep={id:ids0[0],i:0};learn();});
  on('lreal',()=>{const t=LB[ids0[0]].topic; lq=null; startQuiz(smartPick(q=>q.topic===t,10),'practice','Drill: '+TOPICS[t].name);});
}
document.addEventListener('keydown',e=>{
  if(view!=='learn'||e.target.tagName==='INPUT'||document.getElementById('lk'))return;
  if(lStep&&!lq){ if(e.key==='ArrowRight'||e.key==='Enter')(document.getElementById('lsn')||document.getElementById('lsgo'))?.click(); else if(e.key==='ArrowLeft')document.getElementById('lsb')?.click(); return; }
  if(!lq||lq.done)return;
  if(/^[1-4]$/.test(e.key)&&lq.ch==null){const b=$app.querySelectorAll('.opt')[+e.key-1]; if(b)b.click();}
  else if(e.key==='Enter')document.getElementById('lnext')?.click();
  else if(e.key==='r'||e.key==='R')document.getElementById('lrule')?.click();
});
window.__sle={computeSkills,go,startQuiz,choose:n=>choose(n),next:()=>next(),submitExam:()=>submitExam(),state:()=>({view,quiz,S,lq,lStep}),lChoose:k=>lChoose(k),lNext:()=>lNext(),lStart:ids=>lStart(ids)}; // test hook
// 🏷 Noms & adjectifs + 🎯 Tutor focus (gender, spelling, finding the noun an adjective agrees with).
// Data: nouns_adj.js (window.SLE_NADJ). Progress: S.na = {log:[{t,k,ok,w}], nb:{noun:{ok,n,t}}, kind:{noun:kind}, hide:{noun:[adj]}, add:{noun:[adj]}, t}.
// Written by Claude, 2026-12-10.
const NAC=window.SLE_NADJ_COMMON||{adj:{},forms:{},before:{},sg:[]};
const NA=window.SLE_NADJ||{kinds:{},nouns:{},before:[],afterWithTime:[],hAsp:[],forms:{},endings:[],nounFix:{},pp:{},verbBefore:{}};
S.na=S.na||{}; for(const k of ['nb','kind','hide','add','ug']) S.na[k]=S.na[k]||{}; S.na.log=S.na.log||[];
const naSave=()=>{S.na.t=Date.now(); save();};
const VOW=/^[aeiouyàâäéèêëîïôöûùüœæ]/i;
const startsVowel=w=>VOW.test(w)||(/^h/i.test(w)&&!NA.hAsp.some(h=>String(w).toLowerCase().startsWith(h)));
const rnd=a=>a[Math.floor(Math.random()*a.length)];

// ----- Nouns: gender, plural, meaning -----
const nounCache={};
function nounInfo(w){
  w=String(w||'').trim().toLowerCase(); if(!w) return null; if(w in nounCache) return nounCache[w];
  let r=null; const fx=NA.nounFix[w];
  if(fx) r={w,g:fx[0],pl:fx[1],en:fx[2]};
  else { const E=((DICT[w]||{}).e||[]).filter(e=>e[0]==='n.');
    const parsed=E.map(e=>{const h=e[1], m=h.match(/^\S+(?: \S+)*? (m|f)(?: or (m|f))?( pl)?\b/), p=h.match(/\(plural ([^,)]+)/); return m?{g:m[2]?'mf':m[1],plOnly:!!m[3],pl:p?p[1].split(' ')[0]:null,en:(e[2]||[]).slice(0,2).join('; ')}:null;}).filter(Boolean);
    if(parsed.length){ const p=parsed[0]; r={w,g:p.g,plOnly:p.plOnly,pl:p.plOnly?w:(p.pl||plural(w)),en:p.en}; }
    else if(S.na&&S.na.ug&&S.na.ug[w]){ const e=S.words.find(x=>nounHeadRaw(x)===w); r={w,g:S.na.ug[w],pl:plural(w),en:e&&e.note||'',fromWord:true}; } }
  if(r){ r.pair=(NA.pairs||{})[w]||null; r.sg=(NA.sgOnly||[]).includes(w)||(NAC.sg||[]).includes(w)||nkind(w)==='quality'; }
  return nounCache[w]=r;
}
function plural(w){ if(/[sxz]$/.test(w))return w; if(/(eau|eu)$/.test(w))return w+'x'; if(/al$/.test(w))return w.slice(0,-2)+'aux'; return w+'s'; }
function endingHint(w,g){
  const row=NA.endings.find(([e])=>w.endsWith(e)); if(!row) return null;
  const [e,eg,...ex]=row, exc=ex.includes(w)||(g&&g!==eg&&g!=='mf');
  return {e,eg,exc,txt:exc?`⚠ « -${e} » nouns are usually ${eg==='f'?'feminine':'masculine'}, but this one is an exception.`:`« -${e} » → usually ${eg==='f'?'feminine':'masculine'} ✓`};
}
// ----- Adjectives: [m, f, mp, fp, m-before-vowel] -----
const adjCache={};
function adjForms(a){
  if(adjCache[a]) return adjCache[a];
  let f=NA.forms[a]||NAC.forms[a];
  if(!f){ const e=((DICT[a]||{}).e||[]).find(e=>e[0]==='adj.'); const h=e?e[1]:''; let m;
    if(/\(invariable/.test(h)) f=[a,a,a,a];
    else if(m=h.match(/feminine (\S+?),? masculine plural (\S+?)(?:,| or|\)|$)/)){ const fs=m[1]; const fp=(h.match(/feminine plural (\S+?)(?:,|\)|$)/)||[])[1]; f=[a,fs,m[2],fp&&fp.startsWith(fs.slice(0,-1))&&fp.length>=fs.length?fp:(/s$/.test(fs)?fs:fs+'s')]; }
    else if(m=h.match(/^\S+ \(plural (\S+?)[,)]/)) f=[a,a,m[1],m[1]];
    else f=ruleForms(a); }
  if(!f[4]) f=[...f.slice(0,4),f[0]];
  return adjCache[a]=f;
}
function ruleForms(a){ // regular agreement for words the dictionary lacks (mostly past participles)
  let fs; if(/e$/.test(a))fs=a; else if(/(el|eil)$/.test(a))fs=a+'le'; else if(/(en|on)$/.test(a))fs=a+'ne'; else if(/if$/.test(a))fs=a.slice(0,-1)+'ve';
  else if(/eux$/.test(a))fs=a.slice(0,-1)+'se'; else if(/er$/.test(a))fs=a.slice(0,-2)+'ère'; else fs=a+'e';
  const mp=/[sx]$/.test(a)?a:/al$/.test(a)?a.slice(0,-2)+'aux':a+'s';
  return [a,fs,mp,fs+'s'];
}
const formFor=(a,g,n)=>adjForms(a)[(g==='f'?1:0)+(n==='p'?2:0)];
const isBefore=(a,kind,noun)=>(NA.before.includes(a)||((NA.beforeIfCorpus||[]).includes(a)&&(NAC.before[noun]||[]).includes(a)))&&!(NA.afterWithTime.includes(a)&&(NA.timeUnits||[]).includes(noun))&&!((NA.afterByKind||{})[kind]||[]).includes(a);
const defArt=(w,g)=>startsVowel(w)?"l'":g==='f'?'la ':g==='m'?'le ':'le/la ';
const isOrd=a=>(NA.ordinals||[]).includes(a);
// Highlight what agreement added to the masculine form.
function markAgr(form,base){ let i=0; while(i<form.length&&i<base.length&&form[i]===base[i])i++; if(i>=form.length) return esc(form); const k=Math.max(0,Math.min(i,form.length-1)); return esc(form.slice(0,k))+'<b class="agr">'+esc(form.slice(k))+'</b>'; }

// ----- Building phrases -----
function art(def,g,n,next){ if(n==='p')return def?'les':'des'; if(def)return startsVowel(next)?"l'":(g==='f'?'la':'le'); return g==='f'?'une':'un'; }
const join=(a,b)=>/'$/.test(a)?a+b:a+' '+b;
// → {txt, html} e.g. « une décision importante », « de nouvelles mesures »
function nounPhrase(noun,adj,n,def,kind,blank){
  const I=nounInfo(noun); const g=I.g==='mf'?'m':I.g, N=n==='p'?I.pl:noun, F=adjForms(adj);
  const before=isBefore(adj,kind,noun); if(isOrd(adj)) def=true;
  let form=formFor(adj,g,n); if(before&&g==='m'&&n==='s'&&startsVowel(noun)) form=F[4];
  const A=blank?'____':form, Ah=blank?'<span class="nablank">____</span>':markAgr(form,F[0]);
  let a, txt, html;
  if(before){ a=n==='p'&&!def?(startsVowel(form)?"d'":'de'):art(def,g,n,form); txt=join(join(a,A),N); html=join(join(esc(a),Ah),esc(N)); }
  else { a=art(def,g,n,N); txt=join(a,N)+' '+A; html=join(esc(a),esc(N))+' '+Ah; }
  return {txt,html,form,g,n,art:a};
}

// ----- Which nouns, and the adjectives for each -----
const nkind=w=>S.na.kind[w]||NA.nouns[w]||null;
function myNouns(){ const out=new Set(); for(const e of S.words){ if(wordPos(e)!=='noun') continue; const h=nounHead(e); if(h){ out.add(h); continue; } const w=String(e.w||'').toLowerCase().replace(/^(le |la |l'|les |un |une )/,'').trim(); const I=nounInfo(w); if(I&&I.g&&!/\s/.test(w)) out.add(w); } return [...out]; }
function allNouns(){ return [...new Set([...myNouns(),...Object.keys(NA.nouns)])].filter(w=>{const I=nounInfo(w);return I&&I.g;}); }
// For sentences after « est / semble »: the noun's common adjectives that are also descriptive (in a kind list), else its kind's list.
let QUAL=null; function descAdjs(w){ if(!QUAL){QUAL=new Set(); for(const k of Object.values(NA.kinds)) k.adj.forEach(a=>QUAL.add(a));} const A=adjsFor(w).filter(a=>QUAL.has(a)); const k=nkind(w); return A.length>=3?A:[...new Set([...A,...((NA.kinds[k]||{}).adj||[])])]; }
function adjsFor(w){ const k=nkind(w); const base=NAC.adj[w]?NAC.adj[w].split(' '):k&&NA.kinds[k]?NA.kinds[k].adj:[]; const hide=new Set(S.na.hide[w]||[]); return [...(S.na.add[w]||[]),...base].filter((a,i,L)=>!hide.has(a)&&L.indexOf(a)===i); }

// ----- Progress -----
function naRecord(k,ok,w){ S.na.log.push({t:Date.now(),k,ok:ok?1:0,w}); if(S.na.log.length>1500)S.na.log=S.na.log.slice(-1500);
  if(w){ const b=S.na.nb[w]=S.na.nb[w]||{ok:0,n:0}; b.n++; if(ok)b.ok++; b.t=Date.now(); } naSave(); }
function naAcc(k,last){ const L=S.na.log.filter(x=>x.k===k).slice(-(last||30)); return L.length?{p:L.reduce((s,x)=>s+x.ok,0)/L.length,n:L.length,total:S.na.log.filter(x=>x.k===k).length}:null; }
// Weighted pick: weak or new nouns, and nouns from my Vocabulaire, come up more.
function pickNoun(filter){ const mine=new Set(myNouns()); const L=allNouns().filter(w=>(!filter||filter(w))&&nkind(w)&&adjsFor(w).length);
  const wt=w=>{const b=S.na.nb[w]; const acc=b&&b.n?b.ok/b.n:0.5; return (mine.has(w)?3:1)*(1.6-acc)*(b?1:1.3);};
  let tot=L.reduce((s,w)=>s+wt(w),0), r=Math.random()*tot; for(const w of L){ r-=wt(w); if(r<=0) return w; } return L[0]; }

// ===== View =====
let naTab='nouns', naSel=null, naQ='', naMine=false, naHideG=false, naDrill=null;
function naTabs(){ return wbTabs()+`<div class="row" style="margin-bottom:12px">${[['nouns','🏷 Nouns'],['gender','⚥ Gender drill'],['find','🔍 Find the noun']].map(([k,l])=>`<button class="btn ${naTab===k?'':'secondary'}" data-nat="${k}">${l}</button>`).join('')}</div>`; }
function nounsView(){
  if(naTab!=='nouns') return naDrillView();
  const mine=new Set(myNouns()), q=fold(naQ).trim();
  const list=allNouns().filter(w=>(!naMine||mine.has(w))&&(!q||fold(w).includes(q)||fold((nounInfo(w)||{}).en).includes(q))).sort((a,b)=>(mine.has(b)-mine.has(a))||a.localeCompare(b,'fr'));
  const chip=w=>{const I=nounInfo(w); const gl=naHideG?'':defArt(w,I.g);
    return `<button class="chip nachip ${naHideG?'':'g'+I.g}${naSel===w?' on':''}" data-nn="${esc(w)}" title="${esc(I.en||'')}">${gl?`<span class="muted small">${gl}</span>`:''}${esc(w)}${mine.has(w)?' ★':''}</button>`;};
  $app.innerHTML=naTabs()+`<div class="card"><h2>🏷 Noms & adjectifs: know the noun by the words around it</h2>
   <p class="small">Each noun comes with the 10 to 20 adjectives French writers use with it most (counted in 2 million sentences of Canadian web and news French), already agreed: <i>une décision <b class="agr">importante</b>, rapide, difficile…</i> Learn the noun with its adjectives. If every way you know to describe it is feminine, you know the noun is feminine. The <b class="agr">coloured endings</b> are what agreement adds.</p>
   <p class="small muted">★ = a noun from your 📖 Vocabulaire. Any noun you add there shows up here with its own adjectives.</p>
   <div class="row"><input type="text" id="naq" placeholder="Find a noun (French or English)" value="${esc(naQ)}" style="width:240px"><label class="small"><input type="checkbox" id="namine" ${naMine?'checked':''}> Only my Vocabulaire (${mine.size})</label><label class="small"><input type="checkbox" id="nahg" ${naHideG?'checked':''}> Hide genders (test myself)</label></div>
   <div style="margin-top:10px;max-height:${naSel?'160px':'none'};overflow:auto">${list.map(chip).join('')||'<p class="muted small">No nouns match.</p>'}</div></div>
   ${naSel?nounCard(naSel):''}`;
  bindNA();
  const qi=document.getElementById('naq'); qi.oninput=()=>{naQ=qi.value; const p=qi.selectionStart; nounsView(); const n=document.getElementById('naq'); n.focus(); n.setSelectionRange(p,p);};
  document.getElementById('namine').onchange=e=>{naMine=e.target.checked;nounsView();};
  document.getElementById('nahg').onchange=e=>{naHideG=e.target.checked;nounsView();};
  $app.querySelectorAll('[data-nn]').forEach(b=>b.onclick=()=>{naSel=b.dataset.nn;nounsView(); const c=document.getElementById('nacard'); if(c&&c.scrollIntoView)c.scrollIntoView({behavior:'smooth',block:'start'});});
  bindNounCard();
}
function nounCard(w){
  const I=nounInfo(w), k=nkind(w), eh=endingHint(w,I.g), A=adjsFor(w), b=S.na.nb[w];
  const gTxt=I.g==='f'?'feminine':I.g==='m'?'masculine':'masculine or feminine';
  const head=`<h2 style="margin:0"><span class="nag g${I.g}">${I.g==='f'?'f.':I.g==='m'?'m.':'m./f.'}</span> ${esc(defArt(w,I.g))}${esc(w)} <span class="muted small">· ${esc(I.en||'')}</span></h2>`;
  const kinds=Object.entries(NA.kinds).map(([kk,v])=>`<option value="${kk}" ${kk===k?'selected':''}>${esc(v.name)}</option>`).join('');
  return `<div class="card" id="nacard"><div class="row">${head}<span style="margin-left:auto"></span><button class="btn secondary small" id="nalk">🔎 Look up</button><button class="btn secondary small" id="nax">Close</button></div>
   <p class="small" style="margin:6px 0">${gTxt[0].toUpperCase()+gTxt.slice(1)} · plural: <b>${esc(I.pl)}</b>${eh?` · ${esc(eh.txt)}`:''}${b?` · your drills: ${b.ok}/${b.n} right`:''}</p>
   ${I.pair?`<p class="small" style="color:var(--warn)">⚠ Same spelling, other gender, other meaning: ${esc(I.pair)}.</p>`:''}
   <p class="small">Kind of noun: <select id="nakind"><option value="">Choose…</option>${kinds}</select> <span class="muted">(this picks the adjectives that suit it)</span></p>
   ${A.length?`<table class="natab"><tr><th>Singular</th><th>Plural</th><th></th></tr>${A.map(a=>{const s=nounPhrase(w,a,'s',false,k), p=I.sg||I.plOnly?null:nounPhrase(w,a,'p',false,k); return `<tr><td>${s.html}</td><td>${p?p.html:'<span class="muted small">usually singular</span>'}</td><td><button class="chip" data-nhide="${esc(a)}" title="Remove this adjective for this noun">✕</button></td></tr>`;}).join('')}</table>
     <p class="small muted">${A.length} adjectives. Before the noun (BANGS: beauty, age, number, goodness, size): <i>un nouvel outil, de nouvelles mesures</i>. With a time word, <i>dernier / prochain</i> go after: <i>la semaine dernière</i>.</p>`
     :'<p>Choose the kind of noun above to get its adjectives.</p>'}
   <div class="row"><input type="text" id="naadd" placeholder="Add your own adjective (masculine form)" style="width:260px"><button class="btn secondary small" id="naaddb">Add</button>${(S.na.hide[w]||[]).length?`<button class="btn secondary small" id="naunh">Bring back ${S.na.hide[w].length} removed</button>`:''}</div></div>`;
}
function bindNounCard(){
  const w=naSel; if(!w||!document.getElementById('nacard')) return;
  const on=(id,f)=>{const e=document.getElementById(id); if(e)e.onclick=f;};
  on('nax',()=>{naSel=null;nounsView();}); on('nalk',()=>openLookup(w));
  document.getElementById('nakind').onchange=e=>{ delete nounCache[w]; if(e.target.value)S.na.kind[w]=e.target.value; else delete S.na.kind[w]; naSave(); nounsView(); };
  $app.querySelectorAll('[data-nhide]').forEach(b=>b.onclick=()=>{ (S.na.hide[w]=S.na.hide[w]||[]).push(b.dataset.nhide); naSave(); nounsView(); });
  on('naunh',()=>{ delete S.na.hide[w]; naSave(); nounsView(); });
  const add=()=>{ const a=document.getElementById('naadd').value.trim().toLowerCase(); if(!a)return; const L=S.na.add[w]=S.na.add[w]||[]; if(!L.includes(a))L.unshift(a); if(S.na.hide[w])S.na.hide[w]=S.na.hide[w].filter(x=>x!==a); naSave(); nounsView(); };
  on('naaddb',add); const ai=document.getElementById('naadd'); if(ai) ai.onkeydown=e=>{if(e.key==='Enter')add();};
}
function bindNA(){ bindWbTabs(); $app.querySelectorAll('[data-nat]').forEach(b=>b.onclick=()=>{ naTab=b.dataset.nat; naDrill=naTab==='nouns'?null:newDrill(naTab); nounsView(); window.scrollTo(0,0); }); }
function openNounsTab(tab,noun){ if(tab==='spell') tab='find'; naTab=tab||'nouns'; naSel=noun||naSel; naDrill=naTab==='nouns'?null:newDrill(naTab); wbTab='nouns'; go('words'); }

// ===== Drills =====
// gender: pick le/la for a bare noun. spell: type the agreed adjective. find: click the noun the adjective agrees with, then type it.
function newDrill(k,filter){ return {k,filter,i:0,n:15,right:0,item:null,stage:0,picked:new Set()}; }
function makeItem(d){
  if(d.k==='gender'){ const w=pickNoun(d.filter); return {w}; }
  if(d.k==='spell'){ const w=pickNoun(d.filter), I=nounInfo(w), A=adjsFor(w), a=rnd(A), n=I.plOnly?'p':I.sg?'s':Math.random()<0.5?'p':'s', def=Math.random()<0.35; const p=nounPhrase(w,a,n,def,nkind(w),true); return {w,a,n,ans:p.form,html:p.html.replace('____','<input type="text" id="naans" autocomplete="off" spellcheck="false" style="width:150px">'),full:nounPhrase(w,a,n,def,nkind(w),false).html}; }
  for(let tries=0;tries<60;tries++){ const it=findItem(); if(it) return it; }
  return null;
}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const npDef=(w,n)=>{const I=nounInfo(w); return {a:art(true,I.g==='mf'?'m':I.g,n,n==='p'?I.pl:w), N:n==='p'?I.pl:w};};
const deP=x=>x.a==='le'?'du':x.a==='les'?'des':'de '+(x.a==="l'"?"l'":x.a);
function findItem(){
  const w1=pickNoun(w=>{const I=nounInfo(w); return !I.plOnly&&I.g!=='mf';}); if(!w1) return null;
  const k1=nkind(w1), I1=nounInfo(w1), A1=descAdjs(w1); const n1=I1.sg?'s':Math.random()<0.5?'p':'s';
  const nOf=w=>nounInfo(w).sg?'s':Math.random()<0.5?'p':'s';
  const others=allNouns().filter(w=>{const I=nounInfo(w); return w!==w1&&!I.plOnly&&I.g!=='mf'&&nkind(w);});
  const subj=others.filter(w=>['group','person','people'].includes(nkind(w))&&nkind(w)!==k1);
  const OWN=['doc','decision','project','idea','problem','money','work','event','object','vehicle','food','activity'].includes(k1);
  const PRES=['doc','decision','project','idea','problem','money','work','event'].includes(k1);
  const tpl=rnd((OWN?['de','de','et','before']:['et','before']).concat(PRES?['qui','qui']:[]).concat(I1.sg?[]:['que','que']));
  const T=[]; const txt=s=>T.push({t:s}), nn=(w,n,id)=>T.push({w,n,id}); let target, a;
  const differs=(w2,n2)=>nounInfo(w2).g!==I1.g||n2!==n1;
  if(tpl==='et'){ const w2=rnd(others.filter(w=>nkind(w)===k1&&(Math.random()<0.3||nounInfo(w).g!==I1.g))); if(!w2) return null;
    const A2=descAdjs(w2); a=rnd(A1.filter(x=>A2.includes(x)&&!isBefore(x,k1,w1)))||rnd(((NA.kinds[k1]||{}).adj||[]).filter(x=>!isBefore(x,k1,w1))); if(!a) return null;
    const x1=npDef(w1,n1), n2=nOf(w2), x2=npDef(w2,n2); const g=I1.g==='f'&&nounInfo(w2).g==='f'?'f':'m';
    T.push({t:cap(x1.a)+(/'$/.test(x1.a)?'':' ')}); nn(w1,n1,1); txt(' et '+x2.a+(/'$/.test(x2.a)?'':' ')); nn(w2,n2,2); txt(' sont ');
    target={ids:[1,2],g,n:'p',why:`Two nouns joined by « et » → the adjective is plural. ${g==='m'?'One of them is masculine, so it is <b>masculine plural</b> (masculine wins).':'Both are feminine, so it is <b>feminine plural</b>.'}`}; }
  else if(tpl==='before'){ const v=NA.verbBefore[k1]; const B=A1.filter(x=>isBefore(x,k1,w1)&&!isOrd(x)); const s=rnd(subj); if(!v||!B.length||!s) return null;
    a=rnd(B); const n2=Math.random()<0.7?'s':'p', xs=npDef(s,n2); if(['gouvernement','sénat','parlement','dollar','argent'].includes(w1)) return null; if(!differs(s,n2)) return null;
    const verb=n2==='p'?v.replace(/^a /,'ont '):v; const p=nounPhrase(w1,a,n1,false,k1,true); const pre=p.txt.split('____')[0];
    T.push({t:cap(xs.a)+(/'$/.test(xs.a)?'':' ')}); nn(s,n2,2); txt(` ${verb} ${pre}`); T.push({blank:1}); txt(' '); nn(w1,n1,1); txt('.');
    target={ids:[1],g:I1.g,n:n1,ans:p.form,why:`« ${esc(a)} » goes before the noun it describes (BANGS), so it agrees with « ${esc(n1==='p'?I1.pl:w1)} », not with the subject.${n1==='p'?' Plural adjective before a plural noun: « des » becomes « de ».':''}`}; }
  else { const s=rnd(subj); if(!s) return null; const n2=nOf(s); if(!differs(s,n2)) return null;
    const bad=new Set(adjsFor(s)); a=rnd(A1.filter(x=>!bad.has(x)&&!isBefore(x,k1,w1))); if(!a) return null;
    const x1=npDef(w1,n1), x2=npDef(s,n2), est=n1==='p'?'sont':'est';
    if(tpl==='de'){ T.push({t:cap(x1.a)+(/'$/.test(x1.a)?'':' ')}); nn(w1,n1,1); txt(' '+deP(x2)+(/'$/.test(deP(x2))?'':' ')); nn(s,n2,2); txt(` ${est} `);
      target={why:`The noun after « de » only completes the first one. The adjective describes the head noun, « ${esc(join(x1.a,x1.N))} ».`}; }
    else if(tpl==='qui'){ const ppf=formFor('présenté',I1.g,n1), aux=n1==='p'?'ont':'a', aP=x2.a==='le'?'au':x2.a==='les'?'aux':'à '+x2.a;
      T.push({t:cap(x1.a)+(/'$/.test(x1.a)?'':' ')}); nn(w1,n1,1); txt(` qui ${aux} été ${ppf} ${aP}${/'$/.test(aP)?'':' '}`); nn(s,n2,2); txt(` ${est} `);
      target={why:`« qui ${aux} été ${ppf} à… » describes « ${esc(join(x1.a,x1.N))} », and so does the adjective after « ${est} ». The noun after « à » only says who it went to. (« ${esc(ppf)} » agrees too: passive voice, with « être ».)`}; }
    else { const pp=NA.pp[k1]; if(!pp) return null; const ppf=formFor(pp,I1.g,n1); const aux=n2==='p'?'ont':'a';
      T.push({t:cap(x1.a)+(/'$/.test(x1.a)?'':' ')}); nn(w1,n1,1); txt(' que '+x2.a+(/'$/.test(x2.a)?'':' ')); nn(s,n2,2); txt(` ${aux} ${ppf} ${n1==='p'?'semblent':'semble'} `);
      target={why:`« ${esc(join(x2.a,x2.N))} » is the subject of « ${aux} ${ppf} », inside the « que » clause. The main noun, « ${esc(join(x1.a,x1.N))} », is what « ${n1==='p'?'semblent':'semble'} ${esc(a)} ». (See also « ${esc(ppf)} »: the participle agrees with « que » = « ${esc(x1.N)} », placed before.)`}; }
    target.ids=[1]; target.g=I1.g; target.n=n1; }
  if(!T.some(x=>x.blank)){ T.push({blank:1}); T.push({t:'.'}); }
  if(!target.ans) target.ans=formFor(a,target.g,target.n);
  return {w:w1,a,T,...target};
}
// 📖 Gender rules panel in the ⚥ drill and the ✍ spelling drill for nouns/adjectives (Nick, 2026-12-20): endings + MORT DIGS PLUCK + traps, to look at before answering.
// Open/closed is remembered on this device. After an answer, the ending that applies to the noun is highlighted.
function genderRulesPanel(w){
  const row=w&&NA.endings.find(([e])=>w.endsWith(e)), hit=row&&row[0];
  const list=g=>NA.endings.filter(r=>r[1]===g).map(([e,,...ex])=>{ const xs=[...new Set(ex)];
    return `<li${e===hit?' class="grhit"':''}><b>-${esc(e)}</b>${xs.length?` <span class="muted">(except ${xs.map(x=>esc(defArt(x,g==='f'?'m':'f')+x)).join(', ')})</span>`:''}</li>`; }).join('');
  const open=localStorage.getItem('sleGRules')==='1';
  return `<details class="grules" id="grules"${open?' open':''}><summary>📖 Gender rules (endings · MORT DIGS PLUCK)</summary>
    <div class="grcols"><div><p><span class="nag gf">f.</span> <b>Usually feminine</b></p><ul>${list('f')}</ul><p class="small">Also a <b>double consonant + e</b>: -elle, -ille, -ette, -esse, -enne (la famille, la tablette).</p></div>
    <div><p><span class="nag gm">m.</span> <b>Usually masculine</b></p><ul>${list('m')}</ul></div></div>
    <p class="small"><b>MORT DIGS PLUCK:</b> a noun that ends in one of the letters <b>M O R T D I G S P L U C K</b> is usually masculine (le parfum, le vélo, le pouvoir, le contrat, le standard, le suivi, le pays, le personnel, le début, le parc). Endings in the lists above win over it (la fin, la façon).</p>
    <p class="small"><b>Ends in -e?</b> Leans feminine, but check the lists: -age, -isme, -ème, -phone are masculine.</p>
    <p class="small"><b>Traps to memorise:</b> <b>un</b> exemple, <b>le</b> formulaire, <b>le</b> système, <b>le</b> programme, <b>le</b> modèle, <b>le</b> groupe, <b>le</b> musée, <b>la</b> page, <b>la</b> plage, <b>l'</b>image (f.), <b>la</b> fin, <b>la</b> main, <b>la</b> maison, <b>la</b> raison, <b>l'</b>eau (f.).</p>
    <p class="small muted">Rules give you the usual gender, not certainty: learn each noun with its adjectives (🏷 Nouns).</p></details>`;
}
function naDrillView(){
  const d=naDrill=naDrill||newDrill(naTab);
  if(d.i>=d.n&&d.sess&&!d.sessMarked){ d.sessMarked=1; sessDone(d.sess); }
  if(d.i>=d.n){ $app.innerHTML=naTabs()+`<div class="card"><h2>Done: ${d.right}/${d.n}</h2><p>${d.right>=d.n*0.9?'Excellent.':d.right>=d.n*0.7?'Good. The ones you missed come back more often.':'Keep going: the nouns you miss come back more often.'}</p><div class="row"><button class="btn" id="naagain">Another round</button><button class="btn secondary" data-nat="nouns">🏷 Back to the nouns</button></div></div>`;
    bindNA(); document.getElementById('naagain').onclick=()=>{naDrill=newDrill(d.k,d.filter);nounsView();};
    if(d.sess){ const b=document.getElementById('naagain'); b.insertAdjacentHTML('beforebegin','<button class="btn" id="nasess">▶ Back to today\'s session</button> '); document.getElementById('nasess').onclick=()=>go('home'); } return; }
  if(!d.item){ d.item=makeItem(d); d.stage=0; d.picked=new Set(); d.res=null; if(!d.item){ $app.innerHTML=naTabs()+'<div class="card"><p>No nouns to drill yet. Choose a kind of noun on the noun\'s card first.</p></div>'; bindNA(); return; } }
  const it=d.item, I=nounInfo(it.w);
  const intro={gender:'Le or la? Pick the gender, then look at the adjectives that agree with it.',spell:'Type the adjective in the right form. Accents count: spelling is part of the test.',find:'Step 1: click the noun the blank adjective describes. Step 2: type the adjective in the right form.'}[d.k];
  let body='';
  if(d.k==='gender'){
    body=genderRulesPanel(d.res?it.w:null)+`<div class="naq"><span class="nabig">${esc(it.w)}</span> <span class="muted">· ${esc(I.en||'')}</span></div>
      ${d.res?'':`<div class="row"><button class="btn" data-ng="m">le / un (masculine)</button><button class="btn" data-ng="f">la / une (feminine)</button></div>`}`;
  } else if(d.k==='spell'){
    body=`<div class="naq">${d.res?it.full:it.html} <span class="muted">(${esc(it.a)})</span></div><div class="small muted">${esc(it.w)}: ${esc(I.en||'')}</div>
      ${d.res?'':'<div class="row" style="margin-top:8px"><button class="btn" id="nachk">Check (Enter)</button></div>'}`;
  } else {
    const sent=it.T.map(x=>x.t!=null?esc(x.t):x.blank?(d.stage===1&&!d.res?'<input type="text" id="naans" autocomplete="off" spellcheck="false" style="width:140px">':d.res?`<b class="agr">${esc(it.ans)}</b>`:'<span class="nablank">____</span>'):`<span class="nanoun${d.picked.has(x.id)?' on':''}${d.stage>0&&it.ids.includes(x.id)?' ok':''}" data-nid="${x.id}">${esc(x.n==='p'?nounInfo(x.w).pl:x.w)}</span>`).join('');
    body=`<div class="naq">${sent} <span class="muted">(${esc(it.a)})</span></div>
      ${d.stage===0?`<div class="row"><button class="btn" id="nachk1" ${d.picked.size?'':'disabled'}>Check the noun${it.ids.length>1?'s':''}</button><span class="small muted">Click a noun (more than one if the adjective describes several).</span></div>`:d.res?'':'<div class="row" style="margin-top:8px"><button class="btn" id="nachk">Check (Enter)</button></div>'}
      ${d.stage>0&&d.nres?`<p class="small">${d.nres}</p>`:''}`;
  }
  let fb='';
  if(d.res){ const ex=adjsFor(it.w).slice(0,6).map(a=>nounPhrase(it.w,a,'s',false,nkind(it.w)).html).join(' · ');
    const eh=endingHint(it.w,I.g);
    fb=`<div class="card ${d.res.ok?'okc':'badc'}" style="margin-top:10px"><b>${d.res.ok?'✓ Right':'✗ Not quite'}</b> ${d.res.msg||''}
      ${it.why?`<p class="small">${it.why}</p>`:''}
      <p class="small"><span class="nag g${I.g}">${I.g==='f'?'f.':I.g==='m'?'m.':'m./f.'}</span> <b>${esc(defArt(it.w,I.g)+it.w)}</b> (${I.g==='f'?'feminine':I.g==='m'?'masculine':'either, by the person'})${I.pair?' · ⚠ '+esc(I.pair):''}${eh?' · '+esc(eh.txt):''}</p><p class="small">${ex}</p>
      <div class="row"><button class="btn" id="nanext">Next (Enter)</button><button class="btn secondary small" id="naopen">🏷 See all its adjectives</button></div></div>`; }
  $app.innerHTML=naTabs()+`<div class="card"><div class="row"><h2 style="margin:0;margin-right:auto">${{gender:'⚥ Gender',spell:'✏ Spelling',find:'🔍 Find the noun'}[d.k]} · ${d.i+1}/${d.n}</h2><span class="small muted">${d.right} right</span></div><p class="small muted">${intro}</p>${body}${fb}</div>`;
  bindNA();
  const gr=document.getElementById('grules'); if(gr) gr.ontoggle=()=>localStorage.setItem('sleGRules',gr.open?'1':'0');
  const next=()=>{d.i++; d.item=null; naDrillView(); const a=document.getElementById('naans'); if(a)a.focus();};
  const nb=document.getElementById('nanext'); if(nb){ nb.onclick=next; nb.focus(); document.getElementById('naopen').onclick=()=>{naTab='nouns';naSel=it.w;naDrill=null;nounsView();}; }
  const finish=(ok,msg,noun)=>{ d.res={ok,msg}; if(ok)d.right++; naRecord(d.k,ok,noun); naDrillView(); };
  if(d.k==='gender') $app.querySelectorAll('[data-ng]').forEach(b=>b.onclick=()=>{ const ok=b.dataset.ng===I.g||I.g==='mf'; finish(ok,ok?'':`It's <b>${I.g==='f'?'une':'un'} ${esc(it.w)}</b>.`,it.w); });
  const typed=()=>{ const inp=document.getElementById('naans'); if(!inp)return; const v=inp.value.trim().toLowerCase().replace(/’/g,"'"); if(!v){inp.focus();return;}
    const ok=v===it.ans.toLowerCase(), near=!ok&&fold(v)===fold(it.ans);
    finish(ok,ok?'':`The answer is <b class="agr">${esc(it.ans)}</b>${near?' (check the accents)':` (you wrote « ${esc(v)} »)`}. ${esc(it.a)} → ${adjForms(it.a).slice(0,4).map(esc).join(' · ')}`,it.w); };
  const ck=document.getElementById('nachk'); if(ck) ck.onclick=typed;
  const inp=document.getElementById('naans'); if(inp){ inp.focus(); inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();typed();}}; }
  if(d.k==='find'&&d.stage===0){
    $app.querySelectorAll('[data-nid]').forEach(s=>s.onclick=()=>{ const id=+s.dataset.nid; d.picked.has(id)?d.picked.delete(id):d.picked.add(id); naDrillView(); });
    const c1=document.getElementById('nachk1'); if(c1) c1.onclick=()=>{ const ok=it.ids.length===d.picked.size&&it.ids.every(x=>d.picked.has(x));
      d.nounOk=ok; d.nres=ok?'✓ Right noun'+(it.ids.length>1?'s':'')+'. Now the spelling.':`✗ It describes the noun${it.ids.length>1?'s':''} marked in green. ${it.why}`; d.stage=1; naDrillView(); };
  }
  if(d.k==='find'&&d.res==null&&d.stage===1){ const c=document.getElementById('nachk'); if(c) c.onclick=()=>{ const i2=document.getElementById('naans'); const v=i2.value.trim().toLowerCase(); if(!v)return; const ok=v===it.ans.toLowerCase();
      const near=!ok&&fold(v)===fold(it.ans); d.res={ok:ok&&d.nounOk,msg:(ok?'Spelling right.':`The form is <b class="agr">${esc(it.ans)}</b>${near?' (check the accents)':''}.`)+(d.nounOk?'':' (The noun was missed, so this one counts as wrong.)')};
      if(d.res.ok)d.right++; naRecord('find',d.res.ok,it.w); naRecord('spell',ok,it.w); naDrillView(); };
    if(inp) inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();document.getElementById('nachk').click();}}; }
}
document.addEventListener('keydown',e=>{ if(view!=='words'||wbTab!=='nouns'||naTab==='nouns'||!naDrill)return; if(e.target.tagName==='INPUT'||e.target.tagName==='BUTTON'||e.target.tagName==='SELECT'||document.getElementById('lk'))return;
  if(e.key==='Enter'){ const b=document.getElementById('nanext')||document.getElementById('nachk1'); if(b&&!b.disabled){e.preventDefault();b.click();} }
  if(naDrill.k==='gender'&&!naDrill.res){ if(e.key==='1'||e.key.toLowerCase()==='m')document.querySelector('[data-ng="m"]')?.click(); if(e.key==='2'||e.key.toLowerCase()==='f')document.querySelector('[data-ng="f"]')?.click(); } });

// ===== ✍ Sentence practice (Vocabulaire): type the noun in a sentence, with an adjective and the English underneath =====
// Replaces the old meaning flashcards (their history stays in 📊 Flashcard history). Written by Claude, 2026-12-11.
// Rules: each noun is drilled in ONE sentence (one adjective) until it is typed right on 2 different days; then it moves on
// to a new sentence with the next adjective from its 🏷 Nouns & adjectives list. 10 adjectives done = known.
// Only the first try of the day counts. A miss restarts the 2 days for that adjective and comes back later in the session.
// Progress: S.vs = {w:{noun:{a, s:{f,n,def}, c, d, done:[], h:[{t,ok,a,fix}], intro, next, known, kr, skip, t}}, days:{day:new}, per, cap, en:{}, aen:{}, t}
// Verbs (added 2026-12-12) use the same rules in S.vv, with 10 TENSES in place of the 10 adjectives (see the ✍ Verb practice block below).
for(const K of ['vs','vv','va']){ S[K]=S[K]||{}; for(const k of ['w','days','en','aen']) S[K][k]=S[K][k]||{}; S[K].per=S[K].per||(K==='vs'?15:K==='va'?10:10); S[K].cap=S[K].cap||120; }
let vsMode='n';                                  // 'n' = nouns (S.vs), 'v' = verbs (S.vv), 'a' = adjectives (S.va, added 2026-12-19)
const ST=()=>vsMode==='v'?S.vv:vsMode==='a'?S.va:S.vs;
const vsWith=(m,f)=>{ const o=vsMode; vsMode=m; try{ return f(); } finally { vsMode=o; } };
const VS_NEED=2, VS_ADJ=10, VS_ROUND=20;
// Levels (2026-12-16, Nick's design): 1 = being introduced (same sentence, right on 2 days in a row) → 2 (right on 3 days in a row,
// a new sentence each day) → 3 (the old rules: 2 days per sentence, growing gaps, until 10 adjectives/tenses) → known.
// "In a row" = consecutive first tries of the day with no miss between them (days you don't practise don't break it).
const VS_L2=3;
const VS_LV=[null,{i:'🌱',n:'Level 1',t:'Being introduced'},{i:'📈',n:'Level 2',t:'Building up'},{i:'🌳',n:'Level 3',t:'Consolidating'},{i:'✓',n:'Known',t:'Known'}];
const vsLevel=r=>r.known?4:(r.lv||1);
function vsMigrate(){ for(const K of ['vs','vv','va']) for(const r of Object.values(S[K].w)){
  if(!r.dt){ r.dt=r.done.map(a=>{ const h=(r.h||[]).filter(x=>x.ok&&x.a===a); return h.length?h[h.length-1].t:(r.intro||r.t); }); }
  if(r.lv==null){ const n=r.done.length; r.lv=r.known||n>=3?3:n>=1?2:1; if(r.lv===2) r.s2=n-1; r.lt={}; if(n>=1) r.lt[2]=r.dt[0]; if(r.lv===3) r.lt[3]=r.dt[Math.min(2,n-1)]; }
  r.lt=r.lt||{}; } }
vsMigrate();
const VS_IV=[1,1,1,2,2,2,3,3,4,4];      // days until the next sentence, by how many adjectives are done
const VS_KIV=[7,21,60];                 // review gaps once a word is known
const vsDay=(t)=>{const d=new Date(t==null?Date.now():t); return Math.round(new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()/DAY);};
const vsSave=()=>{ST().t=Date.now(); save();};
// --- English ---
const VS_EN=window.SLE_VS_EN||{n:{},a:{}};   // hand-checked English for nouns and adjectives (vocab_en.js); overrides the dictionary
const VS_NOADJ=new Set('seul même autre tel certain divers quelconque maint nul quelque chaque dénommé feu quitte second'.split(' ')); // determiner-like: awkward in these sentences
const EN_UNC=new Set('information advice equipment furniture news research knowledge evidence money software staff feedback progress homework luggage baggage traffic health safety security training work music water weather patience courage justice employment welfare violence pollution transport legislation management leadership awareness funding'.split(' '));
const EN_IRR={man:'men',woman:'women',child:'children',person:'people',foot:'feet',tooth:'teeth',mouse:'mice',goose:'geese',ox:'oxen',knife:'knives',life:'lives',wife:'wives',leaf:'leaves',half:'halves',shelf:'shelves',wolf:'wolves',thief:'thieves',crisis:'crises',analysis:'analyses',criterion:'criteria',phenomenon:'phenomena',datum:'data',medium:'media',thesis:'theses',basis:'bases',hypothesis:'hypotheses',sheep:'sheep',fish:'fish',series:'series',species:'species',staff:'staff'};
function enPl(s){ const m=s.match(/^(.*?)(\S+)$/); if(!m) return s; const [_,pre,w]=m, lw=w.toLowerCase();
  if(EN_UNC.has(lw)) return s; if(EN_IRR[lw]) return pre+EN_IRR[lw];
  if(/[^aeiou]y$/.test(lw)) return pre+w.slice(0,-1)+'ies'; if(/(s|x|z|ch|sh)$/.test(lw)) return pre+w+'es'; return pre+w+'s'; }
const EN_BAD=/^(of|in|on|at|to|for|by|with|that|which|who|whose|being|having|related|relating|pertaining|concerning|used|made|said|someone|something|one|an?|the) /i;
function enPick(glosses,maxW){ const C=[];
  for(const g of glosses||[]) for(const part of String(g).replace(/\([^)]*\)/g,'').split(/[,;]/)){ const p=part.trim().replace(/^(to be|the|a|an) /i,'').replace(/\.$/,''); if(p&&!EN_BAD.test(p)&&!/[«»:]/.test(p)) C.push(p); }
  return C.find(p=>p.split(/\s+/).length<=(maxW||2))||null; }
function enNoun(w){ if(S.vs.en[w]) return S.vs.en[w]; if(VS_EN.n[w]) return VS_EN.n[w];
  const e=S.words.find(x=>wordPos(x)==='noun'&&nounHead(x)===w&&String(x.w).toLowerCase().replace(/’/g,"'").replace(/\s*\([^)]*\)/g,'').replace(/^(le |la |l'|les |un |une |des )/,'').trim().replace(/s$/,'')===w.replace(/s$/,'')); if(e&&e.note){ const n=e.note.split(/[·,;/(]/)[0].trim().replace(/^(the|a|an) /i,''); if(n&&/^[a-z' -]+$/i.test(n)&&n.split(' ').length<=3) return n.toLowerCase(); }
  const fx=NA.nounFix[w]; if(fx&&fx[2]) { const p=enPick([fx[2]],3); if(p) return p; }
  return enPick(((DICT[w]||{}).e||[]).filter(x=>x[0]==='n.').flatMap(x=>x[2]||[]),3); }
function enAdj(a,w){ if(S.vs.aen[a]) return S.vs.aen[a]; if(w&&VS_EN.ctx&&VS_EN.ctx[w+' '+a]) return VS_EN.ctx[w+' '+a];
  if(w&&nkind(w)==='body'&&(a==='droit'||a==='gauche')) return a==='droit'?'right':'left'; if(VS_EN.a[a]) return VS_EN.a[a]; return enPick(((DICT[a]||{}).e||[]).filter(x=>x[0]==='adj.').flatMap(x=>x[2]||[]),2); }
// The adjectives a noun is drilled with, most common first: its list on the Nouns & adjectives page, topped up from its kind.
function vsAdjs(w){ const k=nkind(w); const L=[...adjsFor(w),...((NA.kinds[k]||{}).adj||[])].filter((a,i,A)=>A.indexOf(a)===i&&!isOrd(a)&&!VS_NOADJ.has(a)&&!(S.na.hide[w]||[]).includes(a)&&enAdj(a)); return L; }
const vsOk=w=>{ const I=nounInfo(w); return I&&I.g&&nkind(w)&&enNoun(w)&&vsAdjs(w).length>=VS_ADJ; };
// --- Sentences ---
const VS_FR=[['voici',(np,n)=>`Voici ${np}.`,(np,n)=>`Here ${n==='p'?'are':'is'} ${np}.`,true],
  ['ilya',(np,n)=>`Il y a ${np}.`,(np,n)=>`There ${n==='p'?'are':'is'} ${np}.`,false],
  ['cherche',(np,n)=>`Je cherche ${np}.`,(np,n)=>`I'm looking for ${np}.`,true],
  ['trouve',(np,n)=>`J'ai trouvé ${np}.`,(np,n)=>`I found ${np}.`,true],
  ['cest',(np,n)=>`${n==='p'?'Ce sont':"C'est"} ${np}.`,(np,n)=>`${n==='p'?"They're":"It's"} ${np}.`,false]];
function vsSpec(w){ const I=nounInfo(w), f=rnd(VS_FR); const n=I.plOnly?'p':I.sg?'s':Math.random()<0.4?'p':'s'; return {f:f[0],n,def:f[3]&&Math.random()<0.4}; }
function vsSentence(w,a,s){
  const I=nounInfo(w), F=VS_FR.find(x=>x[0]===s.f)||VS_FR[0], N=s.n==='p'?I.pl:w;
  const p=nounPhrase(w,a,s.n,s.def,nkind(w),false);
  const fr=F[1](p.txt,s.n), m=fr.match(new RegExp("(^|[\\s'])("+N.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+")(?=[\\s.]|$)"));
  const at=m?m.index+m[1].length:-1;
  const ne=enNoun(w), ae=enAdj(a,w), unc=EN_UNC.has(String(ne));
  const core=ae+' '+(s.n==='p'?enPl(ne):ne);
  const np=s.def||(isOrd(a))?'the '+core:(s.n==='p'||unc)?core:(/^[aeiou]/i.test(core)?'an ':'a ')+core;
  return {pre:at<0?fr:fr.slice(0,at), ans:N, post:at<0?'':fr.slice(at+N.length), en:F[2](np,s.n), a, form:p.form};
}
// ===== ✍ Verb practice (added 2026-12-12, Claude): same rules as the nouns, with 10 TENSES in place of the 10 adjectives =====
// Each verb is drilled in one sentence (one tense, one subject) until it is typed right on 2 different days; then the next tense.
// You type the whole verb group without the subject: « avons fini », « me souviendrai », « soient partis ».
// English and a natural complement for each verb: verbs_en.js (SLE_VV_EN). Conjugation: lookup.js. Progress: S.vv (same shape as S.vs; r.a = tense key).
const VV=window.SLE_VV_EN||{v:{},irr:{}};
const VV_T=[['pres','Présent',0],['pc','Passé composé',2],['imp','Imparfait',1],['fut','Futur simple',4],['cond','Conditionnel présent',6],
  ['subj','Subjonctif présent',8],['pqp','Plus-que-parfait',3],['fa','Futur antérieur',5],['cp','Conditionnel passé',7],['subjp','Subjonctif passé',9]];
const VV_TN=Object.fromEntries(VV_T.map(x=>[x[0],x[1]]));
// Sentence frames: [French start, English start]. Subjunctive frames end in « que ».
const VV_FR={pres:[["D'habitude, ",'Usually, '],['Chaque semaine, ','Every week, ']], imp:[['Autrefois, ','In the past, '],["À l'époque, ",'Back then, ']],
  pc:[['Hier, ','Yesterday, '],['La semaine dernière, ','Last week, ']], pqp:[['Quand le directeur est arrivé, ','When the director arrived, '],['Avant la réunion, ','Before the meeting, ']],
  fut:[['Demain, ','Tomorrow, '],['La semaine prochaine, ','Next week, ']], fa:[["D'ici vendredi, ",'By Friday, '],['Avant la fin du mois, ','Before the end of the month, ']],
  cond:[['Avec plus de temps, ','With more time, '],["Si c'était possible, ",'If it were possible, ']], cp:[['Sans ce retard, ','Without that delay, '],['Avec plus de temps, ','With more time, ']],
  subj:[['Il faut que ',''],['Le directeur veut que ','The director wants ']], subjp:[['Le directeur est content que ','The director is glad that '],['Il est possible que ',"It's possible that "]]};
// Subjects: [French, person index 0-5, feminine, English subject, English object]
const VV_SU=[['je',0,0,'I','me'],['tu',1,0,'you','you'],['il',2,0,'he','him'],['elle',2,1,'she','her'],['nous',3,0,'we','us'],['vous',4,0,'you','you'],['ils',5,0,'they','them'],['elles',5,1,'they','them']];
const vvInf=v=>String(v).toLowerCase().trim().replace(/’/g,"'");
function vvConj(v){ try{ const c=window.SLE_LOOKUP&&window.SLE_LOOKUP.conjugate(v); return c&&!c.impersonal?c:null; }catch(e){ return null; } }
// English: base form (first word is conjugated) and complement
function vvEn(v){ const o=S.vv.en[v], d=VV.v[v];
  if(o) return o; if(d) return d[0];
  const g=((DICT[v.replace(/^(se |s')/,'')]||{}).e||[]).filter(x=>/^v/.test(x[0])).flatMap(x=>x[2]||[]);
  for(const x of g) for(const part of String(x).replace(/\([^)]*\)/g,'').split(/[,;]/)){ const p=part.trim(); const m=p.match(/^to ([a-z]+(?: [a-z]+)?)$/i); if(m) return m[1].toLowerCase(); }
  return null; }
const vvObj=v=>{ const d=VV.v[v]; return {fr:d?d[1]:'', en:S.vv.aen[v]!=null?S.vv.aen[v]:d?d[2]:''}; };
const EN_DBL=/^(?:[^aeiou]*[aeiou][bdgmnprt])$/;    // one-syllable CVC words double (stop → stopped)
function enPast(h,pp){ if(h==='be') return null; const x=VV.irr[h]; if(x) return x[pp?1:0];
  if(/e$/.test(h)) return h+'d'; if(/[^aeiou]y$/.test(h)) return h.slice(0,-1)+'ied'; if(EN_DBL.test(h)&&!/[wxy]$/.test(h)) return h+h.slice(-1)+'ed'; return h+'ed'; }
function en3(h){ if(h==='have') return 'has'; if(/(s|x|z|ch|sh|o)$/.test(h)) return h+'es'; if(/[^aeiou]y$/.test(h)) return h.slice(0,-1)+'ies'; return h+'s'; }
function vvEnglish(v,t,su,f){ const base=vvEn(v)||v, o=vvObj(v).en, sp=base.split(' '), h=sp[0], rest=sp.slice(1).join(' ');
  const [, p, , es, eo]=su, third=p===2, be=h==='be';
  const pres=be?(p===0?'am':third?'is':'are'):third?en3(h):h, past=be?(p===0||third?'was':'were'):enPast(h), pp=be?'been':enPast(h,1), hv=third?'has':'have';
  const vp={pres:pres, imp:'used to '+h, pc:past, pqp:'had '+pp, fut:'will '+h, fa:'will have '+pp, cond:'would '+h, cp:'would have '+pp,
    subj:f===1?null:hv+' to '+h, subjp:hv+' '+pp}[t];
  const tail=[rest,o].filter(Boolean).join(' ');
  let s;
  if(t==='subj'&&f===1) s=`The director wants ${eo||es} to ${h}${tail?' '+tail:''}.`;
  else s=`${VV_FR[t][f][1]}${es} ${vp}${tail?' '+tail:''}.`;
  return s.charAt(0).toUpperCase()+s.slice(1); }
const vvOpt=v=>(VV.v[v]||[])[3]||{};
function vvSpec(v,t){ const O=vvOpt(v); const P=O.su?[2,6]:O.pl?[4,5,6,7]:[0,1,2,3,4,5,6,7]; return {t, p:rnd(P), f:Math.floor(Math.random()*2)}; }
// French: the conjugated form for that tense and subject, split into « subject » + the part you type
function vvSentence(v,t,s){
  const c=vvConj(v), T=VV_T.find(x=>x[0]===t)||VV_T[0], O=vvOpt(v); let su=VV_SU[s.p]||VV_SU[0];
  if(O.su){ const pl=su[1]===5; su=[pl?O.su[3]:O.su[0],pl?5:2,O.su[2]==='f'?1:0,pl?O.su[4]:O.su[1],'']; }
  const [fs,pi,fem]=su;
  let form=String(c.tenses[T[2]][1][pi]||'').replace(/^(que |qu')/,'');
  const subjRe=[/^(je |j')/,/^tu /,/^(il\/elle\/on |il |elle |on )/,/^nous /,/^vous /,/^(ils\/elles |ils |elles )/][pi];
  const m=form.match(subjRe); let subj=m?m[0]:fs+' '; form=form.slice(m?m[0].length:0);
  if(pi===2||pi===5) subj=fs+' ';
  const fix=(f,femi)=>f.replace(/(\S+)\(e\)s/,(x,w)=>femi?w+'es':(w.endsWith('s')?w:w+'s')).replace(/(\S+)\(e\)/,(x,w)=>femi?w+'e':w);
  if(O.na) form=form.replace(/\(e\)s?/g,'');
  const ans=fix(form,fem);
  const alts=[ans]; if(/\(e\)/.test(form)&&!(pi===2||pi===5)){ alts.push(fix(form,1)); if(pi===4){ const sg=form.replace(/\(e\)s/,'(e)'); alts.push(fix(sg,0),fix(sg,1)); } }
  const F=VV_FR[t][s.f]||VV_FR[t][0]; let pre=F[0];
  if(/que $/.test(pre)&&/^[aeiouéèêh]/i.test(subj)) pre=pre.replace(/que $/,"qu'");
  const o=vvObj(v).fr;
  return {pre:pre+subj, ans, alts:[...new Set(alts)], post:(o?' '+o:'')+'.', en:vvEnglish(v,t,su,s.f), a:t, tag:VV_TN[t]}; }
const vvOk=v=>{ const c=vvConj(v); return !!(c&&vvEn(v)); };
function vvQueue(){ const seen=new Set(Object.keys(S.vv.w)), out=[];
  for(const v of [...myVerbs()].reverse().map(vvInf)) if(!seen.has(v)&&!out.includes(v)&&vvOk(v)) out.push(v);   // your saved verbs first, oldest first
  for(const v of Object.keys(VV.v)) if(!seen.has(v)&&!out.includes(v)&&vvOk(v)) out.push(v);
  return out; }
// ===== 🎨 Adjective practice (added 2026-12-19, Claude): same levels as nouns and verbs, with 10 NOUNS as the contexts =====
// You type the adjective agreed with its noun (gender + number), the tutor's priorities 2 and 3. Each adjective is drilled with
// the nouns that use it most in real French (corpus lists in nouns_common.js), feminine and masculine nouns taken in turn.
// Progress: S.va (same shape as S.vs; r.a = the noun of the current sentence). English: enAdj / enNoun, shared with the nouns drill.
let VA_IX=null, VA_ALL=null;
function vaIndex(){ if(VA_IX) return VA_IX; const ix={};
  for(const w of allNouns()){ const I=nounInfo(w); if(!I||(I.g!=='m'&&I.g!=='f')||I.plOnly||!enNoun(w)) continue; adjsFor(w).forEach((a,i)=>(ix[a]=ix[a]||[]).push([w,i])); }
  for(const a in ix) ix[a]=ix[a].sort((x,y)=>x[1]-y[1]).map(x=>x[0]);   // nouns where this adjective ranks highest first
  return VA_IX=ix; }
// The nouns an adjective is drilled with: feminine and masculine in turn, most common first
function vaNouns(a){ const L=vaIndex()[a]||[], F=L.filter(w=>nounInfo(w).g==='f'), M=L.filter(w=>nounInfo(w).g==='m'), out=[];
  for(let i=0;i<Math.max(F.length,M.length);i++){ if(F[i]) out.push(F[i]); if(M[i]) out.push(M[i]); } return out; }
const vaOk=a=>{ if(VS_NOADJ.has(a)||isOrd(a)||!enAdj(a)||new Set(adjForms(a).slice(0,4)).size<2) return false; const L=vaIndex()[a]||[]; const f=L.filter(w=>nounInfo(w).g==='f').length;
  return L.length>=VS_ADJ&&f>=3&&L.length-f>=3; };
// Adjectives saved in ★ All words (any form: « nouvelle » → nouveau)
function myAdjs(){ const out=[];
  for(const e of S.words){ if(wordPos(e)!=='other') continue; const w=String(e.w||'').toLowerCase().replace(/’/g,"'").replace(/\s*\([^)]*\)/g,'').split(' / ')[0].trim(); if(!w||/\s/.test(w)) continue;
    const C=[w,w.replace(/s$/,''),w.replace(/e$/,''),w.replace(/es$/,''),w.replace(/ve?s?$/,'f'),w.replace(/se?s?$/,'x'),w.replace(/elle?s?$/,'eau'),w.replace(/aux$/,'al'),w.replace(/([nl])\1es?$/,'$1')];
    const a=C.find(c=>c&&(((DICT[c]||{}).e||[]).some(x=>x[0]==='adj.')||NA.forms[c])&&adjForms(c).includes(w)); if(a&&!out.includes(a)) out.push(a); }
  return out; }
function vaQueue(){ const seen=new Set(Object.keys(S.va.w)), out=[];
  for(const a of [...myAdjs()].reverse()) if(!seen.has(a)&&!out.includes(a)&&vaOk(a)) out.push(a);   // your saved adjectives first, oldest first
  if(!VA_ALL){ const ix=vaIndex(); VA_ALL=Object.keys(ix).filter(vaOk).sort((x,y)=>ix[y].length-ix[x].length); }
  for(const a of VA_ALL) if(!seen.has(a)&&!out.includes(a)) out.push(a);
  return out; }
function vaSpec(a,w){ const I=nounInfo(w), f=rnd(VS_FR); return {f:f[0], n:I.sg?'s':Math.random()<0.5?'p':'s', def:f[3]&&Math.random()<0.4}; }
function vaSentence(a,w,s){
  const I=nounInfo(w), F=VS_FR.find(x=>x[0]===s.f)||VS_FR[0], p=nounPhrase(w,a,s.n,s.def,nkind(w),false), fr=F[1](p.txt,s.n);
  const m=p.txt.match(new RegExp("(^|[\\s'])("+p.form.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+")(?=[\\s.]|$)")), at=fr.indexOf(p.txt)+(m?m.index+m[1].length:0);
  const hid=/^(l'|les|des|de|d')$/.test(p.art);     // the article doesn't show the gender: say it
  return {pre:fr.slice(0,at), ans:p.form, post:fr.slice(at+p.form.length), en:vsSentence(w,a,s).en, a:w, form:p.form,
    tag:hid?`« ${w} » is ${I.g==='f'?'feminine':'masculine'}`:''}; }
const vaForms=a=>{ const F=adjForms(a); return [['m.',F[0]],['f.',F[1]],['m. pl.',F[2]],['f. pl.',F[3]]].map(([k,f])=>`${k} ${markAgr(f,F[0])}`).join(' · ')+(F[4]&&F[4]!==F[0]?` · before a vowel: ${markAgr(F[4],F[0])}`:''); };
// The drills, as seen by the shared scheduling / screens
const VS_MODES={
  n:{L:{w:'noun',ws:'nouns',c:'adjective',cs:'adjectives'}, ctxs:w=>vsAdjs(w), spec:w=>vsSpec(w), sent:(w,a,s)=>vsSentence(w,a,s), queue:()=>vsQueueNouns(), cname:a=>a,
     gloss:w=>enNoun(w)||'', head:w=>defArt(w,nounInfo(w).g)+w,
     info:(w,s)=>`${esc(defArt(w,nounInfo(w).g)+w)} = ${esc(enNoun(w)||'')} · « ${esc(s.a)} » = ${esc(enAdj(s.a,w)||'')}`,
     ctxChip:(w,a)=>nounPhrase(w,a,'s',false,nkind(w)).txt, ctxTitle:(w,a)=>enAdj(a)||'', openLabel:'🏷 Its adjectives', open:w=>openNounsTab('nouns',w),
     fix:(w,s)=>{ const ne=prompt(`English for « ${w} » (the noun, singular):`,enNoun(w)||''); if(ne!=null&&ne.trim()) S.vs.en[w]=ne.trim();
       const ae=prompt(`English for the adjective « ${s.a} »:`,enAdj(s.a)||''); if(ae!=null&&ae.trim()) S.vs.aen[s.a]=ae.trim(); },
     help:`Type the missing noun. The adjective next to it and the English underneath tell you which word it is.`,
     order:`Your own nouns from ★ All words come first, then the most frequent nouns from 🏷 Nouns.`},
  v:{L:{w:'verb',ws:'verbs',c:'tense',cs:'tenses'}, ctxs:w=>VV_T.map(x=>x[0]), spec:(w,t)=>vvSpec(w,t), sent:(w,a,s)=>vvSentence(w,a,s), queue:()=>vvQueue(), cname:a=>VV_TN[a]||a,
     gloss:w=>{const e=vvEn(w); return e?'to '+e:'';}, head:w=>w,
     info:(w,s)=>`« ${esc(w)} » = to ${esc(vvEn(w)||'?')} · ${esc(VV_TN[s.a])}`,
     ctxChip:(w,a)=>VV_TN[a], ctxTitle:()=>'', openLabel:'📚 Its conjugation', open:w=>openVerb(w),
     fix:(w)=>{ const ne=prompt(`English for « ${w} » (the verb without "to"; its first word is the one conjugated, e.g. "take part"):`,vvEn(w)||''); if(ne!=null&&ne.trim()) S.vv.en[w]=ne.trim().replace(/^to /i,'');
       const oe=prompt(`English for the words after the verb (« ${vvObj(w).fr||'—'} »), or leave empty:`,vvObj(w).en); if(oe!=null) S.vv.aen[w]=oe.trim(); },
     help:`Type the missing verb, everything except the subject: « avons fini », « me souviendrai », « soient partis ». The English underneath gives the verb and the tense, and the tense name is shown too.`,
     order:`Your own verbs from ★ All words come first, then about 360 common verbs (the key verbs from the study guide first).`},
  a:{L:{w:'adjective',ws:'adjectives',c:'noun',cs:'nouns'}, ctxs:a=>vaNouns(a), spec:(a,w)=>vaSpec(a,w), sent:(a,w,s)=>vaSentence(a,w,s), queue:()=>vaQueue(), cname:w=>defArt(w,nounInfo(w).g)+w,
     gloss:a=>enAdj(a)||'', head:a=>a,
     info:(a,s)=>{ const g=nounInfo(s.a).g; return `« ${esc(a)} » = ${esc(enAdj(a,s.a)||'')} · ${esc(defArt(s.a,g)+s.a)} = ${esc(enNoun(s.a)||'')} (${g==='f'?'feminine':'masculine'})<div>${vaForms(a)}</div>`; },
     ctxChip:(a,w)=>nounPhrase(w,a,'s',false,nkind(w)).txt, ctxTitle:(a,w)=>enNoun(w)||'', openLabel:'🏷 The noun and its adjectives', open:a=>{ const r=S.va.w[a]; openNounsTab('nouns',r?r.a:undefined); },
     fix:(a,s)=>{ const ae=prompt(`English for the adjective « ${a} »:`,enAdj(a)||''); if(ae!=null&&ae.trim()) S.vs.aen[a]=ae.trim();
       const ne=prompt(`English for « ${s.a} » (the noun, singular):`,enNoun(s.a)||''); if(ne!=null&&ne.trim()) S.vs.en[s.a]=ne.trim(); },
     help:`Type the missing adjective, agreed with its noun: masculine or feminine, singular or plural (« importante », « nouvel », « nouvelles »). The English underneath tells you which adjective. When the article hides the noun's gender (l', les, des), it's shown under the sentence.`,
     order:`Your own adjectives from ★ All words come first, then the adjectives used with the most nouns.`}};
const VSM=()=>VS_MODES[vsMode];
// --- Scheduling ---
function vsIntro(w){ const A=VSM().ctxs(w); const r=ST().w[w]={a:A[0],s:VSM().spec(w,A[0]),c:0,d:null,done:[],h:[],intro:Date.now(),next:vsDay(),t:Date.now()}; const k=vsDay(); ST().days[k]=(ST().days[k]||0)+1; return r; }
const vsAnsweredToday=r=>r.h.length&&vsDay(r.h[r.h.length-1].t)===vsDay();
const vsDue=r=>!r.skip&&r.next<=vsDay()&&!vsAnsweredToday(r);
function vsQueueNew(){ return VSM().queue(); }
function vsQueueNouns(){ const seen=new Set(Object.keys(S.vs.w)); const out=[];
  for(const w of [...myNouns()].reverse()) if(!seen.has(w)&&vsOk(w)) out.push(w);   // your saved nouns first, oldest first
  const mine=new Set(out);
  for(const w of Object.keys(NA.nouns)) if(!seen.has(w)&&!mine.has(w)&&vsOk(w)) out.push(w);
  return out; }
function vsCounts(){ const today=vsDay(), S_=ST(); const R=Object.entries(S_.w).filter(([,r])=>!r.skip);
  const by=[null,[],[],[],[]], dueL=[0,0,0,0,0];
  for(const e of R){ const L=vsLevel(e[1]); by[L].push(e); if(vsDue(e[1])) dueL[L]++; }
  const due=dueL.reduce((a,b)=>a+b,0), load=dueL[1]+dueL[2];
  const newToday=S_.days[today]||0, room=load>S_.cap?0:Math.max(0,S_.per-newToday);
  return {due,dueL,by,known:by[4],l1:by[1],l2:by[2],l3:by[3],intro:by[1],learning:[...by[2],...by[3]],newToday,room,load}; }
function vsAnswer(w,ok,fix){ const r=ST().w[w], today=vsDay(), first=!vsAnsweredToday(r), M=VSM(), L=M.L, now=Date.now();
  r.h.push({t:now,ok:ok?1:0,a:r.a,fix:fix?1:undefined}); if(r.h.length>40) r.h=r.h.slice(-40); r.t=now; r.dt=r.dt||[]; r.lt=r.lt||{};
  let msg='';
  const complete=()=>{ r.done.push(r.a); r.dt.push(now); r.c=0; const nx=M.ctxs(w).find(a=>!r.done.includes(a)); if(nx){ r.a=nx; r.s=M.spec(w,nx); } };
  if(first){ const lv=vsLevel(r);
    if(r.known){ if(ok){ r.kr=Math.min((r.kr||0)+1,VS_KIV.length-1); r.next=today+VS_KIV[r.kr]; } else { r.kr=0; r.next=today+1; }
      if(ok){ const A=M.ctxs(w).filter(a=>a!==r.a); r.a=A.find(a=>!r.done.includes(a))||rnd(A)||r.a; r.s=M.spec(w,r.a); } }
    else if(ok){ r.d=today;
      if(lv===1){ r.c++; r.next=today+1;
        if(r.c>=VS_NEED){ complete(); r.lv=2; r.s2=0; r.lt[2]=now; msg=`⬆ « ${w} » moves up to Level 2: right on ${VS_NEED} days in a row. Tomorrow it gets a new sentence.`; }
        else msg=`${r.c}/${VS_NEED} days in a row with this sentence. Same sentence again tomorrow.`; }
      else if(lv===2){ complete(); r.s2=(r.s2||0)+1;
        if(r.s2>=VS_L2){ r.lv=3; r.lt[3]=now; r.next=today+VS_IV[r.done.length]; msg=`⬆ « ${w} » moves up to Level 3: right on ${VS_L2} days in a row, with ${VS_L2} different sentences.`; }
        else { r.next=today+1; msg=`${r.s2}/${VS_L2} days in a row at Level 2. A new sentence tomorrow.`; } }
      else { r.c++;
        if(r.c>=VS_NEED){ complete(); msg=`New ${L.c} next time: « ${M.cname(r.done[r.done.length-1])} » is done (${r.done.length}/${VS_ADJ}).`;
          if(r.done.length>=VS_ADJ){ r.known=now; r.kr=0; r.next=today+VS_KIV[0]; msg=`🎉 « ${w} » is now KNOWN: right with ${VS_ADJ} ${L.cs}.`; }
          else r.next=today+VS_IV[r.done.length]; }
        else { r.next=today+VS_IV[r.done.length]; msg=`${r.c}/${VS_NEED} days with this sentence. See it again on another day.`; } } }
    else { r.c=0; r.next=today+1;
      if(lv===2){ r.s2=0; msg=`Level 2 streak starts again (0/${VS_L2}). Same sentence tomorrow.`; }
      else msg=lv===1?`The ${VS_NEED} days start again for this sentence. It comes back in a few cards, then tomorrow.`:`The ${VS_NEED} days start again for this sentence. It comes back in a few cards, then tomorrow.`; } }
  vsSave(); return {first,msg}; }
// --- Session ---
let vsq=null, vsSel=null;
// lv: 1 = Level 1 (+ new words), 2 = Level 2, 3 = Level 3 (+ known words due for review)
function vsStart(lv){ lv=lv||1; const c=vsCounts(), W=ST().w; const due=shuffle(Object.keys(W).filter(w=>vsDue(W[w])&&(lv===3?vsLevel(W[w])>=3:vsLevel(W[w])===lv)))
    .sort((a,b)=>{const ra=W[a],rb=W[b]; const la=ra.h.length&&!ra.h[ra.h.length-1].ok, lb=rb.h.length&&!rb.h[rb.h.length-1].ok; return (lb-la)||(!!ra.known-!!rb.known);});
  const nw=lv===1?vsQueueNew().slice(0,c.room):[]; const items=[]; let i=0,j=0;
  while(items.length<VS_ROUND&&(i<due.length||j<nw.length)){ if(j<nw.length&&(items.length%3===2||i>=due.length)) items.push({w:nw[j++],isNew:1}); else if(i<due.length) items.push({w:due[i++]}); }
  if(!items.length) return false;
  vsq={m:vsMode,lv,items,pos:0,right:0,res:null,typed:'',fix:false,again:{}}; return true; }
// Open Vocabulary / Spelling, optionally straight into a level's round (used by the Dashboard)
function openVS(m,lv){ vsMode=m||'n'; vsq=null; vsSel=null; wbTab='practice'; if(lv) vsStart(lv); go('words'); }
function vsView(){
  if(vsq){ vsMode=vsq.m; return vsDrill(); }
  const M=VSM(), L=M.L, SS=ST(), c=vsCounts(), total=c.known.length+c.l1.length+c.l2.length+c.l3.length, left=vsQueueNew().length;
  const dueN=m=>vsWith(m,()=>vsCounts().due);
  const modes=`<div class="row" style="margin-bottom:10px">${[['n','🏷 Nouns'],['v','📚 Verbs'],['a','🎨 Adjectives']].map(([m,l])=>{const n=dueN(m); return `<button class="btn ${vsMode===m?'':'secondary'}" data-vsm="${m}">${l}${n?` (${n} due)`:''}</button>`;}).join('')}</div>`;
  const prog=r=>{const lv=vsLevel(r); return lv===4?'✓':lv===1?r.c+'/'+VS_NEED:lv===2?(r.s2||0)+'/'+VS_L2:r.done.length+'/'+VS_ADJ;};
  const chip=([w,r])=>`<button class="chip vschip${vsSel===w?' on':''}${vsDue(r)?' vsdue':''}" data-vsw="${esc(w)}" title="${esc(M.gloss(w))}${vsDue(r)?' · due today':''}">${esc(w)} <span class="muted small">${prog(r)}</span></button>`;
  const grp=(t,Lst,note)=>`<div class="card"><h3 style="margin:0 0 4px">${t} <span class="muted small">(${Lst.length})</span></h3><p class="small muted" style="margin:0 0 6px">${note}</p>${Lst.length?Lst.sort((a,b)=>vsDue(b[1])-vsDue(a[1])||b[1].done.length-a[1].done.length||a[0].localeCompare(b[0],'fr')).map(chip).join(' '):'<span class="muted small">None yet.</span>'}</div>`;
  let det='';
  if(vsSel&&SS.w[vsSel]){ const w=vsSel, r=SS.w[w], A=M.ctxs(w), lv=vsLevel(r), V=VS_LV[lv];
    const st=lv===4?'✓ Known.':lv===1?`${V.i} ${V.n} (${V.t}): ${r.c}/${VS_NEED} days in a row with its first sentence.`:lv===2?`${V.i} ${V.n}: ${r.s2||0}/${VS_L2} days in a row (a new sentence each day).`:`${V.i} ${V.n}: ${r.done.length}/${VS_ADJ} ${L.cs} done. Current sentence: ${r.c}/${VS_NEED} days.`;
    det=`<div class="card focus"><div class="row"><h3 style="margin:0;margin-right:auto">${esc(M.head(w))} <span class="muted small">${esc(M.gloss(w))}</span></h3><button class="chip" data-vsx="1">close</button></div>
      <p class="small">${st} Next: ${r.next<=vsDay()?'today':r.next===vsDay()+1?'tomorrow':'in '+(r.next-vsDay())+' days'}.</p>
      <div class="row">${A.slice(0,Math.max(VS_ADJ,r.done.length+1)).map(a=>`<span class="chip" style="${r.done.includes(a)?'background:var(--okbg);color:var(--ok)':a===r.a&&!r.known?'border-color:var(--accent);font-weight:700':'opacity:.6'}" title="${esc(M.ctxTitle(w,a))}">${r.done.includes(a)?'✓ ':a===r.a&&!r.known?'▶ ':''}${esc(M.ctxChip(w,a))}</span>`).join(' ')}</div>
      <div class="row" style="margin-top:8px"><button class="btn secondary small" data-vsopen="${esc(w)}">${M.openLabel}</button><button class="btn secondary small" data-vsskip="${esc(w)}">${r.skip?'↩ Put it back in practice':'✕ Stop practising this word'}</button></div></div>`; }
  const nNew=Math.min(c.room,left);
  const lvCard=(lv,rule)=>{ const V=VS_LV[lv], d=c.dueL[lv]+(lv===3?c.dueL[4]:0), extra=lv===1?nNew:0, n=c.by[lv].length+(lv===3?c.known.length:0);
    return `<div class="vslv"><div class="row" style="align-items:baseline"><b>${V.i} ${V.n}</b><span class="small muted">${V.t} · ${n} ${n===1?L.w:L.ws}</span></div>
      <div class="small muted" style="margin:3px 0 8px">${rule}</div>
      <button class="btn${d+extra?'':' secondary'}" data-vslv="${lv}" ${d+extra?'':'disabled'}>${d+extra?`▶ Play: ${d} due${extra?` + ${extra} new`:''}`:'Nothing due ✓'}</button></div>`; };
  $app.innerHTML=wbTabs()+modes+`<div class="card"><h2 style="margin:0 0 6px">✍ Vocabulary / Spelling: ${L.ws}</h2>
    <p class="small">${M.help} Letters stay <b class="okc">green</b> while you're right and turn <b style="color:var(--bad)">red</b> at a mistake. Only the first try of the day counts. Stuck? <b>? Hint</b> and <b>Show me</b> pop the answer up so you type it yourself (counts as a miss). ${M.order}</p>
    <div class="vslvs">
     ${lvCard(1,`Same sentence until it's right on <b>${VS_NEED} days in a row</b> → Level 2. New ${L.ws} come in here.`)}
     ${lvCard(2,`Right on <b>${VS_L2} days in a row</b>, with a <b>new sentence each day</b> → Level 3. A miss restarts the streak.`)}
     ${lvCard(3,`A new ${L.c} every ${VS_NEED} right days, with growing gaps, until ${VS_ADJ} ${L.cs} → known. Known ${L.ws} due for review come here too. <b>Any wrong letter counts as a miss</b>, even if you fix it.`)}
    </div>
    <div class="row small" style="margin-top:10px"><label>New ${L.ws} per day <input type="number" id="vsper" min="0" max="40" value="${SS.per}" style="width:58px"></label>
      <label>Pause new ${L.ws} when Levels 1 + 2 have more than <input type="number" id="vscap" min="10" max="500" value="${SS.cap}" style="width:64px"> due</label>
      <span class="muted">Today: ${c.newToday} new · ${left} ${L.ws} not started</span></div>
    ${c.load>SS.cap?`<p class="small" style="color:var(--warn)">New ${L.ws} are paused today: Levels 1 and 2 have ${c.load} due (limit ${SS.cap}).</p>`:''}</div>
  ${det}
  ${grp(`🌱 Level 1 · Being introduced`,c.l1,`Still on their first sentence. The number is days in a row out of ${VS_NEED}.`)}
  ${grp(`📈 Level 2`,c.l2,`A new sentence each day. The number is days in a row out of ${VS_L2}.`)}
  ${grp(`🌳 Level 3`,c.l3,`The number is ${L.cs} done out of ${VS_ADJ}.`)}
  ${grp(`✓ Known`,c.known,`Right with ${VS_ADJ} different ${L.cs}. They come back after 7, 21, then 60 days (in the Level 3 round).`)}
  ${total===0?`<div class="card muted small">No ${L.ws} started yet. Press <b>Play</b> on Level 1 to meet your first ${SS.per}.</div>`:''}`;
  bindWbTabs();
  $app.querySelectorAll('[data-vslv]').forEach(b=>b.onclick=()=>{ if(vsStart(+b.dataset.vslv)) vsView(); });
  const num=(id,k,lo,hi)=>{const el=document.getElementById(id); el.onchange=()=>{SS[k]=Math.max(lo,Math.min(hi,parseInt(el.value)||SS[k])); vsSave(); vsView();};};
  $app.querySelectorAll('[data-vsm]').forEach(b=>b.onclick=()=>{ vsMode=b.dataset.vsm; vsSel=null; vsView(); });
  num('vsper','per',0,40); num('vscap','cap',10,500);
  $app.querySelectorAll('[data-vsw]').forEach(b=>b.onclick=()=>{vsSel=b.dataset.vsw; vsView();});
  $app.querySelectorAll('[data-vsx]').forEach(b=>b.onclick=()=>{vsSel=null; vsView();});
  $app.querySelectorAll('[data-vsopen]').forEach(b=>b.onclick=()=>M.open(b.dataset.vsopen));
  $app.querySelectorAll('[data-vsskip]').forEach(b=>b.onclick=()=>{const r=SS.w[b.dataset.vsskip]; if(r.skip) delete r.skip; else r.skip=1; r.t=Date.now(); vsSave(); vsView();});
}
const VS_SLIP='✗ Wrong letter: at Level 3 this card now counts as a miss. Finish typing it correctly.';
const vsNorm=s=>String(s).toLowerCase().replace(/[’`]/g,"'");
function vsDrill(){
  const q=vsq; vsMode=q.m; const M=VSM(), L=M.L, SS=ST();
  if(q.pos>=q.items.length){ const c=vsCounts(), V=VS_LV[q.lv||1], more=c.dueL[q.lv||1]+(q.lv===3?c.dueL[4]:0)+(q.lv===1&&vsQueueNew().length?c.room:0);
    $app.innerHTML=wbTabs()+`<div class="card"><h2>${V.i} ${V.n} round done: ${q.right}/${q.firsts||0} right first time</h2><p class="small">${more?`${more} more ${V.n} card${more===1?'':'s'} for today.`:`Nothing more due at ${V.n} today.`}</p>
      <div class="row">${more?'<button class="btn" id="vsmore">Keep going</button>':''}<button class="btn secondary" id="vsback">Back to the levels</button></div></div>`;
    bindWbTabs(); const m=document.getElementById('vsmore'); if(m) m.onclick=()=>{ const lv=q.lv; vsq=null; vsStart(lv); vsView(); };
    document.getElementById('vsback').onclick=()=>{vsq=null; vsView();}; return; }
  const it=q.items[q.pos], w=it.w; let r=SS.w[w]; if(!r){ r=vsIntro(w); vsSave(); }
  if(!it.sent){ it.a=r.a; it.spec={...r.s}; it.sent=M.sent(w,it.a,it.spec); }
  const s=it.sent, lv=vsLevel(r), V=VS_LV[lv], need=lv===2?VS_L2:VS_NEED, have=lv===2?(r.s2||0):r.c, circ=r.known?'':Array.from({length:need},(_,i)=>`<span class="vscirc${i<have?' on':''}">✓</span>`).join('');
  const boxes=q.items.map((x,i)=>`<span class="vsbox${i<q.pos?' on':''}${i===q.pos?' cur':''}"></span>`).join('');
  const field=q.res?`<b class="${q.res.ok?'vs-ok':'vs-bad'}">${esc(s.ans)}</b>`:`<input type="text" id="vsin" class="vsin" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:${Math.max(4,...(s.alts||[s.ans]).map(x=>x.length))+1.5}ch" value="${esc(q.typed)}">`;
  const pop=!q.res&&q.peek?`<span class="vspop" id="vspop" title="Click to hide">${q.peek==='all'?esc(q.peekAns||s.ans):`${esc((q.peekAns||s.ans).slice(0,q.peek))}<span class="muted">…</span>`}<small>${q.peek==='all'?'now type it yourself':'next letter'} · Esc hides</small></span>`:'';
  const fieldW=q.res?field:`<span class="vswrap">${field}${pop}</span>`;
  $app.innerHTML=wbTabs()+`<div class="card vscard"><div class="row"><button class="chip" id="vsend" title="End the round">✕</button><div class="vsboxes">${boxes}</div></div>
    <div class="vstop">${it.isNew&&!r.h.length?'<span class="chip on">🌱 New word</span> ':''}${r.known?'<span class="chip">✓ Known: review</span>':`<span class="small muted">${V.i} ${V.n}${lv===3?` · ${L.c} ${r.done.length+1} of ${VS_ADJ} · days with this sentence`:' · days in a row'}</span> ${circ}`}</div>
    <div class="vssent">${esc(s.pre)}${fieldW}${esc(s.post)}</div>
    ${lv>=3&&!q.res?`<div id="vsslip" class="small${q.fix?'':' muted'}" style="text-align:center${q.fix?';color:var(--bad);font-weight:700':''}">${q.fix?VS_SLIP:'Level 3: one wrong letter counts as a miss.'}</div>`:''}
    <div class="vsen">${esc(s.en)}${s.tag?`<div><span class="chip vstag">${esc(s.tag)}</span></div>`:''}</div>
    ${q.res?`<div class="card ${q.res.ok?'okc':'badc'}" style="margin-top:12px"><b>${q.res.ok?'✓ Right':q.res.looked?'✎ Typed it after looking: « '+esc(s.ans)+' » (counts as a miss)':q.res.slip?'✗ Spelling slip: « '+esc(s.ans)+' » was right in the end, but at Level 3 a wrong letter counts as a miss':'✗ The word is « '+esc(s.ans)+' »'}</b>${q.res.ok&&q.fix?' <span class="small muted">(after fixing a typo)</span>':''}
       ${q.res.typed&&!q.res.ok&&!q.res.looked?`<div class="small">You typed « ${esc(q.res.typed)} ».</div>`:''}
       <div class="small" style="margin-top:4px">${M.info(w,s)}${q.res.first?'':' · <span class="muted">extra practice (only the first try of the day counts)</span>'}</div>
       ${q.res.msg?`<div class="small" style="margin-top:4px"><b>${esc(q.res.msg)}</b></div>`:''}
       <div class="row" style="margin-top:8px"><button class="btn" id="vsnext">Next (Enter)</button><button class="btn secondary small" id="vsfix" title="Change the English shown for this noun or adjective">✎ Fix the English</button><button class="btn secondary small" id="vsopen">${M.openLabel}</button></div></div>`
     :`<div class="row vsacc">${'é è ê à â ç î ï ô û ù ë œ'.split(' ').map(ch=>`<button class="chip" data-ch="${ch}" tabindex="-1">${ch}</button>`).join('')}</div>
       <div class="row" style="margin-top:10px"><button class="btn secondary" id="vshint" title="Show the next letter (counts as a miss)">? Hint</button><span style="margin-left:auto"></span><button class="btn" id="vsshow">Show me</button></div>`}
    ${vsMode!=='v'?genderRulesPanel(q.res&&vsMode==='n'?w:null):''}
    <p class="small muted" style="margin-top:10px">${q.pos+1} / ${q.items.length} · ${q.right} right first time</p></div>`;
  bindWbTabs();
  const gr=document.getElementById('grules'); if(gr) gr.ontoggle=()=>{ localStorage.setItem('sleGRules',gr.open?'1':'0'); const i=document.getElementById('vsin'); if(i) i.focus(); };
  document.getElementById('vsend').onclick=()=>{ vsq=null; vsView(); };
  // Level 3 and known words (2026-12-19, Nick's rule): any wrong letter typed on the way counts as a miss, even if fixed
  const finish=(ok,typed)=>{ const looked=ok&&q.hinted, slip=ok&&!q.hinted&&q.fix&&lv>=3; ok=ok&&!q.hinted&&!slip; const a=vsAnswer(w,ok,q.fix); q.res={ok,looked,slip,first:a.first,msg:a.msg,typed}; if(a.first){ q.firsts=(q.firsts||0)+1; if(ok) q.right++; }
    if(!ok){ const n=q.again[w]=(q.again[w]||0)+1; if(n<=2) q.items.splice(Math.min(q.items.length,q.pos+4),0,{w}); }
    vsDrill(); };
  if(q.res){ const nb=document.getElementById('vsnext'); nb.focus(); nb.onclick=()=>{ q.pos++; q.res=null; q.typed=''; q.fix=false; q.hinted=false; q.peek=0; q.peekAns=null; vsDrill(); const i=document.getElementById('vsin'); if(i) i.focus(); };
    document.getElementById('vsopen').onclick=()=>{ vsq=null; M.open(w); };
    document.getElementById('vsfix').onclick=()=>{ M.fix(w,s); vsSave(); it.sent=M.sent(w,it.a,it.spec); vsDrill(); };
    return; }
  const inp=document.getElementById('vsin'), alts=(s.alts||[s.ans]).map(vsNorm);
  const best=v=>{ let b=alts[0],bk=-1; for(const a of alts){ let k=0; while(k<v.length&&v[k]===a[k]) k++; if(k>bk){bk=k;b=a;} } return b; };
  const paint=()=>{ const v=vsNorm(inp.value); q.typed=inp.value; const ans=best(v); const good=ans.startsWith(v); inp.classList.toggle('bad',!good); inp.classList.toggle('good',good&&v.length>0); if(!good){ q.fix=true; const sl=document.getElementById('vsslip'); if(sl&&!sl.dataset.on){ sl.dataset.on=1; sl.className='small'; sl.style.color='var(--bad)'; sl.style.fontWeight='700'; sl.textContent=VS_SLIP; } }
    if(v===ans) finish(true,inp.value); };
  inp.oninput=paint; inp.focus(); inp.setSelectionRange(inp.value.length,inp.value.length); if(inp.value) paint();
  inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); e.stopPropagation(); const v=vsNorm(inp.value).trim(); if(!v) return; if(alts.includes(v)) finish(true,inp.value); else peek('all'); }
    if(e.key==='Escape'&&q.peek){ e.preventDefault(); q.peek=0; vsDrill(); } };
  $app.querySelectorAll('[data-ch]').forEach(b=>b.onmousedown=e=>{ e.preventDefault(); const p=inp.selectionStart; inp.value=inp.value.slice(0,p)+b.dataset.ch+inp.value.slice(inp.selectionEnd); inp.setSelectionRange(p+1,p+1); paint(); });
  // Hint / Show me pop the answer up above the blank; the field is not filled, you type it yourself
  function peek(n){ const v=vsNorm(inp.value), ans=best(v), raw=(s.alts||[s.ans])[alts.indexOf(ans)]||s.ans; let k=0; while(k<v.length&&v[k]===ans[k]) k++;
    q.hinted=true; q.fix=true; q.typed=n==='all'?'':raw.slice(0,k); q.peekAns=raw;
    q.peek=n==='all'||k+1>=raw.length?'all':Math.max(typeof q.peek==='number'?q.peek+1:0,k+1); vsDrill(); }
  document.getElementById('vshint').onclick=()=>peek('next');
  document.getElementById('vsshow').onclick=()=>peek('all');
  const pp=document.getElementById('vspop'); if(pp) pp.onclick=()=>{ q.peek=0; vsDrill(); };
}
document.addEventListener('keydown',e=>{ if(view!=='words'||wbTab!=='practice'||!vsq||!vsq.res) return; if(e.key==='Enter'&&e.target.id!=='vsnext'){ const b=document.getElementById('vsnext'); if(b){ e.preventDefault(); b.click(); } } });
function vsDueCount(){ return vsWith('n',()=>vsCounts().due)+vsWith('v',()=>vsCounts().due)+vsWith('a',()=>vsCounts().due); }
window.SLE_VS_TEST={vsOk,vsAdjs,vsSentence,vsSpec,vsQueueNew,vsCounts,vsAnswer,myNouns,enNoun,enAdj,vsStart,vsDay,vsLevel,vsMigrate,openVS,NA,S:()=>S,open:()=>{wbTab='practice'; go('words');},vvSentence,vvEnglish,vvQueue,vvConj,vvEn,mode:m=>{vsMode=m;},VV_T,vsDrill,vsView,vsq:()=>vsq}; // for headless tests
window.SLE_RULE_T={rulesFor,rmFeedback,BANK,askPrompt};
window.SLE_VA_T={vaNouns,vaSpec,vaSentence,vaOk,vaQueue,myAdjs,tmDays,tmToggle,tmAuto,goalInfo,planMin,PLAN}; // for headless tests

// ===== ▶ Today's session: sized to the day's planned self-study time (2026-12-19; was a fixed 20–30 min) =====
// Target = planMin(today) minus a planned tutor session (that's its own checkbox here). The steps are sized once a day
// (S.sess.plan) from these estimates; when they're done before the target, « Keep going » adds questions for the rest.
// The tutor's three priorities are all steps: ⚥ gender, ✍ spelling (Vocabulary), 🔍 find the noun (the Daily focus card was folded in here).
const SESS_STEPS=[['mis','❌','Mistakes due'],['weak','🎯','Weak spot'],['gender','⚥','Gender drill'],['vocab','✍','Vocabulary / Spelling'],['find','🔍','Find the noun'],['rules','🧠','Rules quiz'],['mix','🔀','Mixed practice']];
const SESS_MIN={mis:1.5,weak:1.5,vocab:0.4,mix:1.7,gender:0.3,find:0.6};   // estimated minutes per question / card
function sessState(){ const d=dayKey(Date.now()); if(!S.sess||S.sess.day!==d) S.sess={day:d,done:{}}; return S.sess; }
function sessWeak(){ // weakest Written topic with enough answers; object pronouns until there's data
  let best=null; for(const t of Object.keys(TOPICS)){ if(TOPICS[t].test==='reading'||t==='error-id') continue; const a=topicAcc(t); if(!a||a.n<8) continue; if(!best||a.p<best.p) best={t,p:a.p}; }
  return best&&best.p<0.85?best.t:'pronouns'; }
const sessTarget=()=>{ const k=tmKey(Date.now()); return Math.max(0,planMin(k)-(planTutor(k)?120:0)); };
const sessTime=()=>{ const k=tmKey(Date.now()); return Math.max(0,(tmDays()[k]||0)-((S.tm.tutor[k]||{}).on?TUTOR_MS:0)); };   // self-study logged today
function sessPlan(){ const st=sessState(), T=sessTarget();
  if(st.plan&&st.plan.gender&&(st.plan.T===T||Object.keys(st.done).length)) return st.plan;
  const due=BANK.filter(q=>isDue(q.id)).length, vd=vsDueCount(), base=T||30;   // a day off still gets a light 30-min option
  const p={T, mis:Math.min(due,10), weak:base>=30?8:5, vocab:vd, rules:base>=45?5:0, gender:15, find:base>=30?10:6};
  const used=p.mis*SESS_MIN.mis+p.weak*SESS_MIN.weak+Math.min(15,Math.ceil(vd*SESS_MIN.vocab))+p.rules+p.gender*SESS_MIN.gender+p.find*SESS_MIN.find;
  p.mix=Math.max(6,2*Math.round(Math.max(0,base-used)/SESS_MIN.mix/2));
  return st.plan=p; }
function sessInfo(){ const st=sessState(), p=sessPlan(), vd=vsDueCount(), wk=sessWeak();
  return SESS_STEPS.map(([k,i,n])=>{ let skip=false, extra='', m=0;
    if(k==='mis'){ skip=!p.mis; extra=p.mis?`${p.mis} to review`:'none due'; m=p.mis*SESS_MIN.mis; }
    if(k==='weak'){ extra=`${topicName(wk)}, ${p.weak} questions`; m=p.weak*SESS_MIN.weak; }
    if(k==='vocab'){ skip=!vd; extra=vd?`${vd} card${vd>1?'s':''} due`:'nothing due'; m=Math.min(15,Math.ceil(vd*SESS_MIN.vocab)); }
    if(k==='gender'){ extra=`${p.gender} nouns: le or la?`; m=p.gender*SESS_MIN.gender; }
    if(k==='find'){ extra=`${p.find} sentences`; m=p.find*SESS_MIN.find; }
    if(k==='rules'){ skip=!p.rules; extra='Quiz me, weakest first'; m=p.rules; }
    if(k==='mix'){ extra=`${p.mix/2} Reading + ${p.mix/2} Written`; m=p.mix*SESS_MIN.mix; }
    return {k,i,n,extra,m:Math.max(1,Math.round(m)),done:!!st.done[k]||skip,skip:skip&&!st.done[k]}; }); }
const sessMoreN=()=>Math.max(4,2*Math.round(Math.max(0,sessTarget()*60000-sessTime())/60000/SESS_MIN.mix/2));
function sessCard(){ const L=sessInfo(), left=L.filter(x=>!x.done), first=L.every(x=>!x.done||x.skip), p=sessPlan(), k=tmKey(Date.now());
  const T=p.T*60000, did=sessTime(), tutDay=planTutor(k), tut=(S.tm.tutor[k]||{}).on, off=planOff(k), reached=T>0&&did>=T;
  const total=L.filter(x=>!x.skip).reduce((a,x)=>a+x.m,0)*60000;
  const tutChip=tutDay||tut?`<label class="chip sesstut${tut?'':' on'}"><input type="checkbox" data-tut="${k}" ${tut?'checked':''}> 🎓 Tutor session <span class="muted">· 2 h</span></label>`:'';
  const steps=L.map((x,j)=>`<span class="chip${x.done?'':' on'}" style="cursor:default" title="${esc(x.extra)}">${x.done?'✓':j+1+'.'} ${x.i} ${esc(x.n)} <span class="muted">· ${esc(x.extra)}${x.skip?'':` · ~${x.m} min`}</span></span>`).join('');
  const action=left.length?`<button class="btn" id="sessgo">${first?'▶ Start today\'s session':`▶ Continue: ${left[0].i} ${esc(left[0].n)}`}</button> <span class="small muted">${left.length} step${left.length>1?'s':''} left</span>`
    :reached||!T?'<b>✓ Done for today. Bien joué!</b> <span class="small muted">Anything extra is a bonus.</span>'
    :`<span class="small">✓ Steps done. <b>${tmFmt(T-did)}</b> to go to reach today's time.</span> <button class="btn" id="sessmore">▶ Keep going: ${sessMoreN()} more questions</button>`;
  return `<div class="card today"><div class="row" style="align-items:baseline"><h2 style="margin:0;margin-right:auto">▶ Today's session</h2><span class="small">${off?'🎄 Day off: anything is a bonus':`<b>${tmFmt(T)}</b> self-study${tutDay?' + 🎓 2 h tutor':''}`}</span></div>
   ${T?`<div class="bar" style="margin-top:8px" title="Self-study logged today"><i style="width:${(Math.min(1,did/T)*100).toFixed(1)}%;background:var(--ok)"></i></div><div class="small muted" style="margin-top:3px">${tmFmt(did)} of ${tmFmt(T)} done${reached?' ✓':''} · the steps add up to about ${tmFmt(total)}</div>`:''}
   <div class="row" style="margin:8px 0">${tutChip}${steps}</div>
   ${action}${!tutDay&&!tut?` <button class="chip" data-tutadd="${k}" style="margin-left:6px" title="Log a tutor session today">+ 🎓 tutor today</button>`:''}${todayNotes()}</div>`; }
function sessDone(k){ const st=sessState(); st.done[k]=Date.now(); save(); }
function sessNext(){ const x=sessInfo().find(x=>!x.done), p=sessPlan(); if(!x){ go('home'); return; }
  if(x.k==='mis') startQuiz(shuffle(BANK.filter(q=>isDue(q.id)).map(q=>q.id)).slice(0,p.mis||10),'practice','Today · Mistakes due',{sess:'mis'});
  else if(x.k==='weak'){ const t=sessWeak(); startQuiz(smartPick(q=>q.test==='written'&&q.topic===t,p.weak),'practice','Today · Weak spot: '+topicName(t),{sess:'weak'}); }
  else if(x.k==='vocab'){ sessDone('vocab'); const m=['n','v','a'].find(x=>vsDueCountM(x))||'n', cc=vsWith(m,()=>vsCounts()); const lv=[1,2,3].find(l=>cc.dueL[l]+(l===3?cc.dueL[4]:0))||1; openVS(m,lv); toast('✍ Play through the cards due, then come back to the dashboard for the next step.'); }
  else if(x.k==='gender'||x.k==='find'){ openNounsTab(x.k); naDrill.n=p[x.k]; naDrill.sess=x.k; }
  else if(x.k==='rules'){ sessDone('rules'); rQuiz=true; rOpen=false; rSort='need'; rCat='all'; rFocus=null; refTab='rules'; go('reference'); toast('🧠 About 5 minutes: say each rule from its question, then tap the card to check.'); }
  else startQuiz(shuffle([...smartPick(q=>q.test==='reading',p.mix/2),...smartPick(q=>q.test==='written',p.mix/2)]),'practice','Today · Mixed practice',{sess:'mix'}); }
function sessMore(){ const n=sessMoreN(); startQuiz(shuffle([...smartPick(q=>q.test==='reading',n/2),...smartPick(q=>q.test==='written',n/2)]),'practice','Today · Keep going',{}); }
const vsDueCountM=m=>vsWith(m,()=>vsCounts().due);

// ===== 🎯 Tutor focus (Dashboard card) =====
function vsAcc(last){ const H=[...Object.values(S.vs.w),...Object.values(S.vv.w),...Object.values(S.va.w)].flatMap(r=>(r.h||[]).filter((x,i,A)=>i===0||vsDay(A[i-1].t)!==vsDay(x.t))).sort((a,b)=>a.t-b.t).slice(-(last||30));
  return H.length?{p:H.filter(x=>x.ok).length/H.length,n:H.length}:null; }
function focusCard(){
  const acc=a=>a?`<b>${pct(a.p)}%</b> <span class="muted small">(last ${a.n})</span>`:'<span class="muted small">not started</span>';
  const row=(n,t,sub,a,btns)=>`<tr><td style="width:28px"><b>${n}</b></td><td><b>${t}</b><div class="small muted">${sub}</div><div style="margin-top:4px">${btns}</div></td><td style="width:130px;text-align:right">${acc(a)}</td></tr>`;
  const lvBtns=m=>{ const c=vsWith(m,()=>vsCounts()); return [1,2,3].map(lv=>{ const d=c.dueL[lv]+(lv===3?c.dueL[4]:0)+(lv===1?Math.min(c.room,vsWith(m,()=>vsQueueNew().length)):0), V=VS_LV[lv];
    return `<button class="chip${d?' on':''}" data-fvs="${m}${lv}" title="${V.n}: ${V.t}">${V.i} ${V.n}${d?` · ${d}`:' ✓'}</button>`; }).join(''); };
  return `<div class="card focus"><h2>🎯 Daily focus</h2><p class="small muted">Your tutor's three priorities: do these three every day, as time allows. Numbers on the level buttons = cards to play today.</p><table class="sk">
   ${row(1,'⚥ Gender (le / la)','Know each noun\'s gender, with the adjectives that go with it.',naAcc('gender'),`<button class="chip on" data-fdr="gender">⚥ Gender drill</button><button class="chip" data-fdr="nouns">🏷 Nouns</button>`)}
   ${row(2,'✍ Vocabulary / Spelling','Type the word in a sentence, spelled exactly (endings, accents). Play each level on its own.',vsAcc(),`<div class="small" style="margin:2px 0">🏷 Nouns: ${lvBtns('n')}</div><div class="small" style="margin:2px 0">📚 Verbs: ${lvBtns('v')}</div><div class="small">🎨 Adjectives: ${lvBtns('a')}</div>`)}
   ${row(3,'🔍 Find the noun that rules the adjective','Which noun (and is it singular or plural, masculine or feminine) decides the ending?',naAcc('find'),`<button class="chip on" data-fdr="find">🔍 Find-the-noun drill</button>`)}
   </table></div>`;
}
function bindFocus(){
  $app.querySelectorAll('[data-fdr]').forEach(b=>b.onclick=()=>openNounsTab(b.dataset.fdr));
  $app.querySelectorAll('[data-fvs]').forEach(b=>b.onclick=()=>{ const [m,lv]=b.dataset.fvs.split(''); openVS(m,+lv); });
}
// Search entries (🔎): the page, the three drills, and every noun.
if(typeof navIndex==='function'){ const _ni=navIndex; navIndex=function(){ if(navIdx) return navIdx; const I=_ni(); const add=(icon,t,where,kw,act,pri)=>I.push({icon,t,where,act,pri:pri||0,ft:fold(t),fk:fold(t+' '+where+' '+(kw||''))});
    add('⚥','Gender drill','Daily focus · le or la','genre masculin feminin',()=>openNounsTab('gender'),4);
  add('✍','Vocabulary / Spelling','Daily focus · levels 1–3','orthographe spelling sentence',()=>openVS('n'),4);
  add('🎨','Adjective spelling','Vocabulary / Spelling · agree the adjective with its noun','adjectifs accord orthographe adjectives',()=>openVS('a'),4);
  add('⏱','Study time','Dashboard · time spent on French each day','timer chronomètre temps minutes',()=>{go('home'); setTimeout(()=>{const c=document.querySelector('.tmc'); if(c&&c.scrollIntoView) c.scrollIntoView();},50);},3);
  add('🔍','Find the noun','Daily focus · which noun rules the adjective','trouver nom accord',()=>openNounsTab('find'),4);
  for(const w of allNouns()){ const I=nounInfo(w); add('🏷',defArt(w,I.g)+w,'Noun + adjectives',I.en,()=>openNounsTab('nouns',w),1); }
  return navIdx=I; }; }

window.SLE_NA_TEST={nounsView,findItem,makeItem,nounInfo,adjForms,nounPhrase,sel:w=>{naSel=w;naTab='nouns';}}; // for headless tests
importFFFVocab();
updNav();
tmUpd();
go('home');
setTimeout(()=>{checkRankUps(); if(view==='home')render();},300);
})();
