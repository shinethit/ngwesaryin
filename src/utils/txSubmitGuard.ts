// [v7.7.38] One entry form = at most one saved transaction.
// Root cause of the duplicate-lines report (correcting the shop
// name/info three times created three transaction lines): the
// submit guard was React state (`isSubmitting`), which does not
// update synchronously, and a successful edit clears the
// editing record in App — so a second submit landing before
// the modal unmounted (double tap, Enter in the shop field,
// save again while prompts were opening) was treated as a
// brand-new transaction instead of the same edit. This latch
// is synchronous: the first submit wins, a successful save
// latches shut for the rest of this form session, and only a
// blocked/failed save (release) or a fresh open (reset) lets
// the user save again. Editing shop details can therefore
// never create a transaction by itself.
export interface TxSubmitLatch {
  /** True when this submit may proceed; false = duplicate. */
  tryBegin: () => boolean;
  /** Save succeeded: no further submit in this session. */
  markSaved: () => void;
  /** Save was blocked/failed: the user may retry. */
  release: () => void;
  /** Fresh form open: a new entry may be saved. */
  reset: () => void;
  isSaved: () => boolean;
}

export function createTxSubmitLatch(): TxSubmitLatch {
  let inFlight = false;
  let saved = false;
  return {
    tryBegin() {
      if (inFlight || saved) return false;
      inFlight = true;
      return true;
    },
    markSaved() {
      saved = true;
      inFlight = false;
    },
    release() {
      inFlight = false;
    },
    reset() {
      inFlight = false;
      saved = false;
    },
    isSaved() {
      return saved;
    },
  };
}

/** Enter inside a shop-name field confirms the name only; it
 *  must never implicitly submit (save) the whole transaction. */
export function preventShopFieldEnter(event: {
  key: string;
  preventDefault: () => void;
}): void {
  if (event.key === 'Enter') event.preventDefault();
}
