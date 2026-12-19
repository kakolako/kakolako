// The open sea off Huelva (S1 dawn, S14 the moonlit committal, S16 the fisherman) and the water every other set borrows (the
// Huelva harbour, the Sicily beach, the sea under the cemetery). References (PRODUCTION_BRIEF.md):
// - HMS Seraph (P219), an S-class submarine: 66.1 m long, 7.2 m beam; a low free-flooding casing with rows of limber holes, the
//   conning tower a little aft of amidships with an open bridge and two periscope standards, the 3-inch gun on a bandstand on the
//   tower's forward face, a jumping wire from the stem over the tower to the stern; dark grey all over.
//   (Royal Navy Submarine Museum; RMG object 13041; naval-encyclopedia S-class page.)
// - Andalusian inshore fishing boat (a white clinker-looking hull with a blue sheer strake, a varnished gunwale, thwarts, oars,
//   a heap of net, a lantern pole): Huelva and Isla Cristina harbour photographs.
// - The water is a swell patch under the camera (sum of sines, the same as cues.swell) with ripple normals, a fresnel sky and a
//   glitter path toward the sun or the moon; the sky is one shader with clouds, stars and the glow round the light.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { V3, T, palIdOf, shotNo, clamp, rnd, swell, SUBP, SUB_YAW, BOAT, BOAT_YAW, boatY, boatRoll, boatPitch } from './cues';
import { tm } from './tex3';
import { ct, glowTex } from './tex2';
import { Actor, handWorld, cardPoint, CASING_Y } from './cast';
import { Gulls } from './lookworld';
import type { Fx } from './fx';

