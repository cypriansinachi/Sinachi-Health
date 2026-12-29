'use client';

import { useId } from 'react';
import { Box, cn } from '@sinachi/ui';

interface SparklineProps {
  values: number[];
  /** Optional second series drawn on the same scale (e.g. diastolic BP). */
  secondary?: number[];
  /** Accessible description of the trend. */
  label: string;
  /** Smallest value range the chart spans, so tiny fluctuations don't look dramatic. */
  minSpan?: number;
  /** Text colour class — the line, fill and end dot inherit `currentColor`. */
  className?: string;
}

const W = 100;
const H = 36;
const PAD = 4;

function toPoints(values: number[], min: number, max: number): [number, number][] {
  const span = max - min || 1;
  const step = values.length > 1 ? W / (values.length - 1) : 0;
  return values.map((v, i) => [i * step, PAD + (1 - (v - min) / span) * (H - PAD * 2)]);
}

function toPath(points: [number, number][]): string {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
}

/** Tiny trend line built from inline SVG. Scales to its container width. */
export function Sparkline({ values, secondary, label, minSpan = 0, className }: SparklineProps) {
  const gradientId = useId();
  if (values.length < 2) return null;

  const all = secondary ? [...values, ...secondary] : values;
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const pad = Math.max(0, minSpan - (hi - lo)) / 2;
  const min = lo - pad;
  const max = hi + pad;
  const points = toPoints(values, min, max);
  const line = toPath(points);
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const secondaryLine = secondary && secondary.length > 1 ? toPath(toPoints(secondary, min, max)) : null;
  const [, lastY] = points[points.length - 1]!;

  return (
    <Box role="img" aria-label={label} className={cn('relative h-10 w-full', className)}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="size-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        {!secondaryLine && <path d={area} fill={`url(#${gradientId})`} />}
        {secondaryLine && (
          <path
            d={secondaryLine}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="3 3"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        )}
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <Box
        aria-hidden
        className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current ring-2 ring-surface"
        style={{ left: '100%', top: `${(lastY / H) * 100}%` }}
      />
    </Box>
  );
}
