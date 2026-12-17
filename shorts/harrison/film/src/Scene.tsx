// LOCKED LIGHT via the light kit (references/light-kit/LIGHT.md). Every shot has a light the viewer can see: the window, the bench
// candle and the lantern (workshop), the candelabra, the Moon or the sun in the tall windows (hall), the hanging lantern and the stern
// windows (cabin), the stern lanterns, the Moon or the dawn (sea), the hot jewel-lit glow inside the watch.
// Each light glows, lights and rims the cards and casts shadows; the grade, bloom and depth of field are LightPost.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getInputProps } from 'remotion';
import { V3, camAt, palette, clamp, shotNo, setOf, palIdOf } from './cues';

// one room probe per set and lighting state, at a spot checked to be clear of every surface and beam
const PROBE: Partial<Record<string, V3>> = { hall: [200.55, 1.15, -1.45], shop: [100.2, 1.35, -1.15], cabin: [300.0, 1.3, -1.0] };
import { Actor } from './cast';
import { castLook } from './lookmotion';
import { charTexture, setFrame, setLook, CW, CH, PX, OY as CANVAS_OY, FEET } from './draw';
import { setRimLights, lightSide } from './rimcard';
import { LitCard, LightPost, setCardLights, CardLight } from './lightkit';
import { AuditPass, AUDIT } from './audit';
import { Shop, shopFx } from './shop';
import { Hall, hallFx } from './hall';
import { Cabin, cabinFx } from './cabin';
import { Sea, seaFx } from './sea';
import { Watch, watchFx } from './watch';

const Setup: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera } = useThree();
  const pal = palette(t);
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = pal.exp;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; }, [gl, scene]);
  scene.environmentIntensity = 0.12;
  const c = camAt(t);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...c.p); cam.up.set(0, 1, 0); cam.lookAt(...c.l); cam.rotateZ(c.r);
  cam.near = c.near; cam.far = 1200; cam.fov = c.f; cam.updateProjectionMatrix();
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

export const Scene: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  setFrame(frame);
  setLook('locked', false);
  const pal = palette(t), c = camAt(t), n = shotNo(t), set = setOf(t);
  const dbg = (getInputProps() as { dbg?: string }).dbg ?? '';
  const actors = dbg.includes('noactors') ? [] : castLook(t, c.p);
  const fx = set === 'shop' ? shopFx(t) : set === 'hall' ? hallFx(t) : set === 'cabin' ? cabinFx(t) : set === 'sea' ? seaFx(t) : watchFx(t);
  const pts = fx.slice(0, 4);
  const card: CardLight[] = pts.map((l) => ({ pos: l.pos, col: l.col, i: l.i, rim: l.rim ?? 0, cardCol: l.cardCol }));
  AUDIT.actors = actors;
  const lead = actors[0];
  setCardLights(card, { amb: pal.amb, ambI: pal.ambI, at: lead?.pos ?? c.l, level: pal.level });
  setRimLights(pts.map((l, i) => ({ pos: l.pos, col: l.col, s: l.i * 0.35, shadow: i === 0 })));
  const audit = (getInputProps() as { audit?: boolean }).audit;
  const floors = dbg.includes('nofloor') ? [] : set === 'hall' ? ['hallFloor'] : set === 'cabin' ? ['cabFloor'] : set === 'watch' ? ['plate'] : [];
  const floorY = 0;
  return (
    <>
      <Setup t={t} />
      <color attach="background" args={[pal.bg]} />
      <fog attach="fog" args={[pal.fog, pal.fogNear, pal.fogFar]} />
      <hemisphereLight args={[pal.hemiTop, pal.hemiBot, pal.hemi]} />
      {pts.map((l, i) => <pointLight key={'pl' + i} position={l.pos} intensity={l.i} color={l.col} decay={2} distance={0} castShadow={!!l.shadow}
        shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0015} shadow-radius={3} shadow-camera-near={0.05} shadow-camera-far={40} />)}
      {set === 'shop' && <Shop t={t} cam={c.p} actors={actors} />}
      {set === 'hall' && !dbg.includes('noset') && <Hall t={t} cam={c.p} actors={actors} />}
      {set === 'cabin' && <Cabin t={t} cam={c.p} actors={actors} />}
      {set === 'sea' && <Sea t={t} cam={c.p} actors={actors} />}
      {set === 'watch' && <Watch t={t} cam={c.p} actors={actors} />}
      {actors.map((a) => <Char key={a.id} a={a} cam={c.p} />)}
      {actors.filter((a) => !a.seated).map((a) => <Contact key={'c' + a.id} a={a} />)}
      {audit ? <AuditPass frame={frame} /> : dbg.includes('nopost') ? null : <LightPost fd={c.fd} ap={c.ap} bloom={pal.bloom} expo={pal.exp} probe={PROBE[set] ?? c.p} pkey={PROBE[set] ? set + palIdOf(t) : 's' + n} floors={floors} floorY={floorY} metal={1.2} />}
    </>
  );
};
