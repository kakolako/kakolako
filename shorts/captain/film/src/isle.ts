// the shape of the model island (shared by the set and the cast)
import { ISLE, smooth } from './cues';
export const nz = (x: number, z: number) => Math.sin(x * 1.9 + 0.4) * Math.sin(z * 1.7 + 1.1) * 0.5 + Math.sin(x * 4.3 + z * 3.1) * 0.25 + Math.sin(x * 9.1 - z * 7.7) * 0.1;
export const isleY = (x: number, z: number) => { const a = Math.atan2(z - 5.6, x - 3.0), R = 3.0 + 0.45 * Math.sin(a * 3 + 1) + 0.25 * Math.sin(a * 5 + 2), d = Math.hypot(x - 3.0, z - 5.6) / R, bay = Math.exp(-(((x - ISLE[0] + 0.2) / 0.55) ** 2 + ((z - ISLE[2] + 0.4) / 0.5) ** 2)); const k = smooth((1 - d) / 0.55); return -0.25 + k * (0.42 + 1.05 * smooth((1 - d) / 0.9) + 0.2 * nz(x, z) * k) - bay * 0.4; };
