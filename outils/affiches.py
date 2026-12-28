# à lancer à la racine du projet. Dessine les affiches Belote et Tarot (dessins originaux, mêmes personnages que le jeu)
import subprocess,math,re
js="const s=require('fs').readFileSync('viking.js','utf8');eval(s+';globalThis.V=o=>avatar(ecrit(o))');const A=o=>V(o).replace(/^<svg[^>]*>/,'').replace(/<.svg>$/,'');"
def av(o):return subprocess.run(['node','-e',js+f"process.stdout.write(A({o}))"],capture_output=True,text=True,check=True).stdout
H='M0 21C-15 9-21 1-21-8a11 11 0 0121-4 11 11 0 0121 4c0 9-6 17-21 29z';S='M0-19c7 10 18 14 18 24a9 9 0 01-14 7l3 8H-7l3-8a9 9 0 01-14-7c0-10 11-14 18-24z';D='M0-19l15 19-15 19-15-19z'
def g(x,y,r,s,c):return f'<g transform="translate({x} {y}) rotate({r}) scale({s})">{c}</g>'
def fig(l,o,col='#d3243a'):
    n=f'<text y="2" font-size="21" font-weight="800" fill="{col}" font-family="Figtree,sans-serif" text-anchor="middle">{l}</text><path d="{H}" transform="translate(0 13) scale(.36)" fill="{col}"/>'
    return f'<rect x="-52" y="-73" width="104" height="146" rx="13" fill="#fffaf0" stroke="#fff" stroke-width="3"/><rect x="-33" y="-55" width="66" height="110" rx="7" fill="#fbe3b0" stroke="#d9a441" stroke-width="2.5"/>'+f'<g transform="translate(-41 -39) scale(1.16)" clip-path="url(#cfig)">{av(o)}</g>'.replace('scale(1.16)','scale(1.28)')+g(-42,-48,0,1,n)+g(42,48,180,1,n)
bel='<svg viewBox="0 0 400 260" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs><clipPath id="cfig"><path d="M6.500-12h51v84h-51z"/></clipPath></defs><path d="M0 0h400v260H0z" fill="#2c8a57"/><circle cx="292" cy="130" r="150" fill="#339a62"/><circle cx="292" cy="130" r="112" fill="#3dab6f"/>'+''.join(f'<path d="{p}" transform="translate({x} {y}) rotate({r}) scale({k})" fill="#24774a"/>' for p,x,y,r,k in((H,186,40,-14,.8),(S,384,34,14,.8),(D,176,214,10,.8)))+\
 '<g class="flo f1">'+g(246,136,-11,1,fig('D','{h:1,t:0,c:4,m:1,f:3,o:3,p:1}'))+'</g><g class="flo f2">'+g(332,132,9,1,fig('R','{h:2,t:1,c:4,m:1,b:1,s:4,f:1,o:1}'))+'</g>'+\
 '<g transform="translate(290 222)"><circle r="25" fill="#e3b341" stroke="#fff3cf" stroke-width="4"/><circle r="18" fill="none" stroke="#b98a26" stroke-width="2" stroke-dasharray="4 3"/><text y="8" font-size="23" text-anchor="middle" fill="#4a2a08" font-family="Limelight,serif">20</text></g></svg>'
# tarot : une main de cartes en éventail, l'Excuse devant
T='M-1.700 5.500L-3.600 10h7.200L1.700 5.500A4.600 4.600 0 108.600.4 4.600 4.600 0 004.300-2.300 4.600 4.600 0 10-4.300-2.300 4.600 4.600 0 10-1.700 5.500z'
FG='font-family="Figtree,sans-serif" font-weight="800" text-anchor="middle"'
carte=lambda w,h,c:f'<rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" rx="11" fill="#fffaf0"/><rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" rx="11" fill="none" stroke="#12315e" stroke-opacity=".28" stroke-width="2"/>{c}'
def coul(l,d,k,col):
    n=f'<text y="2" font-size="21" fill="{col}" {FG}>{l}</text><path d="{d}" transform="translate(0 14) scale({k})" fill="{col}"/>'
    return carte(82,122,g(-28,-39,0,1,n)+g(28,-39,0,1,n)+f'<path d="{d}" transform="translate(0 14) scale({k*2.6})" fill="{col}"/>')
