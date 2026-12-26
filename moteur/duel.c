#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include "engine.c"
/* duel n mode N samp : le joueur 0 utilise `mode`, les autres `adv`. 0 ancienne règle, 1 politique apprise, 2 ancien coach (simulations avec ancienne règle), 3 nouveau coach */
static u64 known[6],out,pt[6];static int ptk[6],ptv[6];
static Act dec(St*s,int m,int ns){if(m<2)return best(s,m);int p=s->turn,n=s->n;memset(&Q,0,sizeof Q);Q.s=*s;for(int i=0;i<n;i++){int q=(p+i)%n;Q.s.cnt[i]=s->cnt[q];Q.s.h[i]=i?0:s->h[q];Q.known[i]=i?known[q]:0;if(m==3&&i&&ptk[q]){Q.pt[i]=pt[q];Q.ptk[i]=ptk[q];Q.ptv[i]=ptv[q];}}
 Q.s.turn=0;Q.s.own=(s->own-p+n)%n;Q.out=out;prep(10,0,0);if(C[0].p==s->h[p])return C[0];if(nC==1)return C[0];double PR=m==3?atof(getenv("PR")?getenv("PR"):"0"):0;static float V0[MC];{Ctx x=ctx(&Q.s);for(int i=0;i<nC;i++)V0[i]=evalA(&Q.s,&C[i],x,1);}
 run(ns/4,m==3);{for(int r=0;r<nC;r++){int k=0;for(int j=0;j<nC;j++)k+=SU[j]>SU[r];if(k>=5)alive[r]=0;}}run(ns-ns/4,m==3);
 int b=-1;for(int i=0;i<nC;i++)if(alive[i]){double z=m==2?(SW[i]*5-SP[i]):SU[i]+PR*V0[i],y=b<0?-1e9:(m==2?(SW[b]*5-SP[b]):SU[b]+PR*V0[b]);if(z>y)b=i;}return C[b];}
int main(int c,char**v){int n=atoi(v[1]),me=atoi(v[2]),adv=atoi(v[3]),N=atoi(v[4]),ns=atoi(v[5]);init();rs^=c>6?atoi(v[6])*99991ull:0;char fn[40];sprintf(fn,"w%d.bin",n);FILE*f=fopen(fn,"rb");if(f){if(fread(W,4,NF,f)!=NF)return 1;fclose(f);}
 double w=0,u=0,uu=0,pts=0;for(int g=0;g<N;g++){rs=(g+1)*0x9E3779B97F4A7C15ull^((c>6?atoi(v[6]):0)*7777777ull);for(int i=0;i<8;i++)rnd();int D=n==2?36:54,d[54];for(int i=0;i<D;i++)d[i]=i;for(int i=0;i<n*9;i++){int j=i+rnd()%(D-i),t=d[i];d[i]=d[j];d[j]=t;}St s;memset(&s,0,sizeof s);s.n=n;for(int p=0;p<n;p++){for(int i=0;i<9;i++)s.h[p]|=BIT(d[p*9+i]);s.cnt[p]=9;known[p]=0;ptk[p]=0;}s.turn=s.own=g%n;out=0;int r=-1,gd=0;
  while(r<0&&gd++<500){int p=s.turn;u64 ot=s.t;int otk=s.tk,otv=s.tv;Act a=dec(&s,p?adv:me,ns);if(a.k){known[p]&=~a.p;if(a.pick>=0)known[p]|=BIT(a.pick);out|=ot&~(a.pick>=0?BIT(a.pick):0);ptk[p]=0;}else{pt[p]=ot;ptk[p]=otk;ptv[p]=otv;}r=step(&s,a);if(!a.k&&!s.tk)out|=ot;}
  double op=0;for(int p=1;p<n;p++)op+=s.cnt[p];double x=op/(n-1)-s.cnt[0];u+=x;uu+=x*x;w+=r==0;pts+=s.cnt[0];}
 printf("n=%d %d contre %d : gagne %.1f%% (hasard %.0f%%), %.2f pts, ecart %+.3f +-%.3f\n",n,me,adv,100*w/N,100./n,pts/N,u/N,sqrt((uu/N-u*u/N/N)/N));}
