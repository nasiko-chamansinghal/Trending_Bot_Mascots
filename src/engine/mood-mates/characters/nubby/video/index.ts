import type { EmotionGroup, EmotionRaw, PropDef } from '../../../types';
import { type VideoData, videoEmotion } from './decode';
import { LOADING_BLOCKS, TYPING } from './loops';
import cycle from './mood-cycle.json';

export const VIDEO_GROUPS: EmotionGroup[] = [{ key: 'video', name: 'Video States' }];

export const VIDEO_PROPS: PropDef[] = [
  { id: 'box1', kind: 'box', color: 'body' },
  { id: 'box2', kind: 'box', color: 'body' },
  { id: 'me', kind: 'box', color: 'body' },
  { id: 'bubble', kind: 'bubble', color: 'body', dotColor: 'eye' },
];

export const VIDEO_EMOTIONS: EmotionRaw[] = [
  videoEmotion(
    {
      id: '53',
      name: 'Mood Cycle',
      desc: 'Cycles pink, grey and green, with a blink at each end of the swing',
    },
    cycle as unknown as VideoData,
    { from: 11, posterIndex: 11 },
  ),
  TYPING,
  LOADING_BLOCKS,
];
