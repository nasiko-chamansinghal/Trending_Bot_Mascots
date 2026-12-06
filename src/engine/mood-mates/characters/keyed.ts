import type { EmotionRaw, PoseSpec, SequenceFrameSpec } from '../types';
import { type Body, type BodyKey, track } from './pumpkin/curve';

const STEP = 1000 / 30;

export type ExprEvent = [number, string, number];

export type EyeSampler = (at: number, body: Body) => PoseSpec['eyes'];

export interface KeyedMeta extends Pick<EmotionRaw, 'id' | 'name' | 'desc' | 'group'> {
  aura?: string;
}

export function keyed(
  { aura, ...meta }: KeyedMeta,
  duration: number,
  keys: BodyKey[],
  exprs: ExprEvent[],
  start: string,
  eyes?: EyeSampler,
): EmotionRaw {
  const body = track(keys);
  const times = new Set<number>();
  for (let t = 0; t <= duration; t += STEP) times.add(Math.round(t));
  times.add(duration);
  for (const [at] of keys) if (at <= duration) times.add(Math.round(at));
  for (const [at] of exprs) times.add(Math.round(at));
  const sorted = [...times].sort((a, b) => a - b);
  const frames: SequenceFrameSpec[] = sorted.map((at) => {
    const b = body(at);
    const e = exprs.find((x) => Math.round(x[0]) === at);
    return {
      at,
      body: { ...b, breathe: 0 },
      ...(eyes ? { eyes: eyes(at, b) } : {}),
      ...(e ? { expr: e[1], exprSpeed: e[2] } : {}),
    };
  });
  const first = frames[0] as SequenceFrameSpec;
  if (!first.expr) {
    first.expr = start;
    first.exprSpeed = 14;
  }
  return {
    ...meta,
    bare: true,
    gaze: false,
    transition: 300,
    blinkMs: null,
    pool: [start],
    body: { ...body(0), breathe: 0, ...(aura ? { aura } : {}) },
    sequence: { settle: 'hold', interp: 'linear', frames, loopFrom: 0 },
  };
}