// ---------------------------------------------------------------- water, sky, sun and moon (shared with the other sets)
export type SeaLook = { amp: number; deep: string; sky: string; far: string; glint: string; glintDir: V3; foam: number };
export const SEA_LOOK: Record<string, SeaLook> = {
  dawn: { amp: 0.11, deep: '#24305A', sky: '#C87C64', far: '#C88068', glint: '#FFD8A0', glintDir: [0.42, 0.1, -0.9], foam: 0.05 },
  moon: { amp: 0.16, deep: '#081230', sky: '#2C3A72', far: '#1E2A5A', glint: '#8A96D0', glintDir: [0.66, 0.2, -0.72], foam: 0.06 },
  fishdawn: { amp: 0.09, deep: '#2A3A68', sky: '#E8C0B0', far: '#E0B8A8', glint: '#FFE0B0', glintDir: [0.95, 0.16, -0.25], foam: 0.04 },
  predawn: { amp: 0.05, deep: '#1E2A58', sky: '#8A8AC0', far: '#5A5A90', glint: '#FFC8A0', glintDir: [0.0, 0.05, 1.0], foam: 0.0 },
  sicily: { amp: 0.2, deep: '#2A4A78', sky: '#D89C80', far: '#D89878', glint: '#FFE0B0', glintDir: [-0.16, 0.11, -0.98], foam: 0.25 },
  grave: { amp: 0.25, deep: '#263C70', sky: '#B87C6C', far: '#B88070', glint: '#E8C8A0', glintDir: [0.1, 0.18, -0.98], foam: 0.12 },
};
const SEA_VS = `#include <common>
uniform float uT, uAmp; uniform vec2 uC; varying float vFar; varying float vCrest; varying vec2 vW;
float hgt(vec2 p, float t){
  return uAmp * (1.0 * sin(dot(p, vec2(0.135, 0.06)) + 1.15 * t) + 0.55 * sin(dot(p, vec2(-0.09, 0.24)) + 1.6 * t + 1.3) + 0.3 * sin(dot(p, vec2(0.4, 0.31)) + 2.4 * t + 2.1) + 0.16 * sin(dot(p, vec2(-0.55, 0.62)) + 3.1 * t + 4.0));
}`;
export const Water: React.FC<{ t: number; cam: V3; look: SeaLook; y?: number; name?: string }> = ({ t, cam, look, y = 0, name = 'seaWater' }) => {
  const M = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.2, metalness: 0.0 });
    m.name = name;
    const U = { uT: { value: 0 }, uAmp: { value: 1 }, uC: { value: new THREE.Vector2() },
      uDeep: { value: new THREE.Color() }, uSky: { value: new THREE.Color() }, uFar: { value: new THREE.Color() }, uGlint: { value: new THREE.Color() }, uGDir: { value: new THREE.Vector3() }, uFoam: { value: 1 } };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', SEA_VS)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec2 wp = position.xz + uC; float fade = 1.0 - smoothstep(140.0, 240.0, length(position.xz));
          float hh = hgt(wp, uT); transformed.y += hh * fade; vFar = smoothstep(60.0, 380.0, length(position.xz)); vCrest = (hh / max(uAmp, 0.001)) * fade; vW = wp;`)
        .replace('#include <beginnormal_vertex>', `vec2 wq = position.xz + uC; float e = 0.6;
          float hx = hgt(wq + vec2(e, 0.0), uT) - hgt(wq - vec2(e, 0.0), uT), hz = hgt(wq + vec2(0.0, e), uT) - hgt(wq - vec2(0.0, e), uT);
          vec3 objectNormal = normalize(vec3(-hx / (2.0 * e), 1.0, -hz / (2.0 * e)));`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uDeep, uSky, uFar, uGlint, uGDir; uniform float uFoam, uT; varying float vFar; varying float vCrest; varying vec2 vW;
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          diffuseColor.rgb = uDeep;`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          {
            float dist = length(vViewPosition), fadeR = 1.0 - smoothstep(30.0, 140.0, dist);
            vec2 p1 = mat2(0.8, -0.6, 0.6, 0.8) * vW * 0.55 + vec2(uT * 0.35, uT * 0.2), p2 = mat2(0.34, 0.94, -0.94, 0.34) * vW * 1.45 - vec2(uT * 0.5, -uT * 0.3), p3 = mat2(-0.5, 0.87, -0.87, -0.5) * vW * 3.7 + vec2(uT * 0.9, 0.0);
            float e = 0.07;
            float hx = (vn(p1 + vec2(e, 0.0)) - vn(p1 - vec2(e, 0.0))) * 0.55 + (vn(p2 + vec2(e, 0.0)) - vn(p2 - vec2(e, 0.0))) * 0.3 * fadeR + (vn(p3 + vec2(e, 0.0)) - vn(p3 - vec2(e, 0.0))) * 0.15 * fadeR;
            float hz = (vn(p1 + vec2(0.0, e)) - vn(p1 - vec2(0.0, e))) * 0.55 + (vn(p2 + vec2(0.0, e)) - vn(p2 - vec2(0.0, e))) * 0.3 * fadeR + (vn(p3 + vec2(0.0, e)) - vn(p3 - vec2(0.0, e))) * 0.15 * fadeR;
            vec3 pert = (viewMatrix * vec4(-hx * 2.4, 0.0, -hz * 2.4, 0.0)).xyz;
            normal = normalize(normal + pert * (0.35 + 0.65 * (1.0 - smoothstep(60.0, 300.0, dist))));
          }`)
        .replace('#include <opaque_fragment>', `
          vec3 V = normalize(vViewPosition); vec3 Nw = normal;
          float fr = pow(1.0 - clamp(dot(V, Nw), 0.0, 1.0), 4.0);
          outgoingLight = mix(outgoingLight, uSky, clamp(0.06 + fr * 0.8, 0.0, 0.75));
          vec3 Ld = normalize((viewMatrix * vec4(uGDir, 0.0)).xyz); vec3 Rr = reflect(-V, Nw);
          float dl = max(dot(Rr, Ld), 0.0); float spk = step(0.7, vn(vW * 2.2 + vec2(uT * 1.7, -uT * 1.1)));
          float gl = pow(dl, 26.0) * 0.45 + pow(dl, 180.0) * 5.0 * (0.25 + 0.75 * spk);
          outgoingLight += uGlint * gl;
          float n1 = vn(vW * vec2(0.35, 0.9) + vec2(uT * 0.6, 0.0)), n2 = vn(vW * 1.7 + vec2(0.0, uT * 0.9));
          float lace = smoothstep(0.38, 0.62, vn(vW * vec2(4.2, 6.5) + vec2(uT * 0.5, 0.0))) * smoothstep(0.25, 0.55, vn(vW * 11.0 - vec2(0.0, uT * 0.7)));
          float cap = smoothstep(1.25, 1.7, vCrest + n1 * 0.7 - 0.2) * uFoam * smoothstep(0.4, 0.8, n2) * (0.25 + 0.75 * lace);
          float streak = smoothstep(0.72, 0.92, vn(vW * vec2(0.08, 1.4) + 3.0)) * 0.22 * uFoam * smoothstep(0.3, 0.7, n1);
          outgoingLight = mix(outgoingLight, vec3(0.86, 0.9, 0.98) * (0.45 + 0.55 * dot(uSky, vec3(0.33))), clamp(cap + streak * (0.3 + vCrest * 0.4), 0.0, 0.9));
          outgoingLight = mix(outgoingLight, uFar, vFar * 0.7);
          #include <opaque_fragment>`);
    };
    return { m, U };
  }, [name]);
  const cx = Math.round(cam[0] / 6) * 6, cz = Math.round(cam[2] / 6) * 6;
  M.U.uT.value = t; M.U.uAmp.value = look.amp; M.U.uC.value.set(cx, cz);
  M.U.uDeep.value.set(look.deep); M.U.uSky.value.set(look.sky); M.U.uFar.value.set(look.far); M.U.uGlint.value.set(look.glint); M.U.uGDir.value.set(...look.glintDir).normalize(); M.U.uFoam.value = look.foam;
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(520, 520, 300, 300); g.rotateX(-Math.PI / 2); return g; }, []);
  return (
    <group>
      <mesh geometry={geo} material={M.m} position={[cx, y, cz]} receiveShadow />
      <mesh material={M.m} position={[cx, y - 0.3, cz]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[255, 6000, 64, 1]} /></mesh>
    </group>
  );
};
const SKY_FS = `uniform vec3 uZen, uHor, uLow, uCloud, uCloudLit, uGlow; uniform vec3 uLd; uniform float uCover, uStars, uT; varying vec3 vD;
float hs(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), b = fract(sin(dot(i + vec2(1, 0), vec2(127.1, 311.7))) * 43758.5453), c = fract(sin(dot(i + vec2(0, 1), vec2(127.1, 311.7))) * 43758.5453), d = fract(sin(dot(i + vec2(1, 1), vec2(127.1, 311.7))) * 43758.5453); return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vD); float el = d.y;
  vec3 col = mix(uHor, uZen, smoothstep(0.0, 0.55, el));
  col = mix(uLow, col, smoothstep(-0.2, 0.03, el));
  float ld = max(dot(d, normalize(uLd)), 0.0);
  col += uGlow * (pow(ld, 8.0) * 0.6 + pow(ld, 64.0) * 1.2) * smoothstep(-0.1, 0.05, el);
  vec3 q = floor(d * 380.0); float st = hs(q); float sv = step(0.9975 - 0.002 * uStars, st) * uStars * smoothstep(0.02, 0.2, el);
  col += vec3(0.9, 0.92, 1.0) * sv * (0.6 + 0.8 * hs(q + 1.0));
  vec2 cp = d.xz / max(el + 0.18, 0.05) * 1.3 + vec2(uT * 0.02, 0.0);
  float cl = fbm(cp * 0.9); float cov = smoothstep(1.0 - uCover, 1.0 - uCover + 0.32, cl) * smoothstep(-0.05, 0.12, el);
  float lit = clamp(fbm(cp * 0.9 + normalize(uLd).xz * 0.12) - cl + 0.5, 0.0, 1.0);
  vec3 cc = mix(uCloud, uCloudLit, pow(lit, 1.6) * (0.4 + 0.6 * pow(ld, 2.0)));
  col = mix(col, cc, cov * 0.92);
  gl_FragColor = vec4(col, 1.0);
}`;
const SKY_VS = `varying vec3 vD; void main(){ vD = position; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w * 0.99999; }`;
export type SkyLook = { zen: string; hor: string; low: string; cloud: string; cloudLit: string; glow: string; ld: V3; cover: number; stars: number };
// sky colours are LINEAR values (the sky is not tone-mapped): dawn, moon, grave and sicily were converted from their sRGB targets
export const SKY_LOOK: Record<string, SkyLook> = {
  dawn: { zen: '#111252', hor: '#CE5032', low: '#7A3728', cloud: '#321A32', cloudLit: '#FF9350', glow: '#903215', ld: [0.42, 0.1, -0.9], cover: 0.4, stars: 0.06 },
  moon: { zen: '#01020D', hor: '#060C32', low: '#030417', cloud: '#05071B', cloudLit: '#414EA1', glow: '#0A0E30', ld: [0.66, 0.2, -0.72], cover: 0.3, stars: 1.0 },
  fishdawn: { zen: '#5258A8', hor: '#F8C098', low: '#D0A090', cloud: '#9A7A9A', cloudLit: '#FFE0B8', glow: '#FFC890', ld: [0.95, 0.16, -0.25], cover: 0.36, stars: 0.0 },
  predawn: { zen: '#22286A', hor: '#E8A0A0', low: '#6A5A88', cloud: '#4A4478', cloudLit: '#F0B0A8', glow: '#F0A098', ld: [0.0, 0.03, 1.0], cover: 0.3, stars: 0.4 },
  greece: { zen: '#3A68C8', hor: '#C8DCF0', low: '#B8C0C0', cloud: '#D8D8E8', cloudLit: '#FFFFFF', glow: '#FFF0D0', ld: [-0.2, 0.7, 0.68], cover: 0.22, stars: 0 },
  sicily: { zen: '#111A6F', hor: '#CE6447', low: '#934737', cloud: '#64415A', cloudLit: '#FFBE7A', glow: '#903819', ld: [-0.16, 0.11, -0.98], cover: 0.34, stars: 0 },
  grave: { zen: '#1A2993', hor: '#D27A50', low: '#93645A', cloud: '#644764', cloudLit: '#FFCEA1', glow: '#904622', ld: [0.1, 0.18, -0.98], cover: 0.3, stars: 0 },
  rain: { zen: '#0A0E28', hor: '#1E2850', low: '#141A38', cloud: '#1A2040', cloudLit: '#3A4470', glow: '#2A3460', ld: [0, 0.5, -1], cover: 0.9, stars: 0 },
};
export const Sky: React.FC<{ t: number; cam: V3; look: SkyLook }> = ({ t, cam, look }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uCloud: { value: new THREE.Color() }, uCloudLit: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uLd: { value: new THREE.Vector3() }, uCover: { value: 0.5 }, uStars: { value: 0 }, uT: { value: 0 } } }), []);
  const u = mat.uniforms;
  const raw = (k: string, hex: string) => (u[k].value as THREE.Color).setHex(parseInt(hex.slice(1), 16), THREE.LinearSRGBColorSpace);
  raw('uZen', look.zen); raw('uHor', look.hor); raw('uLow', look.low); raw('uCloud', look.cloud); raw('uCloudLit', look.cloudLit); raw('uGlow', look.glow);
  (u.uLd.value as THREE.Vector3).set(...look.ld); u.uCover.value = look.cover; u.uStars.value = look.stars; u.uT.value = t;
  return <mesh material={mat} position={cam} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[900, 48, 24]} /></mesh>;
};
export const Orb: React.FC<{ cam: V3; dir: V3; col: string; r: number; glow: number }> = ({ cam, dir, col, r, glow }) => {
  const d = new THREE.Vector3(...dir).normalize().multiplyScalar(800);
  const p: V3 = [cam[0] + d.x, cam[1] + d.y, cam[2] + d.z];
  return (
    <group position={p}>
      <mesh onUpdate={(m) => m.lookAt(...cam)} renderOrder={-9}><circleGeometry args={[r, 48]} /><meshBasicMaterial color={col} fog={false} toneMapped={false} depthWrite={false} /></mesh>
      <sprite scale={[r * glow, r * glow, 1]} renderOrder={-8}><spriteMaterial map={glowTex()} color={col} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} /></sprite>
    </group>
  );
};
// rain past the lens: streaks in a box that travels with the camera (London, S7)
export const Rain: React.FC<{ t: number; cam: V3; n?: number; o?: number; col?: string }> = ({ t, cam, n = 900, o = 0.32, col = '#C8D0F0' }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(0.006, 0.28), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, depthWrite: false, fog: false }), [col, o]);
  const ref = useMemo(() => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; return m; }, [geo, mat, n]);
  const ob = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const fx = rnd(i * 3.1) * 12 - 6, fz = rnd(i * 7.3) * 12 - 6, speed = 9 + rnd(i) * 3;
    const y = 8 - ((t * speed + rnd(i * 1.7) * 10) % 10);
    ob.position.set(cam[0] + fx, cam[1] - 3 + y, cam[2] + fz); ob.rotation.set(0, Math.atan2(-fx, -fz), 0.12); ob.updateMatrix(); ref.setMatrixAt(i, ob.matrix);
  }
  ref.instanceMatrix.needsUpdate = true;
  return <primitive object={ref} renderOrder={5} />;
};
// a burst of droplets thrown up and falling back
export const Spray: React.FC<{ p: V3; t: number; at: number; n: number; up: number; spread: number; dir?: V3; col?: string }> = ({ p, t, at, n, up, spread, dir = [0, 0, 0], col = '#EEF2FF' }) => {
  const mat = useMemo(() => new THREE.SpriteMaterial({ map: glowTex(), color: col, transparent: true, depthWrite: false, opacity: 0.85 }), [col]);
  const dt = t - at; if (dt < 0 || dt > 2.4) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i * 1.3) * Math.PI * 2, s = spread * (0.3 + rnd(i * 2.9) * 0.7), vu = up * (0.5 + rnd(i * 4.1) * 0.6);
        const x = p[0] + (Math.cos(a) * s + dir[0]) * dt, z = p[2] + (Math.sin(a) * s + dir[2]) * dt, y = p[1] + vu * dt - 4.9 * dt * dt;
        if (y < p[1] - 0.3) return null;
        const sz = (0.05 + rnd(i * 5.7) * 0.14) * (1 + dt * 0.6);
        return <sprite key={i} position={[x, y, z]} scale={[sz, sz, 1]} material={mat} />;
      })}
    </group>
  );
};
// a far coast: low dunes and pines, a hazy band on the horizon (the Spanish coast off Huelva)
export const Coast: React.FC<{ c: V3; yaw: number; w: number; col: string; d: number; h?: number; seed?: number }> = ({ c, yaw, w, col, d, h = 6, seed = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(); const P: number[] = []; const N = 120;
    for (let i = 0; i < N; i++) {
      const x0 = -w / 2 + (w * i) / N, x1 = -w / 2 + (w * (i + 1)) / N;
      const hy = (x: number) => h * (0.35 + 0.25 * Math.sin(x * 0.011 + seed) + 0.2 * Math.sin(x * 0.037 + seed * 2) + 0.15 * (rnd(Math.floor(x / 9) + seed * 100) > 0.6 ? 1 : 0.3));
      P.push(x0, 0, 0, x1, 0, 0, x1, hy(x1), 0, x0, 0, 0, x1, hy(x1), 0, x0, hy(x0), 0);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return g;
  }, [w, h, seed]);
  const yaw2 = yaw;
  return (
    <group position={[c[0] + Math.sin(yaw2) * d, c[1] - 0.4, c[2] + Math.cos(yaw2) * d]} rotation={[0, yaw2 + Math.PI, 0]}>
      <mesh geometry={geo} renderOrder={-4}><meshBasicMaterial color={col} fog={false} side={THREE.DoubleSide} transparent opacity={0.92} depthWrite={false} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- the lofter: hull surfaces from sections along the length
// half-width b(u), keel depth d(u) and sheer height top(u) for u in [-1, 1] (stern to bow); deck width dw(u) (0 for an open boat)
type HullSpec = { L: number; b: (u: number) => number; d: (u: number) => number; top: (u: number) => number; dw: (u: number) => number; flare?: number };
const sectionPts = (h: HullSpec, u: number) => {
  const b = Math.max(0.01, h.b(u)), d = h.d(u), top = h.top(u), dw = Math.min(h.dw(u), b * 0.98), fl = h.flare ?? 0.12;
  const pts: [number, number][] = [];
  // right upper side, from the deck edge (or gunwale) down to the waterline bulge
  for (let i = 0; i <= 5; i++) { const s = i / 5; const z = dw + (b - dw) * Math.sin(s * Math.PI / 2) + fl * b * Math.sin(s * Math.PI) * 0.15; pts.push([z, top + (0 - top) * s]); }
  // the bottom: a half ellipse from the right waterline under the keel to the left
  for (let i = 1; i <= 14; i++) { const a = (i / 14) * Math.PI; pts.push([b * Math.cos(a), -d * Math.sin(a)]); }
  for (let i = 1; i <= 5; i++) { const s = 1 - i / 5; const z = dw + (b - dw) * Math.sin(s * Math.PI / 2) + fl * b * Math.sin(s * Math.PI) * 0.15; pts.push([-z, top + (0 - top) * s]); }
  return pts;
};
const loft = (h: HullSpec, N = 90) => {
  const P: number[] = [], UV: number[] = [], I: number[] = [];
  let M = 0;
  for (let i = 0; i <= N; i++) {
    const u = -1 + (2 * i) / N, pts = sectionPts(h, u); M = pts.length;
    let acc = 0; const len: number[] = [0]; for (let k = 1; k < pts.length; k++) { acc += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); len.push(acc); }
    pts.forEach(([z, y], k) => { P.push((u * h.L) / 2, y, z); UV.push((u + 1) / 2, k / (pts.length - 1)); void len; });
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < M - 1; k++) { const a = i * M + k, b = a + 1, c = a + M, d = c + 1; I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  return g;
};
// the deck strip between the two deck edges
const deckStrip = (h: HullSpec, N = 90) => {
  const P: number[] = [], UV: number[] = [], I: number[] = [];
  for (let i = 0; i <= N; i++) { const u = -1 + (2 * i) / N, b = Math.max(0.01, h.b(u)), dw = Math.min(h.dw(u), b * 0.98), y = h.top(u); P.push((u * h.L) / 2, y, -dw, (u * h.L) / 2, y, dw); UV.push((u + 1) / 2, 0, (u + 1) / 2, 1); }
  for (let i = 0; i < N; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  return g;
};
const sstep = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const line = (a: V3, b: V3, r: number, m: THREE.Material, k: string | number) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().add(B).multiplyScalar(0.5), len = A.distanceTo(B);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh key={k} position={mid} quaternion={q} material={m} castShadow><cylinderGeometry args={[r, r, len, 6]} /></mesh>;
};

// ---------------------------------------------------------------- HMS Seraph
const SUB: HullSpec = {
  L: 66,
  b: (u) => (u > 0 ? 3.6 * Math.pow(Math.max(0, 1 - Math.pow(u, 2.4)), 0.62) : 3.6 * Math.pow(Math.max(0, 1 - Math.pow(-u, 1.9)), 0.75)),
  d: (u) => 3.4 * Math.pow(Math.max(0.02, 1 - Math.pow(Math.abs(u), 3)), 0.5),
  top: (u) => CASING_Y + 0.55 * sstep(0.78, 1.0, u) - 0.25 * sstep(-0.8, -1.0, u),
  dw: (u) => 1.3 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 6)), 0.5),
  flare: 0.05,
};
const subSideTex = () => ct('subSide', 4096, 256, (g, r) => {
  g.fillStyle = '#3A3E46'; g.fillRect(0, 0, 4096, 256);
  // plating seams and weather streaks
  for (let x = 0; x < 4096; x += 62) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, 0, 2, 256); }
  for (let y = 0; y < 256; y += 40) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, y, 4096, 2); }
  for (let i = 0; i < 900; i++) { g.globalAlpha = 0.05 + r() * 0.1; g.fillStyle = r() < 0.5 ? '#1E2026' : '#5A5E66'; g.fillRect(r() * 4096, r() * 256, 2 + r() * 30, 1 + r() * 4); }
  g.globalAlpha = 1;
  // the casing's limber holes: a row of dark slots along the upper band (v 0..0.2 is the right deck edge down to the waterline)
  for (const v0 of [0.035, 0.965]) for (let x = 20; x < 4096; x += 50) {
    const u = x / 4096; if (u < 0.08 || u > 0.93) continue;
    const y = v0 * 256; g.fillStyle = '#0A0A0E'; g.beginPath(); g.roundRect(x, y - 3, 30, 7, 3); g.fill();
    g.fillStyle = 'rgba(120,70,40,0.25)'; g.fillRect(x + 4, y + 4, 22, 12 + r() * 16);
  }
}, { repeat: [1, 1] });
const subDeckTex = () => ct('subDeck', 4096, 128, (g, r) => {
  g.fillStyle = '#34383E'; g.fillRect(0, 0, 4096, 128);
  // the casing deck: steel plates with drain holes, a walkway down the middle
  for (let x = 0; x < 4096; x += 31) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, 0, 2, 128); }
  for (let x = 8; x < 4096; x += 16) for (const y of [14, 114]) { g.fillStyle = '#121418'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, 50, 4096, 28);
  for (let i = 0; i < 600; i++) { g.globalAlpha = 0.08; g.fillStyle = r() < 0.5 ? '#16181C' : '#60646A'; g.fillRect(r() * 4096, r() * 128, 3 + r() * 20, 2); }
  g.globalAlpha = 1;
});
// the conning tower in plan: a rounded front, tapering aft
const towerShape = (len: number, w: number, inset = 0) => {
  const s = new THREE.Shape(); const N = 28; const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + (i / N) * Math.PI; pts.push([len / 2 - w / 2 + Math.cos(a) * (w / 2 - inset), Math.sin(a) * (w / 2 - inset)]); }
  pts.push([-len / 2 + inset, w * 0.18 - inset * 0.5]); pts.push([-len / 2 + inset, -w * 0.18 + inset * 0.5]);
  s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath();
  return s;
};
const Submarine: React.FC<{ t: number }> = ({ t }) => {
  const G = useMemo(() => {
    const hull = loft(SUB, 120), deck = deckStrip(SUB, 120);
    const tw = towerShape(6.2, 2.3);
    const lower = new THREE.ExtrudeGeometry(tw, { depth: 2.5, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 24 }); lower.rotateX(-Math.PI / 2);
    const ring = towerShape(6.2, 2.3); ring.holes.push(new THREE.Path(towerShape(6.2, 2.3, 0.1).getPoints(40)));
    const upper = new THREE.ExtrudeGeometry(ring, { depth: 1.05, bevelEnabled: false, curveSegments: 24 }); upper.rotateX(-Math.PI / 2);
    const floor = new THREE.ShapeGeometry(towerShape(6.2, 2.3, 0.1)); floor.rotateX(-Math.PI / 2);
    return { hull, deck, lower, upper, floor };
  }, []);
  const side = tm('subSideM', subSideTex(), { rough: 0.55, metal: 0.35, bump: 0.6, color: '#C8CCD4' });
  const deckM = tm('subDeckM', subDeckTex(), { rough: 0.6, metal: 0.3, bump: 0.8, color: '#C8CCD4', side: THREE.DoubleSide });
  const grey = tm('subGrey', null, { color: '#3E424A', rough: 0.5, metal: 0.4 });
  const dark = tm('subDark', null, { color: '#1C1E22', rough: 0.55, metal: 0.4 });
  const steel = tm('subSteel', null, { color: '#7A7E86', rough: 0.3, metal: 0.85 });
  const wire = tm('subWire', null, { color: '#2A2C30', rough: 0.5, metal: 0.6 });
  const TX = -4.5, TB = CASING_Y; // the tower: centre, base
  const top = TB + 2.5 + 1.05;
  // the jumping wire: stem head to the tower's front top, tower's aft top to the stern
  const stem: V3 = [33.2, SUB.top(1) + 0.9, 0], twF: V3 = [TX + 3.1, top + 0.15, 0], twA: V3 = [TX - 3.1, top - 0.2, 0], stern: V3 = [-32.6, SUB.top(-1) + 0.9, 0];
  // stanchions and guard wires round the gun platform and forward casing
  const stan: V3[] = []; for (let x = 1.6; x < 9; x += 1.1) { stan.push([x, CASING_Y, 1.15]); stan.push([x, CASING_Y, -1.15]); }
  return (
    <group position={SUBP} rotation={[0, SUB_YAW, 0]}>
      <mesh geometry={G.hull} material={side} castShadow receiveShadow />
      <mesh geometry={G.deck} material={deckM} receiveShadow />
      {/* the conning tower: solid below, the open bridge's bulwark above, a grating floor */}
      <mesh geometry={G.lower} material={grey} position={[TX, TB, 0]} castShadow receiveShadow />
      <mesh geometry={G.upper} material={grey} position={[TX, TB + 2.5, 0]} castShadow receiveShadow />
      <mesh geometry={G.floor} material={dark} position={[TX, TB + 2.55, 0]} />
      {/* the bridge windscreen lip and the hatch */}
      <mesh position={[TX + 2.6, top + 0.12, 0]} rotation={[0, 0, -0.5]} material={grey} castShadow><boxGeometry args={[0.6, 0.06, 2.0]} /></mesh>
      <mesh position={[TX + 0.6, TB + 2.62, 0]} rotation={[-Math.PI / 2, 0, 0]} material={dark}><cylinderGeometry args={[0.42, 0.42, 0.1, 18]} /></mesh>
      {/* the periscope standards, the after one taller, and the wireless mast */}
      {[[TX - 0.8, 7.9, 0.17], [TX - 1.8, 7.2, 0.15]].map(([x, h, r], i) => (
        <group key={i}>
          <mesh position={[x, (TB + 2.55 + TB + h) / 2, 0]} material={grey} castShadow><cylinderGeometry args={[r * 0.7, r, h - 2.55, 14]} /></mesh>
          <mesh position={[x, TB + h + 0.25, 0]} material={dark} castShadow><cylinderGeometry args={[r * 0.45, r * 0.6, 0.5, 12]} /></mesh>
          <mesh position={[x + 0.07, TB + h + 0.35, 0]} rotation={[0, 0, Math.PI / 2]} material={steel}><cylinderGeometry args={[0.05, 0.05, 0.08, 10]} /></mesh>
        </group>
      ))}
      <mesh position={[TX - 2.6, top + 1.3, 0]} material={wire} castShadow><cylinderGeometry args={[0.04, 0.06, 2.6, 8]} /></mesh>
      <mesh position={[TX - 2.6, top + 2.55, 0]} rotation={[Math.PI / 2, 0, 0]} material={wire}><cylinderGeometry args={[0.02, 0.02, 1.1, 6]} /></mesh>
      {/* the 3-inch gun on its bandstand at the tower's forward face, trained fore and aft */}
      <mesh position={[TX + 3.7, TB + 0.35, 0]} material={grey} castShadow receiveShadow><cylinderGeometry args={[1.05, 1.1, 0.7, 24]} /></mesh>
      <mesh position={[TX + 3.7, TB + 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]} material={dark}><ringGeometry args={[0.9, 1.05, 24]} /></mesh>
      <mesh position={[TX + 3.7, TB + 1.1, 0]} material={grey} castShadow><cylinderGeometry args={[0.18, 0.28, 0.8, 14]} /></mesh>
      <mesh position={[TX + 3.8, TB + 1.55, 0]} material={grey} castShadow><boxGeometry args={[0.9, 0.36, 0.42]} /></mesh>
      <mesh position={[TX + 3.45, TB + 1.55, 0]} material={dark} castShadow><boxGeometry args={[0.34, 0.3, 0.3]} /></mesh>
      <mesh position={[TX + 5.0, TB + 1.62, 0]} rotation={[0, 0, Math.PI / 2 - 0.04]} material={grey} castShadow><cylinderGeometry args={[0.055, 0.08, 2.4, 14]} /></mesh>
      <mesh position={[TX + 6.2, TB + 1.67, 0]} rotation={[0, 0, Math.PI / 2 - 0.04]} material={dark}><cylinderGeometry args={[0.065, 0.065, 0.08, 14]} /></mesh>
      {[0.3, -0.3].map((z, i) => <mesh key={i} position={[TX + 3.7, TB + 1.25, z]} rotation={[Math.PI / 2, 0, 0]} material={steel}><torusGeometry args={[0.13, 0.016, 6, 16]} /></mesh>)}
      {/* the casing's guard wires, the jumping wire, bollards and the fore hatch */}
      {stan.map((p, i) => <mesh key={'s' + i} position={[p[0], p[1] + 0.45, p[2]]} material={wire}><cylinderGeometry args={[0.018, 0.018, 0.9, 6]} /></mesh>)}
      {[1.15, -1.15].map((z) => [0.5, 0.88].map((h) => line([1.6, CASING_Y + h, z], [8.2, CASING_Y + h, z], 0.008, wire, 'g' + z + h)))}
      {line(stem, twF, 0.02, wire, 'jw1')}{line(twA, stern, 0.02, wire, 'jw2')}
      {[[12, 0.7], [-14, 0.7], [20, -0.7], [-22, -0.7]].map(([x, z], i) => <mesh key={'b' + i} position={[x, CASING_Y + 0.12, z]} material={dark} castShadow><cylinderGeometry args={[0.1, 0.12, 0.24, 12]} /></mesh>)}
      <mesh position={[14.5, CASING_Y + 0.08, 0]} material={dark}><cylinderGeometry args={[0.45, 0.48, 0.16, 18]} /></mesh>
      {/* the bow hydroplanes, folded up against the casing */}
      {[1, -1].map((s) => <mesh key={'hp' + s} position={[26.5, CASING_Y - 0.2, s * 1.35]} rotation={[s * 0.3, 0, 0]} material={grey} castShadow><boxGeometry args={[2.2, 0.9, 0.08]} /></mesh>)}
      <SubFoam t={t} />
    </group>
  );
};
// foam lapping round the hull at the waterline; the ring follows the swell
const SubFoam: React.FC<{ t: number }> = ({ t }) => {
  const N = 140;
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 2 * 3 * 2), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(N * 2 * 2 * 2), 2));
    const I: number[] = []; for (let s = 0; s < 2; s++) for (let i = 0; i < N - 1; i++) { const a = s * N * 2 + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(I); return g; }, []);
  const tex = useMemo(() => ct('subFoam', 512, 64, (g, r) => { g.clearRect(0, 0, 512, 64); for (let i = 0; i < 500; i++) { g.globalAlpha = 0.2 + r() * 0.5; g.fillStyle = '#FFFFFF'; const x = r() * 512, y = r() * r() * 64; g.beginPath(); g.ellipse(x, y, 2 + r() * 9, 1 + r() * 3, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }, { repeat: [1, 1] }), []);
  tex.wrapS = THREE.RepeatWrapping; tex.offset.x = (t * 0.03) % 1;
  const pos = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute;
  const c = Math.cos(SUB_YAW), sn = Math.sin(SUB_YAW);
  for (let s = 0; s < 2; s++) for (let i = 0; i < N; i++) {
    const u = -0.985 + (1.97 * i) / (N - 1), x = (u * SUB.L) / 2, b = SUB.b(u) * (s ? -1 : 1);
    const wx = SUBP[0] + c * x + sn * b, wz = SUBP[2] - sn * x + c * b, y = swell(wx, wz, t, SEA_LOOK.moon.amp) + 0.03;
    const k = s * N * 2 + i * 2; const out = 0.7 * (s ? -1 : 1);
    pos.setXYZ(k, x, y, b - 0.05 * (s ? -1 : 1)); pos.setXYZ(k + 1, x, y - 0.02, b + out); uv.setXY(k, i / 12, 0); uv.setXY(k + 1, i / 12, 1);
  }
  pos.needsUpdate = true; uv.needsUpdate = true;
  return <mesh geometry={geo} renderOrder={3}><meshBasicMaterial map={tex} transparent opacity={0.55} depthWrite={false} side={THREE.DoubleSide} color="#C8D4FF" /></mesh>;
};

// ---------------------------------------------------------------- the fishing boat
const BOATH: HullSpec = {
  L: 6.2,
  b: (u) => (u > 0 ? 1.12 * Math.pow(Math.max(0, 1 - Math.pow(u, 2.0)), 0.55) : 1.12 * Math.pow(Math.max(0, 1 - Math.pow(-u, 2.6)), 0.5) + 0.02),
  d: (u) => 0.42 * Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(u), 4)), 0.6),
  top: (u) => 0.72 + 0.34 * u * u * (u > 0 ? 1.2 : 0.8),
  dw: () => 0, flare: 0.35,
};
const boatOutTex = () => ct('boatOut', 1024, 256, (g, r) => {
  g.fillStyle = '#F2EEE4'; g.fillRect(0, 0, 1024, 256);
  // clinker-look plank lines, the blue sheer strake under the gunwale, the red bottom (below the water anyway)
  for (let y = 18; y < 256; y += 22) { g.fillStyle = 'rgba(60,50,40,0.18)'; g.fillRect(0, y, 1024, 2); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(0, y + 2, 1024, 1); }
  g.fillStyle = '#2A62B8'; g.fillRect(0, 0, 1024, 26); g.fillStyle = '#E8C040'; g.fillRect(0, 26, 1024, 4);
  g.fillStyle = '#B83A2A'; g.fillRect(0, 150, 1024, 106);
  for (let i = 0; i < 600; i++) { g.globalAlpha = 0.06 + r() * 0.12; g.fillStyle = r() < 0.5 ? '#8A7A60' : '#FFFFFF'; g.fillRect(r() * 1024, r() * 150, 2 + r() * 26, 1 + r() * 2); }
  g.globalAlpha = 1;
  // the name on the bow (invented): left bow reads aft-to-fore, so draw it near the u = 1 end
  g.save(); g.fillStyle = '#1E2E58'; g.font = 'bold 15px serif'; g.fillText('VIRGEN DEL MAR', 820, 50); g.fillText('VIRGEN DEL MAR', 820, 230 - 10); g.restore();
}, { repeat: [1, 1] });
const boatInTex = () => ct('boatIn', 512, 256, (g, r) => {
  g.fillStyle = '#C8B89A'; g.fillRect(0, 0, 512, 256);
  for (let y = 10; y < 256; y += 18) { g.fillStyle = 'rgba(60,40,20,0.22)'; g.fillRect(0, y, 512, 2); }
  for (let x = 20; x < 512; x += 46) { g.fillStyle = '#8A6A48'; g.fillRect(x, 0, 8, 256); }
  for (let i = 0; i < 500; i++) { g.globalAlpha = 0.08; g.fillStyle = r() < 0.5 ? '#6A5038' : '#E8DCC0'; g.fillRect(r() * 512, r() * 256, 3 + r() * 20, 2); }
  g.globalAlpha = 1;
});
const FishingBoat: React.FC<{ t: number }> = ({ t }) => {
  const G = useMemo(() => ({ hull: loft(BOATH, 60) }), []);
  const out = tm('boatOutM', boatOutTex(), { rough: 0.55, bump: 0.4 });
  const inn = tm('boatInM', boatInTex(), { rough: 0.8, bump: 0.6, side: THREE.BackSide });
  const varn = tm('boatVarn', null, { color: '#8A5A30', rough: 0.35 });
  const wood = tm('boatWood', null, { color: '#A88058', rough: 0.7, bump: 0.4 });
  const netM = tm('boatNet', null, { color: '#B85A3A', rough: 0.95 });
  const rope = tm('boatRope', null, { color: '#C8AA78', rough: 0.9 });
  const iron = tm('boatIron', null, { color: '#2A2624', rough: 0.5, metal: 0.6 });
  // the gunwale rail along the sheer, both sides
  const rail = (s: 1 | -1) => { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 40; i++) { const u = -0.97 + (1.94 * i) / 40; pts.push(new THREE.Vector3((u * BOATH.L) / 2, BOATH.top(u) + 0.02, s * BOATH.b(u))); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.035, 6, false); };
  const railG = useMemo(() => [rail(1), rail(-1)], []);
  const y = boatY(t);
  return (
    <group position={[BOAT[0], BOAT[1] + y, BOAT[2]]} rotation={[boatRoll(t), BOAT_YAW, boatPitch(t)]}>
      <mesh geometry={G.hull} material={out} castShadow receiveShadow />
      <mesh geometry={G.hull} material={inn} receiveShadow scale={[0.985, 0.97, 0.94]} />
      {railG.map((g, i) => <mesh key={i} geometry={g} material={varn} castShadow />)}
      {/* stem and sternpost, the floorboards, three thwarts */}
      <mesh position={[BOATH.L / 2 - 0.02, 0.55, 0]} rotation={[0, 0, -0.22]} material={varn} castShadow><boxGeometry args={[0.08, 1.2, 0.08]} /></mesh>
      <mesh position={[-BOATH.L / 2 + 0.05, 0.45, 0]} rotation={[0, 0, 0.1]} material={varn} castShadow><boxGeometry args={[0.08, 1.0, 0.08]} /></mesh>
      <mesh position={[0, 0.14, 0]} material={wood} receiveShadow><boxGeometry args={[4.4, 0.03, 1.1]} /></mesh>
      {[-1.6, 0.1, 1.5].map((x, i) => <mesh key={i} position={[x, 0.5, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[0.26, 0.05, BOATH.b((2 * x) / BOATH.L) * 1.9]} /></mesh>)}
      {/* the oars resting along the thwarts, a heap of net in the stern, a coil, a basket of the night's catch, a lantern pole */}
      {[0.12, -0.18].map((z, i) => <mesh key={'o' + i} position={[0.2, 0.56 + i * 0.03, z]} rotation={[0, 0.03 * (i ? -1 : 1), Math.PI / 2]} material={wood} castShadow><cylinderGeometry args={[0.025, 0.03, 3.4, 8]} /></mesh>)}
      {[0.2, -0.18].map((z, i) => <mesh key={'ob' + i} position={[1.85, 0.56 + i * 0.03, z]} rotation={[0, 0, Math.PI / 2]} material={wood} castShadow><boxGeometry args={[0.12, 0.6, 0.02]} /></mesh>)}
      {Array.from({ length: 9 }, (_, i) => <mesh key={'n' + i} position={[-2.15 + (rnd(i) - 0.5) * 0.5, 0.24 + rnd(i * 3) * 0.12, (rnd(i * 7) - 0.5) * 0.7]} scale={[0.5 + rnd(i * 2) * 0.3, 0.22, 0.4 + rnd(i * 5) * 0.2]} material={netM} castShadow><sphereGeometry args={[0.5, 10, 8]} /></mesh>)}
      {Array.from({ length: 7 }, (_, i) => <mesh key={'f' + i} position={[-2.0 + (rnd(i + 40) - 0.5) * 0.6, 0.36, (rnd(i + 50) - 0.5) * 0.6]} rotation={[0, rnd(i) * 3, 0]} material={tm('boatFloat', null, { color: '#E8D8A0', rough: 0.8 })} castShadow><cylinderGeometry args={[0.05, 0.05, 0.08, 10]} /></mesh>)}
      <mesh position={[1.1, 0.2, -0.55]} rotation={[-Math.PI / 2, 0, 0]} material={rope} castShadow><torusGeometry args={[0.16, 0.035, 6, 18]} /></mesh>
      <mesh position={[-0.9, 0.27, -0.4]} material={tm('boatBasket', null, { color: '#B8945A', rough: 0.9, bump: 1 })} castShadow><cylinderGeometry args={[0.22, 0.17, 0.26, 16, 1, true]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={'fi' + i} position={[-0.9 + (rnd(i + 9) - 0.5) * 0.25, 0.4, -0.4 + (rnd(i + 19) - 0.5) * 0.25]} rotation={[Math.PI / 2, 0, rnd(i) * 3]} scale={[1, 0.35, 0.2]} material={tm('boatSardine', null, { color: '#B8C8D8', rough: 0.25, metal: 0.6 })}><sphereGeometry args={[0.07, 8, 6]} /></mesh>)}
      <mesh position={[-2.75, 1.05, 0]} material={varn} castShadow><cylinderGeometry args={[0.03, 0.035, 1.5, 8]} /></mesh>
      <mesh position={[-2.75, 1.78, 0.06]} material={iron} castShadow><cylinderGeometry args={[0.07, 0.09, 0.2, 10]} /></mesh>
      <mesh position={[-2.75, 1.78, 0.06]} material={tm('boatLampGlass', null, { color: '#FFE8B0', rough: 0.2, emissive: '#FFC060', emi: 0.5 })}><cylinderGeometry args={[0.055, 0.055, 0.14, 10]} /></mesh>
      {/* the tholes for the oars, on the gunwale */}
      {[1, -1].map((s) => [0.65, 0.95].map((x) => <mesh key={'th' + s + x} position={[x, BOATH.top((2 * x) / BOATH.L) + 0.1, s * BOATH.b((2 * x) / BOATH.L)]} material={wood}><cylinderGeometry args={[0.018, 0.018, 0.2, 6]} /></mesh>))}
    </group>
  );
};

