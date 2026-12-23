// Moln, damm och skydrag till bakgrunderna: ljuset räknas ut punkt för punkt längs varje synstråle (rok i verktyg.py kör den här).
//   gcc -O3 -march=native -fopenmp -shared -fPIC rok.c -o rok.so -lm
// sort: 0 = ett hav av stackmoln sett uppifrån, 1 = ett tungt molntak sett underifrån, 2 = en vägg av damm, 3 = ett skydrag under ett molntak
#include <math.h>
#include <stdlib.h>
#define N 96
static float *BAS,*FIN;
static unsigned h3(int x,int y,int z,int s){unsigned h=x*374761393u+y*668265263u+z*2147483647u+s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2654435761u;return h^(h>>15);}
static float r01(unsigned h){return (h&0xffffff)/16777216.f;}
static int m(int a,int b){a%=b;return a<0?a+b:a;}
static float kl(float x){return x<0?0:x>1?1:x;}
static float ste(float a,float b,float x){float t=kl((x-a)/(b-a));return t*t*(3-2*t);}
static float mx(float a,float b,float k){return a+(b-a)*k;}
static float perlin(float x,float y,float z,int p,int s){int i=floorf(x),j=floorf(y),k=floorf(z);float fx=x-i,fy=y-j,fz=z-k,r=0,ux=fx*fx*fx*(fx*(fx*6-15)+10),uy=fy*fy*fy*(fy*(fy*6-15)+10),uz=fz*fz*fz*(fz*(fz*6-15)+10);
  for(int a=0;a<8;a++){int dx=a&1,dy=a>>1&1,dz=a>>2;unsigned h=h3(m(i+dx,p),m(j+dy,p),m(k+dz,p),s);float t=r01(h)*6.2832f,c=r01(h*2654435761u+77u)*2-1,q=sqrtf(1-c*c);r+=((fx-dx)*q*cosf(t)+(fy-dy)*q*sinf(t)+(fz-dz)*c)*(dx?ux:1-ux)*(dy?uy:1-uy)*(dz?uz:1-uz);}
  return r;}
static float worley(float x,float y,float z,int p,int s){int i=floorf(x),j=floorf(y),k=floorf(z);float b=9;for(int a=-1;a<2;a++)for(int c=-1;c<2;c++)for(int d=-1;d<2;d++){unsigned h=h3(m(i+a,p),m(j+c,p),m(k+d,p),s);float px=i+a+r01(h)-x,py=j+c+r01(h*48271u+11u)-y,pz=k+d+r01(h*69621u+29u)-z,q=px*px+py*py+pz*pz;if(q<b)b=q;}return 1-sqrtf(b)>0?1-sqrtf(b):0;}
static void volymer(){if(BAS)return;BAS=malloc(N*N*N*4);FIN=malloc(N*N*N*4);
#pragma omp parallel for schedule(dynamic)
  for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){float u=x/(float)N,v=y/(float)N,w=z/(float)N,pf=0,a=1,t=0;for(int o=0;o<5;o++){int p=4<<o;pf+=perlin(u*p,v*p,w*p,p,o)*a;t+=a;a*=.55f;}pf=kl(.5f+pf/t*1.5f);
    float wf=worley(u*4,v*4,w*4,4,11)*.625f+worley(u*8,v*8,w*8,8,12)*.25f+worley(u*16,v*16,w*16,16,13)*.125f;BAS[(z*N+y)*N+x]=pf*.5f+wf*.5f;FIN[(z*N+y)*N+x]=worley(u*5,v*5,w*5,5,21)*.5f+worley(u*11,v*11,w*11,11,22)*.3f+worley(u*23,v*23,w*23,23,23)*.2f;}}
static float las(float*V,float x,float y,float z){x-=floorf(x);y-=floorf(y);z-=floorf(z);x*=N;y*=N;z*=N;int i=x,j=y,k=z;float a=x-i,b=y-j,c=z-k;i%=N;j%=N;k%=N;int I=(i+1)%N,J=(j+1)%N,K=(k+1)%N;
#define V3(i,j,k) V[((k)*N+(j))*N+(i)]
  return mx(mx(mx(V3(i,j,k),V3(I,j,k),a),mx(V3(i,J,k),V3(I,J,k),a),b),mx(mx(V3(i,j,K),V3(I,j,K),a),mx(V3(i,J,K),V3(I,J,K),a),b),c);}
