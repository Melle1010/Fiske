// Räknar ut himlens moln: stackmoln som ljuset letar sig igenom, sedda från sjön åt alla håll. Körs av himmel.py.
// moln <bredd> <höjd> <utfil>: fyra tal (0-255) per punkt: täckning, och hur ljus molnet är mitt på dagen, vid solnedgången och vid soluppgången.
// Bildens x = väderstreck (0-1 = ett varv, åt samma håll som i dygn.js), y = höjd över horisonten: 90 grader * (y^1.5), 0 = horisonten.
//   gcc -O3 -march=native -fopenmp moln.c -o moln -lm
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define N 128
static float *BAS, *FIN;
static unsigned h3(int x,int y,int z,int s){unsigned h=x*374761393u+y*668265263u+z*2147483647u+s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2654435761u;return h^(h>>15);}
static float r01(unsigned h){return (h&0xffffff)/16777216.f;}
static int m(int a,int b){a%=b;return a<0?a+b:a;}
static float ste(float a,float b,float x){float t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);}
static float kl(float x){return x<0?0:x>1?1:x;}
static float mix(float a,float b,float k){return a+(b-a)*k;}
static float perlin(float x,float y,float z,int p,int s){int i=floorf(x),j=floorf(y),k=floorf(z);float fx=x-i,fy=y-j,fz=z-k,r=0;float ux=fx*fx*fx*(fx*(fx*6-15)+10),uy=fy*fy*fy*(fy*(fy*6-15)+10),uz=fz*fz*fz*(fz*(fz*6-15)+10);
  for(int a=0;a<8;a++){int dx=a&1,dy=a>>1&1,dz=a>>2;unsigned h=h3(m(i+dx,p),m(j+dy,p),m(k+dz,p),s);float t=r01(h)*6.2832f,c=r01(h*2654435761u+77u)*2-1,q=sqrtf(1-c*c);float g=(fx-dx)*q*cosf(t)+(fy-dy)*q*sinf(t)+(fz-dz)*c;r+=g*(dx?ux:1-ux)*(dy?uy:1-uy)*(dz?uz:1-uz);}
  return r;}
static float worley(float x,float y,float z,int p,int s){int i=floorf(x),j=floorf(y),k=floorf(z);float b=9;for(int a=-1;a<2;a++)for(int c=-1;c<2;c++)for(int d=-1;d<2;d++){unsigned h=h3(m(i+a,p),m(j+c,p),m(k+d,p),s);float px=i+a+r01(h)-x,py=j+c+r01(h*48271u+11u)-y,pz=k+d+r01(h*69621u+29u)-z,q=px*px+py*py+pz*pz;if(q<b)b=q;}return 1-sqrtf(b);}
static void volymer(){BAS=malloc(N*N*N*4);FIN=malloc(N*N*N*4);
#pragma omp parallel for schedule(dynamic)
  for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){float u=x/(float)N,v=y/(float)N,w=z/(float)N;float pf=0,a=1,t=0;for(int o=0;o<5;o++){int p=4<<o;pf+=perlin(u*p,v*p,w*p,p,o)*a;t+=a;a*=.55f;}pf=kl(.5f+pf/t*1.5f);
    float wf=worley(u*4,v*4,w*4,4,11)*.625f+worley(u*8,v*8,w*8,8,12)*.25f+worley(u*16,v*16,w*16,16,13)*.125f;BAS[(z*N+y)*N+x]=kl((pf-(wf-1)*1.f)/2.f*1.25f-.18f)*.5f+wf*.5f;
    FIN[(z*N+y)*N+x]=worley(u*5,v*5,w*5,5,21)*.5f+worley(u*11,v*11,w*11,11,22)*.3f+worley(u*23,v*23,w*23,23,23)*.2f;}}
static float las(float*V,float x,float y,float z){x-=floorf(x);y-=floorf(y);z-=floorf(z);x*=N;y*=N;z*=N;int i=x,j=y,k=z;float a=x-i,b=y-j,c=z-k;i&=N-1;j&=N-1;k&=N-1;int I=(i+1)&(N-1),J=(j+1)&(N-1),K=(k+1)&(N-1);
#define V3(i,j,k) V[((k)*N+(j))*N+(i)]
  return mix(mix(mix(V3(i,j,k),V3(I,j,k),a),mix(V3(i,J,k),V3(I,J,k),a),b),mix(mix(V3(i,j,K),V3(I,j,K),a),mix(V3(i,J,K),V3(I,J,K),a),b),c);}