// ---------------------------------------------------------------- the briefcase (also on the office desk)
const leatherTex = (col: string) => ct('leather' + col, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { g.globalAlpha = 0.06 + r() * 0.08; g.fillStyle = r() < 0.5 ? '#000000' : '#FFFFFF'; g.beginPath(); g.arc(r() * 512, r() * 512, 0.6 + r() * 1.6, 0, 7); g.fill(); }
  g.globalAlpha = 0.3; g.strokeStyle = '#000'; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(14, 14, 484, 484); g.setLineDash([]);
  g.globalAlpha = 1;
});
export const Briefcase: React.FC<{ p: V3; r?: V3; s?: number; open?: number; wet?: boolean }> = ({ p, r = [0, 0, 0], s = 1, open = 0, wet = false }) => {
  const body = useMemo(() => new RoundedBoxGeometry(0.44, 0.32, 0.1, 3, 0.025), []);
  const flap = useMemo(() => new RoundedBoxGeometry(0.44, 0.16, 0.02, 2, 0.008), []);
  const L = tm('caseLeather' + wet, leatherTex('#3A2418'), { rough: wet ? 0.25 : 0.55, bump: 0.5, color: wet ? '#B8A8A0' : '#FFFFFF' });
  const brass = tm('caseBrass', null, { color: '#C8A050', rough: 0.25, metal: 0.95 });
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh geometry={body} material={L} castShadow receiveShadow />
      {/* the flap over the front, folded down; lifted when open */}
      <group position={[0, 0.16, 0.05]} rotation={[-open * 1.9, 0, 0]}>
        <mesh geometry={flap} material={L} position={[0, -0.08, 0.008]} castShadow />
      </group>
      {[-0.13, 0.13].map((x, i) => <mesh key={i} position={[x, 0.07 - open * 0.2, 0.062]} material={brass} castShadow><boxGeometry args={[0.04, 0.03, 0.012]} /></mesh>)}
      {/* the handle and its brass loops */}
      <mesh position={[0, 0.2, 0]} rotation={[0, 0, 0]} material={L} castShadow><torusGeometry args={[0.065, 0.012, 8, 18, Math.PI]} /></mesh>
      {[-0.065, 0.065].map((x, i) => <mesh key={'l' + i} position={[x, 0.165, 0]} material={brass}><boxGeometry args={[0.025, 0.012, 0.03]} /></mesh>)}
    </group>
  );
};
// a chain from a to b, sagging, link by link
export const Chain: React.FC<{ a: V3; b: V3; sag?: number; link?: number }> = ({ a, b, sag = 0.06, link = 0.03 }) => {
  const steel = tm('chainSteel', null, { color: '#8E929C', rough: 0.3, metal: 0.45 });
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const len = A.distanceTo(B); const n = Math.max(3, Math.round(len / (link * 1.6)));
  const pts: THREE.Vector3[] = []; for (let i = 0; i <= n; i++) { const u = i / n; const p = A.clone().lerp(B, u); p.y -= sag * 4 * u * (1 - u); pts.push(p); }
  return (
    <group>
      {pts.slice(0, -1).map((p, i) => { const q = pts[i + 1]; const m = p.clone().add(q).multiplyScalar(0.5); const dir = q.clone().sub(p).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir); const tw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), i % 2 ? Math.PI / 2 : 0);
        return <mesh key={i} position={m} quaternion={quat.multiply(tw)} material={steel} castShadow scale={[1.35, 1, 1]}><torusGeometry args={[link * 0.5, link * 0.13, 6, 12]} /></mesh>; })}
    </group>
  );
};
// the case afloat beside his right hand, chained to the cuff on his wrist
const FloatingCase: React.FC<{ a: Actor; cam: V3; t: number; amp: number }> = ({ a, cam, t, amp }) => {
  const h = handWorld(a, cam, 'R', 0.02);
  const yaw = Math.atan2(cam[0] - h[0], cam[2] - h[2]);
  // just beyond the hand (screen-left, a little behind him), floating with its top out of the water
  const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);
  const cx = h[0] - rx * 0.16 - fx * 0.16, cz = h[2] - rz * 0.16 - fz * 0.16;
  const wy = swell(cx, cz, t, amp);
  const p: V3 = [cx, wy + 0.02, cz];
  const handle: V3 = [cx + rx * 0.12 + fx * 0.06, wy + 0.07, cz + rz * 0.12 + fz * 0.06];
  return (
    <group>
      <Briefcase p={p} r={[-1.25 + 0.06 * Math.sin(t * 1.3), yaw + 0.5, 0.08 * Math.sin(t * 0.9)]} s={1} wet />
      <Chain a={[h[0], h[1] - 0.02, h[2]]} b={handle} sag={0.03} link={0.026} />
      <mesh position={[h[0], h[1] - 0.01, h[2]]} material={tm('cuffSteel', null, { color: '#9A9EA8', rough: 0.3, metal: 0.45 })}><torusGeometry args={[0.045, 0.01, 6, 16]} /></mesh>
    </group>
  );
};
// ripples where he lies in the water: rings round the body
const BodyRipples: React.FC<{ p: V3; yaw: number; t: number; amp: number }> = ({ p, yaw, t, amp }) => (
  <group position={[p[0], swell(p[0], p[2], t, amp) + 0.015, p[2]]} rotation={[0, yaw, 0]}>
    {[0, 0.33, 0.66].map((ph, i) => { const u = (t * 0.35 + ph) % 1; return (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} scale={[1.75 + u * 1.1, 0.55 + u * 0.6, 1]} renderOrder={3}>
        <ringGeometry args={[0.55, 0.6, 40]} /><meshBasicMaterial color="#F4F0FF" transparent opacity={0.3 * (1 - u)} depthWrite={false} />
      </mesh>); })}
  </group>
);

