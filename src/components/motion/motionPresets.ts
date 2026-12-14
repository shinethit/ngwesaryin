import type { Transition } from 'motion/react';

export const FOLLOW_SPRING: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const SETTLE_SPRING: Transition = {
  type: 'spring',
  stiffness: 280,
  damping: 22,
  mass: 0.9,
};

export const SOFT_SPRING: Transition = {
  type: 'spring',
  stiffness: 240,
  damping: 24,
  mass: 1,
};

export const POP_SPRING: Transition = {
  type: 'spring',
  stiffness: 520,
  damping: 20,
  mass: 0.7,
};

export const DOCK_SPRING: Transition = {
  type: 'spring',
  stiffness: 360,
  damping: 28,
  mass: 0.85,
};

export const REDUCED_TWEEN: Transition = {
  duration: 0,
};
