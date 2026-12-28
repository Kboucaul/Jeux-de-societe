/* ==== Tarot ==== règlement officiel de la Fédération Française de Tarot, de 3 à 5 joueurs.
   Carte : 0 à 55 = couleur*14 + (valeur-1), valeurs 1 à 10 V C D R ; 56 à 76 = atouts 1 à 21 ; 77 = Excuse. Points comptés en demis. */
const TAR=(()=>{
const EX=77,NB=[0,0,0,24,18,15],CH=[0,0,0,6,6,3],PO=[0,0,0,[13,15,18],[10,13,15],[8,10,13]],PV=[20,30,40],MU=[0,1,2,4,6],BE=[112,102,82,72],CT=['Passe','Petite','Garde','Garde sans le chien','Garde contre le chien'];
const su=x=>x<56?x/14|0:x<77?4:5,rk=x=>x<56?x%14+1:x<77?x-55:0,p2=x=>x===EX||x===56||x===76?9:x>55?1:rk(x)>10?(rk(x)-10)*2+1:1,bt=x=>x===EX||x===56||x===76;
const mix=PLI.mix,id=()=>Math.random().toString(36).slice(2,10).toUpperCase(),OPT={po:1,pb:1,ch:1};
const petitSec=h=>h.includes(56)&&!h.some(x=>x>56);
function deal(n,prev,goal=4,op){const dl=prev?(prev.dealer+1)%n:Math.random()*n|0,k=NB[n];let d,H;do{d=mix([...Array(78).keys()]);H=[...Array(n)].map((_,i)=>d.slice(i*k,i*k+k))}while(H.some(petitSec));
 return{id:id(),n,goal,op:{...OPT,...(prev?.op||{}),...(op||{})},score:prev?prev.score.slice(0,n):Array(n).fill(0),hand:H,dog:d.slice(n*k),bids:Array(n).fill(-1),pr:-1,ct:0,roi:-1,par:-1,vu:0,ec:[],ea:[],ann:0,dealer:dl,turn:(dl+1)%n,phase:'mise',st:0,round:prev?prev.round+1:1,trick:[],last:null,out:[],voids:Array(n).fill(0),mt:Array(n).fill(22),tk:[0,0],nk:[0,0],bo:[0,0],xc:-1,po:[],pb:-1,gain:null,det:null,pas:0}}
const todo=g=>['mise','appel','chien','play'].includes(g.phase)?[g.turn]:[];
const camp=(g,p)=>p===g.pr||p===g.par?0:1;
const best=tr=>{let w=null;for(const t of tr){if(t[1]===EX)continue;if(!w||(su(t[1])===su(w[1])?rk(t[1])>rk(w[1]):su(t[1])===4))w=t}return w};
function legal(g,p){const h=g.hand[p],w=best(g.trick);if(!w){if(g.n===5&&g.roi>=0&&g.out.length<5&&!g.trick.some(t=>t[1]!==EX)){const l=h.filter(x=>su(x)!==su(g.roi)||x===g.roi);return l.length?l:h}return h}
 const s=su(g.trick.find(t=>t[1]!==EX)[1]),e=h.includes(EX)?[EX]:[],f=h.filter(x=>su(x)===s),mt=l=>{if(su(w[1])!==4)return l;const u=l.filter(x=>x>w[1]);return u.length?u:l};if(f.length)return[...(s===4?mt(f):f),...e];const a=h.filter(x=>su(x)===4);return a.length?[...mt(a),...e]:h}
/* rois à appeler : ceux qu'on n'a pas ; avec les quatre rois, une dame, puis un cavalier */
const appels=h=>{for(const r of[14,13,12,11]){const l=[0,1,2,3].map(s=>s*14+r-1).filter(x=>!h.includes(x));if(l.length)return l}return[13]};
/* écart permis : ni roi ni bout, un atout seulement s'il n'y a pas assez d'autres cartes */
const libres=h=>h.filter(x=>x<56&&rk(x)<14),ecartOk=(h,c,k)=>{if(c.length!==k||new Set(c).size!==k||!c.every(x=>h.includes(x)))return false;const l=libres(h),a=c.filter(x=>x>55);return c.every(x=>l.includes(x)||x>56&&x<76)&&a.length===Math.max(0,k-l.length)};
const poignee=(g,p)=>{const h=g.hand[p].filter(x=>x>55);let l=-1;PO[g.n].forEach((v,i)=>{if(h.length>=v)l=i});if(l<0)return null;const k=PO[g.n][l],a=h.filter(x=>x!==EX).sort((a,b)=>a-b);
 const o=[...a.filter(x=>x!==56&&x!==76),...a.filter(x=>x===76),...a.filter(x=>x===56)],c=o.slice(0,k);if(c.length<k)c.push(EX);return{l,cards:c.sort((a,b)=>a-b)}};
function lance(g,ch){g.phase='play';g.ann=ch?1:0;g.turn=ch?g.pr:(g.dealer+1)%g.n;return g}
function apresMise(g){if(g.n===5){g.phase='appel';g.turn=g.pr;return g}return chien(g)}
function chien(g){if(g.ct<=2){g.phase='chien';g.turn=g.pr;g.hand[g.pr].push(...g.dog);if(g.roi>=0&&g.dog.includes(g.roi))g.vu=1;return g}if(g.op.ch){g.phase='chien';g.turn=g.pr;return g}return lance(g,0)}
/* le contrat : tout est compté en demi-points, le demi restant va au camp gagnant */
function marque({a2,bo,n,ct,pb=-1,po=0,ann=0,nk=[1,1],op=OPT}){const need=BE[Math.min(3,bo)];let d=a2-need;if(d%2)d+=d>0?1:-1;const ok=d>=0,df=Math.abs(d)/2,sg=ok?1:-1,m=MU[ct],base=sg*(25+df)*m,petit=pb<0?0:(pb?-10:10)*m,ch=!nk[1]?(ann?400:200):(ann?-200:0)+(!nk[0]?-200:0);return{x:base+petit+sg*po+ch,ok,df,need:need/2,base,petit,po:sg*po,ch}}
const parts=(x,g)=>[...Array(g.n)].map((_,q)=>q===g.pr?x*(g.n===5?(g.par>=0?2:4):g.n-1):q===g.par?x:-x);
function act(g0,p,a){const g=structuredClone(g0);if(!todo(g).includes(p))return null;g.st++;const k=CH[g.n];
 if(g.phase==='mise'){const mx=Math.max(0,...g.bids),b=a.b|0;if(b<0||b>4||b&&b<=mx)return null;g.bids[p]=b;if(b){g.pr=p;g.ct=b}if(g.bids.every(x=>x>=0)||b===4)return g.pr<0?{...deal(g.n,{...g,round:g.round-1},g.goal,g.op),pas:1}:apresMise(g);g.turn=(p+1)%g.n;return g}
 if(g.phase==='appel'){if(!appels(g.hand[p]).includes(a.r))return null;g.roi=a.r;const q=g.hand.findIndex(h=>h.includes(a.r));g.par=q===p?-1:q;return chien(g)}
 if(g.phase==='chien'){if(g.ct<=2){if(!ecartOk(g.hand[p],a.cards,k))return null;g.ec=a.cards.slice();g.ea=a.cards.filter(x=>x>55);g.hand[p]=g.hand[p].filter(x=>!a.cards.includes(x))}return lance(g,g.op.ch&&a.ch)}
 if(!legal(g,p).includes(a.c))return null;const c=a.c,tr=g.trick,n=g.n;
 if(a.po&&g.op.po&&g.hand[p].length===NB[n]&&!g.po.some(y=>y[0]===p)){const y=poignee(g,p);if(y)g.po.push([p,y.l,y.cards])}
 const w0=best(tr);if(w0&&c!==EX){const s=su(tr.find(t=>t[1]!==EX)[1]);if(su(c)!==s){g.voids[p]|=1<<s;if(su(c)!==4)g.voids[p]|=16}if(su(c)===4&&su(w0[1])===4&&c<w0[1])g.mt[p]=Math.min(g.mt[p],rk(w0[1]))}
 if(c===g.roi)g.vu=1;g.hand[p]=g.hand[p].filter(x=>x!==c);tr.push([p,c]);g.out.push(c);if(tr.length<n){g.turn=(p+1)%n;return g}
 const fin=!g.hand[p].length,xt=tr.find(t=>t[1]===EX);let w=best(tr)[0],q=camp(g,w);const xq=xt?camp(g,xt[0]):-1;
 if(fin&&xt&&!g.nk[1-xq]&&tr[0]===xt){w=xt[0];q=xq} /* chelem : l'Excuse menée en dernier fait le pli */
 let v=0;for(const[,x]of tr)if(x!==EX){v+=p2(x);if(bt(x))g.bo[q]++}g.nk[q]++;g.tk[q]+=v;
 if(xt){if(fin&&g.nk[1-xq]){g.tk[1-xq]+=9;g.bo[1-xq]++}else{g.bo[xq]++;g.xc=xq;if(xq===q)g.tk[q]+=9;else{g.tk[xq]+=8;g.tk[q]++}}}
 if(g.op.pb&&tr.some(t=>t[1]===56)){if(fin)g.pb=q;else if(g.hand.every(h=>h.length===1)&&g.hand.some(h=>h[0]===EX))g.pp=q}
 g.last={cards:tr,win:w,pts:v+(xt?9:0)};g.trick=[];g.turn=w;
 if(fin){if(xt&&g.pp!==undefined&&!g.nk[1-g.pp]&&xq===g.pp)g.pb=g.pp;delete g.pp;
  for(const c0 of[0,1])if(!g.nk[c0]&&g.xc===c0){const e=g.tk[c0];g.tk[c0]=0;g.tk[1-c0]+=e;g.bo[c0]--;g.bo[1-c0]++} /* un camp sans aucun pli perd aussi l'Excuse */
  const D=(g.ct<=2?g.ec:g.dog),dv=D.reduce((s,x)=>s+p2(x),0),dq=g.ct===4?1:0;g.tk[dq]+=dv;g.bo[dq]+=D.filter(bt).length;
  const m=marque({a2:g.tk[0],bo:g.bo[0],n,ct:g.ct,pb:g.pb,po:g.po.reduce((s,y)=>s+PV[y[1]],0),ann:g.ann,nk:g.nk});g.det={...m,ok:m.ok?1:0,bo:g.bo[0],a2:g.tk[0]};g.gain=parts(m.x,g);g.score=g.score.map((s,i)=>s+g.gain[i]);g.phase=g.round>=g.goal?'fin':'over'}return g}
/* ce que sait le joueur p, et rien d'autre */
function know(g,p){const me=p===g.pr,sees=g.vu||p===g.par||(me&&g.par<0&&g.roi>=0&&(g.hand[p].includes(g.roi)||g.out.includes(g.roi)));return{p,n:g.n,ph:g.phase,op:g.op,hand:g.hand[p].slice(),cnt:g.hand.map(h=>h.length),bids:g.bids.slice(),pr:g.pr,ct:g.ct,roi:g.roi,par:sees?g.par:-2,vu:g.vu,dog:g.ct<=2&&g.ct>0&&(g.phase==='chien'||g.phase==='play')?g.dog.slice():[],ec:me?g.ec.slice():[],ea:g.ea.slice(),ann:g.ann,dealer:g.dealer,turn:g.turn,trick:g.trick.map(t=>t.slice()),out:g.out.slice(),voids:g.voids.slice(),mt:g.mt.slice(),tk:g.tk.slice(),nk:g.nk.slice(),bo:g.bo.slice(),po:g.po.map(y=>[y[0],y[1],y[2].filter(x=>!g.out.includes(x))])}}
const P=[0,1,2,3,4].map(s=>{const t=Array(22).fill(0);for(let r=0;r<(s<4?14:21);r++)t[r]=p2(s*14+r);return t}),code=x=>x===EX?PLI.X:su(x)<<5|rk(x)-1,inv=c=>c===PLI.X?EX:(c>>5)*14+(c&31);
function etat(own,tm,o={}){const n=own.length,h=new Int32Array(n*5),R=new Int32Array(5);let ex=-1;own.forEach((l,q)=>{for(const x of l){if(x===EX){ex=q;continue}const s=su(x),b=1<<rk(x)-1;h[q*5+s]|=b;R[s]|=b}});return PLI.neuf({n,h,R,P,T:4,b:false,tm,ex,cnt:own.map(l=>l.length),...o})}
const equipes=(k,own,pr)=>{const tm=Array(k.n).fill(1);tm[pr]=0;if(k.n===5){if(k.par>=0)tm[k.par]=0;else if(k.par===-2){const q=own.findIndex(h=>h.includes(k.roi));if(q>=0)tm[q]=0}}return tm};
/* mains cachées pendant le jeu ; la dernière place est l'écart ou le chien */
function world(k){const n=k.n,me=k.p,pris=me===k.pr,ec=k.ct<=2,K=CH[n],fix=[...Array(n+1)].map(()=>[]),seen=new Set([...k.out,...k.hand,...k.ec]);for(const[q,,l]of k.po)if(q!==me)for(const x of l)if(!seen.has(x)){seen.add(x);fix[q].push(x)}
 if(ec&&!pris){for(const x of k.ea)if(!seen.has(x)){seen.add(x);fix[n].push(x)}for(const x of k.dog)if(!seen.has(x)&&(x>55||rk(x)===14)){seen.add(x);fix[k.pr].push(x)}}
 const u=[],dog=new Set(k.dog);for(let x=0;x<78;x++)if(!seen.has(x))u.push(x);const cap=k.cnt.map((c,q)=>q===me?0:Math.max(0,c-fix[q].length));cap.push(ec&&pris?0:K-fix[n].length);
 const own=PLI.range(u,cap,(q,x)=>{const s=su(x);if(q===n)return ec?(x>55||rk(x)===14||x===k.roi?0:dog.has(x)?2.2:rk(x)>10?1.4:1):1;if(s<5&&(k.voids[q]>>s&1))return 0;if(s===4&&rk(x)>k.mt[q])return 0;if(dog.has(x)&&!pris&&q!==k.pr)return 0;if(x===k.roi&&q===k.pr)return .02;return q===k.pr&&x>55?1.6:1}).map((l,q)=>q===me?k.hand.slice():[...l,...fix[q]]);
 const pile=pris&&ec?k.ec:own[n],mains=own.slice(0,n),tm=equipes(k,mains,k.pr);let tk=k.tk.slice(),bo=k.bo.slice(),nk=k.nk.slice();for(const[q,x]of k.trick)mains[q].push(x);
 const S=etat(mains,tm,{tk,nk,bo,t:k.trick.length?k.trick[0][0]:me});S.pile=pile;S.po=k.po.reduce((s,y)=>s+PV[y[1]],0);for(const[,x]of k.trick)PLI.put(S,code(x));return S}
const compte=(S,k,ct)=>{let a2=S.tk[0],bo=S.bo[0];if(ct!==4&&S.pile)for(const x of S.pile){a2+=p2(x);if(bt(x))bo++}return marque({a2,bo,n:k.n,ct,pb:k.op.pb?S.pb:-1,po:S.po||0,ann:k.ann||0,nk:S.nk})};
const fini=(S,k,me,pr,ct=k.ct)=>{const m=compte(S,k,ct),c=S.tm[me],seul=S.tm.filter(x=>!x).length===1,f=me===pr?(k.n===5?(seul?4:2):k.n-1):c===0?1:-1;return{u:m.x*f,win:m.ok===(c===0)?1:0,p:S.tk[c]/2}};
/* écarts plausibles : vider une ou deux couleurs, mettre à l'abri les points mal gardés */
function sets(h,k,roi=-1){const l=libres(h).filter(x=>x!==roi);if(l.length<k){const a=[...libres(h).filter(x=>x===roi),...h.filter(x=>x>56&&x<76).sort((a,b)=>a-b)];return[[...l,...a].slice(0,k)]}
 const by=[0,1,2,3].map(s=>h.filter(x=>su(x)===s)),R=s=>by[s].some(x=>rk(x)===14),val=x=>{const s=su(x);return p2(x)*(R(s)?.35:1.15)+(R(s)?-1.5:0)-by[s].length*.35},o=[],sig=new Set(),add=c=>{const q=c.slice().sort((a,b)=>a-b).join();if(c.length===k&&!sig.has(q)){sig.add(q);o.push(c)}};
 const M=[];for(let m=0;m<16;m++){let c=0,ok=true;for(let s=0;s<4;s++)if(m>>s&1){const z=l.filter(x=>su(x)===s);if(z.length!==by[s].length||!z.length)ok=false;c+=z.length}if(ok&&c<=k)M.push([m,PLI.pc(m),c])}M.sort((a,b)=>b[1]-a[1]||b[2]-a[2]);for(const[m]of M)add(l.slice().sort((a,b)=>(m>>su(b)&1?50:0)+val(b)-(m>>su(a)&1?50:0)-val(a)).slice(0,k));
 add(l.slice().sort((a,b)=>p2(b)-p2(a)).slice(0,k));return o}
/* roi à appeler : là où on est long sans le roi, avec la dame si possible */
const quelRoi=h=>appels(h).map(x=>[x,h.filter(y=>su(y)===su(x)).length*.6+(h.includes(su(x)*14+12)?2:0)+Math.random()*.01]).sort((a,b)=>b[1]-a[1]).map(y=>y[0]);
/* une donne imaginée où je prends */
function donne(k,x0){const n=k.n,seen=new Set([...k.hand,...(x0||[])]),u=[];for(let x=0;x<78;x++)if(!seen.has(x))u.push(x);mix(u);const own=[];let i=0;for(let q=0;q<n;q++)own.push(q===k.p?k.hand.slice():u.slice(i,i+=NB[n]));return[own,u.slice(i)]}
function essaiMise(k,w){const n=k.n,me=k.p,own=w[0].map(l=>l.slice()),dog=w[1],roi=n===5?w.roi:-1,kk={...k,roi,par:-2,ann:0},r=[];
 for(const avec of[1,0]){const H=own.map(l=>l.slice());let pile=dog;if(avec){H[me].push(...dog);pile=sets(H[me],CH[n],roi)[0];H[me]=H[me].filter(x=>!pile.includes(x))}const S=etat(H,equipes(kk,H,me),{t:(k.dealer+1)%n});S.pile=pile;S.po=0;PLI.joue(S);r.push(S)}
 return[0,fini(r[0],kk,me,me,1),fini(r[0],kk,me,me,2),fini(r[1],kk,me,me,3),fini(r[1],kk,me,me,4)]}
async function pour(max,ms,alive,f){const T0=performance.now();let t=T0;for(let i=0;i<max;i++){f(i);const n=performance.now();if(n-T0>ms&&i>10)break;if(n-t>12){await new Promise(r=>setTimeout(r));if(!alive())return false;t=performance.now()}}return true}
async function mises(k,{ms=700,max=200,alive=()=>true}={}){const L=[1,2,3,4].map(b=>({b,u:0,win:0,p:0,k:0})),mx=Math.max(0,...k.bids),roi=k.n===5?quelRoi(k.hand)[0]:-1;if(!await pour(max,ms,alive,()=>{const w=donne(k);w.roi=roi;const r=essaiMise(k,w);for(const a of L){a.u+=r[a.b].u;a.win+=r[a.b].win;a.p+=r[a.b].p;a.k++}}))return null;
 for(const a of L){a.u/=a.k;a.win/=a.k;a.p/=a.k}const W=L[1].win;let b=0;if(W>=.46)b=1;if(W>=.56&&L[1].u>0)b=2;if(L[2].win>=.68&&L[2].u>L[1].u*1.1)b=3;if(L[3].win>=.72&&L[3].u>L[2].u*1.1)b=4;if(b&&b<=mx)b=mx===1&&W>=.52?2:0;
 return[{b:0,u:0,win:W,p:0,k:L[0].k},...L].filter(a=>!a.b||a.b>mx).sort((x,y)=>(y.b===b)-(x.b===b)||y.u-x.u)}
async function ecarts(k,{ms=900,max=300,alive=()=>true,only=null}={}){const n=k.n,me=k.p;if(k.ct>2)return[{cards:[],ch:0,k:0,u:0,win:0,p:0}];const L=(only||sets(k.hand,CH[n],k.roi).slice(0,9)).map(cards=>({cards,ch:0})),seen=new Set(k.hand),u=[];for(let x=0;x<78;x++)if(!seen.has(x))u.push(x);
 return PLI.compare(L,()=>{mix(u);const own=[];let i=0;for(let q=0;q<n;q++)own.push(q===me?[]:u.slice(i,i+=NB[n]));return own},(w,a)=>{const H=w.map((l,q)=>q===me?k.hand.filter(x=>!a.cards.includes(x)):l),S=etat(H,equipes({...k,par:-2},H,me),{t:(k.dealer+1)%n});S.pile=a.cards;S.po=0;PLI.joue(S);return fini(S,k,me,me)},{ms,max,alive,coupe:[40]})}
async function rois(k,{ms=600,max=120,alive=()=>true}={}){const L=appels(k.hand).map(r=>({r}));return PLI.compare(L,()=>donne(k),(w,a)=>{w.roi=a.r;return essaiMise(k,w)[k.ct]},{ms,max,alive,coupe:[]})}
/* parmi des cartes équivalentes, on n'essaie que les extrêmes */
function utiles(l){const o=[];for(let s=0;s<4;s++){const b=l.filter(x=>su(x)===s&&rk(x)<11).sort((a,b)=>a-b);if(b.length)o.push(b[0]);if(b.length>1)o.push(b[b.length-1])}const a=l.filter(x=>su(x)===4).sort((a,b)=>a-b);return[...o,...l.filter(x=>x<56&&rk(x)>10||x===EX),...(a.length>7?[...a.slice(0,3),a[a.length>>1],...a.slice(-3)]:a)]}
async function think(k,o={}){if(k.ph==='mise')return mises(k,o);if(k.ph==='appel')return rois(k,o);if(k.ph==='chien')return ecarts(k,o);
 const g={n:k.n,roi:k.roi,out:k.out,hand:[],trick:k.trick};g.hand[k.p]=k.hand;const l=legal(g,k.p);if(l.length===1)return[{c:l[0],k:0,u:0,win:0,p:0}];const L=[...new Set([...utiles(l),...(o.c!==undefined&&l.includes(o.c)?[o.c]:[])])].map(c=>({c}));
 return PLI.compare(L,()=>world(k),(w,a)=>{const S=PLI.copy(w);S.pile=w.pile;S.po=w.po;if(!PLI.put(S,code(a.c)))PLI.joue(S);return fini(S,k,k.p,k.pr)},{coupe:[24,90],...o})}
async function bot(g,p,level,alive){const k=know(g,p);
 if(k.ph==='mise'){const r=await mises(k,{ms:300,max:[14,60,150][level],alive});return r&&{b:r[0].b}}
 if(k.ph==='appel'){if(level<2)return{r:level?quelRoi(k.hand)[0]:appels(k.hand)[Math.random()*appels(k.hand).length|0]};const r=await rois(k,{ms:350,alive});return r&&{r:r[0].r}}
 if(k.ph==='chien'){if(k.ct>2)return{cards:[],ch:0};const l=sets(k.hand,CH[g.n],k.roi);if(!level)return{cards:l[Math.random()*l.length|0],ch:0};if(level<2)return{cards:l[0],ch:0};const r=await ecarts(k,{ms:450,max:200,alive});return r&&{cards:r[0].cards,ch:0}}
 const l=legal(g,p),po=g.op.po&&g.hand[p].length===NB[g.n]&&poignee(g,p)?1:0;if(l.length===1)return{c:l[0],po};if(level===2){const r=await think(k,{ms:380,max:220,alive});return r&&{c:r[0].c,po}}
 if(level===0&&Math.random()<.35)return{c:l[Math.random()*l.length|0],po};const c=inv(PLI.pick(world(k),p));return{c:l.includes(c)?c:l.slice().sort((a,b)=>p2(a)-p2(b)||rk(a)-rk(b))[0],po}}
return{id:'tarot',EX,NB,CH,PO,PV,MU,CT,su,rk,p2,bt,deal,todo,camp,best,legal,appels,libres,ecartOk,poignee,act,know,think,bot,sets:(h,k)=>sets(h,k),marque,OPT}})();
