/* Moteur de l'Entraîneur Odin.
   Une carte = un bit : couleur*9 + (chiffre-1). Une main = un entier 64 bits.
   Politique : valeur apprise en jouant contre soi-même (somme de petites tables).
   Conseil : simulations de fins de manche avec cette politique, mains cachées tirées au sort. */
typedef unsigned long long u64; typedef unsigned int u32;
#define POP(x) __builtin_popcountll(x)
#define CM(h,c) ((u32)((h)>>(9*(c)))&511u)
#define BIT(i) (1ull<<(i))
enum{F1=2*5*9*3*4,F2=10*10*2*4,F3=512*3,F4=9*7*3,F5=10*10*10,F6=10*10*2,F8=9*6*3,F9=2*2*6*4,F10=6*10*4,
 O1=0,O2=O1+F1,O3=O2+F2,O4=O3+F3,O5=O4+F4,O6=O5+F5,O8=O6+F6,O9=O8+F8,O10=O9+F9,NF=O10+F10};
static float W[NF];
static int NUM[512];static u64 VM[9];static u64 rs=88172645463325252ull;static int HP=0;
static inline u32 rnd(void){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return (u32)(rs>>16);}
static void init(void){for(int m=0;m<512;m++){int x=0;for(int b=8;b>=0;b--)if(m>>b&1)x=x*10+b+1;NUM[m]=x;}
 for(int v=0;v<9;v++){VM[v]=0;for(int c=0;c<6;c++)VM[v]|=BIT(c*9+v);}}
static inline int bk(int c){return c<=1?0:c==2?1:c<=4?2:3;}
static int fam(u64 h){u32 m[6];int k=0;for(int c=0;c<6;c++){u32 x=CM(h,c);if(x)m[k++]=x;}int b=k;
 for(int s=0;s<(1<<k)-1;s++){int p=__builtin_popcount(s);if(p>=b)continue;u32 o=0;for(int i=0;i<k;i++)if(!(s>>i&1))o|=m[i];p+=__builtin_popcount(o);if(p<b)b=p;}return b;}
static int uniform(u64 h){for(int c=0;c<6;c++)if(!(h&~(511ull<<(9*c))))return 1;for(int v=0;v<9;v++)if(!(h&~VM[v]))return 1;return 0;}
static int valueOf(u64 p){int d[9],k=0;for(int v=8;v>=0;v--){int c=POP(p&VM[v]);while(c--)d[k++]=v+1;}int x=0;for(int i=0;i<k;i++)x=x*10+d[i];return x;}
typedef struct{u64 h[6],t;int cnt[6],n,tk,tv,own,pass,turn;}St;
typedef struct{u64 p;int pick,k,tv;}Act;
/* coups permis */
static int plays(u64 h,int tk,int tv,Act*o){int n=0,H=POP(h);
 if(!tk){for(u64 x=h;x;x&=x-1){int i=__builtin_ctzll(x);o[n++]=(Act){BIT(i),-1,1,i%9+1};}if(H>1&&uniform(h))o[n++]=(Act){h,-1,H,999999999};return n;}
 for(int k=tk;k<=tk+1&&k<=H;k++){int mn=k>tk?0:tv;
  if(k==1){for(u64 x=h;x;x&=x-1){int i=__builtin_ctzll(x);if(i%9+1>mn)o[n++]=(Act){BIT(i),-1,1,i%9+1};}continue;}
  for(int c=0;c<6;c++){u32 m=CM(h,c);if(__builtin_popcount(m)<k)continue;for(u32 s=m;s;s=(s-1)&m)if(__builtin_popcount(s)==k&&NUM[s]>mn&&n<250)o[n++]=(Act){(u64)s<<(9*c),-1,k,NUM[s]};}
  for(int v=0;v<9;v++){u64 m=h&VM[v];if(POP(m)<k)continue;int x=0;for(int i=0;i<k;i++)x=x*10+v+1;if(x<=mn)continue;for(u64 s=m;s;s=(s-1)&m)if(POP(s)==k&&n<250)o[n++]=(Act){s,-1,k,x};}}
 return n;}
