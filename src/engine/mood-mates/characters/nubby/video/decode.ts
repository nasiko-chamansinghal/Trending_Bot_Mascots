import type { EmotionRaw, EyePose, SequenceFrameSpec } from '../../../types';
import { NUBBY_PALETTE } from '../palette';
import { type BodyFrame, fitFactor, scaleAboutFeet } from './layout';

type EyeKey = [number, number, number, number, number];
type Key = [
  number,
  string,
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  EyeKey,
  EyeKey,
  string | null,
  Record<string, number> | null,
];

export interface VideoData {
  fps: number;
  loopFrom?: number;
  frames: Key[];
}

type BodySpec = BodyFrame & { color: string };
type EyeSpec = Pick<EyePose, 'x' | 'y' | 'scaleX' | 'scaleY' | 'rotate' | 'color'>;

interface Frame {
  at: number;
  body: BodySpec;
  left: EyeSpec;
  right: EyeSpec;
  expr?: string;
}

export interface VideoOptions {
  from?: number;
  posterIndex: number;
}

const VIDEO_SCALE = 0.92;
const EXPR_SPEED = 100;

function eye(e: EyeKey): EyeSpec {
  return { x: e[0], y: e[1], scaleX: e[2], scaleY: e[3], rotate: e[4], color: NUBBY_PALETTE.eye };
}

function decode(data: VideoData, options: VideoOptions): { frames: Frame[]; loopFrom: number } {
  const from = options.from ?? 0;
  const t0 = (data.frames[from] as Key)[0];
  let entryExpr = 'calm';
  for (let i = 0; i <= from; i++) entryExpr = (data.frames[i] as Key)[11] || entryExpr;
  const raw: Frame[] = data.frames.slice(from).map((k, j) => {
    const expr = j === 0 ? entryExpr : k[11];
    return {
      at: k[0] - t0,
      body: {
        color: k[1],
        scale: k[3] / VIDEO_SCALE,
        scaleX: k[4],
        scaleY: k[5],
        rotate: k[6],
        x: k[7] / VIDEO_SCALE,
        y: k[8] / VIDEO_SCALE,
      },
      left: eye(k[9]),
      right: eye(k[10]),
      ...(expr ? { expr } : {}),
    };
  });
  const k = fitFactor(raw.map((f) => f.body));
  return {
    frames: raw.map((f) => ({ ...f, body: scaleAboutFeet(f.body, k) })),
    loopFrom: Math.max(0, (data.loopFrom ?? 0) - t0),
  };
}

function exprAt(frames: Frame[], index: number): string {
  let expr = 'calm';
  for (let i = 0; i <= index; i++) expr = (frames[i] as Frame).expr || expr;
  return expr;
}

function toSpec(f: Frame): SequenceFrameSpec {
  return {
    at: f.at,
    body: f.body,
    eyes: { left: f.left, right: f.right },
    ...(f.expr ? { expr: f.expr, exprSpeed: EXPR_SPEED } : {}),
  };
}

export function videoEmotion(
  meta: Pick<EmotionRaw, 'id' | 'name' | 'desc'>,
  data: VideoData,
  options: VideoOptions,
): EmotionRaw {
  const { frames, loopFrom } = decode(data, options);
  const posterIndex = options.posterIndex - (options.from ?? 0);
  const poster = frames[posterIndex] as Frame;
  return {
    ...meta,
    group: 'video',
    bare: true,
    gaze: false,
    transition: 300,
    blinkMs: null,
    pool: [exprAt(frames, posterIndex)],
    body: { ...poster.body, breathe: 0 },
    eyes: { left: poster.left, right: poster.right },
    sequence: {
      settle: 'hold',
      interp: 'linear',
      frames: frames.map(toSpec),
      loopFrom,
    },
  };
}
