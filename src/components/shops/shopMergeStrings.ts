// [v7.6.88] Filed four-language strings for the duplicate-shop merge
// UI (ShopDuplicateMerge). Kept in a pure module — no React, no
// Firebase — so the coverage test can import it in the node vitest
// env and prove th/zh are REAL translations (never the English
// fallback). The pattern is the BROADCAST_TYPE_LABELS dict in
// AdminPanel: { my, en, th, zh } rendered with textOf.
export type MergeDict = { my: string; en: string; th: string; zh: string };

export const SHOP_MERGE_STRINGS: Record<string, MergeDict> = {
  title: {
    my: 'ထပ်နေသော ပြည်သူ့ဆိုင်များ ပေါင်းခြင်း',
    en: 'Merge duplicate public shops',
    th: 'รวมร้านค้าสาธารณะที่ซ้ำกัน',
    zh: '合并重复的公共商店',
  },
  desc: {
    my: 'နာမည်တူ + အမျိုးအစားတူ ဆိုင်တွေ ရှာပြီး တစ်စုံချင်း အစမ်းပြကြည့်ကာ အတည်ပြုမှ ပေါင်းပါတယ်။ Menu နှစ်ဖက်လုံး မပျောက်ဘဲ ပေါင်းပါတယ်။',
    en: 'Find same-name, same-type shops and merge them one pair at a time, only after a preview and confirmation. Both menus are united — nothing is lost.',
    th: 'ค้นหาร้านค้าที่มีชื่อและประเภทเดียวกัน แล้วรวมทีละคู่หลังจากดูตัวอย่างและยืนยันแล้วเท่านั้น เมนูทั้งสองด้านจะถูกรวมเข้าด้วยกันโดยไม่สูญหาย',
    zh: '查找同名同类商店，预览并确认后逐对合并。两边的菜单都会合并，不会丢失。',
  },
  scan: {
    my: 'ထပ်နေသော ဆိုင်များ ရှာမည်',
    en: 'Find duplicate shops',
    th: 'ค้นหาร้านค้าที่ซ้ำกัน',
    zh: '查找重复商店',
  },
  scanning: {
    my: 'ရှာဖွေနေသည်...',
    en: 'Scanning...',
    th: 'กำลังค้นหา...',
    zh: '正在查找...',
  },
  totalShops: {
    my: 'ဆိုင်စုစုပေါင်း',
    en: 'Total shops',
    th: 'ร้านค้าทั้งหมด',
    zh: '商店总数',
  },
  groups: {
    my: 'ထပ်နေသော အုပ်စု',
    en: 'Duplicate groups',
    th: 'กลุ่มที่ซ้ำกัน',
    zh: '重复组',
  },
  none: {
    my: 'ထပ်နေသော ဆိုင် မတွေ့ပါ',
    en: 'No duplicate shops found',
    th: 'ไม่พบร้านค้าที่ซ้ำกัน',
    zh: '未发现重复商店',
  },
  loadError: {
    my: 'ဆိုင်များ ဆွဲယူ၍ မရပါ — အင်တာနက်/ခွင့်ပြုချက်ကို စစ်ဆေးပါ',
    en: 'Could not load shops — check connection / permissions.',
    th: 'ไม่สามารถโหลดร้านค้าได้ — ตรวจสอบการเชื่อมต่อ / สิทธิ์',
    zh: '无法加载商店 — 请检查连接 / 权限。',
  },
  kept: {
    my: 'ထားမည့် မှတ်တမ်း',
    en: 'Record kept',
    th: 'ระเบียนที่เก็บไว้',
    zh: '保留的记录',
  },
  deleted: {
    my: 'ဖျက်မည့် မှတ်တမ်း',
    en: 'Record deleted',
    th: 'ระเบียนที่จะลบ',
    zh: '要删除的记录',
  },
  previewBtn: {
    my: 'အစမ်းပြ ကြည့်မည်',
    en: 'Preview merge',
    th: 'ดูตัวอย่างการรวม',
    zh: '预览合并',
  },
  phoneOk: {
    my: 'ဖုန်း တူပါသည်',
    en: 'Shared phone',
    th: 'มีเบอร์โทรศัพท์ร่วมกัน',
    zh: '电话相同',
  },
  townshipOk: {
    my: 'မြို့နယ် တူပါသည်',
    en: 'Matching township',
    th: 'ตำบลตรงกัน',
    zh: '乡镇相同',
  },
  refused: {
    my: 'ပေါင်း၍ မရပါ — ဖုန်း တူတာ မရှိသလို မြို့နယ်လည်း မတူပါ',
    en: 'Cannot merge — no shared phone and no matching township',
    th: 'ไม่สามารถรวมได้ — ไม่มีเบอร์โทรศัพท์ร่วมกันและตำบลไม่ตรงกัน',
    zh: '无法合并 — 没有相同电话且乡镇不相同',
  },
  phones: { my: 'ဖုန်း', en: 'Phones', th: 'เบอร์โทรศัพท์', zh: '电话' },
  addresses: { my: 'လိပ်စာ', en: 'Addresses', th: 'ที่อยู่', zh: '地址' },
  location: { my: 'တည်နေရာ', en: 'Location', th: 'ที่ตั้ง', zh: '位置' },
  subcategory: {
    my: 'အမျိုးအစားခွဲ',
    en: 'Subcategory',
    th: 'ประเภทย่อย',
    zh: '子类别',
  },
  votes: { my: 'မဲ', en: 'Votes', th: 'โหวต', zh: '投票数' },
  addedBy: { my: 'ထည့်သူ', en: 'Added by', th: 'เพิ่มโดย', zh: '添加者' },
  menu: { my: 'Menu', en: 'Menu', th: 'เมนู', zh: '菜单' },
  addedItem: { my: 'အသစ်', en: 'New', th: 'ใหม่', zh: '新增' },
  newestPrice: {
    my: 'ဈေးအသစ်',
    en: 'Newest price',
    th: 'ราคาล่าสุด',
    zh: '最新价格',
  },
  noteAdded: {
    my: 'မှတ်စုတွင် ထည့်မည့် စာသား',
    en: 'Note added to general notes',
    th: 'บันทึกที่จะเพิ่มในหมายเหตุทั่วไป',
    zh: '将添加到通用备注的文字',
  },
  movedAddress: {
    my: 'လိပ်စာထဲ ထည့်မည့် တန်ဖိုး',
    en: 'Value moved into addresses',
    th: 'ค่าที่จะย้ายไปไว้ในที่อยู่',
    zh: '移入地址的值',
  },
  mergeBtn: {
    my: 'ပေါင်းမည်',
    en: 'Merge shops',
    th: 'รวมร้านค้า',
    zh: '合并商店',
  },
  cancel: { my: 'မလုပ်တော့ပါ', en: 'Cancel', th: 'ยกเลิก', zh: '取消' },
  merging: {
    my: 'ပေါင်းနေသည်...',
    en: 'Merging...',
    th: 'กำลังรวม...',
    zh: '正在合并...',
  },
  merged: {
    my: 'ပေါင်းပြီးပါပြီ — တစ်ဆိုင်တည်း ကျန်ပါပြီ',
    en: 'Merged — one shop remains',
    th: 'รวมแล้ว — เหลือร้านค้าเดียว',
    zh: '已合并 — 只剩一家商店',
  },
  updateFailed: {
    my: 'ပေါင်း၍ မရပါ — ဘာမှ မပြောင်းလဲပါ။ ခွင့်ပြုချက် သို့မဟုတ် အင်တာနက်ကို စစ်ဆေးပါ — ဆိုင်ထည့်သူနှင့် စီမံခန့်ခွဲသူသာ ပြင်/ဖျက်နိုင်ပါသည်။',
    en: 'Could not merge — nothing was changed. Check permissions or connection — only the shop adder and admins can edit or delete a public shop.',
    th: 'ไม่สามารถรวมได้ — ไม่มีการเปลี่ยนแปลง ตรวจสอบสิทธิ์หรือการเชื่อมต่อ — เฉพาะผู้เพิ่มร้านค้าและผู้ดูแลระบบเท่านั้นที่แก้ไขหรือลบร้านค้าสาธารณะได้',
    zh: '无法合并 — 未作任何更改。请检查权限或连接 — 只有商店添加者和管理员才能编辑或删除公共商店。',
  },
  deleteFailed: {
    my: 'ထားမည့် မှတ်တမ်းကို အပ်ဒိတ်လုပ်ပြီးပါပြီ၊ သို့သော် ထပ်နေသော မှတ်တမ်းကို ဖျက်၍ မရပါ — ဆိုင်ထည့်သူနှင့် စီမံခန့်ခွဲသူသာ ဖျက်နိုင်ပါသည်။ ထပ်နေသော မှတ်တမ်း ကျန်နေပါသေးသည်။',
    en: 'The kept record was updated, but the duplicate could not be deleted — only the shop adder and admins can delete a public shop. The duplicate remains.',
    th: 'ระเบียนที่เก็บไว้ได้รับการอัปเดตแล้ว แต่ไม่สามารถลบระเบียนที่ซ้ำกันได้ — เฉพาะผู้เพิ่มร้านค้าและผู้ดูแลระบบเท่านั้นที่ลบร้านค้าสาธารณะได้ ระเบียนที่ซ้ำกันยังคงอยู่',
    zh: '保留的记录已更新，但无法删除重复记录 — 只有商店添加者和管理员才能删除公共商店。重复记录仍然存在。',
  },
  confirmPrefix: {
    my: 'ဤဆိုင်နှစ်ဆိုင်ကို တစ်ဆိုင်တည်း ပေါင်းမည် — ဖျက်မည့် မှတ်တမ်းကို ပြန်ယူ၍ မရပါ။ ဆက်လုပ်မည်။',
    en: 'Merge these two shops into one — the deleted record cannot be recovered. Continue?',
    th: 'รวมร้านค้าทั้งสองนี้เป็นร้านเดียว — ระเบียนที่ลบแล้วจะกู้คืนไม่ได้ ดำเนินการต่อ?',
    zh: '将这两家商店合并为一家 — 删除的记录无法恢复。继续吗？',
  },
  noLocation: {
    my: 'တည်နေရာ မရှိသေးပါ',
    en: 'No location yet',
    th: 'ยังไม่มีที่ตั้ง',
    zh: '暂无位置',
  },
  noPhone: {
    my: 'ဖုန်း မရှိသေးပါ',
    en: 'No phone yet',
    th: 'ยังไม่มีเบอร์โทรศัพท์',
    zh: '暂无电话',
  },
  // [v7.6.89] Merge-all strings (builder-authored TH/ZH — no
  // native-speaker check, same disclosure as the v7.6.88 strings).
  mergeAllBtn: {
    my: 'အားလုံး ပေါင်းမည်',
    en: 'Merge all',
    th: 'รวมทั้งหมด',
    zh: '全部合并',
  },
  mergeAllSummaryTitle: {
    my: 'အားလုံး ပေါင်းမည့် အစီအစဉ် — အတည်ပြုမှ ပေါင်းပါမည်',
    en: 'Merge-all plan — nothing merges until you confirm',
    th: 'แผนรวมทั้งหมด — จะไม่รวมจนกว่าคุณจะยืนยัน',
    zh: '全部合并计划 — 确认后才会合并',
  },
  mergeAllToMerge: {
    my: 'ပေါင်းမည့် စုံ',
    en: 'Pairs to merge',
    th: 'คู่ที่จะรวม',
    zh: '要合并的对',
  },
  mergeAllRefused: {
    my: 'ပေါင်း၍ မရသော စုံ (ကျော်သွားမည်)',
    en: 'Refused pairs (will be skipped)',
    th: 'คู่ที่ปฏิเสธ (จะข้ามไป)',
    zh: '被拒绝的对（将跳过）',
  },
  mergeAllConfirmBtn: {
    my: 'အတည်ပြုပြီး ပေါင်းမည်',
    en: 'Confirm and merge all',
    th: 'ยืนยันและรวมทั้งหมด',
    zh: '确认并全部合并',
  },
  mergeAllConfirmPrefix: {
    my: 'စုံအားလုံးကို ပေါင်းမည် — ဖျက်မည့် မှတ်တမ်းများကို ပြန်ယူ၍ မရပါ။ ဆက်လုပ်မည်။',
    en: 'Merge all listed pairs — the deleted records cannot be recovered. Continue?',
    th: 'รวมทุกคู่ที่ระบุไว้ — ระเบียนที่ลบแล้วจะกู้คืนไม่ได้ ดำเนินการต่อ?',
    zh: '合并所有列出的对 — 删除的记录无法恢复。继续吗？',
  },
  mergeAllWorking: {
    my: 'ပေါင်းနေသည်...',
    en: 'Merging all...',
    th: 'กำลังรวมทั้งหมด...',
    zh: '正在全部合并...',
  },
  mergeAllDone: {
    my: 'အားလုံး ပေါင်းပြီးပါပြီ',
    en: 'Merge-all finished',
    th: 'รวมทั้งหมดเสร็จแล้ว',
    zh: '全部合并完成',
  },
  mergeAllFailed: {
    my: 'ပေါင်း၍ မရခဲ့သော စုံ ရှိပါသည် — ဘာမှ ထပ်မပြောင်းလဲပါ။ ခွင့်ပြုချက် သို့မဟုတ် အင်တာနက်ကို စစ်ဆေးပါ။',
    en: 'Some pairs could not be merged — nothing further was changed. Check permissions or connection.',
    th: 'บางคู่ไม่สามารถรวมได้ — ไม่มีการเปลี่ยนแปลงเพิ่มเติม ตรวจสอบสิทธิ์หรือการเชื่อมต่อ',
    zh: '有些对无法合并 — 未作进一步更改。请检查权限或连接。',
  },
  // [v7.6.90] Reason under the disabled Merge All button when
  // a scan found pairs but none are mergeable. {0} = refused
  // pair count, replaced at render time.
  mergeAllNoMergeable: {
    my: 'ပေါင်း၍ ရသော စုံ မရှိပါ — ကျန်သော စုံ {0} ခုမှာ ဖုန်း တူတာ မရှိသလို မြို့နယ်လည်း မတူပါ (အောက်တွင် အသေးစိတ် ကြည့်ပါ)',
    en: 'No mergeable pairs — the remaining {0} pairs share no phone and no township (details below)',
    th: 'ไม่มีคู่ที่สามารถรวมได้ — คู่ที่เหลืออีก {0} คู่ไม่มีเบอร์โทรศัพท์ที่ตรงกันและไม่มีตำบลที่ตรงกัน (ดูรายละเอียดด้านล่าง)',
    zh: '没有可合并的配对 — 其余 {0} 对既没有相同的电话，也没有相同的乡镇（详情见下文）',
  },
  mergeAllRefusedReason: {
    my: 'ဖုန်း တူတာ မရှိသလို မြို့နယ်လည်း မတူပါ',
    en: 'No shared phone and no matching township',
    th: 'ไม่มีเบอร์โทรศัพท์ร่วมกันและตำบลไม่ตรงกัน',
    zh: '没有相同电话且乡镇不相同',
  },
  mergedCountLabel: {
    my: 'ပေါင်းပြီး',
    en: 'Merged',
    th: 'รวมแล้ว',
    zh: '已合并',
  },
  failedCountLabel: {
    my: 'မအောင်မြင်ပါ',
    en: 'Failed',
    th: 'ไม่สำเร็จ',
    zh: '失败',
  },
  refusedCountLabel: {
    my: 'ပေါင်း၍ မရပါ',
    en: 'Refused',
    th: 'ปฏิเสธ',
    zh: '已拒绝',
  },
  // [v7.6.91] Pre-scan / honest 0-groups / scan-error-retry
  // strings (builder-authored TH/ZH — no native-speaker check,
  // same disclosure as the v7.6.88/89 strings). The button stays
  // disabled until a scan finds a mergeable pair; these strings
  // only explain the state it is in.
  scanFirstHint: {
    my: 'ထပ်နေသော ဆိုင်များ မရှာရသေးပါ — အရင်ဆုံး “ထပ်နေသော ဆိုင်များ ရှာမည်” ကို နှိပ်ပါ။ ရှာဖွေပြီးမှ ပေါင်း၍ ရသော စုံ ရှိမှ “အားလုံး ပေါင်းမည်” ခလုတ် ပွင့်ပါမည်။',
    en: 'Duplicate shops have not been searched yet — tap “Find duplicate shops” first. The “Merge all” button opens only after a search finds at least one mergeable pair.',
    th: 'ยังไม่ได้ค้นหาร้านค้าที่ซ้ำกัน — โปรดแตะ “ค้นหาร้านค้าที่ซ้ำกัน” ก่อน ปุ่ม “รวมทั้งหมด” จะใช้งานได้ก็ต่อเมื่อการค้นหาพบอย่างน้อยหนึ่งคู่ที่รวมได้',
    zh: '尚未搜索重复商店 — 请先点按“查找重复商店”。只有搜索找到至少一对可合并的商店后，“全部合并”按钮才会启用。',
  },
  noneSameType: {
    my: 'နာမည်တူ + အမျိုးအစားတူ ဆိုင်စုံ မတွေ့ပါ',
    en: 'No same-name, same-type shop pairs found',
    th: 'ไม่พบคู่ร้านค้าที่มีชื่อและประเภทเดียวกัน',
    zh: '未发现同名同类商店配对',
  },
  noneSameTypeWithSameName: {
    my: 'နာမည်တူ + အမျိုးအစားတူ ဆိုင်စုံ မတွေ့ပါ — နာမည်တူ ဆိုင် {0} ခု တွေ့သော်လည်း အမျိုးအစား မတူသဖြင့် အုပ်စု မဖွဲ့ပါ',
    en: 'No same-name, same-type pairs found — {0} same-name shops were found but their types differ, so they were not grouped',
    th: 'ไม่พบคู่ร้านค้าที่มีชื่อและประเภทเดียวกัน — พบร้านค้าชื่อเดียวกัน {0} ร้าน แต่ประเภทต่างกัน จึงไม่ได้จัดกลุ่ม',
    zh: '未发现同名同类商店配对 — 发现 {0} 家同名商店，但类型不同，因此未分组',
  },
  scanFailedRetry: {
    my: 'ဆိုင်များ ဆွဲယူ၍ မရပါ — “ထပ်နေသော ဆိုင်များ ရှာမည်” ကို ထပ်နှိပ်ပြီး ပြန်ရှာပါ',
    en: 'Could not load shops — tap “Find duplicate shops” again to retry',
    th: 'ไม่สามารถโหลดร้านค้าได้ — โปรดแตะ “ค้นหาร้านค้าที่ซ้ำกัน” อีกครั้งเพื่อลองใหม่',
    zh: '无法加载商店 — 请再次点按“查找重复商店”重试',
  },
};
