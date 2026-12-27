/* ==== compte en ligne (facultatif) ====
   E-mail et mot de passe sur Supabase, par appels directs, comme dans le Cahier du CAP Électricien : le même compte marche
   dans les deux. Le profil de jeu a sa propre table (supabase/installation.sql). Tant qu'elle n'existe pas, rien ne s'affiche.
   Les numéros de téléphone enregistrés sur l'appareil ne sont jamais envoyés. */
const SB=window.JEUX_COMPTE||{url:'https://zrjirhlfhvoojqsuxwcj.supabase.co',cle:'sb_publishable_zT3IFEKiVOuIuV9x3Fdy1A_QqSFmYvN'},CK='tablee-compte',TBL='/rest/v1/jeux_profils';
let CPT={};try{CPT=JSON.parse(localStorage.getItem(CK))||{}}catch(e){}
const cSave=()=>{if(F.gone&&!CPT.reste)return;try{localStorage.setItem(CK,JSON.stringify(CPT))}catch(e){}},cVu=()=>netOK&&!!CPT.dispo,cLie=()=>cVu()&&!!CPT.uid;
class CErr extends Error{constructor(m,st,code){super(m);this.st=st;this.code=code}}
async function capi(path,{m='GET',b,auth=false,h={},fin=false}={}){const H={apikey:SB.cle,'Content-Type':'application/json',...h};if(auth){await cJeton();H.Authorization='Bearer '+CPT.at}let r;const t=b?JSON.stringify(b):undefined;
 try{r=await fetch(SB.url+path,{method:m,headers:H,body:t,keepalive:fin&&(t||'').length<6e4})}catch(e){throw new CErr('réseau',0)}
 let j=null;try{j=JSON.parse(await r.text())}catch(e){}if(!r.ok)throw new CErr(j?.msg||j?.message||j?.error_description||j?.error||'erreur '+r.status,r.status,j?.error_code||j?.code||j?.error);return j}
function cSession(j){CPT.at=j.access_token;CPT.rt=j.refresh_token;CPT.exp=Date.now()+(+j.expires_in||3600)*1e3;if(j.user){CPT.uid=j.user.id;CPT.email=j.user.email}delete CPT.perdu;cSave()}
let cRef=null;async function cJeton(){if(!CPT.rt)throw new CErr('déconnecté',401);if(CPT.at&&CPT.exp-Date.now()>6e4)return;cRef=cRef||capi('/auth/v1/token?grant_type=refresh_token',{m:'POST',b:{refresh_token:CPT.rt}}).then(cSession).catch(e=>{if(e.st>=400&&e.st<500&&e.st!==429)cPerdu();throw e}).finally(()=>cRef=null);return cRef}
function cPerdu(){CPT={dispo:1,vuA:CPT.vuA,email:CPT.email,perdu:1};cSave();cDraw()}
const cDit=e=>{const c=String(e.code||''),m=String(e.message||'').toLowerCase();
 return e.st===0?'Pas de connexion internet. Réessaie dans un instant.':c==='invalid_credentials'||m.includes('invalid login')?'E-mail ou mot de passe incorrect.':/already_exists|email_exists/.test(c)||m.includes('already registered')?'Un compte existe déjà avec cet e-mail. Choisis « J’ai déjà un compte ».':c==='weak_password'||m.includes('password should')?'Mot de passe trop simple : au moins 8 caractères, avec des lettres et des chiffres.':c==='email_not_confirmed'?'Confirme d’abord ton e-mail avec le lien reçu, puis reconnecte-toi.':c==='email_address_invalid'||m.includes('invalid format')?'Cette adresse e-mail n’est pas valable.':c==='email_address_not_authorized'?'L’envoi des e-mails n’est pas encore activé sur le serveur.':c==='signup_disabled'?'Les inscriptions sont fermées pour le moment.':c==='same_password'?'C’est déjà ton mot de passe.':e.st===429||c.includes('rate_limit')?'Trop d’essais d’affilée. Réessaie dans quelques minutes.':'Le serveur ne répond pas comme prévu. Réessaie plus tard.'};
