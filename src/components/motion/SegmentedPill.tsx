import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { DOCK_SPRING, REDUCED_TWEEN } from './motionPresets';

export interface SegmentedOption<T extends string> {
  id: T;
  label: React.ReactNode;
  activePillClassName?: string;
  activeTextClassName?: string;
  inactiveTextClassName?: string;
  buttonClassName?: string;
  idAttr?: string;
  role?: 'tab' | 'button' | 'radio';
  disabled?: boolean;
  ariaLabel?: string;
}

interface SegmentedPillProps<T extends string> {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  containerClassName?: string;
  pillRadiusClassName?: string;
  role?: string;
  ariaLabel?: string;
  defaultActivePillClassName?: string;
  defaultActiveTextClassName?: string;
  defaultInactiveTextClassName?: string;
}

interface PillRect {
  x: number;
  y: number;
  width: number;
  height: number;
  ready: boolean;
}

export function useSegmentedPillRect<T extends string>(value: T, layoutKey: string) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [rect, setRect] = useState<PillRect>({ x: 0, y: 0, width: 0, height: 0, ready: false });

  const measure = useCallback(() => {
    const activeBtn = buttonRefs.current[value];
    const container = containerRef.current;
    if (!activeBtn || !container) {
      // No active item (e.g. Debts/Badges): hide pill instead of leaving it on the last tab.
      setRect((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    // Bounding-rect diff, not offsetLeft: buttons may sit inside a
    // relative wrapper (bottom-nav badge), where offsetLeft is
    // relative to the wrapper and the pill stuck at x=0.
    const btnRect = activeBtn.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const width = btnRect.width;
    const height = btnRect.height;
    if (width <= 0 || height <= 0) {
      setRect((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const next: PillRect = {
      x: btnRect.left - containerRect.left,
      y: btnRect.top - containerRect.top,
      width,
      height,
      ready: true,
    };
    setRect((prev) =>
      prev.ready === next.ready &&
      prev.x === next.x &&
      prev.y === next.y &&
      prev.width === next.width &&
      prev.height === next.height
        ? prev
        : next,
    );
  }, [value]);

  useLayoutEffect(() => {
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => measure());
    if (containerRef.current) observer.observe(containerRef.current);
    // Observe every button: the previously-active label shrinking
    // shifts the active button while its own size may not change.
    Object.values(buttonRefs.current).forEach((btn) => {
      if (btn) observer.observe(btn);
    });
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure, value, layoutKey]);

  return { containerRef, buttonRefs, rect };
}

export function SlidingPillBackdrop({
  rect,
  className = '',
}: {
  rect: PillRect;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <m.span
      aria-hidden="true"
      initial={false}
      animate={{
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        opacity: rect.ready ? 1 : 0,
      }}
      transition={prefersReduced ? REDUCED_TWEEN : DOCK_SPRING}
      className={`pointer-events-none absolute top-0 left-0 z-0 will-change-transform ${className}`.trim()}
    />
  );
}

export function SegmentedPill<T extends string>({
  options,
  value,
  onChange,
  containerClassName = 'flex items-center gap-1 bg-slate-100 p-1 rounded-xl',
  pillRadiusClassName = 'rounded-lg',
  role = 'group',
  ariaLabel,
  defaultActivePillClassName = 'bg-white shadow-xs',
  defaultActiveTextClassName = 'text-slate-900',
  defaultInactiveTextClassName = 'text-slate-600 hover:text-slate-900',
}: SegmentedPillProps<T>) {
  const prefersReduced = useReducedMotion();
  const layoutKey = options.map((o) => `${o.id}:${o.disabled ? 1 : 0}`).join('|');
  const { containerRef, buttonRefs, rect } = useSegmentedPillRect(value, layoutKey);

  const activeOpt = options.find((o) => o.id === value) ?? options[0];
  const pillClass = activeOpt?.activePillClassName || defaultActivePillClassName;

  return (
    <div
      ref={containerRef}
      role={role}
      aria-label={ariaLabel}
      className={`relative ${containerClassName}`.trim()}
    >
      <SlidingPillBackdrop rect={rect} className={`${pillRadiusClassName} ${pillClass}`} />
      {options.map((opt) => {
        const isActive = opt.id === value;
        const textCls = isActive
          ? opt.activeTextClassName || defaultActiveTextClassName
          : opt.inactiveTextClassName || defaultInactiveTextClassName;
        const fallbackActiveBg =
          !rect.ready && isActive ? opt.activePillClassName || defaultActivePillClassName : '';
        const itemRole = opt.role ?? (role === 'tablist' ? 'tab' : undefined);

        return (
          <m.button
            key={opt.id}
            ref={(el) => {
              buttonRefs.current[opt.id] = el;
            }}
            id={opt.idAttr}
            type="button"
            role={itemRole}
            aria-label={opt.ariaLabel}
            aria-selected={itemRole === 'tab' ? isActive : undefined}
            aria-pressed={itemRole !== 'tab' ? isActive : undefined}
            disabled={opt.disabled}
            whileTap={!opt.disabled && !prefersReduced ? { scale: 0.97 } : undefined}
            transition={prefersReduced ? REDUCED_TWEEN : DOCK_SPRING}
            onClick={() => onChange(opt.id)}
            className={`relative z-10 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${pillRadiusClassName} ${opt.buttonClassName || ''} ${textCls} ${fallbackActiveBg}`.trim()}
          >
            {opt.label}
          </m.button>
        );
      })}
    </div>
  );
}
