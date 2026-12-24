import { Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector4, CanvasTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, Color } from 'three';
import { noise, box } from './glsl.js';
import { texture, imgUrl } from './stage.js';
import { env, damp, clamp, mix } from '../env.js';

const grid = new PlaneGeometry(1, 1, 28, 28);
const col = (c) => { const k = new Color(c); return k; };

/** A photo that behaves like a loose piece of cloth: it is lifted into place, bends with the scroll and ripples under the pointer. */
export class Photo {
  constructor(stage, el, { parallax = 0, sway = false } = {}) {
    this.el = el; this.img = el.querySelector('img');
    this.name = this.img.getAttribute('src').split('/').pop().replace(/(-s)?\.webp$/, '');
    this.enter = 0; this.hover = 0; this.on = false;
    this.u = {
      uTex: { value: null }, uSize: { value: new Vector2(1, 1) }, uImg: { value: new Vector2(this.img.width || 2, this.img.height || 3) },
      uR: { value: 20 }, uE: { value: 0 }, uV: { value: 0 }, uH: { value: 0 }, uM: { value: new Vector2(0.5, 0.5) }, uT: { value: 0 }, uP: { value: 0 }, uPk: { value: parallax }, uSw: { value: sway ? 1 : 0 },
      uA: { value: 0 }, uC: { value: col(this.img.style.backgroundColor || '#b4ddc0') },
    };
    this.mesh = new Mesh(grid, new ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: /* glsl */`
uniform vec2 uSize,uM;uniform float uE,uV,uH,uT,uSw;varying vec2 vUv;varying float vL;
void main(){
  vUv=uv;vec2 p=position.xy*uSize;float v=uV*(1.-uSw);
  float k=clamp(uE*1.75-(1.-uv.y)*.3-abs(uv.x-.5)*.55,0.,1.);k=1.-pow(1.-k,3.);
  float inv=1.-k;
  p.x*=mix(.84,1.,k);p.y-=inv*uSize.y*.24;
  float z=-inv*300.;
  // scroll: the middle runs ahead, the edges follow
  p.y+=cos(position.x*3.14159)*v*30.-v*15.;
  z-=abs(v)*34.*(1.-cos(position.x*3.14159));
  // on the rail: held at the top, the hem swings behind and folds
  float hem=(1.-uv.y)*(1.-uv.y);p.x+=uSw*uV*hem*90.;z+=uSw*abs(uV)*hem*sin(uv.x*15.+uT*3.)*40.;
  // pointer: a ripple running outwards
  vec2 d=(uv-uM)*uSize;float r=length(d);
  float w=sin(r*.022-uT*5.)*exp(-r*.0055)*uH;
  z+=w*15.;
  vL=cos(r*.022-uT*5.)*exp(-r*.0055)*uH*.09*dot(normalize(d+1e-4),vec2(.6,-.8))-inv*.18+uSw*abs(uV)*hem*cos(uv.x*15.+uT*3.)*.22;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,z,1.);
}`,
      fragmentShader: /* glsl */`
precision highp float;uniform sampler2D uTex;uniform vec2 uSize,uImg,uM;uniform float uR,uH,uP,uPk,uA;uniform vec3 uC;varying vec2 vUv;varying float vL;
${box}
void main(){
  float a=uSize.x/uSize.y,b=uImg.x/uImg.y;
  vec2 c=vec2(min(a/b,1.),min(b/a,1.));
  float zoom=1.+uPk*2.+uH*.045;
  vec2 uv=(vUv-.5)*c/zoom+.5;uv.y+=uP*uPk*c.y/zoom;
  vec3 k=mix(uC,texture2D(uTex,uv).rgb,uA);
  k*=1.+vL;
  float d=rbox((vUv-.5)*uSize,uSize*.5,uR);
  gl_FragColor=vec4(k,1.-smoothstep(-.7,.7,d));
}`,
    }));
    this.mesh.frustumCulled = false; this.mesh.visible = false;
    const host = el.closest('a,button') || el;
    host.addEventListener('pointerenter', () => { this.on = true; });
    host.addEventListener('pointerleave', () => { this.on = false; });
    this.r = parseFloat(getComputedStyle(el).borderRadius) || 0;
  }

  resize() { this.r = parseFloat(getComputedStyle(this.el).borderRadius) || 0; }

  load(s, big) {
    if (this.loading) return;
    this.loading = true;
    texture(imgUrl(this.name, big), s).then((t) => {
      this.u.uTex.value = t; this.u.uImg.value.set(t.image.width, t.image.height); this.ready = true;
      this.el.classList.add('is-gl');
    }).catch(() => { this.dead = true; });
  }

  update(s) {
    const r = this.el.getBoundingClientRect();
    if (r.top < s.h * 2 && r.bottom > -s.h) this.load(s, r.width * s.max > 620);
    const vis = this.ready && !this.hidden && r.bottom > -80 && r.top < s.h + 80 && r.right > -80 && r.left < s.w + 80;
    this.mesh.visible = !!vis;
    if (!vis) { if (r.top > s.h) this.enter = 0; return false; }
    const u = this.u;
    if (r.top < s.h * 0.94) this.enter = Math.min(1, this.enter + s.dt / 1.25);
    this.hover = damp(this.hover, this.on ? 1 : 0, 5, s.dt);
    u.uA.value = damp(u.uA.value, 1, 6, s.dt);
    u.uE.value = this.enter; u.uH.value = this.hover; u.uV.value = damp(u.uV.value, s.vel, 9, s.dt); u.uT.value = s.time; u.uR.value = this.r;
    u.uSize.value.set(r.width, r.height);
    u.uP.value = clamp((r.top + r.height / 2 - s.h / 2) / (s.h / 2 + r.height / 2), -1, 1);
    if (this.on) u.uM.value.set(damp(u.uM.value.x, (s.mouse.x - r.left) / r.width, 10, s.dt), damp(u.uM.value.y, 1 - (s.mouse.y - r.top) / r.height, 10, s.dt));
    this.mesh.scale.set(1, 1, 1);
    this.mesh.position.set(r.left + r.width / 2, -(r.top + r.height / 2), 0);
    return true;
  }

  dispose() { this.el.classList.remove('is-gl'); }
}
// the geometry is shared between photos
Photo.prototype.keepGeometry = true;

