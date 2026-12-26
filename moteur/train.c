#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#include "engine.c"
static void newSt(St*s,int n){int D=n==2?36:54,d[54];for(int i=0;i<D;i++)d[i]=i;for(int i=0;i<n*9;i++){int j=i+rnd()%(D-i),t=d[i];d[i]=d[j];d[j]=t;}memset(s,0,sizeof*s);s->n=n;for(int p=0;p<n;p++){for(int i=0;i<9;i++)s->h[p]|=BIT(d[p*9+i]);s->cnt[p]=9;}s->turn=s->own=rnd()%n;}
typedef struct{int f[64],k;}Ft;static Ft tr[6][300];
int main(int c,char**v){int n=atoi(v[1]);double secs=atof(v[2]);init();rs^=n*7919ull*1000003;for(int i=0;i<20;i++)rnd();
 static double acc[NF];static float A[1600];static Act a[1600];time_t T0=time(0);clock_t T=clock();long g=0;double tot=secs*CLOCKS_PER_SEC,pr=0;
 for(;;g++){double q=(clock()-T)/tot;if(q>=1)break;float lr=(q<.5?.02f:q<.8?.006f:.0015f),temp=q<.3?.35f:q<.8?.15f:.08f;
  St s;newSt(&s,n);int L[6]={0},w=-1,gd=0;
  while(w<0&&gd++<400){int p=s.turn;Ctx x=ctx(&s);int m=allActs(&s,a);int b=0;float bv=-1e9;for(int i=0;i<m;i++){A[i]=evalA(&s,&a[i],x,1);float u=(rnd()%65536+.5f)/65536.f;float z=A[i]-temp*logf(-logf(u));if(z>bv){bv=z;b=i;}}
   if(L[p]<299){Act y=a[b];u64 h=s.h[p];if(y.k){h&=~y.p;if(y.pick>=0)h|=BIT(y.pick);}if(h){Ft*t=&tr[p][L[p]++];t->k=y.k?feats(h,POP(h),1,y.k,y.tv,n-1,x,t->f):feats(h,POP(h),0,s.tk,s.tv,n-2-s.pass,x,t->f);}}
   w=step(&s,a[b]);}
  double sum=0;for(int p=0;p<n;p++)sum+=s.cnt[p];
  for(int p=0;p<n;p++){double G=(sum-s.cnt[p])/(n-1)-s.cnt[p];for(int i=L[p]-1;i>=0;i--){Ft*t=&tr[p][i];float V=0;for(int j=0;j<t->k;j++)V+=W[t->f[j]];float d=lr*(G-V)/t->k*4;for(int j=0;j<t->k;j++)W[t->f[j]]+=d;G=.25*V+.75*G;}}
 }
 fprintf(stderr,"%d joueurs : %ld manches\n",n,g);char fn[40];sprintf(fn,"w%d.bin",n);FILE*f=fopen(fn,"wb");fwrite(W,4,NF,f);fclose(f);}
