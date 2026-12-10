// [v7.6.93] Single dynamic-import boundary for the IconsRoom chunk: the
// 200 vendored components live in IconsRoomChunk.tsx and reach the page
// only through this import() — never through a static import, so they
// stay out of the entry bundle. One cached promise, one resolved map.
import type { AnimatedIconComponent } from './registry';

type IconMap = Record<string, AnimatedIconComponent>;

let cachedPromise: Promise<IconMap> | null = null;
let resolvedMap: IconMap | null = null;
const listeners = new Set<() => void>();

export function loadAnimatedIcons(): Promise<IconMap> {
  if (!cachedPromise) {
    cachedPromise = import('./IconsRoomChunk')
      .then((m) => {
        resolvedMap = m.ANIMATED_ICON_COMPONENTS;
        for (const listener of [...listeners]) listener();
        return resolvedMap;
      })
      .catch((err: unknown) => {
        cachedPromise = null;
        throw err;
      });
  }
  return cachedPromise;
}

export function getAnimatedIconComponent(key: string): AnimatedIconComponent | undefined {
  return resolvedMap?.[key];
}

export function subscribeAnimatedIcons(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
