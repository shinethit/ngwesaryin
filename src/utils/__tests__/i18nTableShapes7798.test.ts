import { describe, expect, it } from 'vitest';
import { PAIRS, TEMPLATE_TABLE } from '../../data/i18nTables';

// [v7.7.99] CI regression guard: v7.7.97 added two TEMPLATE_TABLE entries
// with array values [th, zh] instead of { th, zh } objects. Typecheck failed
// (TS2322) and the th/zh packs read row.th / row.zh, so those two strings
// silently fell back in Thai/Chinese. Importing the module (no file-path
// reads) keeps this Windows-safe: no path separators to normalise.
describe('i18n table value shapes (v7.7.99)', () => {
  it('every TEMPLATE_TABLE value is a { th, zh } object of strings', () => {
    expect(TEMPLATE_TABLE.size).toBeGreaterThanOrEqual(399);
    const bad: string[] = [];
    for (const [key, value] of TEMPLATE_TABLE.entries()) {
      const row = value as unknown;
      if (
        row === null ||
        typeof row !== 'object' ||
        Array.isArray(row) ||
        typeof (row as { th?: unknown }).th !== 'string' ||
        typeof (row as { zh?: unknown }).zh !== 'string'
      ) {
        bad.push(key);
      }
    }
    expect(bad).toEqual([]);
  });

  it('the two v7.7.97 account-sharing templates resolve in th and zh', () => {
    const soloKey =
      '⚠️ သင်တစ်ဦးတည်းသာ ပါဝင်သော Shared Ledger ({0}) ကိုပါ တစ်ပါတည်း အပြီးတိုင် ဖျက်သိမ်းရန် အောက်ပါခလုတ်ဖြင့် အတည်ပြုပါ။\0⚠️ Confirm deleting your solo shared ledger(s) ({0}) together with your account.';
    const viewingKey =
      '{0} မျှဝေထားသော စာရင်းကို ကြည့်နေပါသည်\0Viewing records shared by {0}';
    expect(TEMPLATE_TABLE.get(soloKey)).toEqual({
      th: '⚠️ โปรดยืนยันการลบบัญชีร่วมที่คุณอยู่คนเดียว ({0}) พร้อมกับบัญชีของคุณด้วยปุ่มด้านล่าง',
      zh: '⚠️ 请用下方按钮确认将您独有的共享账本（{0}）与账户一并删除。',
    });
    expect(TEMPLATE_TABLE.get(viewingKey)).toEqual({
      th: 'กำลังดูรายการที่ {0} แชร์ให้',
      zh: '正在查看 {0} 分享的记录',
    });
  });

  it('every PAIRS value is a [th, zh] 2-tuple of strings', () => {
    expect(PAIRS.size).toBeGreaterThan(0);
    const bad: string[] = [];
    for (const [key, value] of PAIRS.entries()) {
      const tuple = value as unknown;
      if (
        !Array.isArray(tuple) ||
        tuple.length !== 2 ||
        typeof tuple[0] !== 'string' ||
        typeof tuple[1] !== 'string'
      ) {
        bad.push(key);
      }
    }
    expect(bad).toEqual([]);
  });
});
