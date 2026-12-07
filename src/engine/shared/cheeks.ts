import { hexToRgb } from './math';
import { centroid, clamp, el, type Point, r2 } from './util';

const DEEP_PINK = '#FF7FA6';
const LIGHT_PINK = '#FFC9DA';
const MIN_CONTRAST = 110;
const CHEEK_PEAK = 0.85;
const OUTWARD = 0.24;
const DROP = 0.42;
const REACH_X = 0.38;
const REACH_Y = 0.21;
const CLEARANCE_X = 0.2;
const CLEARANCE_Y = 0.35;
const GROW = 0.2;
const SHRINK = 0.03;
const FALLBACK_SPAN = 40;

export interface Cheeks {
  node: SVGGElement;
  update: (amount: number, eyes: ReadonlyArray<Point[] | null>, body: string, transform?: string) => void;
}

interface Extent {
  w: number;
  h: number;
}

function distance(a: string, b: string): number {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return Math.hypot(ar - br, ag - bg, ab - bb);
}

function blushFor(body: string): string {
  return distance(body, DEEP_PINK) < MIN_CONTRAST ? LIGHT_PINK : DEEP_PINK;
}

function measure(poly: Point[]): Extent {
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const [x, y] of poly) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { w: (maxX - minX) / 2, h: (maxY - minY) / 2 };
}

export function createCheeks(id: string, defs: SVGElement): Cheeks {
  const gradient = el('radialGradient', { id: `${id}ck` });
  const stops = [
    ['0', '1'],
    ['0.55', '0.65'],
    ['1', '0'],
  ].map(([offset, opacity]) => {
    const stop = el('stop', { offset, 'stop-color': DEEP_PINK, 'stop-opacity': opacity });
    gradient.appendChild(stop);
    return stop;
  });
  defs.appendChild(gradient);

  const node = el('g', { 'pointer-events': 'none', display: 'none' });
  const patches = [0, 1].map(() => {
    const patch = el('ellipse', { fill: `url(#${id}ck)` });
    node.appendChild(patch);
    return patch;
  });
  const extents: Extent[] = [
    { w: 0, h: 0 },
    { w: 0, h: 0 },
  ];
  let span = FALLBACK_SPAN;
  let shown = false;
  let paint = DEEP_PINK;

  function follow(i: number, now: Extent): Extent {
    const e = extents[i] as Extent;
    if (e.w === 0) {
      e.w = now.w;
      e.h = now.h;
    } else {
      e.w += (now.w - e.w) * (now.w > e.w ? GROW : SHRINK);
      e.h += (now.h - e.h) * (now.h > e.h ? GROW : SHRINK);
    }
    return e;
  }

  function update(amount: number, eyes: ReadonlyArray<Point[] | null>, body: string, transform = ''): void {
    const on = amount > 0.002;
    if (on !== shown) {
      shown = on;
      node.setAttribute('display', on ? '' : 'none');
    }
    if (!on) return;
    const next = blushFor(body);
    if (next !== paint) {
      paint = next;
      for (const stop of stops) stop.setAttribute('stop-color', next);
    }
    const centres = eyes.map((poly) => (poly?.length ? centroid(poly) : null));
    const [left, right] = centres;
    if (left && right) span = Math.max(Math.abs(right[0] - left[0]), 1);
    node.setAttribute('opacity', (clamp(amount, 0, 1) * CHEEK_PEAK).toFixed(3));
    if (transform) node.setAttribute('transform', transform);
    const rx = REACH_X * span;
    const ry = REACH_Y * span;
    patches.forEach((patch, i) => {
      const c = centres[i];
      const poly = eyes[i];
      if (!c || !poly) {
        patch.setAttribute('display', 'none');
        return;
      }
      const e = follow(i, measure(poly));
      const side = i === 0 ? -1 : 1;
      patch.setAttribute('display', '');
      patch.setAttribute('cx', String(r2(c[0] + side * Math.max(OUTWARD * span, e.w + CLEARANCE_X * rx))));
      patch.setAttribute('cy', String(r2(c[1] + Math.max(DROP * span, e.h + CLEARANCE_Y * ry))));
      patch.setAttribute('rx', String(r2(rx)));
      patch.setAttribute('ry', String(r2(ry)));
    });
  }

  return { node, update };
}
