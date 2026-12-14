import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useModalDismiss } from '../../hooks/useModalDismiss';
import { X, Store, Phone, MapPin, Plus, Globe, Lock, AlertTriangle, Check } from 'lucide-react';
import { ShopContact, PublicShop } from '../../types';
import { MYANMAR_REGIONS, PRESET_TAGS, SHOP_CATEGORIES, SHOP_CATEGORY_IDS, SUBCATEGORY_PARENT, collectCustomCategoryLabels } from './shopConstants';
import { toLatinDigits } from '../../utils/myanmarDigits';
import { parseCoordinate } from '../../utils/shopMap';
import type { Lang } from '../../utils/i18n';
import { labelOf, pick, pickTpl, textOf } from '../../utils/i18nText';
import { findFoldedNameDuplicate } from '../../utils/shopSave';
import { SHOP_PICKER_STRINGS } from './shopPickerStrings';

// [v7.5.55 C16] Normalize a Myanmar phone number before storing and
// before building tel: links: Myanmar digits → Latin, strip spaces/dashes,
// unify +95 / 95 / 09 to one 09… form.
export function normalizeMyanmarPhone(raw: string | null | undefined): string {
  if (!raw) return '';
  const cleaned = toLatinDigits(String(raw)).replace(/[^0-9+]/g, '');
  if (cleaned.startsWith('+95')) return '0' + cleaned.slice(3);
  if (cleaned.startsWith('95') && cleaned.length >= 11) return '0' + cleaned.slice(2);
  if (cleaned.startsWith('0')) return cleaned;
  if (cleaned.startsWith('9')) return '0' + cleaned;
  return cleaned;
}

