import { CanvasTexture, LinearMipmapLinearFilter, NoColorSpace, Scene, PerspectiveCamera, OrthographicCamera, Mesh, PlaneGeometry, ShaderMaterial, InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, Vector2, DoubleSide, Points, BufferGeometry } from 'three';
import { mark, markPts, noise } from './glsl.js';
import { env, damp, mix, smooth, span } from '../env.js';

/** The wordmark, sharp in red and blurred (for its shadow) in green. */
async function wordTexture() {
  const inner = document.getElementById('k-word').innerHTML, W = 2048, H = 512;
  const draw = async (blur) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="120 21.900 294 73.500"><defs><filter id="b"><feGaussianBlur stdDeviation="${blur}"/></filter></defs><g fill="#fff"${blur ? ' filter="url(#b)"' : ''}>${inner}</g></svg>`;
    const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await i.decode(); return i;
  };
  const [a, b] = await Promise.all([draw(0), draw(2.2)]);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(a, 0, 0); const d = x.getImageData(0, 0, W, H); x.clearRect(0, 0, W, H); x.drawImage(b, 0, 0); const e = x.getImageData(0, 0, W, H);
  for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 3]; d.data[i + 1] = e.data[i + 3]; d.data[i + 2] = 0; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8;
  return t;
}

const vert = /* glsl */`
attribute vec2 aUv;attribute vec4 aR;attribute vec2 aI; // aI: strand, index 0..1
uniform float uTime,uTwist,uWarp,uHalf,uX,uCount,uK;
varying vec2 vUv;varying float vStrand,vIn,vRnd,vWarp,vZ;varying vec3 vN;varying float vX;
const float PI=3.14159265;
float ease(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
vec3 path(float u){
  float y=mix(-5.4,5.4,u),s=aI.x,sg=s*2.-1.;
  // 1. two loose strands
  float ang=aR.x*2.*PI+y*(.55+.2*sg)+uTime*.12*sg;
  float rad=sqrt(aR.y)*.6*(1.+.22*sin(y*1.1+s*2.+uTime*.3))+(step(.93,aR.z))*.35;
  vec3 in1=vec3(cos(ang),0.,sin(ang))*rad*uK;
  vec3 a=vec3(sg*uX+.24*sin(y*.62+s*2.4+uTime*.34),y,.3*cos(y*.5+s*3.))+in1;
  a.x+=.05*sin(y*3.+aR.w*20.+uTime);
  // 2. twisted into one yarn, closing from the top
  float k=ease(uTwist*2.1-(1.-u)*1.1);
  float th=y*1.42/uK+s*PI-uTime*.22-uTwist*3.2;
  float in2=aR.x*2.*PI+y*2.6/uK-uTime*.3;
  vec3 b=(vec3(cos(th),0.,sin(th))*.47+vec3(cos(in2),0.,sin(in2))*sqrt(aR.y)*.45)*uK;b.y=y;
  vec3 p=mix(a,b,k);
  // 3. let go: every thread takes its place side by side
  float w=ease(uWarp*1.55-abs(aI.y-.5)*.75-(1.-u)*.12);
  float x=(aI.y-.5)*2.*uHalf*1.1;
  vec3 c=vec3(x,y,.34*sin(x*2.3+.5*sin(y*.4+uTime*.3)));
  c.x+=(1.-w)*sin(y*2.+aI.y*30.+uTime)*.2;
  return mix(p,c,w);
}
void main(){
  vec3 p=path(aUv.x),q=path(aUv.x+.004);
  vec4 mp=viewMatrix*vec4(p,1.);vec3 t=normalize((viewMatrix*vec4(q-p,0.)).xyz);
  vec3 side=normalize(cross(t,normalize(-mp.xyz)));
  float wd=mix((.03+.03*aR.z)*mix(1.,uK,.55),uHalf*2.75/uCount,ease(uWarp*1.4-.35));
  mp.xyz+=side*aUv.y*wd;
  vUv=vec2(aUv.x*150.,aUv.y);vStrand=aI.x;vIn=sqrt(aR.y);vRnd=aR.w;vWarp=uWarp;vZ=p.z;vX=p.x;
  vN=normalize(cross(side,t));
  gl_Position=projectionMatrix*mp;
}`;
const frag = /* glsl */`
precision highp float;uniform float uFade,uTime,uDim,uK,uLow,uRy;
varying vec2 vUv;varying float vStrand,vIn,vRnd,vWarp,vZ,vX;varying vec3 vN;
void main(){
  float s=vUv.y;
  vec3 n=normalize(vec3(s*.9,.0,sqrt(max(0.,1.-s*s*.81))));
  vec3 L=normalize(vec3(-.5,.35,.8));
  float d=max(dot(n,L),0.),ply=.5+.5*sin(vUv.x*3.2+s*2.6);
  vec3 mint=vec3(.706,.867,.753),white=vec3(.985,.975,.955),forest=vec3(.145,.267,.224);
  vec3 c=mix(mint,white,vStrand)*(.9+.14*vRnd);
  float w=smoothstep(.35,.95,vWarp);
  // as a sheet the threads take the colour and the folds of the curtain
  float fold=.5+.5*sin(vX*2.3+1.2);
  vec3 cur=forest*(.62+.75*fold)+mint*.05*pow(fold,3.);
  c=mix(c,cur*(.92+.16*vRnd),w);
  float occ=mix(mix(.42,1.,vIn)*smoothstep(-1.5*uK,.75*uK,vZ),1.,w);
  c*=mix((.26+.86*d)*(.84+.2*ply)*(.35+.65*occ),.8+.24*d,w);
  c+=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),30.)*.16*(1.-w)*occ;
  c=mix(c,vec3(.09,.18,.147)+c*.16,max(uDim,uLow*smoothstep(.47,.36,gl_FragCoord.y/uRy)));
  gl_FragColor=vec4(mix(vec3(.078,.157,.129),c,uFade),1.);
}`;

/**
 * The story scene. Two strands (Kruno, mint, and Marijana, white) are twisted into one yarn,
 * then the yarn opens into a sheet of threads that becomes the curtain.
 * It is first seen through the KRAMAH mark, which grows until the camera has passed through it.
 */
export class Threads {
  constructor(stage, { el, mark: box, state }) {
    this.el = el; this.box = box; this.state = state;
    const N = this.N = env.small ? 130 : 240, seg = env.small ? 90 : 130;
    const g = new InstancedBufferGeometry();
    const uv = [], idx = [];
    for (let i = 0; i <= seg; i++) { uv.push(i / seg, -1, i / seg, 1); if (i < seg) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    g.setAttribute('aUv', new BufferAttribute(new Float32Array(uv), 2));
    g.setAttribute('position', new BufferAttribute(new Float32Array((seg + 1) * 6), 3));
    g.setIndex(idx); g.instanceCount = N;
    const R = new Float32Array(N * 4), I = new Float32Array(N * 2);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < N; i++) { R.set([rnd(), rnd(), rnd(), rnd()], i * 4); I.set([i < N / 2 ? 0 : 1, (i + 0.5) / N], i * 2); }
    g.setAttribute('aR', new InstancedBufferAttribute(R, 4)); g.setAttribute('aI', new InstancedBufferAttribute(I, 2));
    this.u = { uTime: { value: 0 }, uTwist: { value: 0 }, uWarp: { value: 0 }, uHalf: { value: 6 }, uX: { value: 1.7 }, uCount: { value: N }, uK: { value: 1 }, uFade: { value: 1 }, uDim: { value: 0 }, uLow: { value: 0 }, uRy: { value: 1 } };
    this.scene = new Scene(); this.cam = new PerspectiveCamera(36, 1, 0.1, 60);
    const m = new Mesh(g, new ShaderMaterial({ uniforms: this.u, vertexShader: vert, fragmentShader: frag, side: DoubleSide }));
    m.frustumCulled = false; this.scene.add(m);

    // lint in the air
    const pn = env.small ? 40 : 90, pp = new Float32Array(pn * 3), pr = new Float32Array(pn);
    for (let i = 0; i < pn; i++) { pp.set([(rnd() - 0.5) * 16, (rnd() - 0.5) * 9, rnd() * 9 - 4], i * 3); pr[i] = rnd(); }
    const pg = new BufferGeometry(); pg.setAttribute('position', new BufferAttribute(pp, 3)); pg.setAttribute('aR', new BufferAttribute(pr, 1));
    this.pu = { uTime: this.u.uTime, uPx: { value: 1 }, uAlpha: { value: 1 } };
    const pts = new Points(pg, new ShaderMaterial({ uniforms: this.pu, transparent: true, depthWrite: false,
      vertexShader: 'attribute float aR;uniform float uTime,uPx;varying float vR;void main(){vR=aR;vec3 p=position;p.y+=mod(uTime*(.05+.1*aR)+aR*9.,9.)-4.5;p.x+=.3*sin(uTime*.3+aR*20.);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=uPx*(18.+60.*aR*aR)/-m.z;}',
      fragmentShader: 'precision highp float;varying float vR;uniform float uAlpha;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.75,.9,.8,(1.-smoothstep(.2,1.,d))*(.1+.28*vR)*uAlpha);}' }));
    pts.frustumCulled = false; this.scene.add(pts);

    // the wordmark stands in the middle of the yarn: strands pass in front of it and behind it
    this.wu = { uTex: { value: null }, uA: { value: 0 }, uShadow: { value: 0 }, uT: this.u.uTime };
    const wm = (shadow) => {
      const w = new Mesh(new PlaneGeometry(4, 1), new ShaderMaterial({ uniforms: { ...this.wu, uShadow: { value: shadow } }, transparent: true, depthWrite: !shadow,
        vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'precision highp float;uniform sampler2D uTex;uniform float uA,uShadow;varying vec2 v;void main(){vec4 t=texture2D(uTex,v);if(uShadow>.5){gl_FragColor=vec4(.03,.07,.055,t.g*.85*uA);return;}float a=t.r*uA;if(a<.03)discard;gl_FragColor=vec4(vec3(1.),a);}' }));
      w.renderOrder = shadow ? 5 : 6; w.position.z = shadow ? -0.12 : 0; w.visible = false; this.scene.add(w); return w;
    };
    this.words = [wm(1), wm(0)];
    wordTexture().then((t) => { this.wu.uTex.value = t; this.wordReady = true; }).catch(() => {});

    // backdrop
    this.bu = { uAsp: { value: 1 }, uGlow: { value: 1 } };
    this.back = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms: this.bu, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader: `precision highp float;varying vec2 v;uniform float uAsp,uGlow;${noise}
