/* les jeux de l'application : nombre de joueurs et longueurs de partie */
const GM={odin:{nom:'Odin',min:2,max:6,goals:[[10,'10 pts'],[15,'15 pts'],[20,'20 pts']],def:15},cabanga:{nom:'Cabanga',min:3,max:6,goals:[[10,'10 pts'],[18,'18 pts'],[30,'30 pts']],def:18},papayoo:{nom:'Papayoo',min:3,max:8,goals:[[3,'3 manches'],[5,'5 manches'],[8,'8 manches']],def:5},belote:{nom:'Belote',min:4,max:4,hi:1,opp:3,goals:[[501,'501 pts'],[1000,'1 000 pts'],[2000,'2 000 pts']],def:1000},tarot:{nom:'Tarot',min:3,max:5,hi:1,opp:3,goals:[[4,'4 donnes'],[8,'8 donnes'],[12,'12 donnes']],def:4}};
/* hi : le plus grand total gagne. */
const topS=(g,s)=>GM[g]?.hi?Math.max(...s):Math.min(...s),opDe=(g,o)=>{const d=GF[g]?.OPT||{},r={};for(const k in d)r[k]=(o?.[k]??d[k])?1:0;return r},lvSiege=p=>Z.seats[p]?.lv??Z.level;
const GF={cabanga:CAB,papayoo:PAP,belote:BEL,tarot:TAR},gm=()=>GM[Z?.game]||GM.odin;let TN=null;
/* ne laisse passer que des nombres et des identifiants courts : ce qui vient des autres joueurs n'est jamais du code */
function pure(x,d=0){if(x===null||x===true||x===false)return x;if(typeof x==='number')return Number.isFinite(x)?x:0;if(typeof x==='string')return x.replace(/[^\w-]/g,'').slice(0,16);if(d>5)return null;if(Array.isArray(x))return x.slice(0,130).map(y=>pure(y,d+1));if(typeof x==='object'){const o={};for(const k of Object.keys(x).slice(0,50))if(/^[a-zA-Z]\w{0,11}$/.test(k))o[k]=pure(x[k],d+1);return o}return null}
/* ==== partie en ligne ====
   Pas de serveur à nous : les téléphones échangent par des relais MQTT publics, plusieurs à la fois.
   Tout est chiffré avec le code de la partie. L'état complet est gardé par chaque joueur et par les relais :
   si quelqu'un ferme la page, il retrouve la partie en la rouvrant. */
const RELAIS=window.ODIN_RELAIS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const SITE='https://kboucaul.github.io/Jeux-de-societe/',NK='entraineur-odin-net',AL='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
let N=null,Z=null,ME={id:'',name:'',tel:[],fc:'',fr:[],no:[],out:[],done:[],hid:false,look:0,st:[0,0],fin:'',sg:{}};
const netOK=!window.claude&&!/claude/.test(location.hostname)&&!!window.crypto?.subtle&&!!window.WebSocket;
const rid=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>AL[x%AL.length]).join('');
const nice=c=>c.slice(0,4)+'-'+c.slice(4),okCode=s=>{const l=String(s||'').match(/#p-([A-Za-z0-9-]{8,9})/),c=(l?l[1]:String(s||'')).toUpperCase().replace(/[^A-Z0-9]/g,'');return c.length===8?c:''};
const clean=s=>String(s||'').replace(/[^\p{L}\p{N} '’.-]/gu,'').trim().slice(0,14)||'Joueur',cid=s=>String(s||'').replace(/[^A-Z0-9]/g,'').slice(0,12);
const saveN=()=>{if(F.gone)return;try{localStorage.setItem(NK,JSON.stringify({...ME,code:N?.code||'',z:N?Z:null,log:N?.log,gid:N?.gid,at:Date.now()}))}catch(e){}window.cSale?.()};
/* petit client MQTT 3.1.1 sur WebSocket */
function relay(url,topic,onmsg,onup,subs=[topic+'/s',topic+'/m']){let ws,up=false,dead=false,tm,pg,wait=800,rx=0,buf=new Uint8Array(0);const te=new TextEncoder(),str=s=>{const b=te.encode(s);return[b.length>>8,b.length&255,...b]};
 const pkt=(h,b)=>{let n=b.length;const l=[];do{const d=n%128;n=n/128|0;l.push(n?d|128:d)}while(n);const o=new Uint8Array(1+l.length+b.length);o[0]=h;o.set(l,1);o.set(b,1+l.length);return o};
 const me={z:null,get up(){return up},pub(p,keep,to){if(up)try{ws.send(pkt(keep?0x31:0x30,[...str(to||topic+(keep?'/s':'/m')),...p]))}catch(e){}},close(){dead=true;clearTimeout(tm);clearInterval(pg);try{ws.close()}catch(e){}},kick(){if(dead)return;if(!up||Date.now()-rx>25000){wait=300;try{ws.close()}catch(e){}down()}}};
 const down=()=>{const was=up;up=false;clearInterval(pg);clearTimeout(tm);if(ws)ws.onclose=ws.onmessage=ws.onopen=null;if(!dead){tm=setTimeout(open,wait);wait=Math.min(15000,wait*2)}if(was)onup(me,false)};
 function open(){me.z=null;buf=new Uint8Array(0);try{ws=new WebSocket(url,'mqtt')}catch(e){return down()}ws.binaryType='arraybuffer';ws.onclose=down;tm=setTimeout(()=>{if(!up){try{ws.close()}catch(e){}down()}},9000);
  ws.onopen=()=>ws.send(pkt(0x10,[...str('MQTT'),4,2,0,40,...str('odin'+rid(12))]));
  ws.onmessage=e=>{rx=Date.now();const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;
   while(buf.length>1){let n=0,m=1,i=1,x;do{if(i>=buf.length)return;x=buf[i++];n+=(x&127)*m;m*=128}while(x&128);if(buf.length<i+n)return;const h=buf[0],p=buf.slice(i,i+n);buf=buf.slice(i+n);
    if(h>>4===2){if(p[1]){try{ws.close()}catch(e){}return down()}up=true;wait=800;clearTimeout(tm);ws.send(pkt(0x82,[0,1,...subs.flatMap(t=>[...str(t),0])]));pg=setInterval(()=>{if(Date.now()-rx>50000)return me.kick();ws.send(new Uint8Array([0xC0,0]))},18000);onup(me,true)}
    else if(h>>4===3){const l=p[0]<<8|p[1];onmsg(me,p.slice(2+l+((h>>1&3)?2:0)),new TextDecoder().decode(p.slice(2,2+l)))}}}}
 open();return me}
const sha=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
async function sealK(key,o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(o)))),r=new Uint8Array(12+c.length);r.set(iv);r.set(c,12);return r}
const seal=o=>sealK(N.key,o);
const unseal=async(k,p)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:p.slice(0,12)},k,p.slice(12))));
/* l'état le plus récent gagne ; à égalité, une règle fixe pour que tout le monde tombe d'accord */
const newer=(a,b)=>!b||(a.k!==b.k?a.k>b.k:a.v!==b.v?a.v>b.v:a.by<b.by); /* k : coups joués, v : tout changement */
function tidy(z){const c=a=>(Array.isArray(a)?a:[]).map(x=>x|0).filter(x=>x>=0&&x<54),seat=s=>({id:cid(s.id),name:clean(s.name),bot:!!s.bot,l:lk(s.l),...(s.bot&&[0,1,2].includes(s.lv)?{lv:s.lv}:{})});
 const o={v:z.v|0,k:z.k|0,no:(z.no||[]).slice(0,20).map(cid),by:cid(z.by),phase:['lobby','play','over','fin'].includes(z.phase)?z.phase:'lobby',game:GM[z.game]?z.game:'odin',seats:z.seats.slice(0,8).map(seat),wait:(z.wait||[]).slice(0,8).map(seat),goal:[...GM[GM[z.game]?z.game:'odin'].goals.map(x=>x[0])].includes(z.goal)?z.goal:GM[GM[z.game]?z.game:'odin'].def,aide:!!z.aide,level:Math.min(2,Math.max(0,z.level|0)),op:opDe(z.game,z.op)};
 if(z.g&&o.phase!=='lobby'&&o.game!=='odin'){const g=pure(z.g),n=o.seats.length;if(g.n!==n||g.hand.length!==n||g.score.length!==n||!g.hand.every(h=>Array.isArray(h)&&h.every(x=>Number.isInteger(x)&&x>=0&&x<78))||!(g.turn>=0&&g.turn<n))throw 0;GF[o.game].todo(g);o.g=g}
 else if(z.g&&o.phase!=='lobby'){const g=z.g,n=o.seats.length,ix=x=>Math.min(n-1,Math.max(0,x|0)),per=(a,f)=>Array.from({length:n},(_,i)=>f((a||[])[i]));if(n<2||g.h.length!==n)throw 0;
  o.g={id:cid(g.id),n,score:per(g.score,x=>x|0),h:per(g.h,c),t:c(g.t),last:ix(g.last),pass:g.pass|0,turn:ix(g.turn),starter:ix(g.starter),known:per(g.known,c),out:c(g.out),pt:per(g.pt,x=>x?c(x):null),did:per(g.did,x=>Array.isArray(x)?[String(x[0]).slice(0,1),x[1]|0,x[2]===undefined?-1:x[2]|0]:null),win:ix(g.win)}}
 return o}