/* caractéristiques de la position après mon coup */
typedef struct{int mo,nx,oc;}Ctx;
static int feats(u64 h,int n,int mine,int tk,int tv,int r,Ctx x,int*f){int k=0,b=bk(x.mo),fa=fam(h),st=n<=3?0:n<=6?1:2;
 int a=tv,c2=0;while(a>=100)a/=10;if(a>=10){c2=(a%10-1)/3;a/=10;}int kk=tk>5?4:tk-1;
 f[k++]=O1+((((mine*5+kk)*9+a-1)*3+c2)*4+b);f[k++]=O2+(((n*10+fa)*2+mine)*4+b);
 int mx=1,vc[9],cc[6];for(int c=0;c<6;c++){u32 m=CM(h,c);cc[c]=__builtin_popcount(m);if(cc[c]>mx)mx=cc[c];if(m)f[k++]=O3+st*512+m;}
 for(int v=0;v<9;v++){vc[v]=POP(h&VM[v]);if(vc[v]>mx)mx=vc[v];if(vc[v])f[k++]=O4+(v*7+vc[v])*3+st;}
 f[k++]=O5+(n*10+x.mo)*10+x.nx;f[k++]=O6+(n*10+mx)*2+mine;
 for(u64 y=h;y;y&=y-1){int i=__builtin_ctzll(y),g=cc[i/9]>vc[i%9]?cc[i/9]:vc[i%9];if(g>5)g=5;f[k++]=O8+(i%9*6+g)*3+st;}
 int can=0;if(!mine){for(int c=0;c<6&&!can;c++)if(cc[c]>tk)can=1;for(int v=0;v<9&&!can;v++)if(vc[v]>tk||(vc[v]==tk&&v+1>=a))can=1;}
 f[k++]=O9+((mine*2+can)*6+kk)*4+b;if(!mine)f[k++]=O10+((r*10+x.oc)*4+(fa>4?3:fa-1));return k;}
static inline float val(u64 h,int n,int mine,int tk,int tv,int r,Ctx x){int f[64],k=feats(h,n,mine,tk,tv,r,x,f);float s=0;for(int i=0;i<k;i++)s+=W[f[i]];return s;}
/* ancienne règle, gardée pour comparer et pour les niveaux Facile et Moyen */
static float oldv(u64 h,int pass){int n=POP(h);if(!n)return 20;int g=fam(h);float l=0;for(u64 x=h;x;x&=x-1)l+=8-__builtin_ctzll(x)%9;return -(g*3.f+n+l*.12f-(g==1?2.5f:0)+(pass?.6f:0));}
static Ctx ctx(const St*s){Ctx x={9,s->cnt[(s->turn+1)%s->n],s->cnt[s->own]};for(int i=0;i<s->n;i++)if(i!=s->turn&&s->cnt[i]<x.mo)x.mo=s->cnt[i];return x;}
static float evalA(const St*s,const Act*a,Ctx x,int pol){u64 h=s->h[s->turn];
 if(!a->k)return pol?val(h,POP(h),0,s->tk,s->tv,s->n-2-s->pass,x):oldv(h,1);
 h&=~a->p;if(!h)return 1000;if(a->pick>=0)h|=BIT(a->pick);return pol?val(h,POP(h),1,a->k,a->tv,s->n-1,x):oldv(h,0);}
static int allActs(const St*s,Act*o){Act b[260];int m=plays(s->h[s->turn],s->tk,s->tv,b),n=0;
 for(int i=0;i<m;i++){if(b[i].p==s->h[s->turn]||!s->tk){o[n++]=b[i];continue;}for(u64 t=s->t;t&&n<1500;t&=t-1){o[n]=b[i];o[n++].pick=__builtin_ctzll(t);}}
 if(s->tk)o[n++]=(Act){0,-1,0,0};return n;}
static Act best(const St*s,int pol){Act b[260],r={0,-1,0,0};int m=plays(s->h[s->turn],s->tk,s->tv,b);Ctx x=ctx(s);float bv=-1e9;
 if(s->tk){bv=evalA(s,&r,x,pol);}
 for(int i=0;i<m;i++){Act a=b[i];if(a.p==s->h[s->turn])return a;if(!s->tk){float v=evalA(s,&a,x,pol);if(v>bv){bv=v;r=a;}continue;}
  for(u64 t=s->t;t;t&=t-1){a.pick=__builtin_ctzll(t);float v=evalA(s,&a,x,pol);if(v>bv){bv=v;r=a;}}}return r;}