void main(){float d=length(v*vec2(min(uAsp,1.7)*.62,.85));vec3 c=mix(vec3(.172,.318,.262),vec3(.066,.135,.110),smoothstep(0.,1.15,d));c=mix(vec3(.078,.157,.129),c,uGlow);c+=(h21(gl_FragCoord.xy)-.5)/160.;gl_FragColor=vec4(c,1.);}` }));
    this.back.frustumCulled = false; this.back.renderOrder = -10; this.scene.add(this.back);

    // the mark as a doorway
    this.du = { uPts: { value: Array.from({ length: 12 }, (_, i) => new Vector2(markPts[i * 2], markPts[i * 2 + 1])) }, uC: { value: new Vector2() }, uF: { value: new Vector2(66, 71) }, uS: { value: 4 }, uRot: { value: 0 }, uPx: { value: 1 }, uH: { value: 1 }, uSolid: { value: 0 } };
    this.door = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms: this.du, transparent: true, depthTest: false, depthWrite: false,
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: /* glsl */`precision highp float;uniform vec2 uC,uF;uniform float uS,uRot,uPx,uH;${noise}${mark}
float tri(vec2 p){ // outer triangle
  vec2 a=vec2(108.23,94.02),b=vec2(0,94.02),c=vec2(54.11,.29);
  vec2 e=c-b,f=a-c;float d=p.y-94.02;
  d=max(d,dot(p-b,normalize(vec2(e.y,-e.x))));return max(d,dot(p-c,normalize(vec2(f.y,-f.x))));}
