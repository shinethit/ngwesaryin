# Beta ကာလ Data Policy — မှတ်တမ်း

**ဌာနတွင်း ကန့်သတ် (Internal Restricted)** — ပြင်ပသို့ မမျှဝေရ၊ public စာရွက်စာတမ်းတွင် မဖော်ပြရ။

ရက်စွဲ: 2026-12-18
ဆုံးဖြတ်သူ: စည်သူအောင် (app ပိုင်ရှင်)

## လက်ရှိ အခြေအနေ

- လက်ရှိ version မည်မျှပင် ရှိစေ **Beta** ဖြစ်သည်။ Version နံပါတ်က Beta အဆင့်ကို မပြောင်းပါ။
- Beta ကာလ ကုန်ဆုံးကြောင်းကို ပိုင်ရှင်က ကြေညာမှသာ Beta ပြီးဆုံးသည်။
- 2026-12-18 အခြေအနေ: အကောင့် ၂၁ ခု၊ active ၅ ဦးခန့်၊ testing/development ကာလ။

## Beta ကာလ ခွင့်ပြုချက်

ဒီကာလအတွင်း bug report context bundle တွင် အောက်ပါတို့ ပါဝင်နိုင်သည်:

- Breadcrumb ခလုတ် label စာသား (wallet/shop နာမည် အပါအဝင်)
- Error log အပြည့်အစုံ (အောက်ပါ ခြွင်းချက်မှ အပ)
- Screen state အကျဉ်း (ဖွင့်ထားသော modal၊ ရွေးထားသော wallet)
- Screenshot ပူးတွဲ (အသုံးပြုသူ ကိုယ်တိုင် ထည့်မှသာ)

အကြောင်းရင်း: အသုံးပြုသူ နည်းသည်၊ report ကို admin သာ မြင်ရသည်၊ debug အတွက် context စုံလေ အသုံးဝင်လေ ဖြစ်သည်။

## ဘယ်ကာလမှာမှ မခွင့်ပြုသော ခြွင်းချက်

- Password, PIN, token, API key, session cookie — log/bundle/email ထဲသို့ လုံးဝ မပါရ။
- Bug report ကို public မပြရ (`is_public=false` server အတင်းချ) — Beta ကာလတွင်လည်း မပြောင်းပါ။
- Context bundle/screenshot ကို email ထဲ မထည့်ရ — admin Dash တွင်သာ ကြည့်ရမည်။

## ရောနှောနေသော Data မှ ရယူရလျှင် (စည်းမျဉ်း၊ 2026-12-18)

လိုအပ်ချက်ကြောင့် sensitive နှင့် မဟုတ်တာ ရောနှောနေသော data (ဥပမာ screen state, log, screenshot စာသား) မှ အချက်အလက် ရယူရမည်ဆိုလျှင်:

1. **System/on-device model တစ်ခုခုဖြင့် အရင် စစ်ထုတ်ရမည်** — device ပေါ်မှာပဲ စစ်သည်၊ server သို့ အကြမ်း မပို့ရ။
2. Model က sensitive အပိုင်း (password/PIN/token/ကိုယ်ရေးလျှို့ဝှက်ချက်) ကို **ပယ်ပြီး** ကျန်အပိုင်းသာ bundle ထဲ ထည့်ရမည်။
3. Model မရနိုင်သော device တွင် ထို data ကို လုံးဝ မယူရ (fallback = မယူခြင်း၊ အကြမ်းယူခြင်း မဟုတ်)။
4. စစ်ထုတ်မှု စည်းမျဉ်းနှင့် model အမည်ကို code မှတ်ချက်တွင် ဖော်ပြထားရမည်။

ဒီစည်းမျဉ်းသည် Beta ကာလနှင့် Beta ပြီးနောက် နှစ်ခုလုံးတွင် အကျုံးဝင်သည်။

## Beta ပယ်သည့် Release တွင် မဖြစ်မနေ ဖယ်ရှားရမည့်အရာများ

ပိုင်ရှင်က Beta ကာလ ကုန်ပြီဟု ကြေညာသော release တွင် အောက်ပါတို့ကို **အကုန်** ဖယ်ရှား/လျှော့ချရမည်။ တစ်ခုခု ကျန်ရစ်ခြင်း မရှိစေရ:

1. Breadcrumb label စာသား ယူခြင်း — action type + screen သာ ပြန်ထားရန်။
2. Error log အပြည့်အစုံ — email/ဂဏန်းရှည်/ကိုယ်ရေးအချက် redact ပြန်ဖွင့်ရန်။
3. Screen state အကျဉ်း (wallet နာမည် စသည်) — ဖယ်ရှားရန်။
4. ရှိပြီးသား bug report များ၏ context bundle — DB မှ ရှင်းလင်းရန် (screenshot အပါအဝင်)၊ report စာသားနှင့် status သာ ထားရန်။
5. Privacy policy တွင် Beta ကာလ စုဆောင်းမှုအကြောင်း ဖော်ပြထားပါက ပြင်ဆင်ရန်။
6. ဤစာတမ်းကို release မှတ်တမ်းဖြင့် ပိတ်သိမ်းရန်။

## စစ်ဆေးရန် စာရင်း (Beta ပယ် release)

- [ ] Code တွင် label/state capture မရှိတော့ကြောင်း grep စစ်
- [ ] Redaction test pass
- [ ] DB context/screenshot ရှင်းပြီး
- [ ] Public feedback payload တွင် context မပါကြောင်း စစ်
- [ ] Privacy policy ပြင်ပြီး
