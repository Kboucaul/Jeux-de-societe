/*ENGINE*/
const PC=new Uint8Array(512);for(let i=1;i<512;i++)PC[i]=PC[i>>1]+(i&1);
const col=c=>c/9|0,val=c=>c%9+1,W={g:3,n:1,low:.12,one:2.5,pass:.6};
const OR=new Uint16Array(64),M=new Uint16Array(6);
function fam(h){M.fill(0);for(const c of h)M[col(c)]|=1<<(c%9);OR[0]=0;for(let s=1;s<64;s++)OR[s]=OR[s&(s-1)]|M[31-Math.clz32(s&-s)];let b=99;for(let s=0;s<64;s++){const k=PC[s]+PC[OR[63^s]];if(k<b)b=k}return b}
function cover(h){fam(h);let b=99,S=0;for(let s=0;s<64;s++){const k=PC[s]+PC[OR[63^s]];if(k<b||(k===b&&PC[s]>PC[S])){b=k;S=s}}
 const g={};for(const c of h){const k=S>>col(c)&1?'c'+col(c):'v'+val(c);(g[k]=g[k]||[]).push(c)}
 return Object.values(g).map(x=>x.sort((a,b)=>val(b)-val(a))).sort((a,b)=>b.length-a.length||val(b[0])-val(a[0]))}
function cost(h){const n=h.length;if(!n)return -20;const g=fam(h);let l=0;for(const c of h)l+=8-c%9;return g*W.g+n*W.n+l*W.low-(g===1?W.one:0)}
function value(p){return +p.map(val).sort((a,b)=>b-a).join('')||0}
const same=p=>p.every(c=>col(c)===col(p[0]))||p.every(c=>val(c)===val(p[0]));
function combos(a,k,out,min){const r=[];(function f(i){if(r.length===k){if(value(r)>min)out.push(r.slice());return}for(let j=i;j<=a.length-(k-r.length);j++){r.push(a[j]);f(j+1);r.pop()}})(0)}
function plays(h,t){const out=[];if(!t.length){for(const c of h)out.push([c]);if(h.length>1&&same(h))out.push(h.slice());return out}
 const tv=value(t),by=Array.from({length:15},()=>[]);for(const c of h){by[col(c)].push(c);by[5+val(c)].push(c)}
 for(const k of [t.length,t.length+1]){if(k>h.length)continue;const m=k>t.length?0:tv;if(k===1){for(const c of h)if(val(c)>m)out.push([c])}else for(const a of by)if(a.length>=k)combos(a,k,out,m)}return out}
const without=(h,p)=>h.filter(c=>!p.includes(c));
function actions(h,t){const o=[];for(const p of plays(h,t)){const r=without(h,p);if(!r.length||!t.length)o.push({play:p,pick:-1,s:cost(r)});else for(const c of t){r.push(c);o.push({play:p,pick:c,s:cost(r)});r.pop()}}
 if(t.length)o.push({play:[],pick:-1,s:cost(h)+W.pass});return o.sort((a,b)=>a.s-b.s)}
const key=a=>a.play.slice().sort((x,y)=>x-y).join()+'|'+a.pick;
function step(s,a){const p=s.turn;if(!a.play.length){s.pass++;s.turn=(p+1)%s.n;if(s.pass>=s.n-1){s.t=[];s.pass=0;s.turn=s.last}return -1}
 const h=without(s.h[p],a.play);if(!h.length){s.h[p]=h;return p}if(a.pick>=0)h.push(a.pick);s.h[p]=h;s.t=a.play;s.last=p;s.pass=0;s.turn=(p+1)%s.n;return -1}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const deck=n=>Array.from({length:n===2?36:54},(_,i)=>i);
/* vue : {n,hand,t,last,pass,counts:[adv],known:[[..]],out} ; moi = 0 */
function deal(v,pool){const u=shuffle(pool.slice()),h=[v.hand.slice()];let i=0;for(let p=1;p<v.n;p++){const k=v.known[p-1].slice(0,v.counts[p-1]);while(k.length<v.counts[p-1]&&i<u.length)k.push(u[i++]);h.push(k)}return h}
function playout(v,h,a){const s={n:v.n,h:h.map(x=>x.slice()),t:v.t,last:v.last,pass:v.pass,turn:0};let w=step(s,a),k=0,o=0,f=0;while(w<0&&k++<300){if(!f&&s.turn===0){f=1;o=s.t.length?0:1}w=step(s,actions(s.h[s.turn],s.t)[0])}
 return[w,s.h[0].length,o,w>0&&!f?1:0]} /* gagnant, mes points, j'ouvre le prochain tour, fini avant mon prochain tour */
async function analyse(v,{iters=700,ms=1500,force=[],alive=()=>true,max=10}={}){
 let A=actions(v.hand,v.t);const win=A.find(a=>a.play.length===v.hand.length);
 const f=new Set(force),ps=A.find(a=>!a.play.length);let C=A.filter((a,i)=>i<max||f.has(key(a))||a===ps).map(a=>({play:a.play,pick:a.pick,w:0,p:0,k:0,o:0,d:0,W:Array(v.n).fill(0)}));
 const seen=new Set([...v.hand,...v.t,...v.out,...v.known.flat()]),pool=deck(v.n).filter(c=>!seen.has(c));
 const fin=()=>{for(const c of C){const done=c.play.length===v.hand.length;c.win=done?1:c.w/(c.k||1);c.pts=done?0:c.p/(c.k||1);c.open=c.o/(c.k||1);c.dan=c.d/(c.k||1);c.u=done?9:c.win*5-c.pts}C.sort((a,b)=>b.u-a.u)};
 if(win&&!force.length){C=C.filter(c=>c.play.length===v.hand.length);fin();return C}
 if(C.length===1&&!force.length)iters=Math.min(iters,250);
 const T=performance.now();let last=T,drop=[];
 for(let i=0;i<iters;i++){const h=deal(v,pool);for(const c of C){const[w,p,o,d]=playout(v,h,c);c.k++;c.p+=p;c.o+=o;c.d+=d;if(w>=0)c.W[w]++;if(w===0)c.w++}
  const now=performance.now();if(now-T>ms&&i>30)break;
  if(i===(iters/4|0)&&C.length>5){fin();const keep=C.filter((c,j)=>j<5||f.has(key(c))||!c.play.length);C=keep}
  if(now-last>14){await new Promise(r=>setTimeout(r));if(!alive())return null;last=performance.now()}}
 fin();return C}
/*FIN*/
/* ---- moteur appris (moteur.js) : réfléchit par petites tranches pour ne pas figer l'écran ---- */
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),bits=a=>{let x=0n;for(const c of a||[])x|=1n<<BigInt(c);return x};
const cards=(lo,hi)=>{const r=[];for(let i=0;i<32;i++){if(lo/2**i&1)r.push(i);if(i<22&&hi/2**i&1)r.push(i+32)}return r};
let E=null,En=0;const ready=(async()=>{try{const{instance}=await WebAssembly.instantiate(b64(MOTEUR.wasm));E=instance.exports;E.graine(Math.random()*2**31|0)}catch(e){E=null}})();
function setup(v,max,force){if(En!==v.n){const w=new Int16Array(b64(MOTEUR.poids[v.n]).buffer),W=new Float32Array(E.memory.buffer,E.poids(),E.nombre());for(let i=0;i<w.length;i++)W[i]=w[i]/4096;En=v.n}
 const I=new Int32Array(E.memory.buffer,E.entree(),64),put=(i,a)=>{const x=bits(a);I[i]=Number(BigInt.asIntN(32,x));I[i+1]=Number(BigInt.asIntN(32,x>>32n))};I.fill(0);
 I[0]=v.n;I[1]=v.last;I[2]=v.pass;I[3]=max;put(4,force?.play);I[6]=force?force.pick:-1;I[8]=v.hand.length;v.counts.forEach((c,i)=>I[9+i]=c);put(14,v.hand);put(16,v.t);put(18,v.out);
 v.known.forEach((k,i)=>put(22+2*i,k));(v.pt||[]).forEach((k,i)=>put(34+2*i,k));return E.prepare()}
function read(v,n){const O=new Float64Array(E.memory.buffer,E.sortie(),24*n),r=[];for(let i=0;i<n;i++){const o=O.subarray(i*24,i*24+24),k=o[4]||1,play=cards(o[0],o[1]),done=play.length===v.hand.length,V=o[16];
  r.push({i,play,pick:o[2],on:o[3],k:o[4],raw:o[5]/k,u:done?99:o[4]?(o[5]+150*V)/(k+150):V,pts:done?0:o[6]/k,win:done?1:o[7]/k,open:o[8]/k,dan:o[9]/k,W:[...o.subarray(10,16)]})}return r.sort((a,b)=>b.u-a.u)}
