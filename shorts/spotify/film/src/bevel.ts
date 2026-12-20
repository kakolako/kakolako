// v2 look: furniture and props get softly bevelled edges (walls, floors and paper-thin pieces stay plain boxes)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const BOXG = new Map<string, THREE.BufferGeometry>();
export const boxGeo = (s: [number, number, number]) => {
  const k = s.map((v) => v.toFixed(4)).join(',');
  let g = BOXG.get(k);
  if (!g) {
    const lo = Math.min(...s), hi = Math.max(...s), rad = Math.min(0.025, lo * 0.2);
    g = hi > 2.5 || rad < 0.003 ? new THREE.BoxGeometry(...s) : new RoundedBoxGeometry(s[0], s[1], s[2], 3, rad);
    BOXG.set(k, g);
  }
  return g;
};
