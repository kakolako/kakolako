import { WebGLRenderer, Scene, PerspectiveCamera, LinearSRGBColorSpace, Texture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, ColorManagement } from 'three';
import { env } from '../env.js';

ColorManagement.enabled = false;

/**
 * One fixed canvas behind the page. The camera is set so that at z = 0 one world unit is one CSS pixel
 * (x right, y up from the top-left corner), which lets meshes follow DOM boxes exactly.
 */
export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.r = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.r.outputColorSpace = LinearSRGBColorSpace; // shaders write display values themselves
    this.r.autoClear = false;
    this.r.setClearColor(0, 0);
    this.scene = new Scene();
    this.cam = new PerspectiveCamera(30, 1, 10, 6000);
    this.items = new Set();
    this.world = null; // full-screen 3D scene drawn first (the threads)
    this.mouse = { x: -1e4, y: -1e4, vx: 0, vy: 0 };
    this.time = 0; this.dt = 0.016; this.vel = 0; this.dirty = true;
    this.max = env.dpr || Math.min(devicePixelRatio || 1, env.touch ? 1.6 : 1.75);
    this.dpr = this.max; this.slow = 0; this.count = 0;
    this.resize();
  }

  resize() {
    this.w = this.canvas.clientWidth; this.h = this.canvas.clientHeight;
    this.r.setPixelRatio(this.dpr);
    this.r.setSize(this.w, this.h, false);
    const dist = 1600;
    this.cam.fov = (2 * Math.atan(this.h / 2 / dist) * 180) / Math.PI;
    this.cam.aspect = this.w / this.h;
    this.cam.position.set(this.w / 2, -this.h / 2, dist);
    this.cam.updateProjectionMatrix();
    for (const i of this.items) i.resize?.(this);
    this.world?.resize(this);
    this.dirty = true;
  }

  add(item) { this.items.add(item); if (item.mesh) this.scene.add(item.mesh); return item; }

  remove(item) {
    this.items.delete(item);
    item.mesh?.traverse((o) => { if (!item.keepGeometry) o.geometry?.dispose(); o.material?.dispose?.(); });
    if (item.mesh) this.scene.remove(item.mesh);
    item.dispose?.();
    this.dirty = true;
  }

  clearItems() { for (const i of [...this.items]) this.remove(i); this.world?.dispose(); this.world = null; }

  render(dt) {
    this.dt = dt; this.time += dt;
    let busy = false;
    for (const i of this.items) if (i.update(this)) busy = true;
    const world = this.world?.update(this);
    if (busy || world || this.dirty) {
      this.r.setScissorTest(false);
      this.r.clear();
      if (world) this.world.render(this);
      this.r.render(this.scene, this.cam);
      this.dirty = busy || world;
      this.pace(dt);
    }
  }

  /** Lowers the resolution a step when the device cannot keep up. */
  pace(dt) {
    if (env.dpr || document.hidden) return;
    this.count++;
    if (dt > 0.026) this.slow++;
    if (this.count < 90) return;
    if (this.slow > 45 && this.dpr > 0.8) { this.dpr = Math.max(0.8, this.dpr * 0.8); this.resize(); }
    this.count = 0; this.slow = 0;
  }
}

const cache = new Map();
/** Loads a photo as a texture. Colours stay exactly as in the file. */
export function texture(url, stage) {
  if (!cache.has(url)) {
    cache.set(url, (async () => {
      const img = new Image();
      img.crossOrigin = 'anonymous'; img.decoding = 'async';
      img.src = url;
      await img.decode();
      const t = new Texture(img);
      t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4;
      t.needsUpdate = true;
      stage.r.initTexture(t);
      return t;
    })());
  }
  return cache.get(url);
}
export const imgUrl = (name, big) => `${env.base}img/${name}${big ? '' : '-s'}.webp`;
/** Frees all photo textures. Called between pages; the browser cache makes loading them again quick. */
export function forgetTextures() { for (const p of cache.values()) p.then((t) => t.dispose()).catch(() => {}); cache.clear(); }