const gapSE=(a,b)=>{const k=Math.min(a.k,b.k);if(k<2)return 9;const d=a.raw-b.raw;return Math.sqrt(Math.max(0,E.ecart2(a.i,b.i)/k-d*d)/k)};
let turnOf=Promise.resolve();
function think(v,o={}){const p=turnOf.then(()=>think1(v,o));turnOf=p.catch(()=>{});return p}
async function think1(v,{ms=1800,max=6000,force=null,alive=()=>true}){await ready;if(!alive())return null;
 if(!E){const r=await analyse(v,{iters:500,ms,force:force?[key(force)]:[],alive});if(r)for(const c of r){c.u=c.play.length===v.hand.length?99:c.win*2-c.pts;c.se=.1}return r}
 const n=setup(v,10,force);let r=read(v,n),c=20;const fin=r.find(x=>x.play.length===v.hand.length);if(fin&&(!force||key(force)===key(fin))){fin.se=0;return[fin]}
 const T=performance.now();let one=n<2;
 while(1){const t=performance.now();E.simule(c);const d=performance.now()-t;r=read(v,n);if(d<8)c=Math.min(400,c*2);else if(d>18)c=Math.max(5,c>>1);
  const b=r[0];if(b.k>=150)for(const x of r.slice().reverse())if(x!==b&&x.on&&!(force&&key(force)===key(x))){const g=b.raw-x.raw;if(g>.15&&g>3.2*gapSE(b,x)&&r.filter(y=>y.on).length>3){E.ecarte(x.i);x.on=0}}
  if(b.k>=(one?400:max)||performance.now()-T>ms)break;await new Promise(r=>setTimeout(r));if(!alive())return null}
 for(const x of r)x.se=x===r[0]?0:gapSE(r[0],x);return r}
