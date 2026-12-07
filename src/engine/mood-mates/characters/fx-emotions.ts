import { agentStates } from './agent-states';
import { momentStates } from './moments';

export interface EyeSlots {
  calm: string;
  wide: string;
  up: string;
  left: string;
  right: string;
  happy: string;
  squint: string;
  joy: string;
}

export const BLOCK_SLOTS: EyeSlots = {
  calm: 'calm',
  wide: 'wide',
  up: 'lookUp',
  left: 'lookLeft',
  right: 'lookRight',
  happy: 'happy',
  squint: 'squint',
  joy: 'happy',
};

export const PUMPKIN_SLOTS: EyeSlots = {
  calm: 'calm',
  wide: 'round',
  up: 'pill',
  left: 'pill',
  right: 'pill',
  happy: 'arc',
  squint: 'pill',
  joy: 'arc',
};

const CLOSED_EYES = { open: 0, scaleX: 0.05, scaleY: 0.05 };
const OPEN_EYES = { open: 1, scaleX: 1, scaleY: 1 };
const SLOW_COLLAPSE: Array<[number, number]> = [
  [90, 0.55],
  [190, 0.28],
  [330, 0.1],
];
const QUICK_COLLAPSE: Array<[number, number]> = [
  [70, 0.5],
  [150, 0.22],
  [260, 0.08],
];

function emotion(o: Record<string, unknown>): Record<string, unknown> {
  return { transition: 420, ...o };
}

interface Collapse {
  transition?: number;
  pool: string[];
  lift: number;
  steps: Array<[number, number]>;
  end: number;
  glance?: { rotate: number; turn: number; lookX: number; lookY: number };
}

function collapsing({ transition, pool, lift, steps, end, glance }: Collapse): Record<string, unknown> {
  return emotion({
    bare: true,
    gaze: false,
    transition,
    pool,
    blinkMs: null,
    body: { scale: 0, breathe: 0 },
    eyes: { both: CLOSED_EYES },
    sequence: {
      settle: 'hold',
      interp: 'linear',
      frames: [
        {
          at: 0,
          body: { scale: 1, y: lift, ...(glance && { rotate: glance.rotate, turn: glance.turn }) },
          eyes: { both: { ...OPEN_EYES, ...(glance && { lookX: glance.lookX, lookY: glance.lookY }) } },
        },
        ...steps.map(([at, scale]) => ({ at, body: { scale } })),
        { at: end },
      ],
    },
  });
}

export type EyeGrow = [number, number];

const FEAR_GROW: EyeGrow = [1.1, 1.38];

function fearEmotion(calm: string, [growX, growY]: EyeGrow): Record<string, unknown> {
  return emotion({
    transition: 500,
    pool: [calm],
    blinkMs: [2200, 4500],
    body: { y: 2, breathe: 0.006, chill: 1, shiver: 1 },
    eyes: { both: { scaleX: growX, scaleY: growY } },
    anims: [
      { target: 'body', prop: 'x', type: 'jitter', amp: 1.2, speed: 13 },
      { target: 'body', prop: 'y', type: 'jitter', amp: 0.6, speed: 17 },
      { target: 'eyes', prop: 'lookX', type: 'jitter', amp: 2.5, speed: 6 },
      { target: 'eyes', prop: 'lookY', type: 'jitter', amp: 1.5, speed: 5 },
    ],
  });
}

const SHY_DIP = -6 * (Math.PI / 180);

export function shyEmotion(calm: string): Record<string, unknown> {
  return emotion({
    transition: 560,
    pool: [calm],
    blinkMs: [2200, 4200],
    body: { rotate: 4, y: 1, scale: 0.98, breathe: 0.012, cheeks: 1 },
    eyes: { both: { y: 2, scaleX: 0.94, scaleY: 0.94, lookX: 3, lookY: 3 } },
    anims: [
      { target: 'eyes', prop: 'lookX', type: 'glance', amp: 3, period: 3400 },
      { target: 'body', prop: 'rotate', type: 'sine', amp: 1.2, period: 3000 },
    ],
    sequence: {
      settle: 'base',
      frames: [
        { at: 0, body: { cheeks: 0, scale: 1, y: 0, pitch: 0 }, eyes: { both: { lookY: 0 } } },
        { at: 280, body: { scale: 0.96, y: 3, pitch: SHY_DIP }, eyes: { both: { lookY: 5 } } },
        {
          at: 1100,
          body: { cheeks: 1, scale: 0.98, y: 1, pitch: SHY_DIP / 2 },
          eyes: { both: { lookY: 3 } },
        },
      ],
    },
  });
}

export function fxEmotions(s: EyeSlots, grow: EyeGrow = FEAR_GROW): Record<string, Record<string, unknown>> {
  return {
    ...agentStates(s),
    ...momentStates(s),
    '14': shyEmotion(s.calm),
    '22': fearEmotion(s.calm, grow),
    '30': collapsing({
      pool: [s.up],
      lift: 0,
      steps: SLOW_COLLAPSE,
      end: 480,
      glance: { rotate: -5, turn: 0.12, lookX: 5, lookY: -6 },
    }),
    '61': collapsing({ transition: 220, pool: [s.wide], lift: -4, steps: QUICK_COLLAPSE, end: 380 }),
    '62': emotion({
      transition: 360,
      pool: [s.left, s.wide, s.left],
      poolMs: [900, 1500],
      body: { rotate: 2 },
      anims: [{ target: 'eyes', prop: 'lookX', type: 'sine', amp: 4, period: 2200 }],
    }),
    '64': emotion({
      transition: 200,
      pool: [s.wide, s.happy],
      poolMs: [1200, 1800],
      body: { scale: 1.02 },
      anims: [{ target: 'body', prop: 'scale', type: 'pulse', amp: 0.08, period: 2600 }],
    }),
    '67': emotion({
      transition: 300,
      gaze: false,
      pool: [s.squint],
      blinkMs: null,
      body: { scaleX: 0.85, scaleY: 1.25 },
      eyes: { both: { lookY: -6 } },
      anims: [
        { target: 'body', prop: 'y', type: 'arch', amp: -22, period: 2600 },
        { target: 'body', prop: 'x', type: 'sine', amp: 1.3, period: 126 },
      ],
    }),
    '68': emotion({
      transition: 260,
      pool: [s.calm, s.happy],
      poolMs: [1500, 2500],
      anims: [
        { target: 'body', prop: 'y', type: 'arch', amp: 14, period: 449 },
        { target: 'eyes', prop: 'lookY', type: 'arch', amp: 5, period: 449 },
      ],
    }),
    '69': emotion({
      pool: [s.happy],
      poolMs: [2500, 4000],
      blinkMs: null,
      anims: [
        { target: 'body', prop: 'scaleX', type: 'pulse', amp: 0.08, period: 524 },
        { target: 'body', prop: 'scaleY', type: 'pulse', amp: -0.06, period: 524 },
      ],
    }),
  };
}