static int SORT;static const float*Q;      // Q = formens tal, se tat()
static float tat(float x,float y,float z,int fin){      // hur tät luften är. x höger, y bort, z upp. Skalan är fri
  float f=Q[0],d;
  if(SORT==0){float b=las(BAS,x*f,y*f,.31f),h=Q[1]+Q[2]*(b*2-1)*1.6f+Q[2]*.9f*(las(BAS,x*f*.31f+.4f,y*f*.31f,.7f)*2-1);if(z>h+Q[2]*.6f)return 0;d=(h-z)/Q[2];d=d*.9f+(las(BAS,x*f*2.1f,y*f*2.1f,z*f*2.6f)-.55f)*1.7f;if(fin)d-=(1-las(FIN,x*f*3.3f,y*f*3.3f,z*f*3.6f))*.55f-.10f;return kl(d)*Q[3];}
  if(SORT==1){float b=las(BAS,x*f,y*f,z*f*.8f),g=las(BAS,x*f*.33f+.2f,y*f*.33f,.5f);d=(z-Q[1])/Q[2]+(b-.5f)*2.6f+(g-.5f)*2.6f;if(d<-.4f)return 0;if(fin)d-=(1-las(FIN,x*f*3,y*f*3,z*f*3))*.7f-.2f;return kl(d)*Q[3];}
  if(SORT==2){float g=las(BAS,x*f*.45f+.3f,z*f*.45f,.2f),b=las(BAS,x*f*1.3f,y*f*1.3f,z*f*1.3f),topp=Q[4]*(.62f+.76f*las(BAS,x*f*.30f+.7f,.4f,.1f));float fr=Q[1]+(z/Q[4])*(z/Q[4])*Q[2]*1.4f-(g-.5f)*Q[2]*4;d=(y-fr)/Q[2]*1.1f+(b-.55f)*2.8f-ste(.60f,1.1f,z/topp)*3.2f;if(d<-.5f)return 0;if(fin)d-=(1-las(FIN,x*f*3,y*f*3,z*f*3))*.8f-.25f;return kl(d)*Q[3];}
  float a0=Q[1],y0=Q[4],hh=Q[5],s=kl(z/hh),mitt=a0+Q[6]*sinf(s*2.6f+.4f)*(1-s*.6f);float dx=x-mitt,dy=y-y0,r=sqrtf(dx*dx+dy*dy),an=atan2f(dy,dx);
  float R=Q[2]*(.34f+.62f*s*s+1.9f*ste(.60f,1.05f,s)*s);float sn=an+z*Q[7]+r*.0f,cx=cosf(sn),cy=sinf(sn);float b=las(BAS,cx*.32f+.5f,cy*.32f+.5f,z*f*.55f),b2=las(BAS,cx*.9f,cy*.9f,z*f*1.6f+an*.04f);
  d=(R-r)/(Q[2]*.17f)+(b-.5f)*2.4f+(b2-.5f)*2.0f;
  float tk=(z-hh*.90f)/(hh*.13f)+(las(BAS,x*f,y*f,z*f)-.5f)*3.0f+(las(BAS,x*f*.35f+.2f,y*f*.35f,.5f)-.5f)*2.4f;if(tk>d)d=tk;
  float st=(1-z/(hh*Q[8]))*1.2f-(r/(Q[2]*1.25f))*(r/(Q[2]*1.25f))*1.3f+(las(BAS,cx*.5f+r*f*.5f,cy*.5f,z*f*1.8f)-.5f)*2.6f;if(st*.9f>d)d=st*.9f;
  if(d<-.4f)return 0;if(fin)d-=(1-las(FIN,x*f*3,y*f*3,z*f*3))*.7f-.2f;return kl(d)*Q[3];}
// himmel0 = hur mörkt det är djupt inne i molnet, himmel1 = hur långt himlens ljus når. kam: x y z lutning(rad) synfält(halva bredden) flytt i höjdled, ut: 4 tal per punkt: genomsikt, solens ljus, himlens ljus, avstånd
void rok(int sort,const float*form,const float*kam,const float*sol,int b,int h,float nara,float langt,int steg,float slag,float himmel0,float himmel1,float*ut){
  volymer();SORT=sort;Q=form;float cl=cosf(kam[3]),sl=sinf(kam[3]);
#pragma omp parallel for schedule(dynamic,4)
  for(int j=0;j<h;j++)for(int i=0;i<b;i++){float u=((i+.5f)/b*2-1)*kam[4],v=(1-(j+.5f)/h*2)*kam[4]*h/b+kam[5];float dx=u,dy=cl-v*sl,dz=sl+v*cl,q=1/sqrtf(dx*dx+dy*dy+dz*dz);dx*=q;dy*=q;dz*=q;
    float T=1,S=0,A=0,D=0,W=0,cs=dx*sol[0]+dy*sol[1]+dz*sol[2];float g1=.62f,g2=-.15f,ph=.7f*(1-g1*g1)/powf(1+g1*g1-2*g1*cs,1.5f)+.3f*(1-g2*g2)/powf(1+g2*g2-2*g2*cs,1.5f);float t=nara*(1+r01(h3(i,j,7,3))*.02f),k=powf(langt/nara,1.f/steg);
    for(int n=0;n<steg&&T>.012f;n++){float dt=t*(k-1),x=kam[0]+dx*t,y=kam[1]+dy*t,z=kam[2]+dz*t,d=tat(x,y,z,1);if(d>.003f){float od=0,l=slag;for(int e=0;e<6;e++){float p=l*(e+.5f);od+=tat(x+sol[0]*p,y+sol[1]*p,z+sol[2]*p,e<2)*l;l*=1.55f;}
        float be=expf(-od)*.75f+expf(-od*.25f)*.25f,pu=1-expf(-od*2-d*dt*2),ne=(SORT==1||SORT==3)?-1:1,oa=0;for(int e=0;e<3;e++)oa+=tat(x,y,z+ne*himmel1*(.12f+.30f*e),0)*himmel1*.30f;float am=mx(himmel0,1,expf(-oa*.55f)),a=1-expf(-d*dt);S+=T*a*be*(.55f+.45f*pu)*ph;A+=T*a*am;D+=T*a*t;W+=T*a;T*=1-a;}t+=dt;}
    float*o=ut+(j*b+i)*4;o[0]=T;o[1]=S;o[2]=A;o[3]=W>1e-4f?D/W:langt;}}