async function atlas(names) {
  // up to 5 x 3 cells, 2:3 portrait
  const cw = env.small ? 320 : 480, ch = cw * 1.5, c = document.createElement('canvas');
  c.width = cw * 5; c.height = ch * 3;
  const x = c.getContext('2d');
  await Promise.all(Array.from({ length: Math.min(15, names.length) }, async (_, i) => {
    const img = new Image();
    img.crossOrigin = 'anonymous'; img.decoding = 'async'; img.src = imgUrl(names[i]);
    await img.decode();
    x.drawImage(img, (i % 5) * cw, Math.floor(i / 5) * ch, cw, ch);
  }));
  const t = new CanvasTexture(c);
  t.colorSpace = NoColorSpace; t.flipY = false; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4;
  return t;
}

const loomGrid = new PlaneGeometry(1, 1, 48, 32);
/**
 * A panel of photo columns that run up and down past each other, like warp threads on a loom.
 * It can fly from one DOM box to another: every corner leaves at its own time, so the panel stretches like fabric.
 */
export class Loom {
  constructor(stage, { from, to, names, progress = () => 1, tint = () => 0, dim = () => 0 }) {
    this.count = Math.min(15, names.length); this.dim = dim;
    this.from = from; this.to = to; this.progress = progress; this.tint = tint; this.flow = 0; this.enter = 0;
    this.u = {
      uAtlas: { value: null }, uA: { value: new Vector4() }, uB: { value: new Vector4() }, uP: { value: 0 }, uE: { value: 0 }, uSize: { value: new Vector2(1, 1) }, uR: { value: 20 },
      uCols: { value: 5 }, uPer: { value: 3 }, uDim: { value: 0 }, uFlow: { value: 0 }, uTint: { value: 0 }, uV: { value: 0 }, uT: { value: 0 },
    };
    this.mesh = new Mesh(loomGrid, new ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: /* glsl */`
uniform vec4 uA,uB;uniform float uP,uV,uT,uE;varying vec2 vUv;varying float vL;
void main(){
  vUv=uv;
  vec2 a=vec2(uA.x+uv.x*uA.z,-(uA.y+(1.-uv.y)*uA.w)),b=vec2(uB.x+uv.x*uB.z,-(uB.y+(1.-uv.y)*uB.w));
  float lag=mix(mix(1.,.42,uv.x),mix(.62,0.,uv.x),uv.y);
  float k=clamp(uP*1.72-lag*.72,0.,1.);k=k*k*(3.-2.*k);
  vec2 p=mix(a,b,k);
  float air=sin(k*3.14159);
  float z=air*190.*(.4+.6*uv.x);
  p.y+=air*sin(uv.x*4.2+uT*1.6)*20.;
  p.y+=(cos((uv.x-.5)*3.14159)-.5)*uV*34.;
  float e=clamp(uE*1.6-(1.-uv.y)*.25-abs(uv.x-.5)*.4,0.,1.);e=1.-pow(1.-e,3.);
  p.y-=(1.-e)*uA.w*.4;z-=(1.-e)*320.;
  vL=air*(.12*cos(uv.x*4.2+uT*1.6)-.05);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,z,1.);
}`,
      fragmentShader: /* glsl */`
precision highp float;uniform sampler2D uAtlas;uniform vec2 uSize;uniform float uR,uCols,uPer,uFlow,uTint,uDim;varying vec2 vUv;varying float vL;
${box}
void main(){
  float x=vUv.x*uCols,c=floor(x),fx=fract(x),cw=uSize.x/uCols,ch=cw*1.5;
  float dir=mod(c,2.)*2.-1.;
  float y=(1.-vUv.y)*uSize.y/ch+dir*uFlow+c*.37+20.,r=floor(y),fy=fract(y);
  float id=c*uPer+mod(r+c,uPer);
  vec2 cell=vec2(mod(id,5.),floor(id/5.)),in2=clamp(vec2(fx,fy),.008,.992);
  vec3 k=texture2D(uAtlas,(cell+in2)/vec2(5.,3.)).rgb;
  // hairline gaps between the columns
  vec2 e=vec2(min(fx,1.-fx)*cw,min(fy,1.-fy)*ch);
  k=mix(vec3(.145,.263,.224),k,smoothstep(2.,3.2,min(e.x+(c<.5&&fx<.5||c>uCols-1.5&&fx>.5?9.:0.),e.y)));
  float l=dot(k,vec3(.3,.59,.11));
  vec3 duo=mix(vec3(.078,.157,.129),vec3(.706,.867,.753),smoothstep(.05,.95,l));
  k=mix(k,duo,uTint)*(1.+vL);
  k*=1.-uDim*(.3+.34*exp(-pow((vUv.y-.5)*3.1,2.)));
  float d=rbox((vUv-.5)*uSize,uSize*.5,uR);
  gl_FragColor=vec4(k,1.-smoothstep(-.7,.7,d));
}`,
    }));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.resize();
    this.done = atlas(names).then((t) => { stage.r.initTexture(t); this.u.uAtlas.value = t; this.ready = true; to.classList.add('is-gl'); from?.classList.add('is-gl'); }).catch(() => {});
  }

  resize() { const n = env.small ? 3 : 5; this.u.uCols.value = n; this.u.uPer.value = Math.floor(this.count / n); }

  update(s) {
    const b = this.to.getBoundingClientRect(), a = (this.from || this.to).getBoundingClientRect(), p = this.progress();
    const top = Math.min(a.top, b.top), bot = Math.max(a.bottom, b.bottom);
    const vis = this.ready && bot > 0 && (p > 0 ? top : a.top) < s.h;
    this.mesh.visible = !!vis;
    if (!vis) { if (a.top > s.h) this.enter = 0; return false; }
    const u = this.u;
    if (a.top < s.h * 0.97) this.enter = Math.min(1, this.enter + s.dt / 1.3);
    this.flow += s.dt * 0.045 + Math.abs(s.vel) * s.dt * 0.35;
    u.uA.value.set(a.left, a.top, a.width, a.height); u.uB.value.set(b.left, b.top, b.width, b.height);
    u.uP.value = p; u.uE.value = this.enter; u.uT.value = s.time; u.uFlow.value = this.flow; u.uTint.value = this.tint(p); u.uDim.value = this.dim(p);
    u.uV.value = damp(u.uV.value, s.vel, 9, s.dt);
    u.uSize.value.set(mix(a.width, b.width, p), mix(a.height, b.height, p));
    u.uR.value = parseFloat(getComputedStyle(this.to).borderRadius) || 0;
    return true;
  }

  dispose() { this.u.uAtlas.value?.dispose(); this.to.classList.remove('is-gl'); this.from?.classList.remove('is-gl'); }
}
Loom.prototype.keepGeometry = true;

