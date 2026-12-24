// LOCKED LIGHT via the light kit (references/light-kit/LIGHT.md). Every shot has a light the viewer can see: the vault's tubes or
// its red alarm beacon, the crew's torches, the sodium street lamps, the desk lamp, the lobby downlights, the motorway lamps and
// headlights, the low February sun, the lab lamp, the cell's caged bulb.
// Each light glows, lights and rims the cards and casts shadows; the grade, bloom and depth of field are LightPost.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getInputProps } from 'remotion';
import { V3, camAt, palette, clamp, shotNo, setOf, palIdOf } from './cues';
import { Actor } from './cast';
import { castLook } from './lookmotion';
import { charTexture, setFrame, setLook, CW, CH, PX, OY as CANVAS_OY, FEET } from './draw';
import { setRimLights, lightSide } from './rimcard';
import { LitCard, LightPost, setCardLights, CardLight } from './lightkit';
import { AuditPass, AUDIT } from './audit';
import { Desert, Canyon, Strip, Floor, Field } from './world';
import { Plane, Car, Truck, Hose, Strut, Paint } from './plane';
import { Heaven, sunFx } from './sky2';
import { handWorld, pumpAng } from './cast';
import { planeAt, carAt, truckAt, onBoat, cutOf, T, WHEEL, STRIP, FLOOR, FIELD, lowChase, sprog } from './cues';
import { tm } from './tex3';
import type { Fx } from './fx';

const PROBE: Partial<Record<string, V3>> = { floor: [7000.2, 1.6, 2.4] };
// how much of the wheel is painted at time t
const paintAt = (t: number): Paint => { const n = shotNo(t); if (n < 8 && n !== 1) return 'none'; if (n === 1 || n === 26 || n === 27) return 'p4'; if (n === 8) return 'none'; if (n === 9) return t < T.paints + 0.35 ? 'none' : t < T.stripes + 0.1 ? 'p1' : t < T.stripes + 0.42 ? 'p2' : t < T.stripes + 0.68 ? 'p3' : t < T.stripes + 0.9 ? 'p4' : t < T.stripes + 1.08 ? 'p5' : 'full'; if (n === 22) return t > T.scraped ? 'scraped' : 'full'; return 'full'; };
// the cabin lamp: on at night, dies on day 39
const lampAt = (t: number) => { const n = shotNo(t); if (n === 13 || n === 14) return 1; if (n === 15) return 0.4; if (n === 16) return t < T.power ? 1 : t < T.dies ? (Math.sin(t * 47) * Math.sin(t * 19) > -0.2 ? 0.9 : 0.15) : 0; return 0; };

const Setup: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera } = useThree();
  const pal = palette(t);
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = pal.exp;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; }, [gl, scene]);
  scene.environmentIntensity = 0.2;
  const c = camAt(t);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...c.p); cam.up.set(0, 1, 0); cam.lookAt(...c.l); cam.rotateZ(c.r);
  cam.near = c.near; cam.far = 6000; cam.fov = c.f; cam.updateProjectionMatrix();
  return null;
};

