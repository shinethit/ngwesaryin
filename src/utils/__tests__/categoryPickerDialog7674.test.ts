// [v7.6.74] Category picker dialog: the picker opens as a centered
// card with margins on all sides at every width, like the other
// dialogs (TransactionModal, ReconcileBalanceModal,
// ItemPriceHistoryModal) — never as a bottom sheet. Before this
// version the overlay used `items-end` below the sm breakpoint and
// the card used `rounded-t-3xl`, so the picker sat flush against
// the bottom edge. MonthPickerSheet stays a deliberate sheet and
// is not covered here. Sources are read via new URL(...,
// import.meta.url): NO path comparisons, so no Windows separator
// risk.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const PICKER_SRC = readFileSync(
  new URL('../../components/CategoryPickerModal.tsx', import.meta.url),
  'utf8',
);

describe('category picker dialog (v7.6.74)', () => {
  it('renders the overlay as a centered flex container with padding', () => {
    const lines = PICKER_SRC.split('\n');
    const overlayIdx = lines.findIndex((l) => l.includes('fixed inset-0 z-[60]'));
    expect(overlayIdx).toBeGreaterThan(-1);
    const overlay = lines[overlayIdx];
    expect(overlay).toContain('items-center');
    expect(overlay).toContain('justify-center');
    expect(overlay).toContain('p-3 sm:p-4');
    expect(overlay).not.toContain('items-end');
  });

  it('renders the card fully rounded with a viewport cap below full height', () => {
    const lines = PICKER_SRC.split('\n');
    const overlayIdx = lines.findIndex((l) => l.includes('fixed inset-0 z-[60]'));
    const card = lines[overlayIdx + 1];
    expect(card).toContain('rounded-3xl');
    expect(card).toContain('sm:max-w-md');
    expect(card).toContain('max-h-[85vh]');
    expect(card).not.toContain('rounded-t-3xl');
    expect(card).not.toContain('max-h-[92vh]');
  });

  it('contains no bottom-sheet classes anywhere in the component', () => {
    expect(PICKER_SRC).not.toContain('items-end');
    expect(PICKER_SRC).not.toContain('rounded-t-3xl');
  });
});
