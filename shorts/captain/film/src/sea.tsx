// The sea, the tsunami in it, and the captain's boat.
// - Ocean: a swell patch under the camera (the same sum of sines as cues.swell, so the boat really rides it) plus up to three
//   solitary waves (cues.waveY): a dark steep face, green light through the crest, foam streaks drawn up the face, a white lip.
// - Boat: a small Japanese inshore passenger boat of the 1970s: a white hull with a blue sheer and a red bottom, an open
//   wheelhouse amidships with a roof on posts, two side benches for twelve, tyre fenders. The sunflower on its side is ours:
//   the real boat was called Himawari, "Sunflower".
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, AMP, PalId, palIdOf, wavesAt, seaY, BoatState, clamp, rnd, lerp } from './cues';
import { tm, gm } from './tex3';
import { ct, glowTex, puffTex } from './tex2';
import { Box, Cyl, Glow, woodM } from './icekit';
import { Sky, Orb, SkyLook } from './sky';
import type { Fx } from './fx';

export type SeaLook = { deep: string; sky: string; far: string; glint: string; dir: V3; foam: number; thru: string; sunI: number };
const L = (o: Partial<SeaLook>): SeaLook => ({ deep: '#143A44', sky: '#A8BCC8', far: '#8FA4B0', glint: '#FFF4E0', dir: [-0.5, 0.45, -0.6], foam: 0.5, thru: '#2E8C86', sunI: 1.9, ...o });
export const SEA_LOOK: Record<PalId, SeaLook> = {
  storm: L({ deep: '#0E3440', sky: '#8CA6B2', far: '#7E96A2', glint: '#F0F4F0', dir: [-0.55, 0.42, -0.5], foam: 1.0, thru: '#2A9088', sunI: 1.7 }),
  climb: L({ deep: '#0C3843', sky: '#94B0BC', far: '#86A0AC', glint: '#FFF6E4', dir: [-0.6, 0.5, -0.4], foam: 1.0, thru: '#30A49A', sunI: 2.0 }),
  day: L({ deep: '#1E5868', sky: '#C0D2DE', far: '#C0D0DA', dir: [-0.55, 0.6, -0.55], foam: 0.12, sunI: 2.3 }),
  home: L({}),
  night: L({ deep: '#0A1838', sky: '#33457E', far: '#1A2650', glint: '#A8B8F0', dir: [0.5, 0.3, -0.8], foam: 0.08, thru: '#1A4A6A', sunI: 0.75 }),
  wreckNight: L({ deep: '#0A1630', sky: '#33457E', far: '#182244', glint: '#A8B8F0', dir: [-0.5, 0.45, -0.7], foam: 0.05, thru: '#1A4A6A', sunI: 0.8 }),
  dawn: L({ deep: '#3A5470', sky: '#E0B8B4', far: '#D8B4B4', glint: '#FFD8B8', dir: [0.8, 0.25, -0.5], foam: 0.05, sunI: 1.7 }),
  chart: L({ deep: '#1C6A80', sky: '#A8D0DC', far: '#A8C8D6', dir: [-0.5, 0.75, 0.42], foam: 0.0, sunI: 2.5 }),
  clear: L({ deep: '#17607C', sky: '#B4D8F0', far: '#BCD8E8', dir: [-0.5, 0.62, 0.35], foam: 0.25, sunI: 2.6 }),
  gold: L({ deep: '#2E4A66', sky: '#F0B888', far: '#ECB48A', glint: '#FFD8A0', dir: [-0.35, 0.16, -0.92], foam: 0.04, sunI: 2.0 }),
};
export const SKY_LOOK: Record<PalId, SkyLook> = {
  storm: { zen: '#5E7888', hor: '#B4C2C6', low: '#7E96A2', cloud: '#6A7E8C', cloudLit: '#D8DEDC', glow: '#5A5648', ld: [-0.55, 0.42, -0.5], cover: 0.72, stars: 0 },
  climb: { zen: '#5C7C90', hor: '#C0D0D2', low: '#86A0AC', cloud: '#6E8898', cloudLit: '#ECEEE6', glow: '#6A6450', ld: [-0.6, 0.5, -0.4], cover: 0.66, stars: 0 },
  day: { zen: '#6A9CCC', hor: '#D8E4EA', low: '#C0D0DA', cloud: '#B4C2D0', cloudLit: '#FFFFFF', glow: '#4A443A', ld: [-0.55, 0.6, -0.55], cover: 0.5, stars: 0 },
  home: { zen: '#6A9CCC', hor: '#D8E4EA', low: '#C0D0DA', cloud: '#B4C2D0', cloudLit: '#FFFFFF', glow: '#4A443A', ld: [-0.55, 0.6, -0.55], cover: 0.5, stars: 0 },
  night: { zen: '#0A1130', hor: '#26356C', low: '#1A2650', cloud: '#18224A', cloudLit: '#5A6CB0', glow: '#1E2850', ld: [0.5, 0.3, -0.8], cover: 0.32, stars: 1 },
  wreckNight: { zen: '#0A1130', hor: '#24326A', low: '#182244', cloud: '#182046', cloudLit: '#5464A8', glow: '#1E2850', ld: [-0.5, 0.45, -0.7], cover: 0.34, stars: 1 },
  dawn: { zen: '#7C88B8', hor: '#F6C4B0', low: '#D8B4B4', cloud: '#A898B8', cloudLit: '#FFE0C8', glow: '#8A4A28', ld: [0.8, 0.25, -0.5], cover: 0.45, stars: 0 },
  chart: { zen: '#6AA8D8', hor: '#CFE4EE', low: '#A8C8D6', cloud: '#C4D2E0', cloudLit: '#FFFFFF', glow: '#403C30', ld: [-0.5, 0.75, 0.42], cover: 0.4, stars: 0 },
  clear: { zen: '#4A94DC', hor: '#D4E8F2', low: '#BCD8E8', cloud: '#C8D6E6', cloudLit: '#FFFFFF', glow: '#403C30', ld: [-0.5, 0.62, 0.35], cover: 0.38, stars: 0 },
  gold: { zen: '#6A7CB4', hor: '#FFC68C', low: '#ECB48A', cloud: '#A87C8C', cloudLit: '#FFD8A0', glow: '#A85A20', ld: [-0.35, 0.16, -0.92], cover: 0.46, stars: 0 },
};
export const Heaven: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => {
  const id = palIdOf(t), k = SKY_LOOK[id];
  return <><Sky t={t} cam={cam} look={k} />
    {(id === 'night' || id === 'wreckNight') && <Orb cam={cam} dir={k.ld} col="#F2F0E4" r={46} glow={8} />}
    {id === 'gold' && <Orb cam={cam} dir={k.ld} col="#FFE8B8" r={90} glow={8} />}</>;
};
export const sunFx = (t: number, at: V3, box: number): Fx => {
  const id = palIdOf(t), k = SEA_LOOK[id];
  const col = id === 'gold' ? '#FFC078' : id === 'dawn' ? '#FFC8A0' : id === 'night' || id === 'wreckNight' ? '#8EA4F0' : '#FFF2DC';
  const d = Math.hypot(...k.dir); return { dir: [k.dir[0] / d, k.dir[1] / d, k.dir[2] / d], at, box, col, i: k.sunI, rim: id === 'night' || id === 'wreckNight' ? 1.6 : 1.1, shadow: true };
};