const cRet=()=>'?redirect_to='+encodeURIComponent(location.origin+location.pathname);
/* ---- ce qui est sauvegardé ---- */
const paquet=()=>({v:1,id:ME.id,name:ME.name,fc:ME.fc,look:ME.look,hid:!!ME.hid,st:ME.st,sg:ME.sg,fr:ME.fr.map(f=>({fc:f.fc,n:f.n,id:f.id,l:f.l})),no:ME.no,solo:{odin:S,jeux:ST}});
/* deux relevés de résultats : on garde le plus grand de chaque nombre */
const plus=(a,b,p=0)=>{if(p>4)return a;if(typeof b==='number'&&isFinite(b))return typeof a==='number'?Math.max(a,b):b;if(!b||typeof b!=='object')return a;const o=Array.isArray(b)?[...(Array.isArray(a)?a:[])]:{...(a&&typeof a==='object'?a:{})};for(const k of Object.keys(b).slice(0,60))if(k!=='__proto__')o[k]=plus(o[k],b[k],p+1);return o};
const soloPlus=d=>{if(!d?.solo)return;S=plus(S,d.solo.odin);ST=plus(ST,d.solo.jeux);save();saveT()};
/* profil du compte appliqué à cet appareil ; si le code ami change, on repart de zéro */
function cPrend(r){const d=lireProfil(r.data||{});soloPlus(r.data);CPT.maj=r.maj;CPT.der=Date.now();CPT.sale=0;
 if(d.fc!==ME.fc||!F.on){CPT.reste=1;const p={...d,tel:ME.tel||[]},k=ME;ME=p;CPT.sig=JSON.stringify(paquet());cSave();ME=k;return reprendre(d)}
 for(const k of['name','look','hid','st','sg','no'])ME[k]=d[k];ME.fr=d.fr.map(f=>({...f,t:friend(f.fc)?.t||0}));CPT.sig=JSON.stringify(paquet());cSave();saveN();$('nname').value=ME.name;profDraw();friendsDraw();if(tab==='hub')hubDraw();yo(1)}
let cT=0,cPris=false,cConf=null;
/* appelée à chaque enregistrement local : envoi quelques secondes plus tard, seulement si quelque chose a changé */
function cSale(){if(!cLie()||F.gone||cConf)return;clearTimeout(cT);cT=setTimeout(()=>{if(!ME.name||JSON.stringify(paquet())===CPT.sig)return;CPT.sale=1;cSave();cSync()},4000)}
async function cEnvoi(fin){const d=paquet(),s=JSON.stringify(d),x=await capi(TBL+'?on_conflict=id',{m:'POST',auth:true,fin,h:{Prefer:'resolution=merge-duplicates,return=representation'},b:{id:CPT.uid,data:d}});CPT.maj=x?.[0]?.maj||CPT.maj;CPT.sig=s;CPT.sale=JSON.stringify(paquet())===s?0:1;CPT.der=Date.now();cSave()}
async function cSync(premier){if(!cLie()||cPris)return;cPris=true;cEtat();try{const r=(await capi(`${TBL}?id=eq.${CPT.uid}&select=data,maj`,{auth:true}))?.[0];
  if(!r){if(ME.name)await cEnvoi();else if(premier)CPT.vide=1}
  else if(!ME.name)return cPrend(r);
  else if(r.data?.fc!==ME.fc){if(!ME.fr.length&&!ME.st[0]&&!ME.out.length)return cPrend(r);cConf=r;cOuvre('choix')}
  else if(r.maj===CPT.maj){if(CPT.sale||JSON.stringify(paquet())!==CPT.sig)await cEnvoi()}
  else if(!CPT.sale&&JSON.stringify(paquet())===CPT.sig)cPrend(r);
  else{const d=lireProfil(r.data);soloPlus(r.data);ME.st=plus(ME.st,d.st);ME.sg=plus(ME.sg,d.sg);for(const f of d.fr)if(!friend(f.fc)&&!ME.no.includes(f.fc))ME.fr.push({...f,t:0});saveN();await cEnvoi();friendsDraw()}
  delete CPT.err}catch(e){if(CPT.uid)CPT.err=e.st===0?'reseau':'serveur'}finally{cPris=false;cSave();cDraw();cEtat()}}
