/* ==== Papayoo ==== jeu de plis : on évite les Payoo et le 7 maudit désigné par le dé.
   Carte = couleur*10 + (valeur-1) pour pique, cœur, carreau, trèfle ; 40 à 59 pour les Payoo 1 à 20. */
const PAP=(()=>{
const NB=[0,0,0,20,15,12,10,8,7],EC=[0,0,0,5,5,4,3,3,3];
const su=x=>x<40?x/10|0:4,rk=x=>x<40?x%10+1:x-39,pt=(x,pap)=>x>=40?x-39:x===pap?40:0;
const mix=CAB.mix,id=()=>Math.random().toString(36).slice(2,10).toUpperCase();
function deal(n,prev,goal=5){const d=mix([...Array(60).keys()].filter(x=>n<7||x>=40||x%10)),k=NB[n],dl=prev?(prev.dealer+1)%n:Math.random()*n|0;
 return{id:id(),n,goal,score:prev?prev.score.slice(0,n):Array(n).fill(0),hand:[...Array(n)].map((_,i)=>d.slice(i*k,i*k+k)),dealer:dl,give:Array(n).fill(null),pap:-1,trick:[],last:null,turn:dl,taken:Array(n).fill(0),voids:Array(n).fill(0),out:[],round:prev?prev.round+1:1,phase:'ecart',gain:null}}
const todo=g=>g.phase==='ecart'?g.give.map((x,i)=>x?-1:i).filter(i=>i>=0):g.phase==='play'?[g.turn]:[];
const legal=(g,p)=>{const h=g.hand[p];if(!g.trick.length)return h;const s=su(g.trick[0][1]),f=h.filter(x=>su(x)===s);return f.length?f:h};
function act(g0,p,a){const g=structuredClone(g0);if(!todo(g).includes(p))return null;
 if(g.phase==='ecart'){const c=[...new Set(a.cards)].filter(x=>g.hand[p].includes(x));if(c.length!==EC[g.n])return null;g.give[p]=c;
  if(g.give.every(Boolean)){for(let q=0;q<g.n;q++)g.hand[q]=g.hand[q].filter(x=>!g.give[q].includes(x));for(let q=0;q<g.n;q++)g.hand[(q+1)%g.n].push(...g.give[q]);g.pap=(Math.random()*4|0)*10+6;g.phase='play';g.turn=g.dealer}return g}
 if(!legal(g,p).includes(a.c))return null;if(g.trick.length&&su(a.c)!==su(g.trick[0][1]))g.voids[p]|=1<<su(g.trick[0][1]);g.hand[p]=g.hand[p].filter(x=>x!==a.c);g.trick.push([p,a.c]);g.out.push(a.c);
 if(g.trick.length<g.n){g.turn=(p+1)%g.n;return g}
 const s=su(g.trick[0][1]);let w=g.trick[0];for(const t of g.trick)if(su(t[1])===s&&rk(t[1])>rk(w[1]))w=t;const v=g.trick.reduce((x,t)=>x+pt(t[1],g.pap),0);g.taken[w[0]]+=v;g.last={cards:g.trick,win:w[0],pts:v};g.trick=[];g.turn=w[0];
 if(!g.hand[p].length){g.gain=g.taken.slice();g.score=g.score.map((x,i)=>x+g.taken[i]);g.phase=g.round>=g.goal?'fin':'over'}return g}
const know=(g,p)=>({n:g.n,p,hand:g.hand[p].slice(),cnt:g.hand.map(h=>h.length),pap:g.pap,trick:g.trick.map(t=>t.slice()),out:g.out.slice(),voids:g.voids.slice(),taken:g.taken.slice(),gave:g.phase==='play'?(g.give[p]||[]).filter(x=>!g.out.includes(x)):[],ec:g.phase==='ecart',dealer:g.dealer});
/* ---- simulation rapide : main = 5 masques (4 couleurs de 10 bits, Payoo de 20 bits) ---- */
const pc=x=>{x-=x>>1&0x55555555;x=(x&0x33333333)+(x>>2&0x33333333);return((x+(x>>4)&0x0f0f0f0f)*0x01010101)>>>24},hb=x=>31-Math.clz32(x),lb=x=>31-Math.clz32(x&-x);
const W={hi:1,lo:.55,pap:3.2,pay:.55,len:.35,dh:1,dp:.75,ds:.8,last:1};
/* carte jouée par la politique de base : renvoie couleur<<5 | rang */
function pick(S,p,w){const o=p*5,h=S.h;
 if(S.nt){const s=S.led,m=h[o+s];if(m){const lastP=S.nt===S.n-1,under=m&((1<<S.hi)-1);
   if(under){const pb=S.pap>=0&&s===(S.pap/10|0)?64:0;if(pb&&(m&64)&&S.hi>6)return s<<5|6;let c=hb(under);if(pb&&c===6&&S.hi<=6)c=hb(under&~64);if(lastP&&!S.pts&&s<4){const t=hb(m);if(!(pb&&t===6)&&t>c)return s<<5|t}return s<<5|c}
   let x=m;if(S.pap>=0&&s===(S.pap/10|0)&&(m&~64))x=m&~64;return s<<5|(lastP?hb(x):lb(x))}
  /* défausse : le 7 maudit, puis le plus dangereux */
  if(S.pap>=0&&h[o+(S.pap/10|0)]&64)return(S.pap/10|0)<<5|6;let bs=-1e9,b=0;for(let s2=0;s2<5;s2++){const m=h[o+s2];if(!m)continue;const t=hb(m),un=S.R[s2]&~h[o+s2],low=pc(un&((1<<t)-1)),len=pc(m);const d=s2===4?(t+1)*w.dp+low*.4:low*w.dh-len*w.len+(S.pap>=0&&s2===(S.pap/10|0)&&un&64&&t>6?4*w.ds:0);if(d>bs){bs=d;b=s2<<5|t}}return b}
 let bs=-1e9,b=0;for(let s=0;s<5;s++){let m=h[o+s];if(!m)continue;const un=S.R[s]&~h[o+s],len=pc(m),nu=pc(un);const c=[lb(m),hb(m)];for(let i=0;i<(c[0]===c[1]?1:2);i++){const t=c[i],up=pc(un>>t+1),low=nu-up;let risk=nu?low/nu:1;const pb=S.pap>=0&&s===(S.pap/10|0)&&un&64;
   let v=-risk*w.hi*3-(nu<S.n-1?w.lo*2*(1-nu/(S.n-1)):0);if(s===4)v+=up>=2?w.pay*(up/4)-risk*4:-6;if(pb)v+=t<6?w.pap*.35:-w.pap*2;if(S.pap>=0&&s===(S.pap/10|0)&&t===6)v-=w.pap*(up?1:4);v-=len*.05;if(!i)v+=.05;if(v>bs){bs=v;b=s<<5|t}}}return b}
function put(S,x){const s=x>>5,r=x&31,p=S.t;S.h[p*5+s]&=~(1<<r);S.R[s]&=~(1<<r);S.cnt[p]--;if(!S.nt){S.led=s;S.hi=r;S.w=p}else if(s===S.led&&r>S.hi){S.hi=r;S.w=p}S.pts+=s===4?r+1:s*10+r===S.pap?40:0;S.nt++;
 if(S.nt===S.n){S.tk[S.w]+=S.pts;S.t=S.w;S.nt=0;S.pts=0;return!S.cnt[p]}S.t=(p+1)%S.n;return false}
/* mains cachées tirées au sort, en respectant ce qu'on sait */
function world(k){const seen=new Set([...k.out,...k.hand,...k.gave]),u=[];for(let i=0;i<60;i++)if(!seen.has(i)&&(k.n<7||i>=40||i%10))u.push(i);const nx=(k.p+1)%k.n;let own;
 for(let tr=0;tr<12;tr++){own=k.cnt.map(()=>[]);if(k.gave.length)own[nx]=k.gave.slice(0,k.cnt[nx]);mix(u);
  /* les cartes les plus contraintes d'abord */
  const opt=x=>{let c=0;for(let q=0;q<k.n;q++)if(q!==k.p&&!(k.voids[q]>>su(x)&1))c++;return c};const l=u.map(x=>[x,opt(x)]).sort((a,b)=>a[1]-b[1]);let ok=true;
  for(const[x]of l){let tot=0;const c=[];for(let q=0;q<k.n;q++)if(q!==k.p){const r=k.cnt[q]-own[q].length;if(r>0&&(tr>9||!(k.voids[q]>>su(x)&1))){c.push([q,r]);tot+=r}}if(!tot){ok=false;break}let z=Math.random()*tot;for(const[q,r]of c){z-=r;if(z<0){own[q].push(x);break}}}
  if(ok)break}
 const h=new Int32Array(k.n*5),R=new Int32Array(5);own[k.p]=k.hand;own.forEach((l,q)=>{for(const x of l){h[q*5+su(x)]|=1<<rk(x)-1;R[su(x)]|=1<<rk(x)-1}});
 const S={n:k.n,h,R,cnt:own.map(l=>l.length),pap:k.pap,tk:k.taken.slice(),nt:0,led:0,hi:0,w:0,pts:0,t:k.p};if(k.trick.length){S.nt=k.trick.length;S.led=su(k.trick[0][1]);S.hi=-1;for(const[q,x]of k.trick){if(su(x)===S.led&&rk(x)-1>S.hi){S.hi=rk(x)-1;S.w=q}S.pts+=pt(x,k.pap)}}return S}
const copy=S=>({...S,h:S.h.slice(),R:S.R.slice(),cnt:S.cnt.slice(),tk:S.tk.slice()});
async function think(k,{ms=900,max=1200,alive=()=>true,only=null}={}){if(k.ec)return thinkGive(k,{ms,max,alive,only});const g={hand:[],trick:k.trick};g.hand[k.p]=k.hand;let L=legal(g,k.p).map(c=>({c,k:0,s:0,tk:0,now:0}));
 if(L.length>1){let C=L;const T=performance.now();let t=T;for(let i=0;i<max;i++){const w=world(k);for(const a of C){const S=copy(w),before=S.tk[k.p];let e=put(S,su(a.c)<<5|rk(a.c)-1);while(!e&&S.nt)e=put(S,pick(S,S.t,W));const now=S.tk[k.p]-before;a.now+=now;a.tk+=S.w===k.p?1:0;while(!e)e=put(S,pick(S,S.t,W));a.s+=S.tk[k.p];a.k++}
   if((i===40||i===160)&&C.length>4){C=C.slice().sort((a,b)=>a.s/a.k-b.s/b.k).slice(0,Math.max(4,C.length>>1))}const n=performance.now();if(n-T>ms&&i>20)break;if(n-t>12){await new Promise(r=>setTimeout(r));if(!alive())return null;t=performance.now()}}}
 for(const a of L){const n=a.k||1;a.pts=a.s/n;a.tk/=n;a.now/=n}return L.sort((a,b)=>(b.k>40)-(a.k>40)||a.pts-b.pts)}
/* écart : combinaisons plausibles, puis simulation de toute la manche avec un dé inconnu */
const dang=(x,h)=>{const s=su(x),r=rk(x),m=h.filter(y=>su(y)===s),low=m.filter(y=>rk(y)<r).length;return s===4?r*.62-low*.7:(r>=7?(r-5)*1.5:r*.35)-low*.8+(r===7?1.5:0)};
function sets(h,k){const D=new Map(h.map(x=>[x,dang(x,h)])),top=(f=()=>0)=>h.slice().sort((a,b)=>D.get(b)+f(b)-D.get(a)-f(a)).slice(0,k),by=[0,1,2,3,4].map(s=>h.filter(x=>su(x)===s)),out=[h.slice().sort((a,b)=>(a>=40)-(b>=40)||rk(b)-rk(a)).slice(0,k),top()];
 for(let s=0;s<4;s++)if(by[s].length&&by[s].length<=k)out.push(top(x=>su(x)===s?50:0));out.push(top(x=>x>=40&&x>49?6:0),top(x=>x<40&&rk(x)>7?6:0),h.slice().sort((a,b)=>rk(b)-rk(a)).slice(0,k));for(let i=0;i<4;i++)out.push(top(()=>0).slice(0,k-1).concat(h.filter(x=>!top().slice(0,k-1).includes(x)).sort((a,b)=>D.get(b)-D.get(a))[i+1]).filter(x=>x!==undefined));
 const seen=new Set();return out.filter(c=>{const q=c.slice().sort((a,b)=>a-b).join();if(c.length!==k||seen.has(q))return false;seen.add(q);return true})}
async function thinkGive(k,{ms,max,alive,only}){const c=EC[k.n];let L=(only||sets(k.hand,c)).map(cards=>({cards,k:0,s:0}));const T=performance.now();let t=T;const nx=(k.p+1)%k.n;let C=L;
 for(let i=0;i<max;i++){const w=world(k),pap=(Math.random()*4|0)*10+6,H=[...Array(k.n)].map((_,q)=>{const l=[];for(let s=0;s<5;s++){let m=w.h[q*5+s];while(m){l.push(s*10+lb(m));m&=m-1}}return l}),gv=H.map((h,q)=>q===k.p?null:sets(h,c)[0]);
  for(const a of C){const S=copy(w);S.pap=pap;S.t=k.dealer;const mv=(q,cs)=>{for(const x of cs)S.h[q*5+su(x)]&=~(1<<rk(x)-1)},ad=(q,cs)=>{for(const x of cs)S.h[q*5+su(x)]|=1<<rk(x)-1};gv[k.p]=a.cards;gv.forEach((cs,q)=>mv(q,cs));gv.forEach((cs,q)=>ad((q+1)%k.n,cs));let e=false;while(!e)e=put(S,pick(S,S.t,W));a.s+=S.tk[k.p];a.k++}
  if(i===60&&C.length>4)C=C.slice().sort((a,b)=>a.s/a.k-b.s/b.k).slice(0,4);const n=performance.now();if(n-T>ms&&i>20)break;if(n-t>12){await new Promise(r=>setTimeout(r));if(!alive())return null;t=performance.now()}}
 for(const a of L)a.pts=a.s/(a.k||1);return L.sort((a,b)=>(b.k>60)-(a.k>60)||a.pts-b.pts)}
async function bot(g,p,level,alive){const k=know(g,p);
 if(k.ec){if(level===0)return{cards:mix(k.hand.slice()).sort((a,b)=>rk(b)-rk(a)+(Math.random()-.5)*12).slice(0,EC[g.n])};if(level===2){const r=await think(k,{ms:350,max:250,alive});return r&&{cards:r[0].cards}}return{cards:sets(k.hand,EC[g.n])[0]}}
 const l=legal(g,p);if(l.length===1)return{c:l[0]};if(level===2){const r=await think(k,{ms:350,max:300,alive});return r&&{c:r[0].c}}
 if(level===0&&Math.random()<.35)return{c:l[Math.random()*l.length|0]};const S=world(k),x=pick(S,p,W);return{c:(x>>5)*10+(x&31)}}
return{id:'papayoo',nom:'Papayoo',min:3,max:8,NB,EC,su,rk,pt,deal,act,todo,legal,know,think,bot,world,copy,pick,put,W,sets}})();