const VS = `#include <common>
uniform float uT, uAmp; uniform vec2 uC; uniform vec3 uW[3]; varying float vFar; varying float vCrest; varying vec2 vW; varying float vWv; varying float vFace;
float hgt(vec2 p, float t){
  return uAmp * (1.0 * sin(dot(p, vec2(0.135, 0.06)) + 1.15 * t) + 0.55 * sin(dot(p, vec2(-0.09, 0.24)) + 1.6 * t + 1.3) + 0.3 * sin(dot(p, vec2(0.4, 0.31)) + 2.4 * t + 2.1) + 0.16 * sin(dot(p, vec2(-0.55, 0.62)) + 3.1 * t + 4.0));
}
float wav(vec2 p){ float s = 0.0; for (int i = 0; i < 3; i++) { if (uW[i].y > 0.0) { float d = p.y - uW[i].x; float c = cosh(clamp(d / (d > 0.0 ? uW[i].z * 0.8 : uW[i].z * 1.5), -12.0, 12.0)); s += uW[i].y / (c * c); } } return s; }`;
export const Ocean: React.FC<{ t: number; cam: V3; y?: number }> = ({ t, cam, y = 0 }) => {
  const id = palIdOf(t), look = SEA_LOOK[id], waves = wavesAt(t);
  const M = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.22, metalness: 0 }); m.name = 'ocean';
    const U = { uT: { value: 0 }, uAmp: { value: 1 }, uC: { value: new THREE.Vector2() }, uW: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] }, uDeep: { value: new THREE.Color() }, uSky: { value: new THREE.Color() }, uFar: { value: new THREE.Color() }, uGlint: { value: new THREE.Color() }, uThru: { value: new THREE.Color() }, uGDir: { value: new THREE.Vector3() }, uFoam: { value: 1 } };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', VS)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec2 wp = position.xz + uC; float hh = hgt(wp, uT) * (1.0 - smoothstep(90.0, 150.0, length(position.xz))); float ww = wav(wp);
          transformed.y += hh + ww; vFar = smoothstep(70.0, 420.0, length(position.xz)); vCrest = hh / max(uAmp, 0.001); vW = wp; vWv = ww;
          vFace = 0.0; for (int i = 0; i < 3; i++) { if (uW[i].y > 0.0) { float q = (wp.y - uW[i].x) / uW[i].z; vFace = max(vFace, smoothstep(0.55, 0.0, abs(q - 0.05)) * smoothstep(2.0, 7.0, uW[i].y)); } }`)
        .replace('#include <beginnormal_vertex>', `vec2 wq = position.xz + uC; float e = 0.5;
          float hx = hgt(wq + vec2(e, 0.0), uT) - hgt(wq - vec2(e, 0.0), uT), hz = hgt(wq + vec2(0.0, e), uT) + wav(wq + vec2(0.0, e)) - hgt(wq - vec2(0.0, e), uT) - wav(wq - vec2(0.0, e));
          vec3 objectNormal = normalize(vec3(-hx / (2.0 * e), 1.0, -hz / (2.0 * e)));`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uDeep, uSky, uFar, uGlint, uGDir, uThru; uniform float uFoam, uT; varying float vFar, vCrest, vWv, vFace; varying vec2 vW;
float hs(vec2 p){ p = mod(p, 289.0); return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ p += (vec2(vn(p * 0.8 + 3.1), vn(p * 0.8 + 17.7)) - 0.5) * 1.5; float a = vn(p); p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.03 + 5.3; a = a * 0.55 + vn(p) * 0.28; p = mat2(0.6, 0.8, -0.8, 0.6) * p * 2.1 + 1.7; return a + vn(p) * 0.17; }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float lift = clamp(vWv / 14.0, 0.0, 1.0);
          diffuseColor.rgb = mix(uDeep, uThru, 0.55 * lift * lift + 0.35 * vFace);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { float dist = length(vViewPosition), fadeR = 1.0 - smoothstep(30.0, 140.0, dist);
            vec2 sw = vec2(vW.x, vW.y + vWv * 0.8);
            vec2 p1 = mat2(0.8, -0.6, 0.6, 0.8) * sw * 0.55 + vec2(uT * 0.35, uT * 0.2), p2 = mat2(0.34, 0.94, -0.94, 0.34) * sw * 1.45 - vec2(uT * 0.5, -uT * 0.3);
            float e = 0.08;
            float hx = (vn(p1 + vec2(e, 0.0)) - vn(p1 - vec2(e, 0.0))) * 0.6 + (vn(p2 + vec2(e, 0.0)) - vn(p2 - vec2(e, 0.0))) * 0.4 * fadeR;
            float hz = (vn(p1 + vec2(0.0, e)) - vn(p1 - vec2(0.0, e))) * 0.6 + (vn(p2 + vec2(0.0, e)) - vn(p2 - vec2(0.0, e))) * 0.4 * fadeR;
            float pk = 0.9 + 1.3 * min(uFoam, 1.0); vec3 pert = (viewMatrix * vec4(-hx * pk, 0.0, -hz * pk, 0.0)).xyz;
            normal = normalize(normal + pert * (0.4 + 0.6 * (1.0 - smoothstep(60.0, 300.0, dist)))); }`)
        .replace('#include <opaque_fragment>', `
          vec3 V = normalize(vViewPosition); vec3 Nw = normal;
          float fr = pow(1.0 - clamp(dot(V, Nw), 0.0, 1.0), 4.0);
          outgoingLight = mix(outgoingLight, uSky, clamp(0.05 + fr * 0.8, 0.0, 0.72) * (1.0 - 0.6 * lift));
          vec3 Ld = normalize((viewMatrix * vec4(uGDir, 0.0)).xyz); vec3 Rr = reflect(-V, Nw);
          float dl = max(dot(Rr, Ld), 0.0); float spk = step(0.7, vn(vW * 2.2 + vec2(uT * 1.7, -uT * 1.1)));
          outgoingLight += uGlint * (pow(dl, 26.0) * 0.18 + pow(dl, 180.0) * 4.0 * (0.25 + 0.75 * spk));
          float n1 = vn(vW * vec2(0.35, 0.9) + vec2(uT * 0.6, 0.0)), n2 = vn(vW * 1.7 + vec2(0.0, uT * 0.9));
          float lace = smoothstep(0.38, 0.6, fb(vW * vec2(2.8, 4.2) + vec2(uT * 0.5, 0.0)));
          float cap = smoothstep(1.25, 1.7, vCrest + n1 * 0.7 - 0.2) * uFoam * smoothstep(0.4, 0.8, n2) * (0.25 + 0.75 * lace);
          // the tsunami: foam drawn up the face in long broken streaks, a torn white lip along the crest
          vec2 fp = vec2(vW.x, vWv);
          float st = vn(fp * vec2(1.1, 0.16) + vec2(0.9 * vn(fp * vec2(0.5, 0.3)), -uT * 0.9)) * 0.6 + vn(fp * vec2(3.1, 0.4) + vec2(7.0, -uT * 1.4)) * 0.4;
          float web = smoothstep(0.52, 0.72, st) * smoothstep(1.0, 5.0, vWv) * (0.35 + 0.65 * smoothstep(0.36, 0.62, fb(vec2(vW.x * 1.5, vWv * 0.75 + vW.y * 0.6 - uT * 0.9))));
          float lip = vFace * smoothstep(0.28, 0.6, vn(vec2(vW.x * 0.7, uT * 0.8)) * 0.55 + fb(vec2(vW.x * 1.7, vWv * 0.9 - uT * 1.6)) * 0.5 + 0.35 * vFace - 0.12);
          float foam = clamp(cap + web * 0.55 + lip * 0.95, 0.0, 0.96);
          outgoingLight = mix(outgoingLight, vec3(0.80, 0.87, 0.90) * (0.32 + 0.62 * dot(uSky, vec3(0.33))) * 1.25, foam);
          outgoingLight = mix(outgoingLight, uFar, vFar * 0.75);
          #include <opaque_fragment>`);
    };
    return { m, U };
  }, []);
  const cx = Math.round(cam[0] / 5) * 5, cz = Math.round(cam[2] / 5) * 5 - 40, U = M.U;
  U.uT.value = t; U.uAmp.value = AMP[id]; U.uC.value.set(cx, cz);
  for (let i = 0; i < 3; i++) { const w = waves[i]; U.uW.value[i].set(w ? w.z : 0, w ? w.h : 0, w ? w.w : 1); }
  U.uDeep.value.set(look.deep); U.uSky.value.set(look.sky); U.uFar.value.set(look.far); U.uGlint.value.set(look.glint).multiplyScalar(clamp(look.sunI / 2, 0.35, 1)); U.uThru.value.set(look.thru); U.uGDir.value.set(...look.dir).normalize(); U.uFoam.value = look.foam;
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(200, 400, 120, 420); g.rotateX(-Math.PI / 2); return g; }, []);
  const ring = useMemo(() => { const g = new THREE.PlaneGeometry(6000, 6000, 1, 1); g.rotateX(-Math.PI / 2); return g; }, []);
  return (
    <group>
      <mesh geometry={geo} material={M.m} position={[cx, y, cz]} receiveShadow frustumCulled={false} />
      <mesh geometry={ring} position={[cx, y - 0.9, cz]} material={tm('seaFar' + look.far, null, { color: look.far, rough: 0.9 })} />
    </group>
  );
};