#define BOT 850.f
#define TOP 2300.f
static float vader(float x,float z){float n=0,a=.5f,f=1/6800.f;for(int o=0;o<4;o++){n+=perlin(x*f+7.3f,1.7f,z*f+3.1f,4096,40+o)*a;f*=2.07f;a*=.5f;}return n;}
static float dens(float x,float y,float z,int grov){float h=(y-BOT)/(TOP-BOT);if(h<0||h>1)return 0;float v=vader(x,z);float c=ste(-.09f,.20f,v);if(c<=0)return 0;
  float topp=.16f+.80f*ste(-.08f,.34f,v);if(h>topp)return 0;float q=h/topp,pr=ste(0,.07f,h)*(1-powf(q,2.2f));
  float b=las(BAS,x/3300.f,y/2600.f+.3f,z/3300.f);float d=b*pr-(1-c)*.55f-.24f;if(d<=0)return 0;
  if(!grov){float f=las(FIN,x/620.f,y/620.f,z/620.f)*.65f+las(FIN,x/170.f+.4f,y/170.f,z/170.f+.2f)*.35f;f=mix(1-f,f,kl(h*5));d-=(1-kl(d*2.6f))*(1-f)*.36f;}
  return d<=0?0:kl(d*3.4f);}
static float hg(float c,float g){return (1-g*g)/powf(1+g*g-2*g*c,1.5f)*.25f;}
int main(int n,char**a){int W=atoi(a[1]),H=atoi(a[2]);volymer();unsigned char*ut=malloc((size_t)W*H*4);
  float hojd=asinf(.74f/sqrtf(.42f*.42f+.74f*.74f+.52f*.52f)),rikt=atan2f(-.52f,-.42f);float S[3][3];float el[3]={hojd,.12f,.12f},az[3]={rikt,rikt-.95f,rikt+.95f};for(int i=0;i<3;i++){S[i][0]=cosf(el[i])*cosf(az[i]);S[i][1]=sinf(el[i]);S[i][2]=cosf(el[i])*sinf(az[i]);}
#pragma omp parallel for schedule(dynamic,2)
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){float w=(i+.5f)/W*6.2831853f,e=1.5707963f*powf((j+.5f)/H,1.5f);float se=sinf(e),ce=cosf(e),dx=ce*cosf(w),dz=ce*sinf(w);
    // jorden är rund: långt bort ligger molnen lägre
    float R=6371e3f,b=R*se,t0=-b+sqrtf(b*b+2*R*BOT),t1=-b+sqrtf(b*b+2*R*TOP);if(t1>t0+16000)t1=t0+16000;int ST=170;float T=1,L[3]={0,0,0},dt=(t1-t0)/ST,t=t0+dt*r01(h3(i,j,1,5));
    float ph[3];for(int k=0;k<3;k++){float c=dx*S[k][0]+se*S[k][1]+dz*S[k][2];ph[k]=.72f*hg(c,.62f)+.28f*hg(c,-.22f);ph[k]=ph[k]*2.2f+.30f;}
    if(t0<65000)for(int s=0;s<ST&&T>.012f;s++,t+=dt){float x=dx*t,z=dz*t,y=se*t+t*t/(2*R)*ce*ce;float d=dens(x,y,z,0);if(d<=0)continue;float sg=d*.045f,tr=expf(-sg*dt);float hh=(y-BOT)/(TOP-BOT);
      for(int k=0;k<3;k++){float tau=0,st=28,q=14;for(int l=0;l<7;l++){tau+=dens(x+S[k][0]*q,y+S[k][1]*q,z+S[k][2]*q,l>3)*.045f*st;q+=st*.5f;st*=1.65f;q+=st*.5f;}
        float li=ph[k]*expf(-tau)+.52f*expf(-tau*.30f)+.30f*expf(-tau*.08f);li*=1-.55f*expf(-d*9);L[k]+=T*(1-tr)*(li*.80f+.05f+.10f*kl(hh*2));}
      T*=tr;}
    // slöjmoln högt upp: tunna, utdragna stråk
    {float q=9000/(se+.05f),x=dx*q,z=dz*q,wx=perlin(x/9000+3.3f,.5f,z/9000,4096,71)*5200,wz=perlin(x/9000,.5f,z/9000+8.8f,4096,72)*5200,n=0,am=.5f,f=1;float u=(x*.8f+z*.6f+wx)/15000,v2=(-x*.6f+z*.8f+wz)/3600;for(int o=0;o<6;o++){n+=perlin(u*f+1.5f,o+.5f,v2*f*1.15f,4096,80+o)*am;f*=2.13f;am*=.56f;}
     float br=perlin(x/26000,.5f,z/26000,4096,90),ci=ste(-.02f,.55f,n+br*.55f)*.62f*ste(.03f,.22f,se);for(int k=0;k<3;k++){float c=dx*S[k][0]+se*S[k][1]+dz*S[k][2];L[k]+=T*ci*(.92f+.5f*hg(c,.7f));}T*=1-ci;}
    float al=1-T;unsigned char*p=ut+(size_t)(j*W+i)*4;p[0]=kl(al)*255+.5f;for(int k=0;k<3;k++)p[1+k]=al>.004f?kl(L[k]/al/1.6f)*255+.5f:0;}
  FILE*f=fopen(a[3],"wb");fwrite(ut,1,(size_t)W*H*4,f);fclose(f);return 0;}