atout=lambda n:carte(82,122,f'<rect x="-33" y="-53" width="66" height="106" rx="6" fill="#d3303a"/><path d="M-33 0h66v47a6 6 0 01-6 6h-54a6 6 0 01-6-6z" fill="#b3212c"/><circle r="22" fill="#ffd05a"/><circle r="15" fill="none" stroke="#c98a12" stroke-width="2.500"/>'+''.join(f'<text x="{x}" y="-32" font-size="19" fill="#fff" {FG}>{n}</text>' for x in(-20,20)))
gr=lambda x,y,r=5.5:f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffd05a" stroke="#c98a12" stroke-width="1.500"/>'
fou='<path d="M-25 55q-2-19 25-19t25 19z" fill="#2f9b55"/><path d="M-27 34l9 17 9-9 9 13 9-13 9 9 9-17q-27-9-54 0z" fill="#ffd05a"/><path d="M-20-2h40v15a20 22 0 01-40 0z" fill="#f3c49f"/>'\
 '<path d="M-21 0C-44-2-42-30-30-34-28-22-18-16-8-30z" fill="#d3303a"/><path d="M21 0C44-2 42-30 30-34 28-22 18-16 8-30z" fill="#2f9b55"/><path d="M-21 0Q-20-34 0-50 20-34 21 0z" fill="#ffd05a"/><path d="M0-50Q20-34 21 0H0z" fill="#f2b632"/><path d="M-22-4h44v8h-44z" fill="#b3212c"/>'\
 +gr(-31,-36)+gr(31,-36)+gr(0,-52)+gr(-18,51,4)+gr(0,54,4)+gr(18,51,4)+\
 '<circle cx="-8" cy="11" r="2.600" fill="#10292c"/><circle cx="8" cy="11" r="2.600" fill="#10292c"/><circle cx="-13" cy="19" r="3.600" fill="#ec8f6e"/><circle cx="13" cy="19" r="3.600" fill="#ec8f6e"/><path d="M-8 20q8 9 16 0z" fill="#a03a2c"/>'
exc=carte(96,142,'<rect x="-39" y="-62" width="78" height="124" rx="7" fill="#d8ebfa"/>'+g(0,2,0,1,'<clipPath id="cfou"><rect x="-39" y="-64" width="78" height="124" rx="7"/></clipPath><g clip-path="url(#cfou)">'+fou+'</g>'))
ev=lambda a,c:f'<g transform="translate(276 268) rotate({a}) translate(0 -134)">{c}</g>'
tar='<svg viewBox="0 0 400 260" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><path d="M0 0h400v260H0z" fill="#2563ad"/><circle cx="288" cy="130" r="150" fill="#2c6dba"/><circle cx="288" cy="130" r="112" fill="#3a7dca"/>'+''.join(f'<path d="{q}" transform="translate({x} {y}) rotate({r}) scale({k})" fill="#1c5191"/>' for q,x,y,r,k in((T,178,46,-14,1.7),(D,392,30,14,.7),(H,168,212,-10,.7)))+\
 '<g class="flo f1">'+ev(-28,coul('R',H,.36,'#d3243a'))+ev(28,coul('C',S,.36,'#10292c'))+ev(-14.5,atout(21))+ev(14.5,atout(1))+'</g><g class="flo f2">'+g(276,128,0,1,exc)+'</g></svg>'
art=lambda c,s,n,p,k:f'<article class="po po-{c}">{s}<span class="chip" id="ch-{k}" hidden></span><div><h2>{n}</h2><p>{p}</p><div class="pb"><button class="go" data-solo="{k}" id="so-{k}">Solo</button><button data-net="{k}">En ligne</button><button class="ln" data-rule="{k}">Règles</button></div></div></article>'
new='<!-- belote et tarot -->\n'+art('b',bel,'Belote','Fais équipe et choisis l’atout. 4 joueurs','belote')+'\n'+art('t',tar,'Tarot','Seul contre tous. 3 à 5 joueurs','tarot')+'\n<!-- /belote et tarot -->'
x=open('index.html').read()
x=x.replace('a venir -->','belote et tarot -->')
if '<!-- belote et tarot -->' in x:x=re.sub(r'<!-- belote et tarot -->.*?<!-- /belote et tarot -->',lambda m:new,x,flags=re.S)
else:
    i=x.index('</article>',x.index('class="po po-p"'))+len('</article>');x=x[:i]+'\n'+new+x[i:]
open('index.html','w').write(x)
