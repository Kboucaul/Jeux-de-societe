/* ==== Belote ==== quatre joueurs, deux équipes : 0 et 2 contre 1 et 3.
   Carte = couleur*8 + rang, rangs 7 8 9 10 V D R A ; couleurs pique, cœur, carreau, trèfle. */
const BEL=(()=>{
const su=x=>x>>3,rk=x=>x&7,NR=['7','8','9','10','V','D','R','A'];
const FA=[0,1,6,4,7,2,3,5],FP=[0,1,2,6,3,4,5,7],PA=[0,0,14,10,20,3,4,11],PP=[0,0,0,10,2,3,4,11]; /* force et points, à l'atout puis ailleurs */
const fo=(x,at)=>su(x)===at?FA[rk(x)]:FP[rk(x)],pt=(x,at)=>su(x)===at?PA[rk(x)]:PP[rk(x)];
const mix=PLI.mix,id=()=>Math.random().toString(36).slice(2,10).toUpperCase(),OPT={re:1,an:0,ca:1,co:0};
function deal(n,prev,goal=1000,op){const d=mix([...Array(32).keys()]),o={...OPT,...(prev?.op||{}),...(op||{})},dl=prev?(prev.dealer+1)%4:Math.random()*4|0,k=o.co?8:5;
 return{id:id(),n:4,goal,op:o,score:prev?prev.score.slice(0,4):[0,0,0,0],hand:[0,1,2,3].map(i=>d.slice(i*k,i*k+k)),dk:d.slice(4*k),up:o.co?-1:d[20],tour:1,bids:[],pr:-1,at:-1,val:0,co:1,sc:-1,dealer:dl,turn:(dl+1)%4,phase:'mise',st:0,round:prev?prev.round+1:1,trick:[],last:null,out:[],voids:[0,0,0,0],mt:[9,9,9,9],tk:[0,0],nk:[0,0],an:[],anT:-1,reb:-1,rb:0,lit:prev?.lit||0,gain:null,det:null,pas:0}}
const todo=g=>g.phase==='mise'||g.phase==='play'?[g.turn]:[];
const best=(tr,at)=>{let w=tr[0];for(const t of tr)if(su(t[1])===su(w[1])?fo(t[1],at)>fo(w[1],at):su(t[1])===at)w=t;return w};
function legal(g,p){const h=g.hand[p],tr=g.trick,at=g.at;if(!tr.length)return h;const s=su(tr[0][1]),w=best(tr,at),f=h.filter(x=>su(x)===s),over=l=>{if(su(w[1])!==at)return l;const u=l.filter(x=>fo(x,at)>fo(w[1],at));return u.length?u:l};
 if(f.length)return s===at?over(f):f;if((w[0]-p)%2===0)return h;const a=h.filter(x=>su(x)===at);return a.length?over(a):h}
/* annonces d'une main : carrés d'abord, puis suites. [joueur, sorte 3 4 5 suite ou 9 carré, carte haute, points, cartes] */
function annonces(h,p){const o=[],used=new Set();for(const[r,v]of[[4,200],[2,150],[7,100],[3,100],[6,100],[5,100]]){const l=h.filter(x=>rk(x)===r);if(l.length===4){o.push([p,9,l[0],v,l]);l.forEach(x=>used.add(x))}}
 for(let s=0;s<4;s++){let run=[];for(let r=0;r<=8;r++){const x=s*8+r;if(r<8&&h.includes(x)&&!used.has(x))run.push(x);else{if(run.length>2)o.push([p,Math.min(5,run.length),run[run.length-1],run.length===3?20:run.length===4?50:100,run]);run=[]}}}return o}
const rang=(a,at)=>a[3]*1e4+(a[1]===9?5e3:0)+a[4].length*300+(a[1]===9?FA[rk(a[2])]:rk(a[2]))*10+(su(a[2])===at?5:0);
function lance(g){const t=g.pr;if(!g.op.co){const d=g.dk.slice(1);for(let i=1;i<=4;i++){const p=(g.dealer+i)%4;if(p===t)g.hand[p].push(g.up,...d.splice(0,2));else g.hand[p].push(...d.splice(0,3))}}g.dk=[];g.phase='play';g.turn=(g.dealer+1)%4;g.bids=g.bids.slice(-8);
 if(g.op.re)g.reb=g.hand.findIndex(h=>h.includes(g.at*8+5)&&h.includes(g.at*8+6));
 if(g.op.an){let bs=-1;for(let i=0;i<4;i++){const p=(g.turn+i)%4;for(const a of annonces(g.hand[p],p)){g.an.push(a);const r=rang(a,g.at);if(r>bs){bs=r;g.anT=p%2}}}}return g}
const redonne=g=>({...deal(4,{...g,round:g.round-1},g.goal,g.op),pas:1});
/* mise : {s} couleur, -1 passer, 4 coincher, 5 surcoincher ; v = contrat à la coinchée */
const val=g=>g.val,peut=(g,p,a)=>{if(a.s===-1)return true;const eq=g.pr>=0&&(g.pr-p)%2===0;if(!g.op.co)return a.s>=0&&a.s<4&&(g.tour===1?a.s===su(g.up):a.s!==su(g.up));if(a.s===4)return g.pr>=0&&!eq&&g.co===1;if(a.s===5)return g.co===2&&eq;return g.co===1&&a.s>=0&&a.s<4&&(a.v===250||a.v>=80&&a.v<=160&&a.v%10===0)&&a.v>g.val};
function mise(g,p,a){if(!peut(g,p,a))return null;g.bids.push([p,a.s,a.v||0]);
 if(!g.op.co){if(a.s>=0){g.pr=p;g.at=a.s;return lance(g)}if(p===g.dealer){if(g.tour===2)return redonne(g);g.tour=2}g.turn=(p+1)%4;return g}
 if(g.co===2){if(a.s===5){g.co=4;return lance(g)}if(g.sc===1)return lance(g);g.sc=1;g.turn=(p+2)%4;return g}
 if(a.s===4){g.co=2;g.sc=0;g.turn=(p+1)%4;return g}
 if(a.s>=0){g.pr=p;g.at=a.s;g.val=a.v}
 const l=g.bids,q=l.length-1-l.map(b=>b[1]>=0).lastIndexOf(true);if(g.pr<0&&l.length>=4)return redonne(g);if(g.pr>=0&&q>=3)return lance(g);g.turn=(p+1)%4;return g}
/* la marque : [preneurs, défense, réussi 1 / chuté 0 / litige 2, points en attente]. a, b : points des plis */
function marque({tk,nk,an=[0,0],re=[0,0],val=0,co=1,ca=1,lit=0}){let[a,b]=tk;if(ca){if(!nk[1]){a=252;b=0}else if(!nk[0]){b=252;a=0}}const A=a+an[0]+re[0],B=b+an[1]+re[1];
 if(val){const ok=val===250?!nk[1]:A>=val&&A>B;if(ok)return[(val+(!nk[1]?250:a))*co+an[0]+re[0],co>1?re[1]:B,1,0];return[re[0],(val===250?500:160+val)*co+an[0]+an[1]+re[1],0,0]}
 if(A>B)return[A+lit,B,1,0];if(A===B)return[re[0],B,2,A-re[0]+lit];return[re[0],Math.max(162,b)+an[0]+an[1]+re[1]+lit,0,0]}
const camp=(g,p)=>(p-g.pr)%2===0?0:1,anP=g=>{const o=[0,0];if(g.anT>=0)for(const a of g.an)if(a[0]%2===g.anT)o[camp(g,a[0])]+=a[3];return o},reP=g=>{const o=[0,0];if(g.reb>=0)o[camp(g,g.reb)]=20;return o};
function act(g0,p,a){const g=structuredClone(g0);if(!todo(g).includes(p))return null;g.st++;if(g.phase==='mise')return mise(g,p,a);
 if(!legal(g,p).includes(a.c))return null;const at=g.at,tr=g.trick,c=a.c;
 if(tr.length){const s=su(tr[0][1]),w=best(tr,at),eq=(w[0]-p)%2===0;if(su(c)!==s){g.voids[p]|=1<<s;if(su(c)!==at&&!eq)g.voids[p]|=1<<at}if(su(c)===at&&su(w[1])===at&&fo(c,at)<fo(w[1],at)&&(s===at||!eq))g.mt[p]=Math.min(g.mt[p],fo(w[1],at))}
 if(p===g.reb&&su(c)===at&&(rk(c)===5||rk(c)===6))g.rb++;
 g.hand[p]=g.hand[p].filter(x=>x!==c);tr.push([p,c]);g.out.push(c);if(tr.length<4){g.turn=(p+1)%4;return g}
 const w=best(tr,at)[0],k=camp(g,w),fin=!g.hand[p].length,v=tr.reduce((s,t)=>s+pt(t[1],at),0)+(fin?10:0);g.tk[k]+=v;g.nk[k]++;g.last={cards:tr,win:w,pts:v};g.trick=[];g.turn=w;
 if(fin){const an=anP(g),re=reP(g),m=marque({tk:g.tk,nk:g.nk,an,re,val:g.val,co:g.co,ca:g.op.ca,lit:g.lit});g.gain=[0,1,2,3].map(q=>m[camp(g,q)]);g.det={ok:m[2],an,re,lit:g.lit};g.lit=m[3];g.score=g.score.map((s,q)=>s+g.gain[q]);const x=g.score;g.phase=Math.max(x[0],x[1])>=g.goal&&x[0]!==x[1]?'fin':'over'}return g}
/* ce que sait le joueur p, et rien d'autre */
function know(g,p){const kn=[];if(g.phase==='play'){if(!g.op.co&&g.pr!==p&&!g.out.includes(g.up))kn.push([g.up,g.pr]);if(g.out.length>3)for(const a of g.an)if(a[0]%2===g.anT&&a[0]!==p)for(const x of a[4])if(!g.out.includes(x)&&!kn.some(y=>y[0]===x))kn.push([x,a[0]]);if(g.reb>=0&&g.reb!==p&&g.rb===1)for(const r of[5,6]){const x=g.at*8+r;if(!g.out.includes(x)&&!kn.some(y=>y[0]===x))kn.push([x,g.reb])}}
 return{p,ph:g.phase,op:g.op,hand:g.hand[p].slice(),cnt:g.hand.map(h=>h.length),up:g.up,tour:g.tour,bids:g.bids.map(b=>b.slice()),pr:g.pr,at:g.at,val:g.val,co:g.co,dealer:g.dealer,turn:g.turn,trick:g.trick.map(t=>t.slice()),out:g.out.slice(),voids:g.voids.slice(),mt:g.mt.slice(),tk:g.tk.slice(),nk:g.nk.slice(),kn,an:g.out.length>3?anP(g):[0,0],reb:g.rb||g.reb===p?g.reb:-1,lit:g.lit}}
const TP={};function table(at){return TP[at]=TP[at]||[0,1,2,3,4].map(s=>{const t=Array(8).fill(0);if(s<4)for(let r=0;r<8;r++)t[fo(s*8+r,at)]=pt(s*8+r,at);return t})}
function etat(own,at,pr,o={}){const h=new Int32Array(20),R=new Int32Array(5);own.forEach((l,q)=>{for(const x of l){const s=su(x),b=1<<fo(x,at);h[q*5+s]|=b;R[s]|=b}});return PLI.neuf({h,R,P:table(at),T:at,b:true,tm:[0,1,2,3].map(q=>(q-pr)%2===0?0:1),cnt:own.map(l=>l.length),...o})}
/* mains cachées tirées au sort pendant le jeu */
function world(k){const at=k.at,fix=[[],[],[],[]];for(const[x,q]of k.kn)fix[q].push(x);const seen=new Set([...k.out,...k.hand,...k.kn.map(y=>y[0])]),u=[];for(let x=0;x<32;x++)if(!seen.has(x))u.push(x);
 const own=PLI.range(u,k.cnt.map((c,q)=>q===k.p?0:Math.max(0,c-fix[q].length)),(q,x)=>k.voids[q]>>su(x)&1||su(x)===at&&fo(x,at)>k.mt[q]?0:q===k.pr&&su(x)===at?1.9:1).map((l,q)=>q===k.p?k.hand.slice():[...l,...fix[q]]);
 let rb=k.reb;if(rb<0&&k.op.re&&!k.out.includes(at*8+5)&&!k.out.includes(at*8+6))rb=own.findIndex(h=>h.includes(at*8+5)&&h.includes(at*8+6));
 for(const[q,x]of k.trick)own[q].push(x);const S=etat(own,at,k.pr,{tk:k.tk.slice(),nk:k.nk.slice(),t:k.trick.length?k.trick[0][0]:k.p});S.re=[0,0];if(rb>=0)S.re[S.tm[rb]]=20;S.an=k.an;for(const[,x]of k.trick)PLI.put(S,su(x)<<5|fo(x,at));return S}
const code=(x,at)=>su(x)<<5|fo(x,at),inv=(c,at)=>{const s=c>>5;return s*8+(s===at?FA:FP).indexOf(c&31)};
const fini=(S,k,me)=>{const m=marque({tk:S.tk,nk:S.nk,an:S.an,re:S.re,val:k.val,co:k.co,ca:k.op.ca,lit:k.lit}),c=S.tm[me];return{u:m[c]-m[1-c],win:(m[2]===1)===(c===0)?1:0,p:S.tk[c]}};
/* mains tirées au sort pendant les enchères ; pris : qui prend, à quelle couleur */
function donne(k,pr,at){const me=k.p,co=k.op.co,seen=new Set(k.hand),fix=[[],[],[],[]];if(!co){seen.add(k.up);fix[pr].push(k.up)}const u=[];for(let x=0;x<32;x++)if(!seen.has(x))u.push(x);
 return PLI.range(u,[0,1,2,3].map(q=>8-fix[q].length-(q===me?k.hand.length:0)),(q,x)=>q===pr&&q!==me&&su(x)===at?2.6:1).map((l,q)=>[...l,...fix[q],...(q===me?k.hand:[])])}
function simule(k,pr,at){const own=donne(k,pr,at),S=etat(own,at,pr,{t:(k.dealer+1)%4});S.re=[0,0];S.an=[0,0];if(k.op.re){const r=own.findIndex(h=>h.includes(at*8+5)&&h.includes(at*8+6));if(r>=0)S.re[S.tm[r]]=20}return PLI.joue(S)}
async function mises(k,{ms=600,max=160,alive=()=>true}={}){const T0=performance.now();let t=T0;const me=k.p,L=[];const eq=k.pr>=0&&(k.pr-me)%2===0,N=max;
 const boucle=async f=>{for(let i=0;i<N;i++){f();const n=performance.now();if(n-T0>ms&&i>10)break;if(n-t>12){await new Promise(r=>setTimeout(r));if(!alive())return false;t=performance.now()}}return true};
 if(!k.op.co){const c=(k.tour===1?[su(k.up)]:[0,1,2,3].filter(s=>s!==su(k.up))).map(s=>({s,u:0,win:0,p:0,k:0}));
  if(!await boucle(()=>{for(const a of c){const S=simule(k,me,a.s),r=fini(S,{...k,val:0,co:1},me);a.u+=r.u;a.win+=r.win;a.p+=r.p;a.k++}}))return null;for(const a of c){a.u/=a.k;a.win/=a.k;a.p/=a.k}
  /* passer : on garde sa chance que le partenaire prenne, mais les autres peuvent prendre aussi */
  return[...c,{s:-1,u:k.tour===2?2:8,win:0,p:0,k:N}].sort((a,b)=>b.u-a.u)}
 if(k.co===2){const l=[];if(!await boucle(()=>l.push(fini(simule(k,k.pr,k.at),{...k,co:4},me).win)))return null;const w=l.reduce((a,b)=>a+b,0)/l.length;return[{s:5,win:w,u:w>.72?1:-1,p:0,k:l.length},{s:-1,win:w,u:0,p:0,k:l.length}].sort((a,b)=>b.u-a.u)}
 const D=[[],[],[],[]],opp=[];const cand=eq?[k.at]:[0,1,2,3].filter(s=>k.hand.filter(x=>su(x)===s).length>1);
 if(!await boucle(()=>{for(const s of cand){const S=simule(k,eq?k.pr:me,s);D[s].push(S.tk[0]+S.re[0]+(S.nk[1]?0:90))}if(k.pr>=0&&!eq){const S=simule(k,k.pr,k.at);opp.push(S.tk[0]+S.re[0]>=k.val?1:0)}}))return null;
 const deja=k.bids.some(b=>b[0]===me&&b[1]>=0);for(const s of cand){const d=D[s];if(!d.length)continue;const pr=v=>d.filter(x=>x>=(v===250?252:v)).length/d.length;let v=0;for(let x=80;x<=160;x+=10)if(pr(x)>=(eq?.68:.56))v=x;if(pr(250)>.7)v=250;if(eq&&v>k.val)v=v===250?250:Math.min(v,k.val+(deja?10:20));const m=d.reduce((a,b)=>a+b,0)/d.length;L.push({s,v,win:v?pr(v):pr(80),p:m,u:v>k.val?m-60+(eq?20:0):-50+m/100,k:d.length})}
 if(opp.length){const w=1-opp.reduce((a,b)=>a+b,0)/opp.length;L.push({s:4,v:0,win:w,p:0,u:w>.74?200*w:-60,k:opp.length})}
 L.push({s:-1,v:0,win:0,p:0,u:0,k:N});return L.sort((a,b)=>b.u-a.u)}
async function think(k,o={}){if(k.ph==='mise')return mises(k,o);const g={hand:[],trick:k.trick,at:k.at};g.hand[k.p]=k.hand;const L=legal(g,k.p).map(c=>({c}));if(L.length===1)return[{c:L[0].c,k:0,u:0,win:0,p:0}];
 return PLI.compare(L,()=>world(k),(w,a)=>{const S=PLI.copy(w);let e=PLI.put(S,code(a.c,k.at));if(!e)PLI.joue(S);return fini(S,k,k.p)},o)}
async function bot(g,p,level,alive){const k=know(g,p);if(k.ph==='mise'){const r=await mises(k,{ms:300,max:[14,60,140][level],alive});if(!r)return null;let a=r[0];if(level===0&&Math.random()<.2)a=r.find(x=>x.s===-1)||a;return a.s>=0&&a.s<4&&g.op.co?{s:a.s,v:a.v}:{s:a.s}}
 const l=legal(g,p);if(l.length===1)return{c:l[0]};if(level===2){const r=await think(k,{ms:350,max:260,alive});return r&&{c:r[0].c}}if(level===0&&Math.random()<.4)return{c:l[Math.random()*l.length|0]};return{c:inv(PLI.pick(world(k),p),g.at)}}
return{id:'belote',su,rk,NR,fo,pt,PA,PP,deal,todo,legal,act,know,think,bot,peut,marque,annonces,best,camp,anP,reP,OPT,mises}})();
