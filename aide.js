/* ==== aide, nouveautés et boîte à idées ==== */
/* Une ligne par version, la plus récente d'abord. Affichée dans Aide > Nouveautés ; le README reprend la même liste (outils/readme.py). */
const VERSIONS=[
['3.0','28 décembre 2026','La belote et le tarot sont ouverts',['Joue à la belote et au tarot, seul contre des Vikings ou en ligne avec tes amis.','Coche tes règles : belote et rebelote, annonces, capot, coinchée, poignées, petit au bout, chelem.','Dans tous les jeux, choisis le niveau de chaque adversaire et vois le niveau moyen de la table.']],
['2.12','28 décembre 2026','Une nouvelle affiche pour le tarot',['Une main de cartes avec l’Excuse au centre remplace le soleil et les étoiles.']],
['2.11','28 décembre 2026','Les vraies règles du tarot',['Le bouton Règles du tarot explique le règlement officiel, à trois, quatre ou cinq joueurs.','La belote a aussi ses règles.','Les réglages de ces deux jeux s’ouvriront en même temps qu’eux.']],
['2.10','28 décembre 2026','Belote et tarot à venir',['Deux nouvelles affiches sur l’accueil. Les jeux ouvriront plus tard.','Choisis déjà tes règles : belote et rebelote, annonces, poignées, petit au bout.','Les messages sont maintenant à côté de ton personnage.']],
['2.9','28 décembre 2026','Des messages pour tous tes amis',['Écris à un ami hors ligne ou qui n’a pas encore de compte : ton message l’attend.','Les messages s’ouvrent depuis une icône en haut de l’accueil.']],
['2.8','28 décembre 2026','Les messages sont ouverts',['Discute avec un ami, ou crée un groupe et donne-lui un nom.','Tu peux supprimer tes messages et signaler ceux qui posent problème.','Il faut un compte pour écrire et pour lire.']],
['2.7','27 décembre 2026','Aide et boîte à idées',['Un bouton Aide avec les questions courantes et les nouveautés.','Un formulaire pour nous envoyer une idée ou signaler un problème.','La mention « sans aide » ne s’affiche plus quand les aides sont coupées.','La messagerie entre amis et les groupes sont prêts.']],
['2.6','27 décembre 2026','Des Vikings à ton image',['Visage, cheveux, barbe, casque, tenue et détails à choisir sur ton propre personnage.','Un bouton « Au hasard » et des adversaires qui ont chacun leur tête.']],
['2.5','27 décembre 2026','Profil sauvegardé en ligne',['Un compte avec e-mail et mot de passe pour retrouver ton profil sur tous tes appareils.','Prénom, Viking, amis et résultats s’enregistrent tout seuls.']],
['2.4','27 décembre 2026','À toi de jouer',['Une étiquette dorée te prévient quand c’est ton tour, dans les trois jeux.','Le bilan de fin de manche d’Odin est réservé aux modes avec aide.']],
['2.3','27 décembre 2026','Le jeu en application',['Un bouton « Installer » sur Android et iPhone.','Le jeu se met à jour tout seul.','Nouvelle affiche pour Papayoo.']],
['2.2','27 décembre 2026','Profil et amis plus simples',['Le prénom s’enregistre dès la création du profil.','Un lien d’ami à envoyer : la demande part toute seule.','Nouvelle adresse du site.']],
['2.1','27 décembre 2026','Nouveau look',['Le jeu s’appelle « Jeux de société », avec un nouveau logo, des sons et des animations.','Les aides sont coupées par défaut en solo.']],
['2.0','27 décembre 2026','Trois jeux',['Cabanga et Papayoo rejoignent Odin, en solo et en ligne, sur un accueil commun.']],
['1.4','27 décembre 2026','Les amis',['Liste d’amis, présence en ligne, invitations dans le jeu et profil personnalisable.']],
['1.3','27 décembre 2026','Le jeu en ligne',['Parties d’Odin en ligne de 2 à 6 joueurs, avec invitation par lien, SMS ou WhatsApp.','Partie à deux avec 4 couleurs.']],
['1.2','26 décembre 2026','Un coach plus fort',['Nouveau moteur qui a appris en jouant contre lui-même.','Exercices « Mon engage » et « Meilleur coup ».']],
['1.1','26 décembre 2026','Des critiques détaillées',['L’effet de ton coup, ses risques et comment faire mieux.']],
['1.0','26 décembre 2026','Le premier jeu',['Odin contre des adversaires simulés : trois niveaux, de 2 à 6 joueurs, avec un coach.']]];
const FAQ=[
['Jouer seul','Touche Solo sur l’affiche d’un jeu. Le bouton de réglages, en haut à droite de la partie, change les joueurs, leur niveau, l’aide du coach et, pour la belote et le tarot, les règles de la partie.'],
['Choisir le niveau de chaque adversaire','Dans les réglages d’une partie en solo, règle chaque adversaire sur Facile, Moyen ou Difficile. La jauge te montre le niveau moyen de la table. En ligne, celui qui a créé la partie peut le faire pour chaque Viking.'],
['Être aidé pendant la partie','Dans les réglages d’une partie en solo, choisis « Aide avant » pour voir le meilleur coup avant de jouer, ou « Critique après » pour le faire juger ensuite. Dans Odin, l’aide ajoute un bilan en fin de manche.'],
['Jouer en ligne avec des amis','Touche En ligne sur l’affiche d’un jeu, puis « Créer une partie ». Envoie le lien, ou touche Inviter à côté d’un ami de ta liste. Chacun joue sur son téléphone. Des Vikings peuvent compléter la table.'],
['Ajouter un ami','Dans En ligne, ouvre « Ajouter un ami » et envoie ton lien. Quand il l’ouvre, tu reçois sa demande : il te reste à l’accepter.'],
['Discuter avec mes amis','Touche la bulle en haut de l’accueil, puis « Nouvelle conversation ». Choisis un ami, ou plusieurs pour créer un groupe. S’il est hors ligne, il lira ton message en ouvrant le jeu. S’il n’a pas de compte, le message l’attend jusqu’à ce qu’il en crée un. Touche un message pour le supprimer ou le signaler.'],
['Garder mon profil','Sur ton profil, touche Sauvegarder et crée un compte. Avec le même e-mail, tu retrouves ton prénom, ton Viking, tes amis et tes résultats sur un autre appareil.'],
['Installer le jeu sur mon téléphone','Ouvre le jeu dans Safari ou Chrome et touche Installer, en haut de l’accueil. Sur iPhone, il reste trois gestes à faire, que le jeu te montre.'],
['Quelque chose ne marche pas','Ferme complètement le jeu et rouvre-le : il prendra la dernière version. En ligne, vérifie ton réseau et regarde si « Connecté » s’affiche au-dessus de tes amis. Si ça continue, écris-nous.'],
['Mes données','Sans compte, tout reste sur ton appareil. Avec un compte, ton e-mail, ton prénom, tes amis et tes résultats sont enregistrés en ligne, et tu peux les supprimer depuis ton profil. Tes messages sont gardés sur le serveur du jeu : seuls les membres de la conversation les lisent dans l’application, et l’administrateur peut y accéder en cas de signalement. Tes contacts téléphoniques ne quittent jamais ton téléphone.']];
const GEN=[['idee','Une idée'],['probleme','Un problème'],['avis','Un avis']],NV='tablee-version';
let aOng='questions',aG='idee',aT='',aC='',aEtat='';
const vue=()=>{try{return localStorage.getItem(NV)||''}catch(e){return VERSIONS[0][0]}};
/* point rouge sur le bouton Aide tant que la dernière version n'a pas été lue ; rien pour un tout nouveau joueur */
function aidePoint(){const v=vue();if(!v&&!ME.name)try{localStorage.setItem(NV,VERSIONS[0][0])}catch(e){}$('haide').classList.toggle('new',!!(v||ME.name)&&v!==VERSIONS[0][0])}
function aideVa(o='questions'){aOng=o;go('aide');aideDraw()}
function aideDraw(){if(tab!=='aide')return;const o=aOng,V=(v,n)=>`<article class="ver"><h3>${v[2]}</h3><p class="fine">Version ${v[0]}, ${v[1]}</p><ul>${v[3].map(x=>`<li>${x}${!OPT.srv&&/^Un formulaire/.test(x)?' Il ouvre très bientôt.':''}</li>`).join('')}</ul></article>`;
 if(o==='nouveautes'){try{localStorage.setItem(NV,VERSIONS[0][0])}catch(e){}aidePoint()}
 $('aidein').innerHTML=(`<div class="seg" role="group" aria-label="Rubrique">${[['questions','Questions'],['nouveautes','Nouveautés'],['ecrire','Nous écrire']].map(([k,t])=>`<button data-ao="${k}" aria-pressed="${o===k}">${t}</button>`).join('')}</div>`+
 (o==='questions'?`<h2>Aide</h2>${FAQ.map(([q,r])=>`<details class="faq"><summary>${q}</summary><p>${r}</p></details>`).join('')}<h3>Règles et astuces</h3><div class="acts">${Object.entries(RULE).map(([g,t])=>`<button data-ar="${t}">${GM[g].nom}</button>`).join('')}</div>`
 :o==='nouveautes'?`<h2>Nouveautés</h2><div class="vers">${V(VERSIONS[0])}</div><h3>Versions précédentes</h3>${VERSIONS.slice(1).map(v=>V(v)).join('')}<div class="acts"><button class="go" data-ao="ecrire">Proposer une idée</button></div>`
 :!netOK?`<h2>Nous écrire</h2><p>Le formulaire marche sur le site : <a href="${SITE}">${SITE.replace('https://','')}</a></p>`
 :!OPT.srv?'<h2>Nous écrire</h2><p>Le formulaire pour envoyer tes idées et signaler un problème ouvre très bientôt. Reviens vite voir.</p>'
 :aEtat==='ok'?`<h2>Merci !</h2><p>Ton message est bien parti. Il sera lu, et il aide à choisir les prochaines nouveautés.</p><div class="acts"><button data-an="1">Écrire un autre message</button></div>`
 :`<h2>Nous écrire</h2><p>Une idée de jeu, un souci, un mot gentil : tout est lu.</p><form id="aform" novalidate>${aG==='signalement'?'<p class="fine warnp">Tu signales un message reçu dans une conversation.</p>':`<div class="seg" role="group" aria-label="Sujet">${GEN.map(([k,t])=>`<button type="button" data-ag="${k}" aria-pressed="${aG===k}">${t}</button>`).join('')}</div>`}
<label class="fld">Ton message<textarea id="atx" rows="6" maxlength="2000" placeholder="${aG==='probleme'?'Que faisais-tu, et que s’est-il passé ?':aG==='avis'?'Dis-nous ce que tu en penses':'Qu’aimerais-tu trouver dans le jeu ?'}"></textarea></label>
<label class="fld">Ton e-mail, si tu veux une réponse<input id="act" type="email" inputmode="email" autocomplete="email" autocapitalize="off" maxlength="120"></label><input id="ast" name="site" tabindex="-1" autocomplete="off" aria-hidden="true" class="piege">
<p class="fine bad" id="aer" role="alert"></p><button class="go" id="aok">Envoyer</button><p class="fine">Partent avec ton message : ton prénom dans le jeu, la version ${VERSIONS[0][0]} et le type de ton appareil.</p></form>`)).replace(/« /g,'«\u00a0').replace(/ ([»:?!])(?=[\s<.,])/g,'\u00a0$1');if($('atx')){$('atx').value=aT;$('act').value=aC}}
async function aideEnvoi(){const t=$('atx').value.trim(),c=$('act').value.trim(),er=x=>{$('aer').textContent=x},b=$('aok');if(b.disabled)return;aT=$('atx').value;aC=c;if(t.length<3)return er('Écris d’abord ton message.');if(c&&!/^\S+@\S+\.\S+$/.test(c))return er('Cette adresse e-mail n’est pas complète.');
 b.disabled=true;b.textContent='Envoi…';er('');let st=0,j=null;try{const r=await fetch(SB.url+'/functions/v1/jeux-retour',{method:'POST',headers:{apikey:SB.cle,'Content-Type':'application/json'},body:JSON.stringify({genre:aG,texte:t,contact:c,nom:ME.name,site:$('ast').value,version:VERSIONS[0][0],appareil:(APPLI?'application, ':'navigateur, ')+UA})});st=r.status;j=await r.json().catch(()=>null)}catch(e){}
 if(st===200&&j?.ok){aEtat='ok';aT='';aG='idee';if(tab==='aide')aideDraw();return}
 b.disabled=false;b.textContent='Envoyer';er(st===0?'Pas de connexion. Ton message est gardé ici, réessaie dans un instant.':st===429?'Tu as déjà envoyé plusieurs messages. Réessaie dans une heure.':j?.erreur==='contact'?'Cette adresse e-mail n’est pas valable.':'L’envoi n’a pas marché. Ton message est gardé ici, réessaie plus tard.')}
$('haide').onclick=()=>{aEtat='';aideVa($('haide').classList.contains('new')?'nouveautes':'questions')};
$('aide').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if($('atx')){aT=$('atx').value;aC=$('act').value}
 if(d.ao){if(d.ao!=='ecrire'&&aG==='signalement'){aG='idee';aT=''}aEtat='';aOng=d.ao;aideDraw();scrollTo(0,0)}else if(d.ar)go(d.ar);else if(d.ag){aG=d.ag;aideDraw();$('aide').querySelector(`[data-ag=${aG}]`).focus()}else if(d.an){aEtat='';aideDraw()}});
$('aide').addEventListener('submit',e=>{e.preventDefault();aideEnvoi()});