/* ouverture que jouerait le moteur avec cette main */
const leadOf=(v,h)=>{if(!E||h.length<2)return null;setup({...v,hand:h,t:[],last:0,pass:0,pt:[]},1,null);return read({hand:h},1)[0]};
const $=i=>document.getElementById(i),CN=['rouge','jaune','vert','bleu','rose','noir'],CP=['rouges','jaunes','verts','bleus','roses','noirs'];
const SH=['<path d="M12 2l9 3v7c0 5-4 8-9 10-5-2-9-5-9-10V5z"/>','<circle cx="12" cy="12" r="5"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4 4l3 3M17 17l3 3M4 20l3-3M17 7l3-3" stroke="currentColor" stroke-width="2.4"/>','<path d="M12 1l7 10h-4l5 7h-6v5h-4v-5H4l5-7H5z"/>','<path d="M1 15h22l-4 6H5zM11 2v11H4zM13 4l7 9h-7z"/>','<path d="M4 3h16v8h-6v11h-4V11H4z"/>','<path d="M1 21L9 5l4 7 3-4 7 13z"/>'];
const ic=c=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SH[c]}</svg>`;
const nm=c=>`${val(c)} ${CN[col(c)]}`;
const card=(c,cls='',at='',tag='span')=>`<${tag} class="card k${col(c)} ${cls}" style="--k:var(--c${col(c)})" ${tag==='button'?'':'role="img"'} aria-label="${nm(c)}" ${at}>${val(c)}${ic(col(c))}</${tag}>`;
const desc=p=>[...p].sort((a,b)=>val(b)-val(a));
const said=p=>{p=desc(p);if(p.length===1)return'le '+nm(p[0]);return p.every(c=>col(c)===col(p[0]))?`${p.map(val).join('-')} ${CN[col(p[0])]}`:`${p.length} cartes « ${val(p[0])} » (${p.map(c=>CN[col(c)]).join(', ')})`};
const famTxt=g=>g.length===1?'le '+nm(g[0]):g.every(c=>col(c)===col(g[0]))?`les ${CP[col(g[0])]} ${g.map(val).join('-')}`:`les ${val(g[0])} (${g.map(c=>CN[col(c)]).join(', ')})`;
const pl=(n,w)=>`${n} ${w}${n>1?'s':''}`,pc=x=>Math.round(x*100)+' %';
const act=a=>a.play.length?`Jouer ${said(a.play)}${a.pick>=0?`, reprendre le ${nm(a.pick)}`:''}`:'Passer';
const NAMES=['Toi','Astrid','Bjorn','Freya','Leif','Sigrid'],DEF=[...NAMES],Gs={jeu:null,exo:null,net:null};let ctx='jeu';const DUO='À 2 joueurs, on joue avec 4 couleurs : le rose et le noir sont retirés.';
let S={},old=null;const LV=['Facile','Moyen','Difficile'],CO={avant:', aide avant',apres:', critique après',sans:''};
let cfg={opp:3,level:1,coach:'sans',goal:15},G=null,U=null,A=null,run=0,hint=false,busy=false,tab='jeu',sort='fam';
let R={st:{},cnt:[9,9,9],mode:'m',ans:null,view:null};
const LS='entraineur-odin-1';
/* ---- niveau par adversaire ---- c.lv : un niveau par adversaire ; c.level : la moyenne arrondie, qui sert aussi aux résultats. adv : les adversaires qui comptent (à la belote, pas le partenaire) */
const lvDe=(c,i)=>c.lv?.[i]??c.level,adv=c=>[...Array(c.opp).keys()].filter(i=>!(c.game==='belote'&&i===1)),nivMoy=l=>l.reduce((a,b)=>a+b,0)/(l.length||1),nivMot=m=>m<.25?'Facile':m<.75?'Entre facile et moyen':m<1.25?'Moyen':m<1.75?'Entre moyen et difficile':'Difficile';
const jauge=m=>`<div class="jauge" role="img" aria-label="Niveau moyen : ${nivMot(m)}"><p>Niveau moyen : <b>${nivMot(m)}</b></p><i style="--p:${Math.round(m*50)}%"></i></div>`;
const nivH=(c,txt)=>{const n=c.opp,l=[...Array(n)].map((_,i)=>lvDe(c,i)),un=l.every(x=>x===l[0])?l[0]:-1;return`<fieldset class="nivs"><legend>Niveau des ${c.game==='belote'?'autres joueurs':'adversaires'}</legend><div class="seg">${LV.map((t,v)=>`<button type="button" data-lv="${v}" aria-pressed="${un===v}">${n>1?(v===un?'Tous : ':''):''}${n>1&&v===un?t.toLowerCase():t}</button>`).join('')}</div>${n>1?l.map((x,i)=>`<div class="niv">${avatar(TLK[i+1])}<span>${TNM[i+1]}${c.game==='belote'&&i===1?'<small>ton partenaire</small>':''}</span><div class="seg" role="group" aria-label="Niveau de ${TNM[i+1]}">${LV.map((t,v)=>`<button type="button" data-li="${i}" data-lv="${v}" aria-pressed="${x===v}">${t}</button>`).join('')}</div></div>`).join('')+jauge(nivMoy(adv(c).map(i=>l[i]))):''}<p class="fine">${txt}</p></fieldset>`};
const nivMet=(c,d)=>{if(d.li===undefined){c.level=+d.lv;c.lv=null}else{c.lv=[...Array(c.opp)].map((_,i)=>lvDe(c,i));c.lv[+d.li]=+d.lv;c.level=Math.round(nivMoy(adv(c).map(i=>c.lv[i])))}},nivFoc=(b,box)=>box.querySelector(`[data-lv="${b.dataset.lv}"]${b.dataset.li===undefined?':not([data-li])':`[data-li="${b.dataset.li}"]`}`)?.focus();
const state=()=>({cfg,G:ctx==='jeu'?G:Gs.jeu,X:ctx==='exo'?G:Gs.exo,S,sort,tab,R:{st:R.st,cnt:R.cnt,mode:R.mode}});
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(state()))}catch(e){}window.cSale?.()};
const view=p=>{const n=G.n,r=q=>(q-p+n)%n,o=[...Array(n-1)].map((_,i)=>(p+1+i)%n);return{n,hand:G.h[p].slice(),t:G.t.slice(),last:r(G.last),pass:G.pass,counts:o.map(q=>G.h[q].length),known:o.map(q=>G.known[q].slice()),pt:o.map(q=>(G.pt&&G.pt[q])||[]),out:G.out.slice()}};
function newHand(){const N=G.cfg.opp+1;if(N!==G.n){while(G.score.length<N)G.score.push(Math.round(G.score.reduce((a,b)=>a+b)/G.score.length));G.score.length=N;G.n=N;G.starter%=N}G.log=[];G.rev=null;const d=shuffle(deck(G.n));G.h=[...Array(G.n)].map((_,i)=>d.slice(i*9,i*9+9));G.t=[];G.pass=0;G.turn=G.last=G.starter;G.known=G.h.map(()=>[]);G.out=[];G.pt=[];G.say=G.h.map(()=>'');G.sel=[];G.phase='play';G.verd=null;U=null;flow()}
function newGame(){G={n:cfg.opp+1,cfg:{...cfg},score:Array(cfg.opp+1).fill(0),hand:1,starter:Math.random()*(cfg.opp+1)|0,ok:0,tot:0};newHand()}
function apply(a){const p=G.turn,o=G.t;G.did=G.did||[];(G.pt=G.pt||[])[p]=a.play.length?null:o.slice();if(a.play.length){G.known[p]=without(G.known[p],a.play);if(a.pick>=0)G.known[p].push(a.pick);G.out.push(...o.filter(c=>c!==a.pick))}
 const w=step(G,a);G.say[p]=a.play.length?`${p?'joue':'Tu joues'} ${value(a.play)}${a.pick>=0&&w<0?`, ${p?'prend':'tu prends'} ${nm(a.pick)}`:''}`:p?'passe':'Tu passes';
 G.did[p]=a.play.length?['j',value(a.play),a.pick>=0&&w<0?a.pick:-1]:['p'];
 if(!a.play.length&&!G.t.length){G.did=[];G.did[G.turn]=['o'];G.out.push(...o);G.say=G.say.map(()=>'');G.say[G.turn]=G.turn?'ouvre le tour':'Tu ouvres'}
 if(w>=0){G.t=a.play;G.last=w;G.win=w;G.gain=G.h.map(h=>h.length);G.score=G.score.map((s,i)=>s+G.gain[i]);G.phase=G.score.some(s=>s>=G.cfg.goal)?'fin':'over';
 if(G.phase==='fin'&&G.cfg.coach==='sans'&&!G.cnt&&!G.net){G.cnt=1;const x=S[G.cfg.level]=S[G.cfg.level]||[0,0];x[1]++;if(G.score[0]===Math.min(...G.score))x[0]++}}}
async function flow(){if(G.net)return netFlow();const id=++run,alive=()=>id===run;A=null;hint=false;busy=false;save();draw();
 if(G.phase!=='play')return;
 if(G.turn===0){if(G.cfg.coach==='sans')return;const r=await think(view(0),{alive});if(r&&alive()){A=r;drawCoach();drawDock()}return}
 const p=G.turn;await new Promise(r=>setTimeout(r,850));if(!alive())return;const a=await botMove(view(p),lvDe(G.cfg,p-1),alive);if(!a||!alive())return;
 apply(a);flow()}
async function botMove(v,L,alive){if(L===2){const r=await think(v,{max:900,ms:500,alive});return r&&r[0]}
 const o=actions(v.hand,v.t),a=o[0];return L===0&&a.play.length!==v.hand.length&&Math.random()<.55?o[Math.random()*Math.min(o.length,8)|0]:a}
async function mine(a){if(G.net){if(G.turn||Z.phase!=='play')return;if(Z.aide)G.log.push({v:view(0),a});G.sel=[];G.phase='play';apply(a);return sendG()}
 if(G.cfg.coach==='sans'){U=null;G.sel=[];G.verd=null;G.phase='play';apply(a);return flow()}
 const id=++run,alive=()=>id===run,v=view(0),old=A;U=JSON.stringify(G);busy=true;G.sel=[];G.phase='play';draw();
 let r=old&&old.some(x=>key(x)===key(a))?old:await think(v,{alive,ms:1500,force:a});if(!alive())return;
 G.verd=judge(v,a,r);(G.rev=G.rev||[]).push({...G.verd,v});if(G.exo&&!G.seen&&!G.tried){const t=exoStat(G.exo);t.n++;t.sum+=G.verd.note;t.run=G.verd.q<2?t.run+1:0;t.best=Math.max(t.best,t.run)}G.tried=1;
 
 if(G.cfg.coach==='apres'){G.phase='crit';G.pend=a;busy=false;save();draw();$('coach').scrollIntoView({block:'start'});return}apply(a);flow()}
function redo(){const x=G.rev.pop();G.tot--;if(x.q<2)G.ok--;G.phase='play';G.verd=null;G.pend=null;U=null}
function judge(v,a,r){const me=r.find(x=>key(x)===key(a)),b=r[0],gap=b.u-me.u,only=actions(v.hand,v.t).length<2,q=only||me===b||close(b,me)?0:gap<.3?1:gap<.7?2:3;
 G.tot++;if(q<2)G.ok++;
 return{q,only,note:q?Math.max(0,Math.min(q===1?8:6,Math.round(10-gap*7))):10,did:act(a),txt:crit(v,me,b,q,r)}}
async function review(){const id=++run,g=G,L=G.log,o=[...(G.rev||[])];for(let i=0;i<L.length;i++){const b=$('rev');if(b){b.disabled=true;b.textContent=`Analyse ${i+1} sur ${L.length}…`}
  const{v,a}=L[i],r=await think(v,{max:2500,ms:900,force:a,alive:()=>id===run});if(!r||g!==G)return;o.push({...judge(v,a,r),v})}
 G.rev=o;G.log=[];if(G.net){N.rev=o;N.log=G.log}save();draw()}
const left=(v,a)=>[...without(v.hand,a.play),...(a.pick>=0?[a.pick]:[])];
const who=(v,i)=>v.real?`l’adversaire ${i}`:NAMES[i],dot=x=>x.replace(/\.?$/,'.'),cap=x=>x.replace(/^./,c=>c.toUpperCase());
const pts=x=>x.toFixed(1).replace('.',','),lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a[a.length-1],gr=n=>pl(n,'groupe');
const sameP=(a,b)=>a.play.length===b.play.length&&a.play.every(c=>b.play.includes(c)),grp=(g,c)=>g.find(x=>x.includes(c));
/* un coup, montré avec ses cartes */
const mv=(a,l='')=>`<div class="mv">${l?`<b>${l}</b>`:''}${a.play.length?desc(a.play).map(c=>card(c)).join('')+(a.pick>=0?`<span>puis reprendre</span>${card(a.pick)}`:''):'<span>Passer</span>'}</div>`;
/* écart parlant entre deux coups : celui des deux chiffres qui penche dans le bon sens */
const versus=(b,x)=>b.win-x.win>.015?`${pc(b.win)} de chances de finir premier, contre ${pc(x.win)}`:x.pts-b.pts>.08?`${pts(b.pts)} points perdus en moyenne, contre ${pts(x.pts)}`:'';
function pickTxt(v,a){if(a.pick<0)return'';const m=grp(cover(left(v,a)),a.pick),w=without(m,[a.pick]);
 if(v.t.length===1)return w.length?`Tu dois reprendre le ${nm(a.pick)}, et ça tombe bien : il va avec ${famTxt(w)}.`:`Tu dois reprendre le ${nm(a.pick)}, qui reste seul pour l’instant.`;
 return w.length?`Reprends le ${nm(a.pick)} : il va avec ${famTxt(w)}.`:`Aucune carte du centre ne va avec le reste de ta main. ${v.t.every(c=>val(c)<=val(a.pick))?`Le ${nm(a.pick)} est la plus haute, donc la plus facile à rejouer.`:`Le ${nm(a.pick)} est la moins gênante.`}`}
/* la raison principale d'un coup */
function reason(v,a,r){const g0=cover(v.hand),re=left(v,a),g=cover(re),n0=g0.length,n1=g.length,h=v.hand.length,k=a.play.length;
 if(!re.length)return'Tu poses toutes tes cartes : la manche est à toi.';
 if(!k){const x=r.find(y=>y.play.length);if(!x)return`Rien dans ta main ne bat ${value(v.t)}. Tu pourras rejouer si le tour revient à toi.`;const gx=cover(left(v,x)).length,vs=versus(a,x);
  return`${gx>n0?`Jouer ${said(x.play)} te ferait passer de ${n0} à ${gr(gx)}.`:left(v,x).length>=h?`Jouer ${said(x.play)} ne ferait qu’échanger une carte contre une autre, sans améliorer ta main.`:`Tu pourrais jouer ${said(x.play)}, mais ces cartes te serviront mieux plus tard.`} ${vs?`En passant : ${vs}.`:'Les deux choix se valent presque.'}`}
 if(!v.t.length){const c=a.play[0];return n1<n0&&grp(g0,c).length>1?`Sans le ${nm(c)}, tes autres cartes se rangent en ${gr(n1)} au lieu de ${n0} : ${lst(g.map(famTxt))}.`:n1<n0?`Le ${nm(c)} forme un groupe à lui seul. En ouvrant, tu le poses sans rien reprendre : il te reste ${gr(n1)} au lieu de ${n0}.`:`Aucune carte n’est vraiment seule dans ta main. Le ${nm(c)} est celle qui te manquera le moins : tu gardes ${lst(g.map(famTxt))}.`}
 let s;if(n1===1)s=`Après ce coup, toutes tes cartes vont ensemble. Dès que tu ouvres un tour, tu poses tout et tu gagnes.`;
 else if(n1<n0)s=`Tu passes de ${n0} à ${gr(n1)}${re.length<h?` et de ${h} à ${re.length} cartes`:''}.`;
 else if(re.length<h)s=n1===n0?`Tu passes de ${h} à ${re.length} cartes sans ajouter de groupe.`:`Ce coup ajoute un groupe, mais il t’enlève ${pl(h-re.length,'carte')} d’un coup.`;
 else s=`Tu ne perds pas de carte, mais tu échanges ${said(a.play)} contre le ${nm(a.pick)}, plus utile avec le reste.`;
 if(k>v.t.length&&Math.max(...a.play.map(val))<=Math.max(...v.t.map(val)))s+=' Avec une carte de plus que le centre, la valeur ne compte pas.';
 if(a.open>=.3)s+=` Dans ${pc(a.open)} des cas, personne ne suit et c’est toi qui ouvres ensuite.`;
 return s+' '+pickTxt(v,a)}
/* la suite : quoi garder, quoi jeter */
function plan(v,a){const re=left(v,a),g=cover(re);if(!re.length)return'';if(re.length===1)return`Il te reste le ${nm(re[0])} : il part dès que tu ouvres un tour, ou s’il bat le centre.`;
 if(g.length===1)return`Cherche à ouvrir : ${famTxt(g[0])} partiront d’un seul coup.`;
 const L=leadOf(v,re)?.play,g2=L&&L.length===1?cover(without(re,L)):null;
 if(g2&&g2.length===1)return`Si tu ouvres le prochain tour, pose le ${nm(L[0])}. Il ne te restera que ${famTxt(g2[0])}, à poser d’un coup.`;
 const keep=(g2||g).find(x=>x.length>1);return`${L&&L.length===1?`Si tu ouvres le prochain tour, débarrasse-toi du ${nm(L[0])}. `:''}${keep?`Construis ta fin de manche autour de ce groupe : ${famTxt(keep)}.`:''}`}
function danger(v,a){let m=1;for(let i=2;i<v.n;i++)if((a.W[i]||0)>(a.W[m]||0))m=i;const p=(a.W[m]||0)/(a.k||1),c=v.counts[m-1];
 if(a.dan>=.12&&c<=4)return`Attention à ${who(v,m)}, qui n’a plus que ${pl(c,'carte')} : ${pc(a.dan)} de risque que la manche finisse avant ton prochain tour.`;
 return p>=.3&&c<=5?`Attention à ${who(v,m)} : ${pc(p)} de chances de finir en premier, avec ${pl(c,'carte')} en main.`:''}
const close=(b,x)=>b.u-x.u<.12||b.u-x.u<2*(x.se||0);
/* ce qui cloche dans le coup joué, cause principale seulement */
const links=(h,c)=>h.filter(x=>x!==c&&(col(x)===col(c)||val(x)===val(c))).length;
function problem(v,me,b){const g0=cover(v.hand),lm=left(v,me),lb=left(v,b),gm=cover(lm),gb=cover(lb);
 if(!lb.length)return'Tu pouvais poser toute ta main et gagner la manche tout de suite.';
 if(me.play.length&&sameP(me,b)){const x=without(grp(gb,b.pick),[b.pick]),y=without(grp(gm,me.pick),[me.pick]);
  if(x.length&&!y.length)return`Bonne pose, mais mauvaise reprise. Le ${nm(b.pick)} va avec ${famTxt(x)}, alors que le ${nm(me.pick)} reste seul.`;
  if(val(b.pick)>val(me.pick)&&x.length===y.length)return`Bonne pose, mais mauvaise reprise. ${x.length?'Les deux cartes se rangent aussi bien':'Aucune des deux ne va avec ta main'} : dans ce cas, prends la plus haute, ici le ${nm(b.pick)}.`;
  return`Bonne pose, mais mauvaise reprise. Le ${nm(b.pick)}${x.length?`, avec ${famTxt(x)},`:''} t’aide plus que le ${nm(me.pick)}${y.length?` avec ${famTxt(y)}`:''}.`}
 if(!v.t.length&&gb.length<gm.length)return grp(g0,b.play[0]).length>1?`Sans le ${nm(b.play[0])}, il ne te resterait que ${gr(gb.length)} : ${lst(gb.map(famTxt))}. Avec ton choix, il en reste ${gm.length}.`:`Tu as ouvert avec le ${nm(me.play[0])}, qui allait avec d’autres cartes. Le ${nm(b.play[0])}, lui, forme un groupe à lui seul : c’était le moment de t’en débarrasser.`;
 if(!v.t.length&&me.play.length===1&&b.play.length===1){const x=me.play[0],y=b.play[0],nx=links(v.hand,x),ny=links(v.hand,y),n=gr(gb.length);
  if(gb.length===gm.length&&ny<nx)return`Les deux cartes te laissent ${n}. Mais le ${nm(x)} a ${pl(nx,'voisine')} de même couleur ou de même chiffre, et le ${nm(y)} ${ny?`seulement ${ny}`:'aucune'} : il te manquera moins.`;
  if(gb.length===gm.length&&ny===nx&&val(y)<val(x))return`Ces deux cartes te manqueront autant l’une que l’autre. Dans ce cas, jette la plus petite : le ${nm(y)} sera plus dur à placer plus tard.`}
 if(gb.length<gm.length)return`Ton coup te laisse ${gr(gm.length)} : ${lst(gm.map(famTxt))}. Avec le meilleur, tu n’en aurais que ${gb.length} : ${lst(gb.map(famTxt))}.`;
 if(!me.play.length)return lb.length<lm.length?`Tu as passé alors que tu pouvais poser ${pl(b.play.length,'carte')} et n’en reprendre qu’une${gb.length<=g0.length?', sans ajouter de groupe':''}.`:`Tu as passé alors que tu pouvais échanger ${said(b.play)} contre le ${nm(b.pick)}, plus utile dans ta main.`;
 if(!b.play.length)return lm.length>=v.hand.length?`Tu as joué sans rien y gagner : une carte posée, une reprise, et ${gr(gm.length)}. Passer gardait une meilleure main.`:`Tu as dépensé ${said(me.play)} trop tôt. Ces cartes valaient mieux pour finir ou pour prendre l’ouverture.`;
 if(b.play.length>me.play.length)return`Tu pouvais poser une carte de plus : ${said(b.play)}. Il te resterait ${pl(lb.length,'carte')} au lieu de ${lm.length}.`;
 if(b.open-me.open>.12)return`Ton coup est trop facile à battre. Avec ${said(b.play)}, tu ouvrirais le prochain tour dans ${pc(b.open)} des cas, contre ${pc(me.open)}.`;
 const J=without(lb,lm),K=without(lm,lb),av=a=>a.reduce((x,c)=>x+val(c),0)/a.length;if(!J.length||!K.length)return'Les deux mains se ressemblent. L’écart apparaît plus loin dans la manche, dans les parties simulées.';
 const w=J.map(c=>[c,without(grp(gb,c),[c])]).sort((x,y)=>y[1].length-x[1].length)[0];
 return`Avec le meilleur coup, tu garderais ${lst(J.map(c=>'le '+nm(c)))} plutôt que ${lst(K.map(c=>'le '+nm(c)))}. ${w[1].length>=2?`Le ${nm(w[0])} complète ${famTxt(w[1])}.`:av(J)>av(K)+.5?'C’est plus haut, donc plus facile à rejouer.':'Ta main serait plus facile à poser ensuite.'}`}
/* une leçon générale, choisie selon le cas ; chiffres mesurés par moteur/regles.c, à 4 joueurs */
function lesson(v,me,b){const df=key(me)!==key(b),lb=left(v,b),gm=cover(left(v,me)).length,gb=cover(lb).length,g0=cover(v.hand).length,lo=Math.min(...v.counts);
 const GR=['Compte tes groupes, pas tes cartes','Avant de valider, imagine ta main après le coup, reprise comprise. Avec 8 cartes en 2 groupes, on finit premier 2 fois sur 3. Avec 3 cartes en 3 groupes, presque jamais.'],
 PI=['Deux questions avant de reprendre','Une carte va-t-elle avec un groupe que je garde ? Si oui, prends-la. Sinon, prends la plus haute : une petite carte seule est très dure à rejouer.'],
 OU=['La recette de l’engage','1. Cherche les cartes dont le départ te laisse le moins de groupes. 2. Parmi elles, choisis celle qui a le moins de voisines de même couleur ou de même chiffre. 3. À égalité, la plus petite.'],
 PL=['Cherche toujours la carte de plus','Une carte de plus que le centre bat n’importe quelle valeur. Un joueur qui n’y pense jamais gagne 7 % de ses manches, au lieu de 25 %.'],
 PA=['Passe rarement, mais passe bien','Un bon joueur passe environ une fois sur sept quand il pourrait jouer : seulement si tous ses coups lui laissent une moins bonne main.'],
 FR=['Pour ouvrir, frappe fort','Une seule carte est presque toujours battue, même un 9. Avec trois cartes qui commencent par un 9, tout le monde passe une fois sur deux. Avec quatre cartes, plus d’une fois sur deux.'],
 UN=['Deux groupes : prépare la sortie','Sers-toi de l’un pour prendre l’ouverture et garde l’autre entier pour finir.'],
 AL=[`Alerte : plus que ${pl(lo,'carte')} chez un adversaire`,'La manche peut s’arrêter à tout moment, et chaque carte gardée te coûte un point. À chances égales, choisis le coup qui te laisse le moins de cartes.'];
 if(!lb.length)return['Commence toujours par là','À chaque tour, vérifie d’abord si tu peux poser toute ta main.'];
 if(df){if(sameP(me,b)&&me.play.length)return PI;if(!v.t.length)return OU;if(gb<gm)return GR;if(!me.play.length||!b.play.length)return PA;if(b.play.length>me.play.length)return PL;if(b.open-me.open>.12)return FR;return GR}
 if(lo<=2)return AL;if(!v.t.length)return OU;if(!b.play.length)return PA;if(gb===2)return UN;if(b.play.length>v.t.length)return PL;if(b.open>=.3)return FR;if(v.t.length>1)return PI;return GR}
const tipH=(t)=>`<div class="tip ${/^Alerte/.test(t[0])?'al':''}">${/^Alerte/.test(t[0])?'':'<span>À retenir</span>'}<b>${nb(t[0])}</b>${nb(t[1])}</div>`;
function table(v,me,b,two){const lm=left(v,me),lb=left(v,b),R=[['Finir premier',pc(me.win),pc(b.win),b.win-me.win>.03],['Points perdus en moyenne',pts(me.pts),pts(b.pts),me.pts-b.pts>.25],['Cartes restantes',lm.length,lb.length,lm.length>lb.length],['Groupes restants',fam(lm),fam(lb),fam(lm)>fam(lb)],['Ouvrir le prochain tour',pc(me.open),pc(b.open),b.open-me.open>.08]];
 return`<table><tr><th></th><th>Ton coup</th>${two?'<th>Meilleur</th>':''}</tr>${R.map(x=>`<tr><td>${x[0]}</td><td class="${two&&x[3]?'bad':''}">${x[1]}</td>${two?`<td>${x[2]}</td>`:''}</tr>`).join('')}</table>`}
const nb=x=>x.replace(/ ([:?!;%»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
const sec=(t,x)=>x?`<h3>${t}</h3><p>${nb(x)}</p>`:'';
function crit(v,me,b,q,r){const two=q>0,d=danger(v,me),vs=two?versus(b,me):'';
 return`${two?mv(me,'Toi')+mv(b,'Mieux'):mv(me)}${sec(two?'Pourquoi':'Pourquoi c’est bien',two?problem(v,me,b):reason(v,me,r))}${sec(vs?'Ce que ça te coûte':'Ce que tu risques',[vs?`Le meilleur coup donnait ${vs} avec le tien.`:'',d].filter(Boolean).join(' '))}${sec('Et maintenant',plan(v,me))}${tipH(lesson(v,me,two?b:me))}${left(v,me).length?`<details><summary>Voir les chiffres</summary>${table(v,me,b,two)}${opts(r,v,v.t.length?4:9)}</details>`:''}`}
const opts=(r,v,m=4)=>r.length<2?'':`<h3>Comparer les options</h3>`+r.slice(0,m).map((a,i)=>{const l=left(v,a);return`<div class="opt ${i?'':'best'}" style="--w:${Math.round(a.win*100)}%"><span>${act(a)}</span><span>${pc(a.win)}</span><i></i>${l.length?`<small>Reste ${pl(l.length,'carte')} en ${gr(fam(l))}, ${pts(a.pts)} pt perdu en moyenne</small>`:''}</div>`}).join('')+`<p class="fine">Le pourcentage est ta chance de finir premier, d’après ${r[0].k>1500?'des milliers':'des centaines'} de fins de manche simulées. Le classement tient aussi compte des points.</p>`;
const conf=(r)=>r.length<2?'':close(r[0],r[1])?`<p class="conf">Choix serré : ${act(r[1]).toLowerCase()} se vaut presque.</p>`:r[0].u-r[1].u>.4?'<p class="conf net">Choix net : rien d’autre ne s’en approche.</p>':'';
const advice=(v,r,bt='')=>{const a=r[0];return`<div class="crit">${mv(a)}${bt}${conf(r)}${sec('Pourquoi',reason(v,a,r))}${sec('Et ensuite',plan(v,a))}${left(v,a).length&&danger(v,a)?`<p class="warn">${danger(v,a)}</p>`:''}${tipH(lesson(v,a,a))}`};
function drawFoes(){$('foes').innerHTML=G.h.slice(1).map((h,i)=>`<div class="foe ${G.turn===i+1&&G.phase==='play'?'on':''}">${G.net?avatar(Z.seats[(i+1+mySeat())%G.n]?.l):face(i+1)}<div class="tag"><b>${NAMES[i+1]}</b><span class="${h.length<4?'low':''}">${pl(h.length,'carte')}</span>${G.exo?'':`<br>${G.score[i+1]} pt${G.score[i+1]>1?'s':''}`}</div><div class="say">${G.say[i+1]}</div></div>`).join('')}
function drawMid(){const pk=G.phase==='pick',t=desc(G.t);$('mid').innerHTML=`<div class="lab">${pk?'Touche la carte que tu veux reprendre':t.length?`${G.last?NAMES[G.last]+' a posé':'Tu as posé'} ${value(t)}`:G.turn?`${NAMES[G.turn]} ouvre le tour`:'Tu ouvres : pose une carte'}</div><div class="row">${t.length?t.map(c=>pk?card(c,'take'+(tipOn()&&A[0].pick===c&&sameP(A[0],{play:G.sel})?' adv':''),`data-take="${c}" id="tk${c}"`,'button'):card(c)).join(''):'<div class="empty"></div>'}</div>`}
const VT=['Très bon coup','Bon coup','Coup imprécis','Erreur à retenir'];
function drawCoach(){let h='';const v=G.verd;if(G.phase==='crit'){$('coach').innerHTML=`<h2 class="v${v.q}">${G.exo?`<span class="note">${v.note}/10</span>`:''}${v.only?'Coup obligé':VT[v.q]}</h2><div class="crit">${v.txt}</div>`;return}
 if(v)h+=`<div class="verd"><p><b class="v${v.q}">${VT[v.q]}</b> : ${dot(v.did.toLowerCase())}</p><details><summary>Voir la critique</summary><div class="crit">${v.txt}</div></details>${U&&v.q>1&&!busy?'<div class="acts"><button id="undo">Reprendre mon coup</button></div>':''}</div>`;
 if(busy)h='<h2>Le coach regarde ton coup…</h2>';
 else if(G.net&&G.turn){const q=Z.seats[Z.g.turn],gone=!q.bot&&!online(q.id)&&Date.now()-N.t0>15000;h+=`<h2>${gone?`${q.name} ne répond plus`:`${q.name} réfléchit…`}</h2><p>${gone?'Sa page est fermée ou son téléphone est en veille. Attends son retour, ou laisse un Viking jouer ce coup à sa place.':Z.aide?'Le coach te conseillera à ton tour.':''}</p>${gone?'<div class="acts"><button id="sub">Faire jouer un Viking</button></div>':''}`}
 else if(G.cfg.coach==='sans')h+=G.turn?`<h2>${NAMES[G.turn]} réfléchit…</h2>`:G.t.length?`<h2>Bats ${value(G.t)}</h2><p>Avec ${pl(G.t.length,'carte')} ou ${G.t.length+1}. Sinon, passe.</p>`:'<h2>Pose une carte</h2><p>Ou toute ta main, si elle est d’une seule couleur ou d’un seul chiffre.</p>';
 else if(G.turn)h+=`<h2>${NAMES[G.turn]} réfléchit…</h2>${v?'':'<p>Regarde ce que les autres reprennent : ça te dit quelle couleur ou quel chiffre ils gardent.</p>'}`;
 else if(G.cfg.coach==='apres'&&!hint)h+=G.exo?`<h2>${G.exo==='engage'?'Travaille ton engage':'Trouve le meilleur coup'}</h2><p>${EX[G.exo][1]||(G.t.length?`${G.last?NAMES[G.last]+' a':'Tu as'} posé ${value(G.t)}. Choisis tes cartes, ou passe.`:'Tout le monde a passé : c’est toi qui ouvres.')}</p>${G.exo==='coup'?'<div class="acts"><button id="skip">Autre tirage</button></div>':''}`:'<h2>Joue ton coup</h2><p>Je le critique ensuite, avant que les autres jouent.</p><div class="acts"><button id="hint">Voir le conseil</button></div>';
 else if(!A)h+='<h2>Le coach réfléchit…</h2><p>Je simule la suite de la manche.</p>';
 else h+=`<h2>${A[0].play.length?(A[0].play.length===G.h[0].length?'Pose tout !':'Je te conseille de jouer'):'Je te conseille de passer'}</h2>${advice(view(0),A,G.phase==='play'&&!G.exo?'<div class="acts"><button id="doit">Faire ce coup</button></div>':'')}${opts(A,view(0))}</div>`;
 $('coach').innerHTML=h}
const tipOn=()=>A&&!busy&&G.turn===0&&(G.phase==='play'||G.phase==='pick')&&(G.cfg.coach==='avant'||hint);
const srt=()=>G.cfg.coach==='sans'&&sort==='fam'?'col':sort;
function order(){const h=G.h[0],so=srt();if(so==='val')return[h.slice().sort((a,b)=>val(b)-val(a)||a-b)];const g={};if(so==='col'){for(const c of h)(g[col(c)]=g[col(c)]||[]).push(c);return Object.values(g).map(desc)}return cover(h)}
function drawDock(){const cr=G.phase==='crit',my=G.turn===0&&!busy&&!cr,s=G.sel,P=my?plays(G.h[0],G.t):[],k=s.slice().sort().join(),ok=P.some(p=>p.slice().sort().join()===k),t=G.t;
 let m='';if(my&&s.length&&!ok)m=s.length>1&&!same(s)?'Il faut la même couleur ou le même chiffre':!t.length?'Pour ouvrir : une seule carte, ou toute ta main si tout va ensemble':s.length<t.length||s.length>t.length+1?`Il faut ${t.length} ou ${t.length+1} cartes`:`${value(s)} ne bat pas ${value(t)}`;
 const nf=fam(G.h[0]),ls={fam:'groupes',col:'couleurs',val:'chiffres'};
 $('dockin').innerHTML=`<div class="inf"><span aria-live="polite">${m||`${pl(G.h[0].length,'carte')}${G.cfg.coach==='sans'?'':` en ${gr(nf)}`}${G.exo?'':`, ${G.score[0]} pt${G.score[0]>1?'s':''}`}`}</span><button id="sort">Tri : ${ls[srt()]}</button></div><div class="hand">${order().map((g,j)=>g.map((c,i)=>card(c,(j&&!i?'gap':'')+(tipOn()&&A[0].play.includes(c)&&!s.includes(c)?' adv':''),`id="h${c}" data-h="${c}" aria-pressed="${s.includes(c)}" ${G.phase==='pick'?'disabled':''}`,'button')).join('')).join('')}</div><div class="btns">${cr?`<button id="redo">${G.exo?'Réessayer':'Rejouer ce coup'}</button><button class="go" id="cont">${G.exo?'Exercice suivant':'Continuer'}</button>`:G.phase==='pick'?'<button id="back">Annuler</button><span></span>':`${G.exo==='engage'?'<button id="skip">Autre tirage</button>':`<button id="pass" ${my&&t.length?'':'disabled'}>Passer</button>`}<button class="go" id="play" ${ok?'':'disabled'}>${s.length?`Jouer ${value(s)}`:my?'Choisis':'Patiente…'}</button>`}${G.exo&&!cr&&G.phase!=='pick'?'<button id="hint">Réponse</button>':''}${G.cfg.coach==='sans'||cr||G.exo||G.net?'':`<button id="undo2" ${U&&!busy?'':'disabled'}>Retour</button>`}</div>`}
/* le bilan de fin de manche va avec l'aide : rien en mode sans aide */
const aidee=()=>G.cfg.coach!=='sans';
function drawOver(){const f=G.phase==='fin',mn=Math.min(...G.score),w=G.score.map((s,i)=>s===mn?i:-1).filter(i=>i>=0);
 $('overin').innerHTML=`<h2>${f?(w.includes(0)?(w.length>1?'Victoire partagée !':'Tu gagnes la partie !'):`${w.map(i=>NAMES[i]).join(' et ')} ${w.length>1?'gagnent':'gagne'} la partie`):G.win?`${NAMES[G.win]} finit la manche`:'Tu finis la manche !'}</h2><p>${aidee()&&G.tot?`Le coach approuve ${G.ok} de tes ${pl(G.tot,'décision')} depuis le début de la partie.`:''}</p>
 <div style="margin-top:12px">${G.score.map((s,i)=>[s,i]).sort((a,b)=>a[0]-b[0]).map(([s,i])=>`<div class="res ${i?'':'me'}"><span class="rav">${i?(G.net?avatar(Z.seats[(i+mySeat())%G.n]?.l):face(i)):avatar(ME.look)}${s===mn&&f?CROWN:''}</span><b>${NAMES[i]}</b><div class="row">${G.h[i].length?desc(G.h[i]).map(c=>card(c)).join(''):'Main vide'}</div><b>${s} pt${s>1?'s':''}</b></div>`).join('')}</div>
 <div class="acts"><button class="go" id="next">${f?(G.net?'Rejouer ensemble':'Nouvelle partie'):'Manche suivante'}</button>${U?'<button id="undo">Reprendre mon dernier coup</button>':''}${aidee()&&G.log?.length?'<button id="rev">Voir le bilan de mes coups</button>':''}${G.net?Z.seats.filter(x=>!x.bot&&x.id!==N.id&&!friendId(x.id)&&!ME.out.some(o=>o.id===x.id)).map(x=>`<button data-af="${x.id}">Ajouter ${x.name} en ami</button>`).join(''):'<button id="set">Joueurs et réglages</button>'}</div>${aidee()&&G.rev?.length?revs():''}`}
function revs(){const e=G.rev.filter(x=>x.q>1);return`<div class="revs"><h2>${e.length?`${pl(e.length,'coup')} à revoir`:'Aucune erreur notable !'}</h2><p>${G.rev.length-e.length} bons coups sur ${G.rev.length} dans cette manche.</p>${e.map(x=>`<div><div class="row"><b>Ta main&nbsp;</b>${cover(x.v.hand).flat().map(c=>card(c)).join('')}</div><div class="row"><b>Centre&nbsp;</b>${x.v.t.length?desc(x.v.t).map(c=>card(c)).join(''):'vide'}</div><p><b class="v${x.q}">${x.q===3?'Erreur':'Imprécis'}</b> : ${x.did.toLowerCase()}.</p><details><summary>Voir la critique</summary><div class="crit">${x.txt}</div></details></div>`).join('')}</div>`}
function draw(){drawExo();$('modeline').textContent=G.exo?`Exercice, ${pl(G.n,'joueur')}`:`${pl(G.n,'joueur')}${G.n===2?' (4 couleurs)':''}, niveau ${G.net?LV[G.cfg.level].toLowerCase():nivMot(nivMoy([...Array(G.cfg.opp)].map((_,i)=>lvDe(G.cfg,i)))).toLowerCase()}${CO[G.cfg.coach]}`;const fo=document.activeElement?.id,ov=G.phase==='over'||G.phase==='fin';drawFoes();drawMid();$('over').hidden=!ov;$('dock').hidden=ov;$('coach').closest('section').hidden=ov;if(ov)drawOver();else{drawCoach();drawDock()}if(fo)$(fo)?.focus({preventScroll:true});odinFx();
 const pk=G.phase==='pick';tour($('dock'),ov||G.exo||busy||G.phase==='crit'?'':G.turn===0||pk?'moi':'attente',pk?'Reprends une carte':G.t.length?'À toi de jouer':'À toi d’ouvrir',G.phase+G.out.length+':'+G.pass+':'+G.t.join())}
const back=()=>{if(!U)return;G=JSON.parse(U);U=null;G.sel=[];G.phase='play';G.verd=null;flow()};
$('jeu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const i=b.id;
 if(b.dataset.h){const c=+b.dataset.h;G.sel=G.sel.includes(c)?G.sel.filter(x=>x!==c):[...G.sel,c];drawDock();$(i)?.focus({preventScroll:true})}
 else if(b.dataset.take)mine({play:G.sel.slice(),pick:+b.dataset.take});
 else if(i==='play'){if(!G.t.length||G.sel.length===G.h[0].length)mine({play:G.sel.slice(),pick:-1});else if(G.t.length===1)mine({play:G.sel.slice(),pick:G.t[0]});else{G.phase='pick';draw();$('mid').scrollIntoView({block:'center'})}}
 else if(i==='pass')mine({play:[],pick:-1});else if(i==='back'){G.phase='play';draw()}
 else if(i==='doit'&&A)mine(A[0]);else if(i==='hint'){hint=true;if(G.exo)G.seen=1;drawCoach();drawDock()}
 else if(i==='sort'){sort={fam:'col',col:'val',val:G.cfg.coach==='sans'?'col':'fam'}[srt()];save();drawDock()}
 else if(i==='undo'||i==='undo2')back();
 else if(b.dataset.af)askSeat(b.dataset.af);else if(i==='rev')review();else if(i==='skip')newExo(G.exo);else if(i==='cont'&&G.exo){scrollTo({top:0});newExo(G.exo)}else if(i==='cont'){const a=G.pend;G.pend=null;G.phase='play';apply(a);scrollTo({top:0});flow()}else if(i==='redo'){redo();scrollTo({top:0});flow()}
 else if(i==='set')openCfg();
 else if(i==='sub'){const id=run;b.disabled=true;botMove(view(G.turn),lvSiege(Z.g.turn),()=>id===run).then(a=>{if(a&&id===run){apply(a);sendG()}})}
 else if(i==='next'&&G.net){if(G.phase==='fin')commit({phase:'lobby',g:null,k:Z.k+1});else netDeal(false)}
 else if(i==='next'){if(G.phase==='fin')openCfg();else{G.starter=(G.starter+1)%G.n;G.hand++;newHand()}}});
const seg=(k,l,o)=>`<fieldset><legend>${l}</legend><div class="seg">${o.map(([v,t])=>`<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${String(cfg[k])===String(v)}">${t}</button>`).join('')}</div></fieldset>`;
const drawCfg=()=>{const n=cfg.opp+1,st=S[cfg.level];$('cfg').innerHTML=`<fieldset><legend>Joueurs</legend><div class="step"><span>${n} : toi et ${NAMES.slice(1,n).join(', ')}</span><span style="white-space:nowrap;flex:none"><button type="button" id="pm" data-p="-1" aria-label="Retirer un joueur" ${n<3?'disabled':''}>−</button> <b>${n}</b> <button type="button" id="pp" data-p="1" aria-label="Ajouter un joueur" ${n>5?'disabled':''}>+</button></span></div>${n===2?`<p class="fine">${DUO}</p>`:''}</fieldset>`
 +nivH(cfg,'Facile : ils se trompent souvent. Moyen : ils organisent bien leur main. Difficile : ils jouent comme ton coach.')
 +seg('coach','Aide',[['avant','Aide avant'],['apres','Critique après'],['sans','Aucune']])+`<p class="fine">${{avant:'Le coach donne le meilleur coup, les risques et les chiffres avant que tu joues. Bilan en fin de manche.',apres:'Tu joues d’abord. Le jeu s’arrête et le coach critique ton coup, chiffres à l’appui. Bilan en fin de manche.',sans:'Ni conseil, ni retour en arrière, ni bilan.'}[cfg.coach]}${cfg.coach==='sans'&&st?` Ton record à ce niveau : ${pl(st[0],'victoire')} sur ${pl(st[1],'partie')}.`:''}</p>`
 +seg('goal','Fin de partie',[[10,'10 pts'],[15,'15 pts'],[20,'20 pts']])+(G&&n!==G.n?'<p class="fine"><b>Avec « Appliquer », les joueurs changent à la prochaine manche.</b> Un nouveau venu part avec le score moyen.</p>':'')};
const openCfg=()=>{old={...cfg};if(G)cfg={...G.cfg};drawCfg();$('dlg').showModal()};
$('cfg').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(tcfg)return tcfgClick(b);if(b.dataset.lv){nivMet(cfg,b.dataset);drawCfg();return nivFoc(b,$('cfg'))}const k=b.dataset.k,i=b.id;if(b.dataset.p)cfg.opp+=+b.dataset.p;else cfg[k]=k==='coach'?b.dataset.v:+b.dataset.v;drawCfg();(i?$(i):document.querySelector(`[data-k="${k}"][aria-pressed=true]`))?.focus()};
$('new').onclick=()=>GT[tab]==='odin'?openCfg():openTcfg();$('dlg').onclose=()=>{tcfg=null};$('dlg').oncancel=()=>{cfg=old||cfg};$('cancel').onclick=()=>{cfg=old||cfg;$('dlg').close()};
$('start').onclick=()=>{if(tcfg)return tcfgStart();$('dlg').close();show('jeu');newGame();scrollTo(0,0)};
$('use').onclick=()=>{if(tcfg)return tcfgUse();$('dlg').close();show('jeu');if(G.phase==='crit')redo();G.cfg={...cfg};if(cfg.coach==='sans'){U=null;G.verd=null}G.sel=[];if(G.phase==='pick')G.phase='play';flow()};
/* quel jeu pour quel écran */
const GT={jeu:'odin',exo:'odin',main:'odin',regles:'odin',cab:'cabanga',cabr:'cabanga',pap:'papayoo',papr:'papayoo',bel:'belote',belr:'belote',tar:'tarot',tarr:'tarot'},TB=['cab','pap','bel','tar'];
function show(t){const c=t==='exo'||t==='net'?t:'jeu';if(c!==ctx){Gs[ctx]=G;G=Gs[c];ctx=c;run++;U=null;busy=false;A=null;names();if(N)hi()}tab=t;for(const x of['main','regles','hub','cabr','papr','belr','tarr','aide','msg'])$(x).hidden=x!==t;netShow();
 for(const[x,g]of Object.entries(GT)){const b=$('t-'+x);b.hidden=g!==GT[t];b.setAttribute('aria-selected',x===t)}try{sessionStorage.setItem('ecran',t)}catch(e){}save()}
function go(x){const was=tab;if(was==='net'&&x!=='net'&&(!ME.name||edit)&&$('nname').value.trim())profOk(true);show(x);scrollTo(0,0);if(x==='hub')return hubDraw();if(x==='aide')return aideDraw();if(x==='msg')return mDraw();if(TB.includes(x))return soloOpen(GT[x]);if(x===was)return;if(x==='exo'){if(G)flow();else newExo('engage')}else if(x==='jeu'){if(G)flow();else newGame()}else if(x==='net'){if(TN)tableOpen(TN);else if(G)flow();else netDraw()}}
for(const x of Object.keys(GT))$('t-'+x).onclick=()=>go(x);$('home').onclick=()=>{if(tab==='msg'&&mRetour())return;go('hub')};
/* ---- exercices : une position tirée au sort, un coup, une note ---- */
const EX={engage:['Mon engage','Tu ouvres la manche avec 9 cartes. Laquelle poses-tu ?'],coup:['Meilleur coup','']};
async function newExo(kind,n=(G&&G.exo?G.n:(Gs.jeu?Gs.jeu.n:4))){const id=++run;await ready;if(id!==run)return;U=null;const c={opp:n-1,level:1,coach:'apres',goal:999};
 const fresh=()=>{const d=shuffle(deck(n));G={exo:kind,n,cfg:c,score:Array(n).fill(0),h:[...Array(n)].map((_,i)=>d.slice(i*9,i*9+9)),t:[],pass:0,turn:kind==='engage'?0:Math.random()*n|0,known:[...Array(n)].map(()=>[]),out:[],pt:[],say:Array(n).fill(''),sel:[],phase:'play',verd:null,rev:[],log:[],ok:0,tot:0};G.last=G.starter=G.turn};
 const list=m=>{const v=view(G.turn);return E?read(v,setup(v,m,null)):actions(v.hand,v.t).slice(0,m).map(a=>({...a,u:-a.s/4}))};
 for(let t=0;t<120;t++){fresh();if(kind==='coup'){let k=2+Math.random()*22|0,g=0;while(G.phase==='play'&&g++<120&&(k-->0||G.turn)){const l=list(3);apply(Math.random()<.15?l[Math.random()*l.length|0]:l[0])}if(G.phase!=='play'||G.turn||(!G.t.length&&Math.random()<.7)||G.h[0].length<3)continue}
  /* on garde les positions où le choix compte vraiment */
  const l=list(12),w=l[0].play.length===G.h[0].length;if(w?Math.random()<.9:l.length<4||l[0].u-l[1].u<.06||l[0].u-l[Math.min(4,l.length-1)].u<.3)continue;break}
 if(G.phase!=='play'||G.turn){fresh();G.turn=G.last=0}flow()}
const exoStat=k=>S[k]||(S[k]={n:0,sum:0,run:0,best:0});
function drawExo(){if(G?.net){$('nbar').innerHTML=netBar();return}if(!G?.exo)return;const st=exoStat(G.exo);$('exobar').innerHTML=`<div class="seg">${Object.entries(EX).map(([k,x])=>`<button id="ex-${k}" data-x="${k}" aria-pressed="${k===G.exo}">${x[0]}</button>`).join('')}</div><div class="step"><span>${st.n?`Moyenne ${pts(st.sum/st.n)}/10 sur ${pl(st.n,'exercice')}. Série : ${st.run}, record ${st.best}.`:'Seul ton premier essai est noté.'}${G.n===2?' 4 couleurs, sans rose ni noir.':''}</span><span style="white-space:nowrap;flex:none"><button id="xm" data-j="-1" aria-label="Retirer un joueur" ${G.n<3?'disabled':''}>−</button> <b>${G.n}</b> <button id="xp" data-j="1" aria-label="Ajouter un joueur" ${G.n>5?'disabled':''}>+</button></span></div>`}
$('nbar').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.n==='share')shareIt(b);else if(b.dataset.n==='rules'){go(RULE[Z?.game||'odin'])}else if(N.sure)leave();else{N.sure=1;$('nbar').innerHTML=netBar();setTimeout(()=>{if(N){N.sure=0;if(!$('nbar').hidden)$('nbar').innerHTML=netBar()}},4000)}};
$('exobar').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.x)newExo(b.dataset.x);else if(b.dataset.j)newExo(G.exo,G.n+ +b.dataset.j)};
/* vraie main */
const of=k=>Object.keys(R.st).filter(c=>R.st[c]===k).map(Number);
function drawR(){const n=R.cnt.length+1,mx=n===2?36:54;$('duo').hidden=n!==2;$('mode').innerHTML=[['m','Ma main'],['c','Au centre'],['x','Déjà défaussées']].map(([k,t])=>`<button data-m="${k}" aria-pressed="${R.mode===k}">${t}</button>`).join('');
 $('grid').innerHTML=[...Array(mx).keys()].map(c=>`<button id="g${c}" class="k${col(c)} ${R.st[c]||''}" style="--k:var(--c${col(c)})" data-c="${c}" aria-label="${nm(c)}${{m:', dans ma main',c:', au centre',x:', défaussée'}[R.st[c]]||''}">${val(c)}</button>`).join('');
 const m=of('m'),c=of('c');$('here').innerHTML=`<div><b>Ma main (${m.length})</b><div class="row">${m.length?cover(m).flat().map(x=>card(x)).join(''):'Touche tes cartes dans la grille.'}</div></div><div><b>Au centre${c.length?` : ${value(c)}`:''}</b><div class="row">${c.length?desc(c).map(x=>card(x)).join(''):'Vide : c’est toi qui ouvres le tour.'}</div></div>`;
 $('cnt').innerHTML=R.cnt.map((k,i)=>`<div class="step"><span>Adversaire ${i+1}</span><span><button data-i="${i}" data-d="-1" aria-label="Moins">−</button> <b>${k}</b> <button data-i="${i}" data-d="1" aria-label="Plus">+</button></span></div>`).join('')+`<div class="acts"><button id="add" ${n>5?'disabled':''}>Ajouter un joueur</button><button id="rem" ${n<3?'disabled':''}>Retirer un joueur</button></div>`;save()}
const stale=()=>{R.ans=null;R.job=(R.job||0)+1;$('ans').innerHTML=''};
$('main').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,i=b.id;
 if(d.m){R.mode=d.m;drawR()}
 else if(d.c){const c=d.c;if(R.st[c]===R.mode)delete R.st[c];else{if(R.mode==='m'&&of('m').length>=9)return void($('ans').textContent='Ta main ne peut pas dépasser 9 cartes.');R.st[c]=R.mode}stale();drawR();$(i)?.focus({preventScroll:true})}
 else if(d.d){R.cnt[d.i]=Math.max(1,Math.min(9,R.cnt[d.i]+ +d.d));stale();drawR()}
 else if(i==='add'){R.cnt.push(9);stale();drawR()}
 else if(i==='rem'){R.cnt.pop();if(R.cnt.length===1)for(const c in R.st)if(c>35)delete R.st[c];stale();drawR()}
 else if(i==='clr'){R.st={};R.cnt=R.cnt.map(()=>9);stale();drawR()}
 else if(i==='ana'){const h=of('m'),t=of('c'),n=R.cnt.length+1;if(!h.length||(t.length&&!same(t))){$('ans').innerHTML=`<p>${h.length?'Les cartes du centre doivent partager une couleur ou un chiffre.':'Indique d’abord les cartes de ta main.'}</p>`;return}
  stale();const j=R.job;$('ans').innerHTML='<h2>Je calcule…</h2>';const v={n,hand:h,t,last:t.length?n-1:0,pass:0,counts:R.cnt.slice(),known:R.cnt.map(()=>[]),out:of('x'),real:1},r=await think(v,{ms:2500,max:6000,alive:()=>j===R.job});if(!r||j!==R.job)return;R.ans=r[0];
  $('ans').innerHTML=`<h2>${act(r[0])}</h2>${r[0].play.length&&r[0].play.length<h.length?'<div class="acts"><button id="done">J’ai joué ce coup</button></div>':''}${advice(v,r)}${opts(r,v)}</div>`;$('ans').scrollIntoView({block:'nearest'})}
 else if(i==='done'&&R.ans){for(const c of of('c'))R.st[c]='x';for(const c of R.ans.play)R.st[c]='x';if(R.ans.pick>=0)R.st[R.ans.pick]='m';R.mode='c';stale();drawR();$('ans').innerHTML='<p>Ta main est à jour. Au prochain tour, indique les nouvelles cartes du centre.</p>'}});
const C=(c,v)=>c*9+v-1,ex=(a,t)=>`<div class="ex"><div class="row">${a.map(x=>card(x)).join('')}</div><span>${t}</span></div>`;
$('rul').innerHTML='<h3>Former un nombre</h3>'+ex([C(3,8),C(3,4),C(3,2)],'Même couleur : les chiffres se rangent du plus grand au plus petit, donc 842.')+ex([C(0,6),C(2,6)],'Même chiffre : cela fait 66.')+'<h3>Ton tour</h3><p>Joue une valeur plus haute que le centre, avec autant de cartes ou une de plus. Puis reprends une carte de l’ancien centre ; les autres sont défaussées. Sinon, passe.</p>'+ex([C(1,9)],'Au centre : 9. Une seule carte ne peut plus le battre.')+ex([C(4,2),C(4,1)],'Deux cartes, 21 : ça passe ! Tu reprends le 9.')+'<h3>Fin du tour</h3><p>Quand tous les autres passent à la suite, le centre est vidé. La dernière personne à avoir joué ouvre avec une seule carte, ou pose toute sa main si elle est d’une seule couleur ou d’un seul chiffre.</p>';