void main(){
  vec2 q=vec2(gl_FragCoord.x/uPx,uH-gl_FragCoord.y/uPx)-uC;
  float c=cos(uRot),s=sin(uRot);q=mat2(c,-s,s,c)*q/uS;
  vec2 p=q+uF;vec3 sd=markSdf(p);float aa=.75/uS,out1=smoothstep(-aa,aa,tri(p)),ins=1.-smoothstep(-aa,aa,sd.x);
  vec3 paper=vec3(.957,.953,.949),mint=vec3(.706,.867,.753);
  float along=dot(p,sd.yz)*1.75,f=fract(along)-.5,fine=smoothstep(1.6,4.,uS*.57);
  vec3 st=mint*(1.-f*f*.75*fine)*(1.02-.12*h11(floor(along))*fine)*(.86+.2*smoothstep(0.,2.4,-sd.x));
  float sh=(1.-out1)*(1.-ins)*exp(-max(sd.x,0.)/3.2)*.6; // the stitches throw a shadow into the room behind
  vec4 k=vec4(vec3(.03,.07,.055),sh);
  k=mix(k,vec4(paper,1.),out1);k=mix(k,vec4(st,1.),ins);
  gl_FragColor=k;
}` }));
    this.door.frustumCulled = false;
    this.doorScene = new Scene(); this.doorScene.add(this.door); this.doorCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.lx = 0; this.ly = 0;
    this.resize(stage);
  }

  resize(s) {
    this.cam.aspect = s.w / s.h; this.cam.updateProjectionMatrix();
    this.half = Math.tan((18 * Math.PI) / 180) * 10 * this.cam.aspect;
    this.u.uHalf.value = this.half * 1.04;
    this.u.uX.value = env.small ? this.half * 0.52 : this.half * 0.235;
    this.u.uK.value = env.small ? 0.52 : 1; // slimmer strands on a phone
    this.bu.uAsp.value = this.cam.aspect;
  }

  update(s) {
    const r = this.el.getBoundingClientRect();
    this.rect = r;
    const p = this.state();
    this.p = p;
    this.on = r.top < s.h && r.bottom > 0 && p.show;
    if (!this.on) return false;
    this.u.uTime.value += s.dt * (1 + Math.min(Math.abs(s.vel) * 2.5, 5));
    this.u.uTwist.value = p.twist; this.u.uWarp.value = p.warp; this.pu.uAlpha.value = 1 - smooth(p.warp, 0.2, 0.7);
    this.u.uDim.value = p.dim; this.u.uLow.value = env.small ? p.word * 0.9 : 0; this.u.uRy.value = s.h * s.dpr;
    this.wu.uA.value = p.word;
    for (const w of this.words) { w.visible = !!this.wordReady && p.word > 0.003; const k = this.half * (env.small ? 0.455 : 0.415) * (0.88 + 0.12 * p.word + p.wordZ * 0.5); w.scale.set(k, k, 1); w.position.y = env.small ? 0.5 : 0.55; }
    this.bu.uGlow.value = 1 - 0.7 * smooth(p.warp, 0.3, 1);
    this.pu.uPx.value = s.dpr * s.h / 900 * 1.6;
    const mx = env.touch ? 0 : (s.mouse.x / s.w - 0.5), my = env.touch ? 0 : (s.mouse.y / s.h - 0.5);
    this.lx = damp(this.lx, Math.abs(mx) < 1 ? mx : 0, 3, s.dt); this.ly = damp(this.ly, Math.abs(my) < 1 ? my : 0, 3, s.dt);
    const free = 1 - smooth(p.warp, 0, 0.6);
    this.cam.position.set(this.lx * 1.5 * free, -this.ly * 0.8 * free, mix(17, 10, p.zoom) - 1.6 * Math.sin(p.twist * Math.PI) * free);
    this.cam.lookAt(0, 0, 0);
    return true;
  }

  render(s) {
    const r = this.rect, g = s.r, p = this.p;
    const top = Math.max(0, r.top), h = Math.min(s.h, r.bottom) - top;
    g.setScissor(0, s.h - top - h, s.w, h); g.setScissorTest(true);
    g.render(this.scene, this.cam);
    if (p.zoom < 1) {
      const b = p.box, u = this.du;
      const k = b.height / 94.3, scale = k * Math.pow(p.max / k, p.zoom);
      // the focal point drifts from its place in the layout to the middle of the screen
      const fx = b.left + 66 * k, fy = b.top + r.top + 71 * k, m = smooth(p.zoom, 0, 0.7);
      u.uC.value.set(mix(fx, s.w / 2, m), mix(fy, s.h / 2, m));
      u.uS.value = scale; u.uRot.value = p.zoom * p.zoom * 0.5; u.uPx.value = s.dpr; u.uH.value = s.h;
      p.done?.(scale / k, u.uC.value.x - fx, u.uC.value.y - fy, u.uRot.value);
      g.render(this.doorScene, this.doorCam);
    }
    g.setScissorTest(false);
    g.clearDepth();
  }

  dispose() {
    this.wu.uTex.value?.dispose();
    for (const sc of [this.scene, this.doorScene]) sc.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
  }
}
export { span };
