import type { EyePair, Point, Ring } from '../geometry';
import type { EmotionGroup, EmotionRaw, EyePose } from '../types';
import { centroid } from '../util';
import { normalizeRing } from './grok-rings';
import { type ExprEvent, type EyeSampler, keyed } from './keyed';
import { type Body, type BodyKey, monotone } from './pumpkin/curve';

const D = Math.PI / 180;
const ARCH_CURL = 0.2;
const ARCH_GAP = 0.68;
const ARCH_STEPS = 48;
const CAP_STEPS = 16;
const FOLD_STEPS = 12;
const FLAT_LOOK: Point = [14, 10];
const FLAT_SQUEEZE = 0.5;

export const MOVES_GROUP: EmotionGroup = { key: 'moves', name: 'Micro Moves' };

export interface MoveFace {
  calm: string;
  arc: string;
  dot: string;
  flat?: boolean;
}

type Slot = 'calm' | 'arc' | 'dot';
type EyeKey = [number, number, number];

interface Move {
  id: string;
  name: string;
  desc: string;
  duration: number;
  keys: BodyKey[];
  exprs: Array<[number, Slot, number]>;
  eyes?: EyeKey[];
}

function blink(at: number, open: [number, number] = [1, 1]): EyeKey[] {
  return [
    [at, ...open],
    [at + 60, open[0] * 1.06, 0.08],
    [at + 140, ...open],
  ];
}

export const HOP_LAND_MS = 1300;

export const HOP_KEYS: BodyKey[] = [
  [0, {}],
  [150, { scaleX: 1, scaleY: 1, y: 0 }],
  [250, { scaleX: 1.07, scaleY: 0.94, y: 2 }],
  [330, { scaleX: 0.97, scaleY: 1.09, y: -16, rotate: -3, pitch: 6 * D, turn: -2 * D }],
  [420, { scaleX: 0.99, scaleY: 1.04, y: -24, rotate: -7, pitch: 12 * D, turn: -6 * D }],
  [600, { scaleX: 1, scaleY: 1.01, y: -16, rotate: -13, pitch: 14 * D, turn: -9 * D }],
  [780, { scaleX: 1, scaleY: 1, y: -2, rotate: -17, pitch: 14 * D, turn: -10 * D }],
  [830, { scaleX: 1.06, scaleY: 0.9, y: 2, rotate: -15, pitch: 13 * D, turn: -8 * D }],
  [930, { scaleX: 0.98, scaleY: 1.06, y: -12, rotate: -6, pitch: 13 * D, turn: -3 * D }],
  [1010, { scaleX: 0.99, scaleY: 1.04, y: -20, rotate: 0, pitch: 13 * D, turn: 0 }],
  [1100, { scaleX: 0.99, scaleY: 1.03, y: -22, rotate: 9, pitch: 13 * D, turn: 7 * D }],
  [1240, { scaleX: 1, scaleY: 1, y: -8, rotate: 14, pitch: 12 * D, turn: 9 * D }],
  [HOP_LAND_MS, { scaleX: 1.06, scaleY: 0.91, y: 2, rotate: 12, pitch: 9 * D, turn: 6 * D }],
  [1420, { scaleX: 0.98, scaleY: 1.05, y: -16, rotate: 8, pitch: 9 * D, turn: 4 * D }],
  [1500, { scaleX: 1, scaleY: 1.02, y: -18, rotate: 6, pitch: 7 * D, turn: 2 * D }],
  [1700, { scaleX: 1.04, scaleY: 0.95, y: 1, rotate: 1, pitch: 4 * D, turn: 0 }],
  [1780, { scaleX: 1, scaleY: 1.02, y: -7, rotate: 0, pitch: 2 * D }],
  [1900, { scaleX: 1.02, scaleY: 0.97, y: 1, pitch: 0 }],
  [2000, { scaleX: 1, scaleY: 1.01, y: -4 }],
  [2080, { scaleX: 1, scaleY: 1, y: 0 }],
];

const HOP: Move = {
  id: '80',
  name: 'Happy Hop',
  desc: 'Eyes fold into happy ∩ arches, then it hops in place three times, leaning left, then right, then upright, and settles',
  duration: 2200,
  keys: HOP_KEYS,
  exprs: [
    [40, 'arc', 22],
    [HOP_LAND_MS + 200, 'calm', 14],
  ],
};