// ---------------------------------------------------------------- the lights per shot
export const seaFx = (t: number): Fx[] => {
  const n = shotNo(t);
  if (n === 14) return [
    // the moon behind the submarine, rimming the men on the casing and the major in the water
    { dir: SKY_LOOK.moon.ld, at: [21, 1, -11], box: 22, col: '#B8C4FF', i: 0.5, cardI: 1.7, rim: 2.6, shadow: true, cardCol: '#D8DEFF' },
    { pos: [6, 6, 4], col: '#5A6AC0', i: 40 },
  ];
  if (n === 16) return [
    { dir: SKY_LOOK.fishdawn.ld, at: [BOAT[0], 0.5, BOAT[2]], box: 6, col: '#FFC890', i: 2.6, cardI: 2.4, rim: 2.0, shadow: true, cardCol: '#FFE6C8' },
    { pos: [BOAT[0] - 6, 4, BOAT[2] + 8], col: '#9A90E0', i: 30 },
  ];
  return [
    { dir: SKY_LOOK.dawn.ld, at: [0, 0.3, 0], box: 4, col: '#FFC890', i: 2.4, cardI: 2.2, rim: 3, shadow: true, cardCol: '#FFE6C8' },
    { pos: [-6, 4, 6], col: '#9A90E0', i: 26 },
  ];
};

