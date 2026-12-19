// A light a set hands to the Scene: a lamp (pos) or the sun/moon (dir points TOWARD it, at = the shadow box centre).
// i is the three.js intensity; cardI (optional) is what the character cards get, when it should differ.
export type V3 = [number, number, number];
export type Fx = { pos?: V3; dir?: V3; at?: V3; box?: number; col: string; i: number; cardI?: number; rim?: number; shadow?: boolean; cardCol?: string };
