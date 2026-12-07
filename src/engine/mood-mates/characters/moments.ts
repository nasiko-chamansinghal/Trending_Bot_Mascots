import type { EyeSlots } from './fx-emotions';

const D = Math.PI / 180;
const REST = { y: 0, pitch: 0, scaleX: 1, scaleY: 1 };

export function momentStates(s: EyeSlots): Record<string, Record<string, unknown>> {
  return {
    '23': {
      transition: 300,
      pool: [s.calm],
      blinkMs: [3000, 6000],
      body: { rotate: -4 },
      eyes: { both: { lookX: 2 } },
      sequence: {
        settle: 'hold',
        loopFrom: 0,
        frames: [
          { at: 0, body: { rotate: -4, y: 0 }, eyes: { right: { scaleY: 1 } } },
          { at: 160, body: { rotate: -8, y: -2 }, eyes: { right: { scaleY: 0.08 } } },
          { at: 700, body: { rotate: -8, y: -2 }, eyes: { right: { scaleY: 0.08 } } },
          { at: 860, body: { rotate: -4, y: 0 }, eyes: { right: { scaleY: 1 } } },
          { at: 3400, body: { rotate: -4, y: 0 }, eyes: { right: { scaleY: 1 } } },
        ],
      },
    },
    '24': {
      transition: 220,
      pool: [s.joy],
      blinkMs: null,
      body: { y: -1, color: '@soft', scaleX: 1, scaleY: 1 },
      anims: [
        { target: 'body', prop: 'y', type: 'sine', amp: 2.4, period: 240 },
        { target: 'body', prop: 'scaleY', type: 'sine', amp: 0.035, period: 240, phase: Math.PI },
        { target: 'body', prop: 'scaleX', type: 'sine', amp: 0.025, period: 240 },
        { target: 'body', prop: 'rotate', type: 'sine', amp: 2.5, period: 1100 },
        { target: 'eyes', prop: 'y', type: 'sine', amp: 0.8, period: 240 },
      ],
    },
    '25': {
      transition: 450,
      pool: [s.calm],
      blinkMs: [4000, 8000],
      body: { y: -4, scale: 1.04, pitch: 6 * D, breathe: 0.016 },
      eyes: { both: { scaleY: 0.62, y: -3, lookY: -3 } },
      anims: [{ target: 'body', prop: 'rotate', type: 'sine', amp: 1.4, period: 3600 }],
      sequence: {
        settle: 'base',
        frames: [
          { at: 0, body: { scale: 1, y: 0 } },
          { at: 320, body: { scale: 1.08, y: -6 } },
          { at: 700, body: { scale: 1.04, y: -4 } },
        ],
      },
    },
    '26': {
      transition: 380,
      pool: [s.calm],
      blinkMs: [2500, 5000],
      body: { rotate: 3, scale: 0.98 },
      eyes: { both: { lookX: 5, lookY: 2, scaleX: 0.94, scaleY: 0.94 } },
      anims: [{ target: 'eyes', prop: 'lookX', type: 'glance', amp: 3, period: 3600 }],
      sequence: {
        settle: 'base',
        frames: [
          { at: 0, body: { y: 0, scaleX: 1, scaleY: 1 } },
          { at: 200, body: { y: -8, scaleX: 0.96, scaleY: 1.05 } },
          { at: 420, body: { y: 0, scaleX: 1.02, scaleY: 0.98 } },
          { at: 640, body: { y: -6, scaleX: 0.97, scaleY: 1.04 } },
          { at: 860, body: { y: 0, scaleX: 1, scaleY: 1 } },
        ],
      },
    },
    '95': {
      transition: 160,
      pool: [s.joy],
      blinkMs: null,
      body: { scaleX: 1, scaleY: 1, rotate: 0 },
      sequence: {
        settle: { next: '02' },
        frames: [
          { at: 0, body: { y: 10, scale: 0.92, scaleX: 1.06, scaleY: 0.92 } },
          { at: 170, body: { y: -12, scale: 1.02, scaleX: 0.95, scaleY: 1.08 } },
          { at: 330, body: { y: 2, scale: 1, scaleX: 1.06, scaleY: 0.93 } },
          { at: 460, body: { y: -6, scaleX: 0.98, scaleY: 1.04 } },
          { at: 600, body: { y: 0, scaleX: 1, scaleY: 1, rotate: 8 } },
          { at: 1100, body: { rotate: 8 } },
          { at: 1400, body: { rotate: 0 } },
        ],
      },
    },
    '96': {
      transition: 400,
      gaze: false,
      pool: [s.joy],
      blinkMs: null,
      sequence: {
        settle: 'hold',
        frames: [
          { at: 0, body: { y: 0, rotate: 0, scale: 1, pitch: 0 }, eyes: { both: { scaleY: 1, lookY: 0 } } },
          { at: 350, body: { y: 3, rotate: 4, pitch: -8 * D }, eyes: { both: { lookY: 3 } } },
          { at: 650, body: { y: 0, rotate: 4, pitch: 0 }, eyes: { both: { lookY: 0 } } },
          { at: 1300, body: { y: 4, rotate: 2, scale: 0.97 }, eyes: { both: { scaleY: 0.5 } } },
          { at: 2000, body: { y: 6, rotate: 0, scale: 0.95 }, eyes: { both: { scaleY: 0.1 } } },
        ],
      },
    },
    '97': {
      transition: 380,
      pool: [s.joy],
      blinkMs: null,
      body: { y: -1 },
      eyes: { both: { y: -1 } },
      anims: [{ target: 'body', prop: 'y', type: 'sine', amp: 1, period: 1800 }],
      sequence: {
        settle: 'base',
        frames: [
          { at: 0, body: { ...REST, y: -1 }, eyes: { both: { lookY: 0 } } },
          {
            at: 300,
            body: { y: 5, pitch: -14 * D, scaleX: 1.03, scaleY: 0.95 },
            eyes: { both: { lookY: 6 } },
          },
          {
            at: 800,
            body: { y: 5, pitch: -14 * D, scaleX: 1.03, scaleY: 0.95 },
            eyes: { both: { lookY: 6 } },
          },
          { at: 1100, body: { ...REST, y: -1 }, eyes: { both: { lookY: 0 } } },
        ],
      },
    },
    '98': {
      transition: 500,
      pool: [s.calm],
      blinkMs: [3500, 7000],
      body: { y: 4, scale: 0.96, rotate: -3, color: '@dim' },
      eyes: { both: { y: 3, scaleX: 0.9, scaleY: 0.82, lookY: 3 } },
      anims: [{ target: 'eyes', prop: 'lookX', type: 'sine', amp: 1.2, period: 3400 }],
      sequence: {
        settle: 'hold',
        frames: [
          { at: 0, body: { y: 4, scale: 0.96, pitch: 0 }, eyes: { both: { lookY: 3, y: 3 } } },
          { at: 350, body: { y: 8, scale: 0.94, pitch: -16 * D }, eyes: { both: { lookY: 7 } } },
          { at: 1000, body: { y: 8, scale: 0.94, pitch: -16 * D }, eyes: { both: { lookY: 7 } } },
          { at: 1350, body: { y: 4, scale: 0.96, pitch: 0 }, eyes: { both: { lookY: -3, y: 1 } } },
          { at: 2200, eyes: { both: { lookY: -3, y: 1 } } },
          { at: 2600, eyes: { both: { lookY: 3, y: 3 } } },
        ],
      },
    },
  };
}