const SHRINK: Move = {
  id: '81',
  name: 'Shrink & Pop',
  desc: 'Eyes go to small dots as it shrinks and twists away, one eye smaller than the other, then pops back to full size',
  duration: 2200,
  keys: [
    [0, {}],
    [90, { scale: 1.03 }],
    [330, { scale: 0.7, rotate: -22, turn: 18 * D, pitch: 12 * D, y: 4 }],
    [900, { scale: 0.68, rotate: -26, turn: 22 * D, pitch: 14 * D }],
    [1100, { scale: 0.7, rotate: -18, turn: 12 * D }],
    [1300, { scale: 1.08, scaleX: 0.96, scaleY: 1.05, rotate: 4, turn: 0, pitch: 0, y: -4 }],
    [1420, { scale: 0.97, scaleX: 1.03, scaleY: 0.97, rotate: -1, y: 0 }],
    [1540, { scale: 1, scaleX: 1, scaleY: 1, rotate: 0 }],
  ],
  exprs: [
    [80, 'dot', 20],
    [1180, 'calm', 14],
  ],
};

const LOOK: Move = {
  id: '82',
  name: 'Look Around',
  desc: 'Eyes slide up to the right corner, back to the front, up to the left corner and down, the far eye narrowing as it turns',
  duration: 3700,
  keys: [
    [0, {}],
    [250, { turn: 24 * D, pitch: 18 * D, rotate: 4, x: 3 }],
    [800, {}],
    [1050, { turn: 0, pitch: 0, rotate: 0, x: 0 }],
    [1350, {}],
    [1600, { turn: -24 * D, pitch: 16 * D, rotate: -4, x: -3 }],
    [2150, {}],
    [2400, { turn: -6 * D, pitch: -22 * D, rotate: 0, x: 0, y: 2 }],
    [2900, {}],
    [3150, { turn: 0, pitch: 0, y: 0 }],
  ],
  exprs: [],
  eyes: [[0, 1, 1], ...blink(1150)],
};

const PEEK: Move = {
  id: '83',
  name: 'Peek Away',
  desc: 'Turns so far up and right that its eyes nearly slip over the edge, then swings back to the front with happy ∩ eyes',
  duration: 2700,
  keys: [
    [0, {}],
    [200, { turn: 12 * D, pitch: 10 * D }],
    [600, { turn: 46 * D, pitch: 38 * D, rotate: 6, x: 2 }],
    [1300, {}],
    [1550, { turn: 0, pitch: 4 * D, rotate: 0, x: 0, y: -6, scaleX: 0.97, scaleY: 1.04 }],
    [1700, { pitch: 0, y: 0, scaleX: 1.05, scaleY: 0.95 }],
    [1850, { scaleX: 1, scaleY: 1 }],
  ],
  exprs: [
    [1450, 'arc', 18],
    [2400, 'calm', 12],
  ],
};

const WOBBLE: Move = {
  id: '84',
  name: 'Wobble',
  desc: 'Rocks side to side like a toy that was tapped, its gaze swinging with each tilt, and slowly settles',
  duration: 2200,
  keys: [
    [0, {}],
    [220, { rotate: 16, turn: 10 * D, x: 4, scaleY: 0.98 }],
    [520, { rotate: -13, turn: -8 * D, x: -3 }],
    [800, { rotate: 9, turn: 5 * D, x: 2 }],
    [1060, { rotate: -5, turn: -3 * D, x: -1 }],
    [1300, { rotate: 2, turn: 1 * D, x: 0, scaleY: 1 }],
    [1500, { rotate: 0, turn: 0 }],
  ],
  exprs: [],
};

const DOWN: Move = {
  id: '85',
  name: 'Look Down',
  desc: 'Eyes drop to the bottom as it peers at its feet, blinks, then perks up with happy ∩ eyes',
  duration: 2600,
  keys: [
    [0, {}],
    [300, { pitch: -30 * D, turn: 6 * D, y: 3, scaleY: 0.97 }],
    [1100, {}],
    [1500, { pitch: 0, turn: 0, y: -5, scaleY: 1.04 }],
    [1650, { y: 0, scaleY: 1 }],
  ],
  exprs: [
    [1400, 'arc', 18],
    [2300, 'calm', 12],
  ],
  eyes: [[0, 1, 1], ...blink(900)],
};

