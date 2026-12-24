import { env } from '../env.js';

/** Second canvas above the page: the curtain in the story, and the weave that covers the screen between pages. */
const vs = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const head = `#version 300 es
precision highp float;out vec4 o;uniform vec2 uRes;uniform float uP,uT,uPx;
float h1(float p){return fract(sin(p*91.345)*47453.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.31,289.17)))*43758.5453);}
const vec3 deep=vec3(.078,.157,.129),forest=vec3(.145,.267,.224),leaf=vec3(.2,.353,.294),mint=vec3(.706,.867,.753);
`;

const weave = head + `
uniform float uN;
vec3 tone(float i,float s){float k=mod(i+s,7.);return k<1.?mint:k<2.?deep:k<4.?forest:k<5.?leaf:forest;}
float run(float i,float n,float s){ // stagger
  float d=abs(i-(n-1.)*.5)/n*.55+h1(i+s)*.16;return d;}
float eio(float x){x=clamp(x,0.,1.);return x<.5?8.*x*x*x*x:1.-pow(-2.*x+2.,4.)/2.;}
void main(){
  vec2 px=gl_FragCoord.xy/uPx;float w=uRes.x/uN,rows=ceil(uRes.y/w);
  vec2 g=vec2(px.x,uRes.y-px.y)/w,i=floor(g),f=fract(g);
  vec2 at=vec2(px.x/uRes.x,1.-px.y/uRes.y);
  // uP 0..1 covers the page, 1..2 clears it: threads keep travelling the same way
  float dv=run(i.x,uN,3.),dh=run(i.y,rows,9.)+.06;
  float a1=eio((uP-dv*.6)/.62),a2=eio((uP-1.-dv*.6)/.62);
  float b1=eio((uP-dh*.6)/.62),b2=eio((uP-1.-dh*.6)/.62);
  float y=mod(i.x,2.)<1.?at.y:1.-at.y,x=mod(i.y,2.)<1.?at.x:1.-at.x;
  float e=1.5/uRes.y;
  float V=step(y,a1)*step(a2,y+1e-4)*step(1e-4,a1),Hh=step(x,b1)*step(b2,x+1e-4)*step(1e-4,b1);
  float cov=max(V,Hh);if(cov<.5){o=vec4(0);return;}
  // each strand is a little narrower than its cell, so the one beneath shows at the sides
  vec2 n=(f-.5)*2.;bool up=mod(i.x+i.y,2.)<1.;
  bool inV=V>.5&&abs(n.x)<.93,inH=Hh>.5&&abs(n.y)<.93;
  bool ver=inV&&(up||!inH);
  if(!inV&&!inH){if(V>.5&&Hh>.5){o=vec4(deep*.35,1.);return;}ver=V>.5;}
  float c=ver?n.x:n.y,l=ver?n.y:n.x;
  bool over=ver?up:!up;
  vec3 k=ver?tone(i.x,0.):tone(i.y,3.);
  bool both=V>.5&&Hh>.5;
  // rounded across, arched along, darker where it dives under
  float s=.80+.26*sqrt(max(0.,1.-c*c*.92));
  if(both){float arch=over?1.-.16*l*l*l*l:.62;s*=arch;if(over)s*=1.+.07*(1.-l*l);}
  float ribs=.955+.045*sin((ver?px.y:px.x)*2.05)*sin((ver?px.x:px.y)*.9+1.);
  s*=ribs*(1.-.3*smoothstep(.84,.93,abs(c)));
  o=vec4(min(k*s,1.),1.);
}`;

