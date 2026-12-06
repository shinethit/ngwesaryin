import { describe, expect, it } from 'vitest';
import { changesOf, labelOf, nameOf, pick, pickTpl, textOf } from '../i18nText';
import { isLang } from '../i18n';

// Baked from the filed payload (translations.json + supplementary), never
// from invented wording. The §2.6 six rows are listed first.
const SAMPLED: ReadonlyArray<readonly [string, string, string, string]> = [
    ["မလုပ်တော့ပါ", "Cancel", "ยกเลิก", "取消"],
    ["ပိတ်မည်", "Close", "ปิด", "关闭"],
    ["ဖျက်မည်", "Delete", "ลบ", "删除"],
    ["အားလုံး", "All", "ทั้งหมด", "全部"],
    ["ထွက်ငွေ", "Expense", "เงินออก", "支出"],
    ["ဝင်ငွေ", "Income", "เงินเข้า", "收入"],
    ["အထွေထွေ", "General", "ทั่วไป", "通用"],
    ["Cloud သို့ သိမ်းဆည်း၍ မရပါ — အင်တာနက်စစ်ပြီး ထပ်ကြိုးစားပါ", "Could not save to cloud — check connection and retry", "ไม่สามารถบันทึกลงคลาวด์ได้ — ตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง", "无法保存到云端 — 请检查网络连接后重试"],
    ["ကူးမည်", "Copy", "คัดลอก", "复制"],
    ["စိတ်ကြိုက်", "Custom", "กำหนดเอง", "自定义"],
    ["ပစ္စည်းအမည်", "Item name", "ชื่อสินค้า", "商品名称"],
    ["မှတ်တမ်း", "records", "บันทึก", "记录"],
    ["ယာဉ်", "Vehicle", "ยานพาหนะ", "车辆"],
    ["ယူနစ်", "Unit", "หน่วย", "单位"],
    ["ယူနစ် ရိုက်ထည့်ပါ (ဥပမာ - ဗူး)", "Type a unit (e.g. per bottle)", "พิมพ์หน่วย (เช่น ต่อขวด)", "输入单位（例如：每瓶）"],
    ["ရက်စွဲ", "Date", "วันที่", "日期"],
    ["အသစ်", "New", "ใหม่", "新建"],
    ["အသားတင်", "Net", "สุทธิ", "净额"],
    ["ဧည့်သည်", "Guest", "ผู้เยี่ยมชม", "访客"],
    ["ကူးပြီး", "Copied", "คัดลอกแล้ว", "已复制"],
];

const PLURAL_DROP: ReadonlyArray<readonly [string, string, string, string]> = [
    ["{0} ဆိုင်က ဈေးနှုန်း အသစ်နဲ့ ကိုက်ညီနေပါပြီ။", "{0} {1} already up to date.", "{0} อัปเดตล่าสุดแล้ว", "{0} 已是最新。"],
    ["အများပြင်ဆိုင် {0} ဆိုင်ကို အကောင့်ဝင်ပြီးမှ ပြန် Update လုပ်နိုင်ပါတယ်။", "{0} public {1} skipped — sign in to update public shop menus.", "ข้าม {0} ร้านค้าสาธารณะ — ลงชื่อเข้าใช้เพื่ออัปเดตเมนูร้านค้าสาธารณะ", "已跳过 {0} 个公开商店 — 登录以更新公开商店菜单。"],
    ["အိုး {0} ခု · စုပြီးသား {1} / ပန်းတိုင် {2}", "{0} pot{1} · saved {2} / target {3}", "กระปุก {0} ใบ · ออมแล้ว {2} / เป้าหมาย {3}", "{0} 个储蓄罐 · 已存 {2} / 目标 {3}"],
];

describe('pick', () => {
  it('returns the verbatim my/en strings for every sampled pair', () => {
    for (const [my, en, th, zh] of SAMPLED) {
      expect(pick(my, en, 'my')).toBe(my);
      expect(pick(my, en, 'en')).toBe(en);
      expect(pick(my, en, 'th')).toBe(th);
      expect(pick(my, en, 'zh')).toBe(zh);
    }
  });
  it('returns th/zh for a pair whose my and en texts are identical', () => {
    expect(pick("Admin Control Center", "Admin Control Center", 'th')).toBe("ศูนย์ควบคุมผู้ดูแลระบบ");
    expect(pick("Admin Control Center", "Admin Control Center", 'zh')).toBe("管理控制中心");
  });
  it('returns English for a missing key in th/zh mode', () => {
    expect(pick('မရှိသော စာ', 'Missing text', 'th')).toBe('Missing text');
    expect(pick('မရှိသော စာ', 'Missing text', 'zh')).toBe('Missing text');
  });
});

