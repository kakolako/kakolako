import { Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3, DataTexture, RedFormat, HalfFloatType, LinearFilter, DataUtils, WebGLRenderTarget, Scene, Camera } from 'three';
import { noise, box, mark, markPts } from './glsl.js';
import { clamp, mix, span } from '../env.js';

const GX = 96, GY = 54;

const quad = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
// Folds and pointer dents: height and slope in a small buffer, computed once per frame.
const folds = /* glsl */`
precision highp float;
varying vec2 vUv;uniform float uTime,uAsp;uniform sampler2D uSim;
${noise}
float cloth(vec2 p){
  // long folds: the noise is stretched along the fold, so crests stay continuous
  float t=uTime*.05;
  vec2 q=p+.3*vec2(gn(p*.62+vec2(t*1.4,-t)),gn(p*.62+vec2(-t,t*1.2)+9.));
  float d=dot(q,vec2(.83,.56)),c=dot(q,vec2(-.56,.83));
  float a=sin(d*3.05+gn(vec2(d*.55,c*.42)+t)*3.1+t*3.);
  float b=sin(d*7.4+gn(vec2(d*.8+3.,c*.55)-t)*4.2-t*2.);
  float f=pow(.5+.5*a,2.),s=pow(.5+.5*b,2.4);
  return .68*f+.24*s*(.25+.75*smoothstep(-.25,.4,gn(q*.7+7.)))+.09*gn(vec2(d*3.,c*1.1)+t);
}
float H(vec2 u){return cloth((u-.5)*vec2(uAsp,1.)*2.)+texture2D(uSim,u).r;}
void main(){
  float e=.012;vec2 k=vec2(e/(2.*uAsp),e*.5);float h=H(vUv);
  gl_FragColor=vec4(h,vec2(H(vUv+vec2(k.x,0))-h,H(vUv+vec2(0,k.y))-h)/e,1.);
}`;

