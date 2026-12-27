import fs from 'fs';const {CAB,PAP}=new Function(fs.readFileSync('../cabanga.js','utf8')+fs.readFileSync('../papayoo.js','utf8')+';return{CAB,PAP}')();
const G=process.argv[2]==='cab'?CAB:PAP,n=+process.argv[3],N=+process.argv[4],hero=+process.argv[5],foe=+process.argv[6];let s=0,ss=0,w=0,m=0;
for(let i=0;i<N;i++){let g=G.deal(n,null,1);g.goal=G===CAB?1:1;while(g.phase!=='over'&&g.phase!=='fin'){const p=G.todo(g)[0];g=G.act(g,p,await G.bot(g,p,p?foe:hero))}const o=g.gain.slice(1).reduce((a,b)=>a+b)/(n-1),x=o-g.gain[0];s+=x;ss+=x*x;m+=g.gain[0];w+=g.gain[0]===Math.min(...g.gain)}
console.log(G.nom,n,'joueurs, niveau',hero,'contre',foe,': points',(m/N).toFixed(1),'écart',(s/N).toFixed(2),'±',Math.sqrt((ss/N-(s/N)**2)/N).toFixed(2),'meilleur score',(100*w/N).toFixed(0)+'%');
