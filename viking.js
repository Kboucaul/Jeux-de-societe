/* ==== les Vikings ====
   Un personnage tient dans un seul nombre, chaque trait étant un chiffre. Les trois premiers (cheveux, tunique, barbe) n'ont
   pas bougé : les personnages créés avant gardent exactement la même tête. Ajouter des traits : toujours à la fin de TRAITS. */
const HAIR=[['#e9a13b','blonds'],['#c9472b','roux'],['#8b4a24','châtains'],['#2f2622','noirs'],['#e6cf92','très clairs'],['#a9b4b6','gris']],TUN=[['#d5342b','rouge'],['#2a74d1','bleue'],['#2f9b55','verte'],['#7a4bb0','violette'],['#c2578a','rose'],['#3a3d49','noire']];
const PEAU=[['#f3c49f','claire','#dc9f78'],['#fbdcc4','très claire','#e8b597'],['#dea06f','dorée','#c07f50'],['#a96b43','brune','#8a5233'],['#6f4429','foncée','#56321d']];
const METAL=[['#8fa3a6','acier','#6b8084','#d9b45a'],['#e3b341','or','#b98a26','#8b5a2b'],['#c47a4a','cuivre','#9a5832','#f0d79a'],['#555b69','noir','#3a3f4b','#d9b45a'],['#c2412f','rouge','#952c1e','#f0d79a'],['#3d6fb0','bleu','#2b5288','#f0d79a']];
/* lettre, nombre de valeurs. h cheveux, t tunique, b barbe ou non, p peau, c casque, m sa couleur, f coiffure, s barbe, e expression, d détail, o tenue */
const TRAITS=[['h',6],['t',6],['b',2],['p',5],['c',8],['m',6],['f',6],['s',5],['e',6],['d',7],['o',4]],LMAX=TRAITS.reduce((a,x)=>a*x[1],1);
const lk=l=>Math.min(LMAX-1,Math.max(0,l|0)),lit=l=>{const o={};l=lk(l);for(const[k,n]of TRAITS){o[k]=l%n;l=Math.floor(l/n)}return o},ecrit=o=>{let l=0;for(const[k,n]of[...TRAITS].reverse())l=l*n+Math.min(n-1,Math.max(0,o[k]|0));return l};
const mir=x=>`${x}<g transform="matrix(-1 0 0 1 64 0)">${x}</g>`,P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,L=(d,c,w=2.5)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,O=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
function avatar(l){const a=lit(l),H=HAIR[a.h][0],T=TUN[a.t][0],[S,,S2]=PEAU[a.p],[M,,M2,Mt]=METAL[a.m],noir=a.p>2,fil=a.f||(a.b?-1:2),nu=a.c>=4&&a.c!==6,E='#10292c',bo=noir?'#3a130b':'#a03a2c';let s='';
 /* derrière la tête */
 if(fil===4&&a.c!==3)s+=mir(O(15,29,6,H)+O(12.500,37,6.200,H)+O(15,45,6,H)+O(20,51,5,H));
 if(a.c===3)s+=P('M9 58Q5 5 32 5t23 53z',M2);if(nu&&fil!==5)s+=P('M15.300 36Q12 8 32 8t16.700 28z',H);
 /* tenue */
 s+=P('M8 64q2-17 24-17t24 17z',a.o===2?'#8d9aa0':T);
 if(a.o===2)s+=`<g fill="none" stroke="#6b787e" stroke-width="1.300">${[[14,52,9],[12,55.5,10],[10,59,11],[9.500,62.5,11]].map(([x,y,n])=>`<path d="M${x} ${y}${'q2 2.400 4 0'.repeat(n)}"/>`).join('')}</g>`+P('M23 48h18l-2 16H25z',T);
 if(a.o===3)s+=P('M6 64q1-15 18-17l8 17zM58 64q-1-15-18-17l-8 17z',M2)+P('M32 64l-9-16h18z',T);
 s+=a.o===1?`<g fill="#cdb48c">${[[13,57],[19,53],[26,51],[32,53],[38,51],[45,53],[51,57]].map(([x,y])=>O(x,y,6,'#d8c3a0')).join('')}</g>${L('M14 59l2-3M22 55l1-3M41 52l1 3M48 56l2 3M31 56l1-3','#b49b72',1.5)}`:P('M14 57q18-14 36 0l-5-10H19z','#e9e2d2');
 if(a.o===3)s+=O(32,55,4,'#d9b45a')+O(32,55,1.800,'#a8842f');
 /* cheveux sur les côtés */
 if(a.c!==3){if(fil===2)s+=P('M15 30q-5 14 1 25l7-4V30zM49 30q5 14-1 25l-7-4V30z',H);
  if(fil===3)s+=mir(P('M15 29q-3 7 0 12l6-3v-9z',H)+[[14.500,43],[14,49],[14.500,55]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="4.200" ry="3.700" fill="${H}"/>`).join('')+L('M11.500 46h5.500M11 52h6','#00000026',1.300)+P('M11.500 57.500h6v2.600h-6z','#d9b45a')+P('M12 60h5l1 4h-7z',H))}
 /* visage */
 s+=`<ellipse cx="32" cy="34" rx="15" ry="16" fill="${S}"/>`+P('M36 20q13 5 10 20-3 8-12 10 6-14 2-30z',S2);
 if(fil===1&&a.c!==3)s+=mir(P('M16.500 28q-1.500 7 .5 11l3.500-3v-8z',H));
 const jb=a.b&&a.s!==3;if(a.d===3)s+=(jb?[[20.5,35.2],[22.8,36.6],[25,35.6],[43.5,35.2],[41.2,36.6],[39,35.6]]:[[21.5,38],[24,40],[21,41.2],[42.5,38],[40,40],[43,41.2]]).map(([x,y])=>O(x,y,.9,noir?'#3f2415':'#b5683f')).join('');
 if(a.d===4)s+=mir(L(jb?'M19.500 35.300l7 1.300':'M19 37.500l7 1.500M19.500 41l6 1','#2a74d1',jb?2.200:2));
 /* barbe */
 const bouche=a.e===2?L('M28 44h8',bo):a.e===3?P('M26 41.500h12q-1 6-6 6t-6-6z',bo)+P('M27.500 41.500h9v1.600h-9z','#fff'):a.e===4?`<ellipse cx="32" cy="44" rx="2.600" ry="3.200" fill="${bo}"/>`:a.e===5?L('M27 44q5 2.500 10-2.500',bo):L('M27 43q5 4 10 0',bo);
 if(a.b){const B='M17 34q3 5 9 4l6-2 6 2q6 1 9-4';s+=a.s===1?P('M17 36q4 5 9 4l6-1.500 6 1.500q5 1 9-4-1 11-7 14.500-4 2.500-8 2.500t-8-2.500Q18 47 17 36z',H):a.s===2?P(B+' 1 16-7 21l-8 6-8-6q-8-5-8-21z',H)+P('M27.500 55h9l-1.500 6h-6z',H)+P('M28 56.500h8v2.800h-8z','#d9b45a')+P('M29 59.300h6l-3 4.700z',H):a.s===3?'':a.s===4?P(B+' 3 15-3 22-4 6-12 8-8-2-12-8-6-7-3-22z',H)+L('M25 50q1 5 4 8M39 50q-1 5-4 8','#00000022',1.500):P(B+' 1 16-7 21l-8 6-8-6q-8-5-8-21z',H);
  s+=bouche;if(a.s===3)s+=P('M32 39.500q-4-2-8 1-3 2.500-6 .5 1.500 5 7 4.200 4.500-.7 7-3.200 2.500 2.500 7 3.200 5.500.8 7-4.200-3 2-6-.5-4-3-8-1z',H)}else s+=bouche;
 /* yeux */
 const oeil=x=>(noir?O(x,33,3.300,'#fff'):'')+O(x,33,noir?2:2.200,E),arc=x=>L(`M${x-3} 34.200q3-3.600 6 0`,E,2.200);
 s+=a.e===3?arc(26)+arc(38):a.e===1?oeil(26)+arc(38):a.e===4?O(26,33,3.700,'#fff')+O(38,33,3.700,'#fff')+O(26,33,2,E)+O(38,33,2,E):oeil(26)+oeil(38);
 const so=a.h===3&&noir?'#120c0a':H;if(a.e===2)s+=L('M22 28.800l6 2.200M42 28.800l-6 2.200',nu?so:E,2.300);if(a.e===5)s+=L('M35 28.500q3-2.200 6-.3',nu?so:E,2);
 if(nu||a.c===3||a.c===6)s+=L('M31 35.500q-1.500 3.800 1.500 3.800',S2,2);
 if(a.d===2)s+=L('M22.500 28l5 12','#fff',2.600)+L('M22.500 28l5 12',noir?'#c98a6d':'#c2553f',1.500);
 if(a.d===5&&a.c!==3)s+=mir(`<circle cx="16.500" cy="42.500" r="2.600" fill="none" stroke="#e3b341" stroke-width="1.600"/>`);
 /* casque ou coiffe */
 const dome=P('M15 27Q15 7 32 7t17 20z',M)+P('M34 7q15 1 15 20H38z',M2),bord=P('M13 24h38v6H13z',Mt)+P('M30 24h5v13q-2.500 3-5 0z',Mt)+O(32,7,3,Mt),tete=fil===5?'':P('M15.500 32Q12 8 32 8t16.500 24q-1.500-8-6-10.500Q38 24 30 22.500q-9-1-11 2.500-2.500 2.500-3.500 7z',H)+L('M24 12q-4 2-5.500 6.500','#ffffff30',1.800);
 if(a.c===0)s+=dome+bord;
 else if(a.c===1)s+=mir(P('M15 25Q3 23 6 5q3.500 9 12 10z','#f3e6c8')+P('M15 25Q3 23 6 5q-.5 13 12 16z','#d8c49a'))+dome+bord;
 else if(a.c===2)s+=mir(P('M17 25Q1 24 1 5q4 5 7 5.500Q8 6 9 3q3 7 9 11z','#fff')+L('M4 11q3 8 11 10M9 9q2 5 7 7.500','#c9d3d6',1.400))+dome+bord;
 else if(a.c===3)s+=P('M9 58Q5 5 32 5t23 53l-7-6q4-8 2-19Q47 18 32 18T14 33q-2 11 2 19z',M)+P('M34 5q23 2 21 53l-7-6q4-8 2-19Q48 20 36 18z',M2)+L('M14.500 36Q16 19 32 19t17.500 17',Mt,1.800);
 else if(a.c===4)s+=tete+P('M16 24l-2.500-14 9 6.500L32 7l9.500 9.500 9-6.500L48 24q-16-5-32 0z',M)+P('M34 9l7.500 7.500 9-6.500L48 24q-5-1.800-10-2.300z',M2)+L('M16.500 23.500q15.500-4.500 31 0',Mt,2.500)+O(32,15.500,2.200,'#d5342b')+O(22.500,18.500,1.600,'#2a74d1')+O(41.500,18.500,1.600,'#2a74d1');
 else if(a.c===5)s+=tete+P('M14.800 22q17-6 34.400 0l.3 5.500q-17.500-6-35 0z',M)+P('M36 19.500q7 .5 13.200 2.500l.3 5.500Q43 25 37 24.300z',M2)+O(32,21.800,2.400,Mt);
 else if(a.c===6)s+=P('M15 26Q14 6 32 6t17 20z',M)+P('M34 6q16 1 15 20H38z',M2)+[14,19.5,25.5,32,38.5,44.5,50].map((x,i)=>O(x,25+(i%2)*.8,4.600,i>4?'#dccfb6':'#f1e8d6')).join('')+O(32,5.500,3.600,'#f1e8d6');
 else s+=tete;
 if(a.d===1)s+=L('M16 27.500L48 36.500','#1c1f27',1.800)+`<ellipse cx="38.500" cy="33.500" rx="5.200" ry="4.600" fill="#1c1f27"/>`;
 if(a.d===6)s+=`<g fill="#ffffff30" stroke="#3a2a1c" stroke-width="1.700"><circle cx="25.500" cy="33.500" r="5.300"/><circle cx="38.500" cy="33.500" r="5.300"/></g>`+L('M30.800 33q1.200-1 2.400 0M20 32.500l-3-1M44 32.500l3-1','#3a2a1c',1.700);
 return`<svg class="av" viewBox="-2 -4 68 68" aria-hidden="true">${s}</svg>`}
/* les adversaires simulés, dans l'ordre de TNM */
const TLK=[{},{h:0,t:0,f:3},{h:2,t:1,b:1,c:1},{h:1,t:2,f:2,c:2},{h:4,t:5,b:1,s:2,m:3},{h:3,t:4,f:4,c:5,m:1},{h:5,t:3,b:1,s:4,c:6,m:5},{h:2,t:0,f:3,c:4,m:1,p:2}].map(ecrit),face=i=>avatar(TLK[i]);
/* ---- l'atelier : choisir les traits, chaque choix montré sur son propre Viking ---- */
const NOMS={c:['Casque','À cornes','Ailé','Capuche','Couronne','Bandeau','Bonnet','Tête nue'],f:['','Courts','Longs','Tresses','Bouclés','Rasés'],b:['Sans','Pleine','Courte','Tressée','Moustache','Longue'],e:['Souriant','Clin d’œil','Fier','Hilare','Surpris','Malin'],d:['Rien','Cache-œil','Cicatrice','Taches','Peinture','Anneaux','Lunettes'],o:['Tunique','Fourrure','Mailles','Cape']};
const ONG=[['visage','Visage'],['cheveux','Cheveux'],['barbe','Barbe'],['coiffe','Casque'],['tenue','Tenue'],['detail','Détail']];let ong='visage';
const pose=(l,k,v)=>{const a=lit(l);if(!a.f)a.f=a.b?1:2;if(k==='b'){a.b=v?1:0;a.s=v?v-1:0}else a[k]=v;return ecrit(a)};
const hasard=()=>{const r=n=>Math.random()*n|0,b=r(2);return ecrit({h:r(6),t:r(6),b,p:r(5),c:[0,0,1,2,3,4,5,6,7][r(9)],m:[0,0,0,1,2,3,4,5][r(8)],f:1+r(b?4:4),s:r(5),e:[0,0,1,2,3,4,5][r(7)],d:[0,0,0,1,2,3,4,5,6][r(9)],o:r(4)})};
function atelier(l){const a=lit(l),fil=a.f||(a.b?1:2),V={c:a.c,f:fil,b:a.b?a.s+1:0,e:a.e,d:a.d,o:a.o},T=(k,deb=0)=>`<div class="vk">${NOMS[k].map((t,i)=>i<deb?'':`<button type="button" data-lk="${k}:${i}" aria-pressed="${V[k]===i}">${avatar(pose(l,k,i))}<small>${t}</small></button>`).join('')}</div>`,K=(k,A,t)=>`<div class="lb">${t}</div><div class="sw">${A.map((x,i)=>`<button type="button" data-lk="${k}:${i}" style="--k:${x[0]}" aria-label="${t} ${x[1]}" aria-pressed="${a[k]===i}"></button>`).join('')}</div>`;
 const vide=fil===5&&!a.b;return`<div class="ong" role="group" aria-label="Partie du personnage">${ONG.map(([k,t])=>`<button type="button" data-on="${k}" aria-pressed="${ong===k}">${t}</button>`).join('')}</div>`+(ong==='visage'?K('p',PEAU,'Peau')+T('e'):ong==='cheveux'?K('h',HAIR,'Couleur')+T('f',1)+(a.c<4||a.c===6?'<p class="fine">Une couronne, un bandeau ou la tête nue montrent mieux tes cheveux.</p>':''):ong==='barbe'?K('h',HAIR,'Couleur, comme les cheveux')+T('b'):ong==='coiffe'?(a.c===7?'':K('m',METAL,'Couleur'))+T('c'):ong==='tenue'?K('t',TUN,'Couleur')+T('o'):T('d'))}
