import fs from 'fs';const {CAB,PAP}=new Function(fs.readFileSync('../cabanga.js','utf8')+fs.readFileSync('../papayoo.js','utf8')+';return{CAB,PAP}')();
const which=process.argv[2],secs=+process.argv[3];
function hand(G,n,wA,wB){ // joueur 0 : wA ; renvoie écart en sa faveur
 if(G===CAB){const S=CAB.world(CAB.know(CAB.deal(n),0));S.t=Math.random()*n|0;S.last=-1;let e=false,k=0;while(!e&&k++<300)e=CAB.sstep(S,CAB.pick(S,S.t?wB:wA));return CAB.res(S,0)[0]}
 const g=PAP.deal(n);let q=g;for(let p=0;p<n;p++)q=PAP.act(q,p,{cards:PAP.sets(q.hand[p],PAP.EC[n])[0]});const k=PAP.know(q,0);k.gave=[];const h=new Int32Array(n*5),R=new Int32Array(5);q.hand.forEach((l,p)=>{for(const x of l){h[p*5+PAP.su(x)]|=1<<PAP.rk(x)-1;R[PAP.su(x)]|=1<<PAP.rk(x)-1}});
 const S={n,h,R,cnt:q.hand.map(l=>l.length),pap:q.pap,tk:Array(n).fill(0),nt:0,led:0,hi:0,w:0,pts:0,t:q.turn};let e=false;while(!e)e=PAP.put(S,PAP.pick(S,S.t,S.t?wB:wA));return 250/n-S.tk[0]}
const G=which==='cab'?CAB:PAP,T0=Date.now();let best={...G.W};const ns=which==='cab'?[3,4,5]:[3,4,5,6];
const cmp=(A,B,N)=>{let s=0,ss=0;for(let i=0;i<N;i++){const x=hand(G,ns[i%ns.length],A,B);s+=x;ss+=x*x}const m=s/N;return[m,Math.sqrt((ss/N-m*m)/N)]};
let step=.5;while(Date.now()-T0<secs*1000){const c={...best},ks=Object.keys(c);for(const k of ks)if(Math.random()<.4)c[k]*=Math.exp((Math.random()-.5)*2*step);let[m,e]=cmp(c,best,3000);if(m<e)continue;[m,e]=cmp(c,best,20000);if(m>2*e){best=c;console.log(((Date.now()-T0)/1000).toFixed(0)+'s',m.toFixed(3),'±',e.toFixed(3),JSON.stringify(best,(k,v)=>typeof v==='number'?+v.toFixed(3):v))}step=Math.max(.15,step*.995)}
console.log('contre départ',cmp(best,G.W,60000).map(x=>x.toFixed(3)));
