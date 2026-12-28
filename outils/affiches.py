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
def pt(cx,cy,r,a):return f'{cx+r*math.cos(math.radians(a)):.1f} {cy+r*math.sin(math.radians(a)):.1f}'
sx,sy=298,84
ray=''.join(f'<path d="M{pt(sx,sy,50,a-9)}L{pt(sx,sy,88 if i%2==0 else 72,a)}L{pt(sx,sy,50,a+9)}z" fill="{"#f2b632" if i%2==0 else "#ffd876"}"/>' for i,a in enumerate(range(0,360,24)))
star=lambda x,y,r,c='#ffe9a8':'<path d="M'+'L'.join(pt(x,y,r if k%2==0 else r*.36,-90+k*45) for k in range(8))+f'z" fill="{c}"/>'
card=lambda x,y,r,c,t:g(x,y,r,1,f'<rect x="-37" y="-54" width="74" height="108" rx="10" fill="#fffaf0" stroke="#e3b341" stroke-width="4"/>{c}')
num=lambda n,s:f'<text y="{s*.36:.0f}" font-size="{s}" text-anchor="middle" fill="#3a2370" font-family="Cinzel Decorative,serif" font-weight="700">{n}</text>'
fou='<g transform="translate(0 4)"><path d="M-22 8q-6-26 4-30 4 12 18 12T18-22q10 4 4 30z" fill="#d5342b"/><path d="M0-10q14 0 18-12 10 4 4 30H0z" fill="#2a74d1"/><path d="M-22 8h44v8h-44z" fill="#e3b341"/><circle cx="-19" cy="-25" r="5" fill="#e3b341"/><circle cx="19" cy="-25" r="5" fill="#e3b341"/><path d="M-13 16h26q0 16-13 18-13-2-13-18z" fill="#f3c49f"/><circle cx="-5" cy="21" r="1.800" fill="#10292c"/><circle cx="5" cy="21" r="1.800" fill="#10292c"/><path d="M-5 26q5 5 10 0" stroke="#a03a2c" stroke-width="2" fill="none" stroke-linecap="round"/></g>'
tar='<svg viewBox="0 0 400 260" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><path d="M0 0h400v260H0z" fill="#34246b"/><circle cx="306" cy="110" r="140" fill="#402e80"/>'+star(196,44,13)+star(222,92,8)+star(384,24,9)+star(176,120,7)+star(392,150,8)+f'<g class="flo f2">{ray}<circle cx="{sx}" cy="{sy}" r="48" fill="#ffc94a"/><circle cx="{sx}" cy="{sy}" r="39" fill="#ffd876"/><path d="M{sx-19} {sy-7}q7 7 14 0M{sx+5} {sy-7}q7 7 14 0" stroke="#7a4a10" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M{sx-13} {sy+12}q13 13 26 0" stroke="#c0392b" stroke-width="3.500" fill="none" stroke-linecap="round"/><circle cx="{sx-24}" cy="{sy+7}" r="5" fill="#f59d5a"/><circle cx="{sx+24}" cy="{sy+7}" r="5" fill="#f59d5a"/></g>'+\
 '<g class="flo f1">'+card(238,188,-14,num(1,56),0)+card(354,188,14,fou,0)+card(296,182,0,num(21,42)+star(0,-36,9,'#e3b341')+star(0,37,9,'#e3b341'),0)+'</g></svg>'
CAD='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9.500" rx="2.500"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>'
art=lambda c,s,n,p,k:f'<article class="po po-{c} avr">{s}<div><h2>{n}</h2><p>{p}</p><div class="pb"><button class="cad" disabled>{CAD}À venir</button><button data-regl="{k}">Réglages</button></div></div></article>'
new='<!-- a venir -->\n'+art('b',bel,'Belote','Fais équipe et choisis l’atout. 4 joueurs','belote')+'\n'+art('t',tar,'Tarot','Seul contre tous. 3 à 5 joueurs','tarot')+'\n<!-- /a venir -->'
x=open('index.html').read()
if '<!-- a venir -->' in x:x=re.sub(r'<!-- a venir -->.*?<!-- /a venir -->',lambda m:new,x,flags=re.S)
else:
    i=x.index('</article>',x.index('class="po po-p"'))+len('</article>');x=x[:i]+'\n'+new+x[i:]
open('index.html','w').write(x)
