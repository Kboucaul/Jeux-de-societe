/* ==== Cabanga ==== règles : une carte posée par tour dans la rangée de sa couleur, d'un côté ou de l'autre.
   S'il y a un trou avec la carte d'en face, les autres y jettent leurs cartes et le joueur en pioche autant.
   Carte = couleur*18 + (valeur-1). */
const CAB=(()=>{
const cc=x=>x/18|0,cv=x=>x%18+1,cp=x=>{const v=cv(x);return v<4||v>15?1:v<7||v>12?2:3};
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const id=()=>Math.random().toString(36).slice(2,10).toUpperCase();
const inGap=(g,p,w=g.w)=>w?g.hand[p].filter(x=>cc(x)===w.c&&cv(x)>w.lo&&cv(x)<w.hi):[];
function deal(n,prev,goal=18){const s=mix([1,3,5,7,12,14,16,18]),d=mix([...Array(72).keys()]),st=prev?prev.next%n:Math.random()*n|0;
 return{id:id(),n,goal,score:prev?prev.score.slice(0,n):Array(n).fill(0),hand:[...Array(n)].map((_,i)=>d.slice(i*8,i*8+8)),tops:[0,1,2,3].map(c=>[s[2*c],s[2*c+1]]),pile:d.slice(n*8),aside:[],out:[],turn:st,lastc:-1,w:null,ev:null,phase:'play',next:0,round:prev?prev.round+1:1,gain:null}}
function draw(g,p,k){let m=0;while(k-->0){if(!g.pile.length){g.pile=mix(g.aside);g.aside=[]}if(!g.pile.length)break;g.hand[p].push(g.pile.pop());m++}return m}
const todo=g=>g.phase!=='play'?[]:g.w?g.w.ok.map((o,i)=>o?-1:i).filter(i=>i>=0):[g.turn];
function end(g){g.w=null;if(g.hand.some(h=>!h.length)){g.gain=g.hand.map(h=>h.reduce((s,x)=>s+cp(x),0));g.score=g.score.map((s,i)=>s+g.gain[i]);g.next=(g.turn+1)%g.n;g.phase=g.score.some(s=>s>=g.goal)?'fin':'over'}else g.turn=(g.turn+1)%g.n}
function act(g0,p,a){const g=structuredClone(g0);if(!todo(g).includes(p))return null;
 if(!g.w){const i=g.hand[p].indexOf(a.c);if(i<0||(a.s!==0&&a.s!==1))return null;g.hand[p].splice(i,1);const c=cc(a.c),v=cv(a.c),o=g.tops[c][1-a.s],same=g.lastc===c;
  g.ev={p,c:a.c,s:a.s,from:g.tops[c][a.s],lo:Math.min(v,o),hi:Math.max(v,o),same,thr:[],drew:0};g.tops[c][a.s]=v;g.out.push(a.c);g.lastc=c;
  g.w={id:id(),c,lo:g.ev.lo,hi:g.ev.hi,ok:Array(g.n).fill(true)};g.w.ok=g.w.ok.map((_,q)=>q===p||!inGap(g,q).length);if(same)g.ev.drew+=draw(g,p,1);
  if(g.w.ok.every(Boolean))end(g);return g}
 const can=inGap(g,p),t=(a.cards||[]).filter(x=>can.includes(x));g.hand[p]=g.hand[p].filter(x=>!t.includes(x));g.aside.push(...t);if(t.length)g.ev.thr.push([p,t]);g.ev.drew+=draw(g,g.turn,t.length);g.w.ok[p]=true;if(g.w.ok.every(Boolean))end(g);return g}
/* ---- ce que sait un joueur ---- */
const know=(g,p)=>({n:g.n,p,hand:g.hand[p].slice(),cnt:g.hand.map(h=>h.length),tops:g.tops.map(t=>t.slice()),lastc:g.lastc,seen:[...g.out,...g.aside],pile:g.pile.length,aside:g.aside.slice()});
/* ---- simulation rapide : main = 4 masques de 18 bits ---- */
const pc=x=>{x-=x>>1&0x55555555;x=(x&0x33333333)+(x>>2&0x33333333);return((x+(x>>4)&0x0f0f0f0f)*0x01010101)>>>24};
const gapM=(a,b)=>{const l=a<b?a:b,h=a<b?b:a;return h-l<2?0:((1<<h-1)-1)&~((1<<l)-1)}; /* bits des valeurs strictement entre a et b */
const P1=0b111000000000000111,P2=0b000111000000111000,ptsM=m=>3*pc(m)-pc(m&P2)-2*pc(m&P1);
const W={same:1.23,pts:.066,fut:.24,cab:1.31};
/* coût d'un coup : cartes piochées attendues, points quittés, gêne pour la suite */
function cost(h,tops,o,c,v,s,R,q,lastc,w){const opp=tops[2*c+1-s],un=R[c]&~h[o+c],k=pc(gapM(v,opp)&un)*q;let f=0,m=h[o+c]&~(1<<v-1);const t0=tops[2*c],t1=tops[2*c+1],n0=s?t0:v,n1=s?v:t1;
 while(m){const b=31-Math.clz32(m&-m),x=b+1;m&=m-1;const A=Math.min(pc(gapM(x,n1)&un),pc(gapM(x,n0)&un)),B=Math.min(pc(gapM(x,t1)&un),pc(gapM(x,t0)&un));f+=(A-B)*q}
 return k*w.cab+(lastc===c?w.same:0)-(v<4||v>15?1:v<7||v>12?2:3)*w.pts+f*w.fut}
function pick(S,w){const o=S.t*4,h=S.h,U=pc(S.R[0]&~h[o])+pc(S.R[1]&~h[o+1])+pc(S.R[2]&~h[o+2])+pc(S.R[3]&~h[o+3]),q=U?(S.tot-S.cnt[S.t])/U:0;let bc=1e9,b=0;
 for(let c=0;c<4;c++){let m=h[o+c];while(m){const v=32-Math.clz32(m&-m);m&=m-1;for(let s=0;s<2;s++){const x=cost(h,S.tops,o,c,v,s,S.R,q,S.last,w);if(x<bc){bc=x;b=c<<6|v<<1|s}}}}return b}
function sdraw(S,p){if(S.pi>=S.pile.length){if(!S.as.length)return;S.pile=mix(S.as);S.as=[];S.pi=0}const x=S.pile[S.pi++];S.h[p*4+cc(x)]|=1<<x%18;S.R[cc(x)]|=1<<x%18;S.cnt[p]++;S.tot++}
/* joue un coup dans la simulation ; vrai si la manche est finie */
function sstep(S,b){const c=b>>6,v=b>>1&31,s=b&1,p=S.t;S.h[p*4+c]&=~(1<<v-1);S.R[c]&=~(1<<v-1);S.cnt[p]--;S.tot--;const G=gapM(v,S.tops[2*c+1-s]);S.tops[2*c+s]=v;let d=S.last===c?1:0;S.last=c;
 let empty=0,th=0;if(G)for(let q=0;q<S.n;q++)if(q!==p){let m=S.h[q*4+c]&G;if(m){S.h[q*4+c]&=~m;S.R[c]&=~m;const k=pc(m);S.cnt[q]-=k;S.tot-=k;th+=k;while(m){S.as.push(c*18+31-Math.clz32(m&-m));m&=m-1}}if(!S.cnt[q])empty=1}
 S.thr=th;for(d+=th;d>0;d--)sdraw(S,p);if(empty||!S.cnt[p])return true;S.t=(p+1)%S.n;return false}
function world(k){const u=[],seen=new Set([...k.seen,...k.hand]);for(let i=0;i<72;i++)if(!seen.has(i))u.push(i);mix(u);const h=new Int32Array(k.n*4),R=new Int32Array(4);let at=0;
 for(const x of k.hand)h[k.p*4+cc(x)]|=1<<x%18;for(let q=0;q<k.n;q++)if(q!==k.p)for(let i=0;i<k.cnt[q];i++){const x=u[at++];h[q*4+cc(x)]|=1<<x%18}for(const x of u)R[cc(x)]|=1<<x%18;for(const x of k.hand)R[cc(x)]|=1<<x%18;
 return{n:k.n,h,R,cnt:k.cnt.slice(),tot:k.cnt.reduce((a,b)=>a+b,0),tops:k.tops.flat(),pile:u.slice(at),pi:0,as:k.aside.slice(),last:k.lastc,t:k.p,thr:0}}
const copy=S=>({...S,h:S.h.slice(),R:S.R.slice(),cnt:S.cnt.slice(),tops:S.tops.slice(),as:S.as.slice()});
const res=(S,p)=>{let a=0,m=0;for(let q=0;q<S.n;q++){const x=ptsM(S.h[q*4])+ptsM(S.h[q*4+1])+ptsM(S.h[q*4+2])+ptsM(S.h[q*4+3]);if(q===p)m=x;else a+=x}return[a/(S.n-1)-m,m]};
/* tous les coups, notés ; simule jusqu'à la fin de la manche */
async function think(k,{ms=900,max=1500,alive=()=>true}={}){const S0=world(k),o=k.p*4,L=[],seenG=new Set(k.seen);let U=72-seenG.size-k.hand.length;const q=U?(S0.tot-k.hand.length)/U:0;
 for(const x of k.hand)for(let s=0;s<2;s++){const c=cc(x),v=cv(x),opp=k.tops[c][1-s],un=[];for(let y=Math.min(v,opp)+1;y<Math.max(v,opp);y++){const z=c*18+y-1;if(!seenG.has(z)&&!k.hand.includes(z))un.push(y)}
  L.push({c:x,s,code:c<<6|v<<1|s,h:cost(S0.h,S0.tops,o,c,v,s,S0.R,q,k.lastc,W),lo:Math.min(v,opp),hi:Math.max(v,opp),un,same:k.lastc===c,u:0,pts:0,win:0,cab:0,dr:0,k:0})}
 L.sort((a,b)=>a.h-b.h);let C=L.slice(0,8);const T=performance.now();let t=T;
 for(let i=0;i<max;i++){const w=world(k);for(const a of C){const S=copy(w);let e=sstep(S,a.code),g=0;a.cab+=S.thr>0;a.dr+=S.thr+(a.same?1:0);while(!e&&g++<200)e=sstep(S,pick(S,W));const[u,m]=res(S,k.p);a.u+=u;a.pts+=m;a.win+=S.cnt[k.p]===0;a.k++}
  if(i===(max>>2)&&C.length>4){C.sort((a,b)=>b.u/b.k-a.u/a.k);C=C.slice(0,4)}
  const n=performance.now();if(n-T>ms&&i>20)break;if(n-t>12){await new Promise(r=>setTimeout(r));if(!alive())return null;t=performance.now()}}
 for(const a of L){const n=a.k||1;a.u=a.k?a.u/n:-99-a.h;a.pts/=n;a.win/=n;a.cab/=n;a.dr/=n}return L.sort((a,b)=>b.u-a.u)}
async function bot(g,p,level,alive){if(g.w){const c=inGap(g,p);return{cards:level===0?c.filter(()=>Math.random()<.6):c}}
 const k=know(g,p);if(level===2){const r=await think(k,{ms:350,max:300,alive});return r&&{c:r[0].c,s:r[0].s}}
 const S=world(k);if(level===0&&Math.random()<.4)return{c:k.hand[Math.random()*k.hand.length|0],s:Math.random()<.5?0:1};const b=pick(S,W);return{c:(b>>6)*18+(b>>1&31)-1,s:b&1}}
return{id:'cabanga',nom:'Cabanga',min:3,max:6,cc,cv,cp,deal,act,todo,inGap,know,think,bot,world,copy,pick,sstep,res,W,mix}})();