const curtain = head + `
uniform float uA;
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f)*2.-1.;}
void main(){
  vec2 px=gl_FragCoord.xy/uPx;float asp=uRes.x/uRes.y;
  vec2 uv=vec2(px.x/uRes.x,px.y/uRes.y); // y up
  float sd=uv.x<.5?0.:1.,x=sd<.5?uv.x:1.-uv.x; // distance from the wall, both halves mirrored
  float low=1.-uv.y;
  // the rail pulls first, the hem follows
  float open=clamp(uP*1.32-low*low*.32,0.,1.);open=open*open*(3.-2.*open);
  float wide=mix(.503,-.02,open)+sin(low*5.+uT*1.3+sd*2.)*.006*sin(open*3.14159)+.006*sin(uT*.8+sd)*(1.-uP);
  wide+=.05*sin(open*3.14159)*low*low;
  float edge=(wide-x)*uRes.x;
  // soft shadow on the page in front of the edge
  if(edge<0.){float sh=exp(edge/46.)*.34*smoothstep(0.,.08,uP)*smoothstep(-.02,.1,wide);o=vec4(vec3(.03,.07,.055)*sh,sh)*uA;return;}
  float c=x/max(wide,.02);
  float folds=max(3.,floor(asp*4.6));
  float ph=c*folds*6.28318+n1(c*5.+sd*9.)*1.5+.35*sin(low*2.4+uT*.45+c*7.);
  float amp=mix(.75,1.65,open);
  float h=sin(ph)+.32*sin(ph*2.+1.1+n1(c*9.)*2.);
  float dx=(cos(ph)+.64*cos(ph*2.+1.1+n1(c*9.)*2.))*amp*(sd<.5?1.:-1.);
  vec3 n=normalize(vec3(-dx*.95,.05*sin(low*4.+ph),1.)),L=normalize(vec3(-.45,.5,.74));
  float d=max(dot(n,L),0.),ao=smoothstep(-1.45,1.05,h);
  vec3 k=mix(deep*.55,forest*1.42,ao*.62+.38*d);
  k+=mint*pow(1.-n.z,2.)*.07*ao+mint*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),24.)*.05;
  k*=mix(.78,1.08,uv.y);
  // weave of the cloth, hem and a running stitch along the opening
  k*=1.+.045*sin(px.y*2.4)*sin((c*uRes.x*.5)*1.6);
  k*=1.-.2*smoothstep(3.,0.,edge);
  float stitch=smoothstep(1.7,.7,abs(edge-15.))*smoothstep(.0,.06,.5-abs(fract(px.y/21.)-.5)-.17);
  k=mix(k,mint,stitch*.9);
  float hem=px.y-26.;k*=1.-.28*smoothstep(2.4,.6,abs(hem));
  o=vec4(k*uA,uA);
}`;

export class FX {
  constructor(canvas) {
    this.c = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) throw new Error('no webgl2');
    this.t = 0; this.progs = {};
    for (const [k, fs] of Object.entries({ weave, curtain })) {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      this.progs[k] = { p, u: (n) => (this.progs[k][n] ??= gl.getUniformLocation(p, n)) };
    }
    gl.bindVertexArray(gl.createVertexArray());
    this.resize();
  }

  resize() {
    this.w = document.documentElement.clientWidth; this.h = document.getElementById('gl').clientHeight || innerHeight;
    this.px = env.dpr || Math.min(devicePixelRatio || 1, 1.5);
    this.c.width = Math.round(this.w * this.px); this.c.height = Math.round(this.h * this.px);
  }

  draw(name, p, extra = {}) {
    const { gl } = this, k = this.progs[name];
    if (!this.shown) { this.c.classList.add('on'); this.shown = true; }
    gl.viewport(0, 0, this.c.width, this.c.height);
    gl.useProgram(k.p);
    gl.uniform2f(k.u('uRes'), this.w, this.h); gl.uniform1f(k.u('uPx'), this.px);
    gl.uniform1f(k.u('uP'), p); gl.uniform1f(k.u('uT'), this.t);
    for (const n in extra) gl.uniform1f(k.u(n), extra[n]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  hide() { if (this.shown) { this.c.classList.remove('on', 'top-most'); this.shown = false; } }
}
