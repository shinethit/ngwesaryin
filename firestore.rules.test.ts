/**
 * Firestore Rules Emulator Tests — v6.23.0 (High E), v7.5.56 additions
 *
 * Run: npm run test:rules
 * (which invokes: firebase emulators:exec --only firestore
 *   "vitest run --config vitest.rules.config.ts")
 *
 * Covers the 8 scenarios from the v6.21.1 security review, plus the
 * v7.5.56 shared-wallet fixes (tests 21–29): member privacy, self-
 * leave, ownership transfer, type-flip guard, invite accept, debts.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  collectionGroup,
  getDocs,
  addDoc,
  query,
} from 'firebase/firestore';

// ─── Constants ─────────────────────────────────────────────────
const OWNER_UID   = 'owner_uid_A';
const OWNER_EMAIL = 'owner@example.com';
const MEMBER_UID  = 'member_uid_B';
const MEMBER_EMAIL = 'member@example.com';
const OUTSIDER_UID = 'outsider_uid_C';
const OUTSIDER_EMAIL = 'outsider@example.com';
const WALLET_ID   = OWNER_UID + '_wallet_1';
const WALLET_PATH = 'sharedWallets/' + WALLET_ID;

let testEnv: RulesTestEnvironment;

// ─── Setup ─────────────────────────────────────────────────────
beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'ngwesaryin-rules-test',
    firestore: {
      rules: fs.readFileSync(
        path.resolve(__dirname, 'firestore.rules'),
        'utf8'
      ),
      host: '127.0.0.1',
      port: 8181,
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  // Seed: shared wallet owned by OWNER, shared with MEMBER (viewer only)
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, WALLET_PATH), {
      id: 'wallet_1',
      ownerUid: OWNER_UID,
      ownerEmail: OWNER_EMAIL,
      ownerName: 'Owner',
      name: 'Test Wallet',
      nameEn: 'Test Wallet',
      balance: 1000,
      sharedWith: [MEMBER_EMAIL],
      collaboratorPermissions: {
        [MEMBER_EMAIL]: {
          canAddIncome: false,
          canEditIncome: false,
          canDeleteIncome: false,
          canAddExpense: false,
          canEditExpense: false,
          canDeleteExpense: false,
        },
      },
      updatedAt: Date.now(),
    });

    // Seed: user doc for trial test
    await setDoc(doc(db, 'users', OWNER_UID), {
      userId: OWNER_UID,
      email: OWNER_EMAIL,
      plan: 'free',
      trialClaimed: false,
      premiumExpiresAt: null,
      premiumActivatedAt: null,
      premiumMonths: null,
      premiumCodeUsed: null,
      createdAt: new Date().toISOString(),
    });
  });
});

// ─── Context helpers ───────────────────────────────────────────
const asOwner = () => testEnv.authenticatedContext(OWNER_UID, { email: OWNER_EMAIL, email_verified: true }).firestore();
const asMember = () => testEnv.authenticatedContext(MEMBER_UID, { email: MEMBER_EMAIL, email_verified: true }).firestore();
const asOutsider = () => testEnv.authenticatedContext(OUTSIDER_UID, { email: OUTSIDER_EMAIL, email_verified: true }).firestore();
const asUnverifiedMember = () => testEnv.authenticatedContext(MEMBER_UID, { email: MEMBER_EMAIL, email_verified: false }).firestore();

// ─── Tests ─────────────────────────────────────────────────────
describe('Firestore Rules — shared wallet security', () => {

  it('1. Outsider cannot GET shared wallet', async () => {
    await assertFails(getDoc(doc(asOutsider(), WALLET_PATH)));
  });

  it('1b. Member CAN get shared wallet', async () => {
    await assertSucceeds(getDoc(doc(asMember(), WALLET_PATH)));
  });

  it('2. Outsider cannot LIST sharedWallets collection', async () => {
    await assertFails(getDocs(collection(asOutsider(), 'sharedWallets')));
  });

  it('3. Member cannot edit sharedWith', async () => {
    await assertFails(updateDoc(doc(asMember(), WALLET_PATH), {
      sharedWith: [MEMBER_EMAIL, OUTSIDER_EMAIL],
    }));
  });

  it('4. Member cannot edit collaboratorPermissions', async () => {
    await assertFails(updateDoc(doc(asMember(), WALLET_PATH), {
      collaboratorPermissions: {
        [MEMBER_EMAIL]: {
          canAddIncome: true,
          canEditIncome: true,
          canDeleteIncome: true,
          canAddExpense: true,
          canEditExpense: true,
          canDeleteExpense: true,
        },
      },
    }));
  });

  it('5. Member cannot write balance directly', async () => {
    await assertFails(updateDoc(doc(asMember(), WALLET_PATH), {
      balance: 999999,
    }));
  });

  it('6. Owner CAN update sharedWith and permissions', async () => {
    await assertSucceeds(updateDoc(doc(asOwner(), WALLET_PATH), {
      sharedWith: [MEMBER_EMAIL, OUTSIDER_EMAIL],
    }));
  });

  it('7. Viewer (no tx perms) cannot create shared transaction', async () => {
    const db = asMember();
    await assertFails(addDoc(collection(db, 'sharedWallets', WALLET_ID, 'transactions'), {
      id: 'tx_1',
      type: 'expense',
      amount: 100,
      walletId: WALLET_ID,
      date: '2026-10-10',
      createdAt: Date.now(),
    }));
  });

  it('8. Trial cannot be claimed twice (trialClaimed already true)', async () => {
    // Re-seed user with trialClaimed = true
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'users', OWNER_UID), {
        userId: OWNER_UID,
        email: OWNER_EMAIL,
        plan: 'premium',
        trialClaimed: true,
        premiumExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        premiumActivatedAt: new Date().toISOString(),
        premiumMonths: 3,
        premiumCodeUsed: null,
        createdAt: new Date().toISOString(),
      });
    });

    await assertFails(updateDoc(doc(asOwner(), 'users', OWNER_UID), {
      plan: 'premium',
      trialClaimed: true,
      premiumMonths: 6,   // trying to extend trial
    }));
  });

  it('9. Collaborator cannot write unrelated user subcollection (debts)', async () => {
    const db = asMember();
    await assertFails(setDoc(doc(db, 'users', OWNER_UID, 'debts', 'debt_1'), {
      id: 'debt_1',
      type: 'receivable',
      personName: 'Test',
      totalAmount: 100,
      paidAmount: 0,
      walletId: 'w1',
      status: 'active',
      createdAt: Date.now(),
    }));
  });

  it('10. sharedWalletRefs — refs read requires matching email', async () => {
    // Seed a ref for OUTSIDER only
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'sharedWalletRefs', OUTSIDER_EMAIL, 'wallets', 'some_id'), {
        docId: 'some_id',
        ownerUid: OWNER_UID,
        ownerEmail: OWNER_EMAIL,
        walletName: 'Test',
        addedAt: Date.now(),
      });
    });

    // Owner tries to read outsider's ref path → should fail
    await assertFails(getDoc(doc(asOwner(), 'sharedWalletRefs', OUTSIDER_EMAIL, 'wallets', 'some_id')));
    // Outsider reads own refs → succeeds
    await assertSucceeds(getDoc(doc(asOutsider(), 'sharedWalletRefs', OUTSIDER_EMAIL, 'wallets', 'some_id')));
  });

  // ── v6.23.4 — Delete rules ──
  it('11. Owner can DELETE own debt', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', OWNER_UID, 'debts', 'debt_1'), {
        id: 'debt_1', userId: OWNER_UID, type: 'receivable',
        personName: 'Test', totalAmount: 100, paidAmount: 0,
        walletId: 'w1', status: 'active', repayments: [],
        startDate: '2026-10-10', createdAt: Date.now(),
      });
    });
    await assertSucceeds(deleteDoc(doc(asOwner(), 'users', OWNER_UID, 'debts', 'debt_1')));
  });

  it('12. Outsider cannot DELETE owner debt', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', OWNER_UID, 'debts', 'debt_2'), {
        id: 'debt_2', userId: OWNER_UID, type: 'receivable',
        personName: 'Test', totalAmount: 100, paidAmount: 0,
        walletId: 'w1', status: 'active', repayments: [],
        startDate: '2026-10-10', createdAt: Date.now(),
      });
    });
    await assertFails(deleteDoc(doc(asOutsider(), 'users', OWNER_UID, 'debts', 'debt_2')));
  });

  it('13. Owner can DELETE own wallet', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', OWNER_UID, 'wallets', 'w1'), {
        id: 'w1', userId: OWNER_UID, name: 'Test', nameEn: 'Test',
        balance: 0, color: '#000', icon: 'Wallet', createdAt: Date.now(),
      });
    });
    await assertSucceeds(deleteDoc(doc(asOwner(), 'users', OWNER_UID, 'wallets', 'w1')));
  });

  it('14. Owner can DELETE own category', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', OWNER_UID, 'categories', 'c1'), {
        id: 'c1', userId: OWNER_UID, name: 'Test', nameEn: 'Test',
        type: 'expense', icon: 'Tag', color: '#000', createdAt: Date.now(),
      });
    });
    await assertSucceeds(deleteDoc(doc(asOwner(), 'users', OWNER_UID, 'categories', 'c1')));
  });

  it('16. Outsider cannot DELETE owner wallet', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', OWNER_UID, 'wallets', 'w_outs'), {
        id: 'w_outs', userId: OWNER_UID, name: 'T', nameEn: 'T',
        balance: 0, color: '#000', icon: 'Wallet', createdAt: Date.now(),
      });
    });
    await assertFails(deleteDoc(doc(asOutsider(), 'users', OWNER_UID, 'wallets', 'w_outs')));
  });

  it('17. Outsider cannot DELETE owner category', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', OWNER_UID, 'categories', 'c_outs'), {
        id: 'c_outs', userId: OWNER_UID, name: 'T', nameEn: 'T',
        type: 'expense', icon: 'Tag', color: '#000', createdAt: Date.now(),
      });
    });
    await assertFails(deleteDoc(doc(asOutsider(), 'users', OWNER_UID, 'categories', 'c_outs')));
  });

  it('18. Outsider cannot DELETE owner budget', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', OWNER_UID, 'budgets', 'b_outs'), {
        id: 'b_outs', userId: OWNER_UID, categoryId: 'c1',
        calcType: 'fixed', value: 100, walletId: 'all',
      });
    });
    await assertFails(deleteDoc(doc(asOutsider(), 'users', OWNER_UID, 'budgets', 'b_outs')));
  });

  it('19. Create with mismatched userId is rejected', async () => {
    await assertFails(setDoc(doc(asOwner(), 'users', OWNER_UID, 'debts', 'bad_id'), {
      id: 'bad_id', userId: 'OTHER_UID', type: 'receivable',
      personName: 'T', totalAmount: 100, paidAmount: 0,
      walletId: 'w1', status: 'active', repayments: [],
      startDate: '2026-10-10', createdAt: Date.now(),
    }));
  });

  it('20. Create with mismatched docId is rejected', async () => {
    await assertFails(setDoc(doc(asOwner(), 'users', OWNER_UID, 'debts', 'doc_a'), {
      id: 'doc_b', userId: OWNER_UID, type: 'receivable',
      personName: 'T', totalAmount: 100, paidAmount: 0,
      walletId: 'w1', status: 'active', repayments: [],
      startDate: '2026-10-10', createdAt: Date.now(),
    }));
  });

  it('15. Owner can DELETE own budget', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', OWNER_UID, 'budgets', 'b1'), {
        id: 'b1', userId: OWNER_UID, categoryId: 'c1',
        calcType: 'fixed', value: 100, walletId: 'all',
      });
    });
    await assertSucceeds(deleteDoc(doc(asOwner(), 'users', OWNER_UID, 'budgets', 'b1')));
  });

  // ── v7.5.56 — Shared wallet privacy / leave / transfer / type-flip ──

  // Helper: re-seed the shared wallet with the given member permissions.
  const seedMemberPerms = async (perms: Record<string, boolean>) => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), WALLET_PATH), {
        id: 'wallet_1',
        ownerUid: OWNER_UID,
        ownerEmail: OWNER_EMAIL,
        ownerName: 'Owner',
        name: 'Test Wallet',
        nameEn: 'Test Wallet',
        balance: 1000,
        sharedWith: [MEMBER_EMAIL],
        collaboratorPermissions: { [MEMBER_EMAIL]: perms },
        updatedAt: Date.now(),
      });
    });
  };

  it('21. [v7.5.56] Member CANNOT read the owner\'s other wallets/transactions (finding 2)', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'users', OWNER_UID, 'wallets', 'w_private'), {
        id: 'w_private', userId: OWNER_UID, name: 'Private', nameEn: 'Private',
        balance: 5000, color: '#000', icon: 'Wallet', createdAt: Date.now(),
      });
      await setDoc(doc(db, 'users', OWNER_UID, 'transactions', 'tx_private'), {
        id: 'tx_private', userId: OWNER_UID, type: 'income', amount: 5000,
        walletId: 'w_private', date: '2026-11-01', createdAt: Date.now(),
      });
    });
    // Root doc, private wallet, and private transaction: all denied,
    // even though the member is in the owner's shared wallet.
    await assertFails(getDoc(doc(asMember(), 'users', OWNER_UID)));
    await assertFails(getDoc(doc(asMember(), 'users', OWNER_UID, 'wallets', 'w_private')));
    await assertFails(getDoc(doc(asMember(), 'users', OWNER_UID, 'transactions', 'tx_private')));
    // Sanity: the owner can still read their own data.
    await assertSucceeds(getDoc(doc(asOwner(), 'users', OWNER_UID, 'wallets', 'w_private')));
  });

  it('22. [v7.5.56] Member CAN remove themself from sharedWith (self-leave, finding 1)', async () => {
    await assertSucceeds(updateDoc(doc(asMember(), WALLET_PATH), {
      sharedWith: [],
      collaboratorPermissions: {},
      updatedAt: Date.now(),
    }));
    // …but still cannot remove anyone else / add anyone (test 3 covers
    // adding; removing another member while keeping themself also fails
    // because the removed entry would not be the leaver).
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), WALLET_PATH), {
        id: 'wallet_1', ownerUid: OWNER_UID, ownerEmail: OWNER_EMAIL,
        ownerName: 'Owner', name: 'Test Wallet', nameEn: 'Test Wallet',
        balance: 1000, sharedWith: [MEMBER_EMAIL, OUTSIDER_EMAIL],
        collaboratorPermissions: {}, updatedAt: Date.now(),
      });
    });
    await assertFails(updateDoc(doc(asMember(), WALLET_PATH), {
      sharedWith: [MEMBER_EMAIL],
      collaboratorPermissions: {},
      updatedAt: Date.now(),
    }));
  });

  it('23. [v7.5.56] Owner CAN transfer ownership to a member', async () => {
    // A MEMBER cannot transfer ownership to themself while OWNER_UID owns the wallet…
    await assertFails(updateDoc(doc(asMember(), WALLET_PATH), {
      ownerUid: MEMBER_UID,
      ownerEmail: MEMBER_EMAIL,
      ownerName: 'Member',
      updatedAt: Date.now(),
    }));
    // …while the OWNER CAN transfer ownership to that member.
    await assertSucceeds(updateDoc(doc(asOwner(), WALLET_PATH), {
      ownerUid: MEMBER_UID,
      ownerEmail: MEMBER_EMAIL,
      ownerName: 'Member',
      updatedAt: Date.now(),
    }));
  });

  it('24. [v7.5.56] Edit CANNOT flip a transaction type without the old-type permission (finding 7)', async () => {
    // Seed an expense transaction in the shared wallet.
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'sharedWallets', WALLET_ID, 'transactions', 'tx_exp'), {
        id: 'tx_exp', type: 'expense', amount: 100,
        walletId: WALLET_ID, date: '2026-11-01', createdAt: Date.now(),
      });
    });
    // Member holds ONLY canEditIncome: flipping expense -> income fails.
    await seedMemberPerms({
      canAddIncome: false, canEditIncome: true, canDeleteIncome: false,
      canAddExpense: false, canEditExpense: false, canDeleteExpense: false,
    });
    await assertFails(updateDoc(doc(asMember(), 'sharedWallets', WALLET_ID, 'transactions', 'tx_exp'), {
      type: 'income', amount: 100, walletId: WALLET_ID,
    }));
    // Same-type edit with the matching permission succeeds.
    await seedMemberPerms({
      canAddIncome: false, canEditIncome: false, canDeleteIncome: false,
      canAddExpense: false, canEditExpense: true, canDeleteExpense: false,
    });
    await assertSucceeds(updateDoc(doc(asMember(), 'sharedWallets', WALLET_ID, 'transactions', 'tx_exp'), {
      type: 'expense', amount: 150, walletId: WALLET_ID,
    }));
    // With BOTH edit permissions, the flip is allowed.
    await seedMemberPerms({
      canAddIncome: false, canEditIncome: true, canDeleteIncome: false,
      canAddExpense: false, canEditExpense: true, canDeleteExpense: false,
    });
    await assertSucceeds(updateDoc(doc(asMember(), 'sharedWallets', WALLET_ID, 'transactions', 'tx_exp'), {
      type: 'income', amount: 150, walletId: WALLET_ID,
    }));
  });

  it('25. [v7.5.56] Invitee CAN accept their own ref (status only)', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'sharedWalletRefs', MEMBER_EMAIL, 'wallets', WALLET_ID), {
        docId: WALLET_ID, ownerUid: OWNER_UID, ownerEmail: OWNER_EMAIL,
        walletName: 'Test Wallet', addedAt: Date.now(), status: 'pending',
      });
    });
    await assertSucceeds(updateDoc(
      doc(asMember(), 'sharedWalletRefs', MEMBER_EMAIL, 'wallets', WALLET_ID),
      { status: 'accepted' }
    ));
    // …but cannot rewrite any other ref field.
    await assertFails(updateDoc(
      doc(asMember(), 'sharedWalletRefs', MEMBER_EMAIL, 'wallets', WALLET_ID),
      { walletName: 'Hacked' }
    ));
    // Decline = delete own ref.
    await assertSucceeds(deleteDoc(
      doc(asMember(), 'sharedWalletRefs', MEMBER_EMAIL, 'wallets', WALLET_ID)
    ));
  });

  it('26. [v7.5.56] Member can read ONLY debts of a shared wallet, not other debts', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'users', OWNER_UID, 'debts', 'debt_shared'), {
        id: 'debt_shared', userId: OWNER_UID, type: 'receivable',
        personName: 'Shared', totalAmount: 100, paidAmount: 0,
        walletId: 'wallet_1', status: 'active', repayments: [],
        startDate: '2026-11-01', createdAt: Date.now(),
      });
      await setDoc(doc(db, 'users', OWNER_UID, 'debts', 'debt_private'), {
        id: 'debt_private', userId: OWNER_UID, type: 'receivable',
        personName: 'Private', totalAmount: 100, paidAmount: 0,
        walletId: 'w_private', status: 'active', repayments: [],
        startDate: '2026-11-01', createdAt: Date.now(),
      });
    });
    // walletId 'wallet_1' belongs to shared doc OWNER_UID_wallet_1.
    await assertSucceeds(getDoc(doc(asMember(), 'users', OWNER_UID, 'debts', 'debt_shared')));
    // walletId 'w_private' is not a shared wallet for this member.
    await assertFails(getDoc(doc(asMember(), 'users', OWNER_UID, 'debts', 'debt_private')));
  });

  it('27. [v7.5.56] Member still cannot LIST sharedWallets (privacy)', async () => {
    await assertFails(getDocs(collection(asMember(), 'sharedWallets')));
  });

  it('28. [v7.5.56] Member CAN write ONLY their own memberUids entry (email → own uid)', async () => {
    // Own entry, own uid: allowed.
    await assertSucceeds(updateDoc(doc(asMember(), WALLET_PATH), {
      memberUids: { [MEMBER_EMAIL]: MEMBER_UID },
    }));
    // Own entry pointing at someone else's uid: denied.
    await assertFails(updateDoc(doc(asMember(), WALLET_PATH), {
      memberUids: { [MEMBER_EMAIL]: OUTSIDER_UID },
    }));
    // Another member's entry: denied (diff touches a key that is not mine).
    await assertFails(updateDoc(doc(asMember(), WALLET_PATH), {
      memberUids: { [MEMBER_EMAIL]: MEMBER_UID, [OUTSIDER_EMAIL]: OUTSIDER_UID },
    }));
    // …and the owner may write the map (e.g. as part of a transfer).
    await assertSucceeds(updateDoc(doc(asOwner(), WALLET_PATH), {
      memberUids: { [MEMBER_EMAIL]: MEMBER_UID },
    }));
  });

  it('29. [v7.5.56] Debts mirror: members read it; only owner/creator write it', async () => {
    const DEBT_PATH = WALLET_PATH + '/debts/debt_1';
    const memberDebt = {
      id: 'debt_1',
      sharedWalletId: WALLET_ID,
      createdBy: MEMBER_UID,
      createdByName: 'Member',
      walletId: 'wallet_1',
      totalAmount: 5000,
    };
    // Member (creator) can create their own debt mirror.
    await assertSucceeds(setDoc(doc(asMember(), DEBT_PATH), memberDebt));
    // Member can read it; outsider cannot.
    await assertSucceeds(getDoc(doc(asMember(), DEBT_PATH)));
    await assertFails(getDoc(doc(asOutsider(), DEBT_PATH)));
    // Outsider cannot create in it.
    await assertFails(setDoc(doc(asOutsider(), DEBT_PATH), memberDebt));
    // Owner can update it.
    await assertSucceeds(updateDoc(doc(asOwner(), DEBT_PATH), { totalAmount: 6000 }));
    // Outsider cannot update or delete it.
    await assertFails(updateDoc(doc(asOutsider(), DEBT_PATH), { totalAmount: 7000 }));
    await assertFails(deleteDoc(doc(asOutsider(), DEBT_PATH)));
    // Member-creator can delete their own mirror.
    await assertSucceeds(deleteDoc(doc(asMember(), DEBT_PATH)));
  });

  // ── v7.5.82 — Shop price alerts + items-only public-shop update ──
  // NOTE: `npm run test:rules` needs Java (Firestore emulator) — there
  // is NO Java on this VM, so these tests are written but UNRUN here;
  // run them on a machine with Java, or rely on the hand-verification
  // in firestore.rules (i)–(vi).

  const ADMIN_UID = 'admin_uid_A';
  const ADMIN_EMAIL = 'khunthanshwe@gmail.com';
  const asAdmin = () => testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();
  const asUnverifiedAdmin = () => testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: false }).firestore();

  const seedPublicShop = async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'public_shops', 'shop_1'), {
        id: 'shop_1',
        name: 'Denko Shop',
        addedByUid: OWNER_UID,
        addedBy: OWNER_EMAIL,
        createdAt: 1790000000000,
        items: [{ name: 'Rice', unit: 'kg', price: 5000 }],
      });
    });
  };

  const seedPriceAlert = async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'shop_price_alerts', 'shop_1_rice_kg'), {
        shopId: 'shop_1',
        shopName: 'Denko Shop',
        itemName: 'Rice',
        unit: 'kg',
        oldPrice: 5000,
        newPrice: 6500,
        reportedByUid: MEMBER_UID,
        reportedBy: MEMBER_EMAIL,
        reportedAt: 1790000000000,
        status: 'pending',
      });
    });
  };

  it('30. [v7.5.82] Signed-in non-adder CAN update ONLY the items field of a public shop', async () => {
    await seedPublicShop();
    await assertSucceeds(updateDoc(doc(asMember(), 'public_shops', 'shop_1'), {
      items: [{ name: 'Rice', unit: 'kg', price: 6500 }],
    }));
  });

  it('31. [v7.5.82] Signed-in non-adder CANNOT update the name, or name + items together', async () => {
    await seedPublicShop();
    await assertFails(updateDoc(doc(asMember(), 'public_shops', 'shop_1'), { name: 'Hacked Shop' }));
    await assertFails(updateDoc(doc(asMember(), 'public_shops', 'shop_1'), {
      name: 'Hacked Shop',
      items: [{ name: 'Rice', unit: 'kg', price: 6500 }],
    }));
    // Sanity: the adder can still update the name (old rule untouched).
    await assertSucceeds(updateDoc(doc(asOwner(), 'public_shops', 'shop_1'), { name: 'Denko Shop 2' }));
  });

  it('32. [v7.5.82] Signed-in non-adder CANNOT delete a public shop', async () => {
    await seedPublicShop();
    await assertFails(deleteDoc(doc(asMember(), 'public_shops', 'shop_1')));
    // Sanity: the adder can still delete it.
    await assertSucceeds(deleteDoc(doc(asOwner(), 'public_shops', 'shop_1')));
  });

  it('33. [v7.5.82] Reporter CAN create a price alert with their own uid', async () => {
    await assertSucceeds(setDoc(doc(asMember(), 'shop_price_alerts', 'shop_1_rice_kg'), {
      shopId: 'shop_1', shopName: 'Denko Shop', itemName: 'Rice', unit: 'kg',
      oldPrice: 5000, newPrice: 6500,
      reportedByUid: MEMBER_UID, reportedBy: MEMBER_EMAIL,
      reportedAt: 1790000000000, status: 'pending',
    }));
    // …but NOT with someone else's uid.
    await assertFails(setDoc(doc(asMember(), 'shop_price_alerts', 'shop_1_rice_kg'), {
      shopId: 'shop_1', shopName: 'Denko Shop', itemName: 'Rice', unit: 'kg',
      oldPrice: 5000, newPrice: 6500,
      reportedByUid: OWNER_UID, reportedBy: OWNER_EMAIL,
      reportedAt: 1790000000000, status: 'pending',
    }));
  });

  it('34. [v7.5.82] Non-admin CANNOT read price alerts (not even the reporter)', async () => {
    await seedPriceAlert();
    await assertFails(getDoc(doc(asMember(), 'shop_price_alerts', 'shop_1_rice_kg')));
    await assertFails(getDoc(doc(asOutsider(), 'shop_price_alerts', 'shop_1_rice_kg')));
    await assertFails(getDocs(collection(asMember(), 'shop_price_alerts')));
  });

  it('35. [v7.5.82] Admin CAN read and update (dismiss/resolve) price alerts', async () => {
    await seedPriceAlert();
    await assertSucceeds(getDoc(doc(asAdmin(), 'shop_price_alerts', 'shop_1_rice_kg')));
    await assertSucceeds(getDocs(collection(asAdmin(), 'shop_price_alerts')));
    await assertSucceeds(updateDoc(doc(asAdmin(), 'shop_price_alerts', 'shop_1_rice_kg'), { status: 'dismissed' }));
    await assertSucceeds(updateDoc(doc(asAdmin(), 'shop_price_alerts', 'shop_1_rice_kg'), { status: 'resolved' }));
  });

  // ── v7.5.92 — Trial + activation-code fixes ──
  // NOTE: same Java caveat as the v7.5.82 tests above — written but
  // UNRUN on this VM (no Java for the Firestore emulator).

  // Seed helper: a user doc EXACTLY as AuthContext signupWithEmail
  // writes it (AuthContext.tsx:897-905) — NO premiumCodeUsed, NO
  // trialClaimed, NO premiumActivatedAt, NO premiumMonths. This is
  // the production shape the old rules (direct premiumCodeUsed
  // access) rejected on every trial claim.
  const seedProductionUser = async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', OWNER_UID), {
        userId: OWNER_UID,
        email: OWNER_EMAIL,
        displayName: 'Owner',
        photoURL: '',
        plan: 'free',
        collaborators: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    });
  };

  const CODE_ID = 'TESTCODE123';

  const seedUnusedCode = async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'activationCodes', CODE_ID), {
        code: CODE_ID,
        isUsed: false,
        months: 3,
        createdAt: new Date().toISOString(),
        createdBy: ADMIN_UID,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      });
    });
  };

  it('36. [v7.5.92] Trial SUCCEEDS on a production-shaped user doc (no premiumCodeUsed field)', async () => {
    await seedProductionUser();
    await assertSucceeds(updateDoc(doc(asOwner(), 'users', OWNER_UID), {
      plan: 'premium',
      premiumExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      premiumActivatedAt: new Date().toISOString(),
      premiumMonths: 3,
      trialClaimed: true,
      trialClaimedAt: new Date().toISOString(),
      premiumCodeUsed: null,
    }));
  });

  it('37. [v7.5.92] Code redeem SUCCEEDS with the burn-first order', async () => {
    await seedProductionUser();
    await seedUnusedCode();
    // Step 1 — burn the code first (isUsed false -> true, usedBy = me).
    await assertSucceeds(updateDoc(doc(asOwner(), 'activationCodes', CODE_ID), {
      isUsed: true,
      usedBy: OWNER_UID,
    }));
    // Step 2 — then write the profile upgrade against the burned code.
    await assertSucceeds(updateDoc(doc(asOwner(), 'users', OWNER_UID), {
      plan: 'premium',
      premiumExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      premiumActivatedAt: new Date().toISOString(),
      premiumMonths: 3,
      premiumCodeUsed: CODE_ID,
    }));
  });

  it('38. [v7.5.92] Trial SUCCEEDS even when the update omits premiumCodeUsed (rules .get() hardening)', async () => {
    await seedProductionUser();
    // The app now writes premiumCodeUsed: null (test 36), but the
    // hardened rule must ALSO allow a trial update that omits the
    // field entirely — under the OLD direct-access rule this was
    // denied (missing-field error); under .get() it passes.
    await assertSucceeds(updateDoc(doc(asOwner(), 'users', OWNER_UID), {
      plan: 'premium',
      premiumExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      premiumActivatedAt: new Date().toISOString(),
      premiumMonths: 3,
      trialClaimed: true,
      trialClaimedAt: new Date().toISOString(),
    }));
  });

  // ── v7.6.24 — Shared custom units (public_units) ──
  // NOTE: same Java caveat as the v7.5.82/v7.5.92 tests above —
  // written but UNRUN on this VM (no Java for the Firestore
  // emulator).

  const asGuest = () => testEnv.unauthenticatedContext().firestore();

  const seedPublicUnit = async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'public_units', 'unit_1'), {
        value: 'ဗူး',
        addedByUid: OWNER_UID,
        addedBy: OWNER_EMAIL,
        createdAt: 1790000000000,
      });
    });
  };

  it('39. [v7.6.24] ANYONE (signed-in, other account, anonymous) CAN read public_units', async () => {
    await seedPublicUnit();
    await assertSucceeds(getDoc(doc(asOwner(), 'public_units', 'unit_1')));
    await assertSucceeds(getDoc(doc(asOutsider(), 'public_units', 'unit_1')));
    await assertSucceeds(getDoc(doc(asGuest(), 'public_units', 'unit_1')));
    await assertSucceeds(getDocs(collection(asGuest(), 'public_units')));
  });

  it('40. [v7.6.24] Signed-in CAN create a unit with their own uid + valid value; wrong uid / empty / overlong / anonymous DENIED', async () => {
    await assertSucceeds(setDoc(doc(asMember(), 'public_units', 'unit_2'), {
      value: 'ဗူး',
      addedByUid: MEMBER_UID,
      addedBy: MEMBER_EMAIL,
      createdAt: 1790000000000,
    }));
    // …but NOT with someone else's uid.
    await assertFails(setDoc(doc(asMember(), 'public_units', 'unit_3'), {
      value: 'ဗူး',
      addedByUid: OWNER_UID,
      addedBy: OWNER_EMAIL,
      createdAt: 1790000000000,
    }));
    // …NOT with an empty value.
    await assertFails(setDoc(doc(asMember(), 'public_units', 'unit_4'), {
      value: '',
      addedByUid: MEMBER_UID,
      addedBy: MEMBER_EMAIL,
      createdAt: 1790000000000,
    }));
    // …but a value up to the 60 bound succeeds (ASCII: bytes == chars).
    await assertSucceeds(setDoc(doc(asMember(), 'public_units', 'unit_5'), {
      value: 'a'.repeat(60),
      addedByUid: MEMBER_UID,
      addedBy: MEMBER_EMAIL,
      createdAt: 1790000000000,
    }));
    // …NOT with a value over 60 chars (ASCII: bytes == chars).
    await assertFails(setDoc(doc(asMember(), 'public_units', 'unit_6'), {
      value: 'a'.repeat(61),
      addedByUid: MEMBER_UID,
      addedBy: MEMBER_EMAIL,
      createdAt: 1790000000000,
    }));
    // …and anonymous users cannot create at all.
    await assertFails(setDoc(doc(asGuest(), 'public_units', 'unit_6'), {
      value: 'ဗူး',
      addedByUid: 'anon',
      addedBy: 'anon',
      createdAt: 1790000000000,
    }));
  });

  it('41. [v7.6.24] Signed-in non-admin CANNOT update/delete a unit (even the adder); admin CAN', async () => {
    await seedPublicUnit();
    await assertFails(updateDoc(doc(asOwner(), 'public_units', 'unit_1'), { value: 'ထုပ်' }));
    await assertFails(deleteDoc(doc(asOwner(), 'public_units', 'unit_1')));
    await assertSucceeds(updateDoc(doc(asAdmin(), 'public_units', 'unit_1'), { value: 'ထုပ်' }));
    await assertSucceeds(deleteDoc(doc(asAdmin(), 'public_units', 'unit_1')));
  });

  // ── Phase 2 — Security & Email Verification Hardening ──

  it('42. [phase2] Unverified email member CANNOT access sharedWallets or sharedWalletRefs', async () => {
    await assertFails(getDoc(doc(asUnverifiedMember(), WALLET_PATH)));
    await assertFails(getDoc(doc(asUnverifiedMember(), 'sharedWalletRefs', MEMBER_EMAIL, 'wallets', WALLET_ID)));
  });

  it('43. [phase2] Unverified email matching master admin CANNOT create /admins or read /visitors', async () => {
    await assertFails(setDoc(doc(asUnverifiedAdmin(), 'admins', ADMIN_UID), {
      email: ADMIN_EMAIL,
      createdAt: new Date().toISOString(),
    }));
    await assertFails(getDocs(collection(asUnverifiedAdmin(), 'visitors')));
  });

  it('44. [phase2] Expired activation code (expiresAtMs) and months mismatch DENIED', async () => {
    await seedProductionUser();
    const EXPIRED_CODE = 'EXPIRED1';
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'activationCodes', EXPIRED_CODE), {
        code: EXPIRED_CODE,
        isUsed: false,
        months: 1,
        createdAt: new Date(Date.now() - 400 * 86400000).toISOString(),
        createdBy: ADMIN_UID,
        expiresAt: new Date(Date.now() - 86400000).toISOString(),
        expiresAtMs: Date.now() - 86400000,
      });
    });
    await assertFails(updateDoc(doc(asOwner(), 'activationCodes', EXPIRED_CODE), {
      isUsed: true,
      usedBy: OWNER_UID,
    }));

    await seedUnusedCode(); // months: 3
    await assertSucceeds(updateDoc(doc(asOwner(), 'activationCodes', CODE_ID), {
      isUsed: true,
      usedBy: OWNER_UID,
    }));
    // Trying to claim 999 months with a 3-month code must fail.
    await assertFails(updateDoc(doc(asOwner(), 'users', OWNER_UID), {
      plan: 'premium',
      premiumMonths: 999,
      premiumExpiresAt: new Date(Date.now() + 999 * 30 * 86400000).toISOString(),
      premiumActivatedAt: new Date().toISOString(),
      premiumCodeUsed: CODE_ID,
    }));
  });

  it('45. [phase2] User cannot mutate immutable createdAt or userId on update', async () => {
    await seedProductionUser();
    await assertFails(updateDoc(doc(asOwner(), 'users', OWNER_UID), {
      createdAt: new Date(Date.now() + 86400000).toISOString(),
    }));
    await assertFails(updateDoc(doc(asOwner(), 'users', OWNER_UID), {
      userId: 'someone_else',
    }));
  });

  it('46. [phase2] Visitors collection blocks member identity spoofing and cross-user tampering', async () => {
    // Guest cannot spoof member record (`u_` / `isGuest: false`).
    await assertFails(setDoc(doc(asGuest(), 'visitors', 'u_fake'), {
      id: 'u_fake',
      isGuest: false,
      userId: OWNER_UID,
      country: 'Myanmar',
      countryCode: 'MM',
      city: 'Yangon',
      device: 'desktop',
      browser: 'Chrome',
      visitCount: 1,
      firstSeenAt: Date.now(),
      lastActiveAt: Date.now(),
    }));
    // Seed a valid member visitor record.
    await setDoc(doc(asOwner(), 'visitors', `u_${OWNER_UID}`), {
      id: `u_${OWNER_UID}`,
      isGuest: false,
      userId: OWNER_UID,
      userEmail: OWNER_EMAIL,
      country: 'Myanmar',
      countryCode: 'MM',
      city: 'Yangon',
      device: 'desktop',
      browser: 'Chrome',
      visitCount: 1,
      firstSeenAt: 1700000000000,
      lastActiveAt: 1700000000000,
    });
    // Another user or guest cannot alter the member visitor record.
    await assertFails(updateDoc(doc(asGuest(), 'visitors', `u_${OWNER_UID}`), {
      visitCount: 99,
      lastActiveAt: Date.now(),
    }));
    await assertFails(updateDoc(doc(asMember(), 'visitors', `u_${OWNER_UID}`), {
      visitCount: 99,
      lastActiveAt: Date.now(),
    }));
  });

  it('47. [phase2] Non-adder public_shops items-only update rejects non-list or wiping non-empty list', async () => {
    await seedPublicShop();
    await assertFails(updateDoc(doc(asMember(), 'public_shops', 'shop_1'), {
      items: 'corrupted' as unknown as unknown[],
    }));
    await assertFails(updateDoc(doc(asMember(), 'public_shops', 'shop_1'), {
      items: [],
    }));
  });

  // ── Phase 5 — Unified Single-Account Email Registry & accountUuid ──

  const VALID_HASH_A = 'a'.repeat(64);
  const VALID_HASH_B = 'b'.repeat(64);

  it('48. [phase5] Anyone can GET /emailRegistry/{emailHash}, non-admins CANNOT LIST, admin CAN LIST', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'emailRegistry', VALID_HASH_A), {
        emailHash: VALID_HASH_A,
        uid: OWNER_UID,
        providers: ['password'],
        createdAt: 1790000000000,
        updatedAt: 1790000000000,
      });
    });

    await assertSucceeds(getDoc(doc(asGuest(), 'emailRegistry', VALID_HASH_A)));
    await assertSucceeds(getDoc(doc(asOutsider(), 'emailRegistry', VALID_HASH_A)));
    await assertFails(getDocs(collection(asGuest(), 'emailRegistry')));
    await assertFails(getDocs(collection(asOwner(), 'emailRegistry')));
    await assertSucceeds(getDocs(collection(asAdmin(), 'emailRegistry')));
  });

  it('49. [phase5] Owner can create/update own /emailRegistry/{emailHash}; rejects invalid hash, PII fields, or bad providers', async () => {
    await assertSucceeds(setDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_A), {
      emailHash: VALID_HASH_A,
      uid: OWNER_UID,
      providers: ['password'],
      createdAt: 1790000000000,
      updatedAt: 1790000000000,
    }));

    // Merge-update adding google.com while preserving uid & createdAt succeeds.
    await assertSucceeds(setDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_A), {
      emailHash: VALID_HASH_A,
      uid: OWNER_UID,
      providers: ['password', 'google.com'],
      createdAt: 1790000000000,
      updatedAt: 1790000005000,
    }, { merge: true }));

    // Non-64-hex document ID rejected.
    await assertFails(setDoc(doc(asOwner(), 'emailRegistry', 'owner@example.com'), {
      emailHash: 'owner@example.com',
      uid: OWNER_UID,
      providers: ['password'],
      createdAt: 1790000000000,
      updatedAt: 1790000000000,
    }));

    // Extra raw email PII field rejected.
    await assertFails(setDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_B), {
      emailHash: VALID_HASH_B,
      email: OWNER_EMAIL,
      uid: OWNER_UID,
      providers: ['password'],
      createdAt: 1790000000000,
      updatedAt: 1790000000000,
    }));

    // Empty or oversized providers list rejected.
    await assertFails(setDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_B), {
      emailHash: VALID_HASH_B,
      uid: OWNER_UID,
      providers: [],
      createdAt: 1790000000000,
      updatedAt: 1790000000000,
    }));
    await assertFails(setDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_B), {
      emailHash: VALID_HASH_B,
      uid: OWNER_UID,
      providers: ['a', 'b', 'c', 'd', 'e', 'f'],
      createdAt: 1790000000000,
      updatedAt: 1790000000000,
    }));
  });

  it('50. [phase5] Non-owner CANNOT overwrite/hijack/delete another user emailRegistry; owner & admin CAN delete', async () => {
    await assertSucceeds(setDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_A), {
      emailHash: VALID_HASH_A,
      uid: OWNER_UID,
      providers: ['google.com'],
      createdAt: 1790000000000,
      updatedAt: 1790000000000,
    }));

    // Guest cannot create or delete.
    await assertFails(setDoc(doc(asGuest(), 'emailRegistry', VALID_HASH_B), {
      emailHash: VALID_HASH_B,
      uid: OWNER_UID,
      providers: ['password'],
      createdAt: 1790000000000,
      updatedAt: 1790000000000,
    }));
    await assertFails(deleteDoc(doc(asGuest(), 'emailRegistry', VALID_HASH_A)));

    // Another signed-in user cannot hijack or delete OWNER_UID's entry.
    await assertFails(setDoc(doc(asMember(), 'emailRegistry', VALID_HASH_A), {
      emailHash: VALID_HASH_A,
      uid: MEMBER_UID,
      providers: ['password'],
      createdAt: 1790000000000,
      updatedAt: 1790000001000,
    }, { merge: true }));
    await assertFails(deleteDoc(doc(asMember(), 'emailRegistry', VALID_HASH_A)));

    // Owner cannot mutate createdAt or uid on existing entry.
    await assertFails(updateDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_A), {
      createdAt: 1790000009999,
      updatedAt: 1790000009999,
    }));
    await assertFails(updateDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_A), {
      uid: MEMBER_UID,
      updatedAt: 1790000009999,
    }));

    // Owner CAN delete their own entry, and admin CAN delete any entry.
    await assertSucceeds(deleteDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_A)));
    await assertSucceeds(setDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_A), {
      emailHash: VALID_HASH_A,
      uid: OWNER_UID,
      providers: ['google.com'],
      createdAt: 1790000000000,
      updatedAt: 1790000000000,
    }));
    await assertSucceeds(deleteDoc(doc(asAdmin(), 'emailRegistry', VALID_HASH_A)));
  });

  it('51. [phase5] /users/{userId} accepts accountUuid + canonicalEmail backfill once and keeps accountUuid immutable', async () => {
    await seedProductionUser();
    const uuid1 = '11111111-1111-4111-8111-111111111111';
    const uuid2 = '22222222-2222-4222-8222-222222222222';

    await assertSucceeds(setDoc(doc(asOwner(), 'users', OWNER_UID), {
      accountUuid: uuid1,
      canonicalEmail: OWNER_EMAIL,
      updatedAt: new Date().toISOString(),
    }, { merge: true }));

    // Subsequent normal profile sync (without touching accountUuid) still succeeds.
    await assertSucceeds(setDoc(doc(asOwner(), 'users', OWNER_UID), {
      displayName: 'Updated Owner',
      updatedAt: new Date().toISOString(),
    }, { merge: true }));

    // Trying to overwrite an already-assigned accountUuid fails.
    await assertFails(updateDoc(doc(asOwner(), 'users', OWNER_UID), {
      accountUuid: uuid2,
    }));
  });

  it('52. [phase5.2] Owner CAN delete own /users/{userId} doc for self-service account deletion; outsider CANNOT', async () => {
    await seedProductionUser();
    await assertFails(deleteDoc(doc(asMember(), 'users', OWNER_UID)));
    await assertFails(deleteDoc(doc(asGuest(), 'users', OWNER_UID)));
    await assertSucceeds(deleteDoc(doc(asOwner(), 'users', OWNER_UID)));
  });

  it('53. [phase5.3] /emailRegistry/{emailHash} accepts pending_deletion hold status + reactivation to active; rejects invalid status', async () => {
    await assertSucceeds(setDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_A), {
      emailHash: VALID_HASH_A,
      uid: OWNER_UID,
      providers: ['password'],
      status: 'active',
      deletionScheduledFor: null,
      createdAt: 1790000000000,
      updatedAt: 1790000000000,
    }));

    const scheduledFor = 1790000000000 + 90 * 86_400_000;
    await assertSucceeds(updateDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_A), {
      status: 'pending_deletion',
      deletionScheduledFor: scheduledFor,
      updatedAt: 1790000001000,
    }));

    // Invalid status must be denied.
    await assertFails(updateDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_A), {
      status: 'bogus_status',
      updatedAt: 1790000002000,
    }));

    // Reactivating back to active succeeds.
    await assertSucceeds(updateDoc(doc(asOwner(), 'emailRegistry', VALID_HASH_A), {
      status: 'active',
      deletionScheduledFor: null,
      updatedAt: 1790000003000,
    }));
  });

  it('54. [phase5.3] Shared wallet member self-leave CAN append own uid to deletedMemberUids; CANNOT inject another uid', async () => {
    // Injecting an unrelated uid into deletedMemberUids must fail.
    await assertFails(updateDoc(doc(asMember(), WALLET_PATH), {
      sharedWith: [],
      collaboratorPermissions: {},
      deletedMemberUids: [OUTSIDER_UID],
      updatedAt: new Date().toISOString(),
    }));

    // Appending member own uid while removing self from sharedWith succeeds.
    await assertSucceeds(updateDoc(doc(asMember(), WALLET_PATH), {
      sharedWith: [],
      collaboratorPermissions: {},
      deletedMemberUids: [MEMBER_UID],
      updatedAt: new Date().toISOString(),
    }));
  });

  it('55. [phase6] /users/{uid}/passkeys: owner can read, rename deviceLabel, and delete; CANNOT create or tamper credId', async () => {
    const passkeyPath = `users/${OWNER_UID}/passkeys/cred_abc_1`;
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), passkeyPath), {
        credId: 'cred_abc_1',
        uid: OWNER_UID,
        deviceLabel: 'iPhone',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      });
    });

    await assertSucceeds(getDoc(doc(asOwner(), passkeyPath)));
    await assertFails(getDoc(doc(asMember(), passkeyPath)));

    // Client create must fail (server-verified endpoint only).
    await assertFails(setDoc(doc(asOwner(), `users/${OWNER_UID}/passkeys/cred_forged`), {
      credId: 'cred_forged',
      uid: OWNER_UID,
      deviceLabel: 'Forged',
    }));

    // Owner can rename deviceLabel + updatedAt, but NOT credId/uid.
    await assertSucceeds(updateDoc(doc(asOwner(), passkeyPath), {
      deviceLabel: 'My iPhone 16',
      updatedAt: '2026-01-02T00:00:00.000Z',
    }));
    await assertFails(updateDoc(doc(asOwner(), passkeyPath), {
      credId: 'tampered',
      updatedAt: '2026-01-02T00:00:00.000Z',
    }));

    // Owner can delete own passkey; outsider cannot.
    await assertFails(deleteDoc(doc(asMember(), passkeyPath)));
    await assertSucceeds(deleteDoc(doc(asOwner(), passkeyPath)));
  });

  it('56. [phase6] /passkeyIndex/{credIdHash} denies ALL client SDK reads and writes (even admin)', async () => {
    const idxPath = `passkeyIndex/${VALID_HASH_A}`;
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), idxPath), {
        credIdHash: VALID_HASH_A,
        credId: 'cred_abc_1',
        uid: OWNER_UID,
        publicKeyBase64: 'AAAA',
        counter: 0,
      });
    });

    await assertFails(getDoc(doc(asGuest(), idxPath)));
    await assertFails(getDoc(doc(asOwner(), idxPath)));
    await assertFails(getDoc(doc(asAdmin(), idxPath)));
    await assertFails(setDoc(doc(asOwner(), idxPath), { uid: OWNER_UID }));
    await assertFails(setDoc(doc(asAdmin(), idxPath), { uid: OWNER_UID }));
    await assertFails(deleteDoc(doc(asAdmin(), idxPath)));
  });

  it('57. [phase7] /users/{uid}/pushSubscriptions: owner can register/update/read/delete own subscription; cross-user denied', async () => {
    const subId = 'sub_hash_abc123';
    const subPath = `users/${OWNER_UID}/pushSubscriptions/${subId}`;
    const validDoc = {
      id: subId,
      userId: OWNER_UID,
      endpoint: 'https://fcm.googleapis.com/fcm/send/example-token-123',
      p256dh: 'BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      auth: 'AAAAAAAAAAAAAAAAAAAAAA',
      dailyReminderEnabled: true,
      dailyReminderHour: 21,
      dailyReminderMinute: 0,
    };

    await assertSucceeds(setDoc(doc(asOwner(), subPath), validDoc));
    await assertSucceeds(getDoc(doc(asOwner(), subPath)));
    await assertFails(getDoc(doc(asMember(), subPath)));
    await assertFails(setDoc(doc(asMember(), subPath), { ...validDoc, userId: MEMBER_UID }));
    await assertFails(setDoc(doc(asOwner(), `users/${OWNER_UID}/pushSubscriptions/bad_endpoint`), {
      id: 'bad_endpoint',
      userId: OWNER_UID,
      endpoint: 'short',
      p256dh: 'a',
      auth: 'b',
    }));
    await assertFails(deleteDoc(doc(asMember(), subPath)));
    await assertSucceeds(deleteDoc(doc(asOwner(), subPath)));
  });

  it('58. [phase7] /pushIndex/{subId} denies ALL client SDK reads and writes (even admin)', async () => {
    const idxPath = 'pushIndex/sub_hash_abc123';
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), idxPath), {
        id: 'sub_hash_abc123',
        uid: OWNER_UID,
        endpoint: 'https://web.push.apple.com/example',
        p256dh: 'BAAA',
        auth: 'AAAA',
      });
    });

    await assertFails(getDoc(doc(asGuest(), idxPath)));
    await assertFails(getDoc(doc(asOwner(), idxPath)));
    await assertFails(getDoc(doc(asAdmin(), idxPath)));
    await assertFails(setDoc(doc(asOwner(), idxPath), { uid: OWNER_UID }));
    await assertFails(setDoc(doc(asAdmin(), idxPath), { uid: OWNER_UID }));
    await assertFails(deleteDoc(doc(asAdmin(), idxPath)));
  });
  // ── v7.7.0 — Daily Notes journal privacy ──
  // Owner ONLY: outsider, shared-wallet member, registered Admin
  // and master Admin are all denied; no collection-group access.
  const JOURNAL_ENTRY_ID = 'journal_entry_1';
  const JOURNAL_PATH = `users/${OWNER_UID}/journalEntries/${JOURNAL_ENTRY_ID}`;
  const JOURNAL_TOMBSTONE_PATH = `users/${OWNER_UID}/journalTombstones/${JOURNAL_ENTRY_ID}`;
  const journalDoc = (overrides: Record<string, unknown> = {}) => ({
    id: JOURNAL_ENTRY_ID,
    userId: OWNER_UID,
    date: '2026-12-13',
    text: 'private diary words',
    createdAt: 1790000000000,
    updatedAt: 1790000000000,
    revision: 1,
    ...overrides,
  });
  const asRegisteredAdmin = async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'admins', 'registered_admin_uid'), {
        uid: 'registered_admin_uid',
        email: 'registered-admin@example.com',
      });
    });
    return testEnv
      .authenticatedContext('registered_admin_uid', {
        email: 'registered-admin@example.com',
        email_verified: true,
      })
      .firestore();
  };
  const seedJournalEntry = async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), JOURNAL_PATH), journalDoc());
      await setDoc(doc(ctx.firestore(), JOURNAL_TOMBSTONE_PATH), {
        id: JOURNAL_ENTRY_ID,
        userId: OWNER_UID,
        deletedAt: 1790000001000,
      });
    });
  };

  it('59. [v7.7.0] Journal: owner CAN create/get/list/update/delete own entry', async () => {
    await assertSucceeds(setDoc(doc(asOwner(), JOURNAL_PATH), journalDoc()));
    await assertSucceeds(getDoc(doc(asOwner(), JOURNAL_PATH)));
    await assertSucceeds(getDocs(collection(asOwner(), 'users', OWNER_UID, 'journalEntries')));
    await assertSucceeds(setDoc(doc(asOwner(), JOURNAL_PATH), journalDoc({
      text: 'edited words',
      updatedAt: 1790000002000,
      revision: 2,
    }), { merge: true }));
    await assertSucceeds(deleteDoc(doc(asOwner(), JOURNAL_PATH)));
  });

  it('60. [v7.7.0] Journal: outsider and shared-wallet member are DENIED get/list/create/update/delete', async () => {
    await seedJournalEntry();
    for (const db of [asOutsider(), asMember()]) {
      await assertFails(getDoc(doc(db, JOURNAL_PATH)));
      await assertFails(getDocs(collection(db, 'users', OWNER_UID, 'journalEntries')));
      await assertFails(setDoc(doc(db, `users/${OWNER_UID}/journalEntries/forged_1`), journalDoc({ id: 'forged_1' })));
      await assertFails(updateDoc(doc(db, JOURNAL_PATH), {
        text: 'tampered',
        updatedAt: 1790000003000,
        revision: 2,
      }));
      await assertFails(deleteDoc(doc(db, JOURNAL_PATH)));
      await assertFails(getDoc(doc(db, JOURNAL_TOMBSTONE_PATH)));
      await assertFails(deleteDoc(doc(db, JOURNAL_TOMBSTONE_PATH)));
    }
  });

  it('61. [v7.7.0] Journal: registered Admin and master Admin are DENIED get/list/update/delete', async () => {
    await seedJournalEntry();
    const registeredAdminDb = await asRegisteredAdmin();
    for (const db of [registeredAdminDb, asAdmin()]) {
      await assertFails(getDoc(doc(db, JOURNAL_PATH)));
      await assertFails(getDocs(collection(db, 'users', OWNER_UID, 'journalEntries')));
      await assertFails(updateDoc(doc(db, JOURNAL_PATH), {
        text: 'admin tamper',
        updatedAt: 1790000003000,
        revision: 2,
      }));
      await assertFails(deleteDoc(doc(db, JOURNAL_PATH)));
      await assertFails(getDoc(doc(db, JOURNAL_TOMBSTONE_PATH)));
      await assertFails(getDocs(collection(db, 'users', OWNER_UID, 'journalTombstones')));
      await assertFails(deleteDoc(doc(db, JOURNAL_TOMBSTONE_PATH)));
    }
  });

  it('62. [v7.7.0] Journal: collection-group query is DENIED for owner, member and Admin', async () => {
    await seedJournalEntry();
    const registeredAdminDb = await asRegisteredAdmin();
    for (const db of [asOwner(), asMember(), asOutsider(), registeredAdminDb, asAdmin()]) {
      await assertFails(getDocs(query(collectionGroup(db, 'journalEntries'))));
      await assertFails(getDocs(query(collectionGroup(db, 'journalTombstones'))));
    }
  });

  it('63. [v7.7.0] Journal: validation denies extra keys, oversized text, bad date, userId/id mismatch', async () => {
    const badDocs: Array<[string, Record<string, unknown>]> = [
      ['bad_extra', journalDoc({ id: 'bad_extra', walletId: 'cash' })],
      ['bad_long', journalDoc({ id: 'bad_long', text: 'x'.repeat(20001) })],
      ['bad_empty', journalDoc({ id: 'bad_empty', text: '' })],
      ['bad_date', journalDoc({ id: 'bad_date', date: '13/12/2026' })],
      ['bad_user', journalDoc({ id: 'bad_user', userId: MEMBER_UID })],
      ['bad_id', journalDoc({ id: 'someone_else' })],
      ['bad_time', journalDoc({ id: 'bad_time', updatedAt: 1789999999999 })],
      ['bad_revision', journalDoc({ id: 'bad_revision', revision: 0 })],
    ];
    for (const [id, data] of badDocs) {
      await assertFails(setDoc(doc(asOwner(), `users/${OWNER_UID}/journalEntries/${id}`), data));
    }
    const { text: _dropped, ...missingText } = journalDoc({ id: 'bad_missing' });
    await assertFails(setDoc(doc(asOwner(), `users/${OWNER_UID}/journalEntries/bad_missing`), missingText));
  });

  it('64. [v7.7.0] Journal: update denies changed createdAt and non-increasing revision', async () => {
    await assertSucceeds(setDoc(doc(asOwner(), JOURNAL_PATH), journalDoc()));
    await assertFails(setDoc(doc(asOwner(), JOURNAL_PATH), journalDoc({
      createdAt: 1790000005000,
      updatedAt: 1790000006000,
      revision: 2,
    }), { merge: true }));
    await assertFails(setDoc(doc(asOwner(), JOURNAL_PATH), journalDoc({
      text: 'same revision overwrite',
      updatedAt: 1790000006000,
      revision: 1,
    }), { merge: true }));
    await assertFails(updateDoc(doc(asOwner(), JOURNAL_PATH), {
      text: 'partial update without revision bump',
    }));
  });

  it('65. [v7.7.0] Journal tombstone: owner-only, exact no-text shape', async () => {
    await assertSucceeds(setDoc(doc(asOwner(), JOURNAL_TOMBSTONE_PATH), {
      id: JOURNAL_ENTRY_ID,
      userId: OWNER_UID,
      deletedAt: 1790000001000,
    }));
    await assertSucceeds(getDoc(doc(asOwner(), JOURNAL_TOMBSTONE_PATH)));
    await assertSucceeds(getDocs(collection(asOwner(), 'users', OWNER_UID, 'journalTombstones')));
    // A tombstone carrying diary text or a date must be denied.
    await assertFails(setDoc(doc(asOwner(), `users/${OWNER_UID}/journalTombstones/with_text`), {
      id: 'with_text',
      userId: OWNER_UID,
      deletedAt: 1790000001000,
      text: 'deleted words must not be kept',
    }));
    await assertFails(setDoc(doc(asOwner(), `users/${OWNER_UID}/journalTombstones/with_date`), {
      id: 'with_date',
      userId: OWNER_UID,
      deletedAt: 1790000001000,
      date: '2026-12-13',
    }));
    await assertSucceeds(deleteDoc(doc(asOwner(), JOURNAL_TOMBSTONE_PATH)));
  });

});