const WIDE: Move = {
  id: '86',
  name: 'Wide Eyes',
  desc: 'Eyes stretch tall in surprise with a little jolt, hold, then blink twice and relax',
  duration: 2400,
  keys: [
    [0, {}],
    [120, { scaleX: 1.04, scaleY: 0.94 }],
    [260, { scaleX: 0.96, scaleY: 1.06, y: -6 }],
    [420, { scaleX: 1, scaleY: 1, y: 0 }],
  ],
  exprs: [],
  eyes: [[0, 1, 1], [260, 1.1, 1.35], ...blink(1300, [1.1, 1.35]), ...blink(1520, [1.1, 1.35]), [1900, 1, 1]],
};

const MOVES: Move[] = [HOP, SHRINK, LOOK, PEEK];

const LIVELY_GAP = 500;

function chain(id: string, name: string, desc: string, parts: Move[]): Move {
  const out: Move = { id, name, desc, duration: 0, keys: [], exprs: [], eyes: [] };
  for (const m of parts) {
    const at = out.duration;
    out.keys.push(...m.keys.map(([t, b]): BodyKey => [at + t, b]));
    out.exprs.push(...m.exprs.map(([t, s, v]): [number, Slot, number] => [at + t, s, v]));
    out.eyes?.push(...(m.eyes ?? [[0, 1, 1]]).map(([t, x, y]): EyeKey => [at + t, x, y]));
    out.duration = at + m.duration + LIVELY_GAP;
  }
  return out;
}

const LIVELY = chain(
  '87',
  'Lively',
  'Never sits still: hops, looks around, shrinks and pops, wobbles, peeks away and looks down, one after another on a loop',
  [HOP, LOOK, SHRINK, WOBBLE, PEEK, WIDE, DOWN],
);

function eyeScale(keys: EyeKey[]): (at: number) => [number, number] {
  const x = monotone(keys.map(([t, v]) => [t, v]));
  const y = monotone(keys.map(([t, , v]) => [t, v]));
  return (at) => [x(at), y(at)];
}

function sampler(m: Move, flat: boolean): EyeSampler | undefined {
  const scale = m.eyes?.length ? eyeScale(m.eyes) : null;
  if (!flat && !scale) return undefined;
  return (at: number, b: Body) => {
    const [sx, sy] = scale ? scale(at) : [1, 1];
    if (!flat) return { both: { scaleX: sx, scaleY: sy } };
    const lookX = Math.sin(b.turn) * FLAT_LOOK[0];
    const lookY = -Math.sin(b.pitch) * FLAT_LOOK[1];
    const squeeze = 1 - FLAT_SQUEEZE * Math.abs(Math.sin(b.turn));
    const eye = (far: boolean): Partial<EyePose> => ({
      lookX,
      lookY,
      scaleX: sx * (far ? squeeze : 1),
      scaleY: sy,
    });
    return { left: eye(b.turn < 0), right: eye(b.turn > 0) };
  };
}

export function microMoves(face: MoveFace): EmotionRaw[] {
  return [...MOVES, LIVELY].map((m) =>
    keyed(
      { id: m.id, name: m.name, desc: m.desc, group: MOVES_GROUP.key },
      m.duration,
      [...m.keys, [m.duration, {}]],
      m.exprs.map(([at, slot, speed]): ExprEvent => [at, face[slot], speed]),
      face.calm,
      sampler(m, face.flat ?? false),
    ),
  );
}

function bounds(ring: Ring): { w: number; h: number } {
  const xs = ring.map((p) => p[0]);
  const ys = ring.map((p) => p[1]);
  return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}

function sweep(c: Point, r: number, from: number, to: number, steps: number): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)] as Point;
  });
}

interface Capsule {
  mid: Point;
  heading: number;
  bend: number;
  length: number;
  thick: number;
}

function archCapsule(eye: Ring, gap: number): Capsule {
  const [cx, cy] = centroid(eye);
  const { w, h } = bounds(eye);
  const width = Math.min(0.63 * (w + h), ARCH_GAP * gap);
  const t = 0.34 * width;
  const r = (width - t) / 2;
  const tall = r * (1 + Math.sin(ARCH_CURL)) + t;
  const bend = Math.PI + 2 * ARCH_CURL;
  return {
    mid: [cx, cy - 0.08 * h + tall / 2 - 2 * r - t / 2],
    heading: 0,
    bend,
    length: r * bend,
    thick: t,
  };
}

