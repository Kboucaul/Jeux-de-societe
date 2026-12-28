/* ==== effets : sons, cartes qui volent, fête ==== tout se coupe si l'appareil demande moins d'animations */
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let AC=null,SON=true;try{SON=localStorage.getItem('tablee-son')!=='0'}catch(e){}
addEventListener('pointerdown',()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}},{passive:true});
function ton(f,at,d,vol,type='sine',f2=0){const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}
function bruit(at,d,fc,vol){const t=AC.currentTime+at,n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n)**2;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=fc;f.Q.value=.8;g.gain.value=vol;s.connect(f).connect(g).connect(AC.destination);s.start(t)}
const SONS={carte(){bruit(0,.07,2400,.35);bruit(.02,.05,700,.2)},donne(){for(let i=0;i<5;i++)bruit(i*.055,.05,2000+i*180,.22)},cabanga(){for(const[a,f]of[[0,190],[.12,150],[.24,240]]){ton(f,a,.2,.4,'triangle',f/3);bruit(a,.06,1100,.3)}},prend(){bruit(0,.12,900,.3);ton(200,.02,.16,.14,'triangle',120)},tour(){ton(587,0,.13,.1);ton(880,.1,.2,.1)},gagne(){[523,659,784,1047].forEach((f,i)=>ton(f,i*.12,.36,.16,'triangle'));ton(1319,.48,.6,.12,'triangle')},perd(){ton(392,0,.24,.12,'triangle');ton(311,.18,.4,.12,'triangle')}};
function son(k){if(!SON||!AC||AC.state!=='running'||document.hidden)return;try{SONS[k]()}catch(e){}}
function setSon(v){SON=v;try{localStorage.setItem('tablee-son',v?'1':'0')}catch(e){}for(const b of document.querySelectorAll('[data-son]')){b.setAttribute('aria-pressed',v);b.setAttribute('aria-label',v?'Couper les sons':'Activer les sons')}$('snd').checked=v;if(v)setTimeout(()=>son('tour'),60)}
/* un effet ne se joue qu'une fois, même si l'écran est redessiné */
const DEJA={};const once=(k,v)=>DEJA[k]!==v&&(DEJA[k]=v,true);
const mid=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
function fly(el,from,d=0,ms=340){if(!el||!from||calm())return;const[a,b]=mid(el),[x,y]=mid(from);el.animate([{transform:`translate(${x-a}px,${y-b}px) scale(.55) rotate(${(x-a)/14}deg)`,opacity:.3},{opacity:1,offset:.35},{transform:'none',opacity:1}],{duration:ms,delay:d,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'})}
function dealIn(l){if(calm())return;[...l].forEach((c,i)=>c.animate([{transform:'translateY(70px) rotate(8deg)',opacity:0},{transform:'none',opacity:1}],{duration:300,delay:i*32,easing:'cubic-bezier(.2,.9,.3,1.1)',fill:'backwards'}))}
/* petit chiffre qui s'envole au-dessus d'un joueur */
function rise(el,txt,bad){if(!el)return;const[x,y]=mid(el),b=document.createElement('div');b.className='rise'+(bad?' bad':'');b.textContent=txt;b.style.left=x+'px';b.style.top=y+'px';document.body.append(b);if(calm())return void setTimeout(()=>b.remove(),1200);b.animate([{transform:'translate(-50%,-20%) scale(.4)',opacity:0},{transform:'translate(-50%,-70%) scale(1.15)',opacity:1,offset:.2},{transform:'translate(-50%,-90%) scale(1)',opacity:1,offset:.7},{transform:'translate(-50%,-150%)',opacity:0}],{duration:1500}).onfinish=()=>b.remove()}
function fete(){son('gagne');if(calm())return;const C=['#e0452c','#ffc62e','#2a74d1','#ff8a3d','#7440b8','#2f9b55'],w=innerWidth,f=document.createDocumentFragment(),L=[];for(let i=0;i<70;i++){const p=document.createElement('i');p.className='conf2';p.style.background=C[i%6];p.style.left=w*(.1+.8*Math.random())+'px';if(i%3===0)p.style.borderRadius='50%';f.append(p);L.push(p)}document.body.append(f);
 for(const p of L){const dx=(Math.random()-.5)*w*.6,r=Math.random()*1400-700;p.animate([{transform:'translate(0,-30px)',opacity:1},{transform:`translate(${dx}px,${innerHeight*(.75+Math.random()*.4)}px) rotate(${r}deg)`,opacity:.9}],{duration:1700+Math.random()*1500,delay:Math.random()*350,easing:'cubic-bezier(.25,.4,.6,1)',fill:'backwards'}).onfinish=()=>p.remove()}}
const CROWN='<svg class="crown" viewBox="0 0 24 16" aria-label="Gagnant"><path d="M1 3l5 5 6-7 6 7 5-5-2 12H3z" fill="#ffc62e" stroke="#8a5a00" stroke-width="1.200" stroke-linejoin="round"/></svg>';
/* --- Odin --- */
function odinFx(){if($('jeu').hidden)return;const seat=p=>p?$('foes').children[p-1]?.querySelector('.av'):$('dock').hidden?$('mid'):$('dockin');
 if(G.phase==='over'||G.phase==='fin'){const k=G.hand+G.score.join()+(G.id||'');if(once('ofin',k)){const w=G.score[0]===Math.min(...G.score);if(G.phase==='fin')w?fete():son('perd');else if(G.win===0)son('gagne')}}
 if(!G.out.length&&!G.t.length&&G.h[0].length===9&&once('odeal',G.h[0].slice().sort().join())){dealIn($('dockin').querySelectorAll('.card'));son('donne')}
 if(G.t.length&&G.phase!=='pick'&&once('oplay',G.last+':'+G.t.join()+':'+G.out.length)){$('mid').querySelectorAll('.card').forEach((c,i)=>fly(c,seat(G.last),i*45));son('carte');if(G.t.length>3)navigator.vibrate?.(30)}
 if(G.net&&G.turn===0&&G.phase==='play'&&once('otour',G.id+G.out.length+G.pass))son('tour')}
/* --- Cabanga et Papayoo --- */
function tableFx(t){const g=t.g,n=g.n,seat=p=>p===t.me?($('tdk').hidden?$('tm'):$('tdi')):$('tf').children[GM[t.game].hi?n-1-(p-t.me+n)%n:(p-t.me-1+n)%n]?.querySelector('.av'),k=g.id+':'+g.out.length;
 if(!g.out.length&&once('tdeal',g.id+(g.up>=0&&g.phase==='play'?'b':''))){dealIn($('tdi').querySelectorAll('[data-c]'));son('donne')}
 if(g.phase==='over'||g.phase==='fin'){if(once('tfin',g.id)){const w=g.score[t.me]===topS(t.game,g.score);if(g.phase==='fin')setTimeout(()=>w?fete():son('perd'),500);else if(t.game==='cabanga'&&!g.hand[t.me].length)setTimeout(()=>son('gagne'),300)}}
 if(t.game==='cabanga'){const e=g.ev;if(!e)return;if(once('cplay',k)){fly($('tm').querySelector('.slot.new .cb'),seat(e.p));son('carte')}
  const m=e.thr.reduce((s,x)=>s+x[1].length,0);if(m&&once('cthr',k+':'+m)){const l=$('tm').querySelectorAll('.thr .cb');let i=0,last=e.thr.length-1;e.thr.forEach((x,j)=>x[1].forEach(()=>{if(j===last)fly(l[i],seat(x[0]),60*(i%5),420);i++}));son('cabanga');navigator.vibrate?.([40,40,70])}
  if(!g.w&&e.drew&&once('cdrew',k))setTimeout(()=>onTable(t)&&rise(seat(e.p),`+${pl(e.drew,'carte')}`,e.p===t.me),m?350:150)}
 else if(GM[t.game].hi?g.out.length:g.phase!=='ecart'){if(!g.out.length&&once('pgot',g.id)){$('tdi').querySelectorAll('.got').forEach((c,i)=>fly(c,seat((t.me-1+n)%n),i*70,420))}
  if(g.out.length&&once('pplay',k)){const tr=g.trick.length?g.trick:g.last.cards,c=$('tm').querySelectorAll('.trick .pp');fly(c[tr.length-1],seat(tr[tr.length-1][0]));son('carte');
   if(!g.trick.length&&g.last)setTimeout(()=>{if(!onTable(t))return;const q=g.last;if(q.pts){const hi=GM[t.game].hi;rise(seat(q.win),`+${t.game==='tarot'?pts(q.pts/2).replace(',0',''):q.pts}`,hi?GU[t.game].contre(t,q.win):q.win===t.me);son('prend')}},420)}}
 if(t.net&&GF[t.game].todo(g).includes(t.me)&&once('ttour',stampOf(t)))son('tour')}
/* ---- « à toi de jouer » : le même signe dans les trois jeux ----
   À mon tour, une étiquette dorée se pose sur ma main, qui s'éclaire ; quand j'attends, ma main s'assombrit un peu.
   etat : 'moi', 'attente' ou '' (critique, exercice, fin de manche : aucun signe). cle change à chaque nouveau tour. */
const tours={};
function tour(d,etat,txt,cle){const moi=etat==='moi',e=d.querySelector('.tour span'),neuf=moi&&tours[d.id]!==cle;d.classList.toggle('moi',moi);d.classList.toggle('attente',etat==='attente');tours[d.id]=moi?cle:'';
 if(moi){if(e.textContent!==txt)e.textContent=txt}else setTimeout(()=>{if(!d.classList.contains('moi'))e.textContent=''},260);
 if(!neuf||calm()||d.hidden)return;d.querySelectorAll('.hand button').forEach((c,i)=>{if(!c.getAnimations().some(a=>a.playState==='running'))c.animate([{transform:'none'},{transform:'translateY(-9px)',offset:.45},{transform:'none'}],{duration:380,delay:120+i*26,easing:'ease-out'})})}