describe('pickTpl', () => {
  it('falls back to the English template for an unfiled template, dropping extra args', () => {
    const myTpl = 'X {0} Y {1}';
    const enTpl = 'X {0} Y';
    expect(pickTpl(myTpl, enTpl, 'th', 'A', 'B')).toBe('X A Y');
    expect(pickTpl(myTpl, enTpl, 'en', 'A', 'B')).toBe('X A Y');
  });
  it('renders empty string for a missing placeholder arg', () => {
    expect(pickTpl('A {0} B {1}', 'A {0} B {1}', 'my', 'x')).toBe('A x B ');
  });
  it('renders the canonical-order index-271 template in all four languages', () => {
    const src = readCallArgs();
    const [myTpl, enTpl] = src;
    expect(pickTpl(myTpl, enTpl, 'my', 5, 3)).toBe("⚠️ 5 ခုထဲမှ 3 ခု မအောင်မြင်သေးပါ — နောက်တစ်ကြိမ် ကြိုးစားပါ");
    expect(pickTpl(myTpl, enTpl, 'th', 5, 3)).toBe("⚠️ 5 รายการจาก 3 รายการยังไม่สำเร็จ — โปรดลองอีกครั้ง");
    expect(pickTpl(myTpl, enTpl, 'zh', 5, 3)).toBe("⚠️ 5 项中的 3 项仍未成功 — 请重试。");
    expect(pickTpl(myTpl, enTpl, 'en', 5, 3)).toBe("⚠️ 3 item(s) still pending — please try again.");
  });
  it('drops the plural slot in th/zh for the three plural-drop rows', () => {
    const args = ['TOK0', 'TOK1', 'TOK2', 'TOK3'];
    for (const [myTpl, enTpl, thTpl, zhTpl] of PLURAL_DROP) {
      const th = pickTpl(myTpl, enTpl, 'th', ...args);
      const zh = pickTpl(myTpl, enTpl, 'zh', ...args);
      expect(th).not.toContain('TOK1');
      expect(zh).not.toContain('TOK1');
      expect(th).toBe(substitute(thTpl, args));
      expect(zh).toBe(substitute(zhTpl, args));
    }
  });
});

function substitute(tpl: string, args: readonly unknown[]): string {
  return tpl.replace(/\{(\d+)\}/g, (_, n) => String(args[Number(n)] ?? ''));
}

// The index-271 call lives in SyncStatusDrawer.tsx; its second argument is
// the canonicalised EN template (re-indexed to MY order). Reading the call
// keeps the test honest about the shipped key instead of baking a guess.
import { readFileSync } from 'node:fs';
function readCallArgs(): [string, string] {
  const myTpl = "⚠️ {0} ခုထဲမှ {1} ခု မအောင်မြင်သေးပါ — နောက်တစ်ကြိမ် ကြိုးစားပါ";
  const src = readFileSync(new URL('../../components/SyncStatusDrawer.tsx', import.meta.url), 'utf-8');
  const at = src.indexOf(myTpl);
  if (at < 0) throw new Error('index-271 myTpl not found in SyncStatusDrawer.tsx');
  const rest = src.slice(at + myTpl.length);
  const m = /^',\s*'((?:[^'\\]|\\.)*)'/.exec(rest);
  if (!m) throw new Error('index-271 enTpl arg not parseable');
  return [myTpl, m[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\')];
}

describe('nameOf / labelOf / textOf fallback chains', () => {
  it('nameOf falls back th/zh -> en -> my, treating empty strings as absent', () => {
    expect(nameOf({ name: 'M', nameEn: 'E' }, 'th')).toBe('E');
    expect(nameOf({ name: 'M', nameEn: 'E', nameTh: '', nameZh: 'Z' }, 'th')).toBe('E');
    expect(nameOf({ name: 'M', nameEn: 'E', nameTh: 'T' }, 'zh')).toBe('E');
    expect(nameOf({ name: 'M' }, 'en')).toBe('M');
    expect(nameOf({ name: 'M', nameEn: 'E', nameTh: 'T', nameZh: 'Z' }, 'th')).toBe('T');
  });
  it('labelOf mirrors nameOf', () => {
    expect(labelOf({ labelMy: 'M', labelEn: 'E' }, 'zh')).toBe('E');
    expect(labelOf({ labelMy: 'M', labelEn: 'E', labelZh: 'Z' }, 'zh')).toBe('Z');
  });
  it('textOf mirrors nameOf', () => {
    expect(textOf({ my: 'M', en: 'E' }, 'th')).toBe('E');
    expect(textOf({ my: 'M', en: 'E', th: 'T' }, 'th')).toBe('T');
  });
  it('changesOf treats an empty th/zh changes array as absent', () => {
    const item = { changesMy: ['m'], changesEn: ['e'], changesTh: [] as string[], changesZh: [] as string[] };
    expect(changesOf(item, 'th')).toEqual(['e']);
    expect(changesOf(item, 'zh')).toEqual(['e']);
    expect(changesOf({ changesMy: ['m'], changesEn: ['e'] }, 'th')).toEqual(['e']);
    expect(changesOf({ changesMy: ['m'], changesEn: ['e'], changesTh: ['t'] }, 'th')).toEqual(['t']);
  });
});

describe('isLang', () => {
  it('accepts exactly my/en/th/zh', () => {
    for (const code of ['my', 'en', 'th', 'zh']) expect(isLang(code)).toBe(true);
  });
  it('rejects near-misses and non-strings', () => {
    for (const bad of ['en-GB', 'My', '', 'my ', 'en ', 'MY', 'TH']) expect(isLang(bad)).toBe(false);
    for (const bad of [null, undefined, 1, {}, [], true]) expect(isLang(bad as never)).toBe(false);
  });
});
