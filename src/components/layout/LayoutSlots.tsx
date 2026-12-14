import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

// [v7.7.3] Single-slot card placement for the big-screen layout.
//
// Cards that live in the centre stack on phones (Smart Calendar,
// Financial Health, Budget pace, Period summary) MOVE into the right
// rail at >=1024px. They must never be duplicate-mounted: two copies
// would double listeners/state and could disagree. MovableCard
// renders its children ONCE, through a portal into a persistent host
// element, and physically re-parents that host element between the
// inline placeholder (phone/tablet) and the named rail slot (desktop).
// Re-parenting a DOM node does not unmount the React tree inside the
// portal, so component state (e.g. the calendar's viewed month and
// selected day) and listeners survive crossing a breakpoint.
//
// SlotTarget marks a named landing place in the right rail.
// MovableCard with slot=null stays inline (phone band).

interface LayoutSlotsApi {
  register: (name: string, el: HTMLElement | null) => void;
  getSlot: (name: string) => HTMLElement | undefined;
  version: number;
}

const LayoutSlotsContext = createContext<LayoutSlotsApi | null>(null);

export const LayoutSlotsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const slotsRef = useRef(new Map<string, HTMLElement>());
  const [version, setVersion] = useState(0);

  const register = useCallback((name: string, el: HTMLElement | null) => {
    const prev = slotsRef.current.get(name);
    if (el) {
      if (prev === el) return;
      slotsRef.current.set(name, el);
    } else {
      if (!prev) return;
      slotsRef.current.delete(name);
    }
    setVersion((v) => v + 1);
  }, []);

  const getSlot = useCallback(
    (name: string) => slotsRef.current.get(name),
    [],
  );

  return (
    <LayoutSlotsContext.Provider value={{ register, getSlot, version }}>
      {children}
    </LayoutSlotsContext.Provider>
  );
};

function useLayoutSlots(): LayoutSlotsApi {
  const api = useContext(LayoutSlotsContext);
  if (!api) {
    throw new Error('LayoutSlots components need LayoutSlotsProvider');
  }
  return api;
}

/** Named landing place in the right rail. Collapses while empty. */
export const SlotTarget: React.FC<{ name: string; className?: string }> = ({
  name,
  className = '',
}) => {
  const { register } = useLayoutSlots();
  const ref = useCallback(
    (el: HTMLDivElement | null) => register(name, el),
    [register, name],
  );
  return (
    <div
      ref={ref}
      data-layout-slot={name}
      className={`[&:empty]:hidden ${className}`}
    />
  );
};

interface MovableCardProps {
  /** Rail slot name at >=1024px, or null to stay inline (phone/tablet). */
  slot: string | null;
  children: React.ReactNode;
}

export const MovableCard: React.FC<MovableCardProps> = ({ slot, children }) => {
  const { getSlot, version } = useLayoutSlots();
  const inlineRef = useRef<HTMLDivElement | null>(null);
  // One persistent host element for the life of this card.
  const [host] = useState<HTMLDivElement>(() => {
    const el = document.createElement('div');
    el.setAttribute('data-movable-host', 'true');
    return el;
  });

  useEffect(() => {
    host.setAttribute('data-movable-slot', slot ?? 'inline');
    const target = (slot ? getSlot(slot) : undefined) ?? inlineRef.current;
    if (target && host.parentElement !== target) {
      target.appendChild(host);
    }
  }, [slot, version, getSlot, host]);

  useEffect(() => {
    return () => {
      host.remove();
    };
  }, [host]);

  return (
    <>
      {/* Inline placeholder: the card's phone position in the stack.
          `hidden` while the card sits in the rail so stack spacing
          (space-y-*) collapses exactly as if the card were absent. */}
      <div ref={inlineRef} hidden={slot !== null} />
      {createPortal(children, host)}
    </>
  );
};