// the soft violet contact pool under the feet
let BLOB: THREE.Texture | null = null;
const blobTex = () => {
  if (BLOB) return BLOB;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); BLOB = new THREE.CanvasTexture(c); return BLOB;
};
const Contact: React.FC<{ a: Actor }> = ({ a }) => {
  const s = a.s ?? 1;
  return (
    <mesh position={[a.pos[0], a.pos[1] + 0.012, a.pos[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
      <planeGeometry args={[0.62 * s, 0.34 * s]} />
      <meshBasicMaterial map={blobTex()} color="#1A0E38" transparent opacity={0.6} depthWrite={false} />
    </mesh>
  );
};
const Char: React.FC<{ a: Actor; cam: V3 }> = ({ a, cam }) => {
  const s = a.s ?? 1;
  const side = lightSide(a.pos, cam, 1.4 * s);   // the baked face and body shade go on the side away from the strongest light
  const tex = charTexture(side ? { ...a.spec, shadeSide: (side > 0 ? -1 : 1) as 1 | -1 } : a.spec);
  const w = (CW / PX) * s, h = (CH / PX) * s;
  const feet = ((CH - (CANVAS_OY + FEET)) / PX) * s;
  // seen from above, lean the card back toward the lens so the figure still reads (pivot at the feet); capped indoors
  const pitch = Math.atan2(cam[1] - (a.pos[1] + 0.9), Math.hypot(cam[0] - a.pos[0], cam[2] - a.pos[2]));
  const tilt = clamp((pitch - 0.25) * 0.75, 0, 0.06);
  return <LitCard id={a.id} tex={tex} base={a.pos} w={w} h={h} yOff={-feet} pivot={a.pivot ?? 1.0 * s} roll={a.roll ?? 0} cam={cam} shadow={!a.noShadow} texPx={[CW, CH]} tilt={tilt} />;
};
// the sun or the moon: a directional light with a tight shadow box round what the shot sees
const Sun: React.FC<{ l: Fx }> = ({ l }) => {
  const at = l.at ?? [0, 0, 0], d = l.dir!, k = 120, box = l.box ?? 30;
  const light = useMemo(() => new THREE.DirectionalLight(), []);
  light.color.set(l.col); light.intensity = l.i; light.position.set(at[0] + d[0] * k, at[1] + d[1] * k, at[2] + d[2] * k); light.target.position.set(...at); light.target.updateMatrixWorld();
  light.castShadow = !!l.shadow; light.shadow.mapSize.set(2048, 2048); light.shadow.radius = 2.5; light.shadow.normalBias = 0.02; light.shadow.bias = -0.0004;
  const sc = light.shadow.camera; sc.left = -box; sc.right = box; sc.top = box; sc.bottom = -box; sc.near = 1; sc.far = k * 2 + 200; sc.updateProjectionMatrix();
  return <><primitive object={light} /><primitive object={light.target} /></>;
};

// the long paint brush: from the painter's right mitten to the tyre
const Brush: React.FC<{ actors: Actor[]; cam: V3; wheel: V3; t: number; n: number }> = ({ actors, cam, wheel, t, n }) => {
  const p = actors.find((a) => a.id.startsWith('paint')); if (!p) return null;
  const h = handWorld(p, cam, 'R', 0.12), w = Math.sin(t * 9), away = n === 8 ? 1 - sprog(t, T.car, T.paints - 0.1) : n === 10 ? sprog(t, cutOf(10), cutOf(10) + 0.25) : 0;
  const tip: V3 = [wheel[0] - 0.36 + 0.03 * w, wheel[1] - 0.2 + 0.1 * w, wheel[2] + 0.12], rest: V3 = [h[0] + 0.16, h[1] + 0.42, h[2] + 0.05];
  const e: V3 = [tip[0] + (rest[0] - tip[0]) * away, tip[1] + (rest[1] - tip[1]) * away, tip[2] + (rest[2] - tip[2]) * away], m = (k: number): V3 => [h[0] + (e[0] - h[0]) * k, h[1] + (e[1] - h[1]) * k, h[2] + (e[2] - h[2]) * k];
  return <><Strut a={m(-0.12)} b={m(0.7)} r={0.026} m={tm('brH', null, { color: '#B8803C', rough: 0.6 })} /><Strut a={m(0.68)} b={m(0.8)} r={0.055} m={tm('plSteel', null, { color: '#C0C8CE', rough: 0.35, metal: 0.6 })} /><Strut a={m(0.79)} b={m(1)} r={0.062} m={tm('brW', null, { color: '#FFFFFF', rough: 0.7 })} /></>;
};
// dust off the road; tyre smoke and paint flakes when the wheel hits the runway
const Dust: React.FC<{ t: number; at: V3; n: number }> = ({ t, at, n }) => {
  const hit = n === 22 ? t - T.landing - 0.12 : n === 20 ? t - T.land - 0.05 : 1; if (hit < 0) return null; const low = n === 22 || n === 20, col = n === 22 ? '#E8C8B8' : '#EAD6B4';
  return <>{Array.from({ length: low ? 16 : 12 }, (_, i) => { const u = (t * (low ? 2.2 : 1.5) + i / (low ? 16 : 12)) % 1, q = Math.sin(i * 12.9) * 0.5; if (low && u / 2.2 > hit) return null; const k = Math.round((1 - u) * 5); return <mesh key={i} position={[at[0] - (low ? 0.1 : 2.6) - u * (low ? 2.6 : 5), 0.12 + u * (low ? 0.75 : 0.7) + 0.1 * q, at[2] + q * (low ? 0.4 : 1.7)]} scale={0.1 + u * (low ? 0.42 : 0.5)} material={tm('dust' + col + k, null, { color: col, transparent: true, opacity: (low ? 0.1 : 0.05) * k, rough: 1 })}><icosahedronGeometry args={[1, 2]} /></mesh>; })}
    {n === 22 && t > T.scraped - 0.1 && Array.from({ length: 22 }, (_, i) => { const u = (t * 2.6 + i / 22) % 1; return <mesh key={'f' + i} position={[at[0] - 0.1 - u * (1.2 + (i % 5) * 0.4), 0.05 + u * (1.1 + (i % 4) * 0.3) - u * u * 1.3, at[2] + 0.16 + Math.sin(i * 7) * 0.2]} rotation={[t * 9 + i, i, t * 7]} material={tm('flake', null, { color: '#FFFFFF', rough: 0.6, side: THREE.DoubleSide })}><planeGeometry args={[0.07, 0.045]} /></mesh>; })}</>;
};

export const Scene: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  setFrame(frame);
  setLook('locked', false);
  const pal = palette(t), c = camAt(t), n = shotNo(t), set = setOf(t);
  const dbg = (getInputProps() as { dbg?: string }).dbg ?? '';
  const actors = dbg.includes('noactors') ? [] : castLook(t, c.p);
  const b = planeAt(t), car = carAt(t), truck = truckAt(t), lamp = lampAt(t), pal2 = palIdOf(t);
  const inCab = [11, 13, 14, 15, 16, 17, 18, 19, 24, 25, 5, 20, 21, 23, 12, 1, 8, 9, 10, 26, 27, 22].includes(n) && b;
  const cab: Fx[] = inCab ? [pal2 === 'night' || pal2 === 'dark' ? { pos: onBoat(b!, 0.1, 1.55, 2.7), col: lamp > 0.05 ? '#FFD090' : '#8AA0E8', i: lamp > 0.05 ? 5.5 * lamp : 1.8, rim: 1.2 } : { pos: onBoat(b!, 0.4, 1.3, 3.8), col: '#FFF0DC', i: 5.5, rim: 0.4 }] : [];
  const fx: Fx[] = set === 'floor' ? [{ pos: [FLOOR[0] - 0.6, 2.75, 1.9], col: '#FFD9A0', i: 8.5, rim: 0.9, shadow: true }, { pos: [FLOOR[0] + 1.5, 2.5, 1.7], col: '#FFC890', i: 5.5, rim: 0.9 }]
    : set === 'strip' ? [sunFx(t, [STRIP[0], 1, 4], 16), { pos: [STRIP[0] - 2.2, 6.6, 3.6], col: '#FF8A5A', i: 40, rim: 0.5 }, { pos: [STRIP[0] + 0.2, 2.2, 1.2], col: '#FFB860', i: 16, rim: 0.5 }]
    : [...cab, sunFx(t, set === 'field' && !b ? [FIELD[0], 0, 0] : b ? [b.p[0], b.p[1] + 1, b.p[2]] : c.l, set === 'canyon' ? 30 : lowChase(n) || n === 22 || n === 21 || n === 23 ? 9 : 14)];
  const pts = fx.slice(0, 4);
  const lead = actors[0];
  const at: V3 = lead?.pos ?? c.l;
  const card: CardLight[] = pts.map((l) => (l.dir ? { dir: l.dir, col: l.col, i: l.cardI ?? l.i, rim: l.rim ?? 0, cardCol: l.cardCol } : { pos: l.pos, col: l.col, i: l.cardI ?? l.i, rim: l.rim ?? 0, cardCol: l.cardCol }));
  AUDIT.actors = actors;
  setCardLights(card, { amb: pal.amb, ambI: pal.ambI, at, level: pal.level });
  setRimLights(pts.map((l, i) => ({ pos: l.dir ? [at[0] + l.dir[0] * 60, at[1] + l.dir[1] * 60, at[2] + l.dir[2] * 60] as V3 : l.pos!, col: l.col, s: (l.cardI ?? l.i) * (l.dir ? 0.35 * 3600 : 0.35), shadow: i === 0 })));
  const audit = (getInputProps() as { audit?: boolean }).audit;
  const floors = dbg.includes('nofloor') ? [] : [];
  return (
    <>
      <Setup t={t} />
      <color attach="background" args={[pal.bg]} />
      <fog attach="fog" args={[pal.fog, pal.fogNear, pal.fogFar]} />
      <hemisphereLight args={[pal.hemiTop, pal.hemiBot, pal.hemi]} />
      {pts.map((l, i) => (l.dir ? <Sun key={'sun' + i} l={l} /> : <pointLight key={'pl' + i} position={l.pos} intensity={l.i} color={l.col} decay={2} distance={0} castShadow={!!l.shadow}
        shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.0015} shadow-radius={3} shadow-camera-near={0.05} shadow-camera-far={60} />))}
      {set !== 'floor' && <Heaven t={t} cam={c.p} />}
      {set === 'air' && <Desert t={t} n={n} />}
      {set === 'canyon' && <Canyon t={t} />}
      {set === 'strip' && <Strip t={t} cam={c.p} />}
      {set === 'floor' && <Floor t={t} cam={c.p} />}
      {set === 'field' && <Field t={t} cam={c.p} paint={0} />}
      {b && <Plane b={b} t={t} cam={c.p} paint={paintAt(t)} others={n === 8 || n === 9} prop={![6, 7, 21, 23].includes(n)} lamp={lamp} pump={n === 16 || n === 17 ? pumpAng(t) : undefined} />}
      {car && <Car p={car} t={t} />}{truck && <Truck p={truck} t={t} />}
      {car && b && <Brush actors={actors} cam={c.p} wheel={onBoat(b, WHEEL.x, WHEEL.y, WHEEL.z)} t={t} n={n} />}
      {truck && b && t > T.sends - 0.35 && (() => { const u = sprog(t, T.sends - 0.35, T.sends + 0.1), top = onBoat(b, -0.35, 1.22, 0.82), base: V3 = [truck[0] - 0.95, truck[1] + 1.3, truck[2] - 0.3]; return <Hose a={base} b={[base[0] + (top[0] - base[0]) * u, base[1] + (top[1] - base[1]) * u, base[2] + (top[2] - base[2]) * u]} t={t} />; })()}
      {b && (lowChase(n) || n === 12 || n === 20 || n === 22) && <Dust t={t} at={n === 22 || n === 20 ? onBoat(b, WHEEL.x, 0, WHEEL.z) : car ?? truck ?? b.p} n={n} />}
      {actors.map((a) => <Char key={a.id} a={a} cam={c.p} />)}
      {actors.filter((a) => !a.seated).map((a) => <Contact key={'c' + a.id} a={a} />)}
      {audit ? <AuditPass frame={frame} /> : dbg.includes('nopost') ? null : <LightPost fd={c.fd} ap={c.ap} bloom={pal.bloom} expo={pal.exp} probe={PROBE[set] ?? c.p} pkey={PROBE[set] ? set + palIdOf(t) : 's' + n} floors={floors} floorY={0} metal={1.2} />}
    </>
  );
};
