// [v7.7.2 F-02] Browser/Android back behaviour, contained:
//   1. a modal (or the sidebar) is open  -> close the TOP one only
//   2. else a non-dashboard tab is shown -> go to the dashboard tab
//   3. else                              -> leave the app (exit)
// App keeps ONE sentinel history entry armed; each popstate either
// re-arms the sentinel and performs 1/2, or (case 3) lets the
// browser actually leave. UI-initiated closes never touch history,
// so there is no push/pop bookkeeping to drift out of sync.
// Blocking surfaces (PIN lock, guest-migration choice) swallow the
// back press: re-arm and do nothing — back must never clear a PIN
// or silently dismiss a required choice.
export type BackAction =
  | { type: 'close-modal'; id: string }
  | { type: 'tab'; tab: 'dashboard' }
  | { type: 'blocked' }
  | { type: 'exit' };

export interface BackState {
  /** Open modal ids, TOPMOST first. */
  openModals: string[];
  activeTab: string;
  blocking?: boolean;
}

export function decideBackAction(state: BackState): BackAction {
  if (state.blocking) return { type: 'blocked' };
  if (state.openModals.length > 0) {
    return { type: 'close-modal', id: state.openModals[0] };
  }
  if (state.activeTab !== 'dashboard') return { type: 'tab', tab: 'dashboard' };
  return { type: 'exit' };
}

/** Whether the sentinel entry must be re-armed after this action. */
export function shouldRearmSentinel(action: BackAction): boolean {
  return action.type !== 'exit';
}