// ---------------------------------------------------------------- the set
export const Sea: React.FC<{ t: number; cam: V3; actors?: Actor[] }> = ({ t, cam, actors = [] }) => {
  const n = shotNo(t); const lk = palIdOf(t) === 'moon' ? 'moon' : palIdOf(t) === 'fishdawn' ? 'fishdawn' : 'dawn';
  const sea = SEA_LOOK[lk], sky = SKY_LOOK[lk];
  const major = actors.find((a) => a.id.startsWith('mj'));
  return (
    <group>
      <Sky t={t} cam={cam} look={sky} />
      {lk === 'moon' && <Orb cam={cam} dir={sky.ld} col="#F2F0E6" r={14} glow={9} />}
      {lk !== 'moon' && <Orb cam={cam} dir={sky.ld} col="#FFE2B0" r={18} glow={7} />}
      <Water t={t} cam={cam} look={sea} />
      {/* the Spanish coast, low and hazy on the horizon */}
      <Coast c={cam} yaw={lk === 'fishdawn' ? -0.35 : lk === 'moon' ? 2.7 : 0.9} w={900} col={lk === 'moon' ? '#141C44' : '#B89098'} d={700} h={7} seed={lk === 'moon' ? 3 : 1} />
      {n === 14 && <Submarine t={t} />}
      {n === 16 && <FishingBoat t={t} />}
      {n === 16 && <Gulls t={t} cam={cam} list={[[-66, 7, 30, 0], [-52, 9, 26, 1.7], [-58, 6, 22, 3.1]]} />}
      {major && <FloatingCase a={major} cam={cam} t={t} amp={sea.amp} />}
      {major && <BodyRipples p={cardPoint(major, cam, 128, 250)} yaw={Math.atan2(cam[0] - major.pos[0], cam[2] - major.pos[2])} t={t} amp={sea.amp} />}
    </group>
  );
};
export const _sea = [T];
