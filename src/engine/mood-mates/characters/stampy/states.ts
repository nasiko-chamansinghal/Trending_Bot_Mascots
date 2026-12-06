import { lerpColor } from '../../../shared/math';
import { type LoopPose, loopEmotion } from '../../loop';
import { easeOutBack, frac, smooth, span } from '../../motion';
import type { EmotionGroup, EmotionRaw, PropDef } from '../../types';
import { STAMPY_PALETTE } from './palette';

const C = STAMPY_PALETTE.states;
const FEET = 100;
const EYE = '@eye';

export const STATE_GROUPS: EmotionGroup[] = [{ key: 'video', name: 'Video States' }];

export const STATE_PROPS: PropDef[] = [
  { id: 'box1', kind: 'box', color: 'body', radius: 0.12 },
  { id: 'dA', kind: 'box', color: '#8F9A8C', radius: 0.5 },
  { id: 'dB', kind: 'box', color: '#8F9A8C', radius: 0.5 },
  { id: 'dC', kind: 'box', color: '#8F9A8C', radius: 0.5 },
  { id: 'bubble', kind: 'bubble', color: 'body', dotColor: 'eye' },
];

function hop(t: number, period: number, height: number) {
  const u = frac(t / period);
  if (u < 0.14) {
    const k = Math.sin((u / 0.14) * Math.PI);
    return { y: 0, sx: 1 + 0.07 * k, sy: 1 - 0.09 * k, air: 0, phase: u };
  }
  const a = (u - 0.14) / 0.86;
  const up = 4 * a * (1 - a);
  const stretch = Math.max(0, 1 - a * 3) * 0.05 + Math.max(0, a * 3 - 2) * 0.03;
  return { y: -height * up, sx: 1 - stretch, sy: 1 + stretch, air: up, phase: u };
}

function cycleColor(t: number, period: number): string {
  const u = frac(t / period);
  const stops = [C.base, '#A9C495', C.mauve, C.blush, C.blush, '#BED69C', C.base];
  const pos = u * (stops.length - 1);
  const i = Math.min(Math.floor(pos), stops.length - 2);
  return lerpColor(stops[i] as string, stops[i + 1] as string, smooth(pos - i));
}

const CYCLE_MS = 2000;
const HOP_SCALE = 0.86;

function colourCycle(t: number): LoopPose {
  const h = hop(t, CYCLE_MS / 3, 26);
  return {
    body: {
      color: cycleColor(t, CYCLE_MS),
      scale: HOP_SCALE,
      y: FEET * (1 - HOP_SCALE) + h.y,
      scaleX: h.sx,
      scaleY: h.sy,
    },
    eyes: { both: { color: EYE } },
  };
}

function colourCycleExpr(t: number): string {
  const second = t >= CYCLE_MS / 3 && t < (2 * CYCLE_MS) / 3;
  const u = frac(t / (CYCLE_MS / 3));
  if (second && u > 0.48 && u < 0.53) return 'lidDrop';
  if (second && u >= 0.53 && u < 0.58) return 'closed';
  if (second && u >= 0.58 && u < 0.63) return 'squash';
  return 'calm';
}

const PUSH_MS = 1400;
const PUSH_SCALE = 0.7;

function pusher(t: number): LoopPose {
  const u = frac(t / PUSH_MS);
  const shove = u < 0.35 ? smooth(u / 0.35) : 1 - smooth((u - 0.35) / 0.65);
  const s = PUSH_SCALE;
  const x = -30 + 5 * shove;
  const props: Record<string, number> = {
    box1X: 186 + 6 * shove,
    box1Y: 120 + FEET - 25,
    box1W: 50,
    box1H: 50,
    box1O: 1,
  };
  ['dA', 'dB', 'dC'].forEach((id, i) => {
    const p = frac(u - i / 3);
    props[`${id}X`] = 52 - 26 * p;
    props[`${id}Y`] = 120 + FEET - 6 - 18 * p;
    props[`${id}W`] = 7 + 9 * p;
    props[`${id}H`] = 7 + 9 * p;
    props[`${id}O`] = 0.75 * Math.sin(Math.PI * p);
  });
  return {
    body: {
      color: '@base',
      scale: s,
      x,
      y: FEET * (1 - s),
      rotate: 10 + 3 * shove,
      scaleX: 1 + 0.03 * shove,
      scaleY: 1 - 0.03 * shove,
    },
    eyes: { both: { color: EYE } },
    props,
  };
}

const TYPE_MS = 3200;
const TYPE_SCALE = 0.8;

function bump(t: number, start: number, period: number, offset: number): number {
  if (t < start) return 0;
  const q = frac((t - start - offset) / period);
  return q < 0.45 ? Math.sin((Math.PI * q) / 0.45) : 0;
}

function typing(t: number): LoopPose {
  const s = TYPE_SCALE;
  const lift = Math.sin(span(t, 1200, 2000) * Math.PI) * 4;
  const size = t < 2700 ? easeOutBack(span(t, 120, 420)) : 1 - span(t, 2700, 2900) ** 2;
  const props: Record<string, number> = {
    bubbleX: 196,
    bubbleY: 34,
    bubbleW: 60 * size,
    bubbleH: 40 * size,
    bubbleO: size > 0.01 ? 1 : 0,
    bubbleR: 3.8 * size,
  };
  for (let i = 0; i < 3; i++) {
    const b = t < 2700 ? bump(t, 420, 840, i * 140) : 0;
    props[`bubbleD${i}`] = -3 * b * size;
    props[`bubbleP${i}`] = 0.35 + 0.65 * b;
  }
  return {
    body: {
      color: '@base',
      scale: s,
      x: -14,
      y: FEET * (1 - s) - lift,
      rotate: -1.5 * Math.sin((2 * Math.PI * t) / TYPE_MS),
    },
    eyes: { both: { color: EYE } },
    props,
  };
}

function typingExpr(t: number): string {
  if (t > 600 && t < 2500) return 'lookUp';
  return 'calm';
}

export const STAMPY_STATES: EmotionRaw[] = [
  loopEmotion(
    {
      id: '50',
      name: 'Colour Cycle',
      desc: 'Hops in place as its colour drifts green, grey, pink and back, blinking at the top of a hop',
    },
    {
      duration: CYCLE_MS,
      poster: 1000,
      expr: 'calm',
      pose: colourCycle,
      exprAt: colourCycleExpr,
      exprSpeed: 34,
    },
  ),
  loopEmotion(
    {
      id: '52',
      name: 'Pusher',
      desc: 'Leans in with a lopsided glare and shoves a box along, kicking up little dust puffs',
    },
    { duration: PUSH_MS, poster: 450, expr: 'push', pose: pusher },
  ),
  loopEmotion(
    {
      id: '53',
      name: 'Typing',
      desc: 'A speech bubble pops up with three bouncing dots while the eyes glance up at it',
    },
    { duration: TYPE_MS, poster: 1500, expr: 'calm', pose: typing, exprAt: typingExpr, exprSpeed: 10 },
  ),
];
