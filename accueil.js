/* ==== accueil ==== */
const SOLO={odin:'jeu',cabanga:'cab',papayoo:'pap'},RULE={odin:'regles',cabanga:'cabr',papayoo:'papr'};
function hubDraw(){if(tab!=='hub')return;$('hme').innerHTML=`${avatar(ME.look)}<span>${ME.name||'Mon profil'}</span>`;
 for(const g of Object.keys(GM)){const s=g==='odin'?S:ST[g]||{},on=ME.sg?.[g]||[0,0];let w=on[1],n=on[0];for(const k of[0,1,2])if(s[k]){w+=s[k][0]||0;n+=s[k][1]||0}const c=$('ch-'+g);c.hidden=!n;c.textContent=`${pl(w,'victoire')} sur ${n}`;
  const z=g==='odin'?(ctx==='jeu'?G:Gs.jeu):TS[g]?.g,run=z&&z.phase!=='fin'&&(z.out.length>0||(z.round||z.hand||1)>1);$('so-'+g).textContent=run?'Continuer':'Solo'}
 const on=ME.fr.filter(f=>isOn(f.fc)),res=N&&Z?`<div class="ban"><p><b>${gm().nom} en ligne</b><small>${Z.phase==='lobby'?'Dans le salon':'Partie en cours'} : ${lst(Z.seats.map(s=>s.id===N.id?'toi':s.name))}</small></p><button class="go" data-hb="net">Reprendre</button></div>`:!N&&ME.code&&ME.z?`<div class="ban"><p><b>${(GM[ME.z.game]||GM.odin).nom} en ligne</b><small>Tu avais quitté la partie ${nice(ME.code)}.</small></p><button class="go" data-hb="res">Reprendre</button></div>`:'';
 $('hres').innerHTML=res;$('hfr').parentNode.hidden=!netOK;$('hfr').classList.toggle('col',!ME.name);$('hfr').innerHTML=!netOK?'':!ME.name?`<div class="neuf">${avatar(ME.look)}<p><b>Joue avec tes amis</b><small>Un prénom, un Viking, et tu peux les inviter.</small></p></div><button class="go" data-hb="me">Créer mon profil</button>`:on.length?`<div class="frs">${on.slice(0,6).map(f=>`<span class="fa">${avatar(f.l)}<i class="dot on"></i><small>${f.n}</small></span>`).join('')}</div><button data-hb="net">Inviter</button>`:`<p>${ME.fr.length?'Aucun ami en ligne pour l’instant.':'Ajoute tes amis pour les voir en ligne et les inviter.'}</p><button data-hb="net">Mes amis</button>`}
$('hub').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.solo)go(SOLO[d.solo]);else if(d.rule)go(RULE[d.rule]);
 else if(d.net){wantG=d.net;if(N&&Z?.phase==='lobby'&&rank()===0&&Z.game!==d.net)commit({game:d.net,goal:GM[d.net].def});go('net')}
 else if(d.hb==='res'){go('net');if(ME.name)enter(ME.code,ME.z)}else if(d.hb==='me'){edit=!!ME.name&&!N;go('net');if(ME.name)setTimeout(()=>$('npro').scrollIntoView({block:'start'}),50)}else if(d.hb)go(d.hb)});
/* exemples des règles */
{const c=(x)=>GU.cabanga.card(x,'sm'),p=(x,g)=>GU.papayoo.card(x,g,'sm'),C=(k,v)=>k*18+v-1;
for(const[i,h]of Object.entries({xc1:c(C(1,6))+'<em>ta carte</em>'+c(C(1,7))+'<em>en face : aucun trou</em>',xc2:c(C(0,4))+'<em>ta carte</em>'+c(C(0,9))+'<em>en face : le trou va de 5 à 8</em>',xc3:[1,18].map(v=>c(C(3,v))).join('')+'<em>1 point</em>'+[5,14].map(v=>c(C(3,v))).join('')+'<em>2 points</em>'+[8,11].map(v=>c(C(3,v))).join('')+'<em>3 points</em>',
 xp1:[8,12,29,35].map(x=>p(x)).join('')+'<em>40 cartes, de 1 à 10</em>'+[40,51,59].map(x=>p(x)).join('')+'<em>20 Payoo, de 1 à 20</em>',xp2:p(16,{pap:16})+'<em>le 7 désigné par le dé : 40 points</em>'}))$(i).innerHTML=h}
for(const b of document.querySelectorAll('[data-son]'))b.onclick=()=>setSon(!SON);$('snd').onchange=e=>setSon(e.target.checked);if(!SON)setSon(false);else $('snd').checked=true;
/* les aides sont coupées par défaut en solo : appliqué une seule fois aux parties déjà enregistrées, ensuite chacun règle comme il veut */
function sansAide(){try{if(localStorage.getItem('tablee-sans-aide'))return;localStorage.setItem('tablee-sans-aide','1');cfg.coach='sans';if(G?.cfg&&!G.exo){if(G.phase==='crit')redo();G.cfg.coach='sans';G.verd=null}for(const t of Object.values(TS))t.cfg.coach='sans';saveT()}catch(e){}}
const boot=d=>{let scr='hub';try{scr=sessionStorage.getItem('ecran')||'hub'}catch(e){}try{if(!d||!d.G&&!d.S)d=JSON.parse(localStorage.getItem(LS))}catch(e){d=null}
 loadT();if(d){cfg=d.cfg||cfg;G=d.G||null;Gs.exo=d.X||null;S=d.S||{};sort=d.sort||'fam';Object.assign(R,d.R||{})}sansAide();drawR();if(G&&G.phase==='pick')G.phase='play';if(!(scr in GT)&&scr!=='net')scr='hub';if(scr==='exo'&&!Gs.exo)scr='jeu';
 tab='hub';go(scr);netBoot();if(tab==='hub')hubDraw()};
const hot=window.claude?.hot;hot?.snapshot?.(state);hot?.ready?hot.ready(boot):boot(hot?.data);
