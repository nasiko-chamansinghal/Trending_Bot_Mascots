import {
  DONE_PREVIEW,
  doneFrames,
  WORK_LOOP_FROM_MS,
  WORK_PREVIEW,
  workFrames,
} from '../../shared/agent-frames';
import type { EyeSlots } from './fx-emotions';

const D = Math.PI / 180;
const REST = { y: 0, pitch: 0, scaleX: 1, scaleY: 1 };
const LINE_MS = 1100;
const RETURN_MS = 160;
const READ_REACH = 9;

function readingFrames(): Array<Record<string, unknown>> {
  const frames: Array<Record<string, unknown>> = [];
  [2, 4, 6].forEach((lookY, line) => {
    const start = line * (LINE_MS + RETURN_MS);
    frames.push({ at: start, eyes: { both: { lookX: -READ_REACH, lookY } } });
    frames.push({ at: start + LINE_MS, eyes: { both: { lookX: READ_REACH, lookY } } });
  });
  frames.push({ at: 3 * (LINE_MS + RETURN_MS) + 120, eyes: { both: { lookX: -READ_REACH, lookY: 2 } } });
  return frames;
}

export function agentStates(s: EyeSlots): Record<string, Record<string, unknown>> {
  return {
    '32': {
      transition: 360,
      gaze: false,
      pool: [s.squint],
      blinkMs: [2800, 5500],
      anims: [
        { target: 'body', prop: 'y', type: 'sine', amp: 0.9, period: 700 },
        { target: 'eyes', prop: 'lookX', type: 'glance', amp: 4, period: 1240 },
        { target: 'eyes', prop: 'lookY', type: 'sine', amp: 2, period: 1700 },
      ],
      preview: WORK_PREVIEW,
      sequence: { settle: 'hold', interp: 'linear', loopFrom: WORK_LOOP_FROM_MS, frames: workFrames() },
    },
    '33': {
      transition: 300,
      pool: [s.happy, s.calm],
      poolMs: [1400, 2600],
      blinkMs: [2200, 4500],
      preview: DONE_PREVIEW,
      sequence: { settle: 'hold', interp: 'linear', loopFrom: 0, frames: doneFrames() },
    },
    '90': {
      transition: 380,
      pool: [s.calm],
      blinkMs: [2400, 4800],
      body: { rotate: 5, y: -1 },
      eyes: { both: { scaleX: 1.04, scaleY: 1.08, y: -2, lookY: -2 } },
      anims: [{ target: 'body', prop: 'rotate', type: 'sine', amp: 1.2, period: 4800 }],
      sequence: {
        settle: 'hold',
        loopFrom: 0,
        frames: [
          { at: 0, body: { ...REST, y: -1 } },
          { at: 1800, body: { ...REST, y: -1 } },
          { at: 1960, body: { y: 2, scaleX: 1.04, scaleY: 0.95 } },
          { at: 2160, body: { y: -8, scaleX: 0.97, scaleY: 1.05 } },
          { at: 2360, body: { y: 0, scaleX: 1.04, scaleY: 0.96 } },
          { at: 2560, body: { ...REST, y: -1 } },
          { at: 3000, body: { ...REST, y: -1 } },
        ],
      },
    },
    '91': {
      transition: 200,
      pool: [s.calm],
      blinkMs: [3000, 6000],
      sequence: {
        settle: 'base',
        frames: [
          { at: 0, body: REST, eyes: { both: { lookY: 0 } } },
          {
            at: 130,
            body: { y: 3, pitch: -8 * D, scaleX: 1.02, scaleY: 0.97 },
            eyes: { both: { lookY: 4 } },
          },
          { at: 270, body: REST, eyes: { both: { lookY: 0 } } },
          {
            at: 400,
            body: { y: 2, pitch: -6 * D, scaleX: 1.015, scaleY: 0.98 },
            eyes: { both: { lookY: 3 } },
          },
          { at: 560, body: REST, eyes: { both: { lookY: 0 } } },
        ],
      },
    },
    '92': {
      transition: 420,
      gaze: false,
      pool: [s.calm],
      blinkMs: [3500, 7000],
      body: { y: 2, pitch: -6 * D },
      eyes: { both: { y: 2, scaleY: 0.92 } },
      sequence: { settle: 'hold', interp: 'linear', loopFrom: 0, frames: readingFrames() },
    },
    '93': {
      transition: 260,
      pool: [s.calm],
      blinkMs: [2600, 5200],
      body: { y: 1, scale: 0.99 },
      eyes: { both: { y: 1, scaleY: 0.78 } },
      anims: [
        { target: 'body', prop: 'y', type: 'sine', amp: 0.8, period: 1000 },
        { target: 'eyes', prop: 'lookX', type: 'glance', amp: 3, period: 2000 },
      ],
      sequence: {
        settle: 'hold',
        frames: [
          { at: 0, body: { rotate: 0, x: 0, scale: 1, y: 0 } },
          { at: 100, body: { rotate: -9, x: -3 } },
          { at: 200, body: { rotate: 8, x: 3 } },
          { at: 300, body: { rotate: -5, x: -2 } },
          { at: 400, body: { rotate: 3, x: 1 } },
          { at: 520, body: { rotate: 0, x: 0, scale: 1.04, y: -4 } },
          { at: 700, body: { scale: 0.99, y: 1 } },
        ],
      },
    },
    '94': {
      transition: 900,
      bare: true,
      gaze: false,
      pool: [s.calm],
      blinkMs: null,
      body: { color: '@off', y: 3, scale: 0.98, breathe: 0 },
      eyes: { both: { scaleX: 0.9, scaleY: 0.14, y: 3 } },
      anims: [{ target: 'eyes', prop: 'open', type: 'blink', interval: 3800, dur: 220, depth: 0.7 }],
    },
  };
}