function pillCapsule(eye: Ring): Capsule {
  const [cx, cy] = centroid(eye);
  let xx = 0;
  let yy = 0;
  let xy = 0;
  for (const [x, y] of eye) {
    xx += (x - cx) ** 2;
    yy += (y - cy) ** 2;
    xy += (x - cx) * (y - cy);
  }
  const axis = 0.5 * Math.atan2(2 * xy, xx - yy);
  const heading = Math.sin(axis) < 0 ? axis + Math.PI : axis;
  const along = eye.map(([x, y]) => (x - cx) * Math.cos(heading) + (y - cy) * Math.sin(heading));
  const across = eye.map(([x, y]) => (y - cy) * Math.cos(heading) - (x - cx) * Math.sin(heading));
  const thick = Math.max(...across) - Math.min(...across);
  const full = Math.max(...along) - Math.min(...along);
  return { mid: [cx, cy], heading, bend: 0, length: Math.max(full - thick, 0.01), thick };
}

function capsuleRing({ mid, heading, bend, length, thick }: Capsule): Ring {
  const k = bend / length;
  const at = (s: number): Point =>
    Math.abs(k) < 1e-6
      ? [mid[0] + s * Math.cos(heading), mid[1] + s * Math.sin(heading)]
      : [
          mid[0] + (Math.sin(heading + k * s) - Math.sin(heading)) / k,
          mid[1] - (Math.cos(heading + k * s) - Math.cos(heading)) / k,
        ];
  const side = (s: number, d: number): Point => {
    const p = at(s);
    const a = heading + k * s + Math.PI / 2;
    return [p[0] + d * Math.cos(a), p[1] + d * Math.sin(a)];
  };
  const cap = (s: number, from: number): Point[] => {
    const p = at(s);
    return Array.from({ length: CAP_STEPS + 1 }, (_, i) => {
      const a = from - (Math.PI * i) / CAP_STEPS;
      return [p[0] + (thick / 2) * Math.cos(a), p[1] + (thick / 2) * Math.sin(a)] as Point;
    });
  };
  const half = length / 2;
  const span = (from: number, to: number, d: number): Point[] =>
    Array.from({ length: ARCH_STEPS + 1 }, (_, i) => side(from + ((to - from) * i) / ARCH_STEPS, d));
  return [
    ...span(-half, half, thick / 2),
    ...cap(half, heading + k * half + Math.PI / 2),
    ...span(half, -half, -thick / 2),
    ...cap(-half, heading - k * half - Math.PI / 2),
  ];
}

function arch(eye: Ring, gap: number): Ring {
  return capsuleRing(archCapsule(eye, gap));
}

function folds(eye: Ring, gap: number, inward: number): Ring[] {
  const from = pillCapsule(eye);
  const to = archCapsule(eye, gap);
  const end = inward > 0 ? { ...to, heading: 0 } : { ...to, heading: Math.PI, bend: -to.bend };
  return Array.from({ length: FOLD_STEPS }, (_, i) => {
    const u = (i + 1) / (FOLD_STEPS + 1);
    const e = u * u * (3 - 2 * u);
    return capsuleRing({
      mid: [from.mid[0] + (end.mid[0] - from.mid[0]) * e, from.mid[1] + (end.mid[1] - from.mid[1]) * e],
      heading: from.heading + (end.heading - from.heading) * e,
      bend: end.bend * e,
      length: from.length + (end.length - from.length) * e,
      thick: from.thick + (end.thick - from.thick) * e,
    });
  });
}

function dot(eye: Ring): Ring {
  const c = centroid(eye);
  const { w, h } = bounds(eye);
  const big = Math.max(w, h);
  const r = Math.min(big, Math.max(1.2 * Math.min(w, h), 0.55 * big)) / 2;
  return sweep(c, r, 0, 2 * Math.PI, ARCH_STEPS * 2).slice(0, -1);
}

export function moveEyes(calm: EyePair): Record<string, EyePair> {
  const [a, b] = calm.map(centroid) as [Point, Point];
  const gap = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const fit = (make: (eye: Ring, i: number) => Ring): EyePair =>
    calm.map((eye, i) => normalizeRing(make(eye, i), eye.length, false)) as EyePair;
  const inward = (i: number): number => ((i === 0) === a[0] <= b[0] ? 1 : -1);
  const steps = calm.map((eye, i) => folds(eye, gap, inward(i)));
  const fold = Array.from({ length: FOLD_STEPS }, (_, k) => fit((_eye, i) => steps[i]?.[k] as Ring));
  return {
    arc: fit((eye) => arch(eye, gap)),
    dot: fit(dot),
    ...Object.fromEntries(fold.map((pair, k) => [`fold${k}`, pair])),
    ...Object.fromEntries(fold.map((_, k) => [`unfold${k}`, fold[FOLD_STEPS - 1 - k] as EyePair])),
  };
}