const seatOf=id=>Z?Z.seats.findIndex(s=>s.id===id):-1,mySeat=()=>N?seatOf(N.id):-1;
/* les tableaux sont tournés pour que je sois toujours le joueur 0 */
const spin=(g,k)=>{const n=g.n,r=a=>a.map((_,i)=>a[(i+k)%n]),x=i=>(i-k+n)%n;return{...g,score:r(g.score),h:r(g.h),known:r(g.known),pt:r(g.pt),did:r(g.did),last:x(g.last),turn:x(g.turn),starter:x(g.starter),win:x(g.win)}};
const told=d=>!d?'':d[0]==='j'?`joue ${d[1]}${d[2]>=0?`, prend ${nm(d[2])}`:''}`:d[0]==='p'?'passe':'ouvre le tour';
function netG(){const k=mySeat();if(!Z||Z.game!=='odin'||Z.phase==='lobby'||!Z.g||k<0)return null;const g=spin(Z.g,k);if(N.gid!==Z.g.id){N.gid=Z.g.id;N.log=[];N.rev=null;if(ctx==='net')setTimeout(()=>scrollTo(0,0))}
 return{...g,net:1,cfg:{opp:g.n-1,level:Z.level,coach:Z.aide?'avant':'sans',goal:Z.goal},say:g.did.map(told),sel:((ctx==='net'?G:Gs.net)?.sel||[]).filter(c=>g.h[0].includes(c)&&g.turn===0),phase:Z.phase,verd:null,log:N.log,rev:N.rev,ok:0,tot:0}}
const online=id=>{const s=N?.seen[id];return id===N?.id||(s?Date.now()-s.t<26000:Date.now()-(N?.t0||0)<12000)};
/* rang parmi les joueurs présents : le premier fait jouer les Vikings et accueille les arrivants, les suivants prennent le relais s'il ne répond pas */
const rank=()=>{const l=Z.seats.filter(s=>!s.bot&&(s.id===N.id||online(s.id)&&(N.seen[s.id]?.a??1)));return Math.max(0,l.findIndex(s=>s.id===N.id))};
function push(r){r.z={k:Z.k,v:Z.v,by:Z.by};const z=Z;seal({t:'z',z}).then(p=>{if(z===Z)r.pub(p,true)})}
function commit(ch){Z={...Z,...ch,v:Z.v+1,by:N.id};N.rl.forEach(push);changed()}
const settle=(ms)=>{clearTimeout(N.st);N.st=setTimeout(()=>{if(N&&Z)N.rl.forEach(r=>{if(r.up&&(!r.z||newer(Z,r.z)))push(r)})},ms)};
function hi(){if(!N)return;const me=N;seal({t:'hi',id:N.id,name:ME.name,l:ME.look,a:ctx==='net'&&!document.hidden?1:0,v:Z?.v||0,k:Z?.k||0}).then(p=>{if(me===N)N.rl.forEach(r=>r.pub(p,false))})}
async function got(r,p){const me=N;if(!me||p.length<20)return;let m;try{m=await unseal(me.key,p)}catch(e){return}if(me!==N)return;
 try{if(m.t==='z'){const z=tidy(m.z);if(!r.z||newer(z,r.z))r.z={k:z.k,v:z.v,by:z.by};if(newer(z,Z)){Z=z;changed();settle(400+Math.random()*900)}else if(newer(Z,z))settle(300+Math.random()*900)}
  else if(m.t==='hi'){const id=cid(m.id);if(!id||id===N.id)return;const was=online(id),known=!!N.seen[id];N.seen[id]={t:Date.now(),a:m.a?1:0};if(Z){if((m.k|0)<Z.k||(m.k|0)===Z.k&&(m.v|0)<Z.v)settle(200+rank()*900);const nom=clean(m.name);if(!Z.seats.some(s=>s.id===id&&!s.bot)&&!Z.wait.some(s=>s.id===id))setTimeout(()=>{if(me===N)welcome(id,nom,lk(m.l))},rank()*1500)}if(!known){setTimeout(hi,200+Math.random()*700)}if(!was||!known)netDraw()}
  else if(m.t==='ami'&&cid(m.to)===N.id&&okFc(m.fc)){const n=cid(m.n);if(F.ids.includes(n))return;F.ids.unshift(n);await social();wants({n,fc:okFc(m.fc),id:cid(m.id),l:lk(m.l),name:clean(m.name)})}
  else if(m.t==='full'&&cid(m.id)===N.id&&mySeat()<0)N.full=1,netDraw()}catch(e){}}
function welcome(id,name,l){if(!Z||mySeat()<0||Z.no.includes(id)||Z.wait.some(s=>s.id===id))return;const k=seatOf(id),seats=Z.seats.map(s=>({...s}));
 if(k>=0){if(!seats[k].bot)return;seats[k]={id,name,bot:false,l};return commit({seats})}
 const b=seats.map(s=>s.bot).lastIndexOf(true);
 if(Z.phase==='lobby'){if(seats.length<gm().max)seats.push({id,name,bot:false,l});else if(b>=0)seats[b]={id,name,bot:false,l};else return void seal({t:'full',id}).then(p=>N.rl.forEach(r=>r.pub(p,false)));return commit({seats})}
 if(seats.length+Z.wait.length<gm().max||b>=0)commit({wait:[...Z.wait,{id,name,bot:false,l}]});else seal({t:'full',id}).then(p=>N.rl.forEach(r=>r.pub(p,false)))}
