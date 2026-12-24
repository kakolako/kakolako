// skies and the sun or the moon for each palette
import React from 'react';
import { V3, PalId, palIdOf } from './cues';
import { Sky, Orb, SkyLook } from './sky';
import type { Fx } from './fx';
const K = (o: Partial<SkyLook>): SkyLook => ({ zen: '#4A94DC', hor: '#DCE8EC', low: '#D8D8D0', cloud: '#D0D8E2', cloudLit: '#FFFFFF', glow: '#403C30', ld: [0.45, 0.62, 0.6], cover: 0.36, stars: 0, ...o });
export const SKY: Record<PalId, SkyLook> = {
  day: K({ zen: '#4A90D0', hor: '#F0E4CC', low: '#E2D2B8', cover: 0.34, ld: [0.5, 0.62, 0.55] }),
  clear: K({}),
  neon: K({ zen: '#2A2462', hor: '#E07A78', low: '#7A4A74', cloud: '#5A3E7C', cloudLit: '#F09A90', glow: '#8A3A48', ld: [-0.5, 0.1, -0.86], cover: 0.45, stars: 0.4 }),
  floor: K({}),
  night: K({ zen: '#0A1130', hor: '#2C3C78', low: '#1C2850', cloud: '#18224A', cloudLit: '#5A6CB0', glow: '#1E2850', ld: [0.42, 0.45, -0.78], cover: 0.3, stars: 1 }),
  dark: K({ zen: '#0A1130', hor: '#2C3C78', low: '#1C2850', cloud: '#18224A', cloudLit: '#5A6CB0', glow: '#1E2850', ld: [0.6, 0.5, 0.62], cover: 0.3, stars: 1 }),
  predawn: K({ zen: '#6A74B0', hor: '#F8BCA0', low: '#D09CA0', cloud: '#A088AC', cloudLit: '#FFD8C0', glow: '#8A4A28', ld: [0.8, 0.3, 0.5], cover: 0.4, stars: 0.15 }),
  gold: K({ zen: '#6A80BC', hor: '#FFC68C', low: '#F0B888', cloud: '#B0808C', cloudLit: '#FFD8A0', glow: '#A85A20', ld: [-0.42, 0.17, -0.89], cover: 0.42, stars: 0 }),
  whatif: K({ zen: '#5A2A38', hor: '#F07A50', low: '#A85848', cloud: '#7A3038', cloudLit: '#FFA070', glow: '#A83A18', ld: [0.5, 0.35, 0.7], cover: 0.5, stars: 0 }),
};
const SUN: Record<PalId, [string, number, V3?]> = { day: ['#FFF0D4', 2.7], clear: ['#FFF4E0', 2.6], neon: ['#FF9A88', 0.9, [0.35, 0.5, 0.8]], floor: ['#FFF', 0], night: ['#98ACF4', 0.95, [0.5, 0.55, 0.66]], dark: ['#98ACF4', 0.9], predawn: ['#FFC4A0', 2.1], gold: ['#FFC480', 2.1], whatif: ['#FF9868', 2.0] };
export const Heaven: React.FC<{ t: number; cam: V3 }> = ({ t, cam }) => { const id = palIdOf(t), k = SKY[id]; return <><Sky t={t} cam={cam} look={k} />{id === 'night' && <Orb cam={cam} dir={k.ld} col="#F2F0E4" r={46} glow={8} />}{id === 'gold' && <Orb cam={cam} dir={k.ld} col="#FFE8B8" r={90} glow={8} />}</>; };
export const sunFx = (t: number, at: V3, box: number): Fx => { const id = palIdOf(t), [col, i, dir] = SUN[id], d = dir ?? SKY[id].ld, q = Math.hypot(...d); return { dir: [d[0] / q, d[1] / q, d[2] / q], at, box, col, i, rim: id === 'night' || id === 'dark' ? 1.6 : 1.1, shadow: true }; };