const frag = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform vec2 uSize;uniform vec3 uMark;uniform float uR,uSew,uPx,uLight;uniform sampler2D uFold;
${noise}${box}${mark}
void main(){
  float asp=uSize.x/uSize.y;
  vec2 p=(vUv-.5)*vec2(asp,1.)*2.;
  vec3 fo=texture2D(uFold,vUv).rgb;float h=fo.x;vec2 g=fo.yz;
  vec3 n=normalize(vec3(-g*.62,1.));

  // the weave: warp and weft threads crossing over and under
  vec2 q=p+n.xy*.03;
  float th=uSize.y/2./4.5;
  vec2 x=q*th,i=floor(x),f=fract(x)-.5;
  float o=mod(i.x+i.y,2.),wk=smoothstep(1.8,4.6,4.5*uPx);
  vec2 wn=o>.5?vec2(f.x*1.7,f.y*.7):vec2(f.x*.7,f.y*1.7);
  float ws=1.-dot(wn,wn)*.36+(h21(i)-.5)*.1;

  // the mark, embroidered in satin stitch
  vec2 m=(q-uMark.xy)/uMark.z*vec2(1,-1)+vec2(54.11,52.);
  vec3 sd=vec3(60.,1.,0.);
  if(abs(m.x-54.)<82.&&abs(m.y-47.)<76.)sd=markSdf(m);
  float aa=max(fwidth(sd.x),.02),turn=fract(.5+atan(m.x-54.,-(m.y-62.))/6.28318+.16);
  float sewn=1.-smoothstep(uSew-.004,uSew+.004,turn*.98);
  float ins=(1.-smoothstep(-aa,aa,sd.x))*sewn;
  vec2 dir=vec2(sd.y,-sd.z),across=vec2(-dir.y,dir.x);
  float along=dot(m,sd.yz)*1.75,sf=fract(along)-.5,sr=h11(floor(along)+3.);
  float bulge=clamp(-sd.x/4.,0.,1.);
  vec2 out2=normalize(vec2(dFdx(sd.x),dFdy(sd.x))+1e-6);
  // the cloth puckers around the stitches and sits in their shadow
  float near=exp(-max(sd.x,0.)/6.)*sewn*(1.-ins);
  n.xy+=dir*sin(dot(m,sd.yz)*.95+gn(m*.12)*5.)*near*.32;
  float shade=1.-.55*sewn*(1.-ins)*exp(-max(sd.x-dot(out2,vec2(.6,-.8))*2.,0.)/1.7);

  vec3 nf=normalize(vec3(n.xy+wn*.27*wk,n.z));
  vec3 L=normalize(vec3(-.55,.62,.62)),V=vec3(0,0,1),HV=normalize(L+V);
  float dif=max(dot(nf,L),0.),fres=pow(1.-max(nf.z,0.),2.2);
  float ao=mix(.42,1.,smoothstep(-.15,.95,h));
  vec3 deep=vec3(.0075,.021,.0155),forest=vec3(.0185,.0578,.0409),mint=vec3(.456,.723,.527);
  vec3 col=mix(deep,forest,.35+.65*h)*(.42+2.35*dif)*ao*mix(1.,ws,wk);
  float s1=sqrt(max(0.,1.-pow(dot(normalize(vec3(1,0,-n.x)),HV),2.)));
  col+=mint*pow(s1,26.)*.022*dif*ao*mix(1.,ws,wk)+mint*fres*.075*ao;
  col*=shade;

  if(ins>0.){
    vec3 ns=normalize(vec3(n.xy*.9+out2*pow(1.-bulge,2.)*.85+dir*sf*.95,1.));
    vec3 T=normalize(vec3(across,-dot(across,n.xy)));
    float an=sqrt(max(0.,1.-pow(dot(T,HV),2.)));
    vec3 c=mint*(.2+.82*max(dot(ns,L),0.))*(1.-sf*sf*1.5)*(.86+.24*sr)*mix(.6,1.,smoothstep(0.,.35,bulge))*mix(.72,1.,ao);
    c+=vec3(.9,1.,.93)*pow(an,70.)*.34*(.6+.8*sr);
    col=mix(col,c,ins);
  }
  col*=uLight;
  col=pow(col,vec3(1./2.2));
  float d=rbox((vUv-.5)*uSize,uSize*.5,uR);
  gl_FragColor=vec4(col,1.-smoothstep(-.6,.6,d));
}`;

/** The hero panel: a sheet of cloth that gives way under the pointer, with the mark stitched into it. */
export class HeroCloth {
  constructor(stage, el) {
    this.el = el;
    this.a = new Float32Array(GX * GY); this.b = new Float32Array(GX * GY); this.half = new Uint16Array(GX * GY);
    this.sim = new DataTexture(this.half, GX, GY, RedFormat, HalfFloatType);
    this.sim.minFilter = this.sim.magFilter = LinearFilter; this.sim.needsUpdate = true;
    this.rt = new WebGLRenderTarget(640, 320, { type: HalfFloatType, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
    this.fu = { uTime: { value: 20 }, uAsp: { value: 2 }, uSim: { value: this.sim } };
    this.fold = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms: this.fu, vertexShader: quad, fragmentShader: folds, depthTest: false, depthWrite: false }));
    this.fold.frustumCulled = false; this.foldScene = new Scene(); this.foldScene.add(this.fold); this.foldCam = new Camera();
    this.u = {
      uSize: { value: new Vector2(1, 1) }, uMark: { value: new Vector3() }, uR: { value: 20 }, uSew: { value: 0 }, uLight: { value: 1 },
      uPx: { value: stage.dpr }, uFold: { value: this.rt.texture }, uPts: { value: Array.from({ length: 12 }, (_, i) => new Vector2(markPts[i * 2], markPts[i * 2 + 1])) },
    };
    this.mesh = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, fragmentShader: frag,
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    }));
    this.mesh.frustumCulled = false;
    this.px = 0; this.py = 0;
    el.classList.add('is-gl');
  }

  poke(x, y, f, r) {
    const { a } = this; const cx = x * GX, cy = y * GY, R = r * GY;
    for (let j = Math.max(1, Math.floor(cy - R * 2)); j < Math.min(GY - 1, cy + R * 2); j++) {
      for (let i = Math.max(1, Math.floor(cx - R * 2)); i < Math.min(GX - 1, cx + R * 2); i++) {
        const d = ((i - cx) ** 2 + (j - cy) ** 2) / (R * R);
        a[j * GX + i] -= f * Math.exp(-d * 1.6);
      }
    }
  }

  step() {
    // damped wave equation: the cloth dips, ripples and settles
    const { a, b } = this;
    for (let j = 1; j < GY - 1; j++) {
      for (let i = 1; i < GX - 1; i++) {
        const k = j * GX + i;
        b[k] = ((a[k - 1] + a[k + 1] + a[k - GX] + a[k + GX]) * 0.5 - b[k]) * 0.972 - a[k] * 0.012;
      }
    }
    this.a = b; this.b = a;
  }

  update(s) {
    const r = this.el.getBoundingClientRect();
    this.mesh.visible = r.bottom > 0 && r.top < s.h && r.width > 0;
    if (!this.mesh.visible) return false;
    const u = this.u;
    this.fu.uTime.value += s.dt; this.fu.uAsp.value = r.width / r.height; u.uPx.value = s.dpr;
    u.uSize.value.set(r.width, r.height);
    u.uR.value = parseFloat(getComputedStyle(this.el).borderRadius) || 0;
    this.mesh.scale.set(r.width, r.height, 1);
    this.mesh.position.set(r.left + r.width / 2, -(r.top + r.height / 2), 0);
    const asp = r.width / r.height, tall = asp < 1.15;
    const k = span(asp, 1.55, 2.05); // on squarer panels the mark moves up, clear of the title
    if (tall) u.uMark.value.set(0, 0.34, Math.min(1.05 * asp, 1.1) / 94);
    else u.uMark.value.set(asp - mix(0.82, 0.98, k), mix(0.36, 0.02, k), mix(1.04, 1.24, k) / 94);

    const x = (s.mouse.x - r.left) / r.width, y = 1 - (s.mouse.y - r.top) / r.height;
    if (x > 0 && x < 1 && y > 0 && y < 1) {
      const sp = Math.min(Math.hypot(x - this.px, y - this.py), 0.12);
      if (this.over) this.poke(x, y, 0.02 + sp * 1.5, 0.1);
      this.over = true;
    } else this.over = false;
    this.px = x; this.py = y;
    this.acc = Math.min((this.acc || 0) + s.dt, 0.05);
    while (this.acc > 1 / 75) { this.step(); this.acc -= 1 / 75; }
    for (let i = 0; i < this.a.length; i++) this.half[i] = DataUtils.toHalfFloat(clamp(this.a[i], -2, 2));
    this.sim.needsUpdate = true;
    s.r.setScissorTest(false); s.r.setRenderTarget(this.rt); s.r.render(this.foldScene, this.foldCam); s.r.setRenderTarget(null);
    return true;
  }

  dispose() { this.sim.dispose(); this.rt.dispose(); this.fold.geometry.dispose(); this.fold.material.dispose(); this.el.classList.remove('is-gl'); }
}