// foam behind and beside a moving boat: soft puffs left on the water along its path, spreading into a V
export const Wake: React.FC<{ t: number; boat: BoatState; path: (t: number) => BoatState; from: number; s?: number }> = ({ t, boat, path, from, s = 1 }) => {
  if (!boat || boat.speed < 0.4) return null;
  const N = 46, out: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const age = (i + (t * 16) % 1) / 16, tb = Math.max(from, t - age), late = Math.max(0, from - (t - age));
    const b = path(tb); if (!b) continue;
    const c = Math.cos(b.yaw), sn = -Math.sin(b.yaw), back = 2.7 * s + late * boat.speed * s;
    for (const side of [-1, 0, 1]) {
      const id0 = Math.floor(t * 16) - i + side * 97;
      const w = side * (0.55 + age * 1.5) * s, x = b.p[0] - c * back - sn * w + (rnd(id0) - 0.5) * 0.4 * s, z = b.p[2] - sn * back + c * w + (rnd(id0 + 9) - 0.5) * 0.4 * s;
      const o = clamp(1 - age / 2.9) * clamp(boat.speed / 5) * (side ? 0.55 : 0.75); if (o < 0.03) continue;
      const sz = (0.9 + age * 1.3) * s;
      out.push(<mesh key={i + '_' + side} position={[x, seaY(x, z, t) + 0.05 * s + 0.002 * i * s, z]} rotation={[-Math.PI / 2, 0, rnd(id0 + 3) * 6]} material={wakeM(o)} renderOrder={1}><planeGeometry args={[sz, sz]} /></mesh>);
    }
  }
  return <group>{out}</group>;
};
const wakeTex = () => ct('wakeP', 128, 128, (g, r) => { for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 44, q = 4 + r() * 12; const gr = g.createRadialGradient(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 0, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, q); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } });
const WM = new Map<number, THREE.Material>();
const wakeM = (o: number) => { const k = Math.round(o * 20); let m = WM.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ map: wakeTex(), color: '#F2F8FA', transparent: true, opacity: k / 20, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }); WM.set(k, m); } return m; };

