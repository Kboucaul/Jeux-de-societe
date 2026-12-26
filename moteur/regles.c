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
int main(){init();int n=4;FILE*f=fopen("w4.bin","rb");if(fread(W,4,NF,f)!=NF)return 1;fclose(f);
 const char*nm[]={"reference","jamais passer si possible","reprendre toujours la plus haute","reprendre toujours la plus basse","ouvrir: la plus petite","ouvrir: la plus isolee","jamais +1 carte","toujours +1 si possible","jamais 1 contre 1","ouvrir: la plus haute","jamais casser couleur 4+","adversaire<=2: toujours jouer","toujours min de familles"};int N=60000;
 for(int R=0;R<13;R++){double w=0,u=0;for(int g=0;g<N;g++){St s;deal(&s,n,g);int r=-1,k=0;while(r<0&&k++<400)r=step(&s,s.turn?best(&s,1):pickR(&s,R));w+=r==0;double o=0;for(int p=1;p<n;p++)o+=s.cnt[p];u+=o/(n-1)-s.cnt[0];}printf("%-34s gagne %.1f%%  ecart %+.3f\n",nm[R],100*w/N,u/N);}
 /* valeur moyenne d'une main (n cartes, familles) au moment d'ouvrir ; et statistiques de la politique */
 static double V[10][10];static int K[10][10];long pas=0,opp=0,p1=0,o1=0,hi=0,pk=0,ma=0,ls=0,ln=0,lowl=0;static long ld[10];static long op[6][11],opw[6][11];
 for(int g=0;g<N*3;g++){St s;deal(&s,n,g+1000000);int r=-1,k=0;int hn[80],hf[80],hc=0;int lk=0,ld1=0;
  while(r<0&&k++<400){int p=s.turn;u64 h=s.h[p];if(p==0&&hc<80){hn[hc]=s.cnt[0];hf[hc++]=fam(h);}static Act al[1600];Act a=best(&s,1);
   if(s.tk){int m=allActs(&s,al);if(m>1){opp++;if(!a.k)pas++;}if(a.k&&a.p!=h){int can1=0,cane=0;for(int i=0;i<m;i++){if(al[i].k==s.tk)cane=1;if(al[i].k>s.tk)can1=1;}if(can1&&cane){o1++;if(a.k>s.tk)p1++;}if(s.tk>1){pk++;int h1=1;for(u64 t=s.t;t;t&=t-1)if(low(__builtin_ctzll(t))>low(a.pick))h1=0;hi+=h1;if(big((h&~a.p)|BIT(a.pick),a.pick)>1)ma++;}}}
   else if(POP(a.p)==1&&s.cnt[p]>1){int c=__builtin_ctzll(a.p),mn=9,ml=9;for(u64 t=h;t;t&=t-1){int i=__builtin_ctzll(t),gg=big(h,i);if(gg<mn)mn=gg;if(low(i)<ml)ml=low(i);}ln++;ls+=big(h,c)==mn;lowl+=low(c)==ml;ld[low(c)+1]++;}
   if(lk&&s.turn==ld1&&0){}
   int kk=a.k,tv=a.tv;while(tv>=10)tv/=10;St z=s;r=step(&s,a);if(r<0&&kk&&kk<6){op[kk][tv]++;St y=s;int own=p,allp=1;for(int i=0;i<n-1;i++){Act b2=best(&y,1);if(b2.k){allp=0;break;}step(&y,b2);}opw[kk][tv]+=allp;(void)own;}(void)z;}
  double o=0;for(int p=1;p<n;p++)o+=s.cnt[p];double u=r==0;for(int i=0;i<hc;i++){V[hn[i]][hf[i]]+=u;K[hn[i]][hf[i]]++;}}
 printf("passe alors qu'il peut jouer: %.0f%%\n+1 choisi quand les deux possibles: %.0f%%\nreprend la plus haute: %.0f%%, une carte qui va avec le reste: %.0f%%\nouvre avec la plus isolee: %.0f%%, la plus petite: %.0f%%; chiffres:",100.*pas/opp,100.*p1/o1,100.*hi/pk,100.*ma/pk,100.*ls/ln,100.*lowl/ln);for(int i=1;i<10;i++)printf(" %d:%.0f%%",i,100.*ld[i]/ln);
 printf("\nchance de finir premier selon cartes(l) x familles(c)\n");for(int i=1;i<10;i++){printf("%d: ",i);for(int j=1;j<7;j++)if(K[i][j]>300)printf(" %df=%.0f%%",j,100*V[i][j]/K[i][j]);puts("");}
 puts("chance que tous passent selon taille et 1er chiffre");for(int k=1;k<6;k++){printf("%d cartes:",k);for(int v=1;v<10;v++)if(op[k][v]>300)printf(" %d:%.0f%%",v,100.*opw[k][v]/op[k][v]);puts("");}}