function changed(){if(Z.phase==='fin'&&Z.g&&mySeat()>=0&&ME.fin!==Z.g.id){ME.fin=Z.g.id;const w=Z.g.score[mySeat()]===topS(Z.game,Z.g.score),x=ME.sg[Z.game]=ME.sg[Z.game]||[0,0];ME.st[0]++;x[0]++;if(w){ME.st[1]++;x[1]++}}saveN();const g=netG();netTable();if(ctx==='net'){run++;G=g;busy=false;names();netShow();if(TN)tableOpen(TN);else if(G)flow();else netDraw()}else{Gs.net=g;if(tab==='hub')hubDraw()}turnAlert()}
let alerted='';function turnAlert(){const mineNow=N&&Z?.phase==='play'&&Z.g&&mySeat()>=0&&(Z.game==='odin'?Z.g.turn===mySeat():GF[Z.game].todo(Z.g).includes(mySeat()));document.title=mineNow?`À toi de jouer ! ${gm().nom}`:'Jeux de société';const k=mineNow?Z.g.id+(Z.game==='odin'?Z.v:TN?stampOf(TN):''):'';if(k&&k!==alerted)notify('À toi de jouer !',`Tes amis t’attendent sur ${gm().nom}.`,'tour');if(k&&k!==alerted&&ctx==='net')try{navigator.vibrate?.(180)}catch(e){}alerted=k}
async function netFlow(){const id=++run,alive=()=>id===run&&ctx==='net';A=null;hint=false;busy=false;draw();if(G.phase!=='play')return;
 if(G.turn===0){if(!Z.aide)return;const r=await think(view(0),{alive});if(r&&alive()){A=r;drawCoach();drawDock()}return}
 const s=Z.seats[Z.g.turn];if(!s.bot)return;await new Promise(r=>setTimeout(r,1000+rank()*5000));if(!alive())return;const a=await botMove(view(G.turn),lvSiege(Z.g.turn),alive);if(!a||!alive())return;apply(a);sendG()}
/* renvoie la partie dans l'ordre commun et la transmet */
function sendG(){const n=G.n,g=spin({n,id:Z.g.id,score:G.score,h:G.h,t:G.t,last:G.last,pass:G.pass,turn:G.turn,starter:G.starter,known:G.known,out:G.out,pt:Array.from({length:n},(_,i)=>G.pt[i]||null),did:Array.from({length:n},(_,i)=>G.did[i]||null),win:G.win||0},(n-mySeat())%n);commit({phase:G.phase==='pick'?'play':G.phase,g,k:Z.k+1})}
function netDeal(first){let seats=Z.seats.map(s=>({...s})),score=first||!Z.g?seats.map(()=>0):Z.g.score.slice(),st=first||!Z.g?Math.random()*seats.length|0:Z.g.starter+1;
 for(const w of Z.wait){if(seats.some(s=>s.id===w.id))continue;if(seats.length<gm().max){score.push(Math.round(score.reduce((a,b)=>a+b,0)/score.length));seats.push(w)}else{const b=seats.map(s=>s.bot).lastIndexOf(true);if(b>=0)seats[b]=w}}
 const n=seats.length;if(n<gm().min||n>gm().max)return;
 if(Z.game!=='odin'){const pv=first||!Z.g?null:{...Z.g,score};return commit({seats,wait:[],phase:'play',k:Z.k+1,g:GF[Z.game].deal(n,pv,Z.goal,Z.op)})}
 const d=shuffle(deck(n));st%=n;commit({seats,wait:[],phase:'play',k:Z.k+1,g:{id:rid(8),n,score,h:seats.map((_,i)=>d.slice(i*9,i*9+9)),t:[],last:st,pass:0,turn:st,starter:st,known:seats.map(()=>[]),out:[],pt:seats.map(()=>null),did:seats.map(()=>null),win:0}})}
async function enter(code,z){leave(true);const k=await sha('cle:'+code),t=[...(await sha('sujet:'+code))].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join('');
 N={code,id:ME.id,seen:{},log:ME.code===code&&ME.log||[],gid:ME.code===code?ME.gid:'',rev:null,t0:Date.now(),rl:[],key:await crypto.subtle.importKey('raw',k,'AES-GCM',false,['encrypt','decrypt'])};Z=z||null;
 N.rl=RELAIS.map(u=>relay(u,'odin-kb/'+t,got,(r,up)=>{if(!N)return;if(up){hi();const me=N;setTimeout(()=>{if(me===N&&Z&&r.up&&(!r.z||newer(Z,r.z)))push(r)},1500)}netDraw()}));
 N.tk=setInterval(()=>{hi();if(ctx==='net'){if(TN)tableTick();else if(G&&Z?.phase==='play'){if(G.turn)drawCoach()}netDraw()}},9000);
 if(location.hash!=='#p-'+code)try{location.hash='p-'+code}catch(e){}setTimeout(netDraw,9500);saveN();if(Z)changed();else{netShow();netDraw()}
 try{navigator.wakeLock?.request('screen').catch(()=>{})}catch(e){}}
/* en partant, ma place est tenue par un Viking */
function leave(quiet){if(!N)return;const me=N,k=mySeat();clearInterval(N.tk);clearTimeout(N.st);
 if(!quiet&&Z&&k<0&&Z.wait.some(s=>s.id===N.id)){Z={...Z,wait:Z.wait.filter(s=>s.id!==N.id),v:Z.v+1,by:N.id};N.rl.forEach(push)}
 if(!quiet&&Z&&k>=0){const others=Z.seats.some((s,i)=>i!==k&&!s.bot);if(!others)N.rl.forEach(r=>r.pub([],true));else{const seats=Z.seats.map((s,i)=>i===k?{...s,bot:true}:s);Z={...Z,seats:Z.phase==='lobby'?Z.seats.filter((_,i)=>i!==k):seats,v:Z.v+1,by:N.id};N.rl.forEach(push)}}
 const rl=N.rl;setTimeout(()=>rl.forEach(r=>r.close()),quiet?0:900);if(quiet){N=null;Z=null;return}
 setTimeout(()=>{if(N===me){N=null;Z=null;ME.code='';ME.z=null;Gs.net=null;if(ctx==='net')G=null;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}saveN();TN=null;document.title='Jeux de société';names();netShow();netDraw();if(tab==='hub')hubDraw()}},950)}
function names(){NAMES.splice(0,NAMES.length,...DEF);if(ctx==='net'&&Z?.g&&mySeat()>=0){const n=Z.seats.length,k=mySeat();for(let i=1;i<n;i++)NAMES[i]=Z.seats[(i+k)%n].name}}
/* ---- écrans ---- */
function netShow(){const od=ctx==='net'&&!!G,tb=ctx==='net'&&!!TN,play=od||tb;$('net').hidden=tab!=='net'||play;$('jeu').hidden=!(tab==='jeu'||tab==='exo'||od);$('exobar').hidden=tab!=='exo';$('table').hidden=!(TB.includes(tab)||tb);
 $('hd').hidden=tab==='hub';const pg=tab==='aide'||tab==='msg';$('tabs').hidden=tab==='net'||pg;$('nbar').hidden=!play;$('ntt').hidden=!pg&&(tab!=='net'||play);if(!pg)$('ntt').textContent='En ligne';else if(tab!=='msg')$('ntt').textContent='Aide';$('new').hidden=!['jeu',...TB].includes(tab);$('modeline').hidden=tab!=='jeu';if(play)$('nbar').innerHTML=netBar();
 document.body.dataset.p=pg?tab:'';document.body.dataset.g=pg?'net':tab==='net'?(play?Z.game:'net'):GT[tab]||'hub'}
