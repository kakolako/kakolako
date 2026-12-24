import { BufferGeometry, BufferAttribute, CatmullRomCurve3, Vector3, Mesh, Group, ShaderMaterial, DoubleSide, CanvasTexture, RepeatWrapping, LinearMipmapLinearFilter, NoColorSpace } from 'three';
import { env, damp, clamp } from '../env.js';

let tex;
/** Two rows of the KRAMAH ribbon: mint side on top, white side below. */
async function ribbonTexture() {
  if (tex) return tex;
  const svg = await (await fetch(`${env.base}icons/ribbon.svg`)).text();
  const sides = [svg, svg.replace('fill: #b4ddc0', 'fill: #ffffff').replace('stroke: #fff', 'stroke: #a9d6b6')];
  const c = document.createElement('canvas'); c.width = 2048; c.height = 512;
  const x = c.getContext('2d');
  await Promise.all(sides.map(async (s, i) => {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg width="2048" height="256" '));
    await img.decode();
    x.drawImage(img, 0, i * 256, 2048, 256);
  }));
  tex = new CanvasTexture(c);
  tex.colorSpace = NoColorSpace; tex.wrapS = RepeatWrapping; tex.minFilter = LinearMipmapLinearFilter; tex.anisotropy = 8;
  return tex;
}

const vert = /* glsl */`
attribute vec3 aT;attribute float aS,aV,aW;
uniform float uTime,uWidth,uShadow;
varying float vS,vV;varying vec3 vN;varying float vF;
void main(){
  float th=aW+.3*sin(aS*.0042-uTime*.7);
  vec3 c=position;c.z+=16.*sin(aS*.005-uTime*.9);
  c.y+=5.*sin(aS*.007-uTime*1.1);
  vec3 T=normalize(aT),Z=vec3(0,0,1),B=normalize(cross(Z,T));
  vec3 W=B*cos(th)+Z*sin(th),N=cross(T,W);
  vec3 p=c+W*aV*uWidth*.5*mix(1.,1.25,uShadow);
  if(uShadow>.5){p.xy+=vec2(12.,-20.);p.z-=30.;}
  vS=aS;vV=aV;vN=N;vF=N.z;
  gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);
}`;
const frag = /* glsl */`
precision highp float;
uniform sampler2D uTex;uniform float uHead,uTail,uWidth,uFlow,uShadow,uAlpha;
varying float vS,vV,vF;varying vec3 vN;
void main(){
  float cut=(1.-abs(vV))*uWidth*.45; // swallowtail ends
  if(vS>uHead-cut||vS<uTail+cut)discard;
  if(uShadow>.5){gl_FragColor=vec4(.06,.13,.1,(1.-smoothstep(.1,1.,abs(vV)))*.13*uAlpha);return;}
  bool front=vF>0.;
  float y=front?vV*.5+.5:.5-vV*.5;
  float x=(vS*(front?1.:1.)-uFlow)/(uWidth*8.);
  vec3 c=texture2D(uTex,vec2(x,mix(front?.502:.002,front?.998:.498,y))).rgb;
  vec3 n=normalize(front?vN:-vN);
  vec3 L=normalize(vec3(-.35,.6,.75));
  float d=max(dot(n,L),0.),rib=.5+.5*sin(vS*2.1);
  float s=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),22.);
  c*=(.56+.56*d)*(1.-.055*rib);
  c+=s*.1;
  c*=1.-.16*smoothstep(.9,.97,abs(vV))*(1.-smoothstep(.97,1.,abs(vV)));
  gl_FragColor=vec4(c,uAlpha);
}`;

/** A satin ribbon that draws itself along a path while the page scrolls. */
export class Ribbon {
  /** path(stage) returns { origin:{x,y}, pts:[[x,y,z],...], turns:[s0..1], width } in page pixels relative to `el`. */
  constructor(stage, el, path, { lead = 0.78, delay = 0 } = {}) {
    this.el = el; this.path = path; this.lead = lead; this.head = 0; this.t = Math.random() * 50; this.delay = delay;
    this.mesh = new Group();
    this.u = { uTex: { value: null }, uTime: { value: 0 }, uHead: { value: 0 }, uTail: { value: -999 }, uWidth: { value: 60 }, uFlow: { value: 0 }, uShadow: { value: 0 }, uAlpha: { value: 1 } };
    const mat = new ShaderMaterial({ uniforms: this.u, vertexShader: vert, fragmentShader: frag, side: DoubleSide, transparent: true });
    const sh = new ShaderMaterial({ uniforms: { ...this.u, uShadow: { value: 1 } }, vertexShader: vert, fragmentShader: frag, side: DoubleSide, transparent: true, depthWrite: false });
    this.body = new Mesh(new BufferGeometry(), mat); this.shade = new Mesh(this.body.geometry, sh);
    this.shade.renderOrder = -2; this.body.renderOrder = -1;
    this.body.frustumCulled = this.shade.frustumCulled = false;
    this.mesh.add(this.shade, this.body);
    this.mesh.visible = false;
    ribbonTexture().then((t) => { this.u.uTex.value = t; this.ready = true; }).catch(() => {}); // the page works without it
    this.resize(stage);
  }

  resize(stage) {
    const { pts, turns, width } = this.path(stage);
    const curve = new CatmullRomCurve3(pts.map((p) => new Vector3(p[0], -p[1], p[2] || 0)), false, 'centripetal');
    curve.arcLengthDivisions = 800;
    const n = 520, len = curve.getLength();
    const pos = new Float32Array((n + 1) * 6), tan = new Float32Array((n + 1) * 6), S = new Float32Array((n + 1) * 2), V = new Float32Array((n + 1) * 2), W = new Float32Array((n + 1) * 2);
    const idx = [];
    this.reach = new Float32Array(n + 1); this.n = n; this.len = len;
    let low = -Infinity;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = curve.getPointAt(u), t = curve.getTangentAt(u);
      let w = 0;
      for (const k of turns) { const f = clamp((u - k) / 0.06 + 0.5); w += Math.PI * f * f * (3 - 2 * f); }
      low = Math.max(low, -p.y); this.reach[i] = low;
      for (let k = 0; k < 2; k++) {
        const j = i * 2 + k;
        pos.set([p.x, p.y, p.z], j * 3); tan.set([t.x, t.y, 0], j * 3); S[j] = u * len; V[j] = k * 2 - 1; W[j] = w;
      }
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = this.body.geometry;
    g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('aT', new BufferAttribute(tan, 3));
    g.setAttribute('aS', new BufferAttribute(S, 1)); g.setAttribute('aV', new BufferAttribute(V, 1)); g.setAttribute('aW', new BufferAttribute(W, 1));
    g.setIndex(idx);
    this.u.uWidth.value = width; this.bottom = low;
  }

  update(s) {
    const r = this.el.getBoundingClientRect();
    const vis = this.ready && r.top < s.h * 1.2 && r.top + this.bottom > -200;
    this.mesh.visible = !!vis;
    if (!vis) return false;
    this.mesh.position.set(r.left, -r.top, 0);
    // the end of the ribbon stays near the lower part of the screen
    const y = s.h * this.lead - r.top;
    let i = 0; while (i < this.n && this.reach[i] < y) i++;
    const target = (y < this.reach[0] ? 0 : (i / this.n) * this.len);
    this.head = damp(this.head, target, 3.2, s.dt);
    this.t += s.dt;
    this.u.uHead.value = this.head; this.u.uTime.value = this.t; this.u.uFlow.value = this.t * 26;
    return true;
  }
}
