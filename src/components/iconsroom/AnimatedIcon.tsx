// [v7.6.93] Render-site animated icon: resolves the vendored component from
// the lazily loaded chunk (placeholder until it arrives), wrapped in the
// v2 tap handler. Used by the CategoryIcon / CategoryTile animated branch
// and by the animated picker cells — one central wiring, no per-site code.
import { useEffect, useReducer, type CSSProperties } from 'react';
import { getAnimatedIconComponent, loadAnimatedIcons, subscribeAnimatedIcons } from './animatedLoader';
import { TapAnimated } from './TapAnimated';

export function AnimatedIcon({
  iconKey,
  size = 32,
  className,
  style,
}: {
  iconKey: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const [, bump] = useReducer((x: number) => x + 1, 0);
  useEffect(() => {
    if (getAnimatedIconComponent(iconKey)) return undefined;
    let cancelled = false;
    loadAnimatedIcons()
      .then(() => {
        if (!cancelled) bump();
      })
      .catch(() => {
        /* chunk unavailable: the placeholder stays, never a crash */
      });
    const unsubscribe = subscribeAnimatedIcons(() => {
      if (!cancelled) bump();
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [iconKey]);
  const Comp = getAnimatedIconComponent(iconKey);
  if (!Comp) {
    return <span aria-hidden="true" className={className} style={style} />;
  }
  return (
    <TapAnimated>
      <Comp size={size} className={className} style={style} />
    </TapAnimated>
  );
}