/** One frame, several photos: each new photo is woven in over the old one, thread by thread. */
export class Woven {
  constructor(stage, el) {
    this.el = el; this.names = [...el.querySelectorAll('img')].map((i) => i.getAttribute('src').split('/').pop().replace(/(-s)?\.webp$/, ''));
    this.tex = []; this.cur = 0; this.next = 0; this.m = 1;
    this.u = { uX: { value: null }, uY: { value: null }, uSize: { value: new Vector2(1, 1) }, uIx: { value: new Vector2(2, 3) }, uIy: { value: new Vector2(2, 3) }, uM: { value: 0 }, uR: { value: 20 }, uV: { value: 0 }, uE: { value: 0 }, uN: { value: new Vector2(30, 40) }, uD: { value: 1 } };
    this.mesh = new Mesh(grid, new ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: /* glsl */`
uniform vec2 uSize;uniform float uV,uE;varying vec2 vUv;
void main(){vUv=uv;vec2 p=position.xy*uSize;float k=clamp(uE*1.6-(1.-uv.y)*.3-abs(uv.x-.5)*.4,0.,1.);k=1.-pow(1.-k,3.);
  p.x*=mix(.86,1.,k);p.y-=(1.-k)*uSize.y*.2;p.y+=(cos(position.x*3.14159)-.5)*uV*30.;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,-(1.-k)*280.,1.);}`,
      fragmentShader: /* glsl */`
precision highp float;uniform sampler2D uX,uY;uniform vec2 uSize,uIx,uIy,uN;uniform float uM,uR,uD;varying vec2 vUv;
${noise}${box}
vec3 cover(sampler2D t,vec2 im,vec2 v){float a=uSize.x/uSize.y,b=im.x/im.y;return texture2D(t,(v-.5)*vec2(min(a/b,1.),min(b/a,1.))+.5).rgb;}
void main(){
  vec2 g=vUv*uN,i=floor(g),f=fract(g)-.5;
  bool warp=mod(i.x+i.y,2.)<.5;
  // vertical threads travel up or down, horizontal ones left or right
  float dir=warp?mod(i.x,2.):mod(i.y,2.);
  float at=warp?vUv.y:vUv.x;at=dir>.5?1.-at:at;
  float late=h11(warp?i.x+1.:i.y+77.)*.42;
  float head=clamp((uM-late)/.58,0.,1.);head=head*head*(3.-2.*head)*1.06;
  float on=smoothstep(at-.012,at+.012,head-.02);
  vec2 v=vUv;float live=4.*uM*(1.-uM);
  v+=(warp?vec2(0,1):vec2(1,0))*(dir>.5?1.:-1.)*(1.-on)*0.;
  vec3 k=mix(cover(uX,uIx,vUv),cover(uY,uIy,v),on);
  // while threads move, the surface reads as cloth
  float r=warp?f.x:f.y,l=warp?f.y:f.x;
  float sh=(1.-r*r*1.9)*(1.-l*l*.9);
  k*=mix(1.,.62+.5*sh,live);
  k+=vec3(.3,.42,.34)*smoothstep(.05,0.,abs(at-head+.02))*step(.001,head)*(1.-step(1.,uM))*.55;
  float d=rbox((vUv-.5)*uSize,uSize*.5,uR);
  gl_FragColor=vec4(k,1.-smoothstep(-.7,.7,d));
}`,
    }));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.enter = 0;
    Promise.all(this.names.map((n) => texture(imgUrl(n, true), stage))).then((t) => {
      this.tex = t; this.ready = true; el.classList.add('is-gl');
      this.set(this.u.uX, this.u.uIx, 0); this.set(this.u.uY, this.u.uIy, 0);
    }).catch(() => {});
  }

  set(t, s, i) { t.value = this.tex[i]; s.value.set(this.tex[i].image.width, this.tex[i].image.height); }
  show(i) { this.next = i; }

  update(s) {
    const r = this.el.getBoundingClientRect();
    const vis = this.ready && r.width > 0 && r.bottom > 0 && r.top < s.h;
    this.mesh.visible = !!vis;
    if (!vis) return false;
    if (this.m >= 1 && this.next !== this.cur) {
      this.set(this.u.uX, this.u.uIx, this.cur); this.set(this.u.uY, this.u.uIy, this.next);
      this.cur = this.next; this.m = 0;
    }
    this.m = Math.min(1, this.m + s.dt / 1.05);
    if (r.top < s.h * 0.95) this.enter = Math.min(1, this.enter + s.dt / 1.2);
    const u = this.u;
    u.uM.value = this.m; u.uE.value = this.enter; u.uV.value = damp(u.uV.value, s.vel, 9, s.dt);
    u.uSize.value.set(r.width, r.height); u.uR.value = parseFloat(getComputedStyle(this.el).borderRadius) || 0;
    u.uN.value.set(Math.round(r.width / 17), Math.round(r.height / 17));
    this.mesh.position.set(r.left + r.width / 2, -(r.top + r.height / 2), 0);
    return true;
  }

  dispose() { this.el.classList.remove('is-gl'); }
}
Woven.prototype.keepGeometry = true;
