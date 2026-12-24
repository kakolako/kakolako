// Shared shader pieces.
export const noise = /* glsl */`
vec2 h22(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float h11(float p){return fract(sin(p*91.345)*47453.5453);}
float h21(vec2 p){return fract(sin(dot(p,vec2(41.31,289.17)))*43758.5453);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(dot(h22(i),f),dot(h22(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h22(i+vec2(0,1)),f-vec2(0,1)),dot(h22(i+vec2(1)),f-vec2(1)),u.x),u.y);}`;

export const box = /* glsl */`
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}`;

// The KRAMAH mark as a signed distance field. Returns distance and the direction of the nearest edge.
export const markPts = [108.23, 94.02, 0, 94.02, 21.29, 57.14, 55.45, 57.14, 50.96, 64.93, 25.78, 64.93, 13.49, 86.23, 94.74, 86.23, 54.11, 15.86, 39.58, 41.03, 30.59, 41.03, 54.11, 0.29];
export const mark = /* glsl */`
uniform vec2 uPts[12];
vec3 markSdf(vec2 p){
  float d=1e9,s=1.,far=0.;vec2 dir=vec2(1,0);
  for(int i=0;i<12;i++){
    vec2 a=uPts[i],b=uPts[i==0?11:i-1],e=b-a,w=p-a;
    vec2 q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);
    float k=dot(q,q),l=abs(e.x*w.y-e.y*w.x)/length(e);
    // at a corner two edges are equally near: take the one whose line is farther, which mitres the stitches
    if(k<d-.002||(k<d+.002&&l>far)){d=k;far=l;dir=normalize(e);}
    bvec3 c=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x);
    if(all(c)||all(not(c)))s*=-1.;
  }
  if(dir.x<0.||(dir.x==0.&&dir.y<0.))dir=-dir;
  return vec3(s*sqrt(d),dir);
}`;
