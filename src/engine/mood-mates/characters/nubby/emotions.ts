import type { AnimSpec } from '../../types';

export const NUBBY_BASE_ANIMS: AnimSpec[] = [
  { target: 'body', prop: 'rotate', type: 'sine', amp: 1.2, period: 4800 },
  { target: 'body', prop: 'scaleY', type: 'sine', amp: 0.012, period: 3600 },
  { target: 'body', prop: 'scaleX', type: 'sine', amp: 0.007, period: 3600, phase: Math.PI },
];

const look = (prop: 'lookX' | 'lookY', type: string, amp: number, period: number, phase = 0): AnimSpec => ({
  target: 'eyes',
  prop,
  type,
  amp,
  period,
  phase,
});

const emo = (o: Record<string, unknown>): Record<string, unknown> => ({
  transition: 380,
  ...o,
});

export const NUBBY_EMOTIONS: Record<string, Record<string, unknown>> = {
  '00': emo({
    desc: 'Fast asleep: crescent eyes curled shut, squashed low with a slow breath and Zs drifting up',
    pool: ['closed2'],
    blinkMs: null,
    gaze: false,
    body: { y: 2, rotate: -1.5, scaleX: 1.04, scaleY: 0.95, zzz: 1 },
    anims: [
      { target: 'body', prop: 'scaleY', type: 'sine', amp: 0.022, period: 3400 },
      { target: 'body', prop: 'scaleX', type: 'sine', amp: 0.013, period: 3400, phase: Math.PI },
    ],
  }),
  '01': emo({
    desc: 'Crescent eyes crack open from below, a flat-lidded oval, then round eyes as the block stretches awake',
    pool: ['closed2'],
    blinkMs: null,
    sequence: {
      settle: { next: '02' },
      frames: [
        { at: 0, expr: 'closed2', body: { y: 2, scaleX: 1.04, scaleY: 0.95 } },
        { at: 360, expr: 'bowl', exprSpeed: 16, body: { y: 1, scaleX: 1.02, scaleY: 0.97 } },
        { at: 520, expr: 'wakeOval', exprSpeed: 12, body: { y: -2, scaleX: 0.98, scaleY: 1.04 } },
        { at: 760, expr: 'wide', exprSpeed: 10, body: { y: -4, scaleX: 0.97, scaleY: 1.05 } },
        { at: 1100, expr: 'calm', body: { y: 0, scaleX: 1, scaleY: 1 } },
      ],
    },
  }),
  '02': emo({
    desc: 'Round eyes glance side to side as one, a soft breath and a quick squash blink now and then',
    pool: ['calm', 'calm2', 'lookLeft', 'lookRight'],
    poolMs: [2600, 5200],
    poolSpeed: 9,
    blinkMs: [3000, 7000],
    anims: [look('lookX', 'glance', 4, 5600), look('lookY', 'sine', 1.2, 4100, 1.1)],
  }),
  '03': emo({
    desc: 'Wide eyes peek around and up with the block leaning in, sizing things up',
    pool: ['wide', 'listen', 'lookRight', 'lookUp'],
    poolMs: [1600, 3000],
    poolSpeed: 10,
    blinkMs: [2500, 5500],
    body: { rotate: 4, scaleY: 1.02, scaleX: 0.99 },
    anims: [look('lookX', 'sine', 2.4, 2800)],
  }),
  '10': emo({
    desc: 'Smiling ∩ eyes, bouncing on its stubby legs with a happy squash at every landing',
    pool: ['happy', 'happy2', 'cosyJump'],
    poolMs: [1800, 3200],
    poolSpeed: 8,
    blinkMs: null,
    body: { y: -1, color: '@soft' },
    anims: [
      { target: 'body', prop: 'y', type: 'sine', amp: 2.4, period: 1300 },
      { target: 'body', prop: 'scaleY', type: 'sine', amp: 0.025, period: 650 },
      { target: 'body', prop: 'scaleX', type: 'sine', amp: 0.015, period: 650, phase: Math.PI },
      look('lookY', 'glance', 2, 3000),
    ],
  }),
  '11': emo({
    desc: 'Block tilted, one eye big and one small under a flat skeptical lid',
    pool: ['squint', 'calm', 'lookUp'],
    poolMs: [2200, 3800],
    blinkMs: [2800, 5500],
    body: { rotate: -6 },
    eyes: { left: { scaleX: 1.06, scaleY: 1.06 }, right: { scaleX: 0.9, scaleY: 0.9 } },
    anims: [{ target: 'body', prop: 'rotate', type: 'sine', amp: 1.4, period: 3200 }],
  }),
  '12': emo({
    desc: 'Lids sloping down at the outer corners, gaze sinking, the block slumped and dull',
    pool: ['sad', 'sleepy', 'lookDown'],
    poolMs: [4000, 7000],
    blinkMs: [4000, 8000],
    body: { y: 4, rotate: -3, color: '@dim', scaleY: 0.975, scaleX: 1.015 },
    eyes: { both: { lookY: 2 } },
    anims: [{ target: 'eyes', prop: 'y', type: 'sine', amp: 1.2, period: 3600 }],
  }),
  '13': emo({
    desc: 'A squash, then the eyes pop wide and the block shoots up tall and freezes',
    pool: ['wide2', 'wide'],
    poolMs: [2500, 4000],
    blinkMs: [1800, 3500],
    body: { y: -3 },
    sequence: {
      settle: 'base',
      frames: [
        { at: 0, expr: 'hopLand', exprSpeed: 30, body: { scaleX: 1.07, scaleY: 0.9 } },
        { at: 150, expr: 'wide2', exprSpeed: 18, body: { y: -10, scaleX: 0.95, scaleY: 1.08 } },
        { at: 460, body: { y: -3, scaleX: 1, scaleY: 1 } },
      ],
    },
  }),
  '14': emo({
    desc: 'Gaze slides down and away under a shy lid as the block blushes pink',
    pool: ['shy', 'lookDown'],
    poolMs: [3000, 5500],
    blinkMs: [3000, 6000],
    body: { rotate: 4, color: '@blush', scaleY: 0.985, scaleX: 1.01 },
    anims: [look('lookX', 'sine', 1.5, 2600)],
    sequence: {
      settle: 'hold',
      frames: [
        { at: 0, body: { color: '@base' } },
        { at: 1500, body: { color: '@blush' } },
      ],
    },
  }),
  '15': emo({
    desc: 'Domes drooping to half, a slow heavy blink, the block sagging with each breath',
    pool: ['sleepy', 'sleepy2', 'squint2'],
    poolMs: [4000, 8000],
    blinkMs: [4000, 8000],
    body: { y: 3, rotate: -3, scaleY: 0.98, scaleX: 1.012 },
    anims: [{ target: 'body', prop: 'scaleY', type: 'sine', amp: 0.016, period: 3400 }],
  }),
  '21': emo({
    desc: 'Round eyes squeeze to a slit, then snap open as a lopsided glare while the block flushes red',
    pool: ['angry', 'angry2'],
    poolMs: [2600, 4200],
    blinkMs: [3500, 7000],
    body: { color: '@angry' },
    anims: [{ target: 'body', prop: 'x', type: 'jitter', amp: 1, speed: 7 }],
    sequence: {
      settle: 'hold',
      frames: [
        { at: 0, expr: 'angry2', exprSpeed: 14, body: { color: '@base' } },
        { at: 180, expr: 'squint2', exprSpeed: 20, body: { color: '@base', scaleX: 1.03, scaleY: 0.96 } },
        { at: 300, expr: 'closed', exprSpeed: 26 },
        { at: 400, expr: 'angry', exprSpeed: 12, body: { color: '@angry', scaleX: 1, scaleY: 1 } },
      ],
    },
  }),
  '30': emo({
    desc: 'Eyes drift up and sweep across, a thoughtful squint now and then',
    pool: ['lookUp', 'scan3', 'squint2'],
    poolMs: [1800, 3200],
    blinkMs: [3500, 7000],
    body: { rotate: -3 },
    anims: [look('lookX', 'sine', 5, 2600)],
  }),
  '32': emo({
    desc: 'Focused lids while the gaze loops in tight little circuits',
    pool: ['hold', 'scan', 'scan2'],
    poolMs: [900, 1600],
    blinkMs: [2800, 5500],
    anims: [look('lookX', 'sine', 4, 1200), look('lookY', 'sine', 2.5, 900, 0.8)],
  }),
  '33': emo({
    desc: 'A happy hop: crouch with ∩ eyes, spring up stretched, land with a squash',
    pool: ['happy', 'happy2'],
    poolMs: [1400, 2600],
    blinkMs: null,
    sequence: {
      settle: 'base',
      frames: [
        { at: 0, expr: 'happy', body: { y: 0 } },
        { at: 160, expr: 'cosyLand', exprSpeed: 16, body: { y: 0, scaleX: 1.08, scaleY: 0.9 } },
        { at: 340, expr: 'cosyJump', exprSpeed: 14, body: { y: -18, scaleX: 0.95, scaleY: 1.07 } },
        { at: 560, expr: 'cosyLand', exprSpeed: 16, body: { y: 0, scaleX: 1.07, scaleY: 0.92 } },
        { at: 820, expr: 'happy', body: { y: 0, scaleX: 1, scaleY: 1 } },
      ],
    },
  }),
  '34': emo({
    desc: 'Wide startled eyes as the block flashes red and back, settling on alarm red',
    pool: ['wide', 'squash'],
    poolMs: [2000, 3600],
    blinkMs: null,
    body: { rotate: -5, color: '@alert' },
    eyes: { left: { y: -2 }, right: { y: 2 } },
    anims: [{ target: 'eyes', prop: 'lookX', type: 'jitter', amp: 1.4, speed: 8, decay: 800 }],
    sequence: {
      settle: 'hold',
      frames: [
        { at: 0, body: { color: '@alert', rotate: -5, scaleX: 1.05, scaleY: 0.93 } },
        { at: 170, body: { color: '@base', rotate: -3, scaleX: 0.98, scaleY: 1.03 } },
        { at: 340, body: { color: '@alert', rotate: -6, scaleX: 1.03, scaleY: 0.96 } },
        { at: 510, body: { color: '@base', rotate: -4, scaleX: 1, scaleY: 1 } },
        { at: 700, body: { color: '@alert', rotate: -5 } },
      ],
    },
  }),
  '35': emo({
    desc: 'Tall listening eyes, gaze sweeping gently up and down',
    pool: ['listen', 'listen2', 'calm'],
    poolMs: [2800, 5000],
    blinkMs: [3000, 7000],
    anims: [look('lookY', 'sine', 3, 2200)],
  }),
  '38': emo({
    desc: 'A flat lowered lid and a firm waddling head-shake: the answer is no',
    pool: ['hold', 'sad'],
    poolMs: [2600, 4500],
    blinkMs: [4500, 8000],
    body: { y: 2, rotate: -2 },
    sequence: {
      settle: 'base',
      frames: [
        { at: 0, body: { x: 0 } },
        { at: 130, body: { x: -8, rotate: -6, scaleX: 1.02, scaleY: 0.98 } },
        { at: 300, body: { x: 7, rotate: 3 } },
        { at: 470, body: { x: -5, rotate: -5 } },
        { at: 630, body: { x: 3, rotate: 0 } },
        { at: 800, body: { x: 0, rotate: -2, scaleX: 1, scaleY: 1 } },
      ],
    },
  }),
  '39': emo({
    desc: 'Calm eyes pulsing gently in time with the words going out, the block bobbing along',
    pool: ['calm', 'calm2'],
    poolMs: [4000, 8000],
    blinkMs: [4000, 8000],
    anims: [
      { target: 'eyes', prop: 'scale', type: 'pulse', amp: 0.06, period: 680 },
      { target: 'body', prop: 'y', type: 'sine', amp: 1, period: 680 },
      { target: 'body', prop: 'scaleY', type: 'sine', amp: 0.012, period: 680, phase: 0.8 },
    ],
  }),
  '40': emo({
    desc: 'Eyes sweep fast from side to side, scanning for something',
    pool: ['scan', 'scan2', 'scan3'],
    poolMs: [700, 1300],
    poolSpeed: 10,
    blinkMs: [1600, 4000],
    anims: [look('lookX', 'scan', 6, 700)],
  }),
};
