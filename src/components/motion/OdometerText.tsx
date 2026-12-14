import React, { useMemo } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { parseOdometerTokens } from '../../utils/motionOdometer';
import { REDUCED_TWEEN, SETTLE_SPRING } from './motionPresets';

interface OdometerTextProps {
  value: string;
  className?: string;
}

/**
 * GPU-composited vertical digit-reel odometer that preserves exact formatted
 * display text (ASCII & Myanmar digits, Burmese units, commas, or privacy '••••').
 */
export const OdometerText: React.FC<OdometerTextProps> = ({ value, className = '' }) => {
  const prefersReduced = useReducedMotion();
  const tokens = useMemo(() => parseOdometerTokens(value), [value]);
  const hasDigits = tokens.some((t) => t.kind === 'digit');

  if (!hasDigits || prefersReduced) {
    return <span className={`tabular-nums ${className}`.trim()}>{value}</span>;
  }

  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`.trim()} aria-label={value}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        {tokens.map((token) =>
          token.kind === 'static' ? (
            <span key={token.key} className="whitespace-pre">
              {token.text}
            </span>
          ) : (
            <span
              key={token.key}
              className="relative inline-flex items-start h-[1.18em] leading-[1.18em] overflow-hidden select-none"
            >
              <m.span
                initial={false}
                animate={{ y: `-${token.digitIndex * 10}%` }}
                transition={prefersReduced ? REDUCED_TWEEN : SETTLE_SPRING}
                style={{ height: '11.8em' }}
                className="flex flex-col shrink-0 will-change-transform"
              >
                {token.reel.map((d) => (
                  <span
                    key={d}
                    className="h-[1.18em] leading-[1.18em] flex items-center justify-center shrink-0"
                  >
                    {d}
                  </span>
                ))}
              </m.span>
            </span>
          ),
        )}
      </span>
    </span>
  );
};
