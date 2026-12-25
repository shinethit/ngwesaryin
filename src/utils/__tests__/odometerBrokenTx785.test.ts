import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

const read = (rel: string) =>
  readFileSync(join(process.cwd(), rel.split('/').join('/')), 'utf8');

describe('odometerBrokenTx785', () => {
  it('TransactionModal fuel form has the broken toggle', () => {
    const src = read('src/components/TransactionModal.tsx');
    expect(src).toContain('မိုင်းလစ် ပျက်နေသည်');
    expect(src).toContain('disabled={odometerBroken}');
    expect(src).toContain('setOdometerBroken(!!linkedFuel.odometerBroken)');
    expect(src).toContain('if (!odometerBroken && (!isEditing');
    expect(src).toContain('odometerBroken,');
  });
  it('handler stores flag and skips efficiency', () => {
    const src = read('src/hooks/useTransactionHandlers.ts');
    expect(src).toContain('odometerBroken: !!vehicleLinkData.odometerBroken');
    expect(src).toContain('!vehicleLinkData.odometerBroken && lastLog');
    const types = read('src/types.ts');
    expect(types).toContain('odometerBroken?: boolean');
  });
});
