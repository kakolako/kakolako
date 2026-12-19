// npx tsx tools/proj.ts <time s> x,y,z [x,y,z ...]  -> where each world point lands in the 1080x1920 frame (px), or "behind"
import * as THREE from 'three';
import { camAt } from '../src/cues';
const t = Number(process.argv[2]); const c: any = camAt(t);
const cam = new THREE.PerspectiveCamera(c.f, 1080 / 1920, 0.01, 5000);
cam.position.set(...(c.p as [number, number, number])); cam.lookAt(...(c.l as [number, number, number])); if (c.r) cam.rotateZ(c.r); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
console.log('cam', c.p.map((v: number) => v.toFixed(2)).join(','), 'look', c.l.map((v: number) => v.toFixed(2)).join(','), 'f', c.f.toFixed(1));
for (const a of process.argv.slice(3)) { const [x, y, z] = a.split(',').map(Number); const v = new THREE.Vector3(x, y, z).project(cam); const ok = v.z < 1; console.log(a.padEnd(22), ok ? `${Math.round((v.x + 1) * 540)} , ${Math.round((1 - v.y) * 960)}` : 'behind'); }