// spray thrown up at the bow: droplets with a short life, always the same for the same time
export const BowSpray: React.FC<{ t: number; boat: BoatState; k?: number }> = ({ t, boat, k = 1 }) => {
  if (!boat || boat.speed < 3) return null;
  const c = Math.cos(boat.yaw), sn = -Math.sin(boat.yaw), out: React.ReactNode[] = [];
  for (let i = 0; i < 70; i++) {
    const life = 0.75 + rnd(i) * 0.4, ph = (t + rnd(i * 3.3) * life) / life, u = ph - Math.floor(ph), g = Math.floor(ph) * 71 + i, a = u * life;
    const side = rnd(g) < 0.5 ? -1 : 1, v = (1.4 + rnd(g + 1) * 2.4) * k, up = (2.0 + rnd(g + 2) * 3.4) * k;
    const back = 2.4 - a * boat.speed * 0.75, w = side * (0.5 + v * a);
    const x = boat.p[0] + c * back - sn * w, z = boat.p[2] + sn * back + c * w, y = boat.p[1] + Math.sin(boat.pitch) * 2.2 + 0.25 + up * a - 4.9 * a * a;
    const s0 = (0.1 + rnd(g + 4) * 0.3) * (0.6 + u) * k;
    out.push(<sprite key={i} position={[x, y, z]} scale={[s0, s0, 1]} material={sprayM(0.75 * (1 - u))} />);
  }
  return <group>{out}</group>;
};
const SM = new Map<number, THREE.SpriteMaterial>();
export const sprayM = (o: number) => { const k = Math.round(o * 10); let m = SM.get(k); if (!m) { m = new THREE.SpriteMaterial({ map: puffTex(), color: '#E4EEF2', transparent: true, opacity: k / 10, depthWrite: false }); SM.set(k, m); } return m; };
// mist torn off the crest of each wave
export const CrestMist: React.FC<{ t: number; x0: number }> = ({ t, x0 }) => (
  <group>{wavesAt(t).filter((w) => w.h > 7).map((w, j) => Array.from({ length: 44 }, (_, i) => {
    const ph = t * (0.9 + rnd(i) * 0.5) + rnd(i * 2.7) * 3, u = ph - Math.floor(ph), g = Math.floor(ph) * 53 + i + j * 300;
    const x = x0 + (rnd(g) - 0.5) * 60, y = w.h * (0.97 + 0.02 * u) + u * 1.6, z = w.z - 0.5 - u * 5;
    return <sprite key={j + '_' + i} position={[x, y, z]} scale={[1.6 + u * 4, 0.9 + u * 2, 1]} material={sprayM(0.5 * Math.sin(u * Math.PI))} />;
  }))}</group>
);

