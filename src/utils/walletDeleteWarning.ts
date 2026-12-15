// [v7.7.2 C-D3] Wallet-delete warning (user decision 2026-12-14:
// warn, do not change the money semantics). Deleting a wallet
// reassigns its transactions to the fallback wallet but does NOT
// carry its initialBalance — total money changes by exactly that
// amount, and budgets pointing at the deleted wallet read 0. The
// confirm must name both effects before the user agrees.
import type { Lang } from './i18n';

export interface WalletDeleteWarningInput {
  walletName: string;
  fallbackName: string;
  /** The deleted wallet's initialBalance (its own currency). */
  initialBalance: number;
  currency: string;
  relatedTxCount: number;
  /** Budgets whose walletId points at the deleted wallet. */
  budgetCount: number;
  isShared: boolean;
  lang: Lang;
}

export function buildWalletDeleteWarning(input: WalletDeleteWarningInput): string {
  const { walletName, fallbackName, initialBalance, currency, relatedTxCount, budgetCount, isShared, lang } = input;
  const amount = Math.abs(initialBalance).toLocaleString('en-US');
  const lines: string[] = [];
  if (lang === 'my') {
    lines.push(`ဤအကောင့် (${walletName}) ကို ဖျက်ရန် သေချာပါသလား?`);
    if (isShared) {
      lines.push('⚠️ ဤ ပိုက်ဆံအိတ်ကို ပိုင်ရှင်မှ ဖျက်လိုက်ပါက မျှဝေထားသော သူများအားလုံးထံမှလည်း အပြီးတိုင် ပျက်သွားပါမည်။');
    }
    if (relatedTxCount > 0) {
      lines.push(`ရှိပြီးသား စာရင်းမှတ်တမ်း ${relatedTxCount} ခုကို '${fallbackName}' သို့ အလိုအလျောက် ပြောင်းရွှေ့ပေးပါမည်။`);
    }
    if (initialBalance !== 0) {
      lines.push(
        initialBalance > 0
          ? `⚠️ သတိပြုရန်: ဤအကောင့်၏ အစလက်ကျန် ${amount} ${currency} သည် '${fallbackName}' သို့ မပါသွားပါ — စုစုပေါင်းငွေ ${amount} ${currency} လျော့နည်းသွားပါမည်။`
          : `⚠️ သတိပြုရန်: ဤအကောင့်၏ အစလက်ကျန် -${amount} ${currency} သည် '${fallbackName}' သို့ မပါသွားပါ — စုစုပေါင်းငွေ ${amount} ${currency} တိုးလာပါမည်။`,
      );
    }
    if (budgetCount > 0) {
      lines.push(`⚠️ ဤအကောင့်ကို ရွေးထားသော ဘတ်ဂျက် ${budgetCount} ခု ရှိပါသည် — ဖျက်ပြီးပါက ထိုဘတ်ဂျက်များ၏ သုံးစွဲမှုကို ၀ ဟုသာ ပြနေပါမည်။ ဘတ်ဂျက်များကို အခြားအကောင့်သို့ အရင် ပြောင်းထားသင့်ပါသည်။`);
    }
  } else {
    lines.push(`Are you sure you want to delete this wallet (${walletName})?`);
    if (isShared) {
      lines.push('⚠️ Deleting as owner will remove it from all shared collaborators immediately.');
    }
    if (relatedTxCount > 0) {
      lines.push(`${relatedTxCount} transactions will be reassigned to '${fallbackName}'.`);
    }
    if (initialBalance !== 0) {
      lines.push(
        initialBalance > 0
          ? `⚠️ Warning: this wallet's opening balance of ${amount} ${currency} will NOT move to '${fallbackName}' — your total money will drop by ${amount} ${currency}.`
          : `⚠️ Warning: this wallet's opening balance of -${amount} ${currency} will NOT move to '${fallbackName}' — your total money will rise by ${amount} ${currency}.`,
      );
    }
    if (budgetCount > 0) {
      lines.push(`⚠️ ${budgetCount} budget(s) point at this wallet — after deletion they will read 0 spent. Move those budgets to another wallet first.`);
    }
  }
  return lines.join('\n');
}