function netStatus(){const up=N.rl.filter(r=>r.up).length,late=Date.now()-N.t0>9000;return up?(Z?'Connecté.':N.full?'Cette partie est complète.':late?'Personne ne répond avec ce code. Vérifie-le, ou demande à ton ami d’ouvrir la partie sur son téléphone.':'Je cherche la partie…'):late?'Pas de connexion au relais. Vérifie ton réseau, ou passe du Wi-Fi à la 4G.':'Connexion…'}
const say2=(l,t)=>`<fieldset class="nf"><legend>${l}</legend>${t}</fieldset>`,sg=(k,v,o)=>`<div class="seg">${o.map(([x,t])=>`<button data-o="${k}" data-v="${x}" aria-pressed="${x===v}">${t}</button>`).join('')}</div>`;
function netDraw(){if(ctx==='net'&&(G||TN)){$('nbar').innerHTML=netBar();return}if(tab!=='net')return;setTimeout(friendsDraw);setTimeout(profDraw);$('nform').hidden=!!N;const k=mySeat(),lob=N&&(!Z||Z.phase==='lobby')&&!(Z&&Z.no.includes(N.id));$('nlob').hidden=!lob;$('nwait').hidden=!N||lob;
 if(!netOK){$('nfp').innerHTML=`Les parties en ligne marchent sur le site : <a href="${SITE}">${SITE.replace('https://','')}</a>`;for(const i of['nnew','njoin'])$(i).disabled=true;return}
 $('nres').hidden=!!N||!ME.code||!ME.z;if(!N){$('ngf').innerHTML=`<div class="gpick">${Object.entries(GM).map(([g,x])=>`<button data-wg="${g}" aria-pressed="${wantG===g}"><b>${x.nom}</b><small>${x.min<x.max?x.min+' à ':''}${x.max} joueurs</small></button>`).join('')}</div>`;$('nnew').textContent=`Créer une partie ${wantG==='odin'?'d’Odin':'de '+GM[wantG].nom}`;if(ME.code)$('nres').textContent=`Reprendre la partie ${nice(ME.code)}`;return}if(!lob){$('nwt').textContent=Z?.no.includes(N.id)?'Tu as été retiré de cette table.':N.full?'Il n’y a plus de place à cette table.':'Tu entres à la prochaine manche, avec le score moyen de la table.';return}
 $('ncd').textContent=nice(N.code);$('nst').textContent=netStatus();const S0=Z?.seats||[],host=Z&&k>=0&&rank()===0;
 $('npl').innerHTML=S0.map((s,i)=>`<div class="pl">${avatar(s.l)}<span><b>${s.name}${i===k?' (toi)':''}</b><small>${s.bot?'Viking simulé':online(s.id)?'prêt':'hors ligne'}</small></span><span class="bt">${addBtn(s)}${host&&i!==k?`<button class="lnk" data-rm="${s.id}" aria-label="Retirer ${s.name}">Retirer</button>`:''}</span></div>${host&&s.bot?`<div class="seg nvl" role="group" aria-label="Niveau de ${s.name}">${LV.map((t,v)=>`<button data-sl="${i}" data-v="${v}" aria-pressed="${(s.lv??Z.level)===v}">${t}</button>`).join('')}</div>`:''}`).join('')+(host&&S0.length<gm().max?'<div class="acts"><button id="nbot">Ajouter un Viking simulé</button></div>':'');
 const mn=gm().min,big=S0.length>gm().max;$('nstart').disabled=!host||S0.length<mn||big;$('nstart').textContent=!Z?'Commencer':host?(big?`${gm().max} joueurs maximum`:S0.length<mn?`Encore ${pl(mn-S0.length,'joueur')}`:`Commencer à ${S0.length}`):'En attente du lancement';
 $('ngm').innerHTML=Z?`<div class="gpick">${Object.entries(GM).map(([g,x])=>`<button data-gm="${g}" aria-pressed="${Z.game===g}" ${host?'':'disabled'}><b>${x.nom}</b><small>${x.min<x.max?x.min+' à ':''}${x.max} joueurs</small></button>`).join('')}</div>`:'';
 $('nopt').innerHTML=(Z?.game==='belote'&&S0.length===4?`<div class="eqs"><p><b>${S0[0].name} et ${S0[2].name}</b> contre <b>${S0[1].name} et ${S0[3].name}</b></p>${host?'<button data-eq="1">Changer les équipes</button>':''}</div>`:'')+(S0.length===2&&Z.game==='odin'?`<p style="margin-top:16px">${DUO}</p>`:'')+(host?`<h3>Réglages de la partie</h3>${say2('Fin de partie',sg('goal',Z.goal,gm().goals))}${say2('Conseils du coach',sg('aide',Z.aide?1:0,[[0,'Non'],[1,'Pour tout le monde']]))}${opH(Z.game,Z.op)?`<h4>Règles de la partie</h4>${opH(Z.game,Z.op)}`:''}${S0.filter(s=>s.bot).length>1?say2('Niveau de tous les Vikings',sg('level',S0.every(s=>!s.bot||(s.lv??Z.level)===Z.level)?Z.level:-1,LV.map((t,i)=>[i,t]))+jauge(nivMoy(S0.filter(s=>s.bot).map(s=>s.lv??Z.level)))):''}`:Z?`<p style="margin-top:16px">${gm().nom}, partie en ${gm().goals.find(x=>x[0]===Z.goal)?.[1].replace('pts','points')}${Z.aide?', avec les conseils du coach pour tous':''}${opT(Z.game,Z.op)}. Tu ne connais pas le jeu ? Lis les règles depuis l’accueil, la partie t’attend.</p>`:'');
 $('nct').innerHTML=ME.tel.map((t,i)=>`<div class="pl ct"><b>${esc(t.n||t.t)}</b><button data-c="${i}" data-w="sms">SMS</button><button data-c="${i}" data-w="wa">WhatsApp</button><button data-c="${i}" data-w="x" aria-label="Oublier ${esc(t.n||t.t)}">Oublier</button></div>`).join('')}
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const netBar=()=>N?`<span class="cd">${nice(N.code)}<small>${N.rl.some(r=>r.up)?'connecté':'reconnexion…'}</small></span><button class="q" data-n="rules" aria-label="Règles du jeu">?</button><button id="xi" data-n="share">Inviter</button><button id="xq" data-n="quit">${N.sure?'Sûr ?':'Quitter'}</button>`:'';
/* ---- amis ----
   Chaque joueur a un code ami, qui donne l'adresse et la clé de sa boîte aux lettres sur les relais.
   On n'annonce sa présence qu'aux amis acceptés. Invitations et demandes restent dans la boîte si l'ami est absent. */
const F={rl:[],seen:{},busy:{},ask:[],inv:[],info:[],sent:{},ids:[],slot:{},box:[],on:false};
const okFc=s=>{const l=String(s||'').match(/ami-([A-Za-z0-9]{10})/),c=(l?l[1]:String(s||'')).toUpperCase().replace(/[^A-Z0-9]/g,'');return c.length===10?c:''},niceFc=c=>c.slice(0,5)+'-'+c.slice(5);
const chans={};const chan=fc=>chans[fc]=chans[fc]||(async()=>({topic:'odin-kb/u/'+[...(await sha('boite:'+fc))].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join(''),key:await crypto.subtle.importKey('raw',await sha('cle-ami:'+fc),'AES-GCM',false,['encrypt','decrypt'])}))();
const friend=fc=>ME.fr.find(f=>f.fc===fc),friendId=id=>ME.fr.find(f=>f.id===id);
const isOn=fc=>Date.now()-(F.seen[fc]||0)<80000;
async function send(fc,o,keep){if(!F.on)return;const c=await chan(fc),me=await chan(ME.fc),p=await sealK(c.key,{n:rid(8),...o,fc:ME.fc,id:ME.id,name:ME.name,l:ME.look,t:Date.now()});if(keep){F.box=[...F.box,{p,to:c.topic+'/k/'+o.k+me.topic.slice(-10)}].slice(-30);F.rl.forEach(flush)}else F.rl.forEach(r=>r.pub(p,false,c.topic+'/m'))}
/* ce qui doit rester dans la boîte part sur chaque relais dès qu'il répond */
const flush=r=>{r.sent=r.sent||new Set();if(r.up)for(const x of F.box)if(!r.sent.has(x)){r.sent.add(x);r.pub(x.p,true,x.to)}};
const yo=r=>{if(!ME.hid&&!(document.hidden&&!canNotify()))ME.fr.forEach(f=>send(f.fc,{k:'yo',r:r?1:0,b:N&&Z?.g&&Z.phase!=='lobby'?1:0}))};
async function social(){if(!netOK||!ME.name||F.on)return;F.on=true;F.t0=Date.now();setTimeout(friendsDraw,9500);setTimeout(profDraw);if(!ME.fc){ME.fc=rid(10);saveN()}const c=await chan(ME.fc);F.key=c.key;
 F.rl=RELAIS.map(u=>relay(u,c.topic,gotF,(r,up)=>{if(up){flush(r);yo(1)}friendsDraw()},[c.topic+'/m',c.topic+'/k/+']));setInterval(()=>{yo(0);if(tab==='net'||tab==='hub')friendsDraw()},25000);for(const o of ME.out)if(o.fc)send(o.fc,{k:'req',n:o.q},true);friendsDraw()}
