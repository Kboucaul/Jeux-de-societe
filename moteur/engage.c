#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include "engine.c"
static int low(int i){return i%9;}
static int big(u64 h,int i){int a=__builtin_popcount(CM(h,i/9)),b=POP(h&VM[i%9]);return a>b?a:b;}
/* restreint les choix du joueur 0 */
static int okr(St*s,Act*a,Act*all,int m,int R){u64 h=s->h[0];if(h==a->p)return 1;int lead=!s->tk;
 int canplay=m>1;
 switch(R){case 0:return 1;
 case 1:return lead||!canplay||a->k; /* ne jamais passer si on peut jouer */
 case 2:if(a->pick<0||!s->tk||s->tk==1)return 1;for(u64 t=s->t;t;t&=t-1)if(low(__builtin_ctzll(t))>low(a->pick))return 0;return 1; /* toujours reprendre la plus haute */
 case 3:if(a->pick<0||s->tk==1)return 1;for(u64 t=s->t;t;t&=t-1)if(low(__builtin_ctzll(t))<low(a->pick))return 0;return 1; /* plus basse */
 case 4:if(!lead)return 1;{int c=__builtin_ctzll(a->p);for(u64 t=h;t;t&=t-1)if(low(__builtin_ctzll(t))<low(c))return 0;}return 1; /* ouvrir plus petite */
 case 5:if(!lead)return 1;{int c=__builtin_ctzll(a->p),mn=9;for(u64 t=h;t;t&=t-1){int g=big(h,__builtin_ctzll(t));if(g<mn)mn=g;}return big(h,c)==mn;} /* ouvrir la plus isolee */
 case 6:return lead||a->k<=s->tk; /* jamais une carte de plus */
 case 7:if(lead||!a->k||a->k>s->tk)return 1;for(int i=0;i<m;i++)if(all[i].k>s->tk)return 0;return 1; /* toujours une de plus si possible (ou passer) */
 case 8:return lead||!a->k||s->tk>1||a->k>1; /* jamais une contre une */
 case 9:if(!lead)return 1;{int c=__builtin_ctzll(a->p);for(u64 t=h;t;t&=t-1)if(low(__builtin_ctzll(t))>low(c))return 0;}return 1; /* ouvrir la plus haute */
 case 10:if(lead||!a->k)return 1;{u64 r=h&~a->p;for(int c=0;c<6;c++){u32 m0=CM(h,c),m1=CM(r,c);if(__builtin_popcount(m0)>=4&&m1&&m1!=m0)return 0;}return 1;} /* ne jamais casser une couleur de 4+ */
 case 11:{int mo=9;for(int i=1;i<s->n;i++)if(s->cnt[i]<mo)mo=s->cnt[i];return mo>2||lead||!canplay||a->k;} /* si un adversaire <=2 : toujours jouer */
 case 12:{int fb=fam(h),mf=99;if(lead)return 1;for(int i=0;i<m;i++){u64 r=h&~all[i].p;if(all[i].pick>=0)r|=BIT(all[i].pick);int f=fam(r);if(f<mf)mf=f;}u64 r=h&~a->p;if(a->pick>=0)r|=BIT(a->pick);(void)fb;return fam(r)==mf;} /* toujours min de familles */
 }return 1;}
static Act pickR(St*s,int R){static Act a[1600];int m=allActs(s,a);Ctx x=ctx(s);int b=-1;float bv=-1e9;for(int i=0;i<m;i++){if(!okr(s,&a[i],a,m,R))continue;float v=evalA(s,&a[i],x,1);if(v>bv){bv=v;b=i;}}if(b<0)return best(s,1);return a[b];}
static void deal(St*s,int n,int g){rs=(g+1)*0x9E3779B97F4A7C15ull;for(int i=0;i<8;i++)rnd();int D=n==2?36:54,d[54];for(int i=0;i<D;i++)d[i]=i;for(int i=0;i<n*9;i++){int j=i+rnd()%(D-i),t=d[i];d[i]=d[j];d[j]=t;}memset(s,0,sizeof*s);s->n=n;for(int p=0;p<n;p++){for(int i=0;i<9;i++)s->h[p]|=BIT(d[p*9+i]);s->cnt[p]=9;}s->turn=s->own=g%n;}

static int fl(u64 h,int c){return fam(h&~BIT(c));}
/* règles d'engage au premier tour seulement (9 cartes) */
static int eng(u64 h,int R){int best=-1;double bv=-1e9;for(u64 t=h;t;t&=t-1){int c=__builtin_ctzll(t);double v=0;int g=big(h,c),cc=__builtin_popcount(CM(h,c/9)),vc=POP(h&VM[c%9]);
 switch(R){case 0:v=-g*100-low(c);break;case 1:v=-g*100+low(c);break;case 2:v=-g*100-(low(c)>4?low(c)-4:4-low(c));break;
 case 3:v=-fl(h,c)*100-low(c);break;case 4:v=-fl(h,c)*100+low(c);break;case 5:v=-fl(h,c)*100-g*20-low(c);break;case 6:v=-fl(h,c)*100-g*20+low(c);break;
 case 7:v=-fl(h,c)*100-(cc+vc)*10-low(c);break;case 8:v=-low(c);break;case 9:v=low(c);break;case 10:v=-(cc+vc)*10-low(c);break;case 11:v=-fl(h,c)*100-(cc*vc)*10-low(c);}
 v+=1e-4*(rnd()%100);if(v>bv){bv=v;best=c;}}return best;}
int main(){init();for(int n=3;n<=4;n++){char fn[9];sprintf(fn,"w%d.bin",n);FILE*f=fopen(fn,"rb");if(fread(W,4,NF,f)!=NF)return 1;fclose(f);
 const char*nm[]={"seule, puis petite","seule, puis haute","seule, puis moyenne","min groupes, petite","min groupes, haute","min groupes, seule, petite","min groupes, seule, haute","min groupes, cc+vc, petite","la plus petite","la plus haute","cc+vc, petite","min groupes cc*vc","politique"};int N=80000;
 for(int R=0;R<13;R++){double w=0,u=0,uu=0,ag=0;for(int g=0;g<N;g++){St s;deal(&s,n,g*n);s.turn=s.own=0;Act p=best(&s,1),a=p;if(R<12&&p.k==1){int c=eng(s.h[0],R);a=(Act){BIT(c),-1,1,c%9+1};}ag+=a.p==p.p;int r=step(&s,a),k=0;while(r<0&&k++<400)r=step(&s,best(&s,1));w+=r==0;double o=0;for(int q=1;q<n;q++)o+=s.cnt[q];u+=o/(n-1)-s.cnt[0];}printf("%d j %-28s gagne %.1f%% ecart %+.3f accord %.0f%%\n",n,nm[R],100*w/N,u/N,100*ag/N);}
 }}
