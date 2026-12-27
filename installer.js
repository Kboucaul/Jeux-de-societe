/* ==== bouton « Installer » ====
   Android (Chrome, Edge, Samsung Internet) : le navigateur fournit une vraie demande d'installation, un appui suffit.
   iPhone et iPad : Apple ne laisse aucun site s'installer seul. Le bouton copie le profil (l'application a sa propre
   mémoire, séparée du navigateur) et montre les trois gestes qui restent, selon la version de Safari. */
const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,ANDR=/Android/.test(UA),APPLI=matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone===true;
const DANS=/FBAN|FBAV|Instagram|Snapchat|musical_ly|TikTok|Line\/|; wv\)/i.test(UA)||IOS&&!/Safari\//.test(UA),AUTRE=/CriOS|FxiOS|EdgiOS|OPiOS|OPT\//.test(UA),IV=+((UA.match(/Version\/(\d+)/)||[])[1]||0);
let demande=null,copie=false;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();demande=e;insDraw();if($('insd').open)insSheet()});
addEventListener('appinstalled',()=>{demande=null;$('hins').hidden=true;$('insd').close();tell('Le jeu est installé. Retrouve son icône sur ton écran d’accueil.')});
const IC={part:'<path d="M8 10H6v11h12V10h-2M12 15V3M8.500 6.500L12 3l3.500 3.500"/>',menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',pts:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="4"/>',ptv:'<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="4"/>',plus:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>',tel:'<rect x="6" y="2.500" width="12" height="19" rx="3"/><path d="M12 8v6M9.500 11.500L12 14l2.500-2.500"/>',ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>'};
const geste=(i,t,x)=>`<li><i><svg viewBox="0 0 24 24" aria-hidden="true">${IC[i]}</svg></i><div><b>${t}</b>${x?`<small>${x}</small>`:''}</div></li>`;
const range=v=>{try{if(v)localStorage.setItem('tablee-bandeau','1');return localStorage.getItem('tablee-bandeau')==='1'}catch(e){return false}};
function insDraw(){const b=$('hins'),bas=APPLI||range();b.hidden=!netOK||!APPLI&&!IOS&&!ANDR&&!demande;
 if(bas)$('hfr').parentNode.after(b);b.className=bas?'ins':'ins haut';
 b.innerHTML=APPLI?'<p><b>Application installée</b><small>Envoie le jeu à tes amis, ils pourront l’installer aussi.</small></p><button data-in="envoi">Envoyer</button>':`<p><b>Installe le jeu</b><small>Il s’ouvre comme une vraie application.</small></p><button data-in="go">Installer</button>${bas?'':'<button class="fx" data-in="non" aria-label="Fermer ce bandeau"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'}`}
function insSheet(){const fin='<button id="insx">Fermer</button>';let h;
 if(DANS)h=`<h2>Encore une étape</h2><p>Tu es dans une autre application, qui bloque l’installation. Ouvre le jeu dans ${IOS?'Safari':'Chrome'}, puis touche Installer.</p><button class="go" id="inslk">Copier le lien</button>`;
 else if(demande)h='<h2>Tout est prêt</h2><p>Ton téléphone va te demander de confirmer.</p><button class="go" id="insgo">Installer maintenant</button>';
 else if(IOS)h=`<h2>Plus que trois gestes</h2><p>Apple ne laisse pas un site s’installer tout seul.</p><ol class="st">${AUTRE?geste('part','Partager','À droite de l’adresse'):IV&&IV<26?geste('part','Partager','Dans la barre de Safari'):IV===26?geste('pts','Touche ··· puis Partager','Ou directement le carré avec une flèche, si tu le vois'):geste('menu','Menu de la page, puis Partager','À côté de l’adresse. Ou directement le carré avec une flèche, si tu le vois')}${geste('plus','Sur l’écran d’accueil','Fais défiler. Absent ? Ajoute-le avec « Modifier les actions », tout en bas')}${geste('ok','Ajouter','En haut à droite')}</ol>${cLie()?'<p class="okp"><b>Ton profil est en ligne.</b> Dans l’application, touche « J’ai déjà un compte » et connecte-toi : tu retrouves tout.</p>':copie?'<p class="okp"><b>Ton profil est copié.</b> Dans l’application, touche « Coller mon profil » pour retrouver ton prénom et tes amis.</p>':''}`;
 else h=`<h2>Plus que trois gestes</h2><p>Ton navigateur ne propose pas encore l’installation directe.</p><ol class="st">${geste('ptv','Touche ⋮','À droite de l’adresse')}${geste('tel','Installer et créer un raccourci','Ou « Ajouter à l’écran d’accueil »')}${geste('ok','Installer')}</ol>`;
 $('insin').innerHTML=(h+fin).replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»').replace(/ \?/g,'\u00a0?')}
async function installer(){if(demande){const d=demande;demande=null;$('insd').close();try{await d.prompt();await d.userChoice}catch(e){}return insDraw()}
 copie=false;if(IOS&&!DANS&&ME.name&&ME.fc&&!cLie())try{await navigator.clipboard.writeText(monLien());copie=true}catch(e){}
 insSheet();if(!$('insd').open)$('insd').showModal()}
$('hins').onclick=async e=>{const i=e.target.closest('button')?.dataset.in;if(i==='go')installer();else if(i==='non'){range(true);insDraw();tell('Tu retrouveras le bouton Installer en bas de l’accueil.')}
 else if(i==='envoi'){const text='Viens jouer à Odin, Cabanga et Papayoo avec moi : '+base();if(navigator.share)try{await navigator.share({text})}catch(x){}else try{await navigator.clipboard.writeText(text);tell('Lien copié.')}catch(x){tell(base())}}};
/* ---- mises à jour : une application installée n'a pas de bouton « recharger » ----
   Au démarrage et à chaque retour dans le jeu, on compare le numéro de version du site à celui de la page ouverte. */
const VER=+((document.currentScript?.src.match(/v=(\d+)/)||[])[1]||0);let vuA=0;
async function maj(){if(!VER||document.hidden||Date.now()-vuA<6e4)return;vuA=Date.now();try{const t=await(await fetch(location.pathname,{cache:'reload'})).text(),v=+((t.match(/installer\.js\?v=(\d+)/)||[])[1]||0);if(!(v>VER))return;
  const fait=sessionStorage.getItem('maj')===String(v),f=()=>{sessionStorage.setItem('maj',v);location.reload()};
  if(!fait&&tab==='hub'&&!N&&!document.querySelector('dialog[open]'))return f();F.q={txt:'Une nouvelle version du jeu est prête. Ta partie sera gardée.',oui:'Mettre à jour',f};toasts()}catch(e){}}
document.addEventListener('visibilitychange',maj);setTimeout(maj,1500);
$('insd').onclick=async e=>{const i=e.target.closest('button')?.id;if(e.target===$('insd')||i==='insx')$('insd').close();else if(i==='insgo')installer();else if(i==='inslk'){try{await navigator.clipboard.writeText(base());e.target.textContent='Lien copié'}catch(x){e.target.textContent=base()}}};
insDraw();
