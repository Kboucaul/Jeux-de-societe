/* Interface entre la page et le moteur (engine.c). Compilé en WebAssembly, voir README. */
#include "engine.c"
#define X(n) __attribute__((export_name(n)))
static int IN[64];static double OUT[MC*24];
X("poids") float*e_w(void){return W;}
X("nombre") int e_nf(void){return NF;}
X("entree") int*e_in(void){return IN;}
X("sortie") double*e_out(void){return OUT;}
X("graine") void e_seed(int a){init();rs^=(u64)(u32)a*0x9E3779B97F4A7C15ull;for(int i=0;i<9;i++)rnd();}
static u64 g64(int i){return (u64)(u32)IN[i]|((u64)(u32)IN[i+1]<<32);}
static void dump(void){for(int i=0;i<nC;i++){double*o=OUT+i*24;o[0]=(u32)C[i].p;o[1]=(u32)(C[i].p>>32);o[2]=C[i].pick;o[3]=alive[i];o[4]=K[i];o[5]=SU[i];o[6]=SP[i];o[7]=SW[i];o[8]=SO[i];o[9]=SD[i];for(int j=0;j<6;j++)o[10+j]=WHO[i][j];Ctx x=ctx(&Q.s);o[16]=evalA(&Q.s,&C[i],x,1);}}
/* IN : 0 n,1 dernier,2 passes,3 maxc,4-5 coup imposé,6 reprise imposée,8.. cartes en main,14 main,16 centre,18 sorties,20.. connues,32.. table où l'adversaire a passé */
X("prepare") int e_prep(void){St*s=&Q.s;s->n=IN[0];s->own=IN[1];s->pass=IN[2];s->turn=0;for(int i=0;i<6;i++){s->cnt[i]=IN[8+i];s->h[i]=0;Q.known[i]=g64(20+2*i);u64 t=g64(32+2*i);Q.pt[i]=t;Q.ptk[i]=POP(t);Q.ptv[i]=t?valueOf(t):0;}
 s->h[0]=g64(14);s->t=g64(16);s->tk=POP(s->t);s->tv=s->t?valueOf(s->t):0;Q.out=g64(18);prep(IN[3],g64(4),IN[6]);dump();return nC;}
X("simule") void e_run(int ns){run(ns,1);dump();}
X("ecarte") void e_kill(int i){alive[i]=0;}
X("ecart2") double e_sx(int i,int j){return SX[i][j];}