export function isValidMyanmarPhone(raw: string | null | undefined): boolean {
  const n = normalizeMyanmarPhone(raw);
  return /^09\d{7,9}$/.test(n);
}

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingShop: ShopContact | PublicShop | null;
  isEditingPublic: boolean;
  directoryType: 'public' | 'private';
  plan?: string;
  lang: Lang;
  onOpenUpgradeModal?: () => void;
  onSave: (shopData: {
    name: string;
    note: string;
    shopCategory: string;
    // [v7.6.71] Typed custom parent label; '' when a preset parent
    // is picked (so a stale label can never survive a switch).
    customCategory: string;
    phones: string[];
    addresses: string[];
    stateRegion: string;
    township: string;
    city: string;
    ward: string;
    kpayNumber: string;
    generalNotes: string;
    subCategory: string;
    latitude?: number;
    longitude?: number;
    targetDirectory: 'public' | 'private' | 'both';
  }) => Promise<boolean>;
  existingShops: (ShopContact | PublicShop)[];
  // [v7.6.90] Add-form escape hatch: open the existing record's
  // edit form directly when a folded-equal name is typed.
  onOpenExistingShop?: (shop: ShopContact | PublicShop) => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  onClose,
  editingShop,
  isEditingPublic,
  directoryType,
  plan,
  lang,
  onOpenUpgradeModal,
  onSave,
  existingShops,
  onOpenExistingShop,
}) => {
  const { backdropProps } = useModalDismiss(onClose); // [v7.7.2 F-03]
  const [formDirectoryType, setFormDirectoryType] = useState<'public' | 'private' | 'both'>(directoryType);
  const [formName, setFormName] = useState('');
  // [v7.6.43] Two-step taxonomy: formCategory is the PARENT category,
  // formSubType the subcategory value ('custom' = typed-in fallback).
  // A new shop defaults to Food > Grocery, the old flat default.
  const [formCategory, setFormCategory] = useState('food');
  const [formSubType, setFormSubType] = useState('grocery');
  const [formSubCategory, setFormSubCategory] = useState('');
  const [formCustomSubType, setFormCustomSubType] = useState('');
  // [v7.6.71] Custom parent type: formCategory === 'custom' means
  // the custom chip is picked and this text is the type. The text
  // persists when a preset is picked (mirrors formCustomSubType),
  // so switching back restores it.
  const [formCustomCategory, setFormCustomCategory] = useState('');
  const [formPhones, setFormPhones] = useState<string[]>(['']);
  const [formAddresses, setFormAddresses] = useState<string[]>(['']);
  const [formStateRegion, setFormStateRegion] = useState('');
  const [formTownship, setFormTownship] = useState('');
  const [formCustomTownship, setFormCustomTownship] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formWard, setFormWard] = useState('');
  const [formKpayNumber, setFormKpayNumber] = useState('');
  const [formGeneralNotes, setFormGeneralNotes] = useState('');
  // [v7.6.64] Shop location (optional): coordinates for the map link.
  const [formLatitude, setFormLatitude] = useState('');
  const [formLongitude, setFormLongitude] = useState('');
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  // [v7.6.90] The folded-equal existing record, when one is
  // typed: the "open existing shop" action targets it.
  const [foldedDuplicateShop, setFoldedDuplicateShop] = useState<ShopContact | PublicShop | null>(null);
  // [v7.5.60 E24] Validation errors show inline in the modal, not via
  // the browser's native alert().
  const [formError, setFormError] = useState<string | null>(null);
  // [v7.5.79] Ref to the scrollable form body + helper that scrolls it to
  // the first invalid field, so the user sees WHY Save was blocked without
  // scrolling up manually. scrollIntoView scrolls the nearest scrollable
  // ancestor (this form).
  const formRef = useRef<HTMLFormElement | null>(null);
  const scrollToField = (field: string) => {
    formRef.current
      ?.querySelector(`[data-field="${field}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  useEffect(() => {
    if (!isOpen) return;

    if (editingShop) {
      // [v7.5.78 C] A `__prefill_` sentinel is a NEW shop, not an edit —
      // its directory comes from the list the deep-link sent the user to
      // (plan-aware: Free/guest -> public, Premium -> private), not from
      // isEditingPublic (which is always false for a prefill).
      setFormDirectoryType(editingShop.id.startsWith('__prefill_') ? directoryType : (isEditingPublic ? 'public' : 'private'));
      setFormName(editingShop.name || '');

      // [v7.6.43] Restore the two levels from what is stored: the
      // subcategory value lives in `note`; a known preset value
      // restores its parent deterministically, custom text restores
      // the stored parent (or Other), and an empty note restores
      // Other — the same bucket the list groups it under. The raw
      // note is used here (not the Unknown-name display override),
      // so editing never rewrites a stored value.
      const rawNote = (editingShop.note || '').trim();
      // [v7.6.71] A stored custom parent label restores the custom
      // parent pick with its text; the subcategory restores from
      // the note exactly as before, so editing never rewrites a
      // stored value.
      const storedCustomLabel = (editingShop.customCategory || '').trim();
      if (rawNote && SUBCATEGORY_PARENT[rawNote]) {
        setFormCategory(storedCustomLabel ? 'custom' : SUBCATEGORY_PARENT[rawNote]);
        setFormCustomCategory(storedCustomLabel);
        setFormSubType(rawNote);
        setFormCustomSubType('');
      } else if (rawNote) {
        const storedParent = (editingShop as { shopCategory?: string }).shopCategory || '';
        setFormCategory(storedCustomLabel ? 'custom' : (SHOP_CATEGORY_IDS.includes(storedParent) ? storedParent : 'other'));
        setFormCustomCategory(storedCustomLabel);
        setFormSubType('custom');
        setFormCustomSubType(rawNote);
      } else {
        setFormCategory(storedCustomLabel ? 'custom' : 'other');
        setFormCustomCategory(storedCustomLabel);
        setFormSubType('other');
        setFormCustomSubType('');
      }

      // [v7.5.55 C3] Restore the sub-category on edit (it was collected
      // but never restored, so editing silently dropped it).
      setFormSubCategory(editingShop.subCategory || '');

      const pList =
        editingShop.phones && editingShop.phones.length > 0
          ? editingShop.phones
          : editingShop.phone
          ? [editingShop.phone]
          : [''];
      setFormPhones(pList);

      const aList =
        editingShop.addresses && editingShop.addresses.length > 0
          ? editingShop.addresses
          : editingShop.address
          ? [editingShop.address]
          : [''];
      setFormAddresses(aList);

      const region = editingShop.stateRegion || '';
      setFormStateRegion(region);

      const foundRegion = MYANMAR_REGIONS.find((r) => r.nameMy === region);
      const isKnownTs = foundRegion?.townships.some((t) => t.nameMy === editingShop.township);
      if (isKnownTs) {
        setFormTownship(editingShop.township || (foundRegion?.townships[0]?.nameMy || ''));
        setFormCustomTownship('');
      } else if (editingShop.township) {
        setFormTownship('custom');
        setFormCustomTownship(editingShop.township);
      } else {
        // [v7.5.55 C27] No region/township default — the user must pick.
        setFormTownship('');
        setFormCustomTownship('');
      }

      setFormCity((editingShop as any).city || '');
      setFormWard(editingShop.ward || '');
      setFormKpayNumber(editingShop.kpayNumber || '');
      setFormGeneralNotes(editingShop.generalNotes || '');
      setFormLatitude(editingShop.latitude !== undefined && editingShop.latitude !== null ? String(editingShop.latitude) : '');
      setFormLongitude(editingShop.longitude !== undefined && editingShop.longitude !== null ? String(editingShop.longitude) : '');
    } else {
      setFormDirectoryType(directoryType);
      setFormName('');
      // [v7.6.43] New-shop default: Food > Grocery, the old flat default.
      setFormCategory('food');
      setFormSubType('grocery');
      setFormCustomSubType('');
      setFormCustomCategory('');
      setFormSubCategory('');
      setFormPhones(['']);
      setFormAddresses(['']);
      // [v7.5.55 C27] New shops default to NO region/township (Yangon /
      // လသာ was wrong for most users) — the user must pick.
      setFormStateRegion('');
      setFormTownship('');
      setFormCustomTownship('');
      setFormCity('');
      setFormWard('');
      setFormKpayNumber('');
      setFormGeneralNotes('');
      setFormLatitude('');
      setFormLongitude('');
    }
    // [v7.5.79] A fresh open never shows a stale error from the last open.
    setFormError(null);
    setDuplicateWarning(null);
  }, [isOpen, editingShop, isEditingPublic, directoryType]);

  // [v7.6.41 C] Hooks BEFORE the early return: customTownships used
  // to be a useMemo BELOW `if (!isOpen) return null`, so opening the
  // always-mounted modal added a hook mid-life → React #310, caught
  // by the ErrorBoundary on the user's phone when filling shop info.
  // (Same pattern as the v7.6.31 WalletModal #310.) Every hook in
  // this component now runs before this return, unconditionally.
  const currentRegionObj = MYANMAR_REGIONS.find((r) => r.nameMy === formStateRegion);

  // [v7.5.95 U3] Custom townships typed before (saved on other shops
  // in this region) reappear as extra options, additive only — the
  // static region data is untouched. Derived from `existingShops`,
  // the same list the duplicate check already consults.
  const customTownships = useMemo(() => {
    if (!formStateRegion) return [] as string[];
    const known = new Set((currentRegionObj?.townships || []).map((t) => t.nameMy));
    const out: string[] = [];
    for (const s of existingShops || []) {
      if (s.stateRegion !== formStateRegion) continue;
      const ts = (s.township || '').trim();
      if (!ts || ts === 'custom' || known.has(ts) || out.includes(ts)) continue;
      out.push(ts);
    }
    return out;
  }, [existingShops, formStateRegion, currentRegionObj]);

  // [v7.6.71] Custom parent types typed before (saved on the loaded
  // shops, public + private) reappear as extra chips, additive
  // only — the static preset list is untouched. Same pattern as
  // customTownships above.
  const customCategories = useMemo(
    () => collectCustomCategoryLabels(existingShops || []),
    [existingShops],
  );

  if (!isOpen) return null;

  const handlePhoneChange = (idx: number, val: string) => {
    const updated = [...formPhones];
    updated[idx] = val;
    setFormPhones(updated);
    // [v7.5.79] Clear the footer/top error as soon as the user starts
    // fixing the field; it re-appears on the next Save if still invalid.
    setFormError(null);
    checkDuplicates(val, formName, formTownship);
  };

  const handleAddPhone = () => {
    setFormPhones([...formPhones, '']);
  };

  const handleRemovePhone = (idx: number) => {
    if (formPhones.length <= 1) return;
    setFormPhones(formPhones.filter((_, i) => i !== idx));
  };

  const handleAddressChange = (idx: number, val: string) => {
    const updated = [...formAddresses];
    updated[idx] = val;
    setFormAddresses(updated);
  };

  const handleAddAddress = () => {
    setFormAddresses([...formAddresses, '']);
  };

  const handleRemoveAddress = (idx: number) => {
    if (formAddresses.length <= 1) return;
    setFormAddresses(formAddresses.filter((_, i) => i !== idx));
  };

  const checkDuplicates = (testPhone: string, testName: string, testTs: string) => {
    const currentId = editingShop?.id;
    setFoldedDuplicateShop(null);
    // [v7.5.55 C21] Resolve the REAL township — the literal string
    // 'custom' never matches a stored township, so name-dups were missed.
    const effectiveTs = testTs === 'custom' ? formCustomTownship.trim() : testTs;
    // [v7.5.55 C21/C16] Normalize phones before comparing (Myanmar digits
    // and +95/09 unification) — raw stripping turned Myanmar-digit phones
    // into '' so they never matched.
    const cleanPhone = normalizeMyanmarPhone(testPhone);

    if (cleanPhone.length >= 7) {
      const dupPhone = existingShops.find((s) => {
        if (currentId && s.id === currentId) return false;
        const sPhones = (s.phones && s.phones.length > 0 ? s.phones : [s.phone]).map((p) =>
          normalizeMyanmarPhone(p)
        );
        return sPhones.some((p) => p !== '' && p === cleanPhone);
      });

      if (dupPhone) {
        setDuplicateWarning(
          pickTpl('သတိပေးချက်: ဤဖုန်းနံပါတ် ({0}) ဖြင့် "{1}" ဆိုင် မှတ်တမ်းတင်ထားပြီးဖြစ်ပါသည်။', 'Warning: A shop "{1}" already uses this phone number ({0}).', lang, testPhone, dupPhone.name)
        );
        return;
      }
    }

    // [v7.6.90] Folded-name check (no township precondition):
    // a folded-equal name in EITHER list is the duplicate rule
    // itself, so warn at once with an action to open the
    // existing record. Phone precedence above is unchanged;
    // the save-time block stays as backstop. The old
    // township-gated branch below stays for reference but is
    // subsumed by this check.
    const foldedMatch = findFoldedNameDuplicate(existingShops, testName, currentId);
    if (foldedMatch) {
      setFoldedDuplicateShop(foldedMatch);
      setDuplicateWarning(textOf(SHOP_PICKER_STRINGS.duplicateNameExists, lang));
      return;
    }

    if (testName.trim().length >= 3 && effectiveTs) {
      const dupName = existingShops.find((s) => {
        if (currentId && s.id === currentId) return false;
        return (
          s.name.trim().toLowerCase() === testName.trim().toLowerCase() &&
          s.township === effectiveTs
        );
      });
      if (dupName) {
        setDuplicateWarning(
          pickTpl('သတိပေးချက်: "{0}" တွင် "{1}" အမည်တူ ဆိုင်ရှိနေပါသည်။', 'Warning: A shop named "{1}" already exists in {0}.', lang, effectiveTs, testName)
        );
        return;
      }
    }

    setDuplicateWarning(null);
  };

  // [v7.6.64] "Use my location": fills the coordinate fields
  // from GPS when the device allows it. GPS is optional — a
  // failure only shows a plain message and never blocks saving.
  const handleUseGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsMessage(pick('ဒီစက်မှာ GPS မရပါ', 'GPS is not available on this device', lang));
      return;
    }
    setGpsMessage(pick('နေရာ ရှာနေပါသည်…', 'Locating…', lang));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormLatitude(String(pos.coords.latitude));
        setFormLongitude(String(pos.coords.longitude));
        setGpsMessage(null);
      },
      () => {
        setGpsMessage(pick('နေရာ ရှာ၍ မရပါ — လက်ဖြင့် ထည့်နိုင်ပါသည်', 'Could not get your location — you can enter coordinates by hand', lang));
      },
      { timeout: 10000 },
    );
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    // [v7.5.78] Empty name used to do nothing at all (silent return) —
    // show the reason in-app instead of leaving the user wondering why
    // the Save tap did nothing.
    if (!formName.trim()) {
      setFormError(pick('ဆိုင်အမည် ထည့်သွင်းပေးပါ', 'Please enter a shop name', lang));
      scrollToField('name');
      return;
    }

    // [v7.5.55 C16] Normalize phones (Myanmar digits → Latin, +95/09
    // unified) before storing, and validate — a bad number must not save.
    // [v7.5.79] Phone is OPTIONAL — some shops have no known phone
    // number, so an empty phone list is no longer an error. Only the
    // FORMAT is validated, and only when a phone was actually entered.
    const cleanedPhones = formPhones
      .map((p) => normalizeMyanmarPhone(p.trim()))
      .filter(Boolean);
    if (cleanedPhones.length > 0 && !cleanedPhones.every((p) => isValidMyanmarPhone(p))) {
      setFormError(
        pick('ဖုန်းနံပါတ် မမှန်ကန်ပါ — 09 ဖြင့် စပြီး ဂဏန်း ၉–၁၁ လုံး ဖြစ်ရပါမည် (ဥပမာ 09123456789)', 'Invalid phone number — it must start with 09 and have 9–11 digits (e.g. 09123456789)', lang)
      );
      scrollToField('phone');
      return;
    }
    // [v7.5.60 E27/N-39] KPay is a payment number — validate it like the
    // phone number instead of saving any typo silently.
    const cleanKpay = normalizeMyanmarPhone(formKpayNumber.trim());
    if (cleanKpay && !isValidMyanmarPhone(cleanKpay)) {
      setFormError(
        pick('KPay နံပါတ် မမှန်ကန်ပါ — 09 ဖြင့် စပြီး ဂဏန်း ၉–၁၁ လုံး ဖြစ်ရပါမည်', 'Invalid KPay number — it must start with 09 and have 9–11 digits', lang)
      );
      scrollToField('kpay');
      return;
    }

    // [v7.5.55 C27] Region and township must be picked (no more Yangon/လသာ default).
    if (!formStateRegion || !formTownship) {
      setFormError(
        pick('ပြည်နယ်/တိုင်း နှင့် မြို့နယ် ရွေးချယ်ပေးပါ', 'Please pick a state/region and a township', lang)
      );
      scrollToField('region');
      return;
    }

    // [v7.5.78] With noValidate on the form, the custom-township
    // fallback ('အခြား') must not silently swallow an empty custom
    // township — the old native `required` blocked it; keep that block
    // as an in-app message instead.
    if (formTownship === 'custom' && !formCustomTownship.trim()) {
      setFormError(pick('စိတ်ကြိုက် မြို့နယ်အမည် ထည့်သွင်းပေးပါ', 'Please enter a custom township name', lang));
      scrollToField('custom-township');
      return;
    }

    // [v7.6.71] A picked-but-empty custom parent must block the
    // save with an in-app message — never silently swallow it
    // into the 'အခြား' label. That silent swallow is the exact
    // complaint: the real type could never be entered.
    if (formCategory === 'custom' && !formCustomCategory.trim()) {
      setFormError(pick('စိတ်ကြိုက် ဆိုင်အမျိုးအစားကို ထည့်သွင်းပေးပါ', 'Please enter a custom shop type', lang));
      scrollToField('custom-category');
      return;
    }

    // [v7.6.43] `note` carries the subcategory value; the parent id
    // is stored alongside it in `shopCategory`. Custom text is used
    // only when the user picked the custom fallback (the input
    // appears only then); an empty custom entry falls back to the
    // Other sub-type, as the old flat custom fallback did.
    const finalSubType = formSubType === 'custom' ? formCustomSubType.trim() || 'other' : formSubType;
    const finalTownship = formTownship === 'custom' ? formCustomTownship.trim() || 'အခြား' : formTownship;
    // [v7.6.71] Custom parent: the grouping id stays 'other'
    // (resolveShopTaxonomy trusts only the 6 preset ids), and the
    // typed label rides alongside in `customCategory`. A preset
    // pick stores '' so a stale label can never survive a switch.
    const finalCustomCategory = formCategory === 'custom' ? formCustomCategory.trim() : '';
    const cleanedAddresses = formAddresses.map((a) => a.trim()).filter(Boolean);
    // [v7.6.64] Coordinates are optional; when entered they must
    // be real numbers (Myanmar digits allowed). A bad value
    // blocks the save with a plain message — it is never stored.
    const latRaw = formLatitude.trim();
    const lngRaw = formLongitude.trim();
    const parsedLat = latRaw ? parseCoordinate(latRaw) : undefined;
    const parsedLng = lngRaw ? parseCoordinate(lngRaw) : undefined;
    // [v7.6.64 repair] Both or neither: exactly one coordinate is
    // blocked with a plain message. A lone coordinate was silently
    // ignored by buildShopMapUrl (it needs both), so the user
    // believed the shop was pinned when it was not.
    if ((latRaw && !lngRaw) || (!latRaw && lngRaw)) {
      setFormError(pick('လတ္တီကျု နှင့် လောင်ဂျီကျု နှစ်ခုလုံး ထည့်ပါ (သို့မဟုတ် နှစ်ခုလုံး ချန်ထားပါ)', 'Enter both latitude and longitude, or leave both blank', lang));
      return;
    }
    // parseCoordinate returns undefined for blank/non-numeric text;
    // a present-but-invalid value (or out of range) blocks the save
    // with a plain message instead of being silently dropped.
    const latOk = !latRaw || (parsedLat !== undefined && parsedLat >= -90 && parsedLat <= 90);
    const lngOk = !lngRaw || (parsedLng !== undefined && parsedLng >= -180 && parsedLng <= 180);
    if (!latOk || !lngOk) {
      setFormError(pick('လတ္တီကျု / လောင်ဂျီကျု ဂဏန်း မမှန်ကန်ပါ', 'Invalid latitude / longitude number', lang));
      return;
    }

    setIsSubmitting(true);
    const success = await onSave({
      name: formName.trim(),
      note: finalSubType,
      shopCategory: formCategory === 'custom' ? 'other' : formCategory,
      customCategory: finalCustomCategory,
      subCategory: formSubCategory.trim(),
      phones: cleanedPhones,
      addresses: cleanedAddresses,
      stateRegion: formStateRegion,
      township: finalTownship,
      city: formCity.trim(),
      ward: formWard.trim(),
      kpayNumber: normalizeMyanmarPhone(formKpayNumber.trim()),
      generalNotes: formGeneralNotes.trim(),
      latitude: parsedLat,
      longitude: parsedLng,
      targetDirectory: formDirectoryType,
    });
    setIsSubmitting(false);

    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto overflow-x-hidden animate-fade-in" {...backdropProps}>
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl w-full max-w-xl my-8 overflow-hidden">
        {/* MODAL HEADER */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-slate-900 text-base leading-normal break-words">
                {editingShop && !editingShop.id.startsWith('__prefill_')
                  ? isEditingPublic
                    ? pick('ပြည်သူ့လမ်းညွှန် ပြင်ဆင်ရန်', 'Edit Public Shop Contact', lang)
                    : pick('ကိုယ်ပိုင်ဆိုင် ပြင်ဆင်ရန်', 'Edit Private Shop Contact', lang)
                  : pick('ဆိုင်အချက်အလက် အသစ်ထည့်သွင်းရန်', 'Add New Shop Contact', lang)}
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed break-words">
                {formDirectoryType === 'public'
                  ? pick('ပြည်သူလူထု အတူတကွ ရှာဖွေနိုင်ရန် ဝိုင်းဝန်းဖြည့်သွင်းပေးပါ', 'Share shop details with the community', lang)
                  : formDirectoryType === 'both'
                  ? pick('နှစ်နေရာလုံးမှာ တစ်ပုံစံတည်း သိမ်းမယ်', 'Save identically in both places', lang)
                  : pick('သင်တစ်ဦးတည်းသာ မြင်တွေ့နိုင်မည့် သီးသန့်စာရင်းတွင် သိမ်းဆည်းမည်', 'Save privately for your personal reference', lang)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] p-2.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 rounded-xl transition-colors cursor-pointer shrink-0 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* MODAL BODY FORM */}
        <form ref={formRef} onSubmit={handleSubmit} noValidate className="p-4 sm:p-5 space-y-5 max-h-[75vh] overflow-y-auto overflow-x-hidden">
          {/* DIRECTORY TARGET SELECTOR — shown for create AND edit so a shop
              can move between Public / Private (v7.5.55 C27).
              [v7.5.89 B2] THREE-way now: Public / Private / Both. On EDIT
              the record's current location is shown as a label above,
              and this selector is the DESTINATION (today one control
              did both jobs). Cards are STACKED (flex-col), not a 3-col
              grid: at 390px each card is ~110px wide in a grid and the
              Burmese labels wrap mid-phrase ("ပြည်သူ့ / လမ်းညွှန်",
              "နှစ်ခု / လုံး") — stacked, each label sits on one line
              and each card stays well over the 44px tap target. */}
          {(
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                {pick('သိမ်းဆည်းမည့် နေရာရွေးချယ်ရန် *', 'Save Location *', lang)}
              </label>
              {editingShop && !editingShop.id.startsWith('__prefill_') && (
                <p className="text-[11px] font-semibold text-slate-500">
                  {pickTpl('လက်ရှိနေရာ: {0}', 'Current location: {1}', lang, isEditingPublic ? 'ပြည်သူ့လမ်းညွှန်' : 'ကိုယ်ပိုင်စာရင်း', isEditingPublic ? 'Public Directory' : 'Private List')}
                </p>
              )}
              <div className="flex flex-col gap-2">
                {/* Public Card */}
                <button
                  type="button"
                  onClick={() => {
                    // [v7.5.79] Picking Public clears a Premium error left
                    // by tapping the Private card.
                    setFormError(null);
                    setFormDirectoryType('public');
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer min-h-[44px] ${
                    formDirectoryType === 'public'
                      ? 'bg-violet-50/70 border-violet-500 ring-2 ring-violet-500/20 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1 font-bold text-slate-900 text-xs min-w-0">
                      <Globe className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{pick('ပြည်သူ့လမ်းညွှန်', 'Public Directory', lang)}</span>
                    </span>
                    {formDirectoryType === 'public' && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {pick('လူတိုင်း ကြည့်ရှုအသုံးပြုနိုင်မည့် အများပိုင်စာရင်း', 'Visible to all community users', lang)}
                  </p>
                </button>

                {/* Private Card */}
                <button
                  type="button"
                  onClick={() => {
                    if (plan !== 'premium') {
                      setFormError(
                        pick('ကိုယ်ပိုင်သီးသန့်ဆိုင်စာရင်းမှာ Premium အင်္ဂါရပ် ဖြစ်ပါသည်။ Premium သို့ အဆင့်မြှင့်တင်ပါ', 'Private list is a Premium VIP feature. Please upgrade to unlock.', lang)
                      );
                      if (onOpenUpgradeModal) onOpenUpgradeModal();
                    } else {
                      setFormDirectoryType('private');
                    }
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer min-h-[44px] ${
                    formDirectoryType === 'private'
                      ? 'bg-amber-50/70 border-amber-500 ring-2 ring-amber-500/20 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1 font-bold text-slate-900 text-xs min-w-0">
                      <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{pick('ကိုယ်ပိုင်စာရင်း ⭐️', 'Private List ⭐️', lang)}</span>
                    </span>
                    {formDirectoryType === 'private' && <Check className="w-4 h-4 text-amber-600 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {pick('မိမိတစ်ဦးတည်းသာ လုံခြုံစွာ သီးသန့်သိမ်းဆည်းမည့်စာရင်း', 'Visible only to your account', lang)}
                  </p>
                </button>

                {/* Both Card — [v7.5.89 B2] A COPY in both places, never
                    a move. Premium-gated exactly like Private (same
                    disabled state + Premium note + upgrade modal on
                    tap for non-Premium). Sign-in is required like
                    Public, but the form only ever opens signed-in
                    (ShopsView gates guests at open), so no extra
                    check is needed here. */}
                <button
                  type="button"
                  onClick={() => {
                    if (plan !== 'premium') {
                      setFormError(
                        pick('နှစ်နေရာလုံးမှာ သိမ်းဆည်းခြင်းက Premium အင်္ဂါရပ် ဖြစ်ပါသည်။ Premium သို့ အဆင့်မြှင့်တင်ပါ', 'Saving in both places is a Premium VIP feature. Please upgrade to unlock.', lang)
                      );
                      if (onOpenUpgradeModal) onOpenUpgradeModal();
                    } else {
                      setFormError(null);
                      setFormDirectoryType('both');
                    }
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer min-h-[44px] ${
                    formDirectoryType === 'both'
                      ? 'bg-violet-50/70 border-violet-500 ring-2 ring-violet-500/20 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1 font-bold text-slate-900 text-xs min-w-0">
                      <Globe className="w-4 h-4 text-emerald-600 shrink-0" />
                      <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{pick('နှစ်ခုလုံး', 'Both', lang)}</span>
                    </span>
                    {formDirectoryType === 'both' && <Check className="w-4 h-4 text-teal-600 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {pick('ပြည်သူ့လမ်းညွှန်နဲ့ ကိုယ်ပိုင်စာရင်း နှစ်ခုလုံး', 'Public directory and private list', lang)}
                  </p>
                </button>
              </div>
              {/* [v7.5.89 B2] Both = two copies that diverge by default —
                  later edits of one copy do not change the other. */}
              {formDirectoryType === 'both' && (
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {pick('နှစ်နေရာလုံးမှာ တစ်ပုံစံတည်း သိမ်းမယ်။ နောက်ပိုင်း တစ်ခုချင်း ပြင်ရင် တစ်ခုချင်းစီပဲ ပြောင်းမယ်။', 'Saved identically in both places. Later edits to one copy do not change the other.', lang)}
                </p>
              )}
            </div>
          )}

          {/* DUPLICATE WARNING BANNER */}
          {/* [v7.5.79] This top banner is KEPT. The SAME formError state is
              also rendered in the sticky footer, so the reason Save was
              blocked is visible at the bottom without scrolling up. */}
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 flex items-start gap-2 leading-relaxed">
              <span>⚠️ {formError}</span>
            </div>
          )}
          {duplicateWarning && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex flex-col gap-2 animate-fade-in leading-relaxed">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{duplicateWarning}</span>
              </div>
              {foldedDuplicateShop && onOpenExistingShop && (
                <button
                  type="button"
                  data-testid="open-existing-shop"
                  onClick={() => onOpenExistingShop(foldedDuplicateShop)}
                  className="w-full px-3 py-2 rounded-lg bg-violet-600 text-white text-xs font-bold active:scale-[0.99]"
                >
                  {textOf(SHOP_PICKER_STRINGS.openExistingShop, lang)}
                </button>
              )}
            </div>
          )}

          {/* SECTION 1: BASIC INFO */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-emerald-600" />
                <span>{pick('အခြေခံ အချက်အလက်', 'Basic Information', lang)}</span>
              </span>
            </div>

            {/* Shop Name */}
            <div data-field="name">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {pick('ဆိုင်အမည် *', 'Shop Name *', lang)}
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => {
                  // [v7.5.79] Clear the error as soon as the user starts fixing the field.
                  setFormError(null);
                  setFormName(e.target.value);
                  checkDuplicates(formPhones[0] || '', e.target.value, formTownship);
                }}
                placeholder={pick('ဥပမာ - ရွှေမန်း ကုန်စုံဆိုင်', 'e.g. Shwe Man Grocery', lang)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-violet-500 focus:bg-white rounded-xl text-base font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400"
              />
            </div>

            {/* [v7.6.43] Step 1: parent Category chips */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {pick('ဆိုင်အမျိုးအစား *', 'Shop Type *', lang)}
              </label>
              <div className="flex items-center gap-2 flex-wrap" data-testid="shop-category-picker">
                {SHOP_CATEGORIES.map((cat) => {
                  const isSelected = formCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setFormCategory(cat.id);
                        setFormSubType(cat.subTypes[0]);
                      }}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center justify-center ${
                        isSelected
                          ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {labelOf(cat, lang)}
                    </button>
                  );
                })}
                {/* [v7.6.71] Custom parent types typed before, offered
                    again (same list the duplicate check consults). A
                    remembered chip picks the custom parent with its
                    text prefilled. */}
                {customCategories.map((label) => {
                  const isSelected = formCategory === 'custom' && formCustomCategory.trim() === label;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setFormCategory('custom');
                        setFormCustomCategory(label);
                        setFormSubType('other');
                      }}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center justify-center ${
                        isSelected
                          ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setFormCategory('custom');
                    setFormSubType('other');
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center justify-center ${
                    formCategory === 'custom' && !customCategories.includes(formCustomCategory.trim())
                      ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {pick('+ စိတ်ကြိုက်', '+ Custom', lang)}
                </button>
              </div>

              {/* [v7.6.71] Custom parent text — same pattern as the
                  Step 2 custom input. Picking a preset hides it but
                  keeps the typed text, so switching back restores
                  it. Required when the custom parent is picked: an
                  empty value blocks the save (see handleSubmit). */}
              {formCategory === 'custom' && (
                <div className="mt-2 animate-fade-in" data-field="custom-category">
                  <input
                    type="text"
                    required
                    data-testid="shop-custom-category"
                    value={formCustomCategory}
                    onChange={(e) => setFormCustomCategory(e.target.value)}
                    placeholder={pick('ဥပမာ - ရွှေဆိုင်', 'e.g. Gold shop', lang)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 focus:border-violet-500 focus:bg-white rounded-xl text-base text-slate-900 outline-none transition-all"
                  />
                </div>
              )}

              {/* [v7.6.43] Step 2: Subcategory chips of the picked parent.
                  The free-text input appears ONLY via the custom
                  fallback chip — never on its own (type in only when
                  no preset fits). */}
              <div className="mt-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {pick('အမျိုးအစားခွဲ *', 'Subcategory *', lang)}
                </label>
                <div className="flex items-center gap-2 flex-wrap" data-testid="shop-subcategory-picker">
                  {/* [v7.6.71] A custom parent groups under 'other',
                      so Step 2 shows the 'other' chips exactly as if
                      'other' were picked. */}
                  {(SHOP_CATEGORIES.find((c) => c.id === (formCategory === 'custom' ? 'other' : formCategory)) || SHOP_CATEGORIES[0]).subTypes.map((subValue) => {
                    const tag = PRESET_TAGS.find((t) => t.value === subValue);
                    const isSelected = formSubType === subValue;
                    return (
                      <button
                        key={subValue}
                        type="button"
                        onClick={() => setFormSubType(subValue)}
                        className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center justify-center ${
                          isSelected
                            ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {tag ? (labelOf(tag, lang)) : subValue}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setFormSubType('custom')}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center justify-center ${
                      formSubType === 'custom'
                        ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {pick('+ စိတ်ကြိုက်', '+ Custom', lang)}
                  </button>
                </div>

                {formSubType === 'custom' && (
                  <div className="mt-2 animate-fade-in">
                    <input
                      type="text"
                      required
                      data-testid="shop-custom-subtype"
                      value={formCustomSubType}
                      onChange={(e) => setFormCustomSubType(e.target.value)}
                      placeholder={pick('ဥပမာ - စာအုပ်နှင့် စာရေးကိရိယာ', 'e.g. Stationery & Books', lang)}
                      className="w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 focus:border-violet-500 focus:bg-white rounded-xl text-base text-slate-900 outline-none transition-all"
                    />
                  </div>
                )}
              </div>

            {/* Sub Category (Optional) */}
            <div className="mt-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {pick('အမျိုးအစားခွဲ (ဥပမာ - bank, atm)', 'Sub Category (e.g. bank, atm)', lang)}
              </label>
              <input
                type="text"
                value={formSubCategory}
                onChange={(e) => setFormSubCategory(e.target.value)}
                placeholder={pick('ဥပမာ - bank, atm', 'e.g. bank, atm', lang)}
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 focus:border-violet-500 focus:bg-white rounded-xl text-base text-slate-900 outline-none transition-all"
              />
            </div>
            </div>
          </div>

          {/* SECTION 2: LOCATION */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>{pick('တည်နေရာ အချက်အလက်များ', 'Location Details', lang)}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* State/Region */}
              <div data-field="region">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {pick('ပြည်နယ် / တိုင်း *', 'State / Region *', lang)}
                </label>
                <select
                  value={formStateRegion}
                  onChange={(e) => {
                    // [v7.5.79] Clear the error as soon as the user starts fixing the field.
                    setFormError(null);
                    setFormStateRegion(e.target.value);
                    const regionObj = MYANMAR_REGIONS.find((r) => r.nameMy === e.target.value);
                    if (regionObj && regionObj.townships.length > 0) {
                      setFormTownship(regionObj.townships[0].nameMy);
                      checkDuplicates(formPhones[0] || '', formName, regionObj.townships[0].nameMy);
                    } else {
                      setFormTownship('');
                    }
                  }}
                  className="w-full px-3 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl text-base font-medium text-slate-900 outline-none focus:bg-white cursor-pointer"
                >
                  <option value="">{pick('-- ပြည်နယ်/တိုင်း ရွေးပါ --', '-- Pick a state / region --', lang)}</option>
                  {MYANMAR_REGIONS.map((r) => (
                    <option key={r.id} value={r.nameMy}>
                      {textOf({ my: r.nameMy, en: r.nameEn, th: r.nameTh, zh: r.nameZh }, lang)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Township */}
              <div data-field="township">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {pick('မြို့နယ် *', 'Township *', lang)}
                </label>
                <select
                  value={formTownship}
                  disabled={!formStateRegion}
                  onChange={(e) => {
                    // [v7.5.79] Clear the error as soon as the user starts fixing the field.
                    setFormError(null);
                    setFormTownship(e.target.value);
                    if (e.target.value !== 'custom') {
                      // [v7.5.55 C27] Never overwrite an already-typed city.
                      checkDuplicates(formPhones[0] || '', formName, e.target.value);
                    }
                  }}
                  className="w-full px-3 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl text-base font-medium text-slate-900 outline-none focus:bg-white cursor-pointer disabled:opacity-50"
                >
                  <option value="">{pick('-- မြို့နယ် ရွေးပါ --', '-- Pick a township --', lang)}</option>
                  {(currentRegionObj?.townships || []).map((t) => (
                    <option key={t.id} value={t.nameMy}>
                      {textOf({ my: t.nameMy, en: t.nameEn, th: t.nameTh, zh: t.nameZh }, lang)}
                    </option>
                  ))}
                  {customTownships.map((ts) => (
                    <option key={`custom-${ts}`} value={ts}>
                      {ts}
                    </option>
                  ))}
                  <option value="custom">{pick('အခြား (စိတ်ကြိုက်ရေးရန်)', 'Other (Custom)', lang)}</option>
                </select>
              </div>
            </div>

            {formTownship === 'custom' && (
              <div data-field="custom-township" className="animate-fade-in">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {pick('စိတ်ကြိုက် မြို့နယ်အမည် *', 'Custom Township *', lang)}
                </label>
                <input
                  type="text"
                  required
                  value={formCustomTownship}
                  onChange={(e) => {
                    // [v7.5.79] Clear the error as soon as the user starts fixing the field.
                    setFormError(null);
                    setFormCustomTownship(e.target.value);
                    // [v7.5.55 C27] Never overwrite an already-typed city.
                    checkDuplicates(formPhones[0] || '', formName, e.target.value);
                  }}
                  placeholder={pick('ဥပမာ - နောင်ချို', 'e.g. Naungcho', lang)}
                  className="w-full px-3 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl text-base text-slate-900 outline-none focus:bg-white"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {pick('ရပ်ကွက် / ကျေးရွာ', 'Ward / Village', lang)}
                </label>
                <input
                  type="text"
                  value={formWard}
                  onChange={(e) => setFormWard(e.target.value)}
                  placeholder={pick('ဥပမာ - ၁၂ ရပ်ကွက်', 'e.g. Ward 12', lang)}
                  className="w-full px-3 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl text-base text-slate-900 outline-none focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {pick('မြို့ / မြို့မ (ရှိလျှင်)', 'City / Sub-town', lang)}
                </label>
                <input
                  type="text"
                  value={formCity}
                  onChange={(e) => setFormCity(e.target.value)}
                  placeholder={pick('ဥပမာ - ရန်ကုန်', 'e.g. Yangon', lang)}
                  className="w-full px-3 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl text-base text-slate-900 outline-none focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: CONTACT & PAYMENT */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>{pick('ဆက်သွယ်ရန်နှင့် ငွေပေးချေမှု', 'Contact & Payment', lang)}</span>
              </span>
            </div>

            {/* Phone Numbers */}
            <div data-field="phone" className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  {pick('ဖုန်းနံပါတ်များ (ရွေးချယ်)', 'Phone Numbers (Optional)', lang)}
                </label>
                <button
                  type="button"
                  onClick={handleAddPhone}
                  className="min-h-[44px] px-2.5 py-2 text-xs font-bold text-violet-600 hover:text-violet-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{pick('ဖုန်းထပ်ထည့်မည်', 'Add Phone', lang)}</span>
                </button>
              </div>

              {formPhones.map((ph, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="tel"
                    value={ph}
                    onChange={(e) => handlePhoneChange(idx, e.target.value)}
                    placeholder={pickTpl('ဖုန်းနံပါတ် {0} (ဥပမာ - ၀၉၁၂၃၄၅၆၇၈)', 'Phone number {0}', lang, idx + 1)}
                    className="flex-1 px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 focus:border-violet-500 focus:bg-white rounded-xl text-base text-slate-900 outline-none transition-all"
                  />
                  {formPhones.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePhone(idx)}
                      className="min-h-[44px] min-w-[44px] p-2.5 text-rose-700 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer flex items-center justify-center"
                      title={pick('ဖယ်ရှားမည်', 'Remove', lang)}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* KPay Number */}
            <div data-field="kpay">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {pick('KPay ဖုန်း / အကောင့်နံပါတ် (ရှိလျှင်)', 'KPay Account / Phone (Optional)', lang)}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formKpayNumber}
                  onChange={(e) => {
                    // [v7.5.79] Clear the error as soon as the user starts fixing the field.
                    setFormError(null);
                    setFormKpayNumber(e.target.value);
                  }}
                  placeholder={pick('ဥပမာ - ၀၉၁၂၃၄၅၆၇၈၉', 'e.g. 09123456789', lang)}
                  className="w-full pl-14 pr-3 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 focus:border-violet-500 focus:bg-white rounded-xl text-base text-slate-900 outline-none transition-all"
                />
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 bg-violet-600 text-white rounded text-[9px] font-black pointer-events-none">
                  KPay
                </span>
              </div>
            </div>

            {/* Addresses */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  {pick('ဆိုင်လိပ်စာများ (လမ်း၊ အမှတ် စသဖြင့်)', 'Physical Addresses', lang)}
                </label>
                <button
                  type="button"
                  onClick={handleAddAddress}
                  className="min-h-[44px] px-2.5 py-2 text-xs font-bold text-violet-600 hover:text-violet-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{pick('လိပ်စာထပ်ထည့်မည်', 'Add Address', lang)}</span>
                </button>
              </div>

              {formAddresses.map((addr, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={addr}
                    onChange={(e) => handleAddressChange(idx, e.target.value)}
                    placeholder={pickTpl('လိပ်စာ {0} (ဥပမာ - ဗိုလ်ချုပ်လမ်း၊ အမှတ် ၄၅)', 'Address line {0}', lang, idx + 1)}
                    className="flex-1 px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 focus:border-violet-500 focus:bg-white rounded-xl text-base text-slate-900 outline-none transition-all"
                  />
                  {formAddresses.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveAddress(idx)}
                      className="min-h-[44px] min-w-[44px] p-2.5 text-rose-700 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer flex items-center justify-center"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* [v7.6.64] Shop location (optional). Map viewing needs
              internet; GPS is optional; the shop saves without a
              location — no coordinates means the plain fallback. */}
          <div className="space-y-2 pt-2">
            <label className="block text-xs font-semibold text-slate-700">
              {pick('ဆိုင်တည်နေရာ (မဖြစ်မနေ မဟုတ်)', 'Shop location (optional)', lang)}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                inputMode="decimal"
                value={formLatitude}
                onChange={(e) => setFormLatitude(e.target.value)}
                placeholder={pick('လတ္တီကျု (ဥပမာ 20.788)', 'Latitude (e.g. 20.788)', lang)}
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 focus:border-violet-500 focus:bg-white rounded-xl text-base text-slate-900 outline-none transition-all"
              />
              <input
                type="text"
                inputMode="decimal"
                value={formLongitude}
                onChange={(e) => setFormLongitude(e.target.value)}
                placeholder={pick('လောင်ဂျီကျု (ဥပမာ 97.037)', 'Longitude (e.g. 97.037)', lang)}
                className="w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-200 focus:border-violet-500 focus:bg-white rounded-xl text-base text-slate-900 outline-none transition-all"
              />
            </div>
            <button
              type="button"
              onClick={handleUseGps}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
            >
              {pick('📍 ကိုယ့်နေရာ သုံးမည်', '📍 Use my location (GPS)', lang)}
            </button>
            {gpsMessage && <p className="text-[11px] text-slate-500">{gpsMessage}</p>}
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {pick('မြေပုံ ကြည့်ရန် အင်တာနက် လိုအပ်ပါသည်။ GPS သည် ရွေးချယ်ခွင့်သာ ဖြစ်ပြီး၊ တည်နေရာ မထည့်ဘဲ ဆိုင် သိမ်းနိုင်ပါသည်။', 'Viewing the map needs internet. GPS is optional, and the shop saves without a location.', lang)}
            </p>
          </div>


          {/* SECTION 4: GENERAL NOTES */}
          <div className="space-y-2 pt-2">
            <label className="block text-xs font-semibold text-slate-700">
              {pick('အထွေထွေ မှတ်ချက်များ / အခြားအချက်အလက်', 'Additional Notes (Optional)', lang)}
            </label>
            <textarea
              rows={2}
              value={formGeneralNotes}
              onChange={(e) => setFormGeneralNotes(e.target.value)}
              placeholder={pick('ဥပမာ - အိမ်အရောက်ပို့ပေးသည်။ မနက် ၈ နာရီမှ ည ၈ နာရီအထိ ဖွင့်သည်။', 'e.g. Delivery available. Open 8am - 8pm.', lang)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:border-violet-500 focus:bg-white rounded-xl text-base text-slate-900 outline-none transition-all resize-none"
            />
          </div>

          {/* MODAL ACTIONS FOOTER — sticky so Save stays reachable while
              scrolling the long form (v7.5.78: it used to sit at the very
              bottom of the scroll area). */}
          <div className="sticky bottom-0 -mx-4 sm:-mx-5 px-4 sm:px-5 pt-4 pb-1 bg-white border-t border-slate-200">
            {/* [v7.5.79] SAME formError state as the top banner, rendered
                here too — right above Cancel/Save — so the reason Save was
                blocked is visible without scrolling up. This also shows the
                Private-card Premium error set outside handleSubmit. */}
            {formError && (
              <div className="mb-3 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 flex items-start gap-2 leading-relaxed">
                <span>⚠️ {formError}</span>
              </div>
            )}
            <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold transition-all cursor-pointer"
            >
              {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[44px] px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 active:scale-95 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>
                {isSubmitting
                  ? pick('သိမ်းဆည်းနေပါသည်...', 'Saving...', lang)
                  : editingShop
                  ? pick('ပြင်ဆင်မှု သိမ်းဆည်းမည်', 'Update Shop', lang)
                  : pick('ဆိုင်အချက်အလက် သိမ်းဆည်းမည်', 'Save Shop', lang)}
              </span>
            </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
