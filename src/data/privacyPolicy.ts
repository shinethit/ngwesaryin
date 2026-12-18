import { ACCOUNT_DELETION_GRACE_DAYS, DELETED_USER_LABEL } from './accountDeletionPolicy';
import { DEFAULT_CONTACT_INFO } from '../lib/contactInfo';

export interface PrivacyPolicySection {
  id: string;
  icon: 'shield' | 'database' | 'fingerprint' | 'lock' | 'globe' | 'users' | 'trash' | 'mail';
  title: string;
  summary: string;
  items: string[];
}

export interface PrivacyPolicyLocale {
  title: string;
  subtitle: string;
  lastUpdatedLabel: string;
  highlights: string[];
  sections: PrivacyPolicySection[];
}

export interface PrivacyPolicyDocument {
  appNameMy: string;
  appNameEn: string;
  lastUpdated: string;
  publicPath: string;
  contactTelegram: string;
  contactUrl: string;
  my: PrivacyPolicyLocale;
  en: PrivacyPolicyLocale;
}

export const PRIVACY_POLICY: PrivacyPolicyDocument = {
  appNameMy: 'ငွေစာရင်း (NgweSarYin)',
  appNameEn: 'NgweSarYin',
  lastUpdated: '2026-12-11',
  publicPath: '/privacy',
  contactTelegram: DEFAULT_CONTACT_INFO.telegramUsername,
  contactUrl: DEFAULT_CONTACT_INFO.telegramUrl,
  my: {
    title: 'ကိုယ်ရေးအချက်အလက် လုံခြုံရေး မူဝါဒ (Privacy Policy)',
    subtitle: 'ငွေစာရင်း (NgweSarYin) ၏ စနစ်တည်ဆောက်ပုံနှင့် အမှန်တကယ် ဒေတာကိုင်တွယ်မှု စံနှုန်းများ',
    lastUpdatedLabel: 'နောက်ဆုံးပြင်ဆင်သည့်ရက်စွဲ',
    highlights: [
      'ကြော်ငြာကွန်ရက် (Ad Networks) များ လုံးဝမရှိပါ',
      'Camera / GPS / Microphone ခွင့်ပြုချက်များ ပိတ်ထားပါသည်',
      'Passkey ဇီဝလက္ခဏာများ စက်အတွင်း၌သာ ရှိနေပါသည်',
      `အကောင့်ဖျက်သိမ်းမှုတွင် ${ACCOUNT_DELETION_GRACE_DAYS} ရက် စောင့်ဆိုင်းခွင့် ပါဝင်ပါသည်`,
    ],
    sections: [
      {
        id: 'overview',
        icon: 'shield',
        title: '၁။ ခြုံငုံသုံးသပ်ချက်နှင့် ကတိကဝတ်',
        summary:
          'ငွေစာရင်း (NgweSarYin) သည် သင်၏ ဝင်ငွေ၊ ထွက်ငွေ၊ အကြွေးစာရင်းနှင့် ဘတ်ဂျက်အချက်အလက်များကို သင့်ကိုယ်ပိုင် ပိုင်ဆိုင်မှုအဖြစ် သတ်မှတ်ကာကွယ်ပေးပါသည်။',
        items: [
          'သင်၏ ကိုယ်ရေးအချက်အလက်နှင့် ငွေစာရင်းမှတ်တမ်းများကို ပြင်ပကုမ္ပဏီများထံ ရောင်းချခြင်း၊ ငှားရမ်းခြင်း သို့မဟုတ် ကြော်ငြာအတွက် မျှဝေခြင်း လုံးဝမပြုလုပ်ပါ။',
          'အက်ပ်အတွင်းရှိ Premium ကတ်သည် အက်ပ်၏ ဝန်ဆောင်မှုအချက်အလက်သာ ဖြစ်ပြီး ပြင်ပကြော်ငြာကွန်ရက် (Third-party Ad Networks / Ad SDK) များ ထည့်သွင်းထားခြင်း မရှိပါ။',
        ],
      },
      {
        id: 'data-collected',
        icon: 'database',
        title: '၂။ စုဆောင်းအသုံးပြုသော အချက်အလက်များ',
        summary: 'ဝန်ဆောင်မှု ပေးအပ်ရန်အတွက် လိုအပ်သော အနည်းဆုံး အချက်အလက်များကိုသာ ကိုင်တွယ်ပါသည်။',
        items: [
          'အကောင့်အချက်အလက် (Sign-in ပြုလုပ်မှသာ): အီးမေးလ်လိပ်စာ၊ အမည် (Display Name)၊ ပရိုဖိုင်ပုံ URL နှင့် အသုံးပြုသော Auth နည်းလမ်း (Google OAuth, Email/Password သို့မဟုတ် Passkey WebAuthn)။',
          'သင်ကိုယ်တိုင် ထည့်သွင်းသော ငွေစာရင်းများ: ဝင်ငွေ/ထွက်ငွေ စာရင်းများ၊ အကြွေးနှင့် ပြန်ဆပ်မှုများ၊ ဘတ်ဂျက်/စုငွေပန်းတိုင်များ၊ ပုံမှန်စာရင်းများ၊ မှတ်ချက်များနှင့် စာရင်းအုပ်စု (Ledger) အချက်အလက်များ။',
          'ဧည့်သည်စာရင်းနှင့် စက်တွင်းစစ်တမ်း: Random Visitor ID (ngwe_visitor_id) နှင့် Intl.DateTimeFormat().resolvedOptions().timeZone မှတစ်ဆင့် စက်တွင်း၌သာ ခန့်မှန်းသော နိုင်ငံ/မြို့ အချက်အလက်။ Client IP လိပ်စာကို ပြင်ပ Geolocation API များထံ လုံးဝပေးပို့ခြင်း မရှိပါ။',
        ],
      },
      {
        id: 'auth-biometrics',
        icon: 'fingerprint',
        title: '၃။ အကောင့်ဝင်ရောက်မှု၊ Passkey နှင့် Session လုံခြုံရေး',
        summary: 'ခေတ်မီ Cryptographic စံနှုန်းများဖြင့် အကောင့်နှင့် Session များကို ကာကွယ်ထားပါသည်။',
        items: [
          'စကားဝှက်များကို Argon2id (PostgreSQL backend) သို့မဟုတ် Firebase Auth စနစ်ဖြင့် လုံခြုံစွာ Hash ပြုလုပ်သိမ်းဆည်းပါသည်။',
          'Session Access Token များကို Ed25519 လက်မှတ်ဖြင့် ထုတ်ပေးပြီး Browser RAM အတွင်း၌သာ ထားရှိပါသည် (localStorage တွင် Token မသိမ်းဆည်းပါ)။ Refresh Token များကို HttpOnly; Secure; SameSite=Strict Cookie ဖြင့် Rotate လုပ်ကာ Redis token family reuse detection ဖြင့် ကာကွယ်ထားပါသည်။',
          'WebAuthn / FIDO2 Passkeys (Face ID / Touch ID): သင်၏ ဇီဝလက္ခဏာများသည် စက်ပစ္စည်း OS အတွင်း၌သာ ရှိနေပါသည်။ ဆာဗာသို့ Public Key, Credential ID, Signature Counter နှင့် စက်အမည် (Label) ကိုသာ ပေးပို့သိမ်းဆည်းပါသည်။',
          'အက်ပ် PIN Lock (ရွေးချယ်နိုင်သည်): သင်သတ်မှတ်ထားသော PIN ကို Argon2id / PBKDF2 hash ဖြင့် ကာကွယ်စစ်ဆေးပါသည်။',
          'Device session မှတ်တမ်း: ဝင်ထားသော device စာရင်းပြနိုင်ရန် device အမျိုးအစား၊ browser၊ OS၊ ဝင်ရောက်နည်းနှင့် နောက်ဆုံးသုံးချိန်ကိုသာ သိမ်းပါသည်။ IP လိပ်စာကို အပြည့်မသိမ်းဘဲ ဖြတ်တောက်ပြီးမှသာ သိမ်းပါသည်။',
          'နောက်ဆုံးသုံးစွဲချိန်: ဝန်ဆောင်မှု လည်ပတ်မှုနှင့် စီမံခန့်ခွဲမှုအတွက် အက်ပ်သုံးနေချိန် နောက်ဆုံးသုံးစွဲချိန်ကို မှတ်တမ်းတင်ပါသည်။ စာရင်းအကြောင်းအရာ မပါပါ။',
        ],
      },
      {
        id: 'storage-modes',
        icon: 'lock',
        title: '၄။ သိမ်းဆည်းမှုပုံစံနှင့် Encryption နည်းပညာ',
        summary: 'ဧည့်သည်စနစ်နှင့် Cloud Sync စနစ်နှစ်မျိုးလုံးတွင် Data Isolation နှင့် Encryption များ ထည့်သွင်းထားပါသည်။',
        items: [
          'ဧည့်သည်စနစ် (အကောင့်မဝင်ဘဲ အသုံးပြုခြင်း): ငွေစာရင်းဒေတာများကို non-extractable WebCrypto AES-256-GCM IndexedDB vault (ngwesaryin_vault_v2) ဖြင့် သင့်စက်ပစ္စည်းအတွင်း၌သာ Encrypt ပြုလုပ်သိမ်းဆည်းပြီး Cloud ဆာဗာသို့ မတင်ပို့ပါ။',
          'Cloud Sync Mode: PostgreSQL 17.6 (FORCE ROW LEVEL SECURITY tenant isolation) နှင့် Google Cloud Firebase Auth / Firestore Security Rules စနစ်ဖြင့် သီးသန့်ခွဲခြား သိမ်းဆည်းပါသည်။',
          'Cloud Encryption & Integrity: အသုံးပြုသူ PII နှင့် Daily Notes များကို AES-256-GCM envelope encryption (per-owner DEK + Vault KEK) နှင့် HMAC-SHA256 blind index ဖြင့် ကာကွယ်ထားပြီး ငွေစာရင်းပြောင်းလဲမှုများကို Immutable audit trail / Ed25519 Merkle anchoring ဖြင့် စစ်ဆေးနိုင်ပါသည်။',
          'E2EE Backup (ရွေးချယ်နိုင်သည်): ကိုယ်ပိုင်စကားဝှက်ဖြင့် Backup ထုတ်ယူရာတွင် PBKDF2-SHA256 (310,000 iterations) နှင့် AES-256-GCM ဖြင့် Client-side တွင် Encrypt ပြုလုပ်ပေးပါသည်။',
        ],
      },
      {
        id: 'third-party-permissions',
        icon: 'globe',
        title: '၅။ စက်ပစ္စည်း ခွင့်ပြုချက်များနှင့် ပြင်ပဝန်ဆောင်မှု ချိတ်ဆက်မှုများ',
        summary: 'မလိုအပ်သော Hardware ခွင့်ပြုချက်များကို HTTP Header အဆင့်မှ တားဆီးထားပါသည်။',
        items: [
          'ပိတ်ပင်ထားသော ခွင့်ပြုချက်များ: HTTP Permissions-Policy ဖြင့် Camera, Microphone, Geolocation (GPS), Payment API နှင့် USB တို့ကို အလိုအလျောက် ပိတ်ထားပါသည် (WebAuthn Passkey ကိုသာ first-party self ခွင့်ပြုထားသည်)။',
          'ငွေလဲနှုန်း (FX Rate): USD/MMK ငွေလဲနှုန်း ပြသရန် open.er-api.com သို့ ကိုယ်ရေးအချက်အလက်မပါဘဲ Public API ခေါ်ယူပါသည်။',
          'Web Push အသိပေးချက် (သင်ဖွင့်မှသာ): အသိပေးချက် ဖွင့်ထားပါက Push Endpoint နှင့် p256dh/auth Key များကို သိမ်းဆည်းပြီး အသိပေးချက် ပိတ်ချိန် သို့မဟုတ် 404/410 တုံ့ပြန်ချိန်တွင် အလိုအလျောက် ဖျက်သိမ်းပါသည်။',
          'QR Code နှင့် Hosting: အက်ပ် မျှဝေသည့် QR Code အတွက် api.qrserver.com သို့ အက်ပ်၏ Public URL ကိုသာ ပေးပို့ပါသည်။ Static Hosting နှင့် ယေဘုယျ Traffic တိုင်းတာမှုကို Cloudflare Pages / Cloudflare Web Analytics ဖြင့် ဆောင်ရွက်ပါသည်။',
        ],
      },
      {
        id: 'shared-ledgers',
        icon: 'users',
        title: '၆။ မျှဝေသုံးစွဲသော စာရင်းအုပ်စုများ (Shared Ledgers)',
        summary: 'မိသားစု သို့မဟုတ် အဖွဲ့လိုက် စာရင်းကိုင်တွင် Role-based Access Control ဖြင့် ထိန်းချုပ်ပါသည်။',
        items: [
          'Shared Ledger တစ်ခုတွင် ပိုင်ရှင် (Owner) မှ ဖိတ်ကြားထားသော အဖွဲ့ဝင်များ (Editor / Viewer) သာလျှင် သက်ဆိုင်ရာ စာရင်းအချက်အလက်များကို မြင်တွေ့ သို့မဟုတ် ပြင်ဆင်နိုင်ပါသည်။',
          'Shared Ledger ပိုင်ရှင်သည် အဖွဲ့ဝင်အသစ် ထည့်သွင်းခြင်း၊ ထုတ်ပယ်ခြင်းနှင့် ပိုင်ဆိုင်မှု လွှဲပြောင်းခြင်းတို့ကို စီမံခန့်ခွဲနိုင်ပါသည်။',
        ],
      },
      {
        id: 'retention-deletion',
        icon: 'trash',
        title: '၇။ ဒေတာသိမ်းဆည်းကာလနှင့် အကောင့်ဖျက်သိမ်းခြင်း မူဝါဒ',
        summary: `အကောင့်ဖျက်သိမ်းလိုပါက ${ACCOUNT_DELETION_GRACE_DAYS} ရက် စောင့်ဆိုင်းကာလ (Grace Period) ဖြင့် ဘေးကင်းစွာ ဆောင်ရွက်ပေးပါသည်။`,
        items: [
          'ကြိုတင်လိုအပ်ချက်: အခြားအဖွဲ့ဝင်များ ပါဝင်သော Shared Ledger ၏ ပိုင်ရှင်ဖြစ်ပါက အကောင့်မဖျက်မီ ပိုင်ဆိုင်မှုကို လွှဲပြောင်းပေးရန် သို့မဟုတ် ဖျက်သိမ်းရန် လိုအပ်ပါသည်။',
          `ချက်ချင်းပိတ်သိမ်းခြင်းနှင့် ${ACCOUNT_DELETION_GRACE_DAYS} ရက် Grace Period: ဖျက်သိမ်းရန် တောင်းဆိုပြီးသည်နှင့် အကောင့်ကို ချက်ချင်းပိတ်သိမ်းကာ ${ACCOUNT_DELETION_GRACE_DAYS} ရက်အတွင်း ပြန်လည်ဝင်ရောက်၍ Restore ပြုလုပ်နိုင်ပါသည်။`,
          `အပြီးတိုင်ဖျက်သိမ်းခြင်း: ${ACCOUNT_DELETION_GRACE_DAYS} ရက် ကျော်လွန်ပါက ကိုယ်ရေးအချက်အလက်နှင့် ကိုယ်ပိုင်စာရင်းများကို အပြီးတိုင် ဖျက်သိမ်းပြီး Shared Ledger မှတ်တမ်းဟောင်းများရှိ ဖန်တီးသူအမည်ကို "${DELETED_USER_LABEL.my}" ဟု အမည်ဖျောက် သိမ်းဆည်းပါသည်။`,
        ],
      },
      {
        id: 'rights-contact',
        icon: 'mail',
        title: '၈။ အသုံးပြုသူ အခွင့်အရေးများနှင့် ဆက်သွယ်ရန်',
        summary: 'သင်၏ ဒေတာအပေါ် ထိန်းချုပ်ခွင့် အပြည့်အဝ ရှိပါသည်။',
        items: [
          'အချိန်မရွေး CSV, Excel, JSON သို့မဟုတ် E2EE Encrypted Backup ဖြင့် ဒေတာထုတ်ယူသိမ်းဆည်းခွင့် ရှိပါသည်။',
          'အကောင့်အချက်အလက် ပြင်ဆင်ခြင်း၊ Push အသိပေးချက် ပိတ်ခြင်းနှင့် အကောင့်ဖျက်သိမ်းခြင်းတို့ကို အက်ပ်အတွင်းမှ တိုက်ရိုက်ဆောင်ရွက်နိုင်ပါသည်။',
          `ကိုယ်ရေးအချက်အလက်နှင့် ပတ်သက်၍ မေးမြန်းလိုပါက Telegram (${DEFAULT_CONTACT_INFO.telegramUsername} — ${DEFAULT_CONTACT_INFO.telegramUrl}) သို့မဟုတ် အက်ပ်အတွင်းရှိ Feedback / Account Management မှတစ်ဆင့် ဆက်သွယ်နိုင်ပါသည်။`,
        ],
      },
    ],
  },
  en: {
    title: 'Privacy Policy',
    subtitle: 'Verified data-handling and security practices implemented in NgweSarYin',
    lastUpdatedLabel: 'Last Updated',
    highlights: [
      'Zero third-party ad networks or behavioral ad SDKs',
      'Camera, GPS, Microphone & USB blocked via Permissions-Policy',
      'Passkey biometrics never leave your device OS',
      `${ACCOUNT_DELETION_GRACE_DAYS}-day reversible grace period on account deletion`,
    ],
    sections: [
      {
        id: 'overview',
        icon: 'shield',
        title: '1. Overview & Privacy Commitment',
        summary:
          'NgweSarYin treats your income, expense, debt, and budget records as strictly confidential financial data under your control.',
        items: [
          'We never sell, rent, or monetize your personal information or ledger records with data brokers or advertisers.',
          'The in-app Premium card is purely informational for NgweSarYin plans; there are zero third-party ad networks or ad tracking SDKs embedded in the application.',
        ],
      },
      {
        id: 'data-collected',
        icon: 'database',
        title: '2. Information We Collect & Process',
        summary: 'We collect only the minimum data necessary to operate Guest Mode or Cloud Sync.',
        items: [
          'Account Profile (only when signed in): Email address, display name, profile photo URL, and authentication provider metadata (Google OAuth, Email/Password, or WebAuthn Passkey).',
          'Financial Records You Enter: Income and expense transactions, debts/repayments, budgets, savings goals, recurring schedules, categories, notes, and shared ledger metadata.',
          'Privacy-Preserving Analytics: A random browser visitor identifier (ngwe_visitor_id) and coarse region inferred locally on-device from Intl.DateTimeFormat().resolvedOptions().timeZone. Your client IP address is never sent to external IP geolocation APIs.',
        ],
      },
      {
        id: 'auth-biometrics',
        icon: 'fingerprint',
        title: '3. Authentication, Passkeys & Session Security',
        summary: 'Authentication and sessions are enforced using modern cryptographic primitives.',
        items: [
          'Passwords are hashed using Argon2id on our PostgreSQL backend alongside Google Cloud Firebase Authentication for Google Sign-In.',
          'Access tokens are short-lived Ed25519 JWTs kept strictly in RAM (never written to localStorage), paired with rotating HttpOnly; Secure; SameSite=Strict refresh cookies backed by Redis reuse-family revocation.',
          'WebAuthn / FIDO2 Passkeys (Face ID / Touch ID): Biometric templates stay exclusively inside your device OS secure enclave. Servers store only the public key, credential ID, signature counter, and optional label.',
          'Optional App PIN Lock is protected via Argon2id / PBKDF2 hashing.',
          'Device session records: to show your signed-in devices we store only the device type, browser, OS, sign-in method and last active time. IP addresses are stored truncated, never in full.',
          'Last-active time: while you use the app we record your last-active time for service operation and administration. It never includes ledger contents.',
        ],
      },
      {
        id: 'storage-modes',
        icon: 'lock',
        title: '4. Storage Architecture & Encryption',
        summary: 'Clear separation between local-only Guest Mode and tenant-isolated Cloud Sync.',
        items: [
          'Guest Mode: Scoped financial records stay locally on your device inside a non-extractable WebCrypto AES-256-GCM IndexedDB vault (ngwesaryin_vault_v2) with plaintext scrubbed from localStorage, and are never uploaded unless you explicitly sign in and import.',
          'Signed-In Cloud Sync: Stored securely in PostgreSQL 17.6 with mandatory FORCE ROW LEVEL SECURITY tenant isolation and Google Cloud Firebase Auth / Firestore Security Rules compatibility.',
          'Cloud Encryption & Integrity: Account PII (email, displayName, photoURL) and Daily Notes use AES-256-GCM envelope encryption (per-owner DEK wrapped by a Vault KEK) and HMAC-SHA256 blind indexes, alongside immutable audit logs / Ed25519 Merkle anchoring.',
          'End-to-End Encrypted Backups (optional): User-initiated encrypted backups derive keys with PBKDF2-SHA256 (310,000 iterations) and encrypt payloads client-side with AES-256-GCM.',
        ],
      },
      {
        id: 'third-party-permissions',
        icon: 'globe',
        title: '5. Device Permissions & External Network Calls',
        summary: 'Unnecessary hardware permissions are restricted at the HTTP response header level.',
        items: [
          'Restricted Permissions: Permissions-Policy explicitly disables camera, microphone, geolocation, payment, and USB access (allowing only first-party WebAuthn Passkeys).',
          'Exchange Rates: Public USD/MMK exchange rates are fetched from open.er-api.com without transmitting personal or financial user data.',
          'Optional Web Push Notifications: Only if you opt in, push endpoint and ECDH/auth keys are stored to deliver alerts and automatically purged upon unsubscribe or 404/410 delivery expiration.',
          'Share QR & Hosting: Share modal QR generation sends only the public app URL to api.qrserver.com; static asset delivery and aggregate traffic metrics run on Cloudflare Pages / Cloudflare Web Analytics.',
        ],
      },
      {
        id: 'shared-ledgers',
        icon: 'users',
        title: '6. Shared Ledgers & Collaboration',
        summary: 'Collaborative ledgers enforce role-based access control among invited members.',
        items: [
          'Only members invited by a shared ledger owner can view or contribute entries according to their assigned role (viewer, editor, or owner).',
          'Ledger owners control member invitations, member removals, and ledger ownership transfers.',
        ],
      },
      {
        id: 'retention-deletion',
        icon: 'trash',
        title: '7. Data Retention & Account Deletion Policy',
        summary: `Account deletion includes a ${ACCOUNT_DELETION_GRACE_DAYS}-day safety grace period before permanent erasure.`,
        items: [
          'Shared Ledger Prerequisite: Owners of shared ledgers with active members must transfer ownership or delete/empty the shared ledger before account deletion.',
          `Immediate Deactivation & ${ACCOUNT_DELETION_GRACE_DAYS}-Day Grace Period: Upon deletion request, your account is locked immediately; you may restore it within ${ACCOUNT_DELETION_GRACE_DAYS} days by signing back in or contacting support.`,
          `Permanent Erasure: After ${ACCOUNT_DELETION_GRACE_DAYS} days, personal ledgers and PII are permanently erased, while historical entries inside other users' shared ledgers are anonymized as "${DELETED_USER_LABEL.en}".`,
        ],
      },
      {
        id: 'rights-contact',
        icon: 'mail',
        title: '8. Your Rights & Contact Information',
        summary: 'You retain full portability and control over your data.',
        items: [
          'Export your records anytime as CSV, Excel, JSON, or an E2EE passphrase-encrypted backup.',
          'Manage notification opt-ins, profile metadata, or full account deletion directly from Account Management inside the app.',
          `For privacy questions or data requests, contact support via Telegram (${DEFAULT_CONTACT_INFO.telegramUsername} — ${DEFAULT_CONTACT_INFO.telegramUrl}) or the in-app Feedback modal.`,
        ],
      },
    ],
  },
};
