// Parçalı render sözleşmesinin denemesi: ./film EN BOY İLK_KARE KARE_SAYISI -> RGB24
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <algorithm>
int main(int c,char**v){ if(c!=5)return 2; int W=atoi(v[1]),H=atoi(v[2]),a=atoi(v[3]),n=atoi(v[4]); const char*e=getenv("FILM_FPS"); double fps=e?atof(e):30;
 std::vector<unsigned char> p(size_t(W)*H*3);
 for(int k=a;k<a+n;k++){ double t=k/fps, by=.25*std::fabs(std::sin(t*2.2)); 
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){ double u=(x+.5-W*.5)/W*2,w=(H*.5-y-.5)/W*2, dx=u,dy=w,dz=1.8,l=std::sqrt(dx*dx+dy*dy+dz*dz);dx/=l;dy/=l;dz/=l;
   double ox=0,oy=.3,oz=-4,cx=.5*std::sin(t),cy=-.5+by,r=.6,qx=ox-cx,qy=oy-cy,qz=oz,b=qx*dx+qy*dy+qz*dz,d=b*b-(qx*qx+qy*qy+qz*qz-r*r); double R=.95-.2*w,G=.86-.1*w,B=.74;
   if(d>0){double s=-b-std::sqrt(d),nx=(ox+dx*s-cx)/r,ny=(oy+dy*s-cy)/r,nz=(oz+dz*s)/r,L=std::max(0.,nx*-.5+ny*.7+nz*-.5)*.85+.2;R=.85*L;G=.3*L;B=.2*L;}
   else if(dy<0){double s=(-1.1-oy)/dy,px=ox+dx*s,pz=oz+dz*s,sh=std::hypot(px-cx-.5,(pz-.4)*.8),g=sh<.6?.62:1;R=.80*g;G=.74*g;B=.64*g;}
   unsigned char*q=&p[(size_t(y)*W+x)*3];q[0]=std::clamp(R,0.,1.)*255;q[1]=std::clamp(G,0.,1.)*255;q[2]=std::clamp(B,0.,1.)*255;}
  if(fwrite(p.data(),1,p.size(),stdout)!=p.size())return 1;}
}
