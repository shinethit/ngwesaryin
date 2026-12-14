import React from 'react';
import { m, useReducedMotion } from 'motion/react';
import { Check } from 'lucide-react';
import { REDUCED_TWEEN, SOFT_SPRING } from './motionPresets';

interface SaveMorphButtonProps {
  id?: string;
  type?: 'submit' | 'button';
  disabled?: boolean;
  isSaving?: boolean;
  isSaved?: boolean;
  idleIcon?: React.ReactNode;
  idleLabel: string;
  savingLabel: string;
  savedLabel?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  className?: string;
  ariaLabel?: string;
}

export const SaveMorphButton: React.FC<SaveMorphButtonProps> = ({
  id,
  type = 'submit',
  disabled = false,
  isSaving = false,
  isSaved = false,
  idleIcon,
  idleLabel,
  savingLabel,
  savedLabel,
  onClick,
  className = '',
  ariaLabel,
}) => {
  const prefersReduced = useReducedMotion();
  const stateKey = isSaved ? 'saved' : isSaving ? 'saving' : 'idle';
  const transition = prefersReduced ? REDUCED_TWEEN : SOFT_SPRING;

  return (
    <m.button
      id={id}
      type={type}
      disabled={disabled || isSaving}
      aria-label={ariaLabel}
      onClick={onClick}
      whileTap={!disabled && !isSaving && !prefersReduced ? { scale: 0.96 } : undefined}
      transition={transition}
      className={className}
    >
      <m.span
        key={stateKey}
        initial={prefersReduced ? false : { opacity: 0, y: 4, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={transition}
        className="inline-flex items-center justify-center gap-1.5"
      >
        {stateKey === 'saving' ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
            <span>{savingLabel}</span>
          </>
        ) : stateKey === 'saved' ? (
          <>
            <Check className="w-4 h-4 shrink-0" strokeWidth={3} />
            <span>{savedLabel || idleLabel}</span>
          </>
        ) : (
          <>
            {idleIcon}
            <span>{idleLabel}</span>
          </>
        )}
      </m.span>
    </m.button>
  );
};