/* une demande ou une invitation traitée est effacée de la boîte, sur tous les relais */
function done(n){ME.done=[n,...ME.done.filter(x=>x!==n)].slice(0,60);const t=F.slot[n];if(t)F.rl.forEach(r=>r.pub([],true,t));F.ask=F.ask.filter(x=>x.n!==n);F.inv=F.inv.filter(x=>x.n!==n);saveN();toasts();friendsDraw()}
const tell=x=>{F.info=[...F.info.filter(y=>y!==x),x];toasts();setTimeout(()=>{F.info=F.info.filter(y=>y!==x);toasts()},6000)};
function befriend(m){if(!friend(m.fc))ME.fr.push({fc:m.fc,n:m.name,id:m.id,l:lk(m.l),t:Date.now()});ME.no=ME.no.filter(x=>x!==m.fc);ME.out=ME.out.filter(o=>o.fc!==m.fc&&o.id!==m.id);F.seen[m.fc]=Date.now();saveN();send(m.fc,{k:'yo',r:1,b:0});if(tab==='net')netDraw()}
function wants(m){if(m.fc===ME.fc||ME.no.includes(m.fc))return;if(friend(m.fc)||ME.out.some(o=>o.fc===m.fc||o.id===m.id)){const neuf=!friend(m.fc);befriend(m);send(m.fc,{k:'ok'},true);if(neuf)tell(`${m.name} et toi êtes maintenant amis.`);return done(m.n)}
 if(F.ask.length>9||F.ask.some(x=>x.fc===m.fc))return;F.ask.push(m);toasts();friendsDraw();notify(`${m.name} veut t’ajouter en ami`,'Ouvre le jeu pour répondre.','ami')}
async function gotF(r,p,topic){if(p.length<20)return;let m;try{m=await unseal(F.key,p)}catch(e){return}
 try{m={...m,n:cid(m.n),fc:okFc(m.fc),id:cid(m.id),name:clean(m.name),l:lk(m.l),t:+m.t||0};if(!m.fc||m.fc===ME.fc)return;if(topic.includes('/k/'))F.slot[m.n]=topic;
  if(ME.done.includes(m.n)){r.pub([],true,topic);return}if(F.ids.includes(m.n))return;F.ids=[m.n,...F.ids].slice(0,200);const f=friend(m.fc);
  if(m.k==='req')return wants(m);
  if(m.k==='ok'||m.k==='yo'&&!f){if(!f&&ME.out.some(o=>o.fc===m.fc||o.id===m.id)){befriend(m);tell(`${m.name} a accepté ta demande d’ami.`)}return m.k==='ok'?done(m.n):0}
  if(!f)return;
  if(m.k==='yo'||m.k==='bye'){const was=isOn(m.fc);F.seen[m.fc]=m.k==='yo'?Date.now():0;F.busy[m.fc]=m.b;f.t=Date.now();f.id=m.id;f.n=m.name;f.l=m.l;if(m.r&&!ME.hid)send(m.fc,{k:'yo',r:0,b:N&&Z?.g&&Z.phase!=='lobby'?1:0});if(was!==isOn(m.fc)||m.r)saveN();friendsDraw()}
  else if(m.k==='inv'){m.code=okCode(m.code);m.j=(GM[m.j]||{nom:'un jeu'}).nom;if(!m.code||Date.now()-m.t>72e5||N?.code===m.code)return done(m.n);F.inv=F.inv.filter(x=>x.fc!==m.fc);F.inv.push(m);toasts();friendsDraw();notify(`${m.name} t’invite à jouer à ${m.j}`,'Appuie pour rejoindre la partie.','inv')}
  else if(m.k==='msg')mRecu(m);
  else if(m.k==='non')tell(`${m.name} ne peut pas jouer pour l’instant.`)}catch(e){}}
/* bandeau en haut de l'écran, dans tous les onglets */
function toasts(){const l=[...F.inv.map(m=>`<div class="who">${avatar(m.l)}<p><b>${m.name}</b> t’invite à jouer à ${m.j}.</p><button class="go" data-ti="${m.n}">Rejoindre</button><button data-tn="${m.n}">Pas maintenant</button></div>`),...F.ask.map(m=>`<div class="who">${avatar(m.l)}<p><b>${m.name}</b> veut t’ajouter en ami.</p><button class="go" data-ta="${m.n}">Accepter</button><button data-tr="${m.n}">Refuser</button></div>`),...F.info.map(x=>`<div><p>${x}</p></div>`)];if(F.q)l.unshift(`<div><p>${F.q.txt}</p><button class="go" data-qo="1">${F.q.oui}</button><button data-qo="0">Annuler</button></div>`);l.splice(3);
 $('toasts').innerHTML=l.join('');$('hme').classList.toggle('new',F.inv.length+F.ask.length>0);try{if(F.inv.length&&!document.hidden)navigator.vibrate?.(120)}catch(e){}}
const repondre=async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.qo){const q=F.q;F.q=null;toasts();if(d.qo==='1')q.f();return}const q=F.ask.find(x=>x.n===(d.ta||d.tr)),v=F.inv.find(x=>x.n===(d.ti||d.tn));
 if(d.ta&&q){befriend(q);send(q.fc,{k:'ok'},true);done(q.n);tell(`${q.name} et toi êtes maintenant amis.`)}else if(d.tr&&q)done(q.n);
 else if(d.tn&&v){send(v.fc,{k:'non'});done(v.n)}else if(d.ti&&v){done(v.n);show('net');if(N){leave();await new Promise(r=>setTimeout(r,1100))}enter(v.code)}};
$('toasts').onclick=repondre;
/* liste d'amis */
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<60?`vu il y a ${Math.max(1,m)} min`:m<1440?`vu il y a ${Math.round(m/60)} h`:`vu il y a ${pl(Math.round(m/1440),'jour')}`};
function friendsDraw(){if(tab==='hub')hubDraw();if(!netOK||tab!=='net'||ctx==='net'&&(G||TN))return;const lob=N&&!$('nlob').hidden,slot=$(lob?'nsL':'nsF');if($('nam').parentNode!==slot)slot.append($('nam'));
 const fr=[...ME.fr].sort((a,b)=>isOn(b.fc)-isOn(a.fc)||a.n.localeCompare(b.n));
 if(!F.vu){F.vu=1;if(!ME.fr.length)$('ndt').open=true}const up=F.rl.some(r=>r.up);$('nco').textContent=!ME.name?'':up?'Connecté.':Date.now()-(F.t0||Date.now())>9000?'Pas de connexion. Vérifie ton réseau : tes demandes partiront dès son retour.':'Connexion…';
 $('nfl').innerHTML=F.ask.map(m=>`<div class="pl fr"><span class="fa">${avatar(m.l)}</span><span><b>${m.name}</b><small>veut être ton ami</small></span><span class="bt"><button class="go" data-ta="${m.n}">Accepter</button><button class="lnk" data-tr="${m.n}">Refuser</button></span></div>`).join('')+(fr.length?fr.map(f=>{const on=isOn(f.fc),here=lob&&Z?.seats.some(s=>s.id===f.id&&!s.bot),s=F.sent[f.fc]===(N?.code||0);
  return`<div class="pl fr"><span class="fa">${avatar(f.l)}<i class="dot ${on?'on':''}"></i></span><span><b>${f.n}</b><small>${here?'dans la partie':s&&!on?'hors ligne : ton invitation l’attend dans le jeu':on?(F.busy[f.fc]?'en partie':'en ligne'):ago(f.t)}</small></span><span class="bt">${here?'':s?(on?'<em>Invité</em>':`<button data-fp="${f.fc}">Prévenir</button>`):`<button data-fi="${f.fc}">Inviter</button>`}<button class="lnk" data-fx="${f.fc}">${F.sure===f.fc?'Sûr ?':'Retirer'}</button></span></div>`}).join(''):ME.out.length||F.ask.length?'':'<p>Pas encore d’amis.</p>')+ME.out.map(o=>`<div class="pl fr"><span></span><span><b>${o.n||niceFc(o.fc)}</b><small>demande envoyée, en attente de sa réponse</small></span><span class="bt"><button class="lnk" data-fo="${o.fc||o.id}">Annuler</button></span></div>`).join('');
 $('nfc').textContent=ME.fc?niceFc(ME.fc):'';$('nfs').disabled=!ME.fc;$('nnot').hidden=!('Notification'in window)||!('serviceWorker'in navigator)||/iPhone|iPad|iPod/.test(navigator.userAgent)||Notification.permission!=='default'}