const cEtatT=()=>cConf?'Deux profils différents : choisis lequel garder':cPris?'Synchronisation…':CPT.err==='reseau'?'Hors ligne : envoi dès le retour du réseau':CPT.err?'Sauvegarde impossible pour le moment':CPT.sale?'Envoi dans un instant':CPT.der?`Sauvegardé ${new Date(CPT.der).toDateString()===new Date().toDateString()?'à '+new Date(CPT.der).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'le '+new Date(CPT.der).toLocaleDateString('fr-FR')}`:'Pas encore sauvegardé';
const cEtat=()=>document.querySelectorAll('.cetat').forEach(e=>e.textContent=cEtatT());
/* ---- bloc dans le profil ---- */
function cDraw(){mLigne();if(mOK()&&MS.liste===null)mListe();if(tab==='msg'&&MS.vue==='liste')mDraw();const b=$('ncp');if(!b)return;b.hidden=!cVu();if(b.hidden)return;
 b.innerHTML=CPT.uid?`<p><b>Sauvegardé en ligne</b><small class="cetat">${cEtatT()}</small></p><button data-cp="${cConf?'choix':'compte'}">${cConf?'Choisir':'Gérer'}</button>`:!ME.name?`<p><b>Déjà un compte ?</b><small>Retrouve ton profil et tes amis.</small></p><button data-cp="in">Connexion</button>`:CPT.perdu?`<p><b>Tu as été déconnecté</b><small>Reconnecte-toi pour reprendre la sauvegarde.</small></p><button data-cp="in">Connexion</button>`:'<p><b>Garde ton profil</b><small>Il n’est que sur cet appareil.</small></p><button data-cp="up">Sauvegarder</button>'}
