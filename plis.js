/* ==== simulation rapide des jeux de plis avec atout (belote et tarot) ====
   Une main = 5 masques par joueur, un par couleur, rangés par force. Carte = couleur<<5 | force ; X = l'Excuse.
   tm : camp de chaque joueur, 0 pour celui qui a pris. b : règles de la belote (on ne coupe pas son partenaire, dix de der). */
const PLI=(()=>{
const pc=x=>{x-=x>>1&0x55555555;x=(x&0x33333333)+(x>>2&0x33333333);return((x+(x>>4)&0x0f0f0f0f)*0x01010101)>>>24},hb=x=>31-Math.clz32(x),lb=x=>31-Math.clz32(x&-x),X=191,L=new Int32Array(5);
const neuf=o=>({n:4,h:null,R:new Int32Array(5),P:null,T:4,tm:null,b:false,nt:0,led:-1,hi:-1,wt:false,w:0,pts:0,t:0,cnt:null,tk:[0,0],nk:[0,0],ex:-1,xt:-1,bt:0,pt:0,bo:[0,0],pb:-1,...o});
const copy=S=>({...S,h:S.h.slice(),R:S.R.slice(),cnt:S.cnt.slice(),tk:S.tk.slice(),nk:S.nk.slice(),bo:S.bo.slice()});
/* cartes permises, dans L */
function legal(S,p){const o=p*5,h=S.h,T=S.T;L.fill(0);if(S.led>=0){const m=h[o+S.led];if(m){L[S.led]=S.led===T?(m&~((2<<S.hi)-1)||m):m;return}const tr=h[o+T];if(tr&&!(S.b&&S.tm[S.w]===S.tm[p])){L[T]=S.wt?(tr&~((2<<S.hi)-1)||tr):tr;return}}for(let s=0;s<5;s++)L[s]=h[o+s]}
/* la politique de base : les bons réflexes, sans calcul */
function pick(S,p){const o=p*5,h=S.h,T=S.T,me=S.tm[p],last=S.nt===S.n-1,P=S.P,a=S.b?5:3;
 if(S.ex===p){const c=S.cnt[p];if(c<=2||S.led>=0&&S.tm[S.w]!==me&&Math.random()<.12)return X}
 legal(S,p);
 if(S.led<0){const outT=pc(S.R[T]&~h[o+T]),myT=h[o+T];let bs=-1e9,b=0;
  for(let s=0;s<5;s++){const m=L[s];if(!m)continue;const un=S.R[s]&~h[o+s],nu=pc(un),t=hb(m),l=lb(m),len=pc(m);
   for(let i=0;i<(t===l?1:2);i++){const c=i?l:t,up=pc(un>>c+1),v0=P[s][c];let v;
    if(s===T){v=!up?(outT?(me?-a*.6:a*.9):-a*.2):-v0-(me?a:a*.35);if(!S.b){v=me?-a*1.2:(pc(myT)>outT/(S.n-1)*1.5+1?a*.5:-a*.5)+(i?.2:0);if(c===0)v-=30;if(c===20)v-=3}}
    else if(!up){const q=outT?Math.min(.95,nu/(S.n-1)/1.35):1;v=q*(v0+a)-(1-q)*(v0+a)}
    else v=-v0*1.2-a*.3+(len===1&&myT?a*.25:0)+(S.b?0:me?0:len*.25)+(i?.1:0);
    if(v>bs){bs=v;b=s<<5|c}}}
  return bs===-1e9?X:b}
 const win=S.tm[S.w]===me,s=S.led;
 if(s!==T&&L[s]){const m=L[s],t=hb(m),l=lb(m),un=S.R[s]&~h[o+s];
  if(win)return s<<5|((last||S.wt||!(un>>S.hi+1))?t:l);
  if(!S.wt&&t>S.hi){const mst=!(un>>t+1);if(last){const r=m&~(1<<t),t2=r?hb(r):-1;return s<<5|(mst&&t2>S.hi?t2:t)}return s<<5|(mst?t:l)}return s<<5|l}
 let oth=0;for(let i=0;i<5;i++)if(i!==T)oth|=L[i];
 if(L[T]&&!oth){const m=L[T],t=hb(m),l=lb(m),over=!S.wt||l>S.hi,un=S.R[T]&~h[o+T];
  if(S.b){if(over)return T<<5|(!last&&!(un>>t+1)&&S.pts>9?t:l);return T<<5|(win&&(last||!(un>>S.hi+1))?t:l)}
  if(l===0&&t>0){if(over?last:win&&(last||!(un>>S.hi+1)))return T<<5;return T<<5|lb(m&~1)}return T<<5|l}
 /* défausse */
 let bs=-1e9,b=X;const sec=win&&(last||S.wt||!(S.R[s]&~h[o+s]&~((2<<S.hi)-1)));
 for(let i=0;i<5;i++){const m=L[i];if(!m)continue;if(i===T){if(bs===-1e9)b=T<<5|lb(m),bs=-1e8;continue}const t=hb(m),l=lb(m),un=S.R[i]&~h[o+i],mst=!(un>>t+1),len=pc(m);const v=sec?P[i][t]*(mst?.45:1)-len*.05:-P[i][l]-len*.05-(len===2&&!mst&&P[i][t]>3?1:0);if(v>bs){bs=v;b=i<<5|(sec?t:l)}}return b}
/* pose une carte ; renvoie true quand la donne est finie */
function put(S,x){const p=S.t;S.cnt[p]--;if(x===X){S.ex=-1;S.xt=p}else{const s=x>>5,r=x&31;S.h[p*5+s]&=~(1<<r);S.R[s]&=~(1<<r);if(S.led<0){S.led=s;S.hi=r;S.w=p;S.wt=s===S.T}else if(s===S.T?!S.wt||r>S.hi:!S.wt&&s===S.led&&r>S.hi){S.hi=r;S.w=p;S.wt=s===S.T}S.pts+=S.P[s][r];if(!S.b&&s===4){if(!r){S.bt++;S.pt=1}else if(r===20)S.bt++}}
 if(++S.nt<S.n){S.t=(p+1)%S.n;return false}
 const e=!S.cnt[p],c=S.tm[S.w];S.tk[c]+=S.pts;S.nk[c]++;S.bo[c]+=S.bt;
 if(S.xt>=0){const q=S.tm[S.xt];if(e&&S.nk[1-q]){S.tk[1-q]+=9;S.bo[1-q]++}else{S.bo[q]++;if(q===c)S.tk[q]+=9;else{S.tk[q]+=8;S.tk[c]++}}}
 if(e){if(S.pt)S.pb=c;if(S.b)S.tk[c]+=10}
 S.t=S.w;S.nt=0;S.led=-1;S.hi=-1;S.wt=false;S.pts=0;S.xt=-1;S.bt=0;S.pt=0;return e}
const joue=S=>{while(!put(S,pick(S,S.t)));return S};
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a};
/* répartit les cartes inconnues u entre des places (cap restante), en respectant poids(q,x) : 0 = impossible */
function range(u,cap,poids){const k=cap.length;for(let tr=0;tr<10;tr++){const r=cap.slice(),own=cap.map(()=>[]);mix(u);const l=u.map(x=>{let c=0;for(let q=0;q<k;q++)if(cap[q]&&poids(q,x)>0)c++;return[x,c]}).sort((a,b)=>a[1]-b[1]);let ok=true;
  for(const[x]of l){let tot=0;const w=new Array(k);for(let q=0;q<k;q++){w[q]=r[q]?r[q]*(tr>7?Math.max(.01,poids(q,x)):poids(q,x)):0;tot+=w[q]}if(!tot){ok=false;break}let z=Math.random()*tot,q=0;while(q<k-1&&(z-=w[q])>=0)q++;while(!w[q])q=(q+k-1)%k;own[q].push(x);r[q]--}
  if(ok)return own}
 const own=cap.map(()=>[]),r=cap.slice();for(const x of u){const q=r.findIndex(v=>v>0);if(q<0)break;own[q].push(x);r[q]--}return own}
/* compare les actions L en simulant les mêmes mondes ; joueur(w,a) renvoie {u,...} */
async function compare(L,monde,essai,{ms=900,max=1200,alive=()=>true,coupe=[40,160]}={}){let C=L;const T0=performance.now();let t=T0;for(const a of L){a.k=0;a.u=0;a.win=0;a.p=0}
 for(let i=0;i<max;i++){const w=monde();for(const a of C){const r=essai(w,a);a.u+=r.u;a.win+=r.win;a.p+=r.p;a.k++}
  if(coupe.includes(i)&&C.length>4)C=C.slice().sort((a,b)=>b.u/b.k-a.u/a.k).slice(0,Math.max(4,C.length>>1));const n=performance.now();if(n-T0>ms&&i>12)break;if(n-t>12){await new Promise(r=>setTimeout(r));if(!alive())return null;t=performance.now()}}
 for(const a of L){const n=a.k||1;a.u/=n;a.win/=n;a.p/=n}const mk=Math.max(...L.map(a=>a.k));return L.sort((a,b)=>(b.k>=mk/3)-(a.k>=mk/3)||b.u-a.u)}
return{pc,hb,lb,X,neuf,copy,legal,pick,put,joue,mix,range,compare}})();
