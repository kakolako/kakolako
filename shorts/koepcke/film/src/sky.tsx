// The sky: one shader (gradient, clouds, stars, the glow round the light), the sun or moon as a disc with a halo.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from './cues';
import { glowTex } from './tex2';

const SKY_FS = `uniform vec3 uZen, uHor, uLow, uCloud, uCloudLit, uGlow; uniform vec3 uLd; uniform float uCover, uStars, uT, uFlash; varying vec3 vD;
float hs(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), b = fract(sin(dot(i + vec2(1, 0), vec2(127.1, 311.7))) * 43758.5453), c = fract(sin(dot(i + vec2(0, 1), vec2(127.1, 311.7))) * 43758.5453), d = fract(sin(dot(i + vec2(1, 1), vec2(127.1, 311.7))) * 43758.5453); return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vD); float el = d.y;
  vec3 col = mix(uHor, uZen, smoothstep(0.0, 0.55, el));
  col = mix(uLow, col, smoothstep(-0.2, 0.03, el));
  float ld = max(dot(d, normalize(uLd)), 0.0);
  col += uGlow * (pow(ld, 8.0) * 0.6 + pow(ld, 64.0) * 1.2) * smoothstep(-0.1, 0.05, el);
  // stars
  vec3 q = floor(d * 380.0); float st = hs(q); float sv = step(0.9975 - 0.002 * uStars, st) * uStars * smoothstep(0.02, 0.2, el);
  col += vec3(0.9, 0.92, 1.0) * sv * (0.6 + 0.8 * hs(q + 1.0));
  // clouds: a deck of fbm over the dome, lit on the side toward the light
  vec2 cp = d.xz / max(el + 0.18, 0.05) * 1.3 + vec2(uT * 0.02, 0.0);
  float cl = fbm(cp * 0.9); float cov = smoothstep(1.0 - uCover, 1.0 - uCover + 0.32, cl) * smoothstep(-0.05, 0.12, el);
  float lit = clamp(fbm(cp * 0.9 + normalize(uLd).xz * 0.12) - cl + 0.5, 0.0, 1.0);
  vec3 cc = mix(uCloud, uCloudLit, pow(lit, 1.6) * (0.4 + 0.6 * pow(ld, 2.0)));
  col = mix(col, cc, cov * 0.92);
  col += vec3(0.75, 0.8, 1.0) * uFlash * (0.4 + cov);
  gl_FragColor = vec4(col, 1.0);
}`;
const SKY_VS = `varying vec3 vD; void main(){ vD = position; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w * 0.99999; }`;
export type SkyLook = { zen: string; hor: string; low: string; cloud: string; cloudLit: string; glow: string; ld: V3; cover: number; stars: number };
export const Sky: React.FC<{ t: number; cam: V3; look: SkyLook; flash?: number }> = ({ t, cam, look, flash = 0 }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uCloud: { value: new THREE.Color() }, uCloudLit: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uLd: { value: new THREE.Vector3() }, uCover: { value: 0.5 }, uStars: { value: 0 }, uT: { value: 0 }, uFlash: { value: 0 } } }), []);
  const u = mat.uniforms;
  // raw sRGB numbers: the light kit converts a custom shader's output from sRGB to linear itself
  const raw = (k: string, hex: string) => (u[k].value as THREE.Color).setHex(parseInt(hex.slice(1), 16), THREE.LinearSRGBColorSpace);
  raw('uZen', look.zen); raw('uHor', look.hor); raw('uLow', look.low); raw('uCloud', look.cloud); raw('uCloudLit', look.cloudLit); raw('uGlow', look.glow);
  (u.uLd.value as THREE.Vector3).set(...look.ld); u.uCover.value = look.cover; u.uStars.value = look.stars; u.uT.value = t; u.uFlash.value = flash;
  return <mesh material={mat} position={cam} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[3000, 48, 24]} /></mesh>;
};
// the Moon or the sun: a disc and a glow far out along the light direction
export const Orb: React.FC<{ cam: V3; dir: V3; col: string; r: number; glow: number }> = ({ cam, dir, col, r, glow }) => {
  const d = new THREE.Vector3(...dir).normalize().multiplyScalar(2600);
  const p: V3 = [cam[0] + d.x, cam[1] + d.y, cam[2] + d.z];
  return (
    <group position={p}>
      <mesh onUpdate={(m) => m.lookAt(...cam)} renderOrder={-9}><circleGeometry args={[r, 48]} /><meshBasicMaterial color={col} fog={false} toneMapped={false} depthWrite={false} /></mesh>
      <sprite scale={[r * glow, r * glow, 1]} renderOrder={-8}><spriteMaterial map={glowTex()} color={col} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} /></sprite>
    </group>
  );
};