/* ---- fenêtre du compte ---- */
let cM='up';const cBtn=(id,t,c='')=>`<button type="button" class="${c}" data-ca="${id}">${t}</button>`,cChamp=(id,l,t,a,x='')=>`<label class="fld">${l}<input id="${id}" type="${t}" autocomplete="${a}" ${x}></label>`;
const carte=(d,t,id)=>`<button type="button" class="cch" data-ca="${id}">${avatar(lk(d.look))}<span><b>${clean(d.name||'')}</b><small>${t}<br>${pl((d.fr||[]).length,'ami')}, ${pl(+d.st?.[0]||0,'partie')} en ligne</small></span></button>`;
function cOuvre(m,msg=''){cM=m;const mail=esc(CPT.email||CPT.att||'').replace(/"/g,''),E=cChamp('cem','Ton e-mail','email','username',`inputmode="email" autocapitalize="off" spellcheck="false" value="${mail}"`),dire=`<p class="fine bad" id="cms" role="alert">${msg}</p>`,fx=cBtn('x','Fermer');let h;
 if(m==='in'||m==='up')h=`<h2>${m==='up'?'Sauvegarde ton profil':'Retrouve ton profil'}</h2><div class="seg">${[['up','Créer un compte'],['in','J’ai déjà un compte']].map(([v,t])=>`<button type="button" data-ca="${v}" aria-pressed="${m===v}">${t}</button>`).join('')}</div>${E}${cChamp('cpw','Mot de passe','password',m==='up'?'new-password':'current-password','enterkeyhint="go"')}<label class="chk"><input type="checkbox" id="cvo"> Afficher le mot de passe</label>${dire}<button class="go" id="cgo">${m==='up'?'Créer mon compte':'Me connecter'}</button>${m==='in'?'<button type="button" class="lnk2" data-ca="oubli">Mot de passe oublié</button>':'<p class="fine">Enregistrés en ligne : ton e-mail, ton prénom, tes amis et tes résultats. Jamais tes contacts téléphoniques. Tu peux tout supprimer quand tu veux.</p>'}${fx}`;
 else if(m==='oubli')h=`<h2>Mot de passe oublié</h2><p>Tu vas recevoir un lien pour en choisir un nouveau.</p>${E}${dire}<button class="go" id="cgo">Envoyer le lien</button>${cBtn('in','Retour')}`;
 else if(m==='mail')h=`<h2>Regarde tes e-mails</h2><p>Un lien vient de partir à <b>${mail}</b>. Ouvre-le pour confirmer ton adresse, puis reviens ici te connecter. Pense aux courriers indésirables.</p>${dire}${cBtn('in','C’est fait, me connecter','go')}${cBtn('renvoi','Renvoyer l’e-mail')}${fx}`;
 else if(m==='envoye')h=`<h2>Regarde tes e-mails</h2><p>Si un compte existe avec <b>${mail}</b>, un lien vient de partir. Ouvre-le pour choisir ton nouveau mot de passe.</p>${cBtn('in','Retour')}`;
 else if(m==='nouveau')h=`<h2>Nouveau mot de passe</h2><input type="hidden" id="cem" autocomplete="username" value="${mail}">${cChamp('cpw','8 caractères minimum','password','new-password','enterkeyhint="go"')}<label class="chk"><input type="checkbox" id="cvo"> Afficher le mot de passe</label>${dire}<button class="go" id="cgo">Enregistrer</button>`;
 else if(m==='choix')h=`<h2>Quel profil garder ?</h2><p>Ton compte et cet appareil n’ont pas le même profil. Celui que tu ne choisis pas sera remplacé.</p>${carte(cConf.data||{},'Sur ton compte','ch-compte')}${carte(ME,'Sur cet appareil','ch-ici')}${dire}${cBtn('x','Plus tard')}`;
 else h=`<h2>Ton compte</h2><p><b>${mail}</b><br><span class="cetat">${cEtatT()}</span></p><p>Ton profil s’enregistre tout seul. Connecte-toi avec le même e-mail sur un autre appareil pour le retrouver.</p>${dire}${cBtn('sync','Sauvegarder maintenant')}${cBtn('out','Me déconnecter')}${cBtn('suppr','Supprimer ma sauvegarde en ligne','lnk2')}${fx}`;
 $('cpin').innerHTML=`<form novalidate>${h}</form>`;const d=$('cpd');d.className='feuille'+($('cpw')||$('cem')?' haut':'');if(!d.open)d.showModal()}
const cMsg=t=>{const e=$('cms');if(e)e.textContent=t};
async function cValide(){const e=$('cem')?.value.trim()||'',p=$('cpw')?.value||'',b=$('cgo');if(!b||b.disabled)return;cMsg('');if(cM!=='nouveau'&&!/^\S+@\S+\.\S+$/.test(e))return cMsg('Écris ton adresse e-mail complète.');if($('cpw')&&p.length<(cM==='in'?1:8))return cMsg(cM==='in'?'Écris ton mot de passe.':'Choisis au moins 8 caractères.');
 const t=b.textContent;b.disabled=true;b.textContent='Un instant…';try{
  if(cM==='oubli'){await capi('/auth/v1/recover'+cRet(),{m:'POST',b:{email:e}});CPT.att=e;cSave();return cOuvre('envoye')}
  if(cM==='nouveau'){await capi('/auth/v1/user',{m:'PUT',auth:true,b:{password:p}});$('cpd').close();tell('Mot de passe changé.');return void await cSync(true)}
  const j=cM==='up'?await capi('/auth/v1/signup'+cRet(),{m:'POST',b:{email:e,password:p}}):await capi('/auth/v1/token?grant_type=password',{m:'POST',b:{email:e,password:p}});
  if(!j.access_token){CPT.att=e;cSave();if((j.user||j).identities?.length===0)return cOuvre('in','Un compte existe déjà avec cet e-mail. Connecte-toi.');return cOuvre('mail')}
  const d={dispo:1,vuA:CPT.vuA};CPT=d;cSession(j);await cFini()}catch(x){if(x.code==='email_not_confirmed'){CPT.att=e;return cOuvre('mail',cDit(x))}cMsg(cDit(x));if($('cgo')===b){b.disabled=false;b.textContent=t}}}
/* connecté : on récupère le profil du compte, ou on envoie celui de l'appareil */
async function cFini(){$('cpd').close();await cSync(true);if(F.gone||cConf)return;if(!ME.name){tell('Tu es connecté. Crée ton profil, il sera sauvegardé.');if(tab!=='net')go('net')}else tell(CPT.err?'Tu es connecté. Ton profil sera sauvegardé dès que possible.':`C’est sauvegardé, ${ME.name} !`)}
$('cpd').addEventListener('submit',e=>{e.preventDefault();cValide()});$('cpd').addEventListener('change',e=>{if(e.target.id==='cvo')$('cpw').type=e.target.checked?'text':'password'});
$('cpd').addEventListener('click',async e=>{const b=e.target.closest('button'),a=b?.dataset.ca;if(e.target===$('cpd'))return void $('cpd').close();if(!a)return;
 if(a==='x')$('cpd').close();else if(['in','up','oubli'].includes(a)){const v=$('cem')?.value.trim();if(v)CPT.att=v;if(!CPT.uid&&v)CPT.email='';cOuvre(a)}
 else if(a==='renvoi'){b.disabled=true;try{await capi('/auth/v1/resend'+cRet(),{m:'POST',b:{type:'signup',email:CPT.att}});b.textContent='E-mail renvoyé'}catch(x){b.disabled=false;cMsg(cDit(x))}}
 else if(a==='sync'){b.disabled=true;await cSync();b.disabled=false}
 else if(a==='out'){b.disabled=true;if(CPT.sale||JSON.stringify(paquet())!==CPT.sig)await cSync();try{await capi('/auth/v1/logout?scope=local',{m:'POST',auth:true})}catch(x){}CPT={dispo:1,vuA:CPT.vuA,email:CPT.email};cConf=null;cSave();cDraw();$('cpd').close();tell('Tu es déconnecté. Ton profil reste sur cet appareil.')}
 else if(a==='suppr'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Oui, tout supprimer';return cMsg('Ta sauvegarde en ligne sera effacée pour de bon. Ton profil restera sur cet appareil.')}b.disabled=true;try{await capi('/rest/v1/rpc/jeux_supprimer',{m:'POST',auth:true,b:{}});CPT={dispo:1,vuA:CPT.vuA};cConf=null;cSave();cDraw();$('cpd').close();tell('Ta sauvegarde en ligne est supprimée.')}catch(x){b.disabled=false;cMsg(cDit(x))}}
 else if(a==='ch-compte'){const r=cConf;cConf=null;b.disabled=true;cPrend(r)}
 else if(a==='ch-ici'){b.disabled=true;try{soloPlus(cConf.data);await cEnvoi();cConf=null;$('cpd').close();cDraw();tell('Le profil de cet appareil est sauvegardé en ligne.')}catch(x){b.disabled=false;cMsg(cDit(x))}}});
$('ncp').onclick=e=>{const m=e.target.closest('button')?.dataset.cp;if(m)cOuvre(m)};
/* ---- démarrage ---- */
async function cInit(){if(!netOK||!SB.url)return;const h=new URLSearchParams(location.hash.slice(1));
 if(h.get('access_token')||h.get('error_code')||h.get('error')){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  if(!h.get('access_token'))tell(/expired/.test(h.get('error_code')||'')?'Ce lien a expiré. Redemande un e-mail.':'Ce lien n’est pas valable.');
  else{CPT={dispo:1};cSession({access_token:h.get('access_token'),refresh_token:h.get('refresh_token'),expires_in:h.get('expires_in')});try{const u=await capi('/auth/v1/user',{auth:true});CPT.uid=u.id;CPT.email=u.email;cSave();cDraw();if(tab!=='net')go('net');if(h.get('type')==='recovery')return cOuvre('nouveau');return cFini()}catch(e){CPT={dispo:1};cSave();tell('Ce lien n’est pas valable ou a expiré.')}}}
 cDraw();if(CPT.uid)cSync();
 document.addEventListener('visibilitychange',()=>{if(!cLie()||F.gone||cConf)return;if(!document.hidden)cSync();else if(!cPris&&ME.name&&JSON.stringify(paquet())!==CPT.sig){clearTimeout(cT);CPT.sale=1;cSave();cEnvoi(true).catch(()=>{})}});addEventListener('online',()=>cSync());
 /* la table existe-t-elle ? 404 : pas encore installée. Vérifié une fois par jour, et à chaque ouverture tant qu'elle manque */
 if(CPT.dispo&&Date.now()-(CPT.vuA||0)<864e5)return;try{await capi(TBL+'?select=id&limit=1');CPT.dispo=1}catch(e){if(e.st===0||e.st>=500||e.st===429)return;CPT.dispo=e.st===404?0:1}CPT.vuA=Date.now();cSave();cDraw();if(tab==='hub')hubDraw()}