const noteA=x=>tell(x);
/* ---- profil ----
   Première visite : on crée d'abord son profil, puis on fait ce qui était demandé (rejoindre une partie, ajouter un ami). */
let edit=false,suite=null,prive=false;
const garde=()=>{try{localStorage.setItem('tablee-test','1');const ok=localStorage.getItem('tablee-test')==='1';localStorage.removeItem('tablee-test');return ok}catch(e){return false}};
/* Safari en navigation privée refuse cet accès : le profil disparaîtra avec l'onglet */
(async()=>{prive=!garde();if(!prive&&/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent)&&navigator.storage?.getDirectory)try{await navigator.storage.getDirectory()}catch(e){prive=true}if(prive&&tab==='net')profDraw()})();
function profDraw(){if(!netOK)return;const lob=N&&!$('nlob').hidden,slot=$(lob?'npL':'npF'),first=!ME.name;if($('npro').parentNode!==slot)slot.append($('npro'));const open=edit||first;$('nped').hidden=!open;$('nform').classList.toggle('first',first);
 $('nft').textContent=first?(suite?.t==='p'?'On t’invite à jouer':suite?.t==='ami'?'On veut jouer avec toi':'Crée ton profil'):'Joue avec tes amis';
 $('nfp').textContent=first?(suite?'Crée ton profil en quelques secondes, et c’est parti.':'Un prénom et un Viking, c’est tout. Pas d’adresse e-mail ni de mot de passe.'):'Crée une partie, envoie le lien, et chacun joue sur son téléphone.';
 $('npok').textContent=first?(suite?.t==='p'?'Enregistrer et rejoindre':suite?.t==='ami'?'Enregistrer et ajouter mon ami':'Enregistrer mon profil'):'Enregistrer';$('npbt').textContent=cVu()?(first?'Récupérer avec un lien':'Autre méthode : un lien de sauvegarde'):first?'J’ai déjà un profil':'Sauvegarder ou récupérer mon profil';cDraw();
 if(first&&APPLI&&IOS&&!F.pv){F.pv=1;$('npb').open=true}$('npcw').hidden=!navigator.clipboard?.readText;$('npw').hidden=!prive;$('npw').textContent=prive?'Tu sembles être en navigation privée : ton profil sera effacé quand tu fermeras cet onglet. Ouvre plutôt le jeu dans un onglet normal.':'';
 $('npc').innerHTML=open?(edit||lob?'<h3>Mon profil</h3>':''):`${lob?'<h3>Mon profil</h3>':''}<div class="pl">${avatar(ME.look)}<span><b>${ME.name}</b><small>${ME.st[0]?`${pl(ME.st[0],'partie')} en ligne, ${pl(ME.st[1],'victoire')}`:'pas encore de partie en ligne'}</small></span><span class="bt"><button id="npe">Modifier</button></span></div>`;
 if(!open)return;const l=ME.look;
 const ox=$('npsw').querySelector('.ong')?.scrollLeft||0;$('npa').innerHTML=avatar(l)+'<div><b>Ton Viking</b><button type="button" data-has="1"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="3.400"/></svg>Au hasard</button></div>';$('npsw').innerHTML=atelier(l);$('npsw').querySelector('.ong').scrollLeft=ox;$('nhid').checked=!!ME.hid}
/* enregistre le prénom écrit ; quiet : sans message, quand on quitte l'écran sans avoir appuyé sur le bouton */
function profOk(quiet){const v=$('nname').value.trim(),neuf=!ME.name;if(!v){if(!quiet){$('npm').textContent='Écris d’abord ton prénom ou un pseudo.';$('nname').focus()}return false}
 ME.name=clean(v);$('nname').value=ME.name;$('npm').textContent='';$('nname').blur();edit=false;profSave();social();try{navigator.storage?.persist?.().catch(()=>{})}catch(e){}
 if(neuf||!quiet)tell(garde()?(neuf?`Bienvenue ${ME.name} ! Ton profil est enregistré.`:'Profil enregistré.'):'Ton navigateur bloque l’enregistrement : ton profil sera perdu en fermant la page.');
 const s=suite;suite=null;netDraw();if(neuf&&!quiet)scrollTo(0,0);if(s?.t==='p')enter(s.c);else if(s?.t==='ami')askFriend(s.c);return true}
const b64u=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),ub64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const base=()=>/^https?:/.test(location.protocol)?location.origin+location.pathname:SITE;
const monLien=()=>base()+'#moi-'+b64u(JSON.stringify({id:ME.id,name:ME.name,fc:ME.fc,look:ME.look,st:ME.st,sg:ME.sg,fr:ME.fr.map(f=>({fc:f.fc,n:f.n,id:f.id,l:f.l}))}));
function lireLien(s){const m=String(s).match(/moi-([\w-]{20,})/);if(!m)return null;try{const d=lireProfil(JSON.parse(ub64(m[1])));return d.name&&d.fc?d:null}catch(e){return null}}
function reprendre(d){if(N)leave(true);ME={...d,tel:ME.tel||[]};saveN();F.gone=true;try{sessionStorage.setItem('retour',ME.name);sessionStorage.setItem('ecran','net')}catch(e){}location.replace(location.pathname+location.search);setTimeout(()=>location.reload(),60)}
async function coller(){let t='';try{t=await navigator.clipboard.readText()}catch(x){if(tab!=='net')go('net');$('npb').open=true;$('nprs').focus();return tell('Appuie longuement dans la case, puis choisis Coller.')}const p=lireLien(t);if(!p)return tell('Aucun profil copié. Dans ton navigateur, ouvre le jeu et touche « Installer » : ton profil est copié tout seul.');ME.name?proposer(p):reprendre(p)}
function proposer(d){if(d.fc===ME.fc)return tell('Ce profil est déjà sur cet appareil.');F.q={txt:ME.name?`Remplacer ton profil <b>${ME.name}</b> par <b>${d.name}</b> ?`:`Récupérer le profil de <b>${d.name}</b> sur cet appareil ?`,oui:ME.name?'Remplacer':'Récupérer',f:()=>reprendre(d)};toasts()}
/* nouveau prénom ou nouvelle tête : la table et les amis sont mis à jour */
let pubT;function profSave(){saveN();profDraw();clearTimeout(pubT);pubT=setTimeout(()=>{const k=mySeat();if(N&&Z&&k>=0){const s=Z.seats[k];if(s.name!==ME.name||s.l!==ME.look)commit({seats:Z.seats.map((x,i)=>i===k?{...x,name:ME.name,l:ME.look}:x)})}yo(0)},500)}
$('npro').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(b.id==='npe'){edit=true;profDraw();return}if(b.id==='npok')return void profOk();
 if(b.id==='npsv'){const t=monLien();if(!ME.fc)return;try{await navigator.clipboard.writeText(t);tell('Lien copié. Colle-le dans tes notes et ne le donne à personne.')}catch(x){$('nprs').value=t;tell('Copie le lien affiché dans la case, et garde-le pour toi.')}return}
 if(b.id==='npcl')return coller();
 if(b.id==='npgo'){const p=lireLien($('nprs').value);if(!p)return tell('Ce lien de sauvegarde n’est pas valable. Colle-le en entier.');return proposer(p)}
 if(b.id==='npdel'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Oui, tout effacer';$('npm').textContent='Ton prénom, tes amis, tes contacts et tes résultats en ligne seront supprimés de cet appareil. '+(cLie()?'Ta sauvegarde en ligne reste : reconnecte-toi pour tout retrouver.':'Tes amis devront te rajouter.');return}
  ME.fr.forEach(f=>send(f.fc,{k:'bye'}));if(N)leave();setTimeout(()=>{F.gone=true;try{localStorage.removeItem(NK);localStorage.removeItem(CK)}catch(e){}location.replace(location.pathname)},1200);b.disabled=true;return}
 let q;if(d.on){ong=d.on;profDraw();q=`[data-on="${d.on}"]`;$('npro').querySelector(q)?.scrollIntoView({block:'nearest',inline:'center'})}else if(d.lk){const[k,v]=d.lk.split(':');ME.look=pose(ME.look,k,+v);profSave();q=`[data-lk="${d.lk}"]`}else if(d.has){ME.look=hasard();profSave();q='[data-has]'}else return;
 $('npro').querySelector(q)?.focus({preventScroll:true})});
