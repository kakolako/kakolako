// The cast. Markers: Timm (the repairman and pilot) has a red cap and blue overalls; Cook (the co-pilot) a brown jacket and green cap.
// Real people are drawn generically, no likeness; the owner, the painter, the truck man and the crowd are invented figures.
import { CharSpec } from './draw';
const BASE = { eyes: 'half', mouth: 'line', brow: 0, armL: 0.3, armR: 0.3, legL: 0.05, legR: -0.05, bendL: 20, bendR: 20 } as const;
export const TIMM: CharSpec = { ...BASE, outfit: 'overalls', coat: '#3A66A8', trousers: '#2C4C80', accent: '#E8E0CC', hat: 'workcap', hatCol: '#C8342A', headShape: 'squircle', headTilt: 0.03, bodyShape: 'barrel', hairStyle: 'side', hairCol: '#4A3224' };
export const COOK: CharSpec = { ...BASE, outfit: 'oilskin', coat: '#9A6434', trousers: '#4A4A44', accent: '#7A4C26', hat: 'workcap', hatCol: '#3E7A4A', headShape: 'egg', headTilt: -0.03, bodyShape: 'bean', hairStyle: 'forelock', hairCol: '#2A1E18' };
export const OWNER: CharSpec = { ...BASE, outfit: 'suit', coat: '#6A3E6A', trousers: '#4A2C4C', accent: '#F4EAD8', tie: '#E8B030', headShape: 'bean', headTilt: 0.04, bodyShape: 'stout', hairStyle: 'slick', hairCol: '#2A2220', mustache: true };
export const PAINTR: CharSpec = { ...BASE, outfit: 'overalls', coat: '#F4F0E4', trousers: '#E4DECE', accent: '#C8342A', hat: 'beanie', hatCol: '#E8A22C', headShape: 'round', headTilt: 0.05, bodyShape: 'bean', glasses: true };
export const DRIVER: CharSpec = { ...BASE, outfit: 'sweeper', coat: '#D86A4A', trousers: '#3A3A44', accent: '#B8543A', headShape: 'egg', headTilt: -0.04, bodyShape: 'bean', hairStyle: 'swept', hairCol: '#6A3E20' };
export const PUMPER: CharSpec = { ...BASE, outfit: 'overalls', coat: '#5A8A4A', trousers: '#446A38', accent: '#F0E8D0', hat: 'workcap', hatCol: '#F0E8D0', headShape: 'bean', headTilt: 0.04, bodyShape: 'barrel', mustache: true };
export const JUDGE: CharSpec = { ...BASE, outfit: 'suit', coat: '#4A5A6A', trousers: '#36424E', accent: '#F4EAD8', tie: '#B83428', hat: 'fedora', hatCol: '#5A4A3E', headShape: 'round', headTilt: -0.04, bodyShape: 'stout', glasses: true };
export const CROWD: CharSpec[] = [
  { ...BASE, outfit: 'sweeper', coat: '#D8A24A', trousers: '#4A4A54', accent: '#B8843A', headShape: 'egg', headTilt: 0.03, bodyShape: 'bean', hairStyle: 'bun', hairCol: '#8A4A24' },
  { ...BASE, outfit: 'suit', coat: '#3E7A7A', trousers: '#2E5A5A', accent: '#F4EAD8', tie: '#E8A22C', headShape: 'bean', headTilt: -0.04, bodyShape: 'barrel', hat: 'fedora', hatCol: '#8A6A4A' },
  { ...BASE, outfit: 'sweeper', coat: '#C8566A', trousers: '#4A3E50', accent: '#A84458', headShape: 'round', headTilt: 0.05, bodyShape: 'bell', hairStyle: 'curls', hairCol: '#E0B860' },
  { ...BASE, outfit: 'overalls', coat: '#7A5A8A', trousers: '#5A4468', accent: '#F0E8D0', headShape: 'squircle', headTilt: -0.05, bodyShape: 'barrel', hairStyle: 'side', hairCol: '#C8C6C0' },
];