// ---------------------------------------------------------------- the hull
type HullSpec = { L: number; b: (u: number) => number; d: (u: number) => number; top: (u: number) => number; dw: (u: number) => number };
const section = (h: HullSpec, u: number) => {
  const b = Math.max(0.01, h.b(u)), d = h.d(u), top = h.top(u), dw = Math.min(h.dw(u), b * 1.2); const pts: [number, number][] = [];
  for (let i = 0; i <= 5; i++) { const q = i / 5; pts.push([dw + (b - dw) * Math.sin((q * Math.PI) / 2), top - top * q]); }
  for (let i = 1; i <= 14; i++) { const a = (i / 14) * Math.PI; pts.push([b * Math.cos(a), -d * Math.sin(a)]); }
  for (let i = 1; i <= 5; i++) { const q = 1 - i / 5; pts.push([-(dw + (b - dw) * Math.sin((q * Math.PI) / 2)), top - top * q]); }
  return pts;
};
export const loft = (h: HullSpec, N = 60) => {
  const Pp: number[] = [], UV: number[] = [], I: number[] = []; let M = 0;
  for (let i = 0; i <= N; i++) { const u = -1 + (2 * i) / N, pts = section(h, u); M = pts.length; pts.forEach(([z, y], k) => { Pp.push((u * h.L) / 2, y, z); UV.push((u + 1) / 2, k / (M - 1)); }); }
  for (let i = 0; i < N; i++) for (let k = 0; k < M - 1; k++) { const a = i * M + k; I.push(a, a + M, a + 1, a + 1, a + M, a + M + 1); }
  // close the stern
  const c0 = Pp.length / 3; const st = section(h, -1); Pp.push(-h.L / 2, 0.1, 0); UV.push(0, 0.05); for (let k = 0; k < st.length - 1; k++) I.push(c0, k, k + 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Pp, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
};
const HB: HullSpec = {
  L: 7.6,
  b: (u) => (u > 0 ? 1.28 * Math.pow(Math.max(0, 1 - Math.pow(u, 2.2)), 0.62) : 1.28 - 0.16 * u * u),
  d: (u) => 0.5 * Math.pow(Math.max(0.04, 1 - Math.pow(Math.max(0, u), 3)), 0.7),
  top: (u) => 0.82 + (u > 0 ? 0.62 * u * u : 0.05 * u * u),
  dw: (u) => (u > 0 ? 1.4 * Math.pow(Math.max(0, 1 - Math.pow(u, 2.6)), 0.55) : 1.4 - 0.16 * u * u),
};
const hullTex = () => ct('capHull', 1024, 256, (g, r) => {
  g.fillStyle = '#F4F2EA'; g.fillRect(0, 0, 1024, 256);
  for (const f of [0, 1]) { const y = (v: number) => (f ? 256 - v : v);
    const band = (a: number, b: number, c: string) => { g.fillStyle = c; g.fillRect(0, Math.min(y(a), y(b)), 1024, Math.abs(b - a)); };
    band(0, 14, '#1E62B0'); band(18, 22, '#F2B52A'); band(44, 52, '#1E62B0'); band(54, 128, '#B0382C');
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(120,80,50,${0.06 + r() * 0.12})`; g.fillRect(r() * 1024, y(20 + r() * 20), 2, 14); }
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,90,80' : '255,255,255'},${r() * 0.1})`; g.fillRect(r() * 1024, r() * 256, 3 + r() * 24, 1 + r() * 2); }
});
export const sunflowerTex = () => ct('sunflower', 256, 256, (g) => {
  g.translate(128, 128); g.lineJoin = 'round';
  for (const [n, a0, len, col] of [[14, 0, 112, '#E89A1A'], [14, Math.PI / 14, 100, '#FFC82E']] as [number, number, number, string][]) for (let i = 0; i < n; i++) { g.save(); g.rotate(a0 + (i / n) * Math.PI * 2); g.fillStyle = col; g.strokeStyle = '#8A4A10'; g.lineWidth = 3; g.beginPath(); g.moveTo(-13, -40); g.quadraticCurveTo(-20, -len * 0.75, 0, -len); g.quadraticCurveTo(20, -len * 0.75, 13, -40); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = '#5A3216'; g.beginPath(); g.arc(0, 0, 47, 0, 7); g.fill(); g.strokeStyle = '#3A1E0C'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#8A5426'; for (let i = 0; i < 90; i++) { const a = i * 2.39996, d = 4.6 * Math.sqrt(i); g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, 2.2, 0, 7); g.fill(); }
});
const deckTex = () => ct('capDeck', 512, 256, (g, r) => { g.fillStyle = '#7FA09A'; g.fillRect(0, 0, 512, 256); for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(20,40,40,0.3)'; g.fillRect(0, y, 512, 2); } for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,60,60' : '220,235,230'},${r() * 0.16})`; g.fillRect(r() * 512, r() * 256, 2 + r() * 14, 1 + r() * 2); } });
export const Boat: React.FC<{ b: NonNullable<BoatState>; t: number; cam: V3; lamp?: number; cargo?: boolean; simple?: boolean }> = ({ b, t, cam, lamp = 0, cargo = false, simple = false }) => {
  const hull = useMemo(() => loft(HB), []);
  const rail = useMemo(() => [1, -1].map((q) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 31 }, (_, i) => { const u = -1 + (1.985 * i) / 30; return new THREE.Vector3((u * HB.L) / 2, HB.top(u) + 0.02, q * HB.dw(u)); })), 60, 0.045, 7, false)), []);
  const out = tm('capHullM', hullTex(), { rough: 0.35, bump: 0.15 }), inn = tm('capIn', null, { color: '#DDE4DC', rough: 0.6, side: THREE.BackSide });
  const deck = tm('capDeckM', deckTex(), { rough: 0.75, bump: 0.3 }), white = tm('capWhite', null, { color: '#F4F2EA', rough: 0.75 }), blue = tm('capBlue', null, { color: '#1E62B0', rough: 0.7 });
  const steel = tm('capSteel', null, { color: '#C4CCD0', rough: 0.6, metal: 0.25 }), rub = tm('capRub', null, { color: '#22221F', rough: 0.9 }), glass = tm('capGlass', null, { color: '#CFE8F0', rough: 0.3, transparent: true, opacity: 0.14 }); glass.depthWrite = false;
  const wood = woodM('#A8743E'), flower = tm('capFlower', sunflowerTex(), { rough: 0.5, noBump: true, alpha: 0.4, side: THREE.DoubleSide });
  const post = (x: number, z: number, h = 2.02) => <Cyl key={'p' + x + z} p={[x, 0.3 + h / 2, z]} r0={0.035} h={h} m={steel} seg={8} />;
  return (
    <group position={b.p} rotation={[0, b.yaw, 0]} scale={b.s ?? 1}><group rotation={[0, 0, b.pitch]}><group rotation={[b.roll, 0, 0]}>
      <mesh geometry={hull} material={out} castShadow receiveShadow />
      <mesh geometry={hull} material={inn} scale={[0.985, 1, 0.95]} position={[0, 0.02, 0]} receiveShadow />
      {rail.map((g, i) => <mesh key={i} geometry={g} material={blue} castShadow />)}
      {/* the floor, the raised foredeck, its hatch */}
      <mesh position={[-0.75, 0.24, 0]} material={deck} receiveShadow><boxGeometry args={[5.9, 0.06, 2.25]} /></mesh>
      <mesh position={[2.35, 0.86, 0]} material={deck} receiveShadow castShadow><boxGeometry args={[0.95, 0.06, 1.15]} /></mesh>
      <Box p={[1.8, 0.58, 0]} s={[0.06, 0.62, 2.3]} m={white} />
      <Box p={[2.3, 0.95, 0]} s={[0.55, 0.12, 0.7]} m={blue} />
      {/* bow rail and a bollard */}
      {!simple && [1, -1].map((q) => <group key={'br' + q}>{[1.9, 2.6, 3.2].map((x) => <Cyl key={x} p={[x, HB.top((2 * x) / HB.L) + 0.24, q * HB.dw((2 * x) / HB.L) * 0.95]} r0={0.018} h={0.48} m={steel} seg={6} />)}
        <Box p={[2.55, 1.56, q * 0.86]} s={[1.5, 0.035, 0.035]} r={[0, q * 0.36, 0.17]} m={steel} /></group>)}
      <Cyl p={[3.05, 1.2, 0]} r0={0.07} h={0.3} m={rub} seg={10} />
      {/* the wheelhouse: a console, the wheel, a raked windscreen, a roof on posts, the sunflower on its cheeks */}
      <Box p={[1.35, 0.78, 0]} s={[0.6, 1.0, 1.7]} m={white} />
      <Box p={[1.2, 1.3, 0]} s={[0.5, 0.06, 1.72]} r={[0, 0, 0.12]} m={blue} />
      <group position={[0.9, 1.26, 0]} rotation={[0, Math.PI / 2, 0]}><mesh material={wood} castShadow><torusGeometry args={[0.25, 0.028, 8, 28]} /></mesh>{[0, 1, 2].map((i) => <mesh key={i} rotation={[0, 0, (i * Math.PI) / 3 + 0.12 * Math.sin(t * 1.7)]} material={wood}><boxGeometry args={[0.64, 0.03, 0.03]} /></mesh>)}</group>
      {!simple && [[1.25, 0.5, '#E84A3A'], [1.25, 0.62, '#4AC86A'], [1.25, -0.5, '#F0C040']].map(([x, z, c], i) => <Cyl key={'d' + i} p={[x as number, 1.36, z as number]} r0={0.035} h={0.03} m={tm('capDial' + c, null, { color: c as string, rough: 0.3, emissive: c as string, emi: 0.6 })} seg={10} />)}
      <mesh position={[1.62, 1.83, 0]} rotation={[0, 0, -0.1]} material={glass}><boxGeometry args={[0.02, 0.92, 1.66]} /></mesh>
      {[-0.84, 0, 0.84].map((z) => <Box key={'ws' + z} p={[1.62, 1.83, z]} s={[0.05, 0.98, 0.05]} r={[0, 0, -0.1]} m={white} />)}
      {[[-0.35, 0.92], [-0.35, -0.92], [1.5, 0.92], [1.5, -0.92]].map(([x, z]) => post(x, z))}
      <Box p={[0.62, 2.38, 0]} s={[2.5, 0.09, 2.15]} m={white} /><Box p={[0.62, 2.33, 0]} s={[2.54, 0.05, 2.19]} m={blue} />
      {[1, -1].map((q) => <mesh key={'fl' + q} position={[1.35, 0.9, q * 0.862]} rotation={[0, q > 0 ? 0 : Math.PI, 0]} material={flower}><planeGeometry args={[0.5, 0.5]} /></mesh>)}
      {[1, -1].map((q) => <mesh key={'fb' + q} position={[2.35, 0.72, q * 1.17]} rotation={[0, q > 0 ? 0.42 : Math.PI - 0.42, 0]} material={flower}><planeGeometry args={[0.46, 0.46]} /></mesh>)}
      {/* mast, lamp, a small horn; benches; a life ring; the tyres */}
      <Cyl p={[-0.2, 2.85, 0]} r0={0.025} h={0.9} m={steel} seg={8} /><mesh position={[-0.2, 3.32, 0]} material={tm('capLamp' + (lamp > 0), null, { color: '#FFE9B8', rough: 0.2, emissive: '#FFC868', emi: lamp > 0 ? 4 : 0.2 })}><sphereGeometry args={[0.08, 12, 10]} /></mesh>
      {lamp > 0 && <mesh position={[0.5, 2.26, 0]} material={tm('capLampIn', null, { color: '#FFE9B8', emissive: '#FFC868', emi: 3.2 })}><sphereGeometry args={[0.07, 12, 10]} /></mesh>}
      <Cyl p={[1.5, 2.5, 0.5]} r0={0.04} r1={0.09} h={0.26} rot={[0, 0, -Math.PI / 2]} m={steel} seg={12} />
      {[1, -1].map((q) => <group key={'be' + q}><Box p={[-1.95, 0.62, q * 0.88]} s={[2.9, 0.06, 0.42]} m={wood} />{[-3.2, -2.3, -1.4, -0.6].map((x) => <Box key={x} p={[x, 0.44, q * 0.88]} s={[0.06, 0.32, 0.36]} m={white} />)}</group>)}
      <mesh position={[-0.38, 1.35, 0.95]} material={tm('capRing', null, { color: '#F0562E', rough: 0.5 })} castShadow><torusGeometry args={[0.21, 0.065, 10, 24]} /></mesh>
      {!simple && [1, -1].map((q) => [-2.6, -1.0, 0.7].map((x) => <mesh key={q + '_' + x} position={[x, 0.42, q * (HB.dw((2 * x) / HB.L) + 0.07)]} material={rub} castShadow><torusGeometry args={[0.2, 0.08, 8, 18]} /></mesh>))}
      {/* the engine box aft */}
      <Box p={[-3.3, 0.6, 0]} s={[0.7, 0.66, 0.8]} m={white} /><Box p={[-3.3, 0.96, 0]} s={[0.76, 0.06, 0.86]} m={blue} />
      {cargo && <group>
        {[[-1.2, 0.42, 0.0, '#C89A5E'], [-1.85, 0.42, 0.1, '#B8884E'], [-1.55, 0.78, 0.02, '#D0A668']].map(([x, y, z, c], i) => <Box key={'cg' + i} p={[x as number, y as number, z as number]} s={[0.56, 0.36, 0.56]} r={[0, 0.2 * (i - 1), 0]} m={tm('capBox' + c, null, { color: c as string, rough: 0.9 })} />)}
        {[-2.45, -2.75].map((x, i) => <Cyl key={x} p={[x, 0.5, i * 0.2 - 0.1]} r0={0.15} h={0.46} m={tm('capJug' + i, null, { color: i ? '#E8483A' : '#3A8AE0', rough: 0.4 })} seg={14} />)}
        {[[0.1, 0.35, '#C89A5E'], [0.85, -0.2, '#D0A668'], [0.3, -0.55, '#B8884E']].map(([x, z, c], i) => <Box key={'rf' + i} p={[x as number, 2.62, z as number]} s={[0.6, 0.38, 0.5]} r={[0, 0.25 * i, 0]} m={tm('capBox' + c, null, { color: c as string, rough: 0.9 })} />)}
        <Box p={[2.35, 1.12, 0]} s={[0.7, 0.3, 0.6]} m={tm('capSackA', null, { color: '#E8DCC0', rough: 0.95 })} />
      </group>}
    </group></group></group>
  );
};
export const boatLampWorld = (b: NonNullable<BoatState>, on: (b: NonNullable<BoatState>, x: number, y: number, z: number) => V3): V3 => on(b, 0.75, 2.1, 0);

// ---------------------------------------------------------------- the open sea set
export const OpenSea: React.FC<{ t: number; cam: V3; boat: BoatState }> = ({ t, cam, boat }) => (
  <group>
    <CrestMist t={t} x0={0} />
    {palIdOf(t) === 'night' && boat && Array.from({ length: 16 }, (_, i) => { const u = i / 15, x = boat.p[0] + 0.6 + (rnd(i + Math.floor(t * 6) * 0.13) - 0.5) * 0.5, z = boat.p[2] + 1.4 + u * 4; return <mesh key={i} position={[x, seaY(x, z, t) + 0.03, z]} rotation={[-Math.PI / 2, 0, 0]} material={gm('lampRefl', glowTex(), '#FFB858', 0.34 * (1 - u))}><planeGeometry args={[0.5 + u * 0.9, 0.22]} /></mesh>; })}
  </group>
);
export const _s = [Glow, lerp];