$('nname').addEventListener('change',e=>{if(!ME.name||!e.target.value.trim())return;ME.name=clean(e.target.value);e.target.value=ME.name;profSave()});
$('nname').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();profOk()}});$('nname').addEventListener('input',()=>$('npm').textContent='');
for(const[i,b]of[['nami','nadd'],['ncode','njoin'],['nprs','npgo']])$(i).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur();$(b).click()}});
const askFriend=fc=>{if(fc===ME.fc)return noteA('C’est ton propre code. Demande le sien à ton ami.');if(friend(fc))return noteA(`${friend(fc).n} est déjà dans tes amis.`);const q=F.ask.find(x=>x.fc===fc);if(q){befriend(q);send(fc,{k:'ok'},true);return done(q.n)}
 ME.no=ME.no.filter(x=>x!==fc);if(!ME.out.some(o=>o.fc===fc))ME.out=[{fc,q:rid(8)},...ME.out].slice(0,20);saveN();send(fc,{k:'req',n:ME.out.find(o=>o.fc===fc).q},true);friendsDraw();
 const t=Date.now(),dit=()=>F.rl.some(r=>r.up)?noteA('Demande envoyée. Ton ami la verra dès qu’il ouvrira le jeu.'):Date.now()-t>5e3?noteA('Pas de connexion pour l’instant. Ta demande est gardée et partira toute seule.'):setTimeout(dit,300);dit()};
let wantG='odin';
const room=(g=wantG)=>{const c=rid(8);return enter(c,{v:1,k:0,no:[],by:ME.id,game:g,phase:'lobby',seats:[{id:ME.id,name:ME.name,bot:false,l:ME.look}],wait:[],goal:GM[g].def,op:opDe(g),aide:false,level:1})};
/* demander en ami quelqu'un qui est à la même table */
const askSeat=id=>{const s=Z.seats.find(x=>x.id===id);if(!s||friendId(id))return;if(!ME.out.some(o=>o.id===id))ME.out=[{id,n:s.name},...ME.out].slice(0,20);saveN();seal({t:'ami',to:id,id:N.id,fc:ME.fc,l:ME.look,name:ME.name,n:rid(8)}).then(p=>N.rl.forEach(r=>r.pub(p,false)));tell(`Demande d’ami envoyée à ${s.name}.`);netDraw();if(TN)tableDraw(TN);else if(G?.net&&G.phase!=='play')draw()};
const addBtn=s=>s.bot||s.id===ME.id||!ME.fc?'':friendId(s.id)?'<em>Ami</em>':ME.out.some(o=>o.id===s.id)?'<em>Demandé</em>':`<button data-af="${s.id}">Ajouter en ami</button>`;
$('ndt').ontoggle=()=>friendsDraw();
$('nam').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,i=b.id;if(d.ta||d.tr)return repondre(e);
 if(i==='nadd'){if(/#p-/.test($('nami').value)){$('ncode').value=$('nami').value;$('nami').value='';return $('njoin').click()}const c=okFc($('nami').value);if(!c)return noteA('Ce code ami n’est pas complet. Il fait 10 caractères, comme ABCDE-FGHJK.');$('nami').blur();if(!ME.name&&!useName())return;await social();$('nami').value='';askFriend(c)}
 else if(i==='nfs'){const t=`Ajoute-moi en ami pour nos jeux de société : ${/^https?:/.test(location.protocol)?location.origin+location.pathname:SITE}#ami-${ME.fc}`;if(navigator.share)try{await navigator.share({text:t})}catch(e){}else try{await navigator.clipboard.writeText(t);noteA('Lien copié. Colle-le dans un message.')}catch(e){noteA(t)}}
 else if(i==='nnot'){try{const p=await Notification.requestPermission();if(p==='granted')await navigator.serviceWorker.register('sw.js');noteA(p==='granted'?'C’est activé. Tu seras prévenu tant que le jeu reste ouvert en arrière-plan.':'Les notifications sont bloquées dans les réglages de ton navigateur.')}catch(e){noteA('Ce navigateur ne permet pas les notifications ici.')}friendsDraw()}
 else if(d.fi){if(!N)await room();F.sent[d.fi]=N.code;send(d.fi,{k:'inv',code:N.code,j:Z?.game||wantG},true);friendsDraw()}
 else if(d.fp)shareIt(b);
 else if(d.fx){if(F.sure===d.fx){ME.fr=ME.fr.filter(f=>f.fc!==d.fx);ME.no=[d.fx,...ME.no].slice(0,50);F.sure='';send(d.fx,{k:'bye'});saveN()}else{F.sure=d.fx;setTimeout(()=>{F.sure='';friendsDraw()},4000)}friendsDraw()}
 else if(d.fo){const o=ME.out.find(x=>x.fc===d.fo);if(o&&F.on)Promise.all([chan(o.fc),chan(ME.fc)]).then(([c,me])=>F.rl.forEach(r=>r.pub([],true,c.topic+'/k/req'+me.topic.slice(-10))));F.box=[];ME.out=ME.out.filter(o=>o.fc!==d.fo&&o.id!==d.fo);saveN();friendsDraw()}});