/* applique ; rend le gagnant ou -1 */
static int step(St*s,Act a){int p=s->turn;if(!a.k){s->pass++;s->turn=(p+1)%s->n;if(s->pass>=s->n-1){s->t=0;s->tk=s->tv=0;s->pass=0;s->turn=s->own;}return -1;}
 u64 h=s->h[p]&~a.p;if(!h){s->h[p]=0;s->cnt[p]=0;return p;}if(a.pick>=0)h|=BIT(a.pick);s->h[p]=h;s->cnt[p]=POP(h);s->t=a.p;s->tk=a.k;s->tv=a.tv;s->own=p;s->pass=0;s->turn=(p+1)%s->n;return -1;}

/* ---- analyse d'une position (moi = joueur 0) ---- */
#define MC 14
static struct{St s;u64 known[6],out,pt[6];int ptk[6],ptv[6];}Q;
static Act C[MC];static int nC,alive[MC];
static double SU[MC],SP[MC],SW[MC],SO[MC],SD[MC],SX[MC][MC],WHO[MC][6];static int K[MC];static int NS;
static void prep(int maxc,u64 fp,int fpick){static Act a[1600];static float v[1600];Q.s.turn=0;int n=allActs(&Q.s,a);Ctx x=ctx(&Q.s);for(int i=0;i<n;i++)v[i]=evalA(&Q.s,&a[i],x,1);
 nC=0;NS=0;if(maxc>MC-2)maxc=MC-2;for(int r=0;r<n;r++){int b=-1;for(int i=0;i<n;i++)if(v[i]>-1e8&&(b<0||v[i]>v[b]))b=i;if(b<0)break;int force=!a[b].k||(fp&&a[b].p==fp&&a[b].pick==fpick);if(nC<maxc||(force&&nC<MC))C[nC++]=a[b];v[b]=-1e9;}
 for(int i=0;i<MC;i++){alive[i]=1;SU[i]=SP[i]=SW[i]=SO[i]=SD[i]=0;K[i]=0;for(int j=0;j<MC;j++)SX[i][j]=0;for(int j=0;j<6;j++)WHO[i][j]=0;}}
static void dealTo(St*s){int pool[54],m=0,D=s->n==2?36:54;u64 seen=s->h[0]|s->t|Q.out;for(int p=1;p<s->n;p++)seen|=Q.known[p];for(int i=0;i<D;i++)if(!(seen>>i&1))pool[m++]=i;
 for(int i=0;i<m;i++){int j=i+rnd()%(m-i),t=pool[i];pool[i]=pool[j];pool[j]=t;}int at=0;
 for(int p=1;p<s->n;p++){u64 h=Q.known[p];int need=s->cnt[p]-POP(h);if(need<0)need=0;
  /* un adversaire qui a passé n'avait sans doute rien de bon : on retire au sort quelques fois */
  for(int tr=0;tr<(Q.ptk[p]?5:1);tr++){u64 g=h;if(tr)for(int i=at;i<at+need&&i<m;i++){int j=at+rnd()%(m-at),t=pool[i];pool[i]=pool[j];pool[j]=t;}
   for(int i=at;i<at+need&&i<m;i++)g|=BIT(pool[i]);s->h[p]=g;if(!Q.ptk[p])break;
   St q=*s;q.h[p]=g;q.t=Q.pt[p];q.tk=Q.ptk[p];q.tv=Q.ptv[p];q.turn=p;q.own=(p+s->n-1)%s->n;q.pass=0;if(!best(&q,1).k)break;}
  s->cnt[p]=POP(s->h[p]);at+=need;}}
static int pickOk=1;
static void run(int ns,int pol){for(int z=0;z<ns;z++){St b=Q.s;dealTo(&b);double u[MC];NS++;
 for(int c=0;c<nC;c++){if(!alive[c])continue;St s=b;int w=step(&s,C[c]),f=0,o=0,g=0;while(w<0&&g++<400){if(!f&&s.turn==0){f=1;o=!s.tk;}w=step(&s,best(&s,pol));}
  double op=0;for(int p=1;p<s.n;p++)op+=s.cnt[p];u[c]=op/(s.n-1)-s.cnt[0];K[c]++;SU[c]+=u[c];SP[c]+=s.cnt[0];SO[c]+=o;if(w==0)SW[c]++;if(w>0&&!f)SD[c]++;if(w>=0)WHO[c][w]++;}
 for(int i=0;i<nC;i++)if(alive[i])for(int j=0;j<nC;j++)if(alive[j])SX[i][j]+=(u[i]-u[j])*(u[i]-u[j]);}}