$('nhid').onchange=e=>{ME.hid=e.target.checked;saveN();if(ME.hid)ME.fr.forEach(f=>send(f.fc,{k:'bye'}));else yo(1)};
const canNotify=()=>'Notification'in window&&Notification.permission==='granted';
async function notify(t,body,tag){if(!document.hidden||!canNotify())return;try{(await navigator.serviceWorker.ready).showNotification(t,{body,tag,icon:'icon-192.png',badge:'icon-192.png'})}catch(e){}}
function invitedFriend(){const h=location.hash,c=/^#ami-/.test(h)?okFc(h):'',p=/^#moi-/.test(h)?lireLien(h):null;if(!/^#(ami|moi)-/.test(h))return;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
 show('net');if(p)proposer(p);else if(/^#moi-/.test(h))tell('Ce lien de sauvegarde n’est pas valable.');else if(!c)tell('Ce lien d’ami n’est pas valable.');else if(ME.name)social().then(()=>askFriend(c));else suite={t:'ami',c};netDraw()}
/* inviter */
const link=()=>(/^https?:/.test(location.protocol)?location.origin+location.pathname:SITE)+'#p-'+N.code;
const invite=()=>`${ME.name} t’invite à jouer à ${gm().nom} ! Ouvre ce lien sur ton téléphone : ${link()}`;
function phone(s){let t=String(s).replace(/[^\d+]/g,'');if(t.startsWith('00'))t='+'+t.slice(2);if(/^0\d{9}$/.test(t))t='+33'+t.slice(1);return/^\+\d{8,15}$/.test(t)?t:''}
const noteN=x=>{$('nerr').textContent=x};
function sendTo(t,w){const u=w==='sms'?`sms:${t}?&body=${encodeURIComponent(invite())}`:`https://wa.me/${t.slice(1)}?text=${encodeURIComponent(invite())}`,a=document.createElement('a');a.href=u;if(w!=='sms'){a.target='_blank';a.rel='noopener'}document.body.append(a);a.click();a.remove();noteN(`Message prêt pour ${t}. Appuie sur Envoyer, puis reviens ici.`)}
const keepTel=(t,n)=>{ME.tel=[{t,n:String(n||'').trim().slice(0,20)||ME.tel.find(x=>x.t===t)?.n||''},...ME.tel.filter(x=>x.t!==t)].slice(0,30);saveN()};
async function copyLink(b){try{await navigator.clipboard.writeText(invite());const o=b.textContent;b.textContent='Lien copié';setTimeout(()=>b.textContent=o,1800)}catch(e){noteN(link())}}
async function shareIt(b){if(navigator.share)try{await navigator.share({title:'Jeux de société',text:invite()})}catch(e){}else copyLink(b)}
const useName=()=>ME.name?(social(),true):profOk(true)||(profOk(),false);
$('net').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const i=b.id,d=b.dataset;
 if(i==='nnew'){if(useName())room(wantG)}
 else if(i==='njoin'){if(/#ami-/.test($('ncode').value)){$('nami').value=$('ncode').value;$('ncode').value='';return $('nadd').click()}const c=okCode($('ncode').value);if(!c){tell('Le code d’une partie fait 8 caractères, comme ABCD-EFGH.');return}if(useName())enter(c)}
 else if(i==='nleave'||i==='nleave2'){b.disabled=true;setTimeout(()=>b.disabled=false,1200);leave()}
 else if(i==='nstart')netDeal(true);else if(i==='nshare')shareIt(b);else if(i==='ncopy')copyLink(b);
 else if(d.wg){wantG=d.wg;netDraw()}
 else if(d.gm){const x=GM[d.gm];commit({game:d.gm,goal:x.def,op:opDe(d.gm)})}
 else if(i==='nbot'){const u=[...DEF.slice(1),'Olaf','Inga'].find(x=>!Z.seats.some(s=>s.name===x))||'Erik';commit({seats:[...Z.seats,{id:'V'+rid(7),name:u,bot:true,l:TLK[TNM.indexOf(u)]||hasard()}]})}
 else if(d.af)askSeat(d.af);
 else if(d.rm)commit({seats:Z.seats.filter(s=>s.id!==d.rm),no:d.rm[0]==='V'?Z.no:[...Z.no,d.rm]});
 else if(i==='nres'){if(useName())enter(ME.code,ME.z)}
 else if(d.sl)commit({seats:Z.seats.map((s,k)=>k===+d.sl?{...s,lv:+d.v}:s)});else if(d.eq)commit({seats:[Z.seats[0],Z.seats[2],Z.seats[3],Z.seats[1]]});
 else if(d.o==='level')commit({level:+d.v,seats:Z.seats.map(({lv,...s})=>s)});
 else if(d.o)commit({[d.o]:d.o==='aide'?d.v==='1':+d.v});
 else if(i==='nsms'||i==='nwa'){const t=phone($('ntel').value);if(!t){$('ntel').focus();return noteN('Ce numéro semble incomplet. Exemple : 06 12 34 56 78, ou +41… pour l’étranger.')}keepTel(t,$('ntn').value);$('ntel').value=$('ntn').value='';netDraw();sendTo(t,i==='nsms'?'sms':'wa')}
 else if(i==='npick'){try{for(const c of await navigator.contacts.select(['name','tel'],{multiple:true})){const t=phone(c.tel?.[0]||'');if(t)keepTel(t,c.name?.[0])}netDraw();noteN('Choisis SMS ou WhatsApp en face de chaque contact.')}catch(e){}}
 else if(d.c){const t=ME.tel[+d.c];if(d.w==='x'){ME.tel.splice(+d.c,1);saveN();netDraw()}else sendTo(t.t,d.w)}});
$('nopt').addEventListener('change',e=>{const k=e.target.dataset.op;if(k)commit({op:{...Z.op,[k]:e.target.checked?1:0}})});
const hashCode=()=>okCode((location.hash.match(/^#p-([A-Za-z0-9-]+)$/)||[])[1]);
function invited(){const c=hashCode();if(!c||N?.code===c)return;show('net');if(!netOK)return netDraw();$('ncode').value=nice(c);
 if(ME.name)enter(c,ME.code===c?ME.z:null);else{suite={t:'p',c};netDraw()}}
const lireProfil=d=>({id:cid(d.id)||rid(10),name:d.name?clean(d.name):'',tel:Array.isArray(d.tel)?d.tel:[],code:d.at>Date.now()-864e5?d.code||'':'',z:null,log:d.log,gid:d.gid,fc:okFc(d.fc),fr:(Array.isArray(d.fr)?d.fr:[]).map(f=>({fc:okFc(f.fc),n:clean(f.n),id:cid(f.id),t:+f.t||0,l:lk(f.l)})).filter(f=>f.fc),no:Array.isArray(d.no)?d.no:[],out:(Array.isArray(d.out)?d.out:[]).map(o=>({fc:okFc(o.fc),id:cid(o.id),n:o.n?clean(o.n):'',q:cid(o.q)||rid(8)})),done:Array.isArray(d.done)?d.done:[],hid:!!d.hid,look:d.look===undefined?Math.random()*72|0:lk(d.look),st:[d.st?.[0]|0,d.st?.[1]|0],fin:cid(d.fin),sg:Object.fromEntries(Object.keys(GM).map(g=>[g,[d.sg?.[g]?.[0]|0,d.sg?.[g]?.[1]|0]]))});
function netBoot(){let d={};try{d=JSON.parse(localStorage.getItem(NK)||'{}')||{}}catch(e){}try{ME=lireProfil(d)}catch(e){ME=lireProfil({id:cid(d.id),name:clean(d.name||''),fc:d.fc})}try{if(d.z&&ME.code)ME.z=tidy(d.z)}catch(e){}
 $('nname').value=ME.name;if(tab==='net')netDraw();$('npick').hidden=!('contacts'in navigator&&'ContactsManager'in window);if(!navigator.share){$('nshare').hidden=true;$('nshn').hidden=true}
 addEventListener('hashchange',()=>{invited();invitedFriend()});document.addEventListener('visibilitychange',()=>{if(!N)return;if(document.hidden)hi();else{N.rl.forEach(r=>r.kick());hi();if(ctx==='net')netDraw()}});addEventListener('online',()=>[...(N?.rl||[]),...F.rl].forEach(r=>r.kick()));document.addEventListener('visibilitychange',()=>{if(!F.on)return;if(document.hidden){if(!canNotify())ME.fr.forEach(f=>send(f.fc,{k:'bye'}))}else{F.rl.forEach(r=>r.kick());yo(1);friendsDraw()}});
 if(canNotify()&&'serviceWorker'in navigator&&netOK)navigator.serviceWorker.register('sw.js').catch(()=>{});social();invited();invitedFriend();try{const n=sessionStorage.getItem('retour');if(n&&ME.name){sessionStorage.removeItem('retour');tell(`Content de te revoir, ${ME.name} !`)}}catch(e){}}

